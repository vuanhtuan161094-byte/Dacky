// QA only: a real arrived battle and a completed report from existing engine.
import {migrateSave,doAction,advance,marchTroopCapacity,inspectManualBattle} from '../src/engine.js';
import {readFile,writeFile} from 'node:fs/promises';
import {premiumCombatNumbers} from '../src/premium-art.js';
import {WORLD_NODES,TROOPS} from '../src/catalog.js';
const s0=JSON.parse(await readFile('qa/playtest/visual-product.json','utf8'));
const now=s0.lastTickAt+1000;
let s=migrateSave(s0,now);s.settings.effects=true;s.settings.reducedMotion=false;s.profile.name='QA Chiến Trường';
const troopId=Object.entries(s.army).sort((a,b)=>b[1]-a[1])[0]?.[0],count=Math.min(s.army[troopId],marchTroopCapacity(s),1200);
if(!troopId||count<1)throw Error('Missing legal troops');
s=doAction(s,{type:'march',nodeId:'node-001',troopId,count,combatMode:'squad'},now);
if(!s.queues.march)throw Error('No actual march');
s=advance(s,Math.ceil(s.queues.march.finishAt)).state;
const q=s.queues.march;
if(!q?.arrivedAt||!inspectManualBattle(s))throw Error('No real manual battle');
await writeFile('qa/playtest/p5-arrived.json',JSON.stringify(s));
const done=doAction(s,{type:'battleAuto'},s.lastTickAt);
const report=done.reports.find(r=>r.combatBattleId===q.battleId);
if(!report?.rounds?.some(r=>r.sides?.length===2&&r.events?.length))throw Error('No real report');
done.profile.name='QA Chiến Báo';
await writeFile('qa/playtest/p5-replay.json',JSON.stringify(done));
const rounds=report.rounds.filter(r=>r.sides?.length===2).map(r=>({events:(r.events||[]).map(e=>e.type),numbers:premiumCombatNumbers(r.events||[]),vitals:r.sides.map(x=>({hp:x.vitality,maxHp:x.maxVitality,mp:x.mana,maxMp:x.maxMana}))}));
const meta={reportId:report.id,battleId:q.battleId,troopId,count,rounds,fixtureOnly:true,saveVersion:done.version};
if(!rounds.some(r=>r.numbers.some(n=>n.hp>0||n.loss>0||n.heal>0)))throw Error('No recorded numerical damage');
await writeFile('qa/playtest/p5-combat-meta.json',JSON.stringify(meta,null,2));
console.log('P5 REAL ENGINE FIXTURE '+JSON.stringify(meta));

/* P7: find a legal real encounter whose ACTIVE stack count supports 3x3 on both sides.
   No enemy stack or report is synthesized. Separate disposable save only. */
const known=id=>TROOPS.some(t=>t.id===id||String(t.mobileSourceId)===String(id).match(/\d{4}/)?.[0]);
const activeStacks=row=>{
 if(!row?.squadStacks)return row?.stacks||[];
 const roster=[row,...(row.reserves||[])];
 const at=roster.findIndex((c,i)=>c.vitality>0&&(row.squadStacks[i]||[]).some(t=>t.count>0));
 return at<0?[]:row.squadStacks[at];
};
const visibleCount=row=>activeStacks(row).filter(t=>known(t.id||t.unitId)).reduce((n,t)=>n+Math.max(0,Math.floor(Number(t.count)||0)),0);
let dense=null,attempts=[];
for(const node of WORLD_NODES.filter(n=>!n.isBoss&&!s0.world.captures.includes(n.id)).sort((a,b)=>(a.kind==='Danh thành')-(b.kind==='Danh thành')||a.chapter-b.chapter).slice(0,65)){
 try{
  let candidate=migrateSave(structuredClone(s0),now);
  candidate.settings.effects=true;candidate.settings.reducedMotion=false;candidate.profile.name='QA Đội Hình 3×3';
  candidate=doAction(candidate,{type:'march',nodeId:node.id,troopId,count,combatMode:'squad'},now);
  if(!candidate.queues.march)continue;
  candidate=advance(candidate,Math.ceil(candidate.queues.march.finishAt)).state;
  const snap=inspectManualBattle(candidate),counts=(snap?.initialSides||[]).map(visibleCount);
  attempts.push({node:node.id,counts});
  if(counts.length===2&&counts.every(n=>n>=9)){
   dense={node:node.id,name:node.name,counts,version:candidate.version};
   await writeFile('qa/playtest/p7-dense.json',JSON.stringify(candidate));break;
  }
 }catch(err){attempts.push({node:node.id,error:String(err.message||err)});}
}
await writeFile('qa/playtest/p7-dense-meta.json',JSON.stringify({dense,attempts},null,2));
console.log('P7 DENSE REAL ENCOUNTER '+JSON.stringify({dense,attempts:attempts.length}));
