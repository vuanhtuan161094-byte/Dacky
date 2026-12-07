// R10: presentation only. No mutation of combat snapshots, saves or battle rules.
import {battleFeedback,battleMotion,battleTimelineFrame} from './battle-presentation.js';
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
function paintArc(ctx,from,to,color,t,kind,W,H,family='boost'){
 const cast=kind==='artifact'||kind==='skill',begin=cast?80:kind==='wallHit'?450:340,duration=cast?1700:1450;
 const p=(t-begin)/duration;if(p<0||p>1)return;
 const opacity=Math.min(1,p*9,(1-p)*4),sx=W*(from===0?.31:.69),tx=W*(to===0?.31:.69),sy=H*.49,ty=H*.61;
 ctx.save();ctx.globalAlpha=opacity;ctx.strokeStyle=color;ctx.shadowColor=color;ctx.shadowBlur=21;ctx.lineCap='round';
 if(cast){
  // Cast aura is drawn on the actual caster, not an invented damage target.
  const cx=W*(from===0?.106:.894),cy=H*.73,R=Math.min(W*.067,H*.145);
  ctx.translate(cx,cy);ctx.scale(1,.48);
  for(let i=0;i<5;i++){ctx.strokeStyle=FIVE[i];ctx.shadowColor=FIVE[i];ctx.lineWidth=3.1-i*.25;ctx.beginPath();ctx.arc(0,0,R*(.62+i*.11+p*.28),p*3+i*TAU/5,p*3+i*TAU/5+TAU*.76);ctx.stroke();}
  ctx.strokeStyle='#fff8d6';ctx.lineWidth=1.6;circle(ctx,R*(.75+p*.18));
  ctx.restore();
  ctx.save();ctx.globalAlpha=opacity*.82;
  const beam=ctx.createLinearGradient(cx,cy-H*.22,cx,cy+H*.08);beam.addColorStop(0,color+'00');beam.addColorStop(.55,color+'77');beam.addColorStop(1,'#fff8d699');
  ctx.fillStyle=beam;ctx.beginPath();ctx.moveTo(cx-R*.13,cy-H*.22);ctx.lineTo(cx+R*.13,cy-H*.22);ctx.lineTo(cx+R*.45,cy+H*.06);ctx.lineTo(cx-R*.45,cy+H*.06);ctx.closePath();ctx.fill();
  for(let j=0;j<(family==='seal'?12:family==='recovery'?28:20);j++){const a=j*2.399963+(family==='seal'?-p:p)*TAU,rr=R*(.25+.65*((j%7)/7)),py=cy-H*.18*p+Math.sin(a)*rr*.55;ctx.fillStyle=FIVE[j%5];ctx.globalAlpha=opacity*(.35+.55*(j%4)/3);ctx.beginPath();ctx.arc(cx+Math.cos(a)*rr,py,1.4+j%3*.6,0,TAU);ctx.fill();}
  ctx.restore();lightBurst(ctx,cx,cy-H*.05,R*.53,color,p);return;
 }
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

function paint(canvas,ctx,fullModel,images,scene,elapsed){
 const speed=Number(getComputedStyle(canvas.closest('.battle-theater')||canvas).getPropertyValue('--battle-speed'))||1;
 const frame=fullModel.effects?battleTimelineFrame(fullModel.timeline||[],elapsed):null;
 // Native HP receipts are followed by casualty receipts; don't animate a second imaginary strike.
 const casualtyOnly=frame?.event.type==='strikeLoss'&&fullModel.events.some(e=>e.type==='hpDamage'||e.type==='pursuit');
 const events=frame&&!casualtyOnly?[frame.event]:[],feedback=battleFeedback(events),model={...fullModel,...feedback,motion:battleMotion(events),events,active:!!frame&&!casualtyOnly};
 const field=canvas.closest('.p5-premium-field'),step=String(frame?.index??-1);
 if(field&&field.dataset.timelineStep!==step){
  field.dataset.timelineStep=step;field.dataset.timelineSeq=frame?String(frame.event.seq??frame.index+1):'';
  const hud=field.querySelector('.siege-integrated-hud'),architecture=field.querySelector('.siege-architecture');
  if(hud&&architecture){
   const e=frame?.event,hit=e?.type==='wallHit',breach=e?.type==='wallBreached',max=Number(hud.dataset.siegeMax);
   const hp=hit&&Number.isFinite(Number(e.hp))?Number(e.hp):breach?0:!frame?Number(hud.dataset.siegeFinal):Number(hud.dataset.siegeHp);
   if(Number.isFinite(hp)&&max>0){
    hud.dataset.siegeHp=String(hp);const status=hp<=0?'breached':'standing';hud.dataset.wallState=status;architecture.dataset.wallState=status;
    hud.querySelector('[data-wall-label]').textContent=(status==='breached'?'Đã phá thành':'HP thành')+' · '+new Intl.NumberFormat('vi-VN').format(hp)+' / '+new Intl.NumberFormat('vi-VN').format(max);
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
 for(const u of units)paintSeal(ctx,u.x,u.y+3,Math.min(42,W*.035),colors[u.side],t,model.effects,Boolean(model.effects&&active&&casts[u.side]&&t<1900));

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
  paintArc(ctx,from,to,kind==='wallHit'?'#ffd47c':frame?.tint||colors[from],t,kind,W,H,frame?.family);
 }}
 // Names and counts remain in the compact roster HUD; do not cover the soldiers.
 return units.length;
}
export function battleCanvasMarkup(model,assetUrl){
 const id='r10-canvas-'+(++serial);
 queueMicrotask(()=>{
  const canvas=document.getElementById(id);if(!canvas)return;
  const ctx=canvas.getContext('2d',{alpha:true});if(!ctx){canvas.dataset.error='no-context';return;}
  const frames=model.sides.flat().flatMap(s=>[s.idle,s.run,s.attack,s.hit]),unique=[...new Map(frames.map(f=>[f.path,f])).values()];
  Promise.all(unique.map(async f=>[f.path,await loadArt(assetUrl(f.path))])).then(entries=>{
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
