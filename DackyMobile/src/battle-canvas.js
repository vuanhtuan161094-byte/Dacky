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
function layout(model,w,h){
 const scale=Math.min(w/1280,h/520),W=w/scale,H=h/scale,center=W*.5;
 const top=H*.32,bottom=H*.88,fieldHeight=bottom-top,units=[],labels=[];
 for(let side=0;side<2;side++){
  const stacks=model.sides[side].filter(s=>s.n>0),direction=side===0?-1:1;
  const priority={shield:0,melee:1,cavalry:2,ranged:3,siege:4};
  const sorted=[...stacks].sort((a,b)=>(priority[a.role]??1)-(priority[b.role]??1));
  const wallGap=model.wall&&side===1?Math.min(100,W*.07):0;
  const bands=Math.min(sorted.length,3), gap=sorted.length>1?14:0;
  const bandHeight=(fieldHeight-gap*Math.max(0,bands-1))/Math.max(1,bands);
  for(let group=0;group<sorted.length;group++){
   const s=sorted[group],cav=s.role==='cavalry',siege=s.role==='siege',rear=s.role==='ranged'||siege;
   const band=group%bands,depthGroup=Math.floor(group/bands);
   const cy=top+band*(bandHeight+gap)+bandHeight/2;
   const targetHeight=(siege?84:cav?94:82)*(sorted.length>3?.88:1);
   const rows=Math.max(1,Math.min(s.n,sorted.length===1?4:3,Math.floor(bandHeight/42)+1));
   const cols=Math.ceil(s.n/rows);
   const stepY=Math.min(cav?53:47,bandHeight/Math.max(1,rows));
   const front=(rear?W*.19:cav&&sorted.length>1?W*.075:W*.047)+wallGap+depthGroup*W*.21;
   const available=Math.max(24,W*.44-front);
   const stepX=Math.min(cav?108:84,available/Math.max(1,cols-1));
   for(let col=0,k=0;col<cols;col++){
    const inCol=Math.min(rows,s.n-k);
    for(let r=0;r<inCol;r++,k++){
     const d=r-(inCol-1)/2,key=k+group*143+side*911;
     const y=cy+d*stepY+col*stepY*.09+noise(key)*3;
     const z=clamp((y-top)/Math.max(1,fieldHeight),0,1);
     const x=center+direction*(front+col*stepX+Math.abs(d)*6+(r%2)*8+noise(key+7)*3);
     units.push({side,s,x:clamp(x,45,W-45),y,scale:targetHeight/(s.idle.visibleHeight||s.idle.height)*(.89+z*.17),front:col===0,line:rear?1:0,key});
    }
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
 const t=elapsed*speed,active=model.effects&&model.active,advance=active?Math.min(1,t/420):1;
 // Feet and shadows share the same projected coordinates. Paint back to front.
 for(const u of units){
  const {s,side,key}=u,dir=side===0?1:-1,attacks=model.losses[1-side]>0,hit=model.losses[side]>0;
  const front=u.front&&u.line===0;
  let frame=s.idle,move=0,flash=false;
  if(active&&(attacks||hit)){
   if(t<420&&u.line===0){frame=s.run;move=dir*(-(front?31:17)*(1-advance));}
   else if(t<1270&&attacks&&(front||u.line===1)){frame=s.attack;move=front?dir*22*Math.sin(clamp((t-420)/850,0,1)*Math.PI):0;}
   if(hit&&t>=780&&t<980&&front&&key%3===0){frame=s.hit;flash=true;move=-dir*5;}
  }
  const image=images.get(frame.path);if(!image)continue;
  const n=Math.max(1,frame.frames||1),period=Math.max(100,frame.durationMs||800);
  let index=model.effects?Math.floor(((t+(key%13)*43)%period)*n/period):0;
  if(frame!==s.idle&&frame!==s.run)index=clamp(Math.floor(Math.max(0,t-420)*n/period),0,n-1);
  const fw=frame.wholeImage?image.naturalWidth:frame.width,fh=frame.wholeImage?image.naturalHeight:frame.height;
  const drawScale=frame.wholeImage?u.scale/fh:u.scale,sw=fw*drawScale,sh=fh*drawScale;
  const x=u.x+move,y=u.y;
  ctx.fillStyle='rgba(26,34,20,.25)';ctx.beginPath();ctx.ellipse(x,y+1,Math.min(26,sw*.18),4.1,0,0,Math.PI*2);ctx.fill();
  // Small faction marks do not recolor the original soldier artwork.
  if(frame.art==='master-hd'){ctx.strokeStyle=side===0?'rgba(118,188,237,.75)':'rgba(235,111,79,.75)';ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(x,y+1,Math.min(15,sw*.23),3,0,.12*Math.PI,.88*Math.PI);ctx.stroke();}
  ctx.save();ctx.translate(x,y);if(side===1)ctx.scale(-1,1);if(flash)ctx.globalAlpha=.78;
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
    if(resized||canvas.dataset.ready!=='1'||(model.effects&&now-previous>=32)){
     previous=now;const drawn=paint(canvas,ctx,model,images,scene,model.effects?now-start:0);
     if(w&&h){canvas.dataset.drawn=String(drawn);canvas.dataset.ready='1';}
    }
    requestAnimationFrame(tick);
   }
   requestAnimationFrame(tick);
  }).catch(error=>{canvas.dataset.error=String(error);console.error(error);});
 });
 return '<canvas id="'+id+'" class="r10-battle-canvas" data-ready="0" data-r122="'+model.sides.flat().filter(s=>s.idle.art==='r122').reduce((n,s)=>n+s.n,0)+'" data-ally="'+model.sides[0].reduce((n,s)=>n+s.n,0)+'" data-enemy="'+model.sides[1].reduce((n,s)=>n+s.n,0)+'" aria-label="Trình diễn chiến đấu, số hình đại diện cho quân số"></canvas>';
}
