import {d08Troop} from './d08-runtime.js';
export function beginOccupation(s,q,site,now){
 if(!site?.territoryGenerated||q.territoryOrder!=='capture'||site.kind==='Danh thành')return false;
 const m=s.queues.march;if(!m?.returnPayload||!Object.values(m.returnPayload.remaining).some(n=>n>0))return false;
 m.returnDuration=Math.max(1000,m.finishAt-m.startAt);m.phase='OCCUPYING';m.occupation={status:'SELECT_GARRISON',level:site.level,garrison:{}};
 const r=s.world.territory[site.id]??={};r.owned=false;r.scouted=true;r.occupation={status:'SELECT_GARRISON',battleId:q.battleId};
 const report=s.reports?.find(x=>x.combatBattleId===q.battleId);if(report){report.returnStatus='OCCUPYING';report.occupationStatus='SELECT_GARRISON';delete report.returnAt;}
 return true;
}
export function orderOccupation(s,a,now,troops){
 const q=s.queues.march,o=q?.occupation;
 if(q?.phase!=='OCCUPYING'||o?.status!=='SELECT_GARRISON')throw Error('Không có đội quân chờ chiếm đóng');
 if(a.type==='cancelOccupation'){startReturn(s,q,now);return;}
 const unit=String(a.troopId||''),n=Number(a.count),weight=d08Troop(troops.find(t=>t.id===unit)?.mobileSourceId)?.population;
 if(!weight||!Number.isSafeInteger(n)||n<1||n>(q.returnPayload.remaining[unit]||0)||n*weight>1000+1000*o.level)throw Error('Chọn quân sống sót và số lượng đồn trú hợp lệ');
 o.status='OCCUPYING';o.garrison={[unit]:n};q.startAt=now;q.finishAt=now+(5+2*o.level)*60000;
 s.world.territory[q.nodeId].occupation={status:o.status,battleId:q.battleId,finishAt:q.finishAt};
 const report=s.reports?.find(x=>x.combatBattleId===q.battleId);if(report)report.occupationStatus='OCCUPYING';
}
function startReturn(s,q,now){
 const r=s.world.territory[q.nodeId];if(r)delete r.occupation;
 q.phase='RETURNING';q.startAt=now;q.finishAt=now+q.returnDuration;delete q.occupation;
 const report=s.reports?.find(x=>x.combatBattleId===q.battleId);if(report){report.returnStatus='RETURNING';report.returnAt=q.finishAt;}
}
export function settleOccupation(s,now,canOwn){
 const q=s.queues.march,o=q?.occupation;
 if(q?.phase!=='OCCUPYING'||o?.status!=='OCCUPYING'||now<q.finishAt)return false;
 const r=s.world.territory[q.nodeId],at=q.finishAt,report=s.reports?.find(x=>x.combatBattleId===q.battleId);
 if(!r||r.owned||!canOwn(s,q.nodeId)){if(report)report.occupationStatus='REJECTED';startReturn(s,q,at);return true;}
 for(const [id,n] of Object.entries(o.garrison)){
  if((q.returnPayload.remaining[id]||0)<n)throw Error('OCCUPATION_TROOP_MISMATCH');
  q.returnPayload.remaining[id]-=n;
  let left=n;for(const squad of q.returnPayload.squads||[])for(const stack of squad.stacks||[])if(stack.id===id&&left){const take=Math.min(left,stack.count);stack.count-=take;left-=take;}
 }
 r.owned=true;r.scouted=true;r.garrison={...o.garrison};r.ownerVersion=(r.ownerVersion||0)+1;
 if(report)report.occupationStatus='OWNED';startReturn(s,q,at);return true;
}
