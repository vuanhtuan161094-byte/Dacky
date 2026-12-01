// MAP02-R5 offline territory rules. Numeric curves are local simulated values, not live-server rules.
import {WORLD_NODES,TROOPS} from './catalog.js';
import {MAP02_WORLD,MAP02_KIND_NAMES,map02Layout,map02CellCenter,map02CellKind} from './map02-renderer.js';
const {cols,rows}=MAP02_WORLD;
const named=map02Layout(WORLD_NODES),namedById=new Map(named.map(n=>[n.id,n])),namedByCell=new Map(named.map(n=>[n.mapCol+','+n.mapRow,n]));
const first=namedById.get('node-001')||named[0];
const homeCell=[{col:first.mapCol,row:first.mapRow+3},{col:first.mapCol,row:first.mapRow-3},{col:first.mapCol+1,row:first.mapRow+3},{col:first.mapCol-1,row:first.mapRow-3},{col:0,row:0}].find(p=>p.col>=0&&p.col<cols&&p.row>=0&&p.row<rows&&!namedByCell.has(p.col+','+p.row)&&named.every(n=>Math.abs(n.mapX-map02CellCenter(p.col,p.row).x)>=120||Math.abs(n.mapY-map02CellCenter(p.col,p.row).y)>=100))||{col:0,row:0};
export const TERRITORY_HOME=Object.freeze({...homeCell,...map02CellCenter(homeCell.col,homeCell.row),id:'capital'});
const basic=TROOPS.find(t=>t.mobileSourceId==='1000')||TROOPS.find(t=>t.mobileSourceId)||TROOPS[0];
const template=WORLD_NODES.find(n=>n.kind==='Dã địa'&&n.chapter===1)||WORLD_NODES[0];
const resources={flat:'food',veld:'food',forest:'timber',hill:'iron',mount:'stone',lake:'food',water:'food',bog:'food',wonderland:'gold',city:'gold'};
const keyOf=(col,row)=>'land-'+col+'-'+row;
const cache=new Map();
const positive=(n,max=9999999)=>Math.min(max,Math.max(0,Math.floor(Number(n)||0)));
const seed=(x,y)=>((Math.imul(x+17,73856093)^Math.imul(y+29,19349663))>>>0);
export function territoryAt(col,row){
 if(!Number.isInteger(col)||!Number.isInteger(row)||col<0||col>=cols||row<0||row>=rows)return null;
 if(col===homeCell.col&&row===homeCell.row)return {...TERRITORY_HOME,mapCol:col,mapRow:row,mapX:TERRITORY_HOME.x,mapY:TERRITORY_HOME.y,name:'Thành chính',kind:'Thành chính',mapTerrain:'city',level:1,chapter:1,capital:true};
 const known=namedByCell.get(col+','+row);if(known)return known;
 const id=keyOf(col,row);if(cache.has(id))return cache.get(id);
 const terrain=map02CellKind(col,row,named),p=map02CellCenter(col,row),distance=Math.hypot(col-homeCell.col,(row-homeCell.row)/2),level=terrain==='veld'?0:Math.min(10,1+Math.floor(distance/4)),n=seed(col,row);
 const count=2+level*2+n%4,power=count*8,kind=terrain==='wonderland'?'Tiên sơn':'Dã địa';
 const site={id,name:(MAP02_KIND_NAMES[terrain]||'Địa hình')+' · '+col+','+row,kind,chapter:1,level,commanderLevel:Math.max(1,level),mapCol:col,mapRow:row,mapX:p.x,mapY:p.y,mapTerrain:terrain,power,enemy:{...template.enemy,commander:'Thủ quân địa phương',formation:[{unitId:basic.id,count}]},loot:{[resources[terrain]||'food']:40+level*35},territoryGenerated:true};
 cache.set(id,site);return site;
}
export function territoryFind(kind,level,cx,cy,exclude=null){
 let best=null,dist=Infinity;
 for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){
  const n=territoryAt(col,row);
  if(!n||n.capital||n.id===exclude||n.mapTerrain!==kind||level!==null&&n.level!==level)continue;
  const d=Math.hypot(n.mapX-cx,n.mapY-cy);if(d<dist){dist=d;best=n;}
 }
 return best;
}
export function territorySite(id){
 if(id==='capital')return territoryAt(homeCell.col,homeCell.row);
 if(namedById.has(id))return namedById.get(id);
 const m=/^land-(\d{1,2})-(\d{1,2})$/.exec(String(id||''));if(!m)return null;
 const site=territoryAt(Number(m[1]),Number(m[2]));return site?.id===id?site:null;
}
export function territoryCapacity(s){return Math.min(150,8+2*positive(s.levels?.citadel,30)+Math.floor(positive(s.technologies?.['tech-19'],30)/2));}
export function territoryCount(s){return Object.entries(s.world?.territory||{}).filter(([id,r])=>r.owned&&territorySite(id)?.kind!=='Danh thành').length;}
export function territoryView(s,site,now=s.lastTickAt||Date.now()){
 if(!site)return null;
 const r=s.world?.territory?.[site.id]||{},owned=site.capital||!!r.owned||s.world?.captures?.includes(site.id),resource=resources[site.mapTerrain]||'food',level=site.capital?positive(s.levels?.citadel,30):site.level??1;
 const stockMax=Math.max(30,positive(site.loot?.[resource],100000)||40+35*level),regen=Math.max(0,Math.floor((now-(r.raidAt||0))/60000));
 const stock=Math.min(stockMax,(r.stock==null?stockMax:positive(r.stock,stockMax))+regen*Math.max(1,level));
 return {id:site.id,owned,owner:owned?'self':site.isBoss?'boss':'npc',resource,level,stock,stockMax,scouted:!!r.scouted||s.world?.scouted?.includes(site.id),garrison:r.garrison||{},production:owned&&!site.capital&&site.kind!=='Danh thành'?4+level*3:0,raidReadyAt:(r.raidAt||0)+60000};
}
export function normalizeTerritory(s,now){
 s.world??={};const result={};
 for(const [id,r] of Object.entries(s.world.territory||{})){
  const site=territorySite(id);if(!site||site.capital||site.isBoss||!r||typeof r!=='object')continue;
  const owned=!!r.owned||!!s.world.captures?.includes(id),max=territoryView({...s,world:{...s.world,territory:{}}},site,now).stockMax;
  const garrison=owned?Object.fromEntries(Object.entries(r.garrison||{}).filter(([k,v])=>TROOPS.some(t=>t.id===k)&&positive(v)>0).map(([k,v])=>[k,positive(v)])):{};
  result[id]={owned,scouted:!!r.scouted,...(r.stock!=null?{stock:positive(r.stock,max),raidAt:Math.min(now,positive(r.raidAt,Number.MAX_SAFE_INTEGER))}:{}),garrison};
 }
 s.world.territory=result;
}
export function territoryProduction(s){const out={};for(const [id,r] of Object.entries(s.world?.territory||{})){if(!r.owned)continue;const site=territorySite(id);if(!site)continue;const v=territoryView(s,site);out[v.resource]=(out[v.resource]||0)+v.production;}return out;}
export function territoryDistance(site){return Math.hypot((site.mapX-TERRITORY_HOME.x)/120,(site.mapY-TERRITORY_HOME.y)/72);}
export function validateTerritoryOrder(s,id,mode,now,unlocked){
 const site=territorySite(id);if(!site||site.capital||site.isBoss)throw Error('Mục tiêu có quy tắc riêng hoặc không hợp lệ.');
 if(!['raid','capture'].includes(mode))throw Error('Mệnh lệnh lãnh thổ không hợp lệ.');
 if(site.chapter>unlocked)throw Error('Khu vực chiến dịch chưa mở.');
 const v=territoryView(s,site,now);if(v.owned)throw Error('Đây là lãnh thổ của bạn.');
 if(mode==='capture'&&site.kind!=='Danh thành'&&territoryCount(s)>=territoryCapacity(s))throw Error('Đã hết hạn mức lãnh thổ.');
 if(mode==='raid'&&(v.stock<=0||v.raidReadyAt>now))throw Error('Trữ lượng đang hồi phục; hãy quay lại sau.');
 return site;
}
export function territoryCombatNode(s,q){
 if(!q?.territoryOrder)return null;
 const site=territorySite(q.nodeId);if(!site||site.capital||site.isBoss)throw Error('INVALID_TERRITORY_TARGET');
 const v=territoryView(s,site,q.startAt);
 return {...site,loot:q.territoryOrder==='raid'?{[v.resource]:v.stock}:{},isBoss:false};
}
export function settleTerritory(s,q,node,victory,now){
 if(!q?.territoryOrder||!victory)return;
 const r=s.world.territory[node.id]||{owned:false,scouted:false,garrison:{}};
 if(q.territoryOrder==='capture'){r.owned=true;r.scouted=true;}
 else {r.stock=0;r.raidAt=now;r.scouted=true;}
 s.world.territory[node.id]=r;
}
export function territoryLocalAction(s,a,now,unlocked,debit){
 const site=territorySite(a.nodeId);if(!site||site.capital||site.isBoss)throw Error('Ô đất không hợp lệ.');
 if(site.chapter>unlocked)throw Error('Khu vực chưa mở.');
 const v=territoryView(s,site,now),r=s.world.territory[site.id]||{owned:false,scouted:false,garrison:{}};
 if(s.queues.march?.nodeId===site.id)throw Error('Đang có quân hành quân tới ô này.');
 if(a.type==='territoryScout'){if(v.owned)throw Error('Đã thuộc quyền quản lý.');debit({gold:3+v.level});r.scouted=true;}
 else {
  if(!v.owned)throw Error('Bạn chưa sở hữu ô đất này.');
  if(a.type==='territoryAbandon'){
   if(site.kind==='Danh thành')throw Error('Danh thành quản lý theo cơ chế thành phụ; không thể bỏ bằng lệnh đất.');
   for(const [id,n] of Object.entries(r.garrison||{}))s.army[id]=(s.army[id]||0)+n;
   r.owned=false;r.garrison={};
  }else if(a.type==='territoryGarrison'||a.type==='territoryRecall'){
   const id=String(a.troopId||''),n=positive(a.count);
   if(!TROOPS.some(t=>t.id===id)||!n)throw Error('Chọn binh chủng và số quân hợp lệ.');
   r.garrison??={};r.owned=true;
   if(a.type==='territoryGarrison'){
    if((s.army[id]||0)<n)throw Error('Không đủ quân dự bị.');
    if(Object.values(r.garrison).reduce((x,y)=>x+y,0)+n>1000+v.level*1000)throw Error('Vượt sức chứa đồn trú.');
    s.army[id]-=n;if(!s.army[id])delete s.army[id];r.garrison[id]=(r.garrison[id]||0)+n;
   }else{
    if((r.garrison[id]||0)<n)throw Error('Không đủ quân đồn trú.');
    r.garrison[id]-=n;if(!r.garrison[id])delete r.garrison[id];s.army[id]=(s.army[id]||0)+n;
   }
  }else throw Error('Lệnh lãnh thổ không hợp lệ.');
 }
 s.world.territory[site.id]=r;return site;
}
