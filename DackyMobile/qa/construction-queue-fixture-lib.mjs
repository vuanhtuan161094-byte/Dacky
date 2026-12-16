import {createNewGame,doAction,allConstructionQueues,storageCapacity} from '../src/engine.js';
import {ITEMS} from '../src/catalog.js';
export function fixture(now=Date.now()){
 let s=createNewGame('Construction QA',now);s.levels.citadel=10;s.levels.storehouse=20;s.levels.government=2;s.levels.training=1;
 for(const k of Object.keys(s.resources))s.resources[k]=15000;s.resources.jade=5000;
 s=doAction(s,{type:'upgradePlot',plotId:'o1',buildingId:'farm'},now);
 s=doAction(s,{type:'upgradePlot',plotId:'o2',buildingId:'farm'},now);
 const item=ITEMS.find(i=>String(i.mobileSourceId)==='4001');if(!item)throw Error('4001 missing');
 s.items.push(item.id,item.id,item.id);
 // Ensure this isolated fixture has room for the refund; production storage rules are unchanged.
 for(const k of ['food','timber','stone','iron','gold'])s.resources[k]=Math.min(s.resources[k],Math.floor(storageCapacity(s,k)/2));
 // Isolated test fixture: extend both active timers to 30 min to exercise partial speed-up.
 for(const {queue:q} of allConstructionQueues(s)){q.finishAt=now+1800000;q.originalDurationMs=1800000;}
 return {s,itemId:item.id};
}
