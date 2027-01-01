// R10: presentation only. No mutation of combat snapshots, saves or battle rules.
import {battleFeedback,battleMotion,battleTimelineFrame,formatBattleNumber} from './battle-presentation.js';
import {energyBattleFx,paintEnergyFx} from './battle-energy.js';
let serial=0;
const artCache=new Map();
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function loadArt(url){
 if(!artCache.has(url)){const image=new Image();const promise=new Promise((resolve,reject)=>{image.onload=()=>resolve(image);image.onerror=()=>reject(new Error('Battle asset unavailable: '+url.slice(0,180)));});image.src=url;artCache.set(url,promise);}
 return artCache.get(url);
}
export function allocateFigures(stacks,cap){
 const total=stacks.reduce((n,s)=>n+s.count,0),target=Math.min(total,Math.max(0,cap));
 if(!total)return [];
 const weights=stacks.map(s=>s.count*target/total);
 const out=weights.map((v,i)=>Math.min(stacks[i].count,Math.floor(v)));
 // Preserve small types when the visual budget permits.
 if(target>=stacks.length)for(let i=0;i<out.length;i++)out[i]=Math.max(1,out[i]);
 while(out.reduce((a,b)=>a+b,0)>target){let best=-1;for(let i=0;i<out.length;i++)if(out[i]>1&&(best<0||out[i]-weights[i]>out[best]-weights[best]))best=i;if(best<0)break;out[best]--;}
 while(out.reduce((a,b)=>a+b,0)<target){let best=-1;for(let i=0;i<out.length;i++)if(out[i]<stacks[i].count&&(best<0||weights[i]-out[i]>weights[best]-out[best]))best=i;if(best<0)break;out[best]++;}
 return out;
}
function noise(k){return ((Math.imul(k+17,2654435761)>>>0)%1009)/1009-.5;}
// R12: small ranks with perspective, role-dependent depth and a readable front.
// R12.2: compact distinct companies, not maximum crowd density.
// FINAL R12.3: exactly three visual companies of at most nine figures.
export function visualCompanies(stacks){
 const priority={shield:0,melee:1,cavalry:2,ranged:3,siege:4};
 const ordered=[...stacks].filter(s=>s.n>0).sort((a,b)=>(priority[a.role]??1)-(priority[b.role]??1));
 const figures=ordered.flatMap(s=>Array.from({length:s.n},()=>s)).slice(0,27);
 return Array.from({length:Math.ceil(figures.length/9)},(_,i)=>figures.slice(i*9,i*9+9));
}
// P6: nine representative positions with real counts preserved in the roster.
// Do not invent extra formations for small armies. No combat/grid rule changes.
// Rank slots are allocated front-to-back across lanes, not one actor seeking a target.
// Keep the existing 3x3 representative budget; actual army counts are unchanged.
// Stable representative slots are derived from the immutable projection. They
// are deterministic even when replay is scrubbed backwards; casualties leave holes,
// and a replacement commander gets a new formation. Never create extra figures.
function formationSlots(states){
 const plans=new Map(),previous=[new Map(),new Map()],identity=[null,null];
 const priority={shield:0,melee:1,cavalry:2,ranged:3,siege:4};
 for(const state of states){
  const sides=state.formations.map((stacks,side)=>{
   const row=state.sides[side],owner=String(row?.instanceId??row?.heroId??'');
   if(owner!==identity[side]){previous[side]=new Map();identity[side]=owner;}
   const list=[...stacks].filter(s=>s.n>0).sort((a,b)=>(priority[a.role]??1)-(priority[b.role]??1))
     .flatMap(s=>Array.from({length:s.n},(_,ordinal)=>({s,ordinal,id:s.id+':'+ordinal}))).slice(0,9);
   const used=new Set(),next=new Map();
   for(const u of list){const k=previous[side].get(u.id);if(k!==undefined&&!used.has(k)){next.set(u.id,k);used.add(k);}}
   const order=list.length===1?[1,0,2,4,3,5,7,6,8]:list.length===2?[0,2,1,3,5,4,6,8,7]:[0,1,2,3,4,5,6,7,8];
   for(const u of list)if(!next.has(u.id)){const k=order.find(x=>!used.has(x));next.set(u.id,k);used.add(k);}
   previous[side]=next;return list.map(u=>({...u,slot:next.get(u.id)}));
  });
  plans.set(state,sides);
 }
 return plans;
}
// Side standards mark the muster point, independent of casualties and attack ranges.
function fieldStandard(ctx,x,y,side,time){
 const dir=side?-1:1;
 ctx.save();ctx.translate(x,y);ctx.scale(dir*.76,.76);
 ctx.fillStyle='#110e1344';ctx.beginPath();ctx.ellipse(-14,0,23,4,-.06,0,TAU);ctx.fill();
 const rod=ctx.createLinearGradient(-3,0,3,0);
 for(const [at,c] of [[0,'#2e1e1a'],[.4,'#edc175'],[.61,'#aa6534'],[1,'#452815']])rod.addColorStop(at,c);
 ctx.fillStyle=rod;ctx.fillRect(-2.5,-173,5,173);
 const path=(points,fill,stroke)=>{
  ctx.beginPath();for(const [a,b] of points)ctx.lineTo(a,b);
  ctx.closePath();ctx.fillStyle=fill;ctx.fill();
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1.35;ctx.stroke();}
 };
 path([[0,-196],[6,-177],[0,-167],[-6,-177]],'#ffdf86','#593214');
 for(const h of [-162,-150,-52,-12])ctx.fillRect(-4,h,8,5);
 const fold=u=>u*(Math.sin(u*.099-time*.004)*4+Math.sin(u*.031-time*.002)*5)/54;
 const silk=ctx.createLinearGradient(-62,0,0,0);
 (side?['#7d181b','#c73c26','#86221f','#dc5431','#832019']:['#063f55','#0b838a','#094153','#2ca6aa','#0a4d65']).forEach((c,i)=>silk.addColorStop(i/4,c));
 const hem=Array.from({length:25},(_,i)=>[i*2.4,fold(i*2.4)]);
 for(const [rise,len] of [[-141,83],[-89,72]]){
  const pts=Array.from({length:22},(_,i)=>[-i*len/21,rise+fold(i*len/21)*1.6+i*1.18]);
  path([...pts,...pts.reverse().map(([x,y])=>[x,y+9+x*.099])],side?'#c3351f':'#115b69');
 }
 path([...hem.map(([u,f])=>[-4-u,-157+f]),...hem.slice().reverse().map(([u,f])=>[-4-u,-62+f-Math.abs(u-29)*.63])],silk,'#5c301c');
 ctx.lineWidth=2;ctx.strokeStyle='#ffdd87';ctx.beginPath();
 for(const [u,f] of hem)ctx.lineTo(-4-u,-151+f);
 ctx.stroke();ctx.beginPath();
 for(const [u,f] of hem)ctx.lineTo(-4-u,-69+f-Math.abs(u-29)*.63);
 ctx.stroke();
 ctx.translate(-33,-115+fold(29));ctx.rotate(.045*fold(29));
 path([[0,-25],[20,0],[0,25],[-20,0]],'#201b2266','#fbd780');
 for(const sign of [-1,1])path([[0,15],[sign*3,1],[sign*14,-4],[sign*6,7]],'#ffe4a1');
 path([[0,-16],[5,-6],[0,0],[-5,-6]],'#ffce68');ctx.restore();
}

