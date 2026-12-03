import test from 'node:test';
import assert from 'node:assert/strict';
import {registerWounds,tickTreatment,cancelTreatment} from '../src/d06-treatment.js';
const troops=[{id:'a',mobileSourceId:'1001'}],start=1000,day=86400000;
const state=(count,level=1)=>({levels:{clinic:level},cityPlots:{},wounded:{a:count},army:{},resources:{food:1000000,timber:1000000,stone:1000000,iron:1000000,gold:1000000}});
test('D02 treatment pays exact 30% and completes once even after offline cap',()=>{
 const s=state(20);let q=tickTreatment(s,troops,start);
 assert.equal(q.admitted,20);assert.equal(s.army.a,undefined);assert.equal(s.resources.food,999730);
 assert.equal(q.nextAt,start+150000);
 tickTreatment(s,troops,start+day*2);assert.equal(s.army.a,20);assert.equal(s.wounded.a,undefined);
 tickTreatment(s,troops,start+day*3);assert.equal(s.army.a,20);
});
test('D02 overflow is measured in population and starts on arrival',()=>{
 const s=state(5010);registerWounds(s,troops,start);let q=tickTreatment(s,troops,start);
 assert.equal(q.admitted,5000);assert.equal(q.waiting,10);
 tickTreatment(s,troops,start+day);assert.equal(s.d08Runtime.treatment.dead,0);assert.equal(s.army.a,5010);
 const blocked=state(10,0);tickTreatment(blocked,troops,start);tickTreatment(blocked,troops,start+day);assert.equal(blocked.d08Runtime.treatment.dead,10);assert.equal(blocked.wounded.a,undefined);
});
test('cancel refunds unused cost without recreating troops or resetting deadline',()=>{
 const s=state(20);let q=tickTreatment(s,troops,start),b=q.batches[0];
 cancelTreatment(s,b.id,start+75000);assert.equal(s.resources.food,999865);assert.equal(s.wounded.a,20);assert.equal(s.army.a,undefined);
});
test('no funds is not overflow when beds are available',()=>{
 const s=state(10);s.resources.food=0;tickTreatment(s,troops,start);tickTreatment(s,troops,start+day*2);assert.equal(s.wounded.a,10);assert.equal(s.d08Runtime.treatment.dead,0);
});
