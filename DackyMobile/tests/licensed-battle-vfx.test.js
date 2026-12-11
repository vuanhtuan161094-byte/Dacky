import test from 'node:test';
import assert from 'node:assert/strict';
import {licensedBattleFx,premiumBattleFx,PREMIUM_EFFECT_NAMES} from '../src/battle-canvas.js';
import {energyBattleFx,ENERGY_EFFECT_NAMES} from '../src/battle-energy.js';
test('licensed visuals follow actual damage, block, cast and recovery receipts',()=>{
 assert.deepEqual(licensedBattleFx({event:{type:'hpDamage',targetSide:1,amount:1.1}}),{name:'cleave',side:1});
 assert.deepEqual(licensedBattleFx({event:{type:'hpDamage',targetSide:0,amount:1.1,critical:true}}),{name:'thunderstrike',side:0});
 assert.equal(licensedBattleFx({event:{type:'hpDamage',targetSide:0,amount:0,critical:true}}),null);
 assert.equal(licensedBattleFx({event:{type:'troopDelta',side:0,actual:-1}}),null);
 assert.deepEqual(licensedBattleFx({event:{type:'troopDelta',side:1,actual:1}}),{name:'heal',side:1});
 assert.deepEqual(licensedBattleFx({event:{type:'artifactCast',side:0},family:'guard'}),{name:'shield',side:0});
 assert.equal(licensedBattleFx({event:{type:'artifactRejected',side:0},family:'strike'}),null);
});

test('expanded VFX maps actual skill and artifact events, never treats aura as a damage receipt',()=>{
 for(const [element,name] of Object.entries({fire:'fireball',water:'freeze',wood:'spark_green',metal:'cleave',earth:'quake',wind:'dark_mist'})){
  assert.deepEqual(licensedBattleFx({event:{type:'artifactCast',side:0,targetSide:1},family:'strike',element}),{name,side:0});
 }
 assert.deepEqual(licensedBattleFx({event:{type:'artifactCast',side:1},family:'seal'}),{name:'runes',side:1});
 assert.deepEqual(licensedBattleFx({event:{type:'artifactCast',side:0},family:'recovery'}),{name:'channel',side:0});
 assert.deepEqual(licensedBattleFx({event:{type:'combatSkill',side:0,name:'Ban phúc',recovery:3}}),{name:'heal',side:0});
 assert.deepEqual(licensedBattleFx({event:{type:'combatSkill',side:1,name:'Né chiêu'}}),{name:'dark_mist',side:1});
 assert.deepEqual(licensedBattleFx({event:{type:'divineSkill',side:0,name:'Hộ Thần'}}),{name:'shield',side:0});
 assert.equal(licensedBattleFx({event:{type:'divineSkill',side:0,name:'Hồi Nguyên',mana:0}}),null);
 assert.deepEqual(licensedBattleFx({event:{type:'divineSkill',side:0,name:'Hồi Nguyên',mana:3}}),{name:'channel',side:0});
 assert.equal(licensedBattleFx({event:{type:'artifactRejected',side:0},family:'strike',element:'fire'}),null);
});

test('SAKUGA selects only the seven approved source animations and real receipt targets',()=>{
 assert.equal(PREMIUM_EFFECT_NAMES.length,7);
 const fx=(event,family,element)=>premiumBattleFx({event,family,element});
 const hit={type:'hpDamage',side:0,targetSide:1,amount:10};
 const normal=fx(hit),over=fx({...hit,rawDamage:1000000});
 assert.equal(normal.name,'light_slash_01');assert.equal(normal.side,1);assert.ok(over.scale>normal.scale);
 assert.equal(fx({...hit,critical:true}).name,normal.name);
 assert.equal(fx({...hit,amount:0,rawDamage:1000}),null);
 assert.equal(fx({type:'wallHit',side:0,amount:10}).name,'rock_impact_01');
 for(const [element,name] of Object.entries({metal:'light_slash_01',wind:'wind_slash_01',water:'ice_impact_02',earth:'rock_impact_01'})){
  for(const side of [0,1]){const c=fx({type:'artifactCast',side,targetSide:1-side},'strike',element);assert.equal(c.name,name);assert.equal(c.side,side);}
 }
 assert.equal(fx({type:'artifactCast',side:1,artifactId:'5040'},'boost').name,'thunder_strike_02');
 assert.equal(fx({type:'artifactCast',side:0},'guard').name,'light_shield_01');
 assert.equal(fx({type:'battleSeal',side:0,targetSide:1}).name,'dark_impact_02');
 assert.equal(fx({type:'artifactCast',side:0},'strike','fire'),null);
 assert.equal(fx({type:'artifactCast',side:0},'recovery'),null);
 assert.equal(fx({type:'artifactCast',side:0},'strike','wood'),null);
 assert.equal(fx({type:'troopDelta',side:1,actual:2}),null);
 assert.equal(fx({type:'artifactRejected',side:0},'strike','metal'),null);
});

test('ENERGY R1 preserves actual event targets and never adds a damage/status cue from unrelated events',()=>{
 assert.equal(ENERGY_EFFECT_NAMES.length,5);
 const fx=(event,family,element)=>energyBattleFx({event,family,element});
 const hit={type:'hpDamage',side:0,targetSide:1,amount:10};
 const normal=fx(hit),over=fx({...hit,rawDamage:1000000});
 assert.equal(normal.name,'energy-contact');assert.equal(normal.side,1);assert.ok(over.scale>normal.scale);
 assert.equal(fx({...hit,amount:0}),null);
 assert.equal(fx({type:'wallHit',side:0,amount:10}),null);
 for(const side of [0,1]){
  assert.equal(fx({type:'artifactCast',side,artifactId:'5061'}).name,'energy-gold');
  assert.equal(fx({type:'artifactCast',side,artifactId:'5040'}).name,'energy-lightning');
  for(const [element,name] of Object.entries({metal:'energy-sword',wind:'energy-sword',fire:'energy-fire'})){
   const cue=fx({type:'artifactCast',side,targetSide:1-side},'strike',element);
   assert.equal(cue.name,name);assert.equal(cue.side,side);assert.equal(cue.cast,true);
  }
 }
 assert.equal(fx({type:'artifactCast',side:0},'recovery','fire'),null);
 assert.equal(fx({type:'troopDelta',side:1,actual:2}),null);
 assert.equal(fx({type:'artifactRejected',side:0},'strike','metal'),null);
 assert.equal(fx({type:'artifactCast',side:0},'strike','water'),null);
});
