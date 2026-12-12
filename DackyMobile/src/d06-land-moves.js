import {playerMarchDuration} from './production-policy.js';
import {g03Target,g03Orders,g03Station} from './g03-ledger.js';
import {d06Route} from './d06-world.js';
import {d08Troop} from './d08-runtime.js';
import {territorySite,TERRITORY_HOME,territoryView} from './territory-r5.js';
import {cityReserve,cityStock,ownedCity,revokeCity} from './d06-city-services.js';
import {receiveWaitingWounds} from './d06-treatment.js';
import {recordD07} from './d07-runtime.js';
const ledger=s=>{const r=s.d08Runtime??={};return r.landMoves??={};};
const row=(troops,id)=>d08Troop(troops.find(t=>t.id===id)?.mobileSourceId);
const entries=o=>Object.entries(o||{}).filter(([,n])=>n>0);
const total=(o,troops)=>entries(o).reduce((n,[id,v])=>n+v*(row(troops,id)?.population||1),0);
const add=(dest,values)=>{for(const [id,n] of entries(values))dest[id]=(dest[id]||0)+n;};
const citySite=(s,id)=>id==='capital'?TERRITORY_HOME:territorySite(id,s);
function quote(s,site,city,force,troops,shortage=0,wounded={}){
 const route=d06Route(citySite(s,city),site,s.world.territoryEpoch);if(!route)throw Error('Không có đường hành quân hợp lệ');
 const ready=entries(force),speed=Math.min(...(ready.length?ready:entries(wounded)).map(([id])=>row(troops,id)?.stats?.['Tốc']||0));
 if(!(speed>0))throw Error('Thiếu dữ liệu tốc độ D02');
 const duration=playerMarchDuration(Math.max(1000,Math.ceil(route.weightedEdges*60*100/(speed*(1-.4*shortage))*1000)));
 const rate=ready.reduce((n,[id,v])=>n+v*(row(troops,id).stats['Lương']||0)*.25/24*1.5,0)+entries(wounded).reduce((n,[id,v])=>n+v*(row(troops,id).stats['Lương']||0)*.25/24*1.5*.25,0);
 return {duration,food:Math.ceil(rate*duration/3600000),route,rate};
}
export function landMove(s,a,now,troops){
 const site=territorySite(a.nodeId,s),r=s.world.territory?.[a.nodeId],city=String(a.cityId||'capital'),reserve=cityReserve(s,city),stock=cityStock(s,city),all=ledger(s);
 if(!site||!r?.owned||site.capital||!reserve||!stock||g03Target(s,site.id)||Object.values(all).some(q=>q.nodeId===site.id&&q.status!=='STRANDED'))throw Error('Không thể điều quân tại ô đất này');
 const v=territoryView(s,site,now),mode=a.type==='territoryGarrison'?'GARRISON':a.type==='territoryRecall'?'RECALL':'ABANDON',unit=String(a.troopId||''),n=Number(a.count);
 if(mode==='ABANDON'&&site.kind==='Danh thành'){const c=ownedCity(s,site.id),w=s.d08Runtime?.satelliteWounds?.[site.id]||[],active=Object.values(s.d08Runtime?.convoys||{}).some(q=>[q.from,q.to,q.home].includes(site.id));const jobs=[s.queues?.construction,...Object.values(s.queues?.extraConstruction||{})].some(q=>q?.cityId===site.id);if(!c||city===site.id||entries(c.army).length||w.length||active||jobs||g03Orders(s).some(q=>q.originCityId===site.id||q.returnCityId===site.id)||s.heroes.some(h=>g03Station(s,h.id)===site.id))throw Error('Cần di tản quân, thương binh và hoàn tất vận tải/xây dựng trước bàn giao danh thành');}
 const force=mode==='ABANDON'?Object.fromEntries(entries(r.garrison)):{[unit]:n};
 if(mode!=='ABANDON'&&(!row(troops,unit)||!Number.isSafeInteger(n)||n<1))throw Error('Chọn binh chủng và quân số hợp lệ');
 if(mode==='GARRISON'&&(!v.connected||r.withdrawing||total(r.garrison,troops)+total(force,troops)>1000+1000*v.level||entries(force).some(([id,k])=>(reserve[id]||0)<k)))throw Error('Đồn trú vượt giới hạn hoặc ngoài phạm vi');
 if(mode!=='GARRISON'&&entries(force).some(([id,k])=>(r.garrison?.[id]||0)<k))throw Error('Thiếu quân đồn trú');
 if(!entries(force).length){if(mode!=='ABANDON')throw Error('Không có quân');if(site.kind==='Danh thành')revokeCity(s,site.id,now);r.owned=false;r.ownerVersion=(r.ownerVersion||0)+1;return site;}
 const hunger=Math.min(1,(r.shortageHours||0)/12),q=quote(s,site,city,force,troops,mode==='GARRISON'?0:hunger);
 let food=0,extra=0;
 if(mode==='GARRISON'){extra=Math.max(q.food,Math.floor(Number(a.supplyFood)||0));if(stock.food<q.food+extra)throw Error('Thiếu lương hành quân và lương dự phòng');stock.food-=q.food+extra;for(const [id,k] of entries(force))reserve[id]-=k;food=q.food;}
 else {food=Math.min(r.supplyFood||0,q.food);r.supplyFood=Math.max(0,(r.supplyFood||0)-food);for(const [id,k] of entries(force))r.garrison[id]-=k;if(mode==='ABANDON')r.withdrawing=true;}
 const rt=s.d08Runtime;rt.landMoveSerial=(rt.landMoveSerial||0)+1;const id='land-move:'+rt.landMoveSerial;
 all[id]={id,nodeId:site.id,city,mode,force,status:'MOVING',startAt:now,finishAt:now+q.duration,duration:q.duration,route:q.route,food,extra,shortage:mode==='GARRISON'?0:hunger,ownerVersion:r.ownerVersion||0};
 return site;
}
export function settleLandMoves(s,now,troops){
 for(const [id,q] of Object.entries(ledger(s)).sort(([,a],[,b])=>a.finishAt-b.finishAt)){
  if(q.status==='STRANDED'||q.finishAt>now)continue;
  const r=s.world.territory?.[q.nodeId],site=territorySite(q.nodeId,s),reserve=cityReserve(s,q.city);
  if(q.mode==='GARRISON'&&q.status==='MOVING'){
   if(r?.owned&&!r.withdrawing&&(r.ownerVersion||0)===q.ownerVersion&&site&&territoryView(s,site,q.finishAt).connected&&total(r.garrison,troops)+total(q.force,troops)<=1000+1000*site.level){r.garrison??={};add(r.garrison,q.force);r.supplyFood=(r.supplyFood||0)+q.extra;r.shortageHours=0;recordD07(s,'garrisonSettled',{target:q.nodeId,at:q.finishAt});delete ledger(s)[id];continue;}
   q.status='RETURNING';q.finishAt+=q.duration;q.extra=0;if(q.finishAt>now)continue;
  }
  if(!reserve){q.status='STRANDED';continue;}
  add(reserve,q.force);
  if(q.wounds?.length)receiveWaitingWounds(s,troops,q.wounds,q.finishAt);
  if(q.mode==='ABANDON'&&r?.withdrawing&&(r.ownerVersion||0)===q.ownerVersion){if(site?.kind==='Danh thành')revokeCity(s,site.id,q.finishAt);r.owned=false;r.withdrawing=false;r.ownerVersion=(r.ownerVersion||0)+1;r.garrison={};}
  delete ledger(s)[id];
 }
}
export function tickLandSupply(s,troops,hours){
 for(const r of Object.values(s.world.territory||{})){if(!r.owned)continue;
  const rate=entries(r.garrison).reduce((n,[id,v])=>n+v*(row(troops,id)?.stats?.['Lương']||0)*.25/24*2,0);
  if(!rate)continue;
  const stock=Math.max(0,r.supplyFood||0),covered=Math.min(hours,stock/rate);r.supplyFood=Math.max(0,stock-rate*hours);r.shortageHours=covered>=hours?0:Math.min(12,(covered>0?0:r.shortageHours||0)+hours-covered);
 }
}

export function stageDefenseReturn(s,site,force,wounded,at,troops){
 const patients=entries(wounded).map(([unitId,count])=>({unitId,count,arrivedAt:null,deadline:null}));
 if(!entries(force).length&&!patients.length)return;
 const r=s.world.territory[site.id],all=ledger(s),rt=s.d08Runtime;rt.landMoveSerial=(rt.landMoveSerial||0)+1;const id='defense-return:'+rt.landMoveSerial;
 let q;try{q=quote(s,site,'capital',force,troops,Math.min(1,(r.shortageHours||0)/12),wounded);}catch{all[id]={id,nodeId:site.id,city:'capital',mode:'DEFENSE_RETURN',force,wounds:patients,status:'STRANDED',startAt:at};return;}
 const food=Math.min(r.supplyFood||0,q.food);r.supplyFood=Math.max(0,(r.supplyFood||0)-food);
 all[id]={id,nodeId:site.id,city:'capital',mode:'DEFENSE_RETURN',force,wounds:patients,status:'RETURNING',startAt:at,finishAt:at+q.duration,duration:q.duration,route:q.route,food};
}
