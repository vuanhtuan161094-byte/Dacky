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

// R2 original presentation: no CI129 atlas or FLARE drawing. Real receipts only.
// Two Zuujis CC0 strips are supporting dust/ember textures, not whole skills.
export const PREMIUM_EFFECT_NAMES=Object.freeze(['impact','critical-impact','earth-burst','lotus-recovery','jade-aegis','sword-arc','wind-vortex','fire-phoenix','frost-shatter','wood-thorns','seal-cage','golden-eye','thunder-wings','boost-crown']);
const secondaryFx=Object.freeze({smoke:'./assets/reuse/premium-vfx/smoke.webp',sparks:'./assets/reuse/premium-vfx/sparks.webp'});
export function premiumBattleFx(step){
 const e=step?.event,cue=licensedBattleFx(step);if(!e||!cue)return null;
 const hit=['hpDamage','pursuit','strikeLoss'].includes(e.type),wall=e.type==='wallHit';
 const overkill=hit&&Number(e.rawDamage)>Number(e.amount)&&Number(e.amount)>0;
 const cast=['artifactCast','combatSkill','divineSkill','commanderDuel'].includes(e.type);
 const motif={cleave:'sword-arc',dark_mist:'wind-vortex',fireball:'fire-phoenix',freeze:'frost-shatter',spark_green:'wood-thorns',quake:'earth-burst',heal:'lotus-recovery',channel:'lotus-recovery',shield:'jade-aegis',runes:'seal-cage',thunderstrike:'critical-impact'};
 let name=wall?'earth-burst':hit?(e.critical===true?'critical-impact':'impact'):motif[cue.name];
 if(e.type==='artifactCast'){
  if(String(e.artifactId)==='5061')name='golden-eye';
  else if(String(e.artifactId)==='5040')name='thunder-wings';
  else if(step.family==='boost'&&!step.element)name='boost-crown';
 }
 if(!name)return null;
 return {name,side:cue.side,wall,cast,scale:wall?1.2:e.critical===true?1.22:overkill?1.38:hit ? .88 : 1.05};
}
function premiumFrameIndex(step){return Math.floor(clamp(step.elapsed/step.duration,0,.9999)*16);}
const palettes={
 impact:['#7c2a0a','#ff983d','#fff3c5'],'critical-impact':['#803c14','#ffb82c','#fff9dc'],
 'earth-burst':['#654023','#e5ac5a','#fff0c1'],'lotus-recovery':['#197b68','#5ee2ae','#efffe4'],
 'jade-aegis':['#175f83','#5bd9ed','#eaffff'],'sword-arc':['#88520b','#f3c66b','#fff9de'],
 'wind-vortex':['#225781','#a5e5f4','#f4ffff'],'fire-phoenix':['#951e13','#ff7532','#fff5b5'],
 'frost-shatter':['#155891','#76c7ff','#ecfbff'],'wood-thorns':['#205c39','#9bd96a','#fff0b2'],
 'seal-cage':['#482576','#ba86e8','#f9deff'],'golden-eye':['#8a4114','#f5b748','#fff4bf'],
 'thunder-wings':['#2d449e','#88bbff','#f9fcff'],'boost-crown':['#88611c','#efce82','#fff8de']
};
const ease=(a,b,p)=>{const u=clamp((p-a)/(b-a),0,1);return u*u*(3-2*u);};
function glow(ctx,x,y,rx,ry,pal,a){
 if(a<.002)return;ctx.save();ctx.translate(x,y);ctx.scale(rx,ry);ctx.globalAlpha*=a;
 const g=ctx.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,pal[2]+'dd');g.addColorStop(.15,pal[1]+'bb');g.addColorStop(.45,pal[0]+'55');g.addColorStop(1,pal[0]+'00');
 ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore();
}
function ribbon(ctx,x,y,rx,ry,rot,phase,width,pal,a){
 if(a<.002)return;ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.globalAlpha*=a;
 const start=phase-2.05,end=phase+.55,n=20;
 const trace=(outer,inner)=>{ctx.beginPath();for(let i=0;i<=n;i++){const u=i/n,t=start+(end-start)*u,w=width*Math.pow(Math.sin(Math.PI*u),.72)*outer;const xx=(rx+w)*Math.cos(t),yy=(ry+w*.64)*Math.sin(t);if(!i)ctx.moveTo(xx,yy);else ctx.lineTo(xx,yy);}for(let i=n;i>=0;i--){const u=i/n,t=start+(end-start)*u,w=width*Math.pow(Math.sin(Math.PI*u),.72)*inner;ctx.lineTo((rx-w)*Math.cos(t),(ry-w*.64)*Math.sin(t));}ctx.closePath();};
 const g=ctx.createLinearGradient(-rx,-ry,rx,ry);g.addColorStop(0,pal[0]+'11');g.addColorStop(.28,pal[0]+'cc');g.addColorStop(.65,pal[1]);g.addColorStop(1,pal[2]);ctx.fillStyle=g;trace(1,.72);ctx.fill();ctx.fillStyle=pal[2]+'ee';trace(.17,.08);ctx.fill();ctx.restore();
}
function wave(ctx,x,y,r,pal,a){
 if(a<.002)return;ctx.save();ctx.translate(x,y);ctx.scale(1,.28);ctx.globalAlpha*=a;
 const g=ctx.createRadialGradient(0,0,r*.78,0,0,r);g.addColorStop(0,pal[0]+'00');g.addColorStop(.68,pal[1]+'99');g.addColorStop(.87,pal[2]);g.addColorStop(1,pal[1]+'00');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,r,0,TAU);ctx.fill();ctx.restore();
}
function streak(ctx,x,y,dx,dy,width,pal,a){
 if(a<.002)return;const len=Math.hypot(dx,dy);if(len<.001)return;ctx.save();ctx.globalAlpha*=a;
 const nx=-dy/len*width,ny=dx/len*width,g=ctx.createLinearGradient(x-dx,y-dy,x,y);g.addColorStop(0,pal[0]+'00');g.addColorStop(.55,pal[1]+'bb');g.addColorStop(1,pal[2]);ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(x-dx,y-dy);ctx.lineTo(x-dx*.23+nx,y-dy*.23+ny);ctx.lineTo(x,y);ctx.lineTo(x-dx*.23-nx,y-dy*.23-ny);ctx.closePath();ctx.fill();ctx.restore();
}
function particles(ctx,x,y,R,p,pal,seed,count=18,up=false){
 const alpha=ease(.22,.40,p)*(1-ease(.65,1,p));if(alpha<.002)return;const q=clamp((p-.24)/.76,0,1);
 for(let i=0;i<count;i++){const a=TAU*i/count+noise(seed+i)*.55,d=R*(.19+q*(.62+noise(seed+i*9)*.45)),xx=x+Math.cos(a)*d,yy=y+Math.sin(a)*d*(up?.95:.65)+R*.25*q*q;streak(ctx,xx,yy,Math.cos(a)*R*(.06+.21*(1-q)),Math.sin(a)*R*(.05+.19*(1-q)),R*(.012+.01*(i%3)),pal,alpha*(.6+.4*(i%4)/3));}
}
function texture(ctx,images,key,x,y,size,p,a){
 const image=images.get(secondaryFx[key]);if(!image||a<.002)return;const cols=key==='smoke'?12:10,cw=image.naturalWidth/cols,ch=image.naturalHeight,i=clamp(Math.floor(p*cols),0,cols-1);
 ctx.save();ctx.globalAlpha*=a;ctx.drawImage(image,i*cw,0,cw,ch,x-size/2,y-size*ch/cw/2,size,size*ch/cw);ctx.restore();
}
function bolt(ctx,x,y,R,pal,a,seed,dir){
 if(a<.002)return;ctx.save();ctx.globalAlpha*=a;ctx.lineJoin='round';ctx.lineCap='round';const pts=[[x-dir*R*.68,y-R*.83]];
 for(let i=1;i<8;i++)pts.push([x-dir*R*.68+dir*R*.68*i/7+noise(seed+i)*R*.23,y-R*.83+R*.83*i/7]);pts.push([x,y]);
 const draw=(points,c,w)=>{ctx.beginPath();points.forEach(([xx,yy],i)=>i?ctx.lineTo(xx,yy):ctx.moveTo(xx,yy));ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke();};
 draw(pts,pal[0]+'a0',R*.105);draw(pts,pal[1],R*.046);draw(pts,pal[2],R*.017);
 for(let i=2;i<7;i+=2){const [xx,yy]=pts[i],s=i%4===0?1:-1,br=[[xx,yy],[xx+s*R*.18,yy-R*.08],[xx+s*R*(.32+noise(seed+i)*.13),yy+R*.08]];draw(br,pal[1]+'c8',R*.025);draw(br,pal[2]+'dd',R*.009);}ctx.restore();
}
function shard(ctx,x,y,R,angle,pal,a,leaf=false){
 if(a<.002||R<.01)return;ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.globalAlpha*=a;
 const g=ctx.createLinearGradient(-R*.25,0,R*.25,-R*.6);g.addColorStop(0,pal[0]);g.addColorStop(.55,pal[1]);g.addColorStop(1,pal[2]);ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(0,0);
 if(leaf){ctx.bezierCurveTo(-R*.36,-R*.27,-R*.28,-R*.71,0,-R);ctx.bezierCurveTo(R*.29,-R*.69,R*.36,-R*.24,0,0);}
 else {ctx.lineTo(-R*.28,-R*.38);ctx.lineTo(0,-R);ctx.lineTo(R*.23,-R*.38);ctx.lineTo(R*.13,0);}ctx.closePath();ctx.fill();
 if(!leaf){ctx.fillStyle=pal[2]+'bc';ctx.beginPath();ctx.moveTo(0,-R);ctx.lineTo(R*.05,-R*.14);ctx.lineTo(-R*.18,0);ctx.lineTo(-R*.06,-R*.42);ctx.closePath();ctx.fill();}ctx.restore();
}
function paintPremiumFx(ctx,step,images,W,H){
 const cue=premiumBattleFx(step);if(!cue)return null;
 const p=clamp(step.elapsed/step.duration,0,.9999),seed=Number(step.signature)||37,dir=cue.side===0?1:-1;
 const x=W*(cue.wall?.805:cue.side===0?.31:.69),y=H*(cue.wall?.42:cue.cast?.49:.62),R=Math.min(W*.17,H*.34)*cue.scale,pal=palettes[cue.name];
 const charge=ease(0,.25,p)*(1-ease(.35,.55,p)),peak=ease(.18,.38,p)*(1-ease(.56,.87,p)),decay=ease(.28,.5,p)*(1-ease(.68,1,p));
 ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
 if(cue.cast){glow(ctx,x,y,R*.42,R*.50,pal,charge*.5);wave(ctx,x,y+R*.55,R*(.42+.52*p),pal,charge*.65);}
 if(['impact','critical-impact','earth-burst'].includes(cue.name)){
  const wall=cue.name==='earth-burst',crit=cue.name==='critical-impact',n=crit?10:wall?7:5;
  texture(ctx,images,'smoke',x,y+R*.25,R*1.65,p,decay*(wall?.77:.38));wave(ctx,x,y+R*.28,R*(.45+1.05*p),pal,decay*.8);glow(ctx,x,y,R*(.45+.55*p),R*(.4+.45*p),pal,peak*.90);
  for(let i=0;i<n;i++){const a=TAU*i/n+noise(seed+i)*.4;streak(ctx,x+Math.cos(a)*R*(.42+.43*p),y+Math.sin(a)*R*(.28+.42*p),Math.cos(a)*R*.65,Math.sin(a)*R*.52,R*(crit?.07:.045),pal,peak*.9);}
  if(wall)for(let i=0;i<7;i++)shard(ctx,x+(i-3)*R*.19,y+R*.32,R*(.28+.24*ease(.17,.4,p))*(1-ease(.66,.97,p)),(i-3)*.16,pal,peak*.84);
  texture(ctx,images,'sparks',x,y,R*1.65,p,decay*.84);particles(ctx,x,y,R*1.1,p,pal,seed,crit?26:18);
 }else if(cue.name==='sword-arc'||cue.name==='wind-vortex'){
  const wind=cue.name==='wind-vortex',sweep=ease(.10,.67,p);
  for(let j=0;j<(wind?4:3);j++)ribbon(ctx,x+dir*R*(sweep-.5)*.25,y+R*(j-1)*.13,R*(.63+j*.12),R*(wind?.25:.56),dir*(wind?-.3:-.73),dir*(sweep*2.5-1.3)+j*.43,R*(.055+.026*(2-j)),pal,(peak+charge*.35)*(1-j*.15));
  glow(ctx,x+dir*R*.25,y,R*.78,R*.38,pal,peak*.5);particles(ctx,x,y,R,p,pal,seed,16);
 }else if(cue.name==='fire-phoenix'){
  const spread=ease(.13,.63,p);
  for(let j=0;j<6;j++)shard(ctx,x+dir*R*.14,y+R*.25,R*(.73+.45*spread)*(1-.055*j),dir*((j-2.5)*.27+.65),pal,peak*.83,true);
  for(let j=0;j<4;j++)ribbon(ctx,x,y,R*(.58+j*.11),R*.38,dir*-.5,spread*2.2+j*.5,R*.07,pal,peak*(.9-j*.13));
  glow(ctx,x,y,R*.72,R*.55,pal,peak*.78);texture(ctx,images,'sparks',x,y,R*1.5,p,decay*.68);particles(ctx,x,y,R,p,pal,seed,22);
 }else if(cue.name==='frost-shatter'||cue.name==='wood-thorns'){
  const ice=cue.name==='frost-shatter';wave(ctx,x,y+R*.42,R*(.6+.45*p),pal,decay*.66);
  for(let j=0;j<7;j++){const a=(j-3)*.15,len=R*(.52+.19*(j%3))*ease(.12,.4,p),xx=x+(j-3)*R*.19,yy=y+R*.35+(j%2)*R*.08;shard(ctx,xx,yy,len,a,pal,peak*.96,!ice);if(!ice)shard(ctx,xx,yy-R*.25,len*.55,a+dir*.8,pal,peak*.72,true);}
  glow(ctx,x,y,R*.9,R*.55,pal,peak*.36);particles(ctx,x,y,R,p,pal,seed,20,true);
 }else if(cue.name==='lotus-recovery'){
  const bloom=ease(.12,.57,p);
  for(let j=0;j<9;j++)shard(ctx,x+(j-4)*R*.045,y+R*.30,R*(.44+.34*bloom),(j-4)*.21,pal,peak*.72,true);
  for(let j=0;j<3;j++)ribbon(ctx,x,y+R*.23-j*R*.23,R*(.47+j*.14),R*.17,-.06,TAU*p+j*1.9,R*.045,pal,decay*.72);
  glow(ctx,x,y,R*.52,R*.7,pal,peak*.46);particles(ctx,x,y-R*.14,R*.72,p,pal,seed,16,true);
 }else if(['jade-aegis','seal-cage','boost-crown'].includes(cue.name)){
  const rr=R*(.52+.30*ease(.07,.36,p)),seal=cue.name==='seal-cage',crown=cue.name==='boost-crown';
  ctx.save();ctx.globalAlpha=peak*.47;const g=ctx.createLinearGradient(x-rr,y-rr,x+rr,y+rr);g.addColorStop(0,pal[2]+'65');g.addColorStop(.28,pal[1]+'3b');g.addColorStop(.58,pal[0]+'10');g.addColorStop(1,pal[1]+'99');ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(x,y,rr,rr*(crown?.53:.92),0,0,TAU);ctx.fill();ctx.restore();
  for(let j=0;j<3;j++)ribbon(ctx,x,y,rr*(1+j*.1),rr*(seal?.77:.88),j*.76,p*3+j*2.1,R*.043,pal,peak*(.84-j*.13));
  if(seal||crown)for(let j=0;j<6;j++){const a=TAU*j/6+p*.7;shard(ctx,x+Math.cos(a)*rr,y+Math.sin(a)*rr*.68,R*.24,a,pal,peak*.85);}
  wave(ctx,x,y+R*.48,R*(.5+.45*p),pal,decay*.75);glow(ctx,x,y,R*.45,R*.52,pal,peak*.3);
 }else if(cue.name==='golden-eye'){
  const w=R*.78,h=R*.30*ease(.13,.39,p);if(h>.01){ctx.save();ctx.globalAlpha=peak;ctx.beginPath();ctx.moveTo(x-w,y);ctx.bezierCurveTo(x-w*.45,y-h*1.6,x+w*.45,y-h*1.6,x+w,y);ctx.bezierCurveTo(x+w*.45,y+h*1.6,x-w*.45,y+h*1.6,x-w,y);ctx.closePath();const g=ctx.createLinearGradient(x,y-h,x,y+h);g.addColorStop(0,pal[2]);g.addColorStop(.3,pal[1]);g.addColorStop(.55,pal[0]);g.addColorStop(1,pal[1]);ctx.fillStyle=g;ctx.fill();ctx.restore();}
  glow(ctx,x,y,R*.37,R*.40,pal,peak*.94);for(let j=0;j<5;j++)for(const s of [-1,1])streak(ctx,x+s*R*(.28+j*.12),y-R*(.28+j*.09),s*R*.42,-R*.32,R*.035,pal,peak*.8);particles(ctx,x,y,R,p,pal,seed,18);
 }else if(cue.name==='thunder-wings'){
  const spread=ease(.10,.47,p);
  for(const s of [-1,1]){for(let j=0;j<6;j++){const len=R*(.50+.07*j)*spread;streak(ctx,x+s*R*(.28+j*.10)*spread,y-R*(.62-j*.105)*spread,s*len,-len*.55,R*.055,pal,peak*.87);}bolt(ctx,x+s*R*.58,y+R*.17,R*.82,pal,peak*.85,seed+s*13+Math.floor(p*6),s);}
  glow(ctx,x,y,R*.56,R*.64,pal,peak*.7);particles(ctx,x,y,R,p,pal,seed,20);
 }
 ctx.restore();return cue.name;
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
 // Native receipt-driven layered art; no fallback to rejected atlas.
 const premium=frame&&!casualtyOnly?paintPremiumFx(ctx,frame,images,W,H):null;
 if(canvas.dataset.premiumFx!==(premium||''))canvas.dataset.premiumFx=premium||'';
 const premiumFrame=premium?String(premiumFrameIndex(frame)):'';
 if(canvas.dataset.premiumFrame!==premiumFrame)canvas.dataset.premiumFrame=premiumFrame;
 if(canvas.dataset.licensedFx!=='')canvas.dataset.licensedFx='';
 if(field&&field.dataset.artistVfx!==(premium?'1':'0'))field.dataset.artistVfx=premium?'1':'0';
 // Names and counts remain in the compact roster HUD; do not cover the soldiers.
 return units.length;
}
export function battleCanvasMarkup(model,assetUrl){
 const id='r10-canvas-'+(++serial);
 queueMicrotask(()=>{
  const canvas=document.getElementById(id);if(!canvas)return;
  const ctx=canvas.getContext('2d',{alpha:true});if(!ctx){canvas.dataset.error='no-context';return;}
  const frames=model.sides.flat().flatMap(s=>[s.idle,s.run,s.attack,s.hit]),unique=[...new Map(frames.map(f=>[f.path,f])).values()];
  const secondary=model.effects?Object.values(secondaryFx):[];
  Promise.all([...unique.map(async f=>[f.path,await loadArt(assetUrl(f.path))]),...secondary.map(async path=>{try{return [path,await loadArt(assetUrl(path))];}catch{return [path,null];}})]).then(entries=>{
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
