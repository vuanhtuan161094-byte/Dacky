import test from 'node:test';import assert from 'node:assert/strict';
import {landMove,settleLandMoves} from '../src/d06-land-moves.js';
import {territoryAt,TERRITORY_HOME} from '../src/territory-r5.js';
import {createNewGame} from '../src/engine.js';
import {TROOPS} from '../src/catalog.js';
import {landReach,landReachable} from '../src/d06-geography.js';
import {territorySite} from '../src/territory-r5.js';
test('timed land transfer reserves real troops, return and abandonment settle once',()=>{
 const now=1800000000000,s=createNewGame('Land move',now),id=TROOPS.find(t=>String(t.mobileSourceId)==='1000').id;let site;
 const reach=landReach(s,TERRITORY_HOME,territorySite);for(let dy=-10;dy<=10&&!site;dy++)for(let dx=-10;dx<=10&&!site;dx++){const n=territoryAt(TERRITORY_HOME.col+dx,TERRITORY_HOME.row+dy,s);if(n?.territoryGenerated&&!n.specialMountain&&!n.landmarkReserved&&n.level>0&&n.mapTerrain!=='water'&&landReachable(reach,n))site=n;}
 assert.ok(site);s.world.territory[site.id]={owned:true,ownerVersion:1,garrison:{},terrain:site.mapTerrain,level:site.level,guardCount:site.enemy.formation[0].count};s.army[id]=100;s.resources.food=10000;
 landMove(s,{type:'territoryGarrison',nodeId:site.id,troopId:id,count:10},now,TROOPS);const a=Object.values(s.d08Runtime.landMoves)[0];assert.equal(s.army[id],90);assert.equal(s.world.territory[site.id].garrison[id],undefined);settleLandMoves(s,a.finishAt-1,TROOPS);assert.equal(s.world.territory[site.id].garrison[id],undefined);settleLandMoves(s,a.finishAt,TROOPS);assert.equal(s.world.territory[site.id].garrison[id],10);
 landMove(s,{type:'territoryAbandon',nodeId:site.id},a.finishAt,TROOPS);const b=Object.values(s.d08Runtime.landMoves)[0];assert.equal(s.world.territory[site.id].owned,true);assert.equal(s.world.territory[site.id].withdrawing,true);settleLandMoves(s,b.finishAt,TROOPS);assert.equal(s.world.territory[site.id].owned,false);assert.equal(s.army[id],100);settleLandMoves(s,b.finishAt+1,TROOPS);assert.equal(s.army[id],100);
});
