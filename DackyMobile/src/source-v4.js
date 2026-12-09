import {g03Busy,g03Station} from './g03-ledger.js';
import {deploymentCapacity} from './hero-rules-d01.js';
import {d08Troop} from './d08-runtime.js';
// V4 source fidelity: research/live-client/database/combat.json.
// The capacity divisor is observed; missing leadership and population values are local policies.
export const ARTIFACT_SLOTS=Object.freeze(['artifact','artifact2','artifact3','artifact4']);
const int=(v)=>Math.min(9999999,Math.max(0,Math.floor(Number(v)||0)));
const norm=v=>String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').toLowerCase();
function numberFrom(v){return Number(String(v??'').replace(/[.,\s]/g,''))||0;}
export function leadership(h,heroes,state=null,stats=null){
 if(state){
  if(!Number.isFinite(stats?.commandStrategy))throw Error('D02_COMMAND_STRATEGY_REQUIRED');
  const tech=Math.min(50,int(state.technologies?.['tech-13'])),asc=Math.min(5,Math.max(h.ascended?1:0,int(h.ascensionCount))),reb=Math.min(5,int(h.rebirths));
  const raw=(1000+300*int(h.level)+30*Math.max(0,stats.commandStrategy))*(1+.02*tech)*(1+.10*asc+.05*reb)*(1+(stats.commandLeadBonus||0))*(1+(stats.commandCapacityBonus||0));
  return {value:Math.min(300000,Math.floor(raw)),uncapped:Math.floor(raw),evidence:'D02_LOCKED_LOCAL'};
 }
 const d=heroes.find(x=>x.id===h.id),row=d?.mobileBaseStats?.find(x=>norm(x.label).includes('thong suat'));
 const base=numberFrom(row?.value);
 return {value:base||Math.max(100,Math.floor(250+int(h.level)*115)),evidence:base?'SOURCE_BASE_STAT':'SIMULATED_LOCAL_POLICY'};
}
export function populationCost(t){
 const exact=d08Troop(t?.mobileSourceId)?.population;if(Number.isSafeInteger(exact)&&exact>0)return {value:exact,evidence:'D08_EXACT_POPULATION'};
 const n=Number(t?.mobilePopulation??t?.populationCost??t?.mobilePopulationCost);
 if(Number.isSafeInteger(n)&&n>0)return {value:n,evidence:'SOURCE_FIELD'};
 const label=norm(t?.mobileClass)+' '+norm(t?.name)+' '+norm(t?.role);
 if(/cung tien|xa thu/.test(label))return {value:2,evidence:'LIVE_UI_ARCHER_CLASS'};
 return {value:/ky binh|cong thanh/.test(label)?3:1,evidence:'SIMULATED_LOCAL_POLICY'};
}
export function squadCapacity(h,t,heroes,state=null,stats=null){return Math.floor(leadership(h,heroes,state,stats).value/populationCost(t).value);}
export function squadUsage(h,troops){return Object.entries(h?.sourceSquad||{}).reduce((sum,[id,n])=>sum+int(n)*populationCost(troops.find(t=>t.id===id)).value,0);}
export function availableSquadCapacity(h,t,troops,heroes,state=null,stats=null){const pop=populationCost(t).value;return state?squadCapacity(h,t,heroes,state,stats):Math.max(0,Math.floor((leadership(h,heroes).value-(squadUsage(h,troops)-int(h?.sourceSquad?.[t.id])*pop))/pop));}
export function normalizeSourceSquads(s,troops,heroes,statsFor=null){
 const valid=new Set(troops.map(t=>t.id));
 for(const h of s.heroes){h.sourceSquad=Object.fromEntries(Object.entries(h.sourceSquad||{}).filter(([id,n])=>valid.has(id)&&int(n)>0).map(([id,n])=>[id,int(n)]));
  // A level reset can reduce a locally simulated command limit. Return overflow, never delete it.
  if(!heroes||!Object.keys(h.sourceSquad).length||g03Busy(s,h.id))continue;
  const station=g03Station(s,h.id),reserve=station==='capital'?s.army:s.cities?.find(c=>c.id===station&&s.world.captures.includes(c.nodeId))?.army;if(!reserve)continue;
  let remaining=leadership(h,heroes,statsFor?s:null,statsFor?.(h,s)).value;let chosen=false;
  for(const [id,count] of Object.entries(h.sourceSquad)){const pop=populationCost(troops.find(t=>t.id===id)).value;const keep=statsFor&&chosen?0:Math.min(count,Math.floor(remaining/pop));if(keep)chosen=true;remaining-=keep*pop;if(keep)h.sourceSquad[id]=keep;else delete h.sourceSquad[id];if(count>keep)reserve[id]=(reserve[id]||0)+count-keep;}
 }
}
export function allocateCommandSquads(stacks,caps,troops,weights=[]){
 const rows=Object.entries(stacks).filter(([,n])=>n>0).map(([id,count])=>({id,count,pop:populationCost(troops.find(t=>t.id===id)).value})).sort((a,b)=>b.count*b.pop-a.count*a.pop||a.id.localeCompare(b.id));
 const out=caps.map(()=>[]),all=(1<<caps.length)-1;
 function solve(k,mask){
  if(k===rows.length)return true;
  const row=rows[k],room=caps.map(c=>Math.floor(c/row.pop));
  // Choose enough commanders for each homogeneous type; prefer spreading to more available leaders.
  const options=[];for(let sub=mask;sub;sub=(sub-1)&mask){const ids=room.map((_,i)=>i).filter(i=>(sub>>i)&1);if(ids.some(i=>room[i]<1)||ids.length>row.count)continue;const total=ids.reduce((n,i)=>n+room[i],0);if(total>=row.count)options.push({sub,ids,total});}
  options.sort((a,b)=>b.ids.length-a.ids.length||a.total-b.total||a.sub-b.sub);
  for(const o of options){if(!solve(k+1,mask^o.sub))continue;let remaining=row.count-o.ids.length;const nums=o.ids.map(()=>1),left=o.ids.map(i=>room[i]-1);
   while(remaining){const usable=o.ids.map((i,j)=>({i,j,w:Math.max(1,Math.min(100,Number(weights[i])||50))})).filter(x=>left[x.j]>0);const total=usable.reduce((n,x)=>n+x.w,0),start=remaining;for(const x of usable){const n=Math.min(left[x.j],remaining,Math.floor(start*x.w/total));nums[x.j]+=n;left[x.j]-=n;remaining-=n;}if(remaining===start){const j=usable[0].j;nums[j]++;left[j]--;remaining--;}}
   o.ids.forEach((i,j)=>out[i]=[{id:row.id,count:nums[j]}]);return true;
  }return false;
 }
 if(rows.length>caps.length||!solve(0,all))throw Error('Vượt thống suất hoặc cần thêm thần tiên cho mỗi loại binh');return out;
}
export function sourceParty(s){
 return s.heroes.filter(h=>h.assigned&&h.combatVitality!==0&&!g03Busy(s,h.id)&&g03Station(s,h.id)===(s._g03City||'capital')&&Object.values(h.sourceSquad||{}).some(n=>n>0)).slice(0,deploymentCapacity(s));
}
export function sourcePlan(s){
 const party=sourceParty(s),stacks=party.map(h=>Object.entries(h.sourceSquad).map(([id,count])=>({id,count}))),total={};
 for(const rows of stacks)for(const t of rows)total[t.id]=(total[t.id]||0)+t.count;
 return {ids:party.map(h=>h.id),stacks,total};
}
export function setSourceTroops(s,heroId,troopId,count,troops,heroes,statsFor=null){
 if(s.queues.march)throw Error('Không phối binh trong lúc hành quân');
 const h=s.heroes.find(h=>h.id===heroId),t=troops.find(t=>t.id===troopId);
 if(!h||!t||!Number.isSafeInteger(count)||count<0)throw Error('Phối binh không hợp lệ');
 const old=h.sourceSquad?.[troopId]||0,pool=(s.army[troopId]||0)+old;
 const cap=availableSquadCapacity(h,t,troops,heroes,statsFor?s:null,statsFor?.(h,s));
 if(count>pool||count>cap)throw Error('Vượt quân dự bị hoặc thống suất '+cap);
 h.sourceSquad={...h.sourceSquad};if(statsFor&&count)for(const [id,n] of Object.entries(h.sourceSquad))if(id!==troopId){s.army[id]=(s.army[id]||0)+n;delete h.sourceSquad[id];}
 if(count)h.sourceSquad[troopId]=count;else delete h.sourceSquad[troopId];
 s.army[troopId]=pool-count;
}
export function releaseForMarch(s,plan){
 for(const id of plan.ids){const h=s.heroes.find(h=>h.id===id);for(const [unit,n] of Object.entries(h.sourceSquad))s.army[unit]=(s.army[unit]||0)+n;h.sourceSquad={};}
}
export function settleSourceSquads(s,q,battle,troops,heroes,statsFor=null){
 if(!q.sourceOwned)return;
 // Settlement already returned survivors to reserve. Reassign survivors to original owners,
 // then top up from the real reserve if checkbox enabled. Never manufacture units.
 const rows=battle.sides?.[0]?.squads||[];
 for(const [i,id] of q.commanderIds.entries()){
  const h=s.heroes.find(x=>x.id===id);if(!h)continue;
  const row=rows.find(x=>x.id===id||x.instanceId===id||x.squadId===id)??rows[i];
  const survivors=Object.fromEntries((row?.stacks||[]).map(t=>[t.id,t.count]));
  for(const t of q.squadAllocation[i]||[]){
   const n=Math.min(t.count,s.army[t.id]||0,Math.max(0,survivors[t.id]||0));
   if(n){h.sourceSquad[t.id]=n;s.army[t.id]-=n;}
  }
 }
 for(const [i,id] of q.commanderIds.entries()){
  const h=s.heroes.find(x=>x.id===id);if(!h||!s.gameplay.r4.replenish[id])continue;
  for(const t of q.squadAllocation[i]||[]){
   const occupied=Object.entries(h.sourceSquad).reduce((n,[unit,c])=>n+c*populationCost(troops.find(t=>t.id===unit)).value,0),pop=populationCost(troops.find(x=>x.id===t.id)).value;
   const room=Math.max(0,Math.floor((leadership(h,heroes,statsFor?s:null,statsFor?.(h,s)).value-occupied)/pop)),n=Math.min(room,s.army[t.id]||0,t.count-(h.sourceSquad[t.id]||0));
   if(n>0){h.sourceSquad[t.id]=(h.sourceSquad[t.id]||0)+n;s.army[t.id]-=n;}
  }
 }
}
export const BAG_GROUPS=Object.freeze([['all','Tất cả'],['gear','Trang bị'],['chest','Bảo rương'],['artifact','Bảo vật / pháp bảo'],['speed','Tăng tốc'],['production','Sản xuất'],['gem','Châu báu'],['material','Nguyên liệu'],['quest','Nhiệm vụ']]);
export function bagGroup(i){
 if(i.type==='pháp bảo')return 'artifact';
 if(i.type!=='vật phẩm')return 'gear';
 const group=norm(i.mobileGroup),name=norm(i.name);
 if(/bao ruong|ruong|hop qua/.test(group+' '+name))return 'chest';
 if(/tang toc/.test(group+' '+name))return 'speed';
 if(/san xuat/.test(group))return 'production';
 if(/chau bau|bao thach/.test(group))return 'gem';
 if(/nhiem vu/.test(group)||i.legacySourceId)return 'quest';
 if(/bao vat/.test(group))return 'artifact';
 return 'material';
}

 // 55 entries: count and per-hero slot from public client; names/thresholds/stat/expiry are local.
 const titleFamilies=[['Võ Hội','duels','attack'],['Quốc Chiến','victories','defense'],['Phú Hào','tradeCount','magic'],['Phong Thần','bossesDefeated','all'],['Lộc Đài','spins','all']];
 const titleRanks=['Sơ','I','II','III','IV','V','VI','VII','VIII','IX','Đại'];
 export const HERO_TITLES=Object.freeze(titleFamilies.flatMap(([name,stat,kind],family)=>titleRanks.map((rank,i)=>({id:'v4-title-'+family+'-'+i,name:name+' · '+rank,stat,goal:stat==='bossesDefeated'?i+1:(i+1)*5,kind,bonus:i+1,durationMs:(i+1)*86400000,evidence:'SIMULATED_LOCAL_POLICY'}))));
 export function titleProgress(s,t){return t.stat==='spins'?s.gameplay?.liveProduct?.totalSpins||0:t.stat==='bossesDefeated'?Math.max(s.stats?.bossesDefeated||0,s.world?.towerFloor||0):s.stats?.[t.stat]||0;}
 export function normalizeHeroTitles(s,now){
  const x=s.gameplay.v4??(s.gameplay.v4={});x.titleReceipts=Array.isArray(x.titleReceipts)?[...new Set(x.titleReceipts.filter(id=>HERO_TITLES.some(t=>t.id===id)))]:[];
  for(const h of s.heroes){const t=h.sourceTitle;if(!t||!HERO_TITLES.some(x=>x.id===t.id)||!Number.isFinite(t.until)||t.until<=now)delete h.sourceTitle;}
 }
 export function claimHeroTitle(s,h,id,now){const t=HERO_TITLES.find(x=>x.id===id);if(!h||s.queues.march||h.sourceTitle||!t||s.gameplay.v4.titleReceipts.includes(id)||titleProgress(s,t)<t.goal)throw Error('Chưa đủ điều kiện hoặc đang đeo danh hiệu');h.sourceTitle={id,until:now+t.durationMs};s.gameplay.v4.titleReceipts.push(id);}
 export function heroTitleBonus(h,now){const t=h.sourceTitle&&h.sourceTitle.until>now?HERO_TITLES.find(x=>x.id===h.sourceTitle.id):null;return Object.fromEntries(['attack','magic','defense'].map(k=>[k,t&&(t.kind===k||t.kind==='all')?t.bonus:0]));}

 export const BUZHOU_ROUTES=Object.freeze(['Tầm bảo','Chiêu hiền','Đoạt khí']);
