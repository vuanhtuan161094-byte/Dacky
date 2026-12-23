import {d06CityById,d06Terrain} from './d06-world.js';
// R4: continuous offline presentation map; source gameplay IDs and progression are unchanged.
export const MAP02_TILES = [];
export const MAP02_WORLD=Object.freeze({width:61500,height:18468,tw:120,th:72,step:36,cols:512,rows:512});
const {width:W,height:H,tw:TW,th:TH,step:STEP,cols:COLS,rows:ROWS}=MAP02_WORLD;
const hash=(x,y,s=1)=>{let n=Math.imul(x+500,374761393)^Math.imul(y+500,668265263)^Math.imul(s,1274126177);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967296};
export const map02Season=()=>String((Math.floor((Date.now()+7*3600000)/86400000)%4+4)%4);
export const map02CellCenter=(col,row)=>({x:col*TW+((row&1)?TW/2:0)+TW/2,y:row*STEP+TH/2});
// Unique local presentation coordinates, not claimed as recovered original server coordinates.
export function map02Layout(nodes){
 const out=[];
 for(let chapter=1;chapter<=8;chapter++){
  const rx=(chapter-1)%3*12,ry=Math.floor((chapter-1)/3)*24;
  const group=nodes.filter(n=>n.chapter===chapter).slice().sort((a,b)=>a.y-b.y||a.x-b.x||a.id.localeCompare(b.id));
  for(let row=0;row<Math.ceil(group.length/5);row++){
   const band=group.slice(row*5,row*5+5).sort((a,b)=>a.x-b.x||a.id.localeCompare(b.id));
   for(let i=0;i<band.length;i++){
    const n=band[i],anchor=n.mobileCityId&&d06CityById.get(String(n.mobileCityId)),col=anchor?anchor.design.x:rx+1+i*2,r=anchor?anchor.design.y:ry+3+row*7+(i%2),p=map02CellCenter(col,r);
    const terrain=n.isBoss||n.kind==='Danh thành'?'city':n.kind==='Tiên sơn'?'wonderland':['flat','forest','hill','mount','lake'][(Number(n.id.slice(-3))||0)%5];
    out.push({...n,mapCol:col,mapRow:r,mapX:p.x,mapY:p.y,mapTerrain:terrain});
   }
  }
 }
 return out;
}
export function map02PickCell(x,y){
 let best=null;
 for(let r=Math.max(0,Math.floor(y/STEP)-2);r<Math.min(ROWS,Math.floor(y/STEP)+2);r++){
  const k=Math.floor((x-((r&1)?TW/2:0))/TW);
  for(let col=Math.max(0,k-1);col<=Math.min(COLS-1,k+1);col++){
   const p=map02CellCenter(col,r),d=Math.abs(x-p.x)/(TW/2)+Math.abs(y-p.y)/(TH/2);
   if(!best||d<best.d)best={col,row:r,x:p.x,y:p.y,d};
  }
 }
 return best&&best.d<=1.05?best:null;
}
// Terrain classes follow source Terrain.as. Layout is still a deterministic local world, not the server's actual map.
export function map02CellKind(col,row,nodes=[]){const occupied=nodes.find(n=>n.mapCol===col&&n.mapRow===row);return occupied?.mapTerrain||d06Terrain(col,row,0).kind;}
export const MAP02_KIND_NAMES=Object.freeze({flat:'Đất hoang',veld:'Đất trống',forest:'Rừng rậm',hill:'Mỏ đồng',mount:'Mỏ đá',lake:'Hồ nước',water:'Sông nước',bog:'Đầm lầy',wonderland:'Tiên Sơn',city:'Danh thành'});
export function map02CityArt(tiles,path='./assets/mobile-source/assets/map-ng/thanh/map005.webp'){
 const id=String(path).match(/(map\d+)\.webp$/)?.[1];
 return tiles.find(t=>t.role==='city-'+id)?.path||path;
}
export function map02NodeArt(tiles,node){
 if(node.mapTerrain==='city')return map02CityArt(tiles,node.mobileImage);
 if(node.mobileImage)return node.mobileImage;
 if(node.mapTerrain==='city')return './assets/mobile-source/assets/map-ng/thanh/map005.webp';
 return tiles.find(t=>t.role==='object-'+node.mapTerrain)?.path||tiles.find(t=>t.season===map02Season()&&t.role==='forest'&&t.index===0)?.path||'';
}
// Ground and objects are separate. Each resource sprite and level use the same site as hit-testing.
export function map02Terrain(tiles,url,chapter,nodes=[],getSite=null,bounds={left:0,right:31,top:0,bottom:31}){
 if(!tiles.length)return '';
 const W=MAP02_WORLD.width,H=MAP02_WORLD.height,season=map02Season(),pool=tiles.filter(t=>t.season===season||t.season==='all'),ground=pool.filter(t=>t.role==='ground'),grass=ground.filter(t=>t.index<6),surface=pool.filter(t=>t.role==='surface');
 if(!grass.length)return '';
 const size=t=>t.role==='ground'?[TW+2,TH+2]:t.role.startsWith('object-')?[TW,TH]:[TW*t.width/128,TW*t.height/128];
 const key=t=>'map02-'+t.role+'-'+t.index;
 const defs=pool.map(t=>{const [w,h]=size(t);return '<image id="'+key(t)+'" href="'+url(t.path)+'" width="'+w+'" height="'+h+'" preserveAspectRatio="none"/>'}).join('');
 const use=(t,x,y,attrs='')=>t?'<use href="#'+key(t)+'" x="'+x+'" y="'+y+'" '+attrs+'/>':'';
 const sea=ground.find(t=>t.index===6)||grass[0],land=grass[0];
 const edgeDefs='<pattern id="map02-sea-pattern" patternUnits="userSpaceOnUse" width="120" height="72"><use href="#'+key(sea)+'" x="0" y="0"/><use href="#'+key(sea)+'" x="-60" y="36"/><use href="#'+key(sea)+'" x="60" y="36"/></pattern><pattern id="map02-edge-pattern" patternUnits="userSpaceOnUse" width="120" height="72"><use href="#'+key(land)+'" x="0" y="0"/><use href="#'+key(land)+'" x="-60" y="36"/><use href="#'+key(land)+'" x="60" y="36"/></pattern><linearGradient id="map02-fade-x" x1="0" x2="1"><stop offset="0" stop-color="black"/><stop offset=".08" stop-color="white"/><stop offset=".92" stop-color="white"/><stop offset="1" stop-color="black"/></linearGradient><linearGradient id="map02-fade-y" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="black"/><stop offset=".12" stop-color="white"/><stop offset=".88" stop-color="white"/><stop offset="1" stop-color="black"/></linearGradient><mask id="map02-edge-x" maskUnits="userSpaceOnUse" x="-520" y="-360" width="'+(W+1040)+'" height="'+(H+720)+'"><rect x="-520" y="-360" width="'+(W+1040)+'" height="'+(H+720)+'" fill="url(#map02-fade-x)"/></mask><mask id="map02-edge-y" maskUnits="userSpaceOnUse" x="-520" y="-360" width="'+(W+1040)+'" height="'+(H+720)+'"><rect x="-520" y="-360" width="'+(W+1040)+'" height="'+(H+720)+'" fill="url(#map02-fade-y)"/></mask>';
 const edge='<g class="map02-edge-zone"><rect x="-6000" y="-5000" width="'+(W+12000)+'" height="'+(H+10000)+'" fill="#43534b"/></g>';
 const base=[],detail=[],objects=[],labels=[],tints=new Map(),diamonds=[],occupied=new Set(nodes.map(n=>n.mapCol+','+n.mapRow)),art=new Map(pool.filter(t=>t.role.startsWith('object-')).map(t=>[t.role.slice(7),t]));
 const levelColor=n=>n===0?'#f0eee3':n<=3?'#a9d887':n<=7?'#ffdb76':'#ffab64';
 for(let r=bounds.top;r<=bounds.bottom;r++)for(let col=bounds.left;col<=bounds.right;col++){
  const p=map02CellCenter(col,r),a=hash(col,r,11),b=hash(col,r,23),site=getSite?.(col,r),kind=site?.mapTerrain||map02CellKind(col,r,nodes);
  const patch=(Math.sin(col*.29+r*.08)+Math.cos(r*.19-col*.12)+2)/4;
  const tint=Math.min(grass.length-1,Math.floor((patch*.78+a*.22)*grass.length));
  const g=grass[tint];
  const diamond='M '+p.x+' '+(p.y-TH/2)+' l '+TW/2+' '+TH/2+' -'+TW/2+' '+TH/2+' -'+TW/2+' -'+TH/2+' Z ';
  diamonds.push(diamond);
  if(!tints.has(kind))tints.set(kind,[]);
  tints.get(kind).push(diamond);
  base.push(use(g,p.x-TW/2-1,p.y-TH/2-1,'data-ground-cell="'+col+','+r+'"'));
  // Fixed crossing rules remain in d06Terrain; no decorative river or scatter layer.
  if(site?.fixedTerrain&&kind==='water')detail.push('<path d="M '+(p.x-9)+' '+p.y+' h 18" stroke="#42565a" stroke-width="2.3" stroke-linecap="round" opacity=".62"/>');
  if(!site||site.capital||site.landmarkReserved||site.specialMountain||occupied.has(col+','+r))continue;
  const t=art.get(kind);
  if(t&&!['veld','water'].includes(kind)){
   const k=kind==='flat'?.85:kind==='forest'?.94:kind==='lake'?.87:kind==='hill'?.88:.94;
   const opacity=kind==='flat'?.56:1,flip=b<.5?-1:1;
   objects.push('<g transform="translate('+p.x+' '+p.y+') scale('+(k*flip)+' '+k+')" opacity="'+opacity+'">'+use(t,-TW/2,-TH/2,'data-terrain="'+kind+'" data-cell="'+site.id+'"')+'</g>');
  }
  const n=site.level??0;
  labels.push('<text class="map02-cell-level" data-cell-level="'+site.id+'" data-terrain="'+kind+'" x="'+p.x+'" y="'+(p.y+9)+'" text-anchor="middle" fill="'+levelColor(n)+'" stroke="#332d20" stroke-width="2.8" paint-order="stroke fill" font-size="13" font-weight="700">'+n+'</text>');
 }
 const palette={flat:'#b0ab76',veld:'#a8b69a',forest:'#40634c',hill:'#b08b5e',mount:'#a6a396',lake:'#6c9796',water:'#657b7b',bog:'#7b8f73',wonderland:'#a498bb',city:'#baa57b'};
 const semantic=[...tints].map(([kind,ds])=>'<path data-map11-kind="'+kind+'" d="'+ds.join('')+'" fill="'+(palette[kind]||palette.flat)+'" opacity="'+(kind==='water'?'.48':kind==='veld'?'.08':'.13')+'"/>').join('');
 const bx=bounds.left*TW,by=bounds.top*STEP,bw=(bounds.right-bounds.left+2)*TW,bh=(bounds.bottom-bounds.top+2)*STEP,atEdge=bounds.left===0||bounds.top===0||bounds.right===511||bounds.bottom===511;
 return '<svg class="map02-ground" data-chunk="'+[bounds.left,bounds.top,bounds.right,bounds.bottom].join(',')+'" style="left:'+bx+'px;top:'+by+'px;width:'+bw+'px;height:'+bh+'px;right:auto;bottom:auto" viewBox="'+bx+' '+by+' '+bw+' '+bh+'" aria-hidden="true"><defs>'+defs+edgeDefs+'</defs>'+(atEdge?edge:'')+'<rect x="'+bx+'" y="'+by+'" width="'+bw+'" height="'+bh+'" fill="#788a69"/><g opacity=".64">'+base.join('')+'</g><g class="map11-semantic-ground">'+semantic+'</g><path class="map11-quiet-grid" d="'+diamonds.join('')+'" fill="none" stroke="#354a3b" stroke-width=".5" opacity=".10"/><g>'+detail.join('')+'</g><g class="map02-resource-objects">'+objects.join('')+'</g><g class="map02-resource-levels">'+labels.join('')+'</g></svg>';
}

