// Presentation only: consume recorded events without mutating snapshots or inventing outcomes.
const sideOf=n=>n===0||n===1;
const positive=n=>Number.isFinite(Number(n))?Math.max(0,Number(n)):0;
export function battleFeedback(events=[]){
 const losses=[0,0],hpDamage=[0,0],recovery=[0,0],cast=[false,false],switched=[false,false];
 for(const e of events){
  if(!e)continue;
  if(sideOf(e.side)){
   if(e.type==='strikeLoss')losses[e.side]+=positive(e.actual);
   if(e.type==='troopDelta'){if(Number(e.actual)>0)recovery[e.side]+=positive(e.actual);else losses[e.side]+=positive(-Number(e.actual));}
   if(e.type==='combatSkill')recovery[e.side]+=positive(e.recovery);
   if(e.type==='absorbedRecovery')recovery[e.side]+=positive(e.amount);
   if(['artifactCast','combatSkill','divineSkill','commanderDuel'].includes(e.type))cast[e.side]=true;
   if(e.type==='commanderSwitch')switched[e.side]=true;
  }
  if(['hpDamage','pursuit'].includes(e.type)&&sideOf(e.targetSide))hpDamage[e.targetSide]+=positive(e.amount);
 }
 return {losses,hpDamage,recovery,cast,switched};
}
export function battleEffectCue(e){
 if(!e)return null;
 const side=sideOf(e.side)?e.side:null;
 if(e.type==='wallHit'||e.type==='wallBreached')return {kind:'normal',target:1,wall:true};
 if(e.type==='strikeLoss')return positive(e.actual)?{kind:e.critical===true?'critical':'normal',target:side}:null;
 if(e.type==='troopDelta')return Number(e.actual)?{kind:'magic',target:side,recovery:Number(e.actual)>0}:null;
 if(e.type==='artifactCast')return {kind:'artifact',target:side};
 if(e.type==='combatSkill')return {kind:'skill',target:side,recovery:positive(e.recovery)>0};
 if(e.type==='divineSkill')return {kind:'skill',target:side,recovery:positive(e.mana)>0};
 if(e.type==='absorbedRecovery')return positive(e.amount)?{kind:'magic',target:side,recovery:true}:null;
 if(e.type==='hpDamage'||e.type==='pursuit')return positive(e.amount)&&sideOf(e.targetSide)?{kind:e.critical===true?'critical':'normal',target:e.targetSide}:null;
 if(e.type==='combatSkillRecoverySuppression'||e.type==='commanderDuel')return {kind:'skill',target:sideOf(e.targetSide)?e.targetSide:side};
 return null;
}

export function battleMotion(events=[]){
 const attacks=[false,false],guard=[false,false],retreat=[false,false],exhausted=[false,false],manaRecovery=[0,0];
 for(const e of events){
  if(!e||!sideOf(e.side))continue;
  const i=e.side;
  if(e.type==='hpDamage'||e.type==='pursuit'||e.type==='wallHit')attacks[i] ||= positive(e.amount)>0;
  if(e.type==='strikeLoss'&&positive(e.actual))attacks[1-i]=true;
  if(e.type==='gemBlock'||e.type==='artifactEvolutionGuard'||(e.type==='stance'&&e.stance==='guard')||(e.type==='divineSkill'&&e.name==='Hộ Thần'))guard[i]=true;
  if(e.type==='retreat')retreat[i]=true;
  if(e.type==='commanderExhausted'||(e.type==='commanderFatigue'&&e.vitality===0))exhausted[i]=true;
  if(e.type==='divineSkill')manaRecovery[i]+=positive(e.mana);
 }
 return {attacks,guard,retreat,exhausted,manaRecovery};
}
export function battleVisualEvents(events=[],cap=4){
  cap=Math.max(0,Math.floor(Number(cap)||0));
  if(!cap)return [];
 const ranked=events.map((e,index)=>({e,index,cue:battleEffectCue(e)})).filter(x=>x.cue&&x.cue.target!==null);
 const priority={artifactCast:0,combatSkill:1,divineSkill:1,commanderDuel:1,wallBreached:2,wallHit:3,absorbedRecovery:3,troopDelta:3,strikeLoss:4,hpDamage:5,pursuit:5};
 ranked.sort((a,b)=>(priority[a.e.type]??3)-(priority[b.e.type]??3)||a.index-b.index);
 const seen=new Set(),selected=[];
 for(const x of ranked){
  const key=(x.cue.wall?'wall':x.cue.kind)+':'+x.cue.target+':'+Boolean(x.cue.recovery);
  if(seen.has(key))continue;seen.add(key);selected.push(x);
  if(selected.length>=cap)break;
 }
 return selected.sort((a,b)=>a.index-b.index).map(x=>x.e);
}
export function battleEventLabel(e){
 if(!e||['initiative','stance','artifactRejected','switchRejected','retreatRejected','duelRejected'].includes(e.type))return '';
 if(e.name)return String(e.name);
 return ({commanderSwitch:'Đổi chỉ huy',commanderExhausted:'Chỉ huy kiệt sức',commanderFatigue:'Tổn hao thể lực',wallBreached:'Phá thành',wallHit:'Công thành',commanderDuel:'Đấu pháp',artifactCast:'Pháp bảo',artifactCanceled:'Pháp bảo bị vô hiệu',artifactEvolutionGuard:'Pháp bảo hộ thể',gemBlock:'Đỡ đòn',gemProc:'Kích hoạt ngọc',retreat:'Rút lui',pursuit:'Truy kích',hpDamage:'Giao phong',strikeLoss:'Thương vong',troopDelta:Number(e.actual)>0?'Hồi phục quân':'Tổn thất quân',absorbedRecovery:'Hấp thu hồi phục',combatSkillRecoverySuppression:'Ức chế hồi phục'})[e.type]||'';
}

