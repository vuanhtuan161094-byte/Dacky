import {anime} from './vendor/anime-v3.2.2.js';
import {GVS_NOISE,GVS_HAMMER} from './vendor/gvs-sources.js';

// GVS01: presentation only. No game state, gameplay timers, Save or network.
const SELECTOR='.city-premium-r4';
const SPARK='./assets/reuse/kenney-particles/spark_07.png';
const SMOKE='./assets/reuse/kenney-particles/smoke_03.png';
const src=p=>globalThis.__DACKY_EMBEDDED_ASSETS__?.[p]||p;
const media=typeof matchMedia==='function'?matchMedia('(prefers-reduced-motion: reduce)'):null;
const allowed=()=>!document.body.classList.contains('effects-off')&&!document.body.classList.contains('reduce-motion')&&!media?.matches;
let board=null,ambient=null,shader=null,failed=false,raf=0,lastFrame=0,resize=null,uiTween=null,uiTargets=[],lastPanel='',bursts=[],toggleBound=false;
const vertex='attribute vec2 position; varying vec2 uv; void main(){uv=position*.5+.5; gl_Position=vec4(position,0.,1.);}';
const fragment='precision highp float;\nvarying vec2 uv;\nuniform float t;\n'+GVS_NOISE+"\nvoid main(){\n vec2 p=uv;\n vec2 drift=vec2(p.x*5.1-t*.073,p.y*8.5+t*.018);\n float a=snoise(drift)*.5+.5;\n float b=snoise(drift*1.9+vec2(4.2,1.6))*.5+.5;\n float strand=smoothstep(.36,.81,a*.70+b*.30);\n vec2 q1=(p-vec2(.12,.87))*vec2(2.1,6.0);\n vec2 q2=(p-vec2(.86,.15))*vec2(2.3,5.8);\n float edge=clamp(exp(-dot(q1,q1)*2.0)+exp(-dot(q2,q2)*2.1),0.,1.);\n float shaft=pow(max(0.,1.-abs(p.x+.31*p.y-.22)*3.2),3.)*smoothstep(.48,1.,p.y);\n float alpha=clamp(edge*strand*.30+shaft*.08,0.,.28);\n vec3 hue=mix(vec3(.68,.84,.73),vec3(1.,.94,.77),smoothstep(.28,.78,a));\n gl_FragColor=vec4(hue,alpha);\n}\n";
function stopFrame(){if(raf)cancelAnimationFrame(raf);raf=0;lastFrame=0;}
function stopUI(){if(uiTween)uiTween.pause();if(uiTargets.length)anime.remove(uiTargets);for(const el of uiTargets)el.style.removeProperty('opacity');uiTween=null;uiTargets=[];}
function dropBurst(row){row.animation?.pause();anime.remove(row.targets);row.el.remove();bursts=bursts.filter(b=>b!==row);}
function cleanupBursts(all=false){for(const b of [...bursts])if(all||!b.el.isConnected)dropBurst(b);}
function visibleMap(){return !!board?.isConnected&&!document.hidden&&!board.querySelector('.city175-management[open]')&&!board.querySelector('.city174-context[data-city175-mode="catalog"]');}
function renderFallback(){stopFrame();if(ambient)ambient.dataset.gvsShader='css-fallback';if(board)board.dataset.gvsRenderer='css-fallback';}
function makeShader(){
 const canvas=document.createElement('canvas');canvas.className='gvs-city-shader';canvas.setAttribute('aria-hidden','true');
 const gl=canvas.getContext('webgl',{alpha:true,premultipliedAlpha:false,antialias:false,depth:false,stencil:false,preserveDrawingBuffer:false,powerPreference:'low-power'});
 if(!gl)throw Error('WebGL unavailable');
 const compile=(type,code)=>{const sh=gl.createShader(type);gl.shaderSource(sh,code);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS)){const msg=gl.getShaderInfoLog(sh);gl.deleteShader(sh);throw Error(msg||'shader compile');}return sh;};
 const vs=compile(gl.VERTEX_SHADER,vertex),fs=compile(gl.FRAGMENT_SHADER,fragment),program=gl.createProgram();
 gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);gl.deleteShader(vs);gl.deleteShader(fs);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program)||'shader link');
 const vbo=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vbo);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
 gl.useProgram(program);const position=gl.getAttribLocation(program,'position');gl.enableVertexAttribArray(position);gl.vertexAttribPointer(position,2,gl.FLOAT,false,0,0);
 const time=gl.getUniformLocation(program,'t');
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();failed=true;canvas.remove();renderFallback();});
 return {canvas,gl,time,frames:0};
}
function sizeShader(){
 if(!shader||!ambient?.isConnected)return;
 const w=ambient.clientWidth,h=ambient.clientHeight;if(!w||!h)return;
 const scale=Math.min(1,420/w,240/h);
 const x=Math.max(1,Math.round(w*scale)),y=Math.max(1,Math.round(h*scale));
 if(shader.canvas.width!==x||shader.canvas.height!==y){shader.canvas.width=x;shader.canvas.height=y;shader.gl.viewport(0,0,x,y);}
}
function frame(now){
 raf=0;if(!shader||failed||!allowed()||!visibleMap()||!shader.canvas.isConnected)return;
 if(!lastFrame||now-lastFrame>=50){
  const {gl,time}=shader;
  gl.uniform1f(time,(now/1000)%600);gl.drawArrays(gl.TRIANGLES,0,3);
  lastFrame=now;shader.frames++;
  if(shader.frames===1||shader.frames%10===0)board.dataset.gvsFrames=String(shader.frames);
 }
 raf=requestAnimationFrame(frame);
}
function attachShader(){
 if(!ambient||!allowed()){stopFrame();return;}
 if(failed){renderFallback();return;}
 try{
  if(!shader)shader=makeShader();
  if(shader.canvas.parentElement!==ambient)ambient.prepend(shader.canvas);
  ambient.dataset.gvsShader='webgl-noise';board.dataset.gvsRenderer='webgl-noise';board.dataset.gvsFrames=String(shader.frames);
  sizeShader();
  if(visibleMap()&&!raf)raf=requestAnimationFrame(frame);
 }catch(err){failed=true;shader?.canvas.remove();renderFallback();console.info('GVS01: CSS atmospheric fallback',String(err));}
}
function motionPanel(panel,key){
 if(!panel||!allowed()||key===lastPanel)return;
 lastPanel=key;stopUI();const h=panel.querySelector('.art07-command-head,.native-city-tabs');
 const cards=key.startsWith('catalog')?[...panel.querySelectorAll('.city174-building-tile:not([hidden])')].slice(0,7):[];
 const targets=[h,...cards].filter(Boolean);uiTargets=targets;if(!targets.length)return;
 panel.dataset.gvsMotion='anime-'+anime.version;
 uiTween=anime({targets,opacity:[.82,1],duration:180,delay:anime.stagger(13),easing:'easeOutCubic',complete:()=>{for(const el of targets)el.style.removeProperty('opacity');if(uiTargets===targets){uiTween=null;uiTargets=[];}}});
}
function toggleDrawer(e){
 if(!e.target.matches?.('.city175-management')||!e.target.isConnected)return;
 if(e.target.open){stopFrame();motionPanel(e.target,'management');}
 else{lastPanel='';if(allowed())attachShader();}
}
export function gvsHammerIcon(){return '<span class="gvs-hammer" aria-hidden="true" title="Icon by Lorc · game-icons.net · CC BY 3.0">'+GVS_HAMMER+'</span>';}
export function syncCityVisualStudio(){
 const next=document.body.classList.contains('native-ui')?document.querySelector(SELECTOR):null;
 if(!toggleBound){document.addEventListener('toggle',toggleDrawer,true);document.addEventListener('visibilitychange',()=>{if(document.hidden)stopFrame();else if(board?.isConnected&&allowed())attachShader();});media?.addEventListener?.('change',()=>syncCityVisualStudio());toggleBound=true;}
 if(next!==board){
  stopFrame();stopUI();cleanupBursts();resize?.disconnect();board=next;ambient=board?.querySelector('.p01-ambient')||null;
  if(!board){lastPanel='';cleanupBursts(true);return;}
  if(typeof ResizeObserver==='function'&&ambient){resize=new ResizeObserver(()=>sizeShader());resize.observe(ambient);}
 }
 if(!board)return;
 board.dataset.gvsAnime=anime.version;
 if(!allowed()){stopFrame();stopUI();cleanupBursts(true);board.dataset.gvsRenderer='disabled';return;}
 attachShader();
 const panel=board.querySelector('.city174-context.art07-expanded:not([hidden])');
 if(panel){const mode=panel.dataset.city175Mode,sel=board.querySelector('.city-building[aria-pressed="true"]');motionPanel(panel,mode+':'+(sel?.dataset.plot||sel?.dataset.building||''));}
 else if(!board.querySelector('.city175-management[open]'))lastPanel='';
 if(!visibleMap())stopFrame();
}
export function cityStudioCue(target,tone){
 if(!target?.isConnected||!(target.closest(SELECTOR)||target.closest('.c05-court')||target.matches('#resource-strip .resource-pill'))||!allowed())return;
 cleanupBursts();while(bursts.length>=2)dropBurst(bursts[0]);
 const el=document.createElement('span');el.className='gvs-city-burst';el.dataset.tone=tone==='jade'?'jade':'gold';el.setAttribute('aria-hidden','true');
 const ring=document.createElement('span');ring.className='gvs-city-ring';el.append(ring);
 const sparks=[],smoke=[];
 for(let i=0;i<8;i++){const img=document.createElement('img');img.className='gvs-spark';img.alt='';img.draggable=false;img.src=src(SPARK);el.append(img);sparks.push(img);}
 for(let i=0;i<2;i++){const img=document.createElement('img');img.className='gvs-smoke';img.alt='';img.draggable=false;img.src=src(SMOKE);el.prepend(img);smoke.push(img);}
 target.append(el);const row={el,targets:[ring,...sparks,...smoke],animation:null};bursts.push(row);
 const done=()=>{el.remove();bursts=bursts.filter(b=>b!==row);};
 const radius=tone==='jade'?40:27;
 const timeline=anime.timeline({autoplay:true,complete:done});
 timeline.add({targets:ring,scale:[.48,1.85],opacity:[.9,0],duration:720,easing:'easeOutCubic'},0);
 timeline.add({targets:sparks,translateX:(_,i)=>Math.cos(i*Math.PI/4)*radius,translateY:(_,i)=>Math.sin(i*Math.PI/4)*radius*.55-16,scale:[.65,1.05,.25],opacity:[{value:1,duration:110},{value:0,duration:610}],delay:anime.stagger(18),duration:720,easing:'easeOutCubic'},0);
 timeline.add({targets:smoke,translateX:(_,i)=>i?14:-14,translateY:[0,-27],scale:[.55,1.45],opacity:[{value:.38,duration:160},{value:0,duration:700}],duration:860,easing:'easeOutQuad'},0);
 row.animation=timeline;
}

