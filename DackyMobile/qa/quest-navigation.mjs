import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {BUILDINGS} from '../src/catalog.js';
import {createNewGame,constructionQueueCapacity,allConstructionQueues,quoteBuilding,doAction,migrateSave,advance} from '../src/engine.js';
import {D07_CHAPTERS} from '../src/d07-runtime.js';
import {D07_CYCLES} from '../src/d07-flex-runtime.js';
import {questDestination,guideQuestObjective} from '../src/quest-navigation.js';
const t=Date.now(),fresh=createNewGame('QA 3 thợ xây',t);
for(let level=1;level<=30;level++){const state=structuredClone(fresh);state.levels.citadel=level;assert.equal(constructionQueueCapacity(state),level>=30?5:level>=22?4:3);}
let s=fresh;const built=[];
for(const b of BUILDINGS.slice().sort((a,b)=>Object.values(quoteBuilding(fresh,a.id)?.cost||{}).reduce((n,x)=>n+x,0)-Object.values(quoteBuilding(fresh,b.id)?.cost||{}).reduce((n,x)=>n+x,0))){
 if(built.length===3)break;
 const q=quoteBuilding(s,b.id);
 if(!q||q.locked||q.maxed||!Object.entries(q.cost).every(([k,v])=>s.resources[k]>=v))continue;
 try{s=doAction(s,{type:'upgrade',buildingId:b.id},t);built.push(b.id);}catch{}
}
assert.equal(built.length,3,'Three concurrent orders must be reachable from real starter resources');
assert.equal(allConstructionQueues(s).length,3);
assert.throws(()=>doAction(s,{type:'upgrade',buildingId:'housing'},t),/hàng đợi/);
s=migrateSave(JSON.parse(JSON.stringify(s)),t);
assert.equal(s.version,4);assert.equal(allConstructionQueues(s).length,3);
const finish=Math.ceil(Math.max(...allConstructionQueues(s).map(x=>x.queue.finishAt)))+1;
s=advance(s,finish).state;assert.equal(allConstructionQueues(s).length,0);
for(const id of built)assert.equal(s.levels[id],fresh.levels[id]+1);
const objectives=D07_CHAPTERS.flatMap(c=>c.tasks.flatMap(x=>x.objectives));
for(const o of [...objectives,...D07_CYCLES.map(x=>x.objective)])assert.ok(questDestination(o),'Missing route: '+JSON.stringify(o));
for(const [action,focus] of [['upgrade','building'],['train','train'],['equip','gear'],['setSourceTroops','formation'],['recruit','recruit'],['territoryScout','scout'],['march','raid']])assert.equal(questDestination(guideQuestObjective({action,data:{buildingId:'housing'}})).focus,focus);
await mkdir('qa/quest-navigation-evidence',{recursive:true});
const result={status:'PASS',save:s.version,built,capitalCapacity:3,lateCapacity:5,mainObjectives:objectives.length,cycleRows:D07_CYCLES.length};
await writeFile('qa/quest-navigation-evidence/engine.json',JSON.stringify(result,null,2));
console.log('QUEST NAVIGATION ENGINE '+JSON.stringify(result));

// The existing branch workflow runs this focused regression without a new workflow.
await import('./total-gameplay-closure.mjs');