/** Geometry for actual animated WebP or horizontal sprite strips. WebP already contains its own frame sequence. */
export function battleSpriteGeometry(frame,scale=1){
  const width=Number(frame?.width),height=Number(frame?.height),frames=Math.floor(Number(frame?.frames)),durationMs=Number(frame?.durationMs);
  if(![width,height,frames,durationMs,scale].every(n=>Number.isFinite(n)&&n>0))return null;
  if(frame.format==='animated-webp')return {width:width*scale,height:height*scale,frames,durationMs,steps:1,backgroundSize:'contain',animated:true};
  return {width:width*scale,height:height*scale,frames,durationMs,steps:Math.max(1,frames-1),backgroundSize:(frames*100)+'% 100%'};
}

// Recorded event order is authoritative. These durations affect display only.
const timelineTypes=new Set(['commanderSwitch','switchRejected','retreat','retreatRejected','initiative','artifactCast','artifactRejected','artifactCanceled','modifier','troopDelta','troopEffect','hpDamage','pursuit','strikeLoss','wallHit','wallBreached','commanderDuel','duelRejected','commanderFatigue','commanderExhausted','combatSkill','divineSkill','absorbedRecovery','gemBlock','gemProc','battleAttack','battleGuard','battleSeal','cancelSpell','silenceSpell','dispelSpells','switchLock','artifactEvolutionGuard','convert','setVitality','reflectLethal']);
function orderedEvents(events){
 const rows=events.filter(Boolean);
 return rows.every(e=>Number.isFinite(e.seq))?rows.sort((a,b)=>a.seq-b.seq):rows;
}
export function battleTimeline(events=[]){
 let at=0;
 return orderedEvents(events).filter(e=>e&&timelineTypes.has(e.type)&&!(e.type==='strikeLoss'&&!Number(e.actual))&&!(e.type==='commanderFatigue'&&!Number(e.damage??e.amount))).map((event,index)=>{
  const duration=event.type==='commanderSwitch'?1200:event.type==='strikeLoss'?260:event.type==='artifactCast'||event.type==='commanderDuel'?1250:['hpDamage','wallHit','pursuit'].includes(event.type)?1260:['initiative','modifier','troopEffect'].includes(event.type)?340:650;
  const step={event,index,start:at,duration,impact:event.type==='commanderSwitch'?.48:['hpDamage','pursuit','wallHit'].includes(event.type)?.56:.35};at+=duration;return step;
 });
}
export function battlePlaybackMs(events=[]){const t=battleTimeline(events),end=t.at(-1);return end?end.start+end.duration+500:900;}
export function battleTimelineFrame(timeline,ms){
 const x=timeline.find(x=>ms>=x.start&&ms<x.start+x.duration);
 return x?{...x,elapsed:ms-x.start}:null;
}
const battleWholeFormat=new Intl.NumberFormat('vi-VN',{maximumFractionDigits:0});
const battleRatioFormat=new Intl.NumberFormat('vi-VN',{maximumFractionDigits:2});
export const formatBattleNumber=x=>battleWholeFormat.format(Number.isFinite(Number(x))?Math.round(Number(x))||0:0);
// Old receipts contain only applied HP. Never infer missing pre-cap values.
export function battleDisplayDamage(e){
 const applied=positive(e?.amount??e?.damage);
 return Math.max(applied,positive(e?.rawDamage));
}
export function battleDamageSummary(events=[],side=0,types=['hpDamage','pursuit'],direction='target'){
 let actual=0,display=0;
 for(const e of events){if(!e||!types.includes(e.type))continue;const owner=direction==='source'?e.side:e.type==='wallHit'?1:e.targetSide??e.target;if(owner!==side)continue;
  actual+=positive(e.amount??e.damage);display+=battleDisplayDamage(e);
 }
 return {actual,display,excess:Math.max(0,display-actual)};
}
const nf=formatBattleNumber;
const damageText=e=>battleDisplayDamage(e)>positive(e.amount??e.damage)+1e-7?'DMG '+nf(battleDisplayDamage(e))+' · trừ '+nf(e.amount??e.damage):'−'+nf(e.amount??e.damage);
const ratioFormat=x=>battleRatioFormat.format(Number(x)||0);
export function battleEventDetail(e){
 if(!e)return '';
 const side=e.side===0?'Quân ta':e.side===1?'Quân địch':'',target=e.targetSide===0?'quân ta':e.targetSide===1?'quân địch':'mục tiêu';
 if(e.type==='initiative')return 'Thứ tự: '+(e.order||[]).map(i=>i===0?'Ta':'Địch').join(' → ')+' · Tốc '+(e.speeds||[]).map(ratioFormat).join(' / ');
 if(e.type==='artifactCast')return side+' · Lần '+(e.castSlot||1)+' · '+(e.name||e.artifactId)+' · −'+nf(e.manaCost)+' MP';
 if(e.type==='artifactRejected')return side+' · Không thể thi triển #'+e.artifactId+' · '+(e.reason||'');
 if(e.type==='artifactCanceled')return side+' · Pháp bảo #'+e.artifactId+' bị vô hiệu (MP đã tiêu nếu có sự kiện thi triển)';
 if(e.type==='switchRejected'||e.type==='retreatRejected'||e.type==='duelRejected')return side+' · Lệnh bị từ chối · '+(e.reason||'');
 if(e.type==='commanderSwitch'){const label=(id,hero)=>{if(!String(id??'').startsWith('npc:unresolved:'))return hero||id||'—';const parts=String(id).split(':'),raw=parts[4],index=Number(parts[3]);const fallback=Number.isInteger(index)&&index>=0?'Tiểu đội '+(index+1):'Chỉ huy chưa xác định';try{return raw?decodeURIComponent(raw)+' · chưa ánh xạ':fallback;}catch{return fallback;}};return side+' · Đổi chỉ huy · '+label(e.fromSquadId,e.from)+' → '+label(e.toSquadId??e.instanceId,e.to);}
 if(e.type==='hpDamage'||e.type==='pursuit')return side+' → '+target+' · '+damageText(e)+' HP quân'+(e.critical===true?' · CHÍ MẠNG':'')+' · '+nf(e.casualties)+' thương vong';
 if(e.type==='wallHit')return side+' · '+damageText(e)+' HP thành · '+nf(e.hp)+' / '+nf(e.maxHp);
 if(e.type==='strikeLoss')return side+' · −'+nf(e.actual)+' quân';
 if(e.type==='troopDelta')return side+' · '+(e.actual>0?'+':'')+nf(e.actual)+' quân';
 if(e.type==='troopEffect')return side+' · '+target+' · yêu cầu '+nf(e.requested)+' quân';
 if(e.type==='modifier')return side+' · '+target+' · '+(e.stat==='attack'?'công':'thủ')+' '+(e.ratio>0?'+':'')+ratioFormat(e.ratio*100)+'%';
 if(e.type==='commanderFatigue')return side+' · −'+nf(e.damage??e.amount)+' HP tướng · còn '+nf(e.vitality);
 if(e.type==='combatSkill'||e.type==='divineSkill')return side+' · '+(e.name||battleEventLabel(e)||'Chiến kỹ')+(positive(e.recovery)?' · +'+nf(e.recovery)+' quân':'')+(positive(e.mana)?' · +'+nf(e.mana)+' MP':'');
 if(e.type==='commanderDuel')return side+' · Đấu pháp · '+(e.winner===0?'Ta thắng':e.winner===1?'Địch thắng':'Kết quả theo Engine')+(Array.isArray(e.resources)?' · '+e.resources.map((r,i)=>(i?'Địch':'Ta')+' HP '+nf(r.vitality)+' / MP '+nf(r.mana)).join(' · '):'')+(Array.isArray(e.events)?' · '+[0,1].map(i=>{const v=battleDamageSummary(e.events,i,['damage'],'source');return (i?'Địch':'Ta')+' DMG '+nf(v.display)+(v.excess>1e-7?' (trừ '+nf(v.actual)+' HP)':'');}).join(' · '):'');
 if(e.type==='convert')return side+' · '+e.from+' −'+nf(e.spend)+' → '+e.to+' +'+nf(e.gain);
 return [side,battleEventLabel(e)||({battleAttack:'Công kích đến hết trận',battleGuard:'Bảo hộ đến hết trận',battleSeal:'Phong ấn',cancelSpell:'Hấp thụ pháp thuật',silenceSpell:'Phong ấn pháp thuật',dispelSpells:'Giải hiệu ứng',switchLock:'Khóa đổi tướng',setVitality:'Đổi HP tướng',reflectLethal:'Phản tổn thất'})[e.type]||e.type].filter(Boolean).join(' · ');
}

