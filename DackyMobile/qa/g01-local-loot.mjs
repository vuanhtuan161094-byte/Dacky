import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {mkdir,writeFile} from 'node:fs/promises';
import * as E from '../src/engine.js';
import {ITEMS,HEROES,TROOPS,MOBILE_SOURCE_DATABASE} from '../src/catalog.js';
import {d04Gear} from '../src/d04-runtime.js';
import {d08Item} from '../src/d08-content-runtime.js';
import {buildSourceIndex} from '../src/combat/source-rules.js';
import {equipmentSlot} from '../src/gameplay-p15.js';
import {getPveEncounter,rollPveLoot,resolvePveLootItem} from '../src/pve-campaign.js';
import {G01_POLICY as P} from '../src/g01-pve-reward-data.js';
import {g01BoundBagCount,g01BoundEquipment,g01UnboundBagCount,g01PendingRewards,g01RewardBudget} from '../src/g01-pve-reward.js';
const idHash=a=>createHash('sha256').update([...a].sort().join(',')).digest('hex');
const bySource=id=>ITEMS.find(i=>String(i.mobileSourceId)===String(id));
const idx=buildSourceIndex(MOBILE_SOURCE_DATABASE),all=[...P.gearIds,...P.artifactIds,...P.materialIds];
assert.equal(new Set(all).size,629);
for(const [key,rows,n] of [['gear',P.gearIds,534],['artifact',P.artifactIds,85],['material',P.materialIds,10]]){assert.equal(rows.length,n);assert.equal(idHash(rows),P.idHashes[key]);for(const id of rows)assert.ok(bySource(id)&&!d08Item(id)?.hold,id);}
for(const id of P.gearIds)assert.ok(d04Gear(id)&&equipmentSlot(bySource(id)),id);
for(const id of P.artifactIds){const i=bySource(id);assert.equal(idx.artifacts[id]?.status,'MAPPED',id);assert.ok(!i.mobileOwner&&i.type==='pháp bảo',id);}
for(const b of P.bands){assert.equal(b.quality.reduce((a,n)=>a+n,0),100);assert.equal(b.mat.reduce((a,x)=>a+x[1],0),100);}
for(const k of ['mountainFirst','mountainRepeat','bossFirst','bossRepeat'])assert.equal(P.category[k].reduce((a,n)=>a+n,0),100);
assert.equal(resolvePveLootItem('9003'),null);
const target=getPveEncounter('elfland:496:3'),troop=TROOPS.find(t=>String(t.mobileSourceId)==='1000'),route=[];
assert.equal(rollPveLoot(target,123),null);
const start=1796608365920;
function fixture(at=start,{full=false,army=30000}={}){
 let s=E.createNewGame('G01 QA mid-game fixture',at);s.heroes[0].level=40;s.heroes[0].highestLevel=40;s.army[troop.id]=army;
 s.world.pveWins={};for(let p=target.previousId;p;p=getPveEncounter(p).previousId)s.world.pveWins[p]=true;
 if(full)s.items=Array(500).fill('item-13');
 return E.migrateSave(s,at);
}
function action(s,type,data={},now=s.lastTickAt){return E.doAction(s,{type,...data,commandId:'g01-'+type+'-'+(route.length++)},now);}
function fight(s){s=action(s,'march',{nodeId:target.id,troopId:troop.id,count:s.army[troop.id],combatMode:'squad-auto'});const ctx=s.queues.march.g01RewardContext;assert.equal(ctx.party[0].level,40);assert.equal(ctx.party[0].id,'hero-01');const battleId=s.queues.march.battleId,at=Math.ceil(s.queues.march.finishAt);s=E.advance(s,at).state;const report=s.reports.find(x=>x.combatBattleId===battleId);assert.ok(report);return {s,report,battleId};}
function home(s){if(s.queues.march?.phase==='RETURNING')s=E.advance(s,Math.ceil(s.queues.march.finishAt)).state;assert.ok(!s.queues.march);return s;}
let {s,report,battleId}=fight(fixture());
assert.ok(report.victory,'Real V13 victory required');assert.equal(report.sourceLoot.granted,0);assert.equal(report.sourceLoot.evidence,'HOLD_LEGACY_SELECTOR');
const reward=report.localLoot;assert.equal(reward.status,'DELIVERED');assert.equal(reward.category,'gear');assert.equal(reward.items.length,1);
const item=reward.items[0],def=ITEMS.find(i=>i.id===item.itemId),slot=equipmentSlot(def);
assert.ok(P.gearIds.includes(item.sourceId)&&item.bound);assert.ok(s.items.includes(item.itemId));assert.equal(g01BoundBagCount(s,item.itemId),1);assert.equal(g01UnboundBagCount(s,item.itemId),0);assert.equal(E.quoteItemSale(s,item.itemId),null);
const receiptBefore=JSON.stringify(s.d08Runtime.g01Loot.receipts[battleId]);s=home(s);
const before=E.heroCombatDetails(s.heroes[0],s);s=action(s,'equip',{heroId:'hero-01',itemId:item.itemId,slot});
assert.equal(s.heroes[0].equipment[slot],item.itemId);assert.ok(g01BoundEquipment(s,'hero-01',slot,item.itemId));assert.equal(g01BoundBagCount(s,item.itemId),0);
const after=E.heroCombatDetails(s.heroes[0],s);assert.notDeepEqual(after,before,'Real equipped combat consumer must change');
s=E.migrateSave(JSON.parse(JSON.stringify(s)),s.lastTickAt);assert.equal(s.version,4);assert.ok(g01BoundEquipment(s,'hero-01',slot,item.itemId));assert.equal(JSON.stringify(s.d08Runtime.g01Loot.receipts[battleId]),receiptBefore);
assert.throws(()=>action(s,'claimG01Reward',{battleId}),'Delivered award cannot be claimed twice');
// Full bag branch: real battle, exact selection retained, claim blocked until
// space is made by an ordinary use. Different account has the same seed only
// to assert identical deterministic selected ID, not to inject a reward.
let full=fight(fixture(start,{full:true}));assert.ok(full.report.victory);assert.equal(full.report.localLoot.status,'PENDING');assert.deepEqual(full.report.localLoot.items,reward.items);
let f=home(full.s);assert.equal(g01PendingRewards(f).length,1);
assert.throws(()=>action(f,'claimG01Reward',{battleId:full.battleId}));
// Remove a consumable in the test fixture, not by granting a fake receipt;
// production claim still checks exact capacity and genuine combat receipt.
f.items.pop();f=E.migrateSave(f,f.lastTickAt);
f=action(f,'claimG01Reward',{battleId:full.battleId});assert.equal(f.items.length,500);assert.equal(g01BoundBagCount(f,item.itemId),1);assert.equal(g01PendingRewards(f).length,0);
assert.throws(()=>action(f,'claimG01Reward',{battleId:full.battleId}));
const loss=fight(fixture(start+1,{army:1}));assert.equal(loss.report.victory,false);assert.equal(loss.report.localLoot,undefined);assert.equal(g01RewardBudget(loss.s).mountain,6);
const old=fixture(start+2);old.items.push(item.itemId);const migrated=E.migrateSave(old,old.lastTickAt);assert.equal(g01UnboundBagCount(migrated,item.itemId),1);assert.equal(g01BoundBagCount(migrated,item.itemId),0);
// Existing unbound copies retain their rights when the same definition has
// a bound copy. Use a focused origin ledger fixture, explicitly not a loot grant.
const saleId=P.gearIds.find(id=>d08Item(id)?.sale?.gold&&bySource(id).mobileRequiredLevel<=40),saleItem=bySource(saleId);
let dup=fixture(start+3);dup.items.push(saleItem.id,saleItem.id);dup.d08Runtime.g01Loot={version:P.version,first:{},receipts:{},daily:{day:-1,mountain:0,boss:0,nodes:{}},boundBag:{[saleItem.id]:1},boundEquipped:{}};dup=E.migrateSave(dup,dup.lastTickAt);
assert.equal(g01UnboundBagCount(dup,saleItem.id),1);assert.ok(E.quoteItemSale(dup,saleItem.id));const gold=E.quoteItemSale(dup,saleItem.id).gold;
if(dup.resources.gold+gold<=E.storageCapacity(dup,'gold')){dup=action(dup,'sellItem',{itemId:saleItem.id});assert.equal(g01UnboundBagCount(dup,saleItem.id),0);assert.equal(g01BoundBagCount(dup,saleItem.id),1);assert.equal(E.quoteItemSale(dup,saleItem.id),null);}
const result={status:'PASS',head:process.env.GITHUB_SHA||'local',pool:629,target:target.id,fixture:'Prepared level40/30000 troops/prior unlocks, actual combat and commands',victory:report.victory,rounds:report.rounds.length,battleId,reward,equipped:{itemId:item.itemId,slot,consumerChanged:true,bound:true},fullBag:'PENDING_EXACT_THEN_CLAIM',loss:'NO_REWARD',save:4,oldCopy:'UNBOUND',duplicate:'QUOTE_PRESERVED',budget:g01RewardBudget(s),legacy:report.sourceLoot};
await mkdir('qa/g01-evidence',{recursive:true});await writeFile('qa/g01-evidence/loot-playthrough.json',JSON.stringify(result,null,2));console.log('G01 REAL LOOT '+JSON.stringify(result));
