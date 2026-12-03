import test from 'node:test';import assert from 'node:assert/strict';import {beginOccupation,orderOccupation,settleOccupation} from '../src/d06-occupation.js';
test('capture delays ownership and reserves selected actual surviving troops',()=>{
 const site={id:'land-1-1',territoryGenerated:true,kind:'Dã địa',level:2},q={nodeId:site.id,territoryOrder:'capture',battleId:'battle'};
 const s={world:{territory:{[site.id]:{owned:false}}},queues:{march:{...q,phase:'RETURNING',startAt:1000,finishAt:2000,returnPayload:{remaining:{a:12},squads:[]}}},reports:[]};
 assert.equal(beginOccupation(s,q,site,1000),true);assert.equal(s.world.territory[site.id].owned,false);
 orderOccupation(s,{type:'confirmOccupation',troopId:'a',count:3},2000,[{id:'a',mobileSourceId:'1001'}]);
 assert.equal(settleOccupation(s,2000+9*60000-1,()=>true),false);
 assert.equal(settleOccupation(s,2000+9*60000,()=>true),true);assert.equal(s.world.territory[site.id].owned,true);assert.equal(s.world.territory[site.id].garrison.a,3);assert.equal(s.queues.march.returnPayload.remaining.a,9);assert.equal(s.queues.march.phase,'RETURNING');
 assert.equal(settleOccupation(s,9999999,()=>true),false);
});
