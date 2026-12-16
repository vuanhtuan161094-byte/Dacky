import {playerMarchDuration} from './production-policy.js';
import {g03Ledger,g03Order} from './g03-ledger.js';
import {g03Cell,g03SupplyAt,armyOwnerVersion} from './g03-armies.js';
import {woundWaitingEligible} from './p03-logistics.js';
import {governanceEffect} from './d05-governance.js';
import {d06Route,d06Terrain,routeClock as sharedRouteClock} from './d06-world.js';
import {territorySite,TERRITORY_HOME} from './territory-r5.js';
import {d08Troop,d08Level} from './d08-runtime.js';
import {satelliteCapacity,convoyBuildingEffects} from './d05-runtime.js';
import {recordD07} from './d07-runtime.js';
import {takeWaitingWounds,receiveWaitingWounds} from './d06-treatment.js';
import {threatAllowed,reserveNpcForce,releaseNpcForce} from './d06-npc-reserve.js';
import {cityReserve,cityStock,ownedCity} from './d06-city-services.js';
export const convoyResources=['food','timber','stone','iron','gold','jade'];
const DAY=86400000;
const balance=cityStock;
// New ordinary city convoys bind ownership epochs; absent marker means existing legacy semantics.
export function convoyCityValid(s,q,id,role){const v=role==='home'?q.homeOwnerVersion:q.toOwnerVersion;return !!ownedCity(s,id)&&(v===undefined||v===armyOwnerVersion(s,id));}
const citySite=(s,id)=>id==='capital'?TERRITORY_HOME:territorySite(id,s);
const unitRow=(troops,id)=>d08Troop(troops.find(t=>t.id===id)?.mobileSourceId);
const countWounds=a=>(a||[]).reduce((n,b)=>n+b.count,0);
const ledger=s=>{const r=s.d08Runtime??={};r.convoys??={};r.satelliteWounds??={};r.convoyLog??=[];return r;};
const logReceipt=(s,q,at,detail)=>{const r=ledger(s);r.convoyLog.unshift({id:q.id,at,from:q.from,to:q.to,...detail});r.convoyLog=r.convoyLog.slice(0,100);};
export function routeClock(route,epoch){return sharedRouteClock(route,epoch);}
export function convoyWounds(s,city){return city==='capital'?(s.d08Runtime?.treatment?.batches||[]).filter(b=>b.status==='WAITING'):(s.d08Runtime?.satelliteWounds?.[city]||[]).filter(b=>b.status!=='ADMITTED');}
export function convoyQuote(s,action,troops){
 const aq=action.supplyArmyId?g03Order(s,action.supplyArmyId,action.armyVersion):null;
 const rendezvous=aq&&g03Cell(aq,s.lastTickAt);if(aq&&(!rendezvous||!(aq.phase==='OCCUPYING'||aq.combatMode==='manual'&&aq.arrivedAt&&!aq.phase||aq.phase==='STRANDED')))throw Error('Đạo quân cần dừng tại điểm tiếp tế');
 const supply=action.supplyLandId?territorySite(action.supplyLandId,s):null;if(action.supplyLandId&&(!supply||!s.world.territory?.[supply.id]?.owned))throw Error('Đất tiếp tế không thuộc quyền quản lý');
 const field=action.recoveryId?s.d08Runtime?.fieldCargo?.[action.recoveryId]:null;if(action.recoveryId&&!field)throw Error('Không còn hàng thu hồi');
 const from=field?'field:'+action.recoveryId:String(action.fromCity||''),to=field?'capital':aq?'army:'+aq.armyId:supply?'land:'+supply.id:String(action.toCity||''),kind=!field&&!supply&&!aq&&['wounded','troops'].includes(action.kind)?action.kind:'resource',resource=field?field.resource:supply||aq?'food':String(action.resource||''),woundUnit=String(action.woundUnit||''),amount=Number(action.amount),unit=troops.find(t=>t.id===action.troopId),count=Number(action.count);
 if(from===to||(!field&&!ownedCity(s,from))||(field&&!s.world.territory?.[field.nodeId]?.owned)||(!supply&&!aq&&!ownedCity(s,to))||kind==='resource'&&!convoyResources.includes(resource)||kind==='wounded'&&!unitRow(troops,woundUnit)||!Number.isSafeInteger(amount)||amount<1||!Number.isSafeInteger(count)||count<1||!unit)throw Error('Chọn thành, hàng hoặc thương binh và quân vận chuyển hợp lệ');
 const tech=s.technologies?.['tech-07']||0,limit=Math.min(6,1+Math.floor(tech/10)),all=Object.values(s.d08Runtime?.convoys||{}),active=all.filter(q=>['MOVING','RETURNING','ENGAGED'].includes(q.status)).length;
 if(active>=limit)throw Error('Đã hết đội vận chuyển');
 const row=unitRow(troops,unit.id),speed=row?.stats?.['Tốc'],carry=row?.stats?.['Tải'],upkeep=row?.stats?.['Lương'];if(!speed||!carry||!Number.isFinite(upkeep))throw Error('Thiếu dữ liệu vận tải D02');
 const home=field?'capital':from,stock=cityStock(s,home),reserve=cityReserve(s,home);const buildingEffects=convoyBuildingEffects(s,home),carryPerUnit=carry*(1+tech*.02+buildingEffects.capacityPct/100),capacity=Math.floor(count*carryPerUnit);if(count>(reserve?.[unit.id]||0)||kind==='troops'&&amount!==count||kind==='resource'&&amount>capacity)throw Error('Thiếu quân dự bị hoặc sức tải');
 const reserved=all.filter(q=>q.status==='MOVING'&&q.pickupPending&&q.from===from&&q.kind===kind&&(kind==='wounded'?q.woundUnit===woundUnit:q.resource===resource)).reduce((n,q)=>n+q.amount,0);
 const available=kind==='troops'?(reserve?.[unit.id]||0):kind==='wounded'?countWounds(convoyWounds(s,from).filter(b=>b.unitId===woundUnit&&woundWaitingEligible(b,s.lastTickAt))):(field?field.amount:balance(s,from)?.[resource]||0);
 if(amount>available-reserved)throw Error('Kho xuất thiếu hàng hoặc thương binh đang chờ');
 const site=field?territorySite(field.nodeId,s):rendezvous||supply||citySite(s,to),origin=citySite(s,home),route=site&&origin&&d06Route(origin,site,s.world.territoryEpoch);if(!route||route.cells.length<2)throw Error('Không có đường vận tải hợp lệ');
 const bonus=(d08Level('technology','tech-16',s.technologies?.['tech-16']||0)?.effects?.effectPct||0)/100+buildingEffects.speedPct/100;
 const speedFactor=1+bonus;
 const foodRate=count*upkeep*.25/24*1.5*(1+governanceEffect(s,'convoyCost',false));
 const seconds=Math.ceil(playerMarchDuration(Math.max(60,Math.ceil(route.weightedEdges*60*100/speed/speedFactor))*1000)/1000),food=Math.ceil(foodRate*(seconds*(kind==='troops'?1:2)/3600))+Math.max(0,Math.min(1000000,Math.floor(Number(action.extraRations)||0)));if(stock.food<food+(!field&&kind==='resource'&&resource==='food'?amount:0))throw Error('Thiếu lương cho đoàn vận tải');
 return {home,from,to,kind,...(supply?{supplyLandId:supply.id}:{}),...(aq?{supplyArmyId:aq.armyId,armyVersion:aq.version,rendezvous}:{}),...(field?{recoveryId:action.recoveryId}:{}),resource:kind==='resource'?resource:null,woundUnit:kind==='wounded'?woundUnit:null,amount,unitId:unit.id,count,seconds,food,capacity,route,routeClock:routeClock(route,s.world.territoryEpoch),carryPerUnit,speedFactor,buildingEffects,foodRate};
}
export function dispatchConvoy(s,a,now,troops){
 const q=convoyQuote(s,a,troops),r=ledger(s);r.convoySerial=(r.convoySerial||0)+1;const id='convoy:'+r.convoySerial,fromHome=!q.recoveryId;
 const order={...q,id,version:3,createdAt:now,arriveAt:now+q.seconds*1000,returnAt:now+q.seconds*2000,status:'MOVING',pickupPending:!fromHome,cargo:0,wounds:[],escortWounds:[],rations:q.food,...(!q.recoveryId&&!q.supplyArmyId&&!q.supplyLandId?{homeOwnerVersion:armyOwnerVersion(s,q.home),toOwnerVersion:armyOwnerVersion(s,q.to)}:{})};
 if(fromHome){if(q.kind==='resource'){balance(s,q.from)[q.resource]-=q.amount;order.cargo=q.amount;}else if(q.kind==='wounded')order.wounds=q.from==='capital'?takeWaitingWounds(s,troops,q.woundUnit,q.amount,now):takeRemote(s,q,now);}
 cityStock(s,q.home).food-=q.food;cityReserve(s,q.home)[q.unitId]-=q.count;r.convoys[id]=order;return id;
}
function expire(s,arr,at){const keep=[];for(const b of arr||[]){if(b.status!=='ADMITTED'&&b.deadline!=null&&b.deadline<=at){const r=ledger(s);r.transportWoundDeaths=(r.transportWoundDeaths||0)+b.count;}else keep.push(b);}return keep;}
export function settleSatelliteWounds(s,now){const r=ledger(s);for(const [id,list] of Object.entries(r.satelliteWounds))if(!ownedCity(s,id)?.clinicLevel)r.satelliteWounds[id]=expire(s,list,now);}
function takeRemote(s,q,at){
 const r=ledger(s),list=expire(s,r.satelliteWounds[q.from]||[],at);let left=q.amount,out=[];
 for(const b of list.sort((a,b)=>(a.deadline??Infinity)-(b.deadline??Infinity)||a.arrivedAt-b.arrivedAt)){if(b.unitId!==q.woundUnit||!woundWaitingEligible(b,at)||!left)continue;const n=Math.min(b.count,left);out.push({...b,count:n});b.count-=n;left-=n;}
 r.satelliteWounds[q.from]=list.filter(b=>b.count>0);return out;
}
function deliverWounds(s,q,city,at,troops,arr){
 const live=expire(s,arr,at);if(city==='capital')receiveWaitingWounds(s,troops,live.map(b=>({...b,arrivedAt:b.arrivedAt??at})),at);
 else {const r=ledger(s),list=r.satelliteWounds[city]??=[];for(const b of live)list.push({unitId:b.unitId,count:b.count,arrivedAt:b.arrivedAt??at,availableAt:at,deadline:b.deadline??(ownedCity(s,city)?.clinicLevel?null:(b.arrivedAt??at)+DAY),status:'WAITING'});}
 return countWounds(live);
}
function deliverResource(s,q,target,capacity){const dest=balance(s,target);if(!dest||!q.cargo)return 0;const cap=target==='capital'?capacity(s,q.resource):satelliteCapacity(ownedCity(s,target),q.resource,s);const n=Math.min(q.cargo,Math.max(0,Math.floor(cap-dest[q.resource])));dest[q.resource]+=n;q.cargo-=n;return n;}
function delivered(s,q,at,n){if(n>0&&!q.deliveryReceipt){q.deliveryReceipt=at;recordD07(s,'convoyDelivered',{at,order:q.id});}q.delivered=(q.delivered||0)+n;}
function settleConvoysAt(s,now,capitalCapacity,troops=[]){
 const all=s.d08Runtime?.convoys||{};
 for(const q of Object.values(all)){
  if(q.status==='SETTLED'||q.status==='ENGAGED')continue;
  if(q.status==='STRANDED'){q.wounds=expire(s,q.wounds,now);q.escortWounds=expire(s,q.escortWounds,now);continue;}
  // R7 saves have cargo already debited, retain the original physical semantics.
  q.kind??='resource';q.wounds??=[];q.escortWounds??=[];
  if(q.status==='MOVING'&&now>=q.arriveAt){
   const at=q.arriveAt,remote=q.version===3?q.to:q.from==='capital'?q.to:q.from;q.wounds=expire(s,q.wounds,at);
   const field=q.recoveryId?s.d08Runtime.fieldCargo?.[q.recoveryId]:null;
   if(q.recoveryId){if(field&&s.world.territory?.[field.nodeId]?.owned){const n=Math.min(q.amount,field.amount,Math.floor(q.count*q.carryPerUnit));q.cargo=n;field.amount-=n;if(!field.amount)delete s.d08Runtime.fieldCargo[q.recoveryId];}}
   else if(q.supplyArmyId){const army=g03Ledger(s)?.active[q.supplyArmyId];if(army){const n=g03SupplyAt(s,army,at,q.cargo,q.armyVersion,q.rendezvous);q.cargo-=n;delivered(s,q,at,n);}}
   else if(q.supplyLandId){const land=s.world.territory?.[q.supplyLandId];if(land?.owned){const n=q.cargo;land.supplyFood=(land.supplyFood||0)+n;land.shortageHours=0;q.cargo=0;delivered(s,q,at,n);}}
   else if(convoyCityValid(s,q,remote,'to')){
    if(q.pickupPending){
     if(q.kind==='wounded')q.wounds=takeRemote(s,q,at);
     else {const source=balance(s,q.from),n=Math.min(q.amount,Math.floor(source[q.resource]),Math.floor(q.count*(q.carryPerUnit??0)));source[q.resource]-=n;q.cargo=n;}
    }else if(q.version===3||q.to!=='capital'){
     if(q.kind==='troops'){const reserve=cityReserve(s,q.to);reserve[q.unitId]=(reserve[q.unitId]||0)+q.count;delivered(s,q,at,q.count);q.count=0;for(const arr of [q.wounds,q.escortWounds])if(arr.length)deliverWounds(s,q,q.to,at,troops,arr);q.wounds=[];q.escortWounds=[];q.home=q.to;if(q.homeOwnerVersion!==undefined)q.homeOwnerVersion=q.toOwnerVersion;q.returnAt=at;}
     else if(q.kind==='wounded'){delivered(s,q,at,deliverWounds(s,q,q.to,at,troops,q.wounds));q.wounds=[];}
     else delivered(s,q,at,deliverResource(s,q,q.to,capitalCapacity));
    }
   }
   if(q.toOwnerVersion!==undefined&&!convoyCityValid(s,q,q.to,'to'))q.aborted=true;
   q.pickupPending=false;q.status='RETURNING';
  }
  if(q.status==='RETURNING'&&now>=q.returnAt){
   const at=q.returnAt;
   if(Number.isFinite(q.rations)){const spent=(q.foodSpent||0)+q.foodRate*Math.max(0,at-(q.foodClock??q.createdAt))/3600000;q.foodRefund=Math.max(0,q.rations-spent);}
const home=q.home||'capital',reserve=cityReserve(s,home);if(!reserve||q.homeOwnerVersion!==undefined&&!convoyCityValid(s,q,home,'home')){q.status='STRANDED';continue;}reserve[q.unitId]=(reserve[q.unitId]||0)+q.count;
   if(q.wounds.length){const n=deliverWounds(s,q,home,at,troops,q.wounds);if(q.to===home&&!q.aborted)delivered(s,q,at,n);q.wounds=[];}
   if(q.escortWounds.length){deliverWounds(s,q,home,at,troops,q.escortWounds);q.escortWounds=[];}
   q.status=q.cargo||q.foodRefund>1e-8?'HELD':'SETTLED';q.returnReceiptAt=at;
   if(q.to===home&&q.cargo&&!q.aborted)delivered(s,q,at,deliverResource(s,q,home,capitalCapacity));
   if(!q.cargo&&!(q.foodRefund>1e-8))q.status='SETTLED';
   logReceipt(s,q,at,{status:q.status,delivered:q.delivered||0,remaining:q.cargo,returned:q.count,kind:q.kind,resource:q.resource,woundUnit:q.woundUnit});
  }
  if(q.status==='HELD'){const home=q.home||'capital',dest=balance(s,home);if(!dest||q.homeOwnerVersion!==undefined&&!convoyCityValid(s,q,home,'home'))continue;if(q.foodRefund>1e-8){const cap=home==='capital'?capitalCapacity(s,'food'):satelliteCapacity(ownedCity(s,home),'food',s);const n=Math.min(q.foodRefund,Math.max(0,cap-dest.food));dest.food+=n;q.foodRefund-=n;}const n=deliverResource(s,q,home,capitalCapacity);if(q.to===home&&!q.aborted)delivered(s,q,now,n);if(!q.cargo&&!(q.foodRefund>1e-8)){q.status='SETTLED';logReceipt(s,q,now,{status:'RECOVERED',delivered:q.delivered||0,kind:q.kind,resource:q.resource});}}
  q.wounds=expire(s,q.wounds,now);q.escortWounds=expire(s,q.escortWounds,now);
 }
 for(const [id,q] of Object.entries(all))if(q.status==='SETTLED')delete all[id];
 settleSatelliteWounds(s,now);
}