/* Shared HUD receipt: only explicit settled actions, not passive income ticks.
   Keep actual text and hit geometry stable; no simulated resource counter. */
export function hudStudioReceipt(before,after){
 if(!before||!after||!document.body.classList.contains('native-ui')||document.body.matches('.battle-mode,.startup-mode,.hud-hide-top'))return;
 const pills=[...document.querySelectorAll('#resource-strip .resource-pill')];let gain=null;
 for(const pill of pills){
  const key=pill.dataset.resourceKey,delta=Math.round((Number(after[key])||0)-(Number(before[key])||0));
  delete pill.dataset.studioDelta;if(!delta)continue;
  pill.dataset.studioDelta=String(delta);
  const format=n=>Number(n).toLocaleString('vi-VN',{maximumFractionDigits:6});
  pill.dataset.lastTransaction='Lần gần nhất: '+format(before[key])+' → '+format(after[key]);
  pill.dataset.nativeTip=(pill.dataset.nativeTip||'').split(' · Lần gần nhất:')[0]+' · '+pill.dataset.lastTransaction;
  const previous=pill.querySelector('.gvs-hud-delta');if(previous){anime.remove(previous);previous.remove();}
  const value=pill.querySelector('.resource-value');if(!value||!allowed())continue;
  anime.remove(value);value.style.removeProperty('opacity'); // keep the actual balance fully legible
  const cue=document.createElement('span');cue.className='gvs-hud-delta';cue.dataset.gain=String(delta>0);cue.setAttribute('aria-hidden','true');
  cue.textContent=(delta>0?'+':'−')+Math.abs(delta).toLocaleString('vi-VN');pill.append(cue);
  anime({targets:cue,opacity:[{value:1,duration:100},{value:1,duration:350},{value:0,duration:300}],duration:750,easing:'easeOutCubic',complete:()=>cue.remove()});
  if(delta>0&&!gain)gain=pill;
 }
 if(gain&&allowed()){cityStudioCue(gain,'jade');studioAccent(gain);}
}

