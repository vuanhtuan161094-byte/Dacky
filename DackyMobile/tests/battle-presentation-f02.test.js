import test from 'node:test';
import assert from 'node:assert/strict';
import {battleFeedback,battleEffectCue,battleMotion,battleVisualEvents,battleEventLabel} from '../src/battle-presentation.js';
test('combat presentation preserves recorded outcomes and does not mutate events',()=>{
 const events=Object.freeze([Object.freeze({type:'strikeLoss',side:0,actual:12}),Object.freeze({type:'hpDamage',side:1,targetSide:0,amount:45}),Object.freeze({type:'troopDelta',side:1,actual:7}),Object.freeze({type:'troopDelta',side:0,actual:-3}),Object.freeze({type:'combatSkill',side:1,recovery:4}),Object.freeze({type:'commanderSwitch',side:0})]);
 assert.deepEqual(battleFeedback(events),{losses:[15,0],hpDamage:[45,0],recovery:[0,11],cast:[false,true],switched:[true,false]});
});
test('normal strikes are not fabricated criticals; no loss means no impact',()=>{
 assert.equal(battleEffectCue({type:'strikeLoss',side:1,actual:10}).kind,'normal');
 assert.equal(battleEffectCue({type:'strikeLoss',side:1,actual:10,critical:true}).kind,'critical');
 assert.equal(battleEffectCue({type:'strikeLoss',side:1,actual:0}),null);
 assert.deepEqual(battleEffectCue({type:'artifactCast',side:0}),{kind:'artifact',target:0});
});

test('defense, retreat, exhaustion and divine mana recovery use recorded events',()=>{
 const events=[{type:'gemBlock',side:0},{type:'retreat',side:1},{type:'commanderFatigue',side:0,amount:17,vitality:0},{type:'divineSkill',side:1,name:'Hồi Nguyên',mana:8},{type:'wallHit',side:0,amount:20},{type:'absorbedRecovery',side:1,amount:3}];
 const m=battleMotion(events);assert.deepEqual(m.attacks,[true,false]);assert.deepEqual(m.guard,[true,false]);assert.deepEqual(m.retreat,[false,true]);assert.deepEqual(m.exhausted,[true,false]);assert.deepEqual(m.manaRecovery,[0,8]);assert.equal(battleFeedback(events).recovery[1],3);assert.equal(battleEventLabel(events[1]),'Rút lui');
});
test('bounded cues do not duplicate HP and casualty effects for the same target',()=>{
 const e=[{type:'hpDamage',side:0,targetSide:1,amount:40},{type:'strikeLoss',side:1,actual:2},{type:'artifactCast',side:0,name:'Pháp bảo'},{type:'divineSkill',side:1,name:'Hộ Thần'},{type:'strikeLoss',side:0,actual:1}];
 const selected=battleVisualEvents(e,4);assert.equal(selected.length,4);assert.ok(selected.includes(e[1]));assert.ok(!selected.includes(e[0]));assert.ok(selected.includes(e[2]));
});
