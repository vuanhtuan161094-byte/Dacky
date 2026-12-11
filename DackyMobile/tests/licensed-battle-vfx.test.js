import test from 'node:test';
import assert from 'node:assert/strict';
import {licensedBattleFx,premiumBattleFx,PREMIUM_EFFECT_NAMES} from '../src/battle-canvas.js';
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

test('R2 native receipts select semantic layered motifs without inventing hits',()=>{
 assert.equal(PREMIUM_EFFECT_NAMES.length,14);
 const normal=premiumBattleFx({event:{type:'hpDamage',side:0,targetSide:1,amount:10}});
 assert.equal(normal.name,'impact');assert.equal(normal.side,1);
 const over=premiumBattleFx({event:{type:'hpDamage',side:0,targetSide:1,amount:10,rawDamage:1000000}});
 assert.ok(over.scale>normal.scale);assert.equal(over.name,'impact');
 assert.equal(premiumBattleFx({event:{type:'hpDamage',side:1,targetSide:0,amount:10,critical:true}}).name,'critical-impact');
 assert.equal(premiumBattleFx({event:{type:'hpDamage',side:0,targetSide:1,amount:0,rawDamage:1000}}),null);
 assert.equal(premiumBattleFx({event:{type:'wallHit',side:0,amount:10}}).name,'earth-burst');
 for(const [element,name] of Object.entries({metal:'sword-arc',wind:'wind-vortex',fire:'fire-phoenix',water:'frost-shatter',wood:'wood-thorns',earth:'earth-burst'})){
  for(const side of [0,1]){const c=premiumBattleFx({event:{type:'artifactCast',side,targetSide:1-side},family:'strike',element});assert.equal(c.name,name);assert.equal(c.side,side);}
 }
 assert.equal(premiumBattleFx({event:{type:'artifactCast',side:0,artifactId:'5061'},family:'strike'}).name,'golden-eye');
 assert.equal(premiumBattleFx({event:{type:'artifactCast',side:1,artifactId:'5040'},family:'boost'}).name,'thunder-wings');
 assert.equal(premiumBattleFx({event:{type:'troopDelta',side:1,actual:2}}).name,'lotus-recovery');
 assert.equal(premiumBattleFx({event:{type:'artifactCast',side:0},family:'guard'}).name,'jade-aegis');
 assert.equal(premiumBattleFx({event:{type:'artifactCast',side:0},family:'seal'}).name,'seal-cage');
 assert.equal(premiumBattleFx({event:{type:'artifactRejected',side:0},family:'strike'}),null);
});
