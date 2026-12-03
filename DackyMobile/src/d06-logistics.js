import {d06Route} from './d06-world.js';
import {territorySite,TERRITORY_HOME} from './territory-r5.js';
import {d08Troop} from './d08-runtime.js';
import {satelliteCapacity} from './d05-runtime.js';
import {recordD07} from './d07-runtime.js';
export const convoyResources=['food','timber','stone','iron','gold','jade'];
const ownedCity=(s,id)=>s.cities.find(c=>c.id===id&&(c.isCapital||s.world.captures.includes(c.nodeId)));
const balance=(s,id)=>id==='capital'?s.resources:ownedCity(s,id)?.resources;
export function convoyQuote(s,action,troops){
 const from=String(action.fromCity||''),to=String(action.toCity||''),resource=String(action.resource||''),amount=Number(action.amount),unit=troops.find(t=>t.id===action.troopId),count=Number(action.count);
 if(from===to||!['capital'].includes(from)&&!['capital'].includes(to)||!ownedCity(s,from)||!ownedCity(s,to)||!convoyResources.includes(resource)||!Number.isSafeInteger(amount)||amount<1||!Number.isSafeInteger(count)||count<1||!unit)throw Error('Chọn thành, hàng và quân vận chuyển hợp lệ');
 const tech=s.technologies?.['tech-07']||0,limit=Math.min(6,1+Math.floor(tech/10)),active=Object.values(s.d08Runtime?.convoys||{}).filter(q=>q.status!=='SETTLED').length;
 if(active>=limit)throw Error('Đã hết đội vận chuyển');
 const row=d08Troop(unit.mobileSourceId),speed=row?.stats?.['Tốc'],carry=row?.stats?.['Tải'],upkeep=row?.stats?.['Lương'];if(!speed||!carry||!Number.isFinite(upkeep))throw Error('Thiếu dữ liệu vận tải D02');
 if(count>(s.army[unit.id]||0)||amount>count*carry*(1+tech*.02))throw Error('Thiếu quân dự bị hoặc sức tải');
 if(amount>(balance(s,from)?.[resource]||0))throw Error('Kho xuất thiếu hàng');
 const satellite=from==='capital'?to:from,site=territorySite(satellite,s),route=site&&d06Route(TERRITORY_HOME,site,s.world.territoryEpoch);if(!route)throw Error('Không có đường vận tải hợp lệ');
 const seconds=Math.max(60,Math.ceil(route.weightedEdges*60*100/speed)),food=Math.ceil(count*upkeep*.25/24*1.5*(seconds*2/3600));if(s.resources.food<food+(from==='capital'&&resource==='food'?amount:0))throw Error('Thiếu lương cho đoàn vận tải');
 return {from,to,resource,amount,unitId:unit.id,count,seconds,food,route};
}
export function dispatchConvoy(s,a,now,troops){const q=convoyQuote(s,a,troops),r=s.d08Runtime??={};r.convoys??={};r.convoySerial=(r.convoySerial||0)+1;const id='convoy:'+r.convoySerial;
 balance(s,q.from)[q.resource]-=q.amount;s.resources.food-=q.food;s.army[q.unitId]-=q.count;
 r.convoys[id]={...q,id,createdAt:now,arriveAt:now+q.seconds*1000,returnAt:now+q.seconds*2000,status:'MOVING',cargo:q.amount};return id;
}
export function settleConvoys(s,now,capitalCapacity){const all=s.d08Runtime?.convoys||{};for(const q of Object.values(all)){
 if(q.status==='SETTLED')continue;
 if(q.status==='MOVING'&&now>=q.arriveAt){
  q.status='RETURNING';
  if(q.cargo&&q.to!=='capital'){const city=ownedCity(s,q.to);if(city){const delivered=Math.min(q.cargo,Math.max(0,satelliteCapacity(city,q.resource)-city.resources[q.resource]));city.resources[q.resource]+=delivered;q.cargo-=delivered;if(delivered>0)recordD07(s,'convoyDelivered',{at:q.arriveAt,order:q.id});}}
 }
 if(q.status==='RETURNING'&&now>=q.returnAt){s.army[q.unitId]=(s.army[q.unitId]||0)+q.count;q.status=q.cargo?'HELD':'SETTLED';q.returnReceiptAt=q.returnAt;}
 // Undelivered outbound cargo physically returns to its origin, not the remote warehouse.
 if(q.status==='HELD'){const target='capital';const dest=balance(s,target),cap=target==='capital'?capitalCapacity(s,q.resource):satelliteCapacity(ownedCity(s,target),q.resource);if(dest){const delivered=Math.min(q.cargo,Math.max(0,cap-dest[q.resource]));dest[q.resource]+=delivered;q.cargo-=delivered;if(!q.cargo){q.status='SETTLED';if(target===q.to)recordD07(s,'convoyDelivered',{at:now,order:q.id});}}}
 }for(const [id,q] of Object.entries(all))if(q.status==='SETTLED')delete all[id];}
