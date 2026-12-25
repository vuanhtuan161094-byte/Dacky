// QA only. Supply legal inventory/army preconditions, use actual Engine actions and real NPC catalog.
// Select a comparable native encounter; never manufacture opponent troops or receipts.
import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {createNewGame,migrateSave,doAction,advance,marchTroopCapacity,quoteDispatchTroops,inspectManualBattle,heroCombatDetails} from '../src/engine.js';
import {HEROES,ITEMS,TROOPS,WORLD_NODES,MOBILE_SOURCE_DATABASE} from '../src/catalog.js';
import {d08Troop} from '../src/d08-runtime.js';
import {d08Item} from '../src/d08-content-runtime.js';
import {ARTIFACT_SLOTS} from '../src/source-v4.js';
import {g02Site} from '../src/g02-factions.js';
import {buildSourceIndex} from '../src/combat/source-rules.js';
import {canEquip,artifactManaCost} from '../src/combat/army-artifacts.js';
import {PRODUCT_POLICY,planNpcSquads,npcSourceFormation} from '../src/combat/product-v13.js';
import {getMountainBattles,getEndgameBattles,d06BuzhouWave} from '../src/pve-campaign.js';
import {LEGACY_ELFLAND_LOCATIONS} from '../src/legacy-elfland-catalog.js';
import {quoteBattleArtifacts,artifactVfxProfile} from '../src/battle-command-ui.js';
import {battleTimeline,battlePlaybackMs} from '../src/battle-presentation.js';
const original=JSON.parse(await readFile('qa/playtest/visual-product.json','utf8'));

 // Runtime-first is a presentation scope, not a replacement for the strict legacy control assertions.
 // Use actual G03 dispatch and current source encounters; never inject enemy troops or combat events.
