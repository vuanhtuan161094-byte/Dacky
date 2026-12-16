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
