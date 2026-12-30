import {D07_DAILY,D07_WEEKLY,D07_ACHIEVEMENTS} from './d08-content-data.js';
import {exactHero,earnedHeroQuote} from './d08-hero-runtime.js';
import {getPveEncounter} from './pve-campaign.js';
import {D06_CITIES} from './d06-world-data.js';
import {ITEMS} from './catalog.js';
const namedCityIds=new Set(D06_CITIES.map(c=>String(c.id)));
// Owner C (2026-12-09): one bounded daily/weekly voucher budget. Original source IDs and non-voucher rewards stay intact.
const DAY_MS=86400000;
const week=t=>Math.floor((Math.floor(t/DAY_MS)+3)/7);
const legacyDaily=D07_DAILY.map(r=>({...r,title:r.objective.title,cycle:'UTC_DAY',reward:{questVouchers:r.rewardVouchers},sourceDaily:true}));
const flexRow=(id,title,cycle,objective,description)=>({id,title,cycle,objective,description,reward:{questVouchers:0},flex:true,provenance:'LOCAL_OWNER_C_QUEST_BALANCE_V1'});
const dailyRow=(id,title,objective,description)=>flexRow('d07-flex-day-'+id,title,'UTC_DAY',objective,description);
const weeklyRow=(id,title,objective,description)=>flexRow('d07-flex-week-'+id,title,'UTC_ISO_WEEK',objective,description);
const dailyFlex=[
 dailyRow('develop','Kiến thiết',{kind:'event',event:'developmentCompleted',need:1},'Hoàn thành một công trình hoặc khoa kỹ'),
 dailyRow('train','Luyện binh',{kind:'event',event:'trainingCompleted',tierNeeds:[20,100,500]},'Huấn luyện quân hoàn tất'),
 dailyRow('cultivate','Tu luyện',{kind:'event',event:'cultivationCompleted',need:1},'Tu luyện thần tiên thành công'),
 dailyRow('scout','Thám địa',{kind:'event',event:'landScoutSettled',distinctTargets:true,tierNeeds:[1,2,3],tierLevels:[1,3,5]},'Trinh sát các dã địa khác nhau'),
 dailyRow('land','Chinh phạt',{kind:'event',event:'landRaidWon',need:1,tierLevels:[1,3,5]},'Thắng trận cướp dã địa'),
 dailyRow('mountain','Tiên Sơn',{kind:'event',event:'mountainFloorWon',need:1,tierLevels:[1,3,5]},'Thắng trọn một tầng Tiên Sơn'),
 dailyRow('trade','Giao thương',{kind:'event',event:'marketTradeSettled',countField:'volume',tierNeeds:[100,500,2000]},'Giao dịch tài nguyên thành công'),
 dailyRow('convoy','Tiếp tế',{kind:'event',event:'convoyDelivered',need:1,distinctOrders:true},'Hoàn thành vận tải có giao hàng'),
 dailyRow('tower','Đấu pháp',{kind:'event',event:'towerFloorWon',need:1},'Vượt một tầng Phong Thần Tháp mới'),
 dailyRow('alliance','Minh hội',{kind:'event',event:'allianceContributionSettled',countField:'volume',tierNeeds:[100,500,2000]},'Đóng góp vàng thực cho minh hội')
];
const extraWeekly=[
 weeklyRow('develop','Kinh bang tế thế',{kind:'event',event:'developmentCompleted',need:3},'Hoàn thành ba công trình hoặc khoa kỹ'),
 weeklyRow('train','Bách luyện thành binh',{kind:'event',event:'trainingCompleted',need:200},'Huấn luyện hoàn tất 200 quân'),
 weeklyRow('trade','Thương lộ hưng thịnh',{kind:'event',event:'marketTradeSettled',countField:'volume',need:1000},'Giao dịch tổng cộng 1.000 tài nguyên'),
 weeklyRow('scout','Vạn lý thám địa',{kind:'event',event:'landScoutSettled',distinctTargets:true,need:5,minTargetLevel:1},'Trinh sát năm dã địa khác nhau'),
 weeklyRow('cultivate','Tiên đạo cần tu',{kind:'event',event:'cultivationCompleted',distinctDays:true,need:3},'Tu luyện trong ba ngày UTC khác nhau')
];
export const D07_CYCLES=[...dailyFlex,...legacyDaily,...D07_WEEKLY.map(r=>({...r,flex:true,originalWeekly:true})),...extraWeekly,...D07_ACHIEVEMENTS];
const originals=cycle=>cycle==='UTC_DAY'?legacyDaily:D07_WEEKLY;
const periodKey=(cycle,now)=>cycle==='UTC_DAY'?'d'+Math.floor(now/DAY_MS):'w'+week(now);
const readClaim=(s,row,period)=>s.d08Runtime?.cycleClaims?.[row.id+':'+period];
const tierFor=s=>(s.gameplay?.official||0)<=3?0:(s.gameplay?.official||0)<=10?1:2;
export function questPeriodPolicy(s,cycle,now){
 const period=periodKey(cycle,now),day=Math.floor(now/DAY_MS);
 const old=originals(cycle);
 // Old receipts have no policy flag. Preserve a running old period rather than paying both ladders.
 const legacy=old.some(row=>{const claim=readClaim(s,row,period);return (claim&&claim.policy!=='flex-v1')||(cycle==='UTC_DAY'&&s.gameplay?.questClaimDays?.[row.id]===day);});
 const flex=D07_CYCLES.filter(row=>row.cycle===cycle&&row.flex);
 const receipts=flex.map(row=>readClaim(s,row,period)).filter(x=>x?.policy==='flex-v1');
 const tier=receipts.find(x=>Number.isInteger(x.tier)&&x.tier>=0&&x.tier<=2)?.tier??tierFor(s);
 const unit=cycle==='UTC_DAY'?[20,50,90][tier]:45,limit=4;
 const legacyPaid=old.reduce((n,row)=>n+(readClaim(s,row,period)||cycle==='UTC_DAY'&&s.gameplay?.questClaimDays?.[row.id]===day?row.reward.questVouchers||0:0),0);
 return {period,legacy,tier,unit,limit,used:receipts.length,paid:legacy?legacyPaid:receipts.reduce((n,r)=>n+(Number(r.vouchers)||0),0),budget:legacy?old.filter(r=>(s.gameplay?.official||0)>=(r.rank||0)).reduce((n,r)=>n+(r.reward.questVouchers||0),0):limit*unit};
}
export function d07CycleQuote(s,row,now,periodPolicy=null){
 const day=Math.floor(now/DAY_MS),recurring=row.cycle!=='ONCE',policy=recurring?(periodPolicy||questPeriodPolicy(s,row.cycle,now)):null;
 const cycle=recurring?policy.period:'once',key=row.id+':'+cycle,raw=row.objective;
 const o={...raw,need:raw.tierNeeds?.[policy?.tier??0]??raw.need??raw.count,minTargetLevel:raw.tierLevels?.[policy?.tier??0]??raw.minTargetLevel};
 const all=(s.d08Runtime?.events||[]).filter(x=>!Number.isFinite(x.at)||x.at<=now);
 const ev=o.kind==='event'?all.filter(x=>x.event===o.event&&(!o.minTargetLevel||x.level>=o.minTargetLevel)&&(!o.unitId||x.unitId===o.unitId)&&(row.cycle==='UTC_DAY'?Math.floor((x.at??-1)/DAY_MS)===day:row.cycle==='UTC_ISO_WEEK'?x.at!=null&&week(x.at)===week(now):true)):[];
 let count=ev.reduce((n,x)=>n+(o.countField?Math.max(0,Number(x[o.countField])||0):x.count||1),0);
 if(o.distinctTargets||o.distinctFloors)count=new Set(ev.map(x=>o.distinctFloors?x.level:x.target).filter(x=>x!=null)).size;
 if(o.distinctOrders)count=new Set(ev.map(x=>x.order).filter(Boolean)).size;
 if(o.distinctDays)count=new Set(ev.filter(x=>Number.isFinite(x.at)).map(x=>Math.floor(x.at/DAY_MS))).size;
 if(o.kind==='milestone'){
  // Actual earned receipts only. Legacy clear flags are not reward evidence (P05 lock).
  const unique=(event,k,validate,normalize=x=>x)=>new Set(all.filter(x=>x.event===event).map(x=>normalize(x[k])).filter(validate)).size;
  switch(o.metric){
   case 'building':count=s.levels[o.id]||0;break;
   case 'highestOwnedHeroLevel':count=Math.max(0,...s.heroes.map(h=>h.highestLevel||h.level||0));break;
   case 'towerFloorWon':count=s.world.towerFloor||0;break;
   case 'ownedTerritoryCount':count=Object.values(s.world.territory||{}).filter(r=>r.owned).length;break;
   case 'distinctMountainFloorsWon':count=unique('mountainFloorWon','target',id=>typeof id==='string'&&id.startsWith('elfland:')&&getPveEncounter(id)?.kind==='Tiên Sơn');break;
   case 'distinctNamedCitiesCaptured':count=unique('namedCitySiegeWon','target',id=>namedCityIds.has(id),String);break;
   case 'buzhouFloorWon':count=Math.max(0,...all.filter(x=>x.event==='buzhouFloorWon'&&Number.isSafeInteger(x.floor)&&getPveEncounter('buzhou:'+x.floor)?.buzhouFloor===x.floor).map(x=>x.floor));break;
   case 'distinctAdvancedBossWins':count=unique('advancedBossWon','bossId',id=>Number.isSafeInteger(id)&&getPveEncounter('advanced:'+id)?.kind==='Boss');break;
   default:count=0;
  }
 }
 const need=o.need,legacyClaim=row.cycle==='UTC_DAY'&&s.gameplay?.questClaimDays?.[row.id]===day,receipt=s.d08Runtime?.cycleClaims?.[key],claimed=!!receipt||legacyClaim;
 let vouchers=row.reward.questVouchers||0,blocked='';
 if(recurring){
  if(policy.legacy){if(row.flex&&!row.originalWeekly)blocked='Chờ kỳ mới';}
  else if(row.sourceDaily){vouchers=0;}
  else if(row.flex){vouchers=policy.unit;if(policy.used>=policy.limit&&!claimed)blocked='Đã đủ 4 nhiệm vụ';}
 }
 if(receipt&&Number.isFinite(receipt.vouchers))vouchers=receipt.vouchers;
 const ready=count>=need&&(s.gameplay?.official||0)>=(row.rank||0)&&!blocked;
 return {key,count,need,claimed,ready,vouchers,blocked,objective:o,policy};
}
// Hunt records track exact game hero IDs; they do not grant currency, bypass the quote or replace other recruitment routes.
export function heroHuntQuote(s,heroId,profile,now){
 const row=exactHero(profile),earned=earnedHeroQuote(s,profile,now),offer=earned.offer;
 if(!row||!offer||!heroId)return null;
 const hunt=s.d08Runtime?.heroHunt,record=hunt?.targets?.[heroId],owned=s.heroes.some(h=>h.id===heroId);
 const active=hunt?.active===heroId&&!!record;
 const reqs=[['market','Chợ',offer.marketLevel],['altar','Phong Thần Đàn',offer.altarLevel],['manor','Tiên Gia Phủ',offer.manorLevel]];
 const gates=reqs.map(([id,label,need])=>({id,label,need,current:s.levels[id]||0}));
 const high=Math.max(0,...s.heroes.map(h=>h.highestLevel||h.level||0)),balance=s.gameplay.questVouchers||0;
 const policy=earned.policy,mandatory=policy.tier>0,n=mandatory?policy.challengeNeed:offer.costVouchers<=160?1:offer.costVouchers<=400?3:5,level=mandatory?policy.landLevel:offer.costVouchers<=160?1:offer.costVouchers<=400?3:5;
 // Legacy records keep their already-earned history; future switches use bounded active intervals.
 const windows=record?(Array.isArray(record.windows)?record.windows:[{startSerial:record.startSerial,startedAt:record.startedAt}]):[];
 const events=record?(s.d08Runtime?.events||[]).filter(x=>Number.isFinite(x.id)&&Number.isFinite(x.at)&&windows.some(w=>x.id>w.startSerial&&x.at>=w.startedAt&&(w.endSerial==null||x.id<=w.endSerial))):[];
 const keys=new Set();
 let challenge='',view='world';
 for(const e of events){
  if((mandatory||row.sourceOccupation==='Giáp sĩ')&&e.event==='landRaidWon'&&e.level>=level&&e.target)keys.add('land:'+e.target);
   if(mandatory)continue;
  if(row.sourceOccupation==='Đạo sĩ'){
   if(e.event==='cultivationCompleted')keys.add('day:'+Math.floor(e.at/DAY_MS));
   if(e.event==='mountainFloorWon'&&e.target)keys.add('mountain:'+e.target);
   if(e.event==='towerFloorWon'&&e.level)keys.add('tower:'+e.level);
  }
  if(row.sourceOccupation==='Chân nhân'){
   if(e.event==='landScoutSettled'&&e.level>=level&&e.target)keys.add('scout:'+e.target);
   if(e.event==='convoyDelivered'&&e.order)keys.add('convoy:'+e.order);
  }
 }
 if(mandatory||row.sourceOccupation==='Giáp sĩ')challenge='Thắng '+n+' dã địa khác nhau cấp '+level+' trở lên';
 else if(row.sourceOccupation==='Đạo sĩ'){challenge='Tu luyện vào các ngày khác nhau hoặc vượt các tầng Tiên Sơn / Phong Thần Tháp khác nhau ('+n+' mốc)';view='heroes';}
 else {challenge='Trinh sát dã địa khác nhau cấp '+level+' trở lên hoặc giao vận tải khác nhau ('+n+' mốc)';}
 const progress=mandatory?policy.goals.map(g=>{
  const history=g.standing?(s.d08Runtime?.events||[]):events;
  const unique=new Set(history.filter(e=>e.event===g.event&&e.at<=now&&(!g.min||Number(e.level)>=g.min)&&e.target).map(e=>String(e.target)));
  return {...g,count:unique.size};
 }):[{label:challenge,count:keys.size,need:n,view}];
 if(policy.material){const item=ITEMS.find(i=>String(i.mobileSourceId)===policy.material.sourceId),count=item?(s.items||[]).filter(id=>id===item.id).length:0;progress.push({label:'Sở hữu '+policy.material.name+' (không tiêu hao)',count,need:policy.material.need,view:'inventory',standing:true});}
 const count=progress.reduce((v,g)=>v+Math.min(g.count,g.need),0),total=progress.reduce((v,g)=>v+g.need,0),done=owned||!!record?.completedAt,missing=progress.find(g=>g.count<g.need);
 const challengeReady=active&&!done&&!missing&&high>=offer.minimumHighestOwnedHeroLevel&&gates.every(g=>g.current>=g.need);
 const routeReady=challengeReady&&earned.available;
 return {heroId,row,offer,earned,record,active,owned,done,gates,high,balance,need:offer.costVouchers,challenge:policy.title,goals:progress,challengeCount:count,challengeNeed:total,view:missing?.view||view,mandatory,challengeReady,routeReady};
}
export function selectHeroHunt(s,heroId,profile,now){
 const q=heroHuntQuote(s,heroId,profile,now);
 if(!q||q.owned||q.done)throw Error('Chọn thần tiên chưa sở hữu có báo giá đổi thẻ hợp lệ');
 const r=s.d08Runtime??={},hunt=r.heroHunt??={active:null,targets:{}};
 hunt.targets??={};
 const serial=Math.max(0,Number(r.eventSerial)||0);
 if(hunt.active===heroId&&Object.hasOwn(hunt.targets,heroId)&&Array.isArray(hunt.targets[heroId].windows))return q;
 // Migrate legacy targets conservatively: preserve all previously visible progress once.
 for(const [id,target] of Object.entries(hunt.targets)){
  if(!Array.isArray(target.windows))target.windows=[{startSerial:target.startSerial,startedAt:target.startedAt,endSerial:serial}];
  if(id!==heroId||hunt.active!==heroId){const last=target.windows.at(-1);if(last&&last.endSerial==null)last.endSerial=serial;}
 }
 if(!Object.hasOwn(hunt.targets,heroId))Object.defineProperty(hunt.targets,heroId,{value:{startedAt:now,startSerial:serial,windows:[]},writable:true,configurable:true,enumerable:true});
 const target=hunt.targets[heroId],last=target.windows.at(-1);
 if(!last||last.endSerial!=null)target.windows.push({startSerial:serial,startedAt:now});
 hunt.active=heroId;return heroHuntQuote(s,heroId,profile,now);
}
export function completeHeroHunts(s,now,route){
 const hunt=s.d08Runtime?.heroHunt;
 if(!hunt?.targets)return;
 for(const h of s.heroes){const r=Object.hasOwn(hunt.targets,h.id)?hunt.targets[h.id]:null;if(r&&!r.completedAt){r.completedAt=now;r.route=route;}}
}
