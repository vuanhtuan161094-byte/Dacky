import test from 'node:test';
import assert from 'node:assert/strict';
import {licensedBattleFx,premiumBattleFx,PREMIUM_EFFECT_NAMES} from '../src/battle-canvas.js';
import {energyBattleFx,ENERGY_EFFECT_NAMES,artifactEnergyCue} from '../src/battle-energy.js';
import {ARTIFACT_ENERGY_PROFILES,ARTIFACT_FORMS,ARTIFACT_PALETTES,ARTIFACT_MOTIONS} from '../src/artifact-energy-profiles.js';
import {buildSourceIndex} from '../src/combat/source-rules.js';
import {MOBILE_SOURCE_DATABASE} from '../src/catalog.js';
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

test('all 151 artifact energy profiles match the immutable source and preserve each cast identity',()=>{
 const index=buildSourceIndex(MOBILE_SOURCE_DATABASE),ids=Object.keys(index.artifacts);
 assert.equal(ids.length,151);assert.equal(Object.keys(ARTIFACT_ENERGY_PROFILES).length,151);
 assert.equal(ARTIFACT_FORMS.length,44);assert.equal(ARTIFACT_PALETTES.length,14);
 assert.equal(ARTIFACT_MOTIONS.length,5);
 for(const id of ids){
  const row=ARTIFACT_ENERGY_PROFILES[id],a=index.artifacts[id];
  assert.ok(row,id);assert.equal(row.id,id);assert.equal(row.name,a.name);assert.equal(row.effect,a.text);
  assert.deepEqual(row.ops,a.ops.map(o=>o.kind+(o.stat?':'+o.stat:'')+(o.side?':'+o.side:'')));
  assert.ok(ARTIFACT_FORMS.includes(row.form));assert.ok(ARTIFACT_PALETTES.includes(row.palette));assert.ok(ARTIFACT_MOTIONS.includes(row.mode));
  assert.ok(row.count>=1&&row.count<=12);assert.ok(row.brief.length>10);
  for(const side of [0,1]){
   const event={type:'artifactCast',side,artifactId:id},cue=energyBattleFx({event});
   assert.equal(cue.name,'artifact-'+id);assert.equal(cue.side,side);assert.equal(cue.cast,true);assert.equal(cue.profile,row);
   assert.equal(artifactEnergyCue({event:{...event,type:'artifactRejected'}}),null);
   assert.equal(energyBattleFx({event:{...event,type:'artifactCanceled'}}),null);
  }
 }
 assert.equal(new Set(Object.values(ARTIFACT_ENERGY_PROFILES).map(r=>r.form)).size,44);
 const rows=ARTIFACT_ENERGY_PROFILES;
 assert.equal(rows['5040'].form,'wings');assert.equal(rows['5040'].mode,'guard');
 assert.equal(rows['5061'].form,'eye');assert.equal(rows['5061'].mode,'empower');
 assert.equal(rows['95901'].form,'drum');assert.equal(rows['95903'].form,'book');
 assert.equal(rows['5047'].name,rows['5051'].name);assert.notEqual(rows['5047'].mode,rows['5051'].mode);
 assert.equal(rows['5053'].name,rows['5125'].name);assert.notEqual(rows['5053'].mode,rows['5125'].mode);
 assert.equal(rows['5060'].name,rows['5117'].name);assert.notEqual(rows['5060'].mode,rows['5117'].mode);
 assert.equal(energyBattleFx({event:{type:'artifactCast',side:0,artifactId:'unknown'}}),null);
 assert.equal(energyBattleFx({event:{type:'artifactCast',side:3,artifactId:'5061'}}),null);
});
test('actual damage remains a separate energy contact at the receipt target',()=>{
 const hit={type:'hpDamage',side:0,targetSide:1,amount:10},normal=energyBattleFx({event:hit}),over=energyBattleFx({event:{...hit,rawDamage:1000000}});
 assert.equal(normal.name,'energy-contact');assert.equal(normal.side,1);assert.ok(over.scale>normal.scale);
 for(const event of [{...hit,amount:0},{type:'wallHit',side:0,amount:10},{type:'troopDelta',side:1,actual:2},{type:'artifactRejected',side:0,artifactId:'5061'}])assert.equal(energyBattleFx({event}),null);
});
