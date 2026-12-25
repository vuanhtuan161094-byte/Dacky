// Dacky ENERGY R1. Material direction from TongMonBaDao PR72, 2026-12-07.
// New WebGL port of the documented luminous material principles, not recovered
// byte-identical December shaders. No combat mutation, fake projectile or status.
// One shared 384x192 surface: MIX body in left half, local ADD emission in right.
import {artifactEnergyProfile,ARTIFACT_FORMS,ARTIFACT_PALETTES,ARTIFACT_MOTIONS} from './artifact-energy-profiles.js';
import {ARTIFACT_FIELD_GLSL} from './artifact-energy-material.js';
const CELL=192;
const VERT=`attribute vec2 aPos;
void main(){gl_Position=vec4(aPos,0.0,1.0);}`;
const FRAG=`precision mediump float;
uniform float uPhase;
uniform float uKind;
uniform float uSeed;
uniform float uPower;
float gauss(float x,float w){float v=x/max(w,0.002);return exp(-v*v);}
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*4375.8545);}
float ns(vec2 p){
 vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);
 return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
}
float fbm(vec2 p){return .61*ns(p)+.27*ns(p*2.04+7.1)+.12*ns(p*4.17-3.9);}
${ARTIFACT_FIELD_GLSL}
void main(){
 float t=uPhase;
 float emission=step(192.0,gl_FragCoord.x);
 vec2 uv=vec2(mod(gl_FragCoord.x,192.0),gl_FragCoord.y)/192.0;
 vec2 p=(uv-.5)*2.0;
 float a=smoothstep(0.,.14,t)*(1.-smoothstep(.65,1.,t));
 float release=smoothstep(.16,.43,t),motion=t*5.;
 float noise=fbm(p*7.+vec2(-motion,uSeed));
 float core=0.,body=0.,halo=0.,trail=0.,spark=0.;
 vec3 pigment=vec3(.76,.26,.035),edge=vec3(1.,.67,.16),white=vec3(1.,.97,.83);
 if(uKind<.5){
  // Kim quang: hot small nucleus and living golden energy body, not a solid orb.
  float x=p.x-.25*release,y=p.y;
  float r=length(vec2(x,y)*vec2(1.0,1.12)),rad=.13+.15*release;
  float d=r+(.5-noise)*.055;
  core=gauss(r,rad*.32);body=gauss(d,rad*.85)*(.65+.35*noise);
  halo=gauss(r,rad*2.2);
  float q=clamp((x+.86)/.92,0.,1.);
  float axis=.10*sin(x*9.+motion+uSeed)*(1.-q);
  trail=gauss(y-axis,.024+.085*q)*smoothstep(-.86,-.58,x)*(1.-smoothstep(-.1,.16,x))*(.30+.7*fbm(vec2(x*10.-motion,y*15.)));
 }else if(uKind<1.5){
  // LightCore2D-inspired tapered sword light, three Gaussian envelopes and
  // moving filaments in the wake. No opaque polygon or steel blade texture.
  pigment=vec3(.025,.32,.72);edge=vec3(.12,.83,1.);white=vec3(.9,1.,1.);
  float x=(p.x+.9)/1.8;
  float span=smoothstep(.02,.16,x)*(1.-smoothstep(.88,.98,x));
  float taper=pow(max(0.,sin(3.14159*clamp(x,0.,1.))),.83);
  float width=(.012+.105*taper)*(1.-.78*smoothstep(.65,.98,x))*(.6+.4*release);
  float axis=.027*sin(9.6*x-6.4*t+uSeed)*(1.-smoothstep(.55,.92,x));
  float d=abs(p.y-axis),point=gauss(x-.88,.035)*gauss(p.y-axis,.04);
  body=gauss(d,width*1.25+.012)*span;
  core=gauss(d,width*.23+.006)*span+point*.7;
  halo=gauss(d,width*3.1+.026)*span;
  float w1=.13*sin(8.7*x+motion+uSeed),w2=-.105*sin(10.1*x+motion*.8+uSeed+1.5);
  trail=(gauss(p.y-w1,.039)*.55+gauss(p.y-w2,.024)*.35)*smoothstep(.025,.12,x)*(1.-smoothstep(.48,.83,x))*(.55+.45*noise);
 }else if(uKind<2.5){
  // Xich diem: advected noise and a tapered flame envelope; flow remains local.
  pigment=vec3(.77,.055,.016);edge=vec3(1.,.37,.035);white=vec3(1.,.93,.64);
  float x=p.x-.25*release,y=p.y;
  float w=.07+.23*smoothstep(-.76,.13,x);
  float axis=.11*sin(x*7.+motion+uSeed)*(1.-smoothstep(-.3,.18,x));
  float envelope=smoothstep(-.86,-.54,x)*(1.-smoothstep(.23,.48,x));
  float d=abs(y-axis)+(.5-noise)*.075;
  body=gauss(d,w)*envelope*(.38+.62*noise);
  core=gauss(y-axis,w*.27)*gauss(x-.18,.25);
  halo=gauss(d,w*2.3)*envelope;
  trail=gauss(y-axis,w*.72)*envelope*fbm(vec2(x*16.-motion*2.,y*9.+uSeed));
 }else if(uKind<3.5){
  // Tu dien: branching filaments on an energy sphere, continuous light falloff.
  pigment=vec3(.20,.065,.68);edge=vec3(.55,.44,1.);white=vec3(.97,.96,1.);
  vec2 q=p-vec2(.12*release,0.);
  float r=length(q),angle=atan(q.y,q.x),rad=.23+.10*release;
  float distort=.025*sin(angle*7.+motion*2.)+.035*(noise-.5);
  float shell=gauss(r-rad-distort,.045);
  float filament=0.;
  for(int i=0;i<5;i++){
   float k=float(i),b=angle-k*1.256637-motion*.31;
   float lane=sin(b*2.+r*21.+2.1*ns(vec2(r*8.,k+motion)));
   filament+=gauss(lane,.18)*smoothstep(.06,.13,r)*(1.-smoothstep(rad+.04,.74,r))*.37;
  }
  core=gauss(r,.09+.02*release)+shell*.34+filament*.42;
  body=gauss(r,rad)*(.35+.65*noise)+shell*.58+filament*.38;
  halo=gauss(r,.49)+filament*.35;
  trail=gauss(q.y+.11*sin(q.x*12.+motion),.045)*smoothstep(-.85,-.59,q.x)*(1.-smoothstep(-.18,.1,q.x))*.44;
 }else if(uKind<4.5){
  // Recorded physical contact: short incandescent shear, never a giant star.
  float z=p.x,y=p.y+.48*z-.05*sin(z*4.5+3.4*t);
  float reach=mix(-.78,.92,smoothstep(.04,.37,t));
  float span=smoothstep(-.9,-.68,z)*(1.-smoothstep(reach-.16,reach+.07,z));
  float cut=gauss(y,.019)*span,edgeCut=gauss(y,.055)*span;
  float nexus=gauss(z-.08,.17)*gauss(p.y+.04,.11);
  float second=gauss(p.y-.35*z-.18-.05*sin(z*4.-t*4.),.034)*smoothstep(-.55,-.27,z)*(1.-smoothstep(.48,.76,z))*smoothstep(.26,.40,t)*(1.-smoothstep(.55,.9,t));
  core=cut*.95+nexus*.75;body=edgeCut*.9+second*.55;
  halo=gauss(y,.15)*span+nexus*.4;
  trail=second*.45;
  a=smoothstep(0.,.16,t)*(1.-smoothstep(.43,.90,t));
 }else{
  // ID-specific artifact form. Shape is held in a continuous energy field;
  // kinetic direction follows the actual family, while the cast stays local.
  pigment=uPigment;edge=uEdge;white=uWhite;
  float unfold=smoothstep(.06,.38,t),retreat=smoothstep(.55,1.,t);
  float swell=.56+.44*unfold;
  // empower rises; guard encloses; restore rises/inflows; pressure compresses;
  // seal folds inward. No geometry here changes gameplay or spawns an event.
  float motionMode=uMode;
  vec2 q=p;
  if(motionMode<.5){q.y-=.15*unfold;}
  else if(motionMode<1.5){swell=.66+.37*unfold;q.y+=.07;}
  else if(motionMode<2.5){q.y-=.20*unfold;swell=.62+.30*unfold;}
  else if(motionMode<3.5){swell=.82+.18*unfold-.18*retreat;q.x-=.10*unfold;}
  else{swell=.95-.20*retreat;q.y+=.03;}
  q/=max(swell,.5);
  float d=fieldShape(q,uCount,t);
  float flow=fbm(q*9.+vec2(-motion*1.3,uSeed+motion*.42));
  float wave=.60+.40*sin(q.x*11.+q.y*8.-motion*2.+uSeed+flow*2.);
  float erosion=(1.-smoothstep(.62,1.,t))*max(.0,flow-.16);
  float dw=d+.018*(.5-flow);
  float membrane=gauss(dw,.072),rim=gauss(dw,.032);
  float focus=gauss(length(q-vec2(.09*sin(motion),.12)),.20);
  body=(membrane*.75+gauss(dw,.14)*.26)*(.60+.4*flow);
  core=rim*(.38+.62*wave)*(.65+.35*unfold)+focus*.17;
  halo=gauss(dw,.18)*(.54+.46*erosion);
  trail=gauss(dw-.035,.045)*(.28+.72*flow)*smoothstep(.06,.50,t);
  // Spectrum is five evolving luminous channels, not a recolored identical object.
  if(length(uEdge-vec3(.95,.80,.35))<.012){
   vec3 rgb=.55+.45*cos(vec3(0.,2.094,4.188)+atan(q.y,q.x)*2.+motion*.4);
   edge=mix(edge,rgb,.58);pigment=mix(pigment,rgb*.54,.45);
  }
 }
 // Fine transient filaments, not a second impact or a screen-wide flash.
 float n=ns(p*24.+vec2(-motion*3.,uSeed)),gate=smoothstep(.2,.4,t)*(1.-smoothstep(.65,.95,t));
 spark=smoothstep(.88,.98,n)*clamp(halo+trail,0.,1.)*.22*gate;
 float border=smoothstep(0.,.10,min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y)));
 float strength=a*border*uPower;
 float ba=clamp((body*.60+halo*.13+trail*.32)*strength,0.,.86);
 vec3 bc=mix(pigment,edge,clamp(body*.8+trail*.5,0.,1.));
 float ea=clamp((core*.78+body*.13+halo*.12+trail*.17+spark)*strength,0.,.86);
 vec3 ec=mix(edge,white,clamp(core*.95+spark,0.,1.));
 // Straight alpha output. Canvas draws the body with MIX and the core with ADD.
 gl_FragColor=emission<.5?vec4(bc,ba):vec4(ec,ea);
}`;
const KINDS=Object.freeze({'energy-gold':0,'energy-sword':1,'energy-fire':2,'energy-lightning':3,'energy-contact':4});
export const ENERGY_EFFECT_NAMES=Object.freeze(Object.keys(KINDS));
const PALETTES=Object.freeze({"gold":[[0.76,0.26,0.035],[1,0.67,0.16],[1,0.97,0.83]],"crimson":[[0.62,0.025,0.075],[1,0.2,0.36],[1,0.89,0.92]],"fire":[[0.77,0.055,0.016],[1,0.37,0.035],[1,0.93,0.64]],"earth":[[0.45,0.22,0.075],[0.94,0.58,0.24],[1,0.94,0.76]],"yin":[[0.22,0.18,0.37],[0.75,0.85,0.98],[1,0.98,1]],"violet":[[0.26,0.055,0.59],[0.73,0.38,1],[0.98,0.92,1]],"ice":[[0.045,0.38,0.76],[0.47,0.89,1],[0.95,1,1]],"wind":[[0.015,0.44,0.34],[0.22,1,0.82],[0.91,1,0.96]],"jade":[[0.02,0.38,0.15],[0.22,0.9,0.47],[0.92,1,0.81]],"water":[[0.02,0.21,0.66],[0.12,0.7,1],[0.85,0.98,1]],"poison":[[0.25,0.4,0.03],[0.65,0.94,0.12],[0.97,1,0.73]],"lightning":[[0.2,0.065,0.68],[0.55,0.44,1],[0.97,0.96,1]],"spectrum":[[0.6,0.3,0.18],[0.95,0.8,0.35],[1,0.97,0.86]],"rose":[[0.6,0.055,0.23],[1,0.41,0.65],[1,0.92,0.96]]});
export function artifactEnergyCue(step){
 const e=step?.event;
 if(e?.type!=='artifactCast'||(e.side!==0&&e.side!==1))return null;
 const profile=artifactEnergyProfile(e.artifactId);
 if(!profile)return null;
 return {name:'artifact-'+profile.id,artifactId:profile.id,profile,side:e.side,
  flip:e.side===1,scale:profile.mode==='guard'?1.02:profile.mode==='seal'?1.04:1.08,cast:true};
}
export function energyBattleFx(step){
 const e=step?.event;if(!e)return null;
 const valid=s=>s===0||s===1;
 if(['hpDamage','pursuit','strikeLoss'].includes(e.type)){
  const side=e.type==='strikeLoss'?e.side:e.targetSide,amount=Number(e.type==='strikeLoss'?e.actual:e.amount);
  if(!valid(side)||!(amount>0))return null;
  const over=Number(e.rawDamage)>amount;
  return {name:'energy-contact',side,flip:e.side===1&&e.type!=='strikeLoss'||e.type==='strikeLoss'&&side===0,scale:over?1.32:e.critical===true?1.12:.80,cast:false};
 }
 if(e.type!=='artifactCast'||!valid(e.side))return null;
 return artifactEnergyCue(step);
}
let shared=null,blocked=false;
function setup(){
 if(shared)return shared;if(blocked||typeof document==='undefined')return null;
 try{
  const canvas=document.createElement('canvas');canvas.width=CELL*2;canvas.height=CELL;
  const gl=canvas.getContext('webgl',{alpha:true,premultipliedAlpha:false,preserveDrawingBuffer:true,antialias:false,depth:false,stencil:false});
  if(!gl)throw Error('WebGL unavailable');
  const compile=(type,source)=>{const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s;};
  const vs=compile(gl.VERTEX_SHADER,VERT),fs=compile(gl.FRAGMENT_SHADER,FRAG),program=gl.createProgram();
  gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);gl.deleteShader(vs);gl.deleteShader(fs);
  const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
  const pos=gl.getAttribLocation(program,'aPos');gl.enableVertexAttribArray(pos);gl.vertexAttribPointer(pos,2,gl.FLOAT,false,0,0);
  const u=Object.fromEntries(['uPhase','uKind','uSeed','uPower','uForm','uCount','uMode','uPigment','uEdge','uWhite'].map(n=>[n,gl.getUniformLocation(program,n)]));
  gl.viewport(0,0,CELL*2,CELL);gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);
  shared={gl,canvas,u};return shared;
 }catch(err){blocked=true;console.warn('Dacky ENERGY R1 fallback:',String(err));return null;}
}
export function paintEnergyFx(ctx,step,W,H){
 const cue=energyBattleFx(step);if(!cue)return null;
 const g=setup();if(!g||g.gl.isContextLost())return null;
 const {gl,canvas,u}=g,p=Math.max(0,Math.min(.999999,step.elapsed/step.duration));
 const profile=cue.profile;
 gl.uniform1f(u.uPhase,p);gl.uniform1f(u.uKind,profile?5:KINDS[cue.name]);gl.uniform1f(u.uSeed,(Number(step.signature)||Number(cue.artifactId)||17)%101/13);gl.uniform1f(u.uPower,profile?(step.atlasPrimary?.56:.80):1);
 if(profile){
  const pal=PALETTES[profile.palette]||PALETTES.gold;
  gl.uniform1f(u.uForm,ARTIFACT_FORMS.indexOf(profile.form));gl.uniform1f(u.uCount,profile.count);
  gl.uniform1f(u.uMode,ARTIFACT_MOTIONS.indexOf(profile.mode));
  gl.uniform3fv(u.uPigment,pal[0]);gl.uniform3fv(u.uEdge,pal[1]);gl.uniform3fv(u.uWhite,pal[2]);
 }
 gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
 const size=(profile?Math.min(W*.19,H*.45)*(step.atlasPrimary?.76:1):Math.min(W*.28,H*.70))*cue.scale,x=step.anchor?.x??W*(cue.side===0?.31:.69),y=step.anchor?step.anchor.y-46:H*(cue.cast?.49:.61);
 const dw=size,dh=size;
 ctx.save();ctx.translate(x,y);if(cue.flip)ctx.scale(-1,1);
 ctx.globalCompositeOperation='source-over';ctx.drawImage(canvas,0,0,CELL,CELL,-dw/2,-dh/2,dw,dh);
 ctx.globalCompositeOperation='lighter';ctx.globalAlpha=profile?(step.atlasPrimary?.45:.62):.76;ctx.drawImage(canvas,CELL,0,CELL,CELL,-dw/2,-dh/2,dw,dh);
 ctx.restore();return cue.name;
}
