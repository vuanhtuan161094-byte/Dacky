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
  const previous=pill.querySelector('.gvs-hud-delta');if(previous){anime.remove(previous);previous.remove();}
  const value=pill.querySelector('.resource-value');if(!value||!allowed())continue;
  anime.remove(value);value.style.removeProperty('opacity');
  anime({targets:value,opacity:[.65,1],duration:260,easing:'easeOutCubic',complete:()=>value.style.removeProperty('opacity')});
  const cue=document.createElement('span');cue.className='gvs-hud-delta';cue.dataset.gain=String(delta>0);cue.setAttribute('aria-hidden','true');
  cue.textContent=(delta>0?'+':'−')+Math.abs(delta).toLocaleString('vi-VN');pill.append(cue);
  anime({targets:cue,translateY:[4,-12],opacity:[{value:1,duration:100},{value:1,duration:300},{value:0,duration:350}],duration:750,easing:'easeOutCubic',complete:()=>cue.remove()});
  if(delta>0&&!gain)gain=pill;
 }
 if(gain&&allowed())cityStudioCue(gain,'jade');
}