// Settle due arrival/return events globally in order, then reconcile held cargo at the current time.
export function settleConvoys(s,now,capacity,troops=[]){
 for(;;){const next=Math.min(Infinity,...Object.values(s.d08Runtime?.convoys||{}).map(q=>q.status==='MOVING'?q.arriveAt:q.status==='RETURNING'?q.returnAt:Infinity));if(!Number.isFinite(next)||next>=now)break;settleConvoysAt(s,next,capacity,troops);}
 settleConvoysAt(s,now,capacity,troops);
}
// Discrete traversal cells are occupied from their entry to the next entry;
// the return clock mirrors the outbound weighted path.
export function convoyCell(q,at){
 if(q.returnLeg&&q.status==='RETURNING'&&at>=q.returnLeg.startAt&&at<q.returnAt&&!q.intercepted){const f=(at-q.returnLeg.startAt)/(q.returnAt-q.returnLeg.startAt),leg=q.returnLeg;let i=0;while(i+1<leg.clock.length&&leg.clock[i+1]<=f)i++;return {cell:leg.route.cells[i],outbound:false,index:i};}
 if(![2,3].includes(q.version)||!q.routeClock||!q.route?.cells?.length||q.intercepted||at<q.createdAt||at>=q.returnAt)return null;
 const outbound=at<q.arriveAt,f=outbound?(at-q.createdAt)/(q.arriveAt-q.createdAt):1-(at-q.arriveAt)/(q.returnAt-q.arriveAt);
 let i=0;while(i+1<q.routeClock.length&&q.routeClock[i+1]<=f)i++;
 if(!outbound&&i+1<q.routeClock.length&&q.routeClock[i]<f)i++;
 return {cell:q.route.cells[i],outbound,index:i};
}
export function interceptConvoy(s,now,capacity,troops,resolveBattle){
 const q=s.world.territoryThreat;if(!q||q.finishAt>now||!threatAllowed(s,q,q.finishAt))return null;
 const site=territorySite(q.nodeId,s);if(!site)return null;const at=q.finishAt;
 const orders=Object.values(s.d08Runtime?.convoys||{}).filter(c=>c.count>0&&['MOVING','RETURNING'].includes(c.status)).sort((a,b)=>a.createdAt-b.createdAt||a.id.localeCompare(b.id));
 const order=orders.find(c=>{const x=convoyCell(c,at);return x&&x.cell[0]===site.mapCol&&x.cell[1]===site.mapRow;});
 if(!order)return null;
 const position=convoyCell(order,at);
 settleConvoys(s,at,capacity,troops);
 const enemy=reserveNpcForce(s,q,site,at);if(!enemy.length){releaseNpcForce(s,q);return null;}
 const sent={[order.unitId]:order.count},battleId='convoy-intercept:'+order.id+':'+q.startAt;
 order.status='ENGAGED';
 const battle=resolveBattle({site,sent,enemy,seed:q.seed,battleId}),own=battle.settlement[0],foe=battle.settlement[1];
 const survivors=own.remaining[order.unitId]||0,wounded=own.wounded[order.unitId]||0,dead=own.dead[order.unitId]||0;
 if(survivors+wounded+dead!==order.count)throw Error('CONVOY_CASUALTY_MISMATCH');
 order.foodSpent=(order.foodSpent||0)+order.foodRate*Math.max(0,at-(order.foodClock??order.createdAt))/3600000;order.foodClock=at;order.foodRate=order.foodRate*survivors/order.count;
 order.count=survivors;order.intercepted=battleId;
 if(wounded)order.escortWounds.push({unitId:order.unitId,count:wounded,arrivedAt:null,deadline:null});
 const r=ledger(s),won=battle.winner===0,npcCarry=Object.entries(foe.remaining).reduce((n,[id,v])=>n+v*(unitRow(troops,id)?.stats?.['Tải']||0),0);
 const stolen=won?0:Math.min(order.cargo,Math.floor(npcCarry));order.cargo-=stolen;
 if(stolen){r.npcCapturedCargo??=[];r.npcCapturedCargo.push({battleId,nodeId:q.nodeId,resource:order.resource,amount:stolen});}
 const excess=Math.max(0,order.cargo-Math.floor(survivors*order.carryPerUnit));
 if(excess){r.fieldCargo??={};r.fieldCargo[battleId]={nodeId:q.nodeId,resource:order.resource,amount:excess,at};order.cargo-=excess;}
 releaseNpcForce(s,q,foe);
 if(!won||!survivors){order.pickupPending=false;order.status='RETURNING';order.aborted=true;if(position.outbound)order.returnAt=at+Math.max(1000,at-order.createdAt);}
 else order.status=position.outbound?'MOVING':'RETURNING';
 s.world.territoryThreat=null;s.world.territoryNextThreatAt=at+6*3600000;s.world.territoryDefenseLog??=[];
 s.world.territoryDefenseLog.unshift({nodeId:q.nodeId,name:site.name,at,held:won,dead,wounded,convoyId:order.id});s.world.territoryDefenseLog=s.world.territoryDefenseLog.slice(0,30);
 logReceipt(s,order,at,{status:won?'ESCORT_WON':'ESCORT_LOST',dead,wounded,stolen,fieldCargo:excess,resource:order.resource});
 return {type:'convoyDefense',target:'Hộ tống · '+site.name,nodeId:q.nodeId,at,victory:won,ownPower:Object.values(sent).reduce((a,b)=>a+b,0),enemyPower:enemy.reduce((n,t)=>n+t.count,0),troopsSent:sent,dead:own.dead,wounded:own.wounded,loot:{},rounds:battle.rounds,events:battle.events,combatBattleId:battleId,convoyId:order.id,stolen,fieldCargo:excess,evidence:'D03_NATIVE_D06_CELL_INTERCEPTION'};
}