/* GS01 G01 delivery presentation: runtime-only receipt diff, no ledger writes.
   Existing Dark Ink raster/particle sources; no gameplay or save dependency. */
const GS01_ENABLED=true, GS01_CAP=12, GS01_VISIBLE=4;
let gsQueue=[],gsTimer=0,gsRoot=null,gsRows=[],gsDeferredAt=0,gsLastStart=0,gsPreparing=false,gsEpoch=0;
export function gs01Snapshot(state){
 const m=new Map();
 for(const [key,r] of Object.entries(state?.d08Runtime?.g01Loot?.receipts||{}))
  if(r?.status==='DELIVERED')m.set(key,String(r.claimedAt));
 return m;
}
export function gs01Delivered(before,state){
 if(!GS01_ENABLED||!before)return [];
 const out=[];
 for(const [key,r] of Object.entries(state?.d08Runtime?.g01Loot?.receipts||{})){
  if(r?.status!=='DELIVERED'||before.has(key)||key!==r.battleId||!Number.isFinite(r.claimedAt))continue;
  const merged=new Map();
  for(const i of r.items||[]){
   if(!i.itemId||!i.sourceId||!Number.isSafeInteger(i.qty)||i.qty<=0)continue;
   const k=JSON.stringify([i.itemId,i.sourceId,i.quality,i.bound]);
   const prior=merged.get(k);
   if(prior)prior.qty+=i.qty;else merged.set(k,{...i});
  }
  for(const row of merged.values())out.push({battleId:key,claimedAt:r.claimedAt,row});
 }
 return out;
}
function gsDrop(row){if(!row)return;clearTimeout(row.timer);row.timeline?.pause();anime.remove([row.el,...row.el.querySelectorAll('*')]);row.el.remove();gsRows=gsRows.filter(x=>x!==row);}
export function gs01Clear(){
 gsEpoch++;gsPreparing=false;
 clearTimeout(gsTimer);gsTimer=0;gsQueue=[];gsDeferredAt=0;gsLastStart=0;
 for(const r of [...gsRows])gsDrop(r);
 gsRoot?.remove();gsRoot=null;
}
function gsSchedule(delay){if(gsTimer)return;gsTimer=setTimeout(()=>{gsTimer=0;gsPump();},delay);}
// Use the unused lower report rail only when measured free space fits the entire current stack.
// The global fallback remains pointer-free; never move the actual report controls.
function gsPlace(){
 if(!gsRoot)return;
 gsRoot.style.removeProperty('left');gsRoot.style.removeProperty('right');gsRoot.style.removeProperty('width');
 gsRoot.dataset.anchor='hud';
 // The rail can extend underneath a fixed dock. Clamp against the actual
 // visible dock and viewport, not the rail's unoccluded DOM rectangle.
 const dock=document.querySelector('#primary-nav'),d=dock?.getBoundingClientRect();
 const dockVisible=!!d&&d.width>0&&d.height>0&&d.top>=0&&d.top<innerHeight&&getComputedStyle(dock).visibility!=='hidden';
 const safeBottom=Math.min(innerHeight-12,dockVisible?d.top-12:innerHeight-12);
 gsRoot.style.bottom=Math.max(84,innerHeight-safeBottom)+'px';
 const rail=document.querySelector('#scene[data-native-view="reports"] .p10-record-rail');
 if(!rail||innerWidth<1024)return;
 const box=rail.getBoundingClientRect(),usableBottom=Math.min(box.bottom,safeBottom);
 if(box.width<260||usableBottom-box.top<180||rail.scrollHeight>rail.clientHeight+4)return;
 const controls=[...rail.querySelectorAll('button,a,input,select,[role="button"]')].map(e=>e.getBoundingClientRect()).filter(r=>r.width&&r.height&&r.top<usableBottom&&r.bottom>box.top);
 const occupied=Math.max(box.top,...controls.map(r=>r.bottom));
 const pending=gsQueue.slice(0,Math.max(0,GS01_VISIBLE-gsRows.length));
 const height=38+gsRows.reduce((n,r)=>n+Math.max(r.el.getBoundingClientRect().height,64)+6,0)+pending.reduce((n,x)=>n+(['Tím','Cam','Đỏ','Kim','Thần'].includes(x.row.quality)?126:70),0);
 if(usableBottom-occupied<height+18)return;
 gsRoot.dataset.anchor='report-rail';
 gsRoot.style.left=(box.left+8)+'px';gsRoot.style.right='auto';gsRoot.style.width=Math.min(350,box.width-16)+'px';
 gsRoot.style.bottom=(innerHeight-usableBottom+6)+'px';
}
async function gsPump(){
 if(gsPreparing)return;
 if(!gsQueue.length){if(!gsRows.length){gsRoot?.remove();gsRoot=null;}return;}
 if(document.hidden||document.body.matches('.startup-mode,.hud-focus')){gs01Clear();return;}
 if(document.body.matches('.battle-mode')||document.querySelector('#modal-root [role="dialog"],#modal-root .replay-theater')){
  if(!gsDeferredAt)gsDeferredAt=Date.now();
  if(Date.now()-gsDeferredAt>12000){gs01Clear();return;}
  gsSchedule(180);return;
 }
 gsDeferredAt=0;
 if(gsRows.length>=GS01_VISIBLE){gsSchedule(150);return;}
 // Decode the exact embedded art before the first animated frame. The
 // imported row belongs to the live document, not the inert template document.
 const entry=gsQueue[0],tmp=document.createElement('template');tmp.innerHTML=entry.html;
 const raw=tmp.content.firstElementChild;
 if(!raw){gsQueue.shift();gsSchedule(110);return;}
 const el=document.importNode(raw,true),img=el.querySelector('img');
 const epoch=gsEpoch;gsPreparing=true;
 let ready=false,decodeTimer=0;
 try{
  if(img){
   const url=img.getAttribute('src');img.loading='eager';img.decoding='sync';img.removeAttribute('src');img.src=url;
   ready=await Promise.race([img.decode().then(()=>img.naturalWidth>0,()=>false),new Promise(resolve=>{decodeTimer=setTimeout(()=>resolve(img.complete&&img.naturalWidth>0),700);})]);
  }
 }catch{ready=false;}finally{clearTimeout(decodeTimer);}
 if(epoch!==gsEpoch)return;
 gsPreparing=false;
 if(gsQueue[0]!==entry){gsPump();return;}
 if(!ready){gsQueue.shift();gsSchedule(110);return;}
 // True reflection of the decoded source icon, never an invented item.
 const mirror=el.querySelector('.gs01-mirror');
 if(mirror&&img){const reflection=img.cloneNode(false);reflection.alt='';reflection.removeAttribute('title');reflection.removeAttribute('id');reflection.setAttribute('aria-hidden','true');mirror.append(reflection);}
 if(document.hidden||document.body.matches('.startup-mode,.hud-focus')){gs01Clear();return;}
 if(document.body.matches('.battle-mode')||document.querySelector('#modal-root [role="dialog"],#modal-root .replay-theater')){gsSchedule(180);return;}
 if(!gsRoot||!gsRoot.isConnected){
  gsRoot=document.createElement('aside');gsRoot.className='gs01-loot-feed';gsRoot.setAttribute('aria-label','Chiến lợi phẩm vừa nhận');
  gsRoot.innerHTML='<div class="gs01-feed-heading">CHIẾN LỢI PHẨM <small>Đã nhận vào túi</small></div><div class="gs01-feed-rows" role="status" aria-live="polite"></div>';
  document.body.append(gsRoot);
 }
 gsPlace();gsQueue.shift();
 el.dataset.battleId=entry.battleId;el.dataset.claimedAt=String(entry.claimedAt);
 gsRoot.querySelector('.gs01-feed-rows').append(el);
 const row={el,timer:0};gsRows.push(row);
 const rare=el.dataset.rare==='true',legendary=el.dataset.legendary==='true',motion=allowed(),icon=el.querySelector('.gs01-icon'),sweep=el.querySelector('.gs01-sweep'),ornament=el.querySelector('.gs01-ornament');
 gsLastStart=performance.now();
 if(motion){
  const halo=el.querySelector('.gs01-halo'),aura=el.querySelector('.gs01-aura'),burst=el.querySelector('.gs01-burst'),edge=el.querySelector('.gs01-edge-light'),copy=el.querySelector('.gs01-loot-copy');
  // The CC0 5-cell light-magic atlas is played once, behind the exact icon.
  // No generated ring, repeated flash, camera shake or fake item.
  const tl=anime.timeline({autoplay:true});row.timeline=tl;
  tl.add({targets:el,translateY:[rare?12:5,0],opacity:[.72,1],duration:rare?230:135,easing:'easeOutCubic'},0);
  tl.add({targets:halo,opacity:[{value:rare?.76:.35,duration:rare?145:85},{value:rare?.24:.08,duration:rare?420:245}],scale:[.76,1.13],easing:'easeOutQuad'},0);
  tl.add({targets:icon,translateY:[rare?12:3,0],scale:[{value:rare?.7:.9,duration:0},{value:rare?1.08:1.04,duration:rare?245:110},{value:1,duration:rare?255:190}],easing:'easeOutCubic'},30);
  if(rare){
   // Reuse the verified 36-frame cultivation material atlas for a one-shot depth layer.
   // Separate stage framing, not a new hero event or a modification of its source asset.
   const atmosphere={n:0};aura.style.backgroundPosition='0% 0%';
   tl.add({targets:atmosphere,n:35,round:1,duration:legendary?1380:1060,easing:'linear',update:()=>{const n=Math.min(35,Math.max(0,atmosphere.n));aura.style.backgroundPosition=((n%6)*20)+'% '+(Math.floor(n/6)*20)+'%';}},0);
   tl.add({targets:aura,opacity:[{value:legendary?.94:.8,duration:160},{value:legendary?.82:.65,duration:legendary?830:510},{value:0,duration:390}],easing:'linear'},0);
   const cell={n:0};burst.style.backgroundPosition='0% 0%';
   tl.add({targets:cell,n:4,round:1,duration:280,easing:'linear',update:()=>{burst.style.backgroundPosition=(Math.min(4,Math.max(0,cell.n))*25)+'% 0%';}},215);
   tl.add({targets:burst,opacity:[{value:.67,duration:85},{value:0,duration:245}],scale:[.7,1.18],easing:'easeOutCubic'},215);
   tl.add({targets:ornament,opacity:[0,1],translateY:[4,0],scale:[.88,1],duration:350,easing:'easeOutCubic'},175);
  }
  tl.add({targets:sweep,translateX:['-100%','660%'],opacity:[{value:rare?.46:.32,duration:70},{value:0,duration:rare?350:200}],duration:rare?430:270,easing:'easeOutQuad'},rare?160:75);
  tl.add({targets:edge,opacity:[{value:rare?.9:.6,duration:60},{value:0,duration:rare?320:155}],scale:[.6,1.16],easing:'easeOutQuad'},rare?245:140);
  tl.add({targets:copy,translateX:[rare?5:3,0],opacity:[.8,1],duration:rare?220:160,easing:'easeOutCubic'},rare?145:60);
  if(mirror)tl.add({targets:mirror,opacity:[0,rare?.62:.33,rare?.36:.20],duration:rare?650:370,easing:'easeOutQuad'},rare?160:90);
  const glint=document.createElement('img');glint.className='gs01-metal-glint';glint.src=src(SPARK);glint.alt='';glint.setAttribute('aria-hidden','true');el.append(glint);
  tl.add({targets:glint,scale:[.35,rare?1.15:.85,.25],opacity:[{value:rare?.88:.58,duration:65},{value:0,duration:rare?290:170}],easing:'easeOutCubic'},rare?390:190);
 }
 row.timer=setTimeout(()=>{
  if(!el.isConnected){gsDrop(row);gsPump();return;}
  if(allowed())anime({targets:el,opacity:[1,0],translateY:[0,-5],duration:180,easing:'easeOutQuad',complete:()=>{gsDrop(row);gsPump();}});
  else {gsDrop(row);gsPump();}
 },legendary?4450:rare?3850:2850);
 if(gsQueue.length)gsSchedule(rare?220:105);
}
// Only react to desktop viewport changes while a feed is present.
globalThis.window?.addEventListener('resize',()=>{if(gsRoot?.isConnected)gsPlace();});
export function gs01Publish(entries,renderRow){
 if(!GS01_ENABLED||!entries?.length||document.hidden||document.body.matches('.startup-mode,.hud-focus'))return;
 for(const entry of entries){
  if(gsQueue.length>=GS01_CAP)break; // history and inventory retain every authoritative reward
  const html=renderRow(entry.row);if(html)gsQueue.push({...entry,html});
 }
 if(!gsTimer&&performance.now()-gsLastStart>=110)gsPump();else gsSchedule(110);
}

