import test from 'node:test';
import assert from 'node:assert/strict';
import {SET_MILESTONES,sourceSetEffects,setThresholdLabels,sourceEquipmentSets,offlineSiegeAttack,offlineCityDefense,offlineShieldPetrify,offlineFateSeal} from '../src/e02-equipment-plan.js';
import {ITEMS} from '../src/catalog.js';
import {governorBonus} from '../src/d05-governance.js';
import {createNewGame} from '../src/engine.js';
import {g01CategoryWeights} from '../src/g01-pve-reward.js';
const row=(sourceName,count)=>({sourceName,count});
test('43 source sets, 129 exact thresholds; candidate roles are distinct',()=>{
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
 assert.equal(sourceSetEffects([row('Bộ Trang Bị Hoàng Đế',6)]).reflect75,.22);
 assert.ok(setThresholdLabels(row('Bộ Câu Mang',6)).some(x=>x.includes('thạch hóa')));
 assert.equal(sourceSetEffects([row('Bộ Trang Bị Chu Tước',2)]).spearCargo,.25);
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
 assert.equal(sourceEquipmentSets(hero)[0].count,2);
 assert.equal(sourceSetEffects(sourceEquipmentSets(hero)).physical,30);
 assert.equal(sourceSetEffects(sourceEquipmentSets({...hero,level:1})).physical,0);
 assert.equal(sourceSetEffects(sourceEquipmentSets({...hero,combatDurability:{[ids[0]]:0}})).physical,0);
 assert.equal(sourceSetEffects(sourceEquipmentSets({...hero,equipment:{helmet:ids[0],armor:ids[0]}})).physical,0);
});

test('E04 exact set governance contributes only through the existing city governor formula',()=>{
 const s=createNewGame('E04 governance',1000),h=s.heroes[0];
 h.level=120;h.assigned=false;h.sourceSquad={};h.equipment={};h.combatDurability={};
 // Phuc Hy 2 pieces grant +30 each physical, strategy and internal governance.
 for(const [slot,id] of [['helmet','7232'],['armor','7233']])h.equipment[slot]=ITEMS.find(i=>String(i.mobileSourceId)===id&&i.mobileEquipmentSlot).id;
 s.d08Runtime.governors={capital:h.id};
 assert.equal(sourceSetEffects(sourceEquipmentSets(h)).internalGovernance,30);
 assert.equal(governorBonus(s,'capital'),.01);
 assert.equal(governorBonus(s,'other-city'),0);
 // The existing D05 appointment contract permits an idle hero to govern a
 // satellite; do not add an unapproved physical-station requirement.
 s.d08Runtime.governors={'satellite-fixture':h.id};
 assert.equal(governorBonus(s,'capital'),0);
 assert.equal(governorBonus(s,'satellite-fixture'),.01);
 s.d08Runtime.governors={capital:h.id};
 h.assigned=true;assert.equal(governorBonus(s,'capital'),0);
 h.assigned=false;h.combatDurability[h.equipment.helmet]=0;assert.equal(governorBonus(s,'capital'),0);
 assert.equal(sourceSetEffects([{sourceName:'Bộ Trang Bị Nữ Oa',count:6}]).internalGovernance,150);
});

test('offline set bonuses are bounded, local and use actual family',()=>{
 const cart=sourceSetEffects([row('Bộ Tử Kim',6)]),city=sourceSetEffects([row('Bộ Ngũ Sắc',6)]),shield=sourceSetEffects([row('Bộ Câu Mang',2)]);
 assert.equal(offlineSiegeAttack(cart),1.3);assert.equal(offlineCityDefense(city,true,true),1.35);assert.equal(offlineCityDefense(city,false,true),1);assert.equal(offlineCityDefense(city,true,false),1);
 assert.equal(offlineShieldPetrify(shield,'Đao thuẫn',()=>.249),.7);assert.equal(offlineShieldPetrify(shield,'Đao thuẫn',()=>.25),1);assert.equal(offlineShieldPetrify(shield,'Cung tiễn',()=>{throw Error('unrelated RNG');}),1);assert.equal(offlineShieldPetrify({shieldPetrify:99},'Đao thuẫn',()=>.36),1);
 assert.equal(offlineFateSeal({sealedPassives:['Nghịch Thiên Thuật']}),.75);assert.equal(offlineFateSeal({sealedPassives:[]}),1);
});
