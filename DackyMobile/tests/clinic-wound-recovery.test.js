import test from 'node:test';
import assert from 'node:assert/strict';
import {advance,createNewGame} from '../src/engine.js';
import {TROOPS} from '../src/catalog.js';
import {d08Troop} from '../src/d08-runtime.js';
const at=1800000000000,unit=TROOPS.find(t=>String(t.mobileSourceId)==='1000'),row=d08Troop(unit.mobileSourceId);
test('D02 clinic admits paid wounds, keeps them in the ledger until treatment finishes',()=>{
 let s=createNewGame('Clinic test',at);s.levels.clinic=1;s.army={};s.wounded={[unit.id]:10};for(const key of Object.keys(row.cost))s.resources[key]=10000;
 const before={...s.resources};s=advance(s,at).state;const batch=s.d08Runtime.treatment.batches.find(b=>b.status==='ADMITTED');assert.ok(batch);assert.equal(batch.count,10);assert.equal(s.army[unit.id]||0,0);
 for(const [k,v] of Object.entries(row.cost))assert.equal(before[k]-s.resources[k],Math.ceil(v*10*.3),k);
 s=advance(s,batch.finishAt-1).state;assert.equal(s.wounded[unit.id],10);s=advance(s,batch.finishAt).state;assert.equal(s.wounded[unit.id]||0,0);assert.equal(s.army[unit.id],10);s=advance(s,batch.finishAt+1).state;assert.equal(s.army[unit.id],10);
});
test('D02 without clinic overflow expires only after the original 24-hour deadline',()=>{
 let s=createNewGame('No clinic',at);s.levels.clinic=0;s.army={};s.wounded={[unit.id]:100};s=advance(s,at).state;
 const batch=s.d08Runtime.treatment.batches[0];assert.equal(batch.deadline,at+86400000);s=advance(s,batch.deadline-1).state;assert.equal(s.wounded[unit.id],100);assert.equal(s.army[unit.id]||0,0);
 s=advance(s,batch.deadline).state;assert.equal(s.wounded[unit.id]||0,0);assert.equal(s.army[unit.id]||0,0);assert.equal(s.d08Runtime.treatment.dead,100);s=advance(s,batch.deadline+1).state;assert.equal(s.d08Runtime.treatment.dead,100);
});
