import test from 'node:test';import assert from 'node:assert/strict';
import {createNewGame} from '../src/engine.js';
import {convoyBuildingEffects,d05TradeQuote} from '../src/d05-runtime.js';
import {D07_CYCLES as oldRows,d07CycleQuote as oldQuote} from '../src/d08-content-runtime.js';
import {D07_CYCLES,d07CycleQuote} from '../src/d07-flex-runtime.js';
const now=1800000000000;
test('D05 source building bonuses are local, exact, and not global',()=>{
 const s=createNewGame('D05 canonical',now);s.levels.caravan=10;s.levels.stable=5;
 s.cities.push({id:'c',nodeId:'c',level:1,buildings:{caravan:3,stable:2},plots:{}});s.world.captures.push('c');
 assert.deepEqual(convoyBuildingEffects(s),{speedPct:10,capacityPct:5});
 assert.deepEqual(convoyBuildingEffects(s,'c'),{speedPct:3,capacityPct:2});
 assert.deepEqual(convoyBuildingEffects(s,'unknown'),{speedPct:0,capacityPct:0});
 s.levels.embassy=0;s.world.guildLevel=0;
 assert.ok(Math.abs(d05TradeQuote(s,'food','gold',100,now).fee-.18)<1e-9);
});
test('D07 compatibility uses one actual flex policy and rejects future receipts',()=>{
 assert.equal(oldRows,D07_CYCLES);assert.equal(oldQuote,d07CycleQuote);
 const s=createNewGame('D07 canonical',now),row=D07_CYCLES.find(x=>x.id==='d07-flex-day-develop');
 s.d08Runtime.events=[{event:'developmentCompleted',at:now+1,count:1}];
 assert.equal(d07CycleQuote(s,row,now).ready,false);
 s.d08Runtime.events[0].at=now;assert.equal(d07CycleQuote(s,row,now).ready,true);
});

import {D06_CITIES} from '../src/d06-world-data.js';
import {getMountainBattles,getEndgameBattles} from '../src/pve-campaign.js';
import {namedCityCap} from '../src/d06-geography.js';
import {SET_MILESTONES} from '../src/e02-equipment-plan.js';
import {MOBILE_SOURCE_DATABASE} from '../src/catalog.js';
import {buildSourceIndex} from '../src/combat/source-rules.js';
import {artifactManaCost} from '../src/combat/army-artifacts.js';
import {PRODUCT_POLICY} from '../src/combat/product-v13.js';
import {d08Item} from '../src/d08-content-runtime.js';
test('D07 achievements validate actual IDs, deduplicate receipts and preserve P05 legacy hold',()=>{
 const s=createNewGame('D07 exact',now),city=D06_CITIES[0].id,boss=getEndgameBattles().find(n=>n.kind==='Boss'),mountain=getMountainBattles(4)[0];
 assert.ok(boss&&mountain);
 s.world.pveWins??={};s.world.pveWins[boss.id]=true;
 const q=id=>d07CycleQuote(s,D07_CYCLES.find(r=>r.id===id),now);
 assert.equal(q('d07-ach-boss-1').count,0);
 s.d08Runtime.events=[{event:'advancedBossWon',bossId:999999},{event:'advancedBossWon',bossId:Number(boss.id.split(':')[1])},{event:'advancedBossWon',bossId:Number(boss.id.split(':')[1])},{event:'buzhouFloorWon',floor:999},{event:'buzhouFloorWon',floor:1},{event:'mountainFloorWon',target:mountain.id},{event:'mountainFloorWon',target:'elfland:999999:1'},{event:'namedCitySiegeWon',target:city},{event:'namedCitySiegeWon',target:Number(city)},{event:'namedCitySiegeWon',target:'fake'}];
 for(const id of ['d07-ach-boss-1','d07-ach-buzhou-1','d07-ach-mountain-1','d07-ach-namedcity-1'])assert.equal(q(id).count,1,id);
});
test('D05 effective city cap retains existing runtime override',()=>{
 assert.deepEqual([1,8,16,24,30].map(citadel=>namedCityCap({levels:{citadel}})),[1,2,3,4,4]);
});
test('D04 151 source artifact IDs resolve with explicit MP policy and offline set milestones are all active',()=>{
 const index=buildSourceIndex(MOBILE_SOURCE_DATABASE),rows=Object.values(index.artifacts);
 assert.equal(rows.length,151);
 const unknown=rows.filter(a=>a.manaCost===null).map(a=>a.id).sort();assert.deepEqual(unknown,['8825','8827','8838']);
 for(const a of rows){assert.equal(a.status,'MAPPED',a.id);assert.ok(a.ops.length,a.id);assert.ok(Number.isSafeInteger(a.requiredLevel)&&a.occupation,a.id);assert.ok(Number.isSafeInteger(artifactManaCost(a,PRODUCT_POLICY)),a.id);}
 assert.equal(d08Item('8906').hold,null);assert.equal(artifactManaCost(index.artifacts['8906'],PRODUCT_POLICY),250);assert.equal(SET_MILESTONES.length,43);
 const held=SET_MILESTONES.flatMap(s=>s.milestones.filter(m=>m.status==='HOLD'));
 assert.equal(held.length,0);assert.equal(SET_MILESTONES.flatMap(s=>s.milestones).filter(m=>m.evidence==='OFFLINE_BALANCE_V1').length,18);
});