/* Shared presentation library: one short raster specular pass for verified
   receipts, no click-to-success inference, no new asset, no permanent loop. */
const studioAccents=new Set(),studioFlights=new Set();
let studioSummon=null;
function clearStudioSummon(){if(!studioSummon)return;const r=studioSummon;studioSummon=null;r.motion?.pause();anime.remove(r.targets);r.el.remove();}
// Actual new-hero receipt only; one finite raster ritual using existing Studio.
export function studioSummonReveal(heroId,artPath,name,detail,quality){
 if(!allowed()||document.hidden||!artPath||document.body.matches('.startup-mode,.battle-mode'))return;
 clearStudioSummon();
 const el=document.createElement('section');el.className='g07-summon-reveal';el.dataset.studioRecruitReveal=heroId;el.dataset.quality=quality;el.setAttribute('aria-hidden','true');
 const part=(cls,path)=>{const n=document.createElement('img');n.className=cls;n.src=src(path);n.alt='';n.draggable=false;return n;};
 const aura=part('g07-summon-aura','./assets/reuse/kenney-particles/light_03.png'),ring=part('g07-summon-ring','./assets/reuse/kenney-particles/circle_03.png');
 const mist=part('g07-summon-mist',SMOKE),portrait=part('g07-summon-hero',artPath);
 const copy=document.createElement('div');copy.className='g07-summon-copy';
 for(const [tag,str] of [['small','TIÊN GIA GIÁNG LÂM'],['b',name],['span',detail]]){const n=document.createElement(tag);n.textContent=str;copy.append(n);}
 el.append(mist,aura,ring,portrait,copy);
 const sparks=Array.from({length:12},()=>part('g07-summon-spark',SPARK));el.append(...sparks);document.body.append(el);
 const r={el,targets:[el,mist,aura,ring,portrait,copy,...sparks],motion:null};studioSummon=r;
 r.motion=anime.timeline({autoplay:true,complete:()=>{if(studioSummon===r)clearStudioSummon();}})
 .add({targets:el,opacity:[0,1],duration:180,easing:'easeOutQuad'},0)
 .add({targets:mist,opacity:[0,.48,.12],scale:[.65,1.35],duration:900,easing:'easeOutQuad'},0)
 .add({targets:ring,scale:[.36,1.04,1.12],rotate:[-30,30],opacity:[0,.82,.15],duration:1080,easing:'easeOutCubic'},60)
 .add({targets:aura,scale:[.35,1.5,.95],opacity:[0,.65,.10],duration:1000,easing:'easeOutCubic'},150)
 .add({targets:portrait,opacity:[0,1],translateY:[22,0],scale:[.91,1],duration:440,easing:'easeOutCubic'},240)
 .add({targets:sparks,translateX:(_,i)=>Math.cos(i*Math.PI/6)*145,translateY:(_,i)=>Math.sin(i*Math.PI/6)*110-25,opacity:[0,.95,0],scale:[.3,.9,.25],duration:760,delay:anime.stagger(18),easing:'easeOutCubic'},300)
 .add({targets:copy,opacity:[0,1],translateY:[10,0],duration:300,easing:'easeOutCubic'},430)
 .add({targets:el,opacity:[1,0],duration:250,easing:'easeInQuad'},1630);
}
function dropStudioAccent(r){r.motion?.pause();r.el.remove();studioAccents.delete(r);}
export function clearStudioAccents(){for(const r of [...studioAccents])dropStudioAccent(r);for(const r of [...studioFlights]){r.motion?.pause();r.el.remove();studioFlights.delete(r);}clearStudioAtmosphere();clearStudioProgress();clearStudioSummon();}
export function studioAccent(target,tier='normal'){
 if(!allowed()||document.hidden||!target?.isConnected||document.body.matches('.startup-mode,.battle-mode'))return;
 const b=target.getBoundingClientRect(),dock=document.querySelector('#primary-nav')?.getBoundingClientRect();
 if(b.width<20||b.height<12||b.bottom<0||b.top>=innerHeight||b.right<0||b.left>=innerWidth)return;
 const l=Math.max(0,b.left),t=Math.max(0,b.top),w=Math.min(innerWidth,b.right)-l,limit=target.closest('#primary-nav')?innerHeight:dock?.height&&dock.top>t&&dock.top<innerHeight?dock.top:innerHeight,h=Math.min(limit,b.bottom)-t;
 if(w<20||h<12)return;
 while(studioAccents.size>=3)dropStudioAccent(studioAccents.values().next().value);
 const el=document.createElement('span');el.className='gvs-studio-accent';el.dataset.tier=tier;el.setAttribute('aria-hidden','true');
 Object.assign(el.style,{left:l+'px',top:t+'px',width:w+'px',height:h+'px'});
 const light=document.createElement('span');light.className='gvs-studio-specular';
 const spark=document.createElement('img');spark.className='gvs-studio-glint';spark.alt='';spark.src=src(SPARK);
 el.append(light,spark);document.body.append(el);
 const r={el,motion:null};studioAccents.add(r);
 const duration=tier==='rare'?580:340;
 r.motion=anime.timeline({autoplay:true,complete:()=>dropStudioAccent(r)})
 .add({targets:light,translateX:['-120%','430%'],opacity:[{value:tier==='rare'?.48:.27,duration:75},{value:0,duration:duration-75}],duration,easing:'easeOutQuad'},0)
 .add({targets:spark,scale:[.35,.85,.2],opacity:[{value:.65,duration:65},{value:0,duration:175}],easing:'easeOutQuad'},tier==='rare'?270:125);
}
globalThis.document?.addEventListener('visibilitychange',()=>{if(document.hidden)clearStudioAccents();});
globalThis.window?.addEventListener('resize',clearStudioAccents);
globalThis.window?.addEventListener('scroll',clearStudioAccents,true);
export function studioNavigation(){
 if(!allowed()||document.hidden||document.body.matches('.startup-mode,.battle-mode'))return;
 const active=document.querySelector('#primary-nav [aria-current="page"]');
 if(active)studioAccent(active);
 const head=document.querySelector('#page-heading');
 if(head){anime.remove(head);anime({targets:head,opacity:[.9,1],duration:150,easing:'easeOutCubic',complete:()=>head.style.removeProperty('opacity')});}
}

