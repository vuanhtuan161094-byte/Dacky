// MAP02-R5 offline territory rules. Numeric curves are local simulated values, not live-server rules.
import {WORLD_NODES,TROOPS,IMMORTAL_MOUNTAINS} from './catalog.js';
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
const cache=new Map(),baseCache=new Map();
let cacheGeneration='';
export const TERRITORY_REFRESH_MS=24*60*60*1000;
const ordinary=['veld','flat','forest','mount','lake','hill','bog'];
const mix=n=>{n=Math.imul(n^(n>>>16),0x7feb352d);n=Math.imul(n^(n>>>15),0x846ca68b);return (n^(n>>>16))>>>0;};
const unit=n=>mix(n)/4294967296;
const snapshot=n=>({terrain:n.mapTerrain,level:n.level,guardCount:n.enemy.formation[0].count});
const positive=(n,max=9999999)=>Math.min(max,Math.max(0,Math.floor(Number(n)||0)));
const seed=(x,y)=>((Math.imul(x+17,73856093)^Math.imul(y+29,19349663))>>>0);
const mountainBySource=new Map(IMMORTAL_MOUNTAINS.map(m=>[m.legacySourceId,m]));
export function territoryShrines(state){return Object.keys(state?.world?.territoryShrines||{}).map(id=>territorySite(id,state)).filter(n=>n?.specialMountain);}
function initShrines(s){
 if(s.world.territoryShrines&&typeof s.world.territoryShrines==='object')return;
 const placed={},used=new Set(),records=s.world.territory||{},active=s.queues?.march?.nodeId;
 const pool=IMMORTAL_MOUNTAINS.filter(m=>m.legacyLevel>=1&&m.legacyLevel<=8).sort((a,b)=>a.legacySourceId-b.legacySourceId);
 const tiers=[...new Set(pool.map(m=>m.legacyLevel))].sort((a,b)=>a-b);
 // Fixed distribution per save: avoid every existing territory record and marching target.
 // 6x6 geographic zones, each gets one source-backed shrine.
 for(let iy=0;iy<6;iy++)for(let ix=0;ix<6;ix++){
  const index=iy*6+ix,tx=ix*6+2+(index%2),ty=iy*12+5+(index%3),candidates=[];
  for(let row=Math.max(1,ty-5);row<=Math.min(rows-2,ty+5);row++)for(let col=Math.max(1,tx-2);col<=Math.min(cols-2,tx+2);col++){
   const id=keyOf(col,row),p=map02CellCenter(col,row);
   if(records[id]||id===active||namedByCell.has(col+','+row)||col===homeCell.col&&row===homeCell.row||placed[id]||map02CellKind(col,row,named)==='water')continue;
   if(named.some(n=>Math.abs(n.mapX-p.x)<120&&Math.abs(n.mapY-p.y)<75))continue;
   candidates.push({id,d:Math.hypot(col-tx,(row-ty)/2)});
  }
  candidates.sort((a,b)=>a.d-b.d||a.id.localeCompare(b.id));
  if(!candidates.length)continue;
  const tier=tiers[index%tiers.length],options=pool.filter(m=>m.legacyLevel===tier&&!used.has(m.legacySourceId)),m=options[(index*11)%options.length]||pool.find(m=>!used.has(m.legacySourceId));
  if(!m)continue;placed[candidates[0].id]=m.legacySourceId;used.add(m.legacySourceId);
 }
 s.world.territoryShrines=placed;
}
// Fixed landmark footprint: reserve unoccupied adjacent tiles only. Existing claims,
 // scouts, active marches and all named anchors always take precedence.
