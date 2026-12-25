import {r5Formation} from './combat/endgame-r6.js';
// Final Total Game Design P04-P06, read-only actual receipt and action views.
// No persistence, no treaty/AI/alias/strongpoint schedule/reward activation.
import {getEndgameBattles,pveLock,pveAssaultProgress} from './pve-campaign.js';
import {D06_BUZHOU_WAVES} from './d06-encounter-data.js';
import {towerRow} from './d08-content-runtime.js';
import {freeTowerEntry as towerEntry,towerDefaultParty} from './mil-r7.js';
import {worldOffer} from './simulated-world.js';
const rows=s=>Array.isArray(s.d08Runtime?.events)?s.d08Runtime.events:[];
function uniqueOrders(events,kind){
 const out=new Map();
 for(const e of events)if(e?.event===kind&&typeof e.order==='string'&&e.order&&!out.has(e.order))out.set(e.order,e);
 return out;
}
export function allianceReceiptView(s){
 const events=rows(s),paid=uniqueOrders(events,'allianceContributionSettled'),delivered=uniqueOrders(events,'convoyDelivered');
 const gold=[...paid.values()].filter(e=>Number.isSafeInteger(e.volume)&&e.volume>0).reduce((n,e)=>n+e.volume,0);
 const x=s.gameplay?.r4||{},recent=new Map();
 for(const e of s.d08Runtime?.convoyLog||[]){
  if(!delivered.has(e.id)||recent.has(e.id)||!['SETTLED','RECOVERED','HELD'].includes(e.status)||!Number.isFinite(e.delivered)||e.delivered<=0)continue;
  recent.set(e.id,{id:e.id,from:e.from,to:e.to,kind:e.kind,resource:e.resource,woundUnit:e.woundUnit,delivered:e.delivered,status:e.status});
 }
 return {gold,paidOrders:[...paid.values()].filter(e=>Number.isSafeInteger(e.volume)&&e.volume>0).length,servicePoints:Math.max(0,Math.floor(Number(x.contribution)||0)),serviceToday:x.guildClaim===true,legacyAggregate:Math.max(0,Math.floor(Number(s.gameplay?.guildDonation)||0)),deliveredOrders:delivered.size,recent:[...recent.values()].slice(0,3)};
}
export function endgameReceiptView(s,chapter){
 const nodes=getEndgameBattles(),events=rows(s),bosses=new Set(events.filter(e=>e.event==='advancedBossWon'&&Number.isSafeInteger(e.bossId)).map(e=>e.bossId)),floors=new Set(events.filter(e=>e.event==='buzhouFloorWon'&&Number.isSafeInteger(e.floor)).map(e=>e.floor));
 const bossRows=nodes.filter(n=>/^advanced:\d+$/.test(n.id)).map(n=>{
  const id=Number(n.id.split(':')[1]),receipt=bosses.has(id),cleared=!!s.world.pveWins?.[n.id];
  return {id:n.id,name:n.name,sourceRow:n.bossLoadout?.sourceRowIndex??n.sourceRowIndex,previousId:n.previousId,chapter:n.chapter,heads:n.enemy.formation.reduce((a,t)=>a+t.count,0),receipt,cleared,lock:pveLock(s,n,chapter)};
 });
 const floorRows=nodes.filter(n=>Number.isInteger(n.buzhouFloor)).sort((a,b)=>a.buzhouFloor-b.buzhouFloor).map(n=>{
  const floor=n.buzhouFloor,receipt=floors.has(floor),cleared=!!s.world.pveWins?.[n.id]||Number(s.world.buzhouFloor)>=floor,a=pveAssaultProgress(s,n);
  const waveRows=D06_BUZHOU_WAVES.filter(w=>w.floor===floor).map(w=>({wave:w.wave,origin:w.origin,heads:(r5Formation(n.id,w.wave-1)??w.defenders.map(t=>({count:t.n}))).reduce((v,t)=>v+t.count,0)}));
  return {id:n.id,floor,receipt,cleared,waveIndex:a.waveIndex,waves:waveRows,lock:pveLock(s,n,chapter)};
 });
 return {bosses:bossRows,doors:floorRows,bossReceipts:bossRows.filter(n=>n.receipt).length,doorReceipts:floorRows.filter(n=>n.receipt).length,waveTotal:floorRows.reduce((n,f)=>n+f.waves.length,0),recordedWaves:floorRows.reduce((n,f)=>n+f.waveIndex,0)};
}
export function fieldChoiceView(s,now=s.lastTickAt){
 const q=worldOffer(s,now,'field'),reason=s.world.storyStage<3?'Cần thắng chính tuyến để mở tuần tra':!q.available?'Hết lượt dã ngoại hôm nay':Object.entries(q.cost).some(([k,n])=>(s.resources[k]||0)<n)?'Thiếu tài nguyên tuần tra':'';
 return {name:q.name,cost:{...q.cost},reward:{...q.reward},ready:!reason,reason,remaining:q.remaining,freeRemaining:q.freeRemaining,bonusTickets:q.bonusTickets};
}
export function towerGuidance(s,now=s.lastTickAt){
 const q=towerEntry(s,now),floor=Math.max(0,Number(s.world.towerFloor)||0),next=towerRow(floor+1),highest=Math.max(0,...s.heroes.map(h=>h.highestLevel||h.level||0)),assigned=towerDefaultParty(s).length;
 const reason=(s.levels.citadel||0)<5?'Cần Tử Vi Thành cấp 5':highest<20?'Cần thần tiên từng đạt cấp 20':!assigned?'Cần chọn thần tiên xuất chiến':!q.remaining?'Hết 10 lượt Phong Thần Tháp hôm nay':!next?'Đã vượt toàn bộ tầng · có thể farm lại':'';
 return {floor,remaining:q.remaining,used:q.used,highest,assigned,reason,focus:(s.levels.citadel||0)<5?'citadel':highest<20?'growth':!assigned?'formation':''};
}