if(process.argv.includes('--runtime-first')){
 const at=Date.now(),base=structuredClone(original);
 base.profile.name='QA Combat Runtime';
 base.lastTickAt=at;base.settings.effects=true;base.settings.reducedMotion=false;base.settings.autosave=true;
 base.world.g02.nextAt=at+7*86400000;
 const party=base.heroes.filter(h=>HEROES.find(d=>d.id===h.id)?.mobileSourceId).slice(0,2).map(h=>h.id);
 assert.equal(party.length,2);
 for(const h of base.heroes){
  h.assigned=party.includes(h.id);
  if(h.assigned){
   // Prepared QA-only homogeneous reserve party, not earned progression.
   for(const [id,n] of Object.entries(h.sourceSquad||{}))base.army[id]=(base.army[id]||0)+n;
   h.sourceSquad={};h.squadWeight=50;
   h.combatVitality=heroCombatDetails(h,base).commander.maxVitality;
   h.combatMana=heroCombatDetails(h,base).commander.maxMana;h.combatUpdatedAt=at;
  }
 }
 const ready=migrateSave(base,at),byId=new Map(TROOPS.map(t=>[t.id,t]));
 const qty=row=>(row?.squadStacks?.[0]||row?.stacks||[]).reduce((n,t)=>n+Number(t.count||0),0);
 const attempts=[],cases=[];
 // One targeted catalog audit, reused by the same runtime fixture. It reports
 // unresolved identities and hard six-slot source conflicts, not visual PASS.
 const names=new Set(Object.values(buildSourceIndex(MOBILE_SOURCE_DATABASE).heroes).map(h=>h.name));
 const audit={checked:0,byKind:{},unresolvedSlots:0,blocked:[]};
 const checkPlan=(node,formation)=>{
  if(!formation?.length)return;
  audit.checked++;audit.byKind[node.kind]=(audit.byKind[node.kind]||0)+1;
  try{
   const plan=planNpcSquads(formation,names,node.enemy?.commander??formation[0]?.commander);
   const sum=(rows,key)=>Object.fromEntries([...rows.reduce((m,x)=>m.set(x[key],(m.get(x[key])||0)+x.count),new Map())].sort(([a],[b])=>a.localeCompare(b)));
   assert.deepEqual(sum(plan,'unitId'),sum(formation,'unitId'));
   const labels=plan.map(x=>x.name||x.sourceLabel).filter(Boolean);assert.equal(new Set(labels).size,labels.length);
   audit.unresolvedSlots+=plan.filter(x=>!x.name).length;
  }catch(e){audit.blocked.push({id:node.id,kind:node.kind,error:String(e.message||e)});}
 };
 // CI437 / CI445 catalog audit is locked. Check only the new actual encounter snapshots.
 audit.inherited='CI437 9183 formations; CI445 confirmed. No catalog re-audit in Battle Screen R1.';
 const checkFrozen=(initial)=>{
  for(const side of initial){
   assert.ok(side.squadStacks?.length);
   assert.ok(side.squadStacks.every(g=>g.length<=1),'Mixed frozen squad');
   const totals={};for(const g of side.squadStacks)for(const t of g)totals[t.id]=(totals[t.id]||0)+t.count;
   assert.deepEqual(totals,Object.fromEntries(side.stacks.map(t=>[t.id,t.count])));
  }
 };
 const groups=[
  ['field',n=>n.kind==='Dã địa'],
  ['siege',n=>n.kind==='Danh thành'&&n.mobileCityId&&Number(n.mobileWallLevel??n.wallLevel)>0],
  ['immortal',n=>/Tiên sơn|Tiên Sơn/.test(n.kind)],
  ['boss',n=>n.kind==='Boss']
 ];
 for(const [kind,match] of (process.argv.includes('--boss-only')?groups.filter(([kind])=>kind==='boss'):process.argv.includes('--replay21')?groups.slice(0,1):groups)){
  let chosen=null;
  const pool=kind==='boss'?getEndgameBattles().filter(n=>!n.previousId):WORLD_NODES;
  const nodes=pool.filter(n=>match(n)&&!n.isBoss&&!ready.world.captures.includes(n.id)&&n.enemy?.formation?.length).sort((a,b)=>a.chapter-b.chapter);
  outer:for(const node of nodes){
   const actual=kind==='boss'?node:g02Site(ready,node);
   const enemyRows=kind==='boss'
    ?TROOPS.filter(t=>t.mobileSourceId&&d08Troop(t.mobileSourceId)).sort((a,b)=>Number(b.attack||0)-Number(a.attack||0)).slice(0,3).map(t=>({unitId:t.id,count:Math.max(9,...actual.enemy.formation.map(v=>v.count))}))
    :actual.enemy.formation.filter(t=>byId.has(t.unitId)&&t.count>0);
   for(const row of enemyRows.slice(0,3)){
    for(const factor of (kind==='boss'?[1,2,4,8,16,.5]:[2,4,1])){
     try{
      let s=structuredClone(ready);
      // Disposable historical admission only, not a synthetic battle result.
      // Existing legacy story-stage progression opens the first real advanced Boss.
      if(kind==='boss')s.world.storyStage=Math.max(Number(s.world.storyStage)||0,(node.chapter-1)*3);
      // One troop type only; exact current quote uses population-weighted capacity.
      const unit=row.unitId;s.army[unit]=Math.max(s.army[unit]||0,300000);
      s=migrateSave(s,at);
      const cap=quoteDispatchTroops(s,'capital',party,unit);
      const count=Math.min(cap,Math.max(18,Math.ceil(row.count*factor)));
      if(count<18)continue;
      s=doAction(s,{type:'march',nodeId:node.id,originCityId:'capital',commanderIds:party,troops:{[unit]:count},combatMode:'squad'},at);
      const order=s.queues.march;if(!order)continue;
      s=advance(s,Math.ceil(order.finishAt)).state;
      const q=s.queues.march,initial=inspectManualBattle(s)?.initialSides;
      if(!q?.arrivedAt||!initial||qty(initial[0])<(kind==='boss'?1:9)||qty(initial[1])<(kind==='boss'?1:9))continue;
      checkFrozen(initial);
      const trial=doAction(s,{type:'battleCommand',round:1,stance:'balanced',artifactId:null,artifactId2:null,armyId:q.armyId,armyVersion:q.version},s.lastTickAt);
      const snap=inspectManualBattle(trial),settled=trial.reports.find(r=>r.combatBattleId===q.battleId);
      const rounds=snap?.result?.rounds||settled?.rounds||[];
      const events=rounds[0]?.events||[];
      if(!events.some(e=>['hpDamage','pursuit','wallHit'].includes(e.type)&&Number(e.amount)>0))continue;
      // Prefer an actual multi-round encounter: after one manual round there must still be a live order.
      if(!snap||snap.finished||settled)continue;
      chosen={kind,node:node.id,name:node.name,armyId:q.armyId,battleId:q.battleId,party,unit,count,cap,initialCounts:initial.map(qty),enemySquads:initial[1].squadStacks,enemyRoster:[initial[1],...initial[1].reserves].map(c=>({instanceId:c.instanceId,name:c.name,npcAssignment:c.npcAssignment})),firstRoundEvents:events,playbackMs:battlePlaybackMs(events),fixture:'Prepared reserve party; actual G03 march and actual Engine round'};
      await writeFile('qa/playtest/combat-runtime-'+kind+'.json',JSON.stringify(s));
      break outer;
     }catch(e){if(attempts.length<120)attempts.push({kind,node:node.id,unit:row.unitId,error:String(e.message||e)});}
    }
   }
  }
  if(chosen)cases.push(chosen);else attempts.push({kind,error:'No legal multi-round candidate with 9+ representatives per side; scope remains open'});
 }
 if(process.argv.includes('--replay21')){
  assert.equal(cases.length,1,'Missing real field fixture');
  const c=cases[0];
  let s=JSON.parse(await readFile('qa/playtest/combat-runtime-'+c.kind+'.json','utf8'));
  s=migrateSave(s,s.lastTickAt);const q=s.queues.march;
  s=doAction(s,{type:'battleAuto',armyId:q.armyId,armyVersion:q.version},s.lastTickAt);
  const report=s.reports.find(r=>r.combatBattleId===c.battleId);
  assert.ok(report?.rounds?.length>1&&report.type==='army');
  await writeFile('qa/playtest/replay21.json',JSON.stringify(s));
  await writeFile('qa/playtest/replay21-meta.json',JSON.stringify({id:report.id,target:report.target,victory:report.victory,rounds:report.rounds.length,createdAt:s.profile.createdAt,receipt:JSON.stringify([String(report.id),String(report.combatBattleId)])}));
  process.exit(0);
 }
 if(process.argv.includes('--boss-only')){
  await writeFile('qa/playtest/combat-runtime-meta.json',JSON.stringify({cases,attempts,audit,layoutCases:[]},null,2));
  console.log('BOSS LIVE FIXTURE '+JSON.stringify({cases:cases.map(c=>({kind:c.kind,node:c.node,battleId:c.battleId,unit:c.unit,count:c.count})),attempts}));
  assert.equal(cases.length,1,'Missing legal actual Boss encounter; inspect attempts');
  process.exit(0);
 }
 // Six distinct real source commanders and heterogeneous army, homogeneous per squad.
 // Reuse existing field target candidates, prepare only disposable QA inventory.
 let mixed=null;
 const mbase=structuredClone(ready);
 const existing=new Set(mbase.heroes.map(h=>h.id));
 for(const d of HEROES.filter(d=>d.mobileSourceId&&!existing.has(d.id)).slice(0,Math.max(0,6-mbase.heroes.length))){
  mbase.heroes.push({id:d.id,level:40,xp:0,assigned:true,equipment:{},skillLevel:1,affinity:10,squadWeight:50});
 }
 const mparty=mbase.heroes.filter(h=>HEROES.find(d=>d.id===h.id)?.mobileSourceId).slice(0,6).map(h=>h.id);
 for(const h of mbase.heroes){
  h.assigned=mparty.includes(h.id);
  for(const [id,n] of Object.entries(h.sourceSquad||{}))mbase.army[id]=(mbase.army[id]||0)+n;
  h.sourceSquad={};h.squadWeight=50;
  if(h.assigned){const c=heroCombatDetails(h,mbase).commander;h.combatVitality=c.maxVitality;h.combatMana=c.maxMana;h.combatUpdatedAt=at;}
 }
 const available=TROOPS.filter(t=>t.mobileSourceId&&d08Troop(t.mobileSourceId));
 const distinct=[...new Map(available.map(t=>[d08Troop(t.mobileSourceId).family,t])).values()];
 const types=[...distinct,...available.filter(t=>!distinct.includes(t))].slice(0,6);
 if(mparty.length===6&&types.length===6){
  const options=WORLD_NODES.filter(n=>n.kind==='Dã địa'&&!mbase.world.captures.includes(n.id)&&n.enemy?.formation?.length).sort((a,b)=>a.chapter-b.chapter);
  outerMixed:for(const node of options.slice(0,20)){
   for(const n of [12,20,9]){
    try{
     let s=structuredClone(mbase);const troops=Object.fromEntries(types.map(t=>[t.id,n]));
     for(const t of types)s.army[t.id]=Math.max(s.army[t.id]||0,300000);
     s=migrateSave(s,at);
     s=doAction(s,{type:'march',nodeId:node.id,originCityId:'capital',commanderIds:mparty,troops,combatMode:'squad'},at);
     s=advance(s,Math.ceil(s.queues.march.finishAt)).state;
     const q=s.queues.march,initial=inspectManualBattle(s)?.initialSides;
     if(!initial||!q?.arrivedAt||initial[0].squadStacks.length!==6||initial[0].squadStacks.some(g=>g.length!==1)||qty(initial[1])<9)continue;
     checkFrozen(initial);
     const command={type:'battleCommand',round:1,stance:'balanced',artifactId:null,artifactId2:null,armyId:q.armyId,armyVersion:q.version};
     const trial=doAction(s,command,s.lastTickAt),snap=inspectManualBattle(trial);
     if(!snap||snap.finished)continue;
     const events=snap.result.rounds[0].events;
     if(!events.some(e=>e.type==='hpDamage'||e.type==='pursuit'))continue;
     const active=snap.result.rounds[0].sides[0],target=active.squads?.find(x=>x.status==='reserve'&&x.troops>0&&x.vitality!==0);
     if(!target)continue;
     const next=trial.queues.march,sw=doAction(trial,{type:'battleCommand',round:2,stance:'auto',switchTo:target.instanceId,artifactId:null,artifactId2:null,armyId:next.armyId,armyVersion:next.version},trial.lastTickAt);
     const switched=inspectManualBattle(sw),report=sw.reports.find(r=>r.combatBattleId===q.battleId);
     if(!(switched?.result?.rounds||report?.rounds||[])[1]?.events.some(e=>e.type==='commanderSwitch'&&e.side===0&&e.toSquadId===target.instanceId))continue;
     mixed={kind:'mixed',node:node.id,name:node.name,armyId:q.armyId,battleId:q.battleId,party:mparty,types:types.map(t=>t.id),ownSquads:initial[0].squadStacks,enemySquads:initial[1].squadStacks,firstRoundEvents:events,playbackMs:battlePlaybackMs(events),switchTarget:target.instanceId,fixture:'Six real commanders, six distinct troop IDs, actual Engine switch receipt'};
     await writeFile('qa/playtest/combat-runtime-mixed.json',JSON.stringify(s));break outerMixed;
    }catch(e){if(attempts.length<150)attempts.push({kind:'mixed',node:node.id,error:String(e.message||e)});}
   }
  }
 }
 const layoutCases=[];
 if(mixed&&!process.argv.includes('--report-only')){
  const node=WORLD_NODES.find(n=>n.id===mixed.node);
  for(const n of [1,3,4,5]){
   try{
    let s=structuredClone(mbase),party=mparty.slice(0,n),selected=types.slice(0,n);
    for(const h of s.heroes)h.assigned=party.includes(h.id);
    const troops=Object.fromEntries(selected.map(t=>[t.id,12]));
    for(const t of selected)s.army[t.id]=Math.max(s.army[t.id]||0,300000);
    s=migrateSave(s,at);
    s=doAction(s,{type:'march',nodeId:node.id,originCityId:'capital',commanderIds:party,troops,combatMode:'squad'},at);
    s=advance(s,Math.ceil(s.queues.march.finishAt)).state;
    const q=s.queues.march,initial=inspectManualBattle(s)?.initialSides;
    assert.ok(q?.arrivedAt&&initial?.[0]?.squadStacks?.length===n);
    checkFrozen(initial);
    const kind='layout-'+n;
    await writeFile('qa/playtest/combat-runtime-'+kind+'.json',JSON.stringify(s));
    layoutCases.push({kind,armyId:q.armyId,battleId:q.battleId,count:n});
   }catch(e){attempts.push({kind:'layout-'+n,error:String(e.message||e)});}
  }
 }
 if(mixed)cases.push(mixed);else attempts.push({kind:'mixed',error:'Six-commander legal mixed-party candidate not found; do not accept multi-commander UX'});
 if(process.argv.includes('--report-only')){
  const reports=[];
  for(const c of cases){
   try{
    let s=JSON.parse(await readFile('qa/playtest/combat-runtime-'+c.kind+'.json','utf8'));
    s=migrateSave(s,s.lastTickAt);
    const q=s.queues.march;
    s=doAction(s,{type:'battleAuto',armyId:q.armyId,armyVersion:q.version},s.lastTickAt);
    const matches=s.reports.filter(r=>r.combatBattleId===c.battleId);
    assert.equal(matches.length,1);
    const report=matches[0];assert.ok(report.rounds?.length);
    await writeFile('qa/playtest/report15-'+c.kind+'.json',JSON.stringify(s));
    reports.push({kind:c.kind,id:report.id,rounds:report.rounds.length,victory:report.victory,events:report.rounds.map(r=>r.events.filter(Boolean).length)});
   }catch(e){attempts.push({kind:c.kind,error:'Report settlement: '+String(e.message||e)});}
  }
  await writeFile('qa/playtest/report15-meta.json',JSON.stringify({reports,attempts},null,2));
  console.log('REPORT15 actual settlement '+JSON.stringify(reports));
  assert.ok(reports.some(r=>r.kind==='siege')&&reports.some(r=>r.kind==='mixed'));
  process.exit(0);
 }
 await writeFile('qa/playtest/combat-runtime-meta.json',JSON.stringify({cases,attempts,audit,layoutCases},null,2));
 console.log('COMBAT14 RUNTIME FIXTURE '+JSON.stringify({cases:cases.map(c=>({...c,firstRoundEvents:c.firstRoundEvents.length})),attempts,audit}));
 assert.ok(cases.some(c=>c.kind==='field'),'No actual field combat fixture; inspect attempts');
 process.exit(0);
}

