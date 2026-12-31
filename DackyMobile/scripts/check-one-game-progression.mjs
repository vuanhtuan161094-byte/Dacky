import {writeFileSync,readFileSync} from 'node:fs';
import {constructionSupport,quoteArtifactPurchase,quoteGearEnhancement,newPlayerGuide,quoteHeroRecruitment,quoteHeroCultivation,questPendingSummary,quoteCityTrade,quoteDispatchTroops,quotePotentialDraft,advance,allConstructionQueues,armyCount,armyPower,cityPlotIds,cityPlotRecord,createNewGame,doAction,foodUpkeepPerHour,marchTroopCapacity,migrateSave,outerLandCapacity,productionPerHour,quoteBuilding,quoteCityPlot,quoteGearStar,quoteItemSale,quoteResearch,quoteTraining,storageCapacity,trainingQueue,trainingSites,unlockedChapter} from '../src/engine.js';
import {BUILDINGS,HEROES,ITEMS,TECHNOLOGIES,TROOPS,WORLD_NODES} from '../src/catalog.js';
import {gameplayQuestList,itemBuff,itemUseRule,equipmentSlot,mountEligibilityReason} from '../src/gameplay-p15.js';
import {D07_CHAPTERS,d07TaskQuote,d07ChapterOpen} from '../src/d07-runtime.js';
import {D07_CYCLES,d07CycleQuote} from '../src/d07-flex-runtime.js';
import {deploymentCapacity,rosterCapacity,potentialAvailable} from '../src/hero-rules-d01.js';
import {heroCultivating} from '../src/hero-progression-r2.js';
import {heroV2Active} from '../src/hero-v2-runtime.js';
import {officialPromotionQuote} from '../src/official-rank.js';
import {g03Orders,g03Busy,g03Station} from '../src/g03-ledger.js';
import {freeTowerEntry,towerHeroReady} from '../src/mil-r7.js';
import {TERRITORY_HOME,territoryAt,territorySite,validateTerritoryOrder,questLandTarget} from '../src/territory-r5.js';
import {g01PendingRewards} from '../src/g01-pve-reward.js';
import {getEndgameBattles,getMountainBattles,pveAssaultProgress,pveLock,mountainQuestTarget} from '../src/pve-campaign.js';
import {LEGACY_ELFLAND_LOCATIONS} from '../src/legacy-elfland-catalog.js';
import {worldOffer} from '../src/simulated-world.js';
import {capitalPopulationCapacity} from '../src/d05-runtime.js';
import {ARTIFACT_SLOTS,leadership,allocateCommandSquads} from '../src/source-v4.js';
import {quoteTrainingOrder,quoteGovernorAppointment,quoteGovernorImpact,heroCombatDetails,civicActionQuote,constructionQueueCapacity} from '../src/engine.js';
import {governanceQuote,governorProfile} from '../src/d05-governance.js';
import {d08Item} from '../src/d08-content-runtime.js';
import {quoteTreatmentAdmission} from '../src/d06-treatment.js';

