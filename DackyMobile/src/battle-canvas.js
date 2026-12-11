// R10: presentation only. No mutation of combat snapshots, saves or battle rules.
import {battleFeedback,battleMotion,battleTimelineFrame,formatBattleNumber} from './battle-presentation.js';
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
function layout(model,w,h){
 const scale=Math.min(w/1280,h/520),W=w/scale,H=h/scale,units=[],labels=[];
 const top=H*.51,bottom=H*.88,fieldHeight=bottom-top;
 for(let side=0;side<2;side++){
  const priority={shield:0,melee:1,cavalry:2,ranged:3,siege:4};
  const figures=[...model.sides[side]].filter(s=>s.n>0).sort((a,b)=>(priority[a.role]??1)-(priority[b.role]??1)).flatMap(s=>Array.from({length:s.n},()=>s)).slice(0,9);
  for(let k=0;k<figures.length;k++){
   const s=figures[k],row=Math.floor(k/3),col=k%3,used=Math.min(3,figures.length-row*3),d=col-(used-1)/2;
   const x=W*(side===0?.31:.69)+(side===0?1:-1)*d*W*(.080+row*.009)+(side===0?1:-1)*(row-1)*W*.013;
   const y=top+row*fieldHeight/2;
   const height=Math.min(H*.165,s.role==='cavalry'?109:s.role==='siege'?99:93);
   const z=row/2,key=k+side*911;
   units.push({side,s,x,y,scale:height/(s.idle.visibleHeight||s.idle.height)*(.93+z*.13),front:side===0?col===used-1:col===used-1,line:s.role==='ranged'||s.role==='siege'?1:0,key,company:row});
  }
 }
 return {scale,W,H,units:units.sort((a,b)=>a.y-b.y||a.x-b.x),labels};
}
// P7: decorative five-color seals. Color does not claim elemental damage or a buff.
const FIVE=['#ffe8a3','#75e8a9','#80dfff','#ff9069','#d3b2ff'];
const TAU=Math.PI*2;
function circle(ctx,r){ctx.beginPath();ctx.arc(0,0,r,0,TAU);ctx.stroke();}
function paintSeal(ctx,x,y,r,color,t,enabled,enhanced){
 ctx.save();ctx.translate(x,y);ctx.scale(1,.34);
 const g=ctx.createRadialGradient(0,0,0,0,0,r*1.1);
 g.addColorStop(0,'#ffffff00');g.addColorStop(.66,color+'12');g.addColorStop(.91,color+'45');g.addColorStop(1,'#ffffff00');
 ctx.fillStyle=g;ctx.globalAlpha=enhanced?.95:.60;ctx.beginPath();ctx.arc(0,0,r*1.1,0,TAU);ctx.fill();
 ctx.strokeStyle=color;ctx.shadowColor=color;ctx.shadowBlur=enhanced?19:8;ctx.lineWidth=enhanced?2.6:1.6;circle(ctx,r);
 ctx.strokeStyle='#fff2ce';ctx.globalAlpha=enhanced?.85:.45;ctx.lineWidth=.95;circle(ctx,r*.88);circle(ctx,r*.62);
 ctx.rotate(enabled?t*.00045:0);
 for(let j=0;j<5;j++){
  const a=j*TAU/5;ctx.strokeStyle=FIVE[j];ctx.shadowColor=FIVE[j];ctx.lineWidth=enhanced?3.3:1.45;
  ctx.beginPath();ctx.arc(0,0,r*.77,a+.10,a+.65);ctx.stroke();
  ctx.save();ctx.rotate(a);ctx.translate(r*.97,0);ctx.fillStyle=FIVE[j];ctx.beginPath();ctx.moveTo(-4,0);ctx.lineTo(0,-5);ctx.lineTo(4,0);ctx.lineTo(0,5);ctx.closePath();ctx.fill();ctx.restore();
 }
 if(enhanced){ctx.beginPath();for(let j=0;j<=5;j++){const a=j*TAU*2/5;ctx.lineTo(Math.cos(a)*r*.67,Math.sin(a)*r*.67);}ctx.closePath();ctx.strokeStyle='#fff1be';ctx.lineWidth=1.4;ctx.stroke();}
 ctx.restore();
}
function lightBurst(ctx,x,y,r,color,p){
 ctx.save();ctx.translate(x,y);ctx.globalAlpha=Math.sin(Math.PI*p)*.9;ctx.globalCompositeOperation='lighter';
 const grad=ctx.createRadialGradient(0,0,0,0,0,r);grad.addColorStop(0,'#fff6dd');grad.addColorStop(.13,color);grad.addColorStop(.46,color+'44');grad.addColorStop(1,color+'00');
 ctx.fillStyle=grad;ctx.beginPath();ctx.arc(0,0,r,0,TAU);ctx.fill();
 for(let j=0;j<14;j++){const a=j*TAU/14+noise(j)*.4,L=r*(.45+.9*p+noise(j+4)*.5);ctx.strokeStyle=j%4===0?'#fffbe4':color;ctx.lineWidth=j%4===0?2.2:1.1;ctx.beginPath();ctx.moveTo(Math.cos(a)*r*.22,Math.sin(a)*r*.22);ctx.lineTo(Math.cos(a)*L,Math.sin(a)*L);ctx.stroke();}
 ctx.restore();
}
// Premium spell choreography, keyed by the source artifact and its existing effect family.
// All ornaments are symbolic; actual damage, healing and targets are separate Engine receipts.
const smooth=(a,b,p)=>{const u=clamp((p-a)/(b-a),0,1);return u*u*(3-2*u);};
function rune(ctx,x,y,size,a,color){
 ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.strokeStyle=color;ctx.lineWidth=1.2;
 ctx.beginPath();ctx.moveTo(0,-size);ctx.lineTo(size*.62,0);ctx.lineTo(0,size);ctx.lineTo(-size*.62,0);ctx.closePath();ctx.stroke();
 ctx.beginPath();ctx.moveTo(-size*.27,0);ctx.lineTo(size*.27,0);ctx.moveTo(0,-size*.45);ctx.lineTo(0,size*.45);ctx.stroke();ctx.restore();
}
function orbit(ctx,x,y,r,ry,start,span,color,width,glow=12){
 ctx.beginPath();ctx.ellipse(x,y,r,ry,0,start,start+span);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.shadowColor=color;ctx.shadowBlur=glow;ctx.stroke();
}
function luminous(ctx,x,y,r,color,alpha){
 ctx.save();ctx.globalAlpha*=alpha;const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'#fff9e4');g.addColorStop(.18,color);g.addColorStop(.42,color+'50');g.addColorStop(1,color+'00');ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill();ctx.restore();
}
function paintCast(ctx,from,color,p,W,H,family,signature){
 const cx=W*(from===0?.106:.894),foot=H*.83,cy=H*.66,R=Math.min(W*.078,H*.205);
 const charge=smooth(0,.27,p),release=smooth(.26,.49,p),fade=1-smooth(.74,1,p),a=charge*fade;
 const seed=Number(signature)||0,phase=(seed%101)/101*TAU,dir=from===0?1:-1;
 ctx.save();ctx.globalAlpha=a;ctx.globalCompositeOperation='lighter';ctx.lineCap='round';ctx.lineJoin='round';
 // Common foundation: ground inscriptions gather in five elemental colors, then disperse.
 const r=R*(.58+.35*charge+.14*release);
 for(let j=0;j<5;j++){const angle=phase+j*TAU/5+dir*p*1.9;orbit(ctx,cx,foot,r*(1+j*.023),r*.24,angle,TAU*.135,FIVE[j],2.2,11);}
 orbit(ctx,cx,foot,r*.83,r*.20,0,TAU,'#fff3c7',1.15,6);
 for(let j=0;j<10;j++){const k=phase+j*TAU/10-dir*p*1.4;rune(ctx,cx+Math.cos(k)*r,foot+Math.sin(k)*r*.24,3.2,k,FIVE[j%5]);}
 if(family==='seal'){
  // Violet concentric binding sigils: converging diamond seals and an orderly lock.
  const rr=R*(1.08-.24*release),y=cy-H*.055*release;
  for(let j=0;j<3;j++)orbit(ctx,cx,y,rr*(1-j*.22),rr*(1-j*.22),phase+dir*p*(j%2?3:-2)+j,TAU*.78,j===1?'#e9caff':color,2.2-j*.4,14);
  for(let j=0;j<8;j++){const k=phase+j*TAU/8+dir*p*2.2;const x=cx+Math.cos(k)*rr,y2=y+Math.sin(k)*rr;rune(ctx,x,y2,7+2*release,k,color);if(j%2===0){ctx.strokeStyle='#e7cfff';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x,y2);ctx.lineTo(cx+Math.cos(k+TAU/2)*rr*.6,y+Math.sin(k+TAU/2)*rr*.6);ctx.stroke();}}
  luminous(ctx,cx,y,R*.56,color,release*.38);
 }else if(family==='recovery'){
  // Emerald lotus: ascending petals, soft gold core, then scattered pollen.
  const yy=foot-H*.05;
  for(let j=0;j<7;j++){const k=phase+j*TAU/7,dx=Math.cos(k)*R*(.32+.45*release),dy=Math.sin(k)*R*.23;
   ctx.strokeStyle=j%3===0?'#f7e6a0':color;ctx.shadowColor=color;ctx.shadowBlur=13;ctx.lineWidth=2;
   ctx.beginPath();ctx.moveTo(cx,yy);ctx.quadraticCurveTo(cx+dx*1.5,yy+dy-R*.33*charge,cx+dx,yy-R*(.54+.48*release)+dy);ctx.quadraticCurveTo(cx+dx*.25,yy-R*.43,cx,yy);ctx.stroke();}
  for(let j=0;j<26;j++){const k=phase+j*2.399963+p*3,rr=R*(.22+.67*(j%9)/8),rise=(p*1.1+j*.053)%1;const x=cx+Math.cos(k)*rr*(1-.4*rise),y=yy-H*.27*rise;ctx.fillStyle=j%4===0?'#fff3a8':'#8cffc0';ctx.beginPath();ctx.arc(x,y,1.3+(j%3)*.7,0,TAU);ctx.fill();}
  luminous(ctx,cx,cy,R*.62,color,.42*release);
 }else if(family==='guard'){
  // Azure protective shell: hexagonal facets, vertical arcs and restrained surface glints.
  const rr=R*(.57+.43*charge),yy=cy;
  for(let j=0;j<6;j++){const k=phase+j*TAU/6+dir*p*.6,k2=k+TAU/6;ctx.strokeStyle=j%2?'#b8edff':color;ctx.shadowColor=color;ctx.shadowBlur=12;ctx.lineWidth=2;
   ctx.beginPath();ctx.moveTo(cx+Math.cos(k)*rr,yy+Math.sin(k)*rr);ctx.lineTo(cx+Math.cos(k2)*rr,yy+Math.sin(k2)*rr);ctx.lineTo(cx+Math.cos(k2)*rr*.65,yy+Math.sin(k2)*rr*.65);ctx.stroke();}
  for(let j=0;j<3;j++)orbit(ctx,cx,yy,rr*(.95+j*.08),rr*(.67+j*.13),phase+j*1.8+dir*p*2,TAU*.66,j===1?'#e7f9ff':color,1.8,13);
  luminous(ctx,cx,yy,rr,color,.24*release);
 }else if(family==='strike'){
  // Red-gold blade fan: blades form above the caster and sweep outwards, never inventing a hit.
  for(let j=0;j<7;j++){const k=-Math.PI*.86+j*Math.PI*.12,rr=R*(.44+.46*charge+.42*release),x=cx+Math.cos(k)*rr,y=cy+Math.sin(k)*rr;ctx.save();ctx.translate(x,y);ctx.rotate(k+Math.PI/2+dir*release*.55);const len=R*(.27+.15*(j%3));ctx.strokeStyle=j%2?'#ffb187':'#fff2be';ctx.shadowColor=color;ctx.shadowBlur=17;ctx.lineWidth=1.7;ctx.fillStyle='#fbb76d55';ctx.beginPath();ctx.moveTo(0,-len);ctx.lineTo(len*.13,len*.32);ctx.lineTo(0,len*.48);ctx.lineTo(-len*.13,len*.32);ctx.closePath();ctx.fill();ctx.stroke();ctx.beginPath();ctx.moveTo(-len*.24,len*.37);ctx.lineTo(len*.24,len*.37);ctx.stroke();ctx.restore();}
  orbit(ctx,cx,cy,R*(.65+.48*release),R*.52,Math.PI+dir*p,Math.PI*.92,'#ffbe89',3,18);luminous(ctx,cx,cy,R*.65,color,.38*release);
 }else{
  // Gold amplifier: layered crown, five jewel rays and an expanding celestial ring.
  const yy=cy-H*.07,rr=R*(.5+.46*charge);
  for(let j=0;j<5;j++){const k=phase+j*TAU/5+dir*p*.8,x=cx+Math.cos(k)*rr,y=yy+Math.sin(k)*rr;ctx.strokeStyle=FIVE[j];ctx.shadowColor=FIVE[j];ctx.shadowBlur=16;ctx.lineWidth=2.2;ctx.beginPath();ctx.moveTo(cx,yy);ctx.lineTo(x,y);ctx.stroke();rune(ctx,x,y,8,k,FIVE[j]);}
  for(let j=0;j<3;j++)orbit(ctx,cx,yy,rr*(.74+.23*j+.25*release),rr*(.74+.23*j+.25*release)*.8,phase+j*1.1+dir*p,TAU*.68,j===1?'#fff2c1':color,2.5-j*.55,16);
  luminous(ctx,cx,yy,R*.7,color,.47*release);
 }
 ctx.restore();
}