const fourOnly=process.argv.includes('--four-only'),familiesOnly=process.argv.includes('--families-only');
if(!fourOnly&&!familiesOnly){
const now=original.lastTickAt+1000,idx=buildSourceIndex(MOBILE_SOURCE_DATABASE);
let prep=migrateSave(original,now);
const ids=prep.heroes.filter(h=>HEROES.find(d=>d.id===h.id)?.mobileSourceId).slice(0,2).map(h=>h.id);
assert.equal(ids.length,2,'Two real source commanders required');
for(const h of prep.heroes){
 h.assigned=ids.includes(h.id);h.squadWeight=50;
 if(h.assigned){
  for(const slot of ARTIFACT_SLOTS){const item=h.equipment?.[slot];if(item){prep.items.push(item);h.equipment[slot]=null;}}
  const c=heroCombatDetails(h,prep).commander;h.combatMana=c.maxMana;h.combatVitality=c.maxVitality;h.combatUpdatedAt=now;
 }
}
prep=migrateSave(prep,now);
const main=()=>prep.heroes.find(h=>h.id===ids[0]),profile=idx.heroes[String(HEROES.find(h=>h.id===ids[0]).mobileSourceId)];
const c0=heroCombatDetails(main(),prep).commander;
const candidates=ITEMS.filter(item=>{
 const a=idx.artifacts[String(item.mobileSourceId)],cost=artifactManaCost(a,PRODUCT_POLICY);
 return item.type==='pháp bảo'&&a?.status==='MAPPED'&&String(a.id)!=='8906'&&!d08Item(item.mobileSourceId)?.hold&&a.ops.length>0&&a.ops.every(o=>o.kind==='modifier')&&canEquip(a,profile,{level:main().level}).ok&&Number.isFinite(cost)&&cost>0&&cost<=c0.maxMana/2;
}).sort((a,b)=>artifactManaCost(idx.artifacts[String(a.mobileSourceId)],PRODUCT_POLICY)-artifactManaCost(idx.artifacts[String(b.mobileSourceId)],PRODUCT_POLICY));
assert.ok(candidates.length>=2,'No legal affordable two-artifact fixture');
const items=candidates.slice(0,2);
for(let i=0;i<items.length;i++){
 prep.items.push(items[i].id);
 prep=doAction(prep,{type:'equip',heroId:ids[0],itemId:items[i].id,slot:ARTIFACT_SLOTS[i]},now);
}
let commander=heroCombatDetails(main(),prep).commander;
main().combatMana=commander.maxMana;main().combatVitality=commander.maxVitality;
commander=heroCombatDetails(main(),prep).commander;
const quotes=quoteBattleArtifacts(main(),commander),chosen=quotes.filter(q=>q.item&&q.eligible).slice(0,2);
assert.equal(chosen.length,2);assert.ok(chosen.reduce((n,q)=>n+q.cost,0)<=commander.mana);
const byTroop=new Map(TROOPS.map(t=>[t.id,t]));
const metrics=stacks=>stacks.reduce((o,t)=>{
 const d=byTroop.get(t.id),s=d08Troop(d?.mobileSourceId)?.stats;
 o.count+=t.count;o.attack+=t.count*(s?.['Công']??d?.attack??0);o.hp+=t.count*(s?.['Máu']??d?.life??0);return o;
},{count:0,attack:0,hp:0});
const active=row=>row.squadStacks?.[0]||row.stacks;
const cap=marchTroopCapacity(prep), attempts=[];
let selected=null;
const nodes=WORLD_NODES.filter(n=>!n.isBoss&&!prep.world.captures.includes(n.id)&&!['Danh thành','Thành trì NPC'].includes(n.kind)&&n.enemy?.formation?.length&&n.enemy.formation.every(t=>byTroop.has(t.unitId))).sort((a,b)=>new Set(b.enemy.formation.map(t=>t.commander)).size-new Set(a.enemy.formation.map(t=>t.commander)).size||a.chapter-b.chapter);
for(const node of nodes.slice(0,100)){
 try{
  const all=node.enemy.formation,first=all[0].commander,rows=first&&all.every(t=>t.commander)?all.filter(t=>t.commander===first):all;
  const sent=Object.fromEntries(rows.reduce((m,t)=>m.set(t.unitId,(m.get(t.unitId)||0)+t.count*2),new Map()));
  const count=Object.values(sent).reduce((n,v)=>n+v,0);
  if(count<40||count>cap)continue;
  let s=structuredClone(prep);s.profile.name='QA Combat Điều Khiển';s.settings.effects=true;s.settings.reducedMotion=false;s.settings.autosave=true;
  for(const [id,n] of Object.entries(sent))s.army[id]=Math.max(s.army[id]||0,n);
  s=doAction(s,{type:'march',nodeId:node.id,troops:sent,combatMode:'squad'},now);
  if(!s.queues.march)continue;
  s=advance(s,Math.ceil(s.queues.march.finishAt)).state;
  const snap=inspectManualBattle(s),initial=snap?.initialSides;
  if(!initial||initial[0].squadStacks?.length!==2||initial[0].instanceId!==ids[0])continue;
  const [own,enemy]=initial.map(x=>metrics(active(x))),ratios={attack:own.attack/enemy.attack,hp:own.hp/enemy.hp};
  if(!Object.values(ratios).every(r=>Number.isFinite(r)&&r>=.67&&r<=1.5)||own.count<9||enemy.count<9)continue;
  const inputQuote=quoteBattleArtifacts(main(),initial[0]),a=inputQuote.find(x=>x.id===chosen[0].id),b=inputQuote.find(x=>x.id===chosen[1].id);
  if(!a?.eligible||!b?.eligible||a.cost+b.cost>initial[0].mana)continue;
  let next=doAction(s,{type:'battleCommand',round:1,stance:'balanced',artifactId:a.id,artifactId2:b.id},s.lastTickAt);
  let one=inspectManualBattle(next)?.result?.rounds?.[0],casts=one?.events.filter(e=>e.type==='artifactCast'&&e.side===0)||[];
  if(casts.length!==2||casts[0].artifactId!==a.id||casts[1].artifactId!==b.id||casts[0].manaCost!==a.cost||casts[1].manaCost!==b.cost)continue;
  if(one.sides[0].instanceId!==ids[0]||one.sides[0].switchLocked||one.sides[0].squads?.find(x=>x.instanceId===ids[1])?.vitality===0)continue;
  next=doAction(next,{type:'battleCommand',round:2,stance:'auto',switchTo:ids[1],artifactId:null,artifactId2:null},next.lastTickAt);
  const two=inspectManualBattle(next)?.result?.rounds?.[1];
  if(!two?.events.some(e=>e.type==='commanderSwitch'&&e.side===0&&e.instanceId===ids[1])||two.events.some(e=>e.type==='artifactCast'&&e.side===0)||two.sides[0].instanceId!==ids[1])continue;
  next=doAction(next,{type:'battleCommand',round:3,stance:'auto',challenge:true,artifactId:null,artifactId2:null},next.lastTickAt);
  const three=inspectManualBattle(next)?.result?.rounds?.[2];
  if(!three?.events.some(e=>e.type==='commanderDuel'&&e.side===0))continue;
  selected={node:node.id,name:node.name,battleId:s.queues.march.battleId,commanders:ids,own,enemy,ratios,squads:initial.map(x=>x.squadStacks?.length??1),mp:initial[0].mana,artifacts:[a,b].map(x=>({id:x.id,name:x.item.name,cost:x.cost})),round1:one.events.filter(e=>e.type==='artifactCast'&&e.side===0),round2:two.events.filter(e=>e.type==='commanderSwitch'&&e.side===0),round3:three.events.filter(e=>e.type==='commanderDuel'&&e.side===0),timeline: battleTimeline(one.events).map(x=>({seq:x.event.seq,type:x.event.type})),playbackMs:battlePlaybackMs(one.events)};
  await writeFile('qa/playtest/combat-experience.json',JSON.stringify(s));break;
 }catch(e){attempts.push({node:node.id,error:String(e.message||e)});}
}
await writeFile('qa/playtest/combat-experience-meta.json',JSON.stringify({selected,attempts,cap},null,2));
assert.ok(selected,'No comparable real multi-squad battle with two casts, switch and duel; inspect attempts '+JSON.stringify(attempts.slice(0,15)));
console.log('COMBAT EXPERIENCE REAL FIXTURE '+JSON.stringify(selected));


}
// Reproduce the two-commanders fixture on a legal one-family target. The old
// fixed node-013 mixed roster could not fit into two homogeneous squads.
function legalArtifactMarch(s,at,equal=false){
 const party=['hero-01','hero-02'];
 const candidates=WORLD_NODES.filter(n=>!n.isBoss&&!['Danh thành','Thành trì NPC'].includes(n.kind)&&n.enemy?.formation?.length&&n.enemy.formation.every(t=>TROOPS.some(u=>u.id===t.unitId))).sort((a,b)=>Number(b.id==='node-013')-Number(a.id==='node-013')||a.chapter-b.chapter);
 const attempts=[];
 for(const node of candidates){
  try{
   let trial=structuredClone(s);const knownNames=new Set(Object.values(buildSourceIndex(MOBILE_SOURCE_DATABASE).heroes).map(x=>x.name)),plan=planNpcSquads(node.enemy.formation,knownNames,node.enemy.commander??node.enemy.formation[0]?.commander);const unit=plan[0].unitId,target=plan[0].count;
   trial.army[unit]=target*2;
   const cap=quoteDispatchTroops(trial,'capital',party,unit);
   if(cap<2){attempts.push({id:node.id,reason:'quote below 2',cap});continue;}
   const count=Math.min(cap,target*2);if(equal&&count!==target*2){attempts.push({id:node.id,reason:'quote below comparable count',cap,count,target});continue;}
   trial=doAction(trial,{type:'march',nodeId:node.id,originCityId:'capital',commanderIds:party,troops:{[unit]:count},combatMode:'squad'},at);
   trial=advance(trial,Math.ceil(trial.queues.march.finishAt)).state;
   const initial=inspectManualBattle(trial)?.initialSides;if(!initial)continue;
   if(equal&&JSON.stringify(initial[0].squadStacks[0])!==JSON.stringify(initial[1].squadStacks[0])){attempts.push({id:node.id,reason:'unequal active squad',own:initial[0].squadStacks[0],enemy:initial[1].squadStacks[0]});continue;}
   return {state:trial,node};
  }catch(e){attempts.push({id:node.id,error:String(e.message||e)});}
 }
 throw Error('No legal artifact fixture '+JSON.stringify(attempts.slice(0,8)));
}
if(!familiesOnly){
// Exact reproduced legal encounter, four source artifacts equipped via the real action.
// The separate 300-MP case proves that insufficient MP is disabled in the deck,
// and the engine also rejects the second cast if a raw command reaches it.
const fourIds=['95901','95902','5001','5002'],fixed=1796608365918;
for(const mana of [700,300]){
 let s=createNewGame('QA Bốn Pháp Bảo '+mana,fixed);
 const h=s.heroes[0];h.level=40;h.highestLevel=40;h.combatMana=mana;
 s.resources.food=100000;s.levels.granary=10;s.levels.manor=10;s.levels.altar=10;s.levels.citadel=10;
 const second=HEROES.find(x=>x.id==='hero-02');assert.ok(second);
 s.heroes.push({id:second.id,level:40,assigned:true,xp:0,equipment:{},skillLevel:1,affinity:0});
 for(let i=0;i<fourIds.length;i++){const item=ITEMS.find(x=>String(x.mobileSourceId)===fourIds[i]);assert.ok(item);s.items.push(item.id);s=doAction(s,{type:'equip',heroId:h.id,itemId:item.id,slot:ARTIFACT_SLOTS[i]},fixed);}
 s.settings.autosave=true;s.settings.effects=true;s.settings.reducedMotion=false;
 s=legalArtifactMarch(s,fixed,true).state;
 const initial=inspectManualBattle(s).initialSides;assert.equal(initial[0].mana,mana);assert.deepEqual(initial[0].squadStacks[0],initial[1].squadStacks[0]);
 const q=quoteBattleArtifacts(s.heroes.find(x=>x.id==='hero-01'),initial[0]);assert.deepEqual(q.map(x=>x.id),fourIds);assert.deepEqual(q.map(x=>x.cost),[200,250,120,90]);assert.ok(q.every(x=>x.eligible));
 const order=s.queues.march;
 const next=doAction(s,{type:'battleCommand',round:1,stance:'balanced',artifactId:fourIds[0],artifactId2:fourIds[1],armyId:order.armyId,armyVersion:order.version},s.lastTickAt);
 const events=inspectManualBattle(next).result.rounds[0].events.filter(e=>e.side===0&&['artifactCast','artifactRejected'].includes(e.type));
 assert.equal(events[0].manaCost,200);
 if(mana===300){assert.equal(events[1].type,'artifactRejected');assert.equal(events[1].reason,'MANA');}
 else assert.equal(events[1].manaCost,250);
 await writeFile('qa/playtest/combat-experience-four-'+mana+'.json',JSON.stringify(s));
 console.log('FOUR ARTIFACT ENGINE '+JSON.stringify({mana,ids:fourIds,events}));
}


}
if(!fourOnly){
// CI16 acceptance follow-up: real receipts for all five existing visual families.
// IDs were exercised locally against the exact CI16 offline Engine, not fabricated events.
const visualCases={seal:'5117',recovery:'5004',guard:'5010',strike:'5005',boost:'5007'},visualReports={};
for(const [family,aid] of Object.entries(visualCases)){
 const time=1796608365918;
 let s=createNewGame('QA VFX '+family,time);
 const h=s.heroes[0];h.level=40;h.highestLevel=40;h.combatMana=100000;
 s.resources.food=100000;s.levels.granary=10;s.levels.manor=10;s.levels.altar=10;s.levels.citadel=10;
 const second=HEROES.find(x=>x.id==='hero-02');
 s.heroes.push({id:second.id,level:40,assigned:true,xp:0,equipment:{},skillLevel:1,affinity:0});
 const item=ITEMS.find(x=>String(x.mobileSourceId)===aid&&x.type==='pháp bảo');
 assert.ok(item,'Missing actual source artifact '+aid);
 s.items.push(item.id);s=doAction(s,{type:'equip',heroId:h.id,itemId:item.id,slot:ARTIFACT_SLOTS[0]},time);
 const c=heroCombatDetails(s.heroes[0],s).commander;
 s.heroes[0].combatMana=c.maxMana;s.heroes[0].combatVitality=c.maxVitality;
 s.settings.autosave=false;s.settings.effects=true;s.settings.reducedMotion=false;
 const chosen=legalArtifactMarch(s,time,false),node=chosen.node;s=chosen.state;
 const initial=inspectManualBattle(s).initialSides,quote=quoteBattleArtifacts(s.heroes[0],initial[0]).find(x=>x.id===aid);
 assert.ok(quote?.eligible&&quote.cost<=initial[0].mana,'Unavailable artifact '+aid);
 const order=s.queues.march;
 const next=doAction(s,{type:'battleCommand',round:1,stance:'balanced',artifactId:aid,artifactId2:null,armyId:order.armyId,armyVersion:order.version},s.lastTickAt);
 const round=inspectManualBattle(next)?.result?.rounds?.[0];
 const event=round?.events.find(e=>e.type==='artifactCast'&&e.side===0&&String(e.artifactId)===aid);
 assert.ok(event&&event.manaCost===quote.cost,'Missing genuine cast receipt '+aid);
 const profile=artifactVfxProfile(aid);assert.equal(profile.family,family);
 visualReports[family]={id:aid,name:item.name,event,profile,report:{target:node.name,rounds:[round]}};
}
await writeFile('qa/playtest/visual-family-reports.json',JSON.stringify(visualReports));
console.log('FIVE REAL VFX RECEIPTS '+JSON.stringify(Object.fromEntries(Object.entries(visualReports).map(([k,v])=>[k,{id:v.id,name:v.name,mp:v.event.manaCost,seq:v.event.seq}]))));

}
