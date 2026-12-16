import test from 'node:test';import assert from 'node:assert/strict';
import {fixture} from '../qa/construction-queue-fixture-lib.mjs';
import {allConstructionQueues,constructionCancelQuote,constructionSpeedQuote,doAction} from '../src/engine.js';
test('targeted speed-up, original duration, actual refund, no duplicate cancel',()=>{
 const T=1700000000000,{s,itemId}=fixture(T);const [a,b]=allConstructionQueues(s);
 const n=doAction(s,{type:'useItem',itemId,queueKey:b.key,queueStartAt:b.queue.startAt},T);
 const [x,y]=allConstructionQueues(n);assert.equal(x.queue.finishAt,a.queue.finishAt);assert.equal(y.queue.finishAt,b.queue.finishAt-900000);
 assert.equal(n.items.filter(i=>i===itemId).length,s.items.filter(i=>i===itemId).length-1);
 const quote=constructionCancelQuote(n,y.key,y.queue.startAt,T);assert.equal(quote.available,true,quote.reason);assert.equal(quote.remaining,0.5);
 for(const [k,v] of Object.entries(quote.refund))assert.equal(v,Math.floor((y.queue.cost[k]||0)*0.8*0.5));
 const action={type:'cancelConstruction',queueKey:y.key,queueStartAt:y.queue.startAt,commandId:'construction-test-cancel'};
 const after=doAction(n,action,T);assert.equal(allConstructionQueues(after).length,1);assert.equal(allConstructionQueues(after)[0].key,x.key);
 for(const [k,v] of Object.entries(quote.refund))assert.equal(after.resources[k]-n.resources[k],v);
 const again=doAction(after,action,T);assert.deepEqual(again.resources,after.resources);
});

test('finish consumes lowest available tiers, exact target and no partial debit on insufficient items',()=>{
 const T=1700000000000,{s,itemId}=fixture(T);const [a,b]=allConstructionQueues(s);const q=constructionSpeedQuote(s,b.key,b.queue.startAt,T);assert.equal(q.canFinish,true);assert.deepEqual(q.plan.map(({itemId,count})=>({itemId,count})),[{itemId,count:2}]);
 const action={type:'finishConstruction',queueKey:b.key,queueStartAt:b.queue.startAt,plan:q.plan};const after=doAction(s,action,T);assert.equal(allConstructionQueues(after).length,1);assert.equal(allConstructionQueues(after)[0].key,a.key);assert.equal(after.items.filter(i=>i===itemId).length,s.items.filter(i=>i===itemId).length-2);assert.equal(after.cityPlots.o2.level,1);
 const poor=structuredClone(s);poor.items=poor.items.filter(i=>i!==itemId);assert.throws(()=>doAction(poor,action,T),/Không đủ/);assert.equal(allConstructionQueues(poor).length,2);
});
