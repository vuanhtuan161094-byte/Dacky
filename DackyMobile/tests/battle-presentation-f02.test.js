import test from 'node:test';
import assert from 'node:assert/strict';
import {battleFeedback,battleEffectCue,battleMotion,battleVisualEvents,battleEventLabel,battleSpriteGeometry,battleEventDetail,formatBattleNumber,battleTimeline,battleDisplayDamage,battleDamageSummary} from '../src/battle-presentation.js';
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

test('horizontal battle sheets show individual frames at responsive scale',()=>{
  const frame={width:362,height:432,frames:21,durationMs:1100};
  assert.deepEqual(battleSpriteGeometry(frame,0.5),{width:181,height:216,frames:21,durationMs:1100,steps:20,backgroundSize:'2100% 100%'});
  assert.equal(battleSpriteGeometry({...frame,frames:1}).steps,1);
  assert.equal(battleSpriteGeometry({...frame,frames:0}),null);
  assert.deepEqual(battleVisualEvents([{type:'damage',amount:12}],0),[]);
});

test('verified animated WebP uses a single intact viewport rather than sprite strip offsets',()=>{
 const f={format:'animated-webp',width:510,height:512,frames:24,durationMs:1999};
 assert.deepEqual(battleSpriteGeometry(f,.5),{width:255,height:256,frames:24,durationMs:1999,steps:1,backgroundSize:'contain',animated:true});
});

test('combat integer display rounds receipts without changing the source or percentages',()=>{
 const e=Object.freeze({type:'hpDamage',side:0,targetSide:1,amount:12835.67,casualties:2});
 assert.equal(formatBattleNumber(12835.67),'12.836');
 assert.equal(formatBattleNumber(1.6),'2');
 assert.equal(formatBattleNumber(0.49),'0');
 assert.equal(formatBattleNumber(NaN),'0');
 assert.match(battleEventDetail(e),/−12\.836 HP quân/);
 assert.equal(e.amount,12835.67);
 assert.match(battleEventDetail({type:'modifier',side:0,targetSide:1,stat:'attack',ratio:.0125}),/1,25%/);
});

test('commander fatigue amount and real skill name remain visible on live and replay timeline',()=>{
 const e=Object.freeze({type:'commanderFatigue',side:0,amount:125.7,vitality:1200});
 assert.equal(battleTimeline([e]).length,1);
 assert.match(battleEventDetail(e),/−126 HP tướng/);
 assert.match(battleEventDetail({type:'combatSkill',side:0,name:'Ban phúc',recovery:12}),/Ban phúc · \+12 quân/);
 assert.match(battleEventDetail({type:'hpDamage',side:0,targetSide:1,amount:100,casualties:1,critical:true}),/CHÍ MẠNG/);
 assert.doesNotMatch(battleEventDetail({type:'hpDamage',side:0,targetSide:1,amount:100,casualties:1}),/CHÍ MẠNG/);
});

test('overkill display reads native uncapped damage but keeps actual HP and old receipts intact',()=>{
 const e=Object.freeze({type:'hpDamage',side:0,targetSide:1,amount:8000,rawDamage:1250000,casualties:8,critical:true});
 assert.equal(battleDisplayDamage(e),1250000);
 assert.deepEqual(battleDamageSummary([e],1),{actual:8000,display:1250000,excess:1242000});
 assert.match(battleEventDetail(e),/DMG 1\.250\.000 · trừ 8\.000 HP quân/);
 assert.equal(battleDisplayDamage({amount:8000}),8000);
 assert.equal(battleDisplayDamage({amount:8000,rawDamage:NaN}),8000);
 assert.equal(battleDisplayDamage({amount:8000,rawDamage:1}),8000);
 assert.equal(e.amount,8000);
});
