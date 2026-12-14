// PF05 — HERO01 visual feedback only. No gameplay, Save or combat dependency.
const NS='http://www.w3.org/2000/svg';
const profiles=Object.freeze({
 enhanceGear:{kind:'forge',hue:['#fff7ce','#ffcb68','#df713b'],ms:1700},
 starUpGear:{kind:'constellation',hue:['#fffdf0','#ffe497','#d99b56'],ms:2050},
 socketGearGem:{kind:'crystal-in',hue:['#e9ffff','#92edda','#519dc9'],ms:1650},
 removeGearGem:{kind:'crystal-out',hue:['#e9ffff','#b5dce8','#7094c9'],ms:1450},
 refineHero:{kind:'alchemy',hue:['#effff3','#90e9bf','#439a83'],ms:2100},
 startCultivation:{kind:'breath',hue:['#edfff5','#a1e1d7','#599fbe'],ms:1700},
 finishCultivation:{kind:'essence',hue:['#fff9e7','#cceca5','#83bda7'],ms:1900},
 cancelCultivation:{kind:'essence',hue:['#fff9e7','#cceca5','#83bda7'],ms:1500},
 learnCombatSkill:{kind:'script',hue:['#eaf7ff','#a8cee9','#657ec4'],ms:1750},
 upgradeCombatSkill:{kind:'script',hue:['#eaf7ff','#a8cee9','#657ec4'],ms:1550},
 advanceCombatSkill:{kind:'seal',hue:['#fff6e2','#ecc7ff','#a083d5'],ms:2050},
 upgradeTalent:{kind:'lotus',hue:['#fff5dc','#f4c9a1','#be8dcf'],ms:1800},
 allocatePotential:{kind:'essence',hue:['#f4ffef','#a5e4c0','#72a98d'],ms:1200},
 ascendHero:{kind:'ascension',hue:['#fffbe4','#ffd98b','#ca8e58'],ms:2300},
 deifyHero:{kind:'ascension',hue:['#fffdf0','#f7e0a8','#ce99e3'],ms:2300},
 rebirthHero:{kind:'lotus',hue:['#fff1f7','#e8b9eb','#8c86c7'],ms:2100},
 trainDivine:{kind:'seal',hue:['#fff7e2','#ffca89','#b384d5'],ms:1800},
 evolveArtifact:{kind:'seal',hue:['#f3f8ff','#a4d9f0','#9a79ce'],ms:2050},
 useMatrix:{kind:'matrix',hue:['#f2ffec','#9de4b7','#548f9d'],ms:1900},
 switchMatrix:{kind:'matrix',hue:['#efffff','#a9d8ef','#708abf'],ms:1350},
 claimHeroTitle:{kind:'award',hue:['#fffce9','#f4d38c','#b9894a'],ms:1850},
 setSourceTroops:{kind:'ranks',hue:['#edf6e4','#a9cc9c','#588c85'],ms:1250}
});
export const heroFxProfile=(action,ok=true)=>profiles[action]?(ok?profiles[action]:{kind:'dissipate',hue:['#e7e5df','#b1b9b5','#9f8175'],ms:1500}):null;
const svg=(tag,attrs={},parent)=>{const e=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));if(parent)parent.append(e);return e};
const path=(p,d,a={})=>svg('path',{d,fill:'none','stroke-linecap':'round','stroke-linejoin':'round',...a},p);
const circle=(p,cx,cy,r,a={})=>svg('circle',{cx,cy,r,...a},p);
const ellipse=(p,cx,cy,rx,ry,a={})=>svg('ellipse',{cx,cy,rx,ry,...a},p);
const group=(p,cls)=>svg('g',{class:'hfx-'+cls},p);
const polar=(r,a,cx=120,cy=90)=>[cx+r*Math.cos(a),cy+r*Math.sin(a)];
function polygon(p,n,r,angle,a={},cx=120,cy=90){return svg('polygon',{points:Array.from({length:n},(_,i)=>polar(r,angle+i*2*Math.PI/n,cx,cy).map(x=>x.toFixed(2)).join(',')).join(' '),...a},p)}
function star(p,x,y,r,a={}){return svg('polygon',{points:Array.from({length:10},(_,i)=>polar(i%2?r*.38:r,-Math.PI/2+i*Math.PI/5,x,y).map(x=>x.toFixed(2)).join(',')).join(' '),...a},p)}
let current=null,serial=0;
export function clearHeroUiFx(){if(current){clearTimeout(current.timer);current.layer.remove();current=null}}
function defs(s,id,colors){
 const [core,mid,edge]=colors,d=svg('defs',{},s);
 const rg=svg('radialGradient',{id:id+'halo'},d);
 [[0,core,.6],[.32,mid,.36],[.72,edge,.12],[1,edge,0]].forEach(([offset,color,opacity])=>svg('stop',{offset,'stop-color':color,'stop-opacity':opacity},rg));
 const lg=svg('linearGradient',{id:id+'ribbon',x1:'0%',y1:'100%',x2:'100%',y2:'0%'},d);
 [[0,edge,0],[.24,mid,.22],[.58,core,.88],[.76,mid,.42],[1,edge,0]].forEach(([offset,color,opacity])=>svg('stop',{offset,'stop-color':color,'stop-opacity':opacity},lg));
 const beam=svg('linearGradient',{id:id+'beam',x1:'0%',y1:'100%',x2:'0%',y2:'0%'},d);
 [[0,mid,0],[.22,mid,.4],[.65,core,.65],[1,core,0]].forEach(([offset,color,opacity])=>svg('stop',{offset,'stop-color':color,'stop-opacity':opacity},beam));
 return {core,mid,edge,halo:'url(#'+id+'halo)',ribbon:'url(#'+id+'ribbon)',beam:'url(#'+id+'beam)'};
}
function ring(p,c,rx=76,ry=36,cy=105){ellipse(p,120,cy,rx,ry,{fill:'none',stroke:c.mid,'stroke-width':1.7,opacity:.7});ellipse(p,120,cy,rx-6,Math.max(3,ry-4),{fill:'none',stroke:c.core,'stroke-width':.7,opacity:.65,'stroke-dasharray':'12 5 2 5'})}
function motes(p,c,n,mode='out'){
 for(let i=0;i<n;i++){const a=(i/n)*Math.PI*2+.35,r=mode==='rise'?22+(i%4)*10:35+(i%4)*9,x=120+Math.cos(a)*r,y=95+Math.sin(a)*r*.58;
  const g=group(p,'mote');g.style.setProperty('--dx',((mode==='in'?-1:1)*Math.cos(a)*45).toFixed(1)+'px');g.style.setProperty('--dy',(mode==='rise'?-55-(i%4)*9:(mode==='in'?-1:1)*Math.sin(a)*29).toFixed(1)+'px');g.style.setProperty('--delay',i*28+'ms');
  if(i%4===0)star(g,x,y,3.8,{fill:c.core,opacity:.95});else circle(g,x,y,1.3+i%3*.45,{fill:i%2?c.mid:c.core});
 }
}
function ribbon(p,d,c,width=12){path(p,d,{stroke:c.ribbon,'stroke-width':width});path(p,d,{stroke:c.mid,'stroke-width':2.1,opacity:.7});path(p,d,{stroke:c.core,'stroke-width':.8,opacity:.92})}
function scene(s,kind,c){
 const halo=group(s,'halo');ellipse(halo,120,90,105,75,{fill:c.halo});
 const prep=group(s,'prep'),impact=group(s,'impact'),trail=group(s,'trail'),end=group(s,'end');
 switch(kind){
 case 'forge':
  ring(prep,c,78,23,121);
  ribbon(prep,'M42 31 Q106 44 121 102',c,15);ribbon(prep,'M189 22 Q144 53 121 102',c,8);
  path(impact,'M111 113 L124 85 141 104 128 106 125 131 Z',{fill:c.core,stroke:c.mid,'stroke-width':1.3});
  for(let i=0;i<7;i++){const a=-Math.PI+i*Math.PI/6,[x,y]=polar(77,a,122,107);path(trail,'M122 107 L'+x.toFixed(1)+' '+y.toFixed(1),{stroke:c.ribbon,'stroke-width':3+(i%2)*2})}
  ellipse(end,120,109,63,18,{fill:'none',stroke:c.mid,'stroke-width':2});motes(trail,c,14,'rise');break;
 case 'constellation':
  ring(prep,c,77,41,92);ring(prep,c,56,29,92);
  for(let i=0;i<5;i++){const [x,y]=polar(67,-Math.PI/2+i*2*Math.PI/5);star(prep,x,y,8,{fill:c.mid,stroke:c.core,'stroke-width':.8});path(prep,'M120 90 L'+x.toFixed(1)+' '+y.toFixed(1),{stroke:c.ribbon,'stroke-width':2})}
  star(impact,120,90,31,{fill:c.mid,stroke:c.core,'stroke-width':2});star(impact,120,90,15,{fill:c.core});
  for(let i=0;i<8;i++){const [x,y]=polar(81,i*Math.PI/4);path(trail,'M120 90 L'+x.toFixed(1)+' '+y.toFixed(1),{stroke:c.ribbon,'stroke-width':3})}
  ring(end,c,90,48,90);motes(trail,c,12);break;
 case 'crystal-in':case 'crystal-out':{
  ring(prep,c,53,23,114);polygon(prep,6,57,Math.PI/6,{fill:'none',stroke:c.mid,'stroke-width':1,opacity:.65});
  const jewel=group(impact,kind==='crystal-in'?'jewel-in':'jewel-out');
  polygon(jewel,4,33,0,{fill:c.beam,stroke:c.core,'stroke-width':2});path(jewel,'M87 90 L120 70 153 90 120 108 Z M120 57 V123',{stroke:c.mid,'stroke-width':1.3});
  ribbon(trail,'M58 52 Q125 5 178 63 Q191 113 120 114',c,9);
  ring(end,c,66,30,109);motes(trail,c,9,kind==='crystal-in'?'in':'out');break;}
 case 'alchemy':
  ring(prep,c,74,24,125);
  path(prep,'M76 108 Q83 139 120 143 Q157 139 164 108 M85 142 H155 M101 96 H139',{stroke:c.mid,'stroke-width':3,opacity:.8});
  ellipse(prep,120,108,44,13,{fill:c.halo,stroke:c.core,'stroke-width':1.4});
  ribbon(impact,'M103 113 C73 83 164 96 126 62 S96 30 130 12',c,16);
  ribbon(impact,'M134 115 C168 89 80 70 118 40',c,9);
  circle(end,120,72,11,{fill:c.halo,stroke:c.core,'stroke-width':1.2});motes(trail,c,17,'rise');break;
 case 'breath':case 'essence':
  ring(prep,c,83,32,112);ring(prep,c,60,25,112);
  ribbon(impact,'M49 108 C42 64 115 49 162 68 C204 92 167 130 118 113 C75 96 95 57 136 45',c,11);
  if(kind==='essence'){for(let i=0;i<3;i++)ribbon(trail,'M'+(95+i*25)+' 120 Q'+(89+i*22)+' 70 120 '+(24+i*8),c,7);motes(trail,c,13,'rise')}
  else{ellipse(trail,120,99,48,29,{fill:'none',stroke:c.ribbon,'stroke-width':5});motes(trail,c,10,'in')}
  ring(end,c,90,34,112);break;
 case 'script':
  path(prep,'M58 49 Q81 32 120 55 Q159 32 182 49 V122 Q159 104 120 132 Q81 104 58 122 Z M120 55 V132',{fill:c.beam,stroke:c.mid,'stroke-width':2});
  for(let i=0;i<4;i++){path(prep,'M70 '+(60+i*12)+' Q92 '+(51+i*12)+' 108 '+(68+i*12),{stroke:c.core,'stroke-width':1.2,opacity:.7});path(prep,'M132 '+(68+i*12)+' Q155 '+(51+i*12)+' 170 '+(60+i*12),{stroke:c.core,'stroke-width':1.2,opacity:.7})}
  ribbon(impact,'M37 122 Q112 80 201 37',c,13);ribbon(trail,'M45 137 Q134 109 190 54',c,6);
  polygon(end,4,31,Math.PI/4,{fill:'none',stroke:c.core,'stroke-width':1.4});motes(trail,c,10,'rise');break;
 case 'lotus':case 'ascension':
  ring(prep,c,84,28,126);
  for(let i=0;i<7;i++){const g=svg('g',{transform:'rotate('+((i-3)*22)+' 120 128)'},prep);path(g,'M120 128 C89 106 98 68 120 46 C142 68 151 106 120 128 Z',{fill:c.beam,stroke:c.mid,'stroke-width':1.3})}
  if(kind==='ascension'){path(impact,'M100 134 Q92 82 110 8 L130 8 Q148 82 140 134 Z',{fill:c.beam});path(impact,'M120 137 V8',{stroke:c.ribbon,'stroke-width':7});ribbon(trail,'M55 125 C68 70 162 109 179 36',c,13)}
  else{polygon(impact,6,36,Math.PI/6,{fill:c.beam,stroke:c.core,'stroke-width':1.5});motes(trail,c,12,'rise')}
  ring(end,c,93,33,125);motes(trail,c,14,'rise');break;
 case 'matrix':case 'seal':
  circle(prep,120,90,61,{fill:'none',stroke:c.mid,'stroke-width':1.4});circle(prep,120,90,55,{fill:'none',stroke:c.core,'stroke-width':.8,'stroke-dasharray':'8 7'});
  polygon(prep,kind==='matrix'?8:6,51,-Math.PI/2,{fill:'none',stroke:c.mid,'stroke-width':1.5});polygon(prep,4,43,0,{fill:'none',stroke:c.core,'stroke-width':1});
  for(let i=0;i<8;i++){const [x,y]=polar(61,i*Math.PI/4);circle(prep,x,y,3,{fill:c.core});path(prep,'M120 90 L'+x.toFixed(1)+' '+y.toFixed(1),{stroke:c.ribbon,'stroke-width':1.8})}
  polygon(impact,4,27,0,{fill:c.beam,stroke:c.core,'stroke-width':2});circle(impact,120,90,10,{fill:c.core});
  circle(end,120,90,77,{fill:'none',stroke:c.mid,'stroke-width':2});motes(trail,c,12);break;
 case 'award':
  ribbon(prep,'M52 124 Q23 63 92 34',c,9);ribbon(prep,'M188 124 Q217 63 148 34',c,9);
  path(impact,'M98 100 L88 153 120 139 152 153 142 100 Z',{fill:c.beam,stroke:c.mid,'stroke-width':2});circle(impact,120,78,39,{fill:c.halo,stroke:c.mid,'stroke-width':2});star(impact,120,78,24,{fill:c.mid,stroke:c.core,'stroke-width':1.6});motes(trail,c,12,'rise');break;
 case 'ranks':
  for(let j=0;j<3;j++)for(let i=0;i<5;i++){const x=57+i*31,y=54+j*25;path(prep,'M'+x+' '+y+' l8 -8 8 8 -8 8 Z',{fill:c.beam,stroke:c.mid,'stroke-width':1.5})}
  for(let i=0;i<3;i++){const y=55+i*26;path(impact,'M32 '+y+' H195 l-13 -10 m13 10 l-13 10',{stroke:c.ribbon,'stroke-width':5})}motes(trail,c,7);break;
 case 'dissipate':
  ring(prep,c,62,25,108);path(impact,'M97 64 L108 82 103 94 128 110 139 124 M142 62 L128 84 131 96',{stroke:c.mid,'stroke-width':1.5});
  ribbon(trail,'M101 113 Q76 87 109 64 Q131 48 113 23',c,9);motes(trail,c,10,'rise');break;
 }
}
export function playHeroUiFx(anchor,action,ok=true){
 const profile=heroFxProfile(action,ok);
 if(!profile||!anchor?.isConnected||!anchor.closest('.hero01-studio')||document.body.classList.contains('effects-off')||document.body.classList.contains('reduce-motion')||matchMedia('(prefers-reduced-motion: reduce)').matches)return null;
 const r=anchor.getBoundingClientRect();if(r.width<=0||r.height<=0||r.bottom<0||r.top>innerHeight)return null;
 clearHeroUiFx();const layer=document.createElement('div');layer.className='h01-premium-fx';layer.dataset.h01FxAction=action;layer.dataset.h01FxKind=profile.kind;layer.dataset.h01FxResult=ok?'success':'unchanged';layer.dataset.h01FxDuration=String(profile.ms);layer.setAttribute('aria-hidden','true');
 // Refinement item art is compact; keep the dissipating ribbon near the art, not the probability or action text.
 const compactAlchemy=!!anchor.closest('.h01-ga-alchemy-stand,.h01-ux-refine-head');
 const roomVisual=anchor.classList.contains('h01-room-visual');
 const width=compactAlchemy?Math.min(92,Math.max(68,r.width*1.55)):roomVisual?Math.min(140,r.width):Math.min(252,Math.max(160,r.width*.76)),height=width*.75;
 const cx=r.left+(compactAlchemy||roomVisual?r.width/2:Math.min(r.width/2,110)),cy=r.top+(compactAlchemy||roomVisual?r.height/2:Math.min(r.height/2,62));
 layer.style.setProperty('--hfx-ms',profile.ms+'ms');layer.style.width=width+'px';layer.style.height=height+'px';layer.style.left=Math.max(0,Math.min(innerWidth-width,cx-width/2))+'px';layer.style.top=Math.max(0,Math.min(innerHeight-height,cy-height/2))+'px';
 const s=svg('svg',{viewBox:'0 0 240 180',width:'100%',height:'100%',fill:'none'},layer);scene(s,profile.kind,defs(s,'hfx'+(++serial),profile.hue));document.body.append(layer);
 const timer=setTimeout(()=>{if(current?.layer===layer)clearHeroUiFx();else layer.remove()},profile.ms+50);current={layer,timer};return layer;
}
