// R10: presentation only. No mutation of combat snapshots, saves or battle rules.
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
 const top=H*.53,bottom=H*.89,fieldHeight=bottom-top;
 for(let side=0;side<2;side++){
  const priority={shield:0,melee:1,cavalry:2,ranged:3,siege:4};
  const figures=[...model.sides[side]].filter(s=>s.n>0).sort((a,b)=>(priority[a.role]??1)-(priority[b.role]??1)).flatMap(s=>Array.from({length:s.n},()=>s)).slice(0,9);
  for(let k=0;k<figures.length;k++){
   const s=figures[k],row=Math.floor(k/3),col=k%3,used=Math.min(3,figures.length-row*3),d=col-(used-1)/2;
   const x=W*(side===0?.33:.67)+(side===0?1:-1)*d*W*.087+(row%2?W*.008:0);
   const y=top+row*fieldHeight/2;
   const height=Math.min(H*.154,s.role==='cavalry'?101:s.role==='siege'?92:84);
   const z=row/2,key=k+side*911;
   units.push({side,s,x,y,scale:height/(s.idle.visibleHeight||s.idle.height)*(.93+z*.13),front:side===0?col===used-1:col===used-1,line:s.role==='ranged'||s.role==='siege'?1:0,key,company:row});
  }
 }
 return {scale,W,H,units:units.sort((a,b)=>a.y-b.y||a.x-b.x),labels};
}
function paintSeal(ctx,x,y,r,color,t,enabled,enhanced){
 ctx.save();ctx.translate(x,y);ctx.scale(1,.30);
 ctx.strokeStyle=color;ctx.fillStyle=color;ctx.globalAlpha=.22;ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.fill();
 ctx.globalAlpha=enhanced?.87:.56;ctx.lineWidth=1.6;ctx.shadowColor=color;ctx.shadowBlur=enhanced?15:5;
 ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.stroke();
 ctx.globalAlpha=.55;ctx.beginPath();ctx.arc(0,0,r*.75,0,Math.PI*2);ctx.stroke();
 ctx.rotate(enabled?t*.00045:0);
 ctx.lineWidth=1.4;for(let j=0;j<8;j++){ctx.rotate(Math.PI/4);ctx.beginPath();ctx.moveTo(r*.79,-2);ctx.lineTo(r*.99,-2);ctx.lineTo(r*.99,2);ctx.lineTo(r*.79,2);ctx.stroke();}
 if(enhanced){ctx.beginPath();for(let j=0;j<=6;j++){const a=j*Math.PI/3;ctx.lineTo(Math.cos(a)*r*.63,Math.sin(a)*r*.63);}ctx.stroke();}
 ctx.restore();
}
function paintArc(ctx,from,to,color,t,kind,W,H){
 const begin=kind==='artifact'?220:kind==='wallHit'?430:520,duration=1250;
 const p=(t-begin)/duration;if(p<0||p>1)return;
 const opacity=Math.min(1,p*8,(1-p)*3),sx=W*(from===0?.34:.66),tx=W*(to===0?.35:.65),sy=H*.47,ty=H*.63;
 ctx.save();ctx.globalAlpha=opacity;ctx.strokeStyle=color;ctx.shadowColor=color;ctx.shadowBlur=18;ctx.lineCap='round';
 if(kind==='artifact'){ctx.translate(sx,H*.58);ctx.scale(1,.35);for(let i=0;i<3;i++){ctx.lineWidth=2.5-i*.5;ctx.beginPath();ctx.arc(0,0,65+i*24+p*24,p*3+i,Math.PI*1.72+p*3+i);ctx.stroke();}ctx.restore();return;}
 for(let i=0;i<3;i++){ctx.lineWidth=6-i*1.5;ctx.globalAlpha=opacity*(1-i*.24);ctx.beginPath();ctx.moveTo(sx,sy+i*12);ctx.quadraticCurveTo((sx+tx)/2,H*(.23+i*.04),tx,ty+i*11);ctx.stroke();}
 ctx.globalAlpha=opacity*.9;ctx.strokeStyle='#fff5d2';ctx.lineWidth=1.7;ctx.beginPath();ctx.moveTo(sx,sy);ctx.quadraticCurveTo((sx+tx)/2,H*.23,tx,ty);ctx.stroke();ctx.restore();
}

