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
function layout(model,w,h){
 const scale=Math.min(w/1280,h/520),W=w/scale,H=h/scale,center=W*.5;
 const top=H*.27,bottom=H*.88,fieldHeight=bottom-top,units=[],labels=[];
 for(let side=0;side<2;side++){
  const stacks=model.sides[side].filter(s=>s.n>0),direction=side===0?-1:1;
  const melee=stacks.filter(s=>s.role!=='ranged'&&s.role!=='siege'),rear=stacks.filter(s=>s.role==='ranged'||s.role==='siege');
  const sides=melee.length?[melee,rear]:[rear,[]];
  const siegeOffset=model.wall&&side===1?Math.min(115,W*.08):0;
  for(let line=0;line<2;line++){
   const groups=sides[line];if(!groups.length)continue;
   const mass=groups.reduce((n,s)=>n+s.n,0);let cursor=0;
   const occupied=clamp(mass*8.5,155,fieldHeight),baseY=(top+bottom-occupied)/2;
   for(let group=0;group<groups.length;group++){
    const s=groups[group],span=occupied*s.n/mass,cy=baseY+cursor+span/2;cursor+=span;
    const cav=s.role==='cavalry',siege=s.role==='siege';
    const targetHeight=siege?78:cav?71:66,stepY=cav?37:31;
    const maxRows=Math.max(1,Math.floor(span/stepY));
    const rows=Math.max(1,Math.min(maxRows,Math.ceil(Math.sqrt(s.n*1.6))));
    const cols=Math.ceil(s.n/rows);
    const spacingX=clamp((line?W*.19:W*.27)/Math.max(1,cols),cav?37:30,cav?52:43);
    const actualStep=Math.min(stepY,span/Math.max(1,rows));
    const front=30+siegeOffset+(line?Math.min(W*.28,Math.max(190,(Math.max(...melee.map(m=>m.n),0)/Math.max(1,Math.floor(fieldHeight/31)))*38+55)):0);
    for(let k=0;k<s.n;k++){
     const r=k%rows,col=Math.floor(k/rows),d=r-(rows-1)/2;
     const key=k+group*143+side*911+line*301;
     const y=cy+d*actualStep+noise(key)*4;
     const z=clamp((y-top)/Math.max(1,fieldHeight),0,1);
     const x=center+direction*(front+col*spacingX+Math.abs(d)*2.1+(r%2)*spacingX*.35+noise(key+7)*4);
     units.push({side,s,x:clamp(x,35,W-35),y,scale:targetHeight/s.idle.height*(.86+z*.25),front:col===0,line,key});
    }
    labels.push({side,s,x:clamp(center+direction*(front+(cols-1)*spacingX*.5),85,W-85),y:cy+Math.max(19,(rows-1)*actualStep/2)+18});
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
 const t=elapsed*speed,active=model.effects&&model.active,advance=active?Math.min(1,t/330):1;
 // Feet and shadows share the same projected coordinates. Paint back to front.
 for(const u of units){
  const {s,side,key}=u,dir=side===0?1:-1,attacks=model.losses[1-side]>0,hit=model.losses[side]>0;
  const front=u.front&&u.line===0;
  let frame=s.idle,move=0,flash=false;
  if(active&&front){if(t<330&&(attacks||hit)){frame=s.run;move=dir*(-25*(1-advance));}
   else if(t<900&&attacks){frame=s.attack;move=dir*5*Math.sin(clamp((t-330)/570,0,1)*Math.PI);}
   else if(t>=560&&t<1000&&hit){frame=s.hit;flash=true;}}
  const image=images.get(frame.path);if(!image)continue;
  const n=Math.max(1,frame.frames||1),period=Math.max(100,frame.durationMs||800);
  let index=model.effects?Math.floor(((t+(key%13)*43)%period)*n/period):0;
  if(frame!==s.idle&&frame!==s.run)index=clamp(Math.floor(Math.max(0,t-330)*n/period),0,n-1);
  const fw=frame.width,fh=frame.height,sw=fw*u.scale,sh=fh*u.scale;
  const x=u.x+move,y=u.y;
  ctx.fillStyle='rgba(26,34,20,.25)';ctx.beginPath();ctx.ellipse(x,y+1,Math.min(25,sw*.27),4.1,0,0,Math.PI*2);ctx.fill();
  // Small faction marks do not recolor the original soldier artwork.
  ctx.strokeStyle=side===0?'rgba(118,188,237,.85)':'rgba(235,111,79,.88)';ctx.lineWidth=1.8;ctx.beginPath();ctx.ellipse(x,y+1,Math.min(17,sw*.23),3.6,0,.12*Math.PI,.88*Math.PI);ctx.stroke();
  ctx.save();ctx.translate(x,y);if(side===1)ctx.scale(-1,1);if(flash)ctx.globalAlpha=.78;
  ctx.imageSmoothingEnabled=false;
  ctx.drawImage(image,index*fw,0,fw,fh,-sw/2,-sh,sw,sh);ctx.restore();
 }
 for(const l of labels){
  const title=l.s.name+' · '+Math.round(l.s.count).toLocaleString('vi-VN');
  ctx.font='600 12px system-ui,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
  const width=ctx.measureText(title).width+16;
  ctx.fillStyle=l.side===0?'rgba(18,44,58,.86)':'rgba(74,34,27,.86)';ctx.beginPath();ctx.roundRect(l.x-width/2,Math.min(H-23,l.y)-9,width,19,4);ctx.fill();
  ctx.fillStyle='#f1e9d4';ctx.fillText(title,l.x,Math.min(H-23,l.y));
 }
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
 return '<canvas id="'+id+'" class="r10-battle-canvas" data-ready="0" data-ally="'+model.sides[0].reduce((n,s)=>n+s.n,0)+'" data-enemy="'+model.sides[1].reduce((n,s)=>n+s.n,0)+'" aria-label="Trình diễn chiến đấu, số hình đại diện cho quân số"></canvas>';
}
