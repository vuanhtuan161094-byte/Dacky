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
function layout(model,w,h){
 const scale=Math.min(w/1280,h/520),W=w/scale,H=h/scale,center=W*.5;
 const top=H*.31,bottom=H*.91,fieldHeight=bottom-top,units=[],labels=[];
 for(let side=0;side<2;side++){
  const groups=visualCompanies(model.sides[side]),direction=side===0?-1:1;
  const gap=model.wall&&side===1?Math.min(90,W*.07):0;
  const band=fieldHeight/Math.max(3,groups.length);
  for(let group=0;group<groups.length;group++){
   const company=groups[group],cy=top+band*(group+.5);
   const rear=company.every(s=>s.role==='ranged'||s.role==='siege');
   const cav=company.some(s=>s.role==='cavalry');
   const stepX=Math.min(cav?103:88,W*.078),stepY=Math.min(40,band*.34);
   const front=W*.105+(rear?W*.075:0)+gap;
   for(let k=0;k<company.length;k++){
    const s=company[k],col=Math.floor(k/3),row=k%3,key=k+group*143+side*911;
    const rows=Math.min(3,company.length-col*3),d=row-(rows-1)/2;
    const y=cy+d*stepY+col*3;
    const x=center+direction*(front+col*stepX+Math.abs(d)*5+(row%2)*9+noise(key)*2);
    const height=s.role==='cavalry'?98:s.role==='siege'?91:80;
    const z=clamp((y-top)/fieldHeight,0,1);
    units.push({side,s,x:clamp(x,45,W-45),y,scale:height/(s.idle.visibleHeight||s.idle.height)*(.90+z*.14),front:col===0,line:rear?1:0,key,company:group});
   }
  }
 }
 return {scale,W,H,units:units.sort((a,b)=>a.y-b.y||a.x-b.x),labels};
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
  if(stable&&side===0)ctx.filter='hue-rotate(155deg) saturate(.77)';
  ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
  ctx.drawImage(image,index*fw,0,fw,fh,-(frame.anchorX??fw/2)*drawScale,-(frame.anchorY??fh)*drawScale,sw,sh);ctx.restore();
 }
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
 return '<canvas id="'+id+'" class="r10-battle-canvas" data-ready="0" data-r123="'+model.sides.flat().filter(s=>s.idle.art==='r123'||s.idle.art==='master-hd').reduce((n,s)=>n+s.n,0)+'" data-companies="'+model.sides.map(side=>visualCompanies(side).map(c=>c.length).join(',')).join('|')+'" data-ally="'+model.sides[0].reduce((n,s)=>n+s.n,0)+'" data-enemy="'+model.sides[1].reduce((n,s)=>n+s.n,0)+'" aria-label="Trình diễn chiến đấu, số hình đại diện cho quân số"></canvas>';
}