function paint(canvas,ctx,model,images,scene,elapsed){
 const rect=canvas.getBoundingClientRect();if(!rect.width||!rect.height)return 0;
 const ratio=Math.min(2,window.devicePixelRatio||1),width=Math.round(rect.width*ratio),height=Math.round(rect.height*ratio);
 if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;scene.value=null;}
 if(!scene.value)scene.value=layout(model,rect.width,rect.height);
 const {scale,W,H,units,labels}=scene.value;
 ctx.setTransform(ratio*scale,0,0,ratio*scale,0,0);ctx.clearRect(0,0,W,H);ctx.imageSmoothingEnabled=true;
 const speed=Number(getComputedStyle(canvas.closest('.battle-theater')||canvas).getPropertyValue('--battle-speed'))||1;
 const t=elapsed*speed,active=model.effects&&model.active;
 const motion=model.motion||{};
 const colors=model.colors||['#80d6ff','#f58c7b'];
 const casts=[0,1].map(i=>(model.events||[]).some(e=>e.side===i&&['artifactCast','combatSkill','divineSkill'].includes(e.type)));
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
  ctx.save();ctx.translate(x,y);if(side===1)ctx.scale(-1,1);if(flash)ctx.globalAlpha=.78;
  if(active&&motion.guard?.[side]&&t<1000&&!attacks)ctx.rotate(-dir*.025*Math.sin(t/1000*Math.PI));
  if(stable&&active&&frame.state==='attack'&&t<1270)ctx.rotate(.045*Math.sin(clamp((t-420)/850,0,1)*Math.PI));
  if(stable&&side===0)ctx.filter='saturate(1.06)';
  ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
  ctx.drawImage(image,index*fw,0,fw,fh,-(frame.anchorX??fw/2)*drawScale,-(frame.anchorY??fh)*drawScale,sw,sh);ctx.restore();
 }
 if(active){const seen=new Set();for(const e of model.events||[]){if(!['artifactCast','hpDamage','pursuit','wallHit'].includes(e.type)||!(e.side===0||e.side===1))continue;const key=e.type+':'+e.side;if(seen.has(key))continue;seen.add(key);if(e.type==='artifactCast'||Number(e.amount)>0)paintArc(ctx,e.side,e.targetSide===0||e.targetSide===1?e.targetSide:1-e.side,e.type==='wallHit'?'#ffd47c':colors[e.side],t,e.type==='artifactCast'?'artifact':e.type,W,H);}}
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
   const images=new Map(entries),scene={value:null},start=performance.now();let previous=-1000,lastW=0,lastH=0;
   function tick(now){
    if(!canvas.isConnected)return;
    const w=canvas.clientWidth,h=canvas.clientHeight,resized=w!==lastW||h!==lastH;
    if(resized){scene.value=null;lastW=w;lastH=h;}
    if(!w||!h){requestAnimationFrame(tick);return;}
    if(resized||canvas.dataset.ready!=='1'||(model.effects&&now-previous>=(model.active?32:100))){
     previous=now;const drawn=paint(canvas,ctx,model,images,scene,model.effects?now-start:0);
     if(w&&h){canvas.dataset.drawn=String(drawn);canvas.dataset.ready='1';}
    }
    requestAnimationFrame(tick);
   }
   requestAnimationFrame(tick);
  }).catch(error=>{canvas.dataset.error=String(error);console.error(error);});
 });
 return '<canvas id="'+id+'" class="r10-battle-canvas" data-ready="0" data-formation="3x3" data-r123="'+model.sides.flat().filter(s=>s.idle.art==='r123'||s.idle.art==='master-hd').reduce((n,s)=>n+s.n,0)+'" data-companies="'+model.sides.map(side=>visualCompanies(side).map(c=>c.length).join(',')).join('|')+'" data-ally="'+model.sides[0].reduce((n,s)=>n+s.n,0)+'" data-enemy="'+model.sides[1].reduce((n,s)=>n+s.n,0)+'" aria-label="Trình diễn chiến đấu, số hình đại diện cho quân số"></canvas>';
}
