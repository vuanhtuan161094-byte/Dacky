// R4: continuous offline presentation map; source gameplay IDs and progression are unchanged.
export const MAP02_TILES = [];
export const MAP02_WORLD=Object.freeze({width:4320,height:2592,tw:120,th:72,step:36,cols:36,rows:72});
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
    const n=band[i],col=rx+1+i*2,r=ry+3+row*7+(i%2),p=map02CellCenter(col,r);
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
export function map02CellKind(col,row,nodes=[]){
 const occupied=nodes.find(n=>n.mapCol===col&&n.mapRow===row);
 if(occupied)return occupied.mapTerrain;
 const p=map02CellCenter(col,row);
 if(nodes.some(n=>Math.abs(n.mapX-p.x)<TW*.85&&Math.abs(n.mapY-p.y)<TH*.9))return 'flat';
 const river=18+4*Math.sin(row*.105)+2*Math.sin(row*.23);
 if(Math.abs(col-river)<.82)return 'water';
 const broad=Math.sin(col*.24+row*.09)*.55+Math.cos(row*.18-col*.11)*.45;
 if(broad>.55&&hash(col,row,17)>.22)return 'forest';
 if(broad<-.72&&hash(col,row,23)>.68)return 'mount';
 if(broad<-.4&&hash(col,row,37)>.86)return 'hill';
 if(hash(col,row,81)>.989)return 'lake';
 return 'flat';
}
export const MAP02_KIND_NAMES=Object.freeze({flat:'Đồng bằng',forest:'Rừng rậm',hill:'Mỏ Đồng',mount:'Mỏ Đá',lake:'Hồ nước',water:'Sông nước',wonderland:'Tiên Sơn',city:'Danh thành'});
export function map02NodeArt(tiles,node){
 if(node.mobileImage)return node.mobileImage;
 if(node.mapTerrain==='city')return './assets/mobile-source/assets/map-ng/thanh/map005.webp';
 return tiles.find(t=>t.role==='object-'+node.mapTerrain)?.path||tiles.find(t=>t.season===map02Season()&&t.role==='forest'&&t.index===0)?.path||'';
}
export function map02Terrain(tiles,url,chapter,nodes=[]){
 if(!tiles.length)return '';
 const season=map02Season(),pool=tiles.filter(t=>t.season===season||t.season==='all'),ground=pool.filter(t=>t.role==='ground'),grass=ground.filter(t=>t.index<6),surface=pool.filter(t=>t.role==='surface'),forest=pool.filter(t=>t.role==='forest');
 if(!grass.length)return '';
 const size=t=>t.role==='ground'?[TW+1,TH+1]:t.role.startsWith('object-')?[Math.min(118,t.width*.5),Math.min(118,t.width*.5)*t.height/t.width]:[TW*t.width/128,TW*t.height/128];
 const key=t=>'map02-'+t.role+'-'+t.index;
 const defs=pool.map(t=>{const [w,h]=size(t);return '<image id="'+key(t)+'" href="'+url(t.path)+'" width="'+w+'" height="'+h+'" preserveAspectRatio="none"/>'}).join('');
 const use=(t,x,y)=>t?'<use href="#'+key(t)+'" x="'+x+'" y="'+y+'"/>':'';
 const base=[],detail=[],objects=[],occupied=new Set(nodes.map(n=>n.mapCol+','+n.mapRow));
 for(let r=-1;r<=ROWS;r++)for(let col=-1;col<=COLS;col++){
  const p=map02CellCenter(col,r),a=hash(col,r,11),b=hash(col,r,23),kind=map02CellKind(col,r,nodes);
  const g=kind==='water'?(ground.find(t=>t.index===6)||grass[0]):grass[Math.floor(a*grass.length)];
  base.push(use(g,p.x-TW/2-.5,p.y-TH/2-.5));
  if(kind!=='water'&&surface.length&&b<.46){const t=surface[Math.floor(hash(Math.floor(col/3),Math.floor(r/5),51)*surface.length)];const [w,h]=size(t);detail.push(use(t,p.x-w/2,p.y-h/2));}
  if(occupied.has(col+','+r))continue;
  let t=kind==='forest'?forest[Math.floor(a*forest.length)]:['hill','mount','lake'].includes(kind)?pool.find(t=>t.role==='object-'+kind):null;
  if(t){const [w,h]=size(t);objects.push(use(t,p.x-w/2,p.y+TH*.3-h));}
 }
 return '<svg class="map02-ground" viewBox="0 0 '+W+' '+H+'" aria-hidden="true"><defs>'+defs+'</defs><rect width="'+W+'" height="'+H+'" fill="'+['#6c8a3a','#6f8c3c','#8a8a44','#c9cdc8'][Number(season)]+'"/><g>'+base.join('')+'</g><g>'+detail.join('')+'</g><g>'+objects.join('')+'</g></svg>';
}
