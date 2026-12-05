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
   if(['artifactCast','combatSkill','commanderDuel'].includes(e.type))cast[e.side]=true;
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
 if(e.type==='combatSkillRecoverySuppression'||e.type==='commanderDuel')return {kind:'skill',target:sideOf(e.targetSide)?e.targetSide:side};
 return null;
}
