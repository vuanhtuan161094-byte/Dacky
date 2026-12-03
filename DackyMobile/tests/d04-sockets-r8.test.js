import test from 'node:test';import assert from 'node:assert/strict';
import {createNewGame,doAction,migrateSave,quoteGearGemSocket,quoteGearGemRemoval} from '../src/engine.js';
import {ITEMS} from '../src/catalog.js';
import {shieldGemChance} from '../src/combat/gem-d04.js';
const item=id=>ITEMS.find(i=>String(i.mobileSourceId)===id),now=1800000000000;
test('D04 socket color gates, same-family exclusion, atomic replacement and removal',()=>{
 let s=createNewGame('Socket D04',now),h=s.heroes[0],gear=item('7232'),yellow=item('7650'),blue=item('7651'),red=item('7671'),other=item('7672'),guard=item('4714');
 h.level=150;h.equipment.helmet=gear.id;h.gearEnhancements={[gear.id]:{rank:0,stars:0,gems:[]}};s.levels.foundry=1;s.resources.gold=100000;s.items.push(yellow.id,blue.id,red.id,other.id,guard.id,guard.id);
 const quote=(g,replace=false)=>quoteGearGemSocket(s,h.id,gear.id,g.id,replace);
 assert.equal(quote(red).available,false);assert.equal(quote(red).requiredRank,10);
 s=doAction(s,{type:'socketGearGem',heroId:h.id,itemId:gear.id,gemId:yellow.id,protectionItemId:guard.id},now);
 s.heroes[0].gearEnhancements[gear.id].rank=10;assert.equal(quote(blue).reason,'DUPLICATE_FAMILY');assert.equal(quote(red).available,true);
 s=doAction(s,{type:'socketGearGem',heroId:h.id,itemId:gear.id,gemId:red.id,protectionItemId:guard.id},now);
 assert.equal(quote(other).reason,'REPLACE_REQUIRED');const q=quote(other,true);assert.ok(q.available);const gold=s.resources.gold;
 s=doAction(s,{type:'socketGearGem',heroId:h.id,itemId:gear.id,gemId:other.id,replace:true},now);assert.equal(s.resources.gold,gold-q.cost.gold);assert.ok(s.items.includes(red.id));assert.ok(!s.items.includes(other.id));
 s=migrateSave(JSON.parse(JSON.stringify(s)),now);assert.ok(quoteGearGemRemoval(s,h.id,gear.id,other.id).available);
 s=doAction(s,{type:'removeGearGem',heroId:h.id,itemId:gear.id,gemId:other.id},now);assert.ok(s.items.includes(other.id));assert.deepEqual(s.heroes[0].gearEnhancements[gear.id].gems,[yellow.id]);
});
test('shield gem chance only affects matching stack on first round',()=>{const e=[{target:'shield_block_probability',value:25}];assert.equal(shieldGemChance(e,'Đao thuẫn',1),.25);assert.equal(shieldGemChance(e,'Đao thuẫn',2),0);assert.equal(shieldGemChance(e,'Kỵ binh',1),0);});
