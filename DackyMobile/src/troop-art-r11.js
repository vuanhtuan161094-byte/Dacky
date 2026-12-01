// R11 original vector miniature art. Each pose is authored as a complete cel,
// rasterized once by the browser and drawn from a sprite atlas. No external assets.
const W=192,H=192,F=8;
const cache=new Map();
const P=(d,fill,stroke='#232a29',sw=1.5)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+sw+'" stroke-linejoin="round" stroke-linecap="round"/>';
const E=(cx,cy,rx,ry,fill,stroke='none',sw=1)=>'<ellipse cx="'+cx+'" cy="'+cy+'" rx="'+rx+'" ry="'+ry+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+sw+'"/>';
const G=(body,x=0,y=0,angle=0)=>'<g transform="translate('+x+' '+y+') rotate('+angle+')">'+body+'</g>';
const R=(x,y,w,h,r,fill,stroke='#30302d',sw=1)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+sw+'"/>';
const L=(d,stroke,sw=1)=>P(d,'none',stroke,sw);
const defs=side=>'<defs>'+
 '<linearGradient id="steel" x1="0" y1="0" x2=".8" y2="1"><stop stop-color="#eff0e6"/><stop offset=".24" stop-color="#a8b5b1"/><stop offset=".5" stop-color="#54666b"/><stop offset=".77" stop-color="#263b42"/><stop offset="1" stop-color="#758a88"/></linearGradient>'+
 '<linearGradient id="dark" x1="0" x2=".8" y1="0" y2="1"><stop stop-color="#748079"/><stop offset=".42" stop-color="#354746"/><stop offset="1" stop-color="#182a2e"/></linearGradient>'+
 '<linearGradient id="gold" x1="0" y1="0" x2=".7" y2="1"><stop stop-color="#fff0b1"/><stop offset=".33" stop-color="#d9b873"/><stop offset=".68" stop-color="#947143"/><stop offset="1" stop-color="#e3c68c"/></linearGradient>'+
 '<linearGradient id="cloth" x1="0" y1="0" x2="1" y2="1"><stop stop-color="'+(side?'#e09164':'#90b7bb')+'"/><stop offset=".45" stop-color="'+(side?'#9b4738':'#3f7384')+'"/><stop offset="1" stop-color="'+(side?'#592c2c':'#233f53')+'"/></linearGradient>'+
 '<linearGradient id="skin" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#f5d4aa"/><stop offset=".45" stop-color="#cc9a75"/><stop offset="1" stop-color="#845642"/></linearGradient>'+
 '<linearGradient id="horse" x1="0" y1="0" x2=".3" y2="1"><stop stop-color="#bc9668"/><stop offset=".25" stop-color="#936541"/><stop offset=".66" stop-color="#60442e"/><stop offset="1" stop-color="#392e28"/></linearGradient>'+
 '<linearGradient id="horseFar" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#7c6249"/><stop offset="1" stop-color="#342b26"/></linearGradient>'+
 '<linearGradient id="mane" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#574332"/><stop offset=".5" stop-color="#292a26"/><stop offset="1" stop-color="#141e20"/></linearGradient>'+
 '</defs>';