function layout(model,w,h,slots){
 // Common logical scale; additional Replay height does not enlarge the actors.
 const scale=Math.min(w/1280,h/420),W=w/scale,H=h/scale,units=[],labels=[];
 // Mirrored spearhead. Offsets are stable for a slot across casualties and replay seeks.
 const pitch=108,lanePitch=Math.min(105,H*.198),laneCenter=H*.656;
 for(let side=0;side<2;side++){
  const dir=side===0?1:-1,figures=slots[side];
  for(const {s,ordinal,slot} of figures){
   const row=slot%3,depth=Math.floor(slot/3),key=slot+side*911;
   const wing=row===1?0:row===2?21:27;
   const x=W*.5-dir*(138+depth*pitch+wing+(depth===1?7:0)+noise(slot+28)*5);
   const y=laneCenter+(row-1)*lanePitch+(depth-1)*6+noise(slot+11)*5;
   const height=(s.role==='siege'?128:s.role==='cavalry'?140:132)*(.966+row*.055);
   const line=s.role==='ranged'||s.role==='siege'?1:0;
   // If a front-rank casualty leaves a gap, the next actual survivor becomes
   // the contact rank for that lane without teleporting into the old slot.
   const front=!figures.some(v=>v.slot%3===row&&Math.floor(v.slot/3)<depth&&
       (line||!['ranged','siege'].includes(v.s.role)));
   units.push({side,s,ordinal,x,y,scale:height/(s.idle.visibleHeight||s.idle.height),height,depth,front,line,key,company:row});
  }
 }
 return {scale,W,H,units:units.sort((a,b)=>a.y-b.y||a.x-b.x),labels};
}
// A single translation for the advancing block, using the actual front rank.
// Physical weapon contact is closer than the old 6.2% battlefield gap.
export function formationAdvance(units,side,targetSide,W,wall,amount){
 if(side!==0&&side!==1)return 0;
 const dir=side===0?1:-1,attackers=units.filter(u=>u.side===side&&!u.line),defenders=units.filter(u=>u.side===targetSide);
 if(!attackers.length||(!wall&&!defenders.length))return 0;
 const front=dir*Math.max(...attackers.map(u=>dir*u.x));
 const target=wall?W*.815:dir*Math.min(...defenders.map(u=>dir*u.x));
 const cavalry=attackers.some(u=>u.front&&u.s.role==='cavalry');
 // Feet are the position anchor; mounted bodies need more separation than infantry.
 // Use the visible actor scale, not the width of the sprite sheet or its transparent padding.
 const contactUnits=attackers.filter(u=>u.front);
 const ah=Math.max(0,...(contactUnits.length?contactUnits:attackers).map(u=>u.height||0));
 const dh=Math.max(0,...defenders.filter(u=>u.front).map(u=>u.height||0));
 const reach=wall?Math.max(W*.035,ah*.38):Math.max(W*.028,(ah+dh)*(cavalry?.39:.29));
 return dir*clamp(dir*(target-front)-reach,0,W*(wall?.42:.28))*clamp(amount,0,1);
}
const smooth01=v=>{v=clamp(v,0,1);return v*v*(3-2*v);};
// Physical projectiles use a real shaft, metal head, fletching and a short
// motion trail. Each is a visual representative of the current aggregate hit,
// not a separate attack, damage roll or unit.
const projectileRelease=(u,impact)=>Math.min(impact-.085,.19+u.company*.026+u.depth*.022);
function paintProjectile(ctx,u,target,q,wall){
 const dir=u.side===0?1:-1,fromX=u.x+dir*u.height*.25,fromY=u.y-u.height*.58;
 const toY=wall?target.y:target.y-(target.height||u.height)*.54;
 const arc=Math.min(u.s.role==='siege'?88:45,Math.abs(target.x-fromX)*(u.s.role==='siege'?.19:.105)),x=fromX+(target.x-fromX)*q;
 const y=fromY+(toY-fromY)*q-arc*4*q*(1-q);
 const angle=Math.atan2(toY-fromY-4*arc*(1-2*q),target.x-fromX);
 ctx.save();ctx.translate(x,y);ctx.rotate(angle);
 if(u.s.role==='siege'){
  ctx.globalAlpha=.28;ctx.fillStyle='#bca78a';ctx.beginPath();ctx.ellipse(-12,0,14,4,0,0,TAU);ctx.fill();
  ctx.globalAlpha=1;const g=ctx.createRadialGradient(-2,-3,0,0,0,8);g.addColorStop(0,'#c7bca6');g.addColorStop(.65,'#8e806b');g.addColorStop(1,'#3a332b');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,7,0,TAU);ctx.fill();
 }else{
  // R4: readable physical arrow silhouette over dark and bright scenery.
  const trail=ctx.createLinearGradient(-65,0,-9,0);trail.addColorStop(0,'#f7e7bf00');trail.addColorStop(.65,'#eee2bb55');trail.addColorStop(1,'#fff0ceac');ctx.strokeStyle=trail;ctx.lineWidth=2.6;ctx.beginPath();ctx.moveTo(-65,0);ctx.lineTo(-9,0);ctx.stroke();
  ctx.strokeStyle='#35291f';ctx.lineWidth=3.6;ctx.beginPath();ctx.moveTo(-28,0);ctx.lineTo(4,0);ctx.stroke();
  ctx.strokeStyle='#f5dfad';ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(-28,-.6);ctx.lineTo(4,-.6);ctx.stroke();
  ctx.fillStyle='#c8b48f';ctx.beginPath();ctx.moveTo(-25,0);ctx.lineTo(-31,-4);ctx.lineTo(-20,-1);ctx.lineTo(-20,1);ctx.lineTo(-31,4);ctx.closePath();ctx.fill();
  ctx.fillStyle='#e9f0ed';ctx.strokeStyle='#665e50';ctx.lineWidth=.65;ctx.beginPath();ctx.moveTo(8,0);ctx.lineTo(-2,-3.7);ctx.lineTo(0,0);ctx.lineTo(-2,3.7);ctx.closePath();ctx.fill();ctx.stroke();
 }
 ctx.restore();
}
// Local material response: short steel/stone sparks and foot dust. The peak
// is anchored to the receipt target, not to a full-width generic slash.
function paintContactMaterial(ctx,x,y,p,role,wall,seed){
 const fade=1-smooth01(p),dir=seed%2?-1:1,spread=wall?40:role==='cavalry'?39:role==='ranged'?18:26;
 ctx.save();ctx.translate(x,y);ctx.globalCompositeOperation='screen';
 const glow=ctx.createRadialGradient(0,0,0,0,0,spread*.8);glow.addColorStop(0,role==='ranged'?'#eef1df':'#fff0b7');glow.addColorStop(.27,wall?'#b59b7b70':role==='ranged'?'#d2d5bb77':'#e9a34c88');glow.addColorStop(1,'#d8993f00');
 ctx.globalAlpha=fade*(role==='ranged'?.58:.78);ctx.fillStyle=glow;ctx.beginPath();ctx.arc(0,0,spread*.8,0,TAU);ctx.fill();
 if(wall||role==='cavalry'){const r=spread*(.55+p*.95);const dust=ctx.createRadialGradient(0,9,0,0,9,r);dust.addColorStop(0,'#c1ac8555');dust.addColorStop(1,'#c1ac8500');ctx.globalCompositeOperation='source-over';ctx.globalAlpha=fade*.65;ctx.fillStyle=dust;ctx.beginPath();ctx.ellipse(0,9,r,r*.48,0,0,TAU);ctx.fill();ctx.globalCompositeOperation='screen';}
 for(let k=0;k<(wall?15:role==='ranged'?5:9);k++){
  const a=noise(seed+k*31)*Math.PI*1.5+(dir<0?Math.PI:0),r=(8+spread*(.5+noise(k+seed+8)))*p;
  const dx=Math.cos(a),dy=Math.sin(a),xx=dx*r,yy=dy*r+18*p*p;
  ctx.globalAlpha=fade*(.48+.48*(noise(k+8)+.5));ctx.strokeStyle=k%3?'#e2ad65':'#fff3c9';ctx.lineWidth=k%3?1.2:2;
  ctx.beginPath();ctx.moveTo(xx-dx*(3+8*fade),yy-dy*(3+8*fade));ctx.lineTo(xx,yy);ctx.stroke();
 }
 ctx.restore();
}
// P7: decorative five-color seals. Color does not claim elemental damage or a buff.
const FIVE=['#ffe8a3','#75e8a9','#80dfff','#ff9069','#d3b2ff'];
const TAU=Math.PI*2;
function circle(ctx,r){ctx.beginPath();ctx.arc(0,0,r,0,TAU);ctx.stroke();}
function paintSeal(ctx,x,y,r,color,t,enabled,enhanced,strength=1){
 ctx.save();ctx.translate(x,y);ctx.scale(1,.34);
 const g=ctx.createRadialGradient(0,0,0,0,0,r*1.1);
 g.addColorStop(0,'#ffffff00');g.addColorStop(.66,color+'12');g.addColorStop(.91,color+'45');g.addColorStop(1,'#ffffff00');
 ctx.fillStyle=g;ctx.globalAlpha=(enhanced?.95:.60)*strength;ctx.beginPath();ctx.arc(0,0,r*1.1,0,TAU);ctx.fill();
 ctx.strokeStyle=color;ctx.shadowColor=color;ctx.shadowBlur=enhanced?19:8;ctx.lineWidth=enhanced?2.6:1.6;circle(ctx,r);
 ctx.strokeStyle='#fff2ce';ctx.globalAlpha=(enhanced?.85:.45)*strength;ctx.lineWidth=.95;circle(ctx,r*.88);circle(ctx,r*.62);
 ctx.rotate(enabled?t*.00045:0);
 for(let j=0;j<5;j++){
  const a=j*TAU/5;ctx.strokeStyle=FIVE[j];ctx.shadowColor=FIVE[j];ctx.lineWidth=enhanced?3.3:1.45;
  ctx.beginPath();ctx.arc(0,0,r*.77,a+.10,a+.65);ctx.stroke();
  ctx.save();ctx.rotate(a);ctx.translate(r*.97,0);ctx.fillStyle=FIVE[j];ctx.beginPath();ctx.moveTo(-4,0);ctx.lineTo(0,-5);ctx.lineTo(4,0);ctx.lineTo(0,5);ctx.closePath();ctx.fill();ctx.restore();
 }
 if(enhanced){ctx.beginPath();for(let j=0;j<=5;j++){const a=j*TAU*2/5;ctx.lineTo(Math.cos(a)*r*.67,Math.sin(a)*r*.67);}ctx.closePath();ctx.strokeStyle='#fff1be';ctx.lineWidth=1.4;ctx.stroke();}
 ctx.restore();
}
// The classifier below remains the original receipt contract.
// Elemental motifs are decorative, not elemental damage or status mechanics.
const elementMotif=element=>({fire:'fireball',water:'freeze',wood:'spark_green',metal:'cleave',earth:'quake',wind:'dark_mist'})[element]||'channel';
export function licensedBattleFx(step){
 const e=step?.event;if(!e)return null;
 const valid=s=>s===0||s===1,side=e.side;
 if(['hpDamage','pursuit'].includes(e.type)&&Number(e.amount)>0&&valid(e.targetSide))return {name:e.critical===true?'thunderstrike':'cleave',side:e.targetSide};
 if(e.type==='wallHit'&&Number(e.amount)>0)return {name:'quake',side:1};
 if(e.type==='strikeLoss'&&Number(e.actual)>0&&valid(side))return {name:e.critical===true?'thunderstrike':'cleave',side};
 if(e.type==='troopDelta'&&Number(e.actual)>0&&valid(side))return {name:'heal',side};
 if(e.type==='absorbedRecovery'&&Number(e.amount)>0&&valid(side))return {name:'heal',side};
 if(!valid(side))return null;
 if(['gemBlock','battleGuard','artifactEvolutionGuard'].includes(e.type))return {name:'shield',side};
 if(e.type==='artifactCast'){
  const name=({seal:'runes',recovery:'channel',guard:'shield',strike:elementMotif(step.element),boost:elementMotif(step.element)})[step.family]||'channel';
  // Show the cast at the caster; only recorded damage events create a hit at the target.
  return {name,side};
 }
 if(e.type==='combatSkill'){
  if(Number(e.recovery)>0)return {name:'heal',side};
  const name=({'Truy kích':'cleave','Tử chiến':elementMotif(step.element),'Mưu lược':'runes','Né chiêu':'dark_mist'})[e.name];
  return name?{name,side}:null;
 }
 if(e.type==='divineSkill'){
  const name=({'Hộ Thần':'shield','Thần Uy':elementMotif(step.element),'Phong Thần Quyết':elementMotif(step.element),'Hồi Nguyên':Number(e.mana)>0?'channel':null})[e.name];
  return name?{name,side}:null;
 }
 if(e.type==='commanderDuel')return {name:'runes',side};
 if(['battleSeal','silenceSpell','cancelSpell','switchLock'].includes(e.type))return {name:'runes',side:valid(e.targetSide)?e.targetSide:side};
 return null;
}