function paintArc(ctx,from,to,color,t,kind,W,H,family='boost',signature=0){
 const cast=kind==='artifact'||kind==='skill',begin=cast?80:kind==='wallHit'?450:340,duration=cast?1700:1450;
 const p=(t-begin)/duration;if(p<0||p>1)return;
 const opacity=Math.min(1,p*9,(1-p)*4),sx=W*(from===0?.31:.69),tx=W*(to===0?.31:.69),sy=H*.49,ty=H*.61;
 ctx.save();ctx.globalAlpha=opacity;ctx.strokeStyle=color;ctx.shadowColor=color;ctx.shadowBlur=21;ctx.lineCap='round';
 if(cast){ctx.restore();paintCast(ctx,from,color,p,W,H,family,signature);return;}
 // Strike/pursuit/siege: one curved blade ribbon and an impact only for recorded positive damage.
 const hitX=kind==='wallHit'?W*.805:tx,hitY=kind==='wallHit'?H*.38:ty,dir=from===0?1:-1;
 const cx=(sx+hitX)/2,cy=H*.20;
 const q=Math.min(1,p*1.65),point=u=>({x:(1-u)*(1-u)*sx+2*(1-u)*u*cx+u*u*hitX,y:(1-u)*(1-u)*sy+2*(1-u)*u*cy+u*u*hitY});
 for(let i=0;i<4;i++){
  ctx.globalAlpha=opacity*(.65-i*.11);ctx.strokeStyle=i===3?'#fff8de':i===1?'#ffdf9a':color;ctx.lineWidth=i===0?15:i===1?7:i===2?3:1.6;ctx.shadowBlur=i===0?25:12;
  ctx.beginPath();for(let j=0;j<=18;j++){const u=Math.max(0,q-.43)+Math.min(q,.43)*j/18,a=point(u);if(j===0)ctx.moveTo(a.x,a.y+i*dir*3);else ctx.lineTo(a.x,a.y+i*dir*3);}ctx.stroke();
 }
 const a=point(q);ctx.fillStyle='#fff9dd';ctx.globalAlpha=opacity;ctx.beginPath();ctx.arc(a.x,a.y,4,0,TAU);ctx.fill();
 ctx.restore();
 if(p>.52)lightBurst(ctx,hitX,hitY,Math.min(W*.11,H*.21)*(kind==='wallHit'?1.2:1),(kind==='wallHit'?'#ffb957':color),(p-.52)/.48);
}