// R5 state artwork; actual state is resolved in UI, never in terrain generation.
export function map02StateArt(kind){
 const start='<svg class="map11-state-art" viewBox="0 0 120 72" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">';
 if(kind==='garrison'||kind==='owned')return start+'<ellipse cx="60" cy="48" rx="26" ry="10" fill="#18291e" opacity=".32"/><path d="M36 45 L52 35 L71 45 L55 54 Z" fill="#9c8254" stroke="#4e4934"/>'+(kind==='garrison'?'<path d="M37 45 L52 24 L69 45 L54 50 Z" fill="#d9c49a" stroke="#514c36"/><path d="M52 24 L54 50 L69 45 Z" fill="#a48f65"/><path d="M50 37 L44 46 L54 49 Z" fill="#524736"/><path d="M72 48 L83 31 L93 47 L82 51 Z" fill="#b6aa7d" stroke="#534b37"/>':'')+'<path d="M65 48 V15" stroke="#473a27" stroke-width="3"/><path d="M66 16 L88 20 L81 27 L88 32 L66 28 Z" fill="#396b50" stroke="#d2c38b" stroke-width="1.3"/><path d="M72 22 l4 -3 4 4 -4 3 Z" fill="#f2d798"/></svg>';
 return start+'<path d="M13 37 Q26 21 54 24 T101 35 L91 50 Q72 61 37 52 Z" fill="#493d32" opacity=".62"/><path d="M25 36 L40 31 L48 40 L65 32 L75 42 L94 37 M35 45 L45 40 M69 47 L75 42" fill="none" stroke="#bf9567" stroke-width="1.6" opacity=".75"/><g stroke="#43362b" stroke-width="2" stroke-linecap="round"><path d="M26 40 l7 -8 m-9 3 l10 4 M76 46 l9 -12 m-11 7 l12 4 M49 50 l10 -7"/></g><g fill="#c9aa82" opacity=".52"><ellipse cx="42" cy="26" rx="13" ry="7"/><ellipse cx="45" cy="16" rx="9" ry="6"/><ellipse cx="51" cy="9" rx="7" ry="4"/></g><path d="M90 50 V23" stroke="#514330" stroke-width="2.5"/><path d="M90 23 l13 4 -5 5 4 4 -12 -3 Z" fill="#ad754e" stroke="#e0bd87"/></svg>';
}
