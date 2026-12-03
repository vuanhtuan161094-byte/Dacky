import {d06Route,d06Terrain} from './d06-world.js';
import {territorySite,TERRITORY_HOME} from './territory-r5.js';
import {d08Troop,d08Level} from './d08-runtime.js';
import {satelliteCapacity} from './d05-runtime.js';
import {recordD07} from './d07-runtime.js';
import {takeWaitingWounds,receiveWaitingWounds} from './d06-treatment.js';
export const convoyResources=['food','timber','stone','iron','gold','jade'];
const DAY=86400000;
const ownedCity=(s,id)=>s.cities.find(c=>c.id===id&&(c.isCapital||s.world.captures.includes(c.nodeId)));
const balance=(s,id)=>id==='capital'?s.resources:ownedCity(s,id)?.resources;
const unitRow=(troops,id)=>d08Troop(troops.find(t=>t.id===id)?.mobileSourceId);
const countWounds=a=>(a||[]).reduce((n,b)=>n+b.count,0);
const ledger=s=>{const r=s.d08Runtime??={};r.convoys??={};r.satelliteWounds??={};r.convoyLog??=[];return r;};
const logReceipt=(s,q,at,detail)=>{const r=ledger(s);r.convoyLog.unshift({id:q.id,at,from:q.from,to:q.to,...detail});r.convoyLog=r.convoyLog.slice(0,100);};
const weight=(x,y,epoch)=>{const q=d06Terrain(x,y,epoch);return q.fixed==='road'?.75:q.fixed==='ridge'?1.6:({flat:1,forest:1.25,mount:1.35,hill:1.35,lake:1.5,veld:1,bog:1.5}[q.kind]||1);};
export function routeClock(route,epoch){
 let total=0;const offsets=[0];for(const [x,y] of route.cells.slice(1)){total+=weight(x,y,epoch);offsets.push(total);}
 return offsets.map(n=>total?n/total:0);
}
export function convoyWounds(s,city){return city==='capital'?(s.d08Runtime?.treatment?.batches||[]).filter(b=>b.status==='WAITING'):s.d08Runtime?.satelliteWounds?.[city]||[];}
export function convoyQuote(s,action,troops){
 const from=String(action.fromCity||''),to=String(action.toCity||''),kind=action.kind==='wounded'?'wounded':'resource',resource=String(action.resource||''),woundUnit=String(action.woundUnit||''),amount=Number(action.amount),unit=troops.find(t=>t.id===action.troopId),count=Number(action.count);
 if(from===to||!['capital'].includes(from)&&!['capital'].includes(to)||!ownedCity(s,from)||!ownedCity(s,to)||kind==='resource'&&!convoyResources.includes(resource)||kind==='wounded'&&!unitRow(troops,woundUnit)||!Number.isSafeInteger(amount)||amount<1||!Number.isSafeInteger(count)||count<1||!unit)throw Error('Chọn thành, hàng hoặc thương binh và quân vận chuyển hợp lệ');
 const tech=s.technologies?.['tech-07']||0,limit=Math.min(6,1+Math.floor(tech/10)),all=Object.values(s.d08Runtime?.convoys||{}),active=all.filter(q=>['MOVING','RETURNING','ENGAGED'].includes(q.status)).length;
 if(active>=limit)throw Error('Đã hết đội vận chuyển');
 const row=unitRow(troops,unit.id),speed=row?.stats?.['Tốc'],carry=row?.stats?.['Tải'],upkeep=row?.stats?.['Lương'];if(!speed||!carry||!Number.isFinite(upkeep))throw Error('Thiếu dữ liệu vận tải D02');
 const capacity=Math.floor(count*carry*(1+tech*.02));if(count>(s.army[unit.id]||0)||kind==='resource'&&amount>capacity)throw Error('Thiếu quân dự bị hoặc sức tải');
 const reserved=all.filter(q=>q.status==='MOVING'&&q.pickupPending&&q.from===from&&q.kind===kind&&(kind==='wounded'?q.woundUnit===woundUnit:q.resource===resource)).reduce((n,q)=>n+q.amount,0);
 const available=kind==='wounded'?countWounds(convoyWounds(s,from).filter(b=>b.unitId===woundUnit&&(b.deadline==null||b.deadline>s.lastTickAt))):(balance(s,from)?.[resource]||0);
 if(amount>available-reserved)throw Error('Kho xuất thiếu hàng hoặc thương binh đang chờ');
 const satellite=from==='capital'?to:from,site=territorySite(satellite,s),route=site&&d06Route(TERRITORY_HOME,site,s.world.territoryEpoch);if(!route||route.cells.length<2)throw Error('Không có đường vận tải hợp lệ');
 const bonus=(d08Level('technology','tech-16',s.technologies?.['tech-16']||0)?.effects?.effectPct||0)/100;
 const seconds=Math.max(60,Math.ceil(route.weightedEdges*60*100/speed/(1+bonus))),food=Math.ceil(count*upkeep*.25/24*1.5*(seconds*2/3600));if(s.resources.food<food+(from==='capital'&&kind==='resource'&&resource==='food'?amount:0))throw Error('Thiếu lương cho đoàn vận tải');
 return {from,to,kind,resource:kind==='resource'?resource:null,woundUnit:kind==='wounded'?woundUnit:null,amount,unitId:unit.id,count,seconds,food,capacity,route,routeClock:routeClock(route,s.world.territoryEpoch),carryPerUnit:carry*(1+tech*.02),foodRate:count*upkeep*.25/24*1.5};
}
export function dispatchConvoy(s,a,now,troops){
 const q=convoyQuote(s,a,troops),r=ledger(s);r.convoySerial=(r.convoySerial||0)+1;const id='convoy:'+r.convoySerial,fromHome=q.from==='capital';
 const order={...q,id,version:2,createdAt:now,arriveAt:now+q.seconds*1000,returnAt:now+q.seconds*2000,status:'MOVING',pickupPending:!fromHome,cargo:0,wounds:[],escortWounds:[],rations:q.food};
 if(fromHome){if(q.kind==='resource'){balance(s,q.from)[q.resource]-=q.amount;order.cargo=q.amount;}else order.wounds=takeWaitingWounds(s,troops,q.woundUnit,q.amount,now);}
 s.resources.food-=q.food;s.army[q.unitId]-=q.count;r.convoys[id]=order;return id;
}
function expire(s,arr,at){const keep=[];for(const b of arr||[]){if(b.deadline!=null&&b.deadline<=at){const r=ledger(s);r.transportWoundDeaths=(r.transportWoundDeaths||0)+b.count;}else keep.push(b);}return keep;}
export function settleSatelliteWounds(s,now){const r=ledger(s);for(const [id,list] of Object.entries(r.satelliteWounds))r.satelliteWounds[id]=expire(s,list,now);}
function takeRemote(s,q,at){
 const r=ledger(s),list=expire(s,r.satelliteWounds[q.from]||[],at);let left=q.amount,out=[];
 for(const b of list.sort((a,b)=>(a.deadline??Infinity)-(b.deadline??Infinity)||a.arrivedAt-b.arrivedAt)){if(b.unitId!==q.woundUnit||!left)continue;const n=Math.min(b.count,left);out.push({...b,count:n});b.count-=n;left-=n;}
 r.satelliteWounds[q.from]=list.filter(b=>b.count>0);return out;
}
function deliverWounds(s,q,city,at,troops,arr){
 const live=expire(s,arr,at);if(city==='capital')receiveWaitingWounds(s,troops,live.map(b=>({...b,arrivedAt:b.arrivedAt??at})),at);
 else {const r=ledger(s),list=r.satelliteWounds[city]??=[];for(const b of live)list.push({...b,arrivedAt:b.arrivedAt??at,deadline:b.deadline??at+DAY});}
 return countWounds(live);
}
function deliverResource(s,q,target,capacity){const dest=balance(s,target);if(!dest||!q.cargo)return 0;const cap=target==='capital'?capacity(s,q.resource):satelliteCapacity(ownedCity(s,target),q.resource);const n=Math.min(q.cargo,Math.max(0,Math.floor(cap-dest[q.resource])));dest[q.resource]+=n;q.cargo-=n;return n;}
function delivered(s,q,at,n){if(n>0&&!q.deliveryReceipt){q.deliveryReceipt=at;recordD07(s,'convoyDelivered',{at,order:q.id});}q.delivered=(q.delivered||0)+n;}
export function settleConvoys(s,now,capitalCapacity,troops=[]){
 const all=s.d08Runtime?.convoys||{};
 for(const q of Object.values(all)){
  if(q.status==='SETTLED'||q.status==='ENGAGED')continue;
  // R7 saves have cargo already debited, retain the original physical semantics.
  q.kind??='resource';q.wounds??=[];q.escortWounds??=[];
  if(q.status==='MOVING'&&now>=q.arriveAt){
   const at=q.arriveAt,remote=q.from==='capital'?q.to:q.from;q.wounds=expire(s,q.wounds,at);
   if(ownedCity(s,remote)){
    if(q.pickupPending){
     if(q.kind==='wounded')q.wounds=takeRemote(s,q,at);
     else {const source=balance(s,q.from),n=Math.min(q.amount,Math.floor(source[q.resource]),Math.floor(q.count*(q.carryPerUnit??0)));source[q.resource]-=n;q.cargo=n;}
    }else if(q.to!=='capital'){
     if(q.kind==='wounded'){delivered(s,q,at,deliverWounds(s,q,q.to,at,troops,q.wounds));q.wounds=[];}
     else delivered(s,q,at,deliverResource(s,q,q.to,capitalCapacity));
    }
   }
   q.pickupPending=false;q.status='RETURNING';
  }
  if(q.status==='RETURNING'&&now>=q.returnAt){
   const at=q.returnAt;s.army[q.unitId]=(s.army[q.unitId]||0)+q.count;
   if(q.wounds.length){const n=deliverWounds(s,q,'capital',at,troops,q.wounds);if(q.to==='capital')delivered(s,q,at,n);q.wounds=[];}
   if(q.escortWounds.length){deliverWounds(s,q,'capital',at,troops,q.escortWounds);q.escortWounds=[];}
   q.status=q.cargo?'HELD':'SETTLED';q.returnReceiptAt=at;
   if(q.to==='capital'&&q.cargo)delivered(s,q,at,deliverResource(s,q,'capital',capitalCapacity));
   if(!q.cargo)q.status='SETTLED';
   logReceipt(s,q,at,{status:q.status,delivered:q.delivered||0,remaining:q.cargo,returned:q.count,kind:q.kind,resource:q.resource,woundUnit:q.woundUnit});
  }
  if(q.status==='HELD'){const n=deliverResource(s,q,'capital',capitalCapacity);if(q.to==='capital')delivered(s,q,now,n);if(!q.cargo){q.status='SETTLED';logReceipt(s,q,now,{status:'RECOVERED',delivered:q.delivered||0,kind:q.kind,resource:q.resource});}}
  q.wounds=expire(s,q.wounds,now);q.escortWounds=expire(s,q.escortWounds,now);
 }
 for(const [id,q] of Object.entries(all))if(q.status==='SETTLED')delete all[id];
 settleSatelliteWounds(s,now);
}