// Original FLARE power atlases, supplementary to the recorded event timeline.
const licensedRects={"cleave":[[[536,434,78,44],[179,425,142,47],[424,0,198,74],[0,0,212,73],[179,122,155,85],[778,0,32,22]],[[614,434,78,36],[415,303,143,42],[212,67,198,55],[212,0,212,67],[622,0,156,77],[778,22,32,21]]],"heal":[[[163,322,163,117],[184,176,170,146],[184,0,184,176],[0,0,184,180],[0,180,163,146],[0,326,158,107]]],"shield":[[[268,307,261,300],[269,0,265,307],[0,304,268,302],[0,0,269,304]]],"thunderstrike":[[[0,0,229,664],[229,0,226,600],[455,0,216,458],[455,458,196,286],[229,600,113,138],[0,664,37,51]]],"runes":[[[0,94,186,92],[192,0,192,93],[0,0,192,94],[192,93,190,92]]],"channel":[[[0,58,82,55],[0,291,83,43],[181,210,57,34],[241,138,48,20]]],"fireball":[[[412,318,69,106],[401,544,71,117],[144,673,78,112],[408,661,60,110]],[[350,674,58,112],[222,674,66,113],[405,424,77,120],[288,674,62,113]]],"freeze":[[[0,129,118,133],[0,262,112,113],[245,133,101,94],[250,50,92,83]]],"quake":[[[676,412,192,72],[0,631,285,178],[0,438,338,193],[0,0,401,219]]],"spark_green":[[[190,104,52,42],[158,171,111,98],[0,171,158,138],[0,0,190,171]]],"dark_mist":[[[757,230,216,169],[757,0,276,230],[726,399,292,299],[364,642,309,311],[378,322,348,320],[384,0,373,322],[0,0,384,322],[0,322,378,302],[0,624,364,280],[673,698,356,264]]]};
const licensedPath=name=>'./assets/reuse/vfx/'+name+'.png';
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

