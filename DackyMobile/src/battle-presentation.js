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