export function refreshV4Activities(s,now,validTroopIds=null){
  const x=s.gameplay.v4??(s.gameplay.v4={}),day=Math.floor(now/86400000),week=Math.floor((day+3)/7);
 const validUnits=validTroopIds?(validTroopIds instanceof Set?validTroopIds:new Set(validTroopIds)):null;
 if(x.war?.day!==day)x.war={day,gate:null,secured:[],score:0,claimed:false,recoveryBatches:[]};
 else {
  const w=x.war;
  w.gate=Number.isInteger(w.gate)&&w.gate>=0&&w.gate<4?w.gate:null;
  w.secured=[...new Set((Array.isArray(w.secured)?w.secured:[]).filter(i=>Number.isInteger(i)&&i>=0&&i<12))];
  w.score=int(w.score);w.claimed=w.claimed===true;
  w.recoveryBatches=(Array.isArray(w.recoveryBatches)?w.recoveryBatches:[]).filter(b=>b&&typeof b.unitId==='string'&&b.unitId.length<=100&&(!validUnits||validUnits.has(b.unitId))&&Number.isSafeInteger(b.remaining)&&b.remaining>0&&Number.isSafeInteger(b.perTick)&&b.perTick>0&&Number.isFinite(b.nextAt)).slice(0,300).map(b=>({unitId:b.unitId,remaining:int(b.remaining),perTick:int(b.perTick),nextAt:Math.max(0,Math.floor(b.nextAt))}));
 }
  if(x.stronghold?.week!==week)x.stronghold={week,registered:false,secured:[],claimed:false};
  if(x.buzhou?.day!==day)x.buzhou={day,entries:0,route:x.buzhou?.route||BUZHOU_ROUTES[0]};
  if(!BUZHOU_ROUTES.includes(x.buzhou.route))x.buzhou.route=BUZHOU_ROUTES[0];
 recoverWarLosses(s,now,validUnits);
  return x;
 }
