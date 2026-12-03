import test from 'node:test';
import assert from 'node:assert/strict';
import {stageMarchReturn,settleMarchReturn,settleReturnCargo} from '../src/d06-return.js';
test('R7 return reserves real survivors, wounds and raid cargo until arrival; settlement once',()=>{
 const q={battleId:'r7',troops:{a:10},startAt:1000,finishAt:3000,territoryOrder:'raid'};
 const s={army:{a:11},wounded:{a:3},resources:{food:22},queues:{march:null},reports:[{combatBattleId:'r7'}]};
 const b={settlement:[{remaining:{a:6},wounded:{a:3},dead:{a:1}}],sides:[{squads:[]}]};
 stageMarchReturn(s,q,b,{food:12},3000);
 assert.equal(s.army.a,5);assert.equal(s.wounded.a,0);assert.equal(s.resources.food,10);
 assert.equal(s.queues.march.finishAt,5000);assert.equal(settleMarchReturn(s,4999,()=>15,()=>{}),false);
 assert.equal(settleMarchReturn(s,5000,()=>15,()=>{}),true);assert.equal(s.army.a,11);assert.equal(s.wounded.a,3);assert.equal(s.resources.food,15);
 assert.equal(s.d08Runtime.returnCargo.r7.cargo.food,7);
 assert.equal(settleMarchReturn(s,5001,()=>30,()=>{}),false);
 settleReturnCargo(s,()=>30);assert.equal(s.resources.food,22);assert.equal(s.d08Runtime.returnCargo.r7,undefined);
});
