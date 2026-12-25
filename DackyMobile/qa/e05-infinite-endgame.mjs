// Targeted R6 acceptance; no repeat of 44 battles. Compile every measured build once.
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {ENDGAME_CURVE_R5} from '../src/combat/endgame-curve-r5.js';
import {endlessTier,endlessKey,endlessReward,endlessNext,r5Formation,recordEndlessWin,R5_REVISION} from '../src/combat/endgame-r6.js';
import {nativeR5Builds,nativeR5Side} from '../src/combat/endgame-native-r5.js';
import {getPveEncounter,pveLock,getEndlessBattles} from '../src/pve-campaign.js';
import {createProductCombat,PRODUCT_POLICY} from '../src/combat/product-v13.js';
import * as E from '../src/engine.js';
const service=createProductCombat({storageCapacity:E.storageCapacity}),consumers={createProductCombat,PRODUCT_POLICY};
let compiled=0;for(const e of ENDGAME_CURVE_R5.encounters){const m=/^buzhou:(\d+):(\d+)$/.exec(e.key),id=m?'buzhou:'+m[1]:e.key,w=m?Number(m[2])-1:0;const a=nativeR5Builds(id,w,consumers);compiled+=a.builds.length;assert.deepEqual(a.builds.map(b=>b.legalCount),e.roster.map(x=>x.count));}
assert.equal(compiled,173);
const s=E.createNewGame('R6 acceptance',1796832000000);
s.world.pveWins=Object.fromEntries([...Array.from({length:25},(_,i)=>['advanced:'+(i+1),true]),['buzhou:5',true]]);
assert.equal(endlessNext(s,'boss'),'endless:boss:1');assert.equal(getEndlessBattles(s).length,2);
assert.equal(pveLock(s,getPveEncounter('endless:boss:2'),8),'Chỉ mở bậc kế tiếp');
assert.equal(recordEndlessWin(s,'endless:boss:2'),false);assert.equal(recordEndlessWin(s,'endless:boss:1'),true);assert.equal(recordEndlessWin(s,'endless:boss:1'),false);
assert.equal(endlessNext(s,'boss'),'endless:boss:2');
const migrated=E.migrateSave(JSON.parse(JSON.stringify(s)),s.lastTickAt);assert.equal(migrated.version,4);assert.equal(migrated.world.endlessProgress.boss,1);
const rows=[];for(const kind of ['boss','buzhou']){let last=0;for(const tier of [1,10,100,10000]){const id=endlessKey(kind,tier),x=endlessTier(id),n=getPveEncounter(id),side=nativeR5Side(id,0,consumers);assert.ok(x.scale>last);last=x.scale;assert.equal(n.endlessReward.qty,endlessReward(tier).qty);assert.equal(side.endlessTier,tier);assert.ok(side.squadStacks.every(g=>g.length===1));assert.ok(side.stacks.every(t=>service.runtime.troops[t.id]?.npcParity));rows.push({id,scale:x.scale,reward:n.endlessReward.qty,squads:side.squadStacks.length});}}
assert.equal(endlessTier('endless:boss:9007199254740991'),null);
// Native representative encounters, identical player-side build and seed; compare actual outcomes, not forced victories.
const enemy=nativeR5Side('advanced:25',0,consumers),own=structuredClone(enemy);delete own.endlessTier;
const playerUnit=Object.values(service.runtime.troops).find(t=>String(t.mobileSourceId)==='1050'&&!t.npcParity);
assert.ok(playerUnit);own.squadStacks=own.squadStacks.map(g=>[{id:playerUnit.id,count:g[0].count}]);own.stacks=[{id:playerUnit.id,count:own.squadStacks.flat().reduce((n,t)=>n+t.count,0)}];
const battles=[];for(const id of ['advanced:25','endless:boss:1','endless:boss:10','endless:buzhou:10']){const e=nativeR5Side(id,0,consumers),result=service.runtime.army({battleId:'r6:'+id,seed:20261225,sides:[structuredClone(own),e],policy:PRODUCT_POLICY});assert.ok(result.rounds.length);battles.push({id,winner:result.winner,rounds:result.rounds.length,settlement:result.settlement});}
await mkdir('qa/g01-evidence',{recursive:true});await writeFile('qa/g01-evidence/e05-infinite-endgame.json',JSON.stringify({compiled,rows,battles,save:migrated.version,scope:'candidate native encounters, tier preview and progress; no 44-battle replay'}));console.log('R6 ENDGAME '+JSON.stringify({compiled,rows,battles:battles.map(x=>({id:x.id,winner:x.winner,rounds:x.rounds}))}));
