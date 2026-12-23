import {D06_CAPITAL,D06_CITIES,D06_MOUNTAINS,D06_STRONGPOINTS,D06_FIELDS,D06_LAND_ROWS} from './d06-world-data.js';
export {D06_CAPITAL,D06_CITIES,D06_MOUNTAINS,D06_STRONGPOINTS,D06_FIELDS,D06_LAND_ROWS};
export const d06CityById=new Map(D06_CITIES.map(x=>[String(x.id),x]));
export function d06Hash(x,y,z=0){let n=Math.imul(x+17,0x9e3779b1)^Math.imul(y+31,0x85ebca6b)^Math.imul(z+6042026,0xc2b2ae35);n^=n>>>16;n=Math.imul(n,0x7feb352d);n^=n>>>15;n=Math.imul(n,0x846ca68b);return(n^(n>>>16))>>>0;}
export function d06Fixed(x,y){const r=230+Math.round(20*Math.sin(y/38));if(Math.abs(x-r)<=2&&y%48>=5)return 'river';// Owner MAP11 revision: remove the locally invented road bands; retain river crossings and ridge rules.
if(y>440&&x>40&&x<470&&d06Hash(Math.floor(x/12),Math.floor(y/12))%5===0)return 'ridge';return null;}
export function d06Terrain(x,y,epoch=0){const fixed=d06Fixed(x,y);if(fixed)return {kind:fixed==='river'?'water':fixed==='road'?'veld':'mount',level:0,fixed};const q=d06Hash(x,y,epoch)%100,kind=q<42?'flat':q<64?'forest':q<76?'lake':q<88?'mount':'hill';const band=Math.min(24,Math.floor(Math.hypot(x-D06_CAPITAL.x,y-D06_CAPITAL.y)/24));return {kind,level:1+Math.min(29,band+d06Hash(y,x,epoch+31)%6),fixed:null};}
export function d06ChunkBounds(x,y,width,height,zoom){const cx=Math.floor(x/120),cy=Math.floor(y/36),hx=Math.ceil(width/(2*120*zoom))+3,hy=Math.ceil(height/(2*36*zoom))+3;return {left:Math.max(0,Math.floor((cx-hx)/32)*32),right:Math.min(511,Math.ceil((cx+hx+1)/32)*32-1),top:Math.max(0,Math.floor((cy-hy)/32)*32),bottom:Math.min(511,Math.ceil((cy+hy+1)/32)*32-1)};}

export function d06Route(from,to,epoch=0){
 const sx=from.mapCol??from.col,sy=from.mapRow??from.row,tx=to.mapCol??to.col,ty=to.mapRow??to.row;
 if(![sx,sy,tx,ty].every(v=>Number.isInteger(v)&&v>=0&&v<512))return null;
 const start=sy*512+sx,goal=ty*512+tx,dist=new Map([[start,0]]),parent=new Map(),heap=[];
 const heuristic=(x,y)=>.75*Math.max(Math.abs(y-ty),Math.abs(2*x+(y&1)-2*tx-(ty&1)));
 const push=(v)=>{let i=heap.length;heap.push(v);while(i){const p=(i-1)>>1;if(heap[p][0]<=v[0])break;heap[i]=heap[p];i=p;}heap[i]=v;};
 const pop=()=>{const first=heap[0],last=heap.pop();if(heap.length){let i=0;while(2*i+1<heap.length){let j=2*i+1;if(j+1<heap.length&&heap[j+1][0]<heap[j][0])j++;if(last[0]<=heap[j][0])break;heap[i]=heap[j];i=j;}heap[i]=last;}return first;};
 push([heuristic(sx,sy),0,start]);const weights={flat:1,forest:1.25,mount:1.35,hill:1.35,lake:1.5,veld:1,bog:1.5};
 while(heap.length){const [,g,id]=pop();if(dist.get(id)!==g)continue;if(id===goal){const cells=[];for(let k=id;k!==undefined;k=parent.get(k))cells.push([k%512,k>>9]);return {cells:cells.reverse(),weightedEdges:g};}
 const x=id%512,y=id>>9,offset=y&1;
 for(const dy of [-1,1])for(const dx of [offset-1,offset]){const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=512||ny>=512)continue;const ni=ny*512+nx,q=d06Terrain(nx,ny,epoch);if(q.fixed==='river'&&ni!==goal)continue;
 const ng=g+(q.fixed==='road'?.75:q.fixed==='ridge'?1.6:weights[q.kind]||1);if(ng>=(dist.get(ni)??Infinity))continue;dist.set(ni,ng);parent.set(ni,id);push([ng+heuristic(nx,ny),ng,ni]);}
 }
 return null;
}

// Shared weighted route timing; no dependency on either logistics consumer.
const weight=(x,y,epoch)=>{const q=d06Terrain(x,y,epoch);return q.fixed==='road'?.75:q.fixed==='ridge'?1.6:({flat:1,forest:1.25,mount:1.35,hill:1.35,lake:1.5,veld:1,bog:1.5}[q.kind]||1);};
export function routeClock(route,epoch){
 let total=0;const offsets=[0];for(const [x,y] of route.cells.slice(1)){total+=weight(x,y,epoch);offsets.push(total);}
 return offsets.map(n=>total?n/total:0);
}