// Reports predate initial snapshots. Recover only values backed by the receipt.
// A missing distribution stays unknown until the next exact stack snapshot.
const countStacks=rows=>rows.reduce((n,t)=>n+t.count,0);
function updateForce(row,total,stacks){
 const old=row.troops??countStacks(row.stacks||[]);
 row.totalTroops=(row.totalTroops??old)+total-old;
 row.troops=total;
 if(stacks&&countStacks(stacks)===total)row.stacks=stacks;
 else if(row.stacks?.length===1)row.stacks=[{...row.stacks[0],count:total}];
 else if(total!==old)row.stacks=total?null:[];
}
function syncSquad(row){
 const q=row.squads?.find(x=>x.instanceId===row.instanceId);
 if(q)Object.assign(q,{stacks:row.stacks,troops:row.troops,mana:row.mana,vitality:row.vitality,
  status:row.troops===0||row.vitality===0?'defeated':'active'});
}
function switchSquad(row,id){
 const q=row.squads?.find(x=>x.instanceId===id);
 if(!q)return false;
 for(const other of row.squads)if(other.status==='active')other.status='reserve';
 Object.assign(row,{activeSquadId:id,instanceId:id,heroId:q.heroId,name:q.name,
  stacks:q.stacks,troops:q.troops,mana:q.mana,vitality:q.vitality,maxMana:q.maxMana,maxVitality:q.maxVitality,level:q.level,equippedArtifactIds:q.equippedArtifactIds});
 syncSquad(row);
 return true;
}
export function reportOpening(report,round){
 if(round.initialSides?.length===2)return round.initialSides;
 const sides=structuredClone(round.sides),events=round.events||[];
 for(const [i,row] of sides.entries()){
  if(!row||!Array.isArray(row.stacks)||!events.length)return null;
  const single=!row.squads||row.squads.length===1;
  const sent=i===0?Object.entries(report.troopsSent||{}).map(([id,count])=>({id,count})):
   (Array.isArray(report.enemyFormation)?report.enemyFormation:[]).map(t=>({id:t.unitId??t.id,count:t.count}));
  let total=row.troops??countStacks(row.stacks);
  for(const e of [...events].reverse()){
   if(e.type==='commanderDuel'||e.type==='setVitality')row.vitality=null;
   if(e.type==='commanderDuel')row.mana=null;
   if(e.side!==i)continue;
   if(e.type==='commanderSwitch'){
    syncSquad(row);
    if(!switchSquad(row,e.fromSquadId))return null;
    total=row.troops;
   }
   if(e.type==='commanderFatigue'&&row.vitality!=null)row.vitality+=e.amount??e.damage??0;
   if(e.type==='artifactCast'&&row.mana!=null)row.mana+=e.manaCost||0;
   if(e.type==='convert'){row.mana=null;row.vitality=null;}
   if(e.mana&&row.mana!=null)row.mana-=e.mana;
   if(e.type==='divineSkill'&&row.vitality!=null)row.vitality-=e.hp||0;
   if(e.type==='strikeLoss')total+=e.actual;
   if(e.type==='troopDelta')total-=e.actual;
   if(e.type==='absorbedRecovery')total-=e.amount;
   if(e.recovery)total-=e.recovery;
  }
  if(!Number.isFinite(total)||total<0)return null;
  const valid=single&&sent.length&&sent.every(t=>t.id&&Number.isSafeInteger(t.count))&&countStacks(sent)===total;
  updateForce(row,total,valid?sent:null);
  if(!row.stacks||!row.stacks.length&&total>0)return null;
  syncSquad(row);
 }
 return sides;
}