// SAKUGA R3: original licensed animation frames, not procedural VFX.
export const SAKUGA_ATLASES=Object.freeze({"light_slash_01":{"grid":[8,8],"cell":[256,256],"frames":64,"pivot":[0.5,0.5],"bottomInset":0.1508,"anchor":"center","contact":0},"wind_slash_01":{"grid":[8,8],"cell":[256,256],"frames":64,"pivot":[0.5,0.5],"bottomInset":0.1508,"anchor":"center","contact":0},"thunder_strike_02":{"grid":[8,7],"cell":[225,256],"frames":56,"pivot":[0.5,0.9417],"bottomInset":0.0583,"anchor":"ground","contact":11},"ice_impact_02":{"grid":[8,8],"cell":[256,256],"frames":64,"pivot":[0.5,0.5],"bottomInset":0.2031,"anchor":"ground","contact":3},"rock_impact_01":{"grid":[8,8],"cell":[256,256],"frames":64,"pivot":[0.5,0.5],"bottomInset":0.1094,"anchor":"center","contact":0},"dark_impact_02":{"grid":[8,8],"cell":[256,256],"frames":64,"pivot":[0.5,0.5],"bottomInset":0.1016,"anchor":"center","contact":0},"light_shield_01":{"grid":[8,5],"cell":[256,256],"frames":40,"pivot":[0.5,0.5],"bottomInset":0.1016,"anchor":"center","contact":0}});
export const PREMIUM_EFFECT_NAMES=Object.freeze(Object.keys(SAKUGA_ATLASES));
const sakugaPath=name=>'./assets/reuse/sakuga/'+name+'.webp';
export function premiumBattleFx(step){
 const e=step?.event,cue=licensedBattleFx(step);if(!e||!cue)return null;
 const hit=['hpDamage','pursuit','strikeLoss'].includes(e.type),wall=e.type==='wallHit',cast=['artifactCast','combatSkill','divineSkill','commanderDuel'].includes(e.type);
 const overkill=hit&&Number(e.rawDamage)>Number(e.amount)&&Number(e.amount)>0;
 let name=wall?'rock_impact_01':hit?'light_slash_01':null;
 if(!name){
  if(cue.name==='shield')name='light_shield_01';
  else if(cue.name==='runes'&&(step.family==='seal'||['battleSeal','silenceSpell','cancelSpell','switchLock'].includes(e.type)))name='dark_impact_02';
  else if(e.type==='artifactCast'&&String(e.artifactId)==='5040')name='thunder_strike_02';
  else if(cast&&['strike','boost'].includes(step.family)&&e.type==='artifactCast')name=({metal:'light_slash_01',wind:'wind_slash_01',water:'ice_impact_02',earth:'rock_impact_01'})[step.element]||null;
  else if(e.type==='combatSkill'&&e.name==='Truy kích')name='light_slash_01';
 }
 if(!name)return null;
 return {name,side:cue.side,wall,cast,hit,flip:hit?e.side===1:cue.side===1,scale:wall?1.20:overkill?1.36:e.critical===true?1.17:hit?.76:1};
}
function premiumFrameIndex(step,name){
 const a=SAKUGA_ATLASES[name];if(!a)return -1;
 return Math.min(a.frames-1,Math.floor(clamp(step.elapsed/step.duration,0,.999999)*a.frames));
}
function paintPremiumFx(ctx,step,images,W,H){
 const cue=premiumBattleFx(step);if(!cue)return null;
 const a=SAKUGA_ATLASES[cue.name],im=images.get(sakugaPath(cue.name));
 if(!im||im.naturalWidth!==a.cell[0]*a.grid[0]||im.naturalHeight!==a.cell[1]*a.grid[1])return null;
 const i=premiumFrameIndex(step,cue.name),[cw,ch]=a.cell,[cols]=a.grid,p=clamp(step.elapsed/step.duration,0,1);
 const size=Math.min(W*.27,H*.65)*cue.scale*(step.contactScale??1),fit=size/Math.max(cw,ch),dw=cw*fit,dh=ch*fit;
 const x=step.anchor?.x??W*(cue.wall?.815:cue.side===0?.36:.64),y=step.anchor?step.anchor.y-46:H*(cue.wall?.36:a.anchor==='ground'?.73:cue.cast?.49:.61);
 const px=a.pivot[0],py=a.anchor==='ground'?1-a.bottomInset:a.pivot[1];
 ctx.save();ctx.translate(x,y);if(cue.flip&&cue.name.endsWith('_slash_01'))ctx.scale(-1,1);
 ctx.globalAlpha=cue.name==='light_shield_01'?.78*Math.min(1,p*10,(1-p)*8):Math.min(1,(1-p)*15);
 ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
 ctx.drawImage(im,(i%cols)*cw,Math.floor(i/cols)*ch,cw,ch,-dw*px,-dh*py,dw,dh);
 ctx.restore();return cue.name;
}

