import test from 'node:test';
import assert from 'node:assert/strict';
import {createNewGame,doAction,unlockedChapter} from '../src/engine.js';
import {TERRITORY_HOME,territoryFind,validateTerritoryOrder} from '../src/territory-r5.js';
import {militaryAction,militaryParty,militaryHeroStatus,militaryPreview} from '../src/world-command.js';
test('hero-first exact G03 preview conserves Save v4 and paid squad',()=>{
 let s=createNewGame('WC',1810000000000),h=s.heroes[0],unit=Object.keys(s.army).find(id=>s.army[id]>0);
 s=doAction(s,{type:'setSourceTroops',heroId:h.id,troopId:unit,count:s.army[unit]},s.lastTickAt);
 const draft={mode:'march',originCityId:'capital',commanderIds:[h.id],sourceOwned:true,territoryOrder:'raid',combatMode:'squad-auto'};
 const node=territoryFind('flat',1,TERRITORY_HOME.x,TERRITORY_HOME.y,null,s,n=>{try{validateTerritoryOrder(s,n.id,'raid',s.lastTickAt,unlockedChapter(s));militaryPreview(s,militaryAction(s,{...draft,nodeId:n.id}));return true}catch{return false}});
 assert.ok(node);
 const before=JSON.stringify(s),action=militaryAction(s,{...draft,nodeId:node.id}),quote=militaryPreview(s,action);
 assert.equal(JSON.stringify(s),before);
 assert.equal(quote.count,s.heroes[0].sourceSquad[unit]);assert.deepEqual(quote.commanders,[h.id]);
 assert.throws(()=>militaryAction(s,{...draft,nodeId:node.id,commanderIds:[]}));
 const next=doAction(s,action,s.lastTickAt);assert.equal(next.version,4);assert.equal(militaryHeroStatus(next,next.heroes[0],'capital'),'Đang hành quân');assert.equal(militaryParty(next,'capital',true).length,0);
 assert.deepEqual(next.queues.march.commanderIds,[h.id]);assert.equal(next.queues.march.foodCarried,quote.food);
});
