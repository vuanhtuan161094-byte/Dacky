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
 const size=Math.min(W*.27,H*.65)*cue.scale,fit=size/Math.max(cw,ch),dw=cw*fit,dh=ch*fit;
 const x=W*(cue.wall?.805:cue.side===0?.31:.69),y=H*(cue.wall?.42:a.anchor==='ground'?.73:cue.cast?.49:.61);
 const px=a.pivot[0],py=a.anchor==='ground'?1-a.bottomInset:a.pivot[1];
 ctx.save();ctx.translate(x,y);if(cue.flip&&cue.name.endsWith('_slash_01'))ctx.scale(-1,1);
 ctx.globalAlpha=cue.name==='light_shield_01'?.78*Math.min(1,p*10,(1-p)*8):Math.min(1,(1-p)*15);
 ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
 ctx.drawImage(im,(i%cols)*cw,Math.floor(i/cols)*ch,cw,ch,-dw*px,-dh*py,dw,dh);
 ctx.restore();return cue.name;
}
function paintSakugaCredit(ctx,W,H,scale){
 ctx.save();ctx.font=Math.max(14,10/scale)+'px sans-serif';ctx.textAlign='center';ctx.textBaseline='bottom';
 const text='VFX: KanaWorks_AI (@KanaWorks_AI)',tw=ctx.measureText(text).width+16/scale,y=H-6/scale;
 ctx.fillStyle='rgba(16,21,28,.78)';ctx.fillRect((W-tw)/2,y-16/scale,tw,18/scale);
 ctx.fillStyle='#f7edda';ctx.fillText(text,W/2,y);ctx.restore();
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
 // ENERGY R1: actual GLSL material first; retain approved atlas candidates for other receipts/fallback.
 const energy=frame&&!casualtyOnly?paintEnergyFx(ctx,frame,W,H):null;
 const premium=energy||(frame&&!casualtyOnly?paintPremiumFx(ctx,frame,images,W,H):null);
 if(canvas.dataset.energyFx!==(energy||''))canvas.dataset.energyFx=energy||'';
 if(canvas.dataset.premiumFx!==(premium||''))canvas.dataset.premiumFx=premium||'';
 const premiumFrame=energy?String(Math.floor(clamp(frame.elapsed/frame.duration,0,.999999)*32)):premium?String(premiumFrameIndex(frame,premium)):'';
 if(canvas.dataset.premiumFrame!==premiumFrame)canvas.dataset.premiumFrame=premiumFrame;
 if(canvas.dataset.licensedFx!=='')canvas.dataset.licensedFx='';
 if(field&&field.dataset.artistVfx!==(premium?'1':'0'))field.dataset.artistVfx=premium?'1':'0';
 paintSakugaCredit(ctx,W,H,scale);
 // Names and counts remain in the compact roster HUD; do not cover the soldiers.
 return units.length;
}
export function battleCanvasMarkup(model,assetUrl){
 const id='r10-canvas-'+(++serial);
 queueMicrotask(()=>{
  const canvas=document.getElementById(id);if(!canvas)return;
  const ctx=canvas.getContext('2d',{alpha:true});if(!ctx){canvas.dataset.error='no-context';return;}
  const frames=model.sides.flat().flatMap(s=>[s.idle,s.run,s.attack,s.hit]),unique=[...new Map(frames.map(f=>[f.path,f])).values()];
  const secondary=model.effects?[...new Set((model.timeline||[]).map(premiumBattleFx).filter(Boolean).map(c=>sakugaPath(c.name)))]:[];
  Promise.all([...unique.map(async f=>[f.path,await loadArt(assetUrl(f.path))]),...secondary.map(async path=>[path,await loadArt(assetUrl(path))])]).then(entries=>{
   if(!canvas.isConnected)return;
   const images=new Map(entries),scene={value:null};let previous=-1000,lastW=0,lastH=0,lastTick=null,playhead=0;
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
    // Begin presentation at the first visible paint, not at asset decode/layout time.
    // A slow initial frame must not consume the opening recorded effect.
    const delta=lastTick===null?0:Math.max(0,now-lastTick);lastTick=now;
    if(w&&h&&canvas.dataset.ready==='1')playhead+=delta*speed;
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
