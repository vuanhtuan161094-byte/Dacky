import {g02PlayerCapture} from './g02-factions.js';
import {d08Troop} from './d08-runtime.js';
import {recordD07} from './d07-runtime.js';
import {namedCityCount,namedCityCap} from './d06-geography.js';
export function beginOccupation(s,q,site,now){
 const named=site?.kind==='Danh thành'&&!!site.mobileCityId&&q.territoryOrder!=='raid'&&!s.world.captures?.includes(site.id);
 if(!named&&(!site?.territoryGenerated||q.territoryOrder!=='capture'||site.kind==='Danh thành'))return false;
 const wall=Number(site.mobileWallLevel??site.wallLevel);if(named&&(!Number.isInteger(wall)||wall<1)){const r=s.reports?.find(x=>x.combatBattleId===q.battleId);if(r)r.occupationStatus='HOLD_WALL_LEVEL';return false;}
 const m=s.queues.march;if(!m?.returnPayload||!Object.values(m.returnPayload.remaining).some(n=>n>0))return false;
 m.returnDuration=Math.max(1000,m.finishAt-m.startAt);m.phase='OCCUPYING';m.occupation={status:'SELECT_GARRISON',level:site.level??1,garrison:{},...(named?{named:true,wallLevel:wall,sourceId:String(site.mobileCityId),name:site.name,chapter:site.chapter}: {})};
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
 o.status='OCCUPYING';o.garrison={[unit]:n};q.startAt=now;q.finishAt=now+(o.named?30+3*o.wallLevel:5+2*o.level)*60000;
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
 if(!r||r.owned||r.occupation?.battleId!==q.battleId||q.targetOwnerVersion!==undefined&&q.targetOwnerVersion!==(r.ownerVersion||0)||(o.named?namedCityCount(s)>=namedCityCap(s)||s.world.captures.includes(q.nodeId):!canOwn(s,q.nodeId))){if(report)report.occupationStatus='REJECTED';startReturn(s,q,at);return true;}
 for(const [id,n] of Object.entries(o.garrison)){
  if((q.returnPayload.remaining[id]||0)<n)throw Error('OCCUPATION_TROOP_MISMATCH');
  q.returnPayload.remaining[id]-=n;
  let left=n;for(const squad of q.returnPayload.squads||[])for(const stack of squad.stacks||[])if(stack.id===id&&left){const take=Math.min(left,stack.count);stack.count-=take;left-=take;}
 }
 r.owned=true;r.scouted=true;r.garrison={...o.garrison};r.ownerVersion=(r.ownerVersion||0)+1;
 if(o.named){const rt=s.d08Runtime??={};rt.namedCityHistory??={};const existing=s.cities.find(c=>c.nodeId===q.nodeId),first=!rt.namedCityHistory[q.nodeId]&&!existing;s.world.captures.push(q.nodeId);g02PlayerCapture(s,q.nodeId,at);rt.namedCityHistory[q.nodeId]??={firstAt:at};if(first){s.stats.citiesCaptured++;const ch=s.world.chapterProgress[String(o.chapter)]??={wins:0,fieldWins:0,citiesCaptured:0};ch.citiesCaptured++;if(s.gameplay?.actions)s.gameplay.actions.capture=(s.gameplay.actions.capture||0)+1;recordD07(s,'secondaryCityFounded',{at,target:q.nodeId});}if(!q.uncontested&&!(rt.events||[]).some(e=>e.event==='namedCitySiegeWon'&&String(e.target)===String(o.sourceId)))recordD07(s,'namedCitySiegeWon',{at,target:o.sourceId});s.world.treaties=(s.world.treaties||[]).filter(id=>id!==q.nodeId);if(existing){delete existing.lostAt;}else s.cities.push({id:q.nodeId,nodeId:q.nodeId,name:o.name,level:1,population:0,resources:{food:0,timber:0,stone:0,iron:0,gold:0,jade:0},morale:82,taxRate:20,isCapital:false,army:{},clinicLevel:0});}
 else {recordD07(s,'landCaptureSettled',{at,target:q.nodeId,level:o.level});recordD07(s,'garrisonSettled',{at,target:q.nodeId});}
 if(report)report.occupationStatus='OWNED';startReturn(s,q,at);return true;
}