export function warMatrixProfile(war){
 const count=[...new Set((Array.isArray(war?.secured)?war.secured:[]).filter(i=>Number.isInteger(i)&&i>=0&&i<12))].length;
 const active=count>0;
 return {controlledMatrixCount:count,active,troopAttackRatio:active?.20:0,troopDefenseRatio:active?.20:0,troopRecoveryPercent:active?3:0,recoveryIntervalMs:10000,stackingEvidence:'UNKNOWN',stackingPolicy:'SIMULATED_NONSTACKING'};
}
function recoverWarLosses(s,now,validUnits=null){
 const war=s.gameplay?.v4?.war;
 if(!war?.secured?.length||!Array.isArray(war.recoveryBatches)||!Number.isFinite(now))return 0;
 let recovered=0;const pending=[];
 for(const batch of war.recoveryBatches){
  if(validUnits&&!validUnits.has(batch.unitId))continue;
  if(batch.nextAt>now){pending.push(batch);continue;}
  const intervals=Math.min(Math.floor((now-batch.nextAt)/10000)+1,Math.ceil(batch.remaining/batch.perTick));
  const current=Math.max(0,Math.floor(Number(s.army?.[batch.unitId])||0));
  const amount=Math.min(batch.remaining,batch.perTick*intervals,Math.max(0,9999999-current));
  if(amount){s.army[batch.unitId]=current+amount;batch.remaining-=amount;recovered+=amount;}
  batch.nextAt+=intervals*10000;
  if(batch.remaining>0)pending.push(batch);
 }
 war.recoveryBatches=pending;
 return recovered;
}
 export function eventTargets(nodes,kind){return nodes.filter(n=>kind==='war'?n.kind==='Dã địa':n.kind==='Danh thành'&&!n.isBoss).slice(0,kind==='war'?12:27);}
 export function eventAvailable(s,kind,index,nodes){
  const x=s.gameplay.v4,n=eventTargets(nodes,kind)[index];if(!n||s.queues.march||!Number.isInteger(index))return false;
  if(kind==='war')return x.war.gate!==null&&Math.floor(index/3)===x.war.gate&&!x.war.secured.includes(index);
  if(kind==='stronghold')return x.stronghold.registered&&!x.stronghold.secured.includes(index)&&!s.world.captures.includes(n.id);
  return false;
 }