const start=1_800_000_000_000,hour=3_600_000,days=(process.env.DACKY_ENDGAME_DAYS||'1,7,30,90,180').split(',').map(Number).filter(Number.isSafeInteger).sort((a,b)=>a-b);
const basePolicies=[
  {id:'economy',build:['farm','grove','lumber','mine','quarry','foundryfield','market','granary','storehouse','citadel','housing','academy','barracks','training','altar','manor'],tech:['tech-01','tech-02','tech-03','tech-04','tech-05','tech-06','tech-08','tech-09','tech-10','tech-11','tech-12','tech-13','tech-16','tech-07','tech-15','tech-18','tech-14','tech-17','tech-19'],marchEvery:12,trainTarget:12000,heroTarget:4},
  {id:'military',build:['barracks','training','academy','citadel','farm','grove','lumber','mine','quarry','foundryfield','storehouse','market','altar','manor'],tech:['tech-09','tech-10','tech-11','tech-12','tech-13','tech-16','tech-15','tech-08','tech-01','tech-02','tech-03','tech-04','tech-05','tech-06','tech-14','tech-17','tech-18','tech-07','tech-19'],marchEvery:4,trainTarget:40000,heroTarget:4},
  {id:'immortals',build:['altar','manor','hostel','academy','citadel','farm','grove','lumber','mine','quarry','storehouse','market','barracks','training'],tech:['tech-18','tech-17','tech-19','tech-08','tech-01','tech-05','tech-06','tech-09','tech-10','tech-11','tech-12','tech-13','tech-16','tech-02','tech-03','tech-04','tech-14','tech-15','tech-07'],marchEvery:10,trainTarget:6000,heroTarget:9},
  {id:'balanced',build:['citadel','farm','barracks','academy','grove','lumber','mine','quarry','foundryfield','training','altar','manor','storehouse','market','housing','hostel'],tech:['tech-01','tech-09','tech-10','tech-11','tech-12','tech-13','tech-08','tech-02','tech-03','tech-04','tech-05','tech-06','tech-16','tech-15','tech-18','tech-17','tech-14','tech-07','tech-19'],marchEvery:7,trainTarget:22000,heroTarget:6}
];
const endgamePolicy={id:'endgame',build:['citadel','farm','barracks','academy','grove','lumber','mine','quarry','foundryfield','training','clinic','altar','manor','storehouse','market','housing','hostel','stable','skirmisher','workshop','caravan','granary'],tech:['tech-09','tech-10','tech-11','tech-12','tech-13','tech-16','tech-15','tech-08','tech-01','tech-02','tech-03','tech-04','tech-05','tech-06','tech-14','tech-17','tech-18','tech-07','tech-19'],marchEvery:7,trainTarget:1_000_000,trainingSiteTarget:8,heroTarget:12};
const policies=process.env.DACKY_ENDGAME_ONLY==='1'?[endgamePolicy]:basePolicies;
const allQuests=gameplayQuestList(),sourceTroops=TROOPS.filter(x=>x.mobileSourceId),sourceHeroes=HEROES.filter(x=>x.mobileSourceId),gearCatalog=ITEMS.filter(x=>x.type!=='vật phẩm');
const mountainBattles=LEGACY_ELFLAND_LOCATIONS.flatMap(place=>getMountainBattles(place.ElflandID));
const endgameBattles=getEndgameBattles();
const failures={};
const practical=process.env.DACKY_PRACTICAL_CAMPAIGN==='1';
function run(policy){
 let state=createNewGame('Triều Ca',start),now=start;const attempted={},troopTypes=new Set(),recruited=new Set(),equipped=new Set(),battleMix={mixed:0,single:0},history=[];
 const localFailures={};let itemsSold=0,roomStarts=0,roomHours=0,d07Claims=0,cycleClaims=0,potentialSpent=0;let artifactPurchases=0;let startDay=0;const buffsUsed=[];const fail=(kind,error)=>{const k=kind+': '+String(error?.message||error);localFailures[k]=(localFailures[k]||0)+1;failures[k]=(failures[k]||0)+1;};
 const act=(type,data={})=>{try{state=doAction(state,{type,...data},now);return true;}catch(error){fail(type,error);return false;}};
 if(process.env.DACKY_EARNED_RESUME){const cp=JSON.parse(readFileSync(process.env.DACKY_EARNED_RESUME,'utf8'));if(cp.policy!==policy.id||!Number.isSafeInteger(cp.day)||cp.now!==start+cp.day*24*hour||cp.state?.lastTickAt!==cp.now)throw Error('INVALID_EARNED_CHECKPOINT');state=migrateSave(cp.state,cp.now);now=cp.now;startDay=cp.day;Object.assign(attempted,cp.attempted);for(const v of cp.troopTypes)troopTypes.add(v);for(const v of cp.recruited)recruited.add(v);for(const v of cp.equipped)equipped.add(v);Object.assign(battleMix,cp.battleMix);({itemsSold,roomStarts,roomHours,d07Claims,cycleClaims,potentialSpent,artifactPurchases=0}=cp.metrics);buffsUsed.push(...cp.buffsUsed);}
 const affordable=cost=>Object.entries(cost||{}).every(([key,value])=>(state.resources[key]||0)>=value);
 const affordableHealCount=injured=>{
   const foodFactor=Math.max(.35,1-Math.min(.45,(state.levels.clinic||0)*.015)),goldFactor=Math.max(.45,1-Math.min(.35,(state.levels.clinic||0)*.01));
   let low=0,high=Math.max(0,Math.floor(injured));
   while(low<high){const mid=Math.ceil((low+high)/2),food=Math.max(1,Math.floor(mid*8*foodFactor)),gold=Math.max(1,Math.floor(mid*2*goldFactor));if(food<=(state.resources.food||0)&&gold<=(state.resources.gold||0))low=mid;else high=mid-1;}
   return low;
 };
 // The D08 quote emits canonical building IDs ("academy cấp 3"), not
 // localized catalog names. Never silently discard those prerequisites.
 const researchBuildingDependency=message=>{
   const match=String(message).match(/^([a-z][a-z0-9-]*) cấp (\d+)$/);
   const building=match&&BUILDINGS.find(row=>row.id===match[1]);
   return building?{building,level:Number(match[2])}:null;
 };
 const researchBuildingNeeds=()=>{
   const required=[];
   for(const tech of TECHNOLOGIES){
     const quote=quoteResearch(state,tech.id);if(!quote||quote.maxed)continue;
     for(const text of quote.unmetRequirements){
       const dep=researchBuildingDependency(text);if(!dep)continue;
       const {building,level}=dep;
       const actual=Math.max(state.levels[building.id]||0,...Object.values(state.cityPlots||{}).filter(p=>p.buildingId===building.id).map(p=>p.level||0));
       if(actual<level&&!required.includes(building.id))required.push(building.id);
     }
   }
   return required;
 };
 const populationCapacityForPolicy=s=>capitalPopulationCapacity(s);
 // Keep a civilian tax/labor reserve, not a new game rule.
 const civilianReserve=()=>practical?Math.max(800,Math.min(1800,Math.ceil(state.population*.4))):Math.max(300,Math.ceil(populationCapacityForPolicy(state)*.25));
 const endgameEconomyNeeds=()=>{
   if(policy.id!=='endgame')return [];
   const needs=[];
   if(state.resources.iron<5000&&(state.levels.foundryfield||0)<20)needs.push('foundryfield');
   if((state.levels.training||0)<1)needs.push('training');
   if(state.resources.gold<30000&&(state.levels.market||0)<10)needs.push('market');
   if(state.resources.food<Math.max(8000,foodUpkeepPerHour(state)*24*4)&&(state.levels.farm||0)<25)needs.push('farm','granary');
   if((state.population>=populationCapacityForPolicy(state)*.9||state.population<civilianReserve()*1.25)&&(state.levels.housing||0)<15)needs.push('housing');
   return needs;
 };
 const buildingOrder=()=>[
   ...(practical?[(state.levels.workshop||0)<1?'workshop':null,(state.levels.housing||0)<15?'housing':null,(state.levels.workshop||0)<5?'workshop':null].filter(Boolean):[]),
   ...researchBuildingNeeds(),
   ...((state.levels.government||0)<2?['government']:[]),
   ...((state.levels.manor||0)<2?['manor']:[]),
   ...((state.levels.altar||0)<1?['altar']:[]),
   ...((state.levels.manor||0)>=2&&(state.levels.academy||0)<2?['academy']:[]),
   ...((state.levels.foundry||0)<1?['foundry']:[]),
   ...(policy.id==='endgame'?['barracks','workshop','academy']:[]),
   ...policy.build,...BUILDINGS.map(x=>x.id)
 ];
 const techOrder=[...policy.tech,...TECHNOLOGIES.map(x=>x.id)];
 const troopOrder=[...sourceTroops].sort((a,b)=>{
   if(policy.id==='endgame'){
     // The prior specialist run ranked by raw power and then trained one
     // expensive top tier troop when it could not afford a useful batch.
     // Rank by power per weighted resource/upkeep instead, so this measures
     // a legal economy path rather than a max-stat shopping list.
     const efficiency=t=>{
       const cost=t.cost||{},weighted=(cost.food||0)*.25+(cost.timber||0)*1.2+(cost.stone||0)*1.2+(cost.iron||0)*1.5+(cost.gold||0)*2.5;
       return (t.attack+t.defense*.85+t.morale*.08)/Math.max(1,weighted+(t.mobileUpkeep||2)*3+(t.trainSeconds||0)*.015);
     };
     return efficiency(b)-efficiency(a)||a.id.localeCompare(b.id);
   }
   const laneRank={front:0,mid:1,rear:2,siege:3};return (laneRank[a.lane]??1)-(laneRank[b.lane]??1)||a.id.localeCompare(b.id);
 });
 const idle=h=>!!h&&!g03Busy(state,h.id)&&!heroCultivating(state,h.id)&&g03Station(state,h.id)==='capital'&&!Object.values(state.d08Runtime?.governors||{}).includes(h.id);
 const ready=h=>idle(h)&&h.combatVitality!==0;
 const sortedHeroes=()=>state.heroes.slice().sort((a,b)=>b.level-a.level||a.id.localeCompare(b.id));
 // Keep the intended battle party available; existing cultivation is never cancelled or credited by this policy.
 const practicalCombatReserve=()=>new Set(sortedHeroes().filter(h=>g03Station(state,h.id)==='capital'&&!Object.values(state.d08Runtime?.governors||{}).includes(h.id)&&h.combatVitality!==0).slice(0,deploymentCapacity(state)).map(h=>h.id));
 const recruitNext=()=>{
   if(state.heroes.length>=Math.min(rosterCapacity(state),policy.heroTarget)||!state.levels.altar||!state.levels.manor)return;
   const occupations=new Set(state.heroes.map(h=>HEROES.find(x=>x.id===h.id)?.mobileOccupation));
   const unowned=sourceHeroes.filter(h=>!state.heroes.some(x=>x.id===h.id)).sort((a,b)=>Number(occupations.has(a.mobileOccupation))-Number(occupations.has(b.mobileOccupation))||({天:0,地:1,人:2}[a.mobileQuality]??3)-({天:0,地:1,人:2}[b.mobileQuality]??3)||a.id.localeCompare(b.id));
   // Check the starter companion first, then only candidates actually offered.
   const starter=unowned.find(h=>h.id==='hero-02');
   const options=starter?[starter,...unowned.filter(h=>h!==starter)]:unowned;
   for(const h of options){const q=quoteHeroRecruitment(state,h,now);if(q.available){if(act('recruit',{heroId:h.id}))recruited.add(h.id);break;}}
 };
 const assignOpenSlots=()=>{
   if(g03Orders(state).length)return;
   const wanted=new Set(sortedHeroes().filter(ready).slice(0,deploymentCapacity(state)).map(h=>h.id));
   for(const h of state.heroes.filter(h=>h.assigned&&!wanted.has(h.id)))act('assignHero',{heroId:h.id});
   for(const id of wanted)if(!state.heroes.find(h=>h.id===id)?.assigned)act('assignHero',{heroId:id});
 };
 const developHeroes=()=>{
   for(const h of sortedHeroes().filter(idle)){
     if(Object.values(h.sourceSquad||{}).some(n=>n>0))for(const id of Object.keys(h.sourceSquad))act('setSourceTroops',{heroId:h.id,troopId:id,count:0});
     const current=state.heroes.find(x=>x.id===h.id);
     if(!heroV2Active(current))continue;
     const points=potentialAvailable(current);if(points>0){
       const p=Math.floor(points*.45),v=Math.floor(points*.25),arc=Math.floor(points*.2);
       const draft={strategy:p,vitality:v,arcane:arc,spirit:points-p-v-arc};
       try{const q=quotePotentialDraft(state,h.id,draft);if(act('allocatePotential',{heroId:h.id,draft,quoteRevision:q.revision}))potentialSpent+=points;}catch(e){/* Invalid draft is not a submitted action. */}
     }
   }
 };
 const cultivate=()=>{
   // March first when needed; the best available hero then uses real empty room
   // capacity. Rotate idle heroes without a fake level or resource grant.
   const reserved=practical&&guideObjective()?.event==='mountainFloorWon'?practicalCombatReserve():new Set();
   for(const h of sortedHeroes().filter(idle)){
     if(reserved.has(h.id))continue;
     if(h.level>=300||Object.values(h.sourceSquad||{}).some(n=>n>0))continue;
     const wasAssigned=h.assigned;
     if(wasAssigned&&!act('assignHero',{heroId:h.id}))continue;
     let choice=null;
     for(const hours of [12,6,2]){const q=quoteHeroCultivation(state,h.id,hours,now);if(q.available&&q.xp>0){choice=q;break;}}
     if(!choice){if(wasAssigned)act('assignHero',{heroId:h.id});continue;}
     if(act('startCultivation',{heroId:h.id,hours:choice.hours})){roomStarts++;roomHours+=choice.hours;}
     else if(wasAssigned)act('assignHero',{heroId:h.id});
     // Re-read quote next iteration; each room is admitted by the actual Engine.
   }
 };
 const gearOne=()=>{
   if(state.queues.march?.combatV13)return;
   const ownedGear=state.items.map(id=>ITEMS.find(x=>x.id===id)).filter(x=>x&&x.type!=='vật phẩm');
   for(const h of sortedHeroes().filter(h=>h.assigned&&idle(h))){
     const occupied=new Set(Object.values(h.equipment||{}).filter(Boolean));
     for(const itemId of occupied){const star=quoteGearStar(state,h.id,itemId);if(star?.available&&act('starUpGear',{heroId:h.id,itemId}))return;}
     const compatible=x=>!occupied.has(x.id)&&!d08Item(x.mobileSourceId)?.hold&&(x.mobileRequiredLevel||0)<=h.level&&(!x.mobileOccupation||x.mobileOccupation==='Mọi nghề'||x.mobileOccupation===HEROES.find(def=>def.id===h.id)?.mobileOccupation)&&!mountEligibilityReason(x,h);
     const freeSlot=x=>equipmentSlot(x)==='artifact'?ARTIFACT_SLOTS.find(k=>!h.equipment?.[k]):!h.equipment?.[equipmentSlot(x)]?equipmentSlot(x):null;
     const item=ownedGear.find(x=>compatible(x)&&freeSlot(x));
     if(item&&act('equip',{heroId:h.id,itemId:item.id,slot:freeSlot(item)})){equipped.add(item.id);return;}
     if(state.levels.market>0&&ARTIFACT_SLOTS.some(k=>!h.equipment?.[k])&&state.resources.gold>2000){const offer=gearCatalog.filter(x=>x.type==='pháp bảo'&&compatible(x)&&!x.mobileOwner).map(x=>({x,q:quoteArtifactPurchase(state,x.id)})).filter(({q})=>q?.available&&q.cost.gold<=state.resources.gold*.15).sort((a,b)=>a.q.cost.gold-b.q.cost.gold)[0];if(offer&&act('buyArtifact',{itemId:offer.x.id})){artifactPurchases++;return;}}
   }
 };
 const questSweep=()=>{
   // Sweep eight unique quest records per simulated day. Each 180-day policy
   // visits the full 1,158-row catalog once while keeping the economy run lean.
   // Use the live NPC buyback to clear surplus duplicate rewards before claims;
   // the quote protects quest-reserved items and equipped gear.
   gearOne();
   for(let released=0;state.items.length>440&&released<100;released++){
     const counts=new Map();for(const id of state.items)counts.set(id,(counts.get(id)||0)+1);
     const candidate=[...counts].filter(([id,count])=>count>1&&quoteItemSale(state,id)).map(([id])=>ITEMS.find(item=>item.id===id)).filter(Boolean).sort((a,b)=>(a.tier||1)-(b.tier||1))[0];
     let item=candidate;
     if(!item){
       // Keep crafting materials, quest objects, unopened chests and usable
       // consumables. Sell only legal, unequipped low-tier equipment or
       // reference treasure when the legal market quote protects its quest use.
       item=state.items.map(id=>ITEMS.find(row=>row.id===id)).filter(row=>row&&quoteItemSale(state,row.id)&&(row.type!=='vật phẩm'||!['Nguyên liệu','Nhiệm vụ','Bảo rương','Châu báu','Tăng tốc'].includes(row.mobileGroup)&&!row.useEffect&&!itemUseRule(row)))
         .sort((a,b)=>(a.tier||1)-(b.tier||1)||String(a.id).localeCompare(String(b.id)))[0];
     }
     if(!item||!act('sellItem',{itemId:item.id}))break;itemsSold++;
   }
   for(let i=0;i<D07_CHAPTERS.length;i++){
     if(!d07ChapterOpen(state,i))break;
     for(const task of D07_CHAPTERS[i].tasks){const q=d07TaskQuote(state,task);if(q.done&&!q.claimed&&act('claimD07Task',{questId:task.id}))d07Claims++;}
   }
   for(const row of D07_CYCLES){const q=d07CycleQuote(state,row,now);if(q.ready&&!q.claimed&&act('claimD07Cycle',{questId:row.id}))cycleClaims++;}
   if(questPendingSummary(state).canReceive)act('claimD07Pending');
   for(const row of g01PendingRewards(state).slice(0,4))act('claimG01Reward',{battleId:row.battleId});
   for(let i=0;i<state.items.length;i++){
     const item=ITEMS.find(x=>x.id===state.items[i]);if(item?.type==='vật phẩm'&&(item.useEffect||itemUseRule(item))){
       const rule=item.useEffect||itemUseRule(item);if(rule?.kind==='resource'&&state.resources[rule.resource]<1500){act('useItem',{itemId:item.id,index:i});break;}
     }
   }
 };
 const activateAvailableBuffs=()=>{
   let used=0;
   for(const key of ['trainingTimeReduction','production','attack','defense','marchSpeed','heroXp']){
     if(used>=3||itemBuff(state,key,now)>0)continue;
     const index=state.items.findIndex(id=>{
       const item=ITEMS.find(row=>row.id===id),rule=item?.useEffect||itemUseRule(item);
       return rule?.kind==='timedBuff'&&rule.key===key||rule?.kind==='timedBuffSet'&&rule.effects?.some(effect=>effect.key===key);
     });
     if(index<0)continue;
     const item=ITEMS.find(row=>row.id===state.items[index]);
     if(act('useItem',{itemId:item.id,index})){used++;buffsUsed.push({day:Math.max(1,Math.floor((now-start)/86400000)),sourceId:item.mobileSourceId??item.id,key});}
   }
 };
 // Resolve the actual quoted building prerequisite or capacity dependency before falling back to unrelated upgrades.
 const practicalInfrastructure=()=>{
   const queued=id=>allConstructionQueues(state).some(({queue:q})=>!q.cityId&&q.buildingId===id);
   const highest=id=>Math.max(state.levels[id]||0,...Object.values(state.cityPlots||{}).filter(p=>p.buildingId===id).map(p=>p.level||0));
   const tryBuild=(id,goal,seen=new Set())=>{
     if(seen.has(id)||highest(id)>=goal||queued(id))return false;
     seen=new Set([...seen,id]);const q=quoteBuilding(state,id);if(!q||q.maxed)return false;
     for(const req of q.unmetRequirements||[]){
       const dep=researchBuildingDependency(req);
       if(dep&&highest(dep.building.id)<dep.level&&tryBuild(dep.building.id,dep.level,seen))return true;
     }
     if(q.locked)return false;
     const support=constructionSupport(state,q);
     if(support?.kind==='technology'){
       const z=quoteResearch(state,support.id);if(!state.queues.research&&z.requirementSatisfied&&!z.maxed&&affordable(z.cost))return act('research',{techId:support.id});
       return false;
     }
     if(support)return tryBuild(support.id,(state.levels[support.id]||0)+1,seen);
     return affordable(q.cost)&&act('upgrade',{buildingId:id});
   };
   const goals=[['housing',12],['workshop',5],['citadel',16],['clinic',6]];
   for(let i=0;i<constructionQueueCapacity(state,now)&&allConstructionQueues(state).filter(x=>!x.queue.cityId).length<constructionQueueCapacity(state,now);i++){
     if(!goals.some(([id,goal])=>tryBuild(id,goal)))break;
   }
 };
 const startBuild=()=>{
   if(practical&&guideObjective()?.event==='mountainFloorWon'){practicalInfrastructure();return;}
   if(allConstructionQueues(state).length)return;
   const needsClinic=!state.levels.clinic&&(guideObjective()?.event==='mountainFloorWon'||state.d08Runtime?.treatment?.dead>0);
   if(needsClinic){const q=quoteBuilding(state,'clinic');if(q&&!q.maxed&&!q.locked&&affordable(q.cost)){act('upgrade',{buildingId:'clinic'});return;}}
   const o=guideObjective(),q=o?.kind==='building'?quoteBuilding(state,o.id):null;
   // Required capital upgrades outrank extra production sites. Save earned resources for an affordable gate.
   if(q&&!q.maxed&&!q.locked){
    const support=constructionSupport(state,q);
    if(support?.kind==='technology'){const sq=quoteResearch(state,support.id);if(!state.queues.research&&sq.requirementSatisfied&&!sq.maxed&&affordable(sq.cost))act('research',{techId:support.id});return;}
    if(support){const sq=quoteBuilding(state,support.id);if(sq&&!sq.locked&&!sq.maxed&&affordable(sq.cost)){act('upgrade',{buildingId:support.id});return;}}
    if(affordable(q.cost)){act('upgrade',{buildingId:o.id});return;}
    // A warehouse or production bottleneck must not freeze all infrastructure.
    const needs=Object.entries(q.cost).filter(([k,n])=>(state.resources[k]||0)<n).map(([k])=>({food:'farm',timber:'grove',stone:'quarry',iron:'foundryfield',gold:'market'}[k])).filter(Boolean);
    const id=[...needs,'market'].find(id=>{const sq=quoteBuilding(state,id);return sq&&!sq.locked&&!sq.maxed&&affordable(sq.cost)&&Object.entries(sq.cost).every(([k,n])=>n<=storageCapacity(state,k));});
    if(id)act('upgrade',{buildingId:id});return;
   }
   const order=practical?[...buildingOrder().slice(0,3),...endgameEconomyNeeds(),...buildingOrder()]:[...endgameEconomyNeeds(),...buildingOrder()];
   const id=order.filter((x,i,a)=>a.indexOf(x)===i).find(id=>{const q=quoteBuilding(state,id);return !q.maxed&&!q.locked&&q.requirementStatus!=='LOCKED'&&affordable(q.cost);});
   if(id)act('upgrade',{buildingId:id});
 };
 const addTrainingSite=()=>{
   if(policy.id!=='endgame'||trainingSites(state).length>=policy.trainingSiteTarget||allConstructionQueues(state).length||guideObjective()?.kind==='building')return;
   const site=cityPlotIds('inner').find(id=>{
     if(cityPlotRecord(state,id))return false;
     const quote=quoteCityPlot(state,id,'barracks');return quote&&!quote.locked&&!quote.maxed&&quote.requirementStatus!=='LOCKED'&&!quote.landLocked&&affordable(quote.cost);
   });
   if(site)act('upgradePlot',{buildingId:'barracks',plotId:site});
 };
 const addFoodSite=()=>{
   if(policy.id!=='endgame'||trainingSites(state).length<3||allConstructionQueues(state).length||guideObjective()?.kind==='building'||productionPerHour(state).food>=foodUpkeepPerHour(state)*1.75)return;
   const site=cityPlotIds('outer').find(id=>{
     if(cityPlotRecord(state,id))return false;
     const quote=quoteCityPlot(state,id,'farm');return quote&&!quote.locked&&!quote.maxed&&!quote.landLocked&&quote.requirementStatus!=='LOCKED'&&affordable(quote.cost);
   });
   if(site){act('upgradePlot',{buildingId:'farm',plotId:site});return;}
   if(outerLandCapacity(state)<37){const q=quoteBuilding(state,'citadel');if(q&&!q.locked&&!q.maxed&&affordable(q.cost))act('upgrade',{buildingId:'citadel'});}
 };
 const startResearch=()=>{
   if(state.queues.research)return;
   const ids=(practical&&guideObjective()?.event==='mountainFloorWon'?['tech-16','tech-19',...techOrder]:techOrder).filter((x,i,a)=>a.indexOf(x)===i);
   const id=ids.find(id=>{const q=quoteResearch(state,id);return !q.maxed&&q.requirementSatisfied&&affordable(q.cost);});
   if(id)act('research',{techId:id});
 };
 const startTraining=day=>{
   if(policy.id==='endgame'&&state.population<=civilianReserve())return;
   const canTrain=q=>!q.locked&&affordable(q.cost)&&(policy.id!=='endgame'||(state.population-q.populationCost>=civilianReserve()&&state.resources.gold-(q.cost.gold||0)>=Math.min(12000,Math.floor(state.resources.gold*.40))));
   const starter=sourceTroops.find(t=>String(t.mobileSourceId)==='1000');
   const order=day<15&&starter?[starter,...troopOrder.filter(t=>t!==starter).slice(0,4)]:troopOrder;
   const queuedTroops=new Set();
   if(practical){
     for(const site of trainingSites(state).filter(row=>!trainingQueue(state,row.id))){
       const shield=sourceTroops.find(t=>String(t.mobileSourceId)==='1001'),archer=sourceTroops.find(t=>String(t.mobileSourceId)==='1002'),cavalry=sourceTroops.find(t=>String(t.mobileSourceId)==='1003');
       const goals=[[starter,5000],[shield,1500],[archer,1500],[cavalry,800]];
       const priority=[...goals.filter(([t,n])=>t&&(state.army[t.id]||0)<n).sort((a,b)=>((state.army[a[0].id]||0)/a[1])-((state.army[b[0].id]||0)/b[1])).map(([t])=>t),...order].filter((t,i,a)=>t&&a.indexOf(t)===i);
       const candidates=priority.filter(Boolean).map(t=>{const b=quoteTraining(state,t.id,1,site.id).batchSize||1,q=quoteTrainingOrder(state,t.id,b,site.id,now);return {t,b,q};}).filter(({q})=>q.ready&&q.maxCount>0);
       for(const {t,b,q} of candidates){
         let lo=0,hi=Math.floor(q.maxCount/b);while(lo<hi){const mid=Math.ceil((lo+hi)/2),v=quoteTrainingOrder(state,t.id,mid*b,site.id,now);if(v.ready&&state.population-v.populationCost>=civilianReserve()&&state.resources.gold-(v.cost.gold||0)>=500)lo=mid;else hi=mid-1;}const n=lo*b;
         if(n>=b&&act('train',{troopId:t.id,count:n,barracksId:site.id})){troopTypes.add(t.id);break;}
       }
     }
     return;
   }
   const laneCount=lane=>sourceTroops.filter(t=>t.lane===lane).reduce((n,t)=>n+(state.army[t.id]||0),0);
   const laneTarget=policy.id==='endgame'?Math.ceil(policy.trainTarget/2):policy.trainTarget;
   const typeTarget=policy.id==='endgame'?Math.ceil(laneTarget/4):Math.ceil(policy.trainTarget/Math.max(1,sourceTroops.length));
   for(const site of trainingSites(state).filter(row=>!trainingQueue(state,row.id))){
     const eligible=order.filter(t=>{
       const total=state.army[t.id]||0,q=quoteTraining(state,t.id,1,site.id),perTypeTarget=typeTarget;
       return !q.locked&&!queuedTroops.has(t.id)&&total<Math.max(40,perTypeTarget+(day%4===0?90:0))&&canTrain(q);
     });
     const candidate=policy.id==='endgame'?eligible.filter(t=>laneCount(t.lane)<laneTarget).sort((a,b)=>laneCount(a.lane)-laneCount(b.lane)||order.indexOf(a)-order.indexOf(b))[0]:eligible[0];
     if(!candidate)continue;
     if(policy.id==='endgame')queuedTroops.add(candidate.id);
     const desired=Math.min(500,candidate.id===Object.keys(state.army)[0]?Math.max(120,policy.trainTarget):Math.max(6,Math.floor(policy.trainTarget/Math.max(2,sourceTroops.length))));
     let low=0,high=desired;
     while(low<high){const middle=Math.ceil((low+high)/2),quote=quoteTraining(state,candidate.id,middle,site.id);if(canTrain(quote))low=middle;else high=middle-1;}
     const count=low||((desired>0&&canTrain(quoteTraining(state,candidate.id,1,site.id)))?1:0);
     if(count&&act('train',{troopId:candidate.id,count,barracksId:site.id}))troopTypes.add(candidate.id);
   }
 };
 const balanceForTrainingOnce=()=>{
   if(policy.id!=='endgame')return false;
   const reserve={food:1000,timber:1000,stone:1000,iron:1000,gold:1000};
   const objective=guideObjective(),gate=objective?.kind==='building'?quoteBuilding(state,objective.id):null;
   if(gate&&!gate.locked)for(const [k,n] of Object.entries(gate.cost))reserve[k]=Math.min(storageCapacity(state,k),n);
   let to=null,goal=0;
   if(gate&&!gate.locked){const needed=Object.entries(gate.cost).filter(([k,n])=>n<=storageCapacity(state,k)&&state.resources[k]<n).sort((a,b)=>(b[1]-state.resources[b[0]])-(a[1]-state.resources[a[0]]))[0];if(needed){to=needed[0];goal=needed[1];}}
   const office=officialPromotionQuote(state,ITEMS);
   if(!to&&!office.maxed&&state.fame>=office.fame&&state.resources.gold<office.gold){to='gold';goal=office.gold;}
   // Reserve resources for real source progression gates before growing the
   // army further. This is a player trade policy: every exchange still goes
   // through quote/runtime rules and never injects resources.
   if(!to&&(!practical||armyCount(state)>=6000))for(const techId of ['tech-09','tech-10','tech-12','tech-13','tech-11','tech-16']){
     const quote=quoteResearch(state,techId);if(!quote||quote.maxed)continue;
     let target=quote.requirementSatisfied?quote.cost:null;
     if(!target){
       for(const requirement of quote.unmetRequirements){
         const dep=researchBuildingDependency(requirement),building=dep?.building;
         if(!building)continue;
         const buildingQuote=quoteBuilding(state,building.id);
         if(buildingQuote&&!buildingQuote.maxed&&!buildingQuote.locked&&!affordable(buildingQuote.cost)){target=buildingQuote.cost;break;}
         if(buildingQuote&&!buildingQuote.maxed&&!buildingQuote.locked&&affordable(buildingQuote.cost)){target=null;break;}
       }
     }
     if(!target)continue;
     const shortage=Object.entries(target).filter(([key,value])=>(state.resources[key]||0)<value).sort((a,b)=>(b[1]-(state.resources[b[0]]||0))-(a[1]-(state.resources[a[0]]||0)))[0];
     if(shortage){to=shortage[0];goal=shortage[1]+(shortage[0]==='gold'?500:250);break;}
   }
   if(trainingSites(state).length<policy.trainingSiteTarget&&(state.levels.training||0)>0){
     const site=cityPlotIds('inner').find(id=>!cityPlotRecord(state,id));
     const quote=site&&quoteCityPlot(state,site,'barracks');
     if(!to&&quote&&!quote.locked&&!quote.maxed&&!quote.landLocked){
       for(const key of ['food','timber','stone','iron','gold'])if(state.resources[key]<(quote.cost[key]||0)){to=key;goal=(quote.cost[key]||0)+100;break;}
     }
   }
   if(!to&&state.resources.food<Math.min(storageCapacity(state),Math.max(8000,foodUpkeepPerHour(state)*12))){to='food';goal=Math.min(storageCapacity(state),Math.max(8000,foodUpkeepPerHour(state)*12));}
   if(!to&&state.resources.iron<(practical?15000:5000)){to='iron';goal=practical?Math.min(storageCapacity(state,'iron'),15000):5000;}
   if(!to&&state.resources.gold<12000){to='gold';goal=12000;}
   if(!to)return false;
   const deficit=Math.max(0,goal-state.resources[to]);
   if(!deficit)return false;
   for(const from of ['gold','stone','timber','food','iron']){
     if(from===to)continue;
     const surplus=Math.floor(state.resources[from]-(reserve[from]||0));
     if(surplus<1)continue;
     const cap=quoteCityTrade(state,'capital',from,to,1,now,true);
     let high=Math.min(surplus,cap.max);if(high<1)continue;
     const maxQuote=quoteCityTrade(state,'capital',from,to,high,now);if(!maxQuote.ready)continue;
     let low=1;
     if(maxQuote.received>=deficit)while(low<high){const mid=Math.floor((low+high)/2),q=quoteCityTrade(state,'capital',from,to,mid,now);if(q.ready&&q.received>=deficit)high=mid;else low=mid+1;}
     const q=quoteCityTrade(state,'capital',from,to,high,now);
     if(q.ready&&act('trade',{from,to,amount:high}))return true;
   }
   return false;
 };
 // A human may make several independent trades while advancing a developed
 // realm. Let this policy finish three legal quotes per day so cheap troop
 // queues cannot starve the real high-tier technology prerequisites.
 const balanceForTraining=()=>{for(let trade=0;trade<3;trade++)if(!balanceForTrainingOnce())break;};
 const guideObjective=()=>{const g=newPlayerGuide(state);if(g.supportObjective)return g.supportObjective;if(g.objective)return g.objective;
   if(g.action==='upgrade')return {kind:'building',id:g.data.buildingId};
   for(let i=1;i<D07_CHAPTERS.length;i++){if(!d07ChapterOpen(state,i))break;for(const task of D07_CHAPTERS[i].tasks.filter(t=>t.required)){const o=d07TaskQuote(state,task).objectives.find(o=>o.current<o.goal);if(o)return o;}}return null;};
 const chooseArmy=()=>{
   const candidates=sortedHeroes().filter(h=>ready(h)&&!Object.values(h.sourceSquad||{}).some(n=>n>0)&&(!practical||guideObjective()?.event!=='mountainFloorWon'||(()=>{const c=heroCombatDetails(h,state).commander;return c.mana>=c.maxMana*.9&&c.vitality>=c.maxVitality*.9;})())).slice(0,deploymentCapacity(state));
   const commanders=candidates.map(h=>h.id);
   let best=null;
   for(const [id,total] of Object.entries(state.army).filter(([,n])=>n>0)){
     const count=quoteDispatchTroops(state,'capital',commanders,id);
     const troop=sourceTroops.find(t=>t.id===id);
     if(!count||!troop)continue;
     const score=count*(troop.attack+troop.defense+10);
     if(!best||score>best.score)best={id,count,commanders,score};
   }
   if(practical&&commanders.length>=2){
     const caps=candidates.map(h=>leadership(h,HEROES,state,heroCombatDetails(h,state).stats).value),rows=Object.entries(state.army).filter(([id,n])=>n>0&&sourceTroops.some(t=>t.id===id)).sort((a,b)=>b[1]-a[1]).slice(0,commanders.length),troops=Object.fromEntries(rows.map(([id,n])=>[id,Math.min(n,quoteDispatchTroops(state,'capital',commanders,id))]).filter(([,n])=>n>0));
     try{const groups=allocateCommandSquads(troops,caps,TROOPS,candidates.map(h=>h.squadWeight||50));if(groups.every(g=>g.length<=1)){const count=Object.values(troops).reduce((a,b)=>a+b,0),score=Object.entries(troops).reduce((v,[id,n])=>{const t=sourceTroops.find(x=>x.id===id);return v+n*(t.attack+t.defense+10);},0);if(!best||score>best.score)best={troops,count,commanders,score};}}catch{/* preserve legal homogeneous fallback */}
   }
   return best;
 };
 const dispatch=(node,army,extra={})=>{
   if(!node||!army||army.count<1)return false;
   if(act('march',{nodeId:node.id,commanderIds:army.commanders,troops:army.troops||{[army.id]:army.count},combatMode:'squad-auto',...extra})){
     attempted[node.id]=(attempted[node.id]||0)+1;if(army.troops&&Object.keys(army.troops).length>1)battleMix.mixed++;else battleMix.single++;return true;
   }
   return false;
 };
 const settleOrders=()=>{
   for(const order of g03Orders(state)){
     if(order.phase==='OCCUPYING'&&order.occupation?.status==='SELECT_GARRISON'){
       const unit=Object.entries(order.returnPayload?.remaining||{}).find(([,n])=>n>0);
       if(unit)act('confirmOccupation',{armyId:order.armyId,armyVersion:order.version,troopId:unit[0],count:1});
       else act('cancelOccupation',{armyId:order.armyId,armyVersion:order.version});
     }else if(order.arrivedAt&&!['RETURNING','OCCUPYING'].includes(order.phase))act('battleAuto',{armyId:order.armyId,armyVersion:order.version});
   }
 };
 const followStarterGuide=()=>{
   if(d07ChapterOpen(state,1))return false;
   if(g03Orders(state).length)return true;
   for(let step=0;step<12;step++){
     const g=newPlayerGuide(state);
     if(d07ChapterOpen(state,1))return false;
     if(!g.action||g.blocked||g.action.startsWith('view-'))break;
     const data={...g.data};
     if(g.action==='march')data.combatMode='squad-auto';
     if(!act(g.action,data))break;
     if(g.action==='march'||g.action==='upgrade'||g.action==='train')break;
   }
   return !d07ChapterOpen(state,1);
 };
 const landTarget=(minLevel,mode,army)=>questLandTarget(state,{minLevel,mode,now,chapter:unlockedChapter(state),maxDefenders:army.count*.7});
 const march=day=>{
   if(g03Orders(state).length)return;
   const chapter=unlockedChapter(state),army=chooseArmy(),o=guideObjective();
   if(!army||army.count<18||o?.kind==='building'||o?.kind==='technology')return;
   const enemyCount=n=>(n.enemy?.formation||[]).reduce((a,b)=>a+b.count,0);
   const legal=n=>!pveLock(state,n,chapter);
   if(o?.event==='landRaidWon'||o?.event==='landCaptureSettled'){
     const mode=o.event==='landCaptureSettled'?'capture':'raid',n=landTarget(o.minTargetLevel||1,mode,army);
     if(n){dispatch(n,army,{territoryOrder:mode});return;}
     // Do not silently farm level-1 raids while capture/level-2 is the required gate.
     return;
   }
   if(o?.event==='mountainFloorWon'){
     const previous=practical?getMountainBattles(116).find(n=>n.id==='elfland:116:3'&&Number(o.minTargetLevel)===3&&legal(n)&&state.world.pveWins?.['elfland:116:2']&&!state.world.pveWins?.[n.id]):null;
     const route=previous?{node:previous,peakHeads:enemyCount(previous),priorLoss:true}:mountainQuestTarget(state,o.minTargetLevel||1,chapter,{maxDefenders:army.count*.8});
     if(!state.levels.clinic)return;
     const target=route?.node;
     if(target&&(!practical||army.count>=Math.ceil(route.peakHeads*(route.priorLoss?1.65:1.25))&&army.commanders.length>=Math.min(3,deploymentCapacity(state)))){dispatch(target,army);return;}
     return;
   }
   if(o?.event==='armyDispatchSettled'&&army.commanders.length>=2){
     const n=landTarget(1,'raid',army);if(n){dispatch(n,army,{territoryOrder:'raid'});return;}
   }
   const nextFloor=(state.world.buzhouFloor||0)+1;
   const gate=endgameBattles.find(n=>n.id===`buzhou:${nextFloor}`);
   if(gate&&state.world.campaignComplete&&legal(gate)){
     const wave=pveAssaultProgress(state,gate);const defenders=wave?.sortieSize||enemyCount(gate);
     if(defenders>0&&army.count>=Math.max(18,defenders*.85)){dispatch(gate,army);return;}
   }
   const boss=WORLD_NODES.find(n=>n.isBoss);
   if(!state.world.campaignComplete&&chapter>=8&&state.stats.victories>=20&&d07ChapterOpen(state,7)&&boss&&enemyCount(boss)<=army.count*1.1){dispatch(boss,army);return;}
   const nextBoss=endgameBattles.find(n=>!n.buzhouFloor&&legal(n)&&!state.world.pveWins?.[n.id]&&enemyCount(n)>0&&enemyCount(n)<=army.count*.85);
   if(nextBoss&&chapter>=8){dispatch(nextBoss,army);return;}
   const mountain=mountainBattles.filter(n=>legal(n)&&enemyCount(n)>0&&enemyCount(n)<=army.count*.65&&!state.world.pveWins?.[n.id]).sort((a,b)=>Number(b.level||0)-Number(a.level||0)||enemyCount(a)-enemyCount(b))[0];
   if(mountain){dispatch(mountain,army);return;}
   const land=landTarget(1,'raid',army);if(land)dispatch(land,army,{territoryOrder:'raid'});
 };
 const tower=()=>{
   if(g03Orders(state).length)return;
   const previous=state.reports.find(r=>r.targetKind==='Phong Thần Tháp'||r.target?.startsWith('Phong Thần Tháp ·'));
   if(previous?.victory===false&&previous.target==='Phong Thần Tháp · '+((state.world.towerFloor||0)+1)&&now-previous.at<3*24*hour)return;
   const q=freeTowerEntry(state,now),ids=sortedHeroes().filter(h=>towerHeroReady(state,h)).slice(0,deploymentCapacity(state)).map(h=>h.id);
   if(q.unlocked&&q.remaining>0&&ids.length)act('duel',{mode:'tower',commanderIds:ids});
 };
 const practicalGovernance=()=>{
   if(!practical)return;
   if(governanceQuote(state,'nationalPolicy','duong-dan',now).available)act('setNationalPolicy',{policyId:'duong-dan'});
   if(governanceQuote(state,'capitalRole','industry',now).available)act('setCapitalRole',{policyId:'industry'});
   if(!state.d08Runtime?.governors?.capital){
     const protectedIds=new Set(sortedHeroes().slice(0,deploymentCapacity(state)+1).map(h=>h.id));
     const candidates=sortedHeroes().filter(h=>!protectedIds.has(h.id)&&quoteGovernorAppointment(state,'capital',h.id).available).map(h=>({h,p:governorProfile(h,'industry')})).filter(x=>x.p).sort((a,b)=>b.p.q*b.p.affinity-a.p.q*a.p.affinity);
     for(const {h} of candidates){const q=quoteGovernorImpact(state,'capital',h.id,'industry');if(q&&q.after.rates.iron>q.before.rates.iron&&act('assignGovernor',{cityId:'capital',heroId:h.id,mode:'industry'}))break;}
   }
   if(state.morale<95&&civicActionQuote(state,'bless',now)?.available)act('bless');
   else if(civicActionQuote(state,'settlePopulation',now)?.available)act('settlePopulation');
 };
 const promoteOfficials=()=>{
   for(let n=0;n<19;n++){const q=officialPromotionQuote(state,ITEMS);if(!q.available||!act('officialPromote'))break;}
 };
 if(process.env.DACKY_PRACTICAL_PLAN_ONLY==='1'){
   if(!practical||!process.env.DACKY_EARNED_RESUME)throw Error('Requires actual earned practical checkpoint');
   const before=state,oldJobs=allConstructionQueues(state).map(x=>x.key),reserved=[...practicalCombatReserve()];
   startBuild();startResearch();
   const added=allConstructionQueues(state).filter(x=>!oldJobs.includes(x.key)).map(x=>({id:x.queue.buildingId,level:x.queue.level,cost:x.queue.cost}));
   return {strategy:policy.id,planOnly:true,day:startDay,now,clockUnchanged:state.lastTickAt===before.lastTickAt,added,paidResearch:state.queues.research||null,reserved,failures:localFailures};
 }
 for(let day=startDay+1;day<=Math.max(...days);day++){
   // Preserve three legal eight-hour clock advances (the engine caps offline
   // production at eight hours), while making one deliberate strategy choice
   // per day instead of repeating every catalog scan three times.
   for(let slot=0;slot<3;slot++){now+=8*hour;state=advance(state,now).state;settleOrders();if(practical){practicalGovernance();if(slot<2)startTraining(day);}}
   const daily=worldOffer(state,now,'daily');if(daily.available&&affordable(daily.cost))act('dailyReward');
   const field=worldOffer(state,now,'field');if(state.world.storyStage>=3&&field.available&&affordable(field.cost))act('fieldEvent');
   if(!practical&&policy.id==='endgame'&&state.morale>45){const tax=state.resources.gold<12_000?'heavy':'balanced';if(state.taxPolicy!==tax)act('setTaxPolicy',{policy:tax});}
   recruitNext();assignOpenSlots();
   const starter=followStarterGuide();
   questSweep();activateAvailableBuffs();balanceForTraining();promoteOfficials();
   if(!starter)developHeroes();
   const objective=guideObjective();
   if(objective?.kind==='building'&&!allConstructionQueues(state).length){const q=quoteBuilding(state,objective.id);if(!q.maxed&&!q.locked&&affordable(q.cost))act('upgrade',{buildingId:objective.id});}
   if(objective?.kind==='technology'&&!state.queues.research){const q=quoteResearch(state,objective.id);if(!q.maxed&&q.requirementSatisfied&&affordable(q.cost))act('research',{techId:objective.id});}
   addTrainingSite();addFoodSite();startBuild();startResearch();gearOne();startTraining(day);
   const admission=quoteTreatmentAdmission(state,TROOPS,now);if(admission.count>0)act('heal',{count:admission.count});
   if(!starter){if(!practical||guideObjective()?.event!=='mountainFloorWon')tower();march(day);cultivate();}
   if(days.includes(day)){
     state=migrateSave(JSON.parse(JSON.stringify(state)),now);
     const research=Object.values(state.technologies).reduce((a,b)=>a+b,0),eligible=TECHNOLOGIES.filter(t=>{const q=quoteResearch(state,t.id);return !q.maxed&&q.requirementSatisfied;}).length;
     const affordableResearch=TECHNOLOGIES.filter(t=>{const q=quoteResearch(state,t.id);return !q.maxed&&q.requirementSatisfied&&affordable(q.cost);}).length;
     const techRows=TECHNOLOGIES.map(t=>{const q=quoteResearch(state,t.id);return {id:t.id,level:state.technologies[t.id],maxed:q.maxed,status:q.requirementStatus,unmet:q.unmetRequirements,shortfall:Object.entries(q.cost).filter(([k,n])=>state.resources[k]<n).map(([k,n])=>[k,n,state.resources[k]])};});const troopUnlocks=sourceTroops.map(t=>{const q=quoteTraining(state,t.id,1);return {id:t.id,locked:q.locked,unmet:q.unmetRequirements};});const pendingMarch=state.queues.march, marchingRoster=pendingMarch?.troops||{}, marchingArmy=Object.values(marchingRoster).reduce((n,x)=>n+x,0),pendingTraining=[...(state.queues.training?[{id:'primary',...state.queues.training}]:[]),...Object.entries(state.queues.extraTraining||{}).map(([id,q])=>({id,...q}))];history.push({day,governor:state.d08Runtime?.governors?.capital||null,governorMode:state.d08Runtime?.governorModes?.capital?.mode||null,workshop:state.levels.workshop||0,housing:state.levels.housing||0,artifactPurchases,storage:Object.fromEntries(['food','timber','stone','iron','gold'].map(k=>[k,storageCapacity(state,k)])),guide:newPlayerGuide(state),storyObjectives:D07_CHAPTERS.slice(0,4).map(ch=>({id:ch.id,tasks:ch.tasks.map(t=>({id:t.id,required:t.required,...d07TaskQuote(state,t)}))})),landReceipts:(state.d08Runtime?.events||[]).filter(e=>['landRaidWon','landCaptureSettled','mountainFloorWon','armyDispatchSettled'].includes(e.event)).map(({event,level,target,squads})=>({event,level,target,squads})),chapter:unlockedChapter(state),official:state.gameplay.official,fame:state.fame,population:Math.floor(state.population),populationCapacity:populationCapacityForPolicy(state),foodUpkeepPerDay:Math.round(foodUpkeepPerHour(state)*24),foodProductionPerDay:Math.round(productionPerHour(state).food*24),buildings:state.stats.upgrades,research,researchMax:TECHNOLOGIES.reduce((n,t)=>n+(t.maxLevel||30),0),researchEligible:eligible,researchAffordable:affordableResearch,researchRows:techRows,researchBuildings:Object.fromEntries(['government','manor','altar','academy','farm','grove','mine','foundryfield','barracks','training','skirmisher','stable','caravan','storehouse','market','granary','housing'].map(id=>[id,state.levels[id]])),resources:state.resources,troopUnlocks,trained:state.stats.troopsTrained,trainedTypes:troopTypes.size,trainingSites:trainingSites(state).length,pendingTraining:pendingTraining.map(({id,troopId,count,finishAt})=>({id,troopId,count,finishInHours:Math.max(0,Math.round((finishAt-now)/hour))})),tradeCount:state.stats.tradeCount,armyLanes:Object.fromEntries(['front','mid','rear','siege'].map(lane=>[lane,sourceTroops.filter(t=>t.lane===lane).reduce((n,t)=>n+(state.army[t.id]||0),0)])),armyTypes:Object.keys(state.army).length,armyRoster:Object.fromEntries(Object.entries(state.army).filter(([,n])=>n>0)),readyArmy:armyCount(state),marchingArmy,marchingNode:pendingMarch?.nodeId||null,marchingRoster,armyCommitted:armyCount(state)+marchingArmy,woundedArmy:Object.values(state.wounded).reduce((n,x)=>n+x,0),marchCapacity:marchTroopCapacity(state),armyPower:armyPower(state),heroes:state.heroes.length,activeHeroes:state.heroes.filter(h=>h.assigned).length,maxHeroLevel:Math.max(...state.heroes.map(h=>h.level)),recruits:state.stats.heroesRecruited,itemsEquipped:state.stats.itemsEquipped,sourceArtifacts:state.items.map(id=>ITEMS.find(item=>item.id===id)).filter(item=>item?.mobileSourceId&&item.type==='pháp bảo').map(item=>({id:item.id,name:item.name,source:item.mobileSourceId})),uniqueGear:equipped.size,battles:state.stats.battles,wins:state.stats.victories,cities:state.stats.citiesCaptured,tower:state.world.towerFloor,buzhou:state.world.buzhouFloor,pveWins:Object.keys(state.world.pveWins).length,assaults:{'buzhou:4':state.gameplay.endgameAssaults?.['buzhou:4']?{total:state.gameplay.endgameAssaults['buzhou:4'].total,remaining:Object.values(state.gameplay.endgameAssaults['buzhou:4'].remaining||{}).reduce((n,x)=>n+x,0)}:null,'buzhou:5':state.gameplay.endgameAssaults?.['buzhou:5']?{total:state.gameplay.endgameAssaults['buzhou:5'].total,remaining:Object.values(state.gameplay.endgameAssaults['buzhou:5'].remaining||{}).reduce((n,x)=>n+x,0)}:null},sourceQuests:Object.keys(state.d08Runtime?.questClaims||{}).length,d07Claims,cycleClaims,roomStarts,roomHours,potentialSpent,campaignComplete:state.world.campaignComplete,lastBattle:(state.reports||[]).find(r=>r.type==='army')?((r=>({target:r.target,victory:r.victory,ownPower:r.ownPower,enemyPower:r.enemyPower,dead:r.dead,wounded:r.wounded,troopsSent:r.troopsSent,enemyEquipmentSourceIds:r.enemyEquipmentSourceIds,assault:r.assault}))(state.reports.find(r=>r.type==='army'))):null,itemsInBag:state.items.length,itemsSold,buffsUsed:buffsUsed.length,receipts:state.combatReceipts.length,mixedMarches:battleMix.mixed});
   }
 }
 if(process.env.DACKY_EARNED_CHECKPOINT&&policy.id==='endgame')writeFileSync(process.env.DACKY_EARNED_CHECKPOINT,JSON.stringify({policy:policy.id,day:Math.max(...days),now,state,attempted,troopTypes:[...troopTypes],recruited:[...recruited],equipped:[...equipped],battleMix,metrics:{itemsSold,roomStarts,roomHours,d07Claims,cycleClaims,potentialSpent,artifactPurchases},buffsUsed}));
 return {strategy:policy.id,history,attempted,failures:localFailures,troopTypes:[...troopTypes],recruited:[...recruited],mixedBattles:battleMix,itemsSold,buffsUsed,roomStarts,roomHours,d07Claims,cycleClaims,potentialSpent};
}
const results=policies.map(run);
console.log(JSON.stringify({milestones:days,strategies:results,failures,limits:{sourceTroops:sourceTroops.length,mobileHeroes:sourceHeroes.length,sourceTechnologies:570,quests:allQuests.length}},null,2));