// Kenney Particle Pack 1.1 (CC0), original textures. Deterministic, receipt-driven
// four-phase composition. No extra engine events, random draws or physics.
const particlePath=name=>'./assets/reuse/kenney-particles/'+name+'.png';
export const PARTICLE_TEXTURES=Object.freeze(['slash_02','spark_07','circle_03','magic_04','smoke_03','light_03','trace_06','twirl_02']);
export function particleBattleFx(step){
 const e=step?.event,cue=licensedBattleFx(step);
 if(!e||!cue)return null;
 const strike=['hpDamage','pursuit','wallHit','strikeLoss'].includes(e.type);
 const wall=e.type==='wallHit';
 const overkill=strike&&Number(e.rawDamage)>Number(e.amount)&&Number(e.amount)>0;
 const family=strike?(wall?'siege':'impact'):cue.name==='shield'?'guard':cue.name==='heal'?'recovery':cue.name==='runes'?'seal':cue.name==='channel'?'charge':'cast';
 return {family,side:cue.side,from:strike?(e.type==='strikeLoss'?1-cue.side:e.side):cue.side,
  power:e.critical===true?1.35:overkill?1.25:1};
}
// A tiny bounded tint cache, keyed by original decoded image and palette.
// Texture compositing uses cached source images, not per-frame filters.
const particleTintCache=new WeakMap();
function particleTint(image,color){
 if(!image||!color)return image;
 let palette=particleTintCache.get(image);
 if(!palette){palette=new Map();particleTintCache.set(image,palette);}
 if(!palette.has(color)){
  if(palette.size>=12)return image;
  const c=document.createElement('canvas');c.width=c.height=128;
  const x=c.getContext('2d');if(!x)return image;
  x.drawImage(image,0,0,128,128);x.globalCompositeOperation='source-in';x.fillStyle=color;x.fillRect(0,0,128,128);
  palette.set(color,c);
 }
 return palette.get(color);
}
const phaseEnvelope=(p,begin,end)=>p>begin&&p<end?Math.sin(Math.PI*(p-begin)/(end-begin)):0;
function paintParticleFx(ctx,step,images,W,H,colors){
 const fx=particleBattleFx(step);if(!fx)return null;
 const p=clamp(step.elapsed/step.duration,0,.9999),strike=fx.family==='impact'||fx.family==='siege';
 const hue=fx.family==='siege'?'#ffb967':fx.family==='guard'?'#91dbff':fx.family==='recovery'?'#87ffbe':fx.family==='seal'?'#caabff':step.tint||colors[fx.from]||'#ffd99a';
 const radius=Math.min(W*.087,H*.19)*fx.power;
 const sx=W*(fx.from===0?.31:.69),sy=H*.52;
 const tx=fx.family==='siege'?W*.805:W*(fx.side===0?.34:.66),ty=fx.family==='siege'?H*.39:H*.60;
 let draws=0;
 function sprite(name,x,y,size,alpha,angle=0,aspect=1,tint=hue,blend='lighter'){
  if(alpha<=.015||size<=0)return;
  const image=images.get(particlePath(name));if(!image)return;
  const texture=particleTint(image,tint);
  ctx.save();ctx.globalCompositeOperation=blend;ctx.globalAlpha=Math.min(.88,alpha);ctx.translate(x,y);ctx.rotate(angle);
  ctx.drawImage(texture,-size/2,-size*aspect/2,size,size*aspect);ctx.restore();draws++;
 }
 if(strike){
  // Wind-up, travel, peak impact, then dust/embers. No impact for a blocked/zero hit.
  const charge=phaseEnvelope(p,0,.30),travel=phaseEnvelope(p,.12,.62),impact=phaseEnvelope(p,.43,.84),decay=phaseEnvelope(p,.61,1);
  const u=clamp((p-.12)/.44,0,1),dir=tx>=sx?1:-1;
  const x=sx+(tx-sx)*u,y=sy+(ty-sy)*u-Math.sin(u*Math.PI)*H*.13;
  sprite('light_03',sx,sy,radius*(.7+charge*.55),charge*.65);
  sprite('trace_06',x,y,radius*1.7,travel*.8,dir===1?0:Math.PI,.60);
  sprite('slash_02',x,y,radius*1.45,travel*.74,dir*(u-.5)*.9,1);
  sprite('circle_03',tx,ty,radius*(.85+clamp((p-.43)/.41,0,1)*1.7),impact*.76,0,.55);
  sprite('light_03',tx,ty,radius*1.25,impact*.78,0,1,'#fff1c9');
  for(let i=0;i<3;i++){const a=i*2.094+(.3+(step.index||0)%7*.17),q=clamp((p-.43)/.5,0,1);sprite('spark_07',tx+Math.cos(a)*radius*q,ty+Math.sin(a)*radius*q*.6,radius*.42,impact*.78,a,1,'#ffdca0');}
  sprite('smoke_03',tx,ty-H*.025*decay,radius*(1+decay*.7),decay*.35,0,.7,'#bca48d','source-over');
 }else{
  // Cast and guard/recovery bloom only on the recorded caster/recipient.
  const charge=phaseEnvelope(p,0,.44),bloom=phaseEnvelope(p,.22,.84),decay=phaseEnvelope(p,.62,1);
  sprite('circle_03',tx,ty+radius*.36,radius*(1.05+.60*p),charge*.62+bloom*.35,p*1.3,.42);
  sprite('magic_04',tx,ty-radius*.26,radius*(.75+.55*bloom),bloom*.68,p*1.5);
  sprite('twirl_02',tx,ty-radius*.18,radius*1.5,bloom*.58,-p*3,.85);
  sprite('light_03',tx,ty-radius*.2,radius*1.12,charge*.38+bloom*.55);
  for(let i=0;i<3;i++){const a=i*2.094+p*2;const q=.7+.5*p;sprite('spark_07',tx+Math.cos(a)*radius*q,ty+Math.sin(a)*radius*q*.55-radius*.3,radius*.29,decay*.55,a);}
 }
 return draws?fx.family:null;
}