function applyReceipt(sides,e){
 const row=sides[e.side],target=sides[e.targetSide];
 if(e.type==='commanderDuel')e.resources?.forEach((r,i)=>Object.assign(sides[i],{mana:r.mana,vitality:r.vitality}));
 if(e.type==='setVitality')for(const i of e.targetSides||[])if(sides[i].vitality>0)sides[i].vitality=Math.min(e.value,sides[i].maxVitality??Infinity);
 if(!row)return;
 switch(e.type){
  case 'commanderSwitch':switchSquad(row,e.toSquadId??e.instanceId);break;
  case 'artifactCast':if(row.mana!=null)row.mana=Math.max(0,row.mana-e.manaCost);break;
  case 'commanderFatigue':case 'commanderExhausted':row.vitality=e.vitality??0;break;
  case 'hpDamage':case 'pursuit':
   if(target&&Number.isFinite(e.casualties))updateForce(target,Math.max(0,target.troops-e.casualties),e.stackDamage);
   break;
  case 'strikeLoss':case 'troopDelta':
   // remaining is absolute, including any casualties already shown at contact.
   if(Number.isFinite(e.remaining))updateForce(row,e.remaining);
   row.recordedLoss=(row.recordedLoss||0)+(e.type==='strikeLoss'?positive(e.actual):positive(-e.actual));
   break;
  case 'absorbedRecovery':updateForce(row,row.troops+e.amount);break;
  case 'combatSkill':case 'divineSkill':
   if(e.recovery)updateForce(row,row.troops+e.recovery);
   if(e.mana&&row.mana!=null)row.mana+=e.mana;
   if(e.hp&&row.vitality!=null)row.vitality+=e.hp;
   break;
  case 'convert':
   if(['mana','vitality'].includes(e.from)&&row[e.from]!=null)row[e.from]-=e.spend;
   if(['mana','vitality'].includes(e.to)&&row[e.to]!=null)row[e.to]+=e.gain;
   break;
  case 'retreat':row.retreating=true;break;
  case 'stance':row.guarding=e.stance==='guard';break;
 }
 sides.forEach(syncSquad);
}

// Precompute once. Scrubbing and resizing are random reads, never a second resolution.
export function battleProjection(opening,closing,events,timeline){
 const sides=structuredClone(opening);
 for(const s of sides)s.troops??=countStacks(s.stacks||[]);
 const states=[{at:0,sides:structuredClone(sides)}];
 let fingerprint=JSON.stringify(sides);
 let at=0,index=0;
 for(const event of orderedEvents(events)){
  const step=timeline[index];
  if(step?.event===event){at=step.start+step.duration*step.impact;index++;}
  applyReceipt(sides,event);
  const next=JSON.stringify(sides);
  if(fingerprint!==next)states.push({at,sides:structuredClone(sides)});
  fingerprint=next;
 }
 const last=timeline.at(-1);
 states.push({at:last?last.start+last.duration:0,sides:closing});
 return states;
}
