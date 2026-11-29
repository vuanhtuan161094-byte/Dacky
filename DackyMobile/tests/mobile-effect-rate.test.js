import test from 'node:test';
import assert from 'node:assert/strict';
import { mobileEffectRate } from '../src/mobile-effect-rate.js';
import { createNewGame,storageCapacity } from '../src/engine.js';
import { createProductCombat } from '../src/combat/product-v13.js';
import { TECHNOLOGIES,TROOPS,WORLD_NODES } from '../src/catalog.js';

test('Mobile effect percentages accept signs, spacing and comma decimals while keeping bounded fallbacks',()=>{
  assert.equal(mobileEffectRate('+2%',0.012),0.02);
  assert.equal(mobileEffectRate('-0,4 %',0.012),-0.004);
  assert.equal(mobileEffectRate('tăng 1.5% mỗi cấp',0.012),0.015);
  assert.equal(mobileEffectRate('hiệu quả theo cấp',0.012),0.012);
});

test('army battle inputs use the Mobile level-one attack, defense and morale effects',()=>{
  const combat=createProductCombat({storageCapacity});
  const node=WORLD_NODES.find(row=>row.kind==='Dã địa'&&row.enemy?.formation?.length);
  const troop=TROOPS.find(row=>row.mobileSourceId);
  assert.ok(node&&troop);
  const sideAt=(technologyId,level)=>{
    const state=createNewGame('Rate verification',1_000);
    state.technologies[technologyId]=level;
    return combat.marchInput(state,{nodeId:node.id,startAt:1_000,seed:17,battleId:`rate:${technologyId}:${level}`,troops:{[troop.id]:20}}).input.sides[0];
  };
  for(const [technologyId,field] of [['tech-10','armyAttack'],['tech-11','armyDefense'],['tech-12','armyLife']]){
    const row=TECHNOLOGIES.find(tech=>tech.id===technologyId)?.mobileLevelCosts?.find(cost=>Number(cost.level)===1);
    assert.ok(row?.effect,`${technologyId} must retain its source level-one effect`);
    assert.equal(mobileEffectRate(row.effect,0),0.02);
    const baseline=sideAt(technologyId,0)[field];
    const researched=sideAt(technologyId,5)[field];
    assert.ok(Math.abs((researched-baseline)-0.1)<1e-9,`${technologyId} should apply five sourced +2% levels`);
  }
});
