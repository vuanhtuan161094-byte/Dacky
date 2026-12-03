import test from 'node:test';
import assert from 'node:assert/strict';
import {createNewGame,doAction,advance,quoteItemPurchase,productionPerHour} from '../src/engine.js';
import {ITEMS} from '../src/catalog.js';
import {capitalIndustry} from '../src/d05-runtime.js';
const now=1800000000000;
test('D05 blueprint orders debit exact materials, wait, persist and settle once',()=>{
 let s=createNewGame('D05 R12',now),item=ITEMS.find(i=>String(i.mobileSourceId)==='4906');
 s.levels.workshop=5;for(const k of ['food','timber','stone','iron','gold'])s.resources[k]=50000;
 const before=s.items.filter(i=>i===item.id).length,q=quoteItemPurchase(s,item.id,2);
 assert.deepEqual(q.cost,{food:2400,timber:1600,stone:1000,iron:1400,gold:800});assert.equal(q.available,true);
 s=doAction(s,{type:'buyItem',itemId:item.id,count:2},now);
 assert.equal(s.items.filter(i=>i===item.id).length,before);assert.equal(s.resources.gold,49200);
 const finish=s.d08Runtime.blueprintCraft.job.finishAt;
 assert.equal(quoteItemPurchase(s,item.id,1).available,false);
 s=advance(JSON.parse(JSON.stringify(s)),finish-1).state;assert.equal(s.items.filter(i=>i===item.id).length,before);
 s=advance(s,finish).state;assert.equal(s.items.filter(i=>i===item.id).length,before+2);
 s=advance(s,finish).state;assert.equal(s.items.filter(i=>i===item.id).length,before+2);
 assert.equal(quoteItemPurchase(s,item.id,2).available,false);
});
test('D05 fixed base does not require labor; industrial output has a 25 percent floor',()=>{
 const s=createNewGame('D05 labor',now);s.population=100000;s.levels.farm=1;
 s.gameplay.laborRate=100;const full=capitalIndustry(s).food;
 s.gameplay.laborRate=0;assert.equal(capitalIndustry(s).food,full*.25);assert.ok(productionPerHour(s).food>=18);
});
