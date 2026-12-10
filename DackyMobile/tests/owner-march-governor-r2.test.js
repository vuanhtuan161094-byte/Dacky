import test from 'node:test';
import assert from 'node:assert/strict';
import {PLAYER_MARCH_SPEED_MULTIPLIER,playerMarchDuration} from '../src/production-policy.js';
import {createNewGame,quoteDispatchTroops,doAction,migrateSave} from '../src/engine.js';
import {governorEligible,governorItemPoints} from '../src/d05-governance.js';
test('owner march x20 retains a one-second minimum and scales new duration quotes',()=>{
 assert.equal(PLAYER_MARCH_SPEED_MULTIPLIER,20);assert.equal(playerMarchDuration(3600000),180000);assert.equal(playerMarchDuration(60000),3000);assert.equal(playerMarchDuration(2000),1000);
});
test('dispatch quote and governor candidates obey station and reserve',()=>{
 const now=1810000000000,s=createNewGame('Điều quân',now),h=s.heroes[0],troop=Object.keys(s.army).find(id=>s.army[id]>0);
 assert.equal(quoteDispatchTroops(s,'missing',[h.id],troop),0);
 assert.equal(quoteDispatchTroops(s,'capital',[h.id,h.id],troop),0);
 h.assigned=false;h.sourceSquad={};
 assert.equal(governorEligible(s,h,'capital'),true);assert.equal(governorEligible(s,h,'missing'),false);
 assert.ok(governorItemPoints(h)>=0);
 s.levels.government=1;
 const a=doAction(s,{type:'assignGovernor',cityId:'capital',heroId:h.id},now);
 assert.equal(a.d08Runtime.governors.capital,h.id);assert.equal(quoteDispatchTroops(a,'capital',[h.id],troop),0);
 const b=migrateSave(JSON.parse(JSON.stringify(a)),now);assert.equal(b.d08Runtime.governors.capital,h.id);
});