/* GS07: visual trail only when a real focused claim control supplied a source
   and the corresponding real capital HUD resource has increased. */
export function studioResourceFlight(origin,before,after,delivered){
 if(!allowed()||document.hidden||!origin?.width||!origin?.height||document.body.matches('.battle-mode,.startup-mode,.hud-hide-top'))return;
 const x=origin.left+origin.width/2,y=origin.top+origin.height/2;
 if(x<0||x>innerWidth||y<0||y>innerHeight)return;
 const gains=[...document.querySelectorAll('#resource-strip .resource-pill')].filter(p=>Number(delivered?.[p.dataset.resourceKey])>0&&Number(after[p.dataset.resourceKey])>Number(before[p.dataset.resourceKey])).slice(0,3);
 for(const [i,p] of gains.entries()){
  const glyph=p.querySelector('.resource-glyph img'),b=p.getBoundingClientRect();
  if(!glyph?.complete||!glyph.naturalWidth||!b.width||!b.height||b.top<0||b.left<0||b.right>innerWidth||b.bottom>innerHeight)continue;
  if(studioFlights.size>=3)break;
  const el=document.createElement('span');el.className='gvs-resource-flight';el.dataset.resourceKey=p.dataset.resourceKey;el.setAttribute('aria-hidden','true');
  const art=glyph.cloneNode(false);art.alt='';art.removeAttribute('id');el.append(art);
  Object.assign(el.style,{left:(x-12)+'px',top:(y-12)+'px'});document.body.append(el);
  const r={el,motion:null};studioFlights.add(r);
  const dx=b.left+b.width/2-x,dy=b.top+b.height/2-y;
  const arc=Math.min(78,Math.hypot(dx,dy)*.15);
  const bend=x+dx/2>innerWidth/2?-arc:arc;
  r.motion=anime({targets:el,translateX:[{value:dx*.37+bend,duration:230,easing:'easeOutSine'},{value:dx,duration:370,easing:'easeInQuad'}],translateY:[0,dy],scale:[{value:1.3,duration:185},{value:.56,duration:415}],opacity:[{value:.95,duration:100},{value:.85,duration:320},{value:0,duration:180}],duration:600,delay:i*70,easing:'easeInOutCubic',complete:()=>{el.remove();studioFlights.delete(r);}});
 }
}