// Redirect a new direct convoy from its actual discrete current cell. Only carried
// rations may fund a changed route; no remote warehouse debit or teleport.
export function redirectConvoy(s,a,now,troops){
 const q=s.d08Runtime?.convoys?.[a.convoyId],target=String(a.cityId||'');
 if(!q||q.version!==3||q.recoveryId||q.supplyLandId||q.intercepted||!['MOVING','RETURNING'].includes(q.status)||!ownedCity(s,target))throw Error('Không thể đổi tuyến đoàn này');
 if(q.homeOwnerVersion!==undefined&&!convoyCityValid(s,q,q.home,'home'))throw Error('Thành gốc đã đổi quyền sở hữu');
 const pos=convoyCell(q,now),origin=pos&&{col:pos.cell[0],row:pos.cell[1]},dest=citySite(s,target),home=citySite(s,q.home);
 if(!origin||!dest||!home)throw Error('Thiếu vị trí hoặc thành đích');
 const first=d06Route(origin,dest,s.world.territoryEpoch),back=target===q.home?null:d06Route(dest,home,s.world.territoryEpoch);
 if(!first||target!==q.home&&!back)throw Error('Không có tuyến hợp lệ');
 if(q.status==='RETURNING'&&target!==q.home)throw Error('Đoàn hồi quân chỉ được đổi đường về thành gốc');
 const speed=unitRow(troops,q.unitId)?.stats?.['Tốc'];if(!speed)throw Error('Thiếu tốc độ D02');
 const duration=r=>playerMarchDuration(Math.max(1000,Math.ceil(r.weightedEdges*60*100/speed/(Number.isFinite(q.speedFactor)&&q.speedFactor>=1?q.speedFactor:1)*1000))),out=duration(first),ret=back?duration(back):0;
 const spent=(q.foodSpent||0)+q.foodRate*Math.max(0,now-(q.foodClock??q.createdAt))/3600000;
 const returning=target===q.home,needs=q.foodRate*(out+(returning||q.kind==='troops'?0:ret))/3600000;
 if(spent+needs>q.rations+1e-8)throw Error('Lương mang theo không đủ tuyến mới; tăng dự phòng khi xuất phát');
 q.foodSpent=spent;q.foodClock=now;q.pickupPending=false;
 if(returning){q.status='RETURNING';q.aborted=true;q.returnAt=now+out;q.returnLeg={startAt:now,route:first,clock:routeClock(first,s.world.territoryEpoch)};}
 else {q.to=target;if(q.toOwnerVersion!==undefined)q.toOwnerVersion=armyOwnerVersion(s,target);q.status='MOVING';q.createdAt=now;q.route=first;q.routeClock=routeClock(first,s.world.territoryEpoch);q.arriveAt=now+out;q.returnAt=q.arriveAt+(q.kind==='troops'?ret:ret);q.returnLeg={startAt:q.arriveAt,route:back,clock:routeClock(back,s.world.territoryEpoch)};}
 return q;
}