// Atlas layers follow real receipts, never create additional damage or statuses.
// fx2: gold/red/green arcs. fx3: ring/mirror/talisman/gourd form families.
// fx18: ground contact, shield, recovery, seal. Shared form art is not unique ID art.
const factoryFxPaths=['fx2','fx3','fx18'].map(n=>'./factory-r2/'+n+'.webp');
// RGB impact masters contain black matte. Convert intensity to straight alpha once,
// retaining their original bytes and additive light contribution over a transparent arena.
const factoryMatteCache=new WeakMap();
function factoryEmissionImage(image){
 if(factoryMatteCache.has(image))return factoryMatteCache.get(image);
 const c=document.createElement('canvas');c.width=image.naturalWidth;c.height=image.naturalHeight;
 const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(image,0,0);
 const pixels=g.getImageData(0,0,c.width,c.height),d=pixels.data;
 for(let i=0;i<d.length;i+=4){
  const peak=Math.max(d[i],d[i+1],d[i+2]);
  if(peak===0){d[i+3]=0;continue;}
  const gain=255/peak;
  d[i]=Math.round(d[i]*gain);d[i+1]=Math.round(d[i+1]*gain);d[i+2]=Math.round(d[i+2]*gain);
  d[i+3]=Math.round(d[i+3]*peak/255);
 }
 g.putImageData(pixels,0,0);factoryMatteCache.set(image,c);return c;
}
function paintFactoryLayer(ctx,step,images,W,H,role){
 const e=step?.event;if(!e)return;
 const p=clamp(step.elapsed/step.duration,0,.999999),fade=Math.min(1,p*8,(1-p)*5);
 if(!fade)return;
 const hit=['hpDamage','pursuit','wallHit'].includes(e.type)&&Number(e.amount)>0;
 const cast=e.type==='artifactCast',cue=cast?energyBattleFx(step):null;
 const form=cue?.profile?.form,mode=cue?.profile?.mode;
 const side=hit?(e.targetSide??1):e.side;
 if(side!==0&&side!==1)return;
 function draw(sheet,cell,size,alpha){
  const im=images.get(factoryFxPaths[sheet]);if(!im)return;
  const cw=im.naturalWidth/4,ch=im.naturalHeight/4;
  const x=step.anchor?.x??W*(side===0?.31:.69),y=step.anchor?step.anchor.y-40:H*(cast?.49:.61);
  ctx.save();ctx.globalAlpha=fade*alpha;ctx.globalCompositeOperation='screen';ctx.translate(x,y);
  if(hit&&e.side===1)ctx.scale(-1,1);
  ctx.drawImage(sheet===2?factoryEmissionImage(im):im,cell%4*cw,Math.floor(cell/4)*ch,cw,ch,-size/2,-size/2,size,size);ctx.restore();
 }
 const size=Math.min(W*.21,H*.49);
 if(hit){
  if(e.type==='wallHit')draw(2,5,size,.65);
  else draw(0,(e.critical===true?4:role==='ranged'?8:0)+Math.floor(p*4),size,.45);
 }else if(cast){
  const row={ring:0,mirror:1,talisman:2,gourd:3}[form];
  if(row!==undefined)draw(1,row*4+Math.floor(p*4),size,.38);
  else if(mode==='guard'||mode==='restore'||mode==='seal')draw(2,mode==='guard'?12:mode==='restore'?13:14,size,.35);
 }
}


// The order deck shows the next settled state, not the current presentation snapshot.
 // Keep it unavailable until the actual event timeline finishes. No gameplay mutation.
 function setLiveOrderLock(stage,locked){
  if(!stage?.classList.contains('manual-battle-panel'))return;
  const value=locked?'1':'0',deck=stage.querySelector('.combat-order-deck');
  if(stage.dataset.orderPlaying===value&&deck?.inert===locked)return;
  stage.dataset.orderPlaying=value;
  if(deck){deck.inert=locked;deck.setAttribute('aria-busy',String(locked));}
  const title=stage.querySelector('[data-live-round]');
  if(title)title.textContent=stage.dataset.autoField==='PREPARING'?'CHUẨN BỊ GIAO CHIẾN':'CHIẾN TRƯỜNG · HIỆP '+(locked?title.dataset.playRound:title.dataset.nextRound);
 }
