import test from 'node:test';import assert from 'node:assert/strict';
import {resolveLegacyDuel} from '../src/combat/legacy-duel.js';
const stats={attack:200,magic:100,defense:100,resistance:100,speed:20,maxHp:1000,maxMana:100};
const duel=(rate,seed)=>resolveLegacyDuel({fighters:[{id:'a',stats,hp:500,mana:0,duelGemTraits:{lifeSteal:rate}},{id:'b',stats:{...stats,speed:10},hp:1000,mana:0}],seed,maxRounds:1});
test('D03 zero MP allows normal hits and D04 leech uses actual non-overkill HP',()=>{
 const a=duel(.08,1),b=duel(.18,1);
 assert.ok(!a.events.some(e=>e.type==='cast'));const heals=r=>r.events.filter(e=>e.type==='lifeSteal'&&e.side===0).reduce((n,e)=>n+e.amount,0);
 assert.ok(heals(a)>0);assert.ok(heals(b)>heals(a));const dealt=a.events.filter(e=>e.type==='damage'&&e.side===0).reduce((n,e)=>n+e.amount,0);assert.ok(heals(a)<=Math.floor(dealt*.08));
});
test('D03 normal hit can occur without any defensive reaction',()=>{
 const r=duel(0,12345);const hit=r.events.find(e=>e.type==='damage'&&e.side===0);assert.ok(hit);assert.equal(hit.amount,100);
});
