import {R5_REVISION,r5Spec,endlessProgress,endlessKey} from './combat/endgame-r6.js';
import {normalizeFarm,farmDebitStart,farmGrantReset,farmSettleWin,farmResetSource,farmSaveConfig} from './auto-farm-policy.js';
import {normalizeR2,heroCultivating,r2RoomQuote,r2StartRoom,r2FinishRoom,r2TickRooms,r2RefineQuote,r2Refine,r2FieldReward,r2StrongholdContribution,r2ExchangeQuote,r2Exchange,r2ClaimPending,R2_INGREDIENTS} from './hero-progression-r2.js';
import {playerMarchDuration} from './production-policy.js';
import {heroXpRoom} from './simulated-world.js';
import {PLAYER_PRODUCTION_MULTIPLIER,PLAYER_TRAINING_SPEED_MULTIPLIER} from './production-policy.js';
import {inventorySlots,bagFits,copiesOf,syncGearCopies,gearBagCopies,equipGearCopy,unequipGearCopy,sellableGearCopy,sellGearCopy,unbindGearSlot} from './inventory-d04.js';
import {g03Ledger,g03Orders,g03Slots,g03Busy,g03Target,g03Station,g03Selected,g03View,g03Writable,normalizeG03,g03Select,g03Order} from './g03-ledger.js';
import {g03ValidateDispatch,g03Scope,g03Begin,g03Consume,g03Freeze,g03Recall,g03OriginLost,g03TargetChanged,g03CancelStaleOccupation,g03Finish,g03SettleCargo,g03Due,g03Redeploy,g03SettleRedeploy,armyCitySite,armyOwnerVersion} from './g03-armies.js';
import {normalizeG02,tickG02,g02PlayerBattle,g02BeforeSpell,g02AfterSpell,g02Empty,g02Site} from './g02-factions.js';
import {sourceFirstSpell} from './combat/strategic-v6.js';
import {normalizeLocalPveLoot,g01UnboundBagCount,moveG01BindingOnEquip,g01RewardContext,g01RewardBudget,settleLocalPveLoot,claimLocalPveLoot,grantBoundG01Gear} from './g01-pve-reward.js';
import {governanceEffect,setGovernance,synergy,buildingPolicyCost,cityRoleQuote,normalizedCityRole,governorCity,assignGovernor,normalizeGovernors,settleSalary,salaryRate,governorBonus,governorEligible,governorHall,activeGovernorHero,activeGovernorProfile,governorModeAllowed,localEffect,governorProductionFactor,governorQueueFactor,GOV_R3_EFFECTIVE_AT} from './d05-governance.js';
import {d06Route} from './d06-world.js';
import {stageMarchReturn,settleMarchReturn,settleReturnCargo} from './d06-return.js';
import {freezeManualBattle} from './combat/manual-snapshot.js';
import {battlePlaybackMs} from './battle-presentation.js';
import {beginOccupation,orderOccupation,settleOccupation} from './d06-occupation.js';
import {landReach,landReachable,namedCityCap,namedCityCount} from './d06-geography.js';
import {registerWounds,tickTreatment,cancelTreatment,treatmentSummary,quoteTreatmentAdmission} from './d06-treatment.js';
import {dispatchConvoy,settleConvoys,interceptConvoy,redirectConvoy,convoyQuote,convoyCityValid} from './d06-logistics.js';
import {landMove,settleLandMoves,tickLandSupply,stageDefenseReturn} from './d06-land-moves.js';
import {localClinicQuote,tickCityTreatment,cancelCityTreatment,cityUpkeep,residentSupplyQuote,ownedCity,cityReserve} from './d06-city-services.js';
import {allocatedReturnQuote,routedLegDuration,convoyPlanAmount,P03_ROUTE_POLICY} from './p03-logistics.js';
import {TERRITORY_HOME,territoryShrines,territoryAt} from './territory-r5.js';
import {satelliteStock,satelliteCapacity,satelliteProduction,advanceSatellites,effectiveTax,satelliteBuildingQuote,normalizeSatelliteBuildings,normalizeSatellitePlots,satelliteView,satelliteQueueCapacity} from './d05-runtime.js';
import {D08_ACTIVE_ITEM_ROWS} from './d08-content-runtime.js';
import {officialPromotionQuote,settleOfficialPromotion,rankMaterialOriginal,OFFICIAL_RANK_SOURCE_CHEST,isOfficialRankSourceMaterial} from './official-rank.js';
import {archivedProductItem} from './product-scope.js';
import {d04Gear,gearNeed,d04Wallet,recordXu,recordXuMilestones,xuQuote,d04XuSkus,d04GemRecipe,d04GemRecipes} from './d04-runtime.js';
import {mountMarchBonus,gemEffects,gemDuelTraits,shieldGemChance} from './combat/gem-d04.js';
import {socketQuote,removalQuote} from './d04-sockets.js';
import {earnedHeroQuote,d08Item,towerRow} from './d08-content-runtime.js';
import {heroSummonSource} from './d08-hero-runtime.js';
import {MIL_R7,normalizeMilitaryEnergy,tickMilitaryEnergy,marchEnergyCost,assertMilitaryEnergy,payMilitaryEnergy,freeTowerEntry as towerEntry,towerHeroReady,towerDefaultParty,towerParty,towerTarget} from './mil-r7.js';
import {D07_CYCLES,d07CycleQuote,heroHuntQuote,selectHeroHunt,completeHeroHunts} from './d07-flex-runtime.js';
import {rareSetRow,rareSetQuote,camExchangePolicy,rareRecruitGate,starterHeroGate} from './d04-progression-runtime.js';
import {capitalIndustry,capitalStorage,capitalPopulationCapacity,cityTaxPerHour,cityPopulationGrowthPerHour,d05TradeQuote,laborAllocationQuote,setCityLaborPolicy} from './d05-runtime.js';
import {D07_CHAPTERS,D07_TASKS,d07TaskQuote,d07ChapterOpen,d07LegacyHold,recordD07,rememberD07ChapterOpen} from './d07-runtime.js';
import {d08Level,d08Troop,d08Effect,d08Requirements,normalizeD08State,d08CommandId} from './d08-runtime.js';
import {HERO_RULES,BASE_ATTRIBUTES,rosterCapacity,deploymentCapacity,normalizeHeroProgress,recordHeroLevel,potentialAvailable,talentCost,heroIdentity,recruitmentQuote} from './hero-rules-d01.js';
import {territorySite,territoryView,territoryProduction,normalizeTerritory,validateTerritoryOrder,territoryDistance,territoryLocalAction,territoryThreatTick,territoryCount,territoryCapacity} from './territory-r5.js';
import {leadership,populationCost,allocateCommandSquads,ARTIFACT_SLOTS,normalizeSourceSquads,sourcePlan,setSourceTroops,releaseForMarch,settleSourceSquads,normalizeHeroTitles,claimHeroTitle,heroTitleBonus,refreshV4Activities,eventAvailable,eventTargets,settleV4Event,BUZHOU_ROUTES} from './source-v4.js';
import {refreshR4,r4Action,R4_ACTIONS,titleBonus} from './completion-r4.js';
import { refreshProduct,productAction,PRODUCT_ACTIONS,collectionBonus } from './live-product-p2.js';
import { experienceForLevel, recruitmentPromotion, worldOffer } from './simulated-world.js';
import { getPveEncounter, getMountainBattles, pveAssaultProgress, pveLock, rollPveLoot, resolvePveLootAward, pveSameDayCleared, isMountainEncounter } from './pve-campaign.js';
import { OUTER_BUILD_FAMILIES, isRetiredOuterProfile, buildingFamilyLevel, BUILDINGS, HEROES, HERO_QUALITY_MULTIPLIERS, HERO_SKILLS, IMMORTAL_MOUNTAINS, ITEMS, MOBILE_SOURCE_DATABASE, QUESTS, RESOURCE_INFO, TECHNOLOGIES, TROOPS, WORLD_NODES, TOWER_FLOORS, BUZHOU_FLOORS } from './catalog.js';

import { populationCapacity,questQuote,claimSourceQuest,itemUseRule,sourceGearGemRule,gearProtectionRule,reservedQuestItemCount,normalizeGameplay,trackAction,cityEffects,itemBuff,pendingBattleBuff,equipmentSlot,equipmentSets,mountEligibilityReason } from './gameplay-p15.js';
import {artifactEvolutionQuote,buyArtifactEvolution,normalizeArtifactProgress,recordArtifactMastery} from './combat/artifact-evolution.js';
import {canEquip as canEquipArtifact} from './combat/army-artifacts.js';
import {equipArtifactCopy,unequipArtifactCopy,sellArtifactCopy} from './combat/artifact-copies.js';
import {specialtyMultiplier} from './combat/specialty-d02.js';
import { createProductCombat, PRODUCT_POLICY } from './combat/product-v13.js';
import { mobileEffectRate } from './mobile-effect-rate.js';
import { sourceGrowth } from './combat/hero-progression.js';
import {itemHoldReason,effectiveRoot,typedOrder} from './hero-mechanics-v2.js';
import {heroV2Row,heroV2Active,heroV2Idle,migrateHeroV2,commitPotentialV2,sealInheritance,resetPotentialV2,v2ResourceDeficit} from './hero-v2-runtime.js';
import { matrixRule,ascensionQuote,normalizeLiveHero,normalizeLiveEvents,COMBAT_SKILLS,LIVE_EVENTS,claimLiveEvent,dropBonusForHeroes,LOCAL_GROWTH,growthQuote,skillQuote,matrixStats,isHoanHi,ascensionItem,matrixCatalog,MATRIX_TIERS } from './live-source-p1.js';

export const SAVE_VERSION = 4;
const HERO_LEVEL_CAP = HERO_RULES.levelCap;
export const MOBILE_UPKEEP_RUNTIME_SCALE = 0.25;
export const OFFLINE_CAP_SECONDS = 8 * 60 * 60;
const RESOURCE_KEYS = Object.keys(RESOURCE_INFO);
const SOURCE_RED_GEMS=new Set(['7642','7671','7672','7673']);
const STARTER_TROOP = TROOPS.find(unit => unit.mobileSourceId === '1000') || TROOPS.find(unit => unit.mobileSourceId) || TROOPS[0];
const DEFAULT_SETTINGS = Object.freeze({ sound: false, effects: true, reducedMotion: false, autosave: true, combatV13:true });
export const TAX_POLICIES=Object.freeze({
  relief:Object.freeze({label:'Khoan giảm',income:0.75,moralePerHour:0.12}),
  balanced:Object.freeze({label:'Trung dung',income:1,moralePerHour:0}),
  heavy:Object.freeze({label:'Thuế nặng',income:1.3,moralePerHour:-0.24})
});
// G00: D07 is the only source of tutorial completion. No second objective ledger.
const G00_ORDER=[0,1,3,4,5,2];
export const G00_ARTIFACTS=Object.freeze(['5061','5040']);
const starterArtifactItems=()=>G00_ARTIFACTS.map(id=>ITEMS.find(i=>String(i.mobileSourceId)===id&&i.type==='pháp bảo'&&!d08Item(id)?.hold)).filter(Boolean);
export const TUTORIAL_STEPS=Object.freeze(G00_ORDER.map(i=>{
 const task=D07_CHAPTERS[0].tasks[i];
 return Object.freeze({title:task.title,description:'Hoàn thành mục tiêu chính tuyến D07.',action:'claimD07Task',data:{questId:task.id},complete:s=>d07TaskQuote(s,task).done});
}));
const g00Task=i=>D07_CHAPTERS[0].tasks[i];
function g00Target(s,preferScouted){
 const {col,row}=TERRITORY_HOME,candidates=[];
 for(let y=row-7;y<=row+7;y++)for(let x=col-7;x<=col+7;x++){
  const n=territoryAt(x,y,s);
  if(n?.kind!=='Dã địa'||!n.territoryGenerated||n.level!==1||n.mapTerrain==='water'||n.landmarkReserved)continue;
  const v=territoryView(s,n,s.lastTickAt);
  if(v.owned||v.stock<=0||v.raidReadyAt>s.lastTickAt)continue;
  const dx=(n.mapX-TERRITORY_HOME.x)/120,dy=(n.mapY-TERRITORY_HOME.y)/72;
  candidates.push({n,v,d:Math.hypot(dx,dy)});
 }
 candidates.sort((a,b)=>(preferScouted?Number(b.v.scouted)-Number(a.v.scouted):Number(a.v.scouted)-Number(b.v.scouted))||a.d-b.d||a.n.id.localeCompare(b.n.id));
 for(const {n,v} of candidates){
  try{validateTerritoryOrder(s,n.id,'raid',s.lastTickAt,unlockedChapter(s));if(d06Route(TERRITORY_HOME,n,s.world.territoryEpoch))return {node:n,view:v};}catch{}
 }
 return null;
}
// All buttons dispatch ordinary Engine actions; guide state is derived, never a grant path.
export function newPlayerGuide(s){
 const progress=D07_CHAPTERS[0].tasks.filter(t=>d07TaskQuote(s,t).done).length;
 const starterRows=D07_CHAPTERS[0].tasks.map(t=>({t,q:d07TaskQuote(s,t)}));
 const starterFull=i=>false; // Earned claim is legal even with a full warehouse; retain escrow.
 const starterPending=starterRows.filter(({t,q})=>q.done&&!q.claimed&&Object.keys(questRewardShortage(s,t)).length>0).length;
 const make=(title,description,action=null,data={},extra={})=>({title,description,action,data,progress,total:6,pendingStorageClaims:starterPending,...extra});
 const task=(i)=>d07TaskQuote(s,g00Task(i)),done=i=>task(i).done,claimed=i=>task(i).claimed;
 const building=id=>{
  const name=BUILDINGS.find(b=>b.id===id)?.name||id,q=quoteBuilding(s,id);
  const jobs=allConstructionQueues(s).filter(({queue})=>!queue.cityId);
  if(jobs.some(({queue})=>queue.buildingId===id))return make('Đang xây '+name,'Chờ hoàn thành công trình. Chỉ dẫn tự chuyển sang mục tiêu kế tiếp.',null,{}, {wait:true});
  const support=constructionSupport(s,q);
  if(support?.kind==='technology'){const sq=quoteResearch(s,support.id),n=TECHNOLOGIES.find(t=>t.id===support.id)?.name||support.id;return make('Chuẩn bị '+n+' cho '+name,support.reason,'view-tech',{}, {supportObjective:{kind:'technology',id:support.id},cost:sq.cost,reason:support.reason,label:'Mở khoa kỹ'});}
  if(support){const sq=quoteBuilding(s,support.id),n=BUILDINGS.find(b=>b.id===support.id)?.name||support.id;
   const target={kind:'building',id:support.id};const pending=jobs.some(({queue})=>queue.buildingId===support.id);
   return make('Chuẩn bị '+n+' cho '+name,support.reason,pending?null:'view-city',{}, {wait:pending,supportObjective:target,cost:sq?.cost,reason:pending?'Đang nâng công trình hỗ trợ.':support.reason,label:'Mở '+n});}
  const blocked=q.locked||q.maxed||!canAfford(s,q.cost)||jobs.length>=constructionQueueCapacity(s);
  return make('Xây / nâng '+name,id==='citadel'?'Tăng cấp thành để mở rộng khoa kỹ và lãnh thổ.':'Tạo nền kinh tế và điều kiện cho mục tiêu chính tuyến.', 'upgrade',{buildingId:id},{cost:q.cost,blocked,reason:blocked?(q.requirementText||Object.entries(q.cost).filter(([k,v])=>(s.resources[k]||0)<v).map(([k,v])=>k+' thiếu '+formatNumber(Math.ceil(v-(s.resources[k]||0)))).join(' · ')||'Đang bận thợ xây.'):'',label:'Xem công trình',buildTargetLevel:q.level});
 };
 const claim=i=>{
  const t=g00Task(i),full=Object.entries(t.reward.resources||{}).some(([k,v])=>(s.resources[k]||0)+v>storageCapacity(s,k));
  return make('Nhận thưởng · '+t.title,i===5?'Trận đầu đã thắng. Nhận viện trợ để củng cố thành cấp 3.':'Mục tiêu đã đạt. Nhận tài nguyên để tiếp tục.', 'claimD07Task',{questId:t.id},{reward:t.reward.resources,blocked:false,reason:full?'Kho chưa đủ chỗ; xác nhận để bảo lưu thưởng.':'',label:full?'Bảo lưu thưởng':'Nhận thưởng'});
 };
 if(d07LegacyHold(s))return make('Chính tuyến','Save cũ có thưởng chờ đối chiếu; không cấp trùng.', 'view-quests',{}, {label:'Mở nhiệm vụ',complete:true});
 if(!claimed(0)&&done(0)&&!starterFull(0))return claim(0);
 if(!done(0)){const o=task(0).objectives.find(o=>o.current<o.goal);return building(o.id);}
 if(!done(1)){const o=task(1).objectives.find(o=>o.current<o.goal);return building(o.id);}
 if(!claimed(1)&&!starterFull(1))return claim(1);
 // A fresh starter kit can be equipped with one deliberate click per item.
 // Existing saves keep all previously owned/equipped items; no mandatory new kit.
 const h=s.heroes.find(h=>h.id==='hero-01')||s.heroes.find(h=>h.assigned);
 if(!done(5)&&h&&!s.queues.march){
  const desired=[['item-01','weapon'],['item-04','armor'],...starterArtifactItems().map((i,k)=>[i.id,k===0?'artifact':'artifact2'])];
  for(const [itemId,slot] of desired){
   if(h.equipment?.[slot]||Object.values(h.equipment||{}).includes(itemId)||!s.items.includes(itemId))continue;
   const i=ITEMS.find(x=>x.id===itemId);
   if(!i||i.mobileRequiredLevel>h.level||i.mobileOccupation&&i.mobileOccupation!=='Mọi nghề'&&i.mobileOccupation!==HEROES.find(x=>x.id===h.id)?.mobileOccupation)continue;
   return make('Trang bị '+i.name,'Chuẩn bị chỉ huy cho trận đầu. Pháp bảo được chọn trong chiến đấu và tiêu hao MP thật.','equip',{heroId:h.id,itemId,slot},{label:'Trang bị ngay'});
  }
 }
 if(!done(3)){
  const o=task(3).objectives[0],n=Math.max(1,o.goal-o.current),q=quoteTrainingOrder(s,STARTER_TROOP.id,n,null,s.lastTickAt);
  if(allTrainingQueues(s).some(j=>j.troopId===STARTER_TROOP.id))return make('Đang luyện thân vệ','Chờ quân được huấn luyện hoàn tất.',null,{}, {wait:true});
  return make('Huấn luyện '+n+' '+STARTER_TROOP.name,'Luyện đủ 20 quân theo nhiệm vụ D07; không cần chiêu mộ thêm tướng trước trận đầu.','train',{troopId:STARTER_TROOP.id,count:n,...(q?.siteId?{barracksId:q.siteId}:{})},{cost:q?.cost,blocked:!q?.ready,reason:q?.reason||'',label:'Luyện quân'});
 }
 if(!claimed(3)&&!starterFull(3))return claim(3);
 if(s.queues.march&&!claimed(5))return make(s.queues.march.phase==='RETURNING'?'Đang hồi quân':'Đạo quân đang làm nhiệm vụ','Chờ hành quân, chiến đấu và hồi quân hoàn tất. Không điều quân trùng.',null,{}, {wait:true});
 if(!done(4)||!done(5)){
  const assigned=s.heroes.find(x=>x.assigned&&x.combatVitality!==0),unit=STARTER_TROOP.id;
  if(!assigned)return make('Chọn chủ tướng','Phân công một thần tiên đang khỏe mạnh.', 'view-heroes',{}, {label:'Mở thần tiên'});
  const squad=Object.values(assigned.sourceSquad||{}).reduce((a,b)=>a+b,0),reserve=s.army[unit]||0;
  if((!task(4).objectives[0].current||!squad)&&reserve>0)return make('Phối quân cho '+(HEROES.find(x=>x.id===assigned.id)?.name||'chủ tướng'),'Chuyển quân dự bị vào đội hình. Đây là cùng một số quân, không sinh thêm quân.','setSourceTroops',{heroId:assigned.id,troopId:unit,count:reserve+(assigned.sourceSquad?.[unit]||0)},{label:'Phối quân'});
  if(!squad)return make('Bổ sung quân dự bị','Cần quân khỏe mạnh để tiếp tục.','view-army',{}, {label:'Mở quân đội'});
  const target=g00Target(s,true);
  if(!target)return make('Chọn dã địa cấp 1','Chưa tìm được ô gần thành đủ điều kiện. Dùng bản đồ để chọn mục tiêu.','view-world',{}, {label:'Mở thế giới'});
  const n=target.node;
  if(!target.view.scouted||!task(4).objectives[1].current)return make('Trinh sát '+n.name,'Xem trước quân thủ và tài nguyên tại ô đất cấp 1.','territoryScout',{nodeId:n.id},{cost:{gold:3+n.level},blocked:s.resources.gold<3+n.level,label:'Trinh sát',target:n.id});
  if(!claimed(4)&&done(4)&&!starterFull(4))return claim(4);
  const equipped=Object.values(assigned.equipment||{}).map(id=>String(ITEMS.find(i=>i.id===id)?.mobileSourceId||''));
  const canTeach=G00_ARTIFACTS.every(id=>equipped.includes(id));
  return make('Xuất quân · '+n.name,canTeach?'Trận đầu điều khiển từng hiệp. Chọn Thần Oanh Kim Nhãn và Đôi Cánh Phong Lôi, rồi Ra lệnh.':'Đánh dã địa đã trinh sát bằng đội quân đã phối.','march',{nodeId:n.id,territoryOrder:'raid',sourceOwned:true,combatMode:canTeach?'squad':'squad-auto'},{label:'Xuất quân',target:n.id});
 }
 if(!claimed(4)&&done(4)&&!starterFull(4))return claim(4);
 if(!claimed(5)&&done(5)&&!starterFull(5))return claim(5);
 // The recruitment task is optional in D07; never block the chapter if a player
 // already invested in a different path or cannot currently afford recruitment.
 if(!done(2)&&s.levels.citadel<3){
  if(!s.levels.altar){const g=building('altar');if(!g.blocked)return g;}
  else if(!task(2).objectives[1].current){const g=building('manor');if(!g.blocked)return g;}
  else {const hero=HEROES.find(x=>x.id==='hero-02'),q=recruitmentQuote(s,hero,HEROES,s.lastTickAt);
   if(q.available&&!s.heroes.some(x=>x.id===hero.id))return make('Mời '+hero.name,'Chiêu mộ đồng hành. Có thể triển khai thêm chỉ huy khi Tử Vi Thành đạt cấp 4.','recruit',{heroId:hero.id},{cost:{gold:q.gold,jade:q.jade},label:'Chiêu mộ'});
  }
 }
 if(done(2)&&!claimed(2)&&!starterFull(2))return claim(2);
 if(s.levels.citadel<3){const g=building('citadel'),objective=d07TaskQuote(s,D07_CHAPTERS[1].tasks[0]).objectives[0];return {...g,complete:true,chapterLabel:'Chương 2 · Thanh Khâu huyết chiến',objective,title:'Chương II · Củng cố Tử Vi Thành',description:'Dùng tài nguyên viện trợ để nâng thành cấp 3. '+g.description};}
 // Continue the real D07 guide beyond the six starter objectives. No change
 // to quest eligibility, rewards, unlock conditions or automatic settlement.
 const open=[];
 for(let i=1;i<D07_CHAPTERS.length;i++){
  if(!d07ChapterOpen(s,i))break;
  const chapter=D07_CHAPTERS[i],rows=chapter.tasks.map(t=>({t,q:d07TaskQuote(s,t)}));
  open.push({i,chapter,rows});
  if(rows.some(({t,q})=>t.required&&!q.done))break;
 }
 const current=open.at(-1);
 const full=t=>Object.keys(questRewardShortage(s,t)).length>0;
 const pendingStorageClaims=starterPending+open.flatMap(entry=>entry.rows).filter(({t,q})=>q.done&&!q.claimed&&full(t)).length;
 const chapterInfo=entry=>({complete:true,chapterLabel:'Chương '+(entry.i+1)+' · '+entry.chapter.title,chapterProgress:entry.rows.filter(({q})=>q.done).length,chapterTotal:entry.rows.length,pendingStorageClaims});
 for(const entry of open){
  // An already earned optional reward can fund the next mandatory objective.
  // Never require completion of an optional task or alter reward amounts.
  const claimable=({t,q})=>q.done&&!q.claimed;
  const ready=entry.rows.find(row=>row.t.required&&claimable(row))||entry.rows.find(claimable);
  if(ready)return make('Nhận thưởng · '+ready.t.title,ready.t.required?'Mục tiêu chính tuyến đã đạt. Nhận thưởng trước khi tiếp tục.':'Mục tiêu tùy chọn đã đạt. Nhận tài nguyên đã kiếm được trước khi tiếp tục.','claimD07Task',{questId:ready.t.id},{...chapterInfo(entry),reward:ready.t.reward.resources,reason:full(ready.t)?'Kho chưa đủ chỗ; thưởng được bảo lưu.':'',label:full(ready.t)?'Bảo lưu thưởng':'Nhận thưởng'});
 }
 if(current){
  const row=current.rows.find(({t,q})=>t.required&&!q.done),info=chapterInfo(current);
  if(row){
   const o=row.q.objectives.find(o=>o.current<o.goal);
   const name=BUILDINGS.find(b=>b.id===o.id)?.name||TECHNOLOGIES.find(t=>t.id===o.id)?.name||o.label;
   if(o.kind==='building'){const g=building(o.id);return {...g,...info,objective:o,description:row.t.title+' · '+g.description};}
   if(o.kind==='technology'){
    const q=quoteResearch(s,o.id),busy=!!s.queues.research,ready=q.requirementSatisfied&&!q.maxed&&canAfford(s,q.cost)&&!busy;
    if(ready)return make(row.t.title,'Nghiên cứu '+name+' · '+formatNumber(o.current)+'/'+formatNumber(o.goal),'research',{techId:o.id},{...info,objective:o,cost:q.cost,label:'Nghiên cứu ngay'});
    return make(row.t.title,'Nghiên cứu '+name+' · '+formatNumber(o.current)+'/'+formatNumber(o.goal),'view-tech',{}, {...info,objective:o,cost:q.cost,reason:busy?'Đang nghiên cứu; xem hàng đợi.':q.unmetRequirements?.join(' · ')||'Kiểm tra tài nguyên.',label:'Mở khoa kỹ'});
   }
   const view=o.kind==='building'?'city':o.kind==='technology'?'tech':o.kind==='highestOwnedHeroLevel'?'heroes':({trainingCompleted:'army',squadAssigned:'heroes',heroRecruited:'heroes',eligibleGearEquipped:'heroes',gearEnhanceSucceeded:'heroes',heroAscended:'heroes',landScoutSettled:'world',landRaidWon:'world',landCaptureSettled:'world',garrisonSettled:'world',armyDispatchSettled:'world',namedCitySiegeWon:'world',secondaryCityFounded:'world',convoyDelivered:'world',allianceJoined:'city',marketTradeSettled:'market',mountainFloorWon:'pve',towerFloorWon:'pve',buzhouFloorWon:'pve',advancedBossWon:'pve',bossWon:'pve'}[o.event]||'quests');
   const labels={city:'Mở thành trì',tech:'Mở khoa kỹ',heroes:'Mở thần tiên',army:'Mở binh doanh',world:'Mở thế giới',market:'Mở thị trường',pve:'Mở thử thách',quests:'Mở nhiệm vụ'};
   return make(row.t.title,'Mục tiêu: '+name+' · '+formatNumber(Math.min(o.current,o.goal))+'/'+formatNumber(o.goal)+'.','view-'+view,{}, {...info,label:labels[view],objective:o});
  }
  const pending=open.flatMap(entry=>entry.rows).find(({q})=>q.done&&!q.claimed);
  if(pending)return make('Kiểm tra thưởng chính tuyến','Còn nhiệm vụ đã hoàn thành chưa nhận thưởng. Kho đầy sẽ giữ nguyên quyền nhận.','view-quests',{}, {...info,label:'Mở nhiệm vụ'});
  return make('Đã đạt các mục tiêu chính tuyến','Tiếp tục phát triển thành trì, thần tiên, lãnh thổ và thử thách.','view-quests',{}, {...info,label:'Mở nhiệm vụ'});
 }
 return make('Chương II · Thanh Khâu huyết chiến','Xem điều kiện chính tuyến và hoàn thành mục tiêu còn thiếu.','view-quests',{}, {label:'Mở chính tuyến',complete:true});
}
const clone = value => structuredClone(value);
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
let combatService;
const combat=()=>combatService??=createProductCombat({storageCapacity});

// The original 25 named site anchors are now ordinary land parcels; only palace/wall are fixed.
export const CITY_PLOT_TYPES=Object.freeze({inner:Object.freeze(["government","academy","altar","manor","hostel","embassy","clinic","housing","market","granary","storehouse","caravan","foundry","barracks","training","workshop","watch","skirmisher","stable"]),outer:OUTER_BUILD_FAMILIES});
// Old IDs are compatibility profiles and fixed lot anchors, not construction types.
const CITY_OUTER_PROFILE_IDS=Object.freeze(["lumber","quarry","farm","grove","mine","foundryfield"]);
const cityProfileIds=zone=>zone==='outer'?CITY_OUTER_PROFILE_IDS:CITY_PLOT_TYPES[zone];
export const CITY_REPEATABLE=Object.freeze(["housing","storehouse","granary","barracks","training","market","foundry","workshop","farm","grove","mine","foundryfield"]);
// Owner-requested expansion. Old plot identities and Save v4 stay intact.
export const CITY_PLOT_LIMITS=Object.freeze({inner:56,outer:37});
export function cityInnerPage(id){return /^i(?:1[0-9]|2[0-9]|3[0-7])$/.test(String(id))?2:1;}
export function cityInnerRequiredLevel(id){return cityInnerPage(id)===2?Number(id.slice(1))-7:1;}
export function innerLandCapacity(state){return 28+Math.max(0,Math.min(28,Math.floor(Number(state.levels?.citadel)||1)-2));}
export function cityPlotZone(id){
 if(typeof id!=='string')return null;
 if(id.startsWith('b-')){const type=id.slice(2);return CITY_PLOT_TYPES.inner.includes(type)?'inner':CITY_OUTER_PROFILE_IDS.includes(type)?'outer':null;}
 return /^i(?:[1-9]|[12][0-9]|3[0-7])$/.test(id)?'inner':/^o(?:[1-9]|[12][0-9]|3[01])$/.test(id)?'outer':null;
}
export function cityPlotIds(zone){return [...cityProfileIds(zone).map(id=>'b-'+id),...Array.from({length:zone==='inner'?37:31},(_,i)=>(zone==='inner'?'i':'o')+(i+1))];}
export function outerLandCapacity(state){return Math.min(37,8+Math.max(0,Math.floor(Number(state.levels?.citadel)||1)-1));}
export function cityPlotUnlocked(state,id){
 const zone=cityPlotZone(id);
 return zone==='inner'?(cityInnerPage(id)===1||Number(state.levels?.citadel)>=cityInnerRequiredLevel(id)):(zone==='outer'&&(id.startsWith('b-')||Number(id.slice(1))<=outerLandCapacity(state)-6));
}
export function extraBuildingLevels(state,id){return Object.values(state.cityPlots||{}).reduce((n,p)=>n+(p?.buildingId===id?Math.max(0,Number(p.level)||0):0),0);}
export function highestBuildingLevel(state,id){return buildingFamilyLevel(state,id);}
export function cityPlotRecord(state,id){
 const extra=state.cityPlots?.[id];if(extra)return {...extra,primary:false};
 for(const [type,site] of Object.entries(state.cityPrimarySites||{}))if(site===id&&state.levels[type]>0)return {buildingId:type,level:state.levels[type],primary:true};
 // Raw fixtures/legacy callers without the new placement field.
 if(!state.cityPrimarySites&&id.startsWith('b-')&&state.levels[id.slice(2)]>0)return {buildingId:id.slice(2),level:state.levels[id.slice(2)],primary:true};
 return null;
}
// G04: an empty lot is reserved from the instant a paid construction order is accepted.
export function cityPlotReservation(state,id){return id?allConstructionQueues(state).find(({queue:q})=>!q.cityId&&(q.plotId===id||q.primarySite===id))?.queue||null:null;}
export function cityPrimarySite(state,type){
 const zone=CITY_PLOT_TYPES.inner.includes(type)?'inner':CITY_OUTER_PROFILE_IDS.includes(type)?'outer':null;
 if(!zone)return null;
 const mapped=state.cityPrimarySites?.[type];if(mapped&&cityPlotRecord(state,mapped)?.buildingId===type)return mapped;
 const preferred='b-'+type;
 if(cityPlotUnlocked(state,preferred)&&!cityPlotRecord(state,preferred)&&!cityPlotReservation(state,preferred))return preferred;
 return cityPlotIds(zone).find(id=>cityPlotUnlocked(state,id)&&!cityPlotRecord(state,id)&&!cityPlotReservation(state,id))||null;
}
function normalizeCityPlots(s){
 const clean={},previous=s.cityPrimarySites&&typeof s.cityPrimarySites==='object'?s.cityPrimarySites:{};
 for(const [id,p] of Object.entries(s.cityPlots&&typeof s.cityPlots==='object'&&!Array.isArray(s.cityPlots)?s.cityPlots:{})){
  const z=cityPlotZone(id),b=BUILDINGS.find(b=>b.id===p?.buildingId);
  if(z&&b&&cityProfileIds(z).includes(b.id)&&CITY_REPEATABLE.includes(b.id)&&cityPlotUnlocked(s,id)){
   const level=clamp(Math.floor(Number(p.level)||0),0,b.maxLevel);if(level)clean[id]={buildingId:b.id,level};
  }
 }
 s.cityPlots=clean;s.cityPrimarySites={};
 const used=new Set(Object.keys(clean));
 // Restore valid moved primary sites before allocating anything else.
 for(const z of ['inner','outer'])for(const type of cityProfileIds(z)){
  const site=previous[type];
  if(s.levels[type]>0&&cityPlotZone(site)===z&&cityPlotUnlocked(s,site)&&!used.has(site)){s.cityPrimarySites[type]=site;used.add(site);}
 }
 for(const z of ['inner','outer'])for(const type of cityProfileIds(z)){
  if(!(s.levels[type]>0)||s.cityPrimarySites[type])continue;
  const preferred='b-'+type,site=!used.has(preferred)?preferred:cityPlotIds(z).find(id=>cityPlotUnlocked(s,id)&&!used.has(id));
  if(site){s.cityPrimarySites[type]=site;used.add(site);}
 }
}
export function cityPlotChoices(state,id){
 const z=cityPlotZone(id),p=cityPlotRecord(state,id);if(!z)return [];
 if(p)return [p.buildingId];
 return CITY_PLOT_TYPES[z].filter(type=>CITY_REPEATABLE.includes(type)||!highestBuildingLevel(state,type));
}
export function quoteCityPlot(state,plotId,buildingId,preservePaid=false){
 const zone=cityPlotZone(plotId),existing=cityPlotRecord(state,plotId),id=existing?.buildingId||buildingId;
 if(!zone||!cityProfileIds(zone).includes(id)||existing&&buildingId&&buildingId!==existing.buildingId)return null;
 if(!existing&&isRetiredOuterProfile(id)&&!preservePaid&&cityPlotReservation(state,plotId)?.buildingId!==id)return null;
 const uniqueLocked=!existing&&!CITY_REPEATABLE.includes(id)&&(Number(state.levels?.[id])||0)>0;
 const q=quoteBuilding(state,id,existing?.level||0);
 const landLocked=!cityPlotUnlocked(state,plotId),plotPending=Boolean(cityPlotReservation(state,plotId)),primary=existing?existing.primary:!(state.levels[id]>0);
 const primaryPending=!plotPending&&primary&&allConstructionQueues(state).some(({queue:j})=>!j.cityId&&j.buildingId===id&&(!j.plotId||j.primary));
 return {...q,buildingId:id,plotId,primary,uniqueLocked,landLocked,plotPending,primaryPending,locked:q.locked||landLocked||uniqueLocked||plotPending||primaryPending};
}
export function trainingSites(state){
 return [...(state.levels.barracks>0?[{id:'primary',site:state.cityPrimarySites?.barracks||'b-barracks',level:state.levels.barracks}]:[]),...Object.entries(state.cityPlots||{}).filter(([,p])=>p.buildingId==='barracks'&&p.level>0).map(([id,p])=>({id,site:id,level:p.level}))];
}
export function trainingQueue(state,id){return id==='primary'?state.queues.training:state.queues.extraTraining?.[id]||null;}
export function trainingAvailable(state){return trainingSites(state).some(b=>!trainingQueue(state,b.id));}
export function allTrainingQueues(state){return [state.queues.training,...Object.values(state.queues.extraTraining||{})].filter(Boolean);}
export function allConstructionQueues(state){return [{key:'construction',queue:state.queues.construction},...Object.entries(state.queues.extraConstruction||{}).map(([id,queue])=>({key:'extraConstruction:'+id,queue}))].filter(row=>row.queue);}
export function constructionQueueCapacity(state,now=state.lastTickAt??0){return Math.max(3,Math.min(5,Math.max(d08Effect(state,'citadel','buildQueueCap'),Math.floor(itemBuff(state,'constructionQueueCapacity',now)||1))));}
export function constructionQueueSlot(state,now,cityId=null){
 const entries=allConstructionQueues(state),city=cityId&&state.cities.find(c=>c.id===cityId&&!c.isCapital&&state.world.captures.includes(c.nodeId));
 if(cityId&&!city)return null;
 const capacity=city?satelliteQueueCapacity(state,city):constructionQueueCapacity(state,now);
 if(entries.filter(row=>(row.queue.cityId||null)===cityId).length>=capacity)return null;
 const used=new Set(entries.map(row=>row.key));
 if(!used.has('construction'))return {key:'construction'};
 for(let i=1;i<=capacity;i++){const id=city?'local-'+cityId+'-'+i:String(i);if(!used.has('extraConstruction:'+id))return {key:'extraConstruction:'+id,id};}
 return null;
}
function setConstructionQueue(state,slot,queue){queue.originalDurationMs=queue.finishAt-queue.startAt;if(slot.id){state.queues.extraConstruction??={};state.queues.extraConstruction[slot.id]=queue;}else state.queues.construction=queue;}
export function constructionSpeedQuote(s,key,startAt,now=s.lastTickAt){
 const q=allConstructionQueues(s).find(row=>row.key===key&&row.queue.startAt===Number(startAt))?.queue;
 if(!q||q.finishAt<=now||q.cityId&&!s.cities.some(c=>c.id===q.cityId&&!c.isCapital&&s.world.captures.includes(c.nodeId)))return {available:false,remainingMs:0,rows:[],plan:[]};
 const remainingMs=q.finishAt-now,tiers=['4001','4002','4003','4004','4005','4024'];
 const counts=new Map();for(const id of s.items)counts.set(id,(counts.get(id)||0)+1);
 const rows=tiers.map(sourceId=>{
  const item=ITEMS.find(i=>String(i.mobileSourceId)===sourceId),effect=item&&(item.useEffect??(s.settings.combatV13?itemUseRule(item):null));
  if(!item||item.type!=='vật phẩm'||d08Item(item.mobileSourceId)?.hold||effect?.kind!=='queueSpeedup'||effect.queue!=='construction'||effect.building&&effect.building!==(q.buildingId||q.satelliteBuilding))return null;
  const count=counts.get(item.id)||0,once=Boolean(effect.once),amountMs=once?remainingMs*effect.amount:effect.amount*1000;
  if(!(amountMs>0))return null;
  return {itemId:item.id,sourceId,name:item.name,count,once,used:once&&Boolean(q.sourceSpeedupUsed),amountMs,max:once?(q.sourceSpeedupUsed?0:Math.min(1,count)):Math.min(count,Math.ceil(remainingMs/amountMs))};
 }).filter(Boolean);
 // Owner rule: consume normal duration tiers from low to high; preserve wall-only percentage item for deliberate manual use.
 let left=remainingMs;const plan=[];
 for(const row of rows.filter(x=>!x.once)){if(left<=0)break;const count=Math.min(row.count,Math.ceil(left/row.amountMs));if(count){plan.push({itemId:row.itemId,name:row.name,count,amountMs:row.amountMs});left-=count*row.amountMs;}}
 return {available:true,name:BUILDINGS.find(b=>b.id===(q.buildingId||q.satelliteBuilding))?.name||(q.satelliteClinic?'Hồi Xuân Đường':'Thành phụ'),level:q.level,remainingMs,rows,plan,canFinish:left<=0,missingMs:Math.max(0,left)};
}
export function constructionCancelQuote(s,key,startAt,now=s.lastTickAt){
 const found=allConstructionQueues(s).find(row=>row.key===key&&row.queue.startAt===Number(startAt)),q=found?.queue;
 if(!q||q.finishAt<=now||!q.cost||!Number.isFinite(q.startAt)||q.finishAt<=q.startAt)return {available:false,reason:'Lệnh đã thay đổi hoặc thiếu biên nhận chi phí.'};
 const city=q.cityId?s.cities.find(c=>c.id===q.cityId&&!c.isCapital&&s.world.captures.includes(c.nodeId)):null;
 if(q.cityId&&!city)return {available:false,reason:'Không còn sở hữu thành phụ.'};
 const duration=Number(q.originalDurationMs)||q.finishAt-q.startAt;
 const remaining=Math.max(0,Math.min(1,(q.finishAt-now)/duration));
 const refund=Object.fromEntries(['food','timber','stone','iron','gold'].map(k=>[k,Math.floor(Math.max(0,Number(q.cost[k])||0)*0.8*remaining)]));
 if(remaining===1&&!Array.isArray(q.paidItems))return {available:false,reason:'Thiếu biên nhận vật phẩm của lệnh cũ.',refund};
 const blueprint=ITEMS.find(i=>String(i.mobileSourceId)==='4906')?.id;
 const returned=remaining===1?(q.paidItems||[]).filter(x=>x.id===blueprint).flatMap(x=>Array.from({length:Math.max(0,Math.floor(x.count))},()=>x.id)):[];
 if(returned.length&&!bagFits(s,returned))return {available:false,reason:'Túi đồ không đủ chỗ nhận lại bản vẽ.',refund};
 const stock=city?city.resources:s.resources,cap=k=>city?satelliteCapacity(city,k,s):storageCapacity(s,k);
 if(Object.entries(refund).some(([k,v])=>v>0&&(stock[k]||0)+v>Math.max(stock[k]||0,cap(k))))return {available:false,reason:'Kho không đủ chỗ nhận tài nguyên hoàn trả.',refund};
 return {available:true,refund,returned,cityId:q.cityId||null,remaining};
}
export function demolitionReason(state,id){
 const p=cityPlotRecord(state,id);if(!p)return 'Ô đất không có công trình.';
 if(p.buildingId==='citadel')return 'Không thể phá dỡ Tử Vi Thành.';
 const jobs=allConstructionQueues(state).filter(({queue})=>!queue.cityId).map(({queue})=>queue);
 if(jobs.length){
  if(jobs.some(q=>q.plotId===id||q.primarySite===id||(p.primary&&q.buildingId===p.buildingId)))return 'Ô đất này đang thi công. Hãy hoàn tất hoặc hủy lệnh xây dựng.';
  // Only an independent extra resource plot is proven safe while other paid orders run.
  // Keep all highest family levels and all pending total-building-level prerequisites.
  const extraOuter=!p.primary&&['farm','grove','mine','foundryfield'].includes(p.buildingId);
  if(!extraOuter)return 'Thành chính đang thi công. Chưa thể phá dỡ công trình này trong lúc có lệnh xây dựng.';
  const plots={...state.cityPlots};delete plots[id];
  const after={...state,cityPlots:plots};
  if(buildingFamilyLevel(after,p.buildingId)!==buildingFamilyLevel(state,p.buildingId))return 'Phá dỡ làm giảm cấp công trình cao nhất của nhóm tài nguyên trong khi đang thi công.';
  const total=Object.values(after.levels).reduce((n,v)=>n+(Number(v)||0),0)+Object.values(plots).reduce((n,v)=>n+(Number(v.level)||0),0);
  const rows=jobs.map(q=>d08Level('building',q.buildingId,q.level));
  if(state.queues.research)rows.push(d08Level('technology',state.queues.research.techId,state.queues.research.level));
  if(rows.some(row=>!row||row.external.some(x=>x.kind==='totalBuildingLevels'&&total<x.need)))return 'Phá dỡ có thể ảnh hưởng điều kiện tổng cấp của lệnh đang thực hiện.';
 }
 if(p.buildingId==='barracks'&&(p.primary?allTrainingQueues(state).length:trainingQueue(state,id)))return 'Doanh trại đang có lệnh luyện quân. Hãy chờ hoàn thành.';
 if(p.buildingId==='academy'&&state.queues.research)return 'Khoa kỹ đang nghiên cứu. Hãy chờ hoàn thành.';
 if(state.queues.march)return 'Đang có đạo quân hành quân. Hãy chờ hồi quân.';
 return '';
}
export function canDemolishPlot(state,id){return !demolitionReason(state,id);}
function demolishPlotState(state,id){
 const p=cityPlotRecord(state,id);
 const reason=demolitionReason(state,id);if(reason)throw Error(reason);
 if(p.primary){
  delete state.cityPrimarySites[p.buildingId];
  const promoted=Object.entries(state.cityPlots).filter(([,row])=>row.buildingId===p.buildingId).sort((a,b)=>b[1].level-a[1].level)[0];
  if(promoted){const [site,row]=promoted;state.levels[p.buildingId]=row.level;state.cityPrimarySites[p.buildingId]=site;delete state.cityPlots[site];}
  else state.levels[p.buildingId]=0;
 }else delete state.cityPlots[id];
 return p;
}

export function createNewGame(name = 'Triều Ca', now = Date.now()) {
  const levels = Object.fromEntries(BUILDINGS.map(b => [b.id, 0]));
  Object.assign(levels,{government:1,housing:2,hostel:1});
  Object.assign(levels, { citadel: 2, barracks: 1, granary: 1, farm: 1, grove: 1, mine: 1, foundryfield: 1, manor: 1, storehouse: 1, academy: 1 });
  const hero = HEROES[0];
  const troop = STARTER_TROOP;
  const state = {
    version: SAVE_VERSION,
    profile: { name: String(name || 'Triều Ca').slice(0, 22), createdAt: now, cosmeticsUnlocked:[], activeCosmetics:{frame:null,chatBubble:null} },
    lastTickAt: now,
    resources: { food: 1600, timber: 1300, stone: 1150, iron: 1200, gold: 950, jade: 6 },
    population: 180,
    morale: 82,
    taxPolicy: 'balanced',
    fame: 0,
    levels,
    cityPlots: {},
    technologies: Object.fromEntries(TECHNOLOGIES.map(t => [t.id, 0])),
    legacyResearchArchive: {},
    heroes: [{ id: hero.id, level: 3, xp: 0, assigned: true, equipment: { weapon: null, armor: null, artifact: null }, skillLevel: 1, affinity: 0 }],
    cities: [{ id: 'capital', nodeId: null, name: String(name || 'Triều Ca').slice(0,22), level: 2, population: 180, isCapital: true }],
    items: ['item-01','item-02','item-04',...starterArtifactItems().map(i=>i.id),'item-13','item-14','item-15'],
    army: { [troop.id]: 18 },
    wounded: {},
    queues: { construction: null, training: null, research: null, march: null },
    world: { storyStage: 0, towerFloor: 0, buzhouFloor: 0, captures: [], scouted: [], scoutedKinds:{}, treaties: [], guildLevel: 0, marketDay: 1, campaignComplete: false, mountainWins: [], pveLastClearDay:{}, chapterProgress:Object.fromEntries(Array.from({length:8},(_,i)=>[String(i+1),{wins:0,fieldWins:0,citiesCaptured:0}])) },
    stats: { upgrades: 0, troopsTrained: 0, heroesRecruited: 0, itemsEquipped: 0, itemPurchases: 0, battles: 0, victories: 0, citiesCaptured: 0, bossesDefeated: 0, duels: 0, tradeCount: 0 },
    claims: [],
    reports: [],
    notifications: ['Hãy củng cố thành trì, tích trữ lương thảo và chiêu mộ thần tiên.'],
    settings: { ...DEFAULT_SETTINGS },
    tutorialStep: 0,
    nextReportId: 1
  };
  normalizeCityPlots(state);
  normalizeTerritory(state,now,true);
  normalizeGameplay(state);
  normalizeG02(state,now);
  state.heroes.forEach(normalizeLiveHero);normalizeLiveEvents(state);refreshProduct(state,now,ITEMS);refreshR4(state,now,TROOPS);normalizeSourceSquads(state,TROOPS,HEROES,(h,s)=>combat().heroStats(h,s));normalizeHeroTitles(state,now);refreshV4Activities(state,now,TROOPS.map(t=>t.id));
  syncGearCopies(state);normalizeR2(state);normalizeG03(state);return migrateSave(state,now);
}

export function migrateSave(input, now = Date.now()) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error('Cấu trúc tệp lưu không hợp lệ.');
  const s = clone(input);
  now=Math.max(now,Number(s.lastTickAt)||0,Number(s.d08Runtime?.settledAt)||0);
  const sourceVersion=Number(s.version)||0;
  if (!s.version || s.version > SAVE_VERSION) throw new Error('Save đến từ phiên bản mới hơn, không thể nhập an toàn.');
  if (s.version < 1) throw new Error('Không nhận diện được phiên bản save.');
  s.profile = s.profile && typeof s.profile === 'object' ? s.profile : {};
  s.profile.name = String(s.profile.name || 'Triều Ca').trim().slice(0,22) || 'Triều Ca';
  s.profile.createdAt = Number(s.profile.createdAt) || now;
  const cosmeticItems=new Map(ITEMS.filter(item=>itemUseRule(item)?.kind==='cosmeticUnlock').map(item=>[item.id,itemUseRule(item).slot]));
  s.profile.cosmeticsUnlocked=[...new Set((Array.isArray(s.profile.cosmeticsUnlocked)?s.profile.cosmeticsUnlocked:[]).filter(id=>cosmeticItems.has(id)))].slice(0,250);
  const activeCosmetics=s.profile.activeCosmetics&&typeof s.profile.activeCosmetics==='object'?s.profile.activeCosmetics:{};
  s.profile.activeCosmetics=Object.fromEntries(['frame','chatBubble'].map(slot=>[slot,s.profile.cosmeticsUnlocked.includes(activeCosmetics[slot])&&cosmeticItems.get(activeCosmetics[slot])===slot?activeCosmetics[slot]:null]));
  s.resources = s.resources && typeof s.resources === 'object' ? s.resources : {};
  for(const key of Object.keys(s.resources))if(!RESOURCE_KEYS.includes(key))delete s.resources[key];
  for (const key of RESOURCE_KEYS) s.resources[key] = Math.max(0, Number(s.resources[key]) || 0);
  s.levels = s.levels && typeof s.levels === 'object' ? s.levels : {};
  for (const b of BUILDINGS) s.levels[b.id] = clamp(Number(s.levels?.[b.id]) || 0, 0, b.maxLevel);
  normalizeCityPlots(s);
  s.technologies = s.technologies && typeof s.technologies === 'object' ? s.technologies : {};
  for (const t of TECHNOLOGIES) s.technologies[t.id] = clamp(Number(s.technologies?.[t.id]) || 0, 0, t.maxLevel);
  s.population = clamp(Number(s.population) || 0, 0, 250_000);
  s.morale = clamp(Number(s.morale) || 0, 0, 100);
  s.taxPolicy=Object.hasOwn(TAX_POLICIES,s.taxPolicy)?s.taxPolicy:'balanced';
  s.fame = clamp(Number(s.fame) || 0, 0, 99_999_999);
  const knownHeroes = new Set();
  s.heroes = (Array.isArray(s.heroes) ? s.heroes : []).filter(h => {
    if (!h || typeof h !== 'object' || !HEROES.some(def => def.id === h.id) || knownHeroes.has(h.id)) return false;
    knownHeroes.add(h.id); return true;
  }).slice(0,HERO_RULES.ownedCap).map(h => {
    h.level = clamp(Number(h.level) || 1,1,HERO_LEVEL_CAP);
    h.xp = clamp(Math.floor(Number(h.xp) || 0),0,Number.MAX_SAFE_INTEGER);
    h.skillLevel = clamp(Number(h.skillLevel) || 1,1,10);
    h.affinity = clamp(Number(h.affinity) || 0,0,100);
    h.assigned = Boolean(h.assigned);
    const gear = h.equipment && typeof h.equipment === 'object' ? h.equipment : {};
    h.equipment = {
      weapon: ITEMS.some(i=>i.id===gear.weapon&&i.type==='vũ khí')?gear.weapon:null,
      armor: ITEMS.some(i=>i.id===gear.armor&&i.type==='giáp')?gear.armor:null,
      artifact: ITEMS.some(i=>i.id===gear.artifact&&i.type==='pháp bảo')?gear.artifact:null
    };
    for(const slot of ARTIFACT_SLOTS.slice(1))if(gear[slot]&&ITEMS.some(i=>i.id===gear[slot]&&i.type==='pháp bảo'))h.equipment[slot]=gear[slot];
    const towerBook=ITEMS.find(item=>String(item.mobileSourceId)===String(h.towerBookSourceId||'')&&itemUseRule(item)?.kind==='towerBook');
    h.towerBookSourceId=towerBook?String(towerBook.mobileSourceId):null;
    for(const slot of ['helmet','belt','boots','gloves','relic','relic2','mount'])if(gear[slot]&&ITEMS.some(i=>i.id===gear[slot]&&equipmentSlot(i)===slot))h.equipment[slot]=gear[slot];
    for(const [id,up] of Object.entries(h.gearEnhancements||{}))if(up&&typeof up==='object'&&!Object.values(h.equipment).includes(id)&&(up.rank||up.stars||up.gems?.length||Object.values(up.pity||{}).some(Boolean))) {s.d08Runtime??={};(s.d08Runtime.gearLegacyEscrow??={})[h.id+':'+id]={heroId:h.id,itemId:id,progress:structuredClone(up),reason:'UNMATCHED_LEGACY_UPGRADE'};}
    h.gearEnhancements=Object.fromEntries(Object.entries(h.gearEnhancements||{})
      .filter(([itemId,value])=>Object.values(h.equipment).includes(itemId)&&value&&typeof value==='object')
      .map(([itemId,value])=>{
        const gems=(Array.isArray(value.gems)?value.gems:[]).filter(id=>ITEMS.some(item=>item.id===id&&(item.mobileGroup==='Châu báu'||SOURCE_RED_GEMS.has(String(item.mobileSourceId))||sourceGearGemRule(item))));
        return [itemId,{rank:clamp(Math.floor(Number(value.rank)||0),0,20),stars:clamp(Math.floor(Number(value.stars)||0),0,15),gems:gems.slice(0,3),pity:Object.fromEntries(Object.entries(value.pity||{}).filter(([k,v])=>Number(k)>=1&&Number(k)<=20&&Number.isSafeInteger(v)&&v>=0&&v<=8))}];
      }));
    return h;
  });
  const priorItems=Array.isArray(s.items)?s.items:[],knownIds=new Set(ITEMS.map(item=>item.id)),knownItems=priorItems.filter(id=>knownIds.has(id));
  s.d08Runtime??={};const escrow=priorItems.filter(id=>!knownIds.has(id));
  if(escrow.length)(s.d08Runtime.itemEscrow??=[]).push(...escrow);s.items=knownItems;
  // Old v4 could hold legitimate overflow in escrow; return only IDs that fit.
  const held=s.d08Runtime.itemEscrow||[];if(held.length){const rest=[];for(const id of held){if(knownIds.has(id)&&bagFits(s,[id]))s.items.push(id);else rest.push(id);}s.d08Runtime.itemEscrow=rest;}
  s.army = s.army && typeof s.army === 'object' ? s.army : {};
  for (const [id, count] of Object.entries(s.army)) {
    if (!TROOPS.some(t => t.id === id)) delete s.army[id];
    else s.army[id] = clamp(Number(count) || 0, 0, 9_999_999);
  }
  // Existing balances are grandfathered; over-cap stock is not destroyed by migration.
  const rawQueues = s.queues && typeof s.queues === 'object' ? s.queues : {};
  const safeQueue = q => q && typeof q === 'object' ? {
    ...q,
    startAt: clamp(Number(q.startAt)||now,0,now),
    finishAt: clamp(Number(q.finishAt)||now,0,now+30*24*60*60*1000)
  } : null;
  const construction = safeQueue(rawQueues.construction);
  if(construction?.plotId){const quote=quoteCityPlot(s,construction.plotId,construction.buildingId,true);if(!quote||quote.landLocked||quote.uniqueLocked||Number(construction.level)!==quote.level||quote.maxed){construction.buildingId=null;construction.cityId=null;}else{construction.primary=quote.primary;}}
  if(construction?.primarySite){const id=construction.primarySite,p=cityPlotRecord(s,id);if(!cityPlotUnlocked(s,id)||p&&p.buildingId!==construction.buildingId){construction.buildingId=null;construction.cityId=null;}}
  const training = safeQueue(rawQueues.training);
  const research = safeQueue(rawQueues.research);
  const march = safeQueue(rawQueues.march);
  s.queues = {
    construction: construction&&(BUILDINGS.some(b=>b.id===construction.buildingId)||WORLD_NODES.some(n=>n.id===construction.cityId))?{...construction,level:clamp(Number(construction.level)||1,1,30)}:null,
    training: training&&TROOPS.some(t=>t.id===training.troopId)?{...training,count:clamp(Number(training.count)||1,1,500)}:null,
    research: research&&TECHNOLOGIES.some(t=>t.id===research.techId)?{...research,level:clamp(Number(research.level)||1,1,30)}:null,
    march: march&&(WORLD_NODES.some(n=>n.id===march.nodeId)||(march.combatV13===true&&(getPveEncounter(march.nodeId)||(['raid','capture'].includes(march.territoryOrder)&&territorySite(march.nodeId)&&!territorySite(march.nodeId).capital&&!territorySite(march.nodeId).isBoss))))&&march.troops&&typeof march.troops==='object'?{
      ...march,troops:Object.fromEntries(Object.entries(march.troops).filter(([id,n])=>TROOPS.some(t=>t.id===id)&&Number(n)>0).map(([id,n])=>[id,clamp(Number(n),0,9_999_999)])),seed:Number(march.seed)||1,
      combatMode:march.combatMode==='manual'?'manual':'auto',arrivedAt:Number.isFinite(march.arrivedAt)?clamp(march.arrivedAt,0,now+30*24*60*60*1000):null,
      battleCommands:Array.isArray(march.battleCommands)?march.battleCommands.slice(0,50).filter(x=>x&&typeof x==='object').map(x=>({...x})):[]
    }:null
  };
  const extraTraining={};
  for(const [id,raw] of Object.entries(rawQueues.extraTraining||{})){
    const b=s.cityPlots[id],job=safeQueue(raw);
    if(b?.buildingId==='barracks'&&b.level>0&&job&&TROOPS.some(t=>t.id===job.troopId))extraTraining[id]={...job,count:clamp(Math.floor(Number(job.count)||1),1,500)};
  }
  if(Object.keys(extraTraining).length)s.queues.extraTraining=extraTraining;
  const extraConstruction={};
  for(const [id,raw] of Object.entries(rawQueues.extraConstruction||{}).slice(0,400)){
    const job=safeQueue(raw);
    if(job&&(BUILDINGS.some(b=>b.id===job.buildingId)||WORLD_NODES.some(n=>n.id===job.cityId)))extraConstruction[String(id)]=job;
  }
  if(Object.keys(extraConstruction).length)s.queues.extraConstruction=extraConstruction;
  s.wounded = s.wounded && typeof s.wounded === 'object' ? s.wounded : {};
  for(const [id,count] of Object.entries(s.wounded)){
    if(!TROOPS.some(t=>t.id===id))delete s.wounded[id];
    else s.wounded[id]=clamp(Number(count)||0,0,9_999_999);
  }
  s.world = s.world && typeof s.world === 'object' ? s.world : {};
  s.world.storyStage=clamp(Number(s.world.storyStage)||0,0,24);
  s.world.towerFloor=clamp(Number(s.world.towerFloor)||0,0,TOWER_FLOORS);
  s.world.buzhouFloor=clamp(Number(s.world.buzhouFloor)||0,0,BUZHOU_FLOORS);
  s.world.endlessProgress={boss:endlessProgress(s,'boss'),buzhou:endlessProgress(s,'buzhou')};
  s.world.pveWins = Object.fromEntries(Object.entries(s.world.pveWins || {}).filter(([id, won]) => won === true && getPveEncounter(id)));
  s.world.pveLastClearDay=Object.fromEntries(Object.entries(s.world.pveLastClearDay||{}).filter(([id,day])=>getPveEncounter(id)&&Number.isSafeInteger(day)));
  s.world.campaignComplete=Boolean(s.world.campaignComplete);
  const mountainIds=new Set(IMMORTAL_MOUNTAINS.map(x=>x.id));
  s.world.mountainWins=Array.isArray(s.world.mountainWins)?[...new Set(s.world.mountainWins.filter(id=>mountainIds.has(id)))]:[];
  const validNodeIds=new Set(WORLD_NODES.map(n=>n.id));
  for(const key of ['captures','scouted','treaties'])s.world[key]=Array.isArray(s.world[key])?s.world[key].filter(id=>validNodeIds.has(id)): [];
  normalizeG03(s);
  normalizeTerritory(s,now);
  const oldScoutKinds=s.world.scoutedKinds&&typeof s.world.scoutedKinds==='object'?s.world.scoutedKinds:{};
  s.world.scoutedKinds=Object.fromEntries(s.world.scouted.map(id=>[id,['resources','immortals','army'].includes(oldScoutKinds[id])?oldScoutKinds[id]:'army']));
  const oldChapterProgress=s.world.chapterProgress&&typeof s.world.chapterProgress==='object'?s.world.chapterProgress:{};
  s.world.chapterProgress=Object.fromEntries(Array.from({length:8},(_,i)=>{
    const chapter=String(i+1),row=oldChapterProgress[chapter]&&typeof oldChapterProgress[chapter]==='object'?oldChapterProgress[chapter]:{};
    const captured=s.world.captures.filter(id=>WORLD_NODES.find(node=>node.id===id)?.chapter===i+1).length;
    return [chapter,{wins:clamp(Number(row.wins)||0,0,99_999),fieldWins:clamp(Number(row.fieldWins)||0,0,99_999),citiesCaptured:clamp(Number(row.citiesCaptured)||captured,0,99_999)}];
  }));
  s.world.marketDay=Math.max(1,Number(s.world.marketDay)||1);
  s.world.guildLevel=clamp(Number(s.world.guildLevel)||0,0,5);
  const rawCities=Array.isArray(s.cities)?s.cities:[];
  const seenCities=new Set();
  s.cities=rawCities.filter(city=>city&&typeof city==='object'&&(city.id==='capital'||validNodeIds.has(city.nodeId))&&!seenCities.has(city.id)&&(seenCities.add(city.id),true)).slice(0,76).map(city=>({
    id:city.id==='capital'?'capital':city.nodeId,nodeId:city.id==='capital'?null:city.nodeId,
    name:String(city.name||'Thành phụ').slice(0,30),level:clamp(Number(city.level)||1,1,30),
    population:clamp(Number(city.population)||0,0,250000),resources:satelliteStock(city),morale:clamp(Number(city.morale??82),0,100),taxRate:clamp(Number(city.taxRate??20),0,50),isCapital:city.id==='capital',...(!city.isCapital&&city.id!=='capital'?{buildings:normalizeSatelliteBuildings(city.buildings),plots:normalizeSatellitePlots(city.plots),role:normalizedCityRole(city.role),trainingJobs:Object.fromEntries(Object.entries(city.trainingJobs||{}).filter(([id,q])=>(id==='primary'||city.plots?.[id]?.buildingId==='barracks')&&q&&TROOPS.some(t=>t.id===q.troopId)&&Number.isSafeInteger(q.count)&&q.count>=1&&q.count<=500&&Number.isFinite(q.startAt)&&Number.isFinite(q.finishAt)&&q.finishAt>=q.startAt).map(([id,q])=>[id,safeQueue(q)])),laborRate:clamp(Number(city.laborRate??100),0,100),clinicLevel:clamp(Math.floor(Number(city.clinicLevel)||0),0,30),...(Number.isFinite(city.lostAt)?{lostAt:city.lostAt}:{}),army:Object.fromEntries(Object.entries(city.army||{}).filter(([id,n])=>TROOPS.some(t=>t.id===id)&&Number.isSafeInteger(n)&&n>0))}:{})
  }));
  if(!s.cities.some(city=>city.isCapital))s.cities.unshift({id:'capital',nodeId:null,name:s.profile.name,level:s.levels.citadel||1,population:s.population,isCapital:true});
  if(s.queues.construction?.cityId&&!s.cities.some(city=>city.id===s.queues.construction.cityId&&!city.isCapital))s.queues.construction=null;
  for(const [id,job] of Object.entries(s.queues.extraConstruction||{}))if(job.cityId&&!s.cities.some(city=>city.id===job.cityId&&!city.isCapital))delete s.queues.extraConstruction[id];
  const statDefaults={upgrades:0,troopsTrained:0,heroesRecruited:0,itemsEquipped:0,itemPurchases:0,battles:0,victories:0,citiesCaptured:0,bossesDefeated:0,duels:0,tradeCount:0};
  s.stats = s.stats && typeof s.stats === 'object' ? s.stats : {};
  for(const key of Object.keys(statDefaults))s.stats[key]=clamp(Number(s.stats[key])||0,0,99_999_999);
  s.claims = Array.isArray(s.claims) ? s.claims.filter(id=>QUESTS.some(q=>q.id===id)) : [];
  s.reports = Array.isArray(s.reports) ? s.reports.filter(r=>r&&typeof r==='object').slice(0,100) : [];
  s.notifications = Array.isArray(s.notifications) ? s.notifications.filter(x=>typeof x==='string').slice(0,12) : [];
  const retiredMeanings={'tech-06':'Quản Dân','tech-07':'Trị Thủy','tech-12':'Kỵ Thuật','tech-13':'Cung Nỏ','tech-14':'Y Đạo','tech-15':'Trận Đồ','tech-17':'Luyện Khí','tech-18':'Tinh Tượng','tech-19':'Ngoại Giao'};
  const rawResearchArchive=s.legacyResearchArchive&&typeof s.legacyResearchArchive==='object'&&!Array.isArray(s.legacyResearchArchive)?s.legacyResearchArchive:{};
  s.legacyResearchArchive=Object.fromEntries(Object.entries(rawResearchArchive).filter(([id])=>Object.hasOwn(retiredMeanings,id)).map(([id,row])=>[id,{level:clamp(Number(row?.level)||0,0,30),previousName:retiredMeanings[id],status:'ARCHIVED_UNMAPPED'}]).filter(([,row])=>row.level>0));
  if(sourceVersion<2){
    let archivedLevels=0;
    for(const [technologyId,previousName] of Object.entries(retiredMeanings)){
      const level=s.technologies[technologyId]||0;
      if(level<=0)continue;
      s.legacyResearchArchive[technologyId]={level,previousName,status:'ARCHIVED_UNMAPPED'};
      s.technologies[technologyId]=0;
      archivedLevels+=level;
    }
    if(archivedLevels)s.notifications=[`Đã lưu trữ ${archivedLevels} cấp khoa kỹ cũ chưa có ánh xạ Mobile an toàn; các cấp này không cộng chỉ số runtime.`,...s.notifications].slice(0,12);
  }
  normalizeGameplay(s);
  if(Number.isSafeInteger(s.gameplay.civicReadyAt)&&s.gameplay.civicReadyAt>0)s.gameplay.civicReadyAt=Math.min(s.gameplay.civicReadyAt,now+900000);else delete s.gameplay.civicReadyAt;
  s.gameplay.worldDays = Object.fromEntries(['daily', 'field', 'chat', 'laborTax'].flatMap(kind => {
    const day = s.gameplay.worldDays?.[kind];
    return Number.isSafeInteger(day) ? [[kind, day]] : [];
  }));
  if (!Number.isSafeInteger(s.gameplay.recruitmentRefresh)) {
    delete s.gameplay.recruitmentRefresh;
  }
  s.combatReceipts=Array.isArray(s.combatReceipts)?[...new Set(s.combatReceipts.filter(x=>typeof x==='string'&&x.length<=200))]:[];
  s.combatSequence=Math.max(0,Math.floor(Number(s.combatSequence)||0));
  for(const h of s.heroes){h.rebirths=clamp(Math.floor(Number(h.rebirths)||0),0,5);h.rootBonus=Math.max(0,Math.floor(Number(h.rootBonus)||0));h.sourceRootBonus=clamp(Math.floor(Number(h.sourceRootBonus)||0),0,21);normalizeHeroProgress(h);h.mobileRootBonuses=Object.fromEntries(Object.entries(h.mobileRootBonuses&&typeof h.mobileRootBonuses==='object'?h.mobileRootBonuses:{}).filter(([id])=>['4955','8011','8012','8954','8955','8956','95911','4716','4717','4723'].includes(id)).map(([id,n])=>[id,clamp(Math.floor(Number(n)||0),0,({4955:45,8011:41,8012:41,8954:45,8955:150,8956:150,95911:50,4716:35,4717:40,4723:5})[id])]));h.mobilePotentialBonuses=(Array.isArray(h.mobilePotentialBonuses)?h.mobilePotentialBonuses:[]).filter(row=>row&&row.sourceId==='8957'&&Number.isFinite(row.points)&&row.points>0).map(row=>({sourceId:'8957',points:clamp(Math.floor(row.points),1,3),evidence:'VERIFIED_MOBILE',runtimeFormula:'SIMULATED_SEEDED_RANGE',...(typeof row.receiptId==='string'&&row.receiptId?{receiptId:row.receiptId}:{}),...(Number.isSafeInteger(row.at)?{at:row.at}:{})}));h.matrices=[...new Set((Array.isArray(h.matrices)?h.matrices:[]).filter(id=>ITEMS.some(i=>i.id===id)))];for(const k of ['combatMana','combatVitality','combatUpdatedAt','combatLoyalty'])if(h[k]!==undefined){if(!Number.isFinite(h[k])||h[k]<0)delete h[k];else h[k]=Math.floor(h[k]);}}
  s.heroes.forEach(normalizeLiveHero);s.heroMechanicsRevision=2;for(const h of s.heroes)migrateHeroV2(s,h,(hero,state)=>combat().heroStats(hero,state));normalizeLiveEvents(s);refreshProduct(s,now,ITEMS);refreshR4(s,now,TROOPS);normalizeSourceSquads(s,TROOPS,HEROES,(h,s)=>combat().heroStats(h,s));normalizeHeroTitles(s,now);refreshV4Activities(s,now,TROOPS.map(t=>t.id));
  s.settings = { ...DEFAULT_SETTINGS, ...(s.settings || {}) };
  if (sourceVersion < 3) s.settings.combatV13 = true;
  for(const key of Object.keys(DEFAULT_SETTINGS))if(typeof s.settings[key]!=='boolean')s.settings[key]=DEFAULT_SETTINGS[key];
  s.tutorialStep=TUTORIAL_STEPS.filter(t=>t.complete(s)).length;
  s.nextReportId=Math.max(Number(s.nextReportId)||1,...s.reports.map(r=>(Number(r.id)||0)+1));
  s.lastTickAt = Number(s.lastTickAt) || now;
  s.version = SAVE_VERSION;
  normalizeLocalPveLoot(s);
  syncGearCopies(s);
  // Migrate the old prototype armor-slot mapping only for idle local gear.
  for(const h of s.heroes){if(g03Busy(s,h.id))continue;for(const [slot,id] of Object.entries(h.equipment)){const item=ITEMS.find(i=>i.id===id);if(!item||item.mobileSourceId||item.type!=='giáp')continue;const correct=equipmentSlot(item);if(correct===slot)continue;const group=s.d08Runtime.gearCopies.equipped[h.id];if(!h.equipment[correct]){h.equipment[correct]=id;h.equipment[slot]=null;if(group?.[slot]){group[correct]=group[slot];delete group[slot];}const bound=s.d08Runtime.g01Loot?.boundEquipped?.[h.id];if(bound?.[slot]===id){bound[correct]=id;delete bound[slot];}}else if(bagFits(s,[id])){unequipGearCopy(s,h,slot);unbindGearSlot(s,h,slot,id);s.items.push(id);h.equipment[slot]=null;}}}
  normalizeG02(s,now);
  normalizeR2(s);
  normalizeGovernors(s);
  normalizeGovernorDefense(s);
  return normalizeFarm(normalizeMilitaryEnergy(g03View(normalizeArtifactProgress(normalizeD08State(s),ITEMS))));
}

export function productionPerHour(state,previewIndustry=null){
 const base={food:18,timber:10,stone:8,iron:5,gold:10,jade:.12},industry=previewIndustry??capitalIndustry(state);
 const bonus=effect=>1+(d08Level('technology',({food:'tech-01',timber:'tech-02',stone:'tech-03',iron:'tech-04',gold:'tech-05'})[effect],state.technologies[({food:'tech-01',timber:'tech-02',stone:'tech-03',iron:'tech-04',gold:'tech-05'})[effect]]||0)?.effects?.effectPct||0)/100;
 const tax=cityTaxPerHour(state);
 const land=territoryProduction(state),out={};
 for(const key of RESOURCE_KEYS){
  const policy=state.settings?.combatV13?Math.max(-.8,Math.min(.25,(cityEffects(state,state.lastTickAt??0).production??0)+governanceEffect(state,key))):0;
  const buff=state.settings?.combatV13?Math.max(-.8,Math.min(.25,itemBuff(state,'production',state.lastTickAt??0)+itemBuff(state,key,state.lastTickAt??0))):0;
  // Owned land rates already include the player multiplier at their canonical consumer.
  out[key]=Math.max(0,PLAYER_PRODUCTION_MULTIPLIER*(base[key]+industry[key]*(key==='gold'?1:bonus(key))*(1+policy)*(1+buff)*governorProductionFactor(state,'capital',key)+(key==='gold'?tax:0))+(land[key]||0));
 }
 return out;
}
export function storageCapacity(state,key='gold'){
 if(state._g03City&&state._g03City!=='capital')return Math.floor(satelliteCapacity(state.cities.find(c=>c.id===state._g03City),key,state));
 const boost=state.settings?.combatV13?Math.max(0,Math.min(1,itemBuff(state,'storageCapacity',state.lastTickAt??0))):0;
 return key==='jade'?99999:Math.floor(capitalStorage(state,key)*(1+boost));
}

// The Mobile "Lương" stat is source-backed, but its time/unit conversion is
// not documented in the captured catalog. Convert it with a local simulated
// factor; treating it as literal food per troop per day made endgame armies
// impossible to sustain under the documented farm/storage caps.
export function foodUpkeepPerHour(state) {return cityUpkeep(state,TROOPS,'capital');}

// Read-only running rate. Excludes one-off construction/trade/combat and existing salary arrears.
export function capitalEconomyFlow(state,gross=productionPerHour(state)){
 const upkeep=foodUpkeepPerHour(state)*(1+governanceEffect(state,'foodUpkeep')),salary=state.settings?.combatV13?salaryRate(state):0;
 const recurring={food:upkeep,timber:0,stone:0,iron:0,gold:salary,jade:0};
 return {gross,recurring,net:Object.fromEntries(RESOURCE_KEYS.map(k=>[k,gross[k]-recurring[k]])),tax:effectiveTax(state),moralePerHour:.12-.006*effectiveTax(state),salaryArrears:state.d08Runtime?.salaryArrears||0};
}

export function armyCount(state) { return Object.values(state.army).reduce((a, n) => a + n, 0); }

function marchCommandHeroes(state){return state.heroes.filter(h=>h.assigned&&h.combatVitality!==0&&!g03Busy(state,h.id)&&g03Station(state,h.id)===(state._g03City||'capital')&&!Object.values(state.d08Runtime?.governors||{}).includes(h.id)).slice(0,deploymentCapacity(state));}
function marchCommandCaps(state,heroes){return heroes.map(h=>leadership(h,HEROES,state,combat().heroStats(h,state)).value);}
export function marchTroopCapacity(state,troopId=null) {
  if(state.settings?.combatV13){const caps=marchCommandCaps(state,marchCommandHeroes(state)),pop=troopId?populationCost(TROOPS.find(t=>t.id===troopId)).value:1;return caps.reduce((n,c)=>n+Math.floor(c/pop),0);}
  const leaders=state.heroes.filter(hero=>hero.assigned&&(!state.settings?.combatV13||hero.combatVitality!==0)).slice(0,state.settings?.combatV13?deploymentCapacity(state):3).length;
  const sourcedRate=technologyRate('tech-13',0.02);
  const base=leaders*100_000*(1+(state.technologies?.['tech-13']||0)*sourcedRate);
  return Math.floor(base*(1+(state.settings?.combatV13?Math.max(itemBuff(state,'marchCapacity',state.lastTickAt??0),pendingBattleBuff(state,'marchCapacity')):0)));
}

// UI quote for explicit G03 reserve parties; all final dispatch checks remain in Engine.
export function quoteDispatchTroops(state,origin,commanderIds,troopId){
 const city=state.cities.find(c=>c.id===origin&&(c.isCapital||state.world.captures.includes(c.nodeId))),troop=TROOPS.find(t=>t.id===troopId);
 if(!city||!troop||!Array.isArray(commanderIds)||!commanderIds.length||commanderIds.length>deploymentCapacity(state)||new Set(commanderIds).size!==commanderIds.length)return 0;
 const heroes=commanderIds.map(id=>state.heroes.find(h=>h.id===id));
 if(heroes.some(h=>!h||g03Busy(state,h.id)||g03Station(state,h.id)!==origin||heroCultivating(state,h.id)||h.combatVitality===0||governorCity(state,h.id)||Object.values(h.sourceSquad||{}).some(n=>n>0)))return 0;
 const reserve=city.isCapital?state.army:city.army,pop=populationCost(troop).value;
 return Math.max(0,Math.min(9_999_999,reserve?.[troopId]||0,marchCommandCaps(state,heroes).reduce((n,v)=>n+Math.floor(v/pop),0)));
}

export function quoteHeroCultivation(state,heroId,hours,now=state.lastTickAt,options={}){
 const h=state.heroes.find(x=>x.id===heroId);return r2RoomQuote(state,h,hours,now,ITEMS,{...options,xpBuff:itemBuff(state,'heroXp',now)});
}
export function quoteHeroRefinement(state,heroId,sourceId,incrementId='',successId=''){
 const h=state.heroes.find(x=>x.id===heroId),def=HEROES.find(x=>x.id===heroId),base=Number(combat().runtime.index.heroes[String(def?.mobileSourceId)]?.root);
 return r2RefineQuote(state,h,base,sourceId,incrementId,successId,ITEMS);
}
export function quoteProgressionExchange(s,id,qty=1,now=s.lastTickAt){return r2ExchangeQuote(s,id,qty,now,ITEMS,bagFits);}
// P01 read-only local budget. Estimates are conditional fixed-rate scenarios, not simulation.
export function cityEconomyForecast(s,cityId='capital',reservePct={},now=s.lastTickAt){
 const city=cityId==='capital'?null:s.cities.find(c=>c.id===cityId&&!c.isCapital&&s.world.captures.includes(c.nodeId));
 if(cityId!=='capital'&&!city)return null;
 const capital=!city,stock=capital?s.resources:city.resources,cap=k=>capital?storageCapacity(s,k):satelliteCapacity(city,k,s);
 const flow=capital?capitalEconomyFlow(s):(()=>{const gross=satelliteProduction(city,s),recurring=Object.fromEntries(RESOURCE_KEYS.map(k=>[k,k==='food'?cityUpkeep(s,TROOPS,city.id)*(1+localEffect(s,city,'foodUpkeep')):0]));return {gross,recurring,net:Object.fromEntries(RESOURCE_KEYS.map(k=>[k,gross[k]-recurring[k]])),tax:city.taxRate,moralePerHour:.12-.006*city.taxRate,salaryArrears:0};})();
 const convoys=Object.values(s.d08Runtime?.convoys||{});
 const rows=RESOURCE_KEYS.map(k=>{
  const current=Math.max(0,Number(stock[k])||0),capacity=cap(k),net=flow.net[k];
  const reserved=convoys.filter(q=>q.status==='MOVING'&&q.pickupPending&&q.from===cityId&&q.kind==='resource'&&q.resource===k).reduce((n,q)=>n+Math.max(0,Number(q.amount)||0),0);
  const incoming=convoys.filter(q=>q.status==='MOVING'&&!q.pickupPending&&q.to===cityId&&q.kind==='resource'&&q.resource===k&&!q.supplyArmyId&&!q.supplyLandId).reduce((n,q)=>n+Math.max(0,Number(q.cargo)||0),0);
  const pct=Math.max(0,Math.min(90,Math.floor(Number(reservePct[k])||0))),reserve=Math.floor(capacity*pct/100),free=Math.max(0,current-reserved);
  const estimate=h=>Math.max(0,Math.min(Math.max(current,capacity),current+net*h));
  return {resource:k,current,capacity,gross:flow.gross[k],recurring:flow.recurring[k],net,reserved,incoming,pct,reserve,free,excess:Math.max(0,free-reserve),deficit:Math.max(0,reserve-free),hoursToReserve:free<=reserve?0:net<0?(free-reserve)/(-net):null,after8:estimate(8),after24:estimate(24)};
 });
 const morale=capital?s.morale:city.morale;
 const jobs=[...allConstructionQueues(s).map(x=>x.queue).filter(j=>(j.cityId||'capital')===cityId),...(capital?allTrainingQueues(s):Object.values(city.trainingJobs||{})),...((s.queues.research&&(s.queues.research.cityId||'capital')===cityId)?[s.queues.research]:[])];
 const paid=Object.fromEntries(RESOURCE_KEYS.map(k=>[k,jobs.reduce((n,j)=>n+Math.max(0,Number(j.cost?.[k])||0),0)]));
 return {cityId,at:now,rows,paidJobs:jobs.length,paid,tax:flow.tax,morale,moralePerHour:flow.moralePerHour,moraleAfter8:Math.max(0,Math.min(100,morale+8*flow.moralePerHour)),salaryArrears:flow.salaryArrears,salaryRate:capital?flow.recurring.gold:0,salaryCap:capital?24*flow.recurring.gold:0};
}
// P03 labor previews remain read-only; explicit setLaborAllocation applies the selected policy. Route planner stays read-only.
export function quoteCityLabor(s,cityId,mode='AUTO',choices={}){
 const city=cityId==='capital'?null:s.cities.find(c=>c.id===cityId&&!c.isCapital&&s.world.captures.includes(c.nodeId));
 if(cityId!=='capital'&&!city)return null;
 const view=city?satelliteView(city,s):s,q=laborAllocationQuote(view,mode,choices);
 const actual=city?satelliteProduction(city,s):productionPerHour(s),preview=city?satelliteProduction(city,s,q.industry):productionPerHour(s,q.industry);
 return {...q,actual,preview,delta:Object.fromEntries(RESOURCE_KEYS.map(k=>[k,preview[k]-actual[k]]))};
}
export function quoteCitySupply(s,cityId){return residentSupplyQuote(s,TROOPS,cityId);}
export function quoteInternalConvoyPlan(s,a,reserves={},targetPct=50){
 if(a.recoveryId||a.supplyArmyId||a.supplyLandId||a.kind!=='resource')return {ready:false,reason:'Mẫu thương lộ chỉ dùng tài nguyên giữa hai thành'};
 const src=cityEconomyForecast(s,a.fromCity,reserves),dst=cityEconomyForecast(s,a.toCity,{}),k=a.resource;
 if(!src||!dst||a.fromCity===a.toCity||!RESOURCE_KEYS.includes(k))return {ready:false,reason:'Chọn hai thành đang sở hữu và tài nguyên'};
 try{
  const one=convoyQuote(s,{...a,amount:1},TROOPS),from=src.rows.find(x=>x.resource===k),dest=dst.rows.find(x=>x.resource===k),food=src.rows.find(x=>x.resource==='food');
  const incoming=Object.values(s.d08Runtime?.convoys||{}).filter(q=>q.version===3&&q.status==='MOVING'&&!q.pickupPending&&!q.aborted&&!q.intercepted&&!q.recoveryId&&!q.supplyArmyId&&!q.supplyLandId&&q.kind==='resource'&&q.to===a.toCity&&q.resource===k&&convoyCityValid(s,q,q.to,'to')).reduce((n,q)=>n+Math.max(0,Number(q.cargo)||0),0);
  const target=Math.floor(dest.capacity*Math.max(0,Math.min(100,Number(targetPct)||0))/100);
  const amount=convoyPlanAmount(from.excess,dest.current,target,incoming,dest.capacity,one.capacity,k==='food'?one.food:0);
  if(one.food>food.excess)return {ready:false,reason:'Lương hộ tống vượt phần dư sau dự trữ tư vấn',incoming,target,amount:0};
  if(amount<1)return {ready:false,reason:'Không còn nhu cầu/chỗ chứa hoặc nguồn dư phù hợp',incoming,target,amount:0};
  const q=convoyQuote(s,{...a,amount},TROOPS);return {...q,ready:true,target,incoming,amount,sourceReserve:from.reserve};
 }catch(e){return {ready:false,reason:e.message||'Chưa có báo giá hợp lệ'};}
}
export function quoteConvoyDraft(s,a){try{return {...convoyQuote(s,a,TROOPS),ready:true};}catch(e){return {ready:false,reason:e.message||'Lệnh chưa hợp lệ'};}}
// One canonical local market quote for both UI and settlement. No debit or mutation.
export function quoteCityTrade(s,cityId,from,to,amount,now=s.lastTickAt,withMax=false){
 const city=cityId==='capital'?null:s.cities.find(c=>!c.isCapital&&c.id===cityId&&s.world.captures.includes(c.nodeId));
 if(cityId!=='capital'&&!city)return {ready:false,reason:'Không sở hữu thành giao dịch',max:0};
 if(!RESOURCE_KEYS.includes(from)||!RESOURCE_KEYS.includes(to)||from===to)return {ready:false,reason:'Chọn tài nguyên và số lượng hợp lệ',max:0};
 const stock=city?city.resources:s.resources,view=city?{...s,levels:city.buildings||{},cityPlots:city.plots||{},d08Runtime:{...s.d08Runtime,capitalRole:city.role||null}}:s;
 const valid=Number.isSafeInteger(amount)&&amount>=1&&amount<=100000;
 const q=d05TradeQuote(view,from,to,valid?amount:1,now),stored=city?s.d08Runtime?.cityTrade?.[cityId]:s.d08Runtime?.trade;
 const old=stored?.day===q.day?stored:{day:q.day,used:0,extended:false},voucher=!!old.extended||Number(s.gameplay.tradeVouchers)>0,contract=Math.max(0,Math.min(.05,itemBuff(s,'tradeThroughput',now)));
 const baseLimit=Math.floor(q.baseVolume*(1+contract)),limit=Math.floor(q.baseVolume*(1+(voucher?.10:0)+contract)),remaining=Math.max(0,limit-old.used);
 const capacity=city?satelliteCapacity(city,to,s):storageCapacity(s,to),room=Math.max(0,capacity-(stock[to]||0));
 const reason=!valid?'Chọn tài nguyên và số lượng hợp lệ':stock[from]<amount?'Không đủ hàng hóa':!q.baseVolume||old.used+amount>limit?'Thiếu hạn mức giao thương hôm nay':q.received<1||stock[to]+q.received>capacity?'Lô hàng quá nhỏ hoặc kho đích không đủ chỗ':'';
 let max=0;
 if(withMax){let low=0,high=Math.max(0,Math.min(100000,Math.floor(stock[from]||0),remaining));while(low<high){const mid=Math.ceil((low+high)/2);if(d05TradeQuote(view,from,to,mid,now).received<=room)low=mid;else high=mid-1;}max=low&&d05TradeQuote(view,from,to,low,now).received>=1?low:0;}
 return {...q,cityId,amount,valid,used:old.used,extended:!!old.extended,limit,remaining,capacity,room,baseLimit,stockFrom:stock[from]||0,stockTo:stock[to]||0,max,ready:!reason,reason,consumesVoucher:!reason&&!old.extended&&old.used+amount>baseLimit};
}

export function quoteScouting(state,nodeId) {
  const node=WORLD_NODES.find(row=>row.id===nodeId);
  if(!node)return null;
  const type=node.kind==='Dã địa'?'resources':node.kind==='Tiên sơn'?'immortals':'army';
  const technologyId=type==='resources'?'tech-15':type==='immortals'?'tech-14':'tech-17';
  const technologyLevel=state.technologies?.[technologyId]||0;
  const rate=technologyRate(technologyId,0.02);
  const chance=Math.min(0.9,0.5+technologyLevel*rate+(state.levels.watch||0)*0.01+state.fame/20_000);
  const baseCost=Math.max(4,12+node.chapter*3-(state.levels.watch||0));
  return {type,technologyId,chance,cost:Math.max(2,Math.ceil(baseCost)),evidence:technologyLevel?'MIXED':'SIMULATED'};
}

const numericSourceStat = (stats, label) => {
  const value = stats.find(stat => stat.label === label)?.value;
  const match = String(value ?? '').match(/-?\d+(?:[.,]\d+)?/);
  return match ? Math.max(0, Number(match[0].replace(',', '.')) || 0) : 0;
};

// Mobile publishes the base attributes, not this game's duel formula. This
// local rating uses those sourced values with explicit SIMULATED coefficients.
export function heroBaseRating(def) {
  const stats = Array.isArray(def.mobileBaseStats) ? def.mobileBaseStats : [];
  const physical = numericSourceStat(stats, 'Dũng vũ');
  const arcane = numericSourceStat(stats, 'Đạo pháp');
  const strategy = numericSourceStat(stats, 'Mưu lược');
  const vitality = numericSourceStat(stats, 'Thể lực');
  const spirit = numericSourceStat(stats, 'Tinh lực');
  if ([physical, arcane, strategy, vitality, spirit].some(value => value > 0)) {
    return 14 + 3 * Math.log2(1 + physical + arcane + strategy * 0.72)
      + 1.5 * Math.log2(1 + vitality) + Math.log2(1 + spirit);
  }
  return def.attack + def.defense + def.wisdom * 0.72;
}

function mobileItemStat(item,label) {
  const normalize=value=>String(value||'').replace(/[đĐ]/g,'d').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('vi').trim();
  const row=(item.mobileStats||[]).find(entry=>normalize(entry[0])===normalize(label));
  if(!row)return 0;
  let raw=String(row[1]||'').replace(/[^\d.,-]/g,'');
  if(/^-?\d{1,3}(?:\.\d{3})+(?:,\d+)?$/.test(raw))raw=raw.replace(/\./g,'').replace(',','.');
  else raw=raw.replace(',','.');
  const value=Number(raw);
  return Number.isFinite(value)?value:0;
}

function mobileEquipmentRating(item) {
  return (mobileItemStat(item,'Công kích')+mobileItemStat(item,'Phòng thủ'))*0.15
    +mobileItemStat(item,'Vũ lực')*0.3+mobileItemStat(item,'Đạo pháp')*0.3+mobileItemStat(item,'Mưu lược')*0.15;
}

// One first-acquisition gate across paid, vouchers, hunt and event choice.
function heroRecruitBlock(s,heroId){
 if(g03Busy(s,heroId))return 'Đang xuất chinh';
 if(heroCultivating(s,heroId))return 'Đang ở Tiên cảnh';
 if(s.heroes.some(h=>h.id===heroId)&&!s.cities.some(c=>c.id===g03Station(s,heroId)&&(c.isCapital||s.world.captures.includes(c.nodeId))))return 'Đang ở thành đã mất';
 return '';
}
function firstRecruitGate(s,def,profile,now,allowTutorial=false){
 const owned=s.heroes.some(h=>h.id===def?.id),earned=earnedHeroQuote(s,profile,now),p=earned.policy;
 if(!def||!p)return {reason:'Chưa xác minh hồ sơ thần tiên',need:0,mandatory:false};
 if(owned)return {reason:heroRecruitBlock(s,def.id),need:0,mandatory:false};
 if(allowTutorial&&def.id==='hero-02'&&!s.stats?.heroesRecruited&&profile.baseLevel===1)return {reason:'',need:0,mandatory:false};
 const high=Math.max(0,...s.heroes.map(h=>h.highestLevel||h.level||0)),hunt=p.tier?heroHuntQuote(s,def.id,profile,now):null;
 const need=high<p.level?p.level:0;
 return {reason:need?'Cần thần tiên từng đạt cấp '+need:p.tier&&!hunt?.challengeReady?'Phải hoàn thành nhiệm vụ '+p.title+(hunt?.goals?.find(g=>g.count<g.need)?': '+hunt.goals.find(g=>g.count<g.need).label:''):'',need,mandatory:p.tier>0};
}
export function quoteEarnedHero(state,heroId,now=state.lastTickAt){
 const def=HEROES.find(h=>h.id===heroId&&h.mobileSourceId),profile=def&&combat().runtime.index.heroes[String(def.mobileSourceId)],q=earnedHeroQuote(state,profile,now),gate=firstRecruitGate(state,def,profile,now);
 return {...q,available:q.available&&!gate.reason,blockReason:gate.reason,mandatory:gate.mandatory};
}
export function quoteHeroHunt(state,heroId,now=state.lastTickAt){const def=HEROES.find(h=>h.id===heroId&&h.mobileSourceId);return def?heroHuntQuote(state,heroId,combat().runtime.index.heroes[String(def.mobileSourceId)],now):null;}
export function quoteHeroRecruitment(s,hero,now=s.lastTickAt){
 const q=recruitmentQuote(s,hero,HEROES,now),profile=hero?.mobileSourceId?combat().runtime.index.heroes[String(hero.mobileSourceId)]:null;
 const gate=firstRecruitGate(s,hero,profile,now,true);
 return {...q,levelGate:gate.need,mandatory:gate.mandatory,blockReason:gate.reason,available:q.available&&!gate.reason};
}
export function quoteStarterHero(s,heroId,now=s.lastTickAt){
 const def=HEROES.find(h=>h.id===heroId&&h.mobileSourceId),profile=def?combat().runtime.index.heroes[String(def.mobileSourceId)]:null,q=starterHeroGate(s,profile,earnedHeroQuote(s,profile,now)),owned=s.heroes.some(h=>h.id===heroId);
 const gate=firstRecruitGate(s,def,profile,now);
 return {...q,baseLevel:profile?.baseLevel||1,blockReason:gate.reason,mandatory:gate.mandatory,available:q.available&&!gate.reason&&(owned||s.heroes.length<rosterCapacity(s))};
}

// Source-backed summons reuse exactly the same first-acquisition gate.
export function quoteHeroSummon(s,itemId,now=s.lastTickAt){
 const item=ITEMS.find(i=>i.id===itemId),source=item&&heroSummonSource(item.mobileSourceId);
 if(!source)return null;
 const blocked=source.hold||itemHoldReason(item.mobileSourceId)||d08Item(item.mobileSourceId)?.hold;
 const candidates=source.entries.map(x=>({...x,hero:HEROES.find(h=>String(h.mobileSourceId)===x.sourceId)}));
 const record=s.d08Runtime?.heroSummons?.[source.id];
 const selected=candidates.length===1?candidates[0]:candidates.find(x=>x.sourceId===record?.pending);
 const hero=selected?.hero,owned=!!hero&&s.heroes.some(h=>h.id===hero.id);
 const gate=hero?firstRecruitGate(s,hero,combat().runtime.index.heroes[String(hero.mobileSourceId)],now):null;
 const reason=blocked?String(blocked):!candidates.length||candidates.some(x=>!x.hero)?'Chưa xác minh hồ sơ triệu hồi':!s.items.includes(itemId)?'Không có vật phẩm':!s.levels.altar||!s.levels.manor?'Cần Phong Thần Đàn và Tiên Gia Phủ':hero&&!owned&&s.heroes.length>=rosterCapacity(s)?'Tiên Gia Phủ đã đầy':gate?.reason||'';
 return {source,item,candidates,hero,owned,draw:!selected&&candidates.length>1,reason,available:!reason};
}
function settleHeroSummon(s,item,now){
 const q=quoteHeroSummon(s,item.id,now);
 if(!q?.available)throw Error((q?.reason||'Chưa có consumer triệu hồi')+'; vật phẩm chưa bị tiêu hao.');
 const rt=s.d08Runtime??={},ledger=rt.heroSummons??={},rec=ledger[q.source.id]??={count:0};
 if(q.draw){
  // Draw is persisted before admission. Never reroll when a hero is locked or roster is full.
  const serial=Math.max(0,Math.floor(Number(rec.count)||0)),seed=((Number(s.profile?.createdAt)||0)^Math.imul(Number(q.source.id),2654435761)^Math.imul(serial+1,1597334677))>>>0;
  let roll=seededRandom(seed)()*q.candidates.reduce((n,x)=>n+x.weight,0);
  const chosen=q.candidates.find(x=>(roll-=x.weight)<0)||q.candidates.at(-1);
  rec.pending=chosen.sourceId;note(s,'Thần lệnh đã định danh '+chosen.hero.name+'; giữ vật phẩm đến khi đủ điều kiện.');return;
 }
 const h=s.heroes.find(x=>x.id===q.hero.id);
 if(h){normalizeHeroProgress(h);h.shards+=10;}else{
  const profile=combat().runtime.index.heroes[String(q.hero.mobileSourceId)];
  s.heroes.push({id:q.hero.id,level:clamp(profile.baseLevel||1,1,HERO_LEVEL_CAP),xp:0,assigned:false,equipment:{weapon:null,armor:null,artifact:null},skillLevel:1,affinity:0});s.stats.heroesRecruited++;
 }
 s.items.splice(s.items.indexOf(item.id),1);rec.count=Math.max(0,Math.floor(Number(rec.count)||0))+1;delete rec.pending;
 note(s,q.hero.name+(h?' · nhận 10 mảnh':' · đã gia nhập qua Thần lệnh'));
}
export function quoteArtifactEvolution(state,hero,item,branch){
 const index=combat().runtime.index,q=artifactEvolutionQuote(state,hero,item,branch,ITEMS,index);
 const definition=HEROES.find(h=>h.id===hero?.id),profile=index.heroes[String(definition?.mobileSourceId)],artifact=index.artifacts[String(item?.mobileSourceId)],eligible=canEquipArtifact(artifact,profile,{level:hero?.level});
 const reason=!hero||!item?'Chưa chọn pháp bảo':heroRecruitBlock(state,hero.id)||(!eligible.ok?(eligible.reason==='LEVEL'?'Cần thần tiên cấp '+artifact.requiredLevel:eligible.reason==='OCCUPATION'?'Cần nghề '+artifact.occupation:'Chưa xác minh điều kiện trang bị'):d08Item(item.mobileSourceId)?.hold?'Pháp bảo đang bảo lưu':'');
 return {...q,available:q.available&&!reason,reason};
}
export function heroPotentialRevision(hero,state){const {stats,commander}=heroCombatDetails(hero,state);return JSON.stringify([hero.id,hero.level,hero.highestLevel,hero.potential,hero.v2AllocationLedger,hero.equipment,hero.rootBonus,hero.sourceRootBonus,hero.mobileRootBonuses,hero.talentRank,stats,commander.vitality,commander.mana,leadership(hero,HEROES,state,stats).value]);}
export function quotePotentialDraft(state,heroId,draft){const h=state.heroes.find(x=>x.id===heroId);if(!heroV2Active(h)||g03Busy(state,h.id)||heroCultivating(state,h.id))throw Error('Thần tiên đang bận hoặc chưa kích hoạt V2');const snapshot=hero=>{const {stats,commander}=heroCombatDetails(hero,state);return {...stats,leadership:leadership(hero,HEROES,state,stats).value,commandAttack:commander.commandAttack,commandDefense:commander.commandDefense,currentHP:commander.vitality,currentMP:commander.mana};};const revision=heroPotentialRevision(h,state),before=snapshot(h),trial=structuredClone(h);commitPotentialV2(trial,draft);v2ResourceDeficit(trial,before,combat().heroStats(trial,state));return {revision,before,after:snapshot(trial),remaining:potentialAvailable(trial)};}
function applyHeroEvolutionV2(h,kind,q){
 if(kind==='ascend'){normalizeHeroProgress(h);recordHeroLevel(h);sealInheritance(h);h.ascensionCount=q.count+1;h.ascended=true;h.level=1;h.xp=0;}
 else if(kind==='deify'){h.deified=true;h.divineLevel=1;}
 else if(kind==='divine')h.divineLevel++;
 else if(kind==='rebirth'){recordHeroLevel(h);h.rebirths=(h.rebirths||0)+1;h.rootBonus=(h.rootBonus||0)+2;h.level=1;h.xp=0;}
 else throw Error('Không nhận diện tiến hóa');
}
function evolutionSnapshot(h,s){
 const {stats,commander}=heroCombatDetails(h,s),row=heroV2Row(h);
 return {level:h.level,root:effectiveRoot(row,h),potential:potentialAvailable(h),attack:stats.attack,magic:stats.magic,defense:stats.defense,resistance:stats.resistance,speed:stats.speed,maxHp:stats.maxHp,maxMana:stats.maxMana,hp:commander.vitality,mp:commander.mana,leadership:leadership(h,HEROES,s,stats).value,retained:{...h.ascensionRetained}};
}
export function quoteHeroEvolution(s,heroId,kind){
 const h=s.heroes.find(x=>x.id===heroId),q=kind==='ascend'?ascensionQuote(s,h,ITEMS):growthQuote(s,h,kind);
 if(!q.available)return q;
 const before=evolutionSnapshot(h,s),trial=structuredClone(h);applyHeroEvolutionV2(trial,kind,q);v2ResourceDeficit(trial,before,combat().heroStats(trial,s));
 const after=evolutionSnapshot(trial,s);
 return {...q,before,after,revision:JSON.stringify([heroPotentialRevision(h,s),kind,q.gold,q.itemId,q.owned,h.rebirths,h.divineLevel,h.ascensionCount,h.xp])};
}
function recordHeroEvolution(h,kind,q,now){
 (h.v2EvolutionReceipts??=[]).push({serial:(h.v2EvolutionReceipts?.length||0)+1,kind,at:now,gold:q.gold,itemSourceId:q.sourceId??null,before:q.before,after:q.after});
}
// One legal quote for both world and bag paths; no pouch debit and no new Save schema.
export function quoteSourceSpell(s,spellId,heroId,nodeId,now=s.lastTickAt){
 const rule=sourceFirstSpell(spellId),fail=reason=>({ready:false,reason,rule});
 if(!rule||rule.hold)return fail(rule?.hold||'Không có tiên thuật này');
 if(!s.settings?.combatV13)return fail('Chưa mở pháp thuật');
 const h=s.heroes.find(x=>x.id===heroId),idle=heroV2Idle(s,h);if(idle)return fail(idle);
 const c=combat().commander(h,s),dao=c.finalStats.commandDaoPhap;
 if(!Number.isFinite(dao)||dao<rule.dao)return fail('Cần Đạo pháp '+rule.dao+' · hiện '+(Number.isFinite(dao)?Math.floor(dao):'—'));
 if(c.mana<rule.mp)return fail('Cần '+rule.mp+' MP · hiện '+c.mana);
 const item=ITEMS.find(i=>i.type==='vật phẩm'&&String(i.mobileSourceId)===String(rule.id)&&i.fieldProvenance?.mobileSourceId?.sourceTable==='vat-pham');
 if(!item||!itemUseRule(item)||itemHoldReason(item.mobileSourceId)||d08Item(item.mobileSourceId)?.hold)return fail('Vật phẩm chưa có consumer hợp lệ');
 if(s.items.filter(id=>id===item.id).length<=reservedQuestItemCount(s,item.id))return fail('Thiếu phù tiên thuật khả dụng');
 const readyAt=Number(s.gameplay.itemCooldowns?.[String(rule.id)])||0;if(readyAt>now)return {...fail('Hồi chiêu '+formatDuration(readyAt-now)),readyAt};
 const station=g03Station(s,h.id),g=s.gameplay.strategic,sec=Math.floor(now/1000),active=e=>e.expiresAt>sec;
 if(rule.id===4569){
  if(station!=='capital'||(nodeId&&nodeId!=='capital'))return fail('Cấm Ma legacy chỉ có tại kinh đô');
  if(!g.effects.some(e=>Number(e.spellId)===4568&&active(e)))return fail('Kinh đô không có Cấm Ma đang hiệu lực');
  return {ready:true,rule,itemId:item.id,heroId,targetId:'capital',mana:c.mana,dao};
 }
 if(station==='capital'&&cityEffects(s,now).blockMagic)return fail('Kinh đô đang bị Cấm Ma');
 const npc=s.world.g02?.cities?.[nodeId],origin=territorySite(station,s),target=territorySite(nodeId,s);
 if(!npc||!target||!origin||s.world.captures.includes(nodeId)||s.world.treaties.includes(nodeId)||target.chapter>unlockedChapter(s))return fail('Chọn danh thành NPC thù địch đã mở');
 if(g03Target(s,nodeId)||s.world.territoryThreat?.nodeId===nodeId)return fail('Mục tiêu đang giao chiến hoặc có quân lệnh');
 if((g.npc?.[nodeId]?.effects||[]).some(e=>e.key==='peace'&&active(e)))return fail('Mục tiêu đang miễn chiến');
 const distance=Math.max(Math.abs(origin.mapCol-target.mapCol),Math.abs(origin.mapRow-target.mapRow));if(!Number.isFinite(distance)||distance>rule.range)return fail('Ngoài '+rule.range+' ô · khoảng cách '+(Number.isFinite(distance)?distance:'—'));
 const loss=rule.id===4557?Object.fromEntries(Object.entries(npc.army).map(([id,n])=>[id,Math.floor(n*.01)]).filter(([,n])=>n>0)):{};
 if(rule.id===4557&&!Object.keys(loss).length)return fail('Không đủ quân dự bị để giảm 1%');
 if(rule.id===4558&&(g.npc?.[nodeId]?.effects||[]).some(e=>e.sourceFirst===true&&e.spellId===4558&&active(e)))return fail('Trì Hoãn đang có hiệu lực');
 return {ready:true,rule,itemId:item.id,heroId,targetId:nodeId,mana:c.mana,dao,distance,loss};
}
function settleSourceSpell(s,a,now){
 const q=quoteSourceSpell(s,a.spellId,a.heroId,a.nodeId,now);if(!q.ready)throw Error(q.reason+'; phù chưa bị tiêu hao.');
 const g=s.gameplay.strategic,h=s.heroes.find(x=>x.id===q.heroId),sec=Math.floor(now/1000),id=q.rule.id;
 if(id===4569){g.effects=g.effects.filter(e=>!(Number(e.spellId)===4568&&e.expiresAt>sec));}
 else{
  g02BeforeSpell(s,q.targetId);
  const n=g.npc[q.targetId];
  if(id===4557){for(const [k,v] of Object.entries(q.loss))n.troops[k]-=v;g02AfterSpell(s,q.targetId,now);}
  else if(id===4558){n.effects??=[];n.effects.push({spellId:id,kind:'buff',key:'sourceMarchSlow',value:-.05,sourceFirst:true,startedAt:sec,expiresAt:sec+q.rule.hours*3600});}
  else throw Error('Tiên thuật chưa có quyết toán');
 }
 s.items.splice(s.items.indexOf(q.itemId),1);
 if(q.rule.mp){h.combatMana=q.mana-q.rule.mp;h.combatUpdatedAt=now;}
 s.gameplay.itemCooldowns[String(id)]=now+q.rule.cd*3600000;
 g.receipts.push('source-first:'+s.profile.createdAt+':'+(++s.combatSequence)+':'+id+':'+q.targetId);
 note(s,q.rule.name+' · '+q.rule.description+' · đã dùng 1 phù'+(q.rule.mp?' và '+q.rule.mp+' MP':''));
}
export function heroCombatDetails(hero,state){return {stats:combat().heroStats(hero,state),identity:combat().heroIdentity(hero),commander:combat().commander(hero,state)};}
export function heroPower(hero, state) {
  const def = HEROES.find(h => h.id === hero.id);
  if (!def) return 0;
  const gear = Object.values(hero.equipment || {}).filter(Boolean).reduce((sum, id) => {
    const item=ITEMS.find(row=>row.id===id);
    const base=item?.mobileStats?.length?mobileEquipmentRating(item):item?.bonus||0,upgrade=hero.gearEnhancements?.[id];
    return sum+base*(1+(upgrade?.rank||0)*0.08+(upgrade?.gems?.length||0)*0.06+(upgrade?.stars||0)*0.025);
  }, 0);
  const affinity=1+clamp(Number(hero.affinity)||0,0,100)*0.0015;
  const quality=HERO_QUALITY_MULTIPLIERS[def.quality]||1,c=collectionBonus(state),t=titleBonus(state),ht=heroTitleBonus(hero,state.lastTickAt??0);
  return Math.round((heroBaseRating(def) + gear + c.attack+c.magic+c.defense+t.attack+t.magic+t.defense+ht.attack+ht.magic+ht.defense + matrixStats(hero,ITEMS).physical*3 + (hero.divineLevel||0)*12) * quality * (1 + hero.level * 0.14) * (1 + hero.skillLevel * 0.035) * affinity);
}

function awardHeroXp(hero, amount) {
  if(hero.level>=HERO_LEVEL_CAP)return 0;
  hero.xp=Math.max(0,Number(hero.xp)||0)+Math.max(0,Number(amount)||0);
  let levels=0;
  while(hero.level<HERO_LEVEL_CAP){
    const need=experienceForLevel(hero.level);
    if(hero.xp<need)break;
    hero.xp-=need;
    hero.level++;
    recordHeroLevel(hero);
    levels++;
    if(hero.level%4===0)hero.skillLevel=Math.min(10,hero.skillLevel+1);
  }
  if(hero.level>=HERO_LEVEL_CAP)hero.xp=0;
  return levels;
}

function awardHeroAffinity(hero, amount) {
  const before=clamp(Number(hero.affinity)||0,0,100);
  hero.affinity=clamp(before+Math.max(0,Number(amount)||0),0,100);
  return hero.affinity-before;
}

function heroCombatProfile(heroList,state,enemyElement) {
  const rows=heroList.map(save=>({save,data:HEROES.find(def=>def.id===save.id)})).filter(row=>row.data);
  const equippedBonus=(row,slot)=>ITEMS.find(item=>item.id===row.save.equipment?.[slot])?.bonus||0;
  const equipmentStat=(row,slot,label)=>{
    const item=ITEMS.find(entry=>entry.id===row.save.equipment?.[slot]);
    return item?.mobileStats?.length?mobileItemStat(item,label)*0.001:equippedBonus(row,slot)*0.001;
  };
  const sourceArtifacts=rows.map(row=>({row,item:ITEMS.find(item=>item.id===row.save.equipment?.artifact)}))
    .filter(entry=>entry.item?.mobileSourceId&&entry.item.fieldEvidence?.mobileAbilityText)
    .map(({row,item})=>({heroId:row.save.id,item,...parseMobileArtifactEffect(item)}));
  const artifactSum=key=>sourceArtifacts.reduce((sum,entry)=>sum+(entry.modifiers[key]||0),0);
  const artifactAttack=clamp(artifactSum('ownAttack'),-0.5,0.6);
  const artifactDefense=clamp(artifactSum('ownDefense'),-0.5,0.6);
  const artifactEnemyAttackReduction=clamp(artifactSum('enemyAttackReduction'),-0.45,0.45);
  const artifactEnemyDefenseReduction=clamp(artifactSum('enemyDefenseReduction'),-0.45,0.45);
  const artifactOwnTroopBonus=clamp(artifactSum('ownTroopBonus'),-0.4,0.4);
  const artifactEnemyTroopLoss=clamp(artifactSum('enemyTroopLoss'),0,0.45);
  const artifactOwnTroopRecovery=clamp(artifactSum('ownTroopRecovery'),0,0.45);
  const equipmentAttack=rows.reduce((sum,row)=>{const gear=Object.values(row.save.equipment||{}).filter(Boolean).reduce((n,id)=>{const u=row.save.gearEnhancements?.[id];return n+(u?.rank||0)*0.006+(u?.gems?.length||0)*0.012+(u?.stars||0)*0.015;},0);return sum+equipmentStat(row,'weapon','Công kích')+gear;},0);
  const equipmentDefense=rows.reduce((sum,row)=>{const gear=Object.values(row.save.equipment||{}).filter(Boolean).reduce((n,id)=>{const u=row.save.gearEnhancements?.[id];return n+(u?.rank||0)*0.006+(u?.gems?.length||0)*0.012+(u?.stars||0)*0.015;},0);return sum+equipmentStat(row,'armor','Phòng thủ')+gear;},0);
  const artifactSkillBonus=rows.reduce((sum,row)=>sum+equippedBonus(row,'artifact')*0.001,0);
  const has=skill=>rows.filter(row=>row.data.skill===skill).reduce((n,row)=>n+Math.max(1,row.save.skillLevel||1)*(1+clamp(Number(row.save.affinity)||0,0,100)*0.002),0);
  const attack=has('Hỏa Phù Liệt Trận')*0.012+equipmentAttack;
  const defense=has('Huyền Thủy Hộ Thể')*0.012+equipmentDefense;
  const opening=has('Phong Lôi Kích')*0.03;
  const formation=has('Thất Tinh Trợ Chiến')*0.01;
  const averageAffinity=rows.reduce((n,row)=>n+clamp(Number(row.save.affinity)||0,0,100),0)/Math.max(1,rows.length);
  const elementCounts=Object.values(rows.reduce((counts,row)=>{counts[row.data.element]=(counts[row.data.element]||0)+1;return counts;},{}));
  const sameElementPairs=elementCounts.reduce((n,count)=>n+count*(count-1)/2,0);
  const elementResonance=Math.min(0.15,sameElementPairs*averageAffinity/100*0.05);
  const elementCounters={fire:'metal',metal:'wood',wood:'earth',earth:'water',water:'fire'};
  const elementMatchup=clamp(rows.reduce((bonus,row)=>bonus+(elementCounters[row.data.element]===enemyElement?0.025:elementCounters[enemyElement]===row.data.element?-0.025:0),0),-0.075,0.075);
  const affinityBonus=averageAffinity*0.0015;
  const skills=rows.map(row=>{
    const definition=HERO_SKILLS.find(skill=>skill.name===row.data.skill);
    if(!definition)return null;
    const mastery=Math.max(1,row.save.skillLevel||1)*(1+clamp(Number(row.save.affinity)||0,0,100)*0.002);
    const artifactBonus=equippedBonus(row,'artifact');
    return {id:definition.id,name:definition.name,activeName:definition.activeName,active:definition.active,triggerRound:definition.triggerRound,
      coefficient:definition.baseCoefficient+definition.perMastery*mastery+artifactBonus*0.001,mastery,artifactBonus};
  }).filter(Boolean);
  const activePowerBonus=skills.reduce((n,skill)=>n+skill.mastery*0.002+skill.artifactBonus*0.001,0);
  return { names:rows.map(row=>row.data.skill),skills,sourceArtifacts,bonuses:{attack,defense,opening,formation,affinity:affinityBonus,elementResonance,elementMatchup,equipmentAttack,equipmentDefense,artifactSkillBonus,artifactArmyAttack:artifactAttack,artifactArmyDefense:artifactDefense,artifactEnemyAttackReduction,artifactEnemyDefenseReduction,artifactOwnTroopBonus,artifactEnemyTroopLoss,artifactOwnTroopRecovery,activePowerBonus},
    powerMultiplier:1+(attack+defense+opening+formation)*0.35+elementResonance+activePowerBonus };
}

export function armyPower(state, counts = state.army) {
  let total = 0;
  for (const [id, amount] of Object.entries(counts)) {
    const t = TROOPS.find(x => x.id === id);
    if (t) {
      total += amount * (t.attack + t.defense * 0.85 + t.morale * 0.08) * (1 + (state.technologies['tech-10'] || 0) * technologyRate('tech-10'));
    }
  }
  return Math.round(total + state.heroes.filter(h => h.assigned).reduce((sum, h) => sum + heroPower(h, state), 0) * 0.45);
}

export function questProgress(state, quest) {
  if(quest.type==='d07')return d07TaskQuote(state,quest.task).objectives.filter(o=>o.current>=o.goal).length;
  switch (quest.type) {
    case 'chapterField': return Number(state.world.chapterProgress?.[String(quest.chapter)]?.fieldWins)||0;
    case 'upgrade': return highestBuildingLevel(state,quest.target);
    case 'train': return state.stats.troopsTrained;
    case 'recruit': return state.stats.heroesRecruited;
    case 'equip': return state.stats.itemsEquipped;
    case 'win': return state.stats.victories;
    case 'tower': return state.world.towerFloor;
    case 'capture': return state.stats.citiesCaptured;
    case 'buzhou': return state.world.buzhouFloor;
    case 'guild': return state.world.guildLevel;
    case 'power': return armyPower(state);
    case 'boss': return state.stats.bossesDefeated;
    case 'mountain': return state.world.mountainWins.length;
    default: return 0;
  }
}

export function activeQuest(state) {
  for(let i=0;i<D07_CHAPTERS.length;i++){if(!d07ChapterOpen(state,i))break;const ch=D07_CHAPTERS[i];const task=ch.tasks.find(t=>t.required&&!d07TaskQuote(state,t).done)||ch.tasks.find(t=>d07TaskQuote(state,t).done&&!d07TaskQuote(state,t).claimed&&!d07LegacyHold(state));if(task)return {id:task.id,type:'d07',task,title:task.title,chapter:i+1,goal:task.objectives.length,reward:task.reward.resources};}return null;
}

export function unlockedChapter(state) {
  const legacy=clamp(1+Math.floor((Number(state?.world?.storyStage)||0)/3),1,8);
  let d07=1;for(let i=1;i<D07_CHAPTERS.length;i++){if(!d07ChapterOpen(state,i))break;d07=i+1;}
  return Math.max(legacy,d07);
}

// P01 derived read model only: no new reward, clock, wallet or Save state.
export function campaignBossLock(s){
 if(s.world.campaignComplete)return 'Đã hoàn thành trận quyết chiến.';
 if(s.settings.combatV13)return s.stats.victories<20||!d07ChapterOpen(s,7)?'Cần ít nhất 20 trận thắng và mở chương 8 D07 để mở quyết chiến Triều Ca.':'';
 return s.stats.victories<20||s.stats.citiesCaptured<7?'Cần ít nhất 20 trận thắng và 7 danh thành để mở chiến dịch cuối tại Triều Ca.':'';
}
export function pveDispatchLock(s,node,chapter=unlockedChapter(s),now=s.lastTickAt){
 if(!node)return 'Không tìm thấy mục tiêu.';
 if(node.endlessKind){const budget=g01RewardBudget(s,now);if(node.endlessKind==='boss'&&(!budget.boss||budget.pending.ordinary>=100)||node.endlessKind==='buzhou'&&budget.pending.buzhou>=5)return 'Hết lượt thưởng hoặc kho thưởng bảo lưu đầy';}
 return pveLock(s,node,chapter);
}
export function foundationProgression(s,advancedNodes=[]){
 const required=D07_TASKS.filter(t=>t.required),optional=D07_TASKS.filter(t=>!t.required);
 const count=rows=>rows.reduce((out,t)=>{const q=d07TaskQuote(s,t);out.done+=Number(q.done);out.claimed+=Number(q.claimed);return out;},{done:0,claimed:0,total:rows.length});
 const ids=new Set(advancedNodes.filter(n=>n.id?.startsWith('advanced:')).map(n=>Number(n.id.split(':')[1])).filter(Number.isSafeInteger));
 const events=s.d08Runtime?.events||[],bosses=new Set(events.filter(e=>e.event==='advancedBossWon'&&ids.has(e.bossId)).map(e=>e.bossId));
 const floors=new Set(events.filter(e=>e.event==='buzhouFloorWon'&&Number.isInteger(e.floor)&&e.floor>=1&&e.floor<=BUZHOU_FLOORS).map(e=>e.floor));
 const focal=s.heroes.reduce((best,h)=>!best||(h.highestLevel||h.level||0)>(best.highestLevel||best.level||0)?h:best,null);
 return {required:count(required),optional:count(optional),chapter:unlockedChapter(s),bosses:bosses.size,bossTotal:ids.size,buzhou:floors.size,buzhouTotal:BUZHOU_FLOORS,focal:focal?{id:focal.id,current:focal.level,highest:focal.highestLevel||focal.level,skills:Object.values(focal.combatSkills||{}).filter(x=>x.level>0).length}:null};
}
export function quoteGovernorAppointment(s,cityId,heroId=null){
 if(!heroId&&s.d08Runtime?.governors?.[cityId])return {available:true,reason:''};
 if(!governorHall(s,cityId))return {available:false,reason:'Cần Phủ Quan cấp 1 tại thành'};
 if(!heroId)return {available:true,reason:''};
 const h=s.heroes.find(h=>h.id===heroId);
 return governorEligible(s,h,cityId)?{available:true,reason:''}:{available:false,reason:'Thần tiên phải ở đúng thành, nghỉ, không phối quân và chưa quản thành khác'};
}
// Appointment quote is read-only. Settlement and display share actual consumers.
export function quoteGovernorImpact(s,cityId,heroId=null,mode=null){
 const city=s.cities.find(c=>c.id===cityId&&(c.isCapital||s.world.captures.includes(c.nodeId)));
 if(!city)return null;
 const current=s.d08Runtime?.governors?.[cityId]||null;
 if(heroId&&heroId!==current&&!quoteGovernorAppointment(s,cityId,heroId).available)return null;
 if(mode!=null&&(!heroId||!governorModeAllowed(s.heroes.find(h=>h.id===heroId),mode)))return null;
 const measure=x=>{
  const gross=city.isCapital?productionPerHour(x):satelliteProduction(city,x);
  const p=activeGovernorProfile(x,cityId);
  const rates={...gross,tax:cityTaxPerHour(x,cityId)*PLAYER_PRODUCTION_MULTIPLIER,population:cityPopulationGrowthPerHour(x,cityId)};
  const speeds=Object.fromEntries(['construction','research','training'].map(k=>[k,governorQueueFactor(x,cityId,k)]));
  return {rates,speeds,profile:p,taxGrowthBonus:governorBonus(x,cityId),defenseActive:false};
 };
 const withGovernor=(id,selected=null)=>{const governors={...s.d08Runtime?.governors},governorModes={...s.d08Runtime?.governorModes};if(id){governors[cityId]=id;if(selected)governorModes[cityId]={heroId:id,mode:selected};else if(id!==current)delete governorModes[cityId];}else {delete governors[cityId];delete governorModes[cityId];}return {...s,d08Runtime:{...s.d08Runtime,governors,governorModes}};};
 return {cityId,heroId,current,before:measure(s),after:measure(withGovernor(heroId,mode)),vacant:measure(withGovernor(null))};
}
// GOV-R3 single-governor adapter. Explicit opt-in to the existing physical
// named-city garrison only. Multi-commander, mixed groups, walls and capital
// attacks are not authorized by this adapter.
export function quoteGovernorDefense(s,cityId){
 const h=activeGovernorHero(s,cityId),p=activeGovernorProfile(s,cityId),site=territorySite(cityId,s),r=s.world?.territory?.[cityId],stored=s.d08Runtime?.governorDefense?.[cityId];
 const armed=!!stored&&stored.heroId===h?.id&&stored.ownerVersion===(r?.ownerVersion||0);
 const fail=reason=>({available:false,armed,reason,heroId:h?.id||null,siteCap:site?.kind==='Danh thành'?1000+1000*site.level:0});
 if(!s.settings?.combatV13||!site||site.kind!=='Danh thành'||!site.mobileCityId||!r?.owned||r.withdrawing||!s.world.captures.includes(cityId))return fail('Chỉ áp dụng danh thành đã chiếm và chưa bàn giao.');
 if(!h)return fail('Cần Thành chủ hợp lệ tại thành.');
 if(!p)return fail('Chưa có hồ sơ quản trị GOV-R3.');
 if(h.combatVitality===0)return fail('Thành chủ hết thể lực.');
 const entries=Object.entries(r.garrison||{}).filter(([,n])=>n>0),siteCap=1000+1000*site.level;
 if(entries.length!==1)return fail(entries.length?'Thủ quân phải đồng nhất một binh chủng; đội nhiều nhóm chưa kích hoạt.':'Chưa có quân đồn trú thực tế.');
 const [id,count]=entries[0],troop=TROOPS.find(t=>t.id===id),row=d08Troop(troop?.mobileSourceId);
 if(!troop||!Number.isSafeInteger(row?.population)||row.population<1||!Number.isSafeInteger(count)||count<1)return fail('Thiếu dữ liệu binh chủng hợp lệ.');
 const detail=heroCombatDetails(h,s),stats={...detail.stats,commandCapacityBonus:0};
 const H=leadership(h,HEROES,s,stats).value,weight=count*row.population,guard=p.mode==='guard'?.15*p.q*p.affinity:0;
 const facts={armed,heroId:h.id,unitId:id,count,weight,siteCap,H,maxCount:Math.floor(Math.min(H,siteCap)/row.population),guard,commander:detail.commander};
 if(weight>siteCap||weight>H)return {...facts,available:false,reason:'Quân đồn trú vượt giới hạn thống suất hoặc sức chứa danh thành.'};
 if(detail.commander.vitality<=0)return {...facts,available:false,reason:'Thành chủ hết thể lực.'};
 return {...facts,available:true,reason:''};
}
// GOV-R3 explicit allocation of the existing physical garrison only.
export function quoteDefenseRoster(s,cityId,groups=null){
 const site=territorySite(cityId,s),r=s.world?.territory?.[cityId],gov=activeGovernorHero(s,cityId),p=activeGovernorProfile(s,cityId),stored=s.d08Runtime?.governorDefense?.[cityId];
 const cap=site?.kind==='Danh thành'?1000+1000*site.level:0,slots=deploymentCapacity(s),troops=Object.entries(r?.garrison||{}).filter(([,n])=>n>0).map(([id,count])=>({id,count,pop:d08Troop(TROOPS.find(t=>t.id===id)?.mobileSourceId)?.population}));
 const weight=troops.reduce((n,t)=>n+t.count*(t.pop||0),0),local=s.cities.find(c=>c.id===cityId),owned=!!(s.settings?.combatV13&&site?.kind==='Danh thành'&&site.mobileCityId&&r?.owned&&!r.withdrawing&&s.world.captures.includes(cityId));
 const candidates=owned&&gov&&p?s.heroes.filter(h=>h.id===gov.id||governorEligible(s,h,cityId)).filter(h=>h.combatVitality!==0).map(h=>{const d=heroCombatDetails(h,s);return {heroId:h.id,H:leadership(h,HEROES,s,{...d.stats,commandCapacityBonus:0}).value,commander:d.commander,guard:h.id===gov.id&&p.mode==='guard'?.15*p.q*p.affinity:0};}).filter(h=>h.commander.vitality>0):[];
 const raw=groups??stored?.groups??[],armed=!!stored?.groups&&stored.heroId===gov?.id&&stored.ownerVersion===(r?.ownerVersion||0);
 const base={cityId,owned,heroId:gov?.id||null,cap,slots,weight,troops,candidates,groups:raw,armed,reserve:local?.army||{},wounded:(s.d08Runtime?.satelliteWounds?.[cityId]||[]).reduce((n,b)=>n+(b.count||0),0)},fail=reason=>({...base,available:false,reason});
 if(!owned||!gov||!p)return fail('Cần danh thành sở hữu và Thành chủ hợp lệ tại chỗ.');
 if(!troops.length||troops.some(t=>!Number.isSafeInteger(t.count)||!Number.isSafeInteger(t.pop)||t.pop<=0)||weight>cap)return fail('Thủ quân trống, thiếu dữ liệu hoặc vượt sức chứa thành.');
 if(!Array.isArray(raw)||raw.length<1||raw.length>slots)return fail('Chọn 1–'+slots+' chỉ huy, gồm Thành chủ.');
 const seen=new Set(),totals={},rows=[],copies=new Set();
 for(const g of raw){const c=candidates.find(h=>h.heroId===g?.heroId),t=troops.find(t=>t.id===g?.unitId);
 if(!c||seen.has(g.heroId)||!t||!Number.isSafeInteger(g.count)||g.count<=0||g.count*t.pop>c.H)return fail('Chỉ huy trùng, không đủ điều kiện, sai binh chủng hoặc vượt thống suất.');
 seen.add(g.heroId);totals[t.id]=(totals[t.id]||0)+g.count;
 for(const id of c.commander.equippedArtifactIds){const key=c.commander.artifactCopyIds?.[id]||'legacy:'+id;if(copies.has(key))return fail('Pháp bảo dùng trùng giữa các chỉ huy.');copies.add(key);}
 rows.push({...g,...c,weight:g.count*t.pop});}
 if(!seen.has(gov.id))return fail('Thành chủ phải chỉ huy một đạo.');
 if(troops.some(t=>totals[t.id]!==t.count))return fail('Phân bổ đúng toàn bộ quân đồn trú. Xác nhận lại sau tăng viện hoặc thu quân.');
 return {...base,available:true,reason:'',rows};
}
function settleMultiGovernorDefense(s,input,legacy){
 const q=quoteDefenseRoster(s,input.site.id);if(!q.armed||!q.available)return legacy(input);
 if(s.combatReceipts.includes(input.battleId))throw Error('GOV_DEFENSE_ALREADY_SETTLED');
 if(q.troops.some(t=>input.sent[t.id]!==t.count)||Object.keys(input.sent).length!==q.troops.length)throw Error('GOV_DEFENSE_GARRISON_CHANGED');
 const rt=combat().runtime,npc=Object.values(rt.index.heroes)[0],stacks=q.troops.map(({id,count})=>({id,count})),[first,...rest]=q.rows.map(g=>g.commander);
 const own={...first,reserves:rest,stacks,squadStacks:q.rows.map(g=>[{id:g.unitId,count:g.count}]),armyAttack:-.3*input.shortage,armyDefense:0,stance:'balanced',commanderMode:'deplete'};
 const enemy={heroId:npc.id,level:Math.max(1,npc.baseLevel||1),mana:0,maxMana:0,vitality:100,maxVitality:100,commandAttack:0,commandDefense:0,equippedArtifactIds:[],stacks:input.enemy,squadStacks:[input.enemy]};
 const govDefense={guard:Object.fromEntries(q.rows.map(g=>[g.heroId,g.guard])),shortage:.3*input.shortage};
 const battle=rt.army({battleId:input.battleId,seed:input.seed,sides:[own,enemy],policy:{...PRODUCT_POLICY,defenderSide:0,govDefense}});
 const st=battle.settlement[0],finals=battle.commanders?.[0],squads=battle.sides[0].squads;
 if(!finals||!squads||finals.length!==q.rows.length)throw Error('GOV_DEFENSE_COMMANDER_MISSING');
 for(const t of stacks)if((st.remaining[t.id]||0)+(st.wounded[t.id]||0)+(st.dead[t.id]||0)!==t.count)throw Error('GOV_DEFENSE_CASUALTY_MISMATCH');
 const receipts=q.rows.map(g=>{const c=finals.find(x=>x.instanceId===g.heroId),sq=squads.find(x=>x.instanceId===g.heroId);if(!c||!sq||sq.stacks.some(t=>t.id!==g.unitId)||sq.troops>g.count)throw Error('GOV_DEFENSE_SQUAD_MISMATCH');return {heroId:g.heroId,unitId:g.unitId,count:g.count,remaining:sq.troops,weight:g.weight,H:g.H,guard:g.guard,artifactIds:g.commander.equippedArtifactIds,initialMana:g.commander.mana,finalMana:c.mana,initialVitality:g.commander.vitality,finalVitality:c.vitality};});
 for(const t of stacks)if(receipts.filter(g=>g.unitId===t.id).reduce((n,g)=>n+g.remaining,0)!==(st.remaining[t.id]||0))throw Error('GOV_DEFENSE_SQUAD_CONSERVATION');
 const intents=(battle.settlementIntents||[]).filter(e=>e.targetSide===0).map(e=>{const c=finals.find(c=>c.heroId===e.heroId);if(!c||!['loyalty','durability'].includes(e.kind))throw Error('GOV_DEFENSE_UNMAPPED_INTENT');return {...e,id:c.instanceId};});
 for(const g of receipts){const h=s.heroes.find(h=>h.id===g.heroId);h.combatMana=g.finalMana;h.combatVitality=g.finalVitality;h.combatUpdatedAt=input.at;}
 for(const e of intents){const h=s.heroes.find(h=>h.id===e.id);if(e.kind==='loyalty')h.combatLoyalty=clamp((h.combatLoyalty??100)+e.amount,0,100);else {h.combatDurability={...(h.combatDurability||{})};for(const id of Object.values(h.equipment||{}))if(id&&ITEMS.find(i=>i.id===id)?.type!=='pháp bảo')h.combatDurability[id]=clamp((h.combatDurability[id]??100)+e.amount,0,100);}}
 recordArtifactMastery(s,battle,ITEMS);s.combatReceipts.push(input.battleId);
 const remain=receipts.filter(g=>g.remaining>0).map(g=>({heroId:g.heroId,unitId:g.unitId,count:g.remaining}));
 if(remain.some(g=>g.heroId===q.heroId))s.d08Runtime.governorDefense[q.cityId].groups=remain;else delete s.d08Runtime.governorDefense[q.cityId];
 battle.governorDefense={heroId:q.heroId,groups:receipts,count:stacks.reduce((n,t)=>n+t.count,0),weight:q.weight,siteCap:q.cap,shortage:input.shortage};
 return battle;
}
function normalizeGovernorDefense(s){
 const out={};for(const [id,v] of Object.entries(s.d08Runtime?.governorDefense||{})){
 const r=s.world?.territory?.[id],h=activeGovernorHero(s,id);
 if(v&&h?.id===v.heroId&&r?.owned&&!r.withdrawing&&(r.ownerVersion||0)===v.ownerVersion&&s.world.captures.includes(id))out[id]={heroId:v.heroId,ownerVersion:v.ownerVersion,...(Array.isArray(v.groups)?{groups:v.groups.slice(0,6).map(g=>({heroId:g?.heroId,unitId:g?.unitId,count:g?.count}))}:{})};
 }
 s.d08Runtime.governorDefense=out;
}
// Called only from territoryThreatTick, never the shared NPC/convoy callback.
// Legacy resolver remains untouched if no valid explicitly assigned commander.
function resolveGovernorTerritoryDefense(s,input,legacy){
 if(Array.isArray(s.d08Runtime?.governorDefense?.[input.site.id]?.groups))return settleMultiGovernorDefense(s,input,legacy);
 const q=quoteGovernorDefense(s,input.site.id);
 if(!q.armed||!q.available)return legacy(input);
 if(Object.keys(input.sent).length!==1||input.sent[q.unitId]!==q.count)throw Error('GOV_DEFENSE_GARRISON_CHANGED');
 if(s.combatReceipts.includes(input.battleId))throw Error('GOV_DEFENSE_ALREADY_SETTLED');
 const rt=combat().runtime,c=q.commander,npc=Object.values(rt.index.heroes)[0];
 const own={...c,stacks:[{id:q.unitId,count:q.count}],armyAttack:-.3*input.shortage,armyDefense:q.guard-.3*input.shortage,stance:'balanced'};
 const enemy={heroId:npc.id,level:Math.max(1,npc.baseLevel||1),mana:0,maxMana:0,vitality:100,maxVitality:100,commandAttack:0,commandDefense:0,equippedArtifactIds:[],stacks:input.enemy};
 const battle=rt.army({battleId:input.battleId,seed:input.seed,sides:[own,enemy],policy:{...PRODUCT_POLICY,defenderSide:0}});
 const st=battle.settlement[0];if((st.remaining[q.unitId]||0)+(st.wounded[q.unitId]||0)+(st.dead[q.unitId]||0)!==q.count)throw Error('GOV_DEFENSE_CASUALTY_MISMATCH');
 const final=battle.commanders?.[0]?.find(x=>x.instanceId===q.heroId),h=s.heroes.find(x=>x.id===q.heroId);
 if(!final||!h)throw Error('GOV_DEFENSE_COMMANDER_MISSING');
 // Same HP/MP, artifact mastery and exact settlement intents as native march;
 // no field loot, XP, fame, capture, or reserve deposit invented for defense.
 for(const e of battle.settlementIntents||[])if(e.targetSide===0&&(!['loyalty','durability'].includes(e.kind)||e.heroId!==final.heroId))throw Error('GOV_DEFENSE_UNMAPPED_INTENT');
 h.combatMana=final.mana;h.combatVitality=final.vitality;h.combatUpdatedAt=input.at;
 for(const e of battle.settlementIntents||[])if(e.targetSide===0){
 if(e.kind==='loyalty')h.combatLoyalty=clamp((h.combatLoyalty??100)+e.amount,0,100);
 else {h.combatDurability={...(h.combatDurability||{})};for(const id of Object.values(h.equipment||{}))if(id&&ITEMS.find(i=>i.id===id)?.type!=='pháp bảo')h.combatDurability[id]=clamp((h.combatDurability[id]??100)+e.amount,0,100);}
 }
 recordArtifactMastery(s,battle,ITEMS);s.combatReceipts.push(input.battleId);
 battle.governorDefense={heroId:q.heroId,unitId:q.unitId,count:q.count,weight:q.weight,H:q.H,siteCap:q.siteCap,guard:q.guard,shortage:input.shortage,artifactIds:c.equippedArtifactIds,initialMana:c.mana,finalMana:final.mana,initialVitality:c.vitality,finalVitality:final.vitality};
 return battle;
}

// P01 conservative goal suggestions. Only a verified pending receipt path or an actual
// legal quote is promoted. Unknown world targets remain in the complete task list.
export function foundationQuestPlan(s,q,cycle,now=s.lastTickAt){
 if(!q||q.claimed||q.blocked)return null;
 if(q.ready)return {rank:0,label:'Đủ điều kiện nhận hoặc bảo lưu thưởng'};
 const o=q.objective,need=Math.max(1,q.need-q.count),day=Math.floor(now/86400000),week=Math.floor((day+3)/7),end=cycle==='UTC_DAY'?(day+1)*86400000:((week+1)*7-3)*86400000;
 const owned=c=>c.isCapital||s.world.captures.includes(c.nodeId),ownedId=id=>id==='capital'||s.cities.some(c=>c.id===id&&owned(c));
 const pending=(label,objective={...o})=>({rank:1,label,objective}),start=(label,objective)=>({rank:2,label,objective:{...o,...objective}});
 const due=j=>j&&Number.isFinite(j.finishAt)&&j.finishAt>=now&&j.finishAt<end;
 if(o.event==='developmentCompleted'){
  const jobs=[...allConstructionQueues(s).map(x=>x.queue),s.queues.research].filter(j=>due(j)&&ownedId(j.cityId||'capital'));
  if(jobs.length>=need)return pending('Đã có đủ lệnh đang thực hiện trong kỳ');
  return null;
 }
 if(o.event==='trainingCompleted'){
  const jobs=[...allTrainingQueues(s),...s.cities.filter(c=>!c.isCapital&&owned(c)).flatMap(c=>Object.values(c.trainingJobs||{}))].filter(due);
  const remaining=need-jobs.reduce((n,j)=>n+(j.count||0),0);
  if(remaining<=0)return pending('Đã đặt đủ lệnh luyện quân trong kỳ');
  if(remaining>500)return null;
  const t=TROOPS.find(t=>String(t.mobileSourceId)==='1000'),quote=t&&quoteTrainingOrder(s,t.id,remaining,null,now);
  if(quote?.ready&&quote.count===remaining&&now+quote.durationMs<end)return start('Có báo giá luyện '+remaining+' quân tại thành chính',{unitId:t.id,need:remaining,current:0,siteId:quote.siteId});
  return null;
 }
 if(o.event==='cultivationCompleted'){
  const rooms=Object.entries(s.d08Runtime?.heroProgressionR2?.rooms||{}).filter(([id,j])=>due(j)&&s.heroes.some(h=>h.id===id));
  const seen=new Set(o.distinctDays?(s.d08Runtime?.events||[]).filter(e=>e.event==='cultivationCompleted'&&Number.isFinite(e.at)&&Math.floor((Math.floor(e.at/86400000)+3)/7)===week).map(e=>Math.floor(e.at/86400000)):[]);
  let left=need;for(const [,j] of rooms){const d=Math.floor(j.finishAt/86400000);if(!o.distinctDays||!seen.has(d)){left--;seen.add(d);}}
  if(left<=0)return pending('Tiên cảnh đang có phiên đủ điều kiện',{...o,heroId:rooms[0]?.[0]});
  if(left!==1)return null;
  for(const h of s.heroes){const quote=quoteHeroCultivation(s,h.id,2,now),d=Math.floor(quote.finishAt/86400000);if(quote.available&&quote.finishAt<end&&(!o.distinctDays||!seen.has(d)))return start('Có suất Tiên cảnh 2 giờ',{heroId:h.id});}
  return null;
 }
 if(o.event==='marketTradeSettled'&&need<=100000){
  for(const id of ['capital',...s.cities.filter(c=>!c.isCapital&&owned(c)).map(c=>c.id)])for(const from of RESOURCE_KEYS)for(const to of RESOURCE_KEYS){
   if(from!==to&&quoteCityTrade(s,id,from,to,need,now).ready)return start('Có giao dịch hợp lệ · '+(id==='capital'?'thành chính':s.cities.find(c=>c.id===id)?.name||id),{cityId:id,from,to,amount:need});
  }
 }
 if(o.event==='allianceContributionSettled'&&s.world.guildLevel){
  const amount=o.distinctOrders?1:need;
  if((!o.distinctOrders||need===1)&&amount<=100000&&s.resources.gold>=amount)return start('Có đủ vàng đóng góp',{amount});
 }
 if(o.event==='towerFloorWon'){
  const entry=towerEntry(s,now);
  if(TOWER_FLOORS-(s.world.towerFloor||0)>=need&&need===1&&towerDefaultParty(s).length&&(!s.settings.combatV13||entry.unlocked))return start('Có lượt khiêu chiến tầng mới; chưa bảo đảm thắng',{});
 }
 if(o.event==='convoyDelivered'){
  const orders=Object.values(s.d08Runtime?.convoys||{}).filter(j=>j.status==='MOVING'&&j.arriveAt>=now&&j.arriveAt<end&&!j.deliveryReceipt&&!j.pickupPending&&j.kind==='resource'&&j.cargo>0&&ownedId(j.to));
  if(orders.length>=need)return pending('Có hàng đang đến; giao thành công mới tính');
 }
 return null;
}

function costFor(baseCost, nextLevel) {
  return Object.fromEntries(Object.entries(baseCost).map(([key, value]) => [key, Math.max(0, Math.ceil(value * Math.pow(nextLevel, 1.35) * 0.42))]));
}

function progressionCost(catalogLevels, baseCost, level) {
  const row = catalogLevels?.find(item => Number(item.level) === Number(level));
  return row?.cost ? { ...row.cost } : costFor(baseCost, level);
}

function technologyRate(technologyId, fallback = 0.012) {
  const firstLevel=TECHNOLOGIES.find(row=>row.id===technologyId)?.mobileLevelCosts?.find(row=>Number(row.level)===1);
  return mobileEffectRate(firstLevel?.effect,fallback);
}

function evaluateBuildingRequirements(state, text) {
  const raw=String(text??'').trim();
  if(!raw)return {status:'UNKNOWN',unmet:[],unknown:[]};
  if(raw==='—'||raw==='-')return {status:'NO_REQUIREMENTS',unmet:[],unknown:[]};
  const sourceRows=MOBILE_SOURCE_DATABASE.categories?.['cong-trinh']||[];
  const unmet=[],unknown=[];
  for(const term of raw.split(/\s*[·,]\s*/).map(value=>value.trim()).filter(Boolean)){
    const population=term.match(/^Dân số\s+([\d.,]+)$/i);
    if(population){const need=Number(population[1].replace(/\./g,'').replace(',','.'));if(Number(state.population||0)<need)unmet.push(term);continue;}
    const official=term.match(/^Quan chức\s+(\d+)$/i);
    if(official){if(Number(state.gameplay?.official||0)<Number(official[1]))unmet.push(term);continue;}
    const blueprint=term.match(/^Bản Vẽ Xây Dựng\s*[×x]\s*(\d+)$/i);
    if(blueprint){const item=ITEMS.find(row=>row.mobileSourceId==='4906');if(!item||state.items.filter(id=>id===item.id).length<Number(blueprint[1]))unmet.push(term);continue;}
    const levelRequirement=term.match(/^(.+?)\s+(\d+)$/);
    if(!levelRequirement){unknown.push(term);continue;}
    const [,name,rawLevel]=levelRequirement;
    const source=sourceRows.find(row=>String(row.name||'').trim()===name.trim());
    const building=source&&BUILDINGS.find(row=>String(row.mobileSourceId||'')===String(source.id));
    if(!building||(!state.settings?.combatV13&&['government','housing','hostel','workshop','skirmisher','stable'].includes(building.id))){unknown.push(term);continue;}
    if(highestBuildingLevel(state,building.id)<Number(rawLevel))unmet.push(term);
  }
  return {status:unmet.length?'LOCKED':unknown.length?'PARTIAL_UNKNOWN':'SATISFIED',unmet,unknown};
}

export function quoteBuilding(state, buildingId, currentLevel=undefined) {
 const b=BUILDINGS.find(x=>x.id===buildingId);if(!b)return null;
 const current=currentLevel??state.levels[b.id]??0,level=current+1;
 const row=d08Level('building',b.id,level),maxed=!row||level>b.maxLevel;
 const req=row?d08Requirements(state,row,current,ITEMS):{unmet:[],requiredItems:[],status:'LOCKED'};
 const retiredNew=isRetiredOuterProfile(b.id)&&currentLevel===undefined&&!current;
 const landLocked=currentLevel===undefined&&level===1&&b.id!=='citadel'&&b.id!=='wall'&&!cityPrimarySite(state,b.id);
 return {level,cost:row?buildingPolicyCost(state,row.cost):{},seconds:(row?.seconds||0)/governorQueueFactor(state,'capital','construction'),maxed,locked:maxed||req.status==='LOCKED'||landLocked||retiredNew,cityLocked:false,landLocked,maxLevelEvidence:'D08_FINAL',sourceMaxLevel:b.sourceMaxLevel??null,costEvidence:'D08_FINAL',requirementText:[...req.unmet,...req.requiredItems.map(x=>'Bản Vẽ Xây Dựng × '+x.count)].join(' · '),requirementStatus:req.status,unmetRequirements:req.unmet,unknownRequirements:[],requiredItems:req.requiredItems};
}

// Native quote-derived support, no changes to the actual cost or storage rule.
export function constructionSupport(s,q){
 if(!q||q.maxed||!q.cost)return null;
 const shortage=Object.entries(q.cost).filter(([k,v])=>v>storageCapacity(s,k));
 for(const [k,v] of shortage){const id=k==='food'?'granary':'storehouse',sq=quoteBuilding(s,id);
  if(sq&&!sq.maxed&&!sq.locked&&Object.entries(sq.cost).every(([r,n])=>n<=storageCapacity(s,r)))return {id,resource:k,required:v,capacity:storageCapacity(s,k),reason:'Cần sức chứa '+formatNumber(v)+' '+({food:'lương',timber:'gỗ',stone:'đá',iron:'sắt',gold:'vàng'}[k]||k)+'; hiện có '+formatNumber(storageCapacity(s,k))+'. Nâng kho trước.'};}
 if(shortage.length){const [k,v]=shortage[0],rq=quoteResearch(s,'tech-06');if(rq&&!rq.maxed&&rq.requirementSatisfied)return {kind:'technology',id:'tech-06',resource:k,required:v,capacity:storageCapacity(s,k),reason:'Sức chứa chưa đủ. Nghiên cứu khoa kỹ sức chứa trước.'};}
 return null;
}
// 90023: one shared 15-minute interval after an appeasement action.
// Existing offline costs/morale amounts are retained, not claimed as exact legacy.
// 10005 establishes +/-500 population but no chance; never silently substitute fame.
export function civicActionQuote(s,action,now=s.lastTickAt){
 const cap=capitalPopulationCapacity(s),remaining=Math.max(0,(Number(s.gameplay?.civicReadyAt)||0)-now),morale=Math.max(0,100-s.morale);
 const specs={bless:{cost:{gold:30},moraleDelta:Math.min(5,morale),shared:true,label:'Cầu phúc'},relieveLabor:{cost:{food:100,gold:50},moraleDelta:Math.min(1,morale),shared:true,label:'Cứu tế'},settlePopulation:{cost:{food:100,gold:50},populationDelta:Math.max(0,Math.min(10,cap-s.population)),shared:true,label:'Thêm dân'},sacrifice:{cost:{},hold:'Nguồn ghi thành công +500 dân, thất bại -500 dân; chưa xác minh xác suất. Tạm khóa, không thu phí.',label:'Tế tự'},disciplineLabor:{cost:{},hold:'Chưa xác minh lợi ích; không thu vàng để giảm dân tâm.',label:'Kỷ luật'},collectLaborTaxes:{cost:{},gold:100+Math.floor(s.population*.02),moraleDelta:-2,label:'Trưng thu (1/ngày)'}};
 const q=specs[action];if(!q)return null;
 let reason=q.hold||(q.shared&&remaining?'Chờ '+formatDuration(remaining):'');
 if(!reason){if(action==='settlePopulation'&&!q.populationDelta)reason='Dân số đã đạt sức chứa';else if(['bless','relieveLabor'].includes(action)&&!q.moraleDelta)reason='Dân tâm đã tối đa';else if(action==='collectLaborTaxes'){if(s.gameplay?.worldDays?.laborTax===Math.floor(now/86400000))reason='Đã trưng thu hôm nay';else if(s.morale<2)reason='Dân tâm quá thấp';else if(s.resources.gold+q.gold>storageCapacity(s,'gold'))reason='Kho vàng chưa đủ chỗ';}if(!reason&&!canAfford(s,q.cost))reason='Thiếu tài nguyên';}
 return {...q,remaining:q.shared?remaining:0,available:!reason,reason};
}
function settleCivicAction(s,action,now){
 const q=civicActionQuote(s,action,now);if(!q?.available)throw Error(q?.reason||'Lệnh an dân không hợp lệ');
 debit(s,q.cost);
 if(q.populationDelta)s.population+=q.populationDelta;
 if(q.moraleDelta)s.morale=clamp(s.morale+q.moraleDelta,0,100);
 if(q.gold){creditReward(s,{gold:q.gold});s.gameplay.worldDays.laborTax=Math.floor(now/86400000);}
 if(q.shared)s.gameplay.civicReadyAt=now+900000;
 note(s,q.label+(q.populationDelta?' · +'+formatNumber(q.populationDelta)+' dân':'')+(q.moraleDelta?' · dân tâm '+(q.moraleDelta>0?'+':'')+formatNumber(q.moraleDelta):'')+(q.gold?' · +'+formatNumber(q.gold)+' vàng':''));
}

export function quoteCityUpgrade(state, cityId) {
  const city=(state.cities||[]).find(row=>row.id===cityId&&!row.isCapital);
  if(!city)return null;
  const level=city.level+1;
  const row=d08Level('building','citadel',level);const cost=buildingPolicyCost(state,row?.cost||{},false);
  const req=row?d08Requirements({...state,levels:{citadel:city.level},cityPlots:{},population:city.population},row,city.level,ITEMS):{status:'LOCKED',requiredItems:[],unmet:[]};
  const locked=!state.world.captures.includes(city.nodeId)||state.levels.citadel<level||req.status==='LOCKED';
  return {level,cost,seconds:(row?.seconds||0)/governorQueueFactor(state,cityId,'construction'),maxed:!row,locked,requiredItems:req.requiredItems,unmetRequirements:req.unmet,available:!locked&&Object.entries(cost).every(([k,v])=>(city.resources?.[k]||0)>=v)};
}

function evaluateTrainingRequirements(state, troop,siteId=null) {
  const level=id=>id==='barracks'&&siteId?(trainingSites(state).find(s=>s.id===siteId)?.level||0):highestBuildingLevel(state,id);
  const unmet = [];
  const unknown = [];
  let simulatedBridge=false;
  const buildings = troop.trainingRequirements?.buildings || [];
  const technologies = troop.trainingRequirements?.technologies || [];
  if (!troop.trainingRequirements) {
    const barracksLevel = level('barracks');
    if (barracksLevel < 1) unmet.push('Thần Binh Doanh cấp 1');
    const citadelLevel = Number(state.levels.citadel) || 0;
    if (citadelLevel < troop.unlockCity) unmet.push(`Tử Vi Thành cấp ${troop.unlockCity} · SIMULATED`);
    return { status: 'SIMULATED', unmet, unknown, locked: unmet.length > 0 };
  }
  for (const requirement of buildings) {
    const building = BUILDINGS.find(row => row.id === requirement.runtimeBuildingId);
    if (!building) {
      unknown.push(`${requirement.sourceName} cấp ${requirement.level} · UNKNOWN`);
      continue;
    }
    if (level(building.id) < requirement.level) {
      unmet.push(`${building.name} cấp ${requirement.level}`);
    }
  }
  for (const requirement of technologies) {
    const technology = TECHNOLOGIES.find(row => row.id === requirement.runtimeTechnologyId);
    if (!technology) {
      unknown.push(`${requirement.sourceName} cấp ${requirement.level} · UNKNOWN`);
      continue;
    }
    if ((Number(state.technologies[technology.id]) || 0) < requirement.level) {
      unmet.push(`${technology.name} cấp ${requirement.level}`);
    }
  }
  if (!buildings.some(row => row.runtimeBuildingId === 'barracks')
      && (level('barracks')) < 1) {
    unmet.push('Thần Binh Doanh cấp 1 · SIMULATED');
  }
  for (const requirement of troop.trainingRequirements.unknown || []) {
    const alias={WorkShop:'workshop',Workshop:'workshop'}[requirement.sourceName];
    const building=alias&&BUILDINGS.find(row=>row.id===alias);
    if(building){simulatedBridge=true;if(level(building.id)<requirement.level)unmet.push(`${building.name} cấp ${requirement.level} · SIMULATED_CROSS_VERSION_BRIDGE`);}
    else unknown.push(`${requirement.sourceName} cấp ${requirement.level} · UNKNOWN`);
  }
  return {
    status: unknown.length ? 'PARTIAL_UNKNOWN' : simulatedBridge?'MIXED_SIMULATED_CROSS_VERSION':troop.trainingRequirementEvidence || 'VERIFIED_LEGACY',
    unmet,
    unknown,
    locked: unmet.length > 0
  };
}

export function quoteTraining(state,troopId,count=1,siteId=null){
 const t=TROOPS.find(x=>x.id===troopId);if(!t)return null;
 count=clamp(Math.floor(Number(count)||1),1,500);
 const row=d08Troop(t.mobileSourceId),unmet=[];
 if(!row)return {count,cost:{},seconds:0,locked:true,unmetRequirements:['Không có ID D08'],unknownRequirements:[],timeEvidence:'HOLD',costEvidence:'HOLD'};
 const req=row.requirements;
 for(const g of req.buildings){const lv=g.id==='barracks'&&siteId?trainingSites(state).find(s=>s.id===siteId)?.level||0:highestBuildingLevel(state,g.id);if(lv<g.need)unmet.push(g.id+' cấp '+g.need);}
 for(const g of req.tech)if((state.technologies[g.id]||0)<g.need)unmet.push(g.id+' cấp '+g.need);
 if(req.faction){const owned=(state.world.captures||[]).map(id=>String(WORLD_NODES.find(n=>n.id===id)?.mobileCityId||''));if(!req.faction.ownedAnyNamedCityIds.some(id=>owned.includes(id)))unmet.push('Cần sở hữu danh thành '+req.faction.sourceFaction);}
 let rareItemId=null,rareQty=0,batchSize=1,material4713Missing=false;
 if(req.rare){
  const rare=req.rare,gate=rare.gate;batchSize=rare.batch;
  if(count%batchSize)unmet.push('Huấn luyện theo lô '+batchSize+' quân');
  if((state.levels.citadel||0)<gate.minCitadel)unmet.push('Tử Vi Thành cấp '+gate.minCitadel);
  const bl=siteId?trainingSites(state).find(s=>s.id===siteId)?.level||0:highestBuildingLevel(state,'barracks');
  if(bl<gate.barracksLevel)unmet.push('Binh doanh cấp '+gate.barracksLevel);
  if(gate.namedCity&&!gate.namedCity.activeOwnedIds.some(id=>(state.world.captures||[]).some(n=>String(WORLD_NODES.find(x=>x.id===n)?.mobileCityId)===id)))unmet.push('Chưa sở hữu danh thành điều kiện');
  const events=state.d08Runtime?.events||[];
  if(gate.achievement?.buzhouFloor&&!events.some(x=>x.event==='buzhouFloorWon'&&x.floor===gate.achievement.buzhouFloor))unmet.push('Chưa có biên nhận Bất Chu cửa '+gate.achievement.buzhouFloor);
  if(gate.achievement?.requiredBossRows?.some(id=>!events.some(x=>x.event==='advancedBossWon'&&x.bossId===id)))unmet.push('Chưa có biên nhận Boss yêu cầu');
  if(rare.material4713){rareItemId=ITEMS.find(i=>String(i.mobileSourceId)==='4713')?.id;rareQty=rare.material4713*Math.ceil(count/batchSize);if(!rareItemId||state.items.filter(id=>id===rareItemId).length<rareQty){material4713Missing=!!rareItemId;unmet.push('Cần '+rareQty+' Tiên Thạch Cao Cấp (4713)');}}
 }
 const populationCost=req.rare?req.rare.batchPopulation*Math.ceil(count/batchSize):row.population*count;
 if(state.population<populationCost)unmet.push('Cần '+populationCost+' dân thường');
 const reduction=state.settings?.combatV13?itemBuff(state,'trainingTimeReduction',state.lastTickAt??0):0;
 return {count,cost:Object.fromEntries(Object.entries(req.rare?req.rare.batchCost:row.cost).map(([k,v])=>[k,v*(req.rare?Math.ceil(count/batchSize):count)])),seconds:(req.rare?req.rare.batchSeconds*Math.ceil(count/batchSize):row.baseSeconds*count)*(1-Math.min(.8,reduction)),populationCost,rareItemId,rareQty,batchSize,only4713Missing:material4713Missing&&unmet.length===1,timeEvidence:'D08_FINAL',costEvidence:'D08_FINAL',requirementEvidence:'D08_FINAL',unmetRequirements:unmet,unknownRequirements:[],locked:unmet.length>0};
}

/* One authoritative training order quote shared by the barracks and settlement.
 * Preserve the base calculation, cost, cap and site selection; the owner-approved
 * player speed multiplier applies once to the final duration for new orders. */
export function quoteTrainingOrder(state, troopId, requestedCount=1, requestedSite=null, now=state.lastTickAt??0, governorCityId='capital') {
  const troop=TROOPS.find(t=>t.id===troopId);
  if(!troop)return null;
  const count=clamp(Math.floor(Number(requestedCount)||1),1,500);
  const sites=trainingSites(state),free=sites.filter(b=>!trainingQueue(state,b.id)),batch=d08Troop(troop.mobileSourceId)?.requirements?.rare?.batch||1;
  const eligible=free.filter(b=>!quoteTraining(state,troopId,count,b.id).locked);
  const minimumEligible=free.filter(b=>!quoteTraining(state,troopId,batch,b.id).locked);
  const site=requestedSite?sites.find(b=>b.id===requestedSite):eligible[0]||minimumEligible[0]||free[0];
  const q=quoteTraining(state,troopId,count,site?.id||null);
  const blocked=Boolean(state.settings?.combatV13&&cityEffects(state,now).blockTraining);
  const busy=!site||Boolean(trainingQueue(state,site.id));
  const affordable=canAfford(state,q.cost);
  const speed=site?(1+(d08Level('building','barracks',site.level)?.effects?.trainingSpeedPct||0)/100)*(1+(d08Level('technology','tech-09',state.technologies['tech-09']||0)?.effects?.effectPct||0)/100)*(1+d08Effect(state,'training','trainingSpeedPct')/100)*(1+governanceEffect(state,'trainingSpeed')+synergy(state,'barracks','training')):1;
  const durationMs=Math.max(4000,q.seconds*1000/(speed*governorQueueFactor(state,governorCityId,'training')))/PLAYER_TRAINING_SPEED_MULTIPLIER;
  const unit=quoteTraining(state,troopId,q.batchSize||1,site?.id||null);
  const limit=Math.max(0,Math.min(500,Math.floor(state.population/(unit.populationCost||1))*(q.batchSize||1),...Object.entries(unit.cost).filter(([,v])=>v>0).map(([k,v])=>Math.floor((state.resources[k]||0)/v)*(q.batchSize||1)),unit.rareQty?Math.floor(state.items.filter(x=>x===unit.rareItemId).length/unit.rareQty)*(q.batchSize||1):500));
  const maxCount=busy||blocked||!troop.mobileSourceId||unit.locked?0:Math.floor(limit/(q.batchSize||1))*(q.batchSize||1);
  const reason=!troop.mobileSourceId?'Binh chủng chỉ có trong danh mục':busy?'Doanh trại đang huấn luyện hoặc chưa có binh doanh':q.locked?'Chưa đủ điều kiện huấn luyện: '+q.unmetRequirements.join(' · '):blocked?'Đang bị cấm luyện quân':!affordable?'Tài nguyên chưa đủ':'';
  return {...q,siteId:site?.id||null,siteLevel:site?.level||0,durationMs,maxCount,ready:!reason,reason,only4713Demand:!!(troop.mobileSourceId&&q.only4713Missing&&!busy&&!blocked&&affordable&&q.rareQty>0&&q.count===q.batchSize)};
}

function localTrainingView(s,cityId){
 const c=s.cities.find(c=>c.id===cityId&&!c.isCapital&&s.world.captures.includes(c.nodeId));if(!c)return null;
 return {...satelliteView(c,s),cityPrimarySites:{},queues:{training:c.trainingJobs?.primary||null,extraTraining:Object.fromEntries(Object.entries(c.trainingJobs||{}).filter(([id])=>id!=='primary'))},d08Runtime:{...s.d08Runtime,capitalRole:c.role||null}};
}
export function localTrainingQuote(s,cityId,troopId,count,now=s.lastTickAt){
 const view=localTrainingView(s,cityId);return view?quoteTrainingOrder(view,troopId,count,null,now,cityId):null;
}
// CC-D06: actual minimum batch, all ordinary gates satisfied, typed sole missing material.
// Do not temporarily insert stones, infer a localized error string, or alter site selection.
export function rareTrainingMaterialDemand(s,now=s.lastTickAt){
 const candidates=TROOPS.flatMap(t=>{const rare=d08Troop(t.mobileSourceId)?.requirements?.rare;return rare?.material4713>0&&Number.isSafeInteger(rare.batch)&&rare.batch>=1&&rare.batch<=500?[{t,rare}]:[];});
 const views=[s,...s.cities.filter(c=>!c.isCapital&&s.world.captures.includes(c.nodeId)).map(c=>localTrainingView(s,c.id)).filter(Boolean)];
 for(const view of views){
  const sites=trainingSites(view).filter(site=>!trainingQueue(view,site.id));
  for(const {t,rare} of candidates){
   if((view.levels.citadel||0)<rare.gate.minCitadel)continue;
   for(const site of sites){
    if(site.level<rare.gate.barracksLevel)continue;
    if(quoteTrainingOrder(view,t.id,rare.batch,site.id,now)?.only4713Demand)return true;
   }
  }
 }
 return false;
}
function evaluateResearchRequirements(state, requirementText='') {
  const requirements=String(requirementText||'').split(/\s*[·,]\s*/).map(value=>value.trim()).filter(Boolean);
  const unmet=[],unknown=[],simulated=[];
  for(const requirement of requirements){
    const match=requirement.match(/^(.+?)\s+(\d+)$/);
    if(!match){unknown.push(requirement);continue;}
    const [,name,rawLevel]=match,requiredLevel=Number(rawLevel);
    if(name==='Công trình'){
      const total=BUILDINGS.reduce((sum,row)=>sum+Math.max(0,Number(state.levels?.[row.id])||0),0);
      if(total<requiredLevel)unmet.push(requirement);
      simulated.push(requirement);
      continue;
    }
    if(name==='Quan chức'){
      if((state.gameplay?.official||0)<requiredLevel)unmet.push(requirement);
      continue;
    }
    const building=BUILDINGS.find(row=>row.name===name);
    if(building&&(!['government','housing','hostel','workshop','skirmisher','stable'].includes(building.id)||state.settings?.combatV13)){if(highestBuildingLevel(state,building.id)<requiredLevel)unmet.push(requirement);continue;}
    const technology=TECHNOLOGIES.find(row=>row.name===name);
    if(technology){if((state.technologies[technology.id]||0)<requiredLevel)unmet.push(requirement);continue;}
    unknown.push(requirement);
  }
  return {met:unmet.length===0,status:unmet.length?'LOCKED':unknown.length?'PARTIAL_UNKNOWN':simulated.length?'SIMULATED':requirements.length?'SATISFIED':'UNKNOWN',unmet,unknown,simulated};
}

export function localResearchQuote(s,cityId,techId){
 const c=s.cities.find(c=>c.id===cityId&&!c.isCapital&&s.world.captures.includes(c.nodeId));if(!c)return null;
 const view={...satelliteView(c,s),d08Runtime:{...s.d08Runtime,capitalRole:c.role||null}},q=quoteResearch(view,techId,cityId);if(!q)return null;
 return {...q,available:!s.queues.research&&!q.maxed&&q.requirementSatisfied&&(view.levels.academy||0)>0&&canAfford(view,q.cost),durationMs:q.seconds*1000/((1+d08Effect(view,'academy','researchSpeedPct')/100)*(1+governanceEffect(view,'researchSpeed')))};
}
export function quoteResearch(state, techId, governorCityId='capital') {
 const t=TECHNOLOGIES.find(x=>x.id===techId);if(!t)return null;
 const current=state.technologies[t.id]||0,level=current+1,row=d08Level('technology',t.id,level);
 const req=row?d08Requirements(state,row,current,ITEMS):{unmet:[],requiredItems:[],status:'LOCKED'};
 return {level,cost:row?{...row.cost,gold:Math.ceil((row.cost.gold||0)*(1+governanceEffect(state,'researchGoldCost')))}:{},seconds:(row?.seconds||0)/governorQueueFactor(state,governorCityId,'research'),maxed:!row||level>t.maxLevel,costEvidence:'D08_FINAL',requirementText:req.unmet.join(' · '),requirementStatus:req.status,requirementSatisfied:req.status==='SATISFIED',unmetRequirements:req.unmet,unknownRequirements:[],simulatedRequirements:[],requiredItems:req.requiredItems};
}

function canAfford(state, cost) { return Object.entries(cost).every(([key, amount]) => (state.resources[key] || 0) >= amount); }

export function localBlueprintQuote(s,cityId,count=1){
 const c=s.cities.find(c=>c.id===cityId&&!c.isCapital&&s.world.captures.includes(c.nodeId)),item=ITEMS.find(i=>String(i.mobileSourceId)==='4906');
 if(!c||!item||!Number.isSafeInteger(count)||count<1||count>3)return null;
 const view={...satelliteView(c,s),d08Runtime:{...s.d08Runtime,blueprintCraft:s.d08Runtime?.cityBlueprintCraft?.[cityId],capitalRole:c.role||null}};
 const q=quoteItemPurchase(view,item.id,count);
 return q&&{...q,itemId:item.id,durationMs:q.seconds*1000/(1+d08Effect(view,'workshop','craftSpeedPct')/100+synergy(view,'foundry','workshop'))};
}
export function quoteItemPurchase(state, itemId, requestedCount=1) {
  const item=ITEMS.find(row=>row.id===itemId&&row.type==='vật phẩm');
  if(!item||archivedProductItem(item.mobileSourceId)||d08Item(item.mobileSourceId)?.hold)return null;
  const count=clamp(Math.floor(Number(requestedCount)||1),1,500);
  const discount=memberDiscountRate(state,item);
  if(item.mobileSourceId==='4912'){
    const cost={gold:30*count,food:18*count};
    return {count,cost,available:bagFits(state,copiesOf(item.id,count))&&canAfford(state,cost),costEvidence:'SIMULATED_SOURCE_POUCH_PRICE'};
  }
  if(item.mobileSourceId==='8746'){
    const cost={gold:1_000*count};
    return {count,cost,available:bagFits(state,copiesOf(item.id,count))&&canAfford(state,cost),costEvidence:'SIMULATED_SOURCE_FENGSHEN_ORDER_PRICE'};
  }
  if(item.legacySourceId){const cost={gold:Math.ceil(12*(1-discount))*count,food:Math.ceil(8*(1-discount))*count};return {count,cost,available:bagFits(state,copiesOf(item.id,count))&&canAfford(state,cost),costEvidence:'SIMULATED_LEGACY_QUEST_SUPPLY',discountEvidence:discount?'SIMULATED_20_PERCENT_MEMBER_RATE':null};}
  if(item.mobileSourceId==='4906'){
    const cost={food:1200*count,timber:800*count,stone:500*count,iron:700*count,gold:400*count};
    const day=Math.floor(state.lastTickAt/86400000),craft=state.d08Runtime?.blueprintCraft;
    const used=craft?.day===day?craft.used:0;
    return {count,cost,seconds:1800*count,available:highestBuildingLevel(state,'workshop')>=5&&!craft?.job&&used+count<=3&&bagFits(state,copiesOf(item.id,count))&&canAfford(state,cost),costEvidence:'D05_FINAL_WORKSHOP_ORDER'};
  }
  if(item.mobileSourceId&&!item.mobileAvailableAtMerchant)return null;
  const cost={gold:Math.max(1,Math.ceil(90*item.tier*(1-discount)))*count,food:Math.max(1,Math.ceil(45*item.tier*(1-discount)))*count};
  if(item.tier>=8)cost.jade=count;
  return {count,cost,available:bagFits(state,copiesOf(item.id,count))&&canAfford(state,cost),costEvidence:item.mobileSourceId?'SIMULATED_SOURCE_PRICE':'SIMULATED',discountEvidence:discount?'SIMULATED_20_PERCENT_MEMBER_RATE':null};
}

function memberDiscountRate(state,item){
 const key={
  'Tăng tốc':'acceleration','Sản xuất':'production','Bảo vật':'treasure','Nguyên liệu':'material','Bảo rương':'chest','Nhiệm vụ':'quest'
 }[item?.mobileGroup];
 return key?Math.max(0,Math.min(.5,itemBuff(state,'memberDiscount:'+key,state.lastTickAt??0))):0;
}

export function quoteArtifactPurchase(state,itemId){
  const item=ITEMS.find(row=>row.id===itemId&&row.type==='pháp bảo'&&row.mobileSourceId);
  if(!item||item.mobileOwner||d08Item(item.mobileSourceId)?.hold)return null;
  const owned=state.items.includes(item.id)||state.heroes.some(hero=>Object.values(hero.equipment||{}).includes(item.id));
  const levelGate=Math.max(1,...state.heroes.map(h=>h.level||1))>=(item.mobileRequiredLevel||1);
  const qualityRate={Lục:1,Lam:1.25,Tím:1.65,Cam:2.2,Đỏ:3};
  const discount=Math.max(.75,1-(Number(state.levels.market)||0)*.01);
  const vipDiscount=memberDiscountRate(state,item);
  const cost={gold:Math.max(150,Math.round((180+(item.tier||1)*130+(item.mobileRequiredLevel||1)*15)*(qualityRate[item.mobileQuality]||1)*discount*(1-vipDiscount)))};
  if((item.mobileQuality==='Cam'||item.mobileQuality==='Đỏ')&&item.tier>=7)cost.jade=1;
  const room=bagFits(state,[item.id]),funds=canAfford(state,cost);
  return {itemId:item.id,cost,available:!owned&&levelGate&&room&&funds,reason:owned?'Đã sở hữu':!levelGate?'Cần thần tiên cấp '+(item.mobileRequiredLevel||1):!room?'Túi đồ đã đầy':!funds?'Chưa đủ tài nguyên':'',levelGate,evidence:'SIMULATED_SOURCE_ARTIFACT_MARKET_PRICE',discountEvidence:vipDiscount?'SIMULATED_20_PERCENT_MEMBER_RATE':null};
}

export function quoteItemSale(state,itemId){
 const item=ITEMS.find(i=>i.id===itemId),row=item&&d08Item(item.mobileSourceId);
 if(!item||!row?.sale||row.hold||!state.items.includes(itemId)||state.queues.march)return null;
 if(state.heroes.some(h=>Object.values(h.equipment||{}).includes(itemId)||h.activeMatrix===itemId))return null;
 if(g01UnboundBagCount(state,itemId)<=reservedQuestItemCount(state,itemId)||!sellableGearCopy(state,itemId))return null;
 return {gold:row.sale.gold,evidence:'D04_FINAL'};
}
function gearMaterial(state,need){
 const [sourceId,count]=need.material||[],item=ITEMS.find(i=>String(i.mobileSourceId)===sourceId&&i.fieldProvenance?.mobileSourceId?.sourceTable==='vat-pham');
 return {sourceId,count:count||0,id:item?.id,available:!!item&&!archivedProductItem(sourceId)&&!d08Item(sourceId)?.hold&&Number.isSafeInteger(count)&&count>0&&state.items.filter(id=>id===item.id).length>=count};
}
// Paid forge work must honor the same source equipment eligibility as the
// native commander. Retained equipment may be temporarily unusable after reset.
// Removal remains legal to recover existing property.
function forgeEligibility(state,hero,item,row){
 const idle=heroRecruitBlock(state,hero.id);if(idle)return idle;
 if(!row||item.type==='pháp bảo'||archivedProductItem(item.mobileSourceId)||d08Item(item.mobileSourceId)?.hold)return 'Trang bị chưa có quy tắc Lò rèn được duyệt';
 const level=Math.max(Number(row.sourceLevel)||1,Number(item.mobileRequiredLevel)||1);
 if(hero.level<level)return 'Cần thần tiên cấp '+level;
 const occupation=HEROES.find(h=>h.id===hero.id)?.mobileOccupation;
 if(item.mobileOccupation&&item.mobileOccupation!=='Mọi nghề'&&occupation!==item.mobileOccupation)return 'Cần nghề '+item.mobileOccupation;
 return mountEligibilityReason(item,hero);
}
export function quoteGearEnhancement(state,heroId,itemId){
 const hero=state.heroes.find(h=>h.id===heroId),item=ITEMS.find(i=>i.id===itemId);
 if(!hero||!item||!Object.values(hero.equipment||{}).includes(itemId))return null;
 const row=d04Gear(item.mobileSourceId),upgrade=hero.gearEnhancements?.[itemId]||{},rank=upgrade.rank||0,need=gearNeed(row,upgrade,'enhance');
 if(!need||need.maxed)return {rank,maxed:!!need?.maxed,available:false,cost:{},evidence:need?'D04_FINAL':'HOLD'};
 const material=gearMaterial(state,need),cost={gold:need.gold};
 const reason=forgeEligibility(state,hero,item,row)||(highestBuildingLevel(state,'foundry')<need.forge?'Cần Huyền Thiết Lò cấp '+need.forge:!material.available?'Thiếu nguyên liệu':!canAfford(state,cost)?'Thiếu Vàng':'');
 return {rank,nextRank:need.target,cost,material,failureChance:need.failureChance,guarantee:need.guarantee,failures:need.failures,reason,available:!reason,evidence:'D04_FINAL'};
}

export function quoteGearGemSocket(state,heroId,itemId,gemId,replace=false){
 const hero=state.heroes.find(h=>h.id===heroId),gear=ITEMS.find(i=>i.id===itemId),gem=ITEMS.find(i=>i.id===gemId);
 if(!hero||!gear||!gem||!Object.values(hero.equipment||{}).includes(itemId)||!state.items.includes(gemId))return null;
 const row=d04Gear(gear.mobileSourceId),q=socketQuote(hero,gear,row,gem,ITEMS,replace);
 const blocked=forgeEligibility(state,hero,gear,row);
 if(blocked)return {...q,available:false,reason:blocked};
 if(archivedProductItem(gem.mobileSourceId)||d08Item(gem.mobileSourceId)?.hold)return {...q,available:false,reason:'Ngọc đang được bảo lưu'};
 const rule=sourceGearGemRule(gem),slot=Object.entries(hero.equipment||{}).find(([,id])=>id===itemId)?.[0];
 if(rule?.requiredSlot&&slot!==rule.requiredSlot)return {...q,available:false,evidence:'VERIFIED_MOBILE_SLOT_REQUIREMENT',requiredSlot:rule.requiredSlot};
 const reason=q.reason||(highestBuildingLevel(state,'foundry')<1?'Cần Huyền Thiết Lò cấp 1':!canAfford(state,q.cost)?'Thiếu Vàng':'');
 return {...q,reason,available:q.available&&!reason};
}
// P01: read-only marginal preview from the actual equipped item and native stat consumer.
// A prospective socket is evaluated on a temporary hero, not a new gear copy or a paid action.
export function quoteGemImpact(s,heroId,itemId,gemId){
 const q=quoteGearGemSocket(s,heroId,itemId,gemId,true);
 if(!q?.available)return {available:false,reason:q?.reason||'Chưa đủ điều kiện khảm ngọc'};
 const hero=s.heroes.find(h=>h.id===heroId),gem=ITEMS.find(i=>i.id===gemId),slot=Object.entries(hero.equipment||{}).find(([,id])=>id===itemId)?.[0];
 const up=hero.gearEnhancements?.[itemId]||{},gems=[...(up.gems||[])];
 if(q.oldGem)gems[q.index]=gemId;else gems.push(gemId);
 const after={...hero,gearEnhancements:{...hero.gearEnhancements,[itemId]:{...up,gems}}};
 const a=heroCombatDetails(hero,s),b=heroCombatDetails(after,s),beforeEffects=gemEffects(hero,ITEMS),afterEffects=gemEffects(after,ITEMS);
 const traitsA=gemDuelTraits(beforeEffects),traitsB=gemDuelTraits(afterEffects),values=[];
 const put=(key,from,to,unit='')=>{if(Number.isFinite(from)&&Number.isFinite(to)&&Math.abs(to-from)>1e-9)values.push({key,from,to,unit});};
 for(const k of ['attack','magic','defense','resistance','maxHp','maxMana','speed','commandStrategy'])put(k,a.stats[k],b.stats[k]);
 put('commandAttack',a.commander.commandAttack,b.commander.commandAttack,'×');put('commandDefense',a.commander.commandDefense,b.commander.commandDefense,'×');
 for(const k of ['double','counter','dodge','lifeSteal'])put(k,100*traitsA[k],100*traitsB[k],'%');
 put('shieldBlock',100*shieldGemChance(beforeEffects,'Đao thuẫn',1),100*shieldGemChance(afterEffects,'Đao thuẫn',1),'%');
 put('mountMarch',100*mountMarchBonus(hero,ITEMS,d04Gear),100*mountMarchBonus(after,ITEMS,d04Gear),'%');
 const conditional=effects=>effects.filter(e=>e.itemId===itemId&&['army_damage_proc','archer_attack','cavalry_attack','counter_damage','counter_crit_chance'].includes(e.target));
 return {available:true,slot,copyId:s.d08Runtime?.gearCopies?.equipped?.[heroId]?.[slot]||null,active:afterEffects.some(e=>e.itemId===itemId&&e.id===String(gem.mobileSourceId)),values,before:conditional(beforeEffects),after:conditional(afterEffects),oldGem:q.oldGem||null,cost:q.cost,failureChance:q.failureChance};
}
// Individual army-skill coefficients, mirrored from the frozen army-battle consumer.
// No RNG, damage forecast or extra skill effect; final group caps and recovery suppression still apply.
export function combatSkillImpact(hero,name){
 const row=hero.combatSkills?.[name],level=Math.min(50,Math.max(0,Number(row?.level)||0)),next=Math.min(50,level+1);
 const rowsFor=l=>{
  const val=n=>l?n:0;
  switch(name){
   case 'Truy kích':return [{label:'Công khi địch dưới 75% quân',value:val(Math.min(40,4+.8*l))},{label:'Giảm hồi quân địch (nâng cao, từ cấp 17)',value:row?.advanced&&l>=17?30:0}];
   case 'Tử chiến':return [{label:'Công khi quân mình dưới 35%',value:val(Math.min(50,6+1.2*l))}];
   case 'Mưu lược':return [{label:'Tăng công',value:val(.4*l)},{label:'Giảm sát thương nhận',value:val(.3*l)}];
   case 'Né chiêu':return [{label:'Xác suất giảm sát thương nhận 65%',value:val(Math.min(30,4+.6*l))}];
   case 'Ban phúc':return [{label:'Hồi quân theo quân ban đầu mỗi vòng khi còn quân',value:val(Math.min(3.5,.5+.06*l))}];
   case 'Trùng sinh':return [{label:'Hồi quân theo quân ban đầu khi hết quân, một lần',value:val(Math.min(18,4+.3*l))}];
   default:return [];
  }
 };
 const a=rowsFor(level),b=rowsFor(next),values=a.map((x,i)=>({label:x.label,current:x.value,next:b[i].value}));
 return {level,next,values,saturated:level>0&&level<50&&values.every(x=>Math.abs(x.next-x.current)<1e-9),advanceKnown:name==='Truy kích',advanceEffective:name==='Truy kích'&&level>=17};
}

export function quoteGearGemRemoval(state,heroId,itemId,gemId){
 const h=state.heroes.find(x=>x.id===heroId),i=ITEMS.find(x=>x.id===itemId);
 if(!h||!i||!Object.values(h.equipment||{}).includes(itemId))return null;
 const q=removalQuote(h,i,d04Gear(i.mobileSourceId),gemId);
 return q?{...q,available:!g03Busy(state,heroId)&&highestBuildingLevel(state,'foundry')>=1&&bagFits(state,[gemId])&&canAfford(state,q.cost)}:null;
}

export function quoteGearStar(state,heroId,itemId){
 const hero=state.heroes.find(h=>h.id===heroId),item=ITEMS.find(i=>i.id===itemId);
 if(!hero||!item||!Object.values(hero.equipment||{}).includes(itemId))return null;
 const row=d04Gear(item.mobileSourceId),upgrade=hero.gearEnhancements?.[itemId]||{},current=upgrade.stars||0,need=gearNeed(row,upgrade,'star');
 if(!need||need.maxed)return {current,maxed:!!need?.maxed,available:false,evidence:need?'D04_FINAL':'HOLD'};
 const material=gearMaterial(state,need),cost={gold:need.gold};
 const reason=forgeEligibility(state,hero,item,row)||(highestBuildingLevel(state,'foundry')<need.forge?'Cần Huyền Thiết Lò cấp '+need.forge:(upgrade.rank||0)<need.minEnhancement?'Cần cường hóa +'+need.minEnhancement:!material.available?'Thiếu đá tăng sao':!canAfford(state,cost)?'Thiếu Vàng':'');
 return {current,next:need.target,stoneSourceId:material.sourceId,material,cost,reason,available:!reason,evidence:'D04_FINAL'};
}
function spendGearMaterial(s,material){
 if(!material?.id||s.items.filter(id=>id===material.id).length<material.count)throw Error('Thiếu nguyên liệu cường hóa');
 for(let i=0;i<material.count;i++)s.items.splice(s.items.indexOf(material.id),1);
}
function hasXuDemand(s,id,now){
 const gearDemand=s.heroes.some(h=>Object.values(h.equipment||{}).some(itemId=>{const item=ITEMS.find(i=>i.id===itemId),row=item&&d04Gear(item.mobileSourceId);if(!row)return false;const up=h.gearEnhancements?.[itemId]||{};
 for(const kind of ['enhance','star']){const need=gearNeed(row,up,kind);if(need?.material?.[0]===id&&highestBuildingLevel(s,'foundry')>=need.forge&&(kind==='enhance'||(up.rank||0)>=need.minEnhancement))return true;}return false;}));
 return gearDemand||(String(id)==='4713'&&rareTrainingMaterialDemand(s,now))||(String(id)==='8747'&&s.heroes.some(h=>heroV2Active(h)&&h.ascended&&!h.deified&&typedOrder(heroV2Row(h),h,'deify')==='8747')&&!s.items.some(i=>ITEMS.find(x=>x.id===i&&String(x.mobileSourceId)==='8747')));
}
// Exact, deterministic source key/chest pairs; do not enable ambiguous
// multi-roll chests or the conflicting royal chest chain by inference.
const earnedDeterministicKeyChests=Object.freeze({'4672':'6181','4673':'6180','4674':'6179','4675':'6178','4676':'6177','4677':'6176','4678':'6175','4679':'6185','4680':'6186','4681':'6187','4682':'6188','4683':'6189'});
function earnedKeyChest(row,item){
 const chestId=earnedDeterministicKeyChests[String(row.id)];
 if(!chestId||row.consumer!=='chest.key'||!row.offer?.gate?.ownedAnyMatchingUnopenedChest?.includes(chestId))return null;
 const chest=ITEMS.find(i=>String(i.mobileSourceId)===chestId&&i.fieldProvenance?.mobileSourceId?.sourceTable==='vat-pham'),opening=chest?.mobileOpening;
 if(!chest||d08Item(chestId)?.hold||itemHoldReason(chestId)||opening?.mode!=='all'||opening.requiredKey!==item.name||!opening.rewards?.length)return null;
 if(!opening.rewards.every(r=>{const [,category,id]=String(r.link||'').match(/^(vat-pham|phap-bao)\/(.+)$/)||[];return !!category&&ITEMS.some(i=>String(i.mobileSourceId)===id&&i.fieldProvenance?.mobileSourceId?.sourceTable===category)&&!archivedProductItem(id)&&!d08Item(id)?.hold;}))return null;
 return chest;
}
// D08 already defines paid offers for these exact source chest IDs. Restore only
// one-outcome chests (duplicate listings are the same one-item outcome) and the
// fully specified all-rewards VIP chain. No new price, drop rate or direct grant.
const earnedArtifactChestTargets=Object.freeze({"4956":"5040","4957":"5041","4962":"5050","6323":"5051","6324":"5058","6327":"5061","6360":"5100","6376":"5110","6386":"5111","6387":"5112","6401":"5113","6443":"5115","6444":"5116","6445":"5117","6446":"5118","6447":"5119","6448":"5120","6449":"5121","6450":"5122","6451":"5123","6452":"5124","6453":"5125","6454":"5126","6543":"8722","6555":"6553","6556":"6554","6574":"8735","6584":"8769","8856":"8821","8857":"8822","8858":"8823","8859":"8824","8860":"8825","8861":"8826","8863":"8828","8864":"8829","8865":"8830","8866":"8831","8867":"8832","8868":"8833","8869":"8834","8870":"8835","8871":"8836","8872":"8837","8873":"8838","8874":"8839","8875":"8840","8876":"8841","9036":"9035","9038":"9037","9040":"9039"});
function earnedArtifactChest(row,item){
 const id=String(row.id),targetId=earnedArtifactChestTargets[id],opening=item?.mobileOpening;
 if(row.consumer!=='reward.chest'||item?.fieldProvenance?.mobileSourceId?.sourceTable!=='vat-pham'||item.useEffect?.kind!=='mobileChest'||!opening?.rewards?.length||opening.requiredKey||itemHoldReason(id)||archivedProductItem(id))return false;
 const active=(category,sourceId)=>ITEMS.find(i=>String(i.mobileSourceId)===sourceId&&i.fieldProvenance?.mobileSourceId?.sourceTable===category&&!archivedProductItem(sourceId)&&!d08Item(sourceId)?.hold);
 if(targetId){
  const target=active('phap-bao',targetId);
  return !!target&&target.type==='pháp bảo'&&!!target.mobileOwner&&opening.mode!=='all'&&opening.rewards.every(r=>r.link==='phap-bao/'+targetId&&(!r.quantityText||/^(?:[×x]\s*)?1$/iu.test(String(r.quantityText).trim())));
 }
 if(id!=='6634'||opening.mode!=='all')return false;
 const expected={'8931':20,'6284':1,'6328':1,'6610':30,'6611':30,'6612':30,'6613':30,'6614':30};
 const links=opening.rewards.map(r=>String(r.link||'').match(/^vat-pham\/(\d+)$/)?.[1]);
 if(links.length!==Object.keys(expected).length||new Set(links).size!==links.length)return false;
 if(!opening.rewards.every((r,i)=>{const k=links[i],q=String(r.quantityText||'').match(/^(?:[×x]\s*)?(\d+)$/iu);return Object.hasOwn(expected,k)&&!!active('vat-pham',k)&&(Number(q?.[1])||1)===expected[k];}))return false;
 const nested=active('vat-pham','6328'),a=active('phap-bao','5062');
 return !!a?.mobileOwner&&nested?.useEffect?.kind==='mobileChest'&&!nested.mobileOpening?.requiredKey&&nested.mobileOpening?.mode!=='all'&&nested.mobileOpening?.rewards?.length===1&&nested.mobileOpening.rewards[0].link==='phap-bao/5062';
}
// Exact token route; the chosen owned city receives the entire source quantity
// in its existing ready reserve. No training count, population charge or random grant.
export function quoteTroopToken(s,itemId,cityId='capital'){
 const item=ITEMS.find(i=>i.id===itemId),rule=item?.useEffect;
 if(String(item?.mobileSourceId)!=='6115'||rule?.kind!=='troopToken'||rule.troopSourceId!=='1021'||rule.count!==500||itemHoldReason('6115')||d08Item('6115')?.hold||archivedProductItem('6115'))return null;
 const troop=TROOPS.find(t=>String(t.mobileSourceId)==='1021'),city=ownedCity(s,cityId),reserve=city&&cityReserve(s,cityId);
 const count=rule.count,previous=troop&&reserve?(reserve[troop.id]||0):0;
 const reason=!s.items.includes(itemId)?'Chưa có lệnh bài':!troop?'Chưa ánh xạ binh chủng':!city||!reserve?'Thành nhận quân không thuộc quyền sở hữu':previous+count>9_999_999?'Không đủ chỗ nhận toàn bộ 500 quân':'';
 return {item,troop,city,count,previous,available:!reason,reason};
}
export function quoteEarnedItem(s,sourceId,now=s.lastTickAt){const row=d08Item(sourceId),item=ITEMS.find(i=>String(i.mobileSourceId)===String(sourceId));if(!row?.offer||row.hold||!item)return null;const rule=rareSetRow(sourceId),target=rule?ITEMS.find(i=>String(i.mobileSourceId)===rule.target):null,rare=rule?rareSetQuote(s,rule,row,item,target,now):null;if(rule&&(!rare||d08Item(rule.target)?.hold||!d04Gear(rule.target)))return null;const typed={ 'tower.book_slots':['towerBook'],'city.resources':['resourcePack','resourcePackFixed','resourcePackChoice'],'account.timed_buff':['timedBuff','timedBuffSet'],'hero.progression':['heroXp','timedBuff','timedBuffSet','heroRootGift','heroPotentialGift','heroFullReset','heroLevelStepReset','heroPotentialReset','heroRootBoost'],'hero.item_effect':['heroRestore','heroTimedBuff','fieldTripTicket','heroRootBoost','heroPotentialGift'],'world.strategic_spell':['strategicScroll','dispelStrategicCurse'],'world.action':['tradeVoucher','timedBuff','timedBuffSet','fieldTripTicket'],'queue.typed_action':['queueSpeedup','demolishPlot'],'activity.recovery':['heroRestore','moraleReset','mountainRefresh','recruitmentRefresh'],'profile.collection':['cosmeticUnlock','renameVoucher','flagVoucher'],'world.or_army.buff':['timedBuff','timedBuffSet','nextBattleBuffSet'],'army.buff_or_troop_exchange':['nextBattleBuffSet'],'city.training':['populationPack','troopToken']};const rankSourceChest=row.id===OFFICIAL_RANK_SOURCE_CHEST&&row.consumer==='reward.chest'&&item.useEffect?.kind==='mobileChest'&&item.mobileOpening?.rewards?.length>0&&item.mobileOpening.rewards.every(r=>{const [,category,id]=String(r.link||'').match(/^(vat-pham|phap-bao)\/(.+)$/)||[];return !!category&&ITEMS.some(i=>String(i.mobileSourceId)===id&&i.fieldProvenance?.mobileSourceId?.sourceTable===category)&&!d08Item(id)?.hold;});const keyChest=earnedKeyChest(row,item);const mountStone=row.id==='95605'&&row.consumer==='forge.mount_star'&&ITEMS.some(i=>i.mobileEquipmentSlot==='Ngựa'&&d04Gear(i.mobileSourceId)?.local?.starMaterial?.some(([id])=>id==='95605')&&!d08Item(i.mobileSourceId)?.hold);const socketProtection=row.id==='4715'&&row.consumer==='economy.exchange'&&gearProtectionRule(item)?.operation==='socket'&&gearProtectionRule(item)?.failure==='retainGem';const supported=earnedArtifactChest(row,item)||mountStone||socketProtection||!!keyChest||!!rare||rankSourceChest||!!heroSummonSource(sourceId)?.entries.length||row.id==='8746'||row.consumer==='official.rank.material'||R2_INGREDIENTS.has(String(row.id))||['hero.equipment','hero.artifact','hero.magic_matrix','forge.material_or_gem','forge.star'].includes(row.consumer)||(typed[row.consumer]||[]).includes((item.useEffect??itemUseRule(item))?.kind);if(!supported)return null;const day=Math.floor(now/86400000),shop=s.d08Runtime?.earnedShop?.day===day?s.d08Runtime.earnedShop:{used:0,items:{}};const high=Math.max(0,...s.heroes.map(h=>h.highestLevel||h.level||0));const cam=row.consumer==='hero.equipment'&&d04Gear(row.id)?.sourceQuality==='Cam',camReason=cam?camExchangePolicy(s,now,row.id,d04Gear):'',receive=rare?.target||item;
 const reason=rare?.reason||camReason||((rankMaterialOriginal(row.id)||isOfficialRankSourceMaterial(row.id))&&(s.gameplay.official||0)>=18?'Đã đạt quan chức tối đa':shop.used>=10?'Hết lượt đổi hôm nay':shop.items?.[row.id]?'Đã đổi món này hôm nay':keyChest&&!s.items.includes(keyChest.id)?'Cần sở hữu '+keyChest.name+' chưa mở':high<row.offer.gate.minHighestOwnedHeroLevel?'Cần thần tiên từng đạt cấp '+row.offer.gate.minHighestOwnedHeroLevel:row.offer.gate.marketBuilt&&highestBuildingLevel(s,'market')<1?'Cần Triều Ca Thị cấp 1':(s.gameplay.questVouchers||0)<row.offer.vouchers?'Thiếu '+(row.offer.vouchers-(s.gameplay.questVouchers||0))+' thẻ':!bagFits(s,copiesOf(receive.id,row.offer.qty))?'Túi đồ đầy':'');
 return {row,item,day,rare,reason,available:!reason};}
export function earnedItemQuotes(s,now=s.lastTickAt){return D08_ACTIVE_ITEM_ROWS.filter(r=>r.offer&&!r.hold).map(r=>quoteEarnedItem(s,r.id,now)).filter(Boolean);}
export function quoteXuPurchase(s,skuId,now=s.lastTickAt){return xuQuote(s,skuId,now,id=>hasXuDemand(s,id,now),ITEMS);}
export function xuShopQuotes(s,now=s.lastTickAt){return d04XuSkus.filter(x=>['4712','4713','95601','95602','95603','8747'].includes(x.definitionId)).map(x=>quoteXuPurchase(s,x.skuId,now));}
export function gemRecipeQuotes(s){return d04GemRecipes.map(r=>{const inputs=r.input.map(x=>({...x,item:ITEMS.find(i=>String(i.mobileSourceId)===x.id)})),outputs=r.output.map(x=>({...x,item:ITEMS.find(i=>String(i.mobileSourceId)===x.id)}));return {...r,inputs,outputs,available:highestBuildingLevel(s,'foundry')>=1&&!s.queues.march&&inputs.every(x=>x.item&&s.items.filter(i=>i===x.item.id).length>=x.qty)&&outputs.every(x=>x.item&&!d08Item(x.id)?.hold)&&canAfford(s,{gold:r.goldFee})&&bagFits(s,outputs.flatMap(x=>copiesOf(x.item.id,x.qty)),inputs.flatMap(x=>copiesOf(x.item.id,x.qty)))};});}

function debit(state, cost) {
  if (!canAfford(state, cost)) throw new Error('Tài nguyên chưa đủ. Hãy chờ sản xuất hoặc đổi hàng ở Triều Ca Thị.');
  for (const [key, amount] of Object.entries(cost)) state.resources[key] -= amount;
}

function credit(state, rewards) {
  for (const [key, amount] of Object.entries(rewards)) {
    if (RESOURCE_KEYS.includes(key)) state.resources[key] = Math.min(Math.max(state.resources[key],storageCapacity(state,key)), state.resources[key] + Math.max(0, Number(amount) || 0));
  }
}

// Exact quest reward receipts double as the overflow ledger. No new currency, no
// retroactive grants. A deliberate claim consumes its original period/slot once.
export function questRewardShortage(state,task){return Object.fromEntries(Object.entries(task.reward.resources||{}).map(([k,v])=>[k,Math.ceil((state.resources[k]||0)+v-storageCapacity(state,k))]).filter(([,n])=>n>0));}
// Exact source namespace prevents collisions and grants of retired items.
function d07RewardItem(x){
 if(x.kind!=='item'||x.namespace!=='item'||archivedProductItem(x.id)||d08Item(x.id)?.hold)return null;
 const candidates=ITEMS.filter(i=>String(i.mobileSourceId)===String(x.id)&&i.fieldProvenance?.mobileSourceId?.sourceTable==='vat-pham');
 return candidates.length===1?candidates[0]:null;
}
export function questPendingSummary(s){
 const resources={},items={};let claims=0;
 for(const task of D07_TASKS){const r=s.d08Runtime?.questClaims?.[task.id];if(!r?.pendingResources)continue;let any=false;
  for(const [k,max] of Object.entries(task.reward.resources||{})){const n=r.pendingResources[k];if(Number.isFinite(n)&&n>0&&n<=max){resources[k]=(resources[k]||0)+n;any=true;}}
  if(any)claims++;
 }
 const rows=new Map(D07_CYCLES.map(r=>[r.id,r]));
 for(const [key,r] of Object.entries(s.d08Runtime?.cycleClaims||{})){
  if(!Array.isArray(r?.pendingItems)||!r.pendingItems.length)continue;
  const cut=key.lastIndexOf(':'),row=rows.get(key.slice(0,cut));if(!row)continue;
  const expected=new Map();for(const x of row.knownSourceRewards||[]){const i=d07RewardItem(x);if(i)expected.set(i.id,(expected.get(i.id)||0)+x.quantity);}
  let any=false;for(const id of r.pendingItems){const left=expected.get(id)||0;if(left<=0)continue;expected.set(id,left-1);items[id]=(items[id]||0)+1;any=true;}
  if(any)claims++;
 }
 const claimableResources=Object.fromEntries(Object.entries(resources).map(([k,n])=>[k,Math.min(n,Math.max(0,Math.floor(storageCapacity(s,k)-s.resources[k]))) ]).filter(([,n])=>n>0));
 const canReceive=Object.keys(claimableResources).length>0||Object.keys(items).some(id=>bagFits(s,[id]));
 return {resources,items,claims,claimableResources,canReceive};
}
function claimD07Pending(s){
 let received=0;
 for(const task of D07_TASKS){
  const receipt=s.d08Runtime?.questClaims?.[task.id];if(!receipt?.pendingResources)continue;
  for(const [k,max] of Object.entries(task.reward.resources||{})){
   const n=receipt.pendingResources[k];if(!Number.isFinite(n)||n<=0||n>max)continue;
   const amount=Math.min(n,Math.max(0,Math.floor(storageCapacity(s,k)-s.resources[k])));
   if(!amount)continue;s.resources[k]+=amount;received+=amount;receipt.pendingResources[k]-=amount;
   if(receipt.pendingResources[k]===0)delete receipt.pendingResources[k];
  }
  if(!Object.keys(receipt.pendingResources).length)delete receipt.pendingResources;
 }
 const rows=new Map(D07_CYCLES.map(r=>[r.id,r]));
 for(const [key,receipt] of Object.entries(s.d08Runtime?.cycleClaims||{})){
  if(!Array.isArray(receipt?.pendingItems)||!receipt.pendingItems.length)continue;
  const row=rows.get(key.slice(0,key.lastIndexOf(':')));if(!row)continue;
  const expected=new Map();for(const x of row.knownSourceRewards||[]){const i=d07RewardItem(x);if(i)expected.set(i.id,(expected.get(i.id)||0)+x.quantity);}
  const pending=[];
  for(const id of receipt.pendingItems){
   const left=expected.get(id)||0;if(left<=0){pending.push(id);continue;}expected.set(id,left-1);
   if(bagFits(s,[id])){s.items.push(id);received++;}else pending.push(id);
  }
  if(pending.length)receipt.pendingItems=pending;else delete receipt.pendingItems;
 }
 if(!received)throw Error('Không có thưởng nhiệm vụ chờ nhận hoặc kho/túi chưa đủ chỗ.');
 note(s,'Đã nhận phần thưởng nhiệm vụ bảo lưu.');
}
function eligibleMountMarchBonus(hero){if(!hero?.equipment?.mount)return 0;const item=ITEMS.find(i=>i.id===hero.equipment.mount);return mountEligibilityReason(item,hero)?0:mountMarchBonus(hero,ITEMS,d04Gear);}
function p03ReturnLeg(s,q,route){return allocatedReturnQuote(s,q,route,TROOPS,h=>combat().commander(h,s),eligibleMountMarchBonus);}
// D03-10: preserve only new, earned tower reward overflow. Historic receipts remain immutable.
function towerPendingRows(s){
 const out=[],seen=new Set(),receipts=new Set(s.combatReceipts||[]);
 for(const [id,r] of Object.entries(s.d08Runtime?.towerPending||{})){
  if(!id.startsWith('duel:')||!receipts.has(id)||!Number.isInteger(r?.floor)||r.floor<1||r.floor>s.world.towerFloor||seen.has(r.floor))continue;
  const row=towerRow(r.floor);if(!row)continue;
  const resources={};for(const [k,cap] of [['gold',row[8]],['food',row[9]]]){const n=r.resources?.[k];if(Number.isFinite(n)&&n>0&&n<=cap)resources[k]=n;}
  if(Object.keys(resources).length){seen.add(r.floor);out.push({id,floor:r.floor,resources});}
 }
 return out.sort((a,b)=>a.floor-b.floor);
}
export function towerPendingTotals(s){const totals={gold:0,food:0};for(const r of towerPendingRows(s))for(const [k,n] of Object.entries(r.resources))totals[k]+=n;return totals;}
function settleTowerReward(s,before,row,battleId){
 const report=s.reports[0];if(report?.combatBattleId!==battleId||!report.victory||s.world.towerFloor!==row[0])throw Error('Chiến báo tháp không khớp');
 const expected={gold:row[8],food:row[9]},delivered={},pending={};
 for(const [k,n] of Object.entries(expected)){const received=Math.min(n,Math.max(0,storageCapacity(s,k)-before[k]));s.resources[k]=before[k]+received;delivered[k]=received;if(n>received)pending[k]=n-received;}
 report.loot=delivered;report.towerReward={expected,delivered,pending};
 if(Object.keys(pending).length){const ledger=s.d08Runtime.towerPending;if(!ledger||typeof ledger!=='object'||Array.isArray(ledger))s.d08Runtime.towerPending={};s.d08Runtime.towerPending[battleId]={floor:row[0],resources:pending};note(s,'Thưởng tháp vượt sức chứa được bảo lưu.');}
}
function claimTowerReward(s){
 const received={gold:0,food:0};
 for(const r of towerPendingRows(s)){
  for(const [k,n] of Object.entries(r.resources)){const amount=Math.min(n,Math.max(0,storageCapacity(s,k)-s.resources[k]));if(amount<=0)continue;s.resources[k]+=amount;received[k]+=amount;if(amount===n)delete r.resources[k];else r.resources[k]=n-amount;}
  if(Object.keys(r.resources).length)s.d08Runtime.towerPending[r.id]={floor:r.floor,resources:r.resources};else delete s.d08Runtime.towerPending[r.id];
 }
 if(!received.gold&&!received.food)throw Error('Không có thưởng tháp chờ nhận hoặc kho chưa đủ chỗ');
 note(s,'Nhận thưởng tháp bảo lưu · '+formatNumber(received.gold)+' vàng · '+formatNumber(received.food)+' lương');
}

function creditReward(state,rewards){
 for(const [key,amount] of Object.entries(rewards)){
  if(!RESOURCE_KEYS.includes(key)||!(Number(amount)>0))continue;
  const value=Number(amount),room=storageCapacity(state,key)-state.resources[key];
  if(value>room)throw Error('Kho chưa đủ chỗ nhận '+(RESOURCE_INFO[key]?.name||key)+' ('+formatNumber(Math.ceil(value-room))+' thiếu). Chưa tiêu hao chi phí hoặc lượt nhận.');
 }
 credit(state,rewards);
}

function note(state, message) {
  state.notifications.unshift(message);
  state.notifications = state.notifications.slice(0, 12);
}

function updateTutorial(state) {
 const step=TUTORIAL_STEPS.filter(t=>t.complete(state)).length;
 if(step>state.tutorialStep)note(state,step===TUTORIAL_STEPS.length?'Đã hoàn thành các mục tiêu chương I. Nhận thưởng và củng cố thành cấp 3.':'Chính tuyến chương I · '+step+'/6 mục tiêu hoàn thành.');
 state.tutorialStep=step;
}

function report(state, entry) {
  const id = state.nextReportId++;
  state.reports.unshift({ id, at: Date.now(), ...entry });
  state.reports = state.reports.slice(0, 100);
  return id;
}

function finishProductMarch(state,now,commands=null){
  const q=state.queues?.march;
  const node=q?.nodeId?getPveEncounter(q.nodeId):null;
  const priorClear=!!state.world.pveWins?.[node?.id];
  const mountainReplay=!!node&&isMountainEncounter(node)&&pveSameDayCleared(state,node,now)&&!farmResetSource(q,now);
  const result=combat().finishMarch(state,{now,commands});
  if(result.state.reports?.[0]&&q?.nodeId)result.state.reports[0].targetNodeId=q.nodeId;
  g02PlayerBattle(result.state,q,result.battle,result.loot,now);
  const beforeStronghold=state.gameplay.v4?.stronghold?.secured?.includes(q.sourceEvent?.index);
  settleV4Event(result.state,q,result.battle,now);
  if(q.sourceEvent?.kind==='stronghold'&&result.battle.victory&&!beforeStronghold&&result.state.gameplay.v4.stronghold.secured.includes(q.sourceEvent.index))r2StrongholdContribution(result.state,now,note);
  recordD07(result.state,'armyDispatchSettled',{at:now,squads:q.commanderIds?.length||0,order:q.battleId||'march:'+q.startAt});
  let finalEncounterClear=!!result.battle.victory;
  if(node?.buzhouFloor&&q?.pveAssault){
    const assault=q.pveAssault,report=result.state.reports?.[0],r=result.state.d08Runtime??={};
    r.buzhouWaves??={};const index=pveAssaultProgress(state,node).waveIndex;
    if(assault.waveIndex!==index){throw Error('Biên nhận đợt Bất Chu không khớp');}
    if(result.battle.victory)r.buzhouWaves[node.id]=index+1;
    finalEncounterClear=!!result.battle.victory&&index+1===assault.waveCount;
    if(!finalEncounterClear){if(priorClear)result.state.world.pveWins[node.id]=true;else delete result.state.world.pveWins[node.id];result.state.world.buzhouFloor=state.world.buzhouFloor||0;result.state.resources={...state.resources};result.loot={};if(report){report.loot={};report.itemDrop=null;}}
    if(report)report.assault={evidence:'D06_EXACT_WAVE_PARTITION',wave:index+1,totalWaves:assault.waveCount,clearedWaves:r.buzhouWaves[node.id]||0,sortieVictory:result.battle.victory};
    if(result.battle.victory)note(result.state,'Bất Chu Sơn · đợt '+(index+1)+'/'+assault.waveCount);
  }
  if(result.battle.victory&&node?.pveEncounter&&finalEncounterClear){
    if(isMountainEncounter(node))farmSettleWin(result.state,q,now);
    result.state.world.pveLastClearDay={...(result.state.world.pveLastClearDay||{}),[node.id]:Math.floor(now/86400000)};
    const report=result.state.reports?.[0];
    // Legacy source loot remains quarantined. G01 local Mobile rewards below
    // use a separate approved policy and never infer a legacy item identity.
    // Combat V13 has no generic gear drop.
    if(node.lootRuleCandidates?.length&&report){
      if(report.itemDrop&&result.state.items.at(-1)===report.itemDrop)result.state.items.pop();
      report.itemDrop=null;
      report.genericItemDropSuppressed='SOURCE_FLOOR_RULE';
    }
    const party=result.state.heroes.filter(h=>(q.commanderIds??result.state.heroes.filter(x=>x.assigned).map(x=>x.id)).includes(h.id));
    // Keep legacy/source reward frequency unchanged; G01 still independently settles below.
    const drop=mountainReplay?null:rollPveLoot(node,q.seed,dropBonusForHeroes(party,equipmentSets,node.kind));
    if(drop){
      const award=resolvePveLootAward(drop,node,{inventoryCount:inventorySlots(result.state),inventoryCapacity:500});
      if(award?.kind==='item'&&!d08Item(award.item.mobileSourceId)?.hold)for(let i=0;i<award.granted;i++)result.state.items.push(award.item.id);
      // D08 holds unmatched item IDs: no invented fallback currency.
      if(award?.kind==='held'){const r=result.state.d08Runtime??={};(r.lootEscrow??=[]).push({battleId:q.battleId,nodeId:node.id,...drop});}
      if(report)report.sourceLoot={...drop,itemId:award?.item?.id??null,itemJoinEvidence:award?.join?.itemJoinEvidence??(award?.kind==='held'?'HOLD_LEGACY_SEMANTIC_JOIN':'NO_ELIGIBLE_DROP'),granted:award?.granted??0,skippedReason:award?.reason??null,fallbackResources:award?.fallbackResources??null,fallbackEvidence:award?.fallbackEvidence??null};
    }else if(report&&mountainReplay)report.sourceLoot={evidence:'TPE01_SOURCE_DAILY_GATE',granted:0,skippedReason:'SOURCE_NODE_DAILY_LIMIT',itemId:null,fallbackResources:null};
    else if(report&&node.lootRuleCandidates?.length)report.sourceLoot={evidence:'HOLD_LEGACY_SELECTOR',granted:0,skippedReason:'UNVERIFIED_OR_AMBIGUOUS_SELECTOR',itemId:null,fallbackResources:null};
  }
  if(result.battle.victory&&node?.pveEncounter&&finalEncounterClear){const local=settleLocalPveLoot(result.state,node,q,result.battle,now);if(local&&result.state.reports[0])result.state.reports[0].localLoot=local;}
  // Legacy route bonuses have no D08 reward entitlement; keep route in report, no invented grant.
  if(q?.sourceRoute&&result.state.reports[0])result.state.reports[0].sourceRoute={name:q.sourceRoute,evidence:'HOLD_UNVERIFIED_REWARD'};
  if(result.battle.victory&&q?.territoryOrder==='raid'){const site=territorySite(q.nodeId,result.state);if(site?.kind==='Dã địa'){recordD07(result.state,'landRaidWon',{level:site.level,target:site.id});recordXu(result.state,'xu-field-victory',site.id,false);r2FieldReward(result.state,'raid',site,now,ITEMS,bagFits,note);}}
  if(finalEncounterClear&&result.battle.victory&&node?.buzhouFloor)recordD07(result.state,'buzhouFloorWon',{floor:node.buzhouFloor});
  if(finalEncounterClear&&result.battle.victory&&node?.id?.startsWith('elfland:')){recordD07(result.state,'mountainFloorWon',{level:Number(node.id.split(':')[2]),target:node.id});recordXu(result.state,'xu-mountain-victory',node.id,!priorClear);}
  if(finalEncounterClear&&result.battle.victory&&node?.id?.startsWith('advanced:'))recordD07(result.state,'advancedBossWon',{bossId:Number(node.id.split(':')[1]),target:node.id});

  stageMarchReturn(result.state,q,result.battle,result.loot,now);
  if(result.battle.victory&&beginOccupation(result.state,q,territorySite(q.nodeId,result.state),now))note(result.state,'Chọn quân đồn trú để bắt đầu chiếm đóng.');
  else note(result.state,'Đội quân đang trở về thành.');
  return result;
}

// Dã địa auto: use the original auto combat resolver, no settlement before playback ends.
export const FIELD_PREPARATION_MS=10000;
const fieldAuto=(s,q)=>q.combatMode==='auto'&&((territorySite(q.nodeId,s)??WORLD_NODES.find(n=>n.id===q.nodeId))?.kind==='Dã địa');
function autoFieldProjection(state,q){
 const {input}=combat().marchInput(state,q);
 return {input,battle:combat().runtime.army(input)};
}
function startFieldPreparation(state,q,at){
 q.arrivedAt=at;q.outboundDuration=Math.max(1000,q.finishAt-q.startAt);
 g03Freeze(state,q,combat().marchInput);
 const {battle}=autoFieldProjection(state,q);
 const durations=battle.rounds.map(r=>Math.max(2000,Math.ceil(battlePlaybackMs(r.events||[]))+500));
 if(!durations.length)throw Error('FIELD_AUTO_NO_ROUNDS');
 q.autoBattle={round:0,durations,roundStartedAt:at};
 q.phase='PREPARING';q.finishAt=at+FIELD_PREPARATION_MS;
 note(state,'Đội quân đã đến dã địa · chuẩn bị giao chiến 10 giây.');
}
function advanceFieldBattle(state,q,at){
 const flow=q.autoBattle;
 if(!flow||!Array.isArray(flow.durations)||!flow.durations.length||!Number.isInteger(flow.round)||flow.round<0||flow.round>flow.durations.length)throw Error('INVALID_FIELD_AUTO_FLOW');
 if(flow.round<flow.durations.length){
  flow.round++;flow.roundStartedAt=at;q.phase='FIGHTING';q.finishAt=at+flow.durations[flow.round-1];return;
 }
 Object.assign(state,finishProductMarch(state,at).state);
}
// Take over at a round boundary only. Never replace an exchange already shown.
function takeFieldCommand(s,now,action){
 const q=s.queues.march,flow=q?.autoBattle;
 if(!q?.combatV13||q.combatMode!=='auto'||!q.arrivedAt||!q.battleInput||
    !['PREPARING','FIGHTING'].includes(q.phase)||!flow||q.battleId!==action.battleId||
    !action.armyId||action.armyId!==q.armyId||action.armyVersion!==q.version||
    flow.round!==action.round||flow.round>=flow.durations.length||now>=q.finishAt||
    g03TargetChanged(s,q))throw Error('Trận đã đổi trạng thái. Hãy kiểm tra lại quân lệnh.');
 const {input,battle}=autoFieldProjection(s,q);
 if(flow.round>=battle.rounds.length)throw Error('Hiệp cuối đã diễn ra.');
 const session=combat().runtime.session(input);
 for(let i=0;i<flow.round;i++)session.step({});
 const prefix=session.snapshot();
 if(prefix.finished||JSON.stringify(prefix.result?.rounds??[])!==JSON.stringify(battle.rounds.slice(0,flow.round)))
   throw Error('Không thể chuyển chỉ huy mà vẫn giữ nguyên các hiệp đã đánh.');
 q.battleCommands=prefix.commands;
 q.combatMode='manual';
 q.finishAt=q.arrivedAt;
 delete q.phase;
 delete q.autoBattle;
 note(s,'Đã nhận quyền chỉ huy từ hiệp '+(flow.round+1)+'.');
}
function stepManualBattle(state, now, command=null, automatic=false) {
  const q=state.queues?.march;
  if(!q||q.combatMode!=='manual'||!q.combatV13)throw new Error('Không có trận thủ công đang chờ mệnh lệnh.');
  if(now<q.finishAt)throw new Error('Đội quân chưa tới chiến trường.');
  const input=freezeManualBattle(state,q,combat().marchInput),session=combat().runtime.session(input);
  for(const previous of q.battleCommands??[])session.step(previous);
  if(automatic){session.complete();}
  else session.step(command??{});
  const snapshot=session.snapshot();q.arrivedAt??=now;q.battleCommands=snapshot.commands;
  if(snapshot.finished){const settled=finishProductMarch(state,now,snapshot.commands);Object.assign(state,settled.state);}
  else note(state,`Hiệp ${snapshot.round} · chọn chiến thuật tiếp theo.`);
  return snapshot;
}

// Read-only combat projection for the battlefield scene. Replaying the saved
// command prefix creates no settlement, receipt, casualties, or rewards.
export function inspectManualBattle(state) {
  const q=state.queues?.march;
  if(!q||!q.combatV13||!q.arrivedAt)return null;
  if(q.combatMode==='auto'&&['PREPARING','FIGHTING'].includes(q.phase)){
    const {input,battle}=autoFieldProjection(state,q),count=q.autoBattle.round;
    return {round:count,maxRounds:q.autoBattle.durations.length,finished:false,commands:[],result:count?{rounds:battle.rounds.slice(0,count)}:null,initialSides:input.sides};
  }
  if(q.combatMode!=='manual'||q.phase)return null;
  const input=combat().marchInput(state,q).input,session=combat().runtime.session(input);
  for(const command of q.battleCommands??[])session.step(command);
  return {...session.snapshot(),initialSides:input.sides};
}

function completeQueue(state, key, now, extraConstructionId=null) {
  const q = extraConstructionId?state.queues.extraConstruction?.[extraConstructionId]:state.queues[key];
  if (!q || q.finishAt > now) return;
  if(key==='march'&&q.phase==='OCCUPYING'){
    settleOccupation(state,now,(s,id)=>territoryCount(s)<territoryCapacity(s)&&landReachable(landReach(s,TERRITORY_HOME,territorySite),territorySite(id,s)));
    if(state.queues.march?.phase==='RETURNING'&&state.queues.march.finishAt<=now)completeQueue(state,key,now);
    return;
  }
  if(key==='march'&&q.phase==='RETURNING'){
    if(settleMarchReturn(state,now,storageCapacity,(s,m,b)=>settleSourceSquads(s,m,b,TROOPS,HEROES,(h,x)=>combat().heroStats(h,x))))note(state,'Đội quân đã trở về thành.');
    return;
  }
  if(key==='march'&&q.combatV13===true){
    if(q.phase==='PREPARING'||q.phase==='FIGHTING'){advanceFieldBattle(state,q,now);return;}
    if(q.phase==='MOVING')delete q.phase;
    if(g02Empty(state,q.nodeId)&&!q.battleInput&&q.territoryOrder!=='raid'){
      const duration=Math.max(1000,q.finishAt-q.startAt),site=territorySite(q.nodeId,state);
      q.returnPayload={remaining:{...q.troops},wounded:{},cargo:{},squads:q.sourceOwned?q.commanderIds.map((id,i)=>({id,stacks:(q.squadAllocation[i]||[]).map(t=>({...t}))})):[]};
      q.startAt=now;q.finishAt=now+duration;q.phase='RETURNING';q.combatMode='auto';q.uncontested=true;
      report(state,{type:'occupation',nodeId:q.nodeId,target:site.name,combatBattleId:q.battleId,at:now,uncontested:true,loot:{},returnStatus:'RETURNING',returnAt:q.finishAt});
      if(beginOccupation(state,q,site,now))note(state,'Thành không có quân thủ. Chọn quân đồn trú để tiếp quản.');
      return;
    }
    if(q.combatMode==='manual'){
      if(!q.arrivedAt){q.arrivedAt=now;g03Freeze(state,q,combat().marchInput);note(state,'Đội quân đã tới nơi · chọn mệnh lệnh cho từng hiệp.');}
      else if(!q.battleInput)freezeManualBattle(state,q,combat().marchInput);
      return;
    }
    if(fieldAuto(state,q)){startFieldPreparation(state,q,now);return;}
    // Resolve from pending queue; only replace state on successful atomic settlement.
    if(!q.battleInput)g03Freeze(state,q,combat().marchInput);
    const result=finishProductMarch(state,now);
    Object.assign(state,result.state);
    return;
  }
  if(extraConstructionId){delete state.queues.extraConstruction[extraConstructionId];if(!Object.keys(state.queues.extraConstruction).length)delete state.queues.extraConstruction;}
  else state.queues[key] = null;
  const queueKind=extraConstructionId?'construction':key;
  if (queueKind === 'construction') {
    const beforeUpgrades=state.stats.upgrades||0;
    if(q.cityId){
      const city=state.cities.find(row=>row.id===q.cityId&&!row.isCapital);
      if(city&&state.world.captures.includes(city.nodeId)){if(q.satelliteBuilding){city.buildings??={};city.plots??={};const old=q.satellitePlot?city.plots[q.satellitePlot]?.level||0:city.buildings[q.satelliteBuilding]||0;if(old+1===q.level&&normalizeSatelliteBuildings({[q.satelliteBuilding]:q.level})[q.satelliteBuilding]===q.level){if(q.satellitePlot)city.plots[q.satellitePlot]={buildingId:q.satelliteBuilding,level:q.level};else city.buildings[q.satelliteBuilding]=q.level;state.stats.upgrades++;note(state,city.name+' · '+q.satelliteBuilding+' cấp '+q.level);}}else if(q.satelliteClinic){city.clinicLevel=q.level;state.stats.upgrades++;note(state,city.name+' · Hồi Xuân Đường cấp '+q.level);}else {city.level=Math.min(30,q.level);state.stats.upgrades++;note(state,`${city.name} đã hoàn thành nâng cấp thành phụ cấp ${city.level}.`);}}
    }else if(q.plotId){
      const b=BUILDINGS.find(b=>b.id===q.buildingId),p=cityPlotRecord(state,q.plotId),quote=quoteCityPlot(state,q.plotId,q.buildingId,true);
      if(b&&quote&&!quote.landLocked&&!quote.uniqueLocked&&q.level===(p?.level||0)+1&&q.level<=b.maxLevel){
        if(quote.primary){state.levels[b.id]=q.level;state.cityPrimarySites[b.id]=q.plotId;}else state.cityPlots[q.plotId]={buildingId:b.id,level:q.level};
        state.stats.upgrades++;note(state,b.name+' · ô '+q.plotId.toUpperCase()+' đã hoàn thành cấp '+q.level+'.');
      }
    }else{
      if(q.primarySite)state.cityPrimarySites[q.buildingId]=q.primarySite;
      state.levels[q.buildingId] = Math.min(30, (state.levels[q.buildingId] || 0) + 1);
      state.stats.upgrades++;
      note(state, `${BUILDINGS.find(b => b.id === q.buildingId)?.name || 'Công trình'} đã hoàn thành cấp ${state.levels[q.buildingId]}.`);
    }
    if((state.stats.upgrades||0)>beforeUpgrades)recordD07(state,'developmentCompleted',{at:q.finishAt,kind:'construction'});
  } else if (queueKind === 'training') {
    state.army[q.troopId] = (state.army[q.troopId] || 0) + q.count;
    state.stats.troopsTrained += q.count;
    recordD07(state,'trainingCompleted',{at:q.finishAt,unitId:String(TROOPS.find(t=>t.id===q.troopId)?.mobileSourceId||''),count:q.count});
    note(state, `Đã huấn luyện ${q.count} ${TROOPS.find(t => t.id === q.troopId)?.name || 'quân sĩ'}.`);
  } else if (queueKind === 'research') {
    if(q.cityId&&!state.cities.some(c=>c.id===q.cityId&&state.world.captures.includes(c.nodeId)))return;
    if((state.technologies[q.techId]||0)+1!==q.level)return;
    state.technologies[q.techId]++;
    recordD07(state,'developmentCompleted',{at:q.finishAt,kind:'research'});
    note(state, `Khoa kỹ ${TECHNOLOGIES.find(t => t.id === q.techId)?.name || ''} tăng lên cấp ${state.technologies[q.techId]}.`);
  } else if (queueKind === 'march') {
    settleMarch(state, q, now);
  }
}

function seededRandom(seed) {
  let x = seed >>> 0;
  return () => { x = (x * 1664525 + 1013904223) >>> 0; return x / 0x100000000; };
}

function actionRoll(state, actionType, suffix) {
  let hash=2166136261;
  const counter=Math.max(0,Math.floor(Number(state.gameplay?.actions?.[actionType])||0));
  for(const ch of `${state.profile?.createdAt||0}|${state.profile?.name||''}|${actionType}|${counter}|${suffix}`){hash^=ch.charCodeAt(0);hash=Math.imul(hash,16777619);}
  return seededRandom(hash>>>0)();
}

function selectedGearProtection(state, itemId, operation, rank=0) {
  if(!itemId)return null;
  const item=ITEMS.find(row=>row.id===itemId),rule=gearProtectionRule(item);
  if(!rule||rule.operation!==operation||(rank<rule.minimumRank)||(rule.maximumRank!==undefined&&rank>rule.maximumRank)||!state.items.includes(itemId))throw new Error('Bùa bảo hộ không đúng thao tác hoặc điều kiện; vật phẩm chưa bị tiêu hao.');
  return {item,rule};
}

function openMobileChest(state,item,now) {
  const opening=item.mobileOpening;
  if(!opening?.rewards?.length)throw new Error('Rương nguồn chưa có danh sách vật phẩm mở ra.');
  const boxIndex=state.items.indexOf(item.id);
  if(boxIndex<0)throw new Error('Không tìm thấy rương trong túi đồ.');
  state.items.splice(boxIndex,1);
  if(opening.requiredKey){
    const key=ITEMS.find(row=>row.name===opening.requiredKey&&row.fieldProvenance?.mobileSourceId?.sourceTable==='vat-pham');
    const keyIndex=key?state.items.indexOf(key.id):-1;
    if(keyIndex<0)throw new Error(`Cần ${opening.requiredKey} để mở rương này.`);
    state.items.splice(keyIndex,1);
  }
  let rewards=opening.rewards;
  if(opening.mode!=='all'){
    const groupCounts=new Map();
    for(const reward of rewards){
      const group=String(reward.weightText||'').match(/^Nhóm\s+(\d+(?:[.,]\d+)?)\s*%/iu);
      if(group){const key=group[0];groupCounts.set(key,(groupCounts.get(key)||0)+1);}
    }
    const weights=rewards.map(reward=>{
      const text=String(reward.weightText||'');
      const group=text.match(/^Nhóm\s+(\d+(?:[.,]\d+)?)\s*%/iu);
      if(group)return (Number(group[1].replace(',','.'))||0)/Math.max(1,groupCounts.get(group[0])||1);
      const percent=text.match(/^(\d+(?:[.,]\d+)?)\s*%/);
      return percent?Number(percent[1].replace(',','.'))||0:null;
    });
    const exactWeights=weights.every(value=>value!==null)&&weights.some(value=>value>0);
    const normalizedWeights=exactWeights?weights:rewards.map(()=>1);
    const total=normalizedWeights.reduce((sum,value)=>sum+value,0);
    const sourceSeed=(Number(now)^Number(item.mobileSourceId||0)^state.stats.itemPurchases^state.reports.length)>>>0;
    let roll=seededRandom(sourceSeed)()*total;
    const selected=rewards.find((reward,index)=>{roll-=normalizedWeights[index];return roll<0;})||rewards.at(-1);
    rewards=[selected];
  }
  const resolved=rewards.map(reward=>{
    const [,category,sourceId]=String(reward.link||'').match(/^(vat-pham|phap-bao)\/(.+)$/)||[];
    const target=category?ITEMS.find(row=>row.mobileSourceId===sourceId&&row.fieldProvenance?.mobileSourceId?.sourceTable===category):null;
    if(!target)throw new Error(`Chưa có adapter runtime cho kết quả ${reward.link||reward.name}.`);
    if(archivedProductItem(sourceId)||d08Item(sourceId)?.hold)throw new Error(`Phần thưởng ${target.name} đang bảo lưu, rương chưa bị tiêu hao.`);
    const quantityText=String(reward.quantityText||'');
    const quantityMatch=quantityText.match(/[x×]\s*(\d+)/iu)||quantityText.match(/^(\d+)$/);
    return {target,count:Math.max(1,Math.min(500,Number(quantityMatch?.[1])||1))};
  });
  if(!bagFits(state,resolved.flatMap(row=>copiesOf(row.target.id,row.count))))throw new Error('Túi đồ chưa đủ chỗ để nhận hết vật phẩm trong rương.');
  for(const {target,count} of resolved)for(let i=0;i<count;i++)state.items.push(target.id);
  note(state,`Đã mở ${item.name}: ${resolved.map(row=>`${row.count>1?`${row.count}× `:''}${row.target.name}`).join(' · ')}.`);
}

const combatLabel = value => String(value||'').replace(/[đĐ]/g,'d').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('vi').trim();

function parseMobileArtifactEffect(item) {
  const text=String(item.mobileAbilityText||item.effect||'');
  const normalized=combatLabel(text);
  const modifiers={ownAttack:0,ownDefense:0,enemyAttackReduction:0,enemyDefenseReduction:0,ownTroopBonus:0,ownTroopRecovery:0,enemyTroopLoss:0};
  let parsedCount=0;
  const effectPattern=/(tang|giam|hoi)\s+(\d+(?:[.,]\d+)?)\s*%\s*([^,.;]+)/g;
  for(const match of normalized.matchAll(effectPattern)){
    const [,action,rawAmount,clause]=match;
    const amount=(Number(rawAmount.replace(',','.'))||0)/100;
    const enemy=/\b(dich|doi phuong)\b/.test(clause);
    const sign=action==='giam'?-1:1;
    let key=null,value=0;
    if(/cong kich|tan cong/.test(clause)){
      key=enemy?'enemyAttackReduction':'ownAttack';
      value=enemy?-sign*amount:sign*amount;
    }else if(/phong thu/.test(clause)){
      key=enemy?'enemyDefenseReduction':'ownDefense';
      value=enemy?-sign*amount:sign*amount;
    }else if(/so linh|binh luc|binh si|binh linh/.test(clause)){
      if(action==='hoi'&&!enemy)key='ownTroopRecovery';
      else if(enemy){key='enemyTroopLoss';value=-sign*amount;}
      else {key='ownTroopBonus';value=sign*amount;}
    }
    if(key){modifiers[key]+=value;parsedCount++;}
  }
  const unsupported=/vo hieu|khoa|cam than tien|nuot hieu qua|xua tan|tra lai|chan moi don|dua the luc|dot tinh luc|dot the luc|trung thanh|do ben|hiep nay|chi hieu luc|khong cho thay|\bneu\b|\bkhi\b/.test(normalized);
  return {
    modifiers,
    supported:parsedCount>0,
    status:parsedCount===0?'UNKNOWN':unsupported?'PARTIAL_UNKNOWN':'SOURCE_VALUES_SIMULATED_STACKING',
    evidence:item.fieldEvidence?.mobileAbilityText||'UNKNOWN'
  };
}

function sourcedCounterBonus(attackRows, defendRows, fallbackRatio) {
  const attackTotal=attackRows.reduce((sum,row)=>sum+row.count,0);
  const defendTotal=defendRows.reduce((sum,row)=>sum+row.count,0);
  if(!attackTotal||!defendTotal)return {bonus:0,sourceCoverage:0};
  let bonus=0,sourceCoverage=0;
  for(const attacker of attackRows){
    for(const defender of defendRows){
      const weight=(attacker.count/attackTotal)*(defender.count/defendTotal);
      const sourceRows=attacker.unit.mobileCounterRows;
      if(Array.isArray(sourceRows)&&sourceRows.length&&defender.unit.mobileClass){
        sourceCoverage+=weight;
        const defenderClass=combatLabel(defender.unit.mobileClass);
        const defenderName=combatLabel(defender.unit.name);
        for(const counter of sourceRows){
          const target=String(counter.target||'');
          const targetClass=combatLabel(target.split('(')[0]);
          const exception=target.match(/\(\s*trừ\s+(.+?)\s*\)/iu)?.[1];
          if(exception&&defenderName.includes(combatLabel(exception)))continue;
          if(targetClass&&(defenderClass===targetClass||defenderClass.includes(targetClass)||targetClass.includes(defenderClass))){
            bonus+=weight*(Number(counter.modifier)||0);
            break;
          }
        }
      }else if(attacker.unit.counter===defender.unit.role){
        bonus+=weight*fallbackRatio;
      }
    }
  }
  return {bonus,sourceCoverage};
}

function resolveArmyCombat(state, node, troops, seed) {
  const rng = seededRandom(seed);
  const heroList = state.heroes.filter(h => h.assigned).slice(0, 3);
  const heroProfile=heroCombatProfile(heroList,state,node.enemy?.element);
  const troopRows = Object.entries(troops).map(([id, count]) => ({ unit: TROOPS.find(t => t.id === id), count })).filter(x => x.unit && x.count > 0);
  const enemyRows=(node.enemy?.formation||[]).map(row=>({unit:TROOPS.find(t=>t.id===row.unitId),count:row.count})).filter(row=>row.unit&&row.count>0);
  const total = troopRows.reduce((n, row) => n + row.count, 0);
  const roles = troopRows.map(row => row.unit.role);
  const enemyRoles=enemyRows.map(row=>row.unit.role);
  const enemyTotal=enemyRows.reduce((n,row)=>n+row.count,0);
  const ownCounterRatio=troopRows.reduce((n,row)=>n+(enemyRoles.includes(row.unit.counter)?row.count:0),0)/Math.max(1,total);
  const enemyCounterRatio=enemyRows.reduce((n,row)=>n+(roles.includes(row.unit.counter)?row.count:0),0)/Math.max(1,enemyTotal);
  const ownSynergyRatio=troopRows.reduce((n,row)=>n+(roles.includes(row.unit.counter)?row.count:0),0)/Math.max(1,total);
  const enemySynergyRatio=enemyRows.reduce((n,row)=>n+(enemyRoles.includes(row.unit.counter)?row.count:0),0)/Math.max(1,enemyTotal);
  const ownCounterEvidence=sourcedCounterBonus(troopRows,enemyRows,0.2);
  const enemyCounterEvidence=sourcedCounterBonus(enemyRows,troopRows,0.2);
  const laneCount=rows=>Object.fromEntries(['front','rear','siege'].map(lane=>[lane,rows.reduce((n,row)=>n+(row.unit.lane===lane?row.count:0),0)]));
  const ownLanes=laneCount(troopRows),enemyLanes=laneCount(enemyRows);
  const ownBalanced=ownLanes.front>0&&(ownLanes.rear+ownLanes.siege)>0;
  const enemyBalanced=enemyLanes.front>0&&(enemyLanes.rear+enemyLanes.siege)>0;
  const formationBonus=1+Math.min(0.42,ownSynergyRatio*0.14+(ownCounterEvidence.sourceCoverage?0:ownCounterRatio*0.14)+(ownBalanced?0.05:0));
  const heroBonus = heroList.reduce((n, h) => n + heroPower(h, state), 0) * 0.55;
  const ownPower = Math.max(1, armyPower(state, troops) * (1+heroProfile.bonuses.artifactOwnTroopBonus) * formationBonus + heroBonus);
  const treatyBonus=state.world.treaties.includes(node.id)?0.88:1;
  const enemyPower = Math.max(80, node.power * (1 + Math.max(0, node.chapter - 1) * 0.035) * treatyBonus * (1+(enemyCounterEvidence.sourceCoverage?0:enemyCounterRatio*0.14)+enemySynergyRatio*0.06+(enemyBalanced?0.04:0)) * (1-heroProfile.bonuses.artifactEnemyTroopLoss));
  const initiative = troopRows.reduce((n, row) => n + (row.unit.speed+row.unit.range*0.3) * row.count, 0) / Math.max(1, total);
  const enemyInitiative=enemyRows.reduce((n,row)=>n+(row.unit.speed+row.unit.range*0.3)*row.count,0)/Math.max(1,enemyTotal);
  const tactics={
    ambush:{opening:0.2}, fortress:{health:1.18,defense:0.06}, charge:{opening:0.18},
    arcane:{attack:0.09}, mandate:{health:1.14,attack:0.08,defense:0.04}
  };
  const tactic=tactics[node.enemy?.tactic?.id]||{};
  const enemyHealthBase=enemyPower*(tactic.health||1)*(enemyBalanced?1.04:1);
  const rounds = [];
  const troopHealthResearch=(state.technologies['tech-12']||0)*technologyRate('tech-12',0.02);
  const ownHealthBase=ownPower * (1 + state.morale / 500 + troopHealthResearch + heroProfile.bonuses.formation + heroProfile.bonuses.artifactOwnTroopRecovery);
  let ownHealth = ownHealthBase;
  let enemyHealth = enemyHealthBase;
  let round = 0;
  while (ownHealth > 0 && enemyHealth > 0 && round < 6) {
    round++;
    const enemyDefense=Math.min(0.26,enemyCounterRatio*0.08+(tactic.defense||0));
    const ownCounterDamage=ownCounterEvidence.sourceCoverage?ownCounterEvidence.bonus:ownCounterRatio*0.2;
    const enemyCounterDamage=enemyCounterEvidence.sourceCoverage?enemyCounterEvidence.bonus:enemyCounterRatio*0.2;
    const baseOwnDamage = Math.max(1, ownPower * (0.19 + rng() * 0.11) * (1+ownCounterDamage+(ownBalanced?0.06:0)+heroProfile.bonuses.attack+heroProfile.bonuses.artifactArmyAttack+(round===1?heroProfile.bonuses.opening:0)) * (1-enemyDefense) * (1+heroProfile.bonuses.artifactEnemyDefenseReduction) * (round === 1 && initiative > 10 ? 1.13 : 1));
    const ownDamage = Math.max(1,baseOwnDamage*(1+heroProfile.bonuses.elementMatchup));
    const researchDefense=Math.min(0.24,(state.technologies['tech-11']||0)*technologyRate('tech-11',0.004));
    const npcOpening=round===1&&enemyInitiative>initiative?(tactic.opening||0.1):0;
    const enemyDamage = Math.max(1, enemyPower * (0.17 + rng() * 0.12) * (1+enemyCounterDamage+enemySynergyRatio*0.04+(tactic.attack||0)+npcOpening) * (enemyBalanced?1.04:1) * Math.max(0.55,1-heroProfile.bonuses.defense-heroProfile.bonuses.artifactArmyDefense-researchDefense-heroProfile.bonuses.artifactEnemyAttackReduction) * Math.max(0.8,1-heroProfile.bonuses.elementMatchup*0.6) * (round === 1 && initiative < 6 ? 1.12 : 1));
    const activeSkills=heroProfile.skills.filter(skill=>skill.triggerRound===round);
    let skillDamage=0,shieldRatio=0,healing=0;
    for(const skill of activeSkills){
      if(skill.active==='damage')skillDamage+=ownPower*skill.coefficient;
      else if(skill.active==='shield')shieldRatio+=skill.coefficient;
      else if(skill.active==='heal')healing+=ownHealthBase*skill.coefficient;
    }
    const actualEnemyDamage=Math.max(1,enemyDamage*(1-Math.min(0.45,shieldRatio)));
    const shieldedDamage=Math.max(0,enemyDamage-actualEnemyDamage);
    enemyHealth -= ownDamage+skillDamage;
    const damagedOwnHealth=clamp(ownHealth-actualEnemyDamage,0,ownHealthBase);
    const skillHealing=Math.min(ownHealthBase*0.35,healing,ownHealthBase-damagedOwnHealth);
    ownHealth=damagedOwnHealth+skillHealing;
    rounds.push({ round, ownDamage: Math.round(ownDamage),elementDamage:Math.round(ownDamage-baseOwnDamage),skillDamage:Math.round(skillDamage), enemyDamage: Math.round(actualEnemyDamage),
      ownMorale: Math.max(0, Math.round(ownHealth / ownPower * 100)), enemyMorale:Math.max(0,Math.round(enemyHealth/enemyHealthBase*100)),
      shieldedDamage:Math.round(shieldedDamage),skillHealing:Math.round(skillHealing),activeSkills:activeSkills.map(skill=>skill.activeName) });
  }
  const victory = enemyHealth <= 0 || (ownHealth > enemyHealth * 0.72 && ownHealth > 0);
  const casualtyRatio = clamp((victory ? 0.035 + (enemyPower / ownPower) * 0.07 : 0.24 + rng() * 0.2) - Math.min(0.04,(state.levels.wall||0)*0.001), 0.025, 0.62);
  const dead = {}, wounded = {};
  for (const row of troopRows) {
    const lost = Math.min(row.count, Math.floor(row.count * casualtyRatio * (0.78 + rng() * 0.46)));
    const injured = Math.min(row.count - lost, Math.floor(lost * 0.8));
    if (lost) dead[row.unit.id] = lost - injured;
    if (injured) wounded[row.unit.id] = injured;
  }
  const enemyCasualtyRatio=clamp(victory?0.22+ownPower/Math.max(1,enemyPower)*0.13:0.08+rng()*0.05,0.06,0.55);
  const enemyCasualties=Object.fromEntries(enemyRows.map(row=>[row.unit.id,Math.min(row.count,Math.floor(row.count*enemyCasualtyRatio*(0.8+rng()*0.4))) ]).filter(([,count])=>count>0));
  return { victory, ownPower: Math.round(ownPower), enemyPower: Math.round(enemyPower), rounds, dead, wounded, total,
    enemyCommander:node.enemy?.commander||'Đội quân NPC',enemyTactic:node.enemy?.tactic?.name||'Đội hình dã chiến',
    enemyFormation:enemyRows.map(row=>({unitId:row.unit.id,count:row.count})),enemyCasualties,
    enemyElement:node.enemy?.element||null,
    matchup:{ownCounterAdvantage:Math.round((ownCounterEvidence.sourceCoverage?ownCounterEvidence.bonus:ownCounterRatio)*100),enemyCounterAdvantage:Math.round((enemyCounterEvidence.sourceCoverage?enemyCounterEvidence.bonus:enemyCounterRatio)*100),counterEvidence:ownCounterEvidence.sourceCoverage>0?'MIXED':'SIMULATED',heroElementAdvantage:Math.round(heroProfile.bonuses.elementMatchup*10000)/100,ownBalanced,enemyBalanced,sourceArtifacts:heroProfile.sourceArtifacts.map(({heroId,item,modifiers,supported,status,evidence})=>({heroId,itemId:item.id,sourceId:item.mobileSourceId,name:item.name,ability:item.mobileAbilityText,modifiers,supported,status,evidence}))},
    heroNames: heroList.map(h => HEROES.find(def => def.id === h.id)?.name || h.id), heroSkills:heroProfile.names, skillBonuses:heroProfile.bonuses };
}

function resolveImmortalDuel(state, heroes, enemy, ownPower, enemyPower, seed, profile) {
  const rng=seededRandom(seed);
  const ownInitiative=heroes.reduce((sum,hero)=>{
    const data=HEROES.find(row=>row.id===hero.id);
    return sum+(data?data.wisdom+data.attack*.2:0);
  },0)/Math.max(1,heroes.length);
  const enemyInitiative=42+Math.min(24,enemy.rank*.025)+(enemy.tactic.initiative||0);
  const ownHealthBase=Math.max(1,ownPower*(1+state.morale/500+profile.bonuses.formation+profile.bonuses.defense*.25));
  const enemyHealthBase=Math.max(1,enemyPower*(enemy.tactic.health||1));
  const heroDefenseResearch=(state.technologies['tech-18']||0)*technologyRate('tech-18',0.02);
  let ownHealth=ownHealthBase,enemyHealth=enemyHealthBase;
  const rounds=[];

  for(let round=1;round<=6&&ownHealth>0&&enemyHealth>0;round++){
    const activeSkills=profile.skills.filter(skill=>skill.triggerRound===round);
    let skillDamage=0,shieldRatio=0,healing=0;
    for(const skill of activeSkills){
      if(skill.active==='damage')skillDamage+=ownPower*skill.coefficient;
      else if(skill.active==='shield')shieldRatio+=skill.coefficient;
      else if(skill.active==='heal')healing+=ownHealthBase*skill.coefficient;
    }
    const ownDamage=ownPower*(.19+rng()*.11)*Math.max(.65,1+profile.bonuses.attack+(round===1?profile.bonuses.opening:0)+profile.bonuses.elementMatchup-(enemy.tactic.defense||0));
    const rawEnemyDamage=enemyPower*(.17+rng()*.12)*(1+(enemy.tactic.attack||0))*Math.max(.55,1-profile.bonuses.defense-heroDefenseResearch);
    const ownsFirst=ownInitiative+rng()*7>=enemyInitiative+rng()*7;
    let actualOwnDamage=0,actualSkillDamage=0,actualEnemyDamage=0,shieldedDamage=0,skillHealing=0;
    const ownStrike=()=>{
      if(ownHealth<=0||enemyHealth<=0)return;
      const before=enemyHealth;
      enemyHealth=Math.max(0,enemyHealth-ownDamage-skillDamage);
      actualOwnDamage=Math.min(before,ownDamage);
      actualSkillDamage=Math.min(Math.max(0,before-actualOwnDamage),skillDamage);
    };
    const enemyStrike=()=>{
      if(enemyHealth<=0||ownHealth<=0)return;
      const mitigation=Math.min(.45,shieldRatio);
      shieldedDamage=rawEnemyDamage*mitigation;
      const damage=Math.max(0,rawEnemyDamage-shieldedDamage);
      actualEnemyDamage=Math.min(ownHealth,damage);
      ownHealth=Math.max(0,ownHealth-damage);
    };
    const recover=()=>{
      if(ownHealth<=0||healing<=0)return;
      const before=ownHealth;
      ownHealth=Math.min(ownHealthBase,ownHealth+Math.min(ownHealthBase*.35,healing));
      skillHealing=ownHealth-before;
    };
    if(ownsFirst){ownStrike();enemyStrike();recover();}
    else{enemyStrike();recover();ownStrike();}
    rounds.push({
      round,ownDamage:Math.round(actualOwnDamage),skillDamage:Math.round(actualSkillDamage),
      enemyDamage:Math.round(actualEnemyDamage),shieldedDamage:Math.round(shieldedDamage),skillHealing:Math.round(skillHealing),
      ownMorale:Math.max(0,Math.round(ownHealth/ownHealthBase*100)),
      enemyMorale:Math.max(0,Math.round(enemyHealth/enemyHealthBase*100)),
      turnOrder:ownsFirst?'Thần tiên ra chiêu trước':`${enemy.name} ra chiêu trước`,
      activeSkills:activeSkills.map(skill=>skill.activeName)
    });
  }
  const ownRemaining=ownHealth/ownHealthBase,enemyRemaining=enemyHealth/enemyHealthBase;
  return {
    victory:enemyHealth<=0||(ownHealth>0&&ownRemaining>=enemyRemaining),
    ownPower:Math.round(ownPower),enemyPower:Math.round(enemyPower),rounds,
    heroSkills:profile.names,skillBonuses:profile.bonuses,
    duelEnemy:{name:enemy.name,element:enemy.element,tactic:enemy.tactic.name},
    remainingHealth:{own:Math.round(ownRemaining*100),enemy:Math.round(enemyRemaining*100)}
  };
}

function settleMarch(state, q, now) {
  const node = WORLD_NODES.find(n => n.id === q.nodeId);
  if (!node) { credit(state, q.troops); return; }
  const battle = resolveArmyCombat(state, node, q.troops, q.seed);
  for (const [id, count] of Object.entries(q.troops)) {
    const casualties = (battle.dead[id] || 0) + (battle.wounded[id] || 0);
    const survivors = Math.max(0, count - casualties);
    state.army[id] = (state.army[id] || 0) + survivors;
    state.wounded[id] = (state.wounded[id] || 0) + (battle.wounded[id] || 0);
  }
  state.stats.battles++;
  state.heroes.filter(hero=>hero.assigned).forEach(hero=>awardHeroAffinity(hero,battle.victory?Math.min(4,2+Math.floor(node.chapter/3)):1));
  if (battle.victory) {
    state.stats.victories++;
    const chapterProgress=state.world.chapterProgress[String(node.chapter)]||(state.world.chapterProgress[String(node.chapter)]={wins:0,fieldWins:0,citiesCaptured:0});
    chapterProgress.wins++;
    state.fame += 10 + node.chapter * 3;
    credit(state, node.loot);
    if (node.kind === 'Danh thành' && !state.world.captures.includes(node.id)) {
      state.world.captures.push(node.id);
      state.stats.citiesCaptured++;
      chapterProgress.citiesCaptured++;
      state.world.treaties=state.world.treaties.filter(id=>id!==node.id);
      if(!state.cities.some(city=>city.nodeId===node.id)){
        const city={id:node.id,nodeId:node.id,name:node.name,level:1,population:70+node.chapter*8,isCapital:false,resources:satelliteStock({}),morale:82,taxRate:20,laborRate:100,buildings:{},plots:{},army:{},clinicLevel:0};
        state.cities.push(city);
        state.population=Math.min(250_000,state.population+city.population);
      }
    }
    if (node.kind !== 'Danh thành') {
      chapterProgress.fieldWins++;
      state.world.storyStage = Math.max(state.world.storyStage, node.chapter * 3);
    }
  }
  const rewardRng = seededRandom(q.seed ^ 0x9e3779b9);
  let itemDrop = null;
  if (battle.victory && rewardRng() < 0.3) {
    const dropPool = ITEMS.filter(item => item.type !== 'vật phẩm' && item.tier <= Math.min(5, 1 + Math.floor(node.chapter / 2)));
    itemDrop = dropPool[Math.floor(rewardRng() * dropPool.length)] || null;
    if(itemDrop){if(bagFits(state,[itemDrop.id]))state.items.push(itemDrop.id);else (state.d08Runtime.itemEscrow??=[]).push(itemDrop.id);}
  }
  let endingReward = null;
  if (battle.victory && node.isBoss && !state.world.campaignComplete) {
    endingReward = { food:12000, timber:10000, stone:8000, iron:6000, gold:12000, jade:24 };
    credit(state, endingReward);
    state.world.campaignComplete = true;
    state.stats.bossesDefeated++;
    state.world.storyStage = 24;
    state.fame += 1000;
  }
  const entry = { type: 'army', target: node.name, targetKind: node.kind, victory: battle.victory, ...battle,
    loot: battle.victory ? Object.fromEntries(Object.keys({ ...node.loot, ...(endingReward || {}) }).map(key=>[key,(node.loot[key]||0)+(endingReward?.[key]||0)])) : {}, itemDrop: itemDrop?.id || null, troopsSent: { ...q.troops }, campaignEnding: Boolean(endingReward), evidence: 'SIMULATED' };
  report(state, entry);
  note(state, battle.victory && endingReward ? 'Trụ Vương bại trận. Phong Thần nghiệp định; thiên hạ vẫn có thể tiếp tục chinh phục.' : battle.victory ? `${node.name} chiến thắng, quân đội khải hoàn.` : `Tại ${node.name} gặp trở lực; quân sĩ đã rút lui.`);
  state.morale = clamp(state.morale + (battle.victory ? 2 : -5), 0, 100);
}

export function advance(state, now = Date.now()) {
  now=Math.max(now,Number(state.lastTickAt)||0,Number(state.d08Runtime?.settledAt)||0);
  let current=state,elapsed=0,salaryHours=0;const start=Math.max(Number(state.lastTickAt)||now,Number(state.d08Runtime?.settledAt)||0);
  // Resolve real queue and buff boundaries before accruing subsequent production.
  // Do not reset the account's eight-hour production or 24-hour salary budget at each slice.
  for(let i=0;i<256;i++){
    const at=Math.max(Number(current.lastTickAt)||start,Number(current.d08Runtime?.settledAt)||0),q=current.queues||{},d=current.d08Runtime||{};
    const events=[GOV_R3_EFFECTIVE_AT,...Object.values(d.heroProgressionR2?.rooms||{}).map(x=>x.finishAt),q.construction?.finishAt,q.training?.finishAt,q.research?.finishAt,...Object.values(q.extraConstruction||{}).map(x=>x.finishAt),...Object.values(q.extraTraining||{}).map(x=>x.finishAt),...(current.cities||[]).flatMap(c=>Object.values(c.trainingJobs||{}).map(x=>x.finishAt)),d.blueprintCraft?.job?.finishAt,...Object.values(d.cityBlueprintCraft||{}).map(x=>x.job?.finishAt),...(current.gameplay?.itemBuffs||[]).map(x=>x.expiresAt),...[...(d.treatment?.batches||[]),...Object.entries(d.satelliteWounds||{}).filter(([id])=>current.cities.some(c=>c.id===id&&current.world.captures.includes(c.nodeId))).flatMap(([,bs])=>bs)].map(b=>b.status==='ADMITTED'?b.finishAt:b.deadline),...Object.values(d.convoys||{}).filter(x=>x.status==='MOVING').map(x=>x.arriveAt),...Object.values(d.convoys||{}).filter(x=>x.status==='RETURNING').map(x=>x.returnAt),...Object.values(d.landMoves||{}).filter(x=>x.status!=='STRANDED').map(x=>x.finishAt),...g03Orders(current).filter(x=>g03Due(x,now)).map(x=>x.finishAt),current.world?.territoryThreat?.finishAt];
    const boundary=Math.min(now,...events.filter(t=>Number.isFinite(t)&&t>at&&t<now));
    const part=advanceSegment(current,boundary,Math.max(0,OFFLINE_CAP_SECONDS-elapsed),Math.max(0,24-salaryHours),boundary===now);
    elapsed+=part.elapsedSeconds;salaryHours+=Math.min(Math.max(0,24-salaryHours),Math.max(0,boundary-at)/3600000);current=part.state;
    if(boundary===now)return {state:current,elapsedSeconds:elapsed,offlineCapped:(now-start)/1000>OFFLINE_CAP_SECONDS};
  }
  const part=advanceSegment(current,now,Math.max(0,OFFLINE_CAP_SECONDS-elapsed),Math.max(0,24-salaryHours),true);return {state:part.state,elapsedSeconds:elapsed+part.elapsedSeconds,offlineCapped:(now-start)/1000>OFFLINE_CAP_SECONDS};
}
function advanceSegment(state, now, productionBudget, salaryBudget, finalTick) {
  const beforeHeroHigh=Math.max(0,...state.heroes.map(h=>h.highestLevel||h.level||0));
  const next = migrateSave(state, now);
  now=Math.max(now,next.lastTickAt);
  registerWounds(next,TROOPS,next.lastTickAt);
  const rawElapsed = Math.max(0, (now - next.lastTickAt) / 1000);
  const elapsed = Math.min(rawElapsed, productionBudget);
  if (elapsed > 0) {
    const perHour = productionPerHour(next);
    for (const key of RESOURCE_KEYS) {
      const upkeepPerHour = key === 'food' ? foodUpkeepPerHour(next)*(1+governanceEffect(next,'foodUpkeep')) : 0;
      const cap=Math.max(next.resources[key],storageCapacity(next,key));
      next.resources[key] = clamp(next.resources[key] + (perHour[key] - upkeepPerHour) * elapsed / 3600, 0, cap);
    }
    const hours=elapsed/3600;
    const popCap=capitalPopulationCapacity(next),growth=cityPopulationGrowthPerHour(next);
    next.population=Math.min(Math.max(next.population,popCap),next.population+growth*hours);
    next.morale=clamp(next.morale+hours*(.12-.006*effectiveTax(next)),0,100);
    advanceSatellites(next,hours);
    tickLandSupply(next,TROOPS,hours);
    next.world.marketDay += elapsed / 86_400;
  }
  if(next.settings.combatV13&&rawElapsed>0)settleSalary(next,Math.min(salaryBudget,rawElapsed/3600));
  for(const [city,id] of Object.entries(next.d08Runtime?.governors||{}))if(g03Busy(next,id))delete next.d08Runtime.governors[city];
  normalizeGovernors(next);
  // Accrue only the idle segment; army settlement follows this tick.
  tickMilitaryEnergy(next,now);
  next.lastTickAt = now;
  normalizeD08State(next);
  completeQueue(next, 'construction', now);
  for(const [id,q] of Object.entries(next.queues.extraConstruction||{}))if(q.finishAt<=now)completeQueue(next,'construction',now,id);
  completeQueue(next, 'training', now);
  for(const [id,q] of Object.entries(next.queues.extraTraining||{}))if(q.finishAt<=now){delete next.queues.extraTraining[id];next.army[q.troopId]=(next.army[q.troopId]||0)+q.count;next.stats.troopsTrained+=q.count;recordD07(next,'trainingCompleted',{at:q.finishAt,unitId:String(TROOPS.find(t=>t.id===q.troopId)?.mobileSourceId||''),count:q.count});note(next,'Binh doanh '+id.toUpperCase()+' hoàn thành '+q.count+' quân.');}
  if(next.queues.extraTraining&&!Object.keys(next.queues.extraTraining).length)delete next.queues.extraTraining;
  for(const c of next.cities.filter(c=>!c.isCapital&&next.world.captures.includes(c.nodeId)))for(const [id,q] of Object.entries(c.trainingJobs||{}))if(q.finishAt<=now){delete c.trainingJobs[id];c.army[q.troopId]=(c.army[q.troopId]||0)+q.count;next.stats.troopsTrained+=q.count;recordD07(next,'trainingCompleted',{at:q.finishAt,unitId:String(TROOPS.find(t=>t.id===q.troopId)?.mobileSourceId||''),count:q.count});note(next,c.name+' · hoàn thành '+q.count+' quân dự bị.');}
  completeQueue(next, 'research', now);
  const craft=next.d08Runtime.blueprintCraft,job=craft?.job;
  if(job&&job.finishAt<=now&&bagFits(next,copiesOf(job.itemId,job.count))){
    const item=ITEMS.find(i=>i.id===job.itemId&&String(i.mobileSourceId)==='4906');
    if(item&&Number.isSafeInteger(job.count)&&job.count>=1&&job.count<=3){
      next.items.push(...Array(job.count).fill(item.id));delete craft.job;
      note(next,'Xưởng đã hoàn thành '+job.count+' Bản Vẽ Xây Dựng.');
    }
  }
  for(const [cityId,craft] of Object.entries(next.d08Runtime.cityBlueprintCraft||{})){
    const job=craft.job;if(!job||job.finishAt>now||!next.cities.some(c=>c.id===cityId&&next.world.captures.includes(c.nodeId))||!bagFits(next,copiesOf(job.itemId,job.count)))continue;
    const item=ITEMS.find(i=>i.id===job.itemId&&String(i.mobileSourceId)==='4906');if(!item)continue;
    next.items.push(...Array(job.count).fill(item.id));delete craft.job;note(next,cityId+' · hoàn thành '+job.count+' bản vẽ.');
  }
  const defendNpc=({sent,enemy,seed,battleId,shortage=0})=>{const rt=combat().runtime,h=Object.values(rt.index.heroes)[0],side=(stacks)=>({heroId:h.id,level:Math.max(1,h.baseLevel||1),mana:0,maxMana:0,vitality:100,maxVitality:100,commandAttack:0,commandDefense:0,equippedArtifactIds:[],stacks});return rt.army({battleId,seed,sides:[{...side(Object.entries(sent).map(([id,count])=>({id,count}))),armyAttack:-.3*shortage,armyDefense:-.3*shortage},side(enemy)],policy:{maxRounds:50,damageScale:.24,enableBalanceV12:true,nativeHp:true,exactD02:true,defenderSide:0,defenderWinsTimeout:true}});};
  const defendTerritory=input=>resolveGovernorTerritoryDefense(next,input,defendNpc);
  // Process already-due ownership loss before simultaneous expedition arrivals.
  for(let i=0;i<64;i++){
    const threat=next.world.territoryThreat,defenseAt=threat?.finishAt<=now?threat.finishAt:Infinity;
    const supplyAt=Math.min(Infinity,...Object.values(next.d08Runtime?.convoys||{}).filter(q=>q.supplyArmyId&&q.status==='MOVING'&&q.arriveAt<=now).map(q=>q.arriveAt));
    const at=Math.min(defenseAt,supplyAt);if(!Number.isFinite(at))break;
    if(defenseAt===at){advanceG03(next,at-1);const hit=interceptConvoy(next,at,storageCapacity,TROOPS,defendNpc);if(hit)report(next,hit);else{const defense=territoryThreatTick(next,at,defendTerritory,(s,site,force,wounds,when)=>stageDefenseReturn(s,site,force,wounds,when,TROOPS));if(defense){report(next,defense);note(next,defense.territoryOutcome+' · '+defense.target);}}}
    advanceG03(next,at);settleConvoys(next,at,storageCapacity,TROOPS);
  }
  advanceG03(next,now);registerWounds(next,TROOPS,now);
  if(next.settings.combatV13&&finalTick)tickG02(next,now,defendNpc);
  if(next.settings.combatV13){const intercept=interceptConvoy(next,now,storageCapacity,TROOPS,defendNpc);if(intercept){report(next,intercept);note(next,'Đoàn vận tải giao chiến · '+(intercept.victory?'thắng':'thua'));}}
  settleConvoys(next,now,storageCapacity,TROOPS);
  settleLandMoves(next,now,TROOPS);
  settleReturnCargo(next,storageCapacity);
  if(next.settings.combatV13&&(finalTick||next.world.territoryThreat)){const beforeThreat=next.world.territoryThreat?.nodeId;const defense=territoryThreatTick(next,now,defendTerritory,(s,site,force,wounds,at)=>stageDefenseReturn(s,site,force,wounds,at,TROOPS));if(defense){report(next,defense);note(next,defense.territoryOutcome+' · '+defense.target);}else if(!beforeThreat&&next.world.territoryThreat)note(next,'Quân NPC đang tiến tới '+(territorySite(next.world.territoryThreat.nodeId,next)?.name||'lãnh thổ')+'!');}
  settleLandMoves(next,now,TROOPS);
  tickTreatment(next,TROOPS,now);
  tickCityTreatment(next,TROOPS,now);
  if(next.settings.combatV13){const busy=new Map(next.heroes.filter(h=>g03Busy(next,h.id)||!next.cities.some(c=>c.id===g03Station(next,h.id)&&(c.isCapital||next.world.captures.includes(c.nodeId)))).map(h=>[h.id,{combatMana:h.combatMana,combatVitality:h.combatVitality,combatUpdatedAt:now}]));const recovered=combat().recover(next,now);for(const h of recovered.heroes)if(busy.has(h.id))Object.assign(h,busy.get(h.id));Object.assign(next,recovered);g03View(next);}
  g03SettleCargo(next,storageCapacity);
  r2TickRooms(next,now,ITEMS,bagFits,awardHeroXp,recordD07,note);
  recordXuMilestones(next,beforeHeroHigh);
  updateTutorial(next);
  return { state: g03View(next), elapsedSeconds: elapsed, offlineCapped: rawElapsed > OFFLINE_CAP_SECONDS };
}

export function doAction(state, action, now = Date.now()) {
 const id=d08CommandId(action),base=g03View(normalizeD08State(clone(state)));
 if(id&&Object.hasOwn(base.d08Runtime.receipts,id))return base;
 now=Math.max(now,base.lastTickAt);
 const next=migrateSave(doG03Action(base,action,now),now);
 if(['recruit','recruitEarned','redeemHeroHunt','chooseEventReward','useItem'].includes(action.type)&&next.stats.heroesRecruited>base.stats.heroesRecruited)for(const h of next.heroes.filter(h=>!base.heroes.some(old=>old.id===h.id)))recordD07(next,'heroRecruited',{target:h.id});
 completeHeroHunts(next,now,action.type);
 if(action.type==='ascendHero')recordD07(next,'heroAscended');
 if(action.type==='equip'&&ITEMS.find(i=>i.id===action.itemId)?.mobileSourceId)recordD07(next,'eligibleGearEquipped');
 if(action.type==='setSourceTroops'&&Number(action.count)>0){const a=base.heroes.find(h=>h.id===action.heroId),b=next.heroes.find(h=>h.id===action.heroId);if(JSON.stringify(a?.sourceSquad)!==JSON.stringify(b?.sourceSquad))recordD07(next,'squadAssigned');}
 if(action.type==='guild'&&!base.world.guildLevel&&next.world.guildLevel)recordD07(next,'allianceJoined');
 if(action.type==='guildDonate'&&next.gameplay.guildDonation>base.gameplay.guildDonation)recordD07(next,'allianceContributionSettled',{order:id||'donate:'+next.d08Runtime.eventSerial,volume:Math.max(0,next.gameplay.guildDonation-base.gameplay.guildDonation)});
 if(action.type==='enhanceGear'){const old=base.heroes.find(h=>h.id===action.heroId)?.gearEnhancements?.[action.itemId]?.rank||0,lv=next.heroes.find(h=>h.id===action.heroId)?.gearEnhancements?.[action.itemId]?.rank||0;if(lv>old)recordD07(next,'gearEnhanceSucceeded');}

 if(action.type==='duel'&&action.mode==='tower'&&next.world.towerFloor>base.world.towerFloor)recordD07(next,'towerFloorWon',{level:next.world.towerFloor});
 if(action.type==='duel'&&action.mode==='tower'&&next.world.towerFloor>base.world.towerFloor)recordXu(next,'xu-campaign-victory','tower:'+next.world.towerFloor,true);
 recordXuMilestones(next,Math.max(0,...base.heroes.map(h=>h.highestLevel||h.level||0)));
 updateTutorial(next);
 if(id){normalizeD08State(next);Object.defineProperty(next.d08Runtime.receipts,id,{value:{type:action.type,at:now},enumerable:true,writable:true,configurable:true});}
 return g03View(next);
}
function advanceG03(s,now){
 for(let i=0;i<64;i++){
  const pending=g03Orders(s).filter(q=>g03Due(q,now)).sort((a,b)=>a.finishAt-b.finishAt||a.armyId.localeCompare(b.armyId));if(!pending.length)break;
  const q=pending[0],at=q.finishAt;g03Consume(q,at);if(q.finishAt>at)continue;
  if(q.phase==='REDEPLOYING'){g03SettleRedeploy(s,q,at);continue;}
  if(g03CancelStaleOccupation(s,q,at,p03ReturnLeg))continue;
  if(g03OriginLost(s,q,at,p03ReturnLeg)){g03View(s);continue;}
  const origin=q.returnCityId||'capital';if(!s.cities.some(c=>c.id===origin&&(c.isCapital||s.world.captures.includes(c.nodeId)))){q.phase='STRANDED';continue;}
  if(['MOVING','PREPARING'].includes(q.phase)&&g03TargetChanged(s,q)){g03Recall(s,q,at,null,p03ReturnLeg);continue;}
  const before={...q},out=g03Scope(s,{origin,party:q.commanderIds,order:q,buffs:q.boundBattleBuffs||[]},x=>completeQueue(x,'march',at));g03Finish(s,before,out,at,p03ReturnLeg);
 }
 for(const q of g03Orders(s)){g03Consume(q,now);if(!g03CancelStaleOccupation(s,q,now,p03ReturnLeg))g03OriginLost(s,q,now,p03ReturnLeg);}return g03View(s);
}
// Owner-authorized tower admission and replay settlement. Frozen duel resolver
// receives an isolated floor/party projection; canonical progress never regresses.
function runFreeTower(s,a,now){
 const entry=towerEntry(s,now);if(!entry.unlocked)throw Error('Phong Thần Tháp cần thành cấp 5 và thần tiên từng đạt cấp 20');if(!entry.remaining)throw Error('Hết 10 lượt Phong Thần Tháp hôm nay');
 const target=towerTarget(s,a.towerFloor),party=towerParty(s,a.commanderIds),ids=party.map(h=>h.id);
 const before={...s.resources},fame=s.fame,assignment=new Map(s.heroes.map(h=>[h.id,h.assigned])),order=s.heroes.map(h=>h.id);
 const projected=structuredClone(s);
 projected.world.towerFloor=target.floor-1;
 projected.heroes=[...ids.map(id=>projected.heroes.find(h=>h.id===id)),...projected.heroes.filter(h=>!ids.includes(h.id))];
 for(const h of projected.heroes)h.assigned=ids.includes(h.id);
 projected.d08Runtime.tower={day:entry.day,used:Math.max(0,entry.used)+1};
 const battleId='duel:'+s.profile.createdAt+':'+(++projected.combatSequence);
 const result=combat().runDuel(projected,{battleId,mode:'tower',seed:(Number(now)^projected.combatSequence)>>>0,now}),next=result.state;
 for(const h of next.heroes)h.assigned=assignment.get(h.id)||false;
 next.heroes=order.map(id=>next.heroes.find(h=>h.id===id)).filter(Boolean);
 next.world.towerFloor=Math.max(target.highest,result.battle.victory?target.floor:0);
 const report=next.reports[0];
 if(report?.combatBattleId!==battleId)throw Error('MIL_R7_TOWER_RECEIPT');
 if(target.replay){
  next.fame=fame;report.fame=0;const expected={gold:Math.floor(target.row[8]*MIL_R7.towerResourceRate),food:Math.floor(target.row[9]*MIL_R7.towerResourceRate)},delivered={};
  for(const [k,n] of Object.entries(expected)){const grant=result.battle.victory?Math.min(n,Math.max(0,storageCapacity(next,k)-before[k])):0;next.resources[k]=before[k]+grant;delivered[k]=grant;}
  report.loot=delivered;report.towerFarm={floor:target.floor,expected,delivered,firstClear:false,commanderIds:ids};
  report.target='Phong Thần Tháp · Farm tầng '+target.floor;
 }else if(result.battle.victory){settleTowerReward(next,before,target.row,battleId);report.towerFirstClear=true;}
 return g03View(next);
}
// Local practice, not online PvP: real duel formulas, virtual full HP/MP,
// no resource/XP/receipt mutation.
export function previewPracticeDuel(s,ids,seed=Date.now()){
 if(!Array.isArray(ids)||ids.length!==2||ids[0]===ids[1])throw Error('Chọn hai thần tiên khác nhau');
 const heroes=ids.map(id=>s.heroes.find(h=>h.id===id));
 if(heroes.some(h=>!towerHeroReady(s,h)))throw Error('Chọn hai thần tiên rảnh và còn thể lực tại thành');
 const fighters=heroes.map(h=>{const c=combat().commander(h,s),stats=combat().heroStats(h,s);return {id:h.id,stats,hp:stats.maxHp,mana:stats.maxMana,heroMechanicsRevision:c.heroMechanicsRevision,divineLevel:c.divineLevel,occupation:c.occupation,duelGemTraits:c.duelGemTraits,researchManaDiscountPct:c.researchManaDiscountPct};});
 const battle=combat().runtime.duel({fighters,seed:Number(seed)>>>0,maxRounds:12,enableManaBurst:true});
 return {ids,winner:battle.winner,rounds:battle.rounds,events:battle.events,fighters:battle.fighters.map(h=>({id:h.id,hp:h.hp,mana:h.mana,maxHp:h.stats.maxHp,maxMana:h.stats.maxMana}))};
}
const scopedHeroActions=new Set(['equip','unequipGear','assignHero','setSquadWeight','allocatePotential','resetPotential','repairGear','switchMatrix','enhanceGear','socketGearGem','removeGearGem','starUpGear','trainHero','evolveArtifact','advanceCombatSkill','selectCombatSkill','unequipArtifact','ascendHero','deifyHero','rebirthHero','trainDivine','reinvestHeroXp','claimHeroTitle','assignGovernor','learnCombatSkill','upgradeCombatSkill','strategicCast']);
function doG03Action(base,a,now){
 const s=advance(base,now).state;
 if(a.type==='farmConfigure')return farmSaveConfig(s,a.scope,a.config,now);
 if(a.type==='duel'&&a.mode==='mountain')throw Error('Tiên Sơn phải xuất quân qua quân lệnh');
 if(a.type==='duel'&&a.mode!=='buzhou'&&!s.settings.combatV13)throw Error('Phong Thần Tháp yêu cầu Combat V13');
 if(a.type==='selectArmy')return g03Select(s,a.armyId);
 if(a.type==='recallArmy'){const q=g03Order(s,a.armyId,a.armyVersion);g03Recall(s,q,now,a.destinationCityId||null,p03ReturnLeg);return g03View(s);}
 if(a.type==='redeployArmy')return g03Redeploy(s,a,now,deploymentCapacity(s));
 if(a.type==='march'){const {origin,party}=g03ValidateDispatch(s,a,deploymentCapacity(s)),cost=marchEnergyCost(s,a);assertMilitaryEnergy(s,party,cost);const q=g03Scope(s,{origin,party},x=>{doActionCore(x,a,now,true);});if(!q)throw Error('G03_DISPATCH_MISSING');g03Begin(s,q,origin,now,a.extraRations);farmDebitStart(s,q,now);payMilitaryEnergy(s,q.commanderIds,cost,now);return g03View(s);}
 if(a.type==='duel'&&a.mode!=='mountain'&&a.mode!=='buzhou'&&s.settings.combatV13)return runFreeTower(s,a,now);
 if(['battleTakeControl','battleCommand','battleAuto','confirmOccupation','cancelOccupation'].includes(a.type)){
  const q=g03Order(s,a.armyId,a.armyVersion);if(g03CancelStaleOccupation(s,q,now,p03ReturnLeg))return g03View(s);g03OriginLost(s,q,now,p03ReturnLeg);const before={...q};if(q.phase==='STRANDED')throw Error('Đạo quân đang mắc kẹt');const origin=q.returnCityId||'capital';if(!s.cities.some(c=>c.id===origin&&(c.isCapital||s.world.captures.includes(c.nodeId))))throw Error('Thành hồi quân đã mất');
  g03Consume(q,now);const out=g03Scope(s,{origin,party:q.commanderIds,order:q,buffs:q.boundBattleBuffs||[]},x=>{doActionCore(x,a,now,true);});return g03Finish(s,before,out,now,p03ReturnLeg);
 }
 if(a.heroId&&g03Busy(s,a.heroId))throw Error('Thần tiên đang thuộc đạo quân khác');
 if(a.heroId&&heroCultivating(s,a.heroId)&&a.type!=='cancelCultivation')throw Error('Thần tiên đang ở Tiên cảnh; hãy dừng hoặc chờ hoàn tất.');
 if(a.heroId&&s.heroes.some(h=>h.id===a.heroId)&&!s.cities.some(c=>c.id===g03Station(s,a.heroId)&&(c.isCapital||s.world.captures.includes(c.nodeId))))throw Error('Thần tiên đang ở thành đã mất; chưa thể sử dụng');
 if((a.type==='strategicCast'||a.type==='useItem')&&a.nodeId&&g03Target(s,a.nodeId))throw Error('Mục tiêu đang được giữ bởi đạo quân');
 if(a.type==='assignGovernor'&&a.heroId&&g03Station(s,a.heroId)!==String(a.cityId))throw Error('Thần tiên không ở thành này');
 if(a.type==='setSourceTroops'&&a.heroId){g03Scope(s,{origin:g03Station(s,a.heroId)},x=>{doActionCore(x,a,now,true);});return g03View(s);}
 if(a.heroId&&(scopedHeroActions.has(a.type)||a.type==='useItem'&&s.heroes.some(h=>h.id===a.heroId))&&g03Orders(s).length){g03Writable(s,null);doActionCore(s,a,now,true);return g03View(s);}
 return g03View(doActionCore(s,a,now,true));
}
function doActionCore(state, action, now, prepared=false) {
  let s = prepared?state:advance(state, now).state;
  const finish=()=>prepared?s:migrateSave(s,now);
  if(R4_ACTIONS.includes(action.type)){r4Action(s,action,now,{troops:TROOPS,credit:r=>creditReward(s,r),debit:r=>debit(s,r)});trackAction(s,action);return finish();}
  if(PRODUCT_ACTIONS.includes(action.type)){
    productAction(s,action,now,{items:ITEMS,debit:cost=>debit(s,cost),grant:reward=>{
      const {token,treasure,...resources}=reward;creditReward(s,resources);
      if(token)s.gameplay.liveProduct.tokens+=token;
      if(treasure){const pool=ITEMS.filter(i=>i.type==='pháp bảo'&&i.mobileSourceId);if(!pool.length||inventorySlots(s)>=500)throw Error('Túi đồ đầy hoặc chưa có bảo vật');s.items.push(pool[(Math.floor(now/86400000)+s.gameplay.liveProduct.totalSpins)%pool.length].id);}
    },grantChoice:(kind,id)=>{
      if(kind==='hero'){const d=HEROES.find(x=>x.id===id&&x.mobileSourceId);if(!d)throw Error('Thần tiên không hợp lệ');const gate=quoteStarterHero(s,id,now);if(!gate.available)throw Error((gate.blockReason||'Cần đủ chỗ Tiên Gia Phủ và thần tiên từng đạt cấp '+gate.need)+'; quyền chọn vẫn được giữ');const existing=s.heroes.find(h=>h.id===id);if(existing){normalizeHeroProgress(existing);existing.shards+=10;return;}if(s.heroes.length>=rosterCapacity(s))throw Error('Tiên Gia Phủ đầy');s.heroes.push({id,level:clamp(combat().runtime.index.heroes[String(d.mobileSourceId)]?.baseLevel??1,1,HERO_LEVEL_CAP),xp:0,assigned:false,equipment:{weapon:null,armor:null,artifact:null},skillLevel:1,affinity:0});s.stats.heroesRecruited++;}
      else {const d=ITEMS.find(x=>x.id===id&&x.type==='pháp bảo'&&x.mobileSourceId);if(!d||inventorySlots(s)>=500)throw Error('Bảo vật không hợp lệ hoặc túi đồ đầy');s.items.push(id);}
    }});
    note(s,'Đã cập nhật hoạt động sự kiện.');return finish();
  }
  switch (action.type) {
    case 'territoryScout': {const site=territoryLocalAction(s,action,now,unlockedChapter(s),cost=>debit(s,cost));if(site.kind==='Dã địa'){recordD07(s,'landScoutSettled',{level:site.level,target:site.id});r2FieldReward(s,'scout',site,now,ITEMS,bagFits,note);}note(s,site.name+' · đã trinh sát');break;}
    case 'territoryGarrison':case 'territoryRecall':case 'territoryAbandon': {const site=landMove(s,action,now,TROOPS);note(s,site.name+' · quân lệnh hành quân');break;}

    case 'ascendHero': {
      const h=s.heroes.find(x=>x.id===action.heroId),q=quoteHeroEvolution(s,action.heroId,'ascend');
      if(!q.available)throw Error(q.reason||'Chưa đủ điều kiện phi thăng');
      if(action.quoteRevision&&action.quoteRevision!==q.revision)throw Error('Trạng thái đã đổi; xem lại tiến hóa');
      debit(s,{gold:q.gold});s.items.splice(s.items.indexOf(q.itemId),1);
      applyHeroEvolutionV2(h,'ascend',q);v2ResourceDeficit(h,q.before,combat().heroStats(h,s));recordHeroEvolution(h,'ascend',q,now);
      note(s,'Phi thăng lần '+h.ascensionCount+' · cấp 1 · tăng trưởng +'+(h.ascensionCount*10)+'%');break;
    }
    case 'deifyHero':case 'rebirthHero':case 'trainDivine': {
      const h=s.heroes.find(x=>x.id===action.heroId),kind=action.type==='deifyHero'?'deify':action.type==='rebirthHero'?'rebirth':'divine',q=quoteHeroEvolution(s,action.heroId,kind);
      if(!q.available)throw Error(q.reason||'Chưa đủ điều kiện tiến hóa');
      if(action.quoteRevision&&action.quoteRevision!==q.revision)throw Error('Trạng thái đã đổi; xem lại tiến hóa');
      debit(s,{gold:q.gold});if(kind==='deify')s.items.splice(s.items.indexOf(q.itemId),1);
      applyHeroEvolutionV2(h,kind,q);v2ResourceDeficit(h,q.before,combat().heroStats(h,s));recordHeroEvolution(h,kind,q,now);
      note(s,kind==='deify'?'Phong thần thành công':kind==='divine'?'Phép thần thông cấp '+h.divineLevel:'Chuyển sinh thành công · căn cốt +2 · tiềm năng +20');break;
    }
    case 'learnCombatSkill':case 'advanceCombatSkill':case 'upgradeCombatSkill':case 'selectCombatSkill': {
      const h=s.heroes.find(x=>x.id===action.heroId),name=action.skill;
      if(!h||h.assigned||s.queues.march||!COMBAT_SKILLS.includes(name))throw Error('Chọn Chiến Kỹ và thần tiên rảnh.');
      normalizeLiveHero(h);const row=h.combatSkills[name];
      if(action.type==='selectCombatSkill'){if(!row)throw Error('Chưa học Chiến Kỹ');h.activeCombatSkill=name;break;}
      const kind=action.type==='learnCombatSkill'?'learn':action.type==='advanceCombatSkill'?'advanced':'upgrade',q=skillQuote(h,name,kind);
      if(!q.available)throw Error('Không đủ điểm hoặc chưa đạt điều kiện Chiến Kỹ.');
      h.combatSkillPoints-=q.points;
      if(kind==='learn'){h.combatSkills[name]={level:1,advanced:false};if(!h.activeCombatSkill)h.activeCombatSkill=name;}
      else if(kind==='advanced')row.advanced=true;
      else row.level++;
      note(s,'Đã cập nhật Chiến Kỹ '+name);break;
    }
    case 'claimLiveEvent': {
      const def=LIVE_EVENTS.find(e=>e.id===action.eventId);if(!def)throw Error('Sự kiện không tồn tại');
      claimLiveEvent(s,def,now,rewards=>{
        const grants=[];
        if(def.special==='ascension'){const order=ascensionItem(ITEMS);if(order)grants.push(order.id);}
        else if(def.special==='matrix'){
          const pool=matrixCatalog(ITEMS);
          if(!pool.length)throw Error('Chưa có Ảo Hóa trong catalog');
          const owned=new Set(s.heroes.flatMap(h=>h.matrices||[]));
          const remaining=pool.filter(i=>!owned.has(i.id)&&!s.items.includes(i.id));
          grants.push((remaining.length?remaining:pool)[Math.floor(now/86400000)%(remaining.length||pool.length)].id);
        }else if(def.special==='hoan_hi'){
          const pool=ITEMS.filter(i=>i.type!=='vật phẩm'&&isHoanHi(i.name));
          const slots=new Map();for(const i of pool.filter(i=>!i.localSet))if(!slots.has(equipmentSlot(i)))slots.set(equipmentSlot(i),i);for(const i of pool.filter(i=>i.localSet))if(!slots.has(equipmentSlot(i)))slots.set(equipmentSlot(i),i);
          const wanted=['helmet','weapon','armor','gloves','belt','boots'];if(wanted.some(k=>!slots.has(k)))throw Error('Thiếu vị trí bộ Hoan Hỉ');grants.push(...wanted.map(k=>slots.get(k).id));
        }
        for(const row of rewards||[]){if(row.itemId){if(!ITEMS.some(i=>i.id===row.itemId)||!Number.isSafeInteger(row.count)||row.count<1)throw Error('Phần thưởng không hợp lệ');for(let n=0;n<row.count;n++)grants.push(row.itemId);}}
        if(!bagFits(s,grants))throw Error('Túi đồ đã đầy');
        const resourceRewards={};for(const row of rewards||[])if(row.resource)resourceRewards[row.resource]=(resourceRewards[row.resource]||0)+row.count;
        debit(s,def.cost||{});creditReward(s,resourceRewards);
        s.items.push(...grants);
        if(def.streak){const ev=normalizeLiveEvents(s),day=Math.floor(now/86400000),old=ev.progress[def.id]||{},streak=old.lastDay===day-1?(old.streak||0)%8+1:1;ev.progress[def.id]={lastDay:day,streak};if(streak===7||streak===8){if(s.gameplay.liveProduct.choice)throw Error('Hãy mở rương lựa chọn hiện có trước');s.gameplay.liveProduct.choice=streak===7?'hero':'treasure';}}
      });note(s,'Đã tham gia '+def.name);break;
    }
    case 'allocatePotential': {
      const h=s.heroes.find(x=>x.id===action.heroId),stat=action.stat;
      if(!h||g03Busy(s,h.id)||!heroV2Active(h))throw Error('Không thể phân bổ');
      const draft=action.draft??{[stat]:Number(action.count??1)};const before=combat().heroStats(h,s);
      if(action.quoteRevision&&action.quoteRevision!==heroPotentialRevision(h,s))throw Error('Trạng thái đã đổi; hãy thử lại');
      commitPotentialV2(h,draft);v2ResourceDeficit(h,before,combat().heroStats(h,s));break;
    }
    case 'upgradeTalent': {
      const h=s.heroes.find(x=>x.id===action.heroId);if(!h||s.queues.march)throw Error('Thần tiên đang bận');
      normalizeHeroProgress(h);const cost=talentCost(h);if(cost===null||h.shards<cost)throw Error('Đã đạt tối đa hoặc thiếu mảnh thần tiên');
      h.shards-=cost;h.talentRank++;note(s,'Thiên phú tăng cấp '+h.talentRank);break;
    }
    case 'repairGear': {const h=s.heroes.find(x=>x.id===action.heroId);if(!h||s.queues.march)throw Error('Thần tiên đang bận');const ids=Object.values(h.equipment??{}).filter(Boolean),loss=ids.reduce((n,id)=>n+100-(h.combatDurability?.[id]??100),0);if(!loss)throw Error('Trang bị không cần sửa');debit(s,{gold:Math.ceil(loss*5),iron:Math.ceil(loss/2)});h.combatDurability=Object.fromEntries(ids.map(id=>[id,100]));break;}
    case 'exchangeFestivalItem': {const item=ITEMS.find(x=>String(x.mobileSourceId)==='6440'),index=item?s.items.indexOf(item.id):-1;if(index<0)throw Error('Cần Bánh Trôi Nguyên Tiêu');s.items.splice(index,1);s.gameplay.liveProduct.tokens+=3;note(s,'Đổi Bánh Trôi lấy 3 tín vật Miếu Hội');break;}
    case 'switchMatrix': {const h=s.heroes.find(x=>x.id===action.heroId);if(!h?.matrices?.includes(action.itemId)||s.queues.march)throw Error('Ma trận chưa mở');h.activeMatrix=action.itemId;break;}
    case 'claimSourceQuest': {throw Error('Nhiệm vụ legacy đã lưu trữ; nhận các nhiệm vụ D07 có biên nhận thực tế.');}
    case 'redeemQuestVouchers': {const max=Math.floor(Math.max(0,Number(s.gameplay.questVouchers)||0)/1000);if(max<1)throw Error('Cần 1.000 thẻ quà nhiệm vụ để đổi 1 linh ngọc.');const count=Math.min(max,Math.max(1,Math.floor(Number(action.count)||1)));s.gameplay.questVouchers-=count*1000;credit(s,{jade:count});note(s,`Đã đổi ${count*1000} thẻ quà nhiệm vụ thành ${count} linh ngọc (tỷ lệ mô phỏng).`);break;}
    case 'setTaxRate': {s.gameplay.taxRate=clamp(Math.floor(Number(action.rate)||0),0,50);s.taxPolicy=s.gameplay.taxRate<=10?'relief':s.gameplay.taxRate>=35?'heavy':'balanced';break;}
    case 'setLaborAllocation': {const q=setCityLaborPolicy(s,String(action.cityId||''),action.mode,action.choices);note(s,'Đã áp dụng phân bổ lao động · '+({AUTO:'Tự động',MANUAL:'Theo tỷ lệ',PRIORITY:'Theo ưu tiên'}[q.mode]));break;}
    case 'setLaborRate': {s.gameplay.laborRate=clamp(Math.floor(Number(action.rate)||0),0,100);break;}
    case 'bless':case 'sacrifice':case 'settlePopulation':case 'disciplineLabor':case 'relieveLabor':case 'collectLaborTaxes': {settleCivicAction(s,action.type,now);break;}
    case 'worldChat': {throw Error('Truyền âm trực tuyến đã ngừng; không tiêu hao vàng.');}
    case 'leaveMountain': {if((s.gameplay.mountainRank||0)<1)throw Error('Cần hoàn thành một chuyến Tiên Sơn trước khi rời núi.');break;}
    case 'changeFlag': {s.gameplay.flag=String(action.flag||'周').slice(0,4);break;}
    case 'setCosmetic': {
      const slot=String(action.slot||''),itemId=action.itemId?String(action.itemId):null,item=itemId&&ITEMS.find(row=>row.id===itemId),rule=itemUseRule(item);
      if(!['frame','chatBubble'].includes(slot)||itemId&&(!s.profile.cosmeticsUnlocked.includes(itemId)||rule?.kind!=='cosmeticUnlock'||rule.slot!==slot))throw Error('Mỹ phẩm chưa được mở khóa hoặc không đúng loại.');
      s.profile.activeCosmetics??={frame:null,chatBubble:null};s.profile.activeCosmetics[slot]=itemId;
      note(s,itemId?`Đã dùng ${item.name} trong hồ sơ quân chủ.`:'Đã trở về kiểu hồ sơ mặc định.');break;
    }
    case 'officialPromote': {const q=settleOfficialPromotion(s,ITEMS,now);note(s,'Thăng quan '+q.row.name+' · nhận '+q.row.reward.questVouchers+' thẻ nhiệm vụ');break;}
    case 'guildDonate': {if(!s.world.guildLevel)throw Error('Chưa có minh hội');const n=clamp(Math.floor(Number(action.amount)||0),1,100000);debit(s,{gold:n});s.gameplay.guildDonation+=n;break;}
    case 'strategicCast': {settleSourceSpell(s,action,now);break;}
    case 'rename':
      s.profile.name = String(action.name || '').trim().slice(0, 22) || 'Triều Ca';
      if(s.cities[0]?.isCapital)s.cities[0].name=s.profile.name;
      note(s, `Thành trì đổi tên thành ${s.profile.name}.`);
      break;
    case 'setTaxPolicy': {
      if(!Object.hasOwn(TAX_POLICIES,action.policy))throw new Error('Không nhận diện được chính sách thuế.');
      s.taxPolicy=action.policy;s.gameplay.taxRate=({relief:10,balanced:20,heavy:35})[action.policy];
      note(s,`Chính sách thuế đổi sang ${TAX_POLICIES[s.taxPolicy].label}.`);
      break;
    }
    case 'demolishPlot': {
      // Capture unlocked chapters before a legitimate demolition changes live building prerequisites.
      rememberD07ChapterOpen(s);
      const id=String(action.plotId||''),p=demolishPlotState(s,id);
      note(s,'Đã phá dỡ công trình tại ô '+id.toUpperCase()+'. Không hoàn trả tài nguyên.');
      break;
    }
    case 'finishConstruction':
    case 'speedConstructionItems': {
      const quote=constructionSpeedQuote(s,action.queueKey,action.queueStartAt,now);
      if(!quote.available)throw Error('Công trình không còn đang xây.');
      let plan;
      if(action.type==='finishConstruction'){
        if(!quote.canFinish)throw Error('Không đủ vật phẩm để hoàn thành ngay.');
        plan=quote.plan;
        // Never consume an item or quantity that was not approved in the displayed quote.
        if(!Array.isArray(action.plan)||plan.some(p=>!action.plan.some(a=>a.itemId===p.itemId&&Number(a.count)>=p.count)))throw Error('Vật phẩm đã thay đổi, hãy xem lại phương án.');
      }else{
        const row=quote.rows.find(x=>x.itemId===action.itemId),count=Number(action.count);
        if(!row||!Number.isSafeInteger(count)||count<1||count>row.max)throw Error('Số lượng tăng tốc không hợp lệ; hãy mở lại cửa sổ.');
        plan=[{...row,count}];
      }
      const found=allConstructionQueues(s).find(x=>x.key===action.queueKey),q=found.queue;
      if(!q.originalDurationMs)q.originalDurationMs=q.finishAt-q.startAt;
      for(const row of plan){for(let i=0;i<row.count;i++){const index=s.items.indexOf(row.itemId);if(index<0)throw Error('Thiếu vật phẩm tăng tốc.');s.items.splice(index,1);}
        q.finishAt=Math.max(now,q.finishAt-row.amountMs*row.count);if(row.once)q.sourceSpeedupUsed=true;
      }
      const finished=q.finishAt<=now;
      note(s,(finished?'Hoàn thành ngay ':'Tăng tốc ')+quote.name+' · '+plan.map(p=>p.name+' × '+p.count).join(' · '));
      completeQueue(s,'construction',now,found.key.startsWith('extraConstruction:')?found.key.slice('extraConstruction:'.length):null);
      break;
    }
    case 'cancelConstruction': {
      const found=allConstructionQueues(s).find(row=>row.key===action.queueKey&&row.queue.startAt===Number(action.queueStartAt));
      const quote=constructionCancelQuote(s,action.queueKey,action.queueStartAt,now);
      if(!quote.available)throw Error(quote.reason);
      const q=found.queue,stock=quote.cityId?s.cities.find(c=>c.id===quote.cityId).resources:s.resources;
      for(const [k,v] of Object.entries(quote.refund))stock[k]=(stock[k]||0)+v;
      s.items.push(...quote.returned);
      if(found.key==='construction')s.queues.construction=null;else {delete s.queues.extraConstruction[found.key.slice('extraConstruction:'.length)];if(!Object.keys(s.queues.extraConstruction).length)delete s.queues.extraConstruction;}
      note(s,'Đã hủy '+(BUILDINGS.find(b=>b.id===(q.buildingId||q.satelliteBuilding))?.name||(q.satelliteClinic?'Hồi Xuân Đường':'Thành phụ'))+' · hoàn trả '+Object.entries(quote.refund).filter(([,v])=>v>0).map(([k,v])=>k+' '+v).join(' · '));
      break;
    }
    case 'upgradePlot':
    case 'upgrade': {
      const queueSlot=constructionQueueSlot(s,now);
      if (!queueSlot) throw new Error('Đã dùng hết hàng đợi xây dựng đang hoạt động.');
      const b = BUILDINGS.find(x => x.id === action.buildingId);
      if (!b) throw new Error('Không tìm thấy công trình.');
      const plotId=action.type==='upgradePlot'?String(action.plotId||''):null;
      if(isRetiredOuterProfile(b.id)&&!(plotId?cityPlotRecord(s,plotId)?.buildingId===b.id:s.levels[b.id]>0))throw Error('Hãy xây Trại gỗ hoặc Mỏ đá trong danh mục bốn loại mới; công trình cũ chỉ được nâng cấp khi đã tồn tại.');
      const quote=plotId?quoteCityPlot(s,plotId,b.id):action.type==='upgradePlot'?null:quoteBuilding(s,b.id);
      if(!quote)throw Error('Loại công trình không phù hợp với ô đất.');
      if(quote.plotPending)throw Error('Ô đất đã có lệnh xây dựng đang chờ.');
      if(quote.primaryPending)throw Error('Công trình chính đang thi công tại ô khác; chờ hoàn thành trước.');
      if(quote.uniqueLocked)throw Error('Mỗi thành chỉ có một công trình loại này.');
      if(quote.landLocked)throw Error('Không còn đất trống hoặc ô đất chưa mở; hãy nâng cấp thành hoặc phá dỡ.');
      const nextLevel=quote.level;
      const targetKey=plotId&&!quote.primary?'plot:'+plotId:'building:'+b.id;
      if(allConstructionQueues(s).some(({queue:q})=>!q.cityId&&(q.plotId&&!q.primary?'plot:'+q.plotId:'building:'+q.buildingId)===targetKey))throw Error('Công trình này đã có lệnh nâng cấp đang chờ.');
      if (quote.maxed) throw new Error('Công trình đã đạt cấp tối đa.');
      if(quote.requirementStatus==='LOCKED')throw new Error(`Chưa đạt điều kiện Mobile: ${quote.unmetRequirements.join(', ')}.`);
      if (quote.cityLocked) throw new Error(`Cần Tử Vi Thành cấp ${Math.max(1,Math.ceil(nextLevel/2))}.`);
      let cost = quote.cost;
      if(s.settings.combatV13){const buffs=(s.gameplay.itemBuffs??[]).filter(b=>b.key==='buildCost'&&b.expiresAt>now&&nextLevel<=b.levelCap);const rate=Math.max(0,...buffs.map(b=>b.ratio));cost=Object.fromEntries(Object.entries(cost).map(([k,v])=>[k,Math.ceil(v*(1-rate))]));}
      debit(s, cost);
      for(const item of quote.requiredItems)for(let i=0;i<item.count;i++){const idx=s.items.indexOf(item.id);if(idx<0)throw Error('Thiếu vật phẩm điều kiện '+item.sourceId);s.items.splice(idx,1);}
      const techSpeed = (1 + (d08Level('technology','tech-08',s.technologies['tech-08']||0)?.effects?.effectPct||0)/100)*(1+governanceEffect(s,'constructionSpeed'));
      setConstructionQueue(s,queueSlot,{ buildingId: b.id, ...(plotId?{plotId,primary:quote.primary}:nextLevel===1&&b.id!=='citadel'&&b.id!=='wall'?{primarySite:cityPrimarySite(s,b.id)}:{}), level: nextLevel, cost, paidItems:quote.requiredItems.map(({id,count})=>({id,count})), startAt: now, finishAt: now + quote.seconds * 1000 / techSpeed });
      note(s, `Thợ xây bắt đầu nâng ${b.name} lên cấp ${nextLevel}${queueSlot.id?` · hàng đợi ${queueSlot.id}`:''}.`);
      break;
    }
    case 'confirmOccupation':case 'cancelOccupation': {orderOccupation(s,action,now,TROOPS);break;}
    case 'redirectConvoy': {redirectConvoy(s,action,now,TROOPS);note(s,'Đã đổi tuyến vận tải');break;}
    case 'dispatchConvoy': {const id=dispatchConvoy(s,action,now,TROOPS);note(s,'Đã xuất đoàn vận tải '+id);break;}
    case 'upgradeSatelliteClinic': {const q=localClinicQuote(s,action.cityId),slot=constructionQueueSlot(s,now,action.cityId),c=s.cities.find(x=>x.id===action.cityId);if(!q?.available||!slot||allConstructionQueues(s).some(({queue:j})=>j.cityId===c.id&&j.satelliteClinic))throw Error('Chưa đủ điều kiện xây Hồi Xuân Đường thành phụ');for(const [k,v] of Object.entries(q.cost))c.resources[k]-=v;setConstructionQueue(s,slot,{cityId:c.id,satelliteClinic:true,level:q.level,cost:q.cost,paidItems:[],startAt:now,finishAt:now+q.seconds*1000});break;}
    case 'cancelSatelliteTreatment': {cancelCityTreatment(s,action.cityId,action.batchId,now);break;}
    case 'paySalary': {settleSalary(s,0);break;}
    case 'setNationalPolicy':case 'setCapitalRole': {setGovernance(s,action.type==='setNationalPolicy'?'nationalPolicy':'capitalRole',String(action.policyId),now);break;}
    case 'setSatelliteRole': {const c=s.cities.find(c=>c.id===action.cityId);if(!cityRoleQuote(s,c,action.policyId,now).available)throw Error('Chưa đủ cấp hoặc chưa hết 7 ngày đổi chuyên môn');c.role={id:action.policyId,at:now};break;}
    case 'assignGovernor': {const cityId=String(action.cityId),heroId=action.heroId||null,q=quoteGovernorAppointment(s,cityId,heroId);if(!q.available)throw Error(q.reason);assignGovernor(s,cityId,heroId,action.mode??null);normalizeGovernorDefense(s);break;}
    case 'setDefenseRoster': {const id=String(action.cityId);const q=quoteDefenseRoster(s,id,action.groups);if(!Array.isArray(action.groups)||!q.available)throw Error(q.reason||'Đội thủ thành không hợp lệ');s.d08Runtime.governorDefense[id]={heroId:q.heroId,ownerVersion:s.world.territory[id].ownerVersion||0,groups:q.rows.map(({heroId,unitId,count})=>({heroId,unitId,count}))};break;}
    case 'setGovernorDefense': {const id=String(action.cityId),r=s.d08Runtime.governorDefense??={};if(action.enabled===false){delete r[id];break;}if(action.enabled!==true)throw Error('Lệnh thủ thành không hợp lệ');const q=quoteGovernorDefense(s,id);if(!q.available)throw Error(q.reason);r[id]={heroId:q.heroId,ownerVersion:s.world.territory[id].ownerVersion||0};break;}
    case 'setSatelliteEconomy': {
      const city=s.cities.find(c=>c.id===action.cityId&&!c.isCapital&&s.world.captures.includes(c.nodeId));
      if(!city)throw Error('Không sở hữu thành phụ');
      const n=Number(action.rate);
      if(!Number.isFinite(n)||!['tax','labor'].includes(action.kind))throw Error('Thông số không hợp lệ');
      if(action.kind==='tax')city.taxRate=clamp(Math.floor(n),0,50);else city.laborRate=clamp(Math.floor(n),0,100);
      break;
    }
    case 'upgradeSatelliteBuilding': {
      const city=s.cities.find(c=>c.id===action.cityId&&!c.isCapital),q=satelliteBuildingQuote(s,action.cityId,action.buildingId,action.plotId||null),slot=constructionQueueSlot(s,now,action.cityId);
      if(!city||!q?.available||!slot)throw Error('Thành phụ thiếu điều kiện hoặc hàng đợi xây dựng');
      if(allConstructionQueues(s).some(({queue:j})=>j.cityId===city.id&&(action.plotId?j.satellitePlot===action.plotId:j.satelliteBuilding===action.buildingId&&!j.satellitePlot)))throw Error('Công trình thành phụ này đã có lệnh xây dựng.');
      for(const [k,v] of Object.entries(q.cost))city.resources[k]-=v;
      for(const it of q.requiredItems)for(let i=0;i<it.count;i++){const n=s.items.indexOf(it.id);if(n<0)throw Error('Thiếu vật phẩm '+it.sourceId);s.items.splice(n,1);}
      const speed=(1+(d08Level('technology','tech-08',s.technologies['tech-08']||0)?.effects?.effectPct||0)/100)*(1+governanceEffect(s,'constructionSpeed',false));
      setConstructionQueue(s,slot,{cityId:city.id,satelliteBuilding:action.buildingId,...(action.plotId?{satellitePlot:action.plotId}:{}),level:q.level,cost:q.cost,paidItems:q.requiredItems.map(({id,count})=>({id,count})),startAt:now,finishAt:now+q.seconds*1000/speed});
      break;
    }
    case 'upgradeCity': {
      const queueSlot=constructionQueueSlot(s,now,action.cityId==='capital'?null:action.cityId);
      if(!queueSlot)throw new Error('Đã dùng hết hàng đợi xây dựng đang hoạt động.');
      const city=(s.cities||[]).find(row=>row.id===action.cityId&&!row.isCapital);
      if(!city)throw new Error('Không tìm thấy thành phụ đã chiếm đóng.');
      if(allConstructionQueues(s).some(({queue:q})=>q.cityId===city.id&&!q.satelliteBuilding&&!q.satelliteClinic))throw new Error('Thành phụ này đã có lệnh nâng cấp đang chờ.');
      const quote=quoteCityUpgrade(s,city.id);
      if(quote.maxed)throw new Error('Thành phụ đã đạt cấp tối đa.');
      if(quote.locked)throw new Error(!s.world.captures.includes(city.nodeId)?'Cần sở hữu thành phụ':s.levels.citadel<quote.level?'Cần Tử Vi Thành cấp '+quote.level:'Chưa đủ điều kiện: '+quote.unmetRequirements.join(' · '));
      if(!quote.available)throw Error('Kho thành phụ thiếu nguyên liệu');for(const [k,v] of Object.entries(quote.cost))city.resources[k]-=v;
      for(const it of quote.requiredItems)for(let i=0;i<it.count;i++){const n=s.items.indexOf(it.id);if(n<0)throw Error('Thiếu vật phẩm '+it.sourceId);s.items.splice(n,1);}
      const speed=(1+(d08Level('technology','tech-08',s.technologies['tech-08']||0)?.effects?.effectPct||0)/100)*(1+governanceEffect(s,'constructionSpeed',false));
      setConstructionQueue(s,queueSlot,{cityId:city.id,level:quote.level,cost:quote.cost,paidItems:quote.requiredItems.map(({id,count})=>({id,count})),startAt:now,finishAt:now+quote.seconds*1000/speed});
      note(s,`Bắt đầu nâng ${city.name} lên thành phụ cấp ${quote.level}.`);
      break;
    }
    case 'trainSatellite': {
      const c=s.cities.find(c=>c.id===action.cityId&&!c.isCapital&&s.world.captures.includes(c.nodeId)),q=c&&localTrainingQuote(s,c.id,action.troopId,action.count,now);
      if(!q?.ready)throw Error(q?.reason||'Thành phụ chưa đủ điều kiện luyện quân');
      for(const [k,v] of Object.entries(q.cost))c.resources[k]-=v;c.population-=q.populationCost;
      for(let i=0;i<(q.rareQty||0);i++){const idx=s.items.indexOf(q.rareItemId);if(idx<0)throw Error('Thiếu vật liệu 4713');s.items.splice(idx,1);}
      (c.trainingJobs??={})[q.siteId]={troopId:action.troopId,count:q.count,cost:q.cost,populationReserved:q.populationCost,rareItemId:q.rareItemId,rareQty:q.rareQty,startAt:now,finishAt:now+q.durationMs};
      break;
    }
    case 'train': {
      const t = TROOPS.find(x => x.id === action.troopId);
      const count = clamp(Math.floor(Number(action.count) || 1), 1, 500);
      if (!t) throw new Error('Không tìm thấy binh chủng.');
      if (!t.mobileSourceId) throw new Error('Chỉ hồ sơ binh chủng Mobile có nguồn mới được huấn luyện mới.');
      const quote=quoteTrainingOrder(s,t.id,count,action.barracksId||null,now);
      if(!quote.ready)throw new Error(quote.reason);
      debit(s,quote.cost);
      s.population-=quote.populationCost;
      for(let i=0;i<(quote.rareQty||0);i++){const idx=s.items.indexOf(quote.rareItemId);if(idx<0)throw Error('Thiếu vật liệu 4713');s.items.splice(idx,1);}
      const job={troopId:t.id,count,cost:quote.cost,populationReserved:quote.populationCost,rareItemId:quote.rareItemId,rareQty:quote.rareQty,startAt:now,finishAt:now+quote.durationMs};
      if(quote.siteId==='primary')s.queues.training=job;else (s.queues.extraTraining??={})[quote.siteId]=job;
      note(s, `Bắt đầu huấn luyện ${count} ${t.name}.`);
      break;
    }
    case 'dailyReward':
    case 'fieldEvent': {
      const kind = action.type === 'dailyReward' ? 'daily' : 'field';
      if (kind === 'field' && s.world.storyStage < 3) throw new Error('Thắng một trận chính tuyến để mở tuần tra.');
      const offer = worldOffer(s, now, kind);
      if (!offer.available) throw new Error('Hôm nay đã hoàn thành.');
      debit(s, offer.cost);
      credit(s, offer.reward);
      if(kind==='field'){
        const used=s.gameplay.fieldTrips?.day===offer.day?s.gameplay.fieldTrips.used:(s.gameplay.worldDays.field===offer.day?1:0);
        if(used>=1&&s.gameplay.fieldTripBonus>0)s.gameplay.fieldTripBonus--;
        s.gameplay.fieldTrips={day:offer.day,used:used+1};
      }
      s.gameplay.worldDays[kind] = offer.day;
      note(s, offer.name + (kind==='field'&&offer.used>0?' · chuyến dã ngoại bổ sung':'') + ' · Đã nhận thưởng' + (kind==='field'?' · lượt '+(offer.used+1)+'/'+offer.quota:'') );
      break;
    }
    case 'refreshRecruitment': {
      if (!s.levels.hostel || !s.levels.altar) throw new Error('Cần Dịch quán và Phong Thần Đàn.');
      const day = Math.floor(now / 86400000);
      if (s.gameplay.recruitmentRefresh >= day) throw new Error('Hôm nay đã làm mới danh sách.');
      debit(s, {gold: 50});
      s.gameplay.recruitmentRefresh = day;
      break;
    }
    case 'selectHeroHunt': {
      const def=HEROES.find(h=>h.id===action.heroId&&h.mobileSourceId);if(!def)throw Error('Thần tiên không hợp lệ');
      selectHeroHunt(s,def.id,combat().runtime.index.heroes[String(def.mobileSourceId)],now);note(s,'Mục tiêu chiêu hiền: '+def.name);break;
    }
    case 'redeemHeroHunt':
    case 'recruitEarned': {
      const def=HEROES.find(h=>h.id===action.heroId&&h.mobileSourceId),profile=def&&combat().runtime.index.heroes[String(def.mobileSourceId)],q=earnedHeroQuote(s,profile,now);
      const gate=firstRecruitGate(s,def,profile,now);
      if(!def||!q.available||gate.reason)throw Error(gate.reason||'Chưa đạt điều kiện đổi thần tiên bằng thẻ nhiệm vụ');
      if(action.type==='redeemHeroHunt'&&!heroHuntQuote(s,def.id,profile,now)?.routeReady)throw Error('Chưa hoàn thành hành trình săn thần tiên');
      const existing=s.heroes.find(h=>h.id===def.id);if(!existing&&s.heroes.length>=rosterCapacity(s))throw Error('Tiên Gia Phủ đầy');
      s.gameplay.questVouchers-=q.offer.costVouchers;s.d08Runtime.earnedShop={...(s.d08Runtime.earnedShop?.day===q.day?s.d08Runtime.earnedShop:{}),day:q.day,used:q.used+1,heroUsed:true};
      if(existing){normalizeHeroProgress(existing);existing.shards+=10;}else{s.heroes.push({id:def.id,level:profile.baseLevel,xp:0,assigned:false,equipment:{},skillLevel:1,affinity:0});s.stats.heroesRecruited++;}
      note(s,'Đã đổi '+def.name+' bằng thẻ nhiệm vụ');break;
    }
    case 'recruit': {
      if ((s.levels.altar || 0) < 1 || (s.levels.manor || 0) < 1) throw new Error('Cần Phong Thần Đàn và Tiên Gia Phủ cấp 1.');
      const def = HEROES.find(h => h.id === action.heroId);
      if (!def || !def.mobileSourceId) throw new Error('Chỉ hồ sơ thần tiên Mobile có nguồn mới được chiêu mộ.');
      const existing=s.heroes.find(h=>h.id===def.id);
      if(!existing&&s.heroes.length>=rosterCapacity(s))throw Error('Tiên Gia Phủ chưa đủ chỗ an trí thêm thần tiên.');
      const quote=quoteHeroRecruitment(s,def,now);
      if(!quote.available)throw Error(quote.blockReason||'Chưa đủ điều kiện chiêu mộ hoặc thần tiên chưa ghé Dịch Quán.');
      debit(s,{gold:quote.gold,jade:quote.jade});
      if(existing){normalizeHeroProgress(existing);existing.shards+=10;note(s,def.name+' · nhận 10 mảnh');break;}
      s.heroes.push({ id: def.id, level: s.settings.combatV13?clamp(combat().runtime.index.heroes[String(def.mobileSourceId)]?.baseLevel??1,1,HERO_LEVEL_CAP):1, xp: 0, assigned: s.heroes.filter(h => h.assigned).length < (s.settings.combatV13?deploymentCapacity(s):Math.min(3,deploymentCapacity(s))), equipment: { weapon: null, armor: null, artifact: null }, skillLevel: 1, affinity: 0 });
      s.stats.heroesRecruited++;
      note(s, `${def.name} đã nhận lời tương trợ.`);
      break;
    }
    case 'evolveArtifact': {const h=s.heroes.find(x=>x.id===action.heroId),item=ITEMS.find(x=>x.id===action.itemId);const preview=quoteArtifactEvolution(s,h,item,action.branch);if(!preview.available)throw Error(preview.reason||'Pháp bảo chưa đủ điều kiện tiến hóa');const q=buyArtifactEvolution(s,h,item,action.branch,ITEMS,combat().runtime.index);note(s,item.name+' · '+q.name+' bậc '+q.node.tier);break;}
    case 'equip': {
      if(s.queues.march?.combatV13)throw new Error('Không đổi trang bị khi đang hành quân.');
      const hero = s.heroes.find(h => h.id === action.heroId);
      const itemIndex = s.items.indexOf(action.itemId);
      const item = ITEMS.find(i => i.id === action.itemId);
      if (!hero || itemIndex < 0 || !item) throw new Error('Thần tiên hoặc vật phẩm không hợp lệ.');
      if(d08Item(item.mobileSourceId)?.hold)throw Error('Vật phẩm đang khóa theo D08');
      if (item.type === 'vật phẩm') throw new Error('Vật phẩm tiêu hao không thể trang bị.');
      if(item.mobileRequiredLevel>0&&hero.level<item.mobileRequiredLevel)throw new Error(`Pháp bảo yêu cầu thần tiên cấp ${item.mobileRequiredLevel}.`);
      if(item.mobileOccupation&&item.mobileOccupation!=='Mọi nghề'){
        const occupation=HEROES.find(def=>def.id===hero.id)?.mobileOccupation;
        if(!occupation||occupation!==item.mobileOccupation)throw new Error(`Trang bị này dành cho nghề ${item.mobileOccupation}; nghề thần tiên hiện tại ${occupation||'UNKNOWN'}.`);
      }
      const mountLock=mountEligibilityReason(item,hero);if(mountLock)throw Error(mountLock);
      const baseSlot = s.settings.combatV13?equipmentSlot(item):item.type === 'vũ khí' ? 'weapon' : item.type === 'giáp' ? 'armor' : 'artifact';
      const slot=baseSlot==='artifact'&&s.settings.combatV13?(ARTIFACT_SLOTS.includes(action.slot)?action.slot:ARTIFACT_SLOTS.find(k=>!hero.equipment[k])||'artifact'):baseSlot;
      if(baseSlot==='artifact'&&Object.values(hero.equipment).includes(item.id)&&hero.equipment[slot]!==item.id)throw Error('Pháp bảo này đã trang bị cho thần tiên.');
      let selectedBound=null;
      if(baseSlot==='artifact')equipArtifactCopy(s,hero,slot,item.id,ITEMS,action.copyId);
      else selectedBound=equipGearCopy(s,hero,slot,item.id,action.copyId);
      moveG01BindingOnEquip(s,hero,slot,item.id,selectedBound);
      if (hero.equipment[slot]) s.items.push(hero.equipment[slot]);
      hero.equipment[slot] = item.id;
      s.items.splice(itemIndex, 1);
      s.stats.itemsEquipped++;
      note(s, `${item.name} đã trang bị cho ${HEROES.find(h => h.id === hero.id)?.name}.`);
      break;
    }
    case 'unequipGear': {
      if(s.queues.march?.combatV13)throw Error('Không đổi trang bị khi đang hành quân');
      const h=s.heroes.find(x=>x.id===action.heroId),slot=action.slot,id=h?.equipment?.[slot];
      if(!id||ARTIFACT_SLOTS.includes(slot)||!bagFits(s,[id]))throw Error('Không thể tháo trang bị hoặc túi đã đầy');
      unequipGearCopy(s,h,slot);unbindGearSlot(s,h,slot,id);s.items.push(id);h.equipment[slot]=null;break;
    }
    case 'reinvestHeroXp': {
      const h=s.heroes.find(x=>x.id===action.heroId),reason=heroV2Idle(s,h);
      if(reason)throw Error(reason);if(!heroV2Active(h)||h.level>=HERO_LEVEL_CAP||h.xp<experienceForLevel(h.level))throw Error('Không đủ EXP tích lũy để tăng cấp');
      const before=combat().heroStats(h,s),levels=awardHeroXp(h,0);v2ResourceDeficit(h,before,combat().heroStats(h,s));
      note(s,'Đã sử dụng EXP tích lũy · tăng '+levels+' cấp');break;
    }
    case 'trainHero':case 'startCultivation': {
      const h=s.heroes.find(x=>x.id===action.heroId);
      r2StartRoom(s,h,action,now,ITEMS,itemBuff(s,'heroXp',now));
      note(s,'Đã vào Tiên cảnh · không mất lương thực/vàng.');
      // Legacy trainHero remains an API alias only; the legacy objective is credited on completion, not on start.
      return finish();
    }
    case 'cancelCultivation': {
      r2FinishRoom(s,action.heroId,now,ITEMS,bagFits,awardHeroXp,recordD07,note,true);break;
    }
    case 'refineHero': {
      const h=s.heroes.find(x=>x.id===action.heroId),q=quoteHeroRefinement(s,action.heroId,action.sourceId,action.incrementId,action.successId);
      if(!h||!q?.available)throw Error(q?.reason||'Chưa đủ điều kiện Luyện Tiên');const before=combat().heroStats(h,s);r2Refine(s,h,q,now,note,action.allowClip===true);v2ResourceDeficit(h,before,combat().heroStats(h,s));break;
    }
    case 'exchangeProgression':r2Exchange(s,String(action.sourceId),Number(action.count)||1,now,ITEMS,bagFits,note);break;
    case 'claimProgressionPending':r2ClaimPending(s,ITEMS,bagFits,note);break;
    case 'forge': {
      const item = ITEMS.find(i => i.id === action.itemId);
      const owned = s.items.includes(action.itemId) || s.heroes.some(h=>Object.values(h.equipment||{}).includes(action.itemId));
      if (!item || item.type === 'vật phẩm' || item.mobileSourceId || owned) throw new Error('Công thức không hợp lệ hoặc trang bị đã có.');
      if ((s.levels.foundry || 0) < 1) throw new Error('Cần Huyền Thiết Lò cấp 1 để rèn.');
      const cost = { iron: 24 * item.tier, gold: 55 * item.tier, stone: 9 * item.tier };
      if (item.tier >= 4) cost.jade = 1;
      if(!bagFits(s,[item.id]))throw Error('Túi đồ đã đầy');
      debit(s, cost);
      s.items.push(item.id);
      note(s, `Rèn thành công ${item.name} tại Huyền Thiết Lò.`);
      break;
    }
    case 'enhanceGear': {
      const quote=quoteGearEnhancement(s,action.heroId,action.itemId);
      if(!quote?.available)throw Error(quote?.reason||'Chưa đủ điều kiện D04: cấp lò, Vàng hoặc vật liệu.');
      const hero=s.heroes.find(h=>h.id===action.heroId);debit(s,quote.cost);spendGearMaterial(s,quote.material);
      hero.gearEnhancements??={};const up=hero.gearEnhancements[action.itemId]??={rank:0,stars:0,gems:[],pity:{}};up.pity??={};
      const failed=actionRoll(s,'enhanceGear',action.heroId+'|'+action.itemId+'|'+quote.rank)<quote.failureChance;
      if(failed){up.pity[quote.nextRank]=(up.pity[quote.nextRank]||0)+1;note(s,'Cường hóa thất bại, giữ nguyên cấp +'+quote.rank+' · bảo đảm '+up.pity[quote.nextRank]+'/'+quote.guarantee);}
      else{up.rank=quote.nextRank;delete up.pity[quote.nextRank];note(s,'Cường hóa thành công +'+up.rank);}
      break;
    }
    case 'starUpGear': {
      const quote=quoteGearStar(s,action.heroId,action.itemId);if(!quote?.available)throw Error(quote?.reason||'Chưa đủ cấp cường hóa, Vàng hoặc đá tăng sao D04');
      const hero=s.heroes.find(h=>h.id===action.heroId);debit(s,quote.cost);spendGearMaterial(s,quote.material);
      hero.gearEnhancements??={};const up=hero.gearEnhancements[action.itemId]??={rank:0,stars:0,gems:[],pity:{}};up.stars=quote.next;note(s,'Tăng sao thành công '+up.stars);break;
    }
    case 'buyEarnedItem': {
      const q=quoteEarnedItem(s,action.sourceId,now);if(!q?.available)throw Error(q?.reason||'Chưa đủ thẻ hoặc điều kiện nguồn nhận D04');
      const r=s.d08Runtime,shop=r.earnedShop?.day===q.day?r.earnedShop:{day:q.day,used:0,heroUsed:false,items:{}};shop.items??={};shop.items[q.row.id]=1;shop.used++;r.earnedShop=shop;s.gameplay.questVouchers-=q.row.offer.vouchers;if(q.rare){grantBoundG01Gear(s,q.rare.target.id);(r.rareSetClaims??={})[q.row.id]={at:now,week:q.rare.period,target:q.rare.target.id,sourceChest:q.row.id,vouchers:q.row.offer.vouchers};note(s,'Đã đổi và mở '+q.item.name+' · nhận '+q.rare.target.name+' (khóa bán)');}else{for(let i=0;i<q.row.offer.qty;i++)s.items.push(q.item.id);note(s,'Đổi '+q.item.name+' bằng thẻ nhiệm vụ');}break;
    }
    case 'buyXu': {
      const q=quoteXuPurchase(s,action.skuId,now);if(!q?.available)throw Error('Chưa đủ Xu, nhu cầu sử dụng hoặc hạn mức');
      const r=d04Wallet(s),shop=r.xuShop?.day===q.day?r.xuShop:{day:q.day,used:0,spent:0,counts:{}};
      r.xu-=q.sku.priceXu;shop.used++;shop.spent+=q.sku.priceXu;shop.counts[q.sku.skuId]=(shop.counts[q.sku.skuId]||0)+1;r.xuShop=shop;
      for(let i=0;i<q.sku.quantity;i++)s.items.push(q.item.id);note(s,'Thương Thành · '+q.sku.quantity+' '+q.item.name);break;
    }
    case 'combineGemD04': {
      const q=gemRecipeQuotes(s).find(x=>x.id===action.recipeId);if(!q?.available)throw Error('Chưa đủ nguyên liệu hoặc điều kiện hợp ngọc');
      debit(s,{gold:q.goldFee});for(const x of q.inputs)for(let i=0;i<x.qty;i++)s.items.splice(s.items.indexOf(x.item.id),1);
      for(const x of q.outputs)for(let i=0;i<x.qty;i++)s.items.push(x.item.id);note(s,'Đã hợp ngọc '+q.outputs.map(x=>x.item.name).join(', '));break;
    }

    case 'removeGearGem': {const q=quoteGearGemRemoval(s,action.heroId,action.itemId,action.gemId);if(!q?.available)throw Error('Không đủ điều kiện tháo ngọc D04');const h=s.heroes.find(x=>x.id===action.heroId);debit(s,q.cost);s.items.push(h.gearEnhancements[action.itemId].gems.splice(q.index,1)[0]);note(s,'Đã tháo ngọc, trả về túi');break;}
    case 'socketGearGem': {
      const quote=quoteGearGemSocket(s,action.heroId,action.itemId,action.gemId,action.replace===true);
      if(!quote||quote.maxed)throw Error('Trang bị hoặc ngọc không hợp lệ; tháo ngọc trước khi khảm.');
      if(s.queues.march)throw Error('Không khảm ngọc khi đang hành quân.');
      if(!quote.available)throw Error(quote.evidence==='VERIFIED_MOBILE_SLOT_REQUIREMENT'?`Ngọc này chỉ khảm vào ô ${quote.requiredSlot}; chưa tiêu hao vật phẩm.`:'Không đủ điều kiện khe ngọc D04: '+(quote.reason||'cấp lò hoặc Vàng'));
      if(quote.oldGem){const h=s.heroes.find(x=>x.id===action.heroId);debit(s,quote.cost);s.items.splice(s.items.indexOf(action.gemId),1);h.gearEnhancements[action.itemId].gems[quote.index]=action.gemId;s.items.push(quote.oldGem);note(s,'Đã thay ngọc, trả lại ngọc cũ');break;}
      const protection=selectedGearProtection(s,action.protectionItemId,'socket'),failed=action.protectionItemId&&protection?.rule.failure==='guarantee'?false:actionRoll(s,'socketGearGem',`${action.heroId}|${action.itemId}|${action.gemId}`)<quote.failureChance;
      if(action.protectionItemId&&protection?.rule.failure==='guarantee')s.items.splice(s.items.indexOf(protection.item.id),1);
      const hero=s.heroes.find(row=>row.id===action.heroId),index=s.items.indexOf(action.gemId);
      if(failed){
        if(protection?.rule.failure==='retainGem')s.items.splice(s.items.indexOf(protection.item.id),1);
        else if(!protection)s.items.splice(index,1);
        note(s,protection?.rule.failure==='retainGem'?`${protection.item.name} giữ lại ngọc sau lần khảm thất bại · xác suất 3% SIMULATED.`:protection?.rule.failure==='guarantee'?'Không thể thất bại khi dùng Phù Văn Thiên Cơ.':'Khảm ngọc thất bại · ngọc bị mất theo xác suất 3% SIMULATED.');break;
      }
      hero.gearEnhancements??={};hero.gearEnhancements[action.itemId]??={rank:0,gems:[]};hero.gearEnhancements[action.itemId].gems.push(action.gemId);s.items.splice(index,1);
      const gem=ITEMS.find(row=>row.id===action.gemId),red=SOURCE_RED_GEMS.has(String(gem?.mobileSourceId)),statRule=sourceGearGemRule(gem),combatGemLabels={followUpAttack:'liên kích',counterAttack:'phản kích',dodge:'né tránh',lifeSteal:'hút máu đòn thường'},armyEffectLabels={counterBonus:'khắc chế quân',criticalBonus:'bạo kích khắc chế',doubleDamageProc:'xác suất nhân đôi sát thương toàn quân',firstRoundGuard:'đỡ đòn lượt đầu',firstRoundAttack:'cường kích lượt đầu',classAttack:'tấn công binh chủng'},troopLabels={spear:'trường kích',shield:'đao thuẫn',archer:'cung binh',cavalry:'kỵ binh'},statLabel={attack:'công kích',magic:'đạo pháp',defense:'phòng thủ',resistance:'kháng phép'}[statRule?.stat]||statRule?.stat;
      const effectText=statRule?.kind==='heroStatGem'?'chỉ số '+statLabel+' tăng '+Math.round(statRule.ratio*100)+'% theo adapter SIMULATED':statRule?.kind==='equipmentStatGem'?'chỉ số trang bị tăng theo adapter SIMULATED':statRule?.kind==='mountSpeedGem'?'tốc độ hành quân tăng '+Math.round(statRule.ratio*100)+'% theo adapter SIMULATED':statRule?.kind==='heroCombatGem'?combatGemLabels[statRule.trait]+' theo adapter SIMULATED':statRule?.kind==='armyCombatGem'?armyEffectLabels[statRule.effect]+' cho '+troopLabels[statRule.sourceClass]+' · hiệu ứng đội quân SIMULATED':red?'hiệu ứng ngọc đội hình nối vào chiến đấu bằng adapter SIMULATED':'hiệu quả chiến đấu SIMULATED';
      note(s,`Đã khảm ${gem?.name} vào ${ITEMS.find(row=>row.id===action.itemId)?.name} · ${effectText}.`);break;
    }
    case 'craftSatelliteBlueprint': {
      const c=s.cities.find(c=>c.id===action.cityId&&!c.isCapital&&s.world.captures.includes(c.nodeId)),q=c&&localBlueprintQuote(s,c.id,Number(action.count));
      if(!q?.available)throw Error('Xưởng địa phương thiếu cấp, nguyên liệu, chỗ túi hoặc hạn mức bản vẽ');
      for(const [k,v] of Object.entries(q.cost))c.resources[k]-=v;
      const ledger=s.d08Runtime.cityBlueprintCraft??={},day=Math.floor(now/86400000),old=ledger[c.id],used=old?.day===day?old.used:0;
      ledger[c.id]={day,used:used+q.count,job:{itemId:q.itemId,count:q.count,startAt:now,finishAt:now+q.durationMs}};note(s,c.name+' · đặt làm bản vẽ');break;
    }
    case 'buyItem': {
      const item=ITEMS.find(i=>i.id===action.itemId&&i.type==='vật phẩm');
      const workshopBlueprint=item?.mobileSourceId==='4906';
      if(!item||item.mobileSourceId&&!item.mobileAvailableAtMerchant&&!workshopBlueprint&&!['4912','8746'].includes(String(item.mobileSourceId)))throw new Error('Thương nhân không bán vật phẩm này.');
      if(workshopBlueprint&&highestBuildingLevel(s,'workshop')<5)throw new Error('Cần Xưởng chế tạo cấp 5 để đặt làm Bản Vẽ Xây Dựng.');
      const count=clamp(Math.floor(Number(action.count)||1),1,500),quote=quoteItemPurchase(s,item.id,count);
      if(!quote)throw Error('Thương nhân không bán vật phẩm này.');
      if(!bagFits(s,copiesOf(item.id,count)))throw Error('Túi đồ đã đầy. Hãy sử dụng hoặc sắp xếp vật phẩm trước.');
      if(!canAfford(s,quote.cost))throw Error('Tài nguyên chưa đủ. Hãy chờ sản xuất hoặc đổi hàng ở Triều Ca Thị.');
      if(!quote.available)throw Error('Điều kiện đặt hàng chưa đáp ứng.');
      debit(s,quote.cost);
      if(workshopBlueprint){
        const day=Math.floor(now/86400000),old=s.d08Runtime.blueprintCraft,used=old?.day===day?old.used:0;
        const speed=1+d08Effect(s,'workshop','craftSpeedPct')/100+synergy(s,'foundry','workshop');
        s.d08Runtime.blueprintCraft={day,used:used+count,job:{count,itemId:item.id,startAt:now,finishAt:now+quote.seconds*1000/speed}};
        note(s,'Đã đặt chế tạo '+count+' Bản Vẽ Xây Dựng; nhận khi hoàn thành.');break;
      }
      for(let i=0;i<count;i++)s.items.push(item.id);
      s.stats.itemPurchases+=count;
      note(s,`Đã mua ${count} ${item.name} từ thương nhân NPC${item.legacySourceId?' · nguồn mua SIMULATED':''}.`);
      break;
    }
    case 'buyArtifact': {
      const quote=quoteArtifactPurchase(s,action.itemId),item=ITEMS.find(row=>row.id===action.itemId);
      if(!quote||!item)throw Error('Thương hội không có pháp bảo Mobile này.');
      if(!quote.available)throw Error('Pháp bảo đã sở hữu, túi đầy hoặc chưa đủ tài nguyên.');
      debit(s,quote.cost);s.items.push(item.id);s.stats.itemPurchases++;
      note(s,`Thỉnh ${item.name} tại thương hội · giá SIMULATED, dữ kiện pháp bảo Mobile giữ nguyên.`);
      break;
    }
    case 'claimTowerReward': {claimTowerReward(s);break;}
    case 'claimG01Reward': {const rec=claimLocalPveLoot(s,action.battleId,now);note(s,rec.endlessTier?'Đã xử lý thưởng vô hạn · còn '+rec.endlessRemaining+' '+rec.endlessBonus.name:'Đã nhận chiến lợi phẩm bảo lưu · '+rec.items.map(x=>x.name+' × '+x.qty).join(', '));break;}
    case 'sellItem': {const quote=quoteItemSale(s,action.itemId);if(!quote)throw Error('Vật phẩm đang trang bị hoặc còn dành cho nhiệm vụ chưa nhận nên không thể bán.');const index=s.items.indexOf(action.itemId);if(index<0)throw Error('Không còn vật phẩm để bán.');if(s.resources.gold+quote.gold>storageCapacity(s,'gold'))throw Error('Kho Vàng chưa đủ chỗ');if(ITEMS.find(i=>i.id===action.itemId)?.type==='pháp bảo')sellArtifactCopy(s,action.itemId,ITEMS);else sellGearCopy(s,action.itemId);s.items.splice(index,1);credit(s,{gold:quote.gold});note(s,`Đã bán vật phẩm theo D04 · ${quote.gold} Vàng.`);break;}
    case 'exchangeItem': {
      const index=s.items.indexOf(action.itemId),item=ITEMS.find(row=>row.id===action.itemId),rule=itemUseRule(item);
      const troop=rule?.exchangeTroopSourceId&&TROOPS.find(row=>String(row.mobileSourceId)===String(rule.exchangeTroopSourceId));
      if(index<0||!troop)throw Error('Vật phẩm này không có đổi thưởng Mobile đã xác minh.');
      if((s.army[troop.id]??0)>=9_999_999)throw Error('Sức chứa '+troop.name+' đã đạt giới hạn.');
      s.items.splice(index,1);s.army[troop.id]=(s.army[troop.id]??0)+1;
      note(s,'Đã đổi '+item.name+' lấy 1 '+troop.name+' · số lượng đổi SIMULATED vì nguồn không ghi số quân.');
      break;
    }
    case 'useItem': {
      const itemIndex = s.items.indexOf(action.itemId);
      const item = ITEMS.find(i => i.id === action.itemId);
      if (itemIndex < 0 || !item || item.type !== 'vật phẩm') throw new Error('Không thể sử dụng vật phẩm này.');
      if(itemHoldReason(item.mobileSourceId))throw Error(itemHoldReason(item.mobileSourceId)+' Vật phẩm chưa bị tiêu hao.');
      if(d08Item(item.mobileSourceId)?.hold)throw Error('Vật phẩm đang khóa theo D08');
      if(heroSummonSource(item.mobileSourceId)){settleHeroSummon(s,item,now);break;}
      if(['4724','4725','8746','8747'].includes(String(item.mobileSourceId)))throw Error('Dùng lệnh tại Tiến hóa thần tiên, không dùng trực tiếp');
      const spell=sourceFirstSpell(item.mobileSourceId);if(spell){if(spell.hold)throw Error(spell.hold+'; phù chưa bị tiêu hao.');settleSourceSpell(s,{spellId:spell.id,heroId:action.heroId,nodeId:action.nodeId},now);break;}
      const effect=item.useEffect??(s.settings.combatV13?itemUseRule(item):null);
      if(effect?.kind==='troopToken'){
        const q=quoteTroopToken(s,item.id,action.cityId||'capital');if(!q?.available)throw Error(q?.reason||'Lệnh nhận quân chưa có consumer hợp lệ');
        const reserve=cityReserve(s,q.city.id);reserve[q.troop.id]=q.previous+q.count;s.items.splice(itemIndex,1);
        note(s,'Dùng '+item.name+' · '+q.city.name+' nhận '+q.count+' '+q.troop.name+' vào quân dự bị');break;
      }
      if(effect?.kind==='fieldTripTicket'){
        if(s.world.storyStage<3)throw Error('Thắng trận chính tuyến để mở hoạt động ngoại dã; vật phẩm chưa bị tiêu hao.');
        if(s.gameplay.fieldTripBonus>=99)throw Error('Đã tích trữ tối đa vé ngoại dã; vật phẩm chưa bị tiêu hao.');
        s.gameplay.fieldTripBonus++;s.items.splice(itemIndex,1);note(s,'Dùng '+item.name+' · mở thêm một chuyến dã ngoại trong ngày · cách quy đổi SIMULATED.');break;
      }
      if(effect?.kind==='strategicScroll'){
        settleSourceSpell(s,{spellId:effect.spellId,heroId:action.heroId,nodeId:action.nodeId},now);break;
      }
      if(effect?.kind==='officialSeal'){
        const q=officialPromotionQuote(s,ITEMS,effect);
        if(!q.eligibleSeal)throw Error(`Quyển này chỉ dùng cho Quan Ấn cấp ${effect.minimumRank}–${effect.maximumRank}; vật phẩm chưa bị tiêu hao.`);
        const done=settleOfficialPromotion(s,ITEMS,now,effect,item.id);
        note(s,'Thăng quan '+done.row.name+' · nhận '+done.row.reward.questVouchers+' thẻ nhiệm vụ');break;
      }
      if(effect?.kind==='eventExchange'){
        const ingredients=effect.ingredients.map(row=>({row,item:ITEMS.find(candidate=>String(candidate.mobileSourceId)===String(row.sourceId))}));
        for(const {row,item:ingredient} of ingredients){if(!ingredient||s.items.filter(id=>id===ingredient.id).length<row.count+reservedQuestItemCount(s,ingredient.id))throw Error('Thiếu vật liệu sự kiện còn dư sau khi giữ đủ đồ nhiệm vụ; vật phẩm chưa bị tiêu hao.');}
        const reward=ITEMS.find(candidate=>String(candidate.mobileSourceId)===String(effect.rewardSourceId));if(!reward||!bagFits(s,[reward.id],ingredients.flatMap(({row,item})=>copiesOf(item.id,row.count))))throw Error('Không còn chỗ trong túi hoặc thiếu phần thưởng đã ánh xạ; vật phẩm chưa bị tiêu hao.');
        for(const {row,item:ingredient} of ingredients)for(let count=0;count<row.count;count++)s.items.splice(s.items.indexOf(ingredient.id),1);
        s.items.push(reward.id);note(s,`Đã đổi bộ vật liệu Tết Đoan Ngọ lấy ${reward.name} · lượng quy đổi mỗi vật phẩm dùng adapter SIMULATED.`);break;
      }
      if(effect?.kind==='nextBattleBuffSet'){
        if(s.queues.march)throw Error('Đang có đạo quân hành quân; phù chiến đấu chưa bị tiêu hao.');
        const sourceId=String(item.mobileSourceId??item.id);
        if(s.gameplay.nextBattleBuffs.some(buff=>buff.sourceId===sourceId))throw Error('Phù này đã được chuẩn bị cho trận kế tiếp; vật phẩm chưa bị tiêu hao.');
        for(const buff of effect.effects)s.gameplay.nextBattleBuffs.push({key:buff.key,ratio:buff.ratio,sourceId,evidence:'VERIFIED_MOBILE',sourceTable:effect.sourceTable,sourceField:effect.sourceField,simulated:effect.simulated??[],stackingEvidence:effect.stackingEvidence});
        s.items.splice(itemIndex,1);
        const mapped=effect.effects.map(buff=>({attack:'tấn công quân đội',defense:'phòng thủ quân đội',marchCapacity:'sức chỉ huy hành quân',enemyAttackReduction:'giảm công địch',enemyDefenseReduction:'giảm thủ địch',artifactPower:'hiệu quả pháp bảo đội hình',enemyArtifactPowerReduction:'giảm hiệu quả pháp bảo địch',enemyTroopLoss:'bào mòn quân địch',enemyArtifactBlock:'phong ấn pháp bảo địch'}[buff.key]||buff.key)).join(', ');
        note(s,`${item.name} đã chuẩn bị cho trận hành quân kế tiếp: ${mapped} · VERIFIED_MOBILE, quy đổi runtime SIMULATED.`);
        break;
      }
      if(effect?.kind==='queueSpeedup'){
        const found=effect.queue==='construction'
          ?(()=>{const rows=allConstructionQueues(s).filter(({queue:q})=>(!effect.building||q.buildingId===effect.building||q.satelliteBuilding===effect.building)&&(!effect.once||!q.sourceSpeedupUsed));if(action.queueKey)return rows.find(row=>row.key===action.queueKey&&(!action.queueStartAt||row.queue.startAt===Number(action.queueStartAt)));if(rows.length!==1)throw Error('Hãy chọn đúng công trình cần tăng tốc');return rows[0];})()
          :{key:effect.queue,queue:s.queues[effect.queue]};
        const q=found?.queue;
        if(!q||q.finishAt<=now||effect.once&&q.sourceSpeedupUsed)throw Error('Không có hàng đợi phù hợp hoặc đã dùng tăng tốc');
        if(effect.queue==='construction'&&!q.originalDurationMs)q.originalDurationMs=q.finishAt-q.startAt;
        q.finishAt=Math.max(now,effect.once?now+(q.finishAt-now)*(1-effect.amount):q.finishAt-effect.amount*1000);
        if(effect.once)q.sourceSpeedupUsed=true;
        s.items.splice(itemIndex,1);
        const extraId=found.key.startsWith('extraConstruction:')?found.key.split(':')[1]:null;
        completeQueue(s,effect.queue,now,extraId);
        break;
      }
      if(effect?.kind==='demolishPlot'){
        const id=String(action.plotId||'');
        demolishPlotState(s,id);
        s.items.splice(itemIndex,1);
        note(s,`Thần Phù Khoa Nga lập tức phá dỡ công trình tại ô ${id.toUpperCase()}; không thu hồi tài nguyên · VERIFIED_MOBILE.`);
        break;
      }
      if(effect?.kind==='tradeVoucher'){
        if(s.gameplay.tradeVouchers>=100)throw Error('Đã tích trữ tối đa 100 phù Xe Chỉ Nam.');
        s.gameplay.tradeVouchers++;
        s.items.splice(itemIndex,1);
        note(s,'Xe Chỉ Nam sẵn sàng cho giao dịch kế tiếp · tăng lượng hàng nhận 10% theo bộ chuyển đổi SIMULATED vì giao dịch runtime hiện không có thời lượng chuyến hàng.');
        break;
      }
      if(effect?.kind==='cosmeticUnlock'){
        if(s.profile.cosmeticsUnlocked.includes(item.id))throw Error('Mỹ phẩm này đã được mở khóa; vật phẩm chưa bị tiêu hao.');
        s.profile.cosmeticsUnlocked.push(item.id);s.profile.activeCosmetics??={frame:null,chatBubble:null};s.profile.activeCosmetics[effect.slot]=item.id;
        s.items.splice(itemIndex,1);note(s,`Đã mở khóa và dùng ${item.name} · ${effect.slot==='frame'?'khung hồ sơ':'bong bóng chat'} VERIFIED_MOBILE.`);break;
      }
      if(effect?.kind==='towerBook'){
        const hero=s.heroes.find(row=>row.id===action.heroId);
        if(!hero||s.queues.march)throw Error('Chọn thần tiên đang nghỉ để học sách Phong Thần Tháp; vật phẩm chưa bị tiêu hao.');
        if(String(hero.towerBookSourceId||'')===String(effect.sourceId))throw Error('Thần tiên đã học sách này; vật phẩm chưa bị tiêu hao.');
        hero.towerBookSourceId=String(effect.sourceId);s.items.splice(itemIndex,1);
        note(s,`${hero.name||HEROES.find(row=>row.id===hero.id)?.name||'Thần tiên'} học ${item.name} · thay thế sách cũ; hiệu lực chỉ ở Phong Thần Tháp.`);break;
      }
      if(effect?.kind==='renameVoucher'){
        const name=String(action.name||'').trim().slice(0,22);if(!name)throw Error('Nhập tên mới trước khi dùng Thiếp Bái Danh.');
        s.profile.name=name;if(s.cities[0]?.isCapital)s.cities[0].name=name;s.items.splice(itemIndex,1);note(s,`Dùng Thiếp Bái Danh đổi tên thành trì thành ${name} · VERIFIED_MOBILE.`);break;
      }
      if(effect?.kind==='flagVoucher'){
        const flag=String(action.flag||'').trim().slice(0,4);if(!flag)throw Error('Chọn cờ hiệu trước khi dùng Long Kỳ.');
        s.gameplay.flag=flag;s.items.splice(itemIndex,1);note(s,`Dùng Long Kỳ đổi cờ hiệu bản đồ thành ${flag} · VERIFIED_MOBILE.`);break;
      }
      if(effect?.kind==='mountainRefresh'){
        const mountain=IMMORTAL_MOUNTAINS.find(row=>row.id===action.mountainId);if(!mountain)throw Error('Chọn một Tiên Sơn cần làm mới.');
        const q=farmGrantReset(s,getMountainBattles(mountain.legacySourceId).map(node=>node.id),now);
        s.items.splice(itemIndex,1);note(s,`Dùng Khóa Thời Gian tại ${mountain.name}; +${q.remaining} lượt reset · ${q.nodes.length} tầng hợp lệ · G01 giữ nguyên.`);break;
      }
      if(effect?.kind==='recruitmentRefresh'){
        if(!s.levels.hostel||!s.levels.altar)throw Error('Cần Dịch quán và Phong Thần Đàn; vật phẩm chưa bị tiêu hao.');
        const day=Math.floor(now/86400000);if(s.gameplay.recruitmentRefresh===day)throw Error('Dẫn Tiên Đài đã làm mới hôm nay; vật phẩm chưa bị tiêu hao.');
        s.gameplay.recruitmentRefresh=day;s.items.splice(itemIndex,1);note(s,'Thẻ Phan Dẫn Tiên làm mới lời mời tại Dẫn Tiên Đài · VERIFIED_MOBILE.');break;
      }
      if(effect?.kind==='moraleReset'){
        if(s.morale>=100)throw Error('Dân tâm đã ổn định; vật phẩm chưa bị tiêu hao.');
        s.morale=100;s.items.splice(itemIndex,1);note(s,'Cáo Thị An Bang khôi phục dân tâm lên 100 · chỉ số dân oán không được runtime theo dõi (PARTIAL_RUNTIME).');break;
      }
      if(effect?.kind==='heroRootBoost'){const target=HEROES.find(row=>String(row.mobileSourceId)===effect.targetHeroSourceId),hero=target&&s.heroes.find(row=>row.id===target.id);if(!hero)throw new Error('Cần chiêu mộ Lý Tịnh trước khi dùng vật phẩm này.');const reason=heroV2Idle(s,hero);if(reason)throw Error(reason);if((hero.sourceRootBonus??0)>=effect.amount)throw Error('Lý Tịnh đã nhận tối đa căn cốt từ vật phẩm này.');const before=combat().heroStats(hero,s);hero.sourceRootBonus=effect.amount;v2ResourceDeficit(hero,before,combat().heroStats(hero,s));hero.sourceRootBonusEvidence='VERIFIED_MOBILE';hero.sourceRootBonusSourceTable=effect.sourceTable;hero.sourceRootBonusSourceField=effect.sourceField;hero.sourceRootBonusSourceId=effect.sourceRecordId;hero.sourceRootBonusStackingEvidence=effect.stackingEvidence;s.items.splice(itemIndex,1);note(s,`Lý Tịnh nhận +${effect.amount} căn cốt · tác động tăng trưởng theo công thức SIMULATED.`);break;}
      if(effect?.kind==='heroRootGift'||effect?.kind==='heroPotentialGift'){
        const hero=s.heroes.find(row=>row.id===action.heroId),definition=hero&&HEROES.find(row=>row.id===hero.id),sourceHeroId=String(definition?.mobileSourceId??'');
        if(!hero||!definition)throw Error('Chọn thần tiên hợp lệ; vật phẩm chưa bị tiêu hao.');
         const idle=heroV2Idle(s,hero);if(idle)throw Error(idle);const before=combat().heroStats(hero,s);
         if(effect.kind==='heroRootGift'&&!heroV2Row(hero)?.rootGiftIds.includes(String(effect.sourceId)))throw Error('Vật phẩm không đúng ID thần tiên');
        if(effect.targetHeroSourceIds&&!effect.targetHeroSourceIds.includes(sourceHeroId))throw Error('Vật phẩm này chỉ dùng được cho thần tiên được mô tả; vật phẩm chưa bị tiêu hao.');
        if(effect.requiresRebirth&&(hero.rebirths??0)<1)throw Error('Cần thần tiên đã chuyển sinh; vật phẩm chưa bị tiêu hao.');
        const useKey=`itemRoll:${effect.sourceId}`,useCount=Math.max(0,Math.floor(Number(s.gameplay.actions[useKey])||0));let hash=2166136261;for(const ch of `${s.profile.createdAt}|${effect.sourceId}|${hero.id}|${useCount}`){hash^=ch.charCodeAt(0);hash=Math.imul(hash,16777619);}const roll=effect.minimum+((hash>>>0)%(effect.maximum-effect.minimum+1));
        if(effect.kind==='heroRootGift'){
          const sourceProfile=combat().runtime.index.heroes[sourceHeroId],currentRoot=(Number(sourceProfile?.root)||0)+(hero.rootBonus||0)+(hero.sourceRootBonus||0)+Object.values(hero.mobileRootBonuses||{}).reduce((n,v)=>n+(Number(v)||0),0);
          if(effect.minimumRoot&&currentRoot<effect.minimumRoot)throw Error(`Cần căn cốt ${effect.minimumRoot} trở lên (hiện ${currentRoot}); vật phẩm chưa bị tiêu hao.`);
          hero.mobileRootBonuses??={};const room=Math.max(0,effect.rootCap-currentRoot);
          if(!room)throw Error(`Thần tiên đã đạt giới hạn căn cốt ${effect.rootCap}; vật phẩm chưa bị tiêu hao.`);
          if(room<effect.maximum&&action.allowClip!==true)throw Error('Cần xác nhận giới hạn căn cốt trước khi dùng');
           const gained=Math.min(roll,room);hero.mobileRootBonuses[effect.sourceId]=(hero.mobileRootBonuses[effect.sourceId]||0)+gained;
          hero.mobileRootBonusEvidence={...(hero.mobileRootBonusEvidence||{}),[effect.sourceId]:{evidence:'VERIFIED_MOBILE',sourceTable:effect.sourceTable,sourceField:effect.sourceField,sourceId:effect.sourceId,runtimeFormula:effect.runtimeFormula,rootCap:effect.rootCap}};
          note(s,`${definition.name} nhận +${gained} căn cốt · dải nguồn ${effect.minimum}–${effect.maximum}, kết quả SIMULATED_SEEDED_RANGE.`);
        }else{
          hero.mobilePotentialBonuses??=[];hero.mobilePotentialBonuses.push({sourceId:effect.sourceId,points:roll,evidence:effect.evidence,runtimeFormula:effect.runtimeFormula,receiptId:'8957:'+useCount,at:now});
          note(s,`${definition.name} nhận ${roll} điểm tiềm năng để tự phân bổ · dải nguồn ${effect.minimum}–${effect.maximum}, SIMULATED_SEEDED_RANGE.`);
        }
        v2ResourceDeficit(hero,before,combat().heroStats(hero,s));s.gameplay.actions[useKey]=useCount+1;s.items.splice(itemIndex,1);break;
      }
      if(['heroPotentialReset','heroFullReset','heroLevelStepReset'].includes(effect?.kind)){
        const hero=s.heroes.find(row=>row.id===action.heroId),sid=String(item.mobileSourceId);
        if(!heroV2Active(hero))throw Error('Chọn thần tiên đã kích hoạt V2');
        const idle=heroV2Idle(s,hero);if(idle)throw Error(idle);
        if(sid==='8742'&&!hero.deified)throw Error('Cần thần tiên đã Phong thần');
        if(effect.kind!=='heroPotentialReset'&&hero.level<=1)throw Error('Thần tiên đã ở cấp 1');
        const required=effect.itemsPerTenLevels?Math.ceil(hero.level/10):1,owned=s.items.filter(id=>id===item.id).length;
        if(owned<required)throw Error('Cần '+required+' '+item.name);
        const before=combat().heroStats(hero,s);
        if(effect.kind==='heroPotentialReset')resetPotentialV2(hero);
        else if(effect.kind==='heroLevelStepReset'){
          if(sid!=='4951')throw Error('Consumer giảm cấp chưa đủ căn cứ');
          const L=hero.level;if(hero.v2LoweredLevel&&L<hero.v2LoweredLevel)throw Error('Cần lên lại cấp '+hero.v2LoweredLevel);
          resetPotentialV2(hero,'level:'+L);hero.v2LoweredLevel=L;hero.level--;hero.xp+=experienceForLevel(hero.level);
        }else{
          let totalXp=Math.max(0,Number(hero.xp)||0);for(let level=1;level<hero.level;level++)totalXp+=experienceForLevel(level);
          hero.level=1;hero.xp=totalXp;hero.v2FullReset=true;
        }
        v2ResourceDeficit(hero,before,combat().heroStats(hero,s));
        for(let i=0;i<required;i++)s.items.splice(s.items.indexOf(item.id),1);
        note(s,'Đã dùng '+item.name+' · giữ tổng EXP, kỹ năng và tiến trình đã đạt');break;
      }
      if(effect?.kind==='heroTimedBuff'){
        const hero=s.heroes.find(row=>row.id===action.heroId);
        if(!hero)throw Error('Chọn thần tiên nhận vật phẩm này; vật phẩm chưa bị tiêu hao.');
        const key='hero:'+hero.id+':'+effect.key,list=s.gameplay.itemBuffs,sourceId=String(item.mobileSourceId??item.id),previous=list.find(x=>x.key===key&&x.sourceId===sourceId);
        if(previous)previous.expiresAt=Math.max(previous.expiresAt,now)+effect.seconds*1000;
        else list.push({key,ratio:effect.ratio,expiresAt:now+effect.seconds*1000,sourceId,sourceTable:'vat-pham',sourceField:'Description',evidence:'VERIFIED_MOBILE',runtimeEvidence:'SIMULATED_COMBAT_ADAPTER',stackingEvidence:'VERIFIED_MOBILE',status:'VERIFIED_MOBILE'});
        s.items.splice(itemIndex,1);note(s,'Đã ban thưởng '+HEROES.find(row=>row.id===hero.id)?.name+' · '+item.name+'; tác động chỉ số chiến đấu dùng adapter SIMULATED.');break;
      }
      if(effect?.kind==='heroRestore'){
        const hero=s.heroes.find(row=>row.id===action.heroId);
        if(!hero)throw Error('Chọn thần tiên cần hồi phục; vật phẩm chưa bị tiêu hao.');
        const c=combat().commander(hero,s),field=effect.resource==='mana'?'combatMana':'combatVitality',max=effect.resource==='mana'?c.maxMana:c.maxVitality,current=clamp(Number(hero[field]??max),0,max),restored=effect.full?max-current:Math.min(max-current,Number.isFinite(effect.amount)?Math.floor(effect.amount):Math.floor(max*(effect.ratio||0)));
        if(!restored)throw Error('Thần tiên đang đủ '+(effect.resource==='mana'?'pháp lực':'thể lực')+'; vật phẩm chưa bị tiêu hao.');
        hero[field]=current+restored;hero.combatUpdatedAt=now;s.items.splice(itemIndex,1);note(s,'Đã hồi phục '+formatNumber(restored)+' '+(effect.resource==='mana'?'pháp lực':'thể lực')+' cho '+(HEROES.find(row=>row.id===hero.id)?.name||'thần tiên')+'.');break;
      }
      if(effect?.kind==='populationPack'){
        const cap=capitalPopulationCapacity(s),current=Math.floor(s.population);
        if(current>=cap)throw Error('Dân số đã chạm giới hạn; vật phẩm chưa bị tiêu hao.');
        const gained=Math.min(cap-current,Math.max(effect.minimum,Math.floor(cap*effect.ratio)));
        s.population+=gained;s.items.splice(itemIndex,1);note(s,'Cáo thị thu nhận '+formatNumber(gained)+' lưu dân · mức tối thiểu theo nguồn, chuyển đổi dân số SIMULATED.');break;
      }
      if(effect?.kind==='timedBuffSet'){
        const list=s.gameplay.itemBuffs,sourceId=String(item.mobileSourceId??item.id);
        if(effect.stackingEvidence==='SIMULATED_NO_REFRESH'&&list.some(x=>x.sourceId===sourceId&&x.expiresAt>now))throw Error('Quân Kỳ đang có hiệu lực; vật phẩm chưa bị tiêu hao.');
        for(const buff of effect.effects){
          const previous=list.find(x=>x.key===buff.key&&x.sourceId===sourceId&&x.levelCap===buff.levelCap);
          const value=buff.amount??buff.ratio;
          if(previous){previous.expiresAt=Math.max(previous.expiresAt,now)+effect.seconds*1000;previous.ratio=Math.max(previous.ratio,value);previous.amount=buff.amount??previous.amount;}
          else list.push({key:buff.key,ratio:value,amount:buff.amount,levelCap:buff.levelCap,expiresAt:now+effect.seconds*1000,sourceId,sourceTable:effect.sourceTable,sourceField:effect.sourceField,evidence:effect.evidence,simulated:effect.simulated??[],stackingEvidence:effect.stackingEvidence,runtimeScopeEvidence:effect.runtimeScopeEvidence,status:'VERIFIED_MOBILE'});
        }
        s.items.splice(itemIndex,1);
        const labels={production:'sản lượng',storageCapacity:'sức chứa kho',constructionQueueCapacity:'5 hàng đợi xây dựng',heroPhysical:'công vật lý thần tiên',heroArcane:'công pháp thần tiên',heroStrategy:'mưu lược thần tiên',heroVitality:'thể lực thần tiên',heroMana:'pháp lực thần tiên',heroXp:'kinh nghiệm thần tiên',heroFlatPhysical:'Uy Vũ thần tiên',heroFlatArcane:'Đạo Pháp thần tiên',heroFlatStrategy:'Mưu Lược thần tiên',marchSpeed:'tốc độ hành quân',marchCapacity:'sức chỉ huy hành quân',trainingTimeReduction:'thời gian huấn luyện',captureChance:'tỷ lệ bắt giữ SIMULATED',attack:'công quân đội',defense:'thủ quân đội'};
        const mapped=effect.effects.map(x=>(x.amount?`+${x.amount} `:'')+(labels[x.key]||x.key)).join(', ');
        const unsupported=effect.unsupported?.length?' · chưa hỗ trợ: '+effect.unsupported.join(', ')+' (PARTIAL_RUNTIME)':'';
        const simulated=effect.simulated?.length?' · '+effect.simulated.join(', ')+' SIMULATED':'';
        const stacking=effect.stackingEvidence==='VERIFIED_MOBILE'?'cộng dồn thời hạn theo nguồn':effect.stackingEvidence==='SIMULATED_NO_REFRESH'?'không làm mới khi đang hiệu lực':'cộng dồn thời hạn SIMULATED';
        const scope=effect.runtimeScopeEvidence==='SIMULATED_ACCOUNT_CAPACITY'?' · phạm vi sức chứa SIMULATED':'';
        const duration=effect.seconds>=86400?Math.floor(effect.seconds/86400)+' ngày':Math.floor(effect.seconds/3600)+' giờ';
        note(s,'Đã kích hoạt '+item.name+': '+mapped+' trong '+duration+' · '+stacking+scope+simulated+unsupported+'.');
        break;
      }
      if(effect?.kind==='timedBuff'){const list=s.gameplay.itemBuffs,previous=list.find(x=>x.key===effect.key&&x.levelCap===effect.levelCap);if(previous)previous.expiresAt=Math.max(previous.expiresAt,now)+effect.seconds*1000;else list.push({key:effect.key,ratio:effect.ratio,levelCap:effect.levelCap,expiresAt:now+effect.seconds*1000});s.items.splice(itemIndex,1);break;}
      if(effect?.kind==='resourcePack'){credit(s,Object.fromEntries(['food','timber','stone','iron'].map(k=>[k,effect.amount])));s.items.splice(itemIndex,1);break;}
      if(effect?.kind==='resourcePackFixed'){
        const capped=Object.fromEntries(Object.entries(effect.resources).map(([key,value])=>[key,Math.min(value,Math.max(0,storageCapacity(s,key)-(s.resources[key]||0)))]));
        if(!Object.values(capped).some(value=>value>0))throw Error('Kho tài nguyên đã đầy; gói quà chưa bị tiêu hao.');
        credit(s,capped);s.items.splice(itemIndex,1);note(s,`Mở ${item.name}: nhận ${Object.entries(capped).filter(([,value])=>value>0).map(([key,value])=>`${formatNumber(value)} ${RESOURCE_INFO[key].short}`).join(', ')} · VERIFIED_MOBILE.`);break;
      }
      if(effect?.kind==='resourcePackChoice'){
        const candidates=effect.resources.filter(key=>(s.resources[key]||0)<storageCapacity(s,key));
        if(!candidates.length)throw Error('Kho tài nguyên đã đầy; gói quà chưa bị tiêu hao.');
        const uses=Math.max(0,Math.floor(Number(s.gameplay.actions[`useItem:${item.id}`])||0));let hash=2166136261;
        for(const ch of `${s.profile.createdAt}|${effect.sourceId}|${uses}`){hash^=ch.charCodeAt(0);hash=Math.imul(hash,16777619);}
        const resource=candidates[(hash>>>0)%candidates.length],roll=effect.minimum+((hash>>>8)%(effect.maximum-effect.minimum+1)),amount=Math.min(roll,storageCapacity(s,resource)-s.resources[resource]);
        credit(s,{[resource]:amount});s.items.splice(itemIndex,1);note(s,`Mở ${item.name}: nhận ${formatNumber(amount)} ${RESOURCE_INFO[resource].short} · loại và số lượng SIMULATED trong giới hạn nguồn.`);break;
      }
      if(effect?.kind==='matrix'){const h=s.heroes.find(x=>x.id===action.heroId)||s.heroes.find(x=>x.assigned);if(!h||s.queues.march)throw Error('Chọn thần tiên đang nghỉ');h.matrices=[...new Set(h.matrices??[])];if(h.matrices.includes(item.id))throw Error('Ma trận đã mở');const rule=matrixRule(item),tier=MATRIX_TIERS.find(t=>t.name===rule?.tier);if(!tier)throw Error('Không phải Ảo Hóa Ma Trận');if((matrixStats(h,ITEMS).counts[tier.name]||0)>=tier.count)throw Error('Đã đủ Ma Trận phẩm chất này');h.matrices.push(item.id);h.activeMatrix=item.id;s.items.splice(itemIndex,1);note(s,'Đã mở Ma trận '+item.name);break;}
      if(!effect)throw new Error('Hiệu ứng của vật phẩm nguồn chưa được mô hình hóa; xem hồ sơ Mobile để biết dữ kiện đã xác minh.');
      if(effect.kind==='simulatedChest'){
        const tier=clamp(Number(item.tier)||1,1,10),amount=250*tier;
        credit(s,{food:amount*2,gold:amount,timber:amount,stone:Math.floor(amount*.8),iron:Math.floor(amount*.5)});
        note(s,`Mở ${item.name}: nhận tài nguyên theo bậc ${tier} · phần thưởng SIMULATED vì danh sách mở rương nguồn chưa có.`);
      }
      if(effect.kind==='mobileChest')openMobileChest(s,item,now);
      if(effect?.kind==='resource')credit(s,{[effect.resource]:effect.amount});
      else if(effect?.kind==='heroXp'){
        if(effect.scope==='hero'){
          const hero=s.heroes.find(h=>h.id===action.heroId);
          if(!hero||g03Busy(s,hero.id)||s.queues.march?.commanderIds?.includes(hero.id))throw Error('Chọn một thần tiên hợp lệ đang rảnh.');
          const room=heroXpRoom(hero,HERO_RULES.levelCap);
          if(room<=0)throw Error('Thần tiên đã đạt cấp tối đa.');
          if(effect.amount>room&&action.allowXpWaste!==true)throw Error('Cần xác nhận EXP vượt giới hạn.');
          const gained=awardHeroXp(hero,Math.min(effect.amount,room));
          if(gained)note(s,`Thần tiên tăng ${gained} cấp.`);
        }else{
          const gained=s.heroes.reduce((n,h)=>n+awardHeroXp(h,effect.amount),0);
          if(gained)note(s,`Linh dược giúp thần tiên tăng ${gained} cấp.`);
        }
      }
      else if(effect?.kind==='morale')s.morale=clamp(s.morale+effect.amount,0,100);
      else if(effect?.kind==='mobileChest'){}
      else if(item.id==='item-13')credit(s,{food:420});
      else if(item.id==='item-14')s.heroes.forEach(h=>{h.xp+=120;});
      else if(item.id==='item-15')credit(s,{gold:140});
      else if(!effect)throw new Error('Hiệu ứng vật phẩm chưa được xác định.');
      if(effect.kind!=='mobileChest')s.items.splice(itemIndex, 1);
      note(s, `Đã sử dụng ${item.name}.`);
      break;
    }
    case 'researchSatellite': {
      const c=s.cities.find(c=>c.id===action.cityId&&!c.isCapital&&s.world.captures.includes(c.nodeId)),q=c&&localResearchQuote(s,c.id,action.techId);
      if(!q?.available)throw Error('Thành phụ thiếu điều kiện, tài nguyên hoặc khoa kỹ đang nghiên cứu');
      for(const [k,v] of Object.entries(q.cost))c.resources[k]-=v;
      for(const item of q.requiredItems)for(let i=0;i<item.count;i++){const idx=s.items.indexOf(item.id);if(idx<0)throw Error('Thiếu vật phẩm '+item.sourceId);s.items.splice(idx,1);}
      s.queues.research={cityId:c.id,techId:action.techId,level:q.level,cost:q.cost,startAt:now,finishAt:now+q.durationMs};note(s,c.name+' · bắt đầu nghiên cứu khoa kỹ');break;
    }
    case 'research': {
      if (s.queues.research) throw new Error('Học viện đang nghiên cứu khoa kỹ.');
      const t = TECHNOLOGIES.find(x => x.id === action.techId);
      if (!t || s.technologies[t.id] >= t.maxLevel) throw new Error('Khoa kỹ đã tối đa hoặc không tồn tại.');
      if ((s.levels.academy || 0) < 1) throw new Error('Cần Thái Học Viện cấp 1.');
      const quote=quoteResearch(s,t.id);
      if(quote.requirementStatus==='LOCKED')throw new Error(`Chưa đạt điều kiện Mobile: ${quote.unmetRequirements.join(', ')}.`);
      const level = s.technologies[t.id] + 1;
      if(quote.maxed)throw Error('Khoa kỹ đã tối đa theo D08');
      const cost=quote.cost;
      debit(s, cost);
      for(const item of quote.requiredItems)for(let i=0;i<item.count;i++){const idx=s.items.indexOf(item.id);if(idx<0)throw Error('Thiếu vật phẩm '+item.sourceId);s.items.splice(idx,1);}
      const speed = (1 + d08Effect(s,'academy','researchSpeedPct')/100)*(1+governanceEffect(s,'researchSpeed'));
      s.queues.research = { techId: t.id, level, cost, startAt: now, finishAt: now + quote.seconds * 1000 / speed };
      note(s, `Học viện bắt đầu nghiên cứu ${t.name}.`);
      break;
    }
    case 'battleTakeControl':takeFieldCommand(s,now,action);break;
    case 'battleCommand': {
      const q=s.queues.march;
      if(Number(action.round)!==(q?.battleCommands?.length??0)+1)throw new Error('Mệnh lệnh đã cũ; hãy xem lại hiệp hiện tại.');
      stepManualBattle(s,now,{stance:action.stance,...(action.artifactId!==undefined?{artifactId:action.artifactId}:{}),...(action.artifactId2!==undefined?{artifactId2:action.artifactId2}:{}),switchTo:action.switchTo||undefined,challenge:action.challenge===true,retreat:action.retreat===true});
      break;
    }
    case 'battleAuto': {
      stepManualBattle(s,now,null,true);
      break;
    }
    case 'march': {
      if (s.queues.march) throw new Error('Đội quân đang ở ngoài thành.');
      const order=action.territoryOrder;
      if(order&&!s.settings.combatV13)throw Error('Lãnh thổ sử dụng Combat V13.');
      const node = order?validateTerritoryOrder(s,action.nodeId,order,now,unlockedChapter(s)):(g02Site(s,WORLD_NODES.find(n => n.id === action.nodeId)) ?? (s.settings.combatV13 && getPveEncounter(action.nodeId)));
      if (!node) throw new Error('Không tìm thấy mục tiêu trên bản đồ.');
      if(s.settings.combatV13&&node.kind==='Danh thành'&&order!=='raid'&&!s.world.captures.includes(node.id)&&(!node.mobileCityId||namedCityCount(s)>=namedCityCap(s)||!Number.isInteger(Number(node.mobileWallLevel??node.wallLevel))||Number(node.mobileWallLevel??node.wallLevel)<1))throw Error('Danh thành HOLD hoặc hết hạn mức chiếm đóng D06');
      const lock = node.pveEncounter ? pveDispatchLock(s,node,unlockedChapter(s),now) : '';
      if (lock) throw new Error(lock);
      if(node.isBoss&&!s.world.campaignComplete){const campaignLock=campaignBossLock(s);if(campaignLock)throw Error(campaignLock);}
      if(node.chapter>unlockedChapter(s))throw new Error(`Cần chiến thắng tại dã địa hoặc Tiên Sơn ở chương ${unlockedChapter(s)} để mở chương ${node.chapter}.`);
      let sourceEvent=null;if(action.sourceEvent){const {kind,index}=action.sourceEvent;if(!eventAvailable(s,kind,index,WORLD_NODES)||eventTargets(WORLD_NODES,kind)[index]?.id!==node.id)throw Error('Mục tiêu sự kiện không hợp lệ');sourceEvent={kind,index,period:kind==='war'?s.gameplay.v4.war.day:s.gameplay.v4.stronghold.week};}
      const plan=action.sourceOwned===true?sourcePlan(s):null;
      let sourceRoute=null;if((plan&&node.buzhouFloor)||node.endlessKind==='buzhou'){const b=s.gameplay.v4.buzhou;if(b.entries>=6)throw Error('Hết sáu lượt Bất Chu Sơn hôm nay');if(b.entries>0)debit(s,{jade:20});b.entries++;sourceRoute=b.route;}
      if(plan){if(!s.settings.combatV13||!plan.ids.length)throw Error('Cần phối binh và đưa thần tiên vào đội hình');releaseForMarch(s,plan);}
      const troops = {};
      if(plan)Object.assign(troops,plan.total);
      else if(action.troops&&typeof action.troops==='object'){
        for(const [id,amount] of Object.entries(action.troops)){
          if(!TROOPS.some(t=>t.id===id)||!s.army[id])continue;
          const count=Math.min(s.army[id],clamp(Math.floor(Number(amount)||0),0,9_999_999));
          if(count>0)troops[id]=count;
        }
      } else {
        const requested = Math.max(1, Math.floor(Number(action.count) || 1));
        const troopId = action.troopId || Object.keys(s.army).find(id => s.army[id] > 0);
        if (troopId && s.army[troopId]) troops[troopId]=Math.min(requested,s.army[troopId]);
      }
      if(!plan&&action.replenish===true){
        const desired={};for(const h of s.heroes.filter(h=>h.assigned&&s.gameplay.r4.replenish[h.id]))for(const [id,n] of Object.entries(s.gameplay.r4.lastSquads?.[h.id]||{}))desired[id]=(desired[id]||0)+n;
        const caps=s.settings.combatV13?marchCommandCaps(s,marchCommandHeroes(s)):null;
        for(const [id,n] of Object.entries(desired)){
          if(!TROOPS.some(t=>t.id===id))continue;
          const pop=populationCost(TROOPS.find(t=>t.id===id)).value;
          const room=caps?Math.max(0,Math.floor((caps.reduce((a,b)=>a+b,0)-Object.entries(troops).reduce((sum,[unit,count])=>sum+count*populationCost(TROOPS.find(t=>t.id===unit)).value,0))/pop)):marchTroopCapacity(s)-Object.values(troops).reduce((a,b)=>a+b,0);
          let extra=Math.min(Math.max(0,n-(troops[id]||0)),Math.max(0,(s.army[id]||0)-(troops[id]||0)),Math.max(0,room));
          if(caps&&extra>0){
            // Only top up if the explicitly selected formation stays legal. Never add a
            // second troop family to a commander, replace explicit troops, or bypass D02.
            let lo=0,hi=extra;while(lo<hi){const mid=Math.ceil((lo+hi)/2);try{allocateCommandSquads({...troops,[id]:(troops[id]||0)+mid},caps,TROOPS);lo=mid;}catch{hi=mid-1;}}
            extra=lo;
          }
          if(extra>0)troops[id]=(troops[id]||0)+extra;
        }
      }

      const count=Object.values(troops).reduce((sum,n)=>sum+n,0);
      if(!count)throw new Error('Chưa có binh sĩ sẵn sàng hành quân.');
      const dispatchHeroes=plan?plan.ids.map(id=>s.heroes.find(h=>h.id===id)):marchCommandHeroes(s),caps=s.settings.combatV13?marchCommandCaps(s,dispatchHeroes):[];
      const allocation=s.settings.combatV13?(plan?plan.stacks:allocateCommandSquads(troops,caps,TROOPS,dispatchHeroes.map(h=>h.squadWeight||50))):null;
      if(allocation?.some((group,i)=>group.length>1||group.reduce((n,t)=>n+t.count*populationCost(TROOPS.find(u=>u.id===t.id)).value,0)>caps[i]))throw Error('Đội quân vượt thống suất D02');
      const leadLimit=plan?count:marchTroopCapacity(s,Object.keys(troops).length===1?Object.keys(troops)[0]:null);
      if(count>leadLimit)throw new Error(`Đội quân vượt giới hạn lĩnh binh ${leadLimit.toLocaleString('vi-VN')}; nâng Lĩnh binh thuật hoặc phân công thêm thần tiên.`);
      let pveAssault=null;const endgameRevision=r5Spec(node.id)?R5_REVISION:null;
      if(s.settings.combatV13){
        if(node.isBoss&&s.world.campaignComplete)throw new Error('Đã hoàn thành trận quyết chiến.');
        if(s.world.captures.includes(node.id))throw new Error('Danh thành đã thuộc quyền quản lý.');
        if(node.buzhouFloor){
          const progress=pveAssaultProgress(s,node,leadLimit);if(!progress?.wave.length)throw Error('Đã vượt toàn bộ đợt của cửa này');
          pveAssault={waveIndex:progress.waveIndex,waveCount:progress.waveCount,formation:progress.formation};
        }
        if(g02Empty(s,node.id)&&order==='raid')throw Error('Thành trống quân thủ: hãy chiếm đóng thay vì cướp bóc.');
        if(!g02Empty(s,node.id))combat().marchInput(s,{nodeId:node.id,troops,startAt:now,seed:1,...(endgameRevision?{endgameRevision}:{}),...(order?{territoryOrder:order}:{}),...(pveAssault?{pveAssault}:{}),...(allocation?{commanderIds:dispatchHeroes.map(h=>h.id),squadMode:true,squadAllocation:allocation}:{})});
      }
      for(const [id,n] of Object.entries(troops)){s.army[id]-=n;if(!s.army[id])delete s.army[id];}
      const averageSpeed=Object.entries(troops).reduce((sum,[id,n])=>sum+(TROOPS.find(t=>t.id===id)?.speed||0)*n,0)/count;
      const marchHeroes=plan?plan.ids.map(id=>s.heroes.find(h=>h.id===id)).filter(Boolean):s.heroes.filter(h=>h.assigned&&h.combatVitality!==0).slice(0,s.settings.combatV13?deploymentCapacity(s):3);
      const professionSpeed=s.settings.combatV13&&marchHeroes.length?Math.min(...marchHeroes.map(h=>combat().commander(h,s).profession?.marchSpeed||0)):0;
      const mountGemSpeed=marchHeroes.length?Math.min(...marchHeroes.map(h=>eligibleMountMarchBonus(h))):0;
      const marchSpeed = 1 + (s.settings.combatV13?(cityEffects(s,now).marchSpeed??0):0) + professionSpeed + Math.min(.75,mountGemSpeed) + averageSpeed*.012
        + (s.technologies['tech-07'] || 0) * technologyRate('tech-07',0.02)
        + (s.technologies['tech-16'] || 0) * technologyRate('tech-16',0.02)
        + (s.levels.watch || 0) * 0.015;
      const targetSite=territorySite(node.id,s)||(node.id.startsWith('elfland:')?territoryShrines(s).find(x=>x.legacySourceId===Number(node.id.split(':')[1])):null);
      const route=targetSite?d06Route(armyCitySite(s,s._g03City||'capital'),targetSite,s.world.territoryEpoch):null;if(targetSite&&!route)throw Error('Không có tuyến hành quân hợp lệ');
      const sourceSpeeds=plan?plan.stacks.flatMap((group,i)=>{const h=s.heroes.find(x=>x.id===plan.ids[i]),c=h?combat().commander(h,s):null;return group.map(t=>{const unit=TROOPS.find(u=>u.id===t.id),speed=d08Troop(unit?.mobileSourceId)?.stats?.['Tốc'];return speed==null?null:speed*specialtyMultiplier(c,unit)*(1+eligibleMountMarchBonus(h));});}):Object.keys(troops).map(id=>d08Troop(TROOPS.find(t=>t.id===id)?.mobileSourceId)?.stats?.['Tốc']);
      const slowest=sourceSpeeds.every(v=>Number.isFinite(v)&&v>0)?Math.min(...sourceSpeeds):null;
      const routeSeconds=route&&slowest?Math.max(1,Math.ceil(route.weightedEdges*60*100/slowest/Math.max(.1,1+professionSpeed+(s.settings.combatV13?(cityEffects(s,now).marchSpeed??0):0)+Math.min(.75,plan?0:mountGemSpeed)+(d08Level('technology','tech-16',s.technologies['tech-16']||0)?.effects?.effectPct||0)/100))):null;
      const seed=Object.entries(troops).reduce((value,[id,n])=>value^n^Number(id.slice(-2)),(now^node.power)>>>0);
      if(action.combatMode!==undefined&&!['auto','manual','squad','squad-auto'].includes(action.combatMode))throw new Error('Không nhận diện được chế độ giao chiến.');
      s.queues.march = { nodeId: node.id, troops, ...(endgameRevision?{endgameRevision}:{}), startAt: now, finishAt: now + playerMarchDuration(routeSeconds===null?Math.max(2000, (order?3+territoryDistance(node)*1.3:7+node.chapter*1.7)*1000 / marchSpeed):routeSeconds*1000), ...(route?{route}:{}),...(routeSeconds!==null&&plan?{routePolicy:P03_ROUTE_POLICY}:{}),seed:seed>>>0,...(order?{territoryOrder:order}:{}),...(pveAssault?{pveAssault}:{}),...(sourceEvent?{sourceEvent}:{}),...(sourceRoute?{sourceRoute}:{}) };
      if(s.settings.combatV13){s.queues.march.combatV13=true;s.queues.march.combatMode=['manual','squad'].includes(action.combatMode)?'manual':'auto';s.queues.march.squadMode=true;s.queues.march.battleCommands=[];s.queues.march.battleId='march:'+s.profile.createdAt+':'+(++s.combatSequence);s.queues.march.commanderIds=dispatchHeroes.map(h=>h.id);s.queues.march.squadAllocation=allocation;if(plan){s.queues.march.sourceOwned=true;}if(s.queues.march.squadMode&&!g02Empty(s,node.id)){const p=combat().marchInput(s,s.queues.march).input;s.queues.march.squadAllocation=p.sides[0].squadStacks;s.gameplay.r4.lastSquads={...s.gameplay.r4.lastSquads,...Object.fromEntries(s.queues.march.commanderIds.map((id,i)=>[id,Object.fromEntries((p.sides[0].squadStacks[i]||[]).map(t=>[t.id,t.count]))]))};}}
      if(s.settings.combatV13&&node.pveEncounter){const q=s.queues.march,ctx=g01RewardContext(s,node,q.commanderIds,q.squadMode?q.squadAllocation:null);if(ctx)q.g01RewardContext=ctx;}
      note(s, `Đội quân rời thành hướng ${node.name}.`);
      break;
    }
    case 'duel': {
      const mode=action.mode==='buzhou'?'buzhou':action.mode==='mountain'?'mountain':'tower';
      if(s.settings.combatV13){if(mode==='buzhou')throw new Error('Bất Chu Sơn cần điều quân tới cửa ải từ danh sách chiến trường.');if(s.queues.march)throw new Error('Thần tiên đang hành quân.');if(mode==='tower'){const entry=towerEntry(s,now);if(!entry.unlocked||!entry.remaining)throw Error('Phong Thần Tháp cần thành cấp 5, thần tiên cấp 20 và lượt ngày');if(!s.heroes.some(h=>h.assigned&&h.combatVitality!==0))throw Error('Không có thần tiên đủ điều kiện');s.d08Runtime.tower={day:entry.day,used:entry.used+1};}const towerRewardRow=mode==='tower'?towerRow(s.world.towerFloor+1):null,beforeReward=towerRewardRow?{...s.resources}:null;const battleId='duel:'+s.profile.createdAt+':'+(++s.combatSequence);const r=combat().runDuel(s,{battleId,mode,mountainId:action.mountainId,seed:(Number(now)^s.combatSequence)>>>0,now});s=r.state;if(towerRewardRow&&r.battle.victory)settleTowerReward(s,beforeReward,towerRewardRow,battleId);break;}
      const mountain=mode==='mountain'?IMMORTAL_MOUNTAINS.find(x=>x.id===action.mountainId):null;
      if(mode==='mountain'&&!mountain)throw new Error('Không tìm thấy Tiên Sơn này.');
      const floor=mode==='tower'?s.world.towerFloor+1:mode==='buzhou'?s.world.buzhouFloor+1:mountain.rank;
      const cap=mode==='tower'?TOWER_FLOORS:BUZHOU_FLOORS;
      if(mode!=='mountain'&&floor>cap)throw new Error('Đã chinh phục toàn bộ thử thách hiện được mô phỏng.');
      if(mode==='mountain'&&s.world.mountainWins.includes(mountain.id))throw new Error('Tiên Sơn này đã được chinh phục.');
      if(!s.heroes.some(h=>h.assigned))throw new Error('Cần ít nhất một thần tiên được phân công.');
      const assignedHeroes=s.heroes.filter(h=>h.assigned).slice(0,3);
      const elements=['fire','water','wood','metal','earth'];
      const enemyElement=elements[(floor+(mode==='buzhou'?2:mode==='mountain'?1:0))%elements.length];
      const tactics=[
        {name:'Trấn thủ',attack:.025,defense:.09,health:1.12,initiative:-2},
        {name:'Lôi kích',attack:.12,defense:0,health:.96,initiative:6},
        {name:'Huyễn trận',attack:.06,defense:.04,health:1.05,initiative:2}
      ];
      const tactic=tactics[(floor+(mode==='buzhou'?1:mode==='mountain'?2:0))%tactics.length];
      const enemy={name:mountain?`Thủ Sơn · ${mountain.name}`:`${mode==='tower'?'Trấn Tháp':'Thủ Bất Chu'} · ${floor}`,
        element:enemyElement,rank:floor,tactic};
      const heroProfile=heroCombatProfile(assignedHeroes,s,enemyElement);
      const power=(assignedHeroes.reduce((n,h)=>n+heroPower(h,s),0)+(mode==='tower'?0:armyPower(s)*0.08))*heroProfile.powerMultiplier;
      const difficulty=mode==='mountain'?mountain.power:42+floor*(mode==='tower'?6.3:21);
      const heroSeed=assignedHeroes.reduce((sum,hero)=>sum+(Number(hero.id.slice(-2))||0)*131+hero.level*17+hero.skillLevel*31,0);
      const duel=resolveImmortalDuel(s,assignedHeroes,enemy,power,difficulty,
        (Number(now)^Math.imul(floor,0x45d9f3b)^heroSeed)>>>0,heroProfile);
      const victory=duel.victory;
      s.stats.duels++;
      assignedHeroes.forEach(hero=>awardHeroAffinity(hero,victory?2:1));
      const mountainLabel=mountain?`${mountain.name} · Tiên Sơn ${mountain.rank}`:null;
      const target=mode==='tower'?`Phong Thần Tháp · tầng ${floor}`:mode==='buzhou'?`Bất Chu Sơn · tầng ${floor}`:mountainLabel;
      let reward={};
      if(victory){
        if(mode==='tower')s.world.towerFloor=floor;
        else if(mode==='buzhou')s.world.buzhouFloor=floor;
        else if(!s.world.mountainWins.includes(mountain.id))s.world.mountainWins.push(mountain.id);
        reward=mode==='mountain'?mountain.loot:{gold:65+floor*9,jade:floor%3===0?1:0,food:40+floor*4};
        credit(s,reward);
        s.heroes.forEach(h=>{if(h.assigned)awardHeroXp(h,45+floor*8);});
        if((mode==='tower'&&floor%3===0)||(mode==='buzhou'&&floor===BUZHOU_FLOORS)||(mode==='mountain'&&floor%7===0)){
          const artifacts=ITEMS.filter(item=>item.type==='pháp bảo'&&item.tier<=10);
          const artifact=artifacts[(floor+now)%artifacts.length];
          if(artifact&&!s.items.includes(artifact.id)){if(bagFits(s,[artifact.id]))s.items.push(artifact.id);else (s.d08Runtime.itemEscrow??=[]).push(artifact.id);}
        }
        s.fame+=5+floor;
        note(s,`Thắng thử thách ${target}.`);
      }else{
        note(s,'Đối thủ quá mạnh; hãy tu luyện, nâng khoa kỹ hoặc trang bị pháp bảo rồi thử lại.');
      }
      report(s,{type:'duel',mode,target,victory,ownPower:duel.ownPower,enemyPower:duel.enemyPower,rounds:duel.rounds,
        dead:{},wounded:{},loot:reward,heroSkills:duel.heroSkills,skillBonuses:duel.skillBonuses,
        duelEnemy:duel.duelEnemy,remainingHealth:duel.remainingHealth,evidence:'SIMULATED'});
      break;
    }
    case 'heal': {
      const limit=Math.max(1,Math.floor(Number(action.count)||9999999)),preview=quoteTreatmentAdmission(s,TROOPS,now,limit);
      if(!preview.count&&!treatmentSummary(s).admitted)throw Error(preview.reason);
      const q=tickTreatment(s,TROOPS,now,{maxCount:limit});
      if(!q.admitted&&!treatmentSummary(s).admitted)throw Error('Chưa thể tiếp nhận: kiểm tra Hồi Xuân Đường, sức chứa và tài nguyên.');
      note(s,'Hồi Xuân Đường · '+q.admitted+' quân đang điều trị.');break;
    }
    case 'cancelTreatment': {cancelTreatment(s,String(action.batchId),now);note(s,'Đã hủy đợt điều trị; hoàn lại phần tài nguyên chưa sử dụng.');break;}
    case 'trade': {
      const from=action.from,to=action.to,amount=Number(action.amount),cityId=action.cityId||'capital';
      const q=quoteCityTrade(s,cityId,from,to,amount,now);if(!q.ready)throw Error(q.reason);
      const city=cityId==='capital'?null:s.cities.find(c=>c.id===cityId),stock=city?city.resources:s.resources,r=s.d08Runtime??={};
      const old={day:q.day,used:q.used,extended:q.extended};
      if(q.consumesVoucher){s.gameplay.tradeVouchers--;old.extended=true;}
      stock[from]-=amount;stock[to]+=q.received;old.used+=amount;
      if(city)(r.cityTrade??={})[cityId]=old;else r.trade=old;s.stats.tradeCount++;
      recordD07(s,'marketTradeSettled',{target:cityId,volume:amount});note(s,'Đổi '+amount+' '+RESOURCE_INFO[from].short+' lấy '+q.received+' '+RESOURCE_INFO[to].short);break;
    }
    case 'guild': {
      if((s.levels.embassy||0)<1)throw new Error('Cần Bát Phương Quán cấp 1 để lập minh hội.');
      if(s.world.guildLevel>=5)throw new Error('Minh hội NPC đã đạt cấp tối đa.');
      const level=s.world.guildLevel+1;
      const cost={gold:200*level,timber:90*level};
      debit(s,cost);
      s.world.guildLevel=level;
      note(s,`Quan hệ với minh hội NPC đạt cấp ${level}; phí giao thương tiếp tục giảm.`);
      break;
    }
    case 'diplomacy': {
      const node=WORLD_NODES.find(n=>n.id===action.nodeId);
      if(!node||node.kind!=='Danh thành')throw new Error('Chỉ có thể đề nghị minh ước với danh thành NPC.');
      if(node.chapter>unlockedChapter(s))throw new Error(`Chưa mở chương ${node.chapter} để ngoại giao.`);
      if((s.levels.embassy||0)<1)throw new Error('Cần Bát Phương Quán cấp 1 để ngoại giao.');
      if(s.world.captures.includes(node.id))throw new Error('Danh thành này đã thuộc quyền quản lý của bạn.');
      if(s.world.treaties.includes(node.id))throw new Error('Đã ký minh ước với thành này.');
      debit(s,{gold:120+node.chapter*40});
      const chance=Math.min(.9,.48+(s.levels.embassy||0)*.035+s.fame/20_000);
      const roll=((now>>>5)+node.power+node.chapter*71)%100/100;
      const success=roll<chance;
      if(success){s.world.treaties.push(node.id);note(s,`Minh ước với ${node.name} thành công; sức phòng thủ NPC đã giảm.`);}
      else note(s,`Sứ giả tại ${node.name} chưa đạt thỏa thuận; hãy nâng ngoại giao rồi thử lại.`);
      report(s,{type:'diplomacy',target:`Ngoại giao · ${node.name}`,victory:success,ownPower:Math.round(chance*100),enemyPower:Math.round(roll*100),rounds:[],dead:{},wounded:{},loot:{},evidence:'SIMULATED'});
      break;
    }
    case 'scout': {
      const node = WORLD_NODES.find(n => n.id === action.nodeId);
      if (!node) throw new Error('Không tìm thấy địa điểm.');
      if(node.chapter>unlockedChapter(s))throw new Error(`Chưa mở chương ${node.chapter} để trinh sát.`);
      const quote=quoteScouting(s,node.id);
      debit(s,{gold:quote.cost});
      const roll=seededRandom(((now>>>5)^node.power^Math.imul(node.chapter,71))>>>0)();
      const success=roll<quote.chance;
      if(success){
        if(!s.world.scouted.includes(node.id))s.world.scouted.push(node.id);
        s.gameplay.scoutRank=Math.max(s.gameplay.scoutRank,node.level??1);
        s.world.scoutedKinds=s.world.scoutedKinds&&typeof s.world.scoutedKinds==='object'?s.world.scoutedKinds:{};
        s.world.scoutedKinds[node.id]=quote.type;
        const result=quote.type==='resources'?`ước tính tài nguyên ${Object.entries(node.loot).map(([key,value])=>`${RESOURCE_INFO[key]?.name||key} ${value}`).join(', ')}`:
          quote.type==='immortals'?`đấu pháp ${node.enemy.tactic.name}, ngũ hành ${node.enemy.element}`:
          `${node.enemy.commander}, ${node.enemy.tactic.name} và ${node.enemy.formation.map(row=>`${TROOPS.find(t=>t.id===row.unitId)?.name||row.unitId} ${row.count}`).join(', ')}`;
        note(s,`Trinh sát thành công tại ${node.name}: ${result}.`);
      }else note(s,`Trinh sát thất bại tại ${node.name}; hãy nâng ${TECHNOLOGIES.find(row=>row.id===quote.technologyId)?.name||'khoa kỹ do thám'} rồi thử lại.`);
      report(s,{type:'scout',scoutType:quote.type,target:`Trinh sát · ${node.name}`,victory:success,
        ownPower:Math.round(quote.chance*100),enemyPower:Math.round(roll*100),rounds:[],dead:{},wounded:{},loot:{},
        evidence:s.technologies[quote.technologyId]?'MIXED':'SIMULATED',technologyId:quote.technologyId});
      break;
    }
    case 'claimD07Cycle': {
      const row=D07_CYCLES.find(x=>x.id===action.questId);if(!row)throw Error('Nhiệm vụ không tồn tại');
      const q=d07CycleQuote(s,row,now);if(q.claimed||!q.ready)throw Error(q.blocked||'Chưa đủ điều kiện hoặc đã nhận');
      const grants=[],escrow=[];let fame=0;
      for(const x of row.knownSourceRewards||[]){if(x.kind==='fame')fame+=x.quantity;else if(x.kind==='item'){const item=d07RewardItem(x);if(item)for(let i=0;i<x.quantity;i++)grants.push(item.id);else escrow.push(x);}}
      const full=!bagFits(s,grants);
      if(!full)s.items.push(...grants);s.fame+=fame;s.gameplay.questVouchers=(s.gameplay.questVouchers||0)+q.vouchers;
      (s.d08Runtime.cycleClaims??={})[q.key]={at:now,vouchers:q.vouchers,...(q.policy&&!q.policy.legacy?{policy:'flex-v1',tier:q.policy.tier}:{}),escrow:[...escrow,...(row.escrowSourceRewardRows||[])],...(full&&grants.length?{pendingItems:grants}:{})};
      note(s,full?'Thưởng vật phẩm đã bảo lưu qua kỳ reset: '+(row.title||row.id):'Đã nhận thưởng '+(row.title||row.id));break;
    }
    case 'claimD07Task': {
      const task=D07_TASKS.find(t=>t.id===action.questId);if(!task)throw Error('Nhiệm vụ không tồn tại');
      const i=D07_CHAPTERS.findIndex(c=>c.id===task.chapterId),q=d07TaskQuote(s,task);
      if(d07LegacyHold(s))throw Error('Save có thưởng chính tuyến cũ chưa đối chiếu; giữ nguyên, không cấp trùng');
      if(q.claimed||!q.done||!d07ChapterOpen(s,i))throw Error('Chưa đủ điều kiện hoặc đã nhận');
      const reward=task.reward.resources||{};
      const full=Object.keys(questRewardShortage(s,task)).length>0;
      if(!full)credit(s,reward);
      s.gameplay.questVouchers=(s.gameplay.questVouchers||0)+(task.reward.questVouchers||0);
      (s.d08Runtime.questClaims??={})[task.id]={at:now,...(full?{pendingResources:{...reward}}:{})};
      rememberD07ChapterOpen(s);
      note(s,full?'Hoàn thành '+task.title+' · tài nguyên đã bảo lưu':'Hoàn thành '+task.title);break;
    }
    case 'claimD07Pending':claimD07Pending(s);break;
    case 'claimQuest': {
      throw Error('Chính tuyến cũ đã lưu trữ; mở nhiệm vụ D07');
      const q = QUESTS.find(x => x.id === action.questId);
      if (!q || s.claims.includes(q.id) || questProgress(s, q) < q.goal) throw new Error('Nhiệm vụ chưa hoàn thành.');
      if(q.chapter>unlockedChapter(s))throw new Error(`Cần mở chương ${q.chapter} trước khi nhận thưởng nhiệm vụ.`);
      s.claims.push(q.id);
      credit(s, q.reward);
      s.fame += 4 + q.chapter;
      note(s, `Đã nhận thưởng nhiệm vụ: ${q.title}.`);
      break;
    }
    case 'selectBuzhouRoute':if(s.queues.march||!BUZHOU_ROUTES.includes(action.route))throw Error('Không thể đổi lối tu luyện');s.gameplay.v4.buzhou.route=action.route;break;
    case 'selectWarGate':{const w=s.gameplay.v4.war,g=Number(action.gate);if(!Number.isInteger(g)||g<0||g>3||w.gate!==null||s.levels.citadel<10)throw Error('Cần thành cấp 10 và chưa chọn cổng');w.gate=g;break;}
    case 'registerStronghold':if(!s.world.guildLevel||s.gameplay.v4.stronghold.registered)throw Error('Cần minh hội và chưa đăng ký');s.gameplay.v4.stronghold.registered=true;break;
    case 'claimSourceWar':{const w=s.gameplay.v4.war;if(w.claimed||!w.secured.length)throw Error('Chưa có chiến công');credit(s,{jade:Math.min(20,w.secured.length*3)});w.claimed=true;break;}
    case 'claimStronghold':{const w=s.gameplay.v4.stronghold;if(w.claimed||!w.secured.length)throw Error('Chưa có cứ điểm');credit(s,{jade:Math.min(30,w.secured.length*3)});w.claimed=true;break;}
    case 'claimHeroTitle':claimHeroTitle(s,s.heroes.find(h=>h.id===action.heroId),action.titleId,now);break;
    case 'setSourceTroops':if(Number(action.count)>0&&governorCity(s,action.heroId))throw Error('Thần tiên đang quản thành');setSourceTroops(s,action.heroId,action.troopId,Number(action.count),TROOPS,HEROES,(h,x)=>combat().heroStats(h,x));break;
    case 'unequipArtifact': {if(s.queues.march)throw Error('Đang hành quân');const h=s.heroes.find(x=>x.id===action.heroId),slot=action.slot;if(!h||!ARTIFACT_SLOTS.includes(slot)||!h.equipment[slot]||inventorySlots(s)>=500)throw Error('Không thể tháo pháp bảo');unequipArtifactCopy(s,h,slot,ITEMS);s.items.push(h.equipment[slot]);h.equipment[slot]=null;break;}
    case 'setSquadWeight': {const h=s.heroes.find(x=>x.id===action.heroId),w=Number(action.weight);if(!h||s.queues.march||!Number.isInteger(w)||w<1||w>100)throw Error('Tỷ lệ phối binh cần từ 1–100, tướng rảnh');h.squadWeight=w;break;}
    case 'assignHero': {
      if(s.queues.march?.combatV13)throw new Error('Đội hình đang hành quân.');
      const h = s.heroes.find(x => x.id === action.heroId);
      if (!h) throw new Error('Không tìm thấy thần tiên.');
      if(!h.assigned&&governorCity(s,h.id))throw Error('Cần thôi chức quản thành trước khi xuất chiến');
      const assigned = s.heroes.filter(x => x.assigned&&!g03Busy(s,x.id)&&g03Station(s,x.id)===g03Station(s,h.id)).length;
      if (!h.assigned && assigned >= (s.settings.combatV13?deploymentCapacity(s):Math.min(3,deploymentCapacity(s)))) throw new Error('Danh sách ưu tiên xuất chiến tại thành đã đầy.');
      h.assigned = !h.assigned;
      note(s, `${HEROES.find(x => x.id === h.id)?.name} ${h.assigned ? 'đã được ưu tiên xuất chiến tại thành hiện tại' : 'đã bỏ ưu tiên xuất chiến'}.`);
      break;
    }
    case 'setting':
      if(action.key==='combatV13'&&action.value&&!s.settings.combatV13){s.levels.government=Math.max(1,s.levels.government||0);s.levels.housing=Math.max(2,s.levels.housing||0);s.levels.hostel=Math.max(1,s.levels.hostel||0);}
      if(action.key==='combatV13'&&s.queues.march)throw new Error('Không đổi engine khi đang hành quân.');
      if (!(action.key in s.settings)) throw new Error('Tùy chỉnh không hợp lệ.');
      s.settings[action.key] = Boolean(action.value);
      break;
    default: throw new Error('Thao tác không được hỗ trợ.');
  }
  trackAction(s,action);
  if(action.type==='duel'&&action.mode==='mountain')s.gameplay.actions.mountainMeeting=(s.gameplay.actions.mountainMeeting||0)+1;
  updateTutorial(s);
  return finish();
}

const wholeNumberFormat = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 0 });
const decimalNumberFormat = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 1 });

export function formatNumber(n) {
  const value = Number(n) || 0;
  const formatter = value < 10 && value % 1 ? decimalNumberFormat : wholeNumberFormat;
  return formatter.format(value);
}

export function formatDuration(milliseconds) {
  const seconds = Math.max(0, Math.ceil(milliseconds / 1000));
  if (seconds < 60) return `${seconds} giây`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)} phút ${seconds % 60 ? `${seconds % 60} giây` : ''}`.trim();
  return `${Math.floor(seconds / 3600)} giờ ${Math.floor(seconds % 3600 / 60)} phút`;
}
