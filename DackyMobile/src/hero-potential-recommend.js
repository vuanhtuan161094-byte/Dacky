// Presentation-only recommendation. Uses exact engine quotes, never commits a draft.
import {BASE_ATTRIBUTES,potentialAvailable} from './hero-rules-d01.js';
import {heroCombatDetails,quotePotentialDraft} from './engine.js';
import {TROOPS,MOBILE_SOURCE_DATABASE} from './catalog.js';
import {d08Troop} from './d08-runtime.js';
import {buildSourceIndex} from './combat/source-rules.js';
import {artifactManaCost} from './combat/army-artifacts.js';
import {PRODUCT_POLICY} from './combat/product-v13.js';
let sourceIndex;
export const potentialDirections=Object.freeze({auto:'Thông minh',attack:'Cường công',guard:'Kiên thủ',command:'Thống binh',artifact:'Chuyên pháp bảo'});
export function recommendationContext(state,hero){
 const c=heroCombatDetails(hero,state).commander;
 const families=new Map();
 for(const [id,n] of Object.entries(hero.sourceSquad||{})){
  if(!(Number(n)>0))continue;
  const t=TROOPS.find(t=>String(t.id)===id||String(t.mobileSourceId)===id),family=d08Troop(t?.mobileSourceId)?.family;
  if(family)families.set(family,(families.get(family)||0)+Number(n));
 }
 const family=[...families].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]))[0]?.[0]||null;
 const preferred=c.specialty?.families||[];
 if(c.equippedArtifactIds?.length&&!sourceIndex)sourceIndex=buildSourceIndex(MOBILE_SOURCE_DATABASE);
 const costs=(c.equippedArtifactIds||[]).map(id=>sourceIndex?.artifacts[id]).filter(a=>a?.status==='MAPPED').map(a=>({name:a.name,cost:artifactManaCost(a,PRODUCT_POLICY,c)})).filter(a=>Number.isFinite(a.cost)&&a.cost>0);
 return {family,preferred,costs,occupation:c.occupation||'',role:family==='Đao thuẫn'||!family&&preferred.length===1&&preferred[0]==='Đao thuẫn'?'guard':family==='Cung tiễn'||family==='Kỵ binh'?'attack':'balanced'};
}
const weights={balanced:[1,1,1,.40,.28,.35],attack:[2,.40,.85,.20,.20,.32],guard:[.50,2,.65,.60,.24,.40],command:[.65,.55,2,.20,.15,.20],artifact:[.50,.50,.65,.25,1.8,.48]};
const log=x=>Math.log(Math.max(1e-9,x));
const armyLife=s=>1+Math.min(1.5,Math.max(0,s.magic-1000)*.0002);
export function recommendPotential(state,heroId,direction='auto',amount=null){
 const h=state.heroes.find(x=>x.id===heroId);if(!h)throw Error('Không tìm thấy thần tiên');
 const budget=potentialAvailable(h),total=Math.max(0,Math.min(budget,Math.floor(amount??budget)));
 if(!total)throw Error('Không còn điểm tiềm năng');
 const context=recommendationContext(state,h),role=direction==='auto'?context.role:direction,w=(weights[role]||weights.balanced).slice();
 if(!context.costs.length)w[4]*=direction==='artifact'?1:.3;
 const cost=context.costs.length?Math.min(...context.costs.map(x=>x.cost)):0;
 const score=s=>w[0]*log(1+s.commandAttack)+w[1]*log(1+s.commandDefense)+w[2]*log(s.leadership+1000)+w[3]*log(s.maxHp+100)+w[4]*(log(s.maxMana+50)+(cost?0.18*log(1+Math.floor(s.maxMana/cost)):0))+w[5]*log(armyLife(s));
 const quote=d=>quotePotentialDraft(state,heroId,d);
 let draft=Object.fromEntries(BASE_ATTRIBUTES.map(k=>[k,0])),left=total,last=null,evaluations=0;
 // At most six batches x five exact quotes; score priorities are a UI heuristic, not battle coefficients.
 const chunk=Math.ceil(total/6);
 while(left>0){
  const n=Math.min(chunk,left);let best=null;
  for(const k of BASE_ATTRIBUTES){const candidate={...draft,[k]:draft[k]+n},q=quote(candidate),v=score(q.after);evaluations++;
   if(!best||v>best.value+1e-12)best={candidate,q,value:v};}
  draft=best.candidate;last=best.q;left-=n;
 }
 return {draft,quote:last,context,role,direction,evaluations};
}
