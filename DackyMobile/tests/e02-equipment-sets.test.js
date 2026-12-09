import test from 'node:test';
import assert from 'node:assert/strict';
import {SET_MILESTONES,sourceSetEffects,setThresholdLabels} from '../src/combat/equipment-set-effects.js';
import {equipmentSets} from '../src/gameplay-p15.js';
import {ITEMS} from '../src/catalog.js';
import {g01CategoryWeights} from '../src/g01-pve-reward.js';
import {commanderSnapshot} from '../src/combat/command-v8.js';
const row=(sourceName,count)=>({sourceName,count});
test('43 source sets, 129 exact thresholds; roles are distinct',()=>{
 assert.equal(SET_MILESTONES.length,43);
 assert.equal(SET_MILESTONES.flatMap(x=>x.milestones).length,129);
 assert.equal(sourceSetEffects([row('Bộ Hậu Nghệ',6)]).physical,225);
 assert.equal(sourceSetEffects([row('Bộ Hậu Nghệ',6)]).strategy,30);
 assert.equal(sourceSetEffects([row('Bộ Trang Bị Bá Vương',6)]).armyAttack,1.5);
 assert.equal(sourceSetEffects([row('Bộ Trang Bị Bá Vương',6)]).armyDefense,1);
 assert.equal(sourceSetEffects([row('Bộ Phục Hy',6)]).wallPierce,1);
 assert.ok(Math.abs(sourceSetEffects([row('Bộ Đầu Rồng',6)]).archerOpening-.37)<1e-8);
 assert.equal(sourceSetEffects([row('Bộ Trang Bị Nữ Oa',2)]).speedPct,.5);
 assert.equal(sourceSetEffects([row('Bộ Trang Bị Hoàng Đế',6)]).armyDefense,0);
 assert.ok(setThresholdLabels(row('Bộ Trang Bị Hoàng Đế',6)).some(x=>x.includes('chưa áp dụng')));
});
test('source and local Hoan Hi remain distinct, strongest bonus and bounded G01',()=>{
 assert.deepEqual([0,2,4,6].map(n=>sourceSetEffects([row('Bộ Hoan Hỉ',n)]).dropBonus),[0,.05,.15,.35]);
 assert.equal(sourceSetEffects([row('Bộ Hoan Hỉ',2),{local:true,name:'Hoan Hỉ (offline)',count:2}]).dropBonus,.1);
 const w=g01CategoryWeights('mountain',false,[{dropBonus:.35}]);
 assert.ok(Math.abs(w.reduce((a,b)=>a+b,0)-100)<1e-8);
 assert.equal(w[3],0);
});
test('real gear set requires level, live durability, correct slot and unique item',()=>{
 const ids=['7232','7233'].map(id=>ITEMS.find(i=>String(i.mobileSourceId)===id&&i.mobileEquipmentSlot)?.id);
 assert.ok(ids.every(Boolean));
 const hero={level:100,equipment:{helmet:ids[0],armor:ids[1]},combatDurability:{}};
 assert.equal(equipmentSets(hero)[0].count,2);
 assert.equal(sourceSetEffects(equipmentSets(hero)).physical,30);
 assert.equal(sourceSetEffects(equipmentSets({...hero,level:1})).physical,0);
 assert.equal(sourceSetEffects(equipmentSets({...hero,combatDurability:{[ids[0]]:0}})).physical,0);
 assert.equal(sourceSetEffects(equipmentSets({...hero,equipment:{helmet:ids[0],armor:ids[0]}})).physical,0);
});
test('commander snapshot retains separate equipment group, old snapshots omit it',()=>{
 const equipmentSet=sourceSetEffects([row('Bộ Trang Bị Bá Vương',6)]);
 assert.deepEqual(commanderSnapshot({equipmentSet}).equipmentSet,equipmentSet);
 assert.equal(commanderSnapshot({}).equipmentSet,undefined);
});
