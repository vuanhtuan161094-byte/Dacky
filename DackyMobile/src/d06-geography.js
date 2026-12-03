import {d06Terrain} from './d06-world.js';
export const namedCityCap=s=>Math.min(5,1+Math.floor((s.levels?.citadel||0)/8));
export const namedCityCount=s=>(s.cities||[]).filter(c=>!c.isCapital&&s.world.captures.includes(c.nodeId)).length;
export function landReach(s,home,siteOf){
 const max=8+Math.floor((s.levels?.citadel||0)/2),owned=s.world.territory||{},epoch=s.world.territoryEpoch||0,dist=new Map(),queue=[];
 const add=(x,y,d)=>{if(x<0||x>=512||y<0||y>=512||d>max||d06Terrain(x,y,epoch).fixed==='river')return;const id=y*512+x;if((dist.get(id)??Infinity)<=d)return;dist.set(id,d);queue.push([x,y,d]);};
 for(const n of [home,...(s.cities||[]).filter(c=>!c.isCapital&&s.world.captures.includes(c.nodeId)).map(c=>siteOf(c.nodeId,s))])if(n)add(n.mapCol??n.col,n.mapRow??n.row,0);
 for(let i=0;i<queue.length;i++){const [x,y,d]=queue[i];if(dist.get(y*512+x)!==d)continue;
  const r=owned['land-'+x+'-'+y],next=r?.owned&&!r.withdrawing?1:d+1,offset=y&1;
  for(const dy of [-1,1])for(const dx of [offset-1,offset])add(x+dx,y+dy,next);
 }
 return dist;
}
export function landReachable(reach,site){return !!site&&reach.has(site.mapRow*512+site.mapCol);}