function initLandmarkCells(s){
 if(s.world.landmarkCells&&typeof s.world.landmarkCells==='object')return;
 const used=new Set([...named.map(n=>keyOf(n.mapCol,n.mapRow)),keyOf(homeCell.col,homeCell.row),...Object.keys(s.world.territoryShrines||{}),...Object.keys(s.world.territory||{}),s.queues?.march?.nodeId]),reserved={};
 const landmarks=[territoryAt(homeCell.col,homeCell.row,s),...named.filter(n=>n.mapTerrain==='city').sort((a,b)=>Number(b.isBoss)-Number(a.isBoss)||b.level-a.level),...territoryShrines(s).filter(n=>n.level>=4)];
 for(const n of landmarks){
  const goal=n.capital||n.isBoss?6:n.specialMountain?3:4,chosen=[n];
  while(chosen.length<goal){
   const candidates=[];
   for(let row=Math.max(0,n.mapRow-3);row<=Math.min(rows-1,n.mapRow+3);row++)for(let col=Math.max(0,n.mapCol-2);col<=Math.min(cols-1,n.mapCol+2);col++){
    const id=keyOf(col,row),p=map02CellCenter(col,row);
    if(used.has(id)||map02CellKind(col,row,named)==='water')continue;
    if(!chosen.some(x=>Math.abs(p.x-x.mapX)===60&&Math.abs(p.y-x.mapY)===36))continue;
    candidates.push({id,mapCol:col,mapRow:row,mapX:p.x,mapY:p.y,d:Math.hypot((p.x-n.mapX)/60,(p.y-n.mapY)/36)});
   }
   candidates.sort((a,b)=>a.d-b.d||a.id.localeCompare(b.id));
   if(!candidates.length)break;const p=candidates[0];chosen.push(p);used.add(p.id);reserved[p.id]=n.id;
  }
 }
 s.world.landmarkCells=reserved;
}
export function territoryAt(col,row,state=null){
 if(!Number.isInteger(col)||!Number.isInteger(row)||col<0||col>=cols||row<0||row>=rows)return null;
 if(col===homeCell.col&&row===homeCell.row)return {...TERRITORY_HOME,mapCol:col,mapRow:row,mapX:TERRITORY_HOME.x,mapY:TERRITORY_HOME.y,name:'Thành chính',kind:'Thành chính',mapTerrain:'city',level:1,chapter:1,capital:true};
 const known=namedByCell.get(col+','+row);if(known)return known;
 const id=keyOf(col,row),epoch=positive(state?.world?.territoryEpoch,10000000),worldSeed=epoch?Number(state?.profile?.createdAt||0)>>>0:0,generation=epoch+':'+worldSeed;
 if(cacheGeneration!==generation){cache.clear();cacheGeneration=generation;}
 const mountain=mountainBySource.get(Number(state?.world?.territoryShrines?.[id]));
 if(mountain){const p=map02CellCenter(col,row);return {id,name:mountain.name,kind:'Tiên Sơn',mapTerrain:'wonderland',level:mountain.legacyLevel,chapter:mountain.chapter||1,mapCol:col,mapRow:row,mapX:p.x,mapY:p.y,specialMountain:true,legacySourceId:mountain.legacySourceId,floorCount:mountain.legacyFloorCount,loot:{},power:mountain.power,enemy:{formation:[]},territoryGenerated:true};}
 const landmarkId=state?.world?.landmarkCells?.[id];
 if(landmarkId&&!state.world.territory?.[id]&&state.queues?.march?.nodeId!==id){const p=map02CellCenter(col,row);return {id,landmarkId,landmarkReserved:true,name:'Khuôn viên công trình',kind:'Khuôn viên',mapTerrain:'flat',level:0,chapter:1,mapCol:col,mapRow:row,mapX:p.x,mapY:p.y,loot:{}};}
 const saved=state?.world?.territory?.[id],frozen=saved&&[...ordinary,'water'].includes(saved.terrain)&&Number.isInteger(saved.level)&&saved.level>=0&&saved.level<=10&&positive(saved.guardCount,1000)>0;
 if(!frozen&&cache.has(id))return cache.get(id);
 if(!baseCache.has(id))baseCache.set(id,map02CellKind(col,row,named));
 const base=baseCache.get(id),p=map02CellCenter(col,row),distance=Math.hypot(col-homeCell.col,(row-homeCell.row)/2),n=seed(col,row);
 const roll=mix(n^worldSeed^Math.imul(epoch,0x9e3779b1)),v=unit(roll),near=Math.min(10,3+Math.floor(distance/4));
 const terrain=frozen?saved.terrain:!epoch||base==='water'?base:v<.10?'veld':v<.36?'flat':v<.57?'forest':v<.71?'mount':v<.84?'lake':v<.95?'hill':'bog';
 const level=frozen?saved.level:terrain==='veld'?0:epoch?1+Math.floor(unit(roll^0xa511e9b3)*near):Math.min(10,1+Math.floor(distance/4));
 const count=frozen?positive(saved.guardCount,1000):2+level*2+(epoch?mix(roll^0x45d9f3b)%4:n%4),power=count*8,kind=terrain==='wonderland'?'Tiên sơn':'Dã địa';
 const site={id,name:(MAP02_KIND_NAMES[terrain]||'Địa hình')+' · '+col+','+row,kind,chapter:1,level,commanderLevel:Math.max(1,level),mapCol:col,mapRow:row,mapX:p.x,mapY:p.y,mapTerrain:terrain,power,enemy:{...template.enemy,commander:'Thủ quân địa phương',formation:[{unitId:basic.id,count}]},loot:{[resources[terrain]||'food']:40+level*35},territoryGenerated:true};
 if(!frozen)cache.set(id,site);return site;
}
export function territoryFind(kind,level,cx,cy,exclude=null,state=null){
 let best=null,dist=Infinity;
 for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){
  const n=territoryAt(col,row,state);
  if(!n||n.capital||n.landmarkReserved||n.id===exclude||n.mapTerrain!==kind||level!==null&&n.level!==level||kind==='wonderland'&&Object.keys(state?.world?.territoryShrines||{}).length&&!n.specialMountain)continue;
  const d=Math.hypot(n.mapX-cx,n.mapY-cy);if(d<dist){dist=d;best=n;}
 }
 return best;
}
export function territorySite(id,state=null){
 if(id==='capital')return territoryAt(homeCell.col,homeCell.row,state);
 if(namedById.has(id))return namedById.get(id);
 const m=/^land-(\d{1,2})-(\d{1,2})$/.exec(String(id||''));if(!m)return null;
 const site=territoryAt(Number(m[1]),Number(m[2]),state);return site?.id===id?site:null;
}
export function territoryCapacity(s){return Math.min(150,8+2*positive(s.levels?.citadel,30)+Math.floor(positive(s.technologies?.['tech-19'],30)/2));}
export function territoryCount(s){return Object.entries(s.world?.territory||{}).filter(([id,r])=>r.owned&&territorySite(id,s)?.kind!=='Danh thành').length;}
export function territoryView(s,site,now=s.lastTickAt||Date.now()){
 if(!site)return null;
 const r=s.world?.territory?.[site.id]||{},owned=site.capital||!!r.owned||s.world?.captures?.includes(site.id),resource=resources[site.mapTerrain]||'food',level=site.capital?positive(s.levels?.citadel,30):site.level??1;
 const stockMax=Math.max(30,positive(site.loot?.[resource],100000)||40+35*level),regen=Math.max(0,Math.floor((now-(r.raidAt||0))/60000));
 const stock=Math.min(stockMax,(r.stock==null?stockMax:positive(r.stock,stockMax))+regen*Math.max(1,level));
 return {id:site.id,owned,owner:owned?'self':site.isBoss?'boss':'npc',resource,level,stock,stockMax,scouted:!!r.scouted||s.world?.scouted?.includes(site.id),garrison:r.garrison||{},production:owned&&!site.capital&&site.kind!=='Danh thành'?4+level*3:0,raidReadyAt:(r.raidAt||0)+60000};
}
// One persisted generation clock; snapshots protect owned land and active battles across refreshes.
export function normalizeTerritory(s,now,fresh=false){
 s.world??={};
 s.world.territory??={};
 initShrines(s);
 initLandmarkCells(s);
 const epoch=positive(s.world.territoryEpoch,10000000);
 s.world.territoryEpoch=fresh?1:epoch;
 const rawNext=Number(s.world.territoryRefreshAt),next=Number.isFinite(rawNext)&&rawNext>0?Math.min(rawNext,now+TERRITORY_REFRESH_MS):now+TERRITORY_REFRESH_MS;
 const elapsed=now>=next?1+Math.floor((now-next)/TERRITORY_REFRESH_MS):0;
 const result={},active=s.queues?.march?.territoryOrder?s.queues.march.nodeId:null;
 const records={...s.world.territory};if(active&&!records[active])records[active]={};
 for(const [id,r] of Object.entries(records)){
  const site=territorySite(id,s);if(!site||site.capital||site.landmarkReserved||site.specialMountain||site.isBoss||!r||typeof r!=='object')continue;
  const owned=!!r.owned||!!s.world.captures?.includes(id);
  if(elapsed&&site.territoryGenerated&&!owned&&id!==active)continue;
  const max=territoryView(s,site,now).stockMax;
  const garrison=owned?Object.fromEntries(Object.entries(r.garrison||{}).filter(([k,v])=>TROOPS.some(t=>t.id===k)&&positive(v)>0).map(([k,v])=>[k,positive(v)])):{};
  result[id]={owned,scouted:!!r.scouted,...(r.stock!=null?{stock:positive(r.stock,max),raidAt:Math.min(now,positive(r.raidAt,Number.MAX_SAFE_INTEGER))}:{}),garrison,...(site.territoryGenerated&&(owned||id===active||r.terrain)?snapshot(site):{})};
 }
 s.world.territory=result;
 if(elapsed)s.world.territoryEpoch=Math.min(10000000,s.world.territoryEpoch+elapsed);
 s.world.territoryRefreshAt=next+elapsed*TERRITORY_REFRESH_MS;
 normalizeTerritoryThreat(s,now);
}
export function territoryProduction(s){const out={};for(const [id,r] of Object.entries(s.world?.territory||{})){if(!r.owned)continue;const site=territorySite(id,s);if(!site)continue;const v=territoryView(s,site);out[v.resource]=(out[v.resource]||0)+v.production;}return out;}
export function territoryDistance(site){return Math.hypot((site.mapX-TERRITORY_HOME.x)/120,(site.mapY-TERRITORY_HOME.y)/72);}
export function validateTerritoryOrder(s,id,mode,now,unlocked){
 const site=territorySite(id,s);if(!site||site.capital||site.landmarkReserved||site.specialMountain||site.isBoss)throw Error('Mục tiêu có quy tắc riêng hoặc không hợp lệ.');
 if(!['raid','capture'].includes(mode))throw Error('Mệnh lệnh lãnh thổ không hợp lệ.');
 if(site.chapter>unlocked)throw Error('Khu vực chiến dịch chưa mở.');
 const v=territoryView(s,site,now);if(v.owned)throw Error('Đây là lãnh thổ của bạn.');
 if(mode==='capture'&&site.kind!=='Danh thành'&&territoryCount(s)>=territoryCapacity(s))throw Error('Đã hết hạn mức lãnh thổ.');
 if(mode==='raid'&&(v.stock<=0||v.raidReadyAt>now))throw Error('Trữ lượng đang hồi phục; hãy quay lại sau.');
 return site;
}
export function territoryCombatNode(s,q){
 if(!q?.territoryOrder)return null;
 const site=territorySite(q.nodeId,s);if(!site||site.capital||site.landmarkReserved||site.specialMountain||site.isBoss)throw Error('INVALID_TERRITORY_TARGET');
 const v=territoryView(s,site,q.startAt);
 return {...site,loot:q.territoryOrder==='raid'?{[v.resource]:v.stock}:{},isBoss:false};
}
export function settleTerritory(s,q,node,victory,now){
 if(!q?.territoryOrder||!victory)return;
 const r=s.world.territory[node.id]||{owned:false,scouted:false,garrison:{}};
 if(node.territoryGenerated)Object.assign(r,snapshot(node));
 if(q.territoryOrder==='capture'){r.owned=true;r.scouted=true;}
 else {r.stock=0;r.raidAt=now;r.scouted=true;}
 s.world.territory[node.id]=r;
}
export function territoryLocalAction(s,a,now,unlocked,debit){
 const site=territorySite(a.nodeId,s);if(!site||site.capital||site.landmarkReserved||site.specialMountain||site.isBoss)throw Error('Ô đất không hợp lệ.');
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

// R8: bounded offline NPC pressure; resolve battles using the existing army runtime.
export const TERRITORY_NPC_INTERVAL=6*3600000,TERRITORY_NPC_WARNING=10*60000;
export function territoryOwnedSites(s){
 const ids=new Set([...Object.keys(s.world?.territory||{}).filter(id=>s.world.territory[id].owned),...(s.world?.captures||[])]);
 return [...ids].map(id=>territorySite(id,s)).filter(n=>n&&!n.capital&&!n.specialMountain).sort((a,b)=>a.name.localeCompare(b.name,'vi'));
}
function normalizeTerritoryThreat(s,now){
 const w=s.world,r=w.territoryThreat,site=r&&territorySite(r.nodeId,s);
 w.territoryThreat=site?.territoryGenerated&&!site.specialMountain&&w.territory[site.id]?.owned&&Number.isFinite(r.finishAt)&&Number.isFinite(r.startAt)&&r.finishAt>=r.startAt?{nodeId:site.id,startAt:Math.min(now,r.startAt),finishAt:Math.min(now+TERRITORY_NPC_WARNING,r.finishAt),seed:Number(r.seed)>>>0}:null;
 const n=Number(w.territoryNextThreatAt);
 w.territoryNextThreatAt=Number.isFinite(n)&&n>0?Math.min(n,now+TERRITORY_NPC_INTERVAL):now+TERRITORY_NPC_INTERVAL;
 w.territoryDefenseLog=Array.isArray(w.territoryDefenseLog)?w.territoryDefenseLog.filter(r=>r&&typeof r.nodeId==='string'&&Number.isFinite(r.at)).slice(0,30):[];
}
export function territoryThreatTick(s,now,resolveBattle){
 const w=s.world;let result=null;
 if(w.territoryThreat&&now>=w.territoryThreat.finishAt){
  const q=w.territoryThreat,n=territorySite(q.nodeId,s),r=w.territory[q.nodeId];
  if(n&&r?.owned){
   const sent=Object.fromEntries(Object.entries(r.garrison||{}).filter(([,v])=>v>0)),enemy=n.enemy.formation.map(t=>({id:t.unitId,count:Math.max(1,Math.ceil(t.count*1.5))}));
   const battle=Object.keys(sent).length?resolveBattle({site:n,sent,enemy,seed:q.seed,battleId:'territory-defense:'+q.nodeId+':'+q.startAt}):null;
   const settlement=battle?.settlement?.[0]||{remaining:{},dead:{},wounded:{}},held=!!battle&&battle.winner!==1&&Object.values(settlement.remaining).some(v=>v>0);
   for(const [id,v] of Object.entries(settlement.wounded))if(v>0)s.wounded[id]=(s.wounded[id]||0)+v;
   r.garrison=Object.fromEntries(Object.entries(settlement.remaining).filter(([,v])=>v>0));
   if(!held){for(const [id,v] of Object.entries(r.garrison))s.army[id]=(s.army[id]||0)+v;r.garrison={};r.owned=false;r.scouted=false;}
   result={type:'territoryDefense',target:'Phòng thủ · '+n.name,nodeId:n.id,at:now,victory:held,ownPower:Object.values(sent).reduce((a,b)=>a+b,0),enemyPower:enemy.reduce((a,b)=>a+b.count,0),troopsSent:sent,dead:settlement.dead,wounded:settlement.wounded,loot:{},rounds:battle?.rounds||[],combatBattleId:battle?.battleId,evidence:'SIMULATED',territoryOutcome:held?'Giữ đất':'Mất đất'};
   w.territoryDefenseLog.unshift({nodeId:n.id,name:n.name,at:now,held,dead:Object.values(settlement.dead).reduce((a,b)=>a+b,0),wounded:Object.values(settlement.wounded).reduce((a,b)=>a+b,0)});
   w.territoryDefenseLog=w.territoryDefenseLog.slice(0,30);
  }
  w.territoryThreat=null;w.territoryNextThreatAt=now+TERRITORY_NPC_INTERVAL;
 }
 if(!w.territoryThreat&&now>=w.territoryNextThreatAt){
  const candidates=territoryOwnedSites(s).filter(n=>n.territoryGenerated&&!n.specialMountain&&n.mapTerrain!=='water'&&s.queues?.march?.nodeId!==n.id);
  if(candidates.length){const n=candidates[mix(Math.floor(now/TERRITORY_NPC_INTERVAL))%candidates.length];w.territoryThreat={nodeId:n.id,startAt:now,finishAt:now+TERRITORY_NPC_WARNING,seed:mix(seed(n.mapCol,n.mapRow)^Math.floor(now/1000))};}
  w.territoryNextThreatAt=now+TERRITORY_NPC_INTERVAL;
 }
 return result;
}