/* Batch05: a finite authored smoke texture on actual city-zone entry, no
   simulation changes, no perpetual animation. Keep it inside the terrain. */
let studioAtmosphere=null;
function clearStudioAtmosphere(){if(studioAtmosphere){studioAtmosphere.motion?.pause();studioAtmosphere.el.remove();studioAtmosphere=null;}}
export function studioZoneAtmosphere(){
 clearStudioAtmosphere();
 if(!allowed()||document.hidden||document.body.matches('.battle-mode,.startup-mode'))return;
 const terrain=document.querySelector('#scene .city-tcr01 .art01-world .p01-ambient');
 if(!terrain?.isConnected||!terrain.getClientRects().length)return;
 const el=document.createElement('span');el.className='gvs-zone-atmosphere';el.setAttribute('aria-hidden','true');
 const clouds=[];
 for(let i=0;i<2;i++){const im=document.createElement('img');im.alt='';im.className='gvs-zone-mist';im.src=src(SMOKE);el.append(im);clouds.push(im);}
 terrain.append(el);
 const row={el,motion:null};studioAtmosphere=row;
 row.motion=anime({targets:clouds,translateX:(_,i)=>i?[16,-42]:[-12,42],translateY:[8,-8],scale:[.9,1.16],opacity:[{value:.16,duration:220},{value:0,duration:900}],delay:anime.stagger(120),easing:'easeOutQuad',complete:()=>{if(studioAtmosphere===row){el.remove();studioAtmosphere=null;}}});
}
/* Motion is tied to the actual opened state; never delay dismissal or
   intercept a click. Only the panel paint is animated, not its hit boxes. */