const steel='url(#steel)',dark='url(#dark)',gold='url(#gold)',cloth='url(#cloth)',skin='url(#skin)',horse='url(#horse)',mane='url(#mane)';
function boot(upper,lower,far=false){
 const col=far?'#344343':dark;
 return P('M-8 -4 Q-13 8 -9 19 L-6 34 L7 36 L11 19 L10 1Z',col)+
 G(P('M-7 -2 L8 -3 L10 20 L8 29 L17 33 Q20 37 15 40 L-10 40 Q-13 36 -9 30 L-8 14Z',far?'#303b38':steel)+
 P('M-9 29 L9 28 L17 33 L18 37 L-9 37Z','#303432')+
 L('M-5 5 L-3 22 M4 4 L6 21','#c3bfb0',1.2)+
 L('M-8 9 L9 9 M-8 16 L9 16','#343f42',1),0,28,lower);
}
function torso(){
 let s=P('M-27 -6 Q-38 16 -34 41 L-25 65 L-11 56 L-8 9Z',cloth)+
 L('M-30 10 Q-28 33 -22 48','#c3a375',1.4)+
 P('M-17 0 Q-8 -8 6 -7 L20 -1 L26 18 L19 46 L-19 49 L-26 21Z',dark, '#252d2d',2)+
 P('M-20 2 L-10 -5 L11 -5 L22 4 L19 20 Q0 29 -19 20Z',steel)+
 P('M-18 19 Q2 25 20 17 L16 42 L-17 43Z',dark)+
 P('M-14 21 L-10 39 L12 39 L17 21 L2 26Z',steel)+
 P('M-20 -1 L-16 7 L17 6 L22 0 L16 -8 L-14 -8Z',gold)+
 L('M-17 10 L-15 18 M17 9 L14 18','#e9d6aa',1.5)+
 P('M-20 38 L21 36 L21 45 L-21 47Z','#654a35')+
 R(-6,36,13,11,2,gold)+E(.5,41.5,2.4,2.4,'#4e6c6c','#bda472');
 for(let r=0;r<3;r++)for(let c=0;c<5;c++){const x=-14+c*6+(r%2)*2,y=22+r*5;s+=P('M'+x+' '+y+' l5 -1 l1 5 l-3 2 l-3 -2Z',r%2?'#71817d':'#55696b','#394e50',.6);}
 for(let k=0;k<4;k++){const x=-21+k*11;s+=P('M'+x+' 47 l10 -1 l3 13 l-10 5Z',steel,'#343e3d',1)+L('M'+(x+2)+' 50 l7 -1', '#ead6a2',1);}
 return s;
}
function head(){
 return P('M-11 -8 Q-15 -17 -7 -23 Q4 -27 13 -18 L15 -5 L9 11 L-3 13 L-11 5Z',skin,'#3d3831',1.3)+
 P('M6 3 L11 8 L7 11 L0 10Z','#795440','none')+
 P('M8 -7 L14 -5 L16 0 L12 2 L8 1Z',skin,'#87644d',.7)+
 L('M7 -6 L11 -7','#352c28',1.5)+E(10,-5,1.15,.8,'#252c2a')+
 P('M-15 -18 Q-14 -31 0 -34 Q13 -34 18 -23 L19 -15 L-16 -12Z',steel,'#283a3c',1.8)+
 P('M-16 -16 Q0 -21 19 -17 L17 -11 Q0 -13 -14 -8Z',gold,'#5c503d',1)+
 P('M-15 -17 L-15 2 L-8 8 L-7 -10Z',dark)+
 P('M0 -33 L5 -44 L10 -39 L8 -32Z',gold)+
 P('M4 -42 Q-9 -53 -23 -48 Q-10 -45 -15 -37 Q-6 -34 8 -39Z',cloth,'#463b39',1.2)+
 L('M-9 -27 Q0 -31 9 -26','#e9e7d7',1.7)+L('M0 -31 L3 -20','#d0b479',1.4)+
 E(-9,-12,1.7,1.7,gold);
}
function arm(angle,far=false){
 return G(P('M-10 -4 Q-4 -11 7 -6 L13 8 L9 21 L-7 21 L-11 9Z',far?dark:steel)+
 P('M-10 -2 Q-1 -9 8 -4 L12 5 L-11 8Z',far?dark:gold)+
 P('M-7 18 L10 16 L10 31 L-6 33Z',dark)+
 P('M-6 22 L10 21 L10 29 L-6 31Z',steel)+
 L('M-5 23 L9 22 M-5 27 L9 26','#dec89c',1.1)+
 E(1,35,6,7,skin,'#4b4138',1),0,0,angle);
}
function spear(){
 return P('M-45 2 L62 -2 L62 2 L-45 6Z','#96754e','#49372d',1.1)+
 L('M-44 2 L61 -2','#e4bf82',1)+
 P('M54 -2 L68 -5 L83 -2 L68 4 L54 2Z',steel,'#39484b',1.2)+
 P('M67 -4 L83 -2 L68 0Z','#edf0e7','none')+
 R(51,-4,8,8,2,gold)+P('M50 2 Q47 9 38 13 L39 3 L46 -1Z',cloth,'#633f34',.7);
}
function shield(){
 return P('M-14 -23 Q0 -27 17 -23 L21 -5 L17 17 Q4 30 -2 29 Q-17 22 -21 11 L-22 -7Z',gold,'#302d27',2)+
 P('M-12 -18 Q1 -22 13 -18 L17 -3 L13 13 L-1 23 L-15 13 L-18 -5Z',cloth,'#d9c18b',1)+
 P('M-1 -16 L4 -1 L14 5 L4 9 L0 20 L-4 9 L-13 4 L-4 -1Z',gold,'#a68b5d',.7)+E(0,4,4.5,5,steel,'#cdb27b',1);
}
function bow(){
 return P('M-1 -35 Q15 -26 19 -3 Q16 19 -2 36 L-7 32 Q8 16 11 -3 Q8 -22 -7 -32Z',gold,'#584635',1.4)+L('M-4 -33 L-18 0 L-4 34','#ece5d5',1.1)+L('M-22 0 L28 0','#d7c29c',1.5)+P('M27 -3 L35 0 L27 3Z',steel);
}
function soldier(role,action,k){
 const t=k/F*Math.PI*2,s=Math.sin(t),c=Math.cos(t),running=action==='run',attack=action==='attack',hit=action==='hit',dead=action==='dead';
 const swing=attack?Math.sin(Math.PI*k/(F-1)):0;
 const bob=running?Math.abs(s)*3:Math.sin(t)*.9;
 const lean=dead?Math.min(83,k*13):hit?-swing*12:running?7:attack?7*swing:0;
 let body='';
 body+=G(boot(0,running?-s*25:-7,true),-10,20,running?s*27:-6);
 body+=G(boot(0,running?s*29:5,false),11,20,running?-s*29:5);
 body+=G(arm(running?(-23+s*23):-19,true),-19,-2,-5);
 body+=torso()+G(head(),3,-11,2);
 if(role==='shield')body+=G(shield(),-22,21,-9-swing*7);
 if(role==='ranged'){
   body+=G(arm(attack?-82:-66),20,1);
   body+=G(bow(),42,18,attack?-8*swing:2);
 }else{
   body+=G(arm(attack?-83+12*swing:running?-29-s*25:-47),21,1);
   body+=G(spear(),31+13*swing,24,attack?-14+14*swing:running?-18:-24);
 }
 return G(body,78,86-bob+(dead?k*5:0),lean);
}
function hoofLeg(x,y,upper,lower,far=false){
 const color=far?'url(#horseFar)':horse;
 return G(P('M-11 -8 Q-16 6 -8 22 L-4 33 L8 34 L12 13 L8 -4Z',color,'#392f29',1.5)+
 G(P('M-5 -3 L7 -4 L5 23 L8 29 L-7 29 L-8 23Z',color,'#362d28',1.2)+
 P('M-7 23 L7 23 L9 29 L8 33 L-8 33 L-9 28Z','#282c29','#171f1e',1)+
 L('M-4 26 L6 26','#92836a',1),0,28,lower),x,y,upper);
}
function mounted(action,k){
 const t=k/F*Math.PI*2,s=Math.sin(t),c=Math.cos(t),run=action==='run',atk=action==='attack',hit=action==='hit',dead=action==='dead',swing=atk?Math.sin(Math.PI*k/(F-1)):0;
 const bob=run?Math.abs(s)*3:Math.sin(t)*.7;
 let h='';
 h+=G(P('M-37 -17 Q-64 -29 -66 -1 Q-61 19 -79 31 Q-58 32 -53 16 Q-50 2 -38 0Z',mane,'#242a26',1.6)+L('M-63 -1 Q-61 14 -72 23 M-53 -8 Q-63 1 -60 13','#7a6549',1.3),0,0,run?s*9:0);
 h+=hoofLeg(-31,10,run?s*29:5,run?-s*39:-6,true)+hoofLeg(24,8,run?-s*30:-5,run?s*38:9,true);
 h+=P('M-44 -9 Q-39 -29 -16 -30 Q6 -28 21 -21 Q34 -31 39 -14 Q41 4 29 19 Q5 29 -22 20 Q-46 18 -44 -9Z',horse,'#47372e',2)+
 P('M-33 -18 Q-9 -27 10 -19 L23 -6 Q9 5 -15 4 Q-31 0 -38 -9Z','#c39a6b','none')+
 P('M13 -12 Q26 -38 32 -53 L51 -49 L62 -17 Q54 -1 35 8 L18 16Z',horse,'#47372e',1.7)+
 P('M25 -30 Q28 -47 36 -54 L39 -67 L43 -51 L50 -57 L56 -48 L54 -37 L70 -23 Q75 -15 68 -11 L54 -13 L45 -25 L34 -29Z',horse,'#3e332b',1.6)+
 P('M32 -52 Q35 -61 44 -59 L53 -52 L47 -43 L40 -44 L36 -25 L29 -12 L22 -17Z',mane,'#272b27',1)+
 L('M33 -43 L30 -23 M38 -48 L34 -32','#9b8060',1.1)+
 E(51,-39,2.4,1.9,'#171f1d','#e0c38f',.8)+E(68,-18,2.5,1.6,'#392d27')+
 L('M47 -46 L57 -29 L68 -23 M48 -32 L60 -21 M59 -20 L66 -16','#dbc092',2.6)+
 L('M68 -20 Q37 -31 15 -36','#d2ba8b',1.7)+
 P('M-24 -30 L15 -28 L24 -12 L16 11 L-24 13 L-33 -8Z',cloth,'#553e34',1.6)+
 L('M-27 -23 L-22 8 L15 6 L20 -13','#e3c58e',2)+
 P('M-34 -26 Q-10 -37 20 -26 L17 -17 L-31 -17Z','#6b4a34','#362d26',1.2)+L('M-30 -25 L17 -24','#ddbe84',2)+
 P('M18 -26 L31 -37 L39 -19 L34 -2 L22 8 L15 -8Z',steel,'#4a4740',1.2)+
 L('M24 -24 L34 -29 M20 -16 L35 -20 M20 -8 L33 -13','#e2cb9c',1.3);
 h+=hoofLeg(-25,12,run?-s*31:-7,run?s*39:8)+hoofLeg(29,8,run?s*34:7,run?-s*39:-9);
 let rider=G(P('M-12 16 Q-18 26 -10 38 L4 49 L15 43 L9 29 L14 15Z',dark)+
 P('M-8 36 L5 35 L13 46 L21 49 L20 55 L3 55 L-2 49Z',steel)+
 L('M5 46 L17 48','#d7bd83',1.6),3,5,0)+G(torso(),0,-24,4)+G(head(),5,-34,4)+
 G(arm(-53,true),-12,-20)+G(arm(atk?-92+15*swing:-51),18,-20)+G(spear(),36+16*swing,2,atk?-5:-27);
 h+=G(rider,-8,-22-bob,run?6:hit?-10*swing:0);
 return G(h,94,116-bob+(dead?k*4:0),dead?k*6:hit?-swing*6:0);
}
const durations={stand:1100,run:500,attack:720,injured1:420,dead:700};
export function r11TroopFrame(role,state,side){
 const action=state==='stand'?'idle':state==='injured1'?'hit':state,key=role+':'+state+':'+side;
 if(cache.has(key))return cache.get(key);
 const frames=[];
 for(let k=0;k<F;k++)frames.push(G(role==='cavalry'?mounted(action,k):soldier(role,action,k),k*W,0));
 const svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+W*F+'" height="'+H+'" viewBox="0 0 '+W*F+' '+H+'">'+defs(side)+frames.join('')+'</svg>';
 const result={path:'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg),width:W,height:H,frames:F,durationMs:durations[state]||800,anchorX:role==='cavalry'?94:78,anchorY:role==='cavalry'?172:174,visibleHeight:role==='cavalry'?170:138,art:'r11',role};
 cache.set(key,result);return result;
}
