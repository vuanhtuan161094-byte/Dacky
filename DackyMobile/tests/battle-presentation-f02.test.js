import test from 'node:test';
import assert from 'node:assert/strict';
import {battleFeedback,battleEffectCue} from '../src/battle-presentation.js';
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
