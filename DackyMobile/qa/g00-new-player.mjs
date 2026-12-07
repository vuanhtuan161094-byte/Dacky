// No fixture gifts, no mutation of player resources, no forced results.
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {createNewGame,migrateSave,advance,doAction,newPlayerGuide,heroCombatDetails,inspectManualBattle,quoteBuilding,SAVE_VERSION} from '../src/engine.js';
import {D07_CHAPTERS,d07TaskQuote,d07ChapterOpen} from '../src/d07-runtime.js';
import {ITEMS} from '../src/catalog.js';
import {quoteBattleArtifacts} from '../src/battle-command-ui.js';
const now0=1796608365918;
let now=now0,s=createNewGame('QA G00 Tân Chủ',now),trace=[],castEvents=[];
const itemIds=()=>s.items.map(id=>String(ITEMS.find(x=>x.id===id)?.mobileSourceId||id));
assert.equal(SAVE_VERSION,4);assert.equal(s.version,4);assert.deepEqual(s.resources,{food:1600,timber:1300,stone:1150,iron:1200,gold:950,jade:6});
assert.ok(itemIds().includes('5061')&&itemIds().includes('5040')&&!s.items.includes('item-07'));
const old=structuredClone(s);old.items=old.items.filter(id=>!['item-1813','item-1729'].includes(id));old.items.push('item-07');
const migrated=migrateSave(old,now);assert.ok(migrated.items.includes('item-07')&&!migrated.items.includes('item-1813')&&!migrated.items.includes('item-1729'),'Old save must not receive starter gifts');
function action(type,data={}){s=doAction(s,{type,...data,commandId:'g00-test-'+trace.length},now);trace.push({type,data,now,resources:{...s.resources},progress:s.tutorialStep});}
function settle(){
 const q=s.queues.march||s.queues.construction||s.queues.training;
 if(q?.finishAt>now){now=Math.ceil(q.finishAt);s=advance(s,now).state;return true;}return false;
}
for(let i=0;i<80&&s.levels.citadel<3;i++){
 const g=newPlayerGuide(s);
 if(s.queues.march?.arrivedAt&&s.queues.march.combatMode==='manual'&&s.queues.march.phase!=='RETURNING'){
  const snap=inspectManualBattle(s),round=(s.queues.march.battleCommands||[]).length+1;
  if(round===1){
   const hero=s.heroes.find(h=>h.id==='hero-01'),q=quoteBattleArtifacts(hero,snap.initialSides[0]);
   assert.ok(q.find(a=>a.id==='5061')?.eligible&&q.find(a=>a.id==='5040')?.eligible);
   action('battleCommand',{round,stance:'balanced',artifactId:'5061',artifactId2:'5040'});
   const events=inspectManualBattle(s)?.result?.rounds?.[0]?.events||s.reports.find(r=>r.rounds?.length)?.rounds?.[0]?.events||[];
   castEvents=events.filter(x=>x.type==='artifactCast'&&x.side===0);
   assert.deepEqual(castEvents.map(x=>[String(x.artifactId),x.manaCost]),[['5061',120],['5040',150]]);
  }else action('battleAuto');
  continue;
 }
 if(g.wait){assert.ok(settle(),'No scheduled task for '+g.title);continue;}
 assert.ok(g.action&&!g.blocked&&!g.action.startsWith('view-'),JSON.stringify(g));
 action(g.action,g.data);
 if(s.queues.construction||s.queues.training||s.queues.march&&!s.queues.march.arrivedAt)settle();
}
assert.equal(s.levels.citadel,3,'Must reach citadel 3 using only earned resources');
assert.ok(d07ChapterOpen(s,1));assert.ok(D07_CHAPTERS[0].tasks.every(t=>d07TaskQuote(s,t).done&&d07TaskQuote(s,t).claimed));
assert.equal(s.tutorialStep,6);assert.ok(s.heroes.some(h=>h.id==='hero-02'));assert.ok(s.reports.some(r=>r.victory));assert.equal(castEvents.length,2);
assert.throws(()=>doAction(s,{type:'claimD07Task',questId:'d07-c1-q6'},now),'No duplicate transition reward');
const reloaded=migrateSave(JSON.parse(JSON.stringify(s)),now);assert.equal(reloaded.tutorialStep,6);assert.equal(reloaded.levels.citadel,3);
await mkdir('qa/g00-evidence',{recursive:true});
const result={status:'PASS',head:process.env.GITHUB_SHA||'local',elapsedMinutes:(now-now0)/60000,trace,castEvents,resources:s.resources,tutorialStep:s.tutorialStep,chapters:D07_CHAPTERS[0].tasks.map(t=>({id:t.id,...d07TaskQuote(s,t)})),next:newPlayerGuide(s)};
await writeFile('qa/g00-evidence/engine-route.json',JSON.stringify(result,null,2));
console.log('G00 CLEAN ROUTE '+JSON.stringify({minutes:result.elapsedMinutes,actions:trace.length,casts:castEvents.map(x=>[x.artifactId,x.manaCost]),resources:s.resources,tutorialStep:s.tutorialStep,city:s.levels.citadel}));
