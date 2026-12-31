import {PLAYER_PRODUCTION_MULTIPLIER} from './production-policy.js';
import {g03Target,g03Orders} from './g03-ledger.js';
import {g02Site,g02Owner,g02RaidStock} from './g02-factions.js';
import {D06_CAPITAL,D06_MOUNTAINS,D06_STRONGPOINTS,D06_FIELDS,d06Terrain,D06_LAND_ROWS,d06Route} from './d06-world.js';
// MAP02-R5 offline territory rules. Numeric curves are local simulated values, not live-server rules.
import {warningDuration} from './d05-governance.js';
import {d08Troop} from './d08-runtime.js';
import {landReach,landReachable,namedCityCap,namedCityCount} from './d06-geography.js';
import {revokeCity} from './d06-city-services.js';
import {threatAllowed,reserveNpcForce,releaseNpcForce} from './d06-npc-reserve.js';
import {WORLD_NODES,TROOPS,IMMORTAL_MOUNTAINS} from './catalog.js';
import {MAP02_WORLD,MAP02_KIND_NAMES,map02Layout,map02CellCenter,map02CellKind} from './map02-renderer.js';
const {cols,rows}=MAP02_WORLD;
const named=map02Layout(WORLD_NODES),namedById=new Map(named.map(n=>[n.id,n])),namedByCell=new Map(named.map(n=>[n.mapCol+','+n.mapRow,n]));
const first=namedById.get('node-001')||named[0];
const homeCell={col:D06_CAPITAL.x,row:D06_CAPITAL.y};
export const TERRITORY_HOME=Object.freeze({...homeCell,...map02CellCenter(homeCell.col,homeCell.row),id:'capital'});
const basic=TROOPS.find(t=>t.mobileSourceId==='1000')||TROOPS.find(t=>t.mobileSourceId)||TROOPS[0];
const template=WORLD_NODES.find(n=>n.kind==='Dã địa'&&n.chapter===1)||WORLD_NODES[0];
const resources={flat:'food',veld:'food',forest:'timber',hill:'iron',mount:'stone',lake:'food',water:'food',bog:'food',wonderland:'gold',city:'gold'};
const keyOf=(col,row)=>'land-'+col+'-'+row;
const cache=new Map(),baseCache=new Map();
let cacheGeneration='';
export const TERRITORY_REFRESH_MS=6*60*60*1000;
const ordinary=['veld','flat','forest','mount','lake','hill','bog'];
const mix=n=>{n=Math.imul(n^(n>>>16),0x7feb352d);n=Math.imul(n^(n>>>15),0x846ca68b);return (n^(n>>>16))>>>0;};
const unit=n=>mix(n)/4294967296;
const snapshot=n=>({terrain:n.mapTerrain,level:n.level,guardCount:n.enemy.formation[0].count});
const positive=(n,max=9999999)=>Math.min(max,Math.max(0,Math.floor(Number(n)||0)));
const seed=(x,y)=>((Math.imul(x+17,73856093)^Math.imul(y+29,19349663))>>>0);
const mountainBySource=new Map(IMMORTAL_MOUNTAINS.map(m=>[m.legacySourceId,m]));
export function territoryShrines(state){return Object.keys(state?.world?.territoryShrines||{}).map(id=>territorySite(id,state)).filter(n=>n?.specialMountain);}
function initShrines(s){
 if(s.world.d06MapVersion===1)return;
 const old=s.world.territoryShrines||{},landmarks=s.world.landmarkCells||{},records=s.world.territory||{},active=new Set(g03Orders(s).map(q=>q.nodeId));
 const archive=s.d08Runtime??={};archive.legacyMap={shrines:old,landmarks};archive.mapAnchorConflicts=[];
 const placed={},reserved={},used=new Set([keyOf(homeCell.col,homeCell.row),...named.map(n=>keyOf(n.mapCol,n.mapRow))]);
 // MAP11 owner revision: design w/h are historical presentation metadata, not playable land reservations.
 for(const a of D06_MOUNTAINS){const id=keyOf(a.design.x,a.design.y);if(used.has(id)||records[id]||active.has(id)){archive.mapAnchorConflicts.push({kind:'mountain',sourceId:a.id,cell:id});continue;}placed[id]=a.id;used.add(id);}
 for(const a of [...D06_STRONGPOINTS,...D06_FIELDS]){const id=keyOf(a.design.x,a.design.y);if(used.has(id)||records[id]||active.has(id)){archive.mapAnchorConflicts.push({kind:'encounter',sourceId:a.id,cell:id});continue;}reserved[id]=id;used.add(id);}
 s.world.territoryShrines=placed;s.world.landmarkCells=reserved;s.world.d06MapVersion=1;
}
function initLandmarkCells(s){
 if(s.world.d06MapVersion!==1)initShrines(s);
 // Idempotent Save v4 migration: release only auxiliary reservations. Preserve all existing
 // shrine/city anchors, encounter self-anchors, territory records and army/convoy ledgers.
 const cells=s.world.landmarkCells||{};
 for(const [id,owner] of Object.entries(cells))if(id!==owner)delete cells[id];
 s.world.landmarkCells=cells;
}
export function territoryAt(col,row,state=null){
 if(!Number.isInteger(col)||!Number.isInteger(row)||col<0||col>=cols||row<0||row>=rows)return null;
 if(col===homeCell.col&&row===homeCell.row)return {...TERRITORY_HOME,mapCol:col,mapRow:row,mapX:TERRITORY_HOME.x,mapY:TERRITORY_HOME.y,name:'Thành chính',kind:'Thành chính',mapTerrain:'city',level:1,chapter:1,capital:true};
 const known=namedByCell.get(col+','+row);if(known)return g02Site(state,known);
 const id=keyOf(col,row),epoch=positive(state?.world?.territoryEpoch,10000000),worldSeed=epoch?Number(state?.profile?.createdAt||0)>>>0:0,generation=epoch+':'+worldSeed;
 if(cacheGeneration!==generation){cache.clear();cacheGeneration=generation;}
 const mountain=mountainBySource.get(Number(state?.world?.territoryShrines?.[id]));
 if(mountain){const p=map02CellCenter(col,row);return {id,name:mountain.name,kind:'Tiên Sơn',mapTerrain:'wonderland',level:mountain.legacyLevel,chapter:mountain.chapter||1,mapCol:col,mapRow:row,mapX:p.x,mapY:p.y,specialMountain:true,legacySourceId:mountain.legacySourceId,floorCount:mountain.legacyFloorCount,loot:{},power:mountain.power,enemy:{formation:[]},territoryGenerated:true};}
 const landmarkId=state?.world?.landmarkCells?.[id];
 if(landmarkId&&!state.world.territory?.[id]&&!g03Target(state,id)){const p=map02CellCenter(col,row);return {id,landmarkId,landmarkReserved:true,name:'Khuôn viên công trình',kind:'Khuôn viên',mapTerrain:'flat',level:0,chapter:1,mapCol:col,mapRow:row,mapX:p.x,mapY:p.y,loot:{}};}
 const saved=state?.world?.territory?.[id],frozen=saved&&[...ordinary,'water'].includes(saved.terrain)&&Number.isInteger(saved.level)&&saved.level>=0&&saved.level<=30&&positive(saved.guardCount,9999999)>0;
 if(!frozen&&cache.has(id))return cache.get(id);
 if(!baseCache.has(id)){if(baseCache.size>16000)baseCache.clear();baseCache.set(id,map02CellKind(col,row,named));}
 const base=baseCache.get(id),p=map02CellCenter(col,row),distance=Math.hypot(col-homeCell.col,(row-homeCell.row)/2),n=seed(col,row);
 const generated=d06Terrain(col,row,epoch),terrain=frozen?saved.terrain:generated.kind,level=frozen?saved.level:generated.level;
 const count=frozen?positive(saved.guardCount,9999999):2+level*2+(n%4),power=count*8,kind=terrain==='wonderland'?'Tiên sơn':'Dã địa';
 const site={id,name:(MAP02_KIND_NAMES[terrain]||'Địa hình')+' · '+col+','+row,kind,chapter:1,level,cellId:'cell:'+col+':'+row,fixedTerrain:generated.fixed,commanderLevel:Math.max(1,level),mapCol:col,mapRow:row,mapX:p.x,mapY:p.y,mapTerrain:terrain,power,enemy:{...template.enemy,commander:'Thủ quân địa phương',formation:[{unitId:basic.id,count}]},loot:{[resources[terrain]||'food']:D06_LAND_ROWS[level-1]?.stock||0},territoryGenerated:true};
 if(!frozen){if(cache.size>16000)cache.clear();cache.set(id,site);}return site;
}
export function territoryFind(kind,level,cx,cy,exclude=null,state=null,accept=null){
 let best=null,dist=Infinity;
 const cc=Math.max(0,Math.min(cols-1,Math.floor(cx/120))),cr=Math.max(0,Math.min(rows-1,Math.floor(cy/36)));
 for(let radius=0;radius<=512;radius+=16){const lowR=Math.max(0,cr-radius),highR=Math.min(rows-1,cr+radius),lowC=Math.max(0,cc-radius),highC=Math.min(cols-1,cc+radius);
 for(let row=lowR;row<=highR;row++)for(let col=lowC;col<=highC;col++){
  if(radius>0&&Math.max(Math.abs(row-cr),Math.abs(col-cc))<=radius-16)continue;
  const n=territoryAt(col,row,state);
  if(!n||n.capital||n.landmarkReserved||n.id===exclude||n.mapTerrain!==kind||level!==null&&n.level!==level||kind==='wonderland'&&Object.keys(state?.world?.territoryShrines||{}).length&&!n.specialMountain)continue;
  const d=Math.hypot(n.mapX-cx,n.mapY-cy);if(d<dist&&(!accept||accept(n))){dist=d;best=n;}
 }
 if(best&&dist<radius*36)break;}
 return best;
}
export function territorySite(id,state=null){
 if(id==='capital')return territoryAt(homeCell.col,homeCell.row,state);
 if(namedById.has(id))return g02Site(state,namedById.get(id));
 const m=/^land-(\d{1,3})-(\d{1,3})$/.exec(String(id||''));if(!m)return null;
 const site=territoryAt(Number(m[1]),Number(m[2]),state);return site?.id===id?site:null;
}
export function territoryCapacity(s){return Math.min(150,8+2*positive(s.levels?.citadel,30)+Math.floor(positive(s.technologies?.['tech-19'],30)/2));}
export function territoryCount(s){return Object.entries(s.world?.territory||{}).filter(([id,r])=>r.owned&&territorySite(id,s)?.kind!=='Danh thành').length;}
export function territoryView(s,site,now=s.lastTickAt||Date.now(),reach=null){
 if(!site)return null;
 const r=s.world?.territory?.[site.id]||{},owned=site.capital||(g02Owner(s,site.id)!==null?g02Owner(s,site.id)==='self':!!r.owned||s.world?.captures?.includes(site.id)),resource=resources[site.mapTerrain]||'food',level=site.capital?positive(s.levels?.citadel,30):site.level??1;
 const stockMax=D06_LAND_ROWS[level-1]?.stock??0,regen=Math.max(0,(now-(r.raidAt||0))/3600000);
 const connected=!site.territoryGenerated||!owned||landReachable(reach||landReach(s,TERRITORY_HOME,territorySite),site);
 const stock=g02RaidStock(s,site.id)??Math.min(stockMax,(r.stock==null?stockMax:positive(r.stock,stockMax))+Math.floor(regen*Math.ceil(stockMax/24)));
 return {id:site.id,owned,owner:owned?'self':site.isBoss?'boss':'npc',factionOwner:g02Owner(s,site.id),resource,level,stock,stockMax,scouted:!!r.scouted||s.world?.scouted?.includes(site.id),garrison:r.garrison||{},occupation:r.occupation??null,connected,withdrawing:!!r.withdrawing,supplyFood:r.supplyFood||0,shortageHours:r.shortageHours||0,production:owned&&connected&&!r.withdrawing&&Object.values(r.garrison||{}).some(n=>n>0)&&!site.capital&&site.kind!=='Danh thành'?PLAYER_PRODUCTION_MULTIPLIER*(D06_LAND_ROWS[level-1]?.productionPerHour||0):0,raidReadyAt:(r.raidAt||0)+600000};
}
// One persisted generation clock; snapshots protect owned land and active battles across refreshes.
export function normalizeTerritory(s,now,fresh=false){
 s.world??={};
 s.world.territory??={};
 initShrines(s);
 initLandmarkCells(s);
 const epoch=positive(s.world.territoryEpoch,10000000);
 s.world.territoryEpoch=fresh?Math.floor(now/TERRITORY_REFRESH_MS):epoch;
 const rawNext=Number(s.world.territoryRefreshAt),next=Number.isFinite(rawNext)&&rawNext>0?Math.min(rawNext,now+TERRITORY_REFRESH_MS):now+TERRITORY_REFRESH_MS;
 const elapsed=now>=next?1+Math.floor((now-next)/TERRITORY_REFRESH_MS):0;
 const reach=landReach(s,TERRITORY_HOME,territorySite),result={},active=new Set(g03Orders(s).filter(q=>q.territoryOrder||q.phase==='OCCUPYING').map(q=>q.nodeId));
 const records={...s.world.territory};for(const id of s.world.captures||[])if(territorySite(id,s)?.kind==='Danh thành')records[id]??={owned:true};for(const id of active)records[id]??={};
 for(const [id,r] of Object.entries(records)){
  const site=territorySite(id,s);if(!site||site.capital||site.landmarkReserved||site.specialMountain||site.isBoss||!r||typeof r!=='object')continue;
  const owned=g02Owner(s,id)!==null?g02Owner(s,id)==='self':!!r.owned||!!s.world.captures?.includes(id);
  if(elapsed&&site.territoryGenerated&&!owned&&!active.has(id)){const view=territoryView(s,site,now,reach);if(r.stock==null||view.stock>=view.stockMax&&now>=view.raidReadyAt)continue;}
  const max=territoryView(s,site,now,reach).stockMax;
  const garrison=owned?Object.fromEntries(Object.entries(r.garrison||{}).filter(([k,v])=>TROOPS.some(t=>t.id===k)&&positive(v)>0).map(([k,v])=>[k,positive(v)])):{};
  result[id]={owned,scouted:!!r.scouted,...(r.occupation&&active.has(id)?{occupation:r.occupation}:{}),...(r.ownerVersion?{ownerVersion:positive(r.ownerVersion,Number.MAX_SAFE_INTEGER)}:{}),...(r.withdrawing?{withdrawing:true}:{}),supplyFood:Math.max(0,Number(r.supplyFood)||0),shortageHours:Math.min(12,Math.max(0,Number(r.shortageHours)||0)),...(r.stock!=null?{stock:positive(r.stock,max),raidAt:Math.min(now,positive(r.raidAt,Number.MAX_SAFE_INTEGER))}:{}),garrison,...(site.territoryGenerated&&(owned||active.has(id)||r.terrain)?snapshot(site):{})};
 }
 s.world.territory=result;
 if(elapsed)s.world.territoryEpoch=Math.min(10000000,s.world.territoryEpoch+elapsed);
 s.world.territoryRefreshAt=next+elapsed*TERRITORY_REFRESH_MS;
 normalizeTerritoryThreat(s,now);
}
export function territoryProduction(s){const out={},reach=landReach(s,TERRITORY_HOME,territorySite),factor=1/(1+.04*Math.max(0,territoryCount(s)-10));for(const [id,r] of Object.entries(s.world?.territory||{})){if(!r.owned)continue;const site=territorySite(id,s);if(!site)continue;const v=territoryView(s,site,s.lastTickAt,reach);out[v.resource]=(out[v.resource]||0)+v.production*factor;}return out;}
export function territoryDistance(site){return Math.hypot((site.mapX-TERRITORY_HOME.x)/120,(site.mapY-TERRITORY_HOME.y)/72);}
export function validateTerritoryOrder(s,id,mode,now,unlocked){
 const site=territorySite(id,s);if(!site||site.capital||site.landmarkReserved||site.specialMountain||site.isBoss)throw Error('Mục tiêu có quy tắc riêng hoặc không hợp lệ.');
 if(!['raid','capture'].includes(mode))throw Error('Mệnh lệnh lãnh thổ không hợp lệ.');
 if(site.chapter>unlocked&&!site.territoryGenerated)throw Error('Khu vực chiến dịch chưa mở.');if(site.territoryGenerated&&(site.level<1||site.mapTerrain==='water'))throw Error('Địa hình cố định không thể cướp/chiếm');if(site.territoryGenerated&&(s.levels.citadel||0)<(D06_LAND_ROWS[site.level-1]?.minCitadel||1))throw Error('Tử Vi Thành chưa đạt điều kiện cấp đất');
 const v=territoryView(s,site,now);if(v.owned)throw Error('Đây là lãnh thổ của bạn.');
 if(mode==='capture'&&site.kind==='Danh thành'&&(!site.mobileCityId||namedCityCount(s)>=namedCityCap(s)))throw Error('Danh thành chưa xác minh hoặc đã hết hạn mức danh thành D06');
 if(mode==='capture'&&site.territoryGenerated&&!landReachable(landReach(s,TERRITORY_HOME,territorySite),site))throw Error('Ô đất ngoài phạm vi quản lý D06');
 if(mode==='capture'&&site.kind!=='Danh thành'&&territoryCount(s)>=territoryCapacity(s))throw Error('Đã hết hạn mức lãnh thổ.');
 if(mode==='raid'&&(v.stock<=0||v.raidReadyAt>now))throw Error('Trữ lượng đang hồi phục; hãy quay lại sau.');
 return site;
}
export function territoryCombatNode(s,q){
 if(!q?.territoryOrder){const city=q&&territorySite(q.nodeId,s);return city?.mobileCityId?city:null;}
 const site=territorySite(q.nodeId,s);if(!site||site.capital||site.landmarkReserved||site.specialMountain||site.isBoss)throw Error('INVALID_TERRITORY_TARGET');
 const v=territoryView(s,site,q.startAt);
 return {...site,loot:q.territoryOrder==='raid'?{[v.resource]:v.stock}:{},isBoss:false};
}
export function settleTerritory(s,q,node,victory,now,delivered={}){
 if(!q?.territoryOrder||!victory)return;
 const r=s.world.territory[node.id]||{owned:false,scouted:false,garrison:{}};
 if(node.territoryGenerated)Object.assign(r,snapshot(node));
 if(q.territoryOrder==='capture'){r.owned=false;r.scouted=true;}
 else {const v=territoryView(s,node,now),taken=Math.min(v.stock,positive(delivered[v.resource]));r.stock=v.stock-taken;r.raidAt=now;r.scouted=true;}
 s.world.territory[node.id]=r;
}
export function territoryLocalAction(s,a,now,unlocked,debit){
 const site=territorySite(a.nodeId,s);if(!site||site.capital||site.landmarkReserved||site.specialMountain||site.isBoss)throw Error('Ô đất không hợp lệ.');
 if(site.chapter>unlocked)throw Error('Khu vực chưa mở.');
 const v=territoryView(s,site,now),r=s.world.territory[site.id]||{owned:false,scouted:false,garrison:{}};
 if(g03Target(s,site.id))throw Error('Đang có quân hành quân tới ô này.');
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
    const pop=id=>d08Troop(TROOPS.find(t=>t.id===id)?.mobileSourceId)?.population??1;
    if(Object.entries(r.garrison).reduce((x,[unit,count])=>x+count*pop(unit),0)+n*pop(id)>1000+v.level*1000)throw Error('Vượt sức chứa đồn trú theo dân số D02.');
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
export const TERRITORY_NPC_INTERVAL=6*3600000,TERRITORY_NPC_WARNING=30*60000;
export function territoryOwnedSites(s){
 const ids=new Set([...Object.keys(s.world?.territory||{}).filter(id=>s.world.territory[id].owned),...(s.world?.captures||[])]);
 return [...ids].map(id=>territorySite(id,s)).filter(n=>n&&!n.capital&&!n.specialMountain).sort((a,b)=>a.name.localeCompare(b.name,'vi'));
}
function normalizeTerritoryThreat(s,now){
 const w=s.world,r=w.territoryThreat,site=r&&territorySite(r.nodeId,s);
 w.territoryThreat=(site?.territoryGenerated||site?.kind==='Danh thành'&&site.mobileCityId)&&!site.specialMountain&&w.territory[site.id]?.owned&&Number.isFinite(r.finishAt)&&Number.isFinite(r.startAt)&&r.finishAt>=r.startAt?{nodeId:site.id,startAt:Math.min(now,r.startAt),finishAt:r.g02Origin?r.finishAt:Math.min(now+warningDuration(s,site.kind==='Danh thành'?site.id:'capital',TERRITORY_NPC_WARNING),r.finishAt),seed:Number(r.seed)>>>0,...(Array.isArray(r.force)?{force:r.force}:{} ),...(r.g02Origin?{g02Origin:r.g02Origin,g02Faction:r.g02Faction,g02Food:r.g02Food}:{})}:null;
 if(r&&!w.territoryThreat)releaseNpcForce(s,r);
 const n=Number(w.territoryNextThreatAt);
 w.territoryNextThreatAt=Number.isFinite(n)&&n>0?Math.min(n,now+TERRITORY_NPC_INTERVAL):now+TERRITORY_NPC_INTERVAL;
 w.territoryDefenseLog=Array.isArray(w.territoryDefenseLog)?w.territoryDefenseLog.filter(r=>r&&typeof r.nodeId==='string'&&Number.isFinite(r.at)).slice(0,30):[];
}
export function territoryThreatTick(s,now,resolveBattle,returnDefense){
 const w=s.world;let result=null;
 if(w.territoryThreat&&now>=w.territoryThreat.finishAt){
  const q=w.territoryThreat,n=territorySite(q.nodeId,s),r=w.territory[q.nodeId];
  if(n&&r?.owned&&threatAllowed(s,q,q.finishAt)){
   const sent=Object.fromEntries(Object.entries(r.garrison||{}).filter(([,v])=>v>0)),enemy=reserveNpcForce(s,q,n,q.finishAt);
   if(!enemy.length){releaseNpcForce(s,q);w.territoryThreat=null;w.territoryNextThreatAt=now+TERRITORY_NPC_INTERVAL;return null;}
   const battle=Object.keys(sent).length?resolveBattle({site:n,sent,enemy,at:q.finishAt,seed:q.seed,battleId:'territory-defense:'+q.nodeId+':'+q.startAt,shortage:Math.min(1,(r.shortageHours||0)/12)}):null;
   const settlement=battle?.settlement?.[0]||{remaining:{},dead:{},wounded:{}},held=!!battle&&battle.winner!==1&&Object.values(settlement.remaining).some(v=>v>0);
   const at=q.finishAt,named=n.kind==='Danh thành';releaseNpcForce(s,q,battle?.settlement?.[1]??null,!held&&named?n.id:null);r.garrison=Object.fromEntries(Object.entries(settlement.remaining).filter(([,v])=>v>0));
   if(held&&named){const rt=s.d08Runtime??={};rt.satelliteWounds??={};const bs=rt.satelliteWounds[n.id]??=[];for(const [id,v] of Object.entries(settlement.wounded))if(v>0)bs.push({unitId:id,count:v,arrivedAt:at,availableAt:at,deadline:null,status:'WAITING'});}
   else if(Object.values(settlement.wounded).some(v=>v>0)||!held&&Object.values(r.garrison).some(v=>v>0)){if(!returnDefense)throw Error('DEFENSE_RETURN_HANDLER_REQUIRED');returnDefense(s,n,held?{}:r.garrison,settlement.wounded,at);}
   if(!held){if(named)revokeCity(s,n.id,at);r.garrison={};r.owned=false;r.scouted=false;r.withdrawing=false;r.ownerVersion=(r.ownerVersion||0)+1;}
   result={type:'territoryDefense',target:'Phòng thủ · '+n.name,nodeId:n.id,at:now,victory:held,ownPower:Object.values(sent).reduce((a,b)=>a+b,0),enemyPower:enemy.reduce((a,b)=>a+b.count,0),troopsSent:sent,dead:settlement.dead,wounded:settlement.wounded,loot:{},rounds:battle?.rounds||[],combatBattleId:battle?.battleId,...(battle?.governorDefense?{governorDefense:battle.governorDefense,targetKind:'Thủ thành',events:battle.events,enemyFormation:enemy.map(t=>({unitId:t.id,count:t.count})),enemyCasualties:Object.fromEntries(enemy.map(t=>[t.id,(battle.settlement[1].dead[t.id]||0)+(battle.settlement[1].wounded[t.id]||0)]))}:{}),evidence:'SIMULATED',territoryOutcome:held?(n.kind==='Danh thành'?'Giữ thành':'Giữ đất'):(n.kind==='Danh thành'?'Mất thành':'Mất đất')};
   w.territoryDefenseLog.unshift({nodeId:n.id,name:n.name,at:now,held,dead:Object.values(settlement.dead).reduce((a,b)=>a+b,0),wounded:Object.values(settlement.wounded).reduce((a,b)=>a+b,0)});
   w.territoryDefenseLog=w.territoryDefenseLog.slice(0,30);
  }
  releaseNpcForce(s,q);w.territoryThreat=null;w.territoryNextThreatAt=now+TERRITORY_NPC_INTERVAL;
 }
 if(!w.territoryThreat&&now>=w.territoryNextThreatAt&&now-s.profile.createdAt>=7*86400000&&!(w.territoryDefenseLog||[]).some(x=>now-x.at<86400000)){
  const candidates=territoryOwnedSites(s).filter(n=>(n.territoryGenerated||n.kind==='Danh thành'&&n.mobileCityId)&&!n.specialMountain&&n.mapTerrain!=='water'&&!g03Target(s,n.id));
  if(candidates.length){const n=candidates[mix(Math.floor(now/TERRITORY_NPC_INTERVAL))%candidates.length],q={nodeId:n.id,startAt:now,finishAt:now+warningDuration(s,n.kind==='Danh thành'?n.id:'capital',TERRITORY_NPC_WARNING),seed:mix(seed(n.mapCol,n.mapRow)^Math.floor(now/1000))};if(threatAllowed(s,q,now)&&reserveNpcForce(s,q,n,now).length)w.territoryThreat=q;else releaseNpcForce(s,q);}
  w.territoryNextThreatAt=now+TERRITORY_NPC_INTERVAL;
 }
 return result;
}

// Shared quest target: search expanding rings, enforce actual admission and route.
// No fabricated sites or target level substitution. Low legal level first, then proximity.
export function questLandTarget(s,{minLevel=1,mode='raid',now=s.lastTickAt,chapter=1,maxDefenders=Infinity,maxRadius=32}={}){
 const {col,row}=TERRITORY_HOME;const busy=new Set(g03Orders(s).map(q=>q.nodeId));
 for(let radius=1;radius<=maxRadius;radius++){
  const cells=[];for(let dx=-radius;dx<=radius;dx++)for(const dy of [-radius,radius])cells.push([dx,dy]);
  for(let dy=-radius+1;dy<radius;dy++)for(const dx of [-radius,radius])cells.push([dx,dy]);
  const choices=[];
  for(const [dx,dy] of cells){const n=territoryAt(col+dx,row+dy,s);if(!n?.territoryGenerated||n.kind!=='Dã địa'||n.level<minLevel||busy.has(n.id)||s.world.territoryThreat?.nodeId===n.id||Object.values(s.d08Runtime?.landMoves||{}).some(q=>q.nodeId===n.id&&q.status!=='STRANDED')||n.enemy.formation.reduce((v,t)=>v+t.count,0)>maxDefenders)continue;
   try{validateTerritoryOrder(s,n.id,mode,now,chapter);choices.push(n);}catch{} }
  choices.sort((a,b)=>a.level-b.level||Math.hypot(a.mapCol-col,a.mapRow-row)-Math.hypot(b.mapCol-col,b.mapRow-row)||a.id.localeCompare(b.id));
  const target=choices.find(n=>d06Route(TERRITORY_HOME,n,s.world.territoryEpoch));if(target)return target;
 }
 return null;
}
