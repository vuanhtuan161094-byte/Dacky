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

test('artist atlas replaces only corresponding positive, recorded events',()=>{
 assert.equal(PREMIUM_EFFECT_NAMES.length,9);
 assert.equal(premiumBattleFx({event:{type:'hpDamage',side:0,targetSide:1,amount:10}}).name,'ef_parts_hit01');
 assert.deepEqual(premiumBattleFx({event:{type:'hpDamage',side:0,targetSide:1,amount:10,rawDamage:1000000}}),{name:'ef_parts_hit02',side:1,wall:false,cast:false,scale:1.15});
 assert.equal(premiumBattleFx({event:{type:'hpDamage',side:1,targetSide:0,amount:10,critical:true}}).name,'ef_lightning02');
 assert.equal(premiumBattleFx({event:{type:'hpDamage',side:0,targetSide:1,amount:0,rawDamage:1000}}),null);
 assert.equal(premiumBattleFx({event:{type:'wallHit',side:0,amount:10}}).name,'ef_fire03');
 assert.equal(premiumBattleFx({event:{type:'artifactCast',side:0},family:'strike',element:'fire'}).name,'ef_fire02');
 assert.equal(premiumBattleFx({event:{type:'artifactCast',side:0},family:'strike',element:'water'}).name,'ef_ice02');
 assert.equal(premiumBattleFx({event:{type:'artifactCast',side:0},family:'strike',element:'metal'}).name,'ef_wind02');
 assert.equal(premiumBattleFx({event:{type:'artifactCast',side:0},family:'strike',element:'wind'}).name,'ef_wind03');
 assert.equal(premiumBattleFx({event:{type:'troopDelta',side:1,actual:2}}).name,'ef_holy01');
 assert.equal(premiumBattleFx({event:{type:'artifactCast',side:0},family:'guard'}),null);
 assert.equal(premiumBattleFx({event:{type:'artifactRejected',side:0},family:'strike'}),null);
});