function paint(canvas,ctx,fullModel,images,scene,elapsed){
 const frame=battleTimelineFrame(fullModel.timeline,elapsed);
 const progress=frame?frame.elapsed/frame.duration:0;
 const contact=frame&&progress>=frame.impact;
 const current=fullModel.states.findLast(x=>x.at<=elapsed);
 const field=canvas.closest('.p5-premium-field'),step=String(frame?.index??-1);
 if(scene.current!==current){
  fullModel.updateRoster(field,(scene.current??fullModel.states[0]).sides,current.sides);
  scene.current=current;scene.rosterChanged=true;
 }
 const strike=['hpDamage','pursuit','wallHit'].includes(frame?.event.type);
 const switching=frame?.event.type==='commanderSwitch'&&fullModel.effects;
 const switchSide=switching?frame.event.side:null;
 const switchMotion=switching?(contact?1-smooth01((progress-frame.impact)/(1-frame.impact)):smooth01(progress/frame.impact)):0;
 // Native HP receipts are followed by casualty receipts; don't animate a second imaginary strike.
 const casualtyOnly=frame?.event.type==='strikeLoss'&&fullModel.events.some(e=>e.type==='hpDamage'||e.type==='pursuit');
 // Retain the opening geometry until the receipt's transition is finished, so
 // representative figures removed by the casualty receipt can fade without a new hit.
 const formation=(strike||casualtyOnly)&&fullModel.effects?fullModel.states.findLast(x=>x.at<=frame.start):current;
 if(formation!==scene.formation){scene.value=null;scene.formation=formation;}
 const events=frame&&!casualtyOnly?[frame.event]:[],feedback=battleFeedback(events),model={...fullModel,sides:formation.formations,...feedback,motion:battleMotion(events),events,active:!!frame&&fullModel.effects&&!casualtyOnly};
 const stage=field.closest('.battle-theater'),phase=step+':'+Boolean(contact)+':'+(elapsed>=model.duration);
 setLiveOrderLock(stage,!!fullModel.timeline.length&&elapsed<(fullModel.timeline.at(-1).start+fullModel.timeline.at(-1).duration));
 if(field.dataset.phase!==phase){
  field.dataset.phase=phase;
  field.dataset.windup=String(strike&&!contact);
  if(elapsed>=model.duration&&stage.querySelector('.gvs-replay-outcome')&&!model.playback.seeking)
   field.dispatchEvent(new CustomEvent('battle-impact',{bubbles:true,detail:{kind:stage.querySelector('.gvs-replay-outcome').dataset.victory==='true'?'victory':'defeat'}}));
  const outcome=stage.querySelector('.gvs-replay-outcome');
  if(outcome)outcome.hidden=elapsed<model.duration;
  const ledger=stage.querySelector('.combat-event-ledger');
  if(ledger)ledger.querySelectorAll('li').forEach((li,i)=>li.classList.toggle('current',i===frame?.index));
  const ribbon=stage.querySelector('.battle-result-ribbon');
  ribbon?.classList.toggle('combat-pending',!!frame);
  if(ribbon&&frame)ribbon.querySelector('b').dataset.currentOrder=(frame.index+1)+' / '+model.timeline.length+'  ·  '+(frame.event.side===1?'Quân địch':frame.event.side===0?'Quân ta':'Giao chiến');
  field.dataset.timelineStep=step;field.dataset.timelineSeq=frame?String(frame.event.seq??frame.index+1):'';
  field.dataset.visualFamily=frame?.family||'';field.dataset.visualArtifact=frame?.event.type==='artifactCast'?String(frame.event.artifactId):'';
  field.dataset.visualSignature=frame?.signature==null?'':String(frame.signature);
  if(stage.classList.contains('manual-battle-panel')){
   const deck=stage.querySelector('.combat-order-deck');
   const event=field.querySelector('.combat-event-stage[data-timeline-index="'+step+'"] b');
   if(deck)deck.dataset.liveStatus=frame?'ĐANG GIAO CHIẾN · '+(frame.index+1)+' / '+model.timeline.length+' diễn biến\n'+(event?.textContent?.trim()||'Đang trình diễn mệnh lệnh đã ghi')+'\nCó thể soạn lệnh hiệp sau · xác nhận khi hiệp kết thúc':'';
  }
  const hud=field.querySelector('.siege-integrated-hud'),architecture=field.querySelector('.siege-architecture');
  if(hud&&architecture){
   const e=frame?.event,hit=e?.type==='wallHit',breach=e?.type==='wallBreached',max=Number(hud.dataset.siegeMax);
   const receipt=fullModel.timeline.findLast(s=>s.start+s.duration*s.impact<=elapsed&&['wallHit','wallBreached'].includes(s.event.type))?.event;
   hud.dataset.opening??=hud.dataset.siegeHp;
   const hp=Number(!frame?hud.dataset.siegeFinal:receipt?.type==='wallBreached'?0:receipt?.hp??hud.dataset.opening);
   if(Number.isFinite(hp)&&max>0){
    hud.dataset.siegeHp=String(hp);const status=hp<=0?'breached':'standing';hud.dataset.wallState=status;architecture.dataset.wallState=status;
    hud.querySelector('[data-wall-label]').textContent=(status==='breached'?'Đã phá thành':'HP thành')+' · '+formatBattleNumber(hp)+' / '+formatBattleNumber(max);
    hud.querySelector('.siege-hp-track>i').style.width=Math.max(0,Math.min(100,hp/max*100))+'%';
   }
   architecture.classList.toggle('wall-impact-active',Boolean(model.effects&&contact&&(hit&&Number(e.amount)>0||breach)));
  }
  field.querySelectorAll('[data-timeline-index]').forEach(el=>el.dataset.timelineActive=String(el.dataset.timelineIndex===step&&(el.classList.contains('combat-event-stage')||contact&&!(casualtyOnly&&el.classList.contains('p5-fx')))?1:0));
  field.querySelectorAll('.r5-field-commander').forEach(el=>{
   const i=Number(el.dataset.fieldSide),e=model.effects?frame?.event:null;
   el.classList.toggle('is-casting',!!e&&e.side===i&&['artifactCast','combatSkill','divineSkill','commanderDuel'].includes(e.type));
   el.classList.toggle('is-hit',!!e&&((e.side===i&&e.type==='commanderFatigue')||e.type==='commanderDuel'));
   el.classList.toggle('is-entering',!!e&&e.side===i&&e.type==='commanderSwitch');
  });
 }

 if(stage.dataset.orderPlaying==='1'){
  const deck=stage.querySelector('.combat-order-deck');
  if(deck)deck.style.setProperty('--live-progress',Math.round(clamp(elapsed/Math.max(1,model.duration),0,1)*100)+'%');
 }
 const rect={width:canvas.clientWidth,height:canvas.clientHeight};if(!rect.width||!rect.height)return 0;
 // Native backing pixels at the actual device ratio; no artificial render-resolution cap or master resampling.
 const ratio=window.devicePixelRatio||1,width=Math.max(1,Math.round(rect.width*ratio)),height=Math.max(1,Math.round(rect.height*ratio));
 if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;scene.value=null;}
 scene.slots??=formationSlots(fullModel.states);
 if(!scene.value)scene.value=layout(model,rect.width,rect.height,scene.slots.get(formation));
 const {scale,W,H,units,labels}=scene.value;
 ctx.setTransform(ratio*scale,0,0,ratio*scale,0,0);ctx.clearRect(0,0,W,H);ctx.imageSmoothingEnabled=true;
 const t=frame?frame.elapsed:elapsed,active=model.effects&&model.active;
 const motion=model.motion||{};
 const attackerSide=frame?.event.side,targetSide=frame?.event.targetSide??(attackerSide===0?1:0);
 const defenders=units.filter(u=>u.side===targetSide);
 const wall=frame?.event.type==='wallHit';
 // R2 painted gate door center (81.5%,30%); same anchor for projectile and contact.
 const destination=u=>wall?{x:W*.815,y:H*.30,height:0}:defenders.reduce((best,v)=>{
  const score=a=>Math.abs(u.company-a.company)*W*.32+Math.abs(u.y-a.y)*2+(a.front?0:W*.25);
  return !best||score(v)<score(best)?v:best;
 },null);
 const impact=frame?.impact||.56,after=clamp((progress-impact)/(1-impact),0,1);
 const advance=smooth01((progress-.025)/Math.max(.10,impact-.055));
 const recover=smooth01((after-.18)/.82);
 const approach=advance*(1-recover);
 const blockMove=formationAdvance(units,attackerSide,targetSide,W,wall,approach);
 // The front rank makes contact; rear ranks follow as one formation, not extra attacks.
 const meleeFront=units.filter(u=>u.side===attackerSide&&!u.line&&u.front);
 const attackFront=meleeFront.length?meleeFront:units.filter(u=>u.side===attackerSide&&u.front);
 const aim=[...attackFront].sort((a,b)=>Math.abs(a.y-H*.65)-Math.abs(b.y-H*.65))[0]||units.find(u=>u.side===attackerSide);
 const destinationPoint=aim&&destination(aim);
 const anchor=destinationPoint?{x:destinationPoint.x,y:wall?destinationPoint.y+46:destinationPoint.y-(destinationPoint.height||80)*.54+46}:null;
 const frontMean=meleeFront.length?meleeFront.reduce((n,u)=>n+u.y,0)/meleeFront.length:0;
 const targetFront=defenders.filter(u=>u.front);
 const targetMean=targetFront.length?targetFront.reduce((n,u)=>n+u.y,0)/targetFront.length:frontMean;
 const blockY=meleeFront.length&&!wall?clamp(targetMean-frontMean,-H*.12,H*.12)*approach:0;

 if(contact&&!casualtyOnly&&field.dataset.cue!==step){
  field.dataset.cue=step;
  if(!model.playback.seeking&&!model.playback.paused)field.dispatchEvent(new CustomEvent('battle-impact',{bubbles:true,detail:{kind:frame.event.type,line:aim?.line,role:aim?.s.role}}));
 }else if(!contact)field.dataset.cue='';

 const colors=model.colors||['#80d6ff','#f58c7b'];
 // A soft edge falloff on the arena keeps the central contact lane bright.
 // It precedes unit art, cast effects and damage text in the paint order.
 if(!scene.shade||scene.shade.width!==W||scene.shade.height!==H){
  const grad=ctx.createLinearGradient(0,0,0,H);
  for(const [at,color] of [[0,'#0b233b55'],[.23,'#12213300'],[.68,'#12213300'],[1,'#07152077']])grad.addColorStop(at,color);
  scene.shade={width:W,height:H,grad};
 }
 ctx.fillStyle=scene.shade.grad;ctx.fillRect(0,0,W,H);
 // Zoom the painted stage as a single optical plane. CSS scale does not change
 // its layout box. Never measure a transformed canvas for the backing resolution.
 const arena=canvas.closest('.fidelity-arena');
 const beat=active&&strike?approach:active&&frame?.event.type==='artifactCast'?Math.sin(progress*Math.PI)**2:0;
 if(arena){
  const kick=active&&strike&&contact&&Number(frame.event.amount)>0?Math.sin(after*19)*Math.exp(-after*7):0;
  const pan=wall?-10:attackerSide===0?-4:4;
  arena.style.setProperty('--r3-zoom',String(1+beat*.044));
  arena.style.setProperty('--r3-x',(pan*beat+kick*3.4)+'px');
  arena.style.setProperty('--r3-y',(-kick*2.7)+'px');
 }
 if(!model.siege&&field.dataset.battleScene!=='siege'){
  for(let i=0;i<2;i++)if(units.some(u=>u.side===i))
   fieldStandard(ctx,i?W-94:94,Math.max(302,H*.657),i,model.effects?elapsed:0);
 }
 const projectiles=[],poses=[];
 const castCue=frame?.event.type==='artifactCast'?energyBattleFx(frame):null;
 // Ground marks support the existing own-army artifact visual modes only.
 // Pressure/seal casts remain local to the caster; no implied enemy debuff or extra receipt.
 const groundCast=castCue&&['restore','guard','empower'].includes(castCue.profile?.mode);
 const casts=[0,1].map(i=>Boolean(groundCast&&castCue.side===i));


 // Feet and shadows share the same projected coordinates. Paint back to front.
 for(const u of units){
  const {s,side,key}=u,dir=side===0?1:-1,attacks=Boolean(motion.attacks?.[side]||model.losses[1-side]>0||(model.hpDamage?.[1-side]??0)>0),hit=model.losses[side]>0||(model.hpDamage?.[side]??0)>0;
  const target=attacks?destination(u):null;
  let frame=s.idle,move=0,dy=0,flash=false,opacity=1,fall=0,returning=false;
  if(active&&target&&strike&&side===attackerSide){
   if(!u.line){
    // Individual lanes converge on real survivors. Behind them, stagger stride
    // starts and compress the ranks without making a second attack.
    const lag=u.depth*.074+(u.company===1?0:.053);
    const surge=smooth01((progress-.015-lag)/Math.max(.08,impact-.044-lag));
    const drive=surge*(1-recover);
    const distance=dir*(target.x-u.x),reach=wall?u.height*.38:(u.height+target.height)*(s.role==='cavalry'?.39:.29);
    const close=dir*clamp(distance-reach,0,W*(wall?.46:.34));
    const align=clamp(target.y-u.y,-H*.14,H*.14);
    move=u.front?close*drive:blockMove*(.89-.08*u.depth)*surge/Math.max(.001,advance);
    dy=!wall?align*drive*(u.front?1:.44)+(!u.front?blockY*.25:0):0;
    // No generic slash during the approach; native impact is emitted only at receipt contact.
    // Only the contact rank performs a melee thrust. Support ranks keep spacing.
    const closing=progress<impact*.80;
    returning=contact&&after>.34&&after<.98;
    // Recover in a shorter controlled backstep, facing the opponent; no instant 180-degree flip.
    frame=closing?s.run:returning?s.idle:u.front?s.attack:s.idle;
    if(u.front&&!closing&&!returning)move+=dir*3*Math.sin(Math.PI*smooth01((progress-impact*.80)/Math.max(.10,impact*.20+.11)));
   }else{
    // Small deterministic rank release offsets; every projectile arrives by
    // the same authoritative impact. No extra receipt or follow-up damage.
    const release=projectileRelease(u,impact);
    frame=after>.67?s.idle:s.attack;
    move=-dir*4*Math.sin(progress*Math.PI);
    const flight=clamp((progress-release)/Math.max(.08,impact-release),0,1);
    if(flight>0&&flight<1)projectiles.push({u:{...u,x:u.x-dir*4*Math.sin(release*Math.PI)},target,flight,wall});
   }
  }
  if(active&&hit&&strike&&contact){
   frame=after>.72?s.idle:s.hit;
   flash=after<.09;
   // Fast impulse at contact, followed by damped recovery; no late second kick.
   const recoil=smooth01(after/.16)*(1-smooth01((after-.16)/.75));
   move=-dir*(s.role==='cavalry'?17:s.role==='shield'?7:11)*recoil;
   dy=s.role==='cavalry'?-2*recoil:0;
   const alive=current.formations[side].find(v=>v.id===s.id)?.n??0;
   if(u.ordinal>=alive){frame=s.hit;fall=smooth01((after-.07)/.77);opacity=1-smooth01((after-.32)/.68);dy=fall*8;}
  }
  if(fullModel.effects&&casualtyOnly&&contact&&side===fullModel.timeline[Number(step)]?.event.side){
   const alive=current.formations[side].find(v=>v.id===s.id)?.n??0;
   // Only fade representatives actually removed by the projected receipt.
   if(u.ordinal>=alive){frame=s.hit;fall=smooth01(after);opacity=1-smooth01(after);dy=fall*8;}
  }
  if(active&&motion.retreat?.[side]){frame=s.run;move=-dir*W*.12*progress;opacity=1-progress;flash=false;}
  // One squad exits; only after the recorded switch does its replacement enter.
  // The other side stays still. Positions are deterministic under replay scrubbing.
  if(switching&&side===switchSide){
   frame=s.run;
   // On receipt the replacement is visible at the rear boundary, then advances.
   // The departing squad and replacement never share a projected formation.
   move=-dir*W*.055*switchMotion;
   opacity=contact?.86+.14*(1-switchMotion):1-smooth01(switchMotion);
   dy=H*.015*switchMotion;returning=!contact;
  }
  const gait=frame===s.run?-1.4*Math.abs(Math.sin(t*.024+key)):0;
  poses.push({u,frame,move,dy,flash,opacity,fall,returning,gait});
 }
 // Sort by current projected feet, not by initial idle positions; crossing ranks occlude correctly.
 poses.sort((a,b)=>(a.u.y+a.dy+a.gait)-(b.u.y+b.dy+b.gait)||a.u.x+a.move-b.u.x-b.move||a.u.key-b.u.key);
 for(const pose of poses){
  const {u,frame,move,dy,flash,opacity,fall,returning,gait}=pose;
  const {s,side,key}=u,dir=side===0?1:-1,attacks=Boolean(motion.attacks?.[side]||model.losses[1-side]>0||(model.hpDamage?.[1-side]??0)>0);
  const image=images.get(frame.path);if(!image)continue;
  const n=Math.max(1,frame.frames||1),period=Math.max(100,frame.durationMs||800);
  let index=model.effects?Math.floor(((t+(frame===s.run?u.company*47+u.depth*31:frame===s.idle?(key*173)%period:0))%period)*n/period):0;
  if(frame===s.hit&&s.hit!==s.idle)index=Math.min(n-1,Math.floor(after*n));
  else if(frame===s.attack){
   // Match release/thrust to the same clock as loss and impact.
   const start=u.line?0:impact*.80;
   const peak=u.line?projectileRelease(u,impact):impact;
   const pose=Math.min(n-1,u.line?6:s.role==='shield'?5:s.role==='cavalry'?4:2);
   const windup=clamp((progress-start)/Math.max(.02,peak-start),0,1);
   const recovery=clamp((progress-peak)/Math.max(.10,1-peak),0,1);
   index=Math.min(n-1,Math.floor(pose*windup+(n-1-pose)*recovery));
  }
  if(frame.indices)index=frame.indices[index%frame.indices.length];
  const fw=frame.wholeImage?image.naturalWidth:frame.width,fh=frame.wholeImage?image.naturalHeight:frame.height;
  const drawScale=frame.wholeImage?u.scale/fh:u.scale,sw=fw*drawScale,sh=fh*drawScale;
  const stable=frame.wholeImage;
  const x=u.x+move,y=u.y+gait+dy;
  ctx.save();ctx.globalAlpha=opacity;
  // Short ground-level dust follows the actual moving rank, not an invented damage event.
  if(active&&strike&&side===attackerSide&&!u.line&&frame===s.run&&Math.abs(move)>3){
   const phase=(t/260+u.company*.23+u.depth*.17)%1;
   ctx.save();ctx.globalAlpha=opacity*(1-phase)*.32;
   const dx=x-dir*(8+phase*23),dyDust=y-2-phase*3,r=(s.role==='cavalry'?12:8)+phase*12;
   const dust=ctx.createRadialGradient(dx,dyDust,0,dx,dyDust,r);
   dust.addColorStop(0,'#bfa889b0');dust.addColorStop(1,'#bfa88900');
   ctx.fillStyle=dust;ctx.beginPath();ctx.ellipse(dx,dyDust,r,r*.46,0,0,TAU);ctx.fill();ctx.restore();
  }
  if(model.effects&&casts[side]){
   const alpha=smooth01(progress/.22)*(1-smooth01((progress-.65)/.35));
   ctx.save();ctx.globalAlpha=alpha*.67;
   // One readable rank of sigils rather than nine competing bright circles.
   if(u.front)paintSeal(ctx,x,y+3,Math.min(22,W*.019),castCue.profile.mode==='restore'?'#9be8bf':colors[side],t,true,false,alpha*.67);
   ctx.restore();
  }
  // R2 environment integration: visible feet end above the padded frame anchor.
  // Two contact lobes under mounts, one under infantry. No change to sprite pixels.
  const groundY=y-7, mounted=s.role==='cavalry',shadowRadius=Math.min(36,Math.max(14,u.height*(mounted?.35:.24)));
  const shadowInk=field.dataset.battleScene==='boss'?'19,22,35':field.dataset.battleScene==='siege'?'44,32,22':'30,37,23';
  // Cast a tapered contact shadow away from the lit skyline.
  ctx.save();ctx.translate(x,groundY);ctx.rotate(-.29);
  const cast=ctx.createRadialGradient(0,0,1,0,0,shadowRadius*1.63);
  cast.addColorStop(0,'rgba('+shadowInk+',.52)');cast.addColorStop(1,'rgba('+shadowInk+',0)');
  ctx.scale(1,.43);ctx.fillStyle=cast;ctx.beginPath();ctx.ellipse(-11,1,shadowRadius*1.47,shadowRadius*.73,0,0,TAU);ctx.fill();ctx.restore();
  ctx.save();ctx.translate(x+3,groundY);ctx.scale(1,.30);
  const shadow=ctx.createRadialGradient(0,0,0,0,0,shadowRadius);
  shadow.addColorStop(0,'rgba('+shadowInk+',.73)');shadow.addColorStop(.48,'rgba('+shadowInk+',.48)');shadow.addColorStop(1,'rgba('+shadowInk+',0)');
  ctx.fillStyle=shadow;ctx.beginPath();ctx.arc(0,0,shadowRadius,0,TAU);ctx.fill();ctx.restore();
  ctx.save();ctx.globalAlpha=opacity*.42;ctx.fillStyle='rgb('+shadowInk+')';
  for(const off of mounted?[-13,13]:[0]){ctx.beginPath();ctx.ellipse(x+off,groundY, mounted?9:7,2.8,0,0,TAU);ctx.fill();}
  ctx.restore();
  // Small faction marks do not recolor the original soldier artwork.
  // Grounded faction crescents distinguish identical masters without tinting artwork.
  // Small matte faction marks at front-rank feet; rear ranks read as one unit.
  if(u.front){ctx.save();ctx.globalAlpha=opacity*.75;ctx.strokeStyle=side===0?'#4e9ba5':'#bd7154';ctx.lineWidth=2;ctx.lineCap='round';ctx.beginPath();ctx.ellipse(x,y-4,Math.min(17,u.height*.14),3,0,.24*Math.PI,.76*Math.PI);ctx.stroke();ctx.restore();}
  ctx.save();ctx.translate(x,y);
  if(fall){ctx.rotate(-dir*fall*(s.role==='cavalry'?.48:.85));ctx.scale(1,1-fall*.22);}
  if(Boolean(side===1&&frame.art!=='r123')!==Boolean(active&&motion.retreat?.[side]||switching&&side===switchSide&&!contact))ctx.scale(-1,1);
  if(flash)ctx.globalAlpha*=.88;
  if(active&&motion.guard?.[side]&&t<1000&&!attacks)ctx.rotate(-dir*.025*Math.sin(t/1000*Math.PI));
  if(stable&&active&&frame.state==='attack'&&t<1270)ctx.rotate(.045*Math.sin(clamp((t-420)/850,0,1)*Math.PI));
  if(stable&&frame===s.hit)ctx.rotate(-.15*Math.sin(Math.PI*after));
  ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
  // Subtle runtime-only grade, preserve master texture and alpha.
  ctx.filter=field.dataset.battleScene==='boss'?'brightness(.91) saturate(.92)':field.dataset.battleScene==='siege'?'sepia(.07) saturate(.95)':field.dataset.battleScene==='immortal'?'saturate(.96)':'sepia(.04) saturate(.97)';
  if(frame.grid){const g=frame.grid,cw=image.naturalWidth/g.cols,ch=image.naturalHeight/g.rows;ctx.drawImage(image,(g.col+index)*cw,g.row*ch,cw,ch,-(frame.anchorX??fw/2)*drawScale,-(frame.anchorY??fh)*drawScale,sw,sh);}else ctx.drawImage(image,index*fw,0,fw,fh,-(frame.anchorX??fw/2)*drawScale,-(frame.anchorY??fh)*drawScale,sw,sh);ctx.restore();ctx.restore();
 }
 // Physical contact is rendered only from the authoritative event below.
 // Draw projectiles after the actor layer so arrow flight remains readable.
 for(const projectile of projectiles)paintProjectile(ctx,projectile.u,projectile.target,projectile.flight,projectile.wall);
 // ENERGY R1: actual GLSL material first; retain approved atlas candidates for other receipts/fallback.
 const castUnits=groundCast?units.filter(u=>u.side===castCue.side):[];
 const castAnchor=castUnits.length?{x:castUnits.reduce((n,u)=>n+u.x,0)/castUnits.length,y:castUnits.reduce((n,u)=>n+u.y-u.height*.52+46,0)/castUnits.length}:null;
 // Own-army restorative/defensive casts: a brief directional energy link
 // from the actual commander position to its own formation. No enemy hit.
 if(active&&groundCast&&castAnchor){
  const dir=castCue.side===0?1:-1;
  const origin=castUnits.reduce((best,u)=>!best||Math.abs(u.y-H*.61)<Math.abs(best.y-H*.61)||(Math.abs(u.y-H*.61)===Math.abs(best.y-H*.61)&&dir*u.x<dir*best.x)?u:best,null);
  const ox=origin?.x??castAnchor.x,oy=origin?origin.y-origin.height*.62:castAnchor.y-46;
  const ex=castAnchor.x,ey=castAnchor.y-46,q=smooth01(progress/.35);
  const alpha=smooth01(progress/.12)*(1-smooth01((progress-.48)/.48));
  if(alpha>0&&q>0){
   ctx.save();ctx.globalAlpha=alpha*.65;ctx.lineCap='round';
   const hue=castCue.profile.mode==='restore'?'#9be8bf':castCue.profile.mode==='guard'?'#9bcfff':'#ffdc9b';
   const px=ox+(ex-ox)*q,py=oy+(ey-oy)*q-H*.095*Math.sin(Math.PI*q);
   ctx.strokeStyle=hue;ctx.shadowColor=hue;ctx.shadowBlur=9;ctx.lineWidth=2.2;
   ctx.beginPath();ctx.moveTo(ox,oy);ctx.quadraticCurveTo((ox+px)/2,Math.min(oy,py)-H*.06,px,py);ctx.stroke();
   ctx.shadowBlur=0;ctx.fillStyle=hue;ctx.beginPath();ctx.arc(px,py,3,0,TAU);ctx.fill();ctx.restore();
  }
 }
 const fx=active&&(!strike||contact)?(strike?{...frame,elapsed:after*frame.duration,anchor,contactScale:wall?.25:.48}:castAnchor?{...frame,anchor:castAnchor}:frame):null;
 const contactPhase=switching?(contact?'squad-enter':'squad-exit'):strike?(contact?(after>.48?'recover':'impact'):(progress<.06?'windup':'approach')):casualtyOnly?(contact?'casualty':'pending-casualty'):'idle';
 if(field.dataset.contactPhase!==contactPhase)field.dataset.contactPhase=contactPhase;
 // Keep the approved magic library for actual casts. Physical hits are
 // compact and role-specific; ranged fire no longer produces a sword slash.
 const rangedContact=!!(strike&&aim?.line&&!wall);
 // Physical attacks use a single localized material response. Only true casts
 // use the energy shader. Preserve a compact stone atlas for a real wall hit.
 // Native atlas motion is the primary layer, with a compact artifact-form signature.
 const atlas=fx&&(!strike||wall||(!rangedContact&&aim?.s.role==='melee'))?paintPremiumFx(ctx,fx,images,W,H):null;
 const energy=fx&&!strike?paintEnergyFx(ctx,{...fx,atlasPrimary:!!atlas},W,H):null;
 const premium=atlas||energy;
 if(fx&&strike&&anchor&&Number(frame.event.amount)>0)
  paintContactMaterial(ctx,anchor.x,anchor.y-46,after,aim?.s.role,wall,Number(frame.event.seq)||0);
 if(fx&&!strike&&!atlas)paintFactoryLayer(ctx,fx,images,W,H,aim?.s.role);
 if(canvas.dataset.contactFx!==(fx&&strike?(wall?'wall-stone':rangedContact?'projectile-impact':aim?.s.role==='cavalry'?'charge-impact':'weapon-impact'):''))
  canvas.dataset.contactFx=fx&&strike?(wall?'wall-stone':rangedContact?'projectile-impact':aim?.s.role==='cavalry'?'charge-impact':'weapon-impact'):'';
 if(canvas.dataset.energyFx!==(energy||''))canvas.dataset.energyFx=energy||'';
 if(canvas.dataset.premiumFx!==(premium||''))canvas.dataset.premiumFx=premium||'';
 const premiumFrame=atlas?String(premiumFrameIndex(fx,atlas)):energy?String(Math.floor(clamp(frame.elapsed/frame.duration,0,.999999)*32)):'';
 if(canvas.dataset.premiumFrame!==premiumFrame)canvas.dataset.premiumFrame=premiumFrame;
 if(canvas.dataset.licensedFx!=='')canvas.dataset.licensedFx='';
 if(field&&field.dataset.artistVfx!==(premium?'1':'0'))field.dataset.artistVfx=premium?'1':'0';
 const physicalFx=Boolean(fx&&strike&&anchor&&Number(frame.event.amount)>0);
 if(field.dataset.physicalContact!==(physicalFx?'1':'0'))field.dataset.physicalContact=physicalFx?'1':'0';

 // Names and counts remain in the compact roster HUD; do not cover the soldiers.
 return units.length;
}
export function battleCanvasMarkup(model,assetUrl){
 const id='r10-canvas-'+(++serial);
 queueMicrotask(()=>{
  const canvas=document.getElementById(id);if(!canvas)return;
  const fieldRoot=canvas.closest('.p5-premium-field');
  fieldRoot?.addEventListener('click',event=>{
   const pick=event.target.closest('[data-pick-squad]');if(pick){
    const stage=fieldRoot.closest('.manual-battle-panel'),deck=stage?.querySelector('.combat-order-deck');
    if(!deck||deck.inert)return;
    const target=[...deck.querySelectorAll('[data-battle-choice="switch"]')].find(b=>b.dataset.value===pick.dataset.pickSquad);
    if(!target||target.disabled)return;
    target.click();
    const msg=deck.querySelector('.battle-switch-feedback');if(msg)msg.textContent=target.querySelector('small')?.textContent+' · '+(target.dataset.value===deck.dataset.activeCommander?'Giữ chỉ huy':'Đã chọn đổi chỉ huy · mất lượt');
    pick.closest('details').open=false;return;
   }
   const chip=event.target.closest('[data-squad-inspect]');if(!chip||!fieldRoot.contains(chip))return;
   const details=chip.closest('.fidelity-roster')?.querySelector('.r10-roster-details');if(!details)return;
   fieldRoot.querySelectorAll('.r10-roster-details[open]').forEach(d=>{if(d!==details)d.open=false;});
   if(details.open&&details.dataset.selected===chip.dataset.squadInspect){details.open=false;return;}
   details.dataset.selected=chip.dataset.squadInspect;details.open=true;
   const target=details.querySelector('[data-squad-index="'+chip.dataset.squadInspect+'"]');
   if(target){
    const deck=fieldRoot.closest('.manual-battle-panel')?.querySelector('.combat-order-deck');
    const pick=target.querySelector('[data-pick-squad]'),proxy=deck&&[...deck.querySelectorAll('[data-battle-choice="switch"]')].find(b=>b.dataset.value===pick?.dataset.pickSquad);
    if(pick){pick.hidden=!proxy;pick.disabled=!proxy||proxy.disabled||deck.inert;pick.title=proxy?.title||'';}
    target.focus({preventScroll:true});details.scrollTop=0;
   }
  });
  const ctx=canvas.getContext('2d',{alpha:true});if(!ctx){canvas.dataset.error='no-context';setLiveOrderLock(canvas.closest('.battle-theater'),false);return;}
  const frames=model.states.flatMap(x=>x.formations.flat()).flatMap(s=>model.effects?[s.idle,s.run,s.attack,s.hit]:[s.idle]),unique=[...new Map(frames.map(f=>[f.path,f])).values()];
  const secondary=model.effects?[...new Set([...(model.timeline||[]).map(premiumBattleFx).filter(Boolean).map(c=>sakugaPath(c.name)),...factoryFxPaths])]:[];
  Promise.all([...unique.map(async f=>[f.path,await loadArt(assetUrl(f.path))]),...secondary.map(async path=>[path,await loadArt(assetUrl(path))])]).then(entries=>{
   if(!canvas.isConnected)return;
   const images=new Map(entries),scene={value:null};let previous=-1000,lastW=0,lastH=0,lastTick=null;
   const clock=model.playback,stage=canvas.closest('.battle-theater'),scrub=stage.querySelector('.combat-scrub');
   clock.position??=0;
   const field=canvas.closest('.p5-premium-field'),arena=canvas.closest('.fidelity-arena');
   function fitCommanders(){
    if(!canvas.isConnected||!field||!arena)return;
    const a=arena.getBoundingClientRect();
    for(const [i,side] of ['ally','enemy'].entries()){
     const hud=field.querySelector('.fidelity-roster.'+side),actor=arena.querySelector('[data-field-side="'+i+'"]');
     if(!hud||!actor||hud.querySelector('details[open]'))continue;
     const room=Math.floor(a.bottom-hud.getBoundingClientRect().bottom-a.height*.055-8);
     actor.style.maxHeight=Math.max(40,room)+'px';
    }
   }
   const observer=typeof ResizeObserver==='function'?new ResizeObserver(fitCommanders):null;
   if(observer){observer.observe(arena);field.querySelectorAll('.fidelity-roster').forEach(h=>observer.observe(h));}
   fitCommanders();
   document.fonts?.ready.then(fitCommanders);
   const resetTick=()=>{lastTick=null;};
   document.addEventListener('visibilitychange',resetTick);
   function tick(now){
    if(!canvas.isConnected){observer?.disconnect();document.removeEventListener('visibilitychange',resetTick);return;}
    const w=canvas.clientWidth,h=canvas.clientHeight,resized=w!==lastW||h!==lastH;
    const delta=lastTick===null?0:Math.min(100,Math.max(0,now-lastTick));
    lastTick=now;
    if(!w||!h||document.hidden){lastTick=null;requestAnimationFrame(tick);return;}
    if(resized){scene.value=null;lastW=w;lastH=h;fitCommanders();}
    const speed=Number(stage.style.getPropertyValue('--battle-speed'))||1;
    clock.seeking=clock.seek!=null;
    if(clock.seeking){clock.position=clock.seek;clock.seek=null;}
    else if(!clock.paused&&canvas.dataset.ready==='1')clock.position=Math.min(model.duration,clock.position+delta*speed);
    if(resized||clock.seeking||canvas.dataset.ready!=='1'||(!clock.paused&&!clock.done&&now-previous>=15)){
     previous=now;
     const drawn=paint(canvas,ctx,model,images,scene,clock.position);
     if(scrub){
      scrub.value=String(clock.position);
      scrub.setAttribute('aria-valuetext',(clock.position/1000).toFixed(1)+' / '+(model.duration/1000).toFixed(1)+' giây');
     }
     if(scene.rosterChanged){fitCommanders();scene.rosterChanged=false;}
     if(canvas.dataset.drawn!==String(drawn))canvas.dataset.drawn=String(drawn);
     if(canvas.dataset.ready!=='1')canvas.dataset.ready='1';
     if(clock.position>=model.duration&&!clock.paused){
      clock.done=true;
      clock.finish?.();
     }
    }
    requestAnimationFrame(tick);
   }
   requestAnimationFrame(tick);
  }).catch(error=>{
   canvas.dataset.error=String(error);
   if(canvas.isConnected){
    setLiveOrderLock(canvas.closest('.battle-theater'),false);
    const note=canvas.closest('.p5-premium-field')?.querySelector('.fidelity-battle-note b');
    if(note)note.textContent='Không tải được hình trận · xem nhật ký';
   }
   console.error(error);
  });
 });
 return '<canvas id="'+id+'" class="r10-battle-canvas" data-ready="0" data-formation="3x3" data-r123="'+model.sides.flat().filter(s=>s.idle.art==='r123'||s.idle.art==='master-hd').reduce((n,s)=>n+s.n,0)+'" data-companies="'+model.sides.map(side=>visualCompanies(side).map(c=>c.length).join(',')).join('|')+'" data-ally="'+model.sides[0].reduce((n,s)=>n+s.n,0)+'" data-enemy="'+model.sides[1].reduce((n,s)=>n+s.n,0)+'" aria-label="Trình diễn chiến đấu, số hình đại diện cho quân số"></canvas>';
}