export function studioPanelOpen(target){
 if(!target?.isConnected||!allowed()||document.hidden||document.body.matches('.battle-mode,.startup-mode'))return;
 const panel=target.matches('dialog[open]')?target:target.matches('details[open]')?target.querySelector(':scope > .city-drawer-content'):null;
 if(!panel?.isConnected||!panel.getClientRects().length)return;
 panel.classList.remove('gvs-panel-enter');void panel.offsetWidth;panel.classList.add('gvs-panel-enter');
 panel.addEventListener('animationend',()=>panel.classList.remove('gvs-panel-enter'),{once:true});
}

/* Batch06 — finite progression cue on the real selected hero, plus a
   map reveal that never changes camera coordinates or input geometry. */
let studioProgress=null;
function clearStudioProgress(){if(studioProgress){clearTimeout(studioProgress.timer);studioProgress.motion?.pause();studioProgress.sheenMotion?.pause();studioProgress.sheen?.remove();studioProgress.el.remove();studioProgress=null;}}
export function studioHeroProgress(card,label,levelUp=false,previousXp=null){
 if(!card?.isConnected||document.hidden||document.body.matches('.startup-mode,.battle-mode'))return;
 const anchor=card.querySelector('.hero-stat-exp')||card.querySelector('.p4-hero-portrait')||card.querySelector('.hero-title-row');
 if(!anchor?.getClientRects().length)return;
 clearStudioProgress();
 const r=anchor.getBoundingClientRect(),dock=document.querySelector('#primary-nav')?.getBoundingClientRect();
 if(r.top<0||r.top>=innerHeight||r.right<=0||r.left>=innerWidth)return;
 const safe=dock?.top>0&&dock.top<innerHeight?dock.top:innerHeight;
 if(r.top>=safe-30)return;
 const el=document.createElement('span');el.className='gvs-hero-progress';el.dataset.levelUp=String(levelUp);el.setAttribute('aria-hidden','true');el.textContent=label;
 Object.assign(el.style,{left:Math.max(8,Math.min(innerWidth-195,r.left+8))+'px',top:Math.max(8,Math.min(safe-38,r.top+5))+'px'});
 document.body.append(el);const row={el,motion:null,timer:0};studioProgress=row;
 if(allowed()){
   studioAccent(anchor,levelUp?'rare':'normal');
   // The progress element keeps its true value. Shine only across the
   // actual newly earned interval; no temporary false value or new XP.
   const bar=anchor.querySelector('progress')||card.querySelector('.hero-affinity progress');
   if(!levelUp&&bar?.isConnected&&bar.getClientRects().length&&Number.isFinite(previousXp)&&previousXp>=0&&bar.max>0&&bar.value>previousXp){
     const b=bar.getBoundingClientRect(),from=Math.min(1,previousXp/bar.max),to=Math.min(1,bar.value/bar.max);
     if(b.top>=0&&b.bottom<=safe&&b.left>=0&&b.right<=innerWidth&&b.width*(to-from)>=1){
       const sheen=document.createElement('span');sheen.className='gvs-xp-gain';sheen.setAttribute('aria-hidden','true');
       Object.assign(sheen.style,{left:(b.left+b.width*from)+'px',top:b.top+'px',width:b.width*(to-from)+'px',height:b.height+'px'});
       document.body.append(sheen);row.sheen=sheen;
       row.sheenMotion=anime({targets:sheen,scaleX:[0,1],opacity:[{value:.8,duration:170},{value:0,duration:500}],easing:'easeOutCubic',complete:()=>sheen.remove()});
     }
   }
   row.motion=anime({targets:el,translateY:[7,0],opacity:[.65,1],duration:250,easing:'easeOutCubic'});
 }
 row.timer=setTimeout(()=>{if(studioProgress===row){row.motion?.pause();row.sheenMotion?.pause();row.sheen?.remove();el.remove();studioProgress=null;}},levelUp?2500:1450);
}
export function studioMapReveal(){
 if(!allowed()||document.hidden||document.body.matches('.startup-mode,.battle-mode'))return;
 const map=document.querySelector('#scene .world-screen-panel');
 if(!map?.getClientRects().length)return;
 map.classList.remove('gvs-map-reveal');void map.offsetWidth;map.classList.add('gvs-map-reveal');
 map.addEventListener('animationend',()=>map.classList.remove('gvs-map-reveal'),{once:true});
}
