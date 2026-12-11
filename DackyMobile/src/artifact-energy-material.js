// Analytic LIGHT FIELDS, not polygon assets or flat weapon silhouettes.
// Family contours define the flow of translucent luminous material. Localized
// hot cores, advected noise and dissipating filaments are composed by R1.
export const ARTIFACT_FIELD_GLSL=`
uniform float uForm;
uniform float uCount;
uniform float uMode;
uniform vec3 uPigment;
uniform vec3 uEdge;
uniform vec3 uWhite;
float seg(vec2 p,vec2 a,vec2 b){
 vec2 q=p-a,v=b-a;return length(q-v*clamp(dot(q,v)/max(.0001,dot(v,v)),0.,1.));
}
float ell(vec2 p,vec2 s){return abs(length(p/s)-1.)*min(s.x,s.y);}
float boxline(vec2 p,vec2 s){
 vec2 q=abs(p)-s;return abs(length(max(q,0.))+min(max(q.x,q.y),0.));
}
float fieldShape(vec2 p,float n,float t){
 float x=p.x,y=p.y,r=length(p),a=atan(y,x),d=2.;
 // Shapes follow the fixed form table in artifact-energy-profiles.js.
 if(uForm<.5){ // ring: orbiting dense loop, with an inner current
  d=ell(p,vec2(.54,.36));d=min(d,ell(p+vec2(.05*sin(t*5.),0.),vec2(.40,.25))+.035);
 }else if(uForm<1.5){ // mirror: vertical reflective face and radiant rim
  d=ell(p,vec2(.44,.59));d=min(d,abs(x-.10*sin(y*5.+t*4.))+.065);d=min(d,seg(p,vec2(0.,-.57),vec2(0.,-.8)));
 }else if(uForm<2.5){ // seal: weighted stamp and descending energy base
  d=min(boxline(p-vec2(0.,-.12),vec2(.50,.20)),ell(p-vec2(0.,.26),vec2(.22,.16)));d=min(d,seg(p,vec2(-.61,-.37),vec2(.61,-.37)));
  for(int i=0;i<5;i++){if(float(i)<n)d=min(d,seg(p,vec2((float(i)-2.)*.19,-.31),vec2((float(i)-2.)*.13,.01))+.02);}
 }else if(uForm<3.5){ // double gourd
  d=min(ell(p+vec2(0.,.24),vec2(.39,.36)),ell(p-vec2(0.,.24),vec2(.25,.27)));
  d=min(d,seg(p,vec2(0.,.48),vec2(.03,.74)));d=min(d,seg(p,vec2(-.17,.02),vec2(.17,.02)));
 }else if(uForm<4.5){ // sand: a swirling stream of many glowing grains
  float arm=abs(sin(a*max(2.,n*.65)-r*8.-t*6.));d=abs(r-(.28+.25*fract((a+3.1416)/6.2832+t*.8)))+arm*.11;
  d=min(d,abs(y-.18*sin(x*6.-t*4.))+.08);
 }else if(uForm<5.5){ // blade: shaped hot spine, width changes per identity
  for(int i=0;i<5;i++){if(float(i)<n){float k=float(i)-(n-1.)*.5;vec2 q=p-vec2(0.,k*.17);
   float z=clamp((q.x+.74)/1.48,0.,1.),w=.13*(1.-smoothstep(.6,1.,z))+.012;
   float axis=.05*sin(z*5.+t*2.+k);d=min(d,abs(abs(q.y-axis)-w)*smoothstep(.0,.1,z)+max(abs(q.x)-.73,0.));
   d=min(d,seg(q,vec2(-.49,-.19),vec2(-.49,.19))+.015);}}
 }else if(uForm<6.5){ // mace: long haft, faceted energy pressure head
  vec2 q=p-vec2(.34,.20);float aa=atan(q.y,q.x),rr=length(q);d=abs(rr-(.23+.065*cos(aa*max(3.,n))));
  d=min(d,seg(p,vec2(-.65,-.59),vec2(.17,.04)));
 }else if(uForm<7.5){ // bow: bent limbs and drawn luminous string
  d=abs(length(vec2(x+.12,y*.82))-.58)+max(-x-.12,0.);
  d=min(d,seg(p,vec2(-.13,.70),vec2(-.39,0.)));d=min(d,seg(p,vec2(-.39,0.),vec2(-.13,-.70)));
 }else if(uForm<8.5){ // spear and prongs: one continuous axis
  d=seg(p,vec2(-.74,-.34),vec2(.72,.31));
  for(int i=0;i<9;i++){if(float(i)<n){float k=float(i)-(n-1.)*.5;float yy=k*.085;d=min(d,seg(p,vec2(.17,.06),vec2(.62,.27+yy)));}}
 }else if(uForm<9.5){ // ribbon: flowing silk currents
  for(int i=0;i<3;i++){if(float(i)<n){float k=float(i);float axis=.31*sin(x*4.7-t*5.+k*1.6)+.05*k;d=min(d,abs(y-axis)+max(abs(x)-.78,0.));}}
 }else if(uForm<10.5){ // banner: spine and waving sheets
  d=seg(p,vec2(-.43,-.71),vec2(-.43,.72));
  for(int i=0;i<8;i++){if(float(i)<n){float k=float(i)/max(n,1.);float y0=.51-k*.79+.10*sin(x*5.+t*4.+k*5.);d=min(d,abs(y-y0)+max(-x-.43,0.)+max(x-.65,0.));}}
 }else if(uForm<11.5){ // ruyi: curled jade head with curved stem
  d=ell(p-vec2(.25,.29),vec2(.29,.20));d=min(d,ell(p-vec2(.03,.38),vec2(.16,.14)));d=min(d,seg(p,vec2(-.59,-.45),vec2(.08,.19)));
 }else if(uForm<12.5){ // orb: circulating concentric energy, not a flat disk
  d=abs(r-.36-.025*sin(a*5.+t*8.));d=min(d,ell(p,vec2(.56,.21))+.025);if(n>1.5)d=min(d,ell(vec2(x+y*.43,y-x*.43),vec2(.45,.15)));
 }else if(uForm<13.5){ // vessel: narrow mouth, swelling lower body
  float w=.15+.29*exp(-pow((y+.26)/.37,2.));d=abs(abs(x)-w)+max(abs(y+.05)-.60,0.);
  d=min(d,ell(p-vec2(0.,.57),vec2(.19,.075)));d=min(d,seg(p,vec2(-.24,-.62),vec2(.24,-.62)));
 }else if(uForm<14.5){ // tower: a genuinely tiered silhouette
  d=seg(p,vec2(0.,-.69),vec2(0.,.73));for(int i=0;i<6;i++){if(float(i)<n){float k=float(i)/max(n-1.,1.);float yy=-.53+k*1.06,w=.54-.35*k;d=min(d,seg(p,vec2(-w,yy),vec2(0.,yy+.13)));d=min(d,seg(p,vec2(0.,yy+.13),vec2(w,yy)));}}
 }else if(uForm<15.5){ // pillar: narrow rising hot current
  d=abs(x-.07*sin(y*10.-t*8.))*.72+max(abs(y)-.73,0.);d=min(d,abs(abs(x)-.24-.06*sin(y*7.+t*5.))+max(abs(y)-.65,0.));
 }else if(uForm<16.5){ // staff: upright diagonal shaft and articulated head
  d=seg(p,vec2(-.37,-.70),vec2(.34,.64));d=min(d,ell(p-vec2(.34,.53),vec2(.17,.19)));
  for(int i=0;i<8;i++){if(float(i)<n){float k=float(i)*6.2832/max(n,1.);d=min(d,seg(p,vec2(.34,.48),vec2(.34+.24*cos(k),.48+.24*sin(k))));}}
 }else if(uForm<17.5){ // canopy / cage: bent overhead ribs with trailing energy
  float yy=.45*sqrt(max(0.,1.-pow(x/.67,2.)))+.12;d=abs(y-yy)+max(abs(x)-.67,0.);
  for(int i=0;i<9;i++){if(float(i)<n){float k=float(i)/max(n-1.,1.),xx=(k-.5)*1.19;d=min(d,seg(p,vec2(xx,.27),vec2(xx*.86,-.59))+.02);}}
 }else if(uForm<18.5){ // lotus: petal curves bloom from a compact center
  float petals=max(3.,n);float rr=.26+.25*pow(abs(cos(a*petals*.5)),1.2);
  d=abs(r-rr);d=min(d,ell(p+vec2(0.,.22),vec2(.56,.20))+.025);
 }else if(uForm<19.5){ // charm: floating paper-shaped luminous writing
  d=boxline(p,vec2(.34,.60));for(int i=0;i<5;i++){if(float(i)<n){float k=float(i);float yy=.39-k*.18;d=min(d,seg(p,vec2(-.19,yy),vec2(.19,yy-.08*sin(k+t*3.))));}}
  d=min(d,seg(p,vec2(0.,-.35),vec2(0.,.38)));
 }else if(uForm<20.5){ // bamboo: segmented shoots
  d=min(seg(p,vec2(-.25,-.71),vec2(.18,.72)),seg(p,vec2(.22,-.6),vec2(.40,.52)));
  for(int i=0;i<6;i++){if(float(i)<n){float k=float(i)/max(n,1.),yy=k*1.27-.58;d=min(d,seg(p,vec2(-.31+.4*k,yy),vec2(-.07+.4*k,yy)));d=min(d,seg(p,vec2(-.15+.4*k,yy),vec2(-.48+.3*k,yy+.24)));}}
 }else if(uForm<21.5){ // bell: flaring bell mouth and resonating clapper
  float w=.18+.31*(1.-smoothstep(-.44,.4,y));d=abs(abs(x)-w)+max(abs(y)-.46,0.);
  d=min(d,ell(p+vec2(0.,.43),vec2(.52,.11)));d=min(d,ell(p+vec2(0.,.49),vec2(.085,.13)));
 }else if(uForm<22.5){ // wheel: curved rotating spokes and rim
  float aa=a-t*3.5;d=abs(r-.52);d=min(d,abs(sin(aa*max(n,2.)+r*4.))*r+max(r-.52,0.));d=min(d,abs(r-.17));
 }else if(uForm<23.5){ // wings: two feather fans opening, not a generic orb
  float xx=abs(x),open=smoothstep(.08,.45,t);
  for(int i=0;i<6;i++){if(float(i)<n){float k=float(i);vec2 root=vec2(.08,.04-k*.049),tip=vec2((.72-k*.045)*(.72+.28*open),.63-k*.20);
   d=min(d,seg(vec2(xx,y+.07*sin(xx*5.+k)),root,tip));}}
  d=min(d,seg(p,vec2(0.,-.34),vec2(0.,.24))+.035);
 }else if(uForm<24.5){ // brush / fly whisk: handle with flowing split fibers
  d=seg(p,vec2(-.68,-.55),vec2(.10,.12));
  for(int i=0;i<6;i++){if(float(i)<n){float k=float(i)-(n-1.)*.5;float yy=.14+.47*x+k*.075+.10*sin(x*6.-t*4.+k);d=min(d,abs(y-yy)+max(.03-x,0.)+max(x-.74,0.));}}
 }else if(uForm<25.5){ // spirit beast: readable ears, muzzle and flowing tail
  d=ell(p-vec2(.15,.20),vec2(.30,.28));d=min(d,ell(p-vec2(.37,.06),vec2(.22,.13)));
  d=min(d,seg(p,vec2(-.05,.34),vec2(-.13,.70)));d=min(d,seg(p,vec2(.22,.42),vec2(.38,.70)));
  d=min(d,ell(p+vec2(.27,.19),vec2(.36,.22)));d=min(d,abs(y+.24-.22*sin(x*5.+t*4.))+max(x+.40,0.)+max(-x-.76,0.));
 }else if(uForm<26.5){ // fan: fanned articulated luminous feathers
  vec2 q=p+vec2(0.,.53);float aa=atan(q.x,q.y),rr=length(q);
  d=abs(rr-1.00)+max(abs(aa)-.91,0.);
  for(int i=0;i<7;i++){if(float(i)<n){float k=float(i)/max(n-1.,1.)*1.82-.91;d=min(d,seg(q,vec2(0.),vec2(sin(k),cos(k))));}}
 }else if(uForm<27.5){ // bowl: open rim, curved sides, luminous inward stream
  d=ell(p-vec2(0.,.17),vec2(.57,.17));d=min(d,ell(p,vec2(.53,.48))+max(y-.17,0.));d=min(d,ell(p+vec2(0.,.46),vec2(.24,.075)));
 }else if(uForm<28.5){ // robe: two flowing sleeves and mantle
  float xx=abs(x);d=min(seg(vec2(xx,y),vec2(.10,.56),vec2(.62,.16)),seg(vec2(xx,y),vec2(.62,.16),vec2(.43,-.28)));
  d=min(d,abs(xx-(.28+.14*(1.-smoothstep(-.6,.32,y))+.045*sin(y*7.+t*4.)))+max(abs(y)-.57,0.));d=min(d,seg(p,vec2(-.38,-.57),vec2(.38,-.57)));
 }else if(uForm<29.5){ // eye: opening eyelids, iris and concentrated pupil
  float op=.25+.27*smoothstep(.10,.42,t);float lid=op*sqrt(max(0.,1.-pow(x/.72,2.)));d=abs(abs(y)-lid)+max(abs(x)-.72,0.);
  d=min(d,abs(r-.19));d=min(d,r+.035);
 }else if(uForm<30.5){ // lute: pear-shaped body, neck and four strings
  d=ell(p+vec2(0.,.25),vec2(.34,.40));d=min(d,boxline(p-vec2(0.,.35),vec2(.10,.32)));
  for(int i=0;i<4;i++){d=min(d,seg(p,vec2((float(i)-1.5)*.052,-.42),vec2((float(i)-1.5)*.024,.63)));}
 }else if(uForm<31.5){ // cloud: coherent coiling strands, not muddy fog
  for(int i=0;i<5;i++){if(float(i)<n){float k=float(i);d=min(d,abs(y-.14*sin(x*5.+k+t*5.)-(k-2.)*.16)+max(abs(x)-.66,0.));}}
 }else if(uForm<32.5){ // scroll: rolls at either end and translucent page
  d=boxline(p,vec2(.49,.41));d=min(d,ell(p-vec2(.50,0.),vec2(.10,.53)));d=min(d,ell(p+vec2(.50,0.),vec2(.10,.53)));
  d=min(d,abs(y-.04*sin(x*8.+t*3.))+.055);
 }else if(uForm<33.5){ // scissors: two converging curved blades
  float yy=abs(y),opening=.37*(1.-smoothstep(.22,.75,t))+.09;d=seg(vec2(x,yy),vec2(-.17,.05),vec2(.71,opening));
  d=min(d,ell(vec2(x+.42,yy-.21),vec2(.21,.16)));
 }else if(uForm<34.5){ // hand: five distinct raised energy fingers
  d=ell(p+vec2(0.,.15),vec2(.31,.28));
  for(int i=0;i<5;i++){float k=float(i)-2.;d=min(d,seg(p,vec2(k*.115,.01),vec2(k*.205,.66-.085*abs(k))));}
 }else if(uForm<35.5){ // heart: two converging arcs with a tapered base
  float xx=abs(x);d=min(ell(vec2(xx-.23,y-.20),vec2(.28,.28)),seg(vec2(xx,y),vec2(.46,.03),vec2(0.,-.56)));
 }else if(uForm<36.5){ // pouch: gathered mouth and rounded body
  d=ell(p+vec2(0.,.20),vec2(.44,.42));d=min(d,seg(p,vec2(-.23,.48),vec2(.23,.48)));d=min(d,seg(p,vec2(-.30,.58),vec2(.08,.27)));d=min(d,seg(p,vec2(.30,.58),vec2(-.08,.27)));
 }else if(uForm<37.5){ // tablet: vertical light panel and inner charged tracks
  d=boxline(p,vec2(.32,.60));d=min(d,boxline(p-vec2(0.,.10),vec2(.25,.40)));d=min(d,seg(p,vec2(-.13,-.43),vec2(.13,-.43)));
 }else if(uForm<38.5){ // spectrum beam: fanned directional luminous channels
  for(int i=0;i<5;i++){float k=float(i)-2.;d=min(d,seg(p,vec2(-.63,0.),vec2(.71,k*.21)));}
 }else if(uForm<39.5){ // mountain: staggered peaks and bedrock pressure
  for(int i=0;i<3;i++){float k=float(i)-1.;vec2 q=p-vec2(k*.37,-.16);d=min(d,seg(q,vec2(-.32,-.37),vec2(0.,.65-.18*abs(k))));d=min(d,seg(q,vec2(0.,.65-.18*abs(k)),vec2(.32,-.37)));}
 }else if(uForm<40.5){ // tree: sap rising along a trunk and branching crown
  d=seg(p,vec2(0.,-.72),vec2(0.,.54));for(int i=0;i<5;i++){float k=float(i)-2.;d=min(d,seg(p,vec2(0.,.04+abs(k)*.05),vec2(k*.28,.55-.05*abs(k))));}d=min(d,ell(p-vec2(0.,.40),vec2(.58,.25))+.055);
 }else if(uForm<41.5){ // crescent moon: offset light fields, sharp horns
  d=abs(r-.55);d=max(d,(.45-length(p-vec2(.26,.15)))*.7);d=min(d,abs(length(p-vec2(.26,.15))-.45)+max(r-.55,0.));
 }else if(uForm<42.5){ // drum: top face, waist and resonating rim
  d=ell(p-vec2(0.,.32),vec2(.56,.22));d=min(d,ell(p+vec2(0.,.37),vec2(.45,.16)));
  d=min(d,seg(vec2(abs(x),y),vec2(.53,.31),vec2(.38,-.37)));d=min(d,ell(p-vec2(0.,.32),vec2(.30,.12)));
 }else{ // book: two opening leaves and a bright central binding
  float open=.72+.28*smoothstep(.10,.50,t),xx=abs(x)/open;vec2 q=vec2(xx,y+.16*xx);
  d=boxline(q-vec2(.33,0.),vec2(.33,.45));d=min(d,seg(p,vec2(0.,-.50),vec2(0.,.53)));
  d=min(d,abs(y+.15-.16*cos(xx*4.))+max(xx-.58,0.)+.025);
 }
 return d;
}
`;