export function settleV4Event(s,q,battle,now=0){
 const e=q.sourceEvent;if(!e)return;
 const x=s.gameplay.v4;
 if(e.kind==='war'&&x.war.day===e.period){
  recoverWarLosses(s,now);
  if(battle.victory&&!x.war.secured.includes(e.index)){
   x.war.secured.push(e.index);x.war.score+=500+Math.max(0,Math.floor(battle.losses?.[1]||0));
  }
  const matrix=warMatrixProfile(x.war),dead=battle.settlement?.[0]?.dead||{},batches=[];
  if(matrix.active)for(const [unitId,count] of Object.entries(dead)){
   const lost=Math.min(int(count),int(q.troops?.[unitId]));if(!lost)continue;
   const batch={unitId,remaining:lost,perTick:Math.max(1,Math.ceil((Number(q.troops?.[unitId])||0)*.03)),nextAt:Math.max(0,now)+10000};
   x.war.recoveryBatches.push(batch);batches.push(batch);
  }
  const receipt=s.reports?.find(r=>r.combatBattleId===q.battleId);
  if(receipt?.eventEffects){receipt.eventEffects.matrixAfterSettlement=matrix;receipt.eventEffects.recovery={queuedTroops:batches.reduce((n,b)=>n+b.remaining,0),intervalMs:10000,percentOfSortieTroopsPerInterval:3,evidence:'LIVE_UI_RATE_SIMULATED_BASE_AND_DEAD_TROOP_RETURN'};}
 }
 if(e.kind==='stronghold'&&battle.victory&&x.stronghold.week===e.period&&!x.stronghold.secured.includes(e.index))x.stronghold.secured.push(e.index);
 }
