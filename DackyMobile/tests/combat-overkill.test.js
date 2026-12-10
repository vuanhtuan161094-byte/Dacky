import test from 'node:test';
import assert from 'node:assert/strict';
import { MOBILE_SOURCE_DATABASE,TROOPS } from '../src/catalog.js';
import { createCombatRuntime } from '../src/combat/runtime-v7.js';
import { resolveLegacyDuel } from '../src/combat/legacy-duel.js';
import { hitWall,createWall } from '../src/combat/command-v8.js';
import { battleDisplayDamage,battleDamageSummary } from '../src/battle-presentation.js';
const rt=createCombatRuntime({database:MOBILE_SOURCE_DATABASE,troopRows:TROOPS,allowSimulatedLife:true});
const ids=Object.keys(rt.troops);
const hero=(heroId,instanceId)=>({heroId,instanceId,level:150,vitality:1000,maxVitality:1000,mana:0,maxMana:1000,equippedArtifactIds:[]});
test('native army overkill preserves one enemy casualty and deterministic result',()=>{
 const input={battleId:'overkill',seed:17,policy:{maxRounds:2,damageScale:10,nativeHp:true},sides:[
 {...hero('na-tra','a'),stacks:[{id:ids[0],count:100000}]},
 {...hero('ba-trung','b'),stacks:[{id:ids[1],count:1}]}
 ]};
 const r=rt.army(input),hit=r.events.find(e=>e.type==='hpDamage'&&e.targetSide===1&&e.rawDamage>e.amount);
 assert.ok(hit,'Native engine must record uncapped finishing damage');
 assert.equal(hit.casualties,1);assert.ok(hit.amount>0);assert.ok(hit.rawDamage>hit.amount);
 assert.equal(battleDisplayDamage(hit),hit.rawDamage);assert.deepEqual(r,rt.army(input));
});
test('wall damage quote does not change applied damage, wall HP or breach',()=>{
 const wall=createWall({hp:8,armor:0}),dict={x:{lane:'siege'}},stacks=[{id:'x',count:10000,attack:100}];
 const policy={nativeHp:true,siegeDamageModel:'hp-v1',damageScale:1};
 const applied=hitWall(wall,stacks,dict,'siege',policy),raw=hitWall(wall,stacks,dict,'siege',policy,true);
 assert.equal(applied,8);assert.ok(raw>applied);assert.equal(wall.hp,8);
});
test('duel overkill never grants lifesteal for HP the target did not have',()=>{
 const stats={attack:100000,magic:100,defense:100,resistance:100,speed:20,maxHp:1000,maxMana:100};
 const input={fighters:[{id:'a',stats,hp:500,mana:0,duelGemTraits:{lifeSteal:.18}},{id:'b',stats:{...stats,attack:1,speed:10},hp:10,mana:0}],seed:6,maxRounds:1};
 const r=resolveLegacyDuel(input),e=r.events.find(e=>e.type==='damage'&&e.side===0&&e.amount>0);
 assert.ok(e);assert.equal(e.amount,10);assert.ok(e.rawDamage>e.amount);assert.equal(r.fighters[1].hp,0);
 const healed=r.events.filter(e=>e.type==='lifeSteal'&&e.side===0).reduce((n,e)=>n+e.amount,0);
 assert.ok(healed<=Math.floor(e.amount*.18));
 assert.equal(battleDamageSummary(r.events,0,['damage'],'source').display,e.rawDamage);
 assert.deepEqual(r,resolveLegacyDuel(input));
});