function paintLicensedFx(ctx,step,images,W,H){
 const cue=licensedBattleFx(step);if(!cue)return;
 const image=images.get(licensedPath(cue.name));if(!image)return;
 const variants=licensedRects[cue.name],frames=variants[variants.length>1&&cue.side===0?1:0];
 const p=clamp(step.elapsed/step.duration,0,.9999),r=frames[Math.floor(p*frames.length)];
 const [sx,sy,sw,sh]=r,maxHeight=cue.name==='thunderstrike'?H*.58:H*.28,maxWidth=W*.19;
 const k=Math.min(maxWidth/Math.max(...frames.map(f=>f[2])),maxHeight/Math.max(...frames.map(f=>f[3]))),dw=sw*k,dh=sh*k;
 const x=W*(cue.side===0?.34:.66),y=H*.68;
 ctx.save();ctx.globalAlpha=Math.min(1,(1-p)*6);ctx.drawImage(image,sx,sy,sw,sh,x-dw/2,cue.name==='thunderstrike'?y-dh:y-dh*.6,dw,dh);ctx.restore();return cue.name;
}

function paint(canvas,ctx,fullModel,images,scene,elapsed){
 const speed=Number(getComputedStyle(canvas.closest('.battle-theater')||canvas).getPropertyValue('--battle-speed'))||1;
 const frame=fullModel.effects?battleTimelineFrame(fullModel.timeline||[],elapsed):null;
 // Native HP receipts are followed by casualty receipts; don't animate a second imaginary strike.
 const casualtyOnly=frame?.event.type==='strikeLoss'&&fullModel.events.some(e=>e.type==='hpDamage'||e.type==='pursuit');
 const events=frame&&!casualtyOnly?[frame.event]:[],feedback=battleFeedback(events),model={...fullModel,...feedback,motion:battleMotion(events),events,active:!!frame&&!casualtyOnly};
 const field=canvas.closest('.p5-premium-field'),step=String(frame?.index??-1);
 if(field&&field.dataset.timelineStep!==step){
  field.dataset.timelineStep=step;field.dataset.timelineSeq=frame?String(frame.event.seq??frame.index+1):'';
  field.dataset.visualFamily=frame?.family||'';field.dataset.visualArtifact=frame?.event.type==='artifactCast'?String(frame.event.artifactId):'';
  field.dataset.visualSignature=frame?.signature==null?'':String(frame.signature);
  const hud=field.querySelector('.siege-integrated-hud'),architecture=field.querySelector('.siege-architecture');
  if(hud&&architecture){
   const e=frame?.event,hit=e?.type==='wallHit',breach=e?.type==='wallBreached',max=Number(hud.dataset.siegeMax);
   const hp=hit&&Number.isFinite(Number(e.hp))?Number(e.hp):breach?0:!frame?Number(hud.dataset.siegeFinal):Number(hud.dataset.siegeHp);
   if(Number.isFinite(hp)&&max>0){
    hud.dataset.siegeHp=String(hp);const status=hp<=0?'breached':'standing';hud.dataset.wallState=status;architecture.dataset.wallState=status;
    hud.querySelector('[data-wall-label]').textContent=(status==='breached'?'Đã phá thành':'HP thành')+' · '+formatBattleNumber(hp)+' / '+formatBattleNumber(max);
    hud.querySelector('.siege-hp-track>i').style.width=Math.max(0,Math.min(100,hp/max*100))+'%';
   }
   architecture.classList.toggle('wall-impact-active',Boolean(hit&&Number(e.amount)>0||breach));
  }
  field.querySelectorAll('[data-timeline-index]').forEach(el=>el.dataset.timelineActive=String(el.dataset.timelineIndex===step?1:0));
  field.querySelectorAll('.r5-field-commander').forEach(el=>{
   const i=Number(el.dataset.fieldSide),e=frame?.event;
   el.classList.toggle('is-casting',!!e&&e.side===i&&['artifactCast','combatSkill','divineSkill','commanderDuel'].includes(e.type));
   el.classList.toggle('is-hit',!!e&&((e.side===i&&e.type==='commanderFatigue')||e.type==='commanderDuel'));
   el.classList.toggle('is-entering',!!e&&e.side===i&&e.type==='commanderSwitch');
  });
 }

 const rect=canvas.getBoundingClientRect();if(!rect.width||!rect.height)return 0;
 const ratio=Math.min(2,window.devicePixelRatio||1),width=Math.round(rect.width*ratio),height=Math.round(rect.height*ratio);
 if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;scene.value=null;}
 if(!scene.value)scene.value=layout(model,rect.width,rect.height);
 const {scale,W,H,units,labels}=scene.value;
 ctx.setTransform(ratio*scale,0,0,ratio*scale,0,0);ctx.clearRect(0,0,W,H);ctx.imageSmoothingEnabled=true;
 const t=frame?frame.elapsed/frame.duration*1850:elapsed,active=model.effects&&model.active;
 const motion=model.motion||{};
 const colors=model.colors||['#80d6ff','#f58c7b'];
 const casts=[0,1].map(i=>(model.events||[]).some(e=>e.side===i&&['artifactCast','combatSkill','divineSkill','commanderDuel'].includes(e.type)));
 for(const u of units)paintSeal(ctx,u.x,u.y+3,Math.min(33,W*.028),colors[u.side],t,model.effects,Boolean(model.effects&&active&&casts[u.side]&&t<1900));

 // Feet and shadows share the same projected coordinates. Paint back to front.
 for(const u of units){
  const {s,side,key}=u,dir=side===0?1:-1,attacks=Boolean(motion.attacks?.[side]||model.losses[1-side]>0||(model.hpDamage?.[1-side]??0)>0),hit=model.losses[side]>0||(model.hpDamage?.[side]??0)>0;
  const front=u.front&&u.line===0;
  let frame=s.idle,move=0,flash=false;
  if(active&&(attacks||hit)){
   if(attacks&&t<420&&u.line===0){frame=s.run;move=dir*(front?15:7)*clamp(t/420,0,1);}
   else if(attacks&&t<1270&&(front||u.line===1)){frame=s.attack;move=front?dir*(15*(1-clamp((t-420)/850,0,1))+22*Math.sin(clamp((t-420)/850,0,1)*Math.PI)):0;}
   if(hit&&t>=780&&t<1100&&front&&key%3===0){frame=s.hit;flash=t<980;move=-dir*9*Math.sin(clamp((t-780)/320,0,1)*Math.PI);}
  }
  if(active&&motion.retreat?.[side]){frame=s.run;move=-dir*48*clamp(t/1100,0,1);flash=false;}
  const image=images.get(frame.path);if(!image)continue;
  const n=Math.max(1,frame.frames||1),period=Math.max(100,frame.durationMs||800);
  let index=model.effects?Math.floor(((t+(key%13)*43)%period)*n/period):0;
  if(frame!==s.idle&&frame!==s.run)index=clamp(Math.floor(Math.max(0,t-420)*n/period),0,n-1);
  if(frame.indices)index=frame.indices[index%frame.indices.length];
  const fw=frame.wholeImage?image.naturalWidth:frame.width,fh=frame.wholeImage?image.naturalHeight:frame.height;
  const drawScale=frame.wholeImage?u.scale/fh:u.scale,sw=fw*drawScale,sh=fh*drawScale;
  const stable=frame.wholeImage,phase=active&&frame===s.run?Math.sin(t/65+key)*1.4:0;
  const x=u.x+move,y=u.y+phase;
  ctx.fillStyle='rgba(26,34,20,.25)';ctx.beginPath();ctx.ellipse(x,y+1,Math.min(26,sw*.18),4.1,0,0,Math.PI*2);ctx.fill();
  // Small faction marks do not recolor the original soldier artwork.
  if(frame.art==='master-hd'){ctx.strokeStyle=side===0?'rgba(118,188,237,.75)':'rgba(235,111,79,.75)';ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(x,y+1,Math.min(15,sw*.23),3,0,.12*Math.PI,.88*Math.PI);ctx.stroke();}
  ctx.save();ctx.translate(x,y);if(side===1&&frame.art!=='r123')ctx.scale(-1,1);if(flash)ctx.globalAlpha=.78;
  if(active&&motion.guard?.[side]&&t<1000&&!attacks)ctx.rotate(-dir*.025*Math.sin(t/1000*Math.PI));
  if(stable&&active&&frame.state==='attack'&&t<1270)ctx.rotate(.045*Math.sin(clamp((t-420)/850,0,1)*Math.PI));
  if(stable&&side===0)ctx.filter='saturate(1.06)';
  ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
  ctx.drawImage(image,index*fw,0,fw,fh,-(frame.anchorX??fw/2)*drawScale,-(frame.anchorY??fh)*drawScale,sw,sh);ctx.restore();
 }
 if(active){const seen=new Set();for(const e of model.events||[]){
  if(!['artifactCast','combatSkill','divineSkill','commanderDuel','strikeLoss','hpDamage','pursuit','wallHit'].includes(e.type)||!(e.side===0||e.side===1))continue;
  const cast=['artifactCast','combatSkill','divineSkill','commanderDuel'].includes(e.type),strike=e.type==='strikeLoss',from=strike?1-e.side:e.side,to=strike?e.side:e.targetSide===0||e.targetSide===1?e.targetSide:1-from;
  if(!cast&&!(Number(strike?e.actual:e.amount)>0))continue;
  const kind=e.type==='artifactCast'?'artifact':cast?'skill':e.type==='wallHit'?'wallHit':'strike',key=kind+':'+from+':'+to;
  if(seen.has(key))continue;seen.add(key);
  paintArc(ctx,from,to,kind==='wallHit'?'#ffd47c':frame?.tint||colors[from],t,kind,W,H,frame?.family,frame?.signature);
 }}
 const drawnFx=frame&&!casualtyOnly?paintLicensedFx(ctx,frame,images,W,H):null;
 if(canvas.dataset.licensedFx!==(drawnFx||''))canvas.dataset.licensedFx=drawnFx||'';
 const particles=frame&&!casualtyOnly?paintParticleFx(ctx,frame,images,W,H,colors):null;
 if(canvas.dataset.particleFx!==(particles||''))canvas.dataset.particleFx=particles||'';
 // Names and counts remain in the compact roster HUD; do not cover the soldiers.
 return units.length;
}
export function battleCanvasMarkup(model,assetUrl){
 const id='r10-canvas-'+(++serial);
 queueMicrotask(()=>{
  const canvas=document.getElementById(id);if(!canvas)return;
  const ctx=canvas.getContext('2d',{alpha:true});if(!ctx){canvas.dataset.error='no-context';return;}
  const frames=model.sides.flat().flatMap(s=>[s.idle,s.run,s.attack,s.hit]),unique=[...new Map(frames.map(f=>[f.path,f])).values()];
  const licensed=model.effects?[...new Set((model.timeline||[]).map(licensedBattleFx).filter(Boolean).map(c=>licensedPath(c.name)))]:[];
  const particles=model.effects&&(model.timeline||[]).some(particleBattleFx)?PARTICLE_TEXTURES.map(particlePath):[];
  Promise.all([...unique.map(async f=>[f.path,await loadArt(assetUrl(f.path))]),...[...licensed,...particles].map(async path=>{try{return [path,await loadArt(assetUrl(path))];}catch{return [path,null];}})]).then(entries=>{
   if(!canvas.isConnected)return;
   const images=new Map(entries),scene={value:null};let previous=-1000,lastW=0,lastH=0,lastTick=performance.now(),playhead=0;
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
   function tick(now){
    if(!canvas.isConnected){observer?.disconnect();return;}
    const w=canvas.clientWidth,h=canvas.clientHeight,resized=w!==lastW||h!==lastH;
    const speed=Number(getComputedStyle(canvas.closest('.battle-theater')||canvas).getPropertyValue('--battle-speed'))||1;
    playhead+=Math.max(0,now-lastTick)*speed;lastTick=now;
    if(resized){scene.value=null;lastW=w;lastH=h;fitCommanders();}
    if(!w||!h){requestAnimationFrame(tick);return;}
    if(resized||canvas.dataset.ready!=='1'||(model.effects&&now-previous>=(model.active?32:100))){
     previous=now;const drawn=paint(canvas,ctx,model,images,scene,model.effects?playhead:0);
     if(w&&h){canvas.dataset.drawn=String(drawn);canvas.dataset.ready='1';}
    }
    requestAnimationFrame(tick);
   }
   requestAnimationFrame(tick);
  }).catch(error=>{canvas.dataset.error=String(error);console.error(error);});
 });
 return '<canvas id="'+id+'" class="r10-battle-canvas" data-ready="0" data-formation="3x3" data-r123="'+model.sides.flat().filter(s=>s.idle.art==='r123'||s.idle.art==='master-hd').reduce((n,s)=>n+s.n,0)+'" data-companies="'+model.sides.map(side=>visualCompanies(side).map(c=>c.length).join(',')).join('|')+'" data-ally="'+model.sides[0].reduce((n,s)=>n+s.n,0)+'" data-enemy="'+model.sides[1].reduce((n,s)=>n+s.n,0)+'" aria-label="Trình diễn chiến đấu, số hình đại diện cho quân số"></canvas>';
}
