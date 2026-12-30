import {heroCultivating} from './hero-progression-r2.js';
import {freezePlayerPolicy} from './combat/p02-policy.js';
import {playerMarchDuration} from './production-policy.js';
import {TROOPS} from './catalog.js';
import {d08Troop,d08Level} from './d08-runtime.js';
import {sourceSetEffects,sourceEquipmentSets,spearCargoMultiplier} from './e02-equipment-plan.js';
import {d06Route,routeClock} from './d06-world.js';
import {territorySite,TERRITORY_HOME,territoryShrines} from './territory-r5.js';
import {ownedCity,cityReserve,cityStock} from './d06-city-services.js';
import {satelliteCapacity} from './d05-runtime.js';
import {g03Ledger,g03Orders,g03Slots,g03Busy,g03Station,g03Target,g03Writable,g03View,g03CommitOrder} from './g03-ledger.js';
const H=3600000,DAY=86400000,sum=o=>Object.values(o||{}).reduce((a,b)=>a+b,0),unit=id=>d08Troop(TROOPS.find(t=>t.id===id)?.mobileSourceId);
export const armyCitySite=(s,id)=>id==='capital'?TERRITORY_HOME:territorySite(id,s);
export const armyOwnerVersion=(s,id)=>id==='capital'?0:s.world.territory?.[id]?.ownerVersion||0;
const npcVersion=(s,id)=>s.world.g02?.cities?.[id]?.version??null;
export const g03TargetChanged=(s,q)=>s.world.captures.includes(q.nodeId)||q.targetOwnerVersion!==undefined&&q.targetOwnerVersion!==armyOwnerVersion(s,q.nodeId)||q.targetNpcVersion!=null&&q.targetNpcVersion!==npcVersion(s,q.nodeId);
export const armyTargetSite=(s,id)=>territorySite(id,s)||(id.startsWith('elfland:')?territoryShrines(s).find(x=>x.legacySourceId===Number(id.split(':')[1])):null);
const living=q=>q.returnPayload?.remaining||q.troops;
export function armyCarry(q){
 const remaining=living(q)||{},base=Object.entries(remaining).reduce((n,[id,v])=>n+v*(unit(id)?.stats?.['Tải']||0),0);
 if(!q.spearCargoByHero)return base;
 // Return uses the actual surviving owned squads. A pre-battle recall can
 // use dispatch allocation only if the full force is still present.
 const original=q.squadAllocation?.map((stacks,i)=>({id:q.commanderIds?.[i],stacks}))||[];
 const unchanged=!q.returnPayload||Object.entries(q.troops||{}).every(([id,n])=>remaining[id]===n);
 const groups=q.returnPayload?.squads?.length?q.returnPayload.squads:unchanged?original:[];
 const cap={...remaining},seen=new Set();let extra=0;
 for(const group of groups){
  const heroId=group.instanceId??group.id??group.squadId;
  if(!heroId||seen.has(heroId))continue;seen.add(heroId);
  for(const t of group.stacks||[]){
   const row=unit(t.id),n=Math.min(Math.max(0,Number(t.count)||0),Math.max(0,cap[t.id]||0));cap[t.id]=(cap[t.id]||0)-n;
   extra+=n*(row?.stats?.['Tải']||0)*(spearCargoMultiplier({spearCargo:q.spearCargoByHero[heroId]},row?.family)-1);
  }
 }
 return base+extra;
}
const rate=(q,m)=>Object.entries(living(q)||{}).reduce((n,[id,v])=>n+v*(unit(id)?.stats?.['Lương']||0)*.25/24*m,0)+Object.entries(q.returnPayload?.wounded||{}).reduce((n,[id,v])=>n+v*(unit(id)?.stats?.['Lương']||0)*.25/24*m*.25,0);
const moving=q=>['MOVING','RETURNING','REDEPLOYING'].includes(q.phase)||!q.arrivedAt&&!q.phase;
const wait=q=>q.phase==='OCCUPYING'&&q.occupation?.status==='SELECT_GARRISON'||q.combatMode==='manual'&&q.arrivedAt&&!q.phase||q.phase==='STRANDED';
export function g03ValidateDispatch(s,a,cap){
 const origin=String(a.originCityId||'capital'),city=ownedCity(s,origin);
 if(!city||!cityReserve(s,origin)||!cityStock(s,origin))throw Error('Thành xuất phát không hợp lệ');
 if(!s.settings.combatV13)throw Error('G03 yêu cầu Combat V13');
 if(g03Orders(s).length>=g03Slots(s))throw Error('Đã hết vị trí đạo quân');
 if(g03Target(s,a.nodeId)||s.world.territoryThreat?.nodeId===a.nodeId||Object.values(s.d08Runtime?.landMoves||{}).some(q=>q.nodeId===a.nodeId&&q.status!=='STRANDED'))throw Error('Mục tiêu đang có quân lệnh khác');
 const explicit=Array.isArray(a.commanderIds),heroes=explicit?a.commanderIds.map(id=>s.heroes.find(h=>h.id===id)):s.heroes.filter(h=>h.assigned&&!g03Busy(s,h.id)&&g03Station(s,h.id)===origin&&h.combatVitality!==0&&!Object.values(s.d08Runtime?.governors||{}).includes(h.id)&&(!a.sourceOwned||sum(h.sourceSquad)>0)).slice(0,cap);
 if(!heroes.length||heroes.length>cap||new Set(heroes.map(h=>h?.id)).size!==heroes.length||heroes.some(h=>!h||g03Busy(s,h.id)||heroCultivating(s,h.id)||g03Station(s,h.id)!==origin||h.combatVitality===0||Object.values(s.d08Runtime?.governors||{}).includes(h.id)))throw Error('Chọn thần tiên rảnh tại đúng thành xuất phát');
 if(a.sourceOwned&&heroes.some(h=>!sum(h.sourceSquad)))throw Error('Thần tiên chưa phối binh');
 // Existing G00 default dispatch is retained; explicit parties may not use escrow twice.
 if(explicit&&!a.sourceOwned&&heroes.some(h=>sum(h.sourceSquad)>0))throw Error('Dùng đội hình đã phối');
 const reserve=cityReserve(s,origin);
 if(!a.sourceOwned){const requested=a.troops&&Object.keys(a.troops).length?a.troops:a.troopId?{[a.troopId]:Number(a.count)}:{};
 for(const [id,n] of Object.entries(requested))if(!Number.isSafeInteger(n)||n<1||n>(reserve[id]||0))throw Error('Không đủ quân dự bị tại thành xuất phát');}
 if(origin!=='capital'&&a.nodeId!=='capital'&&!armyTargetSite(s,a.nodeId))throw Error('Mục tiêu thiếu tọa độ nguồn');
 return {origin,party:heroes.map(h=>h.id)};
}
// Only a synchronous, latest-state projection is passed to the existing combat
// consumer. No older full-state result is merged over another army.
export function g03Scope(s,{origin='capital',party=null,order=null,buffs=null},fn){
 const g=g03Ledger(s),c=ownedCity(s,origin);if(!c)throw Error('G03_ORIGIN_LOST');
 const capital={army:s.army,resources:s.resources,wounded:s.wounded,morale:s.morale},heroOrder=s.heroes.map(h=>h.id),assigned=new Map(s.heroes.map(h=>[h.id,h.assigned])),oldBuffs=s.gameplay.nextBattleBuffs||[];
 const others=Object.fromEntries(Object.entries(g.active).filter(([id])=>id!==order?.armyId).map(([id,q])=>[id,JSON.stringify(q)]));
 g03Writable(s,order);s._g03City=origin;
 if(origin!=='capital'){s.army=c.army;s.resources=c.resources;s.wounded={};s.morale=c.morale;}
 if(party){for(const h of s.heroes)h.assigned=party.includes(h.id);const ordered=party.map(id=>s.heroes.find(h=>h.id===id));s.heroes=[...ordered,...s.heroes.filter(h=>!party.includes(h.id))];}
 if(buffs!==null)s.gameplay.nextBattleBuffs=structuredClone(buffs);
 fn(s);const q=s.queues.march;
 for(const [id,v] of Object.entries(others))if(JSON.stringify(g03Ledger(s).active[id])!==v)throw Error('G03_OTHER_ARMY_CHANGED');
 if(origin!=='capital'){const city=s.cities.find(x=>x.id===origin);city.army=s.army;city.resources=s.resources;city.morale=s.morale;const arr=(s.d08Runtime.satelliteWounds??={})[origin]??=[];for(const [unitId,count] of Object.entries(s.wounded))if(count>0){const at=order?.finishAt??s.lastTickAt;arr.push({unitId,count,arrivedAt:at,availableAt:at,deadline:city.clinicLevel?null:at+DAY,status:'WAITING'});}Object.assign(s,capital);}
 for(const h of s.heroes)if(assigned.has(h.id))h.assigned=assigned.get(h.id);
 s.heroes=[...heroOrder.map(id=>s.heroes.find(h=>h.id===id)).filter(Boolean),...s.heroes.filter(h=>!assigned.has(h.id))];
 if(buffs!==null)s.gameplay.nextBattleBuffs=oldBuffs;
 delete s._g03City;g03View(s);return q;
}
function setLeg(q,route,at,ms,epoch){q.route=route;q.routeEpoch=epoch;q.routeClock=route?routeClock(route,epoch):null;q.startAt=at;q.finishAt=at+Math.max(1000,ms);q.legDuration=Math.max(1000,ms);q.legRemaining=q.legDuration;q.legClock=at;q.foodClock=at;}
export function g03Begin(s,q,origin,now,extra=0){
 const g=g03Ledger(s);Object.assign(q,{armyId:'army-'+(++g.serial),version:1,originCityId:origin,returnCityId:origin,originOwnerVersion:armyOwnerVersion(s,origin),targetOwnerVersion:armyOwnerVersion(s,q.nodeId),targetNpcVersion:npcVersion(s,q.nodeId),returnOwnerVersion:armyOwnerVersion(s,origin),phase:'MOVING',boundBattleBuffs:structuredClone(s.gameplay.nextBattleBuffs||[])});
 // Only dispatched allocated squads can grant their source gear cargo bonus.
 if(q.squadAllocation?.length){
  const bonuses=Object.fromEntries((q.commanderIds||[]).map(id=>[id,sourceSetEffects(sourceEquipmentSets(s.heroes.find(h=>h.id===id)||{})).spearCargo]).filter(([,v])=>v>0));
  if(Object.keys(bonuses).length)q.spearCargoByHero=bonuses;
 }
 s.gameplay.nextBattleBuffs=[];const stock=cityStock(s,origin),duration=q.finishAt-q.startAt,food=Math.ceil(rate(q,1.5)*duration*2/H)+Math.max(0,Math.floor(Number(extra)||0));
 if(food>armyCarry(q)||food>stock.food)throw Error('Thiếu lương hành quân hoặc sức tải');
 stock.food-=food;Object.assign(q,{foodCarried:food,foodSpent:0,shortageHours:0,carriedFood:food});setLeg(q,q.route,now,duration,s.world.territoryEpoch);g.active[q.armyId]=q;g.selected=q.armyId;return g03View(s);
}
export function g03Cell(q,at){if(q.phase==='STRANDED'&&q.strandedCell)return q.strandedCell;if(!q.route?.cells?.length)return null;const f=q.legDuration?Math.max(0,Math.min(1,1-(q.legRemaining??q.legDuration)/q.legDuration)):Math.max(0,Math.min(1,(at-q.startAt)/Math.max(1,q.finishAt-q.startAt))),clock=q.routeClock||q.route.cells.map((_,i)=>i/Math.max(1,q.route.cells.length-1));let i=0;while(i+1<clock.length&&clock[i+1]<=f+1e-9)i++;return {col:q.route.cells[i][0],row:q.route.cells[i][1]};}
function travel(q,ms){const r=rate(q,1.5),hours=Math.max(0,ms/H),fed=r>0?Math.min(hours,q.foodCarried/r):hours,dry=hours-fed,a=fed>0?0:q.shortageHours||0,b=Math.min(12,a+dry),partial=Math.max(0,b-a),tail=Math.max(0,dry-partial);return {covered:(fed+partial*(1-.4*(a+b)/24)+tail*.6)*H,spent:Math.min(q.foodCarried,r*hours),shortage:Math.min(12,a+dry)};}
function forecast(q,at){if(!moving(q)||!Number.isFinite(q.legRemaining))return;if(q.legRemaining<=1e-5){q.finishAt=at;return;}let lo=0,hi=Math.ceil(q.legRemaining/.6)+1000;while(hi-lo>1){const m=Math.floor((lo+hi)/2);if(travel(q,m).covered>=q.legRemaining)hi=m;else lo=m;}q.finishAt=at+hi;}
export function g03Consume(q,at){
 if(q.legacyPrepaid||at<=q.foodClock)return;const ms=at-q.foodClock;
 if(moving(q)&&Number.isFinite(q.legRemaining)){const x=travel(q,ms);q.foodCarried=Math.max(0,q.foodCarried-x.spent);q.foodSpent+=x.spent;q.shortageHours=x.shortage;q.legRemaining=Math.max(0,q.legRemaining-x.covered);q.legClock=at;forecast(q,at);}
 else{const r=rate(q,2),h=ms/H,fed=r>0?Math.min(h,q.foodCarried/r):h,spent=Math.min(q.foodCarried,r*h);q.foodCarried=Math.max(0,q.foodCarried-spent);q.foodSpent+=spent;q.shortageHours=Math.min(12,(fed>0?0:q.shortageHours||0)+h-fed);}
 q.foodClock=at;q.carriedFood=q.foodCarried;
}
export function g03Freeze(s,q,build){if(q.battleInput)return;const input=structuredClone(build(s,q).input);q.battleInput=freezePlayerPolicy(input,q.shortageHours);}
function routeDuration(s,q,route){const ids=Object.keys(living(q)||{}).filter(id=>living(q)[id]>0),speed=ids.length?Math.min(...ids.map(id=>unit(id)?.stats?.['Tốc']||0)):1,tech=(d08Level('technology','tech-16',s.technologies?.['tech-16']||0)?.effects?.effectPct||0)/100;if(!speed)throw Error('Thiếu tốc độ D02');return playerMarchDuration(Math.max(1000,Math.ceil(route.weightedEdges*60*100/speed/Math.max(.1,1+tech)*1000)));}
function safeCity(s,q){const v=q.returnOwnerVersion??(q.returnCityId===q.originCityId?q.originOwnerVersion:q.phase==='REDEPLOYING'?q.targetOwnerVersion:undefined);return !!ownedCity(s,q.returnCityId)&&(v===undefined||armyOwnerVersion(s,q.returnCityId)===v);}
function chooseHome(s,q,cell,preferred=null){const routes=(s.cities||[]).filter(c=>ownedCity(s,c.id)&&(!preferred||c.id===preferred)).map(c=>({id:c.id,route:cell&&d06Route(cell,armyCitySite(s,c.id),s.world.territoryEpoch)})).filter(x=>x.route);return routes.sort((a,b)=>a.route.weightedEdges-b.route.weightedEdges||a.id.localeCompare(b.id))[0]||null;}
export function g03Return(s,q,at,from=null,preferred=null,quoteLeg=null){
 const cell=from||g03Cell(q,at)||armyTargetSite(s,q.nodeId),home=preferred?chooseHome(s,q,cell,preferred):safeCity(s,q)?chooseHome(s,q,cell,q.returnCityId):chooseHome(s,q,cell);
 if(!home){if(!q.route&&safeCity(s,q)&&!preferred){q.phase='RETURNING';q.startAt=at;q.finishAt=at+Math.max(1000,q.returnDuration||q.legDuration||1000);return true;}q.phase='STRANDED';q.strandedCell=cell?{col:cell.mapCol??cell.col,row:cell.mapRow??cell.row}:null;q.finishAt=at;q.arrivedAt=null;return false;}
 const previousDuration=q.returnDuration||q.legDuration||0,previousRoute=q.route?.weightedEdges;
 q.returnCityId=home.id;q.returnOwnerVersion=armyOwnerVersion(s,home.id);q.phase='RETURNING';q.arrivedAt=null;q.combatMode='auto';q.version++;q.strandedCell=null;
 const current=quoteLeg?.(s,q,home.route),duration=current?.duration??(previousDuration&&previousRoute>0&&home.id===q.originCityId?Math.max(1000,Math.ceil(previousDuration*home.route.weightedEdges/previousRoute)):routeDuration(s,q,home.route));
 if(q.legacyPrepaid){delete q.legacyPrepaid;q.foodCarried=0;q.foodSpent=0;q.shortageHours=0;q.carriedFood=0;}
 setLeg(q,home.route,at,duration,s.world.territoryEpoch);forecast(q,at);return true;
}
export function g03Recall(s,q,at,preferred=null,quoteLeg=null){if(q.arrivedAt&&q.combatMode==='manual'&&!q.phase||['OCCUPYING','FIGHTING'].includes(q.phase))throw Error('Kết thúc giao chiến hoặc hủy chiếm đóng trước khi hồi quân');g03Consume(q,at);const cell=q.strandedCell||g03Cell(q,at);if(!q.returnPayload)q.returnPayload={remaining:{...q.troops},wounded:{},cargo:{},squads:q.sourceOwned?q.commanderIds.map((id,i)=>({id,stacks:(q.squadAllocation[i]||[]).map(t=>({...t}))})):[]};delete q.battleInput;delete q.autoBattle;delete q.outboundDuration;q.battleCommands=[];q.arrivedAt=null;if(!g03Return(s,q,at,cell,preferred,quoteLeg)&&preferred)throw Error('Không có đường hồi quân tới thành đã chọn');}
export function g03OriginLost(s,q,at,quoteLeg=null){if(safeCity(s,q)||q.phase==='STRANDED')return false;if(['RETURNING','MOVING','REDEPLOYING'].includes(q.phase)||!q.phase&&!q.arrivedAt){g03Recall(s,q,at,null,quoteLeg);return true;}const home=chooseHome(s,q,g03Cell(q,at)||armyTargetSite(s,q.nodeId));if(home){q.returnCityId=home.id;q.returnOwnerVersion=armyOwnerVersion(s,home.id);q.version++;}return false;}
export function g03CancelStaleOccupation(s,q,at,quoteLeg=null){if(q.phase!=='OCCUPYING'||!g03TargetChanged(s,q))return false;const r=s.world.territory[q.nodeId];if(r?.occupation?.battleId===q.battleId)delete r.occupation;delete q.occupation;const report=s.reports.find(r=>r.combatBattleId===q.battleId);if(report){report.occupationStatus='REJECTED';report.returnStatus='RETURNING';}g03Return(s,q,at,armyTargetSite(s,q.nodeId),null,quoteLeg);if(report)report.returnAt=q.finishAt;return true;}
export function g03Finish(s,old,q,at,quoteLeg=null){
 if(q){q.armyId=old.armyId;q.version=old.version;q.originCityId=old.originCityId;q.returnCityId=old.returnCityId;q.returnOwnerVersion=old.returnOwnerVersion??armyOwnerVersion(s,q.returnCityId);if(q.phase==='RETURNING'&&old.phase!=='RETURNING')g03Return(s,q,at,armyTargetSite(s,q.nodeId),null,quoteLeg);if(q.phase==='OCCUPYING'||q.arrivedAt)q.foodClock=at;if(q.phase==='RETURNING'){const report=s.reports.find(r=>r.combatBattleId===q.battleId);if(report)report.returnAt=q.finishAt;}}
 else{const city=old.returnCityId,stock=cityStock(s,city);if(!stock)throw Error('G03_RETURN_CITY_LOST');for(const id of old.commanderIds||[]){g03Ledger(s).heroStation[id]=city;const h=s.heroes.find(x=>x.id===id);if(h)h.combatUpdatedAt=at;}if(old.foodCarried>0){const h=g03Ledger(s).cargoHolds[old.armyId]??={cityId:city,cargo:{}};h.cargo.food=(h.cargo.food||0)+old.foodCarried;}}
 return g03CommitOrder(s,old,q,at);
}
export function g03SettleCargo(s,capacity){for(const [id,p] of Object.entries(g03Ledger(s).cargoHolds)){const stock=cityStock(s,p.cityId);if(!stock)continue;for(const [k,n] of Object.entries(p.cargo)){const cap=p.cityId==='capital'?capacity(s,k):satelliteCapacity(ownedCity(s,p.cityId),k,s),v=Math.min(n,Math.max(0,cap-stock[k]));stock[k]+=v;p.cargo[k]-=v;if(p.cargo[k]<1e-8)delete p.cargo[k];}if(!Object.keys(p.cargo).length)delete g03Ledger(s).cargoHolds[id];}}
export const g03Due=(q,now)=>!wait(q)&&q.finishAt<=now;
export function g03SupplyAt(s,q,at,amount,version,cell){if(q.version!==version||!Number.isFinite(amount)||amount<=0||!cell)return 0;const p=g03Cell(q,at);if(!p||p.col!==cell.col||p.row!==cell.row||moving(q)||at<q.foodClock)return 0;g03Consume(q,at);const n=Math.min(amount,Math.max(0,armyCarry(q)-q.foodCarried-sum(q.returnPayload?.cargo)));q.foodCarried+=n;q.carriedFood=q.foodCarried;if(n>0)q.shortageHours=0;return n;}
export function g03Redeploy(s,a,at,cap){
 const dest=String(a.destinationCityId||''),origin=String(a.originCityId||'capital');if(dest===origin||!ownedCity(s,dest))throw Error('Chọn thành đích thuộc quyền sở hữu');
 const {party}=g03ValidateDispatch(s,{...a,nodeId:dest},cap),stock=cityStock(s,origin),reserve=cityReserve(s,origin),troops={...a.troops};if(!sum(troops)||Object.entries(troops).some(([id,n])=>!Number.isSafeInteger(n)||n<=0||n>(reserve[id]||0)))throw Error('Thiếu quân tái bố trí');
 const route=d06Route(armyCitySite(s,origin),armyCitySite(s,dest),s.world.territoryEpoch);if(!route)throw Error('Không có đường tái bố trí');
 const g=g03Ledger(s),id='army-'+(++g.serial),q={armyId:id,version:1,nodeId:dest,originCityId:origin,returnCityId:dest,originOwnerVersion:armyOwnerVersion(s,origin),targetOwnerVersion:armyOwnerVersion(s,dest),returnOwnerVersion:armyOwnerVersion(s,dest),commanderIds:party,troops,phase:'REDEPLOYING',combatMode:'auto',battleId:'redeploy:'+s.profile.createdAt+':'+id,foodCarried:0,foodSpent:0,foodClock:at,shortageHours:0,boundBattleBuffs:[]};
 const ms=routeDuration(s,q,route),food=Math.ceil(rate(q,1.5)*ms/H)+Math.max(0,Math.floor(Number(a.extraRations)||0));if(food>stock.food||food>armyCarry(q))throw Error('Thiếu lương hoặc sức tải');for(const [id,n] of Object.entries(troops))reserve[id]-=n;stock.food-=food;q.foodCarried=food;q.carriedFood=food;setLeg(q,route,at,ms,s.world.territoryEpoch);g.active[id]=q;g.selected=id;return g03View(s);
}
export function g03SettleRedeploy(s,q,at){const reserve=cityReserve(s,q.returnCityId);if(!reserve||armyOwnerVersion(s,q.returnCityId)!==q.targetOwnerVersion){g03Recall(s,q,at);return;}for(const [id,n] of Object.entries(q.troops))reserve[id]=(reserve[id]||0)+n;g03Finish(s,q,null,at);}
