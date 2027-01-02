import {portraitCell,itemCell,unitCell,cellInset,troopFrame,hudCell,bossArtBinding} from './factory-r2.js';
import {heroV2Row,heroV2Talent,heroV2Idle} from './hero-v2-runtime.js';
import {effectiveRoot,potentialRate,itemHoldReason} from './hero-mechanics-v2.js';
import {archivedProductItem,retiredProductEvent} from './product-scope.js';
import {farmBudget,farmConfig,farmResetQuote} from './auto-farm-policy.js';
import {awaitingBattle,awaitingGarrison} from './operations-ui.js';
import {syncCityVisualStudio,gvsHammerIcon} from './visual-studio.js';
import {cityCommandDock,cityContext,cityCatalogueTile,cityMapTools} from './city-components.js';
import {heroStudioTabs,heroStudioIdentity,heroStudioElement,heroStudioStage,heroStarTrack,heroElementIcon} from './hero-components.js';
import {d04Gear} from './d04-runtime.js';
import {allianceReceiptView,endgameReceiptView,fieldChoiceView,towerGuidance} from './remaining-p04-p06.js';
import {heroCultivating,r2RoomSlots,R2_BOOKS,R2_EXCHANGES,R2_TIERS,R2_INGREDIENTS} from './hero-progression-r2.js';
import {quoteHeroCultivation,quoteHeroRefinement,quoteProgressionExchange,quoteCityTrade,cityEconomyForecast,foundationProgression,quoteGovernorAppointment,quoteGovernorImpact,quoteGovernorDefense,quoteDefenseRoster,quoteGemImpact,combatSkillImpact,foundationQuestPlan,quoteCityLabor,quoteCitySupply,quoteInternalConvoyPlan,quoteConvoyDraft} from './engine.js';
import {quoteDispatchTroops,campaignBossLock,pveDispatchLock} from './engine.js';
import {PLAYER_PRODUCTION_MULTIPLIER,PLAYER_TRAINING_SPEED_MULTIPLIER} from './production-policy.js';
import {inventorySlots,bagFits,gearBagCopies} from './inventory-d04.js';
import {questDestination,guideQuestObjective} from './quest-navigation.js';
import {g03Orders,g03Slots,g03Busy,g03Station,g03Target} from './g03-ledger.js';
import {g03Cell} from './g03-armies.js';
import {g02Site,g02Owner,g02Counts} from './g02-factions.js';
import { organizeNativeCity, addEquipmentComparison, decorateNativeScreen, decorateNativeShell, nativeArmyFilter, nativeLandFilter, nativeMeterModel, nativeMatches, nativeRosterFilter, nativeRecruitFilter, nativePreview, isolatedNativePreview, openNativeDialog } from './native-runtime.js';
import {equipmentSlot,mountEligibilityReason} from './gameplay-p15.js';
import {premiumIconPath,premiumFxPath,itemIconKey,premiumItemPath,premiumCue,premiumCombatNumbers,premiumHeroPortrait,premiumHeroPresentation,buildingArtTier,buildingUpgradeArt,rarityTier,buildingArchitecture,heroStaticBinding} from './premium-art.js';
import {mobileEffectRate} from './mobile-effect-rate.js';
import {itemArtBinding} from './item-art-r1.js';
import {sharedRasterPath,isSharedRasterView,syncSharedShellRaster} from './ui-raster.js';
import {itemRasterCandidate,scopedItemRasterPath,syncItemRaster,restoreItemRasterFallback} from './item-raster.js';
import {gemRow} from './combat/gem-d04.js';
import {SET_MILESTONES,sourceEquipmentSets,setThresholdLabels,sourceSetEffects} from './e02-equipment-plan.js';
import {buildSourceIndex} from './combat/source-rules.js';
import {artifactManaCost,canEquip} from './combat/army-artifacts.js';
import {PRODUCT_POLICY} from './combat/product-v13.js';
import {ARTIFACT_TREES} from './combat/artifact-evolution-data.js';
import {itemVisualFamily,ITEM_VISUAL_FAMILIES} from './item-visual.js';
import {SPECIALTY_THRESHOLDS,SPECIALTY_BONUSES} from './combat/specialty-d02.js';
import {NATIONAL_POLICIES,CAPITAL_ROLES,governanceEffect,governanceQuote,cityRoleQuote,governorEligible,governorCity,salaryRate,governorBonus,governorItemPoints,governorProfile,activeGovernorProfile,governorIndustryBonus,GOVERNOR_MODES,GOV_R3_EFFECTIVE_AT,warningDuration} from './d05-governance.js';
import {quoteTroopToken,earnedItemQuotes,quoteEarnedItem,questRewardShortage,towerPendingTotals,questPendingSummary} from './engine.js';
import {g01BoundBagCount,g01RewardBudget,g01LootPreview,g01PendingRewards} from './g01-pve-reward.js';
import {treatmentSummary,quoteTreatmentAdmission} from './d06-treatment.js';
import {convoyWounds,convoyCityValid} from './d06-logistics.js';
import {d08Troop,d08Level,d08Effect} from './d08-runtime.js';
import {namedCityCap,namedCityCount} from './d06-geography.js';
import {officialPromotionQuote,officialRankName,rankMaterialOriginal,OFFICIAL_MAX_NEW_RANK,OFFICIAL_RANK_SOURCE_CHEST,isOfficialRankSourceMaterial} from './official-rank.js';
import {localClinicQuote,cityReserve,cityStock} from './d06-city-services.js';
import {capitalPopulationCapacity,d05TradeQuote,satelliteProduction,satelliteCapacity,satelliteBuildingIds,satelliteBuildingQuote,satelliteRepeatable,nextSatellitePlot,satelliteQueueCapacity,cityLaborPolicy,convoyBuildingEffects} from './d05-runtime.js';
import {d06ChunkBounds,d06Fixed} from './d06-world.js';
import {xuShopQuotes,gemRecipeQuotes} from './engine.js';
import {quoteEarnedHero,quoteHeroHunt,quoteHeroRecruitment,quoteStarterHero,quoteHeroSummon} from './engine.js';
import {RARE_SET_ROWS} from './d04-progression-runtime.js';
import {towerRow,d08Item} from './d08-content-runtime.js';
import {freeTowerEntry as towerEntry,towerReadyHeroes,towerDefaultParty,MIL_R7,militaryEnergy} from './mil-r7.js';
import {farmTowerQuote,newFarmSession,suggestFarmMountain,farmMountainRows,filterFarmMountains,farmLootLabel} from './farm-experience.js';
import {D07_CYCLES,d07CycleQuote,questPeriodPolicy} from './d07-flex-runtime.js';
import {D07_CHAPTERS,d07TaskQuote,d07ChapterOpen,d07LegacyHold} from './d07-runtime.js';
import {HERO_RULES,BASE_ATTRIBUTES,rosterCapacity,deploymentCapacity,potentialAvailable,talentCost,recruitmentOffers,recruitmentQuote} from './hero-rules-d01.js';
import {heroCombatDetails,quoteArtifactEvolution,quoteSourceSpell} from './engine.js';
import {hdTroopFrame} from './troop-art-r121.js';
import {allocateFigures,battleCanvasMarkup} from './battle-canvas.js';
import {battleFeedback,battleEffectCue,battleMotion,battleVisualEvents,battleSpriteGeometry,battleEventLabel,battleTimeline,battleProjection,reportOpening,battlePlaybackMs,battleEventDetail,formatBattleNumber,battleDamageSummary} from './battle-presentation.js';
import {quoteBattleArtifacts,battleDraft,syncBattleDeck,artifactVfxProfile,rejectionText} from './battle-command-ui.js';
import {TERRITORY_HOME,territoryAt,territorySite,territoryView,territoryCapacity,territoryCount,territoryDistance,territoryShrines,territoryOwnedSites,validateTerritoryOrder,TERRITORY_NPC_WARNING} from './territory-r5.js';
import {MAP02_TILES,MAP02_WORLD,MAP02_KIND_NAMES,map02Layout,map02Terrain,map02NodeArt,map02CityArt,map02CellKind,map02StateArt} from './map02-renderer.js';
import {v4Effect} from './source-v4-visual.js';
import {ARTIFACT_SLOTS,leadership,populationCost,squadCapacity,squadUsage,availableSquadCapacity,sourcePlan,BAG_GROUPS,bagGroup,HERO_TITLES,titleProgress,BUZHOU_ROUTES,eventTargets,eventAvailable,warMatrixProfile} from './source-v4.js';
import { TITLES,WEEKLY,objectiveCount,weeklyMissionProgress } from './completion-r4.js';
import { POOLS,COLLECTIONS,FESTIVAL,RANKS,collectionCounts,collectionBonus,rankCount,progressFor,eventArtifactChoices } from './live-product-p2.js';
import { MATRIX_TIERS,COMBAT_SKILLS,LIVE_EVENTS,matrixStats,matrixRule,ascensionQuote,eventQuote,growthQuote,skillQuote,matrixCatalog } from './live-source-p1.js';
import { experienceForLevel, recruitmentPromotion, worldOffer } from './simulated-world.js';
import { getEndlessBattles,getPveEncounter, getMountainBattles, getEndgameBattles, pveAssaultProgress, pveLock, mountainQuestTarget, PVE_TROOPS } from './pve-campaign.js';
import { OUTER_BUILD_FAMILIES, PUBLIC_BUILDINGS, publicBuildingSourceId, outerConstructionFamily, isRetiredOuterProfile, BUILDINGS, CONTENT_EVIDENCE, HEROES, HERO_QUALITY_MULTIPLIERS, HERO_SKILLS, IMMORTAL_MOUNTAINS, ITEMS, LEGACY_BUZHOU_EQUIPMENT_RULES, LEGACY_BUZHOU_FLOORS, LEGACY_BUZHOU_FORMATIONS, LEGACY_BUZHOU_REWARDS, LEGACY_BUZHOU_SOURCE, LEGACY_CITY_GARRISON_SOURCE, LEGACY_CITY_GARRISONS, LEGACY_ELFLAND_FLOORS, LEGACY_ELFLAND_FORMATIONS, LEGACY_ELFLAND_LOCATIONS, LEGACY_ELFLAND_REWARD_RULES, LEGACY_ELFLAND_SOURCE, LEGACY_QUESTS, LEGACY_QUEST_SOURCE, MOBILE_SOURCE_DATABASE, QUESTS, RESOURCE_INFO, TECHNOLOGIES, TROOPS, WORLD_NODES, BUZHOU_FLOORS, TOWER_FLOORS } from './catalog.js';
import { battleCommanderFrame, battleTroopFrame, battleTroopMaster, BATTLE_EFFECT_FRAMES } from './visual-art-catalog.js';
import { gameplayQuestList,questQuote,itemUseRule,itemBuff,sourceGearGemRule,gearProtectionRule,reservedQuestItemCount,strategicQuote,populationCapacity,buzhouPlan,equipmentSets } from './gameplay-p15.js';
import { civicActionQuote, constructionSpeedQuote, constructionCancelQuote, CITY_PLOT_TYPES, CITY_REPEATABLE, cityPlotIds, cityPlotReservation, cityInnerPage, cityInnerRequiredLevel, innerLandCapacity, cityPlotZone, cityPlotRecord, cityPlotChoices, cityPrimarySite, canDemolishPlot, demolitionReason, highestBuildingLevel, trainingSites, trainingQueue, trainingAvailable, allTrainingQueues, allConstructionQueues, constructionQueueCapacity, cityPlotUnlocked, outerLandCapacity, quoteCityPlot, activeQuest, armyCount, armyPower, formatDuration, formatNumber, heroPower, inspectManualBattle, marchTroopCapacity, productionPerHour, capitalEconomyFlow, questProgress, quoteArtifactPurchase, quoteBuilding, quoteCityUpgrade, quoteGearEnhancement, quoteGearGemSocket, quoteGearGemRemoval, quoteGearStar, quoteItemPurchase, quoteItemSale, quoteResearch, quoteScouting, quoteTraining, quoteTrainingOrder, storageCapacity, TAX_POLICIES, newPlayerGuide, unlockedChapter } from './engine.js';

export const NAV = [
  ['city','城','Thành trì','Nội thành, kinh tế và hàng đợi'],
  ['heroes','仙','Thần tiên','Chiêu mộ, phân công và trang bị'],
  ['inventory','寶','Túi đồ','Trang bị, vật phẩm và rèn pháp bảo'],
  ['army','兵','Binh doanh','Huấn luyện, quân số và hồi phục'],
  ['world','地','Thế giới','Dã địa, danh thành và hành quân'],
  ['pve','塔','Thử thách','Phong Thần Tháp và Bất Chu Sơn'],
  ['tech','學','Khoa kỹ','Nghiên cứu 19 ngành học'],
  ['library','典','Thư tịch','Tra cứu thần tiên, quân đội, vật phẩm và lịch sử'],
  ['quests','令','Nhiệm vụ','Chính tuyến và phần thưởng'],
  ['events','福','Sự kiện','Hoạt động, đổi thưởng và sưu tập'],
  ['market','市','Thị trường','Đổi tài nguyên với thương nhân NPC'],
  ['reports','報','Chiến báo','Kết quả hành quân và thử thách'],
  ['settings','設','Cài đặt','Lưu trữ, hỗ trợ và tùy chỉnh']
];

const esc = value => String(value ?? '').replace(/[&<>"']/g, ch => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[ch]);

const nativeSearchForm=(name,query,label,extra='',className='')=>`<form class="native-search-form ${className}" data-form="${esc(name)}" role="search"><input class="input" type="search" name="query" maxlength="80" value="${esc(query)}" placeholder="${esc(label)}" aria-label="${esc(label)}">${extra}<button class="button small" type="submit">Tìm</button><button class="button ghost small" type="submit" name="clear" value="1" aria-label="Xóa bộ lọc">Xóa</button></form>`;
const nativeItemMatch=(query,item)=>nativeMatches(query,item?.id,item?.mobileSourceId,item?.name,item?.type,item?.mobileGroup,item?.mobileQuality,item?.mobileEquipmentSlot,item?.effect);

const assetUrl = value => globalThis.__DACKY_EMBEDDED_ASSETS__?.[value] || value;
const mapAssetCache=new Map(),mapChunkCache=new Map(),mapOverviewCache=new Map();
function mapAssetUrl(path){
 const source=assetUrl(path);if(typeof source!=='string'||!source.startsWith('data:')||typeof URL.createObjectURL!=='function')return source;
 if(mapAssetCache.has(path))return mapAssetCache.get(path);
 const i=source.indexOf(','),header=source.slice(5,i);if(i<0||!header.endsWith(';base64'))return source;
 try{const raw=atob(source.slice(i+1)),bytes=new Uint8Array(raw.length);for(let n=0;n<raw.length;n++)bytes[n]=raw.charCodeAt(n);const url=URL.createObjectURL(new Blob([bytes],{type:header.slice(0,-7)}));mapAssetCache.set(path,url);return url;}catch{return source;}
}
export function map02RenderBounds(x,y,width,height,zoom){
 const hx=width/(2*zoom),hy=height/(2*zoom),clamp=v=>Math.max(0,Math.min(511,v));
 return {left:clamp(Math.floor((x-hx)/120/4)*4-2),right:clamp(Math.ceil((x+hx)/120/4)*4+2),top:clamp(Math.floor((y-hy)/36/4)*4-4),bottom:clamp(Math.ceil((y+hy)/36/4)*4+4)};
}
export function map02TerrainKey(state,b){
 const w=state.world;
 return JSON.stringify([state.profile.createdAt,w.territoryEpoch,b,Object.entries(w.territory||{}).filter(([,v])=>v.terrain!=null).map(([id,v])=>[id,v.terrain,v.level,v.guardCount]),Object.keys(w.landmarkCells||{}).length,Object.keys(w.territoryShrines||{}).length,new Date().getMonth()]);
}
export function syncMap02Markers(content,uiState,b,overview=false){
 const layer=content.querySelector('.map02-markers');if(!layer)return;
 const entries=(uiState._mapMarkerEntries||[]).filter(e=>overview?e.selected:e.x>=b.left*120-300&&e.x<=(b.right+2)*120+300&&e.y>=b.top*36-180&&e.y<=(b.bottom+2)*36+180);
 const desired=new Set(entries.map(e=>e.key));for(const child of [...layer.children])if(!desired.has(child.dataset.mapMarkerKey))child.remove();
 const existing=new Map([...layer.children].map(e=>[e.dataset.mapMarkerKey,e]));
 for(const entry of entries){const old=existing.get(entry.key);if(old&&old.dataset.mapMarkerRevision===entry.rev)continue;const template=document.createElement('template');template.innerHTML=entry.html;const node=template.content.firstElementChild;if(!node)continue;node.dataset.mapMarkerKey=entry.key;node.dataset.mapMarkerRevision=entry.rev;if(old)old.replaceWith(node);else layer.append(node);}
}

 const premiumVital=(label,value,max,kind,iconKey=kind)=>{
 const detail=kind==='hl'?' tabindex="0" data-native-tip="Hành lực · tối đa 240 · hồi 1 điểm/phút tại thành thuộc quyền; không hồi khi thuộc đạo quân."':'';

 if(value==null)return '<div class="p5-vital" data-vital="'+kind+'"'+detail+'>'+premiumIcon(iconKey)+'<span>'+label+' · —</span></div>';
 const m=Number(max),v=Number.isFinite(Number(value))?Math.max(0,Number(value)):0,known=Number.isFinite(m)&&m>0,fill=known?Math.min(100,v/m*100):null;
 return '<div class="p5-vital" data-vital="'+kind+'" data-low="'+(known&&fill<=25?1:0)+'"'+detail+'>'+premiumIcon(iconKey)+'<div class="p5-vital-body"><div class="p5-vital-numbers"><b>'+label+'</b><strong>'+formatBattleNumber(v)+(known?' / '+formatBattleNumber(m):'')+'</strong></div>'+(known?'<div class="p5-vital-track" role="progressbar" aria-label="'+label+'" aria-valuemin="0" aria-valuemax="'+m+'" aria-valuenow="'+Math.min(m,v)+'"><span style="width:'+fill+'%"></span></div>':'<small class="p5-vital-unknown">Chưa ghi mức tối đa</small>')+'</div></div>';
 };
const premiumIcon=(key,cls='')=>`<img class="premium-icon ${esc(cls)}" data-premium-icon="${esc(key)}" src="${esc(assetUrl(premiumIconPath(key)))}" alt="" decoding="async">`;
const factoryHud=(key,fallback,cls='')=>factoryImage(hudCell(key),premiumIconPath(fallback),'premium-icon '+cls,'','data-hud-marker="'+esc(key)+'"','contain')||premiumIcon(fallback,cls);
// R5: complete newly rendered tier artwork; no legacy image collage or ornament overlay.
const p7BuildingPreview=(b,level)=>{const stage=Math.max(1,Number(level)||0),next=[5,10,20,30].find(n=>n>stage&&n<=b.maxLevel);
 const model=(n,label)=>'<figure class="p7-architecture-card" data-p7-building="'+esc(b.id)+'" data-p7-stage="'+buildingArtTier(n)+'"><div class="p7-architecture-scene"><span class="p7-architecture-level">Cấp '+n+'</span><img class="p7-arch-base" src="'+esc(assetUrl(cityBuildingArtPath(b.id,n)))+'" alt="" decoding="async"></div><figcaption>'+esc(label)+'</figcaption></figure>';
 return '<div class="p7-building-preview"><div class="p7-building-heading">KIẾN TRÚC · '+esc(b.name)+'</div><div class="p7-building-comparison">'+model(stage,level?'Hiện tại · Cấp '+level:'Dự kiến · Cấp 1')+(next?model(next,'Mốc cấp · Cấp '+next):'')+'</div><small>Dùng chung ảnh AI Render; cấp công trình thể hiện bằng huy hiệu và tỷ lệ. Không cộng thêm ô xây dựng hay sản lượng.</small></div>';};
// Face-crop repair: 34 existing full raster sources inspected individually.
// Insets are percentages of original pixel bounds, not invented portraits.
// Never reuse the already-clipped avatar for these hero UI surfaces.
const G07_FACE_INSETS=Object.freeze({"ba-trieu":[0,11.931,66.035,29.718],"ba-trung":[0,22.27,66.035,20.128],"bich-tieu-tien-tu":[0,8.485,66.048,28.687],"chuc-dung":[0,16.557,66.048,32.459],"class-chan-nhan":[0,24.212,66.048,24.212],"class-dao-si":[0,18.525,66.048,30.492],"class-giap-si":[0,26.634,66.048,22.549],"cong-cong":[0,22.115,66.048,18.077],"dang-thien-ngoc":[0,18.841,65.944,16.667],"dat-ky":[0,24.298,66.048,24.298],"hau-tho":[0,21.468,66.048,21.468],"hoang-phi-ho":[0,33.874,65.944,11.968],"hoang-thien-hoa":[0,25.056,65.944,15.213],"hung-dao-vuong":[0,18.843,66.035,30.97],"khong-tuyen":[0,6.667,66.048,28.542],"loi-chan-tu":[0,14.773,66.048,34.74],"long-cat-cong-chua":[0,20.232,66.048,28.192],"ly-tinh":[0,20.705,66.048,10.793],"na-tra":[0,18.831,66.048,30.682],"ngao-binh":[0,0,66.035,35.181],"ngao-quang":[0,15.641,66.035,15.385],"ngoc-dinh-chan-nhan":[0,0,66.035,23.796],"quynh-tieu-tien-tu":[0,10.924,66.048,36.807],"thai-at-chan-nhan":[0,26.557,66.048,16.484],"thai-thuong-lao-quan":[0,19.395,66.048,25.267],"than-cong-bao":[0,18.018,66.048,25.946],"thanh-giong":[0,7.674,65.992,29.767],"trieu-cong-minh":[0,19.196,66.048,11.384],"tu-hang-dao-nhan":[0,19.253,66.035,3.448],"van-tieu-tien-tu":[0,26.786,66.048,22.727],"vi-ho":[0,7.553,65.944,11.782],"vo-dang-thanh-mau":[0,13.665,65.944,3.416],"khuong-tu-nha":[0,18.594,66.042,30.469],"duong-tien":[0,18.525,66.011,30.492]});
const G07_FACE_SURFACES=new Set(['hero-recruit-art','hero-roster-icon','commercial-compare-avatar','gvs-reward-art']);
// Commander art uses a real isolated pixel crop. object-view-box + contain may
// expose the neighbouring atlas cell in a non-square battlefield slot.
const commanderCellCache=new Map();
if(typeof document!=='undefined')document.addEventListener('load',e=>{
 const img=e.target,raw=img?.dataset?.factoryCommanderCell;
 if(img?.tagName!=='IMG'||!raw||img.dataset.factoryCommanderCropped)return;
 try{
  const [col,row,cols,rows]=raw.split(',').map(Number),key=img.dataset.factorySheet+'#'+raw;
  let url=commanderCellCache.get(key);
  if(!url){
   const w=img.naturalWidth/cols,h=img.naturalHeight/rows;
   const sx=Math.ceil(col*w)+2,sy=Math.ceil(row*h)+2,ex=Math.floor((col+1)*w)-2,ey=Math.floor((row+1)*h)-2;
   if(ex<=sx||ey<=sy)return;
   const c=document.createElement('canvas');c.width=ex-sx;c.height=ey-sy;
   c.getContext('2d').drawImage(img,sx,sy,c.width,c.height,0,0,c.width,c.height);
   url=c.toDataURL('image/png');commanderCellCache.set(key,url);
  }
  img.dataset.factoryCommanderCropped='1';img.style.removeProperty('object-view-box');img.src=url;
 }catch(err){console.warn('Commander atlas crop unavailable',String(err));}
},true);
function factoryImage(cell,original,cls,alt,attrs,fit){
 if(!cell||!globalThis.CSS?.supports?.('object-view-box','inset(1%)'))return '';
 if(cls==='r5-commander-art')attrs+=' data-factory-commander-cell="'+[cell.col,cell.row,cell.cols,cell.rows].join(',')+'"';
 return '<img class="'+esc(cls)+'" src="'+esc(mapAssetUrl(cell.path))+'" data-factory-source="'+esc(original)+'" data-factory-sheet="'+esc(cell.path)+'" style="object-view-box:'+cellInset(cell)+';object-fit:'+fit+';object-position:center" alt="'+esc(alt)+'" '+attrs+' decoding="async">';
}
export function heroPotentialPortrait(hero){return heroStudioStage(heroStudioElement(hero?.element))+premiumHeroImage(hero,'full','g08-sanctuary-portrait',hero?.name||'');}
const premiumHeroImage=(hero,variant='full',cls='',alt='')=>{
 const fullPath=variant==='avatar'&&G07_FACE_SURFACES.has(cls)?premiumHeroPortrait(hero,'full'):null;
 const faceKey=fullPath?.split('/').at(-1)?.replace(/\.webp$/,'');
 const face=Object.hasOwn(G07_FACE_INSETS,faceKey||'')?G07_FACE_INSETS[faceKey]:null;
 const sourceVariant=face?'full':variant;
 const b=heroStaticBinding(hero,sourceVariant),path=face?fullPath:premiumHeroPortrait(hero,variant),dedicated=premiumHeroPresentation(hero);
 if(!dedicated&&b?.kind!=='direct'&&path){
  const img=factoryImage(portraitCell(hero?.mobileSourceId),path,cls,alt,'data-hero-source-id="'+esc(hero?.mobileSourceId)+'" data-hero-art-kind="atlas-r4b" data-hero-art-variant="'+esc(variant)+'" data-premium-fallback="heroes"','cover');
  if(img)return img;
 }
 const faceAttrs=face?' data-hero-face-crop="'+esc(faceKey)+'" style="object-view-box:inset('+face.map(x=>x+'%').join(' ')+');object-fit:contain;object-position:center"':'';
 if(!path)return premiumIcon('heroes',cls+' premium-category-icon');
 const attrs=b?' data-hero-source-id="'+esc(b.sourceId)+'" data-hero-art-key="'+esc(b.key)+'" data-hero-art-kind="'+esc(b.kind)+'" data-hero-art-variant="'+esc(b.variant)+'" data-hero-art-path="'+esc(b.path)+'" title="'+esc(b.kind==='substitute'?'Ảnh thay thế đã duyệt':b.kind==='classFallback'?'Ảnh dùng chung theo nghề':'Chân dung riêng đã duyệt')+'"':'';
 const fitClass=dedicated?.fit?' hero-fit-'+esc(dedicated.fit):'';
 return '<img class="'+esc(cls)+(b?' hero-static-final-image':'')+(dedicated?' hero-dedicated-image':'')+fitClass+'" src="'+esc(assetUrl(path))+'" alt="'+esc(alt)+'" data-premium-fallback="heroes"'+attrs+faceAttrs+' loading="eager" decoding="sync">';
};
// A shared portrait is an illustration only, never a substitution of encounter identity.
function advancedBossArt(id){
 const row=bossArtBinding(id);if(!row)return '';
 const hero=HEROES.find(h=>String(h.mobileSourceId)===row.slug);
 const art=hero?premiumHeroImage(hero,'avatar','factory-boss-art',''):factoryImage(portraitCell(row.slug),premiumIconPath('heroes'),'factory-boss-art','','','cover');
 const label=row.shared?'Minh họa dùng chung · tên nguồn giữ nguyên':'Minh họa theo tên nguồn';
 return '<span class="factory-boss-binding" data-boss-art-id="'+row.id+'" data-boss-art-kind="'+(row.shared?'shared-reference':'name-match')+'" title="'+esc(row.name+' · '+label)+'">'+(art||factoryHud('boss','pve','factory-boss-art'))+'</span>';
}
const premiumSourceImage=(src,key,cls='')=>src?`<img class="${esc(cls)}" src="${esc(assetUrl(src))}" data-premium-fallback="${esc(key)}" alt="" loading="lazy" decoding="async">`:premiumIcon(key,cls+' premium-category-icon');
if(typeof document!=='undefined')document.addEventListener('error',e=>{const img=e.target;if(img?.tagName!=='IMG')return;if(img.dataset.factorySource){const src=img.dataset.factorySource;delete img.dataset.factorySource;delete img.dataset.factorySheet;img.removeAttribute('style');img.src=assetUrl(src);return;}if(restoreItemRasterFallback(img))return;if(!img.dataset.premiumFallback)return;const key=img.dataset.premiumFallback;delete img.dataset.premiumFallback;img.dataset.premiumIcon=key;img.classList.add('premium-category-icon');img.title='Biểu tượng loại · ảnh nguồn chưa có';const scene=img.closest('#scene'),raster=nativePreview&&scene&&isSharedRasterView(scene.dataset.nativeView,document.body.classList.contains('battle-mode'))?sharedRasterPath(key):null;img.src=assetUrl(raster||premiumIconPath(key));},true);
const sourceListText = value => Array.isArray(value) ? value.map(entry => typeof entry === 'string' ? entry : entry?.t || entry?.v || '').filter(Boolean).join(' · ') : '';
const sourceStatsText = value => Array.isArray(value) ? value.map(entry=>`${entry[0]} ${entry[1]}`).join(' · ') : '';
// Reused, visually reviewed Mobile images for non-source records only. These
// depict an item category and must never be treated as the exact item asset.
const ITEM_CATEGORY_ART=Object.freeze({'vũ khí':'./assets/mobile-source/assets/items/n_item_95334.jpg','giáp':'./assets/mobile-source/assets/items/n_item_7237.jpg','pháp bảo':'./assets/mobile-source/assets/items/n_item_5023.jpg','vật phẩm':'./assets/mobile-source/assets/items/n_item_6214.jpg'});
const GEAR_SLOT_LABELS=Object.freeze({helmet:'Mũ',armor:'Giáp',belt:'Đai',boots:'Giày',gloves:'Tay',mount:'Ngựa',weapon:'Vũ Khí',relic:'Cổ Khí',relic2:'Cấm Khí',artifact:'Pháp bảo'});
const GEAR_SLOT_PREVIEWS=Object.freeze(Object.fromEntries(Object.entries(GEAR_SLOT_LABELS).map(([slot,label])=>{
  const item=slot==='artifact'?ITEMS.find(row=>row.type==='pháp bảo'&&row.mobileImage):ITEMS.find(row=>row.mobileEquipmentSlot===label&&row.mobileImage);
  return [slot,item||null];
})));
// P03-B: view-only rarity, exact copy progression and compact hover information.
const gearGrades=['','Phàm','Lục','Lam','Tím','Cam','Đỏ','Kim','Thần'];
const gemColor=id=>({'vàng':'gold','xanh dương':'blue','đỏ':'red'})[gemRow(ITEMS.find(i=>i.id===id)?.mobileSourceId)?.socket]||'neutral';
const gearVisualTier=item=>({'Kim':7,'Thần':8})[item?.mobileQuality]||rarityTier(item);
const rankItemDescription=item=>{
 const id=String(item?.mobileSourceId),original=rankMaterialOriginal(id);
 if(d08Item(id)?.localEffect)return d08Item(id).localEffect;
 if(original)return 'Thăng quan offline · thay thế 1:1 '+(ITEMS.find(i=>String(i.mobileSourceId)===original&&i.type==='vật phẩm')?.name||original)+' · đổi bằng thẻ nhiệm vụ tại Triều Ca Thị.';
 if(isOfficialRankSourceMaterial(id))return 'Nguyên liệu thăng quan bậc 17–18 · đổi trực tiếp tại Triều Ca Thị với '+fmt(d08Item(id)?.offer?.vouchers||0)+' thẻ; hoặc mở Thỏ Vàng ('+OFFICIAL_RANK_SOURCE_CHEST+') ngẫu nhiên.';
 if(id===OFFICIAL_RANK_SOURCE_CHEST)return 'Mở ngẫu nhiên 1 trong '+(item.mobileOpening?.rewards?.length||0)+' vật phẩm nguồn; có nguyên liệu thăng quan cuối cấp. Đổi tại Triều Ca Thị với '+(d08Item(id)?.offer?.vouchers||0)+' thẻ nhiệm vụ, theo hạn mức ngày.';
 return null;
};
let inv09ArtifactIndex=null;
const inv09Artifacts=()=>inv09ArtifactIndex??=(buildSourceIndex(MOBILE_SOURCE_DATABASE));
function inv09ArtifactRecord(item){return item?.type==='pháp bảo'?inv09Artifacts().artifacts[String(item.mobileSourceId)]:null;}
const gearTip=(item,progress=null,context={})=>{
 if(!item)return '';
 const rank=Number(progress?.rank||0),stars=Number(progress?.stars||0),gems=Array.isArray(progress?.gems)?progress.gems:[];
 const stats=Array.isArray(item.mobileStats)?item.mobileStats.map(row=>row.join('  ')):[];
 const notes=[item.name+(rank?' +'+rank:''),[item.mobileQuality&&item.mobileQuality!=='UNKNOWN'?item.mobileQuality:'Bậc nội bộ '+(item.tier||1),item.mobileEquipmentSlot||item.type,item.mobileRequiredLevel?'Cấp yêu cầu '+item.mobileRequiredLevel:'',item.mobileOccupation&&item.mobileOccupation!=='Mọi nghề'?item.mobileOccupation:''].filter(Boolean).join(' · ')];
 const artifact=inv09ArtifactRecord(item);if(artifact){const base=artifactManaCost(artifact,PRODUCT_POLICY);notes.push('MP cơ bản: '+(base==null?'Chưa xác định':fmt(base)));if(artifact.id==='8906')notes.push('Tiến hóa đang bảo lưu');}
 if(context.count!=null)notes.push('Sở hữu: ×'+fmt(context.count)+(context.copies>1?' · xem trước một bản / '+context.copies:''));
 if(progress){notes.push('Cường hóa +'+rank+' · '+stars+'★ · '+gems.length+' ngọc');if(gems.length)notes.push('Ngọc: '+gems.map(g=>ITEMS.find(i=>i.id===(typeof g==='string'?g:g?.itemId))?.name||String(typeof g==='string'?g:g?.itemId||'Ngọc đã khảm')).join(' · '));}
 if(context.durability!=null)notes.push('Độ bền '+context.durability+'%');
 if(context.price)notes.push('Giá: '+context.price);
 if(context.condition)notes.push('Điều kiện: '+context.condition);
 if(context.bound)notes.push('Khóa bán · chiến lợi phẩm');
 const family=itemVisualFamily(item),socket=gemRow(item.mobileSourceId)?.socket;
 if(family==='gem'&&socket)notes.push('Màu khảm: '+socket);
 if(context.origin==='loot')notes.push('Nguồn: chiến lợi phẩm đã ghi nhận');
 if(stats.length)notes.push('Chỉ số gốc:',...stats);
 const effective=rankItemDescription(item),desc=String(effective||item.effect||item.mobileDescription||'').trim();
 if(desc)notes.push('Công dụng:',desc);
 if(!effective&&item.mobileDescription&&item.mobileDescription!==desc)notes.push('Hồ sơ nguồn:',String(item.mobileDescription));
 if(context.artLabel)notes.push(context.artLabel);
 if(d08Item(item.mobileSourceId)?.hold)notes.push('D08 · bảo lưu, chưa xác minh hiệu lực');
 if(context.compare){notes.push('Đang dùng · '+context.compare.name);const current=sourceStatsText(context.compare.mobileStats)||context.compare.effect;if(current)notes.push(current);}
 if(context.action)notes.push(context.action);
 return notes.filter(Boolean).join('\n');
};
const itemFxAttrs=(item,progress=null,context={},kind='gear')=>item?' data-'+kind+'-tip="'+esc(gearTip(item,progress,context))+'" data-item-tier="'+gearVisualTier(item)+'" data-item-id="'+esc(item.id)+'" data-item-family="'+itemVisualFamily(item)+'" data-item-family-label="'+esc(ITEM_VISUAL_FAMILIES[itemVisualFamily(item)]||item.type)+'" data-item-origin="'+esc(context.origin||'catalog')+'"'+(progress?' data-item-rank="'+esc(progress.rank||0)+'" data-item-rank-band="'+(progress.rank>=15?3:progress.rank>=8?2:progress.rank>0?1:0)+'" data-item-stars="'+esc(progress.stars||0)+'" data-item-gems="'+esc((progress.gems||[]).length)+'" data-item-gem-colors="'+esc((progress.gems||[]).map(gemColor).join(' '))+'"':''):'';
const gearBadges=progress=>progress&&(progress.rank||progress.stars||progress.gems?.length)?'<span class="gear-ref-badges" aria-hidden="true">'+(progress.rank?'<em class="gear-rank">+'+esc(progress.rank)+'</em>':'')+(progress.stars?'<em class="gear-stars">'+esc(progress.stars)+'★</em>':'')+(progress.gems?.length?'<em class="gear-gems">'+progress.gems.map(g=>'<i class="gear-socket" data-gem-color="'+gemColor(g)+'">◆</i>').join('')+'</em>':'')+'</span>':'';
const heroGearBadges=progress=>{
 if(!progress||(!progress.rank&&!progress.stars&&!progress.gems?.length))return '';
 return '<span class="gear-ref-badges h01-gear-state" aria-hidden="true">'+(progress.rank?'<em class="gear-rank">+'+esc(progress.rank)+'</em>':'')+(progress.stars?'<em class="gear-stars"><span class="h01-star-icon">★</span><strong>'+esc(progress.stars)+'</strong></em>':'')+(progress.gems?.length?'<em class="gear-gems">'+progress.gems.map(g=>'<i class="gear-socket" data-gem-color="'+gemColor(g)+'">◆</i>').join('')+'</em>':'')+'</span>';
};
// VAS02: icon-only square slots; exact rank, stars and gems remain on item data and tooltip.
const h01SlotState=(item,slot)=>'<span class="h01-slot-status" data-state="'+(item?'equipped':'empty')+'">'+(item?'✓ Đã mặc':'＋ Trống')+'</span>';
const h01CompactGear=(item,progress,slot,art)=>'<span class="h01-slot-art">'+art+'</span><span class="h01-slot-name">'+esc(GEAR_SLOT_LABELS[slot]||slot)+'</span>'+h01SlotState(item,slot);
const h01LoadoutArt=(item,progress,art)=>'<div class="h01-loadout-art">'+art+'</div>'+h01SlotState(item);
const h01LoadoutStars=()=>'';
const h01ForgeCost=(q,state)=>{
 if(!q||q.evidence==='HOLD')return '<div class="h01-forge-cost" tabindex="0" data-native-tip="Chưa xác minh quy tắc nâng cấp cho vật phẩm này">Chưa rõ quy tắc</div>';
 if(q.maxed)return '<div class="h01-forge-cost">Đã đạt giới hạn</div>';
 const rows=Object.entries(q.cost||{}).filter(([,n])=>n>0).map(([key,n])=>'<div class="h01-cost-row" data-visual-resource="'+esc(key)+'">'+premiumIcon(key,'h01-cost-icon')+'<span>'+esc(RESOURCE_INFO[key]?.name||key)+'</span><b data-enough="'+((state.resources[key]||0)>=n)+'">'+fmt(state.resources[key]||0)+'/'+fmt(n)+'</b></div>');
 const m=q.material;
 if(m?.count){
  const item=ITEMS.find(i=>i.id===m.id)||ITEMS.find(i=>String(i.mobileSourceId)===String(m.sourceId));
  const label=item?.name||'Nguyên liệu chưa xác minh',owned=item?state.items.filter(id=>id===item.id).length:0;
  rows.push('<div class="h01-cost-row h01-cost-material" data-visual-material="'+esc(m.sourceId||'unknown')+'" data-material-resolved="'+Boolean(item)+'" data-material-name="'+esc(label)+'" tabindex="0" data-native-tip="'+esc(label+' · Có '+fmt(owned)+' / cần '+fmt(m.count)+(item?' · ID nguồn '+m.sourceId:' · Chưa tìm thấy hồ sơ nguồn'))+'">'+(item?itemArt(item,'h01-cost-icon'):premiumIcon('unknown','h01-cost-icon'))+'<span>'+esc(label)+'</span><b class="h01-cost-count" data-enough="'+(owned>=m.count)+'">'+fmt(owned)+'/'+fmt(m.count)+'</b></div>');
 }
 return '<div class="h01-forge-cost">'+(rows.join('')||'Miễn phí')+(q.reason?'<small class="h01-forge-block-reason">'+esc(q.reason)+'</small>':'')+'</div>';
};
const h01Metric=(icon,label,value,key='')=>'<span class="h01-ux-metric" tabindex="0" data-h01-metric="'+esc(key)+'" data-native-tip="'+esc(label+': '+value)+'">'+premiumIcon(icon)+'<b>'+esc(value)+'</b><small>'+esc(label)+'</small></span>';
const heroStatTile=(label,value,icon,key,description)=>'<div class="native-fact h01-stat-tile" tabindex="0" data-h01-stat="'+key+'" data-native-tip="'+esc(label+': '+fmt(value)+' · '+description)+'">'+premiumIcon(icon,'h01-stat-icon')+'<small>'+esc(label)+'</small><b>'+esc(fmt(value))+'</b></div>';
// TGVL HERO01 UX04: exact existing engine/quote values, no new progression rules.
const h01Decimal=n=>new Intl.NumberFormat('vi-VN',{maximumFractionDigits:2}).format(n);
const h01StateBadge=(state,label)=>'<span class="h01-state-chip" data-state="'+esc(state)+'"><span aria-hidden="true">'+({active:'◆',ready:'✓',complete:'✓',owned:'◆',locked:'○',empty:'○',progress:'◈',unknown:'!'})[state]+'</span>'+esc(label)+'</span>';
const h01PanelHeading=(icon,label,metric='')=>'<h4 class="h01-panel-heading">'+premiumIcon(icon,'h01-heading-icon')+'<span>'+esc(label)+'</span>'+(metric?'<strong>'+esc(metric)+'</strong>':'')+'</h4>';
const h01SkillIcons={'Truy kích':'damage','Tử chiến':'critical','Mưu lược':'skill','Ban phúc':'heal','Trùng sinh':'hp','Né chiêu':'guard'};
const h01SkillLabels={'Truy kích':['Công · địch dưới 75% quân','Giảm hồi quân địch (nâng cao)'],'Tử chiến':['Công · quân dưới 35%'],'Mưu lược':['Tăng công','Giảm sát thương nhận'],'Ban phúc':['Hồi quân mỗi vòng'],'Trùng sinh':['Hồi quân khi hết quân'],'Né chiêu':['Xác suất né chiêu']};
const h01SkillCard=(save,name,attrs,idle)=>{
 const row=save.combatSkills?.[name],l=skillQuote(save,name,'learn'),u=skillQuote(save,name,'upgrade'),a=skillQuote(save,name,'advanced'),q=combatSkillImpact(save,name);
 const state=row?(row.level>=50?'complete':'owned'):(idle&&l.available?'ready':'locked');
 const label=row?(row.level>=50?'Tối đa':row.advanced?'Nâng cao':'Đã học'):'Chưa học';
 const effects=q.values.map((v,i)=>'<div class="h01-skill-effect" tabindex="0" data-native-tip="'+esc(v.label)+'"><small>'+premiumIcon(h01SkillIcons[name]||'skill')+esc(h01SkillLabels[name]?.[i]||v.label)+'</small><div><strong data-h01-current="'+v.current+'">'+h01Decimal(v.current)+'%</strong>'+(q.next>q.level?'<span class="h01-next-value" data-h01-next="'+v.next+'">'+(row?' → ':' → học ')+'<b>'+h01Decimal(v.next)+'%</b></span>':'')+'</div></div>').join('');
 return '<div class="h01-skill-card" data-h01-skill="'+esc(name)+'" data-h01-level="'+q.level+'" data-h01-skill-state="'+state+'"><header>'+premiumIcon(h01SkillIcons[name]||'skill','h01-skill-icon')+'<div><b>'+esc(name)+'</b><small>Cấp '+q.level+'/50</small></div>'+h01StateBadge(state,label)+'</header><progress aria-label="Cấp Chiến Kỹ" max="50" value="'+q.level+'"></progress><div class="h01-skill-effects">'+effects+'</div><button type="button" class="h01-skill-detail h01-skill-open-detail" data-h01-open-skill aria-haspopup="dialog" data-native-tip="'+esc(p01SkillText(save,name))+'">'+(q.saturated?'Xem hồ sơ · Tối đa':'Xem hồ sơ kỹ năng')+'</button><div class="h01-skill-actions">'+(row?button('upgradeCombatSkill','Tăng cấp · '+fmt(u.points),!idle||!u.available,'button ghost small',attrs)+'<details class="h01-skill-extra"><summary>Thao tác khác'+(save.activeCombatSkill===name?' · Đang chọn':'')+'</summary>'+button('advanceCombatSkill','Nâng cao · '+fmt(a.points),!idle||!a.available,'button ghost small',attrs)+button('selectCombatSkill',save.activeCombatSkill===name?'Đang chọn':'Chọn chiến kỹ',!idle||save.activeCombatSkill===name,'button ghost small',attrs)+'</details>':button('learnCombatSkill','Học · '+fmt(l.points)+' điểm',!idle||!l.available,'button small',attrs))+'</div></div>';
};
const equippedFx=(hero,id)=>({durability:hero.combatDurability?.[id]??100});
const shopPreview=(item,price,context={})=>item?'<div class="gear-shop-preview" tabindex="0"'+itemFxAttrs(item,null,{...context,price})+'><span class="item-relic-frame">'+itemArt(item)+'</span><b>'+esc(item.name)+'</b><small class="gear-shop-price">'+esc(price)+'</small></div>':'';
const shopTile=(item,price,action,context={},kind='item')=>'<article class="gear-shop-tile" data-shop-kind="'+esc(kind)+'">'+shopPreview(item,price,context)+action+'</article>';
const rewardChip=(item,count,bound=false)=>item?'<span class="gear-loot-chip" tabindex="0"'+itemFxAttrs(item,null,{count,bound,origin:'loot'})+'><span class="item-relic-frame">'+itemArt(item)+'</span><span><b>'+esc(item.name)+'</b><small>×'+fmt(count)+(bound?' · khóa bán':'')+'</small></span></span>':'';
// GS01: exact existing item resolver, receipt data only. No inventory mutation.
export function gs01LootRow(row){
 const item=ITEMS.find(x=>x.id===row.itemId&&String(x.mobileSourceId)===String(row.sourceId));
 if(!item)return '';
 const quality=String(row.quality||'').trim(),rare=['Tím','Cam','Đỏ','Kim','Thần'].includes(quality),legendary=['Đỏ','Kim','Thần'].includes(quality);
 return '<article class="gs01-loot-row" data-item-id="'+esc(row.itemId)+'" data-source-id="'+esc(row.sourceId)+'" data-qty="'+esc(row.qty)+'" data-bound="'+!!row.bound+'" data-quality="'+esc(quality)+'" data-rare="'+rare+'" data-legendary="'+legendary+'"><span class="gs01-icon-stage"><span class="gs01-halo" aria-hidden="true"></span><span class="gs01-aura" aria-hidden="true"></span><span class="gs01-burst" aria-hidden="true"></span><span class="gs01-icon">'+itemArt(item)+'</span><span class="gs01-mirror" aria-hidden="true"></span><span class="gs01-edge-light" aria-hidden="true"></span></span><span class="gs01-loot-copy">'+(rare?'<span class="gs01-rarity-label">'+(legendary?'BẢO VẬT · '+esc(quality):'CHIẾN LỢI PHẨM QUÝ')+'</span>':'')+'<b>'+esc(row.name)+'</b><small>'+esc(quality||'Vật phẩm')+(row.bound?' · Khóa bán':'')+'</small></span><strong class="gs01-qty">×'+fmt(row.qty)+'</strong><span class="gs01-sweep" aria-hidden="true"></span><span class="gs01-ornament" aria-hidden="true"></span></article>';
}
const recipeChip=x=>x.item?'<span class="gear-recipe-chip" tabindex="0"'+itemFxAttrs(x.item,null,{count:x.qty})+'>'+itemArt(x.item)+'<span>'+esc(x.item.name)+' ×'+fmt(x.qty)+'</span></span>':esc(x.id);
const itemArt=(item,cls='item-source-art',emptyKey='unknown')=>{
 const art=itemArtBinding(item),id=String(item?.mobileSourceId??item?.id??''),trm04=itemRasterCandidate(item,art);
 if(art?.path&&itemCell(id)){
  const img=factoryImage(itemCell(id,cls==='premium-cast-icon'&&emptyKey==='artifact')||itemCell(id),art.path,cls,'','data-item-art-id="'+esc(id)+'" data-item-art-kind="'+esc(art.kind)+'" data-item-art-key="'+esc(art.key)+'" title="'+esc(item.name+' · ID '+id)+'" data-premium-fallback="'+esc(itemIconKey(item))+'"'+itemFxAttrs(item,null,{artLabel:art.label+' · ID '+id},'item'),'contain');
  if(img)return img;
 }
 if(!art?.path){const key=art?.kind==='LEGACY_UNKNOWN'?'unknown':item?itemIconKey(item):emptyKey;return '<img class="'+esc(cls)+' premium-category-icon" data-premium-icon="'+esc(key)+'" src="'+esc(assetUrl(premiumIconPath(key)))+'" alt="" data-item-art-kind="'+esc(art?.kind||'UNKNOWN')+'" data-item-art-id="'+esc(id)+'" title="'+esc(art?.label||'Chưa có ảnh xác minh')+'"'+itemFxAttrs(item,null,{artLabel:art?.label||'Chưa có ảnh xác minh'},'item')+' loading="lazy" decoding="async">';}
 return '<img class="'+esc(cls)+(art.kind==='MOBILE_SOURCE'?'':' premium-original-item')+'" src="'+esc(assetUrl(art.path))+'" alt="" data-item-art-kind="'+esc(art.kind)+'" data-item-art-id="'+esc(id)+'" data-item-art-key="'+esc(art.key)+'"'+(trm04?' data-trm04-candidate="'+esc(trm04)+'"':'')+' data-premium-fallback="'+esc(itemIconKey(item))+'" title="'+esc(art.label+' · ID '+id)+'"'+(art.filter?' style="filter:'+esc(art.filter)+'"':'')+itemFxAttrs(item,null,{artLabel:art.label+' · ID '+id},'item')+' loading="lazy" decoding="async">';
};
const libraryHeroById=new Map(HEROES.filter(x=>x.mobileSourceId!=null).map(x=>[String(x.mobileSourceId),x]));
const libraryItemById=new Map(ITEMS.filter(x=>x.mobileSourceId!=null).map(x=>[String(x.mobileSourceId),x]));
const libraryBuildingById=new Map(PUBLIC_BUILDINGS.map(x=>[publicBuildingSourceId(x),x]));
const libraryTroopById=new Map(TROOPS.filter(x=>x.mobileSourceId!=null).map(x=>[String(x.mobileSourceId),x]));
function libraryArt(category,record){
 const id=String(record.sourceId??record.id);
 if(category==='than-tien'){
  const hero=libraryHeroById.get(id);if(hero)return premiumHeroImage(hero,'avatar','library-hero-image',hero.name);
 }
 if(category==='vat-pham'||category==='phap-bao'){
  const item=libraryItemById.get(id);if(item)return itemArt(item,'item-source-art library-item-image');
 }
 if(category==='cong-trinh'){
  const building=libraryBuildingById.get(id);if(building)return premiumSourceImage(cityBuildingArtPath(building.id),'city','library-building-image');
 }
 if(category==='binh-chung'){
  const troop=libraryTroopById.get(id);if(troop?.mobileImage)return factoryImage(unitCell(id,true),troop.mobileImage,'library-troop-image',troop.name,'data-premium-fallback="unit"','contain')||premiumSourceImage(troop.mobileImage,'unit','library-troop-image');
 }
 return record.localImage?premiumSourceImage(record.localImage,category==='than-tien'?'heroes':category==='binh-chung'?'unit':category==='cong-trinh'?'city':'library'):premiumIcon(category==='cong-trinh'?'city':'library');
}
const emptyGearArt = slot => {
  const item=GEAR_SLOT_PREVIEWS[slot];
  return item?`<span class="empty-gear-reference" title="Ảnh minh họa danh mục · chưa được trang bị"><img src="${esc(assetUrl(item.mobileImage))}" alt="" loading="eager" decoding="async"><i>＋</i></span>`:`<span class="empty-gear-glyph empty-gear-${esc(slot)}" aria-hidden="true">＋</span>`;
};
const itemSourceDetails = item => rankItemDescription(item)?'<small>'+esc(rankItemDescription(item))+'</small>':(archivedProductItem(item.mobileSourceId)?'<small class="p3-hold">Nội dung đã tinh giản · vật phẩm sở hữu được giữ nguyên.</small>':d08Item(item.mobileSourceId)?.hold?'<small class="p3-hold">D08 · đang bảo lưu; không coi mô tả nguồn là chức năng đã thực thi.</small>':'')+(item.mobileDescription ? `<small>Hồ sơ nguồn: ${esc(item.mobileDescription)}</small>` : item.mobileEquipmentSlot ? `<small>${esc(item.mobileEquipmentSlot)} · ${esc(item.mobileOccupation||'Trang bị')}</small>` : '');
const fmt = formatNumber;
const nativeMeter=(label,value,max,kind='gold')=>{
  const m=nativeMeterModel(value,max);if(!m)return '';
  const count=m.max===null?fmt(m.value):fmt(m.value)+' / '+fmt(m.max);
  return '<div class="native-meter" data-meter-kind="'+esc(kind)+'"><div><span>'+esc(label)+'</span><b>'+esc(count)+'</b></div>'+(m.max===null?'':'<progress aria-label="'+esc(label)+'" max="'+m.max+'" value="'+m.fill+'"></progress>')+'</div>';
};
const nativeFact=(label,value)=>'<div class="native-fact"><small>'+esc(label)+'</small><b>'+esc(value)+'</b></div>';
const nativeStatus=available=>'<span class="native-quote-status" data-ready="'+Boolean(available)+'">'+(available?'Có thể thực hiện':'Chưa đủ điều kiện')+'</span>';
const nativeStage=(title,value,hint,quote,action,kind,complete=false)=>'<article class="native-growth-card" tabindex="0" data-native-tip="'+esc(hint+(quote?.reason?' · '+quote.reason:'')+' · Cần thần tiên rảnh')+'" data-stage="'+esc(kind)+'" data-h01-growth-state="'+(complete?'complete':quote?.available?'ready':'locked')+'"><header><b>'+esc(title)+'</b>'+(complete?h01StateBadge('complete','Hoàn thành'):nativeStatus(quote?.available))+'</header><strong>'+esc(value)+'</strong><details class="h01-stage-disclosure"><summary>Điều kiện & thao tác</summary><small class="h01-stage-hint">'+esc(complete?'Tối đa':hint)+'</small>'+(!complete&&!quote?.available&&quote?.reason?'<small class="h01-block-reason">'+esc(quote.reason)+'</small>':'')+action+'</details></article>';


const resourceGlyph = key => RESOURCE_INFO[key]?.glyph || ({questVouchers:'券',population:'民',official:'官',morale:'心'}[key]||'?');
const ELEMENT_NAMES=Object.freeze({fire:'Hỏa',water:'Thủy',wood:'Mộc',metal:'Kim',earth:'Thổ',wind:'Phong'});
const costText = cost => Object.entries(cost || {}).filter(([,n]) => n > 0).map(([key,n]) => `${resourceGlyph(key)} ${fmt(n)}${RESOURCE_INFO[key]?'':` ${({questVouchers:'thẻ quà',population:'dân số',official:'quan chức',morale:'dân tâm'})[key]||key}`}`).join(' · ') || 'Miễn phí';
const cityCostText = cost => Object.entries(cost||{}).filter(([,n])=>n>0).map(([key,n])=>`${RESOURCE_INFO[key]?.name||key} ${fmt(n)}`).join(' · ') || 'Miễn phí';
function cityShortfall(state, cost) {
  const missing = Object.entries(cost || {}).map(([key, amount]) =>
    [key, Math.max(0, Math.ceil(amount - (state.resources[key] || 0)))]
  ).filter(([, amount]) => amount > 0);
  return missing.length ? 'Còn thiếu ' + cityCostText(Object.fromEntries(missing)) : '';
}
// R3: exact resource receipts shared by construction, map and reports.
function r3ResourceChips(cost,stock=null){
 const labels={questVouchers:'Thẻ nhiệm vụ',population:'Dân số',official:'Quan chức',morale:'Dân tâm'};
 const rows=Object.entries(cost||{}).filter(([,v])=>Number.isFinite(v)&&v>0);
 return '<div class="r3-resource-chips">'+(rows.length?rows.map(([key,v])=>{const name=RESOURCE_INFO[key]?.name||labels[key]||key,missing=stock?Math.max(0,Math.ceil(v-(stock[key]||0))):0;return '<span class="r3-resource-chip"'+(stock?' data-affordable="'+(!missing)+'"':'')+' title="'+esc(name+' '+fmt(v)+(missing?' · Thiếu '+fmt(missing):''))+'" aria-label="'+esc(name+' '+fmt(v)+(missing?' · Thiếu '+fmt(missing):''))+'">'+(RESOURCE_INFO[key]?premiumIcon(key):'<small>'+esc(name)+'</small>')+'<b>'+fmt(v)+'</b>'+(missing?'<small class="r3-resource-missing">Thiếu '+fmt(missing)+'</small>':'')+'</span>';}).join(''):'<small>Không có</small>')+'</div>';
}
function cityUpgradeBudget(state, cost) {
 return '<div class="city-upgrade-budget r3-city-budget"><b>Vật tư xây dựng</b>'+r3ResourceChips(cost,state.resources)+'</div>';
}
const isAffordable = (state, cost) => Object.entries(cost || {}).every(([key,n]) => (state.resources[key] || 0) >= n);
const button = (action, text, disabled = false, cls = 'button', extra = '') => `<button class="${cls}" data-action="${esc(action)}" ${disabled ? 'disabled' : ''} ${extra}>${text}</button>`;
const title = (name, description, aside='') => `<div class="heading-copy"><h1>${name}</h1><p>${description}</p></div><div class="heading-aside">${aside}</div>`;
const panel = (name, body, extra='') => `<section class="panel ${extra}"><div class="panel-title">${name}</div><div class="panel-body">${body}</div></section>`;
const subheading = (name, hint='') => `<div class="panel-title">${name}${hint ? `<small>${hint}</small>` : ''}</div>`;
function pageNavigation(page,total,pageSize,key,label){
  const pages=Math.max(1,Math.ceil(total/pageSize));
  const previousAttrs=`data-page-key="${key}" data-page="${page-1}"`;
  const nextAttrs=`data-page-key="${key}" data-page="${page+1}"`;
  return `<nav class="catalog-pages" aria-label="Trang ${esc(label)}">${button('catalogPage','‹ Trước',page<=0,'button ghost small',previousAttrs)}<span>Trang ${page+1} / ${pages} · ${fmt(total)} ${esc(label)}</span>${button('catalogPage','Tiếp ›',page>=pages-1,'button ghost small',nextAttrs)}</nav>`;
}

// Existing authored game art, not generic dashboard line icons.
const navItemArt=(pattern,fallback)=>ITEMS.find(i=>i.mobileImage&&pattern.test(i.name||''))?.mobileImage||fallback;
const NAV_ART=Object.freeze({
  city:'./assets/art09-buildings/citadel.webp',
  heroes:premiumHeroPortrait(HEROES.find(h=>h.id==='hero-01'),'avatar')||'./assets/art09-buildings/manor.webp',
  inventory:'./assets/mobile-source/assets/items/n_item_6214.jpg',
  army:'./assets/mobile-source/assets/barback/icon-soldier-1010.png',
  world:'./assets/art09-buildings/watch.webp',
  pve:'./assets/art09-buildings/altar.webp',
  tech:'./assets/mobile-source/assets/tech/n_tech_31.jpg',
  library:premiumIconPath('library'),
  quests:navItemArt(/chiếu chỉ|quân lệnh|lệnh bài/i,'./assets/art09-buildings/embassy.webp'),
  events:navItemArt(/rương|hộp quà/i,'./assets/art09-buildings/hostel.webp'),
  market:'./assets/art09-buildings/market.webp',
  reports:navItemArt(/chiến báo|quân lệnh|thư tín/i,'./assets/art09-buildings/training.webp'),
  settings:'./assets/art09-buildings/workshop.webp'
});
const NAV_GROUP={city:'domain',heroes:'domain',inventory:'domain',army:'domain',world:'campaign',pve:'campaign',tech:'campaign',library:'service',quests:'service',events:'service',market:'service',reports:'service',settings:'service'};
function navMarkup(active) {
  return NAV.map(([id,glyph,label,description]) => `<button type="button" class="nav-item nav-illustrated ${id === active ? 'active' : ''}" data-nav-group="${NAV_GROUP[id]}" data-view="${id}" data-native-tip="${esc(description?label+' · '+description:label)}" title="${esc(description?label+' · '+description:label)}" aria-current="${id === active ? 'page' : 'false'}"><span class="nav-art premium-nav-art">${premiumIcon(id)}</span><span class="nav-label">${esc(label)}</span>${id === 'quests' ? '<span class="nav-counter" id="quest-counter">!</span>' : ''}</button>`).join('');
}

function updateMarchHud(state,now=Date.now()){
 const line=document.querySelector('.realm-name small');if(!line)return;
 const q=state.queues.march,orders=g03Orders(state);
 const name=q&&(territorySite(q.nodeId,state)?.name||getPveEncounter(q.nodeId)?.name||'Ngoại vực');
 const waiting=orders.filter(o=>awaitingBattle(o)||awaitingGarrison(o)).length,label=waiting?waiting+' đạo quân chờ lệnh':orders.length?orders.length+' đạo quân · '+g03PhaseName(q):'Thiên hạ · Mùa 1';
 if(line.textContent!==label)line.textContent=label;
 line.title=q?g03ArmyName(q)+' · '+name+' · '+orders.length+'/'+g03Slots(state)+' đạo quân':'Thiên hạ · Mùa 1';
}
// Shell nodes are persistent across navigation; never reconstruct icons on a tick.
function syncNavigation(nav, activeView) {
  if (!nav) return;
  const changed=nav.dataset.activeView!==activeView;
  if(nav.children.length!==NAV.length)nav.innerHTML=navMarkup(activeView);
  else if(changed){
    for(const item of nav.children){
      const selected=item.dataset.view===activeView;
      item.classList.toggle('active',selected);
      const current=selected?'page':'false';
      if(item.getAttribute('aria-current')!==current)item.setAttribute('aria-current',current);
    }
  }
  nav.dataset.activeView=activeView;
  if(changed){
    const active=nav.querySelector('.nav-item.active');
    if(active&&nav.scrollWidth>nav.clientWidth)nav.scrollLeft=Math.max(0,active.offsetLeft-(nav.clientWidth-active.offsetWidth)/2);
  }
}
// HUD-only short labels. Tooltip and all transaction amounts keep exact values.
export function hudResourceValue(value) {
  const n=Math.max(0,Number(value)||0);
  if(n<10000)return fmt(n);
  for(const [base,suffix] of [[1e12,'T'],[1e9,'tỷ'],[1e6,'tr'],[1e3,'k']])if(n>=base){
    const rounded=Math.floor(n/base*10)/10;
    return String(rounded).replace('.',',')+suffix;
  }
  return fmt(n);
}
function syncResourceValues(state, production=null) {
  const strip=document.querySelector('#resource-strip'),entries=Object.entries(RESOURCE_INFO);
  if(!strip||strip.children.length!==entries.length)return;
  entries.forEach(([key,resource],i)=>{
    const node=strip.children[i],v=node.querySelector('.resource-value'),value=fmt(state.resources[key]),short=hudResourceValue(state.resources[key]);
    if(v&&v.textContent!==short)v.textContent=short;
    if(production){
      const rate=fmt(production[key]);node.dataset.production=rate;
      document.querySelectorAll('[data-city-production="'+key+'"]').forEach(el=>{const label='+'+rate+'/giờ';if(el.textContent!==label)el.textContent=label;});
    }
    const tip=resource.name+' · '+value+(node.dataset.production?' · '+node.dataset.production+'/giờ':'')+(node.dataset.lastTransaction?' · '+node.dataset.lastTransaction:'');
    if(node.hasAttribute('data-native-tip')){
      if(node.dataset.nativeTip!==tip){
        node.dataset.nativeTip=tip;
        const visibleTip=document.querySelector('#native-tooltip:not([hidden])');
        if(visibleTip&&node.getAttribute('aria-describedby')?.split(/\s+/).includes('native-tooltip'))visibleTip.textContent=tip;
      }
    }else if(node.title!==tip)node.title=tip;
  });
  if(production){syncCapitalEconomyPanel(state,production);refreshFoundationForecast(state);}
}
export function renderShell(state, activeView) {
  updateMarchHud(state);
  const realm=document.querySelector('#realm-title'),fame=document.querySelector('#fame-value'),fameText=fmt(state.fame);
  if(realm.textContent!==state.profile.name)realm.textContent=state.profile.name;
  const seal=document.querySelector('.realm-seal');if(nativePreview&&seal&&!seal.dataset.commercialSeal){seal.dataset.commercialSeal='true';seal.setAttribute('aria-hidden','true');seal.innerHTML=premiumIcon('city');}
  if(fame.textContent!==fameText)fame.textContent=fameText;
  const strip=document.querySelector('#resource-strip');
  if(strip.children.length!==Object.keys(RESOURCE_INFO).length)strip.innerHTML=Object.entries(RESOURCE_INFO).map(([key,resource])=>`<div class="resource-pill" tabindex="0" data-native-tip="" data-resource-key="${esc(key)}"><span class="resource-glyph premium-resource-glyph">${premiumIcon(key)}</span><span class="resource-value">${hudResourceValue(state.resources[key])}</span><span class="resource-name">${esc(resource.name)}</span></div>`).join('');
  syncResourceValues(state,productionPerHour(state));
  syncNavigation(document.querySelector('#primary-nav'),activeView);
  syncNavigation(document.querySelector('#mobile-nav'),activeView);
  if(nativePreview)syncSharedShellRaster(activeView,document.body.classList.contains('battle-mode'));
  const now=Date.now(),claimableMain=!d07LegacyHold(state)&&D07_CHAPTERS.some((ch,i)=>d07ChapterOpen(state,i)&&ch.tasks.some(t=>{const q=d07TaskQuote(state,t);return q.done&&!q.claimed;}));
  const claimable=claimableMain||D07_CYCLES.some(row=>{const q=d07CycleQuote(state,row,now);return q.ready&&!q.claimed;});
  document.querySelectorAll('#primary-nav [data-view="quests"] .nav-counter,#mobile-nav [data-view="quests"] .nav-counter').forEach(badge=>{badge.textContent='!';badge.hidden=!claimable;badge.setAttribute('aria-label','Có thưởng nhiệm vụ chờ nhận');});
  decorateNativeShell();
}

// Presentation of an existing exact 4906 job only. A full bag holds the
// product in its canonical queue; it is not a failure or a granted reward.
function gvsBlueprintState(state,job){
 const elapsed=Math.max(0,Math.min(1,(state.lastTickAt-job.startAt)/Math.max(1,job.finishAt-job.startAt)));
 const due=job.finishAt<=state.lastTickAt,held=due&&!bagFits(state,Array(job.count).fill(job.itemId));
 return {pct:Math.round(elapsed*1000)/10,held,text:held?'Chờ chỗ trong túi':due?'Đang hoàn tất…':formatDuration(Math.max(0,job.finishAt-state.lastTickAt))};
}
function gvsBlueprintProgress(state,job,scope){
 if(!job||!Number.isSafeInteger(job.count)||job.count<1||job.count>3||!Number.isFinite(job.startAt)||!Number.isFinite(job.finishAt))return '';
 const item=ITEMS.find(x=>x.id===job.itemId&&String(x.mobileSourceId)==='4906');if(!item)return '';
 const a=gvsBlueprintState(state,job);
 return '<div class="gvs-craft-progress" data-gvs-craft-scope="'+esc(scope)+'" data-gvs-craft-start="'+job.startAt+'" data-held="'+a.held+'" tabindex="0" data-native-tip="Tiến độ tính từ thời điểm bắt đầu và hoàn thành thực tế. Nếu túi đầy, bản vẽ vẫn chờ trong hàng chế tạo.">'+itemArt(item,'gvs-craft-icon')+'<span><b>Bản Vẽ Xây Dựng ×'+fmt(job.count)+'</b><progress max="100" value="'+a.pct+'" aria-label="Tiến độ chế tạo"></progress><small data-gvs-craft-status>'+esc(a.text)+'</small></span></div>';
}
function queueCard(label, q, now, lookupName, glyph, emptyArt='') {
  if (!q && emptyArt) return '<article class="queue-card c05-queue-station"><div class="queue-title"><span>'+esc(label)+'</span><span class="muted">Trống</span></div><div class="c05-queue-station-art">'+emptyArt+'</div><div class="c05-queue-station-foot">'+glyph+'<span>Sẵn sàng tiếp nhận mệnh lệnh</span></div></article>';
  if (!q) return `<div class="queue-card"><div class="queue-title"><span>${label}</span><span class="muted">Trống</span></div><div class="queue-meta"><span>Sẵn sàng tiếp nhận mệnh lệnh</span><span>${glyph}</span></div></div>`;
  const total = Math.max(1, q.finishAt - q.startAt);
  const remaining = Math.max(0, q.finishAt - now);
  const progress = Math.max(0, Math.min(100, (1 - remaining / total) * 100));
  return `<div class="queue-card"><div class="queue-title"><span>${label}</span><b>${esc(lookupName(q))}</b></div><div class="queue-progress"><span data-progress="${progress}" style="width:${progress}%"></span></div><div class="queue-meta"><span>${remaining ? `Còn <b data-queue-time="${q.finishAt}">${formatDuration(remaining)}</b>` : 'Đang hoàn tất…'}</span><span>${glyph} ${q.count ? `${q.count} quân` : ''}</span></div></div>`;
}

function queuePanel(state, now) {
  const construction=allConstructionQueues(state),constructionCap=constructionQueueCapacity(state,now),capitalCount=construction.filter(({queue})=>!queue.cityId).length;
  const c = construction.map(row=>'<div class="city-queue-overview">'+(row.queue.cityId?'<small>'+esc(state.cities.find(city=>city.id===row.queue.cityId)?.name||'Thành phụ')+'</small>':'')+constructionJobCard(state,row,now)+'</div>').join('')||queueCard('Xây dựng',null,now,()=>'',gvsHammerIcon(),city05Art('government',1));
  const t = trainingSites(state).map(b=>queueCard('Binh doanh '+(b.id==='primary'?'chính':b.site.toUpperCase()),trainingQueue(state,b.id),now,q=>TROOPS.find(x=>x.id===q.troopId)?.name||'Đạo quân',constructionResourceIcon('army'),city05Art('barracks',1))).join('')||queueCard('Huấn luyện',null,now,()=>'',constructionResourceIcon('army'),city05Art('barracks',1));
  const r = queueCard('Nghiên cứu', state.queues.research, now, q => `${TECHNOLOGIES.find(x => x.id === q.techId)?.name || ''} · cấp ${q.level}`, constructionResourceIcon('tech'),city05Art('academy',1));
  const m = g03Orders(state).map(order=>queueCard(g03PhaseName(order),order,now,q=>g03SiteName(state,q.nodeId),constructionResourceIcon('mount'))).join('');
  return `<section class="panel city-queue-compact">${subheading('Mệnh lệnh trong thành',`Thành chính ${capitalCount}/${constructionCap} · thành phụ ${construction.length-capitalCount} lệnh`)}<div class="panel-body">${c}${t}${r}${m}</div></section>`;
}

function g00GuideButton(guide){
 return guide.action?button('cityGuide',guide.action==='upgrade'?'Xem hướng dẫn xây':guide.label||'Tiếp tục',Boolean(guide.blocked&&guide.action!=='upgrade'),'button small','data-g00-action="'+esc(guide.action)+'" data-native-tip="'+esc(g00GuideDetail(guide)||guide.description||guide.label||'Tiếp tục chỉ dẫn')+'"'):'<small class="muted">Đang thực hiện…</small>';
}
function g00GuideDetail(guide){
 const task=guide.action==='claimD07Task'?D07_CHAPTERS.flatMap(c=>c.tasks).find(t=>t.id===guide.data?.questId):null;
 const vouchers=task?.reward?.questVouchers||0;
 return [guide.cost?'Chi phí: '+cityCostText(guide.cost):'',guide.reward?'Thưởng: '+cityCostText(guide.reward)+(vouchers?' · '+fmt(vouchers)+' thẻ nhiệm vụ':''):'',guide.reason||'',guide.pendingStorageClaims?guide.pendingStorageClaims+' thưởng chờ chỗ kho; xem Nhiệm vụ':''].filter(Boolean).join(' · ');
}
function guideQuoteArt(g){
 const task=g.action==='claimD07Task'?D07_CHAPTERS.flatMap(c=>c.tasks).find(t=>t.id===g.data?.questId):null;
 const rows=[];
 if(g.cost)rows.push('<div class="c05-guide-quote"><small>Chi phí</small>'+r3ResourceChips(g.cost)+'</div>');
 if(g.reward){const reward={...g.reward};if(task?.reward?.questVouchers)reward.questVouchers=task.reward.questVouchers;rows.push('<div class="c05-guide-quote"><small>Phần thưởng</small>'+r3ResourceChips(reward)+'</div>');}
 if(g.reason)rows.push('<small class="c05-guide-reason">'+esc(g.reason)+'</small>');
 if(g.pendingStorageClaims)rows.push('<small class="c05-guide-reason">'+esc(g.pendingStorageClaims+' thưởng chờ chỗ kho; xem Nhiệm vụ')+'</small>');
 return rows.join('');
}
function tutorialPanel(state,extra='',navigate=false) {
 const g=newPlayerGuide(state);
 return '<section class="panel tutorial-panel p09-guide" data-guide-blocked="'+Boolean(g.blocked)+'">'+subheading('Chỉ dẫn chính tuyến D07',g.chapterLabel||(g.complete?'Chính tuyến':g.progress+'/'+g.total+' mục tiêu'))+'<div class="panel-body"><div class="p09-guide-art">'+premiumIcon('quests')+'</div><div class="p09-guide-main"><small>HÀNH TRÌNH CHÍNH TUYẾN</small><h3>'+esc(g.title)+'</h3><p>'+esc(g.description)+'</p>'+nativeMeter('Mục tiêu chỉ dẫn',g.chapterProgress??g.progress,g.chapterTotal??g.total,'jade')+'<div class="p09-guide-condition" title="'+esc(g00GuideDetail(g))+'">'+guideQuoteArt(g)+'</div><div class="p09-guide-actions">'+(navigate&&guideQuestObjective(g)?questGo(guideQuestObjective(g)):g00GuideButton(g))+(g.blocked?'<button type="button" data-view="city" class="button ghost small">Về thành trì</button>':'')+'</div>'+extra+'</div></div></section>';
}

function satelliteManagementPanel(state) {
  const satellites=(state.cities||[]).filter(city=>!city.isCapital&&state.world.captures.includes(city.nodeId));

  const cities=[['capital','Kinh đô '+state.profile.name],...satellites.map(c=>[c.id,c.name])],cityName=id=>cities.find(c=>c[0]===id)?.[1]||g03SiteName(state,id);
  const phase=q=>({MOVING:'Đang vận chuyển',RETURNING:'Đang hồi quân',HELD:'Chờ nhập kho',ENGAGED:'Đang giao chiến',STRANDED:'Gián đoạn tuyến',SETTLED:'Hoàn tất'}[q.status]||'Chờ xử lý');
  const active=Object.values(state.d08Runtime?.convoys||{}).filter(q=>q.status!=='SETTLED');
  const convoyRows='<section class="lg16-section"><h3>Đoàn vận tải <small>'+active.length+' đang hoạt động</small></h3>'+(active.map(q=>{
   const unit=TROOPS.find(t=>t.id===q.unitId),art=unit&&battleTroopMaster(unit),target=q.supplyLandId?g03SiteName(state,q.supplyLandId):q.supplyArmyId?'Đạo quân đang tiếp tế':cityName(q.to),eta=q.status==='MOVING'?q.arriveAt:q.status==='RETURNING'?q.returnAt:null;
   const amount=q.kind==='wounded'?fmt((q.wounds||[]).reduce((n,b)=>n+b.count,0))+' thương binh':q.kind==='troops'?fmt(q.count)+' quân dự bị':fmt(q.cargo||0)+' '+(RESOURCE_INFO[q.resource]?.name||'hàng');
   // Direct, owned-city convoys only. Army/land deliveries bind their original rendezvous.
   const direct=q.version===3&&!q.intercepted&&!q.supplyArmyId&&!q.supplyLandId&&!q.recoveryId;
   const homeValid=convoyCityValid(state,q,q.home,'home');
   const destinations=q.status==='RETURNING'?cities.filter(([id])=>id===q.home):cities;
   const redirect=direct&&homeValid&&destinations.length&&['MOVING','RETURNING'].includes(q.status)?'<form class="lg16-redirect" data-form="redirectConvoy"><input type="hidden" name="convoyId" value="'+esc(q.id)+'"><select name="cityId" class="input" aria-label="Thành chuyển tuyến">'+destinations.map(([id,n])=>'<option value="'+esc(id)+'">'+esc(n)+'</option>').join('')+'</select><button type="submit" class="button small">Đổi tuyến / hồi quân</button></form>':q.status==='STRANDED'?'<small class="lg16-empty">Thành gốc không còn hợp lệ. Quân và hàng đang được bảo lưu; chưa thể đổi tuyến.</small>':'';
   return '<article class="lg16-convoy" data-lg16-phase="'+esc(q.status)+'">'+(art?'<img src="'+esc(mapAssetUrl(art))+'" alt="">':premiumIcon('army'))+'<div><b>'+esc(cityName(q.from))+' → '+esc(target)+'</b><small>'+esc(amount)+(q.kind==='troops'?'':' · '+fmt(q.count)+' hộ tống')+'</small><span>'+esc(phase(q))+'</span></div>'+(eta?'<strong data-queue-time="'+eta+'">'+formatDuration(Math.max(0,eta-state.lastTickAt))+'</strong>':'<strong>'+esc(phase(q))+'</strong>')+redirect+'</article>';
  }).join('')||'<p class="lg16-empty">Không có đoàn vận tải đang di chuyển.</p>')+'</section>';
  const fieldCargo=Object.entries(state.d08Runtime?.fieldCargo||{}).filter(([,v])=>v.amount>0&&state.world.territory?.[v.nodeId]?.owned);
  const cityOptions=rows=>rows.map(([id,n])=>'<option value="'+esc(id)+'">'+esc(n)+'</option>').join('');
  const convoyForm=satellites.length||fieldCargo.length?'<form data-form="convoy" class="panel-body lg16-composer"><h3>Lập đoàn vận tải</h3><div class="lg16-fields"><label>Loại chuyến<select name="recoveryId" class="input"><option value="">Vận tải thông thường</option>'+fieldCargo.map(([id,v])=>'<option value="'+esc(id)+'">Thu hồi '+fmt(v.amount)+' '+esc(RESOURCE_INFO[v.resource]?.name||v.resource)+' · '+esc(g03SiteName(state,v.nodeId))+'</option>').join('')+'</select></label><label>Hàng vận chuyển<select name="kind" class="input"><option value="resource">Tài nguyên</option><option value="wounded">Thương binh</option><option value="troops">Quân dự bị</option></select></label><label>Thành xuất phát<select name="fromCity" class="input">'+cityOptions(cities)+'</select></label><label>Thành đích<select name="toCity" class="input">'+cityOptions([...cities.slice(1),cities[0]])+'</select></label><label data-lg16-resource>Tài nguyên<select name="resource" class="input">'+Object.entries(RESOURCE_INFO).map(([id,x])=>'<option value="'+esc(id)+'">'+esc(x.name)+'</option>').join('')+'</select></label><label data-lg16-wounded hidden>Loại thương binh<select name="woundUnit" class="input"><option value="">Chọn loại thương binh</option></select></label><label data-lg16-amount>Số lượng hàng / quân<input name="amount" type="number" min="1" value="100" class="input"></label><label>Quân vận chuyển<select name="troopId" class="input"><option value="">Chọn quân dự bị</option>'+TROOPS.filter(t=>t.mobileSourceId&&(state.army[t.id]>0||satellites.some(c=>c.army?.[t.id]>0))).map(t=>'<option value="'+esc(t.id)+'">'+esc(t.name)+'</option>').join('')+'</select></label><label><span data-lg16-count-label>Số quân hộ tống</span><input name="count" type="number" min="1" value="5" class="input"></label><label>Lương dự phòng<input name="extraRations" type="number" min="0" value="0" class="input"></label><label data-lg16-target>Mục tiêu kho đích %<input name="targetPct" type="number" min="0" max="100" value="50" class="input"></label></div><div class="lg16-origin-stock" data-lg16-stock></div><div class="lg16-quote" data-p03-convoy-quote aria-live="polite">Chọn thành xuất phát và quân vận chuyển.</div><div class="lg16-actions">'+button('planConvoy','Đề xuất lô hàng',false,'button ghost small','type="button"')+button('quoteConvoy','Xem báo giá',false,'button ghost small','type="button"')+'<button type="submit" class="button" disabled>Xuất vận tải</button></div></form>':'';
  const rows=satellites.map(city=>{
    const quote=quoteCityUpgrade(state,city.id),clinic=localClinicQuote(state,city.id);
    const lockedLabel=quote.locked?`Cần Tử Vi Thành cấp ${quote.level}`:quote.maxed?'Đạt cấp tối đa':city05Cost(quote.cost)+'<span class="c05-build-time">'+formatDuration(quote.seconds*1000)+'</span>';
    const contribution=Object.entries(satelliteProduction(city,state)).map(([k,v])=>'<div class="satellite-stock-cell" tabindex="0" data-native-tip="'+esc(RESOURCE_INFO[k].name+' · Hiện có '+fmt(city.resources?.[k]||0)+' / '+fmt(satelliteCapacity(city,k,state))+' · '+(v>=0?'+':'')+fmt(v)+'/giờ')+'" title="'+esc(RESOURCE_INFO[k].name)+'">'+constructionResourceIcon(k)+'<div><b>'+fmt(city.resources?.[k]||0)+'</b><small>/ '+fmt(satelliteCapacity(city,k,state))+'</small></div><small class="satellite-rate '+(v<0?'c05-bad':'c05-good')+'">'+(v>=0?'+':'')+fmt(v)+'/h</small><div class="c05-meter"><i style="width:'+city05StockPct(city.resources?.[k]||0,satelliteCapacity(city,k,state))+'%"></i></div></div>').join('');
    const localRows=[...satelliteBuildingIds.filter(id=>!isRetiredOuterProfile(id)||city.buildings?.[id]>0).map(id=>({id,plot:null,level:city.buildings?.[id]||0})),...Object.entries(city.plots||{}).map(([plot,p])=>({id:p.buildingId,plot,level:p.level})),...satelliteRepeatable.filter(id=>city.buildings?.[id]&&nextSatellitePlot(city)).map(id=>({id,plot:nextSatellitePlot(city),level:0}))];
    const localBuildingRow=({id,plot,level},grouped=false)=>{const q=satelliteBuildingQuote(state,city.id,id,plot),b=BUILDINGS.find(x=>x.id===id);if(!q)return '';return '<div class="setting-row c05-local-building">'+city05Art(id,level)+'<span><b>'+esc(grouped?(level?(plot?'Lô '+plot:'Lô chính')+(isRetiredOuterProfile(id)?' · Bảo lưu':''):'Xây mới'):(b?.name||id))+'</b><small>'+ (!grouped&&plot?'Ô '+esc(plot)+' · ':'')+'Cấp '+level+'</small></span><div>'+(q.maxed?'Tối đa':q.locked?esc(q.unmetRequirements.join(' · ')):city05Cost(q.cost))+'</div>'+button('upgradeSatelliteBuilding',level?'Nâng':'Xây',!q.available||allConstructionQueues(state).filter(({queue})=>queue.cityId===city.id).length>=satelliteQueueCapacity(state,city),'button small','data-city="'+esc(city.id)+'" data-building="'+id+'"'+(plot?' data-plot="'+esc(plot)+'"':''))+'</div>';};
    const localBuildings=localRows.filter(r=>!CITY_OUTER_IDS.includes(outerConstructionFamily(r.id))).map(r=>localBuildingRow(r)).join('')+CITY_OUTER_IDS.map(id=>'<details data-satellite-resource-family="'+id+'"><summary>'+esc(BUILDINGS.find(b=>b.id===id).name)+'</summary>'+localRows.filter(r=>outerConstructionFamily(r.id)===id).map(r=>localBuildingRow(r,true)).join('')+'</details>').join('');
    const localTraining=(city.buildings?.barracks||Object.values(city.plots||{}).some(p=>p.buildingId==='barracks'))?'<form data-form="satelliteTrain"><input type="hidden" name="cityId" value="'+esc(city.id)+'"><select name="troopId" class="input">'+TROOPS.filter(t=>t.mobileSourceId).map(t=>'<option value="'+esc(t.id)+'">'+esc(t.name)+'</option>').join('')+'</select><input name="count" class="input" type="number" min="1" max="500" value="20"><button class="button small">Luyện quân tại thành</button></form>':'';
    const localResearch=city.buildings?.academy?'<form data-form="satelliteResearch"><input type="hidden" name="cityId" value="'+esc(city.id)+'"><select name="techId" class="input">'+TECHNOLOGIES.map(t=>'<option value="'+esc(t.id)+'">'+esc(t.name)+'</option>').join('')+'</select><button class="button small" '+(state.queues.research?'disabled':'')+'>Nghiên cứu tại thành</button><small>Khoa kỹ dùng chung toàn quốc · chi phí trừ kho địa phương</small></form>':'';
    const blueprint=state.d08Runtime?.cityBlueprintCraft?.[city.id],localBlueprint=(city.buildings?.workshop>=5||Object.values(city.plots||{}).some(p=>p.buildingId==='workshop'&&p.level>=5))?'<form data-form="satelliteBlueprint"><input type="hidden" name="cityId" value="'+esc(city.id)+'"><label>Bản Vẽ Xây Dựng · tối đa 3/ngày/thành</label><input name="count" class="input" type="number" min="1" max="3" value="1"><button class="button small" '+(blueprint?.job?'disabled':'')+'>Đặt làm bản vẽ</button><small>'+ (blueprint?.job?'Đang chế tạo · '+formatDuration(Math.max(0,blueprint.job.finishAt-state.lastTickAt)):'Mỗi bản vẽ: 1.200 lương · 800 gỗ · 500 đá · 700 đồng · 400 vàng')+'</small>'+gvsBlueprintProgress(state,blueprint?.job,city.id)+'</form>':'';
    const localJobs=Object.values(city.trainingJobs||{}).map(q=>'<small>'+fmt(q.count)+' quân · '+formatDuration(Math.max(0,q.finishAt-state.lastTickAt))+'</small>').join('');
    const localConstruction=allConstructionQueues(state).filter(({queue})=>queue.cityId===city.id);const constructionControls='<section class="satellite-construction"><b class="satellite-worker-count">'+gvsHammerIcon()+' '+localConstruction.length+'/'+satelliteQueueCapacity(state,city)+'</b><div class="satellite-job-grid">'+(localConstruction.map(row=>constructionJobCard(state,row,state.lastTickAt)).join('')||'<small>Thợ xây rảnh</small>')+'</div></section>';
    const economy='<details class="satellite-economy"><summary>Kinh tế & công trình</summary>'+ '<div class="c05-local-policy"><div>Thuế '+city.taxRate+'% · Lao động '+(city.laborRate??100)+'%</div>'+['tax','labor'].map(kind=>[0,10,20,35,50,100].filter(rate=>kind==='labor'||rate<=50).map(rate=>button('setSatelliteEconomy',(kind==='tax'?'Thuế':'Lao động')+' '+rate+'%',false,'button ghost small','data-city="'+esc(city.id)+'" data-kind="'+kind+'" data-rate="'+rate+'"')).join('')).join('')+'</div>'+p01BudgetPanel(state,city.id)+ '<div class="c05-local-grid">'+localBuildings+'</div><div class="c05-local-services">'+localTraining+localJobs+localResearch+localBlueprint+'</div>'+Object.entries(CAPITAL_ROLES).map(([id,r])=>button('setSatelliteRole',r.name,!cityRoleQuote(state,city,id,state.lastTickAt).available,'button small','data-city="'+esc(city.id)+'" data-policy="'+id+'"')).join('')+'</details>';
    return `<article class="satellite-city-card" data-satellite-city="${esc(city.id)}"><header class="satellite-city-head"><img src="${esc(assetUrl(cityBuildingArtPath('citadel',city.level)))}" alt=""><div><b>${esc(city.name)}</b><small>C.${city.level}/30</small></div><span class="satellite-city-reserve" title="Quân dự bị">${constructionResourceIcon('army')} ${fmt(Object.values(city.army||{}).reduce((n,v)=>n+v,0))}</span><span class="satellite-city-reserve" title="Hồi Xuân Đường">${constructionResourceIcon('heal')} C.${city.clinicLevel||0}</span></header><div class="satellite-stock-grid">${contribution}</div>${constructionControls}<footer class="satellite-city-actions"><div class="c05-upgrade-cost" title="Chi phí nâng thành">${lockedLabel}</div>${button('upgradeSatelliteClinic','Nâng Hồi Xuân Đường',!clinic?.available,'button small',`data-city="${city.id}"`)}${(state.d08Runtime?.satelliteWounds?.[city.id]||[]).filter(b=>b.status==='ADMITTED').map(b=>'<small>'+fmt(b.count)+' đang điều trị · '+formatDuration(Math.max(0,b.finishAt-state.lastTickAt))+button('cancelSatelliteTreatment','Hủy',false,'button ghost small',`data-city="${city.id}" data-batch="${esc(b.id)}"`)+'</small>').join('')}${button('upgradeCity','Nâng thành phụ',allConstructionQueues(state).filter(({queue})=>queue.cityId===city.id).length>=satelliteQueueCapacity(state,city)||quote.maxed||quote.locked||!quote.available,'button small',`data-city="${city.id}"`)}</footer><div class="satellite-city-details"><details class="satellite-governor"><summary>${governorPortrait(state,state.heroes.find(h=>h.id===state.d08Runtime?.governors?.[city.id]))}<span>Thành chủ</span><small>${esc(state.heroes.find(h=>h.id===state.d08Runtime?.governors?.[city.id])?governorHeroName(state.heroes.find(h=>h.id===state.d08Runtime?.governors?.[city.id])):'Chưa bổ nhiệm')}</small></summary>${governorControls(state,city.id)}</details>${economy}</div></article>`;
  }).join('');

  const stations=cities.map(([id,n])=>{const reserve=cityReserve(state,id)||{},wounds=convoyWounds(state,id),admitted=id==='capital'?(state.d08Runtime?.treatment?.batches||[]).filter(b=>b.status==='ADMITTED'):(state.d08Runtime?.satelliteWounds?.[id]||[]).filter(b=>b.status==='ADMITTED');return '<article class="lg16-station"><b>'+premiumIcon('city')+esc(n)+'</b><div>'+nativeFact('Quân dự bị',fmt(Object.values(reserve).reduce((a,b)=>a+b,0)))+nativeFact('Chờ điều trị',fmt(wounds.reduce((a,b)=>a+b.count,0)))+nativeFact('Đang điều trị',fmt(admitted.reduce((a,b)=>a+b.count,0)))+'</div><details><summary>Chi tiết binh chủng</summary>'+Object.entries(reserve).filter(([,v])=>v>0).map(([id,v])=>'<small>'+esc(TROOPS.find(t=>t.id===id)?.name||'Binh chủng')+' · '+fmt(v)+'</small>').join('')+'</details></article>';}).join('');
  // A convoy's delivery number is cumulative; group receipts without mutating the ledger.
  const receiptGroups=new Map();
  (state.d08Runtime?.convoyLog||[]).forEach((q,index)=>{const key=q.id??('legacy:'+index);if(!receiptGroups.has(key))receiptGroups.set(key,[]);receiptGroups.get(key).push(q);});
  const receiptPhase=q=>({HELD:'Chờ nhập kho',RECOVERED:'Đã nhập kho',SETTLED:'Hoàn tất',ESCORT_WON:'Thắng trận hộ tống',ESCORT_LOST:'Thua trận hộ tống',STRANDED:'Gián đoạn tuyến'})[q.status]||'Cập nhật giao nhận';
  const receiptDetail=q=>esc(receiptPhase(q))+(Number.isFinite(q.returned)?' · Hồi quân '+fmt(q.returned):'')+(q.dead?' · Tử trận '+fmt(q.dead):'')+(q.wounded?' · Thương binh '+fmt(q.wounded):'')+(q.stolen?' · Bị cướp '+fmt(q.stolen):'')+(q.fieldCargo?' · Hàng rơi '+fmt(q.fieldCargo):'');
  const logs=[...receiptGroups.values()].slice(0,10).map(group=>{
   const latest=group[0],delivered=group.find(q=>Number.isFinite(q.delivered)),kind=delivered?.kind,unit=kind==='troops'?' quân':kind==='wounded'?' thương binh':RESOURCE_INFO[delivered?.resource]?.name?' '+RESOURCE_INFO[delivered.resource].name:'';
   return '<div class="lg16-receipt"><b>'+esc(cityName(latest.from))+' → '+esc(cityName(latest.to))+'</b><span>'+esc(receiptPhase(latest))+(delivered?' · Đã giao '+fmt(delivered.delivered)+esc(unit):'')+'</span>'+(group.length>1?'<details><summary>Diễn biến chuyến vận tải · '+group.length+'</summary>'+group.map(q=>'<small style="display:block;padding:3px 0">'+receiptDetail(q)+'</small>').join('')+'</details>':'<small>'+receiptDetail(latest)+'</small>')+'</div>';
  }).join('');
  return '<section class="panel satellite-management-panel lg16-workspace">'+subheading('Quản lý thành phụ',namedCityCount(state)+' / '+namedCityCap(state)+' thành phụ')+'<div class="panel-body"><section class="lg16-section"><h3>Quân dự bị và điều trị theo thành</h3><div class="lg16-stations">'+stations+'</div></section><div class="satellite-city-grid">'+(rows||'<div class="empty-state"><strong>Chưa có thành phụ</strong>Chiếm danh thành để mở nguồn lực.</div>')+'</div>'+convoyForm+convoyRows+'<details class="lg16-section"><summary>Lịch sử giao nhận</summary>'+(logs||'<p>Chưa có chuyến giao nhận.</p>')+'</details></div></section>';

}

export const CITY_OUTER_IDS=OUTER_BUILD_FAMILIES;
export const CITY_R9_LAYOUT=Object.freeze({"citadel":[720,194,290,179,140,"mobile-source/assets/map-ng/thanh/map005.webp"],"wall":[720,710,156,90,72,"mobile-source/flash/city/RES_DAK_IMAGE.png"],"government":[270,168,138,95,70,"mobile-source/flash/city/RES_GOVERNMENT_IMAGE.png"],"academy":[445,168,138,95,70,"mobile-source/flash/city/RES_SCHOOL_IMAGE.png"],"altar":[995,168,138,95,70,"mobile-source/flash/city/RES_CALLHERO_IMAGE.png"],"manor":[1170,168,138,95,70,"mobile-source/flash/city/RES_DAK_IMAGE.png"],"hostel":[230,293,138,95,70,"mobile-source/flash/city/RES_HOSTEL_IMAGE.png"],"embassy":[405,293,138,95,70,"mobile-source/flash/city/RES_HONGLUTEMPLE_IMAGE.png"],"clinic":[1035,293,138,95,70,"mobile-source/flash/city/RES_HOSPITAL_IMAGE.png"],"housing":[1210,293,138,95,70,"mobile-source/flash/city/RES_HOUSE_IMAGE.png"],"market":[230,407,138,95,70,"mobile-source/flash/city/RES_FSMARKET_IMAGE.png"],"granary":[405,407,138,95,70,"mobile-source/flash/city/RES_FSMARKET_IMAGE.png"],"storehouse":[1035,407,138,95,70,"mobile-source/flash/city/RES_HOUSE_IMAGE.png"],"caravan":[1210,407,138,95,70,"mobile-source/flash/city/RES_HORSESTALL_IMAGE.png"],"foundry":[230,521,138,95,70,"mobile-source/flash/city/RES_IRONSMITH_IMAGE.png"],"barracks":[570,521,138,95,70,"mobile-source/flash/city/RES_BARBACK_IMAGE.png"],"training":[870,521,138,95,70,"mobile-source/flash/city/RES_GYMKHANA_IMAGE.png"],"workshop":[1210,521,138,95,70,"mobile-source/flash/city/RES_ARTISANWORKSHOP_IMAGE.png"],"watch":[230,635,138,95,70,"mobile-source/flash/city/RES_WARFLAMESTAGE_IMAGE.png"],"skirmisher":[570,635,138,95,70,"mobile-source/flash/city/RES_SkirmisherBarrack_IMAGE.png"],"stable":[870,635,138,95,70,"mobile-source/flash/city/RES_HORSESTALL_IMAGE.png"],"lumber":[230,195,153,94,72,"mobile-source/flash/city/RES_LUMBERYARD_IMAGE.png"],"grove":[230,320,153,94,72,"mobile-source/flash/city/RES_LUMBERYARD_IMAGE.png"],"quarry":[1210,195,153,94,72,"mobile-source/flash/city/RES_QUARRY_IMAGE.png"],"mine":[1210,320,153,94,72,"mobile-source/flash/city/RES_IRONOREFIELD_IMAGE.png"],"farm":[720,570,153,94,72,"mobile-source/flash/city/RES_CROPLAND_IMAGE.png"],"foundryfield":[1210,570,153,94,72,"mobile-source/flash/city/RES_IRONSMITH_IMAGE.png"]});
export const CITY_EXTRA_LAYOUT=Object.freeze({"i1":[570,293,138,95,70],"i2":[870,293,138,95,70],"i3":[570,407,138,95,70],"i4":[870,407,138,95,70],"i5":[405,521,138,95,70],"i6":[1035,521,138,95,70],"i7":[405,635,138,95,70],"i8":[1035,635,138,95,70],"i9":[1210,635,138,95,70],"o1":[550,570,153,94,72],"o2":[390,320,153,94,72],"o3":[1050,320,153,94,72],"o4":[390,195,153,94,72],"o5":[550,195,153,94,72],"o6":[720,195,153,94,72],"o7":[890,195,153,94,72],"o8":[1050,195,153,94,72],"o9":[550,320,153,94,72],"o10":[720,320,153,94,72],"o11":[890,320,153,94,72],"o12":[230,445,153,94,72],"o13":[390,445,153,94,72],"o14":[550,445,153,94,72],"o15":[720,445,153,94,72],"o16":[890,445,153,94,72],"o17":[1050,445,153,94,72],"o18":[1210,445,153,94,72],"o19":[230,570,153,94,72],"o20":[390,570,153,94,72],"o21":[890,570,153,94,72],"o22":[1050,570,153,94,72],"o23":[230,695,153,94,72],"o24":[390,695,153,94,72],"o25":[550,695,153,94,72],"o26":[720,695,153,94,72],"o27":[890,695,153,94,72],"o28":[1050,695,153,94,72],"o29":[1210,695,153,94,72],"o30":[390,78,153,94,72],"o31":[1050,78,153,94,72]});
// P01: presentation anchors on the current 1440 x 760 terrain paintings.
 // Plot identity, ownership, unlock order and Save v4 are unchanged.
// R4 artwork coordinates: two wings around the central imperial avenue. No IDs or unlock rules changed.
const P01_INNER_ANCHORS=Object.freeze({"citadel":[720,214,206,168],"wall":[720,695,167,126],"b-government":[208,223,148,108],"b-academy":[376,223,148,108],"b-hostel":[544,223,148,108],"b-altar":[896,223,148,108],"b-manor":[1064,223,148,108],"b-embassy":[1232,223,148,108],"b-market":[142,366,126,108],"b-granary":[277,366,126,108],"b-foundry":[412,366,126,108],"i1":[547,366,126,108],"i2":[893,366,126,108],"b-clinic":[1028,366,126,108],"b-housing":[1163,366,126,108],"b-storehouse":[1298,366,126,108],"b-watch":[142,509,126,108],"b-barracks":[277,509,126,108],"i3":[412,509,126,108],"i5":[547,509,126,108],"i4":[893,509,126,108],"b-caravan":[1028,509,126,108],"b-training":[1163,509,126,108],"b-workshop":[1298,509,126,108],"i7":[208,652,148,108],"i9":[376,652,148,108],"b-skirmisher":[544,652,148,108],"i8":[896,652,148,108],"i6":[1064,652,148,108],"b-stable":[1232,652,148,108]});
// R4 exterior: five connected agricultural/industrial terraces and two upper sites.
const P01_OUTER_ANCHORS=Object.freeze({"b-lumber":[180,221,147,96],"b-quarry":[360,221,147,96],"b-farm":[540,221,147,96],"b-grove":[720,221,147,96],"b-mine":[900,221,147,96],"b-foundryfield":[1080,221,147,96],"o4":[1260,221,147,96],"o5":[116,336,136,96],"o6":[289,336,136,96],"o7":[461,336,136,96],"o8":[634,336,136,96],"o2":[806,336,136,96],"o9":[979,336,136,96],"o10":[1151,336,136,96],"o11":[1324,336,136,96],"o31":[180,451,147,96],"o12":[360,451,147,96],"o13":[540,451,147,96],"o1":[720,451,147,96],"o3":[900,451,147,96],"o16":[1080,451,147,96],"o17":[1260,451,147,96],"o19":[116,566,136,96],"o20":[289,566,136,96],"o14":[461,566,136,96],"o15":[634,566,136,96],"o21":[806,566,136,96],"o22":[979,566,136,96],"o23":[1151,566,136,96],"o24":[1324,566,136,96],"o25":[180,681,147,96],"o26":[360,681,147,96],"o27":[540,681,147,96],"o28":[720,681,147,96],"o29":[900,681,147,96],"o30":[1080,681,147,96],"o18":[1260,681,147,96]});
// Page II has independent plot IDs; reuse the existing approved terrain art.
// Exact 28 pad anchors measured on the separate 1440 x 760 district painting.
const P01_SECOND_INNER_LAYOUT=Object.freeze({"i10":[236,198,136,98],"i11":[400,198,136,98],"i12":[564,198,136,98],"i13":[728,198,136,98],"i14":[892,198,136,98],"i15":[1054,198,136,98],"i16":[1218,198,136,98],"i17":[203,343,144,104],"i18":[378,343,144,104],"i19":[555,343,144,104],"i20":[728,343,144,104],"i21":[904,343,144,104],"i22":[1082,343,144,104],"i23":[1257,343,144,104],"i24":[161,508,152,109],"i25":[356,508,152,109],"i26":[545,508,152,109],"i27":[734,508,152,109],"i28":[921,508,152,109],"i29":[1111,508,152,109],"i30":[1302,508,152,109],"i31":[142,680,157,112],"i32":[329,680,157,112],"i33":[532,680,157,112],"i34":[735,680,157,112],"i35":[938,680,157,112],"i36":[1141,680,157,112],"i37":[1348,680,157,112]});
function cityDisplayLot(id,zone,fallback){
  if(zone==='inner'&&globalThis.__DACKY_GOLDEN__?.plan.anchors[id])return globalThis.__DACKY_GOLDEN__.plan.anchors[id];
  const row=(zone==='outer'?P01_OUTER_ANCHORS:cityInnerPage(id)===2?P01_SECOND_INNER_LAYOUT:P01_INNER_ANCHORS)[id];
  if(!row)return fallback;
  const [x,y,w,h]=row;
  const base=Math.round((zone==='outer'?104:100)+y*.055);
  return [x,y,w||base,h||Math.round(base*.67)];
}
// Reuse canonical item source bindings and existing HUD resource icons, including in modal DOM.
export function constructionItemIcon(itemId){const item=ITEMS.find(i=>i.id===itemId);return itemArt(item,'construction-item-icon');}
export function constructionResourceIcon(key){return '<img class="construction-resource-icon" src="'+esc(assetUrl(sharedRasterPath(key)||premiumIconPath(key)))+'" alt="" decoding="async">';}
const constructionActionIcon=kind=>'<svg class="construction-action-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+({finish:'<path d="m13 2-8 12h6l-1 8 9-12h-6z"/>',speed:'<path d="m4 6 7 6-7 6m9-12 7 6-7 6"/>',cancel:'<path d="m6 6 12 12M18 6 6 18"/>'}[kind]||'')+'</svg>';
function constructionJobCard(state,{key,queue:q},now){
 const tag='data-queue-key="'+esc(key)+'" data-queue-start="'+q.startAt+'"';
 const speed=constructionSpeedQuote(state,key,q.startAt,now);
 const name=BUILDINGS.find(b=>b.id===(q.buildingId||q.satelliteBuilding))?.name||(q.satelliteClinic?'Hồi Xuân Đường':'Nâng thành phụ');
 const site=q.plotId||q.primarySite||q.satellitePlot;
 const title=esc(name)+' · C.'+q.level+(site?' · '+esc(String(site).toUpperCase()):'');
 const artId=q.buildingId||q.satelliteBuilding||(q.satelliteClinic?'clinic':'citadel');
 const identity='<img class="construction-building-icon" src="'+esc(assetUrl(cityBuildingArtPath(artId,q.level)))+'" alt=""><span>'+title+'</span>';
 const locate=q.cityId?'<b class="construction-job-identity" title="'+title+'">'+identity+'</b>':q.plotId||q.primarySite?button('cityPlotSelect',identity,false,'button small construction-job-identity','data-plot="'+esc(q.plotId||q.primarySite)+'" title="'+title+'"'):button('cityLocate',identity,false,'button small construction-job-identity','data-building="'+esc(q.buildingId)+'" title="'+title+'"');
 const cancellation=constructionCancelQuote(state,key,q.startAt,now);
 const preview=cancellation.refund?Object.entries(cancellation.refund).filter(([,v])=>v>0).map(([k,v])=>fmt(v)+' '+(RESOURCE_INFO[k]?.short||k)).join(' · '):'';
 const action=(name,label,icon,disabled,reason,extra='')=>button(name,constructionActionIcon(icon),disabled,'button small construction-icon-button construction-'+icon,tag+' aria-label="'+esc(label)+'" title="'+esc(label+(reason?' · '+reason:''))+'" '+extra);
 return '<article class="city-queue-job" data-construction-job="'+esc(key)+'">'+locate+'<span data-queue-time="'+q.finishAt+'">'+esc(formatDuration(Math.max(0,q.finishAt-now)))+'</span>'+cityQueueProgress(q,now)+'<div class="city-queue-actions">'+action('finishConstruction','Hoàn thành ngay','finish',!speed.canFinish,speed.canFinish?'Tự chọn vật phẩm từ thấp đến cao':'Không đủ vật phẩm')+action('speedConstruction','Tăng tốc','speed',!speed.available,'Chọn vật phẩm')+action('cancelConstruction','Hủy','cancel',!cancellation.available,cancellation.reason||('Hoàn trả: '+(preview||'0')),'data-refund="'+esc(preview||'0')+'"')+'</div></article>';
}
function cityQueueProgress(q,now){
  if(!q)return '';
  const end=Number(q.finishAt)||now,start=q.originalDurationMs?end-q.originalDurationMs:Number(q.startAt)||now;
  const pct=Math.max(0,Math.min(100,(now-start)/Math.max(1,end-start)*100));
  return '<span class="p01-build-progress" data-p01-start="'+start+'" data-p01-end="'+end+'" style="--p01-progress:'+pct.toFixed(1)+'%" aria-hidden="true"></span>';
}
const P01_BUILDING_DESTINATION=Object.freeze({
  citadel:['manage','queue','Hàng đợi xây dựng'],
  government:['manage','governor','Thành chủ · Thuế và lao động'],
  housing:['manage','production','Dân số và sản xuất'],
  granary:['manage','production','Quản lý lương thực'],
  storehouse:['manage','production','Quản lý tài nguyên'],
  lumber:['manage','production','Sản lượng gỗ'],
  grove:['manage','production','Sản lượng gỗ'],
  farm:['manage','production','Sản lượng lương'],
  quarry:['manage','production','Sản lượng đá'],
  mine:['manage','production','Sản lượng đá'],
  foundryfield:['manage','production','Sản lượng đồng'],
  academy:['tech','','Nghiên cứu khoa kỹ'],
  altar:['heroes','recruit','Chiêu mộ thần tiên'],
  hostel:['heroes','recruit','Khách chiêu mộ'],
  manor:['heroes','','Hồ sơ thần tiên'],
  barracks:['army','train','Huấn luyện binh chủng'],
  training:['army','train','Luyện quân'],
  clinic:['army','roster','Quân dự bị và thương binh'],
  stable:['army','catalog','Xem binh chủng'],
  skirmisher:['world','','Trinh sát thiên hạ'],
  watch:['world','','Xem thiên hạ'],
  wall:['world','','Bản đồ phòng thủ'],
  embassy:['world','','Quan hệ thế lực'],
  market:['market','','Giao thương'],
  caravan:['manage','satellites','Quản lý thành phụ và vận tải'],
  foundry:['inventory','forge','Rèn và cường hóa'],
  workshop:['inventory','merchant','Đặt chế tạo bản vẽ']
});
function cityBuildingShortcut(id,level){
  const dest=P01_BUILDING_DESTINATION[id];
  if(!dest||!level)return '';
  const [view,tab,label]=dest;
  return button('cityUseBuilding',esc(label),false,'button art07-shortcut p01-use-building','data-city-view="'+view+'" data-city-tab="'+tab+'"'+(id==='workshop'?' data-city-item-query="4906"':''));
}
// GOVERNOR UX R1: direct appointment from portrait cards; no new state or rules.
function governorReadyBuilding(state,cityId){
 const city=state.cities.find(c=>c.id===cityId);
 return !!city&&quoteGovernorAppointment(state,cityId).available;
}
function governorVacantIcon(){return '<img class="governor-vacant-raster" src="'+esc(assetUrl(cityBuildingArtPath('government',1)))+'" alt="" title="Chưa bổ nhiệm Thành chủ" decoding="async">';}
function governorPortrait(state,hero,kind='avatar'){
 const d=hero&&HEROES.find(x=>x.id===hero.id);
 return d?premiumHeroImage(d,kind,'governor-portrait',d.name):governorVacantIcon();
}
function governorHeroName(hero){return HEROES.find(d=>d.id===hero?.id)?.name||hero?.id||'Trống';}
function governorPotential(hero){return Math.min(15,Math.floor(governorItemPoints(hero)/20));}
function governorImpactRows(q,compareVacant=false){
 if(!q)return '';const before=compareVacant?q.vacant:q.before,after=q.after,rows=Object.entries({food:'Lương thực',timber:'Gỗ',stone:'Đá',iron:'Đồng',gold:'Vàng tổng',jade:'Linh ngọc',tax:'Trong đó: thuế vàng',population:'Tăng dân'}).map(([k,n])=>[k,n,before.rates[k],after.rates[k],'/giờ']);
 for(const [k,n] of Object.entries({construction:'Tốc độ xây dựng',research:'Tốc độ nghiên cứu',training:'Tốc độ luyện quân'}))rows.push([k,n,before.speeds[k]*100,after.speeds[k]*100,'%']);
 return '<table class="g04-flow-table" data-governor-impact><thead><tr><th>Chỉ số</th><th>Trước</th><th>Sau</th><th>Chênh lệch</th></tr></thead><tbody>'+rows.map(([k,n,b,a,u])=>'<tr data-governor-metric="'+k+'"><th>'+esc(n)+' '+u+'</th><td>'+g04Rate(b)+'</td><td>'+g04Rate(a)+'</td><td class="'+(a>b?'c05-good':a<b?'c05-bad':'')+'">'+g04Signed(a-b)+'</td></tr>').join('')+'</tbody></table><small>Thu/giờ trước duy trì; thuế nằm trong vàng tổng. Tốc độ chỉ áp dụng lệnh mới; hàng chờ đã trả phí không đổi. Kho và sức chứa dân giữ nguyên. Thủ thành: xem điều kiện và quân đồn trú thực tế ở mục chỉ huy phòng ngự.</small>';
}
function governorScoreBreakdown(p){
 if(!p)return '<small>Chưa có hồ sơ GOV-R3; chỉ nội chính bộ trang bị hợp lệ.</small>';
 return '<small>Quản trị '+fmt(p.G)+' = '+fmt(p.G0)+' cơ bản + '+fmt(Math.min(300,p.E))+' trang bị · hiệu suất '+g04Rate(p.q*100)+'%</small><small>Nền '+p.points.base+' · Cấp '+p.points.level+' · Phẩm '+p.points.grade+' · Căn cốt '+p.points.root+' · Phi thăng '+p.points.ascension+' · Trùng sinh '+p.points.rebirth+' · Phong thần '+p.points.divine+'</small>';
}
function governorSpecialtyLabel(p){if(!p)return 'Chỉ thuế và tăng dân (chưa có dữ liệu chuyên môn hoặc chưa đủ điều kiện)';const name=GOVERNOR_MODES[p.mode],key={agriculture:'food',industry:'timber',trade:'gold'}[p.mode];if(key)return name+' · +'+fmt(governorIndustryBonus(p,key)*100)+'% sản lượng';if(p.mode==='internal')return name+' · xây +'+fmt(25*p.q*p.affinity)+'% · nghiên cứu +'+fmt(15*p.q*p.affinity)+'%';if(p.mode==='military')return name+' · luyện quân +'+fmt(25*p.q*p.affinity)+'%';return name+' · phòng ngự tối đa theo hồ sơ +'+g04Rate(15*p.q*p.affinity)+' điểm % khi trực tiếp chỉ huy thủ quân hợp lệ';}
function governorBlockReason(state,hero,cityId){
 if(governorCity(state,hero.id))return 'Đang quản thành';
 if(heroCultivating(state,hero.id))return 'Đang tu luyện';
 if(g03Busy(state,hero.id)||state.queues.march?.commanderIds?.includes(hero.id))return 'Đang xuất chinh';
 if(g03Station(state,hero.id)!==cityId)return 'Ở thành khác';
 if(Object.values(hero.sourceSquad||{}).some(n=>n>0))return 'Đang phối binh';
 if(hero.assigned)return 'Đang ưu tiên xuất chiến';
 return quoteGovernorAppointment(state,cityId,hero.id).reason||'Chưa đủ điều kiện';
}
function governorQuickButton(state,imperial=false){
 const h=state.heroes.find(x=>x.id===state.d08Runtime?.governors?.capital),ready=governorReadyBuilding(state,'capital');
 const action=ready?'cityUseBuilding':'cityLocate',attrs=ready?'data-city-view="manage" data-city-tab="governor"':'data-building="government"',displayName=h?governorHeroName(h):ready?'Bổ nhiệm':'Mở Phủ Quan';
 return '<button type="button" class="button small governor-quick" data-governor-quick data-action="'+action+'" '+attrs+' title="'+esc('Thành chủ · '+displayName)+'" aria-label="'+esc((ready?'Mở bổ nhiệm Thành chủ':'Xây Phủ Quan để mở Thành chủ')+' · '+displayName)+'">'+(h?governorPortrait(state,h):imperial?'<img alt="" src="'+esc(citySceneBuildingArt('government',1,'golden'))+'">':governorVacantIcon())+'<span><b>Thành chủ</b><small>'+esc(displayName)+'</small></span></button>';
}
function governorHeroAction(state,hero){
 const cityId=g03Station(state,hero.id),city=state.cities.find(c=>c.id===cityId&&(c.isCapital||state.world.captures.includes(c.nodeId))),current=governorCity(state,hero.id);
 if(current)return button('assignGovernor','Thôi chức Thành chủ',false,'button ghost small governor-hero-action','data-city="'+esc(current)+'"');
 if(!city||!quoteGovernorAppointment(state,cityId,hero.id).available)return '';
 const active=state.d08Runtime?.governors?.[cityId];
 return button('assignGovernor',active?'Thay Thành chủ':'Làm Thành chủ',false,'button small governor-hero-action','data-city="'+esc(cityId)+'" data-hero="'+esc(hero.id)+'" title="'+esc(city.name+' · Thuế và tăng dân +'+governorPotential(hero)+'%')+'"');
}
function governorModeChoices(state,cityId,h){
 const p=governorProfile(h);if(!p)return '';
 const attrs='data-city="'+esc(cityId)+'" data-hero="'+esc(h.id)+'"';
 return '<details class="governor-mode-options" data-governor-mode-options="'+esc(h.id)+'"><summary>Chọn chuyên môn khi bổ nhiệm (6 lựa chọn)</summary><small>Chỉ một chuyên môn. Muốn đổi sau bổ nhiệm, miễn nhiệm rồi bổ nhiệm lại; không thay đổi hàng đợi đã trả phí.</small>'+Object.keys(GOVERNOR_MODES).map(mode=>{
 const m=governorProfile(h,mode),q=quoteGovernorImpact(state,cityId,h.id,mode);
 return '<details data-governor-mode="'+mode+'"><summary>'+esc(governorSpecialtyLabel(m))+' · tương thích '+g04Rate(m.affinity*100)+'%'+(p.mode===mode?' · Chính':'')+'</summary>'+governorImpactRows(q)+button('assignGovernor','Bổ nhiệm · '+GOVERNOR_MODES[mode],!q,'button small',attrs+' data-mode="'+mode+'" data-governor-mode-appoint="'+mode+'"')+'</details>';
 }).join('')+'</details>';
}
function governorControls(state,cityId){
 const city=state.cities.find(c=>c.id===cityId),built=governorReadyBuilding(state,cityId),current=state.d08Runtime?.governors?.[cityId],hero=state.heroes.find(h=>h.id===current);
 const candidates=state.heroes.filter(h=>quoteGovernorAppointment(state,cityId,h.id).available).sort((a,b)=>(governorProfile(b)?.G||0)-(governorProfile(a)?.G||0)||governorPotential(b)-governorPotential(a)||b.level-a.level);
 const attrs='data-city="'+esc(cityId)+'"',rate=fmt(governorBonus(state,cityId)*100),gp=activeGovernorProfile(state,cityId),preview=governorProfile(hero),specialty=gp?governorSpecialtyLabel(gp):preview?(state.lastTickAt<GOV_R3_EFFECTIVE_AT?'Chưa đến mốc hiệu lực GOV-R3 · ':'Chưa áp dụng · điều kiện thành chủ chưa đạt · ')+governorSpecialtyLabel(preview):governorSpecialtyLabel(null);
 const mismatch=hero&&g03Station(state,hero.id)!==cityId?'<small class="muted">Bổ nhiệm cũ: thần tiên hiện ở thành khác. Giữ nguyên hồ sơ và quyền hiện tại; miễn nhiệm hoặc điều về đúng thành trước khi bổ nhiệm lại.</small>':'';
 const active='<div class="governor-active" data-governor-active="'+esc(hero?.id||'')+'"><div class="governor-active-art">'+governorPortrait(state,hero,'full')+'</div><div class="governor-active-facts"><small>'+esc(city?.name||cityId)+'</small><strong>'+esc(hero?governorHeroName(hero):'Chưa có Thành chủ')+'</strong>'+(hero?'<span>Cấp '+fmt(hero.level)+' · Nội chính +'+fmt(governorItemPoints(hero))+'</span><span>'+esc(specialty)+'</span>':'<span>Chọn thần tiên bên dưới</span>')+'<div class="governor-benefit"><span tabindex="0" data-native-tip="Mức tăng thuế từ Thành chủ đang được áp dụng.">Thuế <b>+'+rate+'%</b></span><span tabindex="0" data-native-tip="Mức tăng dân số từ Thành chủ đang được áp dụng.">Tăng dân <b>+'+rate+'%</b></span></div></div>'+(hero?button('assignGovernor','Miễn nhiệm',false,'button ghost small governor-dismiss',attrs+' data-governor-dismiss="1"'):'')+'</div>';
 const impacts=new Map(candidates.map(h=>[h.id,quoteGovernorImpact(state,cityId,h.id)]));
 const rankMetrics={agriculture:q=>q.after.rates.food-q.vacant.rates.food,industry:q=>['timber','stone','iron'].reduce((n,k)=>n+q.after.rates[k]-q.vacant.rates[k],0),trade:q=>q.after.rates.gold-q.vacant.rates.gold,internal:q=>q.after.speeds.construction+q.after.speeds.research,military:q=>q.after.speeds.training};
 const recommended=new Set(Object.entries(rankMetrics).flatMap(([mode,score])=>{const eligible=candidates.filter(h=>governorProfile(h)?.mode===mode&&impacts.get(h.id));eligible.sort((a,b)=>score(impacts.get(b.id))-score(impacts.get(a.id)));return eligible.length?[eligible[0].id]:[];}));
 const cards=candidates.map(h=>'<article class="governor-candidate-card" data-governor-card="'+esc(h.id)+'"><div class="governor-candidate-art">'+governorPortrait(state,h)+'<span>C.'+fmt(h.level)+'</span></div><div class="governor-candidate-info"><b>'+esc(governorHeroName(h))+'</b><small>'+esc('Dự kiến · '+governorSpecialtyLabel(governorProfile(h)))+'</small><strong>Quản trị '+fmt(governorProfile(h)?.G||0)+'</strong>'+(recommended.has(h.id)?'<small class="c05-good">Đề cử theo chuyên môn</small>':'')+'</div>'+button('assignGovernor',hero?'Thay':'Bổ nhiệm',false,'button small governor-appoint',attrs+' data-hero="'+esc(h.id)+'" data-governor-appoint="1" aria-label="Bổ nhiệm '+esc(governorHeroName(h))+'"')+'<details style="grid-column:1/-1"><summary>So sánh trước / sau</summary>'+governorScoreBreakdown(governorProfile(h))+governorImpactRows(impacts.get(h.id))+'</details>'+governorModeChoices(state,cityId,h)+'</article>').join('');
 const unavailable=state.heroes.filter(h=>h.id!==current&&!quoteGovernorAppointment(state,cityId,h.id).available);
 const blocked=unavailable.length?'<details class="governor-blocked"><summary>Chưa sẵn sàng · '+unavailable.length+'</summary><div class="governor-blocked-list">'+unavailable.map(h=>'<div class="governor-blocked-row"><span>'+esc(governorHeroName(h))+'</span><small>'+esc(governorBlockReason(state,h,cityId))+'</small>'+button('opsGoto','Xem',false,'button ghost small','data-target="heroes" data-hero="'+esc(h.id)+'" data-hero-tab="'+(heroCultivating(state,h.id)?'growth':'formation')+'"')+'</div>').join('')+'</div></details>':'';
 const dq=quoteGovernorDefense(state,cityId),rq=quoteDefenseRoster(state,cityId),saved=state.d08Runtime?.governorDefense?.[cityId]?.groups||[],draft=saved.length?saved:(dq.armed&&dq.available?[{heroId:dq.heroId,unitId:dq.unitId,count:dq.count}]:[]),opts=(rows,value,label)=>'<option value="">—</option>'+rows.map(x=>'<option value="'+esc(x.id)+'"'+(x.id===value?' selected':'')+'>'+esc(label(x))+'</option>').join('');
 const rosterRows=Array.from({length:rq.slots},(_,i)=>{const g=draft[i]||{};return '<div class="setting-row" data-defense-slot="'+i+'"><span>Đạo '+(i+1)+'</span><select class="input" data-defense-hero aria-label="Chỉ huy đạo '+(i+1)+'">'+opts(rq.candidates.map(c=>({...c,id:c.heroId})),g.heroId,c=>governorHeroName({id:c.id})+' · H '+fmt(c.H)+(c.id===rq.heroId?' · Thành chủ':''))+'</select><select class="input" data-defense-unit aria-label="Binh chủng đạo '+(i+1)+'">'+opts(rq.troops,g.unitId,t=>(TROOPS.find(x=>x.id===t.id)?.name||t.id)+' · '+fmt(t.count)+' quân')+'</select><input class="input" type="number" min="1" step="1" data-defense-count aria-label="Quân số đạo '+(i+1)+'" value="'+esc(g.count||'')+'"></div>';}).join('');
 const activeRows=rq.available&&rq.armed?rq.rows.map(g=>'<div class="setting-row" data-defense-active="'+esc(g.heroId)+'"><span><b>'+esc(governorHeroName({id:g.heroId}))+'</b><small>'+esc(TROOPS.find(t=>t.id===g.unitId)?.name||g.unitId)+' · '+fmt(g.count)+' quân · '+fmt(g.weight)+' / '+fmt(g.H)+' thống suất</small><small>HP '+fmt(g.commander.vitality)+' · MP '+fmt(g.commander.mana)+' · thủ +'+g04Rate(g.guard*100)+' điểm %</small><small>Pháp bảo: '+esc(g.commander.equippedArtifactIds.map(id=>ITEMS.find(i=>i.type==='pháp bảo'&&String(i.mobileSourceId)===id)?.name||id).join(', ')||'Không')+'</small></span></div>').join(''):'';
 const defense='<section class="target-card" data-governor-defense="'+esc(cityId)+'"><h4>Chỉ huy thủ thành</h4><small>'+esc(saved.length?(rq.available&&rq.armed?'Đội hình đang hiệu lực':rq.reason):dq.available?(dq.armed?'Đã bật một đạo Thành chủ':'Chưa bật chỉ huy'):dq.reason)+'</small><div class="setting-row"><span>Đồn trú / sức chứa</span><b>'+fmt(rq.weight)+' / '+fmt(rq.cap)+' điểm</b></div><small>Quân dự bị '+fmt(Object.values(rq.reserve).reduce((n,v)=>n+v,0))+' · Thương binh '+fmt(rq.wounded)+' · '+rq.slots+' vị trí chỉ huy</small>'+activeRows+(rq.owned&&rq.candidates.length&&rq.troops.length?'<details data-defense-editor><summary>Phân bổ đội thủ thành</summary><small>Mỗi đạo một binh chủng. Phân bổ toàn bộ quân đồn trú; tăng viện cần xác nhận lại đội hình.</small>'+rosterRows+button('setDefenseRoster','Xác nhận đội thủ thành',false,'button small',attrs)+'</details>':'')+((dq.armed||saved.length)?button('setGovernorDefense','Tắt chỉ huy',false,'button ghost small',attrs+' data-enabled="false"'):button('setGovernorDefense','Bật một đạo Thành chủ',!dq.available,'button small',attrs+' data-enabled="true"'))+'<small>Tường thành chưa kích hoạt. Nếu chỉ huy hoặc quân số không còn hợp lệ, dùng thủ quân thường.</small></section>';
 const body=!built?'<div class="governor-locked">'+governorVacantIcon()+'<span>Cần Phủ Quan cấp 1</span>'+(cityId==='capital'?button('cityLocate','Mở Phủ Quan',false,'button small','data-building="government"'):'')+'</div>':('<div class="governor-pick-heading"><b>'+(hero?'Thay Thành chủ':'Chọn Thành chủ')+'</b><span>'+candidates.length+' sẵn sàng</span></div>'+(cards?'<div class="governor-candidate-grid">'+cards+'</div>':'<div class="governor-empty">Chưa có thần tiên rảnh tại thành.</div>')+blocked);
 return '<section class="target-card governor-card governor-ux-r1" data-governor-city="'+esc(cityId)+'"><h4>Thành chủ</h4>'+active+mismatch+(hero?'<details data-governor-active-impact><summary>Hiệu quả so với không bổ nhiệm</summary>'+governorScoreBreakdown(gp)+governorImpactRows(quoteGovernorImpact(state,cityId,hero.id),true)+'</details>':'')+body+defense+'<details class="governor-rules"><summary>Cách tính nội chính</summary><small>GOV-R3: chọn một chuyên môn lúc bổ nhiệm (mặc định chuyên môn chính); đổi bằng miễn nhiệm và bổ nhiệm lại; sản xuất đúng chuyên môn tối đa +10.000%, ngoài chuyên môn +10%. Kho và dân số vẫn giới hạn. Thuế/tăng dân từ trang bị giữ tối đa +15%. Chỉ tác động thành đang quản lý, không có quân thủ thành tự động. Thần tiên phải ở đúng thành, không phối binh, tu luyện, xuất chinh hay giữ chức khác.</small></details></section>';
}
// Group 05 presentation only. Keep all engine quotes, actions and source item IDs.
function city05Duration(ms){const n=Math.max(0,Math.ceil(ms/1000));if(n<86400)return formatDuration(ms);return Math.floor(n/86400)+' ngày '+Math.floor(n%86400/3600)+' giờ '+Math.floor(n%3600/60)+' phút';}
function city05Cost(cost){return '<span class="c05-cost">'+(Object.entries(cost||{}).filter(([,v])=>v>0).map(([k,v])=>'<span title="'+esc(RESOURCE_INFO[k]?.name||k)+'">'+constructionResourceIcon(k)+'<b>'+fmt(v)+'</b></span>').join('')||'<small>Miễn phí</small>')+'</span>';}
function city05Art(id,level=1,cls='c05-building-art'){return '<img class="'+cls+'" src="'+esc(assetUrl(cityBuildingArtPath(id,Math.max(1,level))))+'" alt="">';}
function city05SpellItem(id){return ITEMS.find(i=>i.type==='vật phẩm'&&String(i.mobileSourceId)===String(id)&&i.fieldProvenance?.mobileSourceId?.sourceTable==='vat-pham');}
function city05SpellIcon(id,cls='c05-spell-art'){return itemArt(city05SpellItem(id),cls,'scroll');}
function city05StockPct(value,cap){return Math.max(0,Math.min(100,100*value/Math.max(1,cap)));}
const city05SpellDraft={profile:null,hero:null,spell:4557,target:null};
function city05SpellPanel(state,uiState,select){
 const key=state.profile.createdAt+':'+state.profile.name;
 if(city05SpellDraft.profile!==key)Object.assign(city05SpellDraft,{profile:key,hero:null,spell:4557,target:null});
 const spells=strategicQuote(),nodes=WORLD_NODES.filter(x=>state.world.g02?.cities?.[x.id]&&!state.world.captures.includes(x.id));
 const hero=state.heroes.find(h=>h.id===city05SpellDraft.hero)||state.heroes[0],rule=spells.find(x=>x.id===Number(city05SpellDraft.spell))||spells[0];
 const target=rule.scope==='own'?'capital':nodes.some(n=>n.id===city05SpellDraft.target)?city05SpellDraft.target:nodes.find(n=>n.id===uiState.nodeId)?.id||nodes[0]?.id||'capital';
 const tile=spells.map(row=>{const item=city05SpellItem(row.id),count=item?state.items.filter(id=>id===item.id).length:0;return '<button type="button" class="c05-spell-tile" data-c05-spell="'+row.id+'" data-held="'+!!row.hold+'" aria-pressed="'+(row.id===rule.id)+'" title="'+esc(row.name+' · '+row.description+(row.hold?' · '+row.hold:''))+'">'+city05SpellIcon(row.id)+'<span>'+esc(row.name.replace(/^Thuật /,''))+'</span><small class="c05-spell-count">'+fmt(count)+'</small>'+(row.hold?'<i>Khóa</i>':'')+'</button>';}).join('');
 return '<section class="c05-workspace c05-magic"><div class="c05-magic-top"><div><small>PHÁP THUẬT CHIẾN LƯỢC</small><h2>Tiên thuật</h2></div><span>'+spells.filter(x=>!x.hold).length+' thuật hỗ trợ · '+spells.filter(x=>x.hold).length+' khóa</span></div><div class="c05-magic-layout"><aside class="c05-caster"><div data-c05-caster-art>'+governorPortrait(state,hero,'full')+'</div><label for="spell-hero">Thần tiên</label>'+select('spell-hero',state.heroes.map(h=>[h.id,governorHeroName(h)]),hero?.id)+'<div data-c05-caster-facts></div></aside><section class="c05-grimoire"><div class="c05-section-head"><b>Phù tiên thuật</b><small>Chọn để xem hiệu ứng</small></div><div class="c05-spell-grid">'+tile+'</div><div class="c05-quick-select"><label class="c05-select-caption" for="spell-id">Chọn nhanh</label>'+select('spell-id',spells.map(x=>[x.id,x.name]),rule.id)+'</div>'+'</section><section class="c05-spell-detail"><div data-c05-spell-detail></div><label for="spell-target">Mục tiêu</label>'+select('spell-target',[['capital','Kinh đô'],...nodes.map(x=>[x.id,x.name])],target)+'<div data-c05-target></div><div data-source-spell-quote role="status"></div>'+button('strategicCast','Thi triển',true,'button c05-cast')+'</section></div></section>';
}
function governancePanel(state,now){
 const labels={food:'Lương',iron:'Đồng',stone:'Đá',trainingSpeed:'Luyện quân',tradeVolume:'Giao thương',convoyCost:'Phí vận tải',populationGrowth:'Tăng dân',taxIncome:'Thuế',foodUpkeep:'Lương duy trì',constructionSpeed:'Tốc độ xây',constructionMaterialCost:'Chi phí xây',researchSpeed:'Nghiên cứu',researchGoldCost:'Vàng nghiên cứu'};
 const icons={food:'food',iron:'iron',stone:'stone',trainingSpeed:'army',tradeVolume:'market',convoyCost:'gold',populationGrowth:'heroes',taxIncome:'gold',foodUpkeep:'food',constructionSpeed:'city',constructionMaterialCost:'timber',researchSpeed:'tech',researchGoldCost:'gold'};
 const art={'trong-nong':'farm','trong-thuong':'market','duong-dan':'housing','tong-dong-vien':'barracks','kien-quoc':'citadel','hung-tien':'academy',agriculture:'farm',industry:'foundry',military:'training',trade:'caravan',immortal:'altar'};
 const costKeys=new Set(['convoyCost','foodUpkeep','constructionMaterialCost','researchGoldCost']);
 const section=(kind,options,action,title,req)=>{
  const current=state.d08Runtime?.[kind],remaining=current?Math.max(0,governanceQuote(state,kind,current.id,now).readyAt-now):0;
  return '<section class="c05-policy-group"><header><div><h3>'+title+'</h3><small>'+req+'</small></div><small class="c05-policy-timer">'+(remaining?'Đổi sau '+city05Duration(remaining):'Có thể chọn')+'</small></header><div class="c05-policy-grid">'+Object.entries(options).map(([id,p])=>{
   const selected=current?.id===id,q=governanceQuote(state,kind,id,now),effects=Object.entries(p).filter(([k])=>k!=='name').map(([k,v])=>'<span class="c05-effect '+((costKeys.has(k)?v<0:v>0)?'c05-good':'c05-bad')+'" title="'+esc(labels[k]||k)+'">'+constructionResourceIcon(icons[k]||'scroll')+'<span>'+esc(labels[k]||k)+'</span><b>'+(v>0?'+':'')+v+'%</b></span>').join('');
   return '<article class="c05-policy-card" data-selected="'+selected+'"><div class="c05-policy-heading">'+city05Art(art[id],1)+'<strong>'+esc(p.name)+'</strong></div>'+effects+button(action,selected?'Đang áp dụng':q.available?'Chọn':'Chưa thể đổi',!q.available,'button small','data-policy="'+id+'" data-native-tip="'+esc(selected?'Đang áp dụng':remaining?'Đổi sau '+city05Duration(remaining):req)+'" title="'+esc(selected?'Đang áp dụng':remaining?'Đổi sau '+city05Duration(remaining):req)+'"')+'</article>';
  }).join('')+'</div></section>';
 };
 const arrears=state.d08Runtime?.salaryArrears||0;
 return '<details class="c05-policy"><summary>Quốc sách và chuyên môn thành chính</summary><div class="c05-policy-body">'+section('nationalPolicy',NATIONAL_POLICIES,'setNationalPolicy','Quốc sách','Phủ quan cấp 5')+section('capitalRole',CAPITAL_ROLES,'setCapitalRole','Chuyên môn thành chính','Tử Vi Thành cấp 5')+'<footer class="c05-salary">'+constructionResourceIcon('gold')+'<span>Bổng lộc <b>'+fmt(salaryRate(state))+'/giờ</b></span><span class="'+(arrears?'c05-bad':'c05-good')+'">Nợ <b>'+fmt(arrears)+'</b></span>'+button('paySalary','Thanh toán',!(arrears>0),'button small')+'</footer></div></details>';
}
// P2: read-only building presentation; no gameplay mutations or new actions.
const P2_BUILDING_ROLES={
 citadel:'Điều hành đô thành, quy mô và hàng đợi xây dựng.',wall:'Phòng thủ thành trì.',government:'Thuế, quản thành và quốc sách.',academy:'Nghiên cứu khoa kỹ.',altar:'Tạo linh ngọc và mở chiêu mộ cùng Tiên Gia Phủ.',manor:'Sức chứa thần tiên.',hostel:'Khách chiêu mộ và làm mới danh sách.',embassy:'Thông tin bang hội và quan hệ ngoại giao.',clinic:'Tiếp nhận và điều trị thương binh.',housing:'Tăng sức chứa dân số và tốc độ sinh dân. Dân thường cung cấp lao động sản xuất, nguồn thu thuế và quân tuyển mới.',market:'Sản xuất vàng, giao thương.',granary:'Kho lương thực.',storehouse:'Sức chứa các tài nguyên khác.',caravan:'Vận tải và thương mại.',foundry:'Sản xuất đồng, hỗ trợ rèn và cường hóa.',barracks:'Huấn luyện quân đội.',training:'Hỗ trợ tốc độ huấn luyện.',workshop:'Chế tạo và bản vẽ.',watch:'Cảnh giới.',skirmisher:'Trinh sát.',stable:'Kỵ binh và vận tải.',lumber:'Sản xuất gỗ cho xây dựng, khoa kỹ và luyện quân. Một công trình chính mỗi thành.',quarry:'Sản xuất đá.',farm:'Sản xuất lương thực.',grove:'Khai thác gỗ cho xây dựng, khoa kỹ và luyện quân; có thể xây nhiều lô.',mine:'Sản xuất đá.',foundryfield:'Sản xuất đồng.'
};
const P2_EFFECT_LABELS={
 outerPlots:'Lô ngoại thành',populationCapacity:'Sức chứa dân số',buildQueueCap:'Hàng đợi xây dựng',satelliteSlots:'Suất thành phụ',baseResourceStorage:'Sức chứa cơ sở',wallHP:'HP tường thành',repairGoldPerHP:'Vàng sửa mỗi HP (thiết kế)',taxAdministrationPct:'Hiệu suất thuế (%)',governorUnlock:'Mở quản thành',policyUnlock:'Mở quốc sách',researchSpeedPct:'Tốc độ nghiên cứu (%)',unlockResearchLevel:'Cấp nghiên cứu mở',jadePerHour:'Linh ngọc/giờ',heroCapacity:'Sức chứa thần tiên',recruitDiscountPct:'Giảm giá vàng theo cấp (%)',dailyOfferCount:'Tối đa khách mỗi ngày',refreshesPerDay:'Số lần làm mới/ngày',refreshGold:'Giá làm mới (vàng)',guildServiceLevel:'Cấp dịch vụ bang hội',admissionPopulationCapacity:'Sức chứa điều trị (dân số)',productivity:'Hệ số năng suất',growthPerHour:'Hệ số tăng dân cơ sở/giờ',goldPerHour:'Vàng/giờ',tradeVolumePerDay:'Hạn mức giao thương/ngày',laborDemand:'Nhu cầu lao động',foodStorage:'Sức chứa lương thực',eachMaterialStorage:'Kho mỗi loại gỗ, đá, đồng, vàng',transportSpeedPct:'Tốc độ vận tải (%)',tradeFeeReductionPct:'Giảm phí giao thương (%)',forgeLevel:'Cấp rèn',ironPerHour:'Đồng/giờ',trainingQueues:'Hàng đợi luyện quân',trainingSpeedPct:'Tốc độ luyện quân (%)',workshopLevel:'Cấp chế tạo',craftSpeedPct:'Tốc độ chế tạo (%)',blueprintUnlocked:'Mở bản vẽ',warningSeconds:'Thời gian cảnh báo (giây)',scoutCapacity:'Sức trinh sát',mountTrainingLevel:'Cấp luyện ngựa',convoyCapacityBonusPct:'Sức tải bổ sung (%)',timberPerHour:'Gỗ/giờ',stonePerHour:'Đá/giờ',foodPerHour:'Lương/giờ'
};
const P2_CONFIRMED_EFFECTS=new Set(['outerPlots','governorUnlock','policyUnlock','blueprintUnlocked','trainingQueues','populationCapacity','buildQueueCap','baseResourceStorage','taxAdministrationPct','researchSpeedPct','jadePerHour','heroCapacity','recruitDiscountPct','dailyOfferCount','refreshesPerDay','refreshGold','admissionPopulationCapacity','growthPerHour','goldPerHour','tradeVolumePerDay','laborDemand','foodStorage','eachMaterialStorage','ironPerHour','trainingSpeedPct','craftSpeedPct','timberPerHour','stonePerHour','foodPerHour','tradeFeeReductionPct','transportSpeedPct','convoyCapacityBonusPct','satelliteSlots']);
// P3 read-only presentation adapters. Preserve engine and Save v4.
function p3Requirements(q){
 const name=id=>BUILDINGS.find(b=>b.id===id)?.name||TECHNOLOGIES.find(t=>t.id===id)?.name||id;
 return (q?.unmetRequirements||[]).map(t=>String(t).replace(/^([a-z0-9-]+) cấp (\d+)$/,(match,id,lv)=>name(id)+' cấp '+lv).replace(/^Vật phẩm (\d+) × (\d+)$/,(match,id,qty)=>'Thiếu '+(ITEMS.find(i=>String(i.mobileSourceId)===id)?.name||('ID '+id))+' × '+qty)).join(' · ');
}
function p3Materials(q,state){
 return (q?.requiredItems||[]).map(r=>{const item=ITEMS.find(i=>i.id===r.id),owned=state.items.filter(id=>id===r.id).length;return (item?.name||('ID '+r.sourceId))+' '+fmt(owned)+'/'+fmt(r.count);}).join(' · ');
}
function p3BuildingQuote(state,q,now){
 if(!q||q.maxed)return q;
 const rate=state.settings.combatV13?Math.max(0,...(state.gameplay?.itemBuffs||[]).filter(b=>b.key==='buildCost'&&b.expiresAt>now&&q.level<=b.levelCap).map(b=>b.ratio)):0;
 const speed=(1+(d08Level('technology','tech-08',state.technologies['tech-08']||0)?.effects?.effectPct||0)/100)*(1+governanceEffect(state,'constructionSpeed'));
 return {...q,cost:Object.fromEntries(Object.entries(q.cost||{}).map(([k,v])=>[k,Math.ceil(v*(1-rate))])),seconds:q.seconds/speed,requirementText:[p3Requirements(q),p3Materials(q,state),q.landLocked?'Không còn đất phù hợp hoặc ô đất chưa mở':'',q.uniqueLocked?'Đã có công trình độc nhất':'',q.plotPending?'Ô đất đã có lệnh xây dựng':'',q.primaryPending?'Công trình chính đang thi công tại ô khác; chờ hoàn thành':''].filter(Boolean).join(' · ')};
}
function p3ResearchSeconds(state,q){
 return q.seconds/((1+d08Effect(state,'academy','researchSpeedPct')/100)*(1+governanceEffect(state,'researchSpeed')));
}

function p2BuildingEffects(id,level){
 if(level<=0)return {};
 const row=d08Level('building',id,level);
 if(!row)return {};
 const effects={...row.effects,...row.lockedEffectOverride};
 // Display the local production override without changing source data or costs.
 for(const key of ['foodPerHour','timberPerHour','stonePerHour','ironPerHour','goldPerHour','jadePerHour'])if(Number.isFinite(effects[key]))effects[key]*=PLAYER_PRODUCTION_MULTIPLIER;
 // Locked consumers replace rather than supplement their obsolete columns.
 if(id==='manor')effects.heroCapacity=rosterCapacity({levels:{manor:level}});
 if(id==='citadel'){effects.outerPlots=outerLandCapacity({levels:{citadel:level}});effects.buildQueueCap=Math.max(3,Number(effects.buildQueueCap)||1);effects.satelliteSlots=namedCityCap({levels:{citadel:level}});}
 if(id==='government'){effects.governorUnlock=level>=1;effects.policyUnlock=level>=5;}
 if(id==='workshop'){effects.blueprintUnlocked=level>=5;delete effects.workshopLevel;}
 if(id==='academy')delete effects.unlockResearchLevel; // exact per-tech D08 dependencies, not a universal level cap
 if(id==='watch')delete effects.warningSeconds; // existing NPC warning lock replaces this obsolete source field
 if(id==='barracks')effects.trainingQueues=1;
 if(id==='hostel'){delete effects.recruitmentSlots;delete effects.refreshHours;Object.assign(effects,{dailyOfferCount:8,refreshesPerDay:1,refreshGold:50,recruitDiscountPct:Math.min(25,level)});}
 if(id==='clinic'){for(const key of ['treatmentSlots','treatmentPerHour','foodCostPct','goldCostPct'])delete effects[key];}
 return effects;
}
// P4 read-only live city facts; never turn an unverified D08 row into an active feature.
function p4BuildingLive(state,id,level,now){
 if(!level)return '<small>Chưa xây; các chỉ số kế tiếp là dự kiến, không cộng vào thành hiện tại.</small>';
 const all=productionPerHour(state),stock=k=>fmt(state.resources[k]||0)+' / '+fmt(storageCapacity(state,k)),out=k=>fmt(all[k])+' '+RESOURCE_INFO[k].short+'/giờ',research=state.queues.research,army=trainingSites(state),clinic=treatmentSummary(state),trade=d05TradeQuote(state,'food','gold',100,now),day=Math.floor(now/86400000),craft=state.d08Runtime?.blueprintCraft;
 const facts={
 citadel:[['Dân số',fmt(state.population)+' / '+fmt(capitalPopulationCapacity(state))],['Hàng đợi đang dùng',fmt(allConstructionQueues(state).filter(x=>!x.queue.cityId).length)+' / '+constructionQueueCapacity(state,now)],['Đất nội thành đã mở',innerLandCapacity(state)+'/56'],['Đất ngoại thành đã mở',outerLandCapacity(state)+'/37'],['Danh thành đang giữ',namedCityCount(state)+' / '+namedCityCap(state)],['Vị trí đội hình',state.heroes.filter(h=>h.assigned).length+'/'+(state.settings.combatV13?deploymentCapacity(state):Math.min(3,deploymentCapacity(state)))]],
 wall:[['Trạng thái','Cấp tường '+(state.levels.wall||0)],['Ghi chú','HP và giá sửa D08 chưa đối chiếu đủ với consumer công thành.']],
 government:[['Thuế đã đặt',(state.gameplay.taxRate??20)+'%'],['Lao động đã đặt',(state.gameplay.laborRate??100)+'%'],['Quản thành',state.d08Runtime?.governors?.capital?HEROES.find(h=>h.id===state.d08Runtime.governors.capital)?.name||'Đã phân công':'Chưa phân công'],['Bổng lộc',fmt(salaryRate(state))+' vàng/giờ']],
 academy:[['Hàng nghiên cứu',research?(TECHNOLOGIES.find(t=>t.id===research.techId)?.name||research.techId)+' · '+formatDuration(Math.max(0,research.finishAt-now)):'Rảnh'],['Tổng cấp nghiên cứu',fmt(Object.values(state.technologies||{}).reduce((n,v)=>n+v,0))],['Điều kiện mở','Theo từng cấp tiên thuật D08; một số tiên thuật tới cấp 50.']],
 altar:[['Linh ngọc hiện có',stock('jade')],['Tổng sản lượng',out('jade')],['Chiêu mộ',state.levels.manor>=1?'Đủ cặp công trình mở chiêu mộ':'Cần '+(BUILDINGS.find(b=>b.id==='manor')?.name||'Tiên Gia Phủ')+' cấp 1']],
 manor:[['Thần tiên sở hữu',state.heroes.length+' / '+rosterCapacity(state)],['Vị trí đội hình',state.heroes.filter(h=>h.assigned).length+'/'+(state.settings.combatV13?deploymentCapacity(state):Math.min(3,deploymentCapacity(state)))]],
 hostel:[['Khách trong ngày UTC',recruitmentOffers(state,HEROES,now).length+'/8'],['Giảm giá vàng theo cấp',Math.min(25,state.levels.hostel||0)+'%'],['Làm mới hôm nay',state.gameplay.recruitmentRefresh>=day?'Đã dùng':'Còn 1 lượt · 50 vàng']],
 embassy:[['Quan hệ NPC','Cấp '+(state.world.guildLevel||0)+'/5'],['Phí giao thương thành chính',fmt(trade.fee*100)+'%']],
 clinic:[['Thương binh chờ / đang trị',fmt(clinic.waiting)+' / '+fmt(clinic.admitted)],['Sức chứa toàn thành',fmt(clinic.capacity)+' dân số'],['Chi phí điều trị','30% chi phí luyện quân cơ sở']],
 housing:[['Dân thường / sức chứa',fmt(state.population)+' / '+fmt(capitalPopulationCapacity(state))],['Chỗ dân còn trống',fmt(Math.max(0,capitalPopulationCapacity(state)-state.population))],['Lao động hiện có / nhu cầu',g04Facts(state,{tax:0,moralePerHour:0}).labor[1]],['Công dụng','Thu thuế, lao động, tuyển quân (tiêu hao dân thường)']],
 market:[['Tổng vàng/giờ',out('gold')],['Hạn mức cơ sở toàn thành',fmt(trade.baseVolume)+' / ngày UTC'],['Đã giao dịch trong ngày',fmt(trade.used)]],
 granary:[['Kho lương thực',stock('food')]],
 storehouse:[...['timber','stone','iron','gold'].map(k=>['Kho '+RESOURCE_INFO[k].name,stock(k)]),['Linh ngọc','Giới hạn riêng '+fmt(storageCapacity(state,'jade'))]],
 caravan:[['Phí giao thương thành chính',fmt(trade.fee*100)+'%'],['Tốc độ đoàn vận tải mới','+'+fmt(convoyBuildingEffects(state).speedPct)+'% từ công trình']],
 foundry:[['Tổng đồng/giờ',out('iron')],['Cường hóa','Cấp lò cao nhất '+highestBuildingLevel(state,'foundry')+' · điều kiện theo từng món D04']],
 barracks:[['Doanh trại đang có',army.length],['Doanh trại rảnh',army.filter(s=>!trainingQueue(state,s.id)).length],['Ghi chú','Hệ số năng suất D08 là HOLD; thời gian thật lấy từ báo giá luyện quân.']],
 training:[['Hệ số cơ sở toàn thành',fmt(d08Effect(state,'training','trainingSpeedPct'))+'%'],['Tốc độ luyện quân','×'+PLAYER_TRAINING_SPEED_MULTIPLIER+' · Xem thời gian theo binh chủng']],
 workshop:[['Bản vẽ xây dựng',highestBuildingLevel(state,'workshop')>=5?'Đã mở ở cấp 5':'Cần xưởng cấp 5'],['Hạn mức đã dùng',(craft?.day===day?craft.used:0)+'/3 · ngày UTC'],['Đơn chế tạo',craft?.job?formatDuration(Math.max(0,craft.job.finishAt-now)):'Rảnh']],
 watch:[['Cảnh báo NPC lãnh địa',fmt(warningDuration(state,'capital',TERRITORY_NPC_WARNING)/60000)+' phút'],['Điều kiện','Tường thành và Vọng lâu cùng cấp 5 trở lên: +10% thời gian cảnh báo.']],
 skirmisher:[['Trinh sát','Xem báo giá trinh sát theo mục tiêu bản đồ; sức trinh sát D08 chưa xác nhận.']],
 stable:[['Sức tải đoàn vận tải mới','+'+fmt(convoyBuildingEffects(state).capacityPct)+'% từ công trình'],['Cấp luyện ngựa','Chưa xác minh consumer riêng.']],
 lumber:[['Tổng sản lượng gỗ toàn thành',out('timber')]],
 quarry:[['Tổng sản lượng đá toàn thành',out('stone')]],
 farm:[['Tổng sản lượng lương toàn thành',out('food')],['Kho lương',stock('food')]],
 grove:[['Tổng sản lượng gỗ toàn thành',out('timber')]],
 mine:[['Tổng sản lượng đá toàn thành',out('stone')]],
 foundryfield:[['Tổng sản lượng đồng toàn thành',out('iron')]]
 };
 const rows=facts[id]||[];
 return '<div class="p4-live-building"><h4>Hiệu quả hiện tại</h4>'+rows.map(([label,value])=>'<div><small>'+esc(label)+'</small><b>'+esc(value)+'</b></div>').join('')+'</div>';
}

// Selected lot preview, existing production consumer; no new rates.
// Presentation-only planner: use canonical plot records and quotes; never mutate a save.
export function cityConstructionPlan(state,id,now=state.lastTickAt){
 id=outerConstructionFamily(id);
 const b=BUILDINGS.find(x=>x.id===id);if(!b)return null;
 const zone=CITY_PLOT_TYPES.outer.includes(id)?'outer':CITY_PLOT_TYPES.inner.includes(id)?'inner':null;
 const jobs=allConstructionQueues(state).map(x=>x.queue).filter(x=>!x.cityId);
 const queueFull=jobs.length>=constructionQueueCapacity(state,now);
 const fixed=!zone,existing=[],empty=[],pending=[];
 if(fixed)return {id,zone:'inner',fixed:true,existing,empty,pending,queueFull,repeatable:false};
 for(const site of cityPlotIds(zone)){
  const record=cityPlotRecord(state,site),job=cityPlotReservation(state,site)||jobs.find(j=>!j.plotId&&j.buildingId===record?.buildingId&&record?.primary);
  if(record&&outerConstructionFamily(record.buildingId)===id){existing.push({id:site,buildingId:record.buildingId,level:record.level,primary:record.primary,busy:!!job});continue;}
  if(job&&outerConstructionFamily(job.buildingId)===id&&!record){pending.push({id:site,level:job.level});continue;}
  if(record||job||!cityPlotUnlocked(state,site)||!cityPlotChoices(state,site).includes(id))continue;
  empty.push({id:site,level:0});
 }
 const primary=cityPrimarySite(state,id);
 existing.sort((a,b)=>Number(a.busy)-Number(b.busy)||Number(b.primary)-Number(a.primary)||b.level-a.level);
 empty.sort((a,b)=>Number(b.id===primary)-Number(a.id===primary));
 const candidate=empty[0],quote=candidate?p3BuildingQuote(state,quoteCityPlot(state,candidate.id,id),now):null;
 // Separate placement availability from affordability and prerequisites.
 const placementBlocked=!!quote?.primaryPending;
 return {id,zone,fixed:false,existing,empty:placementBlocked?[]:empty,pending,queueFull,repeatable:CITY_REPEATABLE.includes(id),placementBlocked};
}
function citySiteLabel(id){
 return (cityPlotZone(id)==='outer'?'Ngoại thành':cityInnerPage(id)===2?'Nội thành II':'Nội thành I')+' · '+(id.startsWith('b-')?'Ô '+(cityPlotIds(cityPlotZone(id)).indexOf(id)+1):'Lô '+id.slice(1));
}
// Presentation only: retain the exact paid action and effective native quote.
function cityDecisionHead(state,b,level,q,location,quest=null,zone=null,site=null){
 const next=q.maxed?'Đã tối đa':level?'Cấp '+fmt(level)+' → '+fmt(q.level):'Xây cấp '+fmt(q.level);
 const requirements=q.maxed||(zone==='golden'&&q.locked)?'':q.requirementText&&q.requirementText!=='—'?q.requirementText:q.locked?'Chưa đủ điều kiện':zone==='golden'?'':'Đủ điều kiện công trình';
 return '<section class="city-build-decision" data-decision-building="'+esc(b.id)+'"><div class="city-decision-head"><img src="'+esc(assetUrl(citySceneBuildingArt(b.id,level,zone,site)))+'" alt=""><div><small>'+esc(location)+'</small><h3>'+esc(b.name)+'</h3><b>'+esc(next)+'</b>'+(quest?'<small class="city-decision-quest" data-quest-build-target="'+esc(b.id)+'">Nhiệm vụ'+(quest.goal?' · cấp '+fmt(quest.goal):'')+'</small>':'')+'</div></div>'+cityBuildBenefit(state,b,level,q)+(requirements?'<div class="city-decision-requirements" data-build-requirements><b>Điều kiện</b><span>'+esc(requirements)+'</span></div>':'')+'</section>';
}
function cityConfirmFooter(state,b,q,ready,action,status,used,cap){
 if(!q||!b)return '';
 return '<footer class="city-confirm-footer" data-confirm-building="'+esc(b.id)+'"><div class="city-confirm-summary"><b>'+esc(q.maxed?'Đã đạt cấp tối đa':'Thời gian '+formatDuration(q.seconds*1000))+'</b><small data-ready="'+ready+'">'+esc(status)+'</small></div><div class="city-confirm-queue">Thợ xây '+fmt(used)+'/'+fmt(cap)+' đang bận</div>'+(q.maxed?'':'<div class="city-confirm-cost" aria-label="Chi phí xây dựng"><small>Chi phí</small>'+r3ResourceChips(q.cost,state.resources)+'</div>')+action+'</footer>';
}
function citySiteControls(state,id,site,now){
 const plan=cityConstructionPlan(state,id,now);if(!plan||plan.fixed)return '';
 id=plan.id;
 const here=plan.existing.some(p=>p.id===site),others=plan.existing.filter(p=>p.id!==site),vacant=plan.empty.filter(p=>p.id!==site);
 const options=(rows,mode)=>rows.map(p=>button('cityBuildSite',esc(citySiteLabel(p.id))+(mode==='existing'?' · cấp '+p.level+(p.busy?' · đang xây':''):' · trống'),false,'button ghost small','data-building="'+esc(id)+'" data-plot="'+esc(p.id)+'" data-build-mode="'+mode+'"')).join('');
 return '<div class="city-site-controls"><div><b>'+esc(here?'Nâng công trình hiện có':'Xây mới')+'</b><small>'+esc(citySiteLabel(site))+'</small></div>'+(here&&plan.repeatable?button('cityBuildNew','Xây thêm '+esc(BUILDINGS.find(b=>b.id===id).name),!plan.empty.length,'button ghost small','data-building="'+esc(id)+'"'):'')+((others.length||vacant.length)?'<details><summary>Đổi vị trí · '+(others.length+vacant.length)+' lựa chọn</summary><div class="city-site-options">'+(others.length?'<small>Công trình đã xây</small>'+options(others,'existing'):'')+(vacant.length?'<small>Ô trống phù hợp</small>'+options(vacant,'new'):'')+'</div></details>':'')+'</div>';
}
function cityBuildBenefit(state,b,level,q){
 const lv=Math.max(0,Number(level)||0),current=d08Level('building',b.id,lv)?.effects||{},next=q&&!q.maxed?d08Level('building',b.id,q.level)?.effects||{}:current;
 if(b.id==='housing'){
  const cap=capitalPopulationCapacity(state),delta=(next.populationCapacity||0)-(current.populationCapacity||0),factor=.6*Math.max(0,Math.min(100,Number(state.gameplay?.laborRate??100)))/100;
  const workers=Math.floor(Math.max(0,state.population)*factor);
  return '<small class="city-build-benefit" data-building-benefit="housing"><span>Lao động, thuế, luyện quân</span><span class="city-benefit-value">'+(delta>0?'Sức chứa toàn thành '+fmt(cap)+' → '+fmt(cap+delta)+' (+'+fmt(delta)+')':'Sức chứa riêng '+fmt(current.populationCapacity||0))+'</span><span>Dân '+fmt(state.population)+' · lao động '+fmt(workers)+(delta>0?' · thêm tối đa '+fmt(Math.floor((cap+delta)*factor)-Math.floor(cap*factor)):'')+'</span><span>Dân tăng theo thời gian, không nhận ngay.</span></small>';
 }
 if(b.id==='lumber'||b.id==='grove'){
  const before=productionPerHour(state).timber,preview={...state,levels:{...state.levels},cityPlots:{...state.cityPlots}};
  if(q&&!q.maxed){if(q.plotId&&!q.primary)preview.cityPlots[q.plotId]={buildingId:b.id,level:q.level};else preview.levels[b.id]=q.level;}
  const after=productionPerHour(preview).timber,demand=(next.laborDemand||0)-(current.laborDemand||0);
  return '<small class="city-build-benefit" data-building-benefit="'+b.id+'"><span>Gỗ cho xây dựng, khoa kỹ, luyện quân · '+(isRetiredOuterProfile(b.id)?'hồ sơ cũ · giữ sản lượng và chi phí':'xây nhiều lô')+'</span><span class="city-benefit-value">Toàn thành dự kiến '+fmt(before)+' → '+fmt(after)+' gỗ/giờ</span><span>Cơ sở '+fmt((current.timberPerHour||0)*PLAYER_PRODUCTION_MULTIPLIER)+' → '+fmt((next.timberPerHour||0)*PLAYER_PRODUCTION_MULTIPLIER)+' gỗ/giờ · '+(demand>=0?'+':'')+fmt(demand)+' lao động</span></small>';
 }
 const effects=p2BuildingEffects(b.id,q&&!q.maxed?q.level:lv),beforeEffects=p2BuildingEffects(b.id,lv);
 const useful=Object.entries(effects).filter(([k,v])=>P2_CONFIRMED_EFFECTS.has(k)&&typeof v==='number'&&v!==beforeEffects[k]).slice(0,2);
 return '<small class="city-build-benefit" data-building-benefit="'+esc(b.id)+'"><span>'+esc(P2_BUILDING_ROLES[b.id]||b.name)+'</span>'+useful.map(([k,v])=>'<span>'+esc(P2_EFFECT_LABELS[k]||k)+': '+fmt(beforeEffects[k]||0)+' → '+fmt(v)+'</span>').join('')+'</small>';
}
function p2BuildingPanel(b,level,state,now){
 const lv=Math.max(0,Number(level)||0),canAdvance=Boolean(d08Level('building',b.id,lv+1)&&lv<b.maxLevel),current=p2BuildingEffects(b.id,lv),next=canAdvance?p2BuildingEffects(b.id,lv+1):{};
 const keys=[...new Set([...Object.keys(current),...Object.keys(next)])].filter(k=>Object.hasOwn(P2_EFFECT_LABELS,k));
 const val=v=>typeof v==='boolean'?(v?'Có':'Không'):typeof v==='number'?new Intl.NumberFormat('vi-VN',{maximumFractionDigits:4}).format(v):v==null?'—':String(v);
 const rows=keys.map(k=>{const confirmed=P2_CONFIRMED_EFFECTS.has(k)||(b.id==='clinic'&&k==='productivity');return '<tr><th scope="row">'+esc(P2_EFFECT_LABELS[k])+'<small class="p2-effect-status">'+(confirmed?(lv?'Đang áp dụng':'Khi xây xong'):'Chưa xác minh')+'</small></th><td>'+esc(val(current[k]))+'</td><td>'+esc(val(next[k]))+'</td></tr>';}).join('');
 return '<section class="p2-building-panel city-r1-function" data-building-function="'+esc(b.id)+'"><p class="city-r1-role">'+esc(P2_BUILDING_ROLES[b.id]||b.name)+'</p>'+(b.id==='government'?governorControls(state,'capital'):'')+p4BuildingLive(state,b.id,lv,now)+'<details class="city-r1-architecture"><summary>Kiến trúc & ngoại hình</summary>'+p7BuildingPreview(b,lv)+'</details><details class="r3-building-effects"><summary>So sánh chỉ số theo cấp</summary><table><thead><tr><th>Chỉ số</th><th>Cấp '+lv+'</th><th>'+(canAdvance?'Cấp '+(lv+1):'Tối đa')+'</th></tr></thead><tbody>'+rows+'</tbody></table><small>Chỉ số cơ sở D08; tổng sản lượng còn phụ thuộc lao động, dân tâm, khoa kỹ và hiệu ứng.</small></details></section>';
}

const CITY_ART_REPLACEMENTS = new Set(['foundryfield','storehouse','grove','caravan','granary','farm','lumber','quarry','mine','manor','watch','workshop','stable','academy','embassy','housing','skirmisher','market','citadel','wall','government','altar','hostel','clinic','foundry','barracks','training']);
export function cityBuildingArtPath(id,level=0) {
  id=outerConstructionFamily(id);
  return CITY_ART_REPLACEMENTS.has(id)
    ? './assets/city-refinement/' + id + '.webp'
    : './assets/art09-buildings/' + id + '.webp';
}

export function cityTerrainArtPath(zone,innerPage=1) {
  return zone==='outer'?'./assets/city-refinement/outer-city-ground.webp':innerPage===2?'./assets/city-refinement/inner-city-2-ground.webp':'./assets/city-refinement/inner-city-ground.webp';
}

// New scene artwork is built from exact source masters. Keep the existing exported
// terrain binding for legacy consumers and the developed-site foundation layer.
const city3DPilot=()=>Boolean(globalThis.__DACKY_EMBEDDED_ASSETS__?.['./assets/city-3d-pilot/outer.png']);
const courtPass=page=>'./assets/city-court/inner'+page+'.png';
const cityCourt=(zone,page)=>zone==='inner'&&!!globalThis.__DACKY_EMBEDDED_ASSETS__?.[courtPass(page)];
function waterDetails(zone,page,enabled){
 if(!enabled)return '';
 // Positions in the same 1440 x 760 terrain plane. Leave the bridges dry.
 const rows=zone==='outer'?[[55,203,923],[473,111,218],[464,316,510],[472,574,950],[461,1090,1240],[478,1320,1392]]:
   page===2?[[383,241,402],[383,510,667],[383,780,940],[383,1040,1211],[558,584,674],[558,788,880]]:
   [[532,186,289],[532,418,506],[532,909,1015],[532,1158,1226]];
 return '<div class="r3-reflections" aria-hidden="true">'+rows.map(([v,l,r],i)=>Array.from({length:5},(_,j)=>{
   const x=l+(r-l)*((i*13+j*71)%101)/101;
   const bell=(c,w)=>Math.exp(-(((x-c)/w)**2));
   // Follow the Blender creek and feeder curves, including the eastern bend.
   const bed=zone!=='outer'?v:i===0?67+14*Math.sin(.012*x+.3)+9*Math.cos(.019*x)+6*Math.sin(.033*x):
      471+5*Math.sin(x*.013)+4*Math.sin(.023*x+.52)+8*bell(358,56)-3*bell(446,31)+12*bell(718,51)+4*bell(917,47)+10*bell(1272,58)-22*bell(1412,56);
   const y=bed+((j*13+i*7)%9)-4;
   return '<i style="left:'+x/14.4+'%;top:'+y/7.6+'%;animation-delay:-'+((i*5+j*7)%29)/9+'s"></i>';
 }).join('')).join('')+'</div>';
}
// The renderer and camera use the same 1440 × 760 plane. Hit paths are measured
// from the native alpha passes, in pass pixels, before any browser scaling.
const goldenScene=(zone,page)=>zone==='inner'&&page===1&&!!globalThis.__DACKY_GOLDEN__;
function courtBlock(state,q,pending,used,cap){
 if(!q)return '';
 if(pending)return 'Đang thi công tại ô này';
 if(q.maxed)return 'Đã đạt cấp tối đa';
 if(q.primaryPending)return 'Đang xây cơ sở chính ở ô khác';
 if(q.uniqueLocked)return 'Đã có công trình duy nhất';
 if(q.landLocked)return 'Chưa mở ô đất';
 if(q.locked)return q.requirementText&&q.requirementText!=='—'?q.requirementText:'Chưa đạt điều kiện công trình';
 if(used>=cap)return 'Đã dùng cả '+cap+' thợ xây';
 const missing=Object.entries(q.cost||{}).map(([key,cost])=>[key,Math.ceil(cost-(state.resources[key]||0))]).filter(([,v])=>v>0);
 return missing.length?'Thiếu '+missing.map(([key,v])=>fmt(v)+' '+(RESOURCE_INFO[key]?.name||key).toLowerCase()).join(', '):'Sẵn sàng';
}
function goldenKey(id,lv,site){
 const art=globalThis.__DACKY_GOLDEN__;
 const tier=art.plan.levels.filter(min=>Math.max(1,lv)>=min).length;
 return id+'-'+tier+'-'+(id==='barracks'?(art.variants[site]??0):0);
}
function goldenMarker(id,building,lv,job,open,selected,primary,eligible){
 const gold=globalThis.__DACKY_GOLDEN__,[x,y]=gold.plan.anchors[id];
 const fixed=id==='citadel'||id==='wall',kind=building?.id;
 const key=job&&!lv?'works':lv?goldenKey(kind,lv,id):'';
 const layer=gold.modules[key],scale=layer?.scale||1;
 const [w,h]=layer?layer.size.map(v=>v/scale):[54,54];
 const [dx,dy]=layer?layer.pivot.map(v=>v/scale):[27,44];
 const name=building?.name||(open?'Đất trống':'Chưa mở');
 const info=name+(lv?' · Cấp '+lv:fixed?' · Chưa xây':'')+(job?' · Thi công':'')+(!open&&!fixed?' · Cần Tử Vi Thành cấp '+cityInnerRequiredLevel(id):'');
 const action=fixed?'data-action="citySelect"':'data-action="cityPlotSelect" data-plot="'+id+'"';
 const hit=layer?'<svg class="gold-hit" viewBox="0 0 '+layer.size.join(' ')+'" preserveAspectRatio="none" aria-hidden="true"><path d="'+layer.path+'"/></svg>':
 '<span class="gold-lot"><b>'+(open?'+':'<svg viewBox="0 0 18 18" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 8V5a4 4 0 0 1 8 0v3"/><rect x="3" y="8" width="12" height="8" rx="2"/></svg>')+'</b></span>';
 const image=layer?'<img class="gold-model" src="'+esc(mapAssetUrl('./assets/imperial/'+key+'.png'))+'" alt="" draggable="false">':'';
 const jobData=job?'<span class="gold-job" data-queue-time="'+job.finishAt+'">'+esc(formatDuration(Math.max(0,job.finishAt-Date.now())))+'</span>':'';
 return `<button class="city-building gold-site ${fixed?'':'city-extra-plot'}" ${action} ${fixed||primary?'data-building="'+esc(kind)+'"':''}
 data-site="${id}" data-wing="${x>840?'east':'west'}" data-kit="${key}" data-occupied="${lv>0}" data-unlocked="${open}" data-build-eligible="${!!eligible}" data-art-tier="${lv?key.split('-')[1]:0}" data-building-state="${job?'building':lv?'built':'foundation'}"
 aria-label="${esc(info)}" aria-pressed="${selected}" style="--gx:${(x-dx)/14.4}%;--gy:${(y-dy)/7.6}%;--gw:${w/14.4}%;--gh:${h/7.6}%;--gz:${y};--pin:${dy/h*100}%">
 ${image}${hit}${jobData}<span class="gold-name">${esc(info)}</span></button>`;
}
const cityResetTerrain=(zone,page)=>goldenScene(zone,page)?'./assets/imperial/imperial.png':cityCourt(zone,page)?courtPass(page):zone==='outer'&&city3DPilot()?'./assets/city-3d-pilot/outer.png':cityTerrainArtPath(zone,page).replace('/city-refinement/','/city-reset/');
function citySceneBuildingArt(id,level,zone,site){
 if(zone==='golden'){
   const key=goldenKey(id,level,site);
   if(globalThis.__DACKY_GOLDEN__.modules[key])return mapAssetUrl('./assets/imperial/'+key+'.png');
 }
 const family=outerConstructionFamily(id),tier=level>=10?2:1;
 return zone==='outer'&&city3DPilot()&&['farm','grove','mine','foundryfield'].includes(family)?'./assets/city-3d-pilot/'+family+'-'+tier+'.png':cityBuildingArtPath(id,level);
}
function cityDevelopmentGround(state,zone,page,plots,constructionRows){
 if(cityCourt(zone,page)||zone==='outer'&&city3DPilot())return ''; // site foundations are rendered in the genuine 3D pass
 const pads=plots.filter(id=>cityPlotRecord(state,id)||constructionRows.some(({queue:q})=>!q.cityId&&(q.plotId===id||q.primarySite===id)));
 if(!pads.length)return '';
 const rects=pads.map(id=>{
  const [x,y,w,h]=cityDisplayLot(id,zone,[720,380,140,100]);
  return '<rect x="'+(x-w/2-5)+'" y="'+(y-h-2)+'" width="'+(w+10)+'" height="'+(h+16)+'" rx="5" fill="white"/>';
 }).join('');
 // One source texture, state-driven mask. Empty lots stay part of the continuous landscape.
 return '<svg class="city-developed-ground" viewBox="0 0 1440 760" preserveAspectRatio="none" aria-hidden="true"><defs><filter id="city-pad-feather" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="4"/></filter><mask id="city-developed-sites" maskUnits="userSpaceOnUse" x="0" y="0" width="1440" height="760"><g filter="url(#city-pad-feather)">'+rects+'</g></mask></defs><image width="1440" height="760" href="'+esc(assetUrl(cityTerrainArtPath(zone,page)))+'" mask="url(#city-developed-sites)"/></svg>';
}
function cityProductionRows(state) {
  const prod=productionPerHour(state);
  return Object.entries(RESOURCE_INFO).map(([key,r])=>`<div class="city-production"><span class="resource-glyph">${premiumIcon(key)}</span><span>${esc(r.name)}</span><b data-city-production="${esc(key)}">+${fmt(prod[key])}/giờ</b></div>`).join('');
}

const g04Rate=n=>new Intl.NumberFormat('vi-VN',{maximumFractionDigits:2}).format(n);
const g04Signed=n=>(n>0?'+':'')+g04Rate(n);
function g04Facts(state,f){
 const demand=['farm','grove','lumber','mine','quarry','foundryfield','foundry','market'].reduce((n,id)=>n+d08Effect(state,id,'laborDemand'),0);
 const available=Math.floor(Math.max(0,state.population)*.6*Math.max(0,Math.min(100,Number(state.gameplay?.laborRate??100)))/100);
 return {population:['Dân số',fmt(state.population)+' / '+fmt(capitalPopulationCapacity(state))],labor:['Lao động',fmt(available)+' / '+fmt(demand)+' cần'],tax:['Thuế thực',f.tax+'%'],morale:['Dân tâm',Math.round(state.morale)+'% · '+g04Signed(f.moralePerHour)+'/giờ']};
}
function g04Note(f){return 'Sản lượng tài nguyên ×'+PLAYER_PRODUCTION_MULTIPLIER+'; chi phí không nhân hệ số. Chi thường xuyên: lương nuôi quân '+g04Rate(f.recurring.food)+'/giờ; bổng lộc '+g04Rate(f.recurring.gold)+' vàng/giờ. Nợ bổng lộc '+g04Rate(f.salaryArrears)+' vàng. Chưa tính lệnh xây, mua, giao thương, chiến lợi phẩm; kho đầy ngừng cộng thêm.';}
// Session-only advisory reserves, never persisted in Save or used as a new debit gate.
let p01BudgetProfile='',p01Reserves=new Map(),p03LaborDrafts=new Map();
function p01ReserveMap(state,cityId){
 const id=String(state.profile?.createdAt)+':'+String(state.profile?.name);
 if(p01BudgetProfile!==id){p01BudgetProfile=id;p01Reserves=new Map();p03LaborDrafts=new Map();}
 if(!p01Reserves.has(cityId))p01Reserves.set(cityId,{});
 return p01Reserves.get(cityId);
}
function p01ForecastText(row){
 return 'Kho '+fmt(row.current)+'/'+fmt(row.capacity)+' · Thu '+g04Rate(row.gross)+'/h · Chi '+g04Rate(row.recurring)+'/h · Ròng '+g04Signed(row.net)+'/h · 8h '+fmt(row.after8)+' · 24h '+fmt(row.after24)+' · Dự trữ '+fmt(row.reserve)+(row.deficit?' · Thiếu '+fmt(row.deficit):' · Dư '+fmt(row.excess))+(row.hoursToReserve!==null?' · Chạm dự trữ sau '+g04Rate(row.hoursToReserve)+'h':'')+(row.reserved?' · Chờ lấy '+fmt(row.reserved):'')+(row.incoming?' · Hàng đang tới '+fmt(row.incoming):'');
}
function p01ForecastFacts(q){
 return 'Thuế '+q.tax+'% · Dân tâm '+g04Rate(q.morale)+'% → '+g04Rate(q.moraleAfter8)+'% sau 8 giờ hữu ích'+(q.cityId==='capital'?' · Bổng lộc '+g04Rate(q.salaryRate)+'/h · Nợ '+g04Rate(q.salaryArrears)+' (trần '+g04Rate(q.salaryCap)+')':' · Bổng lộc trả một lần tại thành chính')+' · Lệnh đã trả phí: '+q.paidJobs+(q.paidJobs?' · '+Object.entries(q.paid).filter(([,v])=>v>0).map(([k,v])=>fmt(v)+' '+RESOURCE_INFO[k].short).join(' · '):'')+' (không trừ lại)';
}
function p03SupplyText(q){
 if(!q)return '';
 const total=o=>Object.values(o).reduce((n,v)=>n+v,0);
 return 'Quân tại thành '+fmt(total(q.ready))+' · '+g04Rate(q.readyFood)+' lương/h; thương binh '+fmt(total(q.wounds))+' · '+g04Rate(q.woundedFood)+' lương/h (25%). Không tính quân/hàng đang vận tải hoặc đồn trú D06 đã có sổ lương riêng.'+(q.unresolved.length?' · Lương legacy chưa có ánh xạ: '+q.unresolved.join(', '):'');
}
function p03LaborText(q){
 return 'Lao động '+fmt(q.available)+' / '+g04Rate(q.total)+' cần · chưa dùng '+g04Rate(q.free)+' · '+Object.entries(q.delta).filter(([k])=>k!=='jade').map(([k,n])=>RESOURCE_INFO[k].short+' '+g04Signed(n)+'/h').join(' · ')+' · Chênh lệch so với sản lượng hiện tại.';
}
// Public labor industries group compatibility profiles without changing the
// allocation calculation or saved MANUAL/PRIORITY choices.
export function laborPresentationGroups(q){
 const groups=new Map();
 for(const row of q.rows){const id=outerConstructionFamily(row.id);if(!groups.has(id))groups.set(id,{id,rows:[],demand:0,allocated:0});const g=groups.get(id);g.rows.push(row);g.demand+=row.demand;g.allocated+=row.allocated;}
 return [...groups.values()];
}
function laborGroupText(g){return g04Rate(g.allocated)+' / '+g04Rate(g.demand)+' người';}
function p03LaborPanel(state,cityId){
 const active=cityLaborPolicy(state,cityId),draft=p03LaborDrafts.get(cityId)||{mode:active.mode,manual:active.mode==='MANUAL'?active.choices:{},priority:active.mode==='PRIORITY'?active.choices:{}},q=quoteCityLabor(state,cityId,draft.mode,draft[draft.mode==='PRIORITY'?'priority':'manual']);
 if(!q)return '';
 const controls=(row,label,hidden=false)=>'<div class="setting-row" data-p03-labor-row="'+row.id+'"'+(hidden?' hidden style="display:none"':'')+'><span>'+esc(label)+' · '+g04Rate(row.demand)+' cần</span><label '+(draft.mode==='MANUAL'?'':'hidden')+' data-p03-manual-wrap>Tỷ lệ % <input class="input" type="number" min="0" max="100" data-p03-manual="'+row.id+'" value="'+(draft.manual[row.id]||0)+'"></label><label '+(draft.mode==='PRIORITY'?'':'hidden')+' data-p03-priority-wrap>Ưu tiên <select class="input" data-p03-priority="'+row.id+'">'+[['low','Thấp'],['normal','Vừa'],['high','Cao']].map(([id,n])=>'<option value="'+id+'"'+((draft.priority[row.id]||'normal')===id?' selected':'')+'>'+n+'</option>').join('')+'</select></label><small data-p03-labor-value>'+g04Rate(row.allocated)+' người · '+g04Rate(row.factor*100)+'%</small></div>';
 const groups=laborPresentationGroups(q).map(g=>{
  const name=BUILDINGS.find(b=>b.id===g.id)?.name||g.id;
  const retained=g.rows.some(r=>isRetiredOuterProfile(r.id)&&(r.demand>0||(draft.manual[r.id]||0)>0));
  if(!retained)return '<div data-p03-labor-family="'+g.id+'">'+g.rows.map(row=>controls(row,name,isRetiredOuterProfile(row.id))).join('')+'</div>';
  // Existing owners may have different paid labor profiles. Keep their exact
  // settings editable inside ONE public family, not as extra industry types.
  return '<details data-p03-labor-family="'+g.id+'"><summary>'+esc(name)+' · <span data-p03-family-total>'+esc(laborGroupText(g))+'</span></summary><small>Phân bổ theo lô đã xây; thông số đầu tư cũ được bảo toàn.</small>'+g.rows.map(row=>controls(row,isRetiredOuterProfile(row.id)?'Lô bảo lưu':'Lô tiêu chuẩn')).join('')+'</details>';
 }).join('');
 return '<details data-p03-labor-city="'+esc(cityId)+'"><summary>Phân bổ lao động</summary><small>Đang áp dụng: '+({AUTO:'Tự động',MANUAL:'Theo tỷ lệ',PRIORITY:'Theo ưu tiên'}[active.mode])+' · Xem trước rồi xác nhận để lưu và đổi sản lượng.</small><select class="input" data-p03-labor-mode>'+[['AUTO','Tự động'],['MANUAL','Tỷ lệ theo ngành'],['PRIORITY','Ưu tiên']].map(([id,n])=>'<option value="'+id+'"'+(draft.mode===id?' selected':'')+'>'+n+'</option>').join('')+'</select><small data-p03-labor-result>'+esc(p03LaborText(q))+'</small>'+groups+'<button type="button" class="button" data-action="setLaborAllocation">Áp dụng phân bổ</button></details>';
}
export function refreshP03Labor(state,panel){
 if(!panel)return;const cityId=panel.dataset.p03LaborCity,mode=panel.querySelector('[data-p03-labor-mode]').value;
 const manual=Object.fromEntries([...panel.querySelectorAll('[data-p03-manual]')].map(e=>[e.dataset.p03Manual,Number(e.value)])),priority=Object.fromEntries([...panel.querySelectorAll('[data-p03-priority]')].map(e=>[e.dataset.p03Priority,e.value]));
 for(const e of panel.querySelectorAll('[data-p03-manual-wrap]'))e.hidden=mode!=='MANUAL';
 for(const e of panel.querySelectorAll('[data-p03-priority-wrap]'))e.hidden=mode!=='PRIORITY';
 const result=panel.querySelector('[data-p03-labor-result]');
 try{const q=quoteCityLabor(state,cityId,mode,mode==='PRIORITY'?priority:manual);if(!q)throw Error('Thành đã mất');p03LaborDrafts.set(cityId,{mode,manual,priority});result.textContent=p03LaborText(q);for(const row of q.rows){const el=panel.querySelector('[data-p03-labor-row="'+row.id+'"] [data-p03-labor-value]');if(el)el.textContent=g04Rate(row.allocated)+' người · '+g04Rate(row.factor*100)+'%';}for(const g of laborPresentationGroups(q)){const el=panel.querySelector('[data-p03-labor-family="'+g.id+'"] [data-p03-family-total]');if(el)el.textContent=laborGroupText(g);}}
 catch(e){result.textContent=e.message;for(const el of panel.querySelectorAll('[data-p03-labor-value],[data-p03-family-total]'))el.textContent='—';}
}

// Keep this draft presentation-only; never store it in Save or change the Engine.
function captureLg16Draft(root=document){
 const form=root?.querySelector('form.lg16-composer');if(!form)return null;
 return Object.fromEntries([...form.elements].filter(e=>e.name&&['INPUT','SELECT'].includes(e.tagName)).map(e=>[e.name,e.value]));
}
function restoreLg16Draft(state,root=document,draft=null){
 const form=root?.querySelector('form.lg16-composer');if(!form)return;
 const f=form.elements;
 if(draft){
  for(const [name,value] of Object.entries(draft)){
   const e=f.namedItem(name);if(!e||['troopId','woundUnit'].includes(name))continue;
   if(e.tagName==='SELECT'&&![...e.options].some(o=>o.value===value))continue;
   e.value=value;
  }
  refreshP03Convoy(state,form);
  for(const name of ['troopId','woundUnit'])if(draft[name]&&[...f[name].options].some(o=>o.value===draft[name]))f[name].value=draft[name];
 }
 refreshP03Convoy(state,form);
 if(draft&&((!f.recoveryId.value&&(f.fromCity.value!==draft.fromCity||f.toCity.value!==draft.toCity))||(draft.recoveryId&&f.recoveryId.value!==draft.recoveryId)||(draft.troopId&&f.troopId.value!==draft.troopId)||(draft.kind==='wounded'&&draft.woundUnit&&f.woundUnit.value!==draft.woundUnit))){
  form.querySelector('[type="submit"]').disabled=true;
  form.querySelector('[data-p03-convoy-quote]').textContent='Thành hoặc quân vận tải đã thay đổi. Kiểm tra lại lựa chọn trước khi xuất quân.';
 }
}
export function refreshP03Convoy(state,form,plan=false){
 if(!form)return;
 const f=form.elements,rich=form.classList.contains('lg16-composer');
 if(rich){
  const recovery=!!f.recoveryId.value,kind=recovery?'resource':f.kind.value,origin=recovery?'capital':f.fromCity.value;
  const reserve=cityReserve(state,origin)||{},stock=cityStock(state,origin)||{},wounds=convoyWounds(state,origin);
  const options=(select,rows,placeholder)=>{const prev=select.value,next=[['',placeholder],...rows];if(select.options.length!==next.length||next.some(([id,label],i)=>select.options[i].value!==id||select.options[i].text!==label))select.replaceChildren(...next.map(([id,label])=>new Option(label,id)));if(rows.some(([id])=>id===prev))select.value=prev;else if(rows.length)select.value=rows[0][0];};
  options(f.troopId,TROOPS.filter(t=>t.mobileSourceId&&reserve[t.id]>0).map(t=>[t.id,t.name+' · '+fmt(reserve[t.id])+' quân']),'Chọn quân dự bị');
  options(f.woundUnit,TROOPS.map(t=>[t.id,t.name,wounds.filter(b=>b.unitId===t.id).reduce((n,b)=>n+b.count,0)]).filter(x=>x[2]>0).map(([id,n,v])=>[id,n+' · '+fmt(v)]),'Chọn thương binh');
  form.querySelector('[data-lg16-resource]').hidden=kind!=='resource'||recovery;
  form.querySelector('[data-lg16-wounded]').hidden=kind!=='wounded';
  f.fromCity.disabled=recovery;f.toCity.disabled=recovery;
  if(!recovery){for(const o of f.toCity.options)o.disabled=o.value===origin;if(f.toCity.value===origin)f.toCity.value=[...f.toCity.options].find(o=>!o.disabled)?.value||'';}
  f.count.max=String(reserve[f.troopId.value]||0);
  if(kind==='troops')f.amount.value=f.count.value;
  f.amount.readOnly=kind==='troops';
  form.querySelector('[data-lg16-amount]').hidden=kind==='troops';
  form.querySelector('[data-lg16-count-label]').textContent=kind==='troops'?'Số quân điều động':'Số quân hộ tống';
  form.querySelector('[data-lg16-target]').hidden=kind!=='resource'||recovery;
  form.querySelector('[data-action="planConvoy"]').hidden=kind!=='resource'||recovery;
  form.querySelector('[data-lg16-stock]').textContent='Kho xuất · '+fmt(stock.food||0)+' lương · '+fmt(Object.values(reserve).reduce((a,b)=>a+b,0))+' quân dự bị'+(kind==='resource'&&!recovery?' · '+fmt(stock[f.resource.value]||0)+' '+(RESOURCE_INFO[f.resource.value]?.name||''):'');
 }
 const a=Object.fromEntries(new FormData(form).entries());a.amount=Number(a.amount);a.count=Number(a.count);
 const q=plan?quoteInternalConvoyPlan(state,a,p01ReserveMap(state,a.fromCity),Number(a.targetPct)):quoteConvoyDraft(state,a),el=form.querySelector('[data-p03-convoy-quote]'),submit=form.querySelector('[type="submit"]');
 if(rich&&submit)submit.disabled=!q.ready;
 if(!q.ready){el.textContent=q.reason;return;}
 if(plan)form.elements.amount.value=String(q.amount);
 el.textContent=(plan?'Đề xuất '+fmt(q.amount)+' · ':'')+(rich&&q.kind==='troops'?'Điều động '+fmt(q.count)+' quân':'Quân hộ tống '+fmt(q.count)+' · sức tải '+fmt(q.capacity))+' · lương '+fmt(q.food)+' · đến đích '+formatDuration(q.seconds*1000)+(q.kind==='troops'?'':' · dự kiến hồi quân '+formatDuration(q.seconds*2000));
}

function p01BudgetPanel(state,cityId){
 const reserve=p01ReserveMap(state,cityId),q=cityEconomyForecast(state,cityId,reserve);if(!q)return '';
 return '<details class="p01-budget" data-p01-budget-city="'+esc(cityId)+'"><summary>Quốc chính · dự báo và dự trữ</summary><div class="panel-body"><p data-p01-facts>'+esc(p01ForecastFacts(q))+'</p><small data-p03-supply>'+esc(p03SupplyText(quoteCitySupply(state,cityId)))+'</small>'+p03LaborPanel(state,cityId)+'<small>Ước tính tuyến tính theo tốc độ hiện tại; không tính thay đổi dân tâm, công trình, giao dịch, hàng đến hoặc nợ cũ. Sản xuất offline tối đa 8 giờ; 24 giờ là kịch bản nếu tiếp tục có giờ sản xuất. Dự trữ chỉ tư vấn trong phiên, không khóa chi.</small>'+q.rows.map(row=>'<div class="setting-row" data-p01-budget-resource="'+row.resource+'"><span><b>'+esc(RESOURCE_INFO[row.resource].name)+'</b><small data-p01-budget-value>'+esc(p01ForecastText(row))+'</small></span><label>Dự trữ <select class="input" data-p01-reserve="'+row.resource+'">'+Array.from({length:10},(_,i)=>i*10).map(n=>'<option value="'+n+'"'+(n===row.pct?' selected':'')+'>'+n+'%</option>').join('')+'</select></label></div>').join('')+'<div class="field-row">'+questGo({kind:'event',event:'marketTradeSettled',cityId})+questGo({kind:'event',event:'convoyDelivered',cityId})+'</div></div></details>';
}
export function refreshFoundationForecast(state){
 for(const panel of document.querySelectorAll('details[data-p01-budget-city][open]')){
  const cityId=panel.dataset.p01BudgetCity,reserve=p01ReserveMap(state,cityId);
  for(const select of panel.querySelectorAll('[data-p01-reserve]'))reserve[select.dataset.p01Reserve]=Number(select.value);
  const q=cityEconomyForecast(state,cityId,reserve);
  const facts=panel.querySelector('[data-p01-facts]');if(!q){if(facts)facts.textContent='Thành không còn thuộc quyền quản lý.';continue;}
  if(facts){const v=p01ForecastFacts(q);if(facts.textContent!==v)facts.textContent=v;}
  const supply=panel.querySelector('[data-p03-supply]');if(supply){const v=p03SupplyText(quoteCitySupply(state,cityId));if(supply.textContent!==v)supply.textContent=v;}
  for(const row of q.rows){const el=panel.querySelector('[data-p01-budget-resource="'+row.resource+'"] [data-p01-budget-value]'),v=p01ForecastText(row);if(el&&el.textContent!==v)el.textContent=v;}
 }
}

function capitalEconomyPanel(state){
 const f=capitalEconomyFlow(state);
 const rows=Object.entries(RESOURCE_INFO).map(([k,r])=>'<tr data-g04-resource="'+k+'"><th scope="row">'+premiumIcon(k)+' '+esc(r.short)+'</th><td data-g04-gross="'+f.gross[k]+'">'+g04Rate(f.gross[k])+'</td><td data-g04-recurring="'+f.recurring[k]+'">'+g04Rate(f.recurring[k])+'</td><td class="'+(f.net[k]<0?'g04-deficit':'g04-surplus')+'" data-g04-net="'+f.net[k]+'">'+g04Signed(f.net[k])+'</td><td><span data-g04-stock>'+fmt(state.resources[k])+' / '+fmt(storageCapacity(state,k))+'</span><div class="c05-meter" tabindex="0" data-native-tip="Sức chứa kho: số hiện tại / giới hạn ở ngay phía trên." title="Sức chứa kho"><i data-c05-stock-bar style="width:'+city05StockPct(state.resources[k],storageCapacity(state,k))+'%"></i></div></td></tr>').join('');
 const factArt={population:'heroes',labor:'army',tax:'gold',morale:'hp'},factTips={population:'Dân số hiện tại / sức chứa của thành chính.',labor:'Lao động có thể huy động / tổng nhu cầu của công trình sản xuất.',tax:'Mức thuế thực tế đang áp dụng tại thành chính.',morale:'Dân tâm hiện tại và biến động mỗi giờ.'};
 const facts=Object.entries(g04Facts(state,f)).map(([key,[label,value]])=>'<div class="native-fact gvs-economy-fact" tabindex="0" data-g04-fact="'+key+'" data-native-tip="'+esc(factTips[key])+'">'+(key==='morale'?factoryHud('morale','hp','factory-combat-hud'):constructionResourceIcon(factArt[key]))+'<small>'+esc(label)+'</small><b>'+esc(value)+'</b></div>').join('');
 return '<div class="production-list g04-economy"><h3>Thu chi thành chính · mỗi giờ</h3><div class="g04-economy-facts">'+facts+'</div><table class="g04-flow-table"><thead><tr><th>Tài nguyên</th><th tabindex="0" data-native-tip="Tổng sản lượng theo giờ trước chi phí duy trì.">Thu/giờ</th><th tabindex="0" data-native-tip="Chi phí duy trì theo giờ.">Chi/giờ</th><th tabindex="0" data-native-tip="Thu trừ chi. Giá trị âm thể hiện thiếu hụt.">Ròng/giờ</th><th tabindex="0" data-native-tip="Lượng đang có và mức tối đa của kho.">Kho hiện tại / giới hạn</th></tr></thead><tbody>'+rows+'</tbody></table><details class="c05-explanation"><summary>Cách tính thu chi</summary><p class="tiny" data-g04-note>'+esc(g04Note(f))+'</p></details>'+p01BudgetPanel(state,'capital')+'</div>';
}
// Existing shell refresh cadence (9s). Do not rebuild a drawer, move focus, or run a second simulation.
function syncCapitalEconomyPanel(state,gross){
 const panel=document.querySelector('.g04-economy');
 if(!panel||!panel.getClientRects().length)return;
 const f=capitalEconomyFlow(state,gross),set=(el,value)=>{if(el&&el.textContent!==value)el.textContent=value;};
 for(const [key,[,value]] of Object.entries(g04Facts(state,f)))set(panel.querySelector('[data-g04-fact="'+key+'"] b'),value);
 for(const k of Object.keys(RESOURCE_INFO)){
  const row=panel.querySelector('[data-g04-resource="'+k+'"]');if(!row)continue;
  for(const [field,value] of [['gross',f.gross[k]],['recurring',f.recurring[k]],['net',f.net[k]]]){
   const cell=row.querySelector('[data-g04-'+field+']');if(!cell)continue;
   const attr='data-g04-'+field;if(cell.getAttribute(attr)!==String(value))cell.setAttribute(attr,String(value));
   set(cell,field==='net'?g04Signed(value):g04Rate(value));
   if(field==='net'){cell.classList.toggle('g04-deficit',value<0);cell.classList.toggle('g04-surplus',value>=0);}
  }
  set(row.querySelector('[data-g04-stock]'),fmt(state.resources[k])+' / '+fmt(storageCapacity(state,k)));const bar=row.querySelector('[data-c05-stock-bar]');if(bar)bar.style.width=city05StockPct(state.resources[k],storageCapacity(state,k))+'%';
 }
 set(panel.querySelector('[data-g04-note]'),g04Note(f));
}

export function refreshSourceSpellQuote(state){
 const select=document.querySelector('#spell-id'),hero=document.querySelector('#spell-hero'),target=document.querySelector('#spell-target'),hint=document.querySelector('[data-source-spell-quote]'),button=document.querySelector('[data-action="strategicCast"]');
 if(select&&hero&&target&&hint&&button){
  const rule=strategicQuote().find(x=>x.id===Number(select.value));if(rule?.scope==='own')target.value='capital';
  target.disabled=rule?.scope==='own';
  const q=quoteSourceSpell(state,select.value,hero.value,target.value,state.lastTickAt);
  Object.assign(city05SpellDraft,{hero:hero.value,spell:Number(select.value),target:target.value});
  hint.textContent=q.ready?'Sẵn sàng · Dùng 1 phù':q.reason;hint.dataset.ready=String(q.ready);
  const root=hint.closest('.c05-magic');
  if(root&&rule){
   const h=state.heroes.find(x=>x.id===hero.value),item=city05SpellItem(rule.id),owned=item?state.items.filter(id=>id===item.id).length:0,reserved=item?reservedQuestItemCount(state,item.id):0;
   const commander=h?heroCombatDetails(h,state).commander:null,mp=commander?.mana??0,max=commander?.maxMana??0,dao=commander?.finalStats?.commandDaoPhap??0;
   const html=(key,markup)=>{const el=root.querySelector(key);if(el&&el.dataset.c05Markup!==markup){el.innerHTML=markup;el.dataset.c05Markup=markup;}};
   html('[data-c05-caster-art]',governorPortrait(state,h,'full'));
   html('[data-c05-caster-facts]','<div class="c05-hero-level">'+esc(h?governorHeroName(h):'Chưa chọn')+' · Cấp '+fmt(h?.level||0)+'</div><div class="c05-meter-label">'+constructionResourceIcon('mp')+' MP <b>'+fmt(mp)+' / '+fmt(max)+'</b></div><div class="c05-meter"><i style="width:'+city05StockPct(mp,max)+'%"></i></div><div class="c05-meter-label">'+constructionResourceIcon('tech')+' Đạo pháp <b class="'+(dao>=rule.dao?'c05-good':'c05-bad')+'">'+fmt(dao)+'</b></div>');
   const cooldownUntil=Number(state.gameplay.itemCooldowns?.[String(rule.id)]||0),remainingCd=Math.max(0,cooldownUntil-state.lastTickAt);
   html('[data-c05-spell-detail]','<div class="c05-selected-spell">'+city05SpellIcon(rule.id)+'<div><h3>'+esc(rule.name)+'</h3><small>'+esc(rule.description)+'</small></div></div><div class="c05-spell-metrics"><span>MP <b class="'+(mp>=rule.mp?'c05-good':'c05-bad')+'">'+fmt(rule.mp)+'</b></span><span>Đạo pháp <b class="'+(dao>=rule.dao?'c05-good':'c05-bad')+'">'+fmt(rule.dao)+'</b></span><span>Phù <b class="'+(owned>reserved?'c05-good':'c05-bad')+'">'+fmt(Math.max(0,owned-reserved))+'/'+fmt(owned)+'</b></span><span>Phạm vi <b>'+fmt(rule.range)+' ô</b></span><span>Hiệu lực <b>'+(rule.hours?rule.hours+' giờ':'Tức thời')+'</b></span><span class="gvs-cooldown" tabindex="0" data-active="'+(remainingCd>0)+'" data-native-tip="'+esc('Thời gian hồi chiêu sau khi dùng: '+rule.cd+' giờ. '+(remainingCd?'Còn '+city05Duration(remainingCd):'Không còn hồi chiêu. Vẫn cần đủ điều kiện thi triển.'))+'">'+factoryHud('cooldown','auto','factory-combat-hud')+'Hồi chiêu <b>'+(remainingCd?city05Duration(remainingCd):rule.cd+' giờ')+'</b></span></div>');
   const site=target.value==='capital'?{name:state.profile.name}:WORLD_NODES.find(x=>x.id===target.value),effects=(target.value==='capital'?state.gameplay.strategic.effects:state.gameplay.strategic.npc?.[target.value]?.effects||[]).filter(e=>e.expiresAt>Math.floor(state.lastTickAt/1000));
   html('[data-c05-target]','<div class="c05-target-card">'+city05Art('citadel',1)+'<div><b>'+esc(site?.name||'Chưa chọn')+'</b><small>'+esc(target.value==='capital'?'Kinh đô':'Danh thành NPC')+(Number.isFinite(q.distance)?' · '+q.distance+' ô':'')+'</small></div></div>'+(effects.length?'<div class="c05-active-effects">'+effects.map(e=>{const def=strategicQuote().find(x=>x.id===Number(e.spellId)),duration=city05Duration(e.expiresAt*1000-state.lastTickAt),tone=Number(e.spellId)===4568||Number(e.value)<0?'harm':e.kind==='buff'&&Number(e.value)>0?'benefit':'neutral';return '<span tabindex="0" data-gvs-effect="'+tone+'" data-native-tip="'+esc((def?.name||'Tiên thuật đang hiệu lực')+' · '+(def?.description||'')+' · Còn '+duration)+'">'+(tone==='harm'?factoryHud('debuff','guard','factory-combat-hud'):'')+city05SpellIcon(e.spellId)+'<small>'+esc(duration)+'</small></span>';}).join('')+'</div>':''));
   for(const tile of root.querySelectorAll('[data-c05-spell]')){
    tile.setAttribute('aria-pressed',String(Number(tile.dataset.c05Spell)===rule.id));
    tile.dataset.gvsCooling=String(Number(state.gameplay.itemCooldowns?.[tile.dataset.c05Spell]||0)>state.lastTickAt);
    const source=city05SpellItem(tile.dataset.c05Spell),count=source?state.items.filter(id=>id===source.id).length:0;tile.querySelector('.c05-spell-count').textContent=fmt(count);
   }
   if(!root.dataset.c05Wired){root.dataset.c05Wired='1';root.addEventListener('click',event=>{const tile=event.target.closest('[data-c05-spell]');if(!tile)return;const field=root.querySelector('#spell-id');field.value=tile.dataset.c05Spell;field.dispatchEvent(new Event('change',{bubbles:true}));});}
  }
  button.disabled=!q.ready;button.title=q.ready?'Thi triển 1 phù':q.reason;
 }
 for(const b of document.querySelectorAll('[data-action="useItem"][data-kind="strategicScroll"]')){
  const box=b.closest('.inventory-item');if(!box)continue;const item=ITEMS.find(i=>i.id===b.dataset.item),rule=itemUseRule(item);if(!rule)continue;
  const h=box.querySelector('[data-item-target]'),n=box.querySelector('[data-item-node]');
  const q=quoteSourceSpell(state,rule.spellId,h?.value,rule.scope==='own'?'capital':n?.value,state.lastTickAt);b.disabled=!q.ready;b.title=q.ready?'Dùng 1 phù':q.reason;
  let text=box.querySelector('[data-source-scroll-quote]');if(!text){text=document.createElement('small');text.dataset.sourceScrollQuote='';b.before(text);}text.textContent=q.ready?'Sẵn sàng · 1 phù · '+q.rule.mp+' MP':q.reason;
 }
}
export function cityManagementContent(state, now) {
 return `${tutorialPanel(state)}${satelliteManagementPanel(state)}${governancePanel(state,now)}${queuePanel(state,now)}${renderGameplayExpansion(state,'city',{})}${capitalEconomyPanel(state)}`;
}

function cityScreen(state, now, uiState={}, commandsOnly=false) {
  const constructionRows=allConstructionQueues(state),constructionCount=constructionRows.filter(({queue})=>!queue.cityId).length,constructionCap=constructionQueueCapacity(state,now),constructionFull=constructionCount>=constructionCap;
  const palace=uiState.cityZone==='palace',cityZone=uiState.cityZone==='outer'?'outer':'inner';
  const innerPage=!palace&&uiState.cityInnerPage===2?2:1;
  const golden=!palace&&goldenScene(cityZone,innerPage),artZone=golden?'golden':cityZone;
  const selectedPlot=uiState.cityPlotId;
  const buildTarget=uiState.cityBuildTarget,buildPlan=buildTarget?cityConstructionPlan(state,buildTarget,now):null;
  const eligibleSites=new Set((buildPlan?.empty||[]).map(x=>x.id));
  const allPlots={...Object.fromEntries(Object.entries(CITY_R9_LAYOUT).filter(([id])=>!['citadel','wall'].includes(id)).map(([id,v])=>['b-'+id,v])),...CITY_EXTRA_LAYOUT,...P01_SECOND_INNER_LAYOUT};
  const pagePlots=Object.keys(allPlots).filter(id=>cityPlotZone(id)===cityZone&&(cityZone==='outer'||cityInnerPage(id)===innerPage));
  const pageOpen=pagePlots.filter(id=>cityPlotUnlocked(state,id)).length,pageBuilt=pagePlots.filter(id=>cityPlotRecord(state,id)).length;
  const cityArea=palace?'Cung điện':cityZone==='outer'?'Ngoại thành':innerPage===2?'Nội thành II':'Nội thành I';
  const guide=newPlayerGuide(state);
  const guideDetail=g00GuideDetail(guide),guideTarget=guideQuestObjective(guide),guideBuilding=guideTarget?.kind==='building'?BUILDINGS.find(b=>b.id===guideTarget.id):null;
  const guidePurpose=guideBuilding?'<div class="city-guide-purpose"><b>'+esc(guideBuilding.name)+' · '+esc(guideTarget.goal?'Mục tiêu cấp '+guideTarget.goal:'Cấp '+(highestBuildingLevel(state,guideBuilding.id)+1))+'</b><span>'+esc(P2_BUILDING_ROLES[guideBuilding.id]||guideBuilding.name)+'</span><small>Xem vị trí, lợi ích và chi phí trước khi xác nhận xây dựng.</small></div>':'';
  const guideHud='<div class="art01-guide city-r1-quest city-r3-card" data-g00-progress="'+guide.progress+'"><div><small>'+premiumIcon('quests')+esc(guide.chapterLabel||(guide.complete?'CHÍNH TUYẾN':'TÂN THỦ '+guide.progress+'/'+guide.total))+'</small><b>'+esc(guide.title)+'</b><span class="city-r1-quest-desc" title="'+esc(guide.description)+'">' +esc(guide.description)+'</span>'+guidePurpose+(guideDetail?'<details class="city-r1-quest-detail"><summary>Chi phí / thưởng</summary><div>'+esc(guideDetail)+'</div></details>':'')+'</div>'+g00GuideButton(guide)+'</div>';
  const capitalJobs=constructionRows.filter(({queue})=>!queue.cityId);
  const queueHud=`<section class="city-queue-hud" aria-label="Hàng đợi xây dựng"><button class="button small city-queue-toggle" data-hud-key="cityQueue" aria-pressed="true" aria-label="Thợ xây" title="Ẩn/hiện hàng đợi">${gvsHammerIcon()} <b>${constructionCount}/${constructionCap}</b></button><div class="city-queue-body">${capitalJobs.map(row=>constructionJobCard(state,row,now)).join('')||'<small>Thợ xây rảnh</small>'}</div></section>`;
  const cityPurpose=b=>b.id==='citadel'?'capital':['academy','altar','manor','hostel'].includes(b.id)?'immortal':['barracks','training','clinic','wall','watch','workshop','skirmisher','stable'].includes(b.id)?'military':'economy';
  const cityPurposeLabels={capital:'Trung tâm',economy:'Nội chính & kinh tế',military:'Quân vụ & phòng thủ',immortal:'Tu tiên & khoa kỹ'};
  const directory=!uiState.cityDirectoryOpen?'':Object.entries(cityPurposeLabels).map(([group,label])=>{
    const rows=PUBLIC_BUILDINGS.filter(b=>cityPurpose(b)===group);
    return `<section data-city174-purpose="${group}"><h4>${esc(label)} <small>${rows.length}</small></h4><div class="art01-directory-grid">${rows.map(b=>{
      const plan=cityConstructionPlan(state,b.id,now),lv=highestBuildingLevel(state,b.id),site=plan.existing[0]?.id||plan.empty[0]?.id,quote=p3BuildingQuote(state,site?quoteCityPlot(state,site,cityPlotRecord(state,site)?.buildingId||b.id):quoteBuilding(state,b.id),now),pending=plan.pending.length>0||!!plan.existing[0]?.busy||plan.fixed&&constructionRows.some(({queue:r})=>!r.cityId&&r.buildingId===b.id);
      const noSite=!plan.fixed&&!site&&!pending;
      const status=pending?'Đang xây':noSite?'Không còn ô phù hợp':quote.maxed?'Tối đa':quote.locked?'Xem điều kiện':constructionFull?'Bận thợ xây':!isAffordable(state,quote.cost)?'Thiếu vật tư':lv?'Xem nâng cấp':'Xem xây mới';
      const tone=pending?'busy':quote.maxed?'max':noSite||quote.locked||constructionFull||!isAffordable(state,quote.cost)?'locked':'ready';
      return cityCatalogueTile({id:esc(b.id),art:esc(assetUrl(citySceneBuildingArt(b.id,lv,artZone))),name:esc(b.name),level:esc(lv?'Cấp '+lv+'/'+b.maxLevel:'Chưa xây'),status:esc(status),tone});
    }).join('')}</div></section>`;
  }).join('');
  const directoryPane=uiState.cityDirectoryOpen?`<aside class="art01-directory" role="region" aria-label="Danh sách công trình"><header><b>Chọn công trình → chọn vị trí</b><button class="art01-close" data-action="cityDirectory" aria-label="Đóng danh sách">×</button></header><div class="art01-directory-body">${directory}</div></aside>`:'';
  const selected=BUILDINGS.find(b=>b.id===uiState.cityBuildingId);
  const q=selected?p3BuildingQuote(state,quoteBuilding(state,selected.id),now):null;
  const selectedLevel=selected?(state.levels[selected.id]||0):0;
  const selectedArt=selected?cityBuildingArtPath(selected.id,selectedLevel):'';
  const busy=constructionFull;
  const selectedPending=selected&&constructionRows.some(({queue:r})=>!r.cityId&&r.buildingId===selected.id&&(!r.plotId||r.primary));
  const block=q&&(busy||selectedPending||q.maxed||q.locked||!isAffordable(state,q.cost));
  const reason=golden?courtBlock(state,q,selectedPending,constructionCount,constructionCap):q?(selectedPending?'Đang thi công':busy?'Thợ xây đang bận':q.maxed?'Đã đạt cấp tối đa':q.locked?'Chưa đủ điều kiện':!isAffordable(state,q.cost)?'Chưa đủ vật tư để nâng cấp':'Sẵn sàng'):'';
  const shortcut=selected?cityBuildingShortcut(selected.id,selectedLevel):'';
  const legacyConfirm=selected?button('upgrade',selectedLevel?'Xác nhận nâng cấp':'Xác nhận xây',Boolean(block),'button art01-upgrade',`data-building="${esc(selected.id)}"`):'';
  const legacyInspector=selected?`<aside class="art01-inspector city-r1-inspector" role="region" aria-label="Công trình đã chọn"><button data-action="cityClose" class="art01-close" aria-label="Đóng">×</button><div class="art01-building-detail">${cityDecisionHead(state,selected,selectedLevel,q,selected.id==='citadel'?'Cung điện':CITY_OUTER_IDS.includes(outerConstructionFamily(selected.id))?'Ngoại thành':'Nội thành',uiState.cityQuestBuilding?.id===selected.id?uiState.cityQuestBuilding:null,golden?'golden':null)}${shortcut}<details class="city-secondary-build"><summary>Chức năng và thông số đầy đủ</summary>${p2BuildingPanel(selected,selectedLevel,state,now)}</details></div>${cityConfirmFooter(state,selected,q,!block,legacyConfirm,reason,constructionCount,constructionCap)}</aside>`:'';
  const chosenPlot=selectedPlot&&Object.hasOwn(allPlots,selectedPlot)?selectedPlot:null;
  const plotRecord=chosenPlot?cityPlotRecord(state,chosenPlot):null;
  const plotOrdinal=chosenPlot?pagePlots.indexOf(chosenPlot)+1:0;
  const selectedPlotQueue=chosenPlot?constructionRows.map(row=>row.queue).find(q=>!q.cityId&&(q.plotId===chosenPlot||q.primarySite===chosenPlot||Boolean(plotRecord?.primary&&q.buildingId===plotRecord.buildingId&&!q.plotId))):null;
  const plotPending=Boolean(selectedPlotQueue),plotOpen=chosenPlot&&cityPlotUnlocked(state,chosenPlot);
  const plotChoices=chosenPlot?(plotRecord?[plotRecord.buildingId]:plotPending?[selectedPlotQueue.buildingId]:cityPlotChoices(state,chosenPlot)):[];
  // Four actual construction families; legacy profiles only when already built or queued.
  const groupOuterChoices=cityZone==='outer'&&plotOpen&&!plotRecord&&!plotPending;
  const outerResources=['food','timber','stone','iron'];
  const outerFamily=id=>BUILDINGS.find(b=>b.id===id)?.effect;
  const questBuilding=uiState.cityQuestBuilding,questId=questBuilding?.id;
  const grouped=groupOuterChoices?outerResources.flatMap(resource=>plotChoices.filter(id=>outerFamily(id)===resource)).concat(plotChoices.filter(id=>!outerResources.includes(outerFamily(id)))):plotChoices;
  const activeType=plotRecord?.buildingId||selectedPlotQueue?.buildingId||(grouped.includes(uiState.cityBuildTarget)?uiState.cityBuildTarget:grouped.includes(questId)?questId:null);
  const questFocus=!!activeType&&!plotRecord&&!plotPending;
  const activeQuote=activeType&&plotOpen?p3BuildingQuote(state,quoteCityPlot(state,chosenPlot,activeType),now):null;
  const activeReady=!!activeQuote&&!busy&&!selectedPlotQueue&&!activeQuote.maxed&&!activeQuote.locked&&isAffordable(state,activeQuote.cost);
  const activeConfirm=activeQuote?button('upgradePlot',plotRecord?'Xác nhận nâng cấp':'Xác nhận xây',!activeReady,'button small city-r1-build-action',`data-plot="${esc(chosenPlot)}" data-building="${esc(activeType)}"`):'';
  const orderedPlotChoices=activeType?[activeType]:[];
  const categories=!golden?[]:[['all','Tất cả'],['economy','Kinh tế'],['military','Quân vụ'],['immortal','Tu tiên']].filter(([key])=>key==='all'||grouped.some(id=>cityPurpose(BUILDINGS.find(b=>b.id===id))===key));
  const pickerTools=golden?'<nav class="gold-picker-tools" aria-label="Lọc công trình">'+categories.map(([key,label])=>'<button type="button" data-action="cityPurpose" data-purpose="'+key+'" aria-pressed="'+(key==='all')+'">'+label+'</button>').join('')+'</nav>':'<small>Chọn công trình phù hợp với ô này</small>';
  const plotPicker=plotOpen&&!plotRecord&&!plotPending?'<div class="city-plot-picker">'+pickerTools+'<div class="city-plot-types">'+grouped.map(id=>{const b=BUILDINGS.find(x=>x.id===id),q=p3BuildingQuote(state,quoteCityPlot(state,chosenPlot,id),now);return '<button class="city-plot-type" '+(golden?'data-group="'+cityPurpose(b)+'" title="'+esc(courtBlock(state,q,false,constructionCount,constructionCap))+'" ':'')+'data-action="cityChooseType" data-building="'+esc(id)+'" data-plot="'+esc(chosenPlot)+'" aria-pressed="'+(activeType===id)+'"><img src="'+esc(assetUrl(citySceneBuildingArt(id,0,artZone,chosenPlot)))+'" alt=""><b>'+esc(b.name)+'</b><small>'+esc(golden&&q?.primaryPending?'Đang xây ở ô khác':q?.locked?(golden?'Xem điều kiện':'Điều kiện'):constructionFull?'Bận thợ':isAffordable(state,q?.cost)?'Có thể xây':'Thiếu vật tư')+'</small></button>';}).join('')+'</div></div>':'';
  const pickerMarkup=activeType&&plotPicker?'<details class="city-other-builds"><summary>Đổi loại công trình ('+grouped.length+')</summary>'+plotPicker+'</details>':plotPicker;
  const selectedBuilding=BUILDINGS.find(b=>b.id===activeType),activeStatus=golden?courtBlock(state,activeQuote,plotPending,constructionCount,constructionCap):activeReady?'Sẵn sàng':selectedPlotQueue?'Đang thi công':busy?'Hết thợ xây':activeQuote?.maxed?'Đã tối đa':activeQuote?.locked?'Chưa đủ điều kiện':'Thiếu vật tư';
  const demolishBlocked=plotRecord?demolitionReason(state,chosenPlot):'';
  const plotInspector=chosenPlot?`<aside class="art01-inspector art10-plot-inspector city-r1-inspector" data-plot-mode="${plotRecord?'built':'empty'}" role="region" aria-label="Ô xây dựng"><button data-action="cityClose" class="art01-close" aria-label="Đóng">×</button><div class="art01-building-detail">${activeQuote&&selectedBuilding?cityDecisionHead(state,selectedBuilding,plotRecord?.level||0,activeQuote,cityArea+' · Lô '+plotOrdinal,questId===activeType?questBuilding:null,artZone,chosenPlot):'<small class="city-r3-plot-tag">Lô '+plotOrdinal+' · '+esc(cityArea)+'</small><h3>Chọn công trình</h3>'}${plotPending?'<p class="p01-inspector-queue">Đang thi công · <b data-queue-time="'+selectedPlotQueue.finishAt+'">'+esc(formatDuration(Math.max(0,selectedPlotQueue.finishAt-now)))+'</b>'+cityQueueProgress(selectedPlotQueue,now)+'</p>':''}${!plotOpen?'<p>'+(cityZone==='outer'?'Nâng cấp Tử Vi Thành để mở thêm đất ngoại thành.':'Cần Tử Vi Thành cấp '+cityInnerRequiredLevel(chosenPlot)+' để mở ô này.')+'</p>':!activeType?pickerMarkup:''}${activeQuote&&selectedBuilding?citySiteControls(state,activeType,chosenPlot,now)+pickerMarkup+(plotRecord?cityBuildingShortcut(activeType,plotRecord.level):'')+'<details class="city-secondary-build"><summary>Chức năng và thông số đầy đủ</summary>'+p2BuildingPanel(selectedBuilding,plotRecord?.level||0,state,now)+'</details>':''}${plotRecord?`<details class="art11-plot-actions city-r3-danger"><summary>Quản lý ô đất · ${demolishBlocked?'Chưa thể phá dỡ':'Có thể phá dỡ'}</summary><div class="city-demolition-state" tabindex="0" data-native-tip="${esc(demolishBlocked||'Phá dỡ không hoàn trả tài nguyên.')}">${button('demolishPlot','Phá dỡ',!!demolishBlocked,'button small art11-demolish',`data-plot="${esc(chosenPlot)}" aria-describedby="city-demolition-reason"`)}<small id="city-demolition-reason" data-demolition-reason>${esc(demolishBlocked||'Không hoàn trả tài nguyên; sản lượng và sức chứa có thể giảm.')}</small></div></details>`:''}</div>${activeConfirm?cityConfirmFooter(state,selectedBuilding,activeQuote,activeReady,activeConfirm,activeStatus,constructionCount,constructionCap):''}</aside>`:'';
  const inspector=plotInspector||legacyInspector;
  const hasSelection=Boolean(selected||chosenPlot||uiState.cityDirectoryOpen);
  const governor=state.heroes.find(h=>h.id===state.d08Runtime?.governors?.capital);
  const actions=[
    ['government','Quản thành','manage','production'],
    ['barracks','Luyện quân','army','train'],
    ['academy','Khoa kỹ','tech',''],
    ['manor','Thần tiên','heroes',''],
  ];
  const quickActions=actions.map(([id,label,view,tab])=>'<button class="city-r3-shortcut" data-action="cityUseBuilding" data-city-view="'+view+'" data-city-tab="'+tab+'"><img src="'+esc(golden?citySceneBuildingArt(id,state.levels[id]||1,artZone):assetUrl(cityBuildingArtPath(id)))+'" alt=""><b>'+(golden&&id==='government'?'Sản xuất':label)+'</b></button>').join('');
  const currentGovernorProfile=activeGovernorProfile(state,'capital');
  // TCR01: canonical data/action handlers stay in this renderer; components are presentation only.
  const commands=cityContext({mode:uiState.cityDirectoryOpen?'catalog':hasSelection?'detail':'idle',body:directoryPane||inspector||'',notice:!uiState.cityDirectoryOpen&&demolishBlocked?'<div class="city-demolition-blocked" role="status"><b>Phá dỡ:</b> '+esc(demolishBlocked)+'</div>':''});
  const dock=cityCommandDock({queue:'',guide:guideHud,guideActive:guide.complete?'0':'1',shortcuts:quickActions,governor:governorQuickButton(state,golden),specialty:currentGovernorProfile?'<small class="city174-specialty">'+esc(governorSpecialtyLabel(currentGovernorProfile))+'</small>':''});
  if (commandsOnly) return commands;
  const markers=BUILDINGS.filter(b=>cityZone==='inner'&&innerPage===1&&['citadel','wall'].includes(b.id)).map((b,i)=>{
    const level=state.levels[b.id]||0,quote=quoteBuilding(state,b.id);
    const artPath=cityBuildingArtPath(b.id,level);
    const art=`<img src="${esc(assetUrl(artPath))}" alt="" aria-hidden="true" loading="lazy" decoding="async">`;
    const construction=constructionRows.find(({queue:q})=>!q.cityId&&q.buildingId===b.id&&(!q.plotId||q.primary))?.queue;
    if(golden)return goldenMarker(b.id,b,level,construction,level>0||!quote.locked,uiState.cityBuildingId===b.id,true,false);
    const visualState=construction?'building':level?'built':'foundation';
    const status=construction?'Đang thi công':quote.maxed?'Đã tối đa':quote.locked?'Chưa mở':constructionFull?'Đã dùng hết hàng đợi':!isAffordable(state,quote.cost)?'Thiếu tài nguyên':level?'Nâng cấp':'Đặt nền móng';
    const tip=`${b.name} · Cấp ${level}/${b.maxLevel} · ${costText(quote.cost)} · ${formatDuration(quote.seconds*1000)}${quote.requirementText&&quote.requirementText!=='—'?` · ${quote.requirementText}`:''}`;
    const [x,y,w,h]=cityDisplayLot(b.id,cityZone,CITY_R9_LAYOUT[b.id]||[720,380,140,100]);
    const tier=buildingArtTier(level);
    return `<button class="city-building building-card" data-action="citySelect" data-building="${esc(b.id)}" data-building-state="${visualState}" data-art-tier="${tier}" data-unlocked="${level>0||!quote.locked}" aria-pressed="${uiState.cityBuildingId===b.id}" style="--slot:${i};--bx:${x/14.4}%;--by:${y/7.6}%;--depth:${Math.round(y)};--lot-w:${w/14.4}%;--lot-h:${h/7.6}%" title="${esc(tip)}" aria-label="${esc(tip)}"><span class="city-building-art">${art}</span><span class="city-building-info"><b>${esc(b.name)}</b><small>C.${level} · ${status}</small></span><span class="city-building-level">${level|| (quote.locked ? '·' : '+')}</span>${construction?`<span class="city176-work-fx" aria-hidden="true"><i></i></span><span class="art09-build-timer" data-queue-time="${construction.finishAt}">${formatDuration(Math.max(0,construction.finishAt-now))}</span>${cityQueueProgress(construction,now)}`:''}</button>`;
  }).join('');
  const freeMarkers=pagePlots.map((id,i)=>{
    const oldLot=allPlots[id];
    const [x,y,w,h]=cityDisplayLot(id,cityZone,oldLot);
    const p=cityPlotRecord(state,id),plotQueue=constructionRows.map(row=>row.queue).find(q=>!q.cityId&&(q.plotId===id||q.primarySite===id||Boolean(p?.primary&&q.buildingId===p.buildingId&&!q.plotId))),pending=Boolean(plotQueue),kind=p?.buildingId||(pending?plotQueue.buildingId:null),b=BUILDINGS.find(b=>b.id===kind),lv=p?.level||0,unlocked=cityPlotUnlocked(state,id);
    if(golden)return goldenMarker(id,b,lv,plotQueue,unlocked,selectedPlot===id,p?.primary,eligibleSites.has(id));
    const title=b?b.name+' · cấp '+lv:unlocked?'Đất trống':cityZone==='inner'?'Đất chưa mở · Tử Vi Thành cấp '+cityInnerRequiredLevel(id):'Đất chưa mở';
    return `<button class="city-building building-card city-extra-plot" data-action="cityPlotSelect" data-plot="${id}" ${p?.primary?`data-building="${esc(p.buildingId)}"`:''} data-occupied="${!!p}" data-build-eligible="${eligibleSites.has(id)}" data-type="${esc(outerConstructionFamily(kind)||'')}" data-building-state="${pending?'building':lv?'built':'foundation'}" data-unlocked="${unlocked}" data-art-tier="${buildingArtTier(lv)}" aria-pressed="${selectedPlot===id}" style="--bx:${x/14.4}%;--by:${y/7.6}%;--depth:${Math.round(y)};--lot-w:${w/14.4}%;--lot-h:${h/7.6}%" title="${esc(title)}" aria-label="${esc(title)}">${b?`<span class="city-building-art"><img src="${esc(assetUrl(citySceneBuildingArt(b.id,lv,artZone)))}" alt="" loading="eager"></span>`:''}<span class="city-building-info"><b>${esc(b?b.name:title)}</b></span><span class="city-building-level">${pending?'⚒':lv||(unlocked?'+':'<svg class="city-plot-lock" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M5 7V5a3 3 0 0 1 6 0v2"/><rect x="3" y="7" width="10" height="7" rx="1.5"/></svg>')}</span>${pending?`<span class="city176-work-fx" aria-hidden="true"><i></i></span><span class="art09-build-timer" data-queue-time="${plotQueue.finishAt}">${formatDuration(Math.max(0,plotQueue.finishAt-now))}</span>${cityQueueProgress(plotQueue,now)}`:''}</button>`;
  }).join('');
  const resources=cityZone==='outer' ? cityProductionRows(state) : '';
  const zoneHelp=palace?'Cung điện · quản lý toàn thành':cityZone==='outer'?'Ngoại thành · sản xuất tài nguyên':innerPage===2?'Nội thành II · đất mở rộng':'Nội thành I · công trình chính';
  const zoneSummary=(zone,page)=>{const ids=Object.keys(allPlots).filter(id=>cityPlotZone(id)===zone&&(zone==='outer'||cityInnerPage(id)===page));return {built:ids.filter(id=>cityPlotRecord(state,id)).length,open:ids.filter(id=>cityPlotUnlocked(state,id)).length,total:ids.length};};
  const zones=[['inner','Nội thành I','Dân cư · kho · quân sự',1],['inner2','Nội thành II','Đất mở rộng · nhà dân · doanh trại',2],['outer','Ngoại thành','Lương · gỗ · đá · đồng',1]];
  const palaceQuote=quoteBuilding(state,'citadel'),palaceLv=state.levels.citadel||0;
  const nextEffects=d08Level('building','citadel',palaceLv+1)?.effects||{},currentEffects=d08Level('building','citadel',palaceLv)?.effects||{};
  const palaceDelta=['outerPlots','buildQueueCap','satelliteSlots'].filter(k=>Number.isFinite(nextEffects[k])&&nextEffects[k]!==currentEffects[k]).map(k=>'<span>'+esc(P2_EFFECT_LABELS[k]||k)+' <b>'+fmt(currentEffects[k]||0)+' → '+fmt(nextEffects[k])+'</b></span>').join('');
  const terrain=(zone,page)=>esc(assetUrl(cityResetTerrain(zone,page)));
  const palaceOverview='<section class="city-palace-overview" data-city-palace><div class="city-palace-hero" style="--palace-ground:url(&quot;'+esc(assetUrl('./assets/city-panorama.jpg'))+'&quot;)"><div class="city-palace-art"><img src="'+esc(assetUrl(cityBuildingArtPath('citadel',palaceLv)))+'" alt="Tử Vi Thành"></div><div class="city-palace-title"><small>KINH ĐÔ · '+esc(state.profile.name)+'</small><h2>Tử Vi Thành <em>· Cấp '+fmt(palaceLv)+'</em></h2><p>Trung tâm điều hành, mở rộng lãnh thổ và phát triển quân đội.</p><div class="city-palace-delta">'+(palaceDelta||'<span>'+esc(palaceQuote?.maxed?'Đã đạt cấp tối đa':'Xem điều kiện và lợi ích cấp tiếp theo')+'</span>')+'</div>'+button('cityLocate','Xem nâng cấp cung điện',false,'button','data-building="citadel"')+'</div><div class="city-palace-facts"><div><small>Dân số</small><b>'+fmt(state.population)+' / '+fmt(capitalPopulationCapacity(state))+'</b><progress value="'+Math.min(state.population,capitalPopulationCapacity(state))+'" max="'+Math.max(1,capitalPopulationCapacity(state))+'"></progress></div><div><small>Lao động</small><b>'+esc(g04Facts(state,{tax:0,moralePerHour:0}).labor[1])+'</b></div><div><small>Thợ xây</small><b>'+constructionCount+' / '+constructionCap+' đang bận</b></div></div></div><div class="city-palace-zones">'+zones.map(([zone,name,description,page])=>{const z=zoneSummary(zone==='outer'?'outer':'inner',page);return '<button data-action="cityZone" data-zone="'+zone+'" class="city-palace-zone"><img src="'+terrain(zone==='outer'?'outer':'inner',page)+'" alt=""><div><b>'+name+'</b><span>'+description+'</span><small>'+z.built+' / '+z.open+' ô đã xây · '+(z.total-z.open)+' chưa mở</small></div></button>';}).join('')+'</div></section>';
  const regionStats=zoneSummary(cityZone,innerPage),regionProd=productionPerHour(state);
  const regionTitle=cityZone==='outer'?'Sản xuất & khai thác':innerPage===2?'Mở rộng đô thành':'Phát triển đô thành';
  const regionDesc=cityZone==='outer'?'Xây các cơ sở sản xuất để nuôi quân và cung cấp vật tư.':innerPage===2?'Thêm nhà dân, kho và doanh trại trên các ô đã mở.':'Xây nhà dân, kho, công trình chức năng và quân sự.';
  const regionInfo='<aside class="city-region-rail city-region-left"><small>'+esc(cityArea)+'</small><h3>'+regionTitle+'</h3><p>'+regionDesc+'</p><div class="city-region-count"><b>'+regionStats.built+' / '+regionStats.open+'</b><span>Ô đã xây / mở</span><progress value="'+regionStats.built+'" max="'+Math.max(1,regionStats.open)+'"></progress><small>'+Math.max(0,regionStats.open-regionStats.built)+' ô trống · '+(regionStats.total-regionStats.open)+' chưa mở</small></div>'+button('cityDirectory','Danh mục xây dựng',false,'button small')+'</aside>';
  const regionBuilding=id=>{const b=BUILDINGS.find(x=>x.id===id);return '<button data-action="cityLocate" data-building="'+id+'" class="city-region-link"><img src="'+esc(assetUrl(cityBuildingArtPath(id,state.levels[id]||1)))+'" alt=""><span><b>'+esc(b?.name||id)+'</b><small>'+(state.levels[id]?'Cấp '+fmt(state.levels[id]):'Chưa xây')+'</small></span></button>';};
  const regionRight='<aside class="city-region-rail city-region-right"><small>'+(cityZone==='outer'?'Sản lượng thực tế':'Công trình thiết yếu')+'</small>'+(cityZone==='outer'?['food','timber','stone','iron'].map(key=>'<div class="city-region-resource">'+premiumIcon(key)+'<span>'+esc(RESOURCE_INFO[key]?.name||key)+'</span><b>+'+fmt(regionProd[key])+'/h</b></div>').join(''):regionBuilding('housing')+regionBuilding('storehouse')+regionBuilding('barracks')+regionBuilding('academy'))+'</aside>';


  return `<section class="city-board art01-city art07-city art09-city p01-living-city city-ux-r1 city-rebuild-r3 city-asset-r4 city-ai-r6 city-reset-r174 city-premium-r4 city-tcr01 commercial-city art06-${cityZone}" data-p01-zone="${cityZone}" data-inner-page="${innerPage}" data-palace="${palace}" data-city-art-reset="1" data-golden="${golden?1:0}" data-reveal-sites="${!!uiState.revealCitySites}" data-court="${cityCourt(cityZone,innerPage)?innerPage:0}" data-city-3d="${cityZone==='outer'&&city3DPilot()?'1':'0'}" data-city-labels="${(uiState.cityLabelsAll??(!golden&&pageBuilt<15))?'all':'compact'}">
    <header class="art07-toolbar">
      <div class="art07-identity city174-heading"><img src="${esc(assetUrl(golden?citySceneBuildingArt('citadel',palaceLv,artZone):cityBuildingArtPath('citadel')))}" alt=""><div><small>KINH ĐÔ · ${esc(cityArea)}</small><b>${esc(state.profile.name)}</b><span>Cấp ${fmt(state.levels.citadel||0)} · ${golden?pageBuilt+Number(palaceLv>0)+Number(state.levels.wall>0):pageBuilt}/${golden?30:pageOpen} ô</span></div></div>
      <nav class="art06-zone-tabs" aria-label="Khu vực thành trì"><button data-action="cityZone" data-zone="palace" aria-pressed="${palace}">Cung điện</button><button data-action="cityZone" data-zone="inner" data-native-tip="Nội thành I · công trình trung tâm và các chức năng chính." aria-pressed="${!palace&&cityZone==='inner'&&innerPage===1}">Nội thành I</button><button data-action="cityZone" data-zone="inner2" data-native-tip="Nội thành II · các ô mở thêm theo cấp Tử Vi Thành." aria-pressed="${!palace&&cityZone==='inner'&&innerPage===2}">Nội thành II</button><button data-action="cityZone" data-zone="outer" data-native-tip="Ngoại thành · xây công trình sản xuất; xem điều kiện mở khi chọn ô." aria-pressed="${cityZone==='outer'}">Ngoại thành</button><button data-view="world">Bản đồ</button></nav>
      <div class="city174-metrics" aria-label="Tình trạng kinh đô"><div tabindex="0" data-native-tip="Dân số hiện tại / sức chứa kinh đô. Phân bổ lao động tại Quản lý thành."><small>Dân số</small><b data-city174-population>${fmt(Math.floor(state.population))} / ${fmt(capitalPopulationCapacity(state))}</b></div><div tabindex="0" data-native-tip="Dân tâm hiện tại. Xem thuế, lao động và chính sách tại Quản lý thành."><small>Dân tâm</small><b data-city174-morale>${Math.round(state.morale)}%</b></div></div>
      <details class="city-management-drawer city175-management" ${uiState.cityManagementOpen?'open':''}><summary><span class="city175-manage-label">Quản thành</span><span class="city175-manage-close">${golden?'Đóng ×':'Đóng quản thành ×'}</span></summary><div class="city-drawer-content">${uiState.cityManagementOpen ? cityManagementContent(state, now) : ''}</div></details>
      ${cityMapTools({overview:!!uiState.cityOverview,labels:uiState.cityLabelsAll??(!golden&&pageBuilt<15),hammer:gvsHammerIcon()})}
    </header>
    <div class="art07-body city174-stage">
      <div class="art07-map">
        ${queueHud}${golden&&pageBuilt<pageOpen?`<button class="court-survey" data-action="citySurvey" aria-pressed="${!!uiState.revealCitySites}" title="Đánh dấu các ô đất trống">Đất trống · ${pagePlots.filter(id=>cityPlotUnlocked(state,id)&&!cityPlotRecord(state,id)&&!capitalJobs.some(({queue:q})=>q.plotId===id||q.primarySite===id)).length}</button>`:''}<button class="button small city-dock-toggle" data-hud-key="cityCommands" aria-pressed="true">Điều hành</button>
        ${palace?palaceOverview:`${regionInfo}${regionRight}<div class="city-zone-purpose" data-zone-purpose>${esc(zoneHelp)} <small>· ${pageBuilt}/${pageOpen} ô đã xây</small></div><div class="city-landscape art01-camera ${uiState.cityOverview?'art01-overview':''}" tabindex="0" aria-label="Bản đồ thành trì, kéo hoặc cuộn để di chuyển"><div class="art01-world"><img class="art01-terrain" data-city-reset-terrain src="${esc((golden?mapAssetUrl:assetUrl)(cityResetTerrain(cityZone,innerPage)))}" alt="" draggable="false">${golden?'':cityDevelopmentGround(state,cityZone,innerPage,pagePlots,constructionRows)}${golden?'':waterDetails(cityZone,innerPage,city3DPilot()&&state.settings.effects&&!state.settings.reducedMotion)}<div class="p01-ambient" aria-hidden="true"><i></i><i></i><i></i></div><div class="${golden?'gold-sites':'city-building-grid'}">${markers}${freeMarkers}</div>${golden?'<img class="court-front" alt="" draggable="false" src="'+esc(mapAssetUrl('./assets/imperial/apron.png'))+'">':''}</div></div>
        ${cityZone==='outer'?`<div class="art06-production">${resources}</div>`:''}<small class="city-camera-hint">Kéo / cuộn bản đồ · Toàn cảnh ở thanh trên</small>`}
      </div>
      ${commands}
      ${dock}
    </div>
  </section>`;
}
export function refreshCityCommands(state, uiState) {
  const rail = document.querySelector('.art07-commands');
  if (!rail || uiState.cityResetCamera) return false;
  const logisticsDraft=captureLg16Draft(rail);
  rail.outerHTML = cityScreen(state, Date.now(), uiState, true);
  const eligible=new Set((uiState.cityBuildTarget?cityConstructionPlan(state,uiState.cityBuildTarget)?.empty:[])?.map(p=>p.id)||[]);
  for (const marker of document.querySelectorAll('.art01-camera .city-building')) {
    const selected = marker.dataset.plot
      ? marker.dataset.plot === uiState.cityPlotId
      : marker.dataset.building === uiState.cityBuildingId;
    marker.setAttribute('aria-pressed', String(selected));
    if(marker.dataset.plot)marker.dataset.buildEligible=String(eligible.has(marker.dataset.plot));
  }
  if (nativePreview) organizeNativeCity(document.querySelector('.art07-commands'));
  restoreLg16Draft(state,document.querySelector('.art07-commands'),logisticsDraft);
  syncCityVisualStudio();
  return true;
}

// P02 presentation derives availability and identity from the same live state
// that the canonical action handlers consume. Never alter the hero catalog.
// Preserve offer priority, all IDs and exact portrait bindings. Interleave
// candidates by their actual image path so the gallery does not repeat one
// profession placeholder several times before showing another profession.
function p02DistinctPortraitOrder(heroes,offers){
 const result=[];
 for(const today of [true,false]){
  const buckets=new Map();
  for(const hero of heroes){if(offers.has(hero.id)!==today)continue;const key=premiumHeroPortrait(hero)||hero.id;const rows=buckets.get(key)||[];rows.push(hero);buckets.set(key,rows);}
  const queues=[...buckets.values()];for(let index=0;queues.some(rows=>index<rows.length);index++)for(const rows of queues)if(rows[index])result.push(rows[index]);
 }
 return result;
}
function p02HeroArt(hero){
  const direct=premiumHeroPresentation(hero),binding=heroStaticBinding(hero);
  if(direct)return {kind:'dedicated',label:'Chân dung riêng'};
  if(binding?.kind==='direct')return {kind:'direct',label:'Chân dung riêng'};
  if(binding?.kind==='substitute')return {kind:'substitute',label:'Ảnh thay thế'};
  if(binding?.kind==='classFallback')return {kind:'classFallback',label:'Ảnh theo nghề'};
  return {kind:premiumHeroPortrait(hero)?'source':'category',label:premiumHeroPortrait(hero)?'Ảnh hồ sơ nguồn':'Ảnh đại diện'};
}
function p02HeroStatus(state,hero){
  if(heroCultivating(state,hero.id))return {id:'cultivation',label:'Đang ở Tiên cảnh'};
  if(g03Busy(state,hero.id)){
    const order=g03Orders(state).find(q=>q.commanderIds?.includes(hero.id));
    return {id:'busy',label:order?.phase==='RETURNING'?'Đang hồi quân':order?.phase==='REDEPLOYING'?'Đang điều quân':order?.phase==='STRANDED'?'Đang mắc kẹt':'Đang xuất chinh'};
  }
  if(governorCity(state,hero.id))return {id:'governor',label:'Thành chủ'};
  return hero.assigned?{id:'assigned',label:'Ưu tiên xuất chiến'}:{id:'reserve',label:'Dự bị'};
}
function p02StationAvailable(state,hero){
  if(!state.settings?.combatV13)return true;
  return (state.cities||[]).some(city=>city.id===g03Station(state,hero.id)&&(city.isCapital||(state.world?.captures||[]).includes(city.nodeId)));
}
function p02TrainingQuote(state,hero){const q=quoteHeroCultivation(state,hero.id,2,state.lastTickAt);return {...q,maxed:hero.level>=HERO_RULES.levelCap,cost:{food:0,gold:0}};}
function p02AssignQuote(state,hero,capacity){
  const count=state.heroes.filter(h=>h.assigned&&!g03Busy(state,h.id)&&g03Station(state,h.id)===g03Station(state,hero.id)).length;
  const reason=heroCultivating(state,hero.id)?'Đang ở Tiên cảnh':g03Busy(state,hero.id)?p02HeroStatus(state,hero).label:!p02StationAvailable(state,hero)?'Đang ở thành đã mất':!hero.assigned&&governorCity(state,hero.id)?'Cần thôi chức quản thành':!hero.assigned&&count>=capacity?'Danh sách ưu tiên đã đầy':'';
  return {available:!reason,reason,count,capacity,city:g03SiteName(state,g03Station(state,hero.id))};
}
function p02RecruitReason(state,hero,quote,cap){
  if(quote.owned&&g03Busy(state,hero.id))return 'Đang xuất chinh';
  if(!state.levels.altar||!state.levels.manor)return 'Cần Phong Thần Đàn và Tiên Gia Phủ';
  if(!quote.owned&&state.heroes.length>=cap)return 'Tiên Gia Phủ đã đầy';
  if(quote.blockReason)return quote.blockReason;
  if(quote.levelGate)return 'Cần thần tiên từng đạt cấp '+quote.levelGate;
  if(!quote.unlocked)return !state.levels.hostel?'Cần Dịch Quán':'Chưa ghé Dịch Quán';
  if(!quote.available)return cityShortfall(state,{gold:quote.gold,jade:quote.jade})||'Chưa đủ điều kiện';
  return quote.owned?'Đổi 10 mảnh':'Có thể chiêu mộ';
}
function p02EarnedReason(state,hero,earned,cap,now){
 const offer=earned.offer;
 if(!offer)return 'Chưa có báo giá đổi thẻ';
 const owned=state.heroes.some(h=>h.id===hero.id);
 if(owned&&g03Busy(state,hero.id))return 'Đang xuất chinh';
 if(!owned&&state.heroes.length>=cap)return 'Tiên Gia Phủ đã đầy';
 if(earned.blockReason)return earned.blockReason;
 const day=Math.floor(now/86400000),shop=state.d08Runtime?.earnedShop,active=shop?.day===day;
 if(active&&shop.heroUsed)return 'Đã đổi thần tiên hôm nay';
 if((earned.used||0)>=10)return 'Đã hết lượt đổi thưởng hôm nay';
 const missing=[['market','Chợ',offer.marketLevel],['altar','Phong Thần Đàn',offer.altarLevel],['manor','Tiên Gia Phủ',offer.manorLevel]].filter(([id,,need])=>(state.levels[id]||0)<need);
 if(missing.length)return 'Cần '+missing.map(([,name,need])=>name+' cấp '+need).join(', ');
 const high=Math.max(0,...state.heroes.map(h=>h.highestLevel||h.level||0));
 if(high<offer.minimumHighestOwnedHeroLevel)return 'Cần thần tiên từng đạt cấp '+offer.minimumHighestOwnedHeroLevel;
 const lack=Math.max(0,offer.costVouchers-(state.gameplay.questVouchers||0));
 if(lack)return 'Thiếu '+fmt(lack)+' thẻ';
 return earned.available?(owned?'Đổi 10 mảnh':'Có thể đổi thần tiên'):'Chưa đủ điều kiện đổi';
}
function questRecruitButton(label,query=''){
 return button('view-heroes',esc(label),false,'button small','data-intent="recruit" data-hero-query="'+esc(query)+'"');
}
function r2SourceItem(id){return ITEMS.find(i=>String(i.mobileSourceId)===String(id));}
function r2Count(state,id){const i=r2SourceItem(id);return i?state.items.filter(x=>x===i.id).length:0;}
function progressionExchangePanel(state,now){
 const p=state.d08Runtime?.heroProgressionR2,points=p?.contribution||0,pending=Object.values(p?.pending||{}).reduce((n,v)=>n+v,0);
 return '<section class="live-growth"><h4>Quầy đổi Cứ điểm · '+fmt(points)+' điểm</h4><small>Điểm từ trận thắng Cứ điểm thực tế. Đổi theo giới hạn UTC ngày.</small><div class="live-stage-grid">'+Object.entries(R2_EXCHANGES).map(([id,row])=>{const q=quoteProgressionExchange(state,id,1,now),item=q.item;return item?'<div class="target-card"><b>'+esc(item.name)+'</b><small>'+row.cost+' điểm · còn '+q.left+'/'+row.limit+' lượt</small>'+button('exchangeProgression','Đổi 1',!q.available,'button small','data-source-id="'+id+'" title="'+esc(q.reason)+'"')+'</div>':'';}).join('')+'</div>'+(pending?button('claimProgressionPending','Nhận '+fmt(pending)+' vật phẩm bảo lưu',false,'button small'):'')+'</section>';
}
function cultivationPanel(state,h,now,uiState={}){
 const p=state.d08Runtime?.heroProgressionR2,room=p?.rooms?.[h.id],last=p?.last?.[h.id],attr='data-hero="'+esc(h.id)+'"',boost=r2Count(state,'4405'),slots=r2RoomSlots(state),active=Object.keys(p?.rooms||{}).length;
 const chosen=[2,6,12].includes(uiState.r2CultivationHours)?uiState.r2CultivationHours:2,boosted=!!boost&&uiState.r2CultivationBoost===true;
 const qs=[2,6,12].map(hours=>quoteHeroCultivation(state,h.id,hours,now,{boost:boosted})),q=qs.find(row=>row.hours===chosen);
 const capped=h.level>=HERO_RULES.levelCap;
 const sessions='<div class="target-card h01-ux-session h01-cultivation-choice"><label class="h01-cultivation-duration"><span>Thời lượng tu luyện</span><select class="input" data-r2-duration aria-label="Thời lượng tu luyện">'+qs.map(row=>'<option value="'+row.hours+'" '+(row.hours===chosen?'selected':'')+'>'+row.hours+' giờ</option>').join('')+'</select></label><div class="h01-cultivation-reward"><span>EXP dự kiến</span><b data-r2-room-quote="'+q.hours+'">'+(capped?'Cấp tối đa':q.available?fmt(q.xp)+' EXP · '+fmt(q.rate)+'/giờ':esc(q.reason))+'</b></div>'+button('startCultivation',capped?'Tối đa':'Bắt đầu tu luyện',!q.available,'button small',attr+' data-hours="'+q.hours+'" data-floor="0" title="'+esc(q.reason)+'"')+'</div>';
 const floors=R2_BOOKS.map((sid,i)=>{const q=quoteHeroCultivation(state,h.id,12,now,{floor:i+1,boost:boosted}),item=r2SourceItem(sid),next=p?.nextBookAt?.[i+1];return '<div class="target-card"><b>Tầng '+(i+1)+' · '+esc(item?.name||sid)+'</b><small>'+esc(q.reason||'12 giờ · nhận 1 sách')+(next>now?' · còn '+formatDuration(next-now):'')+'</small>'+button('startCultivation','Tu luyện tầng '+(i+1),!q.available,'button small',attr+' data-hours="12" data-floor="'+(i+1)+'"')+'</div>';}).join('');
 return '<section class="live-growth h01-room-workspace" data-r2-room="'+esc(h.id)+'"><header class="h01-room-heading"><h4>Tiên cảnh · '+active+'/'+slots+' suất</h4><small tabindex="0" data-native-tip="Tích lũy khi offline; không cộng điểm Chiến Kỹ. Tối đa 18 giờ mỗi ngày UTC.">Miễn phí · 18 giờ/ngày</small></header><div class="commercial-ritual-scene commercial-cultivation-scene" aria-hidden="true"></div>'+(room?'<div class="target-card h01-active-room"><div class="h01-room-visual" aria-hidden="true"><span class="h01-ux-time-ring" style="--h01-time-fill:100%">'+premiumIcon('potion')+'</span></div><div class="h01-room-live-info"><b>Đang tu luyện'+(room.floor?' · Bất Chu Sơn tầng '+room.floor:'')+'</b><small>EXP/giờ '+fmt(room.rate)+' · còn <span data-queue-time="'+room.finishAt+'">'+formatDuration(Math.max(0,room.finishAt-now))+'</span></small><progress max="'+(room.finishAt-room.startAt)+'" value="'+Math.max(0,Math.min(room.finishAt-room.startAt,now-room.startAt))+'"></progress>'+button('cancelCultivation','Dừng & nhận EXP đã tu',false,'button ghost small',attr)+'</div></div>':'<div class="h01-room-options"><label><input type="checkbox" data-r2-boost '+(!boost?'disabled':'')+(boosted?' checked':'')+'> '+premiumIcon('potion')+' Đan EXP +25% · ×'+boost+'</label></div><div class="live-stage-grid r2-session-grid">'+sessions+'</div><details><summary>Tu luyện Bất Chu Sơn · nhận sách EXP</summary><small>Mở tầng đã vượt · hồi chiêu theo tầng</small><div class="live-stage-grid">'+floors+'</div></details>')+(last?.kind==='cultivation'?'<small>Phiên gần nhất · '+fmt(last.xp)+' EXP · '+(last.finished?'Hoàn tất':'Đã dừng')+'</small>':'')+'</section>';
}
function refinementPanel(state,h,now,uiState={}){
 const attr='data-hero="'+esc(h.id)+'"',p=state.d08Runtime?.heroProgressionR2,opts=(ids,placeholder)=>'<option value="">'+placeholder+'</option>'+ids.map(id=>{const item=r2SourceItem(id);return item?'<option value="'+id+'">'+esc(item.name)+' ×'+r2Count(state,id)+'</option>':'';}).join('');
 const tierIds=Object.keys(R2_TIERS),chosen=tierIds.includes(uiState.r2RefineTier)?uiState.r2RefineTier:(tierIds.find(id=>quoteHeroRefinement(state,h.id,id).available)||tierIds[0]);
 const tiers=tierIds.map(id=>{const q=quoteHeroRefinement(state,h.id,id);return '<div class="target-card h01-ux-refine-card" data-r2-refine-tier="'+esc(id)+'"'+(id===chosen?'':' hidden')+'><div class="h01-ux-refine-head">'+(r2SourceItem(id)?itemArt(r2SourceItem(id)):premiumIcon('potion'))+'<b>'+esc(r2SourceItem(id)?.name||id)+'</b></div><div class="h01-ux-refine-metrics">'+h01Metric('hp','Căn cốt',fmt(q.root)+'/'+fmt(q.cap),'root')+h01Metric('critical','Thành công',q.p+'%','chance')+h01Metric('potion','Sở hữu','×'+r2Count(state,id),'owned')+'</div><progress class="h01-ga-refine-chance" aria-label="Xác suất thành công" max="100" value="'+q.p+'"></progress>'+button('refineHero','Luyện',!q.available,'button small',attr+' data-source-id="'+id+'" title="'+esc(q.reason)+'"')+'<small tabindex="0" data-h01-refine-result data-native-tip="'+esc(q.reason||'Nếu thành công: '+q.root+' → '+(q.root+q.delta)+' căn cốt')+'">'+esc(q.reason||'Nếu thành công: '+q.root+' → '+(q.root+q.delta)+' căn cốt')+'</small></div>';}).join('');
 const last=p?.last?.[h.id];
 return '<section class="live-growth" data-r2-refine="'+esc(h.id)+'"><h4>Luyện Tiên</h4><small tabindex="0" data-native-tip="Tiêu hao 1 vật phẩm Luyện Tiên mỗi lần; nếu dùng bổ trợ cũng tiêu hao theo báo giá xác nhận. Thất bại mất nguyên liệu, giữ căn cốt.">'+premiumIcon('scroll')+' 1 lần / 1 bầu · Thất bại giữ căn cốt</small><div class="commercial-ritual-scene commercial-refinement-scene" aria-hidden="true"></div><div class="h01-refine-composer"><label class="h01-refine-select">Nguyên liệu Luyện Tiên<select class="input" data-r2-material aria-label="Chọn nguyên liệu Luyện Tiên">'+tierIds.map(id=>'<option value="'+esc(id)+'"'+(id===chosen?' selected':'')+'>'+esc(r2SourceItem(id)?.name||'Vật phẩm')+' · ×'+r2Count(state,id)+'</option>').join('')+'</select></label><div class="live-stage-grid r2-refine-grid">'+tiers+'</div><details class="h01-refine-supplements"><summary>Bổ trợ luyện hóa</summary><div><label>Đan bổ trợ<select class="input" data-r2-increment>'+opts(['4718','4721'],'Không dùng')+'</select></label><label>Quả Chúc Phúc<select class="input" data-r2-success>'+opts(['4719','4722'],'Không dùng')+'</select></label></div></details></div>'+(last?.kind==='refinement'?'<small>Lần trước · '+(last.success?'Thành công +'+last.gained:'Thất bại')+' · căn cốt '+last.rootAfter+' · tỷ lệ '+last.probability+'%</small>':'')+'</section>';
}

function heroScreen(state, _now, uiState={}) {
  const owned = state.heroes.map(h => ({ data:HEROES.find(def => def.id === h.id), save:h })).filter(h => h.data);
  const rosterQuery=nativePreview?String(uiState.nativeRosterQuery||''):'';
  const rosterAssignment=nativePreview&&['assigned','reserve','busy','governor','cultivation'].includes(uiState.nativeRosterAssignment)?uiState.nativeRosterAssignment:'all';
  const roster=nativePreview?nativeRosterFilter(owned,rosterQuery,'all').filter(({save})=>rosterAssignment==='all'||p02HeroStatus(state,save).id===rosterAssignment):owned;
  const rosterPageSize=Number(globalThis.innerHeight||720)<500?3:6;
  const rosterPageIndex=Math.max(0,Math.min(Math.max(0,Math.ceil(roster.length/rosterPageSize)-1),Number(uiState.heroRosterPage)||0));
  const visibleRoster=roster.slice(rosterPageIndex*rosterPageSize,(rosterPageIndex+1)*rosterPageSize);
  const selectedHero=visibleRoster.find(row=>row.save.id===uiState.selectedHeroId)||visibleRoster[0];
  const squadLimit=state.settings.combatV13?deploymentCapacity(state):Math.min(3,deploymentCapacity(state));
  const priorityStation=selectedHero?g03Station(state,selectedHero.save.id):null;
  const priorityRoster=owned.filter(x=>x.save.assigned&&!g03Busy(state,x.save.id)&&g03Station(state,x.save.id)===priorityStation);
  const slots = Array.from({length:squadLimit},(_,index)=>index).map(index => {
    const h = priorityRoster[index];
    return `<div class="formation-slot"><b>${h ? HEROES.find(x => x.id === h.save.id).name : `Vị trí ${index+1}`}</b><small>${h ? `Cấp ${h.save.level} · ${fmt(heroPower(h.save,state))} lực chiến · Linh căn ${h.save.affinity}/100` : 'Còn vị trí ưu tiên'}</small></div>`;
  }).join('');
  const heroViews=[['stats','Thuộc tính'],['growth','Tu luyện'],['gear','Trang bị'],...(nativePreview?[['artifacts','Pháp bảo'],['specialty','Chuyên tinh']]:[]),['skills','Chiến Kỹ'],['matrix','Ma Trận'],['formation','Phối binh'],['titles','Danh hiệu']];
  const atelierViewLabels={stats:['Hồ sơ','heroes'],titles:['Danh hiệu','scroll'],growth:['Tu luyện','skill'],gear:['Trang bị','bag'],artifacts:['Pháp bảo','skill'],skills:['Chiến kỹ','skill'],matrix:['Ma trận','gem'],formation:['Phối binh','army'],specialty:['Chuyên tinh','army']};
  const atelierGrowthLabels={cultivation:'Tiên cảnh',refinement:'Luyện Tiên',path:'Tiến hóa',potential:'Tiềm năng'};
  const heroHelp={stats:'Xem chỉ số, tăng điểm tiềm năng và chọn ô trang bị.',growth:'Tu luyện EXP, luyện tiên, tiến hóa hoặc phân bổ tiềm năng.',gear:'Xem, đổi, tháo và rèn trang bị đang dùng.',artifacts:'Trang bị, tháo và tiến hóa pháp bảo.',specialty:'Xem chuyên tinh chỉ huy và tiến trình.',skills:'Xem và nâng chiến kỹ.',matrix:'Xem và quản lý ma trận.',formation:'Phối quân dự bị cho thần tiên.',titles:'Xem và nhận danh hiệu.'};
  const heroTab=heroViews.some(([id])=>id===uiState.heroTab)?uiState.heroTab:'stats';
  const growthTab=['path','potential','cultivation','refinement'].includes(uiState.p02GrowthTab)?uiState.p02GrowthTab:'cultivation';
  const growthTabs='<nav class="p02-growth-tabs" aria-label="Tu luyện">'+[['cultivation','Tiên cảnh'],['refinement','Luyện Tiên'],['path','Tiến hóa'],['potential','Thiên phú & tiềm năng']].map(([id,label])=>'<button type="button" class="button small '+(growthTab===id?'active':'ghost')+'" data-p02-growth-tab="'+id+'" aria-pressed="'+(growthTab===id)+'">'+label+'</button>').join('')+'</nav>';
  const compact=Number(globalThis.innerHeight||720)<500;
  const paged=(rows,key,size)=>{const page=Math.max(0,Math.min(Math.max(0,Math.ceil(rows.length/size)-1),Number(uiState[key])||0));return {rows:rows.slice(page*size,(page+1)*size),nav:pageNavigation(page,rows.length,size,key,'mục')};};
  const studioMode=nativePreview?(heroTab==='stats'?'overview':'task'):'legacy';
  const tabs=nativePreview?heroStudioTabs(heroViews,heroTab,growthTab):heroViews.map(([id,label])=>'<button class="live-hero-tab '+(heroTab===id?'active':'')+'" data-live-hero-tab="'+id+'" aria-pressed="'+(heroTab===id)+'">'+label+'</button>').join('');
  const cardRows = owned.map(({data,save}, i) => {
    if(uiState.heroSupportOpen||save.id!==selectedHero?.save.id)return '';
    const artIdentity=p02HeroArt(data),heroStatus=p02HeroStatus(state,save),trainQuote=p02TrainingQuote(state,save),assignQuote=p02AssignQuote(state,save,squadLimit);
    const equipped = Object.values(save.equipment || {}).filter(Boolean).map(id => ITEMS.find(x => x.id === id)?.name).filter(Boolean);
    const towerBook=ITEMS.find(item=>String(item.mobileSourceId)===String(save.towerBookSourceId||''));
    const ownedGems=heroTab==='gear'?[...new Set(state.items)].map(id=>ITEMS.find(item=>item.id===id)).filter(item=>item&&(item.mobileGroup==='Châu báu'||['7642','7671','7672','7673'].includes(String(item.mobileSourceId))||sourceGearGemRule(item))):[];
    const gearRows=Object.entries(save.equipment||{}).filter(([,id])=>id);
    if(nativePreview)gearRows.sort(([a],[b])=>Number(ARTIFACT_SLOTS.includes(a))-Number(ARTIFACT_SLOTS.includes(b)));
    const dossierSlots=['helmet','armor','belt','boots','gloves','mount','weapon','relic','relic2'];
    const dossierGearSummary=heroTab==='gear'?'<section class="p02-gear-summary"><h4>Trang bị hiện tại · '+dossierSlots.filter(slot=>save.equipment?.[slot]).length+'/9</h4><div class="p02-gear-grid">'+dossierSlots.map(slot=>{const item=ITEMS.find(x=>x.id===save.equipment?.[slot]);return '<button type="button" class="p02-gear-cell" data-h01-forge-index="'+gearRows.findIndex(([key])=>key===slot)+'" data-hero-gear-state="'+(item?'equipped':'empty')+'" data-hero-gear-slot="'+slot+'" data-hero="'+esc(save.id)+'" data-tier="'+rarityTier(item)+'"'+itemFxAttrs(item,save.gearEnhancements?.[item?.id],{...equippedFx(save,item?.id),action:item?'Nhấp để xem, đổi hoặc tháo':'Nhấp để chọn trang bị'})+' aria-label="'+esc(GEAR_SLOT_LABELS[slot]+': '+(item?.name||'Trống'))+'" title="'+esc(item?.name||GEAR_SLOT_LABELS[slot])+'">'+(nativePreview?h01LoadoutArt(item,save.gearEnhancements?.[item?.id],item?itemArt(item):emptyGearArt(slot)):(item?itemArt(item):emptyGearArt(slot)))+'<span class="h01-loadout-copy'+(nativePreview?' hero-atelier-slot-label':'')+'"><small>'+esc(GEAR_SLOT_LABELS[slot])+'</small><b>'+esc(item?.name||'Trống')+'</b></span>'+(nativePreview?h01LoadoutStars:gearBadges)(save.gearEnhancements?.[item?.id])+'</button>';}).join('')+'</div></section>':'';
    // Direct forge selection uses the same sorted order.
    const gearPage=paged(gearRows,'heroGearPage',1);
    const gearActions=(heroTab==='gear'?gearPage.rows:[]).map(([slot,id])=>{
      const item=ITEMS.find(row=>row.id===id);if(!item)return '';
      const gems=ownedGems.filter(g=>quoteGearGemSocket(state,save.id,id,g.id,true)?.available),gem=gems[0];
      const enhancement=save.gearEnhancements?.[id]||{rank:0,stars:0,gems:[]},quote=quoteGearEnhancement(state,save.id,id),star=quoteGearStar(state,save.id,id),socket=gem?quoteGearGemSocket(state,save.id,id,gem.id,true):null;
      const removeControls=(enhancement.gems||[]).map(gid=>{const r=quoteGearGemRemoval(state,save.id,id,gid);return button('removeGearGem','Tháo '+(ITEMS.find(x=>x.id===gid)?.name||gid)+' · '+costText(r?.cost),!r?.available,'button ghost small',`data-hero="${save.id}" data-item="${id}" data-gem="${gid}"`);}).join('');
      const protections=state.items.map(itemId=>ITEMS.find(row=>row.id===itemId)).filter(Boolean).map(row=>({item:row,rule:gearProtectionRule(row)})).filter(row=>row.rule);
      const enhanceProtectOptions=protections.filter(row=>row.rule.operation==='enhance'&&enhancement.rank>=row.rule.minimumRank&&(row.rule.maximumRank===undefined||enhancement.rank<=row.rule.maximumRank));
      const socketProtectOptions=protections.filter(row=>row.rule.operation==='socket');
      const enhanceProtection=false&&enhanceProtectOptions.length?`<select class="input" aria-label="Bùa bảo hộ cường hóa ${esc(item.name)}" data-gear-enhance-protection="${save.id}:${id}"><option value="">Không dùng bùa · rủi ro 5%</option>${enhanceProtectOptions.map(row=>`<option value="${row.item.id}">${esc(row.item.name)} ×${state.items.filter(itemId=>itemId===row.item.id).length}</option>`).join('')}</select>`:'';
      const socketProtection=gem&&socketProtectOptions.length?`<select class="input" aria-label="Bùa bảo hộ khảm ngọc ${esc(item.name)}" data-gear-socket-protection="${save.id}:${id}"><option value="">Không dùng bùa · rủi ro 3%</option>${socketProtectOptions.map(row=>`<option value="${row.item.id}">${esc(row.item.name)} ×${state.items.filter(itemId=>itemId===row.item.id).length}</option>`).join('')}</select>`:'';
      const gemSelect=gem?`<select class="input" aria-label="Chọn ngọc cho ${esc(item.name)}" data-gem-select="${save.id}:${id}" data-p01-hero="${esc(save.id)}" data-p01-item="${esc(id)}">${gems.map(row=>`<option value="${row.id}">${esc(row.name)}</option>`).join('')}</select><small data-p01-gem-impact>${esc(p01GemText(quoteGemImpact(state,save.id,id,gem.id)))}</small>`:'';
      if(nativePreview){
        const attrs='data-hero="'+esc(save.id)+'" data-item="'+esc(id)+'"';
        const gemsNow=(enhancement.gems||[]).map(gid=>{const g=ITEMS.find(x=>x.id===gid);return '<div class="native-gem-chip">'+(g?itemArt(g):'')+'<span>'+esc(g?.name||gid)+'</span></div>';}).join('');
        const repair=(()=>{const loss=Object.values(save.equipment||{}).filter(Boolean).reduce((n,id)=>n+100-(save.combatDurability?.[id]??100),0),gold=Math.ceil(loss*5),iron=Math.ceil(loss/2);return '<details class="inv09-repair-disclosure inv09-forge-operation" name="inv09-gear-operation" data-forge-operation="repair"><summary><b>Sửa toàn bộ trang bị</b>'+nativeStatus(loss>0&&!g03Busy(state,save.id)&&!state.queues.march&&state.resources.gold>=gold&&state.resources.iron>=iron)+'</summary><div class="inv09-forge-body"><small>Độ bền · '+(loss?'Cần sửa':'Tốt')+'</small><small>'+fmt(gold)+' vàng · '+fmt(iron)+' đồng</small>'+button('repairGear','Sửa trang bị',g03Busy(state,save.id)||!!state.queues.march||!loss||state.resources.gold<gold||state.resources.iron<iron,'button ghost small','data-hero="'+esc(save.id)+'"')+'</div></details>';})();
        return '<section class="gear-upgrade-row native-forge-workshop"><header class="native-forge-item" tabindex="0"'+itemFxAttrs(item,enhancement,equippedFx(save,id))+'>'+itemArt(item)+'<div><small>'+esc(GEAR_SLOT_LABELS[slot]||slot)+' · Bậc '+esc(item.tier??'—')+'</small><h4>'+esc(item.name)+'</h4><div class="native-forge-facts">'+nativeFact('Cường hóa','+'+(enhancement.rank||0))+nativeFact('Ngọc',(enhancement.gems||[]).length)+'</div>'+'<div class="inv09-forge-item-extra">'+heroStarTrack(enhancement.stars,d04Gear(item.mobileSourceId)?.local?.starCap)+'<small>'+esc(sourceStatsText(item.mobileStats)||item.effect||'')+'</small></div></div></header><div class="native-forge-actions">'+
          '<details class="inv09-forge-operation" data-forge-operation="enhance" name="inv09-gear-operation"><summary><b>Cường hóa · +'+fmt(enhancement.rank||0)+'</b>'+nativeStatus(quote?.available)+'</summary><div class="inv09-forge-body">'+(quote?.maxed?h01StateBadge('complete','Đã tối đa'):nativeStatus(quote?.available))+h01ForgeCost(quote,state)+(Number.isFinite(quote?.failureChance)?'<small>Thất bại '+esc((quote.failureChance*100).toFixed(1))+'% · giữ cấp</small>':'')+enhanceProtection+button('enhanceGear',quote?.maxed?'Đã tối đa':'Cường hóa +'+(quote?.nextRank??'—'),!quote?.available,'button small',attrs)+'</div></details>'+
          '<details class="inv09-forge-operation" data-forge-operation="star" name="inv09-gear-operation"><summary><b>Tăng sao · '+fmt(enhancement.stars||0)+'★</b>'+nativeStatus(star?.available)+'</summary><div class="inv09-forge-body">'+(star?.maxed?h01StateBadge('complete','Đã tối đa'):nativeStatus(star?.available))+h01ForgeCost(star,state)+button('starUpGear',star?.maxed?'Đã tối đa':'Tăng sao '+(star?.next??'—'),!star?.available,'button small',attrs)+'</div></details>'+
          '<details class="inv09-forge-operation native-forge-socket" data-forge-operation="socket" name="inv09-gear-operation"><summary><b>Khảm / tháo ngọc · '+fmt((enhancement.gems||[]).length)+'</b>'+nativeStatus(socket?.available||!!(enhancement.gems||[]).length)+'</summary><div class="inv09-forge-body">'+'<small>Khe theo loại: vàng +0 / xanh +5 / đỏ +10; ngựa không có khe vàng</small><div class="native-gem-list">'+(gemsNow||'<small>Chưa khảm ngọc.</small>')+'</div>'+gemSelect+socketProtection+(socket?.cost?'<small>'+esc(costText(socket.cost))+'</small>':'')+(gem?button('socketGearGem','Khảm / thay ngọc',!socket?.available,'button small',attrs+' data-gem="'+esc(gem.id)+'"'):'<small>Không có ngọc phù hợp.</small>')+removeControls+'</div></details>'+repair+'</div></section>';
      }
      return `<div class="gear-upgrade-row"><small>${esc(item.name)} · +${enhancement.rank||0} · ${enhancement.stars||0}★ · ${enhancement.gems?.length||0} ngọc · khe vàng +0 / xanh +5 / đỏ +10</small><div class="field-row">${enhanceProtection}${button('enhanceGear',quote?.maxed?'Đã đạt tối đa':`Cường hóa +${quote?.nextRank||''} · ${costText(quote?.cost)} · ${quote?.material?.sourceId||''} ×${quote?.material?.count||0}`,!quote?.available,'button ghost small',`data-hero="${save.id}" data-item="${id}"`)}${button('starUpGear',star?.maxed?'Đã đạt tối đa':`Tăng sao ${star?.next||''} · ${costText(star?.cost)} · đá ${star?.stoneSourceId||''} ×${star?.material?.count||0}`,!star?.available,'button ghost small',`data-hero="${save.id}" data-item="${id}"`)}${gemSelect}${socketProtection}${gem?button('socketGearGem','Khảm / thay ngọc',!socket?.available,'button ghost small',`data-hero="${save.id}" data-item="${id}" data-gem="${gem.id}"`):''}${removeControls}</div><small>Thất bại giữ cấp. Thay ngọc trả lại ngọc cũ.</small></div>`;
    }).join('');
    const nextXp=save.level>=HERO_RULES.levelCap?0:experienceForLevel(save.level),power=heroPower(save,state);
    const combatSkill=HERO_SKILLS.find(skill=>skill.name===data.skill);
    const artElement=heroStudioElement(data.element),portraitPath=premiumHeroPortrait(data),portrait=portraitPath?`<div class="portrait portrait-source p6-portrait ${heroStaticBinding(data)?'hero-static-final-full':''} ${studioMode==='overview'?'hero01-portrait-art':''}" data-hero-id="${esc(data.id)}">${studioMode==='overview'?heroStudioStage(artElement):''}${premiumHeroImage(data,'full','','Chân dung '+data.name)}</div>`:`<div class="portrait portrait-${i%6}" data-hero-id="${esc(data.id)}" role="img" aria-label="Chân dung ${esc(data.name)}"></div>`;
    const sourceAbility=(data.mobileAbilities||[])[0];
    const qualityLabels={'1':'Phàm','2':'Địa','3':'Thiên','4':'Thánh','5':'Thần'};
    const qualityName=qualityLabels[String(data.mobileQuality??data.quality)]||data.mobileQuality||`Phẩm ${data.quality}`;
    const elementLabels={wood:'Mộc',fire:'Hỏa',earth:'Thổ',metal:'Kim',water:'Thủy',wind:'Phong'};
    const elementName=elementLabels[String(data.element||'').toLowerCase()]||data.element||'Ngũ hành';
     // Hero-centred artifact altar: the four real equipment slots remain the only controls.
     const artifactCount=ARTIFACT_SLOTS.filter(slot=>save.equipment?.[slot]).length;
     const artifactStage=nativePreview?'<div class="g08-artifact-altar" data-g08-artifact-altar>'+heroStudioStage(artElement)+'<div class="g08-altar-portrait">'+premiumHeroImage(data,'full','g08-altar-master',data.name)+'</div><div class="g08-altar-caption"><b>'+esc(data.name)+'</b><span>Pháp bảo đang dùng · '+artifactCount+'/4</span><small>Chọn ô để trang bị</small></div></div>':'';
     const artifactDock=(!nativePreview||heroTab==='artifacts')?'<section class="v4-artifact-dock">'+(nativePreview?h01PanelHeading('artifact','Pháp bảo',ARTIFACT_SLOTS.filter(slot=>save.equipment?.[slot]).length+'/4 ô')+'<div class="inv09-artifact-book-entry"><button type="button" class="button ghost small" data-inv09-open-artifacts="'+esc(save.id)+'">Thư tịch pháp bảo</button></div>':'<h4>Pháp bảo · 4 ô</h4>')+'<div'+(nativePreview?' class="g08-artifact-layout"':'')+'>'+artifactStage+ARTIFACT_SLOTS.map((slot,i)=>{const item=ITEMS.find(x=>x.id===save.equipment?.[slot]);return '<article'+(nativePreview?' data-h01-artifact-state="'+(item?'equipped':'empty')+'"':'')+(item&&nativePreview?' tabindex="0"':'')+itemFxAttrs(item,save.gearEnhancements?.[item?.id],{action:'Pháp bảo đang sử dụng'})+'>'+(nativePreview?'<header class="h01-artifact-slot"><small>Ô '+(i+1)+'</small>'+h01StateBadge(item?'owned':'empty',item?'Đang trang bị':'Trống')+'</header>':'<small>Ô '+(i+1)+'</small>')+(item?itemArt(item):'<button class="artifact-slot-empty" type="button" data-hero-gear-slot="artifact" data-artifact-slot="'+slot+'" data-hero="'+esc(save.id)+'" aria-label="Chọn pháp bảo cho ô '+(i+1)+'">'+emptyGearArt('artifact')+'</button>')+'<b>'+esc(item?.name||(nativePreview?'Chọn pháp bảo':'Trống'))+'</b>'+(item?(nativePreview?'<small class="h01-artifact-quality">'+esc(item.mobileQuality&&item.mobileQuality!=='UNKNOWN'?item.mobileQuality:'Bậc nội bộ '+(item.tier||1))+'</small>'+(nativePreview?'':heroGearBadges(save.gearEnhancements?.[item.id])):''):'<small class="p02-artifact-effect">Mở kho pháp bảo</small>')+(item?(nativePreview?'<button type="button" class="button ghost small" data-hero-gear-slot="artifact" data-artifact-slot="'+slot+'" data-hero="'+esc(save.id)+'" data-hero-gear-state="equipped">Chi tiết</button>':'')+button('unequipArtifact','Tháo',g03Busy(state,save.id),'button ghost small','data-hero="'+esc(save.id)+'" data-slot="'+slot+'"')+ '<details class="gear-artifact-evolution"><summary>Tiến hóa</summary>'+['insight','guard'].map(key=>{const q=quoteArtifactEvolution(state,save,item,key);if(!q.name)return '';const action=q.node?button('evolveArtifact','Tiến hóa '+q.node.tier+' · '+q.node.voucherCost+' thẻ',!q.available,'button ghost small','data-hero="'+esc(save.id)+'" data-item="'+esc(item.id)+'" data-branch="'+key+'"'):'';const label='<small>'+esc(q.name)+' · '+esc(q.copyId||'')+' · '+q.casts+' lượt'+(q.node?' / '+q.node.validCastReceipts:' · tối đa')+'</small>';if(!nativePreview)return label+action;const required=Number(q.node?.validCastReceipts),casts=Number(q.casts);const meter=Number.isFinite(required)&&required>0&&Number.isFinite(casts)?'<progress aria-label="Lượt thi triển đã xác nhận" max="'+required+'" value="'+Math.min(required,Math.max(0,casts))+'"></progress>':'';return '<section class="native-artifact-branch" data-artifact-branch="'+esc(key)+'"><b>'+esc(q.name)+'</b><small>'+esc(q.casts)+' lượt thi triển'+(q.node?' / '+esc(q.node.validCastReceipts):' · tối đa')+'</small>'+meter+(q.node?'<small class="native-artifact-state">'+(q.available?'Đủ điều kiện tiến hóa':q.reason?esc(q.reason):q.effectSupported?'Chưa đủ điều kiện tiến hóa':'Bảo lưu hiệu ứng chưa đủ căn cứ')+(q.guardTiming?' · giảm '+q.node.effect.guardPct+'% sát thương đòn thường '+(q.guardTiming==='NEXT_ROUND'?'hiệp sau nếu kích hoạt hợp lệ':'trong hiệp nếu hiệu ứng gốc thành công'):'')+'</small>':'')+action+'</section>';}).join('')+'</details>':'')+'</article>';}).join('')+'</div></section>':'';
     const equipmentDock=['helmet','armor','belt','boots','gloves','mount','weapon','relic','relic2'].map(slot=>{const id=save.equipment?.[slot],item=ITEMS.find(row=>row.id===id),art=item?itemArt(item):emptyGearArt(slot);return `<button class="hero-equipment-slot ${item?'equipped':''}" data-tier="${rarityTier(item)}" type="button" data-gear-slot="${slot}" data-hero-gear-state="${item?'equipped':'empty'}" data-hero-gear-slot="${slot}" data-hero="${esc(save.id)}"${itemFxAttrs(item,save.gearEnhancements?.[id],{...equippedFx(save,id),action:item?'Xem, đổi hoặc tháo trang bị':'Chọn trang bị'})} title="${esc(item?.name||GEAR_SLOT_LABELS[slot])}" aria-label="${esc(GEAR_SLOT_LABELS[slot])}: ${esc(item?.name||'chưa trang bị')}${item?' · '+esc('Cường hóa +'+(save.gearEnhancements?.[id]?.rank||0)+' · '+(save.gearEnhancements?.[id]?.stars||0)+' sao · '+(save.gearEnhancements?.[id]?.gems||[]).length+' ngọc'):''}. ${item?'Xem, đổi hoặc tháo':'Chọn trang bị tương thích'}">${nativePreview?h01CompactGear(item,save.gearEnhancements?.[id],slot,art):'<small>'+GEAR_SLOT_LABELS[slot]+'</small>'+art+'<b>'+esc(item?.name||'Trống')+'</b>'+gearBadges(save.gearEnhancements?.[id])}</button>`;}).join('');
    const potentialLeft=potentialAvailable(save),details=heroCombatDetails(save,state),finalStats=details.stats,talent=details.identity.talent,shardCost=talentCost(save);
    const v2Row=heroV2Row(save),v2Root=v2Row?effectiveRoot(v2Row,save):null,v2Rate=v2Root===null?null:potentialRate(v2Root);
    const v2Allocated=Object.values(save.potential||{}).reduce((n,v)=>n+(Number(v)||0),0);
    const rootSourceParts=v2Row?[['Gốc',v2Row.sourceBase.root,'Căn cốt bất biến của thần tiên'],['Chuyển sinh',save.rootBonus||0,'Căn cốt đã nhận qua chuyển sinh'],['Linh dược',Number(save.sourceRootBonus||0)+Object.entries(save.mobileRootBonuses||{}).filter(([id])=>!Object.hasOwn(R2_TIERS,id)).reduce((n,[,v])=>n+Number(v||0),0),'Tặng căn cốt theo đúng thần tiên và vật phẩm'],['Luyện Tiên',Object.entries(save.mobileRootBonuses||{}).filter(([id])=>Object.hasOwn(R2_TIERS,id)).reduce((n,[,v])=>n+Number(v||0),0),'Căn cốt nhận từ các lần Luyện Tiên thành công']]:[];
    const v2RootBreakdown=v2Row?'<div class="h01-v2-root-breakdown" aria-label="Nguồn căn cốt">'+rootSourceParts.map(([label,value,tip])=>'<span tabindex="0" data-native-tip="'+esc(tip)+'"><small>'+esc(label)+'</small><b>'+fmt(value)+'</b></span>').join('')+'</div>':'';
    const v2Role=({'Giáp sĩ':'Công vật lý, thể lực','Đạo sĩ':'Pháp công, tinh lực','Chân nhân':'Mưu lược, thống suất'})[v2Row?.occupation]||'';
    const v2NextRoot=v2Rate!==null&&v2Rate<9?Math.max(40,30+(v2Rate-4)*10):null;
    const v2RootTip=v2Root===null?'Chưa xác minh căn cốt':rootSourceParts.map(([label,value])=>label+' '+value).join(' · ')+' · '+v2Rate+' điểm mỗi cấp cao nhất'+(v2NextRoot?' · Mốc '+v2NextRoot+' tăng thêm 1 điểm/cấp cao nhất':' · Đã đạt tối đa 9 điểm/cấp cao nhất');
    let v2NextAction='';

    const potentialEffects=['Tăng công chỉ huy từ công vật lý','Tăng công chỉ huy; HP lính chỉ tăng khi pháp công vượt ngưỡng; không tự tăng mọi pháp bảo','Tăng thống suất và thủ chỉ huy; tốc độ cá nhân không phải tốc độ binh chủng','Tăng HP chỉ huy và thủ chỉ huy','Tăng MP tối đa để thi triển pháp bảo'];

    const potentialControls=BASE_ATTRIBUTES.map((stat,j)=>'<div class="p02-potential-stat" tabindex="0" data-native-tip="'+esc(potentialEffects[j]+' · Chỉ số thực tế trong bản thử.')+'"><b>'+['Dũng Vũ','Đạo Pháp','Mưu Lược','Thể Lực','Tinh Lực'][j]+' <small data-p02-allocated="'+esc(stat)+'">+'+fmt(save.potential?.[stat]||0)+'</small><span class="h01-potential-effect">'+['Công quân','Công quân · HP lính','Thống suất · thủ quân','HP chỉ huy · thủ quân','MP pháp bảo'][j]+'</span></b>'+button('allocatePotential','Phân bổ',!potentialLeft||g03Busy(state,save.id)||heroCultivating(state,save.id),'button ghost small','data-hero="'+esc(save.id)+'" data-stat="'+esc(stat)+'"')+'</div>').join('');
    const heroStats=(data.mobileBaseStats||[]).slice(0,7).map(stat=>`<span><small>${esc(stat.label)}</small><b>${esc(stat.value)}</b></span>`).join('');
    const aq=ascensionQuote(state,save,ITEMS),matrix=matrixStats(save,ITEMS),idle=!save.assigned&&!g03Busy(state,save.id)&&!heroCultivating(state,save.id);
    const attr='data-hero="'+esc(save.id)+'"';
    const dq=growthQuote(state,save,'deify'),rq=growthQuote(state,save,'rebirth'),sq=growthQuote(state,save,'divine');
    const v2Talent=heroV2Talent(save),v2TalentHint=v2Talent?.type==='signatureManaDiscount'?'Pháp bảo chuyên thuộc':v2Talent?.type==='matchedTroopTalent'?'Quân '+(v2Talent.families||[]).join(' / '):'';
    const v2NextIdle=heroV2Idle(state,save);
    v2NextAction=heroCultivating(state,save.id)?'Đang tu luyện: theo dõi phiên Tiên cảnh.':g03Busy(state,save.id)?'Đang hành quân: chờ hồi quân.':potentialLeft?'Còn '+fmt(potentialLeft)+' điểm tiềm năng · thử phân bổ.':!v2NextIdle&&nextXp>0&&save.xp>=nextXp?'Có thể dùng EXP tích lũy.':aq.available?'Đủ điều kiện Phi thăng.':dq.available?'Đủ điều kiện Phong thần.':rq.available?'Đủ điều kiện Chuyển sinh.':sq.available?'Đủ điều kiện tu Thần thông.':!v2NextIdle&&aq.itemName&&aq.owned<1&&aq.requiredLevel!==null&&save.level>=aq.requiredLevel?'Thiếu '+aq.itemName+'.':!v2NextIdle&&save.ascended&&!save.deified&&dq.itemName&&dq.owned<1?'Thiếu '+dq.itemName+'.':v2Role?'Hướng phát triển: '+v2Role+(v2TalentHint?' · '+v2TalentHint:'')+'.':'Xem điều kiện của từng thao tác.';
    const v2ItemSource=itemId=>{
      if(!itemId)return '';
      const item=ITEMS.find(i=>i.id===itemId);if(!item)return '';
      const exchange=Object.entries(R2_EXCHANGES).find(([id])=>String(id)===String(item.mobileSourceId));
      const xu=xuShopQuotes(state,_now).filter(q=>q.item?.id===itemId).map(q=>'Thương Thành '+q.sku.priceXu+' Xu / '+q.sku.quantity);
      const earned=earnedItemQuotes(state,_now).filter(q=>q.item?.id===itemId).map(q=>'Quầy đổi '+q.row.offer.vouchers+' thẻ');
      const routes=[...(exchange?['Quầy đổi Cứ điểm '+exchange[1].cost+' điểm']:[]),...xu,...earned];
      return routes.length?' · '+routes.join(' / '):' · Chưa xác minh nguồn nhận';
    };
    const potentialItems=heroTab==='growth'&&['path','potential'].includes(growthTab)?[['8957','Tăng ngẫu nhiên 1–3 điểm.'],['4911','Đặt lại toàn bộ điểm đã cộng; cần 1 viên mỗi 10 cấp (làm tròn lên).'],['4951','Giảm 1 cấp, giữ EXP; chỉ trả điểm thuộc cấp hiện tại.'],['4920','Về cấp 1, giữ toàn bộ EXP, điểm và kỹ năng.'],['8742','Về cấp 1 sau Phong thần; giữ EXP, điểm và kỹ năng.']].map(([sid,description])=>{const item=ITEMS.find(x=>String(x.mobileSourceId)===sid),owned=item?state.items.filter(id=>id===item.id).length:0,cost=['4911','4920','8742'].includes(sid)?Math.max(1,Math.ceil(save.level/10)):1,used=Object.values(save.potential||{}).reduce((n,v)=>n+(Number(v)||0),0),reason=heroV2Idle(state,save)||(sid==='4911'&&!used?'Chưa cộng điểm':sid==='8742'&&!save.deified?'Chưa Phong thần':['4951','4920','8742'].includes(sid)&&save.level<=1?'Đã ở cấp 1':sid==='4951'&&save.v2LoweredLevel>save.level?'Cần lấy lại cấp đã giảm':sid==='4951'&&!save.v2AllocationLedger?.some(r=>r.bucket==='level:'+save.level)?'Cấp này chưa có điểm đã cộng':owned<cost?'Thiếu vật phẩm':'');return item?'<div class="h01-potential-item" tabindex="0" data-native-tip="'+esc(description+' · Có '+owned+' / cần '+cost+(owned<cost?v2ItemSource(item.id):'')+(reason?' · '+reason:''))+'">'+itemArt(item)+'<div><b>'+esc(item.name)+'</b><small>Có '+owned+' / cần '+cost+(reason?' · '+esc(reason):'')+'</small>'+(owned<cost?'<small>'+esc(v2ItemSource(item.id).replace(/^ · /,''))+'</small>':'')+'</div><button type="button" class="button small" data-potential-item="'+esc(item.id)+'" data-hero="'+esc(save.id)+'" data-cost="'+cost+'" data-description="'+esc(description)+'" '+(reason?'disabled':'')+'>Dùng</button></div>':'';}).join(''):'';
    const legacyAscension='<section class="live-growth"><h4>Con đường thành thần</h4><div class="live-stage-grid">'+
      button('ascendHero',aq.requiredLevel===null?'Phi thăng 5/5':'Phi thăng '+aq.count+'/5 · cấp '+aq.requiredLevel+' · '+fmt(aq.gold)+' vàng',!aq.available,'button small',attr)+
      button('deifyHero',save.deified?'Đã Phong thần':'Phong thần · '+fmt(dq.gold)+' vàng · '+(dq.itemName||'Thiếu lệnh'),!dq.available,'button small',attr)+
      button('rebirthHero','Chuyển sinh '+(save.rebirths||0)+'/5 · '+fmt(rq.gold)+' vàng',!rq.available,'button small',attr)+
      button('trainDivine','Thần thông '+(save.divineLevel||0)+'/20 · '+fmt(sq.gold)+' vàng',!sq.available,'button small',attr)+
      '</div><small>Chuyển sinh cần Phi thăng, cấp 59, Huyền Thiết Lò và tướng rảnh. Thần thông tăng thuộc tính sau Phong thần.</small></section>';
    const v2DivineMarks=({'Giáp sĩ':['Hiệp 1: sát thương nhận −12%','Hiệp 1: sát thương gây +8%','Hiệp 3: hồi 5% MP','Dưới 35%: sát thương gây +12%'],'Đạo sĩ':['Hiệp 1: sát thương nhận −8%','Hiệp 1: sát thương gây +12%','Hiệp 3: hồi 8% MP','Pháp bảo đủ điều kiện: 50% MP'],'Chân nhân':['Hiệp 1: sát thương nhận −10%','Hiệp 1: sát thương gây +8%','Hiệp 3: hồi 5% HP và MP','Dưới 35%: sát thương nhận −10%']})[v2Row?.occupation];
    const v2DivineTrack=v2DivineMarks?'<div class="h01-v2-milestones" aria-label="Mốc thần thông">'+[5,10,15,20].map((level,j)=>'<span tabindex="0" data-reached="'+((save.divineLevel||0)>=level)+'" data-native-tip="'+esc(v2DivineMarks[j]+' · Chỉ hiệu lực khi đáp ứng điều kiện chiến đấu')+'">'+premiumIcon(['guard','damage','hp','skill'][j])+'<b>'+level+'</b><small>'+esc(['Hộ thể','Khai chiến','Hồi phục','Thần uy'][j])+'</small></span>').join('')+'</div>':'';
    const nativeGrowth='<section class="native-growth-path h01-growth-path">'+h01PanelHeading('skill','Tiên lộ · tiến hóa')+'<div class="native-growth-grid">'+
       nativeStage('Phi thăng',aq.count+'/5',aq.requiredLevel===null?'Đã đạt giới hạn':'Cấp '+aq.requiredLevel+' · '+fmt(aq.gold)+' vàng · '+(ITEMS.find(x=>x.id===aq.itemId)?.name||'Lệnh phi thăng')+' · Có '+(aq.owned||0)+'/1'+(heroTab==='growth'&&growthTab==='path'&&aq.owned<1?v2ItemSource(aq.itemId):''),aq,button('ascendHero',aq.requiredLevel===null?'Đã tối đa':'Phi thăng',!aq.available,'button small',attr),'jade',aq.requiredLevel===null)+
       nativeStage('Phong thần',save.deified?'Đã phong thần':'Chưa phong thần','Phi thăng · '+fmt(dq.gold)+' vàng · '+(dq.itemName||'Thiếu lệnh đúng ID')+' · Có '+(dq.owned||0)+'/1'+(heroTab==='growth'&&growthTab==='path'&&dq.owned<1?v2ItemSource(dq.itemId):''),dq,button('deifyHero',save.deified?'Đã hoàn thành':'Phong thần',!dq.available,'button small',attr),'gold',Boolean(save.deified))+
       nativeStage('Chuyển sinh',(save.rebirths||0)+'/5','Cần phi thăng · cấp 59 · Huyền Thiết Lò · '+fmt(rq.gold)+' vàng',rq,button('rebirthHero',(save.rebirths||0)>=5?'Đã tối đa':'Chuyển sinh',!rq.available,'button small',attr),'violet',(save.rebirths||0)>=5)+
       nativeStage('Thần thông',(save.divineLevel||0)+'/20','Phong thần · '+fmt(sq.gold)+' vàng',sq,button('trainDivine',(save.divineLevel||0)>=20?'Đã tối đa':'Tu thần thông',!sq.available,'button small',attr),'blue',(save.divineLevel||0)>=20)+'</div>'+(v2DivineTrack?'<details class="h01-divine-disclosure"><summary>Mốc thần thông</summary>'+v2DivineTrack+'</details>':'')+'</section>';
     const ascension=nativePreview?nativeGrowth:legacyAscension;
     const specialty=details.commander.specialty,hasSpecialty=!!specialty?.designHeroId&&!!specialty?.families?.length;
     const specialtyPanel=hasSpecialty?'<section class="native-specialty-panel h01-specialty" data-h01-specialty="known">'+h01PanelHeading('army','Chuyên tinh chỉ huy','Bậc '+specialty.rank+'/5')+'<div class="h01-specialty-lead"><div><small>Thưởng chuyên tinh</small><strong data-h01-specialty-bonus="'+(specialty.ratio*100)+'">+'+h01Decimal(specialty.ratio*100)+'%</strong></div><div><small>Binh chủng</small><b>'+esc(specialty.families.join(' / '))+'</b>'+h01StateBadge(specialty.rank===5?'complete':'progress',specialty.rank===5?'Đạt bậc tối đa':'Đang tích lũy')+'</div></div>'+nativeMeter('Kinh nghiệm chuyên tinh',specialty.xp,SPECIALTY_THRESHOLDS[specialty.rank]??SPECIALTY_THRESHOLDS[SPECIALTY_THRESHOLDS.length-1],'jade')+'<details class="h01-specialty-disclosure"><summary>Mốc chuyên tinh · 5 bậc</summary><ol class="native-specialty-track">'+SPECIALTY_THRESHOLDS.map((xp,k)=>{const current=specialty.rank===k+1,unlocked=specialty.rank>=k+1;return '<li data-unlocked="'+unlocked+'" data-h01-current="'+current+'" data-h01-rank="'+(k+1)+'" tabindex="0" data-native-tip="'+esc('Bậc '+(k+1)+' · '+fmt(xp)+' XP · +'+h01Decimal(SPECIALTY_BONUSES[k]*100)+'% cho binh chủng chuyên tinh')+'"><span class="h01-specialty-medal" aria-hidden="true" data-rank="'+(k+1)+'"><i>'+['I','II','III','IV','V'][k]+'</i></span><b>Bậc '+(k+1)+'</b><strong>+'+h01Decimal(SPECIALTY_BONUSES[k]*100)+'%</strong><small>'+fmt(xp)+' XP</small>'+h01StateBadge(current?'active':unlocked?'complete':'locked',current?'Hiện tại':unlocked?'Đã đạt':'Chưa đạt')+'</li>';}).join('')+'</ol></details></section>':'<section class="native-specialty-panel h01-specialty" data-h01-specialty="unknown">'+h01PanelHeading('army','Chuyên tinh chỉ huy')+h01StateBadge('unknown','Chưa xác minh')+'</section>';
     const commercialProgress='<div class="commercial-growth-overview"><header>'+premiumIcon('skill')+'<b>Tiến hóa</b><button type="button" class="commercial-link" data-hero-v2-tab="growth" data-hero-v2-sub="path" aria-label="Mở tiến hóa">Chi tiết ›</button></header><div class="commercial-evolution-strip">'+[['Phi thăng',(save.ascensionCount||0)+'/5',(save.ascensionCount||0)>=5],['Phong thần',save.deified?'Đã phong thần':'Chưa mở',!!save.deified],['Chuyển sinh',(save.rebirths||0)+'/5',(save.rebirths||0)>=5],['Thần thông',(save.divineLevel||0)+'/20',(save.divineLevel||0)>=20]].map(([name,value,done],i)=>'<button type="button" class="commercial-milestone" data-stage-index="'+i+'" data-done="'+done+'" data-hero-v2-tab="growth" data-hero-v2-sub="path" data-native-tip="'+esc(name+' · '+value)+'"><span class="commercial-milestone-art" aria-hidden="true"></span><b>'+name+'</b><small>'+value+(done?' ✓':'')+'</small></button>').join('')+'</div></div><div class="commercial-potential-overview"><header>'+premiumIcon('star')+'<b>Tiềm năng</b><small>'+fmt(potentialLeft)+' còn lại</small></header><div class="commercial-potential-strip">'+BASE_ATTRIBUTES.map((stat,j)=>'<span tabindex="0" data-native-tip="'+esc(potentialEffects[j])+'">'+premiumIcon(['damage','skill','scroll','guard','mp'][j])+'<small>'+['Dũng Vũ','Đạo Pháp','Mưu Lược','Thể Lực','Tinh Lực'][j]+'</small><b>+'+fmt(save.potential?.[stat]||0)+'</b></span>').join('')+'</div></div>';
     const commandMetrics=`<div class="g08-command-metrics"><span tabindex="0" data-native-tip="Sức chứa quân theo thống suất; không phải số lính thực tế">${premiumIcon('army')}<small>Thống suất</small><b>${fmt(leadership(save,HEROES,state,finalStats).value)}</b></span><span tabindex="0" data-native-tip="Hệ số công chỉ huy, chưa tính binh chủng và đối thủ">${premiumIcon('damage')}<small>Công quân</small><b>+${h01Decimal(details.commander.commandAttack*100)}%</b></span><span tabindex="0" data-native-tip="Hệ số thủ chỉ huy hiện tại">${premiumIcon('guard')}<small>Thủ quân</small><b>+${h01Decimal(details.commander.commandDefense*100)}%</b></span></div>`;
     const nativeStats='<section class="native-stat-dossier"><div class="h01-stat-heading"><h4>Chỉ số</h4><button type="button" class="button small h01-potential-shortcut" data-hero-potential data-potential-points="'+potentialLeft+'" title="Mở phân bổ 5 thuộc tính">Tiềm năng: <b>'+fmt(potentialLeft)+'</b> · '+(potentialLeft?'Tăng điểm':'Xem điểm')+'</button></div><section class="hero-command-overview" aria-label="Năng lực điều binh"><header><b>Năng lực điều binh</b><small>Trước hệ số binh chủng và đối thủ</small></header>'+commandMetrics+'</section><details class="hero-personal-stat-disclosure"><summary>Thuộc tính cá nhân</summary><div class="native-final-stats">'+[['Công kích',finalStats.attack,'damage','attack','Công vật lý; sát thương tùy đối thủ và kỹ năng.'],['Pháp công',finalStats.magic,'skill','magic','Công phép.'],['Phòng thủ',finalStats.defense,'armor','defense','Phòng thủ vật lý.'],['Kháng phép',finalStats.resistance,'guard','resistance','Kháng phép.'],['Tốc độ',finalStats.speed,'mount','speed','Tốc độ chiến đấu.'],['Thống suất',leadership(save,HEROES,state,finalStats).value,'army','leadership','Sức chứa quân.'],['Chiến lực',power,'critical','power','Sức mạnh tổng hợp.']].filter(([,v])=>Number.isFinite(v)).map(row=>heroStatTile(...row)).join('')+'</div></details><div class="native-vitality-grid">'+premiumVital('HP',details.commander.vitality,details.commander.maxVitality,'hp')+premiumVital('MP',details.commander.mana,details.commander.maxMana,'mp')+premiumVital('HL',militaryEnergy(save),MIL_R7.max,'hl','skill')+'</div>'+'<details class="hero-overview-growth"><summary>'+premiumIcon('skill')+' Tiến trình phát triển · '+fmt(potentialLeft)+' điểm tiềm năng</summary>'+commercialProgress+'</details><details class="native-r7-input-details"><summary>Chi tiết chỉ số</summary><div class="native-input-stats">'+nativeFact('Tăng trưởng',v2Root===null?'—':'×'+(v2Root/30*(1+.10*(save.ascensionCount||0))).toFixed(2))+nativeFact('Tiềm năng/cấp',v2Rate??'—')+nativeFact('Tiên căn',save.affinity+'/100')+nativeFact('Thiên phú',(save.talentRank||1)+'/5')+nativeFact('Trang bị',equipped.length+' món')+nativeFact('Ma trận','Dũng '+matrix.physical+' · Mưu '+matrix.strategy+' · Đạo '+matrix.arcane)+nativeFact('Tiềm năng còn',fmt(potentialLeft))+'</div>'+v2RootBreakdown+(heroStats?'<div class="hero-source-reference"><small>Thuộc tính gốc</small><div class="hero-source-stats">'+heroStats+'</div></div>':'')+'</details></section>';
     const matrixItems=heroTab==='matrix'?[...new Map([...matrixCatalog(ITEMS),...ITEMS.filter(i=>save.matrices?.includes(i.id))].map(i=>[i.id,i])).values()].map(item=>({item,rule:matrixRule(item)})).filter(x=>x.rule).sort((a,b)=>{const rank=i=>save.activeMatrix===i.id?0:state.items.includes(i.id)&&!save.matrices?.includes(i.id)?1:save.matrices?.includes(i.id)?2:3;return rank(a.item)-rank(b.item)}):[];
    const matrixPage=paged(matrixItems,'heroMatrixPage',compact?3:6);
    const matrixPanel='<section class="live-growth h01-matrix-workspace">'+(nativePreview?'<div class="h01-paged-heading">'+h01PanelHeading('gem','Ma Trận',(save.matrices?.length||0)+'/37')+matrixPage.nav+'</div>':'<h4>Ma Trận · '+(save.matrices?.length||0)+'/37</h4>')+'<div class="live-stat-row"><b>'+(nativePreview?premiumIcon('damage'):'')+'Dũng võ <strong>+'+matrix.physical+'</strong></b><b>'+(nativePreview?premiumIcon('scroll'):'')+'Mưu trí <strong>+'+matrix.strategy+'</strong></b><b>'+(nativePreview?premiumIcon('skill'):'')+'Đạo pháp <strong>+'+matrix.arcane+'</strong></b></div>'+
      '<div class="live-matrix-grid">'+matrixPage.rows.map(({item,rule})=>{const unlocked=Boolean(save.matrices?.includes(item.id)),owned=state.items.includes(item.id),active=save.activeMatrix===item.id,st=active?'active':unlocked?'owned':owned&&idle?'ready':'locked',label=active?'Đang hiển thị':unlocked?'Đã mở':owned?idle?'Có thể kích hoạt':'Đang bận':'Chưa sở hữu';const action=unlocked?button('switchMatrix',active?'Đang hiển thị':'Hiển thị',active||!idle,'button ghost small',attr+' data-item="'+esc(item.id)+'"'):button('useMatrix','Kích hoạt',!owned||!idle,'button small',attr+' data-item="'+esc(item.id)+'"');return '<div class="live-matrix-card" data-matrix-active="'+active+'" data-matrix-unlocked="'+unlocked+'"'+(nativePreview?' tabindex="0" data-h01-matrix-state="'+st+'"'+itemFxAttrs(item,null,{condition:label,action:'Ma trận cộng dồn · chỉ chọn một vòng sáng'}):'')+'>'+itemArt(item)+(nativePreview?'<div class="h01-matrix-copy"><b>'+esc(item.name)+'</b><small>'+esc(rule.tier)+' · <strong>+'+(rule.points||MATRIX_TIERS.find(t=>t.name===rule.tier)?.points||0)+'</strong></small>'+h01StateBadge(st,label)+'</div>':'<b>'+esc(item.name)+'</b><small title="'+esc(rule.evidence)+'">'+esc(rule.tier)+' · +'+(rule.points||MATRIX_TIERS.find(t=>t.name===rule.tier)?.points||0)+'</small>')+action+'</div>'}).join('')+'</div>'+(nativePreview?'':matrixPage.nav)+

      '<details class="h01-matrix-rules"><summary>Quy tắc Ma trận</summary><small class="h01-matrix-note">Dùng vật phẩm Ma trận trong túi để mở; mọi ma trận đã mở cộng dồn chỉ số, chỉ chọn một vòng sáng. '+(save.assigned?'Bỏ ưu tiên xuất chiến để thao tác. ':'')+(matrix.unknown.length?matrix.unknown.length+' loại chưa rõ phẩm chất.':'')+'</small></details></section>';
    const skillPage=heroTab==='skills'?paged(COMBAT_SKILLS,'heroSkillPage',3):{rows:[],nav:''};
    const skillRules='Tất cả Chiến Kỹ đã học đều có hiệu lực. Nhận điểm theo độ khó và đóng góp chiến đấu; thua đủ điều kiện nhận 50%. Tiên cảnh không cộng điểm. Quân chiến: Truy kích dưới 75% binh lực địch, hệ số riêng tối đa 40%; Tử chiến dưới 35% quân mình, tối đa 50%; Né chiêu xác suất tối đa 30%. Tăng cấp sau khi hệ số riêng bão hòa có thể không tăng phần đó; đấu pháp và hiệu ứng nâng cao theo consumer thực tế. Nhóm công tối đa 1,8; hệ số sát thương nhận có sàn 0,25.';
    const idleReason=save.assigned?'Bỏ ưu tiên xuất chiến ở cuối màn để học hoặc kích hoạt.':g03Busy(state,save.id)?'Chờ thần tiên hồi quân.':heroCultivating(state,save.id)?'Dừng hoặc chờ hoàn tất Tiên cảnh.':'';
    const skillPanel=nativePreview?'<section class="live-growth h01-skill-workspace">'+'<div class="h01-paged-heading">'+h01PanelHeading('skill','Chiến Kỹ',fmt(save.combatSkillPoints||0)+' điểm')+skillPage.nav+'</div><p class="h01-function-note">'+esc(idleReason||'Mọi chiến kỹ đã học đều có hiệu lực. Điểm nhận từ chiến đấu.')+'</p><div class="live-skill-grid">'+skillPage.rows.map(name=>h01SkillCard(save,name,attr+' data-skill="'+esc(name)+'"',idle)).join('')+'</div><details class="h01-rules-drawer"><summary>Quy tắc Chiến Kỹ</summary><small>'+esc(skillRules)+'</small></details></section>':'<section class="live-growth"><h4>Chiến Kỹ · '+fmt(save.combatSkillPoints||0)+' điểm</h4><div class="live-skill-grid">'+skillPage.rows.map(name=>{const row=save.combatSkills?.[name],attrs=attr+' data-skill="'+esc(name)+'"',l=skillQuote(save,name,'learn'),u=skillQuote(save,name,'upgrade'),a=skillQuote(save,name,'advanced');return '<div><b>'+esc(name)+'</b><small>'+(row?'Cấp '+row.level+'/50'+(row.advanced?' · Nâng cao':''):'Học '+fmt(l.points)+' điểm')+'</small><small>'+esc(p01SkillText(save,name))+'</small>'+(row?button('upgradeCombatSkill','Tăng cấp · '+fmt(u.points),!idle||!u.available,'button ghost small',attrs)+button('advanceCombatSkill','Nâng cao · '+fmt(a.points),!idle||!a.available,'button ghost small',attrs):button('learnCombatSkill','Học',!idle||!l.available,'button small',attrs))+'</div>'}).join('')+'</div>'+skillPage.nav+'<small>'+esc(skillRules)+'</small></section>';

    const titlePage=heroTab==='titles'?paged(HERO_TITLES,'heroTitlePage',compact?3:6):{rows:[],nav:''};
    const activeTitle=HERO_TITLES.find(t=>t.id===save.sourceTitle?.id);
    const titlePanel='<section class="live-growth h01-title-workspace"><h4>'+(activeTitle?esc(activeTitle.name)+' · còn '+formatDuration(Math.max(0,save.sourceTitle.until-_now)):'Chưa có danh hiệu')+'</h4><p class="h01-function-note">Hoàn thành điều kiện để nhận thưởng thuộc tính trong thời hạn hiển thị. Mỗi thần tiên dùng một danh hiệu; chờ hết hạn để nhận danh hiệu khác.</p><div class="hero-title-grid">'+titlePage.rows.map(t=>{const received=state.gameplay.v4?.titleReceipts?.includes(t.id);return '<article data-title-kind="'+esc(t.kind)+'" data-title-received="'+Boolean(received)+'"'+(nativePreview?' data-h01-title-state="'+(received?'complete':!save.sourceTitle&&!g03Busy(state,save.id)&&titleProgress(state,t)>=t.goal?'ready':'locked')+'"':'')+'><b>'+(nativePreview?premiumIcon(({attack:'damage',magic:'skill',defense:'guard',all:'critical'})[t.kind]||'scroll','h01-title-icon'):'')+esc(t.name)+'</b><small>'+fmt(titleProgress(state,t))+'/'+fmt(t.goal)+' '+esc(({duels:'đấu',victories:'thắng',tradeCount:'giao dịch',bossesDefeated:'boss',spins:'lượt'})[t.stat]||'')+'</small><strong class="h01-title-bonus">'+esc(({attack:'Công kích',magic:'Pháp công',defense:'Phòng thủ',all:'Công / Pháp / Thủ'})[t.kind]||'Thuộc tính')+' +'+t.bonus+'</strong><small>'+Math.round(t.durationMs/86400000)+' ngày</small><progress aria-label="Tiến trình danh hiệu" max="'+Math.max(1,t.goal)+'" value="'+Math.min(t.goal,titleProgress(state,t))+'"></progress>'+button('claimHeroTitle',received?'Đã nhận':'Nhận',received||!!save.sourceTitle||g03Busy(state,save.id)||titleProgress(state,t)<t.goal,'button small',attr+' data-title="'+esc(t.id)+'"')+'</article>';}).join('')+'</div>'+titlePage.nav+'</section>';
    const troopFit=t=>{
      const family=d08Troop(t.mobileSourceId)?.family;
      const spec=Boolean(family&&specialty?.families?.includes(family)),gift=Boolean(family&&v2Talent?.type==='matchedTroopTalent'&&v2Talent.families?.includes(family));
      return {spec,gift,family,score:Number(spec)+Number(gift)};
    };
    const formationReserve=g03Station(state,save.id)==='capital'?state.army:state.cities.find(c=>c.id===g03Station(state,save.id))?.army||{};
    const formationTroops=heroTab==='formation'?TROOPS.filter(t=>(formationReserve[t.id]||0)>0||(save.sourceSquad?.[t.id]||0)>0).sort((a,b)=>Number((save.sourceSquad?.[b.id]||0)>0)-Number((save.sourceSquad?.[a.id]||0)>0)||troopFit(b).score-troopFit(a).score):[];
    const formationSelected=formationTroops.find(t=>t.id===uiState.heroFormationTroop)||formationTroops[0];
    const formationCurrent=Object.entries(save.sourceSquad||{}).filter(([,n])=>n>0).map(([id,n])=>({id,n,name:TROOPS.find(t=>t.id===id)?.name||'Binh chủng'}));
    const troopPage=heroTab==='formation'?(nativePreview?{rows:formationSelected?[formationSelected]:[],nav:formationTroops.length?'<label class="h01-formation-choice"><span>Binh chủng</span><select class="input" data-hero-formation-choice aria-label="Chọn binh chủng">'+formationTroops.map(t=>'<option value="'+esc(t.id)+'"'+(t.id===formationSelected?.id?' selected':'')+'>'+esc(t.name)+((save.sourceSquad?.[t.id]||0)>0?' · Đang phối':'')+'</option>').join('')+'</select></label>':''}:paged(formationTroops,'heroTroopPage',compact?1:3)):{rows:[],nav:''};
    const currentSets=equipmentSets(save),plannedSets=sourceEquipmentSets(save),setEffects=sourceSetEffects(plannedSets),setActive=[setEffects.physical?'Vũ lực +'+fmt(setEffects.physical):'',setEffects.strategy?'Mưu lược +'+fmt(setEffects.strategy):'',setEffects.internalGovernance?'Nội chính đồ bộ +'+fmt(setEffects.internalGovernance):'',...[[setEffects.armyAttack,'Công quân'],[setEffects.armyDefense,'Thủ quân'],[setEffects.wallPierce,'Xuyên tường'],[setEffects.archerOpening,'Cung khai trận'],[setEffects.speedPct,'Tốc độ cá nhân'],[setEffects.dropBonus,'Săn đồ'],[setEffects.reflect25,'Phản quân 25%'],[setEffects.reflect50,'Phản quân 50%'],[setEffects.reflect75,'Phản quân 75%'],[setEffects.spearCargo,'Tải trường kích']].map(([v,k])=>v?k+' +'+Math.round(v*100)+'%':'')].filter(Boolean).join(' · ');
    const setSummary=currentSets.map(row=>esc(row.name)+' · '+row.count+' món').join(' · ');
    const setLedger=nativePreview?'<section class="native-set-ledger p02-compact-set inv09-set-ledger"><div><h4>Cộng hưởng đồ bộ</h4><small>'+esc(plannedSets.length?plannedSets.map(r=>r.name+' '+r.count+'/6').join(' · '):'Chưa kích hoạt')+'</small></div><button type="button" class="button ghost small" data-inv09-open-sets="'+esc(save.id)+'">Xem 43 bộ</button></section>':'<section class="native-set-ledger p02-compact-set"><h4>Cộng hưởng đồ bộ</h4>'+(plannedSets.length?'<div class="p02-set-current">'+esc(setActive||'Chưa có hiệu ứng đã kích hoạt')+'</div>'+plannedSets.map(row=>'<details class="p02-set-reference"><summary><b>'+esc(row.name)+'</b><span>'+row.count+'/6</span></summary><small>'+(setThresholdLabels(row).length?setThresholdLabels(row).map(esc).join(' / '):'Chưa đủ mốc')+'</small></details>').join(''):'<small>Chưa có đồ bộ.</small>')+'</section>';
    return `<article class="hero-card hero-dossier ${save.activeMatrix?'matrix-active':''}" data-hero01-mode="${studioMode}" data-g08-workspace="${esc(heroTab==='growth'?growthTab:heroTab)}" data-hero01-element="${artElement}" data-native-quality="${esc(data.mobileQuality??data.quality)}" data-p02-hero="${esc(save.id)}" data-p02-art-kind="${esc(artIdentity.kind)}" data-p02-status="${heroStatus.id}">${studioMode!=='task'?`<div class="p4-hero-portrait p6-celestial-portrait" data-p6-element="${esc(data.element||'neutral')}"><div class="hero-portrait-heading"><b>${esc(data.name)}</b>${nativePreview?'':'<small>'+esc(data.mobileFaction||data.mobileOccupation||data.role)+' · '+esc(elementName)+'</small>'}</div>${portrait}<div class="hero-equipment-dock">${equipmentDock}</div><div class="p4-portrait-caption"><b>Cấp ${save.level} · ${esc(qualityName)} phẩm</b><small class="p02-portrait-status" data-status="${heroStatus.id}">${esc(heroStatus.label)}</small>${nativePreview?'':'<span class="p6-hero-power">'+premiumIcon("damage")+' Chiến lực '+fmt(power)+'</span>'}</div></div>`:''}<div class="hero-card-info"><div class="hero-title-row">${studioMode==='task'?heroStudioIdentity({avatar:premiumHeroImage(data,heroTab==='titles'?'avatar':'full','hero01-avatar'+(heroTab==='titles'?'':' g08-command-portrait'),data.name),status:esc(heroStatus.label),level:'Cấp '+fmt(save.level)+' · '+esc(qualityName),power:'Chiến lực '+fmt(power),metrics:['formation','specialty'].includes(heroTab)?commandMetrics:''}):''}<div class="hero01-name-block"><h3 class="hero-name">${esc(data.name)}</h3><div class="hero-subtitle">${esc(data.mobileOccupation||data.role)}${data.mobileFaction?` · ${esc(data.mobileFaction)}`:''} · ${nativePreview?'':esc(qualityName)+' phẩm · '}${nativePreview?`<span class="h01-element-mark" tabindex="0" data-native-tip="Thuộc tính hiện tại: ${esc(elementName)}">${heroElementIcon(artElement)}${esc(elementName)}</span>`:esc(elementName)}</div></div><span class="hero-rarity${nativePreview&&!save.sourceTitle?' h01-redundant-quality':''}">${nativePreview?'':esc(qualityName)}${save.sourceTitle?'<small class="v4-title-badge">'+esc(HERO_TITLES.find(t=>t.id===save.sourceTitle.id)?.name||'Danh hiệu')+'</small>':''}</span></div>${nativePreview?'<div class="h01-function-help hero-workspace-heading"><b>'+premiumIcon(atelierViewLabels[heroTab][1])+' '+esc(heroTab==='growth'?atelierGrowthLabels[growthTab]:atelierViewLabels[heroTab][0])+'</b></div>':''}<section data-live-hero-panel="stats" ${heroTab==='stats'?'':'hidden'}>${heroTab==='stats'?(nativePreview?nativeStats:artifactDock)+`<div class="hero-stat-exp" tabindex="0" data-native-tip="EXP tích lũy hiện tại và ngưỡng EXP của cấp tiếp theo. Giá trị được cập nhật từ tiến trình thật của thần tiên."><span>Tu luyện · Cấp ${save.level}/${HERO_RULES.levelCap}</span><b>${nextXp?fmt(save.xp)+" / "+fmt(nextXp)+" EXP":"Đã đạt cấp tối đa"}</b><progress max="${Math.max(1,nextXp)}" value="${nextXp?Math.min(save.xp,nextXp):1}"></progress></div><div class="p02-stat-summary"><div class="native-fact h01-v2-root" tabindex="0" data-native-tip="${esc(v2RootTip)}"><small>Căn cốt</small><b>${v2Root??'—'}</b></div>${nativeFact("Cấp cao nhất",fmt(save.highestLevel||save.level))}${nativeFact("Tiên căn",save.affinity+"/100")}${nativeFact("Tiềm năng",fmt(potentialLeft))}${nativeFact("Thiên phú",(save.talentRank||1)+"/5")}</div>`:''}</section><section data-live-hero-panel="growth" ${heroTab==='growth'?'':'hidden'}>${heroTab==='growth'?`<div class="hero-affinity"><div class="g08-growth-feedback" aria-live="polite"></div><div class="hero-affinity-head"><span>Kinh nghiệm · cấp ${save.level}/${HERO_RULES.levelCap}</span><b>${nextXp?fmt(save.xp)+" / "+fmt(nextXp)+" EXP":"Đã đạt cấp tối đa"}</b></div><progress max="${Math.max(1,nextXp)}" value="${nextXp?Math.min(save.xp,nextXp):1}"></progress>${nextXp>0&&save.xp>=nextXp?button('reinvestHeroXp','Tăng cấp từ EXP',!!heroV2Idle(state,save),'button small g08-xp-reinvest',attr+' title="'+esc(heroV2Idle(state,save)||'Dùng EXP tích lũy, không tiêu vàng hay vật phẩm')+'"'):''}<small class="h01-growth-root-summary" tabindex="0" data-native-tip="${esc('Tiên căn '+save.affinity+'/100 · Chuyển sinh '+(save.rebirths||0)+' · Căn cốt '+(v2Root??'—'))}">${premiumIcon('gem')} ${save.affinity}/100 · ${premiumIcon('star')} ${save.rebirths||0}/5 · ${premiumIcon('hp')} ${v2Root??'—'}</small></div>${nativePreview?'':growthTabs}<div class="p02-growth-panel" data-p02-growth-panel="cultivation" ${growthTab==='cultivation'?'':'hidden'}>${growthTab==='cultivation'?cultivationPanel(state,save,_now,uiState)+'<details class="r2-exchange-drawer"><summary>Quầy đổi Cứ điểm · '+fmt(state.d08Runtime?.heroProgressionR2?.contribution||0)+' điểm</summary>'+progressionExchangePanel(state,_now)+'</details>':''}</div><div class="p02-growth-panel" data-p02-growth-panel="refinement" ${growthTab==='refinement'?'':'hidden'}>${growthTab==='refinement'?refinementPanel(state,save,_now,uiState):''}</div><div class="p02-growth-panel" data-p02-growth-panel="path" ${growthTab==='path'?'':'hidden'}>${growthTab==='path'?ascension+'<details class="h01-potential-items"><summary>Hoàn nguyên / phục hồi cấp</summary>'+potentialItems+'</details>':''}</div><div class="p02-growth-panel" data-p02-growth-panel="potential" ${growthTab==='potential'?'':'hidden'}><section class="live-growth h01-talent-brief"><h4 tabindex="0" data-native-tip="${esc(`${esc(talent.name)}${details.commander.specialty?.families?.length?` · Chuyên tinh ${esc(details.commander.specialty.families.join(" / "))} · Bậc ${details.commander.specialty.rank} (+${details.commander.specialty.ratio*100}%) · ${details.commander.specialty.xp} XP`:""} · ${save.talentRank||1}/5`)}">${premiumIcon('star')} Thiên phú · ${save.talentRank||1}/5</h4><small tabindex="0" data-native-tip="${esc(`Căn cốt ${heroV2Row(save)?effectiveRoot(heroV2Row(save),save):'—'} · Tăng trưởng ×${heroV2Row(save)?(effectiveRoot(heroV2Row(save),save)/30*(1+.10*(save.ascensionCount||0))).toFixed(2):'—'} · Mảnh ${fmt(save.shards||0)} · ${esc(({attack:'Công',magic:'Pháp công',defense:'Thủ',resistance:'Kháng phép',maxHp:'HP tối đa',maxMana:'MP tối đa'})[talent.stat]||talent.stat)} +${(save.talentRank||1)*2}% · ${heroV2Talent(save)?.type==='signatureManaDiscount'?'Giảm '+(save.talentRank||1)+'% MP pháp bảo chuyên thuộc':heroV2Talent(save)?.type==='matchedTroopTalent'?'+'+((save.talentRank||1)*.5)+'% '+({attack:'công',defense:'thủ',life:'máu'}[heroV2Talent(save).stat])+' quân '+esc(heroV2Talent(save).families.join(' / ')):''}`)}">Căn cốt ${v2Root??'—'} · Mảnh ${fmt(save.shards||0)}</small>${button('upgradeTalent',shardCost===null?'Đã tối đa':'Nâng thiên phú · '+shardCost+' mảnh',shardCost===null||(save.shards||0)<shardCost||g03Busy(state,save.id),'button small',attr)}</section><div class="hero-potential-row p02-potential-grid"><b data-potential-remaining="${potentialLeft}">Tiềm năng còn ${fmt(potentialLeft)}</b>${nativePreview?'':`<div class="g08-quick-recommend">${button('allocatePotential','Đề cử',!potentialLeft||g03Busy(state,save.id)||heroCultivating(state,save.id),'button small',attr+' data-stat="physical" data-recommend="true" title="Thử phân bổ toàn bộ theo đạo quân, không tiêu điểm trước xác nhận"')}</div>`}<div class="h01-v2-potential-budget" tabindex="0" data-native-tip="${esc('Điểm đã cộng '+fmt(v2Allocated)+' · Còn '+fmt(potentialLeft)+' · Tổng '+fmt(v2Allocated+potentialLeft))}"><progress aria-label="Tiềm năng đã phân bổ" max="${Math.max(1,v2Allocated+potentialLeft)}" value="${v2Allocated}"></progress><small>Đã cộng ${fmt(v2Allocated)} / ${fmt(v2Allocated+potentialLeft)}</small></div><small class="h01-potential-instruction"><span tabindex="0" data-native-tip="${esc('Mỗi cấp cao nhất: '+(v2Rate??'—')+' điểm; mỗi chuyển sinh +20. Bản thử không tiêu hao điểm cho tới khi xác nhận.')}">${premiumIcon('scroll')} ${v2Rate??'—'}/cấp · +20/chuyển sinh</span></small>${nativePreview?'<div class="hero-potential-single-action">'+button('allocatePotential','Phân bổ điểm',!potentialLeft||g03Busy(state,save.id)||heroCultivating(state,save.id),'button small',attr+' data-stat="physical" data-count="0"')+'</div><details class="hero-allocated-disclosure"><summary>Điểm đã cộng theo thuộc tính</summary><div class="hero-allocated-summary">'+BASE_ATTRIBUTES.map((stat,j)=>'<div tabindex="0" data-native-tip="'+esc(potentialEffects[j])+'">'+premiumIcon(['damage','skill','scroll','guard','mp'][j])+'<span>'+['Dũng Vũ','Đạo Pháp','Mưu Lược','Thể Lực','Tinh Lực'][j]+'</span><b data-p02-allocated="'+esc(stat)+'">+'+fmt(save.potential?.[stat]||0)+'</b></div>').join('')+'</div></details>':potentialControls}</div><details class="h01-potential-items"><summary>Vật phẩm tăng / đặt lại tiềm năng</summary>${potentialItems}</details></div>`:''}</section>${nativePreview?'<section data-live-hero-panel="artifacts" '+(heroTab==='artifacts'?'':'hidden')+'>'+artifactDock+'</section><section data-live-hero-panel="specialty" '+(heroTab==='specialty'?'':'hidden')+'>'+specialtyPanel+'</section>':''}<section data-live-hero-panel="skills" ${heroTab==='skills'?'':'hidden'}>${heroTab==='skills'?`<details class="hero-skill-panel"><summary>${esc(data.skill)} · Cấp ${save.skillLevel}</summary><span>${esc(data.skillText)}</span><small>${combatSkill?`${esc(combatSkill.activeName)} · ${esc(combatSkill.passive)}`:''}</small></details>${sourceAbility?`<details class="hero-artifact-affinity"><summary>Sở trường · ${esc(sourceAbility.name)}</summary><span>${esc(sourceAbility.description)}</span></details>`:''}${skillPanel}`:''}</section><section data-live-hero-panel="matrix" ${heroTab==='matrix'?'':'hidden'}>${heroTab==='matrix'?`${matrixPanel}`:''}</section><section data-live-hero-panel="titles" ${heroTab==='titles'?'':'hidden'}>${heroTab==='titles'?`${titlePanel}`:''}</section><section data-live-hero-panel="gear" ${heroTab==='gear'?'':'hidden'}>${heroTab==='gear'?`${nativePreview?'<div class="hero01-gear-workspace"><div class="hero01-loadout">':''}${dossierGearSummary}${towerBook?`<div class="hero-set-summary">Sách Phong Thần Tháp · ${esc(towerBook.name)}</div>`:''}${nativePreview?setLedger:setSummary?`<div class="hero-set-summary">Bộ trang bị · ${setSummary}</div>`:''}${!nativePreview&&gearRows.length?(()=>{const loss=Object.values(save.equipment||{}).filter(Boolean).reduce((n,id)=>n+100-(save.combatDurability?.[id]??100),0),gold=Math.ceil(loss*5),iron=Math.ceil(loss/2);return '<details class="inv09-repair-disclosure"><summary>Độ bền · '+(loss?'Cần sửa':'Tốt')+'</summary><small>'+fmt(gold)+' vàng · '+fmt(iron)+' đồng</small>'+button('repairGear','Sửa trang bị',g03Busy(state,save.id)||!!state.queues.march||!loss||state.resources.gold<gold||state.resources.iron<iron,'button ghost small','data-hero="'+esc(save.id)+'"')+'</details>';})():''}${nativePreview?'</div><div class="hero01-forge">':''}${gearActions?`<div class="gear-upgrade-list"><small>Rèn trang bị · Huyền Thiết Lò</small>${gearActions}${gearPage.nav}</div>`:(nativePreview?'<div class="hero01-empty-workshop hero-forge-guide">'+heroStudioStage(artElement)+premiumHeroImage(data,'full','hero-forge-guide-art',data.name)+'<div class="hero-forge-guide-copy"><b>Rèn trang bị</b><span>Chọn một vị trí ở bên trái để trang bị hoặc nâng cấp.</span><small>Chỉ hiện công thức và nguyên liệu của vật phẩm đã chọn.</small></div></div>':'')}${nativePreview?'</div></div>':''}`:''}</section><section data-live-hero-panel="formation" ${heroTab==='formation'?'':'hidden'}>${heroTab==='formation'?`<div class="live-growth h01-formation-workspace">${nativePreview?'<div class="h01-paged-heading">'+h01PanelHeading('army','Phối binh cố định')+troopPage.nav+'</div>':'<h4>Phối binh cố định</h4>'}<p class="h01-function-note">${g03Busy(state,save.id)?'Đang hành quân · không thể chỉnh.':'Chọn binh chủng và quân số; lưu để chuyển quân dự bị.'}</p><div class="v5-command-summary"><div><small>Thống suất đã dùng</small><b>${fmt(squadUsage(save,TROOPS))} / ${fmt(leadership(save,HEROES,state,finalStats).value)}</b></div><progress max="${Math.max(1,leadership(save,HEROES,state,finalStats).value)}" value="${Math.min(squadUsage(save,TROOPS),leadership(save,HEROES,state,finalStats).value)}"></progress><small>${fmt(Math.max(0,leadership(save,HEROES,state,finalStats).value-squadUsage(save,TROOPS)))} còn trống</small>${nativePreview?'<div class="h01-formation-current"><small>Đội hiện tại</small><b>'+esc(formationCurrent.map(t=>t.name+' ×'+fmt(t.n)).join(' · ')||'Chưa phối quân')+'</b></div>':''}</div><div class="v4-troops">${troopPage.rows.map(t=>{const n=save.sourceSquad?.[t.id]||0,cap=availableSquadCapacity(save,t,TROOPS,HEROES,state,finalStats),art=factoryImage(unitCell(t.mobileSourceId),t.mobileImage||'','troop-icon',t.name,'data-troop-art-source="factory-r2"','contain')||premiumSourceImage(t.mobileImage,'unit','troop-icon'),reserve=(g03Station(state,save.id)==='capital'?state.army:state.cities.find(c=>c.id===g03Station(state,save.id))?.army||{})[t.id]||0,maximum=Math.min(n+reserve,cap),fit=troopFit(t),other=formationCurrent.filter(x=>x.id!==t.id);return '<div class="v4-troop-row" data-hero-troop-fit="'+fit.score+'" data-h01-troop-pop="'+populationCost(t).value+'" data-h01-troop-return="'+esc(other.map(x=>x.name+' ×'+fmt(x.n)).join(' · '))+'"><button type="button" class="v4-troop-art p02-troop-select" data-p02-troop-focus="'+esc(save.id+':'+t.id)+'" aria-label="Chọn số quân '+esc(t.name)+'">'+art+'</button><div class="v4-troop-copy"><b>'+esc(t.name)+'</b><small tabindex="0" data-native-tip="'+esc([fit.spec?'Chuyên tinh +'+h01Decimal(specialty.ratio*100)+'%':'Không có thưởng chuyên tinh',fit.gift?'Thiên phú +'+h01Decimal(v2Talent.rank*.5)+'% '+(({attack:'công',defense:'thủ',life:'HP'})[v2Talent.stat]||''):'Không có thưởng thiên phú quân',n>cap?'Đang vượt sức chứa':''].filter(Boolean).join(' · '))+'">'+esc([fit.spec?'Chuyên tinh':'',fit.gift?'Thiên phú':'',n>cap?'Vượt thống suất':'',n>0&&!fit.score?'Không cộng hưởng':''].filter(Boolean).join(' · ')||'Không có thưởng riêng')+'</small><div class="h01-ga-troop-metrics">'+h01Metric('army','Dự bị',fmt(reserve))+h01Metric('heroes','Dân số',String(populationCost(t).value))+h01Metric('guard','Tối đa',fmt(maximum))+'</div></div><input aria-label="Quân số phối binh" class="input" data-source-troop="'+esc(save.id+':'+t.id)+'" type="number" min="0" max="'+Math.min(n+((g03Station(state,save.id)==='capital'?state.army:state.cities.find(c=>c.id===g03Station(state,save.id))?.army||{})[t.id]||0),cap)+'" value="'+n+'">'+button('setSourceTroops','Lưu',g03Busy(state,save.id),'button small',attr+' data-troop="'+t.id+'"')+'</div>';}).join('')}</div>${!troopPage.rows.length&&nativePreview?'<p class="h01-formation-empty">Chưa có quân dự bị ở thành hiện tại.</p>':''}${nativePreview?'':troopPage.nav}${nativePreview?'<details class="h01-formation-options"><summary>Tùy chọn phối binh</summary>':''}<details class="v5-legacy-formation"><summary>Tỷ lệ phối binh</summary><label class="p3-weight">Tỷ lệ phối binh <input class="input" data-squad-weight="${esc(save.id)}" type="number" min="1" max="100" value="${save.squadWeight||50}"></label>${button('setSquadWeight','Lưu tỷ lệ',g03Busy(state,save.id),'button small',attr)}</details>${button('setReplenish',state.gameplay.r4?.replenish?.[save.id]?'Tự bổ sung: bật':'Tự bổ sung: tắt',g03Busy(state,save.id),'button ghost small',attr+' data-value="'+(!state.gameplay.r4?.replenish?.[save.id])+'"')}<details class="hero-formation-overview"><summary>Ưu tiên tại ${esc(assignQuote.city)} · ${priorityRoster.length}/${squadLimit}</summary><div class="hero-formation-strip">${slots}</div></details>${nativePreview?'</details>':''}</div>`:''}</section></div><div class="hero-footer p02-hero-footer">${nativePreview?'':`${button('assignHero',save.assigned?'Bỏ ưu tiên':'Ưu tiên xuất chiến',!assignQuote.available,save.assigned?'button ghost small':'button small',attr+' title="'+esc(assignQuote.reason||'Danh sách chọn nhanh tại '+assignQuote.city+' · không tự phối binh, không xuất quân')+'"')}`}<div class="p02-training-quote" data-p02-priority-city="${esc(assignQuote.city)}" data-p02-priority-count="${assignQuote.count}"><small>${esc(assignQuote.city)} · ưu tiên ${assignQuote.count}/${assignQuote.capacity}</small><small>${heroCultivating(state,save.id)?'Đang ở Tiên cảnh':esc(trainQuote.reason||'Tiên cảnh miễn phí')}</small></div>${nativePreview?`<div class="hero-context-actions">${['stats','formation'].includes(heroTab)?`${button('assignHero',save.assigned?'Bỏ ưu tiên':'Ưu tiên xuất chiến',!assignQuote.available,save.assigned?'button ghost small':'button small',attr+' title="'+esc(assignQuote.reason||'Danh sách chọn nhanh tại '+assignQuote.city+' · không tự phối binh, không xuất quân')+'"')}`:''}<details class="hero-action-disclosure"><summary>Thao tác khác</summary><div class="hero-action-menu">${['stats','formation'].includes(heroTab)?'':`${button('assignHero',save.assigned?'Bỏ ưu tiên':'Ưu tiên xuất chiến',!assignQuote.available,save.assigned?'button ghost small':'button small',attr+' title="'+esc(assignQuote.reason||'Danh sách chọn nhanh tại '+assignQuote.city+' · không tự phối binh, không xuất quân')+'"')}`}${governorHeroAction(state,save)}${button('openCultivation','Tiên cảnh',false,'button small',attr)}</div></details></div>`:`${governorHeroAction(state,save)}${button('openCultivation','Tiên cảnh',false,'button small',attr)}`}</div></article>`;
  });
  const selectedIndex=Math.max(0,owned.findIndex(row=>row.save.id===selectedHero?.save.id));
  const selectedCard=selectedHero?cardRows[selectedIndex]:owned.length?'<div class="hero-vacant"><b>Không có thần tiên phù hợp</b><span>Đổi bộ lọc hoặc xóa từ khóa.</span></div>':'<div class="hero-vacant"><b>Tiên Gia Phủ đang vắng</b><span>Dựng Phong Thần Đàn để triệu mời tướng lĩnh.</span></div>';
  const rosterPage=paged(roster,'heroRosterPage',rosterPageSize);
  const rosterOptions='<select class="input" name="assignment" aria-label="Trạng thái thần tiên">'+[['all','Tất cả'],['assigned','Ưu tiên xuất chiến'],['reserve','Dự bị'],['busy','Xuất chinh'],['governor','Thành chủ'],['cultivation','Tiên cảnh']].map(([id,label])=>'<option value="'+id+'" '+(id===rosterAssignment?'selected':'')+'>'+label+'</option>').join('')+'</select>';
  const rosterSearch=nativePreview?nativeSearchForm('native-hero-roster',rosterQuery,'Tìm thần tiên',rosterOptions,'native-roster-search'):'';
  const rosterButtons=rosterPage.rows.map(({data,save})=>`<button class="hero-roster-choice ${selectedHero?.save.id===save.id?'active':''}" data-select-hero="${esc(save.id)}" aria-pressed="${selectedHero?.save.id===save.id}" title="${esc(data.name)} · cấp ${save.level}">${premiumHeroImage(data,'avatar','hero-roster-icon',data.name)}<span><b>${esc(data.name)}</b><small>Cấp ${save.level} · ${esc(p02HeroStatus(state,save).label)}</small></span></button>`).join('');
  const offers=uiState.heroSupportOpen?recruitmentOffers(state,HEROES,_now):[],todayOfferIds=new Set(offers);
  const allUnowned=HEROES.filter(h=>h.mobileSourceId);if(uiState.heroSupportOpen)allUnowned.sort((a,b)=>Number(todayOfferIds.has(b.id))-Number(todayOfferIds.has(a.id)));
  const normHero=v=>String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').toLowerCase();
  const query=String(uiState.heroRecruitQuery||'').slice(0,80),quality=String(uiState.heroRecruitQuality||'all');
  const trimmedQuery=query.trim(),idToken=trimmedQuery.startsWith('#')?trimmedQuery.slice(1).trim():trimmedQuery;
  const exactSourceId=trimmedQuery.startsWith('#')||/^[0-9]+$/.test(idToken)?idToken:null;
  const recruitSearchMatch=h=>exactSourceId!==null?String(h.mobileSourceId).trim()===exactSourceId:normHero([h.name,h.mobileFaction,h.mobileOccupation,h.role,nativePreview?h.mobileSourceId:''].join(' ')).includes(normHero(trimmedQuery));
  const profession=String(uiState.heroRecruitProfession||'all'),rootBand=String(uiState.heroRecruitRoot||'all'),sourcePath=String(uiState.heroRecruitPath||'all');
  const selectRecruit=(id,label,options,current)=>'<select class="input" id="'+id+'" aria-label="'+esc(label)+'">'+options.map(([key,name])=>'<option value="'+esc(key)+'" '+(key===current?'selected':'')+'>'+esc(name)+'</option>').join('')+'</select>';
  const recruitV2Filters=selectRecruit('hero-recruit-profession','Nghề',[['all','Mọi nghề'],['Giáp sĩ','Giáp sĩ'],['Đạo sĩ','Đạo sĩ'],['Chân nhân','Chân nhân']],profession)+selectRecruit('hero-recruit-root','Căn cốt gốc',[['all','Mọi căn cốt'],['low','Dưới 40'],['mid','40–49'],['high','Từ 50']],rootBand)+selectRecruit('hero-recruit-path','Nguồn chiêu mộ',[['all','Mọi nguồn'],['earned','Có đổi thẻ'],['direct','Không có đổi thẻ']],sourcePath);
  const recruitV2Match=h=>{const row=heroV2Row(h);if(!row)return profession==='all'&&rootBand==='all'&&sourcePath==='all';const root=row.sourceBase.root;return (profession==='all'||row.occupation===profession)&&(rootBand==='all'||(rootBand==='low'?root<40:rootBand==='mid'?root>=40&&root<50:root>=50))&&(sourcePath==='all'||Boolean(quoteEarnedHero(state,h.id,_now).offer)===(sourcePath==='earned'));};
  const qualities=[...new Set(allUnowned.map(h=>String(h.mobileQuality??h.quality)))];
  const ownedIds=new Set(owned.map(row=>row.save.id)),recruitStatus=nativePreview&&['owned','unowned','offer'].includes(uiState.nativeRecruitStatus)?uiState.nativeRecruitStatus:'all';
  const filteredHeroes=uiState.heroSupportOpen?allUnowned.filter(h=>recruitV2Match(h)&&(quality==='all'||String(h.mobileQuality??h.quality)===quality)&&recruitSearchMatch(h)&&nativeRecruitFilter(h,recruitStatus,ownedIds,todayOfferIds)):allUnowned;
  const unowned=uiState.heroSupportOpen?p02DistinctPortraitOrder(filteredHeroes,todayOfferIds):filteredHeroes;
  const recruitStatusControl=nativePreview?'<select class="input" id="native-recruit-status" aria-label="Trạng thái chiêu mộ">'+[['all','Tất cả ứng viên'],['unowned','Chưa sở hữu'],['owned','Đã sở hữu'],['offer','Khách hôm nay']].map(([id,label])=>'<option value="'+id+'" '+(id===recruitStatus?'selected':'')+'>'+label+'</option>').join('')+'</select>':'';
  const recruitPageSize=compact?4:6,recruitPageCount=Math.max(1,Math.ceil(unowned.length/recruitPageSize));
  const recruitPage=Math.min(recruitPageCount-1,Math.max(0,Number(uiState.heroPage)||0));
  const recruitCap=rosterCapacity(state);
  const canRecruit=(state.levels.altar||0)>=1&&(state.levels.manor||0)>=1&&state.heroes.length<recruitCap;
  const visibleCandidates=uiState.heroSupportOpen?unowned.slice(recruitPage*recruitPageSize,(recruitPage+1)*recruitPageSize):[];
  const candidateRole=h=>{const row=heroV2Row(h),t=heroV2Talent({id:h.id,heroMechanicsRevision:2,talentRank:1});return [({'Giáp sĩ':'Công / HP','Đạo sĩ':'Pháp / MP','Chân nhân':'Mưu / chỉ huy'})[row?.occupation],t?.type==='signatureManaDiscount'?'Pháp bảo chuyên thuộc':t?.type==='matchedTroopTalent'?'Quân '+(t.families||[]).join(' / '):''].filter(Boolean).join(' · ')||'Chưa xác minh';};
  const candidateCompare=visibleCandidates.length>1?'<details class="h01-recruit-compare"><summary>'+premiumIcon('scroll')+' So sánh '+visibleCandidates.length+' ứng viên</summary><div class="native-r7-source-body commercial-compare-grid">'+visibleCandidates.map(h=>{const row=heroV2Row(h);return '<article class="commercial-compare-card">'+premiumHeroImage(h,'avatar','commercial-compare-avatar',h.name)+'<b>'+esc(h.name)+'</b><small>'+esc(row?.occupation||h.mobileOccupation||h.role)+'</small><strong>'+esc(row?.sourceBase.root??'—')+' <small>Căn cốt gốc</small></strong><small tabindex="0" data-native-tip="'+esc([row?.talent?.name,candidateRole(h)].filter(Boolean).join(' · '))+'">'+esc(candidateRole(h))+'</small></article>';}).join('')+'</div></details>':'';
  const recruit=uiState.heroSupportOpen?visibleCandidates.map(h=>{
    const quote=quoteHeroRecruitment(state,h,_now),earned=quoteEarnedHero(state,h.id,_now),art=p02HeroArt(h),reason=p02RecruitReason(state,h,quote,recruitCap);
    const ready=quote.available&&(!quote.owned||!g03Busy(state,h.id));
    const earnedReady=earned.available&&(quote.owned?!g03Busy(state,h.id):owned.length<recruitCap),earnedReason=p02EarnedReason(state,h,earned,recruitCap,_now);
    const sourceRoot=heroV2Row(h)?.sourceBase.root;const rank=({'1':'Phàm','2':'Địa','3':'Thiên','4':'Thánh','5':'Thần'})[String(h.mobileQuality??h.quality)]||h.mobileQuality||h.quality;
    return '<article class="hero-recruit-card p02-recruit-card" data-p02-hero="'+esc(h.id)+'" data-recruit-source-id="'+esc(h.mobileSourceId)+'" data-recruit-occupation="'+esc(h.mobileOccupation||h.role)+'" data-p02-art-kind="'+esc(art.kind)+'" data-recruit-quality="'+esc(String(h.mobileQuality??h.quality))+'"'+(nativePreview?' data-h01-recruit-state="'+(quote.owned?'owned':ready?'ready':'locked')+'" data-h01-recruit-element="'+heroStudioElement(h.element)+'"':'')+'>'+ '<div class="commercial-recruit-portrait">'+premiumHeroImage(h,'avatar','hero-recruit-art',h.name)+'<span class="commercial-recruit-frame" aria-hidden="true"></span></div><span class="hero-recruit-rank">'+esc(rank)+'</span><div class="hero-recruit-caption"><b tabindex="0" data-native-tip="'+esc(h.name+' · '+candidateRole(h))+'">'+esc(h.name)+'</b><small>'+esc(h.mobileOccupation||h.role)+(h.mobileFaction?' · '+esc(h.mobileFaction):'')+(nativePreview?'<span class="h01-recruit-element" tabindex="0" data-native-tip="'+esc('Thuộc tính: '+(ELEMENT_NAMES[h.element]||h.element||'Chưa phân loại'))+'">'+heroElementIcon(h.element)+esc(ELEMENT_NAMES[h.element]||h.element||'—')+'</span>':'')+'</small><small class="p02-recruit-root" tabindex="0" data-native-tip="'+esc('Căn cốt gốc, chưa tính bồi dưỡng · '+candidateRole(h))+'">'+premiumIcon('hp')+' '+esc(sourceRoot??'—')+' căn cốt · Cấp gốc '+esc(heroV2Row(h)?.sourceLevel??'—')+'</small><small class="p02-recruit-art-label" '+(nativePreview?'tabindex="0" data-native-tip="'+esc(art.label)+'" ':'')+'title="'+esc(art.label)+'">'+esc(art.kind==='substitute'?'Ảnh thay thế':['classFallback','category'].includes(art.kind)?'Ảnh chung':'Ảnh riêng')+'</small><small class="hero-recruit-cost">'+premiumIcon('gold')+' '+fmt(quote.gold)+' '+premiumIcon('jade')+' '+fmt(quote.jade)+'</small><small class="p02-recruit-status" data-ready="'+ready+'"'+(nativePreview?' tabindex="0" data-native-tip="'+esc(reason)+'"':'')+'>'+(nativePreview?h01StateBadge(quote.owned?'owned':ready?'ready':'locked',quote.owned?'Đã sở hữu':ready?'Có thể chiêu mộ':quote.mandatory?'Cần nhiệm vụ':'Chưa đủ điều kiện'):esc(reason))+'</small><div class="p02-recruit-actions">'+button('recruit',quote.owned?'Nhận 10 mảnh':'Chiêu mộ',!ready,'button small','data-hero="'+esc(h.id)+'" title="'+esc(reason)+'"')+(earned.offer?button('recruitEarned','Đổi '+earned.offer.costVouchers+' thẻ',!earnedReady,'button ghost small','data-hero="'+esc(h.id)+'" title="'+esc(earnedReason)+'"')+'<small class="p02-earned-reason" data-ready="'+earnedReady+'"'+(nativePreview?' tabindex="0" data-native-tip="'+esc(earnedReason)+'"':'')+'>'+esc(earnedReason)+'</small>'+(!quote.owned?button('selectHeroHunt',state.d08Runtime?.heroHunt?.active===h.id?'Đang săn':'Nhiệm vụ chiêu mộ',state.d08Runtime?.heroHunt?.active===h.id,'button ghost small','data-hero="'+esc(h.id)+'"'):''):'')+'</div></div></article>';
  }).join(''):'';
  const recruitPager=pageNavigation(recruitPage,unowned.length,recruitPageSize,'heroPage','thần tiên');
  const qualityOptions=qualities.map(q=>`<option value="${esc(q)}" ${q===quality?'selected':''}>${esc(({1:'Phàm',2:'Địa',3:'Thiên',4:'Thánh',5:'Thần'})[q]||q)}</option>`).join('');
  const offerNames=offers.map(id=>HEROES.find(h=>h.id===id)?.name).filter(Boolean);
  const refresh=state.levels.hostel&&state.levels.altar&&offerNames.length?panel('Khách ghé Dịch Quán',`<p>${esc(offerNames.join(' · '))} · ${offerNames.length} khách · giảm thêm 10 điểm phần trăm giá vàng hôm nay.</p>${button('refreshRecruitment','Làm mới · 50 vàng',state.resources.gold<50||state.gameplay?.recruitmentRefresh>=Math.floor(_now/86400000),'button small')}`):'';

  if(uiState.heroSupportOpen)return `<section class="hero-command-view hero-premium-view hero-recruit-view commercial-recruit p02-hero-screen ${nativePreview?'hero01-studio':''}"><details open class="hero-support-drawer hero-recruit-window"><summary>‹ Trở về Thần Tiên</summary><div class="hero-recruit-content"><header class="hero-premium-header"><div><small>TIÊN GIA PHỦ</small><b>Chiêu mộ thần tiên</b></div><span>${owned.length}/${recruitCap} · ${fmt(allUnowned.length)} hồ sơ · ${fmt(state.gameplay.questVouchers||0)} thẻ${canRecruit?"":(owned.length>=recruitCap?" · Đầy phủ; tướng đã sở hữu vẫn có thể nhận mảnh nếu đủ điều kiện":" · Cần Phong Thần Đàn và Tiên Gia Phủ")}</span></header><div class="hero-recruit-filters"><div class="g07-recruit-search"><input class="input" id="hero-recruit-query" aria-label="Tìm thần tiên theo tên hoặc ID nguồn" placeholder="Tên, nghề, #ID…" maxlength="80" value="${esc(String(uiState.heroRecruitDraft??query).slice(0,80))}"/><button type="button" class="button small g07-search-button" data-hero-recruit-search aria-label="Tìm thần tiên">Tìm</button></div><select class="input" id="hero-recruit-quality" aria-label="Phẩm chất"><option value="all">Tất cả phẩm chất</option>${qualityOptions}</select>${recruitStatusControl}${recruitV2Filters}</div><div class="hero-recruit-grid" data-recruit-query="${esc(query)}" data-recruit-result-count="${unowned.length}" data-recruit-visible-count="${visibleCandidates.length}">${recruit||'<div class="hero-empty-note">Không tìm thấy thần tiên.</div>'}</div><footer>${recruitPager}${candidateCompare}${refresh?`<details class="hero-guest"><summary>Khách Dịch quán</summary>${refresh}</details>`:''}</footer></div></details></section>`;
  return `<section class="hero-command-view hero-premium-view commercial-hero p02-hero-screen ${nativePreview?'hero01-studio hero-sanctuary-screen hero-command-atelier':''}" data-hero01-view="${heroTab}" data-hero01-mode="${studioMode}"><header class="hero-premium-header"><div><small>PHONG THẦN · THẦN TIÊN</small><b>Thần tiên</b></div><span>${fmt(owned.filter(({save})=>save.assigned&&!g03Busy(state,save.id)&&g03Station(state,save.id)==='capital').length)}/${squadLimit} ưu tiên tại kinh đô · ${fmt(owned.filter(({save})=>g03Busy(state,save.id)).length)} xuất chinh</span>${uiState.heroReturnArmy?button('armyReturn','‹ Binh doanh',false,'button ghost small tpe-army-return'):''}<button type="button" class="button small" data-open-hero-support>Chiêu mộ · ${fmt(allUnowned.length)}</button></header>${nativePreview?'':'<nav class="live-hero-tabs hero-bottom-tabs ux170-hero-tabs" aria-label="Hồ sơ thần tướng">'+tabs+'</nav>'}<div class="hero-roster-window">${nativePreview?'<div class="hero-studio-rail"><button type="button" class="hero-roster-toggle" data-hero-roster-toggle aria-expanded="'+Boolean(uiState.heroRosterOpen)+'" aria-controls="hero-roster-disclosure">'+(selectedHero?premiumHeroImage(selectedHero.data,'avatar','hero-roster-toggle-art',selectedHero.data.name):'')+'<span><b>'+esc(selectedHero?.data.name||'Chọn thần tiên')+'</b><small>Đổi thần tiên · '+owned.length+'/'+recruitCap+'</small></span><i aria-hidden="true">'+(uiState.heroRosterOpen?'×':'▾')+'</i></button>':''}<aside class="hero-roster-panel" ${nativePreview?'id="hero-roster-disclosure"'+(uiState.heroRosterOpen?'':' hidden'):''}><header><b>Thần tiên của ta</b><small>${owned.length}/${recruitCap}${nativePreview&&roster.length!==owned.length?' · lọc '+roster.length:''}</small></header>${rosterSearch}<div class="hero-roster-list">${rosterButtons||'<div class="hero-roster-empty">Không có thần tiên phù hợp</div>'}</div>${rosterPage.nav}</aside>${nativePreview?'<nav class="live-hero-tabs hero-bottom-tabs ux170-hero-tabs hero01-nav" aria-label="Điều hướng Thần tiên">'+tabs+'</nav></div>':''}<section class="hero-detailed-stage"><div class="hero-portrait-stage">${selectedCard}</div></section></div></section>`;
}

function armyScreen(state, now, uiState={}) {
  const minBatch=t=>d08Troop(t.mobileSourceId)?.requirements?.rare?.batch||1;
  const recruits=TROOPS.filter(t=>t.mobileSourceId),owned=TROOPS.filter(t=>(state.army[t.id]||0)>0||(state.wounded[t.id]||0)>0),sites=trainingSites(state);
  const tab=(nativePreview?['train','roster','queue','clinic','catalog','special']:['train','roster','queue','catalog']).includes(uiState.armyTab)?uiState.armyTab:'train';
  let count=Math.max(0,Math.min(500,Math.floor(Number(uiState.armyCount??5)||0)));
  const site=sites.find(b=>b.id===uiState.armySite&&!trainingQueue(state,b.id))?.id||'';
  const options=sites.map(b=>'<option value="'+esc(b.id)+'" '+(b.id===site?'selected':'')+' '+(trainingQueue(state,b.id)?'disabled':'')+'>'+esc(b.id==='primary'?'Binh doanh chính':b.site.toUpperCase())+' · C'+b.level+'</option>').join('');
  const image=t=>premiumSourceImage(t.mobileImage,'unit','troop-icon');
  const exactTroopArt=(t,cls,attack=false)=>{
    const id=String(t.mobileSourceId||''),cell=unitCell(id,attack);
    if(!cell)return '<span class="inv10-art-unavailable" title="Không hiển thị được ảnh riêng của binh chủng">'+image(t)+'<small>Ảnh biểu tượng nguồn</small></span>';
    return '<canvas class="'+esc(cls)+'" role="img" aria-label="'+esc(t.name)+'" data-inv10-source="'+esc(id)+'" data-inv10-cell="'+[cell.col,cell.row,cell.cols,cell.rows].join(',')+'" data-factory-sheet="'+esc(cell.path)+'" data-inv10-atlas="'+esc(mapAssetUrl(cell.path))+'"></canvas>';
  };
  const familyOf=t=>/tượng binh|chiến tượng|voi chiến/i.test(t.name||'')?'elephant':({'bộ binh':'infantry','xạ thủ':'archer','kỵ binh':'cavalry','công thành':'siege'})[t.role]||'other';
  const families=nativePreview?[['shield','Đao thuẫn','Đao thuẫn'],['spear','Trường kích','Trường kích'],['archer','Cung tiễn','Cung tiễn'],['cavalry','Kỵ binh','Kỵ binh']]:[['infantry','Bộ binh','bộ binh'],['cavalry','Kỵ binh','kỵ binh'],['archer','Cung binh','xạ thủ']];
  const familyArt=(family,role)=>family!=='other'?'<img class="b14-family-art" src="'+esc(assetUrl('./assets/dacky-b14-'+family+'.webp'))+'" alt="Minh họa '+esc(role)+'">':'';
  const illustration=t=>familyArt(familyOf(t),t.role)||image(t);
  const familyId=t=>nativePreview?(families.find(row=>row[2]===d08Troop(t.mobileSourceId)?.family)?.[0]||'other'):({'bộ binh':'infantry','kỵ binh':'cavalry','xạ thủ':'archer'})[String(t.role||'').toLowerCase()]||familyOf(t);
  const familyView=tab==='train'||(nativePreview&&tab==='catalog');
  const family=familyView&&families.some(row=>row[0]===uiState.armyFamily)?uiState.armyFamily:'all';
  const trainingList=family==='all'?recruits:recruits.filter(t=>familyId(t)===family);
  const rareTroops=TROOPS.filter(t=>Boolean(d08Troop(t.mobileSourceId)?.requirements?.rare));
  const baseList=tab==='train'||(nativePreview&&tab==='catalog')?trainingList:tab==='roster'?owned:tab==='special'?rareTroops:TROOPS;
  const armyQuery=nativePreview?String(uiState.nativeArmyQuery||''):'';
  const availability=nativePreview&&tab==='train'&&['open','locked'].includes(uiState.nativeArmyAvailability)?uiState.nativeArmyAvailability:'all';
  const list=nativePreview?nativeArmyFilter(baseList,armyQuery,availability,t=>quoteTrainingOrder(state,t.id,minBatch(t),site||null)):baseList;
  const armyFilters=nativePreview&&tab!=='queue'?nativeSearchForm('native-army-search',armyQuery,'Tìm binh chủng, ID, loại quân',tab==='train'?'<select class="input" name="availability" aria-label="Điều kiện luyện quân">'+[['all','Mọi trạng thái'],['open','Đã mở khóa'],['locked','Chưa mở khóa']].map(([id,label])=>'<option value="'+id+'" '+(id===availability?'selected':'')+'>'+label+'</option>').join('')+'</select>':'','native-army-search')+'<small class="native-result-count">'+list.length+'/'+baseList.length+' binh chủng</small>':'';
  const pageSize=nativePreview&&globalThis.innerWidth>=1024&&globalThis.innerHeight>=600?8:globalThis.innerWidth>=1600?5:4;
  const pageCount=Math.max(1,Math.ceil(list.length/pageSize));
  const page=Math.min(pageCount-1,Math.max(0,Number(uiState.armyPage)||0));
  const visible=list.slice(page*pageSize,(page+1)*pageSize);
  const selected=visible.find(t=>t.id===uiState.armySelected)||visible.find(t=>!quoteTrainingOrder(state,t.id,minBatch(t),site||null).locked)||visible[0]||recruits[0];
  const info=tab==='train'?selected:(visible.find(t=>t.id===uiState.armySelected)||visible[0]||selected);
  const filterTarget=units=>units.find(t=>!quoteTrainingOrder(state,t.id,minBatch(t),site||null).locked)||units[0];
  const familyFilters=familyView?'<nav class="b16-family-filter" aria-label="Lọc binh chủng">'+[['all','Tất cả',recruits],...families.map(([id,label,role])=>[id,label,recruits.filter(t=>nativePreview?familyId(t)===id:String(t.role||'').toLowerCase()===role)])].map(([id,label,units])=>{const target=filterTarget(units);return '<button type="button" data-army-family="'+id+'" data-army-first-unit="'+esc(target?.id||'')+'" aria-pressed="'+(family===id)+'" class="'+(family===id?'chosen':'')+'"><span>'+esc(label)+'</span><small>'+units.length+'</small></button>';}).join('')+'</nav>':'';
  const cards=visible.map(t=>{const q=quoteTrainingOrder(state,t.id,minBatch(t),site||null),locked=Boolean(q?.locked),pressed=info.id===t.id,status=nativePreview&&tab==='roster'?fmt(state.army[t.id]||0)+' dự bị · '+fmt(state.wounded[t.id]||0)+' thương binh':locked?'Khóa':(state.army[t.id]||0)>0?'Quân dự bị':'Sẵn sàng';return '<button type="button" class="b9-troop '+(pressed?'chosen':'')+'" data-army-unit="'+esc(t.id)+'" data-army-family-id="'+esc(familyId(t))+'" data-troop-locked="'+locked+'" aria-pressed="'+pressed+'" aria-label="'+esc(t.name+' · bậc '+t.tier+' · '+(locked?'chưa mở khóa':'đã mở khóa'))+'" title="'+esc(t.name+(locked?' · Chưa đủ điều kiện huấn luyện':''))+'"><span class="b9-art">'+(nativePreview?'<span class="commercial08-troop-art inv10-unit-art">'+exactTroopArt(t,'inv10-troop-card')+'</span>':illustration(t)+'<span class="b14-source-icon">'+image(t)+'</span>')+'</span><span class="b9-troop-text"><b>'+esc(t.name)+'</b><small>'+esc(nativePreview?(d08Troop(t.mobileSourceId)?.family||t.role):t.role)+' · B'+t.tier+'</small><strong>'+esc(status)+'</strong></span>'+(locked?'<span class="b9-lock" aria-label="Chưa đủ điều kiện" title="Chưa đủ điều kiện huấn luyện">Khóa</span>':'')+'</button>';}).join('');
  const pages=nativePreview&&pageCount===1?'':'<div class="b9-pages"><button type="button" data-army-page="'+(page-1)+'" data-army-first-unit="'+esc(list[Math.max(0,(page-1)*pageSize)]?.id||'')+'" '+(page===0?'disabled':'')+' aria-label="Trang trước">‹</button><span>Trang '+(page+1)+' / '+pageCount+'</span><button type="button" data-army-page="'+(page+1)+'" data-army-first-unit="'+esc(list[Math.min(list.length-1,(page+1)*pageSize)]?.id||'')+'" '+(page+1>=pageCount?'disabled':'')+' aria-label="Trang sau">›</button></div>';
  const wounded=Object.values(state.wounded).reduce((sum,n)=>sum+n,0),treatment=treatmentSummary(state),admission=(tab==='clinic'||tab==='queue')?quoteTreatmentAdmission(state,TROOPS,now):{count:0,reason:''};
  const queuePage=Math.min(Math.max(0,Math.ceil(sites.length/4)-1),Math.max(0,Number(uiState.armyPage)||0));
  const queueList=sites.slice(queuePage*4,queuePage*4+4).map(b=>{const q=trainingQueue(state,b.id);return queueCard(b.id==='primary'?'Binh doanh chính':'Doanh trại '+b.site.toUpperCase(),q,now,x=>(TROOPS.find(t=>t.id===x.troopId)?.name||'Đạo quân')+' · '+fmt(x.count)+' quân','兵')}).join('');
  const queuePages='<div class="b9-pages"><button data-army-page="'+(queuePage-1)+'" '+(queuePage===0?'disabled':'')+'>‹</button><span>'+(queuePage+1)+' / '+Math.max(1,Math.ceil(sites.length/4))+'</span><button data-army-page="'+(queuePage+1)+'" '+(queuePage+1>=Math.ceil(sites.length/4)?'disabled':'')+'>›</button></div>';
  const batch=minBatch(info),presets=batch===1?[10,50,100,500]:[...new Set([batch,5*batch,10*batch,Math.floor(500/batch)*batch].filter(n=>n<=500))];
  if(batch>1&&count>0&&count%batch)count=Math.max(batch,Math.floor(count/batch)*batch);
  const order=quoteTrainingOrder(state,info.id,count,site||null);
  const sourceUnit=d08Troop(info.mobileSourceId),baseStats=sourceUnit?.stats;
  const statsMarkup=baseStats?['Máu','Công','Thủ','Tốc','Tải','Lương'].map(key=>'<span data-inv10-stat="'+esc(key)+'" title="Chỉ số cơ sở D02/D08 · chưa tính buff và chuyên tinh">'+key+' <b>'+fmt(baseStats[key])+'</b></span>').join(''):'<span>Chưa có dòng D08</span>';
  const detail='<div class="b14-detail-art'+(nativePreview?' inv10-exact-inspector':'')+'" data-army-troop="'+esc(info.id)+'">'+(nativePreview?exactTroopArt(info,'inv10-troop-detail'):illustration(info)+'<span class="b14-source-icon">'+image(info)+'</span>')+'</div><div class="b14-unit-data"><div class="b9-unit-head"><div><small>'+esc(info.mobileFaction||'Quân đội')+' · '+esc(nativePreview?(sourceUnit?.family||info.role):info.role)+'</small><h2>'+esc(info.name)+'</h2><span>Bậc '+info.tier+' · '+(info.lane==='front'?'Tiên phong':info.lane==='rear'?'Hậu trận':'Công thành')+'</span></div></div><div class="b9-stats">'+statsMarkup+(sourceUnit?'<span data-inv10-stat="Dân số" title="Dân số cơ sở; binh chủng đặc biệt tính theo lô">Dân số <b>'+fmt(sourceUnit.population)+'</b></span>':'')+'</div><small class="p4-source-note">Chỉ số cơ sở · chưa cộng hiệu ứng chiến đấu.</small></div>';
  const tabs=[['train','Luyện quân'],['roster','Quân dự bị'],['queue','Hàng đợi'],...(nativePreview?[['clinic','Điều trị']]:[]),['catalog','Binh chủng'],...(nativePreview?[['special','Đặc biệt · '+rareTroops.length]]:[])].map(([id,label])=>'<button type="button" data-army-tab="'+id+'" aria-pressed="'+(tab===id)+'" class="'+(tab===id?'chosen':'')+'">'+label+'</button>').join('');
  const training='<div class="b9-form"><label>Doanh trại<select class="input" id="train-barracks"><option value="">Tự chọn trại rảnh</option>'+options+'</select></label><label>Số lượng<span class="b9-quantity"><button type="button" data-army-count="minus" aria-label="Giảm số quân">−</button><input id="train-count" class="input" type="number" value="'+count+'" min="0" max="500" step="'+batch+'" inputmode="numeric"><button type="button" data-army-count="plus" aria-label="Tăng số quân">+</button><button type="button" data-army-count="max" '+(order.maxCount===0?'disabled':'')+'>Tối đa</button></span><span class="r2-army-presets">'+presets.map(n=>'<button type="button" class="button ghost small" data-army-count="'+n+'" '+(order.maxCount<n?'disabled':'')+'>'+fmt(n)+'</button>').join('')+'</span></label></div><div class="r3-training-commit"><div id="b9-quote">'+armyTrainingQuote(state,info.id,count,site)+'</div><button class="b9-primary button" data-action="train" data-troop="'+esc(info.id)+'" '+(!order.ready||count<1?'disabled':'')+'>Huấn luyện</button></div>';
  const rareGate=tab==='special'?d08Troop(info.mobileSourceId)?.requirements?.rare:null;
  const specialDetail=rareGate?'<section class="native-special-troop-gate"><h4>Binh chủng đặc biệt · ID '+esc(info.mobileSourceId)+'</h4>'+nativeFact('Số lượng mỗi lô',rareGate.batch)+nativeFact('Tử Vi Thành','Cấp '+(rareGate.gate?.minCitadel??'—'))+nativeFact('Binh doanh','Cấp '+(rareGate.gate?.barracksLevel??'—'))+(rareGate.gate?.achievement?.buzhouFloor?nativeFact('Bất Chu Sơn','Cửa '+rareGate.gate.achievement.buzhouFloor):'')+(rareGate.gate?.achievement?.advancedFieldId?nativeFact('Đại trận','ID '+rareGate.gate.achievement.advancedFieldId+' · Boss '+(rareGate.gate.achievement.requiredBossRows||[]).join(', ')):'')+(rareGate.gate?.namedCity?.activeOwnedIds?.length?nativeFact('Danh thành phải giữ','ID '+rareGate.gate.namedCity.activeOwnedIds.join(', ')):'')+(rareGate.material4713?nativeFact('Nguyên liệu ID 4713',rareGate.material4713+' / lô'):'')+'<small>Điều kiện và chi phí theo báo giá huấn luyện hiện tại.</small>'+armyTrainingQuote(state,info.id,rareGate.batch,site)+'</section>':'';
  const unlockQuote=quoteTrainingOrder(state,info.id,sourceUnit?.requirements?.rare?.batch||1,site||null);
  const counters=info.mobileCounterRows||[];
  const inventory=nativePreview?'<div class="b9-info inv10-dossier-more"><p class="inv10-reserve-line">Quân dự bị <b>'+fmt(state.army[info.id]||0)+'</b><span>Thương binh <b>'+fmt(state.wounded[info.id]||0)+'</b></span></p><details name="mil10-dossier" class="inv10-counter"><summary>Tương khắc</summary><div class="inv10-counter-rows">'+(counters.length?counters.map(r=>'<div><span>'+esc(r.target)+'</span><b>'+esc(r.rate)+'</b></div>').join(''):'<p>'+esc(info.counter||'Chưa có')+'</p>')+'</div><small>Thông tin tham khảo; kết quả phụ thuộc đội hình và trận đánh.</small></details><details name="mil10-dossier" class="inv10-unlock" data-locked="'+Boolean(unlockQuote?.locked)+'"><summary>Điều kiện huấn luyện <span>'+(!unlockQuote?'Chưa xác minh':unlockQuote.locked?'Chưa mở khóa':'Đã mở khóa')+'</span></summary><p>'+esc(p3Requirements(unlockQuote)||unlockQuote?.reason||'Không có điều kiện thiếu được ghi nhận.')+'</p>'+(unlockQuote?.unknownRequirements?.length?'<small>'+esc(unlockQuote.unknownRequirements.join(' · '))+'</small>':'')+'</details><details name="mil10-dossier" class="inv10-action"><summary>Hình chiến đấu</summary><div class="inv10-action-grid"><figure>'+exactTroopArt(info,'inv10-pose',false)+'<figcaption>Tư thế chờ</figcaption></figure><figure>'+exactTroopArt(info,'inv10-pose',true)+'<figcaption>Tư thế tấn công</figcaption></figure></div><small>Ảnh tĩnh theo binh chủng, không phải hoạt ảnh giao chiến.</small></details></div>':'<div class="b9-info"><p>Quân dự bị: <b>'+fmt(state.army[info.id]||0)+'</b> · Thương binh: <b>'+fmt(state.wounded[info.id]||0)+'</b></p><p><b>Tương khắc tham khảo:</b> '+esc(info.mobileCounterRows?.map(r=>r.target+' '+r.rate).join(' · ')||info.counter||'Chưa có')+'</p><small>Thông tin tương khắc chỉ để tham khảo; kết quả phụ thuộc đội hình và trận đánh.</small></div>';
  const camp='<aside class="b9-camp"><div class="b9-camp-title"><button type="button" data-view="city" aria-label="Về thành trì">‹</button><span>Binh doanh</span></div><nav class="b9-tabs" aria-label="Chức năng binh doanh">'+tabs+'</nav><div class="b13-camp-illustration" aria-hidden="true"></div><div class="b14-commander" aria-hidden="true"></div><div class="b9-status ux170-army-overview"><span>Dự bị <b>'+fmt(armyCount(state))+'</b></span><span>Thương binh <b>'+fmt(wounded)+'</b></span><span>Đang luyện <b>'+allTrainingQueues(state).length+'/'+sites.length+'</b> trại</span></div>'+button('armyFormation','Phối quân cho thần tiên',!state.heroes.length,'button ghost small tpe-army-formation')+'</aside>';
  const militaryTransit=nativePreview?(()=>{const march=state.queues.march,convoys=Object.values(state.d08Runtime?.convoys||{}),status={MOVING:'Đang đi',RETURNING:'Hồi quân',HELD:'Chờ nhập kho',ENGAGED:'Giao chiến'};return '<details class="native-military-transit"><summary>Hành quân &amp; vận chuyển · '+((march?1:0)+convoys.length)+' lệnh</summary><div class="native-military-transit-body">'+(march?'<div><b>Hành quân</b><span>'+esc(WORLD_NODES.find(n=>n.id===march.nodeId)?.name||march.nodeId||'Đang hành quân')+'</span>'+(Number.isFinite(march.finishAt)?'<small data-queue-time="'+march.finishAt+'">'+formatDuration(Math.max(0,march.finishAt-now))+'</small>':'')+'</div>':'<small>Không có hành quân đang chờ.</small>')+convoys.map(q=>'<div><b>'+esc(status[q.status]||q.status||'Vận chuyển')+'</b><span>'+esc(q.from)+' → '+esc(q.to)+'</span><small>'+fmt(q.count||0)+' hộ tống</small></div>').join('')+'<button type="button" class="button ghost small" data-view="world">Đến địa đồ</button></div></details>';})():'';
  let right=tab==='queue'?'<section class="b9-list b9-queue"><header>Quân lệnh · Hàng đợi</header><div class="b9-grid">'+(queueList||'<p>Chưa có doanh trại</p>')+'</div>'+queuePages+militaryTransit+'</section><section class="b9-detail"><div class="b9-unit-head"><div class="b9-unit-art"><img src="./assets/art09-buildings/clinic.webp" alt=""></div><div><h2>Hồi Xuân Đường</h2><span>'+fmt(wounded)+' thương binh</span></div></div><p>Đang điều trị '+fmt(treatment.admitted)+' · Chờ '+fmt(treatment.waiting)+' · Sức chứa '+fmt(treatment.capacity)+' dân số · Chi phí 30% huấn luyện.</p>'+treatment.batches.slice(0,3).map(b=>'<div><small>'+fmt(b.count)+' quân · '+formatDuration(Math.max(0,b.finishAt-now))+'</small>'+button('cancelTreatment','Hủy',false,'button ghost small','data-batch="'+esc(b.id)+'"')+'</div>').join('')+(treatment.capacity?button('heal','Tiếp nhận '+fmt(admission.count)+' quân',!admission.count,'button b9-primary','title="'+esc(admission.reason)+'"'):'<p class="tiny">Cần xây Hồi Xuân Đường để tiếp nhận. Thương binh vượt sức chứa có hạn 24 giờ.</p>'+button('view-city','Về thành xây Hồi Xuân Đường',false,'button b9-primary'))+'</section>':'<section class="b9-list '+(familyView?'b15-family-list':'')+'">'+familyFilters+armyFilters+'<div class="b9-grid">'+(cards||(nativePreview?'<p class="empty-state">Không có binh chủng phù hợp.</p>':'<p>Chưa có quân dự bị.</p>'))+'</div>'+pages+'</section><section class="b9-detail">'+(nativePreview&&!visible.length?'<p class="empty-state">Đổi hoặc xóa bộ lọc để chọn binh chủng.</p>':'<div class="b9-inspect">'+detail+'</div>'+(tab==='train'?training:specialDetail+inventory))+'</section>';
  if(nativePreview){
    const serviceHead=(title,sub,art)=>'<header class="mil10-service-head">'+art+'<div><small>BINH DOANH</small><h2>'+title+'</h2><p>'+sub+'</p></div></header>';
    const troopName=id=>TROOPS.find(t=>t.id===id)?.name||'Binh chủng';
    const sumArmy=a=>Object.values(a||{}).reduce((n,v)=>n+Number(v||0),0);
    const homeCities=(state.cities||[]).filter(c=>!c.isCapital&&state.world.captures.includes(c.nodeId));
    if(tab==='queue'){
      const running=sites.filter(b=>trainingQueue(state,b.id));
      const station=b=>{const q=trainingQueue(state,b.id),u=q&&TROOPS.find(t=>t.id===q.troopId),label=b.id==='primary'?'Binh doanh chính':'Doanh trại '+b.site.toUpperCase();
        return '<article class="mil10-station" data-mil10-site="'+esc(b.id)+'" data-mil10-active="'+Boolean(q)+'"><div class="mil10-station-art">'+(u?exactTroopArt(u,'inv10-pose'):city05Art('barracks',b.level))+'</div><div class="mil10-station-body">'+queueCard(label,q,now,x=>troopName(x.troopId),'')+'<small>Cấp '+b.level+'</small>'+(q?'<details><summary>Chi phí đã đặt lệnh</summary><div class="b9-cost">'+Object.entries(q.cost||{}).filter(([,v])=>v>0).map(([k,v])=>'<span>'+premiumIcon(k)+'<b>'+fmt(v)+'</b></span>').join('')+'</div></details>':'<button type="button" class="button ghost small" data-army-tab="train" data-army-site="'+esc(b.id)+'">Luyện quân</button>')+'</div></article>';};
      right='<section class="mil10-service" data-mil10-service="queue">'+serviceHead('Hàng đợi huấn luyện',fmt(running.length)+'/'+fmt(sites.length)+' doanh trại đang hoạt động',city05Art('barracks',state.levels.barracks||1))+'<div class="mil10-service-scroll"><div class="mil10-service-kpis"><span>Đang huấn luyện <b>'+fmt(running.reduce((n,b)=>n+trainingQueue(state,b.id).count,0))+'</b></span><span>Trại rảnh <b>'+fmt(sites.length-running.length)+'</b></span></div><div class="mil10-stations">'+(sites.map(station).join('')||'<p>Chưa có doanh trại.</p>')+'</div><small>Quân hoàn thành tự nhập dự bị.</small>'+militaryTransit+'</div></section>';
    }
    if(tab==='clinic'){
      const ledger=state.d08Runtime?.treatment||{}, waiting=(ledger.batches||[]).filter(b=>b.status==='WAITING'),used=treatment.batches.reduce((n,b)=>n+b.count*(d08Troop(TROOPS.find(t=>t.id===b.unitId)?.mobileSourceId)?.population||1),0);
      const batch=b=>'<article class="mil10-treatment-row" data-mil10-batch="'+esc(b.id)+'"><div><b>'+esc(troopName(b.unitId))+'</b><small>'+fmt(b.count)+' quân · '+(b.siteId==='primary'?'Hồi Xuân Đường':esc(String(b.siteId).toUpperCase()))+'</small></div><div class="mil10-treatment-time"><b data-queue-time="'+b.finishAt+'">'+formatDuration(Math.max(0,b.finishAt-now))+'</b><div class="queue-progress"><span style="width:'+Math.max(0,Math.min(100,100*(now-b.startAt)/Math.max(1,b.finishAt-b.startAt)))+'%"></span></div></div><details><summary>Chi phí / Hủy</summary><div class="b9-cost">'+Object.entries(b.cost||{}).filter(([,v])=>v>0).map(([k,v])=>'<span>'+premiumIcon(k)+'<b>'+fmt(v)+'</b></span>').join('')+'</div><small>Hoàn lại phần chi phí chưa dùng. Thương binh trở về hàng chờ và có thể tự được tiếp nhận lại nếu đủ điều kiện.</small>'+button('cancelTreatment','Hủy điều trị',false,'button ghost small','data-batch="'+esc(b.id)+'"')+'</details></article>';
      right='<section class="mil10-service" data-mil10-service="clinic">'+serviceHead('Hồi Xuân Đường',fmt(wounded)+' thương binh tại kinh đô',city05Art('clinic',state.levels.clinic||1))+'<div class="mil10-service-scroll"><div class="mil10-service-kpis"><span>Đang điều trị <b>'+fmt(treatment.admitted)+'</b></span><span>Đang chờ <b>'+fmt(treatment.waiting)+'</b></span><span title="Sức chứa tính theo dân số, không theo số đầu quân">Sức chứa <b>'+fmt(used)+' / '+fmt(treatment.capacity)+'</b></span></div><div class="mil10-treatment-list">'+(treatment.batches.map(batch).join('')||'<p class="mil10-empty">Không có đợt điều trị đang hoạt động.</p>')+'</div><details class="mil10-waiting"><summary>Hàng chờ · '+fmt(treatment.waiting)+' quân</summary>'+(waiting.map(b=>'<div class="mil10-wait-row"><span>'+esc(troopName(b.unitId))+' · '+fmt(b.count)+'</span><small>'+(b.deadline?'<span data-queue-time="'+b.deadline+'">'+formatDuration(Math.max(0,b.deadline-now))+'</span> · quá hạn sẽ tử trận':'Chưa có hạn vượt sức chứa')+'</small></div>').join('')||'<small>Không có thương binh chờ.</small>')+'</details><details class="mil10-waiting"><summary>Thống kê &amp; quy tắc điều trị</summary><p>Đã hồi phục '+fmt(ledger.recovered||0)+' · Tử trận do quá hạn '+fmt(ledger.dead||0)+'</p><small>Chi phí điều trị 30% chi phí huấn luyện. Thương binh vượt sức chứa có hạn 24 giờ; quân hồi phục tự về dự bị.</small></details></div><footer class="mil10-service-footer">'+(treatment.capacity?(treatment.waiting?button('heal','Tiếp nhận '+fmt(admission.count)+' quân',!admission.count,'button b9-primary','title="'+esc(admission.reason)+'"')+(admission.reason?'<small>'+esc(admission.reason)+'</small>':''):'') : button('view-city','Về thành xây Hồi Xuân Đường',false,'button b9-primary'))+'</footer></section>';
    }
    if(tab==='roster'){
      const assigned=state.heroes.filter(h=>!g03Busy(state,h.id)).reduce((n,h)=>n+sumArmy(h.sourceSquad),0);
      const locations='<details class="mil10-reserve-cities"><summary>Quân dự bị theo thành</summary><div class="mil10-wait-row"><b>Kinh đô</b><b>'+fmt(sumArmy(state.army))+'</b></div>'+homeCities.map(c=>'<details><summary>'+esc(c.name)+' · '+fmt(sumArmy(c.army))+' quân</summary>'+Object.entries(c.army||{}).filter(([,v])=>v>0).map(([id,v])=>'<div class="mil10-wait-row"><span>'+esc(troopName(id))+'</span><b>'+fmt(v)+'</b></div>').join('')+'</details>').join('')+'<small>Chỉ quân dự bị tại từng thành; không cộng quân đã phối hoặc đang hành quân.</small></details>';
      const summary='<div class="mil10-reserve-summary ux28-inline-stats"><span>Kinh đô <b>'+fmt(sumArmy(state.army))+'</b></span><span>Thành phụ <b>'+fmt(homeCities.reduce((n,c)=>n+sumArmy(c.army),0))+'</b></span><span title="Quân trong đội hình thần tiên không bận hành quân; không phải dự bị">Đã phối tại thành <b>'+fmt(assigned)+'</b></span></div>'+locations;
      right=right.replace('<section class="b9-detail">','<section class="b9-detail mil10-reserve">');
      right=right.replace('<section class="b9-detail mil10-reserve">','<section class="b9-detail mil10-reserve">'+summary);
    }
  }
  return '<section class="b9-screen b10-camp b14-premium b15-finish b16-barracks" aria-label="Binh doanh" data-mil10-tab="'+esc(tab)+'">'+camp+'<div class="b9-body '+((tab==='queue'||tab==='clinic')?'b10-queue-mode':'')+(nativePreview&&(tab==='queue'||tab==='clinic')?' mil10-service-mode':'')+'">'+right+'</div></section>';
}
export function armyTrainingQuote(state,id,count,site){
  const q=quoteTrainingOrder(state,id,count,site||null);if(!q)return '';
  if(Number(count)<1)return '<div class="b9-require">Chọn số lượng quân để xem chi phí.</div><div class="b11-limit">'+'Có thể luyện tối đa '+fmt(q.maxCount)+' quân</div>';
  const cost=Object.entries(q.cost).filter(([,n])=>n>0).map(([key,n])=>'<span class="'+((state.resources[key]||0)<n?'short':'')+'" title="'+esc(RESOURCE_INFO[key]?.name||key)+'">'+(RESOURCE_INFO[key]?premiumIcon(key):esc(key))+'<b>'+fmt(n)+'</b></span>').join('');
  const missing=p3Requirements(q),reason=q.reason?esc(q.locked&&missing?'Chưa đủ điều kiện: '+missing:q.reason):q.unknownRequirements?.length?'Còn điều kiện chưa xác minh':'Đủ điều kiện luyện quân';
  const remainingPopulation=Math.max(0,Math.floor(state.population-(q.populationCost||0))),reserveHint=remainingPopulation<Math.max(300,Math.ceil(capitalPopulationCapacity(state)*.25));
  return '<div class="r2-army-order" data-ready="'+Boolean(q.ready)+'"><div class="r2-army-order-top"><div><small>Huấn luyện</small><b>'+fmt(count)+' quân</b></div><div><small>Hoàn thành sau</small><b>'+formatDuration(q.durationMs)+'</b></div><div><small>Dân số dùng</small><b>'+fmt(q.populationCost||0)+'</b><small title="Dân thường còn lại sau khi luyện quân; dân số duy trì lao động và thu thuế">Còn '+fmt(remainingPopulation)+'</small></div></div>'+(reserveHint?'<small class="b9-require">Dân thường còn ít · nên chừa dân số cho sản xuất và thuế.</small>':'')+'<div class="r2-army-cost-heading">Chi phí</div><div class="b9-cost">'+cost+(q.rareQty?'<span>Tiên thạch cao cấp <b>'+fmt(state.items.filter(id=>id===q.rareItemId).length)+'/'+fmt(q.rareQty)+'</b></span>':'')+'</div><div class="b9-require" title="'+esc([q.reason,...(q.unknownRequirements||[])].filter(Boolean).join(' · '))+'">'+reason+'</div><div class="b11-limit">'+'Có thể luyện tối đa '+fmt(q.maxCount)+' quân'+(q.siteLevel?' · Doanh trại C'+q.siteLevel:'')+'</div></div>';
}

// UI-only equip preview; existing engine remains the authority for equip/copy validation.
function equipmentBagCopies(state,item){
 if(item.type!=='pháp bảo')return gearBagCopies(state,item.id);
 const ledger=state.d08Runtime?.artifactCopies;
 return (ledger?.bag?.[item.id]||[]).map(id=>ledger.records?.[id]).filter(Boolean);
}
function equipmentCopyProtected(item,c){
 if(!c)return false;
 return item.type==='pháp bảo'?!!(c.casts||c.tier):!!(c.bound||c.progress?.rank||c.progress?.stars||c.progress?.gems?.length||Object.values(c.progress?.pity||{}).some(Boolean));
}
function equipmentCopyLabel(item,c,index){
 return 'Bản '+(index+1)+(item.type==='pháp bảo'?' · '+(c.casts||0)+' lượt · Bậc '+(c.tier||0):' · +'+(c.progress?.rank||0)+' · '+(c.progress?.stars||0)+'★ · Ngọc '+(c.progress?.gems||[]).length+' · Bền '+c.durability+'%')+(equipmentCopyProtected(item,c)?' · Khóa bán':'');
}
function inventorySaleDisclosure(state,item,sale,copies=[]){
 const protectedCount=copies.filter(c=>equipmentCopyProtected(item,c)).length,allProtected=copies.length>0&&protectedCount===copies.length;
 const canSell=!!sale&&!allProtected,storageFull=canSell&&state.resources.gold+sale.gold>storageCapacity(state,'gold');
 const reason=allProtected?'Toàn bộ bản sao đang được bảo vệ.':!sale?'Vật phẩm không đủ điều kiện bán.':storageFull?'Kho vàng không đủ chỗ.':'Bán 1 bản hợp lệ · nhận '+fmt(sale.gold)+' vàng; bản được bảo vệ vẫn giữ nguyên.';
 if(!nativePreview)return canSell?button('sellItem','Bán · '+fmt(sale.gold)+' vàng',storageFull,'button ghost small','data-item="'+esc(item.id)+'"'):'';
 return '<details class="inv09-sale-disclosure"><summary>Bán vật phẩm'+(!canSell?' · Không khả dụng':'')+'</summary><small class="inv09-sale-reason">'+esc(reason)+'</small>'+button('sellItem',canSell?'Bán 1 · '+fmt(sale.gold)+' vàng':'Không thể bán',!canSell||storageFull,'button ghost small','data-item="'+esc(item.id)+'"')+'</details>';
}
export function refreshEquipQuote(state){
 const select=document.querySelector('.r3-bag-detail [data-equip-select]');if(!select)return;
 const item=ITEMS.find(i=>i.id===select.dataset.equipSelect),hero=state.heroes.find(h=>h.id===select.value),box=select.closest('.inventory-item'),btn=box?.querySelector('[data-action="equip"]'),hint=box?.querySelector('[data-p4-equip-quote]');if(!item||!box||!btn||!hint)return;
 const occupation=HEROES.find(h=>h.id===hero?.id)?.mobileOccupation;
 const base=state.settings.combatV13?equipmentSlot(item):item.type==='vũ khí'?'weapon':item.type==='giáp'?'armor':'artifact';
 const slotSelect=box.querySelector('[data-artifact-slot]'),slot=base==='artifact'&&state.settings.combatV13?(ARTIFACT_SLOTS.includes(slotSelect?.value)?slotSelect.value:ARTIFACT_SLOTS.find(k=>!hero?.equipment?.[k])||'artifact'):base;
 const reason=!hero?'Chọn thần tiên':!state.items.includes(item.id)?'Không còn trong túi':d08Item(item.mobileSourceId)?.hold?'Đang bảo lưu D08':g03Busy(state,hero.id)?'Đang hành quân':hero.level<(item.mobileRequiredLevel||0)?'Cần cấp '+item.mobileRequiredLevel:item.mobileOccupation&&item.mobileOccupation!=='Mọi nghề'&&occupation!==item.mobileOccupation?'Cần nghề '+item.mobileOccupation:mountEligibilityReason(item,hero)?mountEligibilityReason(item,hero):base==='artifact'&&Object.values(hero.equipment||{}).includes(item.id)&&hero.equipment?.[slot]!==item.id?'Pháp bảo này đã dùng ở ô khác':'Có thể trang bị';
 const previous=ITEMS.find(i=>i.id===hero?.equipment?.[slot]);hint.textContent=(ARTIFACT_SLOTS.includes(slot)?'Pháp bảo '+(ARTIFACT_SLOTS.indexOf(slot)+1):GEAR_SLOT_LABELS[slot]||slot)+' · '+reason+(previous?' · Trả '+previous.name+' vào túi':' · Ô trống');btn.disabled=reason!=='Có thể trang bị';
}

// TRM05: art-only inventory workspace. All business actions, selectors and item bindings remain intact.
const inv05Art=Object.freeze({
 bag:'./assets/hero-raster-r1/icons/bag.webp',
 merchant:'./assets/ui-raster-r1/icons/market.webp',
 forge:'./assets/hero-raster-r1/icons/fire.webp',
 equipped:'./assets/hero-raster-r1/icons/armor.webp',
 all:'./assets/hero-raster-r1/icons/overview.webp',
 gear:'./assets/hero-raster-r1/icons/armor.webp',
 chest:'./assets/ui-raster-r1/icons/chest.webp',
 artifact:'./assets/ui-raster-r1/icons/artifact.webp',
 speed:'./assets/hero-raster-r1/icons/clock.webp',
 production:'./assets/ui-raster-r1/icons/tech.webp',
 gem:'./assets/hero-raster-r1/icons/gem.webp',
 material:'./assets/ui-raster-r1/icons/timber.webp',
 quest:'./assets/ui-raster-r1/icons/quests.webp',
 close:'./assets/hero-raster-r1/icons/close.webp'
});
const inv05Icon=key=>'<img class="inv05-command-icon" data-inv05-icon="'+esc(key)+'" src="'+esc(assetUrl(inv05Art[key]))+'" alt="" decoding="async" aria-hidden="true">';

function inventoryScreen(state, _now, uiState={}) {
  const itemIndex=new Map(ITEMS.map(item=>[item.id,item]));
  const owned=state.items.map((id,index)=>({item:itemIndex.get(id),index})).filter(x=>x.item);
  const ownedUnique = new Set(state.items);
  const bagQuery=nativePreview?String(uiState.nativeBagQuery||''):'';
  const matchesBag=item=>!nativePreview||nativeItemMatch(bagQuery,item);
  const bagTab=['bag','merchant','forge','equipped'].includes(uiState.bagTab)?uiState.bagTab:'bag';
  const equippedIds=bagTab==='forge'?new Set(state.heroes.flatMap(h=>Object.values(h.equipment||{}))):null;
  const unownedGear=bagTab==='forge'?ITEMS.filter(item=>item.type!=='vật phẩm'&&!item.mobileSourceId&&!ownedUnique.has(item.id)&&!equippedIds.has(item.id)&&matchesBag(item)):[];
  const bagSlot=Object.hasOwn(GEAR_SLOT_LABELS,uiState.bagSlot)?uiState.bagSlot:null;
  const bagFilter=BAG_GROUPS.some(x=>x[0]===uiState.bagFilter)?uiState.bagFilter:'all';
  const unique=[...new Map(owned.map(row=>[row.item.id,row])).values()];
  const counts=new Map();for(const row of owned)counts.set(row.item.id,(counts.get(row.item.id)||0)+1);
  const groupCounts=new Map([['all',0]]);
  const searched=unique.filter(({item})=>matchesBag(item));
  for(const {item} of searched){const group=bagGroup(item),n=counts.get(item.id)||0;groupCounts.set('all',groupCounts.get('all')+n);groupCounts.set(group,(groupCounts.get(group)||0)+n);}
  const actualSlot=item=>state.settings.combatV13?equipmentSlot(item):item.type==='vũ khí'?'weapon':item.type==='giáp'?'armor':'artifact';
  const filtered=searched.filter(({item})=>(bagFilter==='all'||bagGroup(item)===bagFilter)&&(!bagSlot||(item.type!=='vật phẩm'&&(bagSlot==='artifact'?item.type==='pháp bảo':actualSlot(item)===bagSlot))));
  const bagPageSize=24,bagPage=Math.min(Math.max(0,Math.ceil(filtered.length/bagPageSize)-1),Math.max(0,Number(uiState.bagPage)||0));
  const visible=filtered.slice(bagPage*bagPageSize,(bagPage+1)*bagPageSize);
  const selected=uiState.bagDetailOpen?visible.find(row=>row.item.id===uiState.bagSelected):null;
  const targetHero=state.heroes.find(h=>h.id===uiState.equipHeroId)||state.heroes[0];
  const bagTiles=(bagTab==='bag'?visible:[]).map(({item})=>{
    const copies=item.type==='vật phẩm'?[]:equipmentBagCopies(state,item),copy=copies.find(c=>c.id===uiState.bagCopyId)||copies[0],progress=copy?.progress;
    const equippable=item.type!=='vật phẩm',base=equippable?actualSlot(item):null;
    const slot=base==='artifact'&&state.settings.combatV13?(ARTIFACT_SLOTS.includes(uiState.equipArtifactSlot)?uiState.equipArtifactSlot:ARTIFACT_SLOTS.find(k=>!targetHero?.equipment?.[k])||'artifact'):base;
    const compatible=equippable&&targetHero&&!d08Item(item.mobileSourceId)?.hold&&targetHero.level>=(item.mobileRequiredLevel||0)&&(!item.mobileOccupation||item.mobileOccupation==='Mọi nghề'||item.mobileOccupation===HEROES.find(h=>h.id===targetHero.id)?.mobileOccupation)&&!mountEligibilityReason(item,targetHero)&&!(base==='artifact'&&Object.values(targetHero.equipment||{}).includes(item.id)&&targetHero.equipment?.[slot]!==item.id);
    const current=compatible&&ITEMS.find(row=>row.id===targetHero.equipment?.[slot]);
    const ctx={count:counts.get(item.id),copies:copies.length,durability:copy?.durability,bound:copy?.bound,compare:current,action:'Nhấp để mở thao tác'};
    const art=itemArt(item),badges=gearBadges(progress),count=counts.get(item.id);
    const contents=nativePreview?'<span class="inv05-art-well">'+art+badges+'</span><b class="inv05-item-name">'+esc(item.name)+'</b><small class="inv05-item-count">×'+count+'</small>':art+'<b>'+esc(item.name)+'</b><small>×'+count+'</small>'+badges;
    return '<button type="button" class="r3-bag-tile '+(uiState.bagDetailOpen&&selected?.item.id===item.id?'selected':'')+'" data-bag-item="'+esc(item.id)+'" data-tier="'+rarityTier(item)+'"'+itemFxAttrs(item,progress,ctx)+' aria-label="'+esc(item.name)+'">'+contents+'</button>';
  }).join('');
  const cards = (bagTab==='bag'&&selected?[selected]:[]).map(({item,index})=>{
    if (item.type==='vật phẩm') {
      const summon=quoteHeroSummon(state,item.id,_now);
      if(summon)return '<article class="inventory-item">'+itemArt(item)+'<b>'+esc(item.name)+'</b><small>Thần lệnh · '+esc(summon.hero?.name||'Triệu một thần tiên')+'</small>'+itemSourceDetails(item)+'<div class="inv09-use-preview"><b>'+esc(summon.reason||(summon.draw?'Định danh theo xác suất nguồn; không tiêu hao đến khi nhận':'Đủ điều kiện triệu hồi'))+'</b><small>Không bỏ qua nhiệm vụ chiêu mộ; không đổi kết quả đã định danh.</small></div>'+button('useItem',summon.draw?'Định danh':'Triệu hồi',!summon.available,'button small','data-item="'+esc(item.id)+'" data-kind="heroSummon" data-index="'+index+'"')+(summon.hero&&!summon.owned?questRecruitButton('Xem nhiệm vụ',summon.hero.name):'')+'</article>';
      if(item.legacySourceId)return `<article class="inventory-item">${itemArt(item)}<b>${esc(item.name)}</b><small>Tín vật nhiệm vụ nguồn legacy</small>${itemSourceDetails(item)}<small>Hồ sơ legacy đang lưu trữ; không phải điều kiện nhận thưởng chính tuyến D07.</small></article>`;
      const protection=gearProtectionRule(item),sale=quoteItemSale(state,item.id),effect=strategicQuote().some(x=>x.id===Number(item.mobileSourceId))?itemUseRule(item):item.useEffect??(state.settings.combatV13?itemUseRule(item):null),targetDefinition=effect?.kind==='heroRootBoost'?HEROES.find(hero=>String(hero.mobileSourceId)===effect.targetHeroSourceId):null,targetSave=targetDefinition&&state.heroes.find(hero=>hero.id===targetDefinition.id),rootConsumed=Boolean(targetSave&&(targetSave.sourceRootBonus??0)>=effect?.amount),rootLocked=effect?.kind==='heroRootBoost'&&(!targetSave||rootConsumed),strategicCooldown=effect?.kind==='strategicScroll'?Math.max(0,(Number(state.gameplay.itemCooldowns?.[String(effect.spellId)])||0)-Number(_now||state.lastTickAt||0)):0,cosmeticUnlocked=effect?.kind==='cosmeticUnlock'&&state.profile.cosmeticsUnlocked?.includes(item.id),exchangeTroop=effect?.exchangeTroopSourceId&&TROOPS.find(row=>String(row.mobileSourceId)===String(effect.exchangeTroopSourceId)),effectLabel=protection?'Bùa bảo hộ trang bị':effect?.kind==='dispelStrategicCurse'?'Giải trừ Cấm Ma':effect?.kind==='heroRootBoost'||effect?.kind==='heroRootGift'?'Tăng căn cốt':effect?.kind==='heroXp'&&effect.scope==='hero'?'EXP cho một thần tiên':effect?.kind==='cosmeticUnlock'?'Mỹ phẩm hồ sơ':effect?.kind==='towerBook'?'Sách Phong Thần Tháp':effect?.kind==='recruitmentRefresh'?'Làm mới khách chiêu mộ':effect?.kind==='moraleReset'?'Ổn định dân tâm':effect?.kind==='officialSeal'?'Quan Ấn':rankMaterialOriginal(item.mobileSourceId)?'Nguyên liệu thăng quan':effect?.kind==='eventExchange'?'Đổi vật phẩm sự kiện':effect?.kind==='heroPotentialGift'?'Tăng tiềm năng':effect?.kind==='heroPotentialReset'?'Đặt lại tiềm năng':effect?.kind==='heroFullReset'?'Hoàn nguyên cấp':effect?.kind==='heroLevelStepReset'?'Điều chỉnh cấp':effect?.kind==='strategicScroll'?'Pháp thuật chiến lược':(rankItemDescription(item)||item.effect);
      const heroTargeted=effect?.kind==='heroXp'&&effect.scope==='hero'||['heroTimedBuff','heroRestore','heroRootGift','heroPotentialGift','heroPotentialReset','heroFullReset','heroLevelStepReset','towerBook','strategicScroll','matrix'].includes(effect?.kind),heroChoices=heroTargeted?state.heroes.filter(hero=>{const sourceId=String(HEROES.find(row=>row.id===hero.id)?.mobileSourceId||'');return (!effect.targetHeroSourceIds||effect.targetHeroSourceIds.includes(sourceId))&&(!effect.requiresRebirth||(hero.rebirths||0)>0)&&(!effect.requiresDeified||hero.deified)&&(effect.kind!=='heroXp'||hero.level<HERO_RULES.levelCap&&!g03Busy(state,hero.id)&&!heroCultivating(state,hero.id))&&(effect.kind!=='heroRestore'||(()=>{const c=heroCombatDetails(hero,state).commander,field=effect.resource==='mana'?'combatMana':'combatVitality',max=effect.resource==='mana'?c.maxMana:c.maxVitality;return Number(hero[field]??max)<max;})())&&(effect.kind!=='matrix'||!hero.matrices?.includes(item.id));}):[],heroTargetSelect=heroTargeted?'<label>'+ (effect?.kind==='strategicScroll'?'Thần tiên thi triển':'Thần tiên nhận hiệu ứng')+'</label><select class="input" data-item-target="'+item.id+'">'+(heroChoices.length?heroChoices.map(hero=>'<option value="'+hero.id+'">'+esc(HEROES.find(row=>row.id===hero.id)?.name||hero.id)+'</option>').join(''):'<option value="">Không có thần tiên phù hợp</option>')+'</select>':'';
      const strategicTargetSelect=effect?.kind==='strategicScroll'&&effect.scope==='enemy'?'<label>Thành NPC mục tiêu</label><select class="input" data-item-node="'+item.id+'">'+WORLD_NODES.filter(node=>!state.world.captures.includes(node.id)).map(node=>'<option value="'+esc(node.id)+'">'+esc(node.name)+'</option>').join('')+'</select>':'';
      const rootGiftHint=effect?.kind==='heroRootGift'?`<small>${effect.minimumRoot?`Cần căn cốt hiện tại từ ${effect.minimumRoot} trở lên · `:''}Tăng ${effect.minimum}–${effect.maximum} căn cốt; kết quả dùng công thức mô phỏng có seed.</small>`:effect?.kind==='heroPotentialGift'?`<small>Nhận ${effect.minimum}–${effect.maximum} điểm tiềm năng để tự phân bổ.</small>`:'';
      const demolitionPlots=effect?.kind==='demolishPlot'?[...new Set([...Object.values(state.cityPrimarySites||{}),...Object.keys(state.cityPlots||{})])].filter(id=>cityPlotRecord(state,id)&&canDemolishPlot(state,id)):[];
      const demolitionSelect=effect?.kind==='demolishPlot'?'<label>Công trình cần phá dỡ</label><select class="input" data-item-plot="'+item.id+'">'+demolitionPlots.map(id=>'<option value="'+esc(id)+'">'+esc(BUILDINGS.find(row=>row.id===cityPlotRecord(state,id)?.buildingId)?.name||'Công trình')+' · '+esc(id.toUpperCase())+'</option>').join('')+'</select>':'';
      const speedRows=effect?.kind==='queueSpeedup'&&effect.queue==='construction'?allConstructionQueues(state).filter(({queue:q})=>(!effect.building||q.buildingId===effect.building||q.satelliteBuilding===effect.building)&&(!effect.once||!q.sourceSpeedupUsed)):null;
      const speedSelect=speedRows?'<label>Công trình cần tăng tốc</label><select class="input" data-item-queue="'+esc(item.id)+'">'+(speedRows.length?speedRows.map(({key,queue:q})=>'<option value="'+esc(key)+'" data-start="'+q.startAt+'">'+esc((q.cityId?(state.cities.find(c=>c.id===q.cityId)?.name||'Thành phụ')+' · ':'')+(BUILDINGS.find(b=>b.id===(q.buildingId||q.satelliteBuilding))?.name||'Công trình')+' · C.'+q.level+' · '+(q.plotId||q.satellitePlot||key))+'</option>').join(''):'<option value="">Không có công trình phù hợp</option>')+'</select>':'';
      const renameInput=effect?.kind==='renameVoucher'?'<label>Tên thành trì mới</label><input class="input" maxlength="22" value="'+esc(state.profile.name)+'" data-item-name="'+item.id+'">':'';
      const flagSelect=effect?.kind==='flagVoucher'?'<label>Cờ hiệu thành trì</label><select class="input" data-item-flag="'+item.id+'"><option value="周">周</option><option value="殷">殷</option><option value="商">商</option><option value="西岐">西岐</option><option value="姜">姜</option></select>':'';
      const mountainRefreshDay=Math.floor(Number(_now||state.lastTickAt||0)/86400000),refreshableMountains=effect?.kind==='mountainRefresh'?IMMORTAL_MOUNTAINS.filter(mountain=>farmResetQuote(state,getMountainBattles(mountain.legacySourceId).map(n=>n.id),_now||state.lastTickAt).remaining>0):[],mountainSelect=effect?.kind==='mountainRefresh'?'<label>Tiên Sơn cần làm mới</label><select class="input" data-item-mountain="'+item.id+'">'+refreshableMountains.map(mountain=>'<option value="'+mountain.id+'">'+esc(mountain.name)+'</option>').join('')+'</select>':'';
      const sealQuote=effect?.kind==='officialSeal'?officialPromotionQuote(state,ITEMS,effect):null,sealRank=sealQuote?.rank??0,sealReady=!!sealQuote?.available;
      const eventExchangeReady=effect?.kind==='eventExchange'&&effect.ingredients.every(requirement=>{const ingredient=ITEMS.find(candidate=>String(candidate.mobileSourceId)===String(requirement.sourceId));return Boolean(ingredient)&&state.items.filter(id=>id===ingredient.id).length>=requirement.count+reservedQuestItemCount(state,ingredient.id);});
      const troopToken=effect?.kind==='troopToken',troopCities=troopToken?(state.cities||[]).map(c=>quoteTroopToken(state,item.id,c.id)).filter(q=>q?.city):[],troopReady=troopCities.some(q=>q.available),troopCitySelect=troopToken?'<label>Thành nhận quân dự bị</label><select class="input" data-item-city="'+esc(item.id)+'">'+troopCities.map(q=>'<option value="'+esc(q.city.id)+'" '+(q.available?'':'disabled')+'>'+esc(q.city.name+' · '+fmt(q.previous)+' hiện có'+(q.available?'':' · '+q.reason))+'</option>').join('')+'</select>':'';
      const itemUseLabel=troopToken?'Nhận 500 quân':strategicQuote().some(x=>x.id===Number(item.mobileSourceId)&&x.hold)?'Chưa mở':effect?.kind==='cosmeticUnlock'?cosmeticUnlocked?'Đã mở khóa':`Mở khóa · ${effect.slot==='frame'?'khung':'bong bóng'}`:effect?.kind==='fieldTripTicket'?'Mở thêm chuyến ngoại dã':effect?.kind==='dispelStrategicCurse'?'Gỡ Cấm Ma':effect?.kind==='renameVoucher'?'Đổi tên · Thiếp Bái Danh':effect?.kind==='flagVoucher'?'Đổi cờ · Long Kỳ':effect?.kind==='mountainRefresh'?'Làm mới tầng · tối đa +4 lượt (G01 giữ nguyên)':effect?.kind==='recruitmentRefresh'?'Làm mới lời mời':effect?.kind==='moraleReset'?'Khôi phục dân tâm':effect?.kind==='officialSeal'?`Nâng Quan Ấn · cấp ${sealRank}`:effect?.kind==='eventExchange'?'Đổi bộ Tết Đoan Ngọ':effect?.kind==='demolishPlot'?'Phá dỡ':effect?.kind==='resourcePackFixed'||effect?.kind==='resourcePackChoice'?'Mở gói':effect?.kind==='tradeVoucher'?'Dùng Xe Chỉ Nam':effect?.kind==='nextBattleBuffSet'?'Chuẩn bị trận kế':effect?.kind==='strategicScroll'?(strategicCooldown>0?'Hồi chiêu':'Thi triển pháp thuật'):effect?.kind==='timedBuffSet'&&effect.effects?.some(buff=>buff.key==='constructionQueueCapacity')?'Mở 5 hàng xây dựng':item.useEffect?.kind==='mobileChest'||effect?.kind==='simulatedChest'?'Mở rương':String(item.mobileSourceId)==='8920'?'Kích hoạt phòng thủ':rootConsumed?'Đã sử dụng':'Sử dụng';
      const isChest=effect?.kind==='mobileChest',opening=isChest?item.mobileOpening:null,requiredKey=opening?.requiredKey,keyItem=requiredKey?ITEMS.find(row=>row.name===requiredKey&&row.fieldProvenance?.mobileSourceId?.sourceTable==='vat-pham'):null,keyMissing=!!requiredKey&&(!keyItem||!state.items.includes(keyItem.id));
      const useSummary=troopToken?'Nhận 500 Man Tộc Đao Thuẫn Binh vào quân dự bị của thành đã chọn':effect?.kind==='heroXp'?'Nhận '+fmt(effect.amount)+' EXP':effect?.kind==='heroRestore'?'Hồi '+(effect.full?'đầy':Number.isFinite(effect.amount)?fmt(effect.amount):fmt((effect.ratio||0)*100)+'%')+' '+(effect.resource==='mana'?'pháp lực':'thể lực'):effect?.kind==='fieldTripTicket'?'+1 lượt ngoại dã':effect?.kind==='resourcePackFixed'?Object.entries(effect.resources).map(([key,n])=>'Nguồn '+fmt(n)+' '+(RESOURCE_INFO[key]?.name||key)+' · nhận tối đa '+fmt(Math.min(n,Math.max(0,storageCapacity(state,key)-(state.resources[key]||0))))+' (phần vượt kho không nhận)').join(' · '):isChest?(opening?.mode==='all'?'Nhận toàn bộ phần thưởng trong rương':'Nhận phần thưởng theo danh sách của rương'):effect?.kind==='queueSpeedup'?'Giảm thời gian hàng đợi':null;
      const blockedReason=keyMissing?'Cần '+requiredKey+' để mở rương.':isChest&&!opening?.rewards?.length?'Rương chưa có danh sách phần thưởng khả dụng.':speedRows&&!speedRows.length?'Không có công trình đang xây dựng phù hợp.':heroTargeted&&!heroChoices.length?(effect.kind==='heroRestore'?'Không có thần tiên cần hồi phục.':'Không có thần tiên đủ điều kiện.'):(effect?.kind==='fieldTripTicket'&&state.world.storyStage<3)?'Cần mở hoạt động ngoại dã trước.':effect?.kind==='fieldTripTicket'&&state.gameplay.fieldTripBonus>=99?'Đã đạt giới hạn 99 vé.':'';
      const usePreview=nativePreview&&(useSummary||blockedReason)?'<div class="inv09-use-preview"><b>'+esc(useSummary||'Điều kiện sử dụng')+'</b>'+(requiredKey?'<small>Chìa khóa: '+esc(requiredKey)+'</small>':'')+(blockedReason?'<small data-inv09-use-blocked>'+esc(blockedReason)+'</small>':'<small>Kiểm tra điều kiện và tiêu hao khi xác nhận.</small>')+'</div>':'';
      const chestDetails=nativePreview&&opening?.rewards?.length?'<details class="inv09-chest-rewards"><summary>Phần thưởng có thể nhận · '+opening.rewards.length+'</summary><div>'+opening.rewards.map(reward=>{const qty=reward.quantityText||'',weight=String(reward.weightText||''),displayWeight=qty?weight.replace(/(?:^| · )[×x]\s*\d+$/iu,''):weight;return '<small>'+esc(reward.name||'Vật phẩm')+(qty?' · '+esc(qty):'')+(displayWeight?' · '+esc(displayWeight):'')+'</small>';}).join('')+'</div></details>':'';
      const itemUseDisabled=(troopToken&&!troopReady)||keyMissing||(isChest&&!opening?.rewards?.length)||Boolean(d08Item(item.mobileSourceId)?.hold)||Boolean(speedRows&&!speedRows.length)||!effect||cosmeticUnlocked||rootLocked||(effect?.kind==='fieldTripTicket'&&(state.world.storyStage<3||state.gameplay.fieldTripBonus>=99))||(effect?.kind==='dispelStrategicCurse'&&!state.gameplay.strategic.effects.some(row=>row.spellId===effect.spellId&&row.expiresAt>Math.floor(Number(_now||state.lastTickAt||0)/1000)))||(effect?.kind==='officialSeal'&&!sealReady)||(effect?.kind==='eventExchange'&&!eventExchangeReady)||(effect?.kind==='nextBattleBuffSet'&&(state.queues.march||state.gameplay.nextBattleBuffs?.some(buff=>buff.sourceId===String(item.mobileSourceId??item.id))))||(effect?.kind==='strategicScroll'&&(strategicCooldown>0||(effect.scope==='enemy'&&!WORLD_NODES.some(node=>!state.world.captures.includes(node.id)))||state.queues.march))||(heroTargeted&&!heroChoices.length)||(effect?.kind==='demolishPlot'&&!demolitionPlots.length)||(effect?.kind==='mountainRefresh'&&!refreshableMountains.length)||(effect?.kind==='recruitmentRefresh'&&(!state.levels.hostel||!state.levels.altar||state.gameplay.recruitmentRefresh>=Math.floor(Number(_now||0)/86400000)))||(effect?.kind==='moraleReset'&&state.morale>=100);
      const officialSealHint=effect?.kind==='officialSeal'?`<small>Dùng cho Quan Ấn cấp ${effect.minimumRank}–${effect.maximumRank}; cần ${fmt(sealQuote.fame)} danh vọng và ${fmt(sealQuote.gold)} vàng; phải đáp ứng toàn bộ điều kiện và nguyên liệu ở Phủ quan.</small>`:'';
      const eventExchangeHint=effect?.kind==='eventExchange'?'<small>Đổi 1 chữ Đoan + 1 chữ Ngọ + 1 lá trúc + 1 viên cơm nếp thành Bánh Ú; số lượng nguồn chưa ghi nên tỷ lệ 1:1 là SIMULATED.</small>':'';
      return `<article class="inventory-item">${itemArt(item)}<b>${esc(item.name)}</b><small>${esc(item.mobileGroup||'Vật phẩm')} · ${esc(effectLabel)}</small>${itemSourceDetails(item)}${usePreview}${officialSealHint}${eventExchangeHint}${effect?.kind==='fieldTripTicket'?'<small>Cần đạt tiến trình chiến dịch để mở tuần tra; vật phẩm cho thêm một lượt dã ngoại trong ngày, tối đa 99 vé tích trữ. Quy đổi SIMULATED.</small>':''}${effect?.kind==='dispelStrategicCurse'?'<small>Giải trừ hiệu ứng Cấm Ma đang tác động lên thành trì; vật phẩm chỉ tiêu hao khi giải trừ thành công.</small>':''}${effect?.kind==='strategicScroll'?'<small>Dùng 1 phù và MP theo tiên thuật. Không tiêu Túi Gấm.</small>':''}${effect?.kind==='nextBattleBuffSet'?'<small>Chuẩn bị cho một trận hành quân kế tiếp; phần chuyển đổi sang V1.0 được ghi là mô phỏng.</small>':''}${troopCitySelect}${heroTargetSelect}${strategicTargetSelect}${demolitionSelect}${speedSelect}${renameInput}${flagSelect}${mountainSelect}${protection?`<small>${protection.operation==='enhance'?'Cường hóa D04 hiện giữ nguyên cấp khi thất bại; không có thao tác chọn bùa cường hóa.':'Chọn bùa khảm ngọc tại thao tác khảm mới; bảo hộ không áp dụng khi thay ngọc.'}</small>`:button('useItem',itemHoldReason(item.mobileSourceId)||(['4724','4725','8746','8747'].includes(String(item.mobileSourceId))?'Dùng tại Tiến hóa':itemUseLabel),itemUseDisabled||!!itemHoldReason(item.mobileSourceId)||['4724','4725','8746','8747'].includes(String(item.mobileSourceId)),'button small','data-item="'+item.id+'" data-kind="'+(effect?.kind||'')+'" data-index="'+index+'"')}${exchangeTroop?button('exchangeItem','Đổi lấy 1 '+exchangeTroop.name,(state.army[exchangeTroop.id]||0)>=9999999,'button ghost small','data-item="'+item.id+'"'):''}${effect?.kind==='heroRootBoost'?`<small>${!targetSave?`Cần chiêu mộ ${esc(targetDefinition?.name||'thần tiên mục tiêu')} trước.`:rootConsumed?`${esc(targetDefinition?.name||'Thần tiên')} đã nhận +${effect.amount} căn cốt.`:`${esc(targetDefinition?.name||'Thần tiên')}: +${effect.amount} căn cốt; tăng trưởng theo công thức mô phỏng.`}</small>`:rootGiftHint}${protection?`<small>${protection.operation==='enhance'?'Hồ sơ nguồn: bùa cường hóa; consumer cường hóa hiện tại chưa dùng vật phẩm này.':'Bảo đảm khảm ngọc hoặc giữ viên ngọc nếu thao tác thất bại.'} Bùa khảm chỉ tiêu hao theo kết quả thao tác khảm mới.</small>`:''}${effect?.kind==='tradeVoucher'?'<small>Tăng 10% hạn mức giao thương trong ngày UTC khi giao dịch vượt hạn mức cơ sở; vé chỉ tiêu hao khi phần tăng thêm được sử dụng.</small>':''}${chestDetails}${inventorySaleDisclosure(state,item,sale)}${!effect&&!protection?(R2_INGREDIENTS.has(String(item.mobileSourceId))?'<small>Dùng tại Thần tiên → '+(String(item.mobileSourceId)==='4405'?'Tiên cảnh':'Luyện Tiên')+'.</small>'+button('openR2Ingredient',String(item.mobileSourceId)==='4405'?'Mở Tiên cảnh':'Mở Luyện Tiên',false,'button small','data-source-id="'+esc(String(item.mobileSourceId))+'"'):'<small>Giữ vật phẩm; chỉ sử dụng khi cơ chế phù hợp được mở.</small>'):''}</article>`;
    }
    const slot=equipmentSlot(item);
    const heroOptions=state.heroes.map(h=>`<option value="${h.id}" ${h.id===uiState.equipHeroId?'selected':''}>${esc(HEROES.find(x=>x.id===h.id)?.name||h.id)}</option>`).join('');
    const sale=quoteItemSale(state,item.id),bound=g01BoundBagCount(state,item.id),copies=equipmentBagCopies(state,item),copyChoice=copies.length>1?'<label>Chọn bản trang bị</label><select class="input" data-gear-copy="'+esc(item.id)+'">'+copies.map(c=>'<option value="'+esc(c.id)+'"'+(c.id===uiState.bagCopyId?' selected':'')+'>'+esc(equipmentCopyLabel(item,c,copies.indexOf(c)))+'</option>').join('')+'</select>':'';const copy=copies.find(c=>c.id===uiState.bagCopyId)||copies[0],protectedCount=copies.filter(c=>equipmentCopyProtected(item,c)).length;return `<article class="inventory-item gear-dialog-item"><div class="gear-dialog-preview" tabindex="0"${itemFxAttrs(item,copy?.progress,{count:counts.get(item.id),bound:copy?.bound,durability:copy?.durability})}>${itemArt(item)}<div><b>${esc(item.name)}</b><small>${esc(item.mobileQuality||'Bậc '+item.tier)} · ${esc(item.mobileEquipmentSlot||item.type)}</small>${gearBadges(copy?.progress)}</div></div>${nativePreview?'<div class="inv09-copy-summary"><span>'+fmt(copies.length||counts.get(item.id))+' bản sở hữu</span><span data-inv09-protected>'+fmt(protectedCount)+' bản được bảo vệ</span>'+(copy?'<small data-inv09-current-copy>'+esc(equipmentCopyLabel(item,copy,copies.indexOf(copy)))+'</small>':'')+'</div>':bound?'<small>'+fmt(bound)+' bản săn PvE · khóa bán; bản khác giữ quyền bán cũ.</small>':''}<details class="gear-dialog-description"><summary>Thuộc tính &amp; công dụng</summary><small>${esc(sourceStatsText(item.mobileStats)||item.effect)}</small>${itemSourceDetails(item)}</details><div class="field" style="margin-top:7px"><label for="bag-equip-${index}">Thần tiên nhận trang bị</label><select class="input" id="bag-equip-${index}" data-equip-select="${item.id}">${heroOptions}</select>${copyChoice}${item.type==='pháp bảo'?`<select class="input" data-artifact-slot="${item.id}"><option value="">Ô trống tự động</option>${ARTIFACT_SLOTS.map((k,i)=>`<option value="${k}" ${k===uiState.equipArtifactSlot?'selected':''}>Pháp bảo ${i+1}</option>`).join('')}</select>`:''}</div><small data-p4-equip-quote aria-live="polite"></small>${button('equip','Trang bị',!state.heroes.length||Boolean(d08Item(item.mobileSourceId)?.hold)||Boolean(state.queues.march?.combatV13),'button small','data-item="'+item.id+'" data-index="'+index+'"')}${inventorySaleDisclosure(state,item,sale,copies)}</article>`;
  }).join('');
  const forgePageSize=globalThis.innerWidth>=1600?16:12,forgePageCount=Math.max(1,Math.ceil(unownedGear.length/forgePageSize));
  const forgePage=Math.min(forgePageCount-1,Math.max(0,Number(uiState.forgePage)||0));
  const forgeRows=unownedGear.slice(forgePage*forgePageSize,(forgePage+1)*forgePageSize);
  const forge=forgeRows.map(item=>shopTile(item,24*item.tier+' đồng · '+55*item.tier+' vàng · '+9*item.tier+' đá'+(item.tier>=4?' · 1 ngọc':''),button('forge',item.type==='pháp bảo'?'Rèn pháp bảo':'Rèn',state.levels.foundry<1||state.resources.iron<24*item.tier||state.resources.gold<55*item.tier||state.resources.stone<9*item.tier||item.tier>=4&&state.resources.jade<1||!bagFits(state,[item.id]),'button small','data-item="'+item.id+'"'),{condition:'Công thức nội bộ, cần Huyền Thiết Lò và đủ nguyên liệu.'},'forge')).join('');
  const forgePager=pageNavigation(forgePage,unownedGear.length,forgePageSize,'forgePage','công thức rèn');
  const consumables=bagTab==='merchant'?ITEMS.filter(item=>item.type==='vật phẩm'&&(!item.mobileSourceId||item.mobileAvailableAtMerchant&&item.useEffect||['4906','4912','8746'].includes(String(item.mobileSourceId)))&&matchesBag(item)&&!archivedProductItem(item.mobileSourceId)&&!!quoteItemPurchase(state,item.id,1)):[];
  const consumablePageSize=globalThis.innerWidth>=1600?16:12,consumablePageCount=Math.max(1,Math.ceil(consumables.length/consumablePageSize));
  const consumablePage=Math.min(consumablePageCount-1,Math.max(0,Number(uiState.consumablePage)||0));
  const consumableRows=consumables.slice(consumablePage*consumablePageSize,(consumablePage+1)*consumablePageSize);
  const merchant=consumableRows.map(item=>{
    const quote=quoteItemPurchase(state,item.id,1);
    if(!quote)return '';
    const count=state.items.filter(id=>id===item.id).length;
    const condition=String(item.mobileSourceId)==='4906'?'Xưởng chế tạo cấp 5 · tối đa 3 bản/ngày UTC · đã dùng '+(state.d08Runtime?.blueprintCraft?.day===Math.floor(state.lastTickAt/86400000)?state.d08Runtime.blueprintCraft.used:0)+'/3'+(state.d08Runtime?.blueprintCraft?.job?' · đang chế tạo '+formatDuration(Math.max(0,state.d08Runtime.blueprintCraft.job.finishAt-state.lastTickAt)):''):quote.discountEvidence?'Giá hội viên −20% · SIMULATED':'Cần đủ tài nguyên và sức chứa túi';
    return `<article class="gear-shop-tile" data-shop-kind="merchant">${shopPreview(item,cityCostText(quote.cost),{count,condition})}${String(item.mobileSourceId)==='4906'?gvsBlueprintProgress(state,state.d08Runtime?.blueprintCraft?.job,'capital'):''}${item.legacySourceId?`<label for="buy-count-${esc(item.id)}">Số lượng cần lấy</label><input class="input" type="number" min="1" max="${500}" value="${Math.min(item.legacySuggestedCount||1,500)}" inputmode="numeric" data-buy-count="${esc(item.id)}" id="buy-count-${esc(item.id)}">`:''}${button('buyItem',String(item.mobileSourceId)==='4906'?'Đặt chế tạo':item.legacySourceId?'Đặt tín vật':'Mua vật phẩm',!quote.available,'button small','data-item="'+item.id+'"')}</article>`;
  }).join('');
  const consumablePager=pageNavigation(consumablePage,consumables.length,consumablePageSize,'consumablePage','vật phẩm tiêu hao');
  const gearCount=owned.filter(x=>x.item.type!=='vật phẩm').length;
  const tabs=[['bag','Túi đồ'],['merchant','Thương nhân'],['forge','Lò luyện'],['equipped','Đang trang bị']].map(([id,label])=>nativePreview?`<button type="button" data-bag-tab="${id}" class="${bagTab===id?'active':''}" aria-pressed="${bagTab===id}" aria-label="${esc(label)}">${inv05Icon(id)}<span>${esc(label)}</span></button>`:`<button data-bag-tab="${id}" class="${bagTab===id?'active':''}">${label}</button>`).join('');
  const filters=BAG_GROUPS.map(([id,label])=>nativePreview?`<button type="button" data-bag-filter="${id}" class="${bagFilter===id?'active':''}" aria-pressed="${bagFilter===id}" aria-label="${esc(label)} · ${fmt(groupCounts.get(id)||0)}">${inv05Icon(id)}<span>${esc(id==='artifact'?'Bảo vật':label)}</span><small title="Số bản trong túi theo tìm kiếm">${fmt(groupCounts.get(id)||0)}</small></button>`:`<button type="button" data-bag-filter="${id}" class="${bagFilter===id?'active':''}" aria-pressed="${bagFilter===id}"><span>${esc(label)}</span><small title="Số bản trong túi theo tìm kiếm">${fmt(groupCounts.get(id)||0)}</small></button>`).join('');
  const slotFocus=bagSlot?`<div class="r3-slot-focus"><span>Đang xem ${esc(GEAR_SLOT_LABELS[bagSlot])} cho ${esc(HEROES.find(row=>row.id===uiState.equipHeroId)?.name||'thần tiên')}</span><button type="button" data-clear-bag-slot>Hiện toàn bộ</button></div>`:'';
  const emptyBag=bagSlot
    ? `<div class="empty-state"><strong>Chưa có ${esc(GEAR_SLOT_LABELS[bagSlot])} tương thích</strong>Nhận trang bị qua nhiệm vụ, sự kiện hoặc chiến đấu. <button type="button" data-clear-bag-slot>Hiện toàn bộ túi đồ</button></div>`
    : '<div class="empty-state">Không có vật phẩm trong nhóm này.</div>';
  const selectedSource=bagTab==='bag'&&nativePreview&&selected?(()=>{const item=selected.item;const offers=earnedItemQuotes(state,_now).filter(q=>q.item.id===item.id);return '<details class="native-r7-source"><summary>Nguồn nhận &amp; điều kiện</summary><div class="native-r7-source-body"><small>ID '+esc(item.mobileSourceId??item.id)+' · '+esc(item.mobileGroup||item.type)+' · Bậc '+esc(item.tier??'—')+'</small>'+(offers.length?offers.map(q=>'<div class="setting-row"><span>Đổi '+fmt(q.row.offer.vouchers)+' thẻ · '+(q.available?'Có thể đổi':'Chưa đủ điều kiện')+'</span>'+button('buyEarnedItem','Đổi',!q.available,'button small','data-source-id="'+esc(q.row.id)+'"')+'</div>').join(''):'<small>Chưa xác minh nguồn đổi thẻ cho ID này. Xem hồ sơ nguồn, không giả định tỷ lệ rơi.</small>')+'<button class="button ghost small" type="button" data-view="library">Thư tịch</button></div></details>';})():'';
  const bag=`<div class="r3-bag-layout"><section class="r3-bag-list ux170-bag-list">${slotFocus}<div class="r3-bag-filters" aria-label="Loại bảo vật">${filters}</div><div class="ux170-bag-content"><div class="r3-bag-grid">${bagTiles||emptyBag}</div>${pageNavigation(bagPage,filtered.length,bagPageSize,'bagPage','vật phẩm')}</div></section>${selected?`<dialog class="r3-bag-detail gear-action-dialog" aria-label="${esc(selected.item.name)}" data-tier="${rarityTier(selected?.item)}"><header class="p03-detail-heading"><button class="button ghost small gear-dialog-close" type="button" data-bag-close autofocus aria-label="Đóng thao tác">${nativePreview?inv05Icon('close'):'✕'}</button><h3>${selected?esc(selected.item.name):'Chọn vật phẩm'}</h3>${selected?`<p class="r3-bag-count">${nativePreview?esc(selected.item.mobileQuality&&selected.item.mobileQuality!=='UNKNOWN'?selected.item.mobileQuality:'Bậc '+selected.item.tier)+' · ':''}×${counts.get(selected.item.id)} sở hữu${nativePreview?' · '+esc(BAG_GROUPS.find(([id])=>id===bagGroup(selected.item))?.[1]||'Vật phẩm')+' · '+(selected.item.type==='vật phẩm'?fmt(Math.ceil(counts.get(selected.item.id)/9999))+' ô xếp chồng':fmt(counts.get(selected.item.id))+' ô riêng'):''}</p>`:''}</header>${cards||'<p>Nhận vật phẩm từ nhiệm vụ, sự kiện và chiến đấu.</p>'}${selectedSource}</dialog>`:''}</div>`;
  const shop=`<section class="panel r3-bag-catalog">${subheading('Thương nhân vật phẩm',`Trang ${consumablePage+1}/${consumablePageCount}`)}<div class="panel-body"><div class="gear-shop-grid">${merchant||'<div class="empty-state">Không có vật phẩm phù hợp.</div>'}</div>${consumablePager}</div></section>`;
  const forgeGems=bagTab==='forge'?gemRecipeQuotes(state).filter(q=>!nativePreview||nativeMatches(bagQuery,q.id,q.inputs.map(x=>x.item?.name),q.outputs.map(x=>x.item?.name))).sort((a,b)=>Number(b.available)-Number(a.available)):[];
  const forgeGemDisclosure=nativePreview?'<details class="inv09-gem-recipes"><summary><b>Hợp ngọc</b><small>'+forgeGems.filter(q=>q.available).length+' công thức sẵn sàng</small></summary><div class="inv09-gem-recipe-list">'+(forgeGems.map(q=>'<article class="gear-recipe-row" data-forge-recipe="'+esc(q.id)+'"><span class="gear-recipe-items">'+q.inputs.map(recipeChip).join('')+' <b>→</b> '+q.outputs.map(recipeChip).join('')+'</span><small>'+q.inputs.map(x=>esc(x.item?.name||'Ngọc')+' '+fmt(state.items.filter(id=>id===x.item?.id).length)+'/'+fmt(x.qty)).join(' · ')+'</small>'+button('combineGemD04','Hợp · '+fmt(q.goldFee)+' vàng',!q.available,'button small','data-recipe="'+esc(q.id)+'"')+'</article>').join('')||'<small>Không có công thức phù hợp.</small>')+'</div></details>':'';
  const furnace=`<section class="panel r3-bag-catalog">${subheading('Huyền Thiết Lò',`Cấp ${state.levels.foundry||0} · trang ${forgePage+1}/${forgePageCount}`)}<div class="panel-body">${forgeGemDisclosure}<div class="inv09-forge-catalog"><div class="gear-shop-grid">${forge||'<div class="empty-state">Đã có đủ trang bị.</div>'}</div>${forgePager}</div></div></section>`;
  const equipped=bagTab==='equipped'?'<section class="panel r3-bag-catalog p03-equipped">'+subheading('Trang bị đang sử dụng')+'<div class="panel-body"><div class="p03-equipped-grid">'+(state.heroes.filter(h=>!nativePreview||nativeMatches(bagQuery,HEROES.find(x=>x.id===h.id)?.name,h.id,Object.values(h.equipment||{}).map(id=>itemIndex.get(id)?.name))).map(h=>{const hero=HEROES.find(x=>x.id===h.id),slots=[...['helmet','armor','belt','boots','gloves','mount','weapon','relic','relic2'],...ARTIFACT_SLOTS].map(slot=>[slot,h.equipment?.[slot]||null]),filled=slots.filter(([,id])=>Boolean(id)).length;return '<article class="p03-equipped-hero"><header><div><b>'+esc(hero?.name||h.id)+'</b><small>Cấp '+fmt(h.level)+' · Chiến lực '+fmt(heroPower(h,state))+'</small></div><span>'+filled+'/'+slots.length+' ô</span></header><div class="p03-equipped-slots">'+slots.map(([slot,id])=>{const item=itemIndex.get(id),artifact=ARTIFACT_SLOTS.indexOf(slot),label=artifact>=0?'Pháp bảo '+(artifact+1):(GEAR_SLOT_LABELS[slot]||slot);return '<div class="p03-equipped-slot" data-tier="'+rarityTier(item)+'"'+itemFxAttrs(item,h.gearEnhancements?.[id],equippedFx(h,id))+'><span class="p03-equipped-icon">'+(item?itemArt(item):emptyGearArt(artifact>=0?'artifact':slot))+'</span><span><small>'+esc(label)+'</small><b>'+esc(item?.name||id||'Trống')+'</b></span>'+gearBadges(h.gearEnhancements?.[id])+(item&&artifact<0?button('unequipGear','Tháo',g03Busy(state,h.id)||!bagFits(state,[id]),'button ghost small','data-hero="'+esc(h.id)+'" data-slot="'+esc(slot)+'"'):'')+'</div>';}).join('')+'</div></article>';}).join('')||'<div class="empty-state">Chưa có thần tiên phù hợp.</div>')+'</div></div></section>':'';
  if(nativePreview){
    const used=inventorySlots(state),pending=g01PendingPanel(state),pendingCount=g01PendingRewards(state).length,workspace=({bag,merchant:shop,forge:furnace,equipped}[bagTab]);
    return `<section class="r3-inventory inventory05-studio" data-inv05-tab="${bagTab}">${pending?'<details class="inv05-pending inv09-pending-disclosure"><summary>Chiến lợi phẩm bảo lưu · '+pendingCount+' phần thưởng</summary><div class="inv09-pending-body">'+pending+'</div></details>':''}<header class="inv05-command"><nav class="r3-bag-tabs" aria-label="Nghiệp vụ túi đồ">${tabs}</nav>${nativeSearchForm("native-bag-search",bagQuery,"Tìm vật phẩm","","inv05-search")}<div class="p03-capacity" data-inv09-full="${used>=500}" title="${fmt(unique.length)} loại · ${fmt(owned.length)} bản · vật phẩm xếp chồng tối đa 9.999/ô; trang bị và pháp bảo mỗi bản một ô"><div class="inv05-capacity-value">${inv05Icon('bag')}<span><b>${used}/500</b> ${used>=500?'Đầy':'ô'}</span></div><progress aria-label="Dung lượng túi đồ" value="${used}" max="500"></progress></div></header>${workspace}</section>`;
  }
  return `<section class="r3-inventory">${g01PendingPanel(state)}<header class="r3-screen-header"><h2>Kho bảo vật</h2><div class="p03-capacity"><span>${inventorySlots(state)}/500 ô túi · ${gearCount} trang bị/pháp bảo</span><progress aria-label="Dung lượng túi đồ" value="${inventorySlots(state)}" max="500"></progress></div></header>${nativePreview?nativeSearchForm("native-bag-search",bagQuery,"Tìm tên, ID, loại vật phẩm"):""}<nav class="r3-bag-tabs">${tabs}</nav>${({bag,merchant:shop,forge:furnace,equipped}[bagTab])}</section>`;
}

export function marchPercent(q,now){
 const ratio=q.legDuration?1-(q.legRemaining??q.legDuration)/q.legDuration:(now-q.startAt)/Math.max(1,q.finishAt-q.startAt);
 return Math.floor(Math.max(0,Math.min(1,ratio||0))*100);
}
// Read-only interpolation along the weighted engine route, not a second simulation.
const marchMoving=q=>!awaitingBattle(q)&&!awaitingGarrison(q)&&['MOVING','RETURNING','REDEPLOYING','OCCUPYING'].includes(q.phase);
export function marchPosition(q,now){
 const cells=q.route?.cells;if(!cells?.length)return null;
 const xy=c=>[c[0]*120+(c[1]&1?60:0)+60,c[1]*36+36],cell=g03Cell(q,now),fixed=cell?xy([cell.col,cell.row]):xy(cells[0]);
 if(!['MOVING','RETURNING','REDEPLOYING'].includes(q.phase))return {x:fixed[0],y:fixed[1],angle:0};
 const f=Math.max(0,Math.min(1,q.legDuration?1-(q.legRemaining??q.legDuration)/q.legDuration:(now-q.startAt)/Math.max(1,q.finishAt-q.startAt))),clock=q.routeClock?.length===cells.length?q.routeClock:cells.map((_,i)=>i/Math.max(1,cells.length-1));let i=0;
 while(i+1<clock.length&&clock[i+1]<=f+1e-9)i++;
 const p=xy(cells[i]),b=xy(cells[Math.min(i+1,cells.length-1)]),t=i+1<clock.length?Math.max(0,Math.min(1,(f-clock[i])/Math.max(1e-9,clock[i+1]-clock[i]))):0;
 return {x:p[0]+(b[0]-p[0])*t,y:p[1]+(b[1]-p[1])*t,angle:Math.atan2(b[1]-p[1],b[0]-p[0])*180/Math.PI};
}
function marchMonitor(state){
 const orders=g03Orders(state);if(!orders.length)return '';
 return '<section class="march-monitor march13-hud" data-march13-hud aria-label="Đạo quân đang hoạt động">'+orders.map(q=>{
  const id=esc(q.armyId),ready=awaitingBattle(q),occupation=awaitingGarrison(q),action=ready?'opsBattle':occupation?'opsOccupation':'opsLocateArmy',target=g03SiteName(state,q.phase==='RETURNING'?q.returnCityId:q.nodeId),moving=marchMoving(q),attrs='data-army-id="'+id+'" data-army-version="'+q.version+'"',count=Object.values(q.returnPayload?.remaining||q.troops||{}).reduce((n,v)=>n+v,0),hero=HEROES.find(h=>h.id===q.commanderIds?.[0]);
  return '<article data-march13-hud-army="'+id+'" data-selected="'+(state.queues.march?.armyId===q.armyId)+'"><button class="march13-locate" data-action="'+action+'" '+attrs+' title="'+esc(g03PhaseName(q)+' · '+target+' · '+count+' quân')+'">'+(hero?premiumHeroImage(hero,'avatar','',''):'')+'<span><b>'+esc(g03ArmyName(q))+' · '+fmt(count)+'</b><small>'+esc(target)+'</small><strong>'+(moving?'<time data-g03-eta="'+id+'">'+formatDuration(Math.max(0,q.finishAt-state.lastTickAt))+'</time>':ready?(q.phase==='PREPARING'?'<time data-g03-eta="'+id+'">'+formatDuration(Math.max(0,q.finishAt-state.lastTickAt))+'</time> · Chuẩn bị':q.phase==='FIGHTING'?'Đang đánh · Hiệp '+q.autoBattle.round:'Vào chiến đấu'):occupation?'Chọn đồn trú':esc(g03PhaseName(q)))+'</strong></span></button><button class="march13-target" data-action="opsLocateTarget" '+attrs+' title="Về đích" aria-label="Về đích '+id+'">Đích</button>'+(moving?'<progress aria-label="Tiến độ '+id+'" data-g03-progress="'+id+'" max="100" value="'+marchPercent(q,state.lastTickAt)+'"></progress>':'')+'</article>';
 }).join('')+'</section>';
}
function worldScreen(state, uiState) {
  const unlocked=unlockedChapter(state);
  const chapter = Math.min(unlocked,Math.max(1, Number(uiState.chapter) || 1));
  uiState.chapter=chapter;
  const nodes=map02Layout(WORLD_NODES).map(n=>g02Site(state,n)),shrines=territoryShrines(state);
  const selected=nodes.find(n=>n.id===uiState.nodeId)||nodes.find(n=>n.chapter===chapter)||nodes[0];
  const regionLocked=selected.chapter>unlocked;
  if(uiState.mapCenterX==null){uiState.mapCenterX=selected.mapX;uiState.mapCenterY=selected.mapY;}
  const picked=uiState.mapTile,pickedSite=picked&&territoryAt(picked.col,picked.row,state),pickedKind=pickedSite?.mapTerrain;
  const land=pickedSite||selected,landView=territoryView(state,land,Date.now());
  if (selected && uiState.nodeId !== selected.id) uiState.nodeId = selected.id;
  const scouted=state.world.scouted.includes(selected.id);
  const scoutQuote=quoteScouting(state,selected.id);
  const scoutCost=scoutQuote?.cost||0;
  const scoutKind=state.world.scoutedKinds?.[selected.id]||'army';
  const intelWarning='<small class="muted">Đã khám phá · thông tin có thể thay đổi; chưa có ảnh chụp tình báo theo thời điểm/phiên bản.</small>';
  const enemyIntel=scouted&&scoutKind==='resources'
    ? `<section class="recon-intel"><b>Trữ lượng ước tính</b>${intelWarning}${Object.entries(selected.loot).map(([key,value])=>`<span>${esc(RESOURCE_INFO[key]?.name||key)} ${fmt(value)}</span>`).join('')}</section>`
    : scouted&&scoutKind==='immortals'
      ? `<section class="recon-intel"><b>Đấu pháp Tiên Sơn</b>${intelWarning}<span>${esc(selected.enemy.tactic.name)}</span><span>Ngũ hành: ${ELEMENT_NAMES[selected.enemy.element]||'Trung tính'}</span></section>`
      : scouted
        ? `<section class="recon-intel"><b>Chủ soái: ${esc(selected.enemy.commander)}</b>${intelWarning}<span>Đấu pháp: ${esc(selected.enemy.tactic.name)}</span><span>Ngũ hành: ${ELEMENT_NAMES[selected.enemy.element]||'Trung tính'}</span><span>${selected.enemy.formation.map(row=>`${esc(TROOPS.find(t=>t.id===row.unitId)?.name||row.unitId)} ${fmt(row.count)}`).join(' · ')}</span></section>`
        : '<div class="tiny muted recon-hint">Trinh sát để nhận thông tin theo loại địa điểm; trữ lượng dã địa được ước tính.</div>';
  const markerEntries=[];const addMarker=(key,n,html,selected=false)=>{markerEntries.push({key,x:n.mapX,y:n.mapY,html,selected,rev:html});};
  const reserved=Object.entries(state.world.landmarkCells||{}).map(([id,owner])=>({site:territorySite(id,state),owner})).filter(x=>x.site?.landmarkReserved);
  const footprintCells=new Map();
  for(const {site,owner} of reserved){if(!footprintCells.has(owner))footprintCells.set(owner,[]);footprintCells.get(owner).push(site);}
  const footprint=n=>(footprintCells.get(n.id)?.length||0)+1;
  // Source reference shows landmarks centered on their logical tile. Do not use the local D06 campus bounds as a sprite transform.
  // Campus reservation, coordinate focus, route and Save stay independent of visual scale.
  const landmarkArt=n=>{
    const city=n.id==='capital'||n.mapTerrain==='city',shrine=!!n.specialMountain||n.mapTerrain==='wonderland';
    if(!city&&!shrine)return null;
    const w=city?(n.id==='capital'||n.isBoss?200:n.level>=10?166:150):132;
    return {w,h:Math.round(w*(city?.69:.75)),x:0,b:0};
  };
  // Reserve label positions in world coordinates; capital and major cities win conflicts.
  const labelSlots=new Map(), labelBoxes=[];
  const labelCandidates=[{id:'capital',mapX:TERRITORY_HOME.x,mapY:TERRITORY_HOME.y,name:state.profile.name+' · Kinh đô',rank:10000},...nodes.filter(n=>n.mapTerrain==='city').map(n=>({...n,rank:n.isBoss?9000:100+n.level})),...shrines.filter(n=>n.level>=6).map(n=>({...n,rank:20+n.level}))].sort((a,b)=>b.rank-a.rank||a.id.localeCompare(b.id));
  for(const n of labelCandidates){const width=Math.min(176,Math.max(76,String(n.name||n.id).length*7.4+16));
   for(const [dx,dy] of [[0,0],[0,22],[-55,18],[55,18],[0,43]]){const art=landmarkArt(n),x=n.mapX+(art?.x||0)+dx,y=n.mapY+(art?.b||0)+49+dy,box={x:x-width/2,y,w:width,h:20};
    if(labelBoxes.some(b=>box.x<b.x+b.w+8&&box.x+box.w+8>b.x&&box.y<b.y+b.h+4&&box.y+box.h+4>b.y))continue;
    labelBoxes.push(box);labelSlots.set(n.id,{dx,dy});break;}}
  const labelStyle=n=>{const p=labelSlots.get(n.id);return p?'--label-x:'+p.dx+'px;--label-y:'+p.dy+'px;--label-visible:1;':'--label-visible:0;';};
  const footprintStyle=n=>{const a=landmarkArt(n);return '--landmark-scale:1;'+(a?'--landmark-art-w:'+a.w+'px;--landmark-art-h:'+a.h+'px;--landmark-art-x:'+a.x+'px;--landmark-art-bottom:'+a.b+'px;--landmark-standard-x:'+Math.round(a.x-a.w*.30)+'px;--landmark-level-x:'+Math.round(a.x+a.w*.34)+'px;':'');};
  reserved.forEach(({site:n,owner})=>addMarker('campus:'+n.id,n,'<button class="map02-campus-cell" data-action="mapLandmarkFocus" data-node="'+esc(owner)+'" data-footprint-cell="'+esc(n.id)+'" style="left:'+n.mapX+'px;top:'+n.mapY+'px;--map-depth:'+Math.round(n.mapY)+'" title="Khuôn viên công trình · thiết kế D06"></button>'));
  nodes.forEach(n=>{
    const art=map02NodeArt(MAP02_TILES,n),locked=n.chapter>unlocked,city=n.mapTerrain==='city',owned=state.world.captures.includes(n.id);
    addMarker('node:'+n.id,n,'<button class="map-node map02-anchored '+(n.isBoss?'boss map02-city-site':n.kind==='Danh thành'?'map02-city-site':n.kind==='Dã địa'?'field':'mountain map02-shrine-site')+' '+(state.world.captures.includes(n.id)?'captured':'')+' '+(selected.id===n.id&&!picked?'selected':'')+' '+(locked?'region-locked':'')+'" '+(city?'data-city-tier="'+(n.isBoss?'imperial':n.level>=10?'fortress':'town')+'" data-city-allegiance="'+(owned?'own':'npc')+'" ':'')+'style="'+footprintStyle(n)+labelStyle(n)+'left:'+n.mapX+'px;top:'+n.mapY+'px;--map-depth:'+Math.round(n.mapY)+'" data-action="selectNode" data-node="'+esc(n.id)+'" data-col="'+n.mapCol+'" data-row="'+n.mapRow+'" data-map-x="'+n.mapX+'" data-map-y="'+n.mapY+'" title="'+esc(n.name+' · '+n.kind+' · '+(n.mobileCoordinates?'Nguồn '+n.mobileCoordinates.join(', '):'Ô '+n.mapCol+', '+n.mapRow))+'">'+'<span class="map02-node-foot" aria-hidden="true"></span>'+(city?'<span class="map02-city-standard" aria-hidden="true"><i></i></span>':'')+(art?'<img src="'+esc(mapAssetUrl(art))+'" alt="" draggable="false" decoding="async">':'')+'<small class="map-node-name">'+esc(n.name)+'</small><i class="map02-node-level">'+n.level+'</i></button>',selected.id===n.id&&!picked);
  });
  const chapterNames=['Tây Kỳ','Thanh Khâu','Vân Mộng','Cửu Lê','Lạc Thủy','Bắc Minh','Phong Lăng','Quy Khư'];
  const scoutLabel=scoutQuote?.type==='resources'?'Trinh sát tài nguyên':scoutQuote?.type==='immortals'?'Trinh sát tiên pháp':'Trinh sát quân tình';
  const armyOptions = Object.entries(state.army).filter(([,n])=>n>0).map(([id,count])=>`<option value="${id}">${esc(TROOPS.find(t=>t.id===id)?.name||id)} · ${fmt(count)} quân</option>`).join('');
  const selectedTroop = Object.values(state.army).find(n=>n>0) || 0;
  const leadCapacity=marchTroopCapacity(state,Object.keys(state.army).find(id=>state.army[id]>0));
  const marchMaximum=Math.min(selectedTroop,leadCapacity);
  const bossLocked = selected.isBoss && !state.world.campaignComplete && (state.stats.victories < 20 || (state.settings.combatV13?!d07ChapterOpen(state,7):state.stats.citiesCaptured < 7));
  const dispatchFull=g03Orders(state).length>=g03Slots(state);
  const activeMarch=g03Orders(state).find(q=>q.nodeId===land.id&&!['RETURNING','STRANDED','REDEPLOYING'].includes(q.phase))||null;
  const activeMarchNode=activeMarch&&(territorySite(activeMarch.nodeId,state)??getPveEncounter(activeMarch.nodeId));
  const activeMarchTroops=activeMarch?Object.entries(activeMarch.troops??{}).filter(([,count])=>count>0).map(([id,count])=>`${TROOPS.find(t=>t.id===id)?.name||id} × ${fmt(count)}`).join(' · '):'';
  const occupation=activeMarch?.phase==='OCCUPYING'&&activeMarch.occupation;
  const occupationControls=occupation?'<section class="map02-land-actions wc-occupation"><b>'+(occupation.status==='SELECT_GARRISON'?'Chờ đồn trú · '+fmt(Object.values(activeMarch.returnPayload.remaining).reduce((a,b)=>a+b,0))+' quân sống sót':'Đang chiếm đóng · '+formatDuration(Math.max(0,activeMarch.finishAt-Date.now())))+'</b>'+(occupation.status==='SELECT_GARRISON'?'<small>Sức chứa '+fmt(1000+1000*occupation.level)+' điểm quân số. Chọn quân để lại; thần tiên hồi thành.</small><select id="occupation-unit" class="input">'+Object.entries(activeMarch.returnPayload.remaining).filter(([,n])=>n>0).map(([id,n])=>{const weight=d08Troop(TROOPS.find(t=>t.id===id)?.mobileSourceId)?.population||0,cap=weight?Math.min(n,Math.floor((1000+1000*occupation.level)/weight)):0;return '<option value="'+esc(id)+'" data-max="'+cap+'">'+esc(TROOPS.find(t=>t.id===id)?.name||id)+' · tối đa '+fmt(cap)+'</option>';}).join('')+'</select><label class="lg16-garrison-label">Quân để lại đồn trú<input id="occupation-count" class="input" type="number" min="1" value="1"></label>'+button('confirmOccupation','Chiếm đóng',false,'button small','data-army-id="'+esc(activeMarch.armyId)+'" data-army-version="'+activeMarch.version+'"')+button('cancelOccupation','Hủy · hồi quân',false,'button ghost small','data-army-id="'+esc(activeMarch.armyId)+'" data-army-version="'+activeMarch.version+'"'):'')+'</section>':'';
  const marchControls=activeMarch
    ?'<section class="recon-intel"><b>'+esc(g03ArmyName(activeMarch))+' · '+esc(g03PhaseName(activeMarch))+'</b><small>'+esc((activeMarch.commanderIds||[]).map(id=>HEROES.find(h=>h.id===id)?.name||id).join(', '))+' · '+fmt(Object.values(activeMarch.returnPayload?.remaining||activeMarch.troops||{}).reduce((a,b)=>a+b,0))+' quân</small>'+button('g03Select','Xem quân lệnh',false,'button small','data-army-id="'+esc(activeMarch.armyId)+'"')+'</section>'
    :'<div class="map02-land-actions">'+button('scout',scouted?'Trinh sát lại':scoutLabel,regionLocked||state.resources.gold<scoutCost,'button ghost small','data-node="'+esc(selected.id)+'"')+button('march',selected.isBoss&&state.world.campaignComplete?'Đã hoàn thành':selected.kind==='Danh thành'?'Chiếm thành':'Xuất chinh',regionLocked||dispatchFull||Boolean(bossLocked)||Boolean(selected.isBoss&&state.world.campaignComplete),'button small','data-node="'+esc(selected.id)+'"')+'</div>'+(dispatchFull?'<small>Đã hết vị trí đạo quân.</small>':'');
  const cityDestination=!picked&&selected.kind==='Danh thành'&&uiState.mapCityDestination===selected.id;
  const cityArt=selected.kind==='Danh thành'?map02NodeArt(MAP02_TILES,selected):null;
  const cityEntry=!picked&&cityArt?button(cityDestination?'mapCityBack':'mapCityOpen',cityDestination?'Về địa đồ':'Xem danh thành',false,'button ghost small map11-city-entry','data-node="'+esc(selected.id)+'" title="Quan sát danh thành và thông tin quân tình"'):'';
  const cityHero=cityDestination&&cityArt?'<div class="map11-city-hero"><img src="'+esc(mapAssetUrl(cityArt))+'" alt=""><div><small>DANH THÀNH · Ô '+selected.mapCol+', '+selected.mapRow+'</small><h2>'+esc(selected.name)+'</h2><b>Cấp '+fmt(selected.level)+' · '+esc(g02Owner(state,selected.id)==='self'?'Quân ta':g02Owner(state,selected.id)||'NPC')+'</b><small>'+(regionLocked?'Vùng chưa mở':scouted?'Đã trinh sát':'Chưa trinh sát')+'</small></div></div>':'';
  const target = `<article class="target-card">${cityHero}${cityEntry}<span class="target-kind">${factoryHud(selected.isBoss?'boss':'target',selected.isBoss?'pve':'world','factory-combat-hud')}${selected.kind} · Hồi ${selected.chapter} · cấp ${selected.level}${g02Owner(state,selected.id)?' · '+esc(g02Owner(state,selected.id)==='self'?'Quân ta':g02Owner(state,selected.id)):''}</span><div class="r3-target-title">${selected.mobileImage?`<img src="${esc(mapAssetUrl(map02NodeArt(MAP02_TILES,selected)))}" alt="">`:``}<h2 class="target-name">${esc(selected.name)}</h2></div><p class="tiny muted">${selected.isBoss ? state.world.campaignComplete ? 'Trụ Vương đã bại trận. Quyết chiến Triều Ca đã hoàn thành.' : state.settings.combatV13?'Đại Boss chiến dịch. Cần 20 trận thắng và mở chương 8 D07; thắng trận này sẽ mở kết cục Phong Thần.':'Đại Boss chiến dịch. Cần 20 trận thắng và 7 danh thành; thắng trận này sẽ mở kết cục Phong Thần.' : selected.mobileCityId?'Danh thành có tường thành, quan trấn thủ và quân phòng vệ. Trận thắng mở rộng đường hành quân.':'Đội phòng vệ tăng dần theo vùng. Thắng trận sẽ mở chặng kế tiếp và nhận chiến lợi phẩm.'}</p><div class="target-stats r3-target-receipt"><div class="target-stat"><small>Sức mạnh ước tính</small><b>${landView.owned&&!picked?'Đã chiếm':selected.power>0?fmt(selected.power):scouted?'0':'Chưa rõ'}</b></div><div class="target-stat"><small>Thưởng ước tính</small>${r3ResourceChips(selected.loot)}</div></div>${enemyIntel}${landView.owned&&!picked?'':marchControls}${state.world.g02?'<details class="recon-intel r3-faction-details"><summary>Ba thế lực · tình hình chiến sự</summary><div class="r3-faction-summary">'+Object.entries(g02Counts(state)).map(([k,v])=>'<span><small>'+esc(k==='self'?'Quân ta':k)+'</small><b>'+v+'</b><small> thành</small></span>').join('')+'</div>'+(state.world.g02.log||[]).filter(x=>['NPC_BATTLE','OWNERSHIP','PLAYER_WARNING'].includes(x.type)).slice(0,4).map(x=>'<span>'+esc(x.faction)+' · '+esc(territorySite(x.city,state)?.name||x.city)+' · '+esc(x.type==='OWNERSHIP'?'Đổi chủ':x.type==='PLAYER_WARNING'?'Hành quân tới lãnh thổ':'Giao chiến')+'</span>').join('')+'</details>':''}</article>`;
  const filter=uiState.mapFilter||'all',choices=[...nodes,...shrines].filter(n=>filter==='all'||(n.specialMountain?filter==='Tiên sơn':n.kind===filter));
  const marker=picked&&!pickedSite?.capital&&!pickedSite?.specialMountain?'<div class="map02-picked" style="left:'+picked.x+'px;top:'+picked.y+'px"></div>':'';
  const landLocked=land.chapter>unlocked,landBusy=g03Target(state,land.id)||state.world.territoryThreat?.nodeId===land.id||Object.values(state.d08Runtime?.landMoves||{}).some(q=>q.nodeId===land.id&&q.status!=='STRANDED'),landCap=territoryCount(state)>=territoryCapacity(state);
  const landAttrs='data-node="'+esc(land.id)+'"';
  const orderError=mode=>{if(landView.owned||land.specialMountain||land.capital||land.isBoss)return '';try{validateTerritoryOrder(state,land.id,mode,state.lastTickAt,unlocked);return '';}catch(e){return e.message;}};
  const raidError=orderError('raid'),captureError=orderError('capture');
  const garrisonEntries=Object.entries(landView.garrison);
  const landControls=land.specialMountain?'':land.capital?button('view-city','Vào nội thành',false,'button small'):land.isBoss?'':landView.owned?
     '<div class="r3-land-facts">'+nativeFact('Liên kết',landView.connected?'Đã nối':'Mất kết nối')+nativeFact('Đồn trú',fmt(garrisonEntries.reduce((n,[,v])=>n+v,0))+' quân')+nativeFact('Lương dự trữ',fmt(landView.supplyFood||0))+nativeFact('Thiếu lương',fmt(landView.shortageHours||0)+'h')+nativeFact('Sản lượng','+'+fmt(landView.production)+' '+(RESOURCE_INFO[landView.resource]?.short||landView.resource)+'/giờ')+'</div><div class="map02-land-actions">'+button('supplyLand','Tiếp tế',landBusy,'button small',landAttrs)+button('territoryGarrison','Tăng viện',landBusy,'button small',landAttrs)+button('territoryRecall','Thu quân',!garrisonEntries.length||landBusy,'button small',landAttrs)+button('territoryAbandon',land.kind==='Danh thành'?'Bàn giao thành':'Bỏ đất',landBusy,'button ghost small',landAttrs)+'</div>':
     '<div class="r3-land-facts">'+nativeFact('Phòng thủ',landView.scouted?fmt(land.enemy.formation.reduce((n,t)=>n+t.count,0))+' quân':'Chưa trinh sát')+nativeFact('Trữ lượng',landView.scouted?fmt(landView.stock)+' '+(RESOURCE_INFO[landView.resource]?.name||landView.resource):'Chưa rõ')+'</div><div class="map02-land-actions">'+(picked?button('territoryScout','Trinh sát',landLocked||landBusy||state.resources.gold<3+landView.level,'button ghost small',landAttrs):'')+button('territoryRaid','Cướp',landBusy||dispatchFull||!!raidError,'button small',landAttrs+' title="'+esc(raidError)+'"')+(land.kind==='Danh thành'&&!picked?'':button('territoryCapture','Chiếm',landBusy||dispatchFull||!!captureError,'button small',landAttrs+' title="'+esc(captureError)+'"'))+'</div>'+(raidError&&raidError===captureError?'<small class="tiny">'+esc(raidError)+'</small>':(raidError?'<small class="tiny">Cướp: '+esc(raidError)+'</small>':'')+(captureError?'<small class="tiny">Chiếm: '+esc(captureError)+'</small>':''))+(landView.raidReadyAt>state.lastTickAt?'<small class="tiny" data-map-raid-ready="'+landView.raidReadyAt+'">Hết cooldown sau <b data-queue-time="'+landView.raidReadyAt+'">'+formatDuration(Math.max(0,landView.raidReadyAt-state.lastTickAt))+'</b></small>':'')+(landView.scouted&&landView.stock<=0&&landView.level>0?'<small class="tiny">Trữ lượng chưa đủ để cướp.</small>':'')+(dispatchFull?'<small>Đã hết vị trí đạo quân.</small>':'');
  const landRecord=state.world.territory?.[land.id],landRecovering=!landView.owned&&!!landRecord?.raidAt&&(landView.raidReadyAt>state.lastTickAt||landView.stock<landView.stockMax);
  const inbound=state.world.territoryThreat?.nodeId===land.id?state.world.territoryThreat:null;
  const landStatusLabel=inbound?'Quân địch đang tới':activeMarch?g03PhaseName(activeMarch):landView.owned?'Đất của ta':landRecovering?'Đang hồi phục':landBusy?'Đang có quân lệnh':!captureError?'Có thể chiếm':!raidError?'Có thể cướp':'Chưa thể điều quân';
  const landStatusKind=inbound?'threat':activeMarch||landBusy?'moving':landView.owned?'own':landRecovering?'recovery':!captureError||!raidError?'ready':'blocked';
  const landStatusMarkup=land.capital||land.specialMountain||land.isBoss?'':'<div class="release-land-status" data-land-status="'+landStatusKind+'"><i aria-hidden="true"></i><b>'+esc(landStatusLabel)+'</b>'+(inbound?'<small data-queue-time="'+inbound.finishAt+'">'+formatDuration(Math.max(0,inbound.finishAt-state.lastTickAt))+'</small>':'')+'</div>';
  const landRecoveryInfo=landRecovering?'<div class="map11-recovery-info"><b>Đang hồi phục trữ lượng</b><progress max="'+Math.max(1,landView.stockMax)+'" value="'+Math.max(0,landView.stock)+'"></progress><small>'+fmt(landView.stock)+' / '+fmt(landView.stockMax)+' · '+(landView.raidReadyAt>state.lastTickAt?'Chưa thể cướp lại':'Đã hết thời gian chờ')+'</small></div>':'';
  const landInfo='<section class="map02-land-info" data-territory-id="'+esc(land.id)+'"><div class="map02-land-head"><b>'+(landView.owned?factoryHud('occupied','check','factory-combat-hud'):'')+esc(land.capital?'KINH ĐÔ':landView.owned?'LÃNH THỔ CỦA TA':'LÃNH THỔ NPC')+'</b><span>'+territoryCount(state)+'/'+territoryCapacity(state)+' đất</span></div>'+landStatusMarkup+landRecoveryInfo+landControls+'</section>';
  const emptyInfo=picked?'<article class="target-card map02-empty-info"><span class="target-kind">Ô '+picked.col+', '+picked.row+' · Cấp '+landView.level+'</span><div class="map02-terrain-title">'+(land.capital?'<img src="'+esc(mapAssetUrl(map02CityArt(MAP02_TILES)))+'" alt="">':pickedKind==='veld'?'<span class="map02-type-art empty map02-empty-preview"></span>':('<img src="'+esc(mapAssetUrl(MAP02_TILES.find(t=>t.role==='object-'+(pickedKind==='water'?'lake':pickedKind))?.path||'./assets/map02/object-flat.webp'))+'" alt="">'))+'<h2>'+esc(land.capital?state.profile.name:MAP02_KIND_NAMES[pickedKind]||land.name)+'</h2></div>'+landInfo+'</article>':'';
  const shrineArt=MAP02_TILES.find(t=>t.role==='object-wonderland')?.path;
  const shrineImage=n=>{const variants=['linh','dai','dao','dong'].map(k=>MAP02_TILES.find(t=>t.role==='object-elfland-'+k)).filter(Boolean);return variants.length?variants[n.legacySourceId%variants.length].path:shrineArt;};
  shrines.forEach(n=>addMarker('shrine:'+n.id,n,'<button class="map02-shrine map02-anchored map02-shrine-site'+(pickedSite?.id===n.id?' selected':'')+'" data-action="mapShrineSelect" data-node="'+esc(n.id)+'" data-source-id="'+n.legacySourceId+'" data-level="'+n.level+'" style="'+footprintStyle(n)+labelStyle(n)+'--shrine-color:'+(['#d6d1b9','#a5d4b1','#93b9ef','#cba3ea','#f0cf82','#f5b983','#ea8b9a','#f9ddad'][Math.max(0,Math.min(7,n.level-1))])+';left:'+n.mapX+'px;top:'+n.mapY+'px;--map-depth:'+Math.round(n.mapY)+'" title="'+esc(n.name+' · cấp '+n.level)+'"><span class="map02-node-foot"></span><img src="'+esc(mapAssetUrl(shrineImage(n)))+'" alt=""><i class="map02-node-level">'+n.level+'</i><small class="map-node-name">'+esc(n.name)+'</small></button>',pickedSite?.id===n.id));
  const mountainFloors=land.specialMountain?getMountainBattles(land.legacySourceId):[];
  const nextFloor=mountainFloors.find(n=>!pveLock(state,n,unlocked));
  const floorDone=mountainFloors.filter(n=>state.world.pveWins?.[n.id]).length;
  const shrineInfo=land.specialMountain?'<article class="target-card map02-shrine-card"><span class="target-kind">TIÊN SƠN · CẤP '+land.level+' · Ô '+land.mapCol+','+land.mapRow+'</span><div class="map02-terrain-title"><img src="'+esc(mapAssetUrl(shrineImage(land)))+'" alt=""><h2>'+esc(land.name)+'</h2></div><div class="map02-shrine-progress"><span>Tầng đã vượt</span><b>'+floorDone+' / '+mountainFloors.length+'</b><progress max="'+Math.max(1,mountainFloors.length)+'" value="'+floorDone+'"></progress></div><p class="map02-shrine-description">'+(nextFloor?'Tầng có thể khiêu chiến: '+esc(nextFloor.name):'Chưa có tầng đủ điều kiện hôm nay.')+'</p>'+button('mapShrineOpen','Vào Tiên Sơn',false,'button','data-source-id="'+land.legacySourceId+'"')+'</article>':'';
  const home={mapX:TERRITORY_HOME.x,mapY:TERRITORY_HOME.y};
  const routeTarget=activeMarch&&(territorySite(activeMarch.nodeId,state)||shrines.find(n=>getMountainBattles(n.legacySourceId).some(f=>f.id===activeMarch.nodeId)));
  const threat=state.world.territoryThreat,threatSite=threat&&territorySite(threat.nodeId,state);
  const threatBadge=threatSite?'<button class="map02-threat" data-action="mapLandFocus" data-node="'+esc(threatSite.id)+'">Quân địch tới '+esc(threatSite.name)+' · <span data-queue-time="'+threat.finishAt+'">'+formatDuration(Math.max(0,threat.finishAt-Date.now()))+'</span></button>':'';
  if(threatSite)addMarker('threat:'+threatSite.id,threatSite,'<button type="button" class="release-map-inbound" data-action="mapLandFocus" data-node="'+esc(threatSite.id)+'" style="left:'+threatSite.mapX+'px;top:'+threatSite.mapY+'px" title="'+esc('Quân địch đang tới '+threatSite.name)+'" aria-label="'+esc('Xem quân địch đang tới '+threatSite.name)+'"><span aria-hidden="true">!</span> <b>Quân địch</b></button>');
  const ownIds=new Set([...state.world.captures,...Object.entries(state.world.territory||{}).filter(([,r])=>r.owned).map(([id])=>id)]);
  [...ownIds].map(id=>territorySite(id,state)).filter(Boolean).forEach(n=>{
   const view=territoryView(state,n,Date.now()),count=Object.values(view.garrison||{}).reduce((a,b)=>a+Number(b||0),0);
   addMarker('owned:'+n.id,n,'<div class="map02-owned-cell" data-owned-cell="'+esc(n.id)+'" style="left:'+n.mapX+'px;top:'+n.mapY+'px" aria-hidden="true">'+(n.mapTerrain!=='city'&&!n.capital?map02StateArt(count?'garrison':'owned',mapAssetUrl):'')+(count?'<span class="map02-garrison-flag" title="Đồn trú '+fmt(count)+' quân"><i></i><b>'+fmt(count)+'</b></span>':'')+'</div>');
  });

  for(const [id,record] of Object.entries(state.world.territory||{})){if(!record.raidAt||record.owned)continue;const n=territorySite(id,state);if(!n)continue;const v=territoryView(state,n,state.lastTickAt);if(v.raidReadyAt<=state.lastTickAt&&v.stock>=v.stockMax)continue;
   addMarker('recovery:'+id,n,'<div class="map11-recovery-cell" data-recovery-cell="'+esc(id)+'" style="left:'+n.mapX+'px;top:'+n.mapY+'px;--recovery-opacity:'+Math.max(.15,Math.min(1,1-v.stock/Math.max(1,v.stockMax)))+'" aria-hidden="true">'+map02StateArt('recovery',mapAssetUrl)+'<span>'+(v.raidReadyAt>state.lastTickAt?'◷':'↗')+'</span></div>');}
  const grid=uiState.mapGrid!==true?'':'<svg class="map02-cell-grid" viewBox="0 0 '+MAP02_WORLD.width+' '+MAP02_WORLD.height+'" aria-hidden="true"><defs><pattern id="map02-diamond-grid" width="120" height="72" patternUnits="userSpaceOnUse"><path d="M 0 36 L 60 0 L 120 36 L 60 72 Z M 0 0 L 60 36 L 0 72 M 120 0 L 60 36 L 120 72" fill="none" stroke="#eadfbd" stroke-opacity=".28" stroke-width="1"/></pattern></defs><rect width="'+MAP02_WORLD.width+'" height="'+MAP02_WORLD.height+'" fill="url(#map02-diamond-grid)"/></svg>';
  const hover='<div class="map02-hover-cell" hidden aria-hidden="true"></div>';
  const capitalMarker='<button class="map02-home map02-anchored map02-city-site captured" data-city-tier="capital" data-city-allegiance="own" style="'+footprintStyle({id:'capital'})+labelStyle({id:'capital'})+'left:'+home.mapX+'px;top:'+home.mapY+'px;--map-depth:'+Math.round(home.mapY)+'" data-action="territoryHome" data-map-x="'+home.mapX+'" data-map-y="'+home.mapY+'" data-col="'+TERRITORY_HOME.col+'" data-row="'+TERRITORY_HOME.row+'" title="Thành chính · Ô '+TERRITORY_HOME.col+', '+TERRITORY_HOME.row+'"><span class="map02-node-foot" aria-hidden="true"></span><span class="map02-city-standard" aria-hidden="true"><i></i></span><img src="'+esc(mapAssetUrl(map02CityArt(MAP02_TILES)))+'" alt=""><small class="map-node-name">'+esc(state.profile.name)+' · Kinh đô</small><i class="map02-node-level">'+(state.levels.citadel||1)+'</i></button>';
  addMarker('capital',home,capitalMarker,!!pickedSite?.capital);
  uiState._mapMarkerEntries=markerEntries;
  // Each marker uses the actual weighted G03 path and current cell, including
  // return paths already stored in their real direction. No capital-only line.
  const route=g03Orders(state).map(q=>{
   const cells=q.route?.cells;if(!cells?.length)return '';
   const points=cells.map(([col,row])=>[col*120+(row&1?60:0)+60,row*36+36]),p=marchPosition(q,state.lastTickAt),dest=points.at(-1);if(!p)return '';
   const stacks=Object.entries(q.returnPayload?.remaining||q.troops||{}).filter(([,n])=>n>0).sort((a,b)=>b[1]-a[1]),lead=TROOPS.find(t=>t.id===stacks[0]?.[0]),art=lead?mapAssetUrl(battleTroopMaster(lead)):'',selected=q.armyId===state.queues.march?.armyId,color=selected?'#f0d390':q.phase==='RETURNING'?'#b5c7ed':'#9bd2ca',total=stacks.reduce((n,[,v])=>n+v,0),id=esc(q.armyId),moving=marchMoving(q),title=esc(g03ArmyName(q)+' · '+g03PhaseName(q)+' · '+fmt(total)+' quân'),target=esc(g03SiteName(state,q.phase==='RETURNING'?q.returnCityId:q.nodeId)),eta=moving?formatDuration(Math.max(0,q.finishAt-state.lastTickAt)):esc(g03PhaseName(q)),progress=marchPercent(q,state.lastTickAt),attrs='data-army-id="'+id+'" data-army-version="'+q.version+'"';
   const xs=points.map(v=>v[0]),ys=points.map(v=>v[1]),left=Math.min(...xs)-150,top=Math.min(...ys)-150,width=Math.max(...xs)-left+150,height=Math.max(...ys)-top+125;
   const ranks=art?Array.from({length:Math.min(3,total)},(_,i)=>'<image href="'+esc(art)+'" x="'+([-44,6,-26][i])+'" y="'+([-66,-66,-73][i])+'" width="'+(i===2?62:50)+'" height="'+(i===2?68:56)+'" preserveAspectRatio="xMidYMax meet"/>').join(''):'<circle r="10" fill="'+color+'"/>';
   return '<svg class="map02-route map13-route" data-g03-route="'+id+'" data-selected="'+selected+'" style="left:'+left+'px;top:'+top+'px;width:'+width+'px;height:'+height+'px;right:auto;bottom:auto" viewBox="'+[left,top,width,height].join(' ')+'"><path d="M '+points.map(v=>v.join(' ')).join(' L ')+'" stroke="'+color+'" stroke-width="'+(selected?3:2)+'" stroke-dasharray="9 8" fill="none"/><circle cx="'+dest[0]+'" cy="'+dest[1]+'" r="24" fill="none" stroke="'+color+'" stroke-width="3"/><g class="map13-destination" transform="translate('+dest.join(' ')+')" data-action="opsLocateTarget" '+attrs+' role="button" tabindex="0" aria-label="Về mục tiêu '+id+'"><title>'+target+'</title><rect x="-68" y="-108" width="136" height="29" rx="5" fill="#152d30" stroke="'+color+'"/><text x="0" y="-89" text-anchor="middle" font-size="14" fill="#fff0c8">'+(moving?'<tspan data-g03-eta="'+id+'">'+eta+'</tspan>':eta)+'</text></g><g class="map13-army-marker" data-g03-marker data-action="opsLocateArmy" '+attrs+' role="button" tabindex="0" aria-label="'+title+'" transform="translate('+p.x+' '+p.y+')"><title>'+title+' · Hình quân đại diện</title><ellipse rx="38" ry="15" fill="#172b2466" stroke="'+color+'"/>'+ranks+'<path data-march13-heading d="M 43 -6 L 57 0 43 6 Z" fill="'+color+'" stroke="#243b35" stroke-width="1" transform="rotate('+p.angle+')"/><rect x="-88" y="9" width="176" height="47" rx="5" fill="#152d30" stroke="'+color+'"/><text x="0" y="25" text-anchor="middle" font-size="14" font-weight="bold" fill="#fff0c8">'+esc(g03ArmyName(q))+' · '+fmt(total)+'</text><text x="0" y="42" text-anchor="middle" font-size="13" fill="#ffda8d">'+(moving?'<tspan data-g03-eta="'+id+'">'+eta+'</tspan>':eta)+'</text>'+(moving?'<rect x="-80" y="48" width="160" height="4" rx="2" fill="#50625b"/><rect x="-80" y="48" width="'+(progress*1.6)+'" height="4" rx="2" fill="'+color+'" data-march13-progress="'+id+'"/>':'')+'<rect data-march13-hit x="-88" y="9" width="176" height="47" fill="transparent"/></g></svg>';
  }).join('');
  const landTypes=[['veld','Đất trống','flat'],['flat','Đất hoang','flat'],['forest','Rừng rậm','forest'],['lake','Hồ nước','lake'],['mount','Mỏ đá','mount'],['hill','Mỏ đồng','hill'],['bog','Đầm lầy','bog'],['wonderland','Tiên Sơn','wonderland']].filter(([id])=>id!=='bog'||Object.values(state.world.territory||{}).some(r=>r.terrain==='bog'));
  const terrainPicker='<div class="map02-terrain-dock"><div class="map02-type-icons">'+landTypes.map(([id,name,art])=>'<button class="map02-type '+(uiState.mapLandKind===id?'active':'')+'" data-action="mapLandKind" data-kind="'+id+'" title="'+name+'"><span class="map02-type-art '+(id==='veld'?'empty':'')+'">'+(id==='veld'?'':('<img src="'+esc(mapAssetUrl(MAP02_TILES.find(t=>t.role==='object-'+art)?.path||'./assets/map02/object-flat.webp'))+'" alt="">'))+'</span><b>'+name+'</b></button>').join('')+'</div><div class="map02-level-search"><label for="map-land-level">Cấp</label><select id="map-land-level" class="input" data-map-land-level><option value="">Tất cả</option>'+Array.from({length:31},(_,n)=>'<option value="'+n+'" '+(uiState.mapLandLevel===String(n)?'selected':'')+'>'+n+'</option>').join('')+'</select>'+'<select class="input wc-land-filter" data-map-land-status aria-label="Trạng thái đất">'+[['all','Tất cả đất'],['capture','Có thể chiếm'],['raid','Có thể cướp'],['recovering','Đang hồi phục'],['owned','Đất của ta']].map(([id,label])=>'<option value="'+id+'" '+((uiState.mapLandStatus||'all')===id?'selected':'')+'>'+label+'</option>').join('')+'</select>'+button('mapFindLand','Tìm',false,'button small')+'</div></div>';
  // A geographic overview uses low-frequency terrain regions and actual river cells.
  const overviewPalette={flat:[139,155,100],veld:[166,170,118],forest:[67,109,75],hill:[149,120,80],mount:[143,139,120],lake:[93,137,147],water:[66,116,133],bog:[100,125,98],wonderland:[136,127,147],city:[151,142,108]};
  const pos=n=>[n.mapX/MAP02_WORLD.width*100,n.mapY/MAP02_WORLD.height*100];
  const overviewKey=map02TerrainKey(state,null),cachedOverview=mapOverviewCache.get(overviewKey);
  const river=cachedOverview?.river||[],terrainRegions=cachedOverview?.terrainRegions||[],ownership=[],relief=cachedOverview?.relief||[];
  // No synthetic river line in overview/minimap. Fixed water remains a semantic land cell in local view.
  for(const id of [...ownIds,'capital']){const n=territorySite(id,state);if(n){const [x,y]=pos(n);ownership.push('<path d="M '+x+' '+(y-.35)+' l .4 .35 -.4 -.35 -.4 -.35 Z" fill="#e8d988" stroke="#413c29" stroke-width=".08"/>');}}
  if(!cachedOverview)for(let ry=0;ry<12;ry++)for(let rx=0;rx<12;rx++){
   const sums=[0,0,0],kinds={};let count=0;
   for(let sy=0;sy<4;sy++)for(let sx=0;sx<4;sx++){const y=Math.min(511,Math.floor((ry+(sy+.5)/4)*512/12)),x=Math.min(511,Math.floor((rx+(sx+.5)/4)*512/12));
    const n=territoryAt(x,y,state),rgb=overviewPalette[n.mapTerrain]||overviewPalette.flat;
    if(n.mapTerrain==='water'||n.mapTerrain==='city'||n.mapTerrain==='wonderland')continue;
    rgb.forEach((v,i)=>sums[i]+=v);count++;if(['forest','mount','hill','lake','bog'].includes(n.mapTerrain))(kinds[n.mapTerrain]??=[]).push(n);
   }
   const fill='rgb('+sums.map(v=>Math.round(v/Math.max(1,count))).join(',')+')';
   terrainRegions.push('<ellipse cx="'+((rx+.5)*100/12)+'" cy="'+((ry+.5)*100/12)+'" rx="7.5" ry="7.5" fill="'+fill+'"/>');
   if((rx+ry)%3===0){const group=Object.entries(kinds).sort((a,b)=>b[1].length-a[1].length)[0];if(group?.[1]?.length){const n=group[1][Math.floor(group[1].length/2)];relief.push({kind:group[0],p:pos(n)});}}
  }
  if(!cachedOverview){mapOverviewCache.set(overviewKey,{river,terrainRegions,relief});while(mapOverviewCache.size>4)mapOverviewCache.delete(mapOverviewCache.keys().next().value);}
  // Smooth coastal outline extends outside the playable rectangle. All selectable cells stay inside.
  const coast='M -4 -1 Q 0 -5 9 -4 T 26 -4 T 43 -3 T 60 -4 T 78 -3 T 95 -4 Q 105 -4 104 5 T 104 25 T 103 45 T 105 65 T 104 85 Q 106 104 98 104 T 78 103 T 58 105 T 38 103 T 18 104 Q -4 106 -4 96 T -5 76 T -3 56 T -5 36 T -4 16 Z';
  const smoothRiver=river.filter((_,i)=>i%3===0||i===river.length-1);
  const point=p=>p.map(x=>x.toFixed(2)).join(' ');
  const riverPath=smoothRiver.length?'M '+point(smoothRiver[0])+smoothRiver.slice(1).map((p,i)=>{const prev=smoothRiver[i],mid=[(prev[0]+p[0])/2,(prev[1]+p[1])/2];return ' Q '+point(prev)+' '+point(mid);}).join('')+' L '+point(smoothRiver.at(-1)):'';
  const reliefKinds=['forest','mount','hill','lake','bog'];
  const reliefDefs=reliefKinds.map(k=>{const t=MAP02_TILES.find(t=>t.role==='object-'+k);return t?'<image id="map02-relief-'+k+'" href="'+esc(mapAssetUrl(t.path))+'" width="4.2" height="4.2" preserveAspectRatio="none"/>':'';}).join('');
  const reliefArt=relief.map(({kind,p})=>'<use href="#map02-relief-'+kind+'" x="'+(p[0]-2.1)+'" y="'+(p[1]-2.1)+'"/>').join('');
  const strategicBody=id=>'<defs><clipPath id="'+id+'-coast"><rect width="100" height="100" rx="1.2"/></clipPath><filter id="'+id+'-soft" x="-15%" y="-15%" width="130%" height="130%"><feGaussianBlur stdDeviation="3.2"/></filter></defs><rect width="100" height="100" fill="#778a70"/><g clip-path="url(#'+id+'-coast)" opacity=".32"><g filter="url(#'+id+'-soft)">'+terrainRegions.join('')+'</g></g><rect x=".35" y=".35" width="99.3" height="99.3" rx="1" fill="none" stroke="#c1bc9b" stroke-width=".45"/>'+ownership.join('');
  const primaryNodes=nodes.filter(n=>n.kind==='Danh thành'||n.isBoss);
  const markerArt=(n,r)=>{const [x,y]=pos(n),owned=ownIds.has(n.id);return '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+(owned?'#f3d987':n.specialMountain?'#d3b9e3':n.chapter>unlocked?'#877b65':'#d3b080')+'" stroke="#3e3a2d" stroke-width=".18"/>';};
  const shrineClusters=new Map();
  for(const n of shrines){const [x,y]=pos(n),key=Math.floor(x/6)+','+Math.floor(y/6),a=shrineClusters.get(key)||{x:0,y:0,n:0};a.x+=x;a.y+=y;a.n++;shrineClusters.set(key,a);}
  const clusterArt=[...shrineClusters.values()].map(a=>{const x=a.x/a.n,y=a.y/a.n,r=Math.min(.72,.24+Math.sqrt(a.n)*.08);return '<path class="map11-shrine-cluster" data-shrine-count="'+a.n+'" d="M '+x+' '+(y-r)+' l '+r+' '+r+' -'+r+' '+r+' -'+r+' -'+r+' Z" fill="#d9c8ee" stroke="#554967" stroke-width=".12"/>';}).join('');
  const regionLabels='';
  const [hx,hy]=pos({mapX:home.mapX,mapY:home.mapY}),focus=land||selected,[fx,fy]=pos(focus);
  const capitalSymbol='<path d="M '+hx+' '+(hy-1.6)+' l 1.5 .8 0 1.6 -3 0 0 -1.6 Z" fill="#f8e1a3" stroke="#413c29" stroke-width=".25"/>';
  const focusSymbol='<circle cx="'+fx+'" cy="'+fy+'" r="1.7" stroke="#fff0bd" stroke-width=".5" fill="none"/>';
  const threatSymbol=threatSite?(()=>{const [x,y]=pos(threatSite);return '<circle cx="'+x+'" cy="'+y+'" r="1.6" fill="#b54b3b" stroke="#ffe2a3" stroke-width=".4"/>';})():'';
  const mapLegend='<div class="map02-mini-legend"><span><i class="own"></i>Đất ta</span><span><i class="city"></i>Danh thành</span><span><i class="shrine"></i>Tiên Sơn</span>'+(threatSite?'<span><i class="threat"></i>Quân địch</span>':'')+'</div>';
  const strategy='<svg class="map02-strategy-layer" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">'+'<defs>'+reliefDefs+'</defs>'+strategicBody('map02-over')+'<g opacity=".46">'+reliefArt+'</g>'+primaryNodes.map(n=>markerArt(n,.39)).join('')+clusterArt+capitalSymbol+regionLabels+focusSymbol+threatSymbol+'</svg>';
  const minimap='<div class="map02-minimap" aria-label="Bản đồ nhỏ"><svg viewBox="0 0 100 100" preserveAspectRatio="none" data-map-minimap aria-label="Bấm để chuyển camera"><rect width="100" height="100" fill="#355d60"/>'+strategicBody('map02-mini')+primaryNodes.map(n=>markerArt(n,.32)).join('')+clusterArt+capitalSymbol+focusSymbol+threatSymbol+'<rect class="map02-mini-frame" x="0" y="0" width="20" height="20" fill="none" stroke="#fff3c5" stroke-width="1.25"/></svg>'+mapLegend+button('mapOverview','Toàn bản đồ',false,'button small','title="Xem toàn bộ 512 × 512 ô; bấm bản đồ nhỏ để trở về địa hình"')+'</div>';
  return `<div class="world-layout r3-world map02-r4 map11-strategic" data-map-tools="${uiState.mapToolsOpen?'open':'closed'}" data-world-pane="${uiState.worldPane==='target'?'target':'map'}" data-inspector="${uiState.mapInspector===false?'closed':'open'}"><nav class="r3-mobile-map-tabs"><button data-world-pane-choice="map">Địa đồ</button><button data-world-pane-choice="target">Mục tiêu</button></nav><section class="panel world-screen-panel"><div class="panel-body"><div class="world-map-toolbar"><div class="map02-map-title"><b>Thiên hạ</b><small data-map-coord title="Ô tại tâm camera">Tâm: ${land.mapCol}, ${land.mapRow}</small><small data-map-selected-coord title="Ô đang chọn">Chọn: ${land.mapCol}, ${land.mapRow}</small></div><div id="map11-search-drawer" class="map11-search-drawer" aria-label="Tìm mục tiêu"><div class="map11-search-row" aria-label="Tìm địa điểm"><select id="world-chapter" class="input" data-change="chapter" aria-label="Đi vùng">${chapterNames.map((name,i)=>`<option value="${i+1}" ${selected.chapter===i+1?'selected':''} ${i+1>unlocked?'disabled':''}>${name}${i+1>unlocked?' · chưa mở':''}</option>`).join('')}</select><select class="input" data-map-filter aria-label="Loại mục tiêu">${[['all','Tất cả'],['Danh thành','Danh thành'],['Dã địa','Dã địa'],['Tiên sơn','Tiên Sơn'],['Boss chiến dịch','Boss']].map(([id,name])=>`<option value="${id}" ${filter===id?'selected':''}>${name}</option>`).join('')}</select><select class="input" data-map-search aria-label="Tìm mục tiêu"><option value="">Tìm địa điểm…</option>${choices.map(n=>`<option value="${n.id}">${esc(n.name)} · ${n.mapCol},${n.mapRow}${n.chapter>unlocked?' · chưa mở':''}</option>`).join('')}</select></div><div class="map11-coordinates"><label for="map11-col">Tọa độ</label><input id="map11-col" class="input" type="number" min="0" max="511" placeholder="X" aria-label="Cột X"><input id="map11-row" class="input" type="number" min="0" max="511" placeholder="Y" aria-label="Hàng Y">${button('mapGoCoordinate','Đến ô',false,'button ghost small')}</div><div id="map11-terrain-tools" class="ux169-world-tools" aria-label="Tìm địa hình">${terrainPicker}</div></div><div class="world-zoom-controls"> ${button('mapToolsToggle',uiState.mapToolsOpen?'Đóng tìm kiếm':'Tìm mục tiêu',false,'button small','aria-expanded="'+Boolean(uiState.mapToolsOpen)+'" aria-controls="map11-search-drawer"')}${button('territoryHome','Kinh đô',false,'button ghost small','aria-label="Về kinh đô"')}${button('mapManageLand','Lãnh thổ '+territoryCount(state)+'/'+territoryCapacity(state),false,'button ghost small')}${button('worldFocusArmy','Đạo quân '+g03Orders(state).length+'/'+g03Slots(state),false,'button ghost small','aria-expanded="'+Boolean(uiState.g03Open)+'"')}${button('mapZoomOut','−',false,'button ghost small','aria-label="Thu nhỏ bản đồ"')}${button('mapZoomIn','+',false,'button ghost small','aria-label="Phóng to bản đồ"')}${uiState.mapInspector===false?button('mapOpen','Mục tiêu',false,'button ghost small map02-open-inspector','aria-label="Mở thông tin mục tiêu"'):''}<details class="map11-extras"><summary>Khác</summary><div>${button('mapGrid',uiState.mapGrid!==true?'Lưới / cấp':'Ẩn lưới / cấp',false,'button ghost small','aria-label="Bật tắt lưới ô đất"')}${button('mapManageSociety','Quân tình',false,'button ghost small')}${button('mapReset','Về mục tiêu',false,'button ghost small')}${button('worldFocus','Mở rộng',false,'button ghost small')}</div></details></div></div><div class="mil-focus-dock" aria-label="Điều khiển toàn cảnh">${button('worldFocusExit','Thoát',false,'button small','title="Thoát chế độ toàn cảnh"')}${button('worldFocusTools','Tìm / lọc',false,'button ghost small','title="Mở tìm kiếm địa hình và mục tiêu"')}${button('worldFocusArmy','Quân '+g03Orders(state).length+'/'+g03Slots(state),false,'button ghost small')}${button('worldFocusNav','Danh mục',false,'button ghost small')}${button('worldFocusHome','Về thành',false,'button ghost small')}</div><div class="world-map" data-world-map><div class="world-map-content ${MAP02_TILES.length?'map02-active':''}" data-show-levels="${uiState.mapGrid===true?'yes':'no'}" style="width:${MAP02_WORLD.width}px;height:${MAP02_WORLD.height}px">${strategy}${grid}${route}<div class="map02-markers" style="display:contents"></div>${marker}${hover}</div>${minimap}${threatBadge}${marchMonitor(state)}<div class="world-map-pan-hint map11-camera-hint"><span data-map-hover>Kéo để di chuyển · cuộn để thu phóng</span><b data-map-zoom aria-label="Mức thu phóng"></b></div></div></div></section><aside class="map-side${cityDestination?' map11-city-destination':''}"><div class="map02-inspector-heading">${cityDestination?'Quan sát danh thành':'Mục tiêu'}</div><button class="map02-inspector-close" data-action="mapClose" aria-label="Đóng thông tin">×</button>${land.specialMountain?shrineInfo:picked?emptyInfo:target}${occupationControls}${!picked&&!land.isBoss?landInfo:''}${regionLocked&&!picked?'<div class="map02-locked-note">Vùng chưa mở · xem địa hình, chưa thể xuất chinh.</div>':''}${activeMarch?'<div class="map02-march-mini queue-card"><b>'+(activeMarch.phase==='OCCUPYING'?'Chiếm đóng':activeMarch.phase==='RETURNING'?'Hồi quân':'Đang hành quân')+'</b><span>'+esc(activeMarchNode?.name||activeMarch.nodeId)+'</span></div>':''}</aside></div>`;

}

function buzhouSourceReferencePanel(currentFloor) {
  const cards=LEGACY_BUZHOU_FLOORS.map(floor=>{
    const formations=LEGACY_BUZHOU_FORMATIONS.filter(row=>floor.formationRowIndexes.includes(row.sourceRowIndex));
    const rewards=LEGACY_BUZHOU_REWARDS.filter(row=>floor.rewardRowIndexes.includes(row.sourceRowIndex));
    const rules=LEGACY_BUZHOU_EQUIPMENT_RULES.filter(row=>floor.equipmentRuleRowIndexes.includes(row.sourceRowIndex));
    const levelRange=floor.generalMinLevel||floor.generalMaxLevel?`Cấp tướng ${fmt(floor.generalMinLevel)}–${fmt(floor.generalMaxLevel)} · ${fmt(floor.generalMinNum)}–${fmt(floor.generalMaxNum)} tướng · thống lĩnh ${fmt(floor.generalLeadPopulation)} quân`:'Danh sách đội hình cố định; bảng không ghi cấp tướng hoặc số tướng tổng.';
    const roster=formations.length
      ?`<ul class="buzhou-source-roster">${formations.map(row=>{const troop=TROOPS.find(unit=>String(unit.mobileSourceId||'')===String(row.LeadSoldierID));return `<li><b>${esc(row.GeneralName)}</b> · ${esc(troop?.name||`Binh chủng ID ${row.LeadSoldierID}`)} × ${fmt(row.LeadSoldierNum)}</li>`;}).join('')}</ul>`
      :'<p class="tiny muted">Nguồn chỉ công bố khoảng cấp, số tướng và mức thống lĩnh; không có danh sách tên cố định cho tầng này.</p>';
    const rewardIds=rewards.map(row=>row.goodsId).join(' · ');
    const equipmentText=rules.map(row=>{
      const rolls=Array.from({length:10},(_,i)=>row[`RdmInfo${i+1}`]).filter(Boolean).join(' · ');
      return `class ${row.CfgClass} · ${row.OpenMinNum}–${row.OpenMaxNum} món · base ${row.RandBaseNum} · ${esc(rolls||'UNKNOWN')}`;
    }).join('<br>');
    const active=floor.floorId===currentFloor?' · cửa kế tiếp':'';
    return `<details class="source-provenance buzhou-source-floor" ${floor.floorId===currentFloor?'open':''}><summary>Tầng ${floor.floorId} · ${formations.length?`${formations.length} danh tướng cố định`:'đội hình theo khoảng nguồn'}${active}</summary><div><p>${esc(levelRange)}</p><small>Tên tầng gốc: ${esc(floor.name)} · mô tả: ${esc(floor.description)} · ${floor.isFight?'IsFight=1':'IsFight=0'} · VERIFIED_LEGACY</small>${roster}<small>Goods ID nguồn: ${esc(rewardIds||'UNKNOWN')} · cấu hình trang bị: ${rules.length} dòng, quy tắc RdmInfo chưa giải nghĩa và chưa áp dụng.</small><details class="source-provenance buzhou-raw-rules"><summary>Quy tắc trang bị nguyên trạng</summary><small>${equipmentText||'Không có hàng nguồn.'}</small></details></div></details>`;
  }).join('');
  return `<section class="panel"><div class="panel-title">Bất Chu Sơn · cấu hình NPC legacy <small>${LEGACY_BUZHOU_SOURCE.floorCount} tầng · ${LEGACY_BUZHOU_SOURCE.formationCount} đội hình cố định ở tầng ${LEGACY_BUZHOU_SOURCE.formationFloorIds.join(', ')} · snapshot ${esc(LEGACY_BUZHOU_SOURCE.sourceCommit.slice(0,10))}</small></div><div class="panel-body"><div class="hint">Roster cố định được dùng trong combat nơi nguồn cung cấp; tầng chỉ có dải cấp/quân dùng đội hình SIMULATED theo dải. Các dòng trang bị và Goods ID bên dưới là tham chiếu. Phần thưởng đang theo adapter runtime; quy tắc RdmInfo chưa được xem là xác suất đã xác minh.</div>${cards}</div></section>`;
}

function elflandSourceReferencePanel(uiState={}) {
  const locations=[...LEGACY_ELFLAND_LOCATIONS].sort((a,b)=>Number(a.ElflandID)-Number(b.ElflandID));
  const requestedId=Number(uiState.elflandSourceID);
  const location=locations.find(row=>Number(row.ElflandID)===requestedId)||locations[0];
  const floorRows=(location?.floorRowIndexes||[]).map(index=>LEGACY_ELFLAND_FLOORS[index-1]).filter(Boolean);
  const floorCards=floorRows.map(floor=>{
    const roster=(floor.formationRowIndexes||[]).map(index=>LEGACY_ELFLAND_FORMATIONS[index-1]).filter(Boolean);
    const bounds=`${fmt(floor.GeneralMinLevel)}–${fmt(floor.GeneralMaxLevel)} cấp · thống lĩnh ${fmt(floor.GeneralLeadPopulation)} · ${fmt(floor.GeneralMinNum)}–${fmt(floor.GeneralMaxNum)} tướng`;
    const rosterMarkup=roster.length
      ?`<ul class="buzhou-source-roster">${roster.map(row=>`<li><b>${esc(row.GeneralName)}</b> · ID binh chủng legacy ${esc(row.LeadSoldierID)} × ${fmt(row.LeadSoldierNum)}</li>`).join('')}</ul>`
      :'<p class="tiny muted">Không có hàng đội hình cố định; dùng khoảng tướng trong cấu hình tầng.</p>';
    return `<details class="source-provenance elfland-source-floor"><summary>Tầng ${fmt(floor.FloorID)} · ${roster.length?`${fmt(roster.length)} đội NPC cố định`:'đội NPC theo khoảng'} · ${esc(bounds)}</summary><div><small>${esc(floor.FloorName||'')} · ${floor.IsFight?'IsFight=1':'IsFight=0'} · source row ${floor.sourceRowIndex}</small>${floor.FloorDescribe?`<p>${esc(floor.FloorDescribe)}</p>`:''}${rosterMarkup}</div></details>`;
  }).join('');
  const optionRows=locations.map(row=>`<option value="${row.ElflandID}" ${Number(row.ElflandID)===Number(location?.ElflandID)?'selected':''}>${row.ElflandID} · ${esc(row.ElflandName)} · ${fmt(row.FloorNum)} tầng</option>`).join('');
  const summary=`${fmt(LEGACY_ELFLAND_SOURCE.locationCount)} địa điểm · ${fmt(LEGACY_ELFLAND_SOURCE.floorCount)} tầng · ${fmt(LEGACY_ELFLAND_SOURCE.formationCount)} đội NPC · ${fmt(LEGACY_ELFLAND_SOURCE.rewardRuleCount)} dòng cấu hình loot`;
  return `<section class="panel"><div class="panel-title">Tiên Sơn · dữ liệu NPC legacy <small>${summary} · snapshot ${esc(LEGACY_ELFLAND_SOURCE.sourceCommit.slice(0,10))}</small></div><div class="panel-body"><div class="hint">Tên, tầng và roster giữ provenance VERIFIED_LEGACY. Roster cố định và dải nguồn đã nối vào combat; dải thiếu formation dùng đội SIMULATED. 1.093 loot rules đi qua interval adapter SIMULATED, không khẳng định xác suất Mobile/legacy.</div><div class="field" style="max-width:620px;margin:10px 0"><label for="${nativePreview?"elfland-reference-select":"elfland-source-select"}">Tra cứu địa điểm nguồn</label><select id="${nativePreview?"elfland-reference-select":"elfland-source-select"}" class="input" data-change="elflandSource">${optionRows}</select></div><p><b>${esc(location?.ElflandName||'')}</b> · ID ${esc(location?.ElflandID)} · cấp nguồn ${fmt(location?.ElflandLevel)} · ${fmt(location?.FloorNum)} tầng</p><p class="tiny muted">${esc(location?.ElflandDescribe||'')}. Vị trí nguồn ${esc(location?.PosX)}, ${esc(location?.PosY)} · loại ${esc(location?.ElflandType||'UNKNOWN')} · ${floorRows.length} hàng tầng liên kết.</p><details class="source-provenance"><summary>So sánh snapshot Tiên Sơn</summary><small>Danh điểm: cùng 624 ID và tên/mô tả/tọa độ không đổi; 94 cấp và 93 số tầng khác nhau. Tầng: 8.992 so với 8.248; 744 chỉ có ở snapshot chính, 665 tên và 188 mô tả tầng khác. Đội NPC: ${fmt(LEGACY_ELFLAND_SOURCE.versionComparison.formations.exactSharedRows)} hàng trùng toàn bộ, ${fmt(LEGACY_ELFLAND_SOURCE.versionComparison.formations.primaryOnlyRows)} chỉ ở snapshot chính, ${fmt(LEGACY_ELFLAND_SOURCE.versionComparison.formations.comparisonOnlyRows)} chỉ ở snapshot _45. Không trộn phiên bản hoặc suy diễn parity.</small></details>${floorCards}</div></section>`;
}

function pveMarchPanel(state, uiState) {
  const locations = LEGACY_ELFLAND_LOCATIONS;
  const selected = locations.find(row => row.ElflandID === uiState.elflandSourceID) || suggestFarmMountain(state,unlockedChapter(state))?.location || locations[0];
  const locationsHtml = locations.map(row =>
    `<option value="${row.ElflandID}" ${row === selected ? 'selected' : ''}>${esc(row.ElflandName)} · cấp ${row.ElflandLevel}</option>`
  ).join('');
  const army = TROOPS.filter(row => state.army[row.id] > 0);
  const troopOptions = army.map(row => `<option value="${row.id}">${esc(row.name)} · ${fmt(state.army[row.id])}</option>`).join('');
  const supportRows=army.map(row=>`<label class="march-support-row"><span>${esc(row.name)} · có ${fmt(state.army[row.id])}</span><input class="input" type="number" min="0" max="${state.army[row.id]}" value="0" data-pve-support="${esc(row.id)}" aria-label="Số ${esc(row.name)} hỗ trợ"></label>`).join('');
  const limit = Math.min(state.army[army[0]?.id]||0,marchTroopCapacity(state,army[0]?.id));
  const chapter = unlockedChapter(state);
  const deployed=state.heroes.filter(h=>h.assigned&&h.combatVitality!==0).slice(0,deploymentCapacity(state)).map(h=>h.id);
  const cards = nodes => nodes.map(node => {
    const lock = pveDispatchLock(state, node, chapter);
    const units = node.enemy.formation.reduce((sum, row) => sum + row.count, 0);
    const loot=g01LootPreview(state,node,deployed),lootText=loot?'<small>Thưởng G01 · cấp dự kiến '+loot.level+' · '+(loot.kind==='buzhou'?'chỉ nhận khi vượt cả cửa':loot.pendingFull?'đang đầy kho thưởng bảo lưu':loot.alreadyToday?'đã xét loot hôm nay':loot.remaining===0?'hết lượt loot hôm nay':(loot.first?'lần đầu: ':'đánh lại: ')+loot.category[0]+'% trang bị · '+loot.category[1]+'% pháp bảo · '+loot.category[2]+'% nguyên liệu')+'</small>':'';
    const endgameText=loot?.endgameRoute?'<small>Đánh lại · đồ '+loot.endgameRoute.min+'–'+loot.endgameRoute.max+' · '+(loot.endgameBand?'đủ điều kiện đến cấp '+loot.endgameBand.max:!loot.endgameRoute.priorClear?'thắng Boss lần đầu':loot.endgameRoute.wins<loot.endgameRoute.requiredWins?'đã thắng '+loot.endgameRoute.wins+'/'+loot.endgameRoute.requiredWins+' Boss':'cần tướng tham chiến cấp '+loot.endgameRoute.min)+'</small>':'';
    const focusText=loot?.focus?'<small>Ưu tiên '+esc(loot.focus.slot)+' · '+esc(loot.focus.stat)+' nếu phù hợp</small>':'';
    const assault=pveAssaultProgress(state,node,limit),assaultText=assault?`<small>Đội hình nguồn ${fmt(assault.total)} · đã phá ${fmt(assault.cleared)} · còn ${fmt(assault.remaining)} · số lượt tùy đội quân</small>`:'';
    return `<article class="inventory-item">${advancedBossArt(node.id)}<b>${esc(node.name)}</b><small>Cấp ${node.level} · ${fmt(units)} quân</small>${node.bossLoadout?.localGrowthLevels?`<small>Tăng trưởng NPC +${node.bossLoadout.localGrowthLevels} cấp · cân bằng nội bộ</small>`:''}${assaultText}${lootText}${focusText}${endgameText}
      ${button('pveMarch', lock || (node.id.startsWith('elfland:')&&state.world.pveWins?.[node.id]?'Đánh lại':'Xuất chinh'), !!lock || g03Orders(state).length>=g03Slots(state)||g03Target(state,node.id), 'button small', `data-node="${esc(node.id)}"`)}</article>`;
  }).join('');
  const shrineVariants=['linh','dai','dao','dong'].map(k=>MAP02_TILES.find(t=>t.role==='object-elfland-'+k)).filter(Boolean), shrineTile=shrineVariants.length?shrineVariants[Number(selected.ElflandID)%shrineVariants.length]:MAP02_TILES.find(t=>t.role==='object-wonderland');
  const shrinePortrait=shrineTile?'<img class="map11-shrine-portrait" src="'+esc(mapAssetUrl(shrineTile.path))+'" alt="">':'';
  const rows=farmMountainRows(state,selected.ElflandID,chapter,deployed),budget=g01RewardBudget(state),mode=uiState.farmMountainFilter||(uiState.mountainReadyOnly?'ready':'all'),shown=filterFarmMountains(rows,mode),ready=filterFarmMountains(rows,'ready'),eligible=filterFarmMountains(rows,'loot');
  const filters=[['all','Tất cả',rows.length],['ready','Có thể đánh',ready.length],['loot','Săn đồ',eligible.length],['repeat','Farm lại',filterFarmMountains(rows,'repeat').length],['next','Tầng mới',filterFarmMountains(rows,'next').length]];
  const filterButtons=filters.map(([key,label,count])=>button('mountainFilter',label+' · '+count,false,'button small '+(mode===key?'':'ghost'),'data-farm-filter="'+key+'"'+(key==='all'?' data-ready="false"':key==='ready'?' data-ready="true"':'')+' aria-pressed="'+(mode===key)+'"')).join('');
  const floorCards=shown.map(r=>{
   const n=r.node,floor=Number(n.id.split(':').at(-1)),units=n.enemy.formation.reduce((a,b)=>a+b.count,0),status=r.lock?'Khóa':r.busy?'Có quân lệnh':r.full?'Hết đạo quân':r.cleared?'Đã vượt':'Tầng mới';
   const info=farmLootLabel(r).replace(/G01/g,'thưởng').replace('báo giá loot','dữ liệu thưởng'),action=r.busy?button('g03Select','Xem quân lệnh',false,'button ghost small','data-army-id="'+esc(r.busy.armyId)+'"'):button('pveMarch',r.lock?'Khóa':r.full?'Đủ quân lệnh':r.cleared?'Đánh lại':'Xuất chinh',!r.ready,'button small','data-node="'+esc(n.id)+'" title="'+esc(r.lock||info)+'"');
   const lead=n.enemy.formation.slice().sort((a,b)=>b.count-a.count)[0], troop=lead&&(PVE_TROOPS.find(t=>t.id===lead.unitId)||TROOPS.find(t=>t.id===lead.unitId)), sourceId=String(lead?.unitId||'').replace(/^legacy-npc-(?:r5-)?/,'');
   const matched=TROOPS.find(t=>t.id===lead?.unitId||String(t.mobileSourceId)===sourceId), troopArt=matched?battleTroopMaster(matched):null;
   const enemyName=troop?.name||matched?.name||'Quân địch',enemyTip=enemyName+' · '+fmt(lead?.count||0)+' quân chủ lực · tổng '+fmt(units)+' quân';
   const floorVisual='<div class="ts27-enemy" title="'+esc(enemyTip)+'">'+(troopArt?'<img src="'+esc(mapAssetUrl(troopArt))+'" alt="Hình đại diện binh chủng">':farmIcon('unit'))+'<div><strong>'+esc(enemyName)+'</strong><small>Cấp '+fmt(n.level)+' · '+esc(status)+'</small></div></div>';
   return '<article class="inventory-item farm-floor-card ts27-floor-row" data-floor-state="'+(r.lock?'locked':r.busy?'busy':r.full?'full':r.cleared?'cleared':'new')+'" data-farm-node="'+esc(n.id)+'" data-farm-ready="'+r.ready+'" data-farm-loot="'+r.eligible+'"><div class="farm-floor-number" title="Tầng '+fmt(floor)+'"><b>'+fmt(floor)+'</b><small>Tầng</small></div>'+floorVisual+'<span class="ts27-enemy-count" title="Tổng quân phòng thủ">'+farmIcon('unit')+'<b>'+fmt(units)+'</b></span><small class="farm-floor-loot" data-eligible="'+r.eligible+'" title="'+esc((r.lock||info)+(r.loot?' · Cấp thưởng dự kiến '+r.loot.level:''))+'">'+esc(r.lock||info)+'</small>'+action+'</article>';
  }).join('');
  const last=state.reports.find(r=>r.targetKind==='Tiên Sơn'),lastId=last?.targetNodeId||last?.localLoot?.nodeId,lastNode=lastId?getPveEncounter(lastId):null,lastCan=lastNode&&!pveDispatchLock(state,lastNode,chapter)&&!g03Target(state,lastNode.id)&&g03Orders(state).length<g03Slots(state);
  const recent=last?'<details class="farm-mountain-last"><summary>Trận Tiên Sơn gần nhất · '+esc(last.target)+'</summary>'+farmReportCard(last)+(last.victory===false?'<small>Trận trước chưa thắng. Củng cố quân và thần tiên trước khi xuất chinh.</small>':'')+(lastNode?button('pveMarch','Đánh lại mục tiêu này',!lastCan,'button small','data-node="'+esc(lastNode.id)+'"'):'')+'</details>':'';
  const clearedCount=rows.filter(r=>r.cleared).length;
  const heading='<header class="wc-mountain-navigation farm-mountain-heading ts26-heading ux28-identity">'+shrinePortrait+'<div class="ux28-identity-copy"><b title="'+esc(selected.ElflandName)+'">'+esc(selected.ElflandName)+'</b><small>Cấp '+fmt(selected.ElflandLevel)+' · '+clearedCount+'/'+rows.length+' tầng</small><progress class="map11-shrine-progress" max="'+Math.max(1,rows.length)+'" value="'+clearedCount+'" aria-label="Tiến độ vượt tầng" title="'+clearedCount+'/'+rows.length+' tầng đã vượt"></progress></div></header>';
  const objective=newPlayerGuide(state).objective,route=objective?.event==='mountainFloorWon'?mountainQuestTarget(state,objective.minTargetLevel||1,chapter):null;
  const treatment=treatmentSummary(state),woundRisk=!treatment.capacity&&(last?.victory===false||treatment.waiting>0);
  const questRoute=route?'<div class="hint"><b>Chính tuyến · '+esc(route.node.name)+'</b><small> '+route.remainingFloors+' tầng cần vượt · tối đa '+fmt(route.peakHeads)+' quân phòng thủ trên tuyến. Không phải dự báo thắng.</small>'+questGo(objective)+'</div>':'';
  const recoveryHint=woundRisk?'<div class="hint"><b>Chưa có Hồi Xuân Đường</b><small> Thương binh ngoài sức chứa có thể tử trận sau 24 giờ.</small>'+questGo({kind:'building',id:'clinic'})+'</div>':'';
  const mapActions='<div class="ts26-map-actions">'+button('mountainBack',uiState.elflandFromWorld?'Về vị trí':'Bản đồ',false,'button ghost small')+'</div>';
  const locationPicker='<div class="ts26-location ux28-toolbar"><div class="field-row farm-location-select"><label for="elfland-source-select" class="compact06-sr-only">Chọn Tiên Sơn</label><select id="elfland-source-select" class="input" data-change="elflandSource">'+locationsHtml+'</select></div>'+button('mountainSuggest','Tìm nơi đã mở',false,'button ghost small')+'</div>';
  const dailyBudget=farmBudget(state);
  const metrics='<div class="farm-mountain-metrics ts26-budget ux28-inline-stats">'+farmMetric('pve','Lượt đánh',dailyBudget.ordinary+'/12','data-amd-budget="'+dailyBudget.ordinary+'" title="Lượt đánh thường còn lại"')+farmMetric('inventory','Săn đồ',budget.mountain+'/6','data-farm-g01-budget="'+budget.mountain+'" title="Lượt xét thưởng còn lại"')+farmMetric('pve','Reset','+'+dailyBudget.extra,'title="Lượt đánh bổ sung từ reset"')+farmMetric('army','Đạo quân',g03Orders(state).length+'/'+g03Slots(state),'title="Đạo quân đang thực hiện / sức chứa"')+'</div>';
  const manual='<section class="ts26-manual"><div class="ux28-toolbar ts28-floor-toolbar"><div class="wc-mountain-filter farm-mountain-filters">'+filterButtons+'</div><small class="ts28-ready" title="Số tầng có thể xuất chinh">'+ready.length+' tầng sẵn sàng</small></div><div class="inventory-grid farm-floor-grid" data-farm-filter-mode="'+esc(mode)+'">'+(floorCards||'<div class="empty-state farm-empty-wide">Không có tầng phù hợp. Chọn Tất cả hoặc Tìm nơi đã mở.</div>')+'</div><small class="ts26-loot-note">Lượt săn đồ là lượt xét thưởng, không bảo đảm rơi đồ.</small></section>';
  const dashboard=mountainFarmDashboard(state,uiState),autoPanel=mountainAutoPanel(state,uiState,selected.ElflandID),hasMountainOrders=g03Orders(state).some(q=>q.nodeId?.startsWith('elfland:'));
  const control='<aside class="ts26-control'+(uiState.amd?.running||hasMountainOrders?' ts26-running':'')+'"><div class="ts26-section-head"><div><b>Auto Tiên Sơn</b><small>'+(uiState.amd?.running?'Đang hoạt động':hasMountainOrders?'Đang có quân lệnh':'Chọn đội và thiết lập')+'</small></div></div>'+autoPanel+dashboard+recent+'</aside>';
  return panel('Chinh phạt', '<section class="ts26-workspace ux28-workspace"><div class="ux28-toolbar ts28-topline">'+heading+metrics+mapActions+'</div>'+locationPicker+questRoute+recoveryHint+'<div class="ts26-columns">'+manual+control+'</div></section>'+
    (nativePreview?(()=>{const rows=getEndgameBattles(),groups=[['strongpoint','Cứ điểm',rows.filter(n=>n.id.startsWith('strongpoint:'))],['advanced','Đại trận',rows.filter(n=>n.id.startsWith('advanced:'))],['other','Bất Chu Sơn và các Boss khác',rows.filter(n=>!n.id.startsWith('strongpoint:')&&!n.id.startsWith('advanced:'))]];return groups.filter(([, ,r])=>r.length).map(([key,label,r])=>'<details class="native-endgame-group" data-endgame-group="'+key+'"><summary>'+esc(label)+' · '+r.length+'</summary><div class="inventory-grid">'+cards(r)+'</div></details>').join('')})():`<details><summary>Thành trì NPC và các khu Boss</summary><div class="inventory-grid">${cards(getEndgameBattles())}</div></details>`));
}

// G01 local loot and existing D07/market/equipment actions remain separate.
function g01PendingPanel(state){
 const rows=g01PendingRewards(state);
 return rows.length?panel('Chiến lợi phẩm bảo lưu · '+rows.length,rows.map(r=>{
  const due=r.endlessBaseDelivered?[]:r.items,bonus=r.endlessTier&&r.endlessRemaining?r.endlessBonus:null;
  const fits=bagFits(state,due.flatMap(x=>Array(x.qty).fill(x.itemId)))&&(!bonus||due.length>0||bagFits(state,[bonus.itemId]));
  const tip=r.endlessTier?'Thưởng vô hạn nhận từng lô tối đa 64 nguyên liệu; số dư không mất.':fits?'Nhận toàn bộ vật phẩm của chiến báo này vào túi. Vật phẩm khóa bán vẫn giữ trạng thái khóa.':'Túi chưa đủ chỗ cho toàn bộ chiến lợi phẩm. Giải phóng chỗ trong túi rồi nhận lại; thưởng vẫn được bảo lưu.';
  return '<div class="setting-row inv09-pending-row"><span><b>'+esc(state.reports.find(x=>x.combatBattleId===r.battleId)?.target||'Chiến lợi phẩm PvE')+'</b> '+due.map(x=>{const i=ITEMS.find(row=>row.id===x.itemId);return rewardChip(i,x.qty,x.bound)}).join('')+(bonus?rewardChip(ITEMS.find(row=>row.id===bonus.itemId),r.endlessRemaining,false):'')+'</span><span class="gvs-claim-tip" tabindex="0" data-native-tip="'+esc(tip)+'"><small class="inv09-pending-status">'+esc(fits?'Đủ chỗ trong túi':'Túi chưa đủ chỗ · vẫn bảo lưu')+'</small>'+button('claimG01Reward','Nhận vào túi',!fits,'button small','data-battle-id="'+esc(r.battleId)+'"')+'</span></div>';
 }).join(''),'g01-reward-route'):'';
}
function g01RewardPanel(state,now,view){
 const vouchers=state.gameplay.questVouchers||0;
 const balance='<p><b>'+fmt(vouchers)+' thẻ nhiệm vụ · '+fmt(state.d08Runtime?.xu||0)+' Xu</b></p>';
 const buttons='<div class="field-row">'+(view==='quests'?'':button('view-quests','Nhiệm vụ',false,'button small'))+(view==='market'?'':button('view-market','Đổi vật phẩm',false,'button small'))+button('view-heroes','Thần tiên',false,'button small')+'</div>';
 const budget=g01RewardBudget(state,now);
 const source=view==='pve'?'<div class="ch17-endgame-summary">'+farmMetric('world','Tiên Sơn · lượt xét',budget.mountain+'/6')+farmMetric('pve','Boss · lượt xét',budget.boss+'/2')+farmMetric('inventory','Kho thưởng',budget.pending.ordinary+'/100')+'</div><small>Lượt làm mới lúc 07:00 giờ Việt Nam (00:00 UTC). Đồ săn khóa bán; Bất Chu chỉ thưởng khi vượt cả cửa. Không bảo đảm rơi đồ.</small>':'<p class="tiny">Lượt săn đồ còn lại: Tiên Sơn '+budget.mountain+'/6 · Boss '+budget.boss+'/2. Làm mới lúc 07:00 giờ Việt Nam. Đồ săn khóa bán; Bất Chu chỉ thưởng khi vượt cả cửa.</p>'+(budget.pending.ordinary>=100?'<p class="hint">Kho thưởng bảo lưu đầy; nhận bớt trước khi săn tiếp. Chiến đấu và tiến trình vẫn hoạt động.</p>':'');
 let next='';
 const hero=state.heroes.find(h=>h.id==='hero-01')||state.heroes.find(h=>h.assigned)||state.heroes[0];
 const q=quoteEarnedItem(state,'7501',now);
 if(state.levels.citadel<3)next='<p>Hoàn thành nhập môn, nâng Tử Vi Thành cấp 3 để nhận viện trợ xây chợ.</p>';
 else if(hero?.equipment?.mount)next='<p>Thần tiên đã có thú cưỡi. Tìm trang bị, nguyên liệu và pháp bảo phù hợp trong các báo giá hiện hành; xem điều kiện trước khi đổi.</p>';
 else if(q&&hero){
  const item=q.item,owned=state.items.includes(item.id),heroName=HEROES.find(h=>h.id===hero.id)?.name||hero.id;
  const task=D07_CHAPTERS[1].tasks.find(t=>t.id==='d07-c2-q1'),taskQuote=d07TaskQuote(state,task);
  const canClaim=!d07LegacyHold(state)&&d07ChapterOpen(state,1)&&taskQuote.done&&!taskQuote.claimed&&!Object.entries(task.reward.resources||{}).some(([k,v])=>(state.resources[k]||0)+v>storageCapacity(state,k));
  const market=quoteBuilding(state,'market');
  const dailyPolicy=questPeriodPolicy(state,'UTC_DAY',now),daily=D07_CYCLES.find(r=>r.id===(dailyPolicy.legacy?'legacy-quest-50221':'d07-flex-day-land')),dailyQuote=daily&&d07CycleQuote(state,daily,now,dailyPolicy);
  let step='';
  if(owned){step='<p>Đã có vật phẩm trong túi. '+esc(heroName)+' có thể trang bị thú cưỡi.</p>'+button('equip','Trang bị cho '+heroName,!!state.queues.march||hero.level<(item.mobileRequiredLevel||1),'button small','data-item="'+esc(item.id)+'" data-hero="'+esc(hero.id)+'"');}
  else if(q.available){step='<p>Đổi vật phẩm rồi trang bị cho thần tiên. Có hạn mức mỗi ngày.</p>'+button('buyEarnedItem','Đổi '+fmt(q.row.offer.vouchers)+' thẻ',false,'button small','data-source-id="'+esc(q.row.id)+'"');}
  else if(canClaim&&!state.levels.market){step='<p>Nhận thưởng Củng cố Tử Vi Thành: '+esc(cityCostText(task.reward.resources))+'.</p>'+button('claimD07Task','Nhận viện trợ chương II',false,'button small','data-quest="'+esc(task.id)+'"');}
  else if(!state.levels.market){const pending=state.queues.construction?.buildingId==='market';step='<p>'+(pending?'Đang xây chợ, chờ hoàn thành.':'Cần xây Triều Ca Thị cấp 1: '+esc(cityCostText(market.cost)))+'</p>'+button('upgrade','Xây chợ',pending||!!state.queues.construction||market.locked||market.maxed||!isAffordable(state,market.cost),'button small','data-building="market"');}
  else if(dailyQuote?.ready&&!dailyQuote.claimed){step='<p>Đã có chiến thắng dã địa hợp lệ hôm nay. Nhận '+fmt(dailyQuote.vouchers)+' thẻ nhiệm vụ.</p>'+button('claimD07Cycle','Nhận thưởng dã địa',false,'button small','data-quest="'+esc(daily.id)+'"');}
  else step='<p>Chưa đủ điều kiện đổi: cần '+fmt(q.row.offer.vouchers)+' thẻ, cấp thần tiên phù hợp, chỗ túi đồ và hạn mức còn lại. Xem nhiệm vụ ngày/tuần và thành tựu.</p>';
  next='<div class="setting-row">'+itemArt(item)+'<div><b>'+esc(item.name)+'</b><small>'+fmt(q.row.offer.vouchers)+' thẻ · yêu cầu cấp '+fmt(item.mobileRequiredLevel||1)+'</small><small>+5% tốc độ hành quân cơ sở khi trang bị.</small></div></div>'+step;
 }
 return panel('Chiến công → trang bị',balance+next+buttons+source,'g01-reward-route')+g01PendingPanel(state);
}
// MIL-R7: separate tower party and repeat target; leave the world formation intact.
// UX209: full-width tower workspace, no actions buried in the overview card.
// PFE212: use original raster assets and exact receipt data; no simulated rewards.
const farmIcon=(key)=>premiumSourceImage(sharedRasterPath(key)||premiumIconPath(key),key,'farm-icon');
const farmMetric=(key,label,value,attrs='')=>'<span class="farm-metric">'+farmIcon(key)+'<span><small>'+esc(label)+'</small><b '+attrs+'>'+esc(value)+'</b></span></span>';
const farmSum=o=>Object.values(o||{}).reduce((n,v)=>n+(Number(v)||0),0);
function farmLootText(report){
 if(!report)return '';
 const r=report.localLoot;
 if(r?.status==='DELIVERED'||r?.status==='PENDING'){
  return '<div class="farm-loot-items"><small>'+ (r.status==='PENDING'?'Bảo lưu trong kho thưởng':'G01 đã nhận')+'</small>'+ (r.items||[]).map(x=>'<span>'+esc(x.name)+' × '+fmt(x.qty)+'</span>').join('')+'</div>';
 }
 const why={NODE_DAILY_LIMIT:'Đã xét G01 tầng này hôm nay',DAILY_LIMIT:'Hết lượt xét G01 hôm nay',PENDING_LIMIT:'Kho thưởng bảo lưu đầy',NO_PARTICIPATING_COMMANDER:'Không có chỉ huy tham chiến hợp lệ',NO_ELIGIBLE_PARTY:'Không đủ điều kiện nhận vật phẩm'};
 return r?.reason?'<small class="farm-loot-note">'+esc(why[r.reason]||'Chưa đủ điều kiện nhận thưởng')+'</small>':'';
}
function farmReportCard(report){
 if(!report)return '<small class="farm-empty">Chưa có chiến báo.</small>';
 const loot=report.loot||{},source=report.sourceLoot;
 const resources=Object.entries(loot).filter(([,n])=>Number(n)>0).map(([k,n])=>'<span title="'+esc(RESOURCE_INFO[k]?.name||k)+'">'+farmIcon(k)+'<b>+'+fmt(n)+'</b></span>').join('');
 const ids=[...new Set((report.rounds||[]).map(r=>r.commanderId).filter(Boolean))],who=ids.map(id=>HEROES.find(h=>h.id===id)?.name||id).join(', ');
 return '<div class="farm-report-card" data-farm-report="'+esc(report.id)+'"><div class="farm-report-heading"><b>'+esc(report.target)+'</b><span class="farm-result" data-win="'+!!report.victory+'">'+(report.victory?'Thắng':'Thua')+'</span></div>'+(who?'<small>'+esc(who)+'</small>':'')+'<div class="farm-report-resources">'+(resources||'<small>Không nhận tài nguyên</small>')+'</div>'+((report.targetKind==='Tiên Sơn')?'<small>Thương '+fmt(farmSum(report.wounded))+' · tử '+fmt(farmSum(report.dead))+'</small>'+farmLootText(report)+(source?.skippedReason==='SOURCE_NODE_DAILY_LIMIT'?'<small>Đã xét thưởng nguồn hôm nay</small>':''):'')+button('battleReplay','Xem trận',false,'button ghost small','data-report="'+esc(report.id)+'"')+'</div>';
}
function farmTowerQuoteMarkup(state,floor,replay){
 const q=farmTowerQuote(state,floor,replay);
 if(!q)return '<small class="farm-empty">'+(replay?'Chọn tầng đã vượt hợp lệ.':'Không còn tầng kế tiếp.')+'</small>';
 return '<div class="farm-quote" data-farm-quote-floor="'+q.floor+'">'+farmMetric('gold','Vàng tối đa',fmt(q.gold),'data-farm-quote-gold="'+q.gold+'"')+farmMetric('food','Lương tối đa',fmt(q.food),'data-farm-quote-food="'+q.food+'"')+'<small>Địch cấp '+fmt(q.npcLevel)+' · EXP cơ sở '+fmt(q.baseXp)+' · '+(replay?'50% vàng/lương, không lặp thưởng lần đầu':'Thưởng vượt tầng lần đầu')+'</small></div>';
}
export function refreshFarmFloorQuote(state,uiState){
 const root=document.querySelector('[data-fg-tower]'),input=root?.querySelector('#fg-floor');if(!input)return;
 const fg=uiState.fg,quote=farmTowerQuote(state,Number(input.value),true),ready=towerReadyHeroes(state);
 fg.floor=Number(input.value);
 root.querySelector('[data-farm-replay-quote]').innerHTML=farmTowerQuoteMarkup(state,fg.floor,true);
 input.setAttribute('aria-invalid',String(!quote));
 const selected=fg.hero&&fg.hero!=='assigned'?ready.some(h=>h.id===fg.hero):towerDefaultParty(state).length>0;
 const entry=towerEntry(state,state.lastTickAt),unlocked=entry.unlocked&&entry.remaining>0;
 root.querySelector('[data-action="fgFarmOnce"]').disabled=!quote||!unlocked||!selected||!!fg.running;
 const auto=root.querySelector('[data-action="fgAutoToggle"]');if(!fg.running)auto.disabled=!unlocked||(fg.mode!=='climb'&&!quote);
}
function farmHeroCard(h,state){
 const def=HEROES.find(x=>x.id===h.id),c=heroCombatDetails(h,state).commander,name=def?.name||h.id;
 const meter=(k,label,v,max)=>'<span class="farm-vital" data-vital="'+k+'" title="'+esc(label+' '+fmt(v)+'/'+fmt(max))+'">'+farmIcon(k)+'<meter min="0" max="'+Math.max(1,max)+'" value="'+Math.min(Math.max(0,v),Math.max(1,max))+'" aria-label="'+esc(label)+'"></meter><small>'+fmt(v)+'/'+fmt(max)+'</small></span>';
 return '<div class="farm-hero-card" data-farm-hero="'+esc(h.id)+'">'+premiumHeroImage(def,'avatar','farm-hero-portrait',name)+'<div><b>'+esc(name)+'</b><small>Cấp '+fmt(h.level)+'</small>'+meter('hp','Thể lực',c.vitality,c.maxVitality)+meter('mp','Pháp lực',c.mana,c.maxMana)+'</div></div>';
}
// Session-only monitoring. Read actual G03 orders and battle receipts, never grant rewards.
const farmRations=n=>Number(n||0).toLocaleString('vi-VN',{maximumFractionDigits:2});
function mountainFarmDashboard(state,uiState){
 const f=uiState.amd||{},cfg=farmConfig(state,'mountain'),tracked=Object.entries(f.orders||{}),orders=g03Orders(state).filter(q=>q.nodeId?.startsWith('elfland:'));
 if(!cfg.ids?.length&&!orders.length&&!tracked.length)return '';
 const receipt=new Map(state.reports.filter(r=>r.type==='army').map(r=>[r.combatBattleId,r]));
 const results=tracked.map(([id,q])=>q.result||receipt.get(id)).filter(Boolean);
 const casualties=key=>results.reduce((n,r)=>n+(typeof r[key]==='number'?r[key]:farmSum(r[key])),0);
 const names=ids=>(ids||[]).map(id=>HEROES.find(h=>h.id===id)?.name||id).join(', ');
 const phase={MOVING:'Xuất chinh',RETURNING:'Hồi thành',STRANDED:'Mắc kẹt',OCCUPYING:'Chờ chiếm đóng',REDEPLOYING:'Điều động'};
 const roster=state.heroes.filter(h=>cfg.ids?.includes(h.id));
 const rows=orders.map(q=>{
  const n=getPveEncounter(q.nodeId),floor=q.nodeId.split(':').at(-1),place=LEGACY_ELFLAND_LOCATIONS.find(x=>String(x.ElflandID)===q.nodeId.split(':')[1])?.ElflandName||n?.name||'Tiên Sơn';
  const count=farmSum(q.returnPayload?.remaining||q.troops),wounds=farmSum(q.returnPayload?.wounded);
  const label=q.phase==='STRANDED'?'Mắc kẹt':awaitingBattle(q)?'Chờ giao chiến':phase[q.phase]||'Đang xử lý';
  const eta=['MOVING','RETURNING','REDEPLOYING'].includes(q.phase)?'<small data-amd-eta="'+esc(q.armyId)+'">'+esc(formatDuration(Math.max(0,q.finishAt-state.lastTickAt)))+'</small>':'';
  return '<article class="amd-order-card" data-amd-order="'+esc(q.armyId)+'"><div><b>'+esc(place)+' · Tầng '+esc(floor)+'</b><small>'+esc(names(q.commanderIds))+'</small></div><div><b>'+esc(label)+'</b>'+eta+'</div><div><b>'+farmIcon('unit')+fmt(count)+'</b><small>Thương '+fmt(wounds)+' · Lương <span data-amd-rations="'+esc(q.armyId)+'">'+esc(farmRations(q.foodCarried))+'</span></small></div>'+button('g03Select','Quân lệnh',false,'button ghost small','data-army-id="'+esc(q.armyId)+'"')+'</article>';
 }).join('');
 const status=f.running?'Đang auto':orders.length?'Quân đang làm nhiệm vụ':'Đã dừng',source=LEGACY_ELFLAND_LOCATIONS.find(x=>Number(x.ElflandID)===Number(cfg.sourceId))?.ElflandName;
 return '<section class="amd-dashboard" data-amd-dashboard data-amd-running="'+!!f.running+'"><div class="amd-dashboard-head"><b>Quân lệnh · '+esc(status)+(source?' · '+esc(source):'')+'</b><small>'+esc((f.status||'Quân đã xuất tiếp tục hành quân khi dừng auto.').replace(/\bG03\b/g,'đạo quân').replace(/\bG01\b/g,'thưởng'))+'</small></div><div class="amd-session-metrics">'+farmMetric('pve','Đã xuất quân',fmt(tracked.length),'data-amd-session-starts="'+tracked.length+'"')+farmMetric('heroes','Thắng / thua',fmt(results.filter(r=>r.victory).length)+' / '+fmt(results.filter(r=>!r.victory).length),'data-amd-session-settled="'+results.length+'"')+farmMetric('unit','Thương / tử',fmt(casualties('wounded'))+' / '+fmt(casualties('dead')))+farmMetric('army','Đang hành quân',fmt(orders.length),'data-amd-order-count="'+orders.length+'"')+'</div>'+(rows?'<div class="amd-orders">'+rows+'</div>':'')+(roster.length?'<div class="amd-roster-head"><b>Đội đã đăng ký</b><small>'+roster.length+' thần tiên · HP/MP thực tế</small></div><div class="farm-hero-strip amd-roster">'+roster.map(h=>farmHeroCard(h,state)).join('')+'</div>':'')+'</section>';
}
export function refreshFarmDashboard(state,now){
 const orders=new Map(g03Orders(state).map(q=>[q.armyId,q]));
 for(const el of document.querySelectorAll('[data-amd-eta]')){
  const q=orders.get(el.dataset.amdEta);
  if(q)el.textContent=formatDuration(Math.max(0,q.finishAt-now));
 }
 for(const el of document.querySelectorAll('[data-amd-rations]')){const q=orders.get(el.dataset.amdRations);if(q)el.textContent=farmRations(q.foodCarried);}
 // Do not replace the controls or recreate portraits during periodic HP/MP updates.
 const cache=new Map();
 for(const el of document.querySelectorAll('[data-amd-dashboard] [data-farm-hero], [data-fg-tower] [data-farm-hero]')){
  if(!el.getClientRects().length)continue;
  const id=el.dataset.farmHero,h=state.heroes.find(x=>x.id===id);if(!h)continue;
  if(!cache.has(id))cache.set(id,heroCombatDetails(h,state).commander);
  const c=cache.get(id);
  for(const [key,label,v,max] of [['hp','Thể lực',c.vitality,c.maxVitality],['mp','Pháp lực',c.mana,c.maxMana]]){
   const bar=el.querySelector('[data-vital="'+key+'"]'),meter=bar?.querySelector('meter'),text=bar?.querySelector('small');if(!meter||!text)continue;
   meter.max=Math.max(1,max);meter.value=Math.min(Math.max(0,v),meter.max);text.textContent=fmt(v)+'/'+fmt(max);bar.title=label+' '+text.textContent;
  }
 }
}
function mountainAutoPanel(state,uiState,sourceId){
 const saved=farmConfig(state,'mountain'),f=uiState.amd||{},running=!!f.running,cfg=running?saved:{...saved,...f.draft},b=farmBudget(state),ids=getMountainBattles(sourceId).map(n=>n.id),q=farmResetQuote(state,ids),key=ITEMS.find(i=>String(i.mobileSourceId)==='4408'),keys=state.items.filter(id=>id===key?.id).length,disabled=running?' disabled':'';
 const select=(value,label,current)=>'<option value="'+esc(value)+'"'+(String(value)===String(current)?' selected':'')+'>'+esc(label)+'</option>';
 const num=(id,label,n)=>'<label>'+label+'<input class="input" id="'+id+'" type="number" min="0" max="100" value="'+esc(n)+'"'+disabled+'></label>';
 const roster=state.heroes.filter(h=>Object.values(h.sourceSquad||{}).some(n=>n>0)||(cfg.ids||[]).includes(h.id));
 const activeName=LEGACY_ELFLAND_LOCATIONS.find(x=>Number(x.ElflandID)===Number(saved.sourceId))?.ElflandName||('Tiên Sơn '+saved.sourceId);
 const heroes=roster.map(h=>{const n=Object.values(h.sourceSquad||{}).reduce((a,n)=>a+n,0),def=HEROES.find(x=>x.id===h.id),name=def?.name||h.id,inOrder=g03Orders(state).some(q=>q.commanderIds?.includes(h.id));return '<label class="ts27-auto-hero"><input type="checkbox" data-amd-hero value="'+esc(h.id)+'"'+((cfg.ids||[]).includes(h.id)?' checked':'')+disabled+'>'+premiumHeroImage(def,'avatar','ts27-hero-art',name)+'<span><b>'+esc(name)+'</b><small>Cấp '+fmt(h.level)+' · '+(inOrder?'Đã xuất quân':fmt(n)+' quân')+'</small></span></label>';}).join('');
 return '<details class="target-card" data-amd-panel'+(f.panelOpen?' open':'')+'><summary><b>Thiết lập auto</b><small>'+esc(running?'Đang chạy: '+activeName:'Đã dừng')+' · '+keys+' khóa · '+b.resets+'/3 reset</small></summary><div class="ts26-config-group"><div class="field-row"><b>1. Chọn đội</b><small data-amd-selected>'+(cfg.ids||[]).length+' đã chọn</small></div><div id="amd-heroes" role="group" aria-label="Thần tiên auto Tiên Sơn" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));max-height:130px;overflow:auto;gap:2px">'+(heroes||'<small>Chưa có thần tiên được phối quân.</small>')+'</div></div><div class="ts27-primary-action">'+button('amdMountainToggle',running?'Dừng auto':'Bắt đầu auto',!running&&!(cfg.ids||[]).length,'button small','data-source-id="'+sourceId+'"')+'</div><div class="ts26-config-group"><b>2. Mục tiêu và sức khỏe</b><div class="field-row ts26-config-fields"><label>Mục tiêu<select id="amd-mode" class="input"'+disabled+'>'+[['smart','Ưu tiên săn đồ, sau đó đánh lại'],['loot','Chỉ săn đồ'],['next','Tầng mới'],['repeat','Tầng đã vượt']].map(([v,l])=>select(v,l,cfg.mode||'smart')).join('')+'</select></label><label>Thần tiên/đội<select id="amd-team-size" class="input"'+disabled+'>'+Array.from({length:deploymentCapacity(state)},(_,i)=>select(i+1,String(i+1),cfg.teamSize||1)).join('')+'</select></label>'+num('amd-hp','HP tối thiểu %',cfg.hp??80) +num('amd-mp','MP tối thiểu %',cfg.mp??60)+'</div></div><div class="ts26-config-group"><b>3. Ngân sách và tiếp tế</b><div class="field-row ts26-config-fields"><label>Ngân sách tự reset/ngày<select id="amd-resets" class="input"'+disabled+'>'+[0,1,2,3].map(n=>select(n,n?String(n):'Tắt',cfg.resetBudget||0)).join('')+'</select></label>'+num('amd-food','Giữ lương % kho',cfg.foodReserve??20)+'<label><input id="amd-replenish" type="checkbox" '+(cfg.replenish?'checked':'')+disabled+'> Bổ sung từ dự bị</label></div></div><div class="field-row ts26-config-actions">'+button('amdReset','Dùng 1 Khóa · +'+q.remaining+' lượt',!keys||!q.remaining||running,'button ghost small','data-source-id="'+sourceId+'"')+'</div><small data-amd-status data-running="'+running+'">'+esc((f.status||q.reason||'Cấu hình được lưu; mở game phải bật lại.').replace(/\bG03\b/g,'đạo quân').replace(/\bG01\b/g,'thưởng'))+'</small></details>';
}
function freeGrowthPanel(state,uiState,entry){
 const fg=uiState.fg||{},high=state.world.towerFloor||0,ready=towerReadyHeroes(state),assigned=towerDefaultParty(state),names=id=>HEROES.find(x=>x.id===id)?.name||id;
 const option=(id,label,sel,disabled=false)=>'<option value="'+esc(id)+'"'+(sel?' selected':'')+(disabled?' disabled':'')+'>'+esc(label)+'</option>';
 const chosen=fg.hero&&fg.hero!=='assigned'?ready.some(h=>h.id===fg.hero):assigned.length>0;
 const heroes=ready.map(h=>option(h.id,names(h.id)+' · C'+fmt(h.level),fg.hero===h.id)).join('')+(fg.hero&&fg.hero!=='assigned'&&!ready.some(h=>h.id===fg.hero)?option(fg.hero,names(fg.hero)+' · chưa sẵn sàng',true):'');
 const floor=fg.floor==null?(high||1):Number(fg.floor),quote=farmTowerQuote(state,floor,true),mode=high?(fg.mode||'repeat'):'climb',running=!!fg.running;
 const recent=state.reports.filter(r=>r.type==='duel'&&r.mode==='tower').slice(0,3),session=fg.session||newFarmSession();
 const party=running?state.heroes.filter(h=>farmConfig(state,'tower').ids?.includes(h.id)):fg.hero&&fg.hero!=='assigned'?ready.filter(h=>h.id===fg.hero):assigned;
 const disabled=running?' disabled':'',practice=fg.practiceResult,op=id=>ready.map(h=>option(h.id,names(h.id),id===h.id)).join('');
 const pending=towerPendingTotals(state),hasPending=Object.values(pending).some(n=>n>0),canClaim=Object.entries(pending).some(([k,n])=>n>0&&state.resources[k]<storageCapacity(state,k));
 return '<section class="fg-tower-controls fg-workspace farm-tower" data-fg-tower><div class="fg-free-label">'+farmIcon('pve')+'<div class="farm-tower-title"><b>Phong Thần Tháp</b><small>'+fmt(high)+' / '+fmt(TOWER_FLOORS)+' tầng</small></div><span class="farm-tower-progress"><meter min="0" max="'+TOWER_FLOORS+'" value="'+high+'" aria-label="Tiến độ tháp"></meter></span><small>0 HL · '+entry.remaining+'/10 lượt</small>'+button('fgOverview','Tổng quan',false,'button ghost small')+'</div><div class="farm-session-strip">'+farmMetric('pve','Trận phiên này',fmt(session.battles),'data-farm-session-battles="'+session.battles+'"')+farmMetric('heroes','Thắng / thua',fmt(session.wins)+' / '+fmt(session.losses))+farmMetric('gold','Vàng thực nhận',fmt(session.gold),'data-farm-session-gold="'+session.gold+'"')+farmMetric('food','Lương thực nhận',fmt(session.food),'data-farm-session-food="'+session.food+'"')+'</div><div class="fg-main-actions"><div class="fg-section-heading"><span>Đội farm</span><small>'+(running?party.filter(h=>ready.some(x=>x.id===h.id)).length+'/'+party.length+' đã đăng ký sẵn sàng':ready.length+' thần tiên sẵn sàng')+'</small></div><select id="fg-hero" class="input" aria-label="Thần tiên xuất trận"'+disabled+'>'+option('assigned','Đội đã chọn · '+assigned.length,!fg.hero||fg.hero==='assigned')+heroes+'</select><div class="farm-hero-strip fg-roster" data-fg-auto-roster="'+party.length+'">'+(party.map(h=>farmHeroCard(h,state)).join('')||'<small class="farm-empty">Chưa có thần tiên đủ điều kiện.</small>')+'</div><div class="farm-climb">'+button('duel',high>=TOWER_FLOORS?'Đã vượt hết tầng':'Khiêu chiến tầng '+fmt(high+1),!entry.unlocked||!entry.remaining||!chosen||running||high>=TOWER_FLOORS,'button block','data-mode="tower"')+'<small>'+ (high<TOWER_FLOORS?'Thưởng lần đầu: '+fmt(farmTowerQuote(state,high+1,false)?.gold||0)+' vàng · '+fmt(farmTowerQuote(state,high+1,false)?.food||0)+' lương':'Đã mở toàn bộ tầng')+'</small></div><div class="fg-section-heading"><span>Farm lại tầng</span><small>HP/MP thật</small></div><div class="farm-floor-control">'+button('fgFloorPreset','−',!high||running,'button ghost small','data-farm-preset="prev" aria-label="Giảm tầng"')+'<input id="fg-floor" class="input" type="number" min="1" max="'+Math.max(1,high)+'" aria-label="Tầng farm" value="'+esc(Number.isFinite(floor)?floor:'')+'" '+(!high||running?'disabled':'')+' aria-invalid="'+!quote+'">'+button('fgFloorPreset','+',!high||running,'button ghost small','data-farm-preset="next" aria-label="Tăng tầng"')+button('fgFloorPreset','Cao nhất',!high||running,'button ghost small','data-farm-preset="highest"')+button('fgFarmOnce','Đánh lại',!entry.unlocked||!entry.remaining||!quote||!chosen||running,'button small')+'</div><div data-farm-replay-quote>'+farmTowerQuoteMarkup(state,floor,true)+'</div><div class="fg-tower-row"><label>Chế độ auto<select id="fg-mode" class="input"'+disabled+'>'+option('climb','Leo tầng',mode==='climb')+option('repeat','Farm tầng đã vượt',mode==='repeat',!high)+'</select></label>'+button('fgAutoToggle',running?'Dừng auto':'Bắt đầu auto',!running&&(!entry.unlocked||!entry.remaining||(mode==='repeat'&&!quote)),'button small fg-auto-toggle')+'</div><div class="fg-switches"><label title="Auto luân phiên trong danh sách đã đăng ký"><input id="fg-rotate" type="checkbox" '+(fg.rotate!==false?'checked':'')+disabled+'> Luân phiên tướng</label><label>HP ≥ <input id="fg-hp" class="input" type="number" min="0" max="100" value="'+(fg.hp??50)+'" style="width:52px"'+disabled+'>%</label><label>MP ≥ <input id="fg-mp" class="input" type="number" min="0" max="100" value="'+(fg.mp??30)+'" style="width:52px"'+disabled+'>%</label></div><small class="fg-live-status" data-fg-status data-running="'+running+'">'+esc(fg.status||'Auto chỉ dùng thần tiên đã chọn; HP/MP và lượt ngày thực tế.')+'</small></div><div class="fg-side-actions"><div class="fg-section-heading"><span>Kết quả gần nhất</span>'+button('view-reports','Chiến báo',false,'button ghost small')+'</div>'+'<div class="farm-recent-list">'+(recent.map(farmReportCard).join('')||'<small class="farm-empty">Chưa có trận đấu tháp.</small>')+'</div>'+(hasPending?'<div class="farm-pending"><small>Thưởng vượt tầng đang bảo lưu · '+esc(cityCostText(pending))+'</small>'+button('claimTowerReward','Nhận thưởng',!canClaim||running,'button small')+'</div>':'')+'<details class="fg-practice"'+(fg.practiceOpen?' open':'')+'><summary>Đấu luyện PK · offline</summary><small>1v1, HP/MP mô phỏng đầy; không thưởng, không trừ HL.</small><div class="fg-tower-row"><select id="fg-pk-a" class="input" aria-label="Thần tiên A">'+option('','Chọn A',!fg.pkA)+op(fg.pkA)+'</select><select id="fg-pk-b" class="input" aria-label="Thần tiên B">'+option('','Chọn B',!fg.pkB)+op(fg.pkB)+'</select></div>'+button('fgPractice','Đấu luyện',ready.length<2||running,'button block')+(practice?'<div class="fg-practice-result" data-fg-practice-result><b>'+esc(practice.winner===null?'Hòa':names(practice.ids[practice.winner])+' thắng')+'</b><small>'+practice.rounds.length+' hiệp</small>'+practice.fighters.map(h=>'<small>'+esc(names(h.id))+' · HP '+fmt(h.hp)+'/'+fmt(h.maxHp)+' · MP '+fmt(h.mana)+'/'+fmt(h.maxMana)+'</small>').join('')+'</div>':'')+'</details></div></section>';
}
function pveScreen(state, _now, uiState={}) {
  const pendingTower=towerPendingTotals(state),hasPendingTower=Object.values(pendingTower).some(n=>n>0),canClaimTower=Object.entries(pendingTower).some(([k,n])=>n>0&&state.resources[k]<storageCapacity(state,k));
  const tower=state.world.towerFloor,bz=state.world.buzhouFloor,entry=towerEntry(state,_now),nextTower=towerRow(tower+1),towerLocked=tower>=TOWER_FLOORS||!!uiState.fg?.running||!(uiState.fg?.hero&&uiState.fg.hero!=='assigned'?towerReadyHeroes(state).some(h=>h.id===uiState.fg.hero):towerDefaultParty(state).length)||(state.settings.combatV13&&(!entry.unlocked||!entry.remaining));
  const campaignNode=WORLD_NODES.find(n=>n.isBoss),campaignLock=campaignBossLock(state);
  const endingPanel=state.world.campaignComplete
    ? `<section class="panel ending-banner"><span class="eyebrow">ĐẠI KẾT CỤC · HỒI THỨ TÁM</span><h2>Thiên hạ quy Chu</h2><p>Trụ Vương bại trận, Phong Thần nghiệp định. Tiếp tục leo Phong Thần Tháp, vượt Bất Chu Sơn, chinh phục các Tiên Sơn và phát triển thành trì.</p></section>`
    : `<section class="panel ending-progress"><span class="eyebrow">CHÍNH TUYẾN · ĐẠI BOSS TRIỀU CA</span><p>Điều kiện mở: ${Math.min(20,state.stats.victories)} / 20 trận thắng · ${state.settings.combatV13?(d07ChapterOpen(state,7)?'Đã mở chương 8 D07':'Chưa mở chương 8 D07'):Math.min(7,state.stats.citiesCaptured)+' / 7 danh thành'}.</p><small>Boss cuối được mô phỏng; thắng sẽ mở kết cục và thưởng chiến dịch một lần.</small>${campaignNode?button('march',campaignLock?'Chưa mở Triều Ca':'Quyết chiến Triều Ca',!!campaignLock||g03Orders(state).length>=g03Slots(state)||!!g03Target(state,campaignNode.id),'button small',`data-node="${esc(campaignNode.id)}" title="${esc(campaignLock||'Chuẩn bị đội hình')}"`):''}</section>`;
  const daily = worldOffer(state, _now, 'daily');
  const field = worldOffer(state, _now, 'field');
  const buzhouDoors=getEndgameBattles().filter(node=>node.buzhouFloor).sort((a,b)=>a.buzhouFloor-b.buzhouFloor);
  const buzhouRow=node=>{
    const cleared=node.buzhouFloor<=bz,current=node.buzhouFloor===bz+1,lock=cleared?'':pveLock(state,node,unlockedChapter(state));
    const label=cleared?'Đã vượt':current&&!lock?'Điều quân':'Khóa';
    const loot=g01LootPreview(state,node,state.heroes.filter(h=>h.assigned&&h.combatVitality!==0).slice(0,deploymentCapacity(state)).map(h=>h.id));
    const reward=loot?.focus?'<small>Ưu tiên '+esc(loot.focus.slot)+' · '+esc(loot.focus.stat)+' nếu phù hợp</small><small>'+esc(loot.gateBonus.map(x=>x.qty+' × '+x.name).join(' · '))+'</small>':'';
    return `<div class="buzhou-door-row ${cleared?'cleared':''} ${current?'current':''}"><span class="door-seal">${cleared?'✓':node.buzhouFloor}</span><div><b>Cửa ${node.buzhouFloor}</b><small>${cleared?'Chiến công đã ghi':lock||'Khiên thành đang chờ lệnh'}</small>${reward}</div>${button('pveMarch',label,!current||!!lock||g03Orders(state).length>=g03Slots(state)||g03Target(state,node.id),'button small',`data-node="${esc(node.id)}"`)}</div>`;
  };
  const currentBuzhouDoor=buzhouDoors.find(node=>node.buzhouFloor===bz+1);
  const buzhouCurrentRow=currentBuzhouDoor?buzhouRow(currentBuzhouDoor):'';
  const buzhouRows=buzhouDoors.filter(node=>node!==currentBuzhouDoor).map(buzhouRow).join('');
  const activities = panel('Việc trong ngày', `<div class="field-row">
    ${button('dailyReward', daily.available ? daily.name : 'Đã nhận lương bổng', !daily.available, 'button small')}
    ${button('fieldEvent', !field.available ? 'Hết lượt dã ngoại hôm nay' : field.name,
      !field.available || state.world.storyStage < 3 || !isAffordable(state, field.cost), 'button small')}
    <small>${state.world.storyStage < 3 ? 'Thắng trận chính tuyến để mở tuần tra' : 'Tuần tra cần ' + fmt(field.cost.food) + ' lương · đã đi '+fmt(field.used)+' · miễn phí còn '+fmt(field.freeRemaining)+' · vé còn '+fmt(field.bonusTickets)+' · có thể đi thêm '+fmt(field.remaining)}</small></div>`);
  const mountain=suggestFarmMountain(state,unlockedChapter(state))?.location||LEGACY_ELFLAND_LOCATIONS[0],budget=g01RewardBudget(state,_now),summary=endgameReceiptView(state,unlockedChapter(state)),farm=farmBudget(state);
  const modeCard=(key,name,art,sub,body,action)=>'<article class="activity-card ch17-choice" data-ch17-mode="'+key+'"><div class="ch17-landscape" style="background-image:url(&quot;'+esc(assetUrl('./assets/battle-screen-r2/'+art+'.webp'))+'&quot;)"><div>'+premiumIcon(key==='mountain'?'world':key==='tower'?'pve':key==='buzhou'?'siege':'world')+'<h3>'+name+'</h3><small>'+sub+'</small></div></div><div class="ch17-choice-body">'+body+action+'</div></article>';
  const overview=[
   modeCard('mountain','Tiên Sơn','immortal',esc(mountain?.ElflandName||'Chọn tiên sơn'),'<div class="ch17-metrics">'+farmMetric('pve','Lượt thường',farm.ordinary+'/12')+farmMetric('inventory','Lượt săn đồ',budget.mountain+'/6')+'</div>',button('mountainOpen','Chọn địa điểm và tầng',false,'button block')),
   modeCard('tower','Phong Thần Tháp','boss','Giữ HP và MP qua từng trận','<div class="ch17-metrics">'+farmMetric('pve','Tầng đã vượt',tower+'/'+TOWER_FLOORS)+farmMetric('heroes','Lượt hôm nay',entry.remaining+'/10')+'</div>'+(!entry.unlocked?'<small>Cần Tử Vi Thành cấp 5 và thần tiên từng đạt cấp 20</small>':''),state.settings.combatV13?button('fgOpen','Vào tháp / luyện công',false,'button block')+button('duel',tower>=TOWER_FLOORS?'Đã vượt toàn bộ tầng':'Khiêu chiến tầng '+(tower+1),towerLocked,'button ghost small','data-mode="tower"'):button('duel','Khiêu chiến tầng '+(tower+1),towerLocked,'button block','data-mode="tower"')),
   modeCard('buzhou','Bất Chu Sơn','siege','Vượt từng cửa, giữ quân qua các đợt','<div class="ch17-metrics">'+farmMetric('siege','Cửa đã vượt',bz+'/'+BUZHOU_FLOORS)+farmMetric('army','Đợt ghi nhận',summary.recordedWaves+'/'+summary.waveTotal)+'</div><div class="v4-buzhou-routes">'+BUZHOU_ROUTES.map(route=>button('selectBuzhouRoute',route,!!state.queues.march||state.gameplay.v4.buzhou.route===route,'button ghost small','data-route="'+esc(route)+'"')).join('')+'</div><small>Lượt quân đã phối '+state.gameplay.v4.buzhou.entries+'/6 · '+(state.gameplay.v4.buzhou.entries?'20 linh ngọc':'Miễn phí lượt đầu')+'</small>',button('challengeOpen','Xem cửa và đợt',false,'button block','data-challenge-tab="Tuyến chinh phục"')+(buzhouCurrentRow?'<details><summary>Điều quân cửa kế tiếp</summary>'+buzhouCurrentRow+'</details>':'')),
   modeCard('boss','Boss & cứ điểm','field','Đại trận, cứ điểm và chính tuyến','<div class="ch17-metrics">'+farmMetric('pve','Boss đã thắng',summary.bosses.filter(b=>b.cleared).length+'/'+summary.bosses.length)+farmMetric('inventory','Lượt săn đồ',budget.boss+'/2')+'</div>',button('challengeOpen','Chọn đối thủ',false,'button block','data-challenge-tab="Tuyến chinh phục"')+button('view-world','Bản đồ chiến dịch',false,'button ghost small'))
  ].join('');
  return `<section class="pve-challenge-selector ch17-overview"><header class="pve-selector-title"><h2>Chọn thử thách</h2><span>Chinh phục · luyện công · chiến lợi phẩm</span></header><div class="ch17-choice-grid">${overview}</div><div class="ch17-reward-link"><span>${premiumIcon('inventory')} <b>Chiến lợi phẩm</b> · ${g01PendingRewards(state).length} báo cáo chờ nhận</span>${button('challengeOpen','Mở kho thưởng',false,'button small','data-challenge-tab="Chiến công → trang bị"')}</div></section>${state.settings.combatV13?panel('Phong Thần Tháp',freeGrowthPanel(state,uiState,entry)+remainingTowerHint(state,_now),'fg-dedicated-panel'):''}${g01RewardPanel(state,_now,'pve')}<div class="pve-briefings">${endingPanel}${activities}${remainingFieldPanel(state,_now)}</div>${remainingEndgamePanel(state)}<div class="divider"></div>${pveMarchPanel(state, uiState)}<div class="divider"></div>${panel('Đội hình thần tiên',`<div class="formation-row">${state.heroes.filter(h=>h.assigned).slice(0,nativePreview?deploymentCapacity(state):3).map(h=>`<div class="formation-slot">${nativePreview?premiumHeroImage(HEROES.find(x=>x.id===h.id),'avatar','native-formation-art',HEROES.find(x=>x.id===h.id)?.name||''):''}<b>${esc(HEROES.find(x=>x.id===h.id)?.name||h.id)}</b><small>Cấp ${h.level} · ${fmt(heroPower(h,state))} lực chiến</small></div>`).join('')||'<div class="empty-state">Chưa có đội hình.</div>'}</div>`)}<div class="divider"></div>${panel('Tiến trình PvE',`<div class="city-overview"><div class="overview-card"><span class="label">Danh thành chiếm được</span><strong>${state.stats.citiesCaptured}</strong><small>Trong ${WORLD_NODES.filter(n=>n.kind==='Danh thành').length} địa điểm mô phỏng</small></div><div class="overview-card"><span class="label">Trận thắng</span><strong>${state.stats.victories}</strong><small>NPC và chiến dịch</small></div><div class="overview-card"><span class="label">Cửa Bất Chu</span><strong>${bz}</strong><small>Thủ lĩnh NPC</small></div></div>`)}`;
}

function techScreen(state) {
  const cards = TECHNOLOGIES.map(t=>{
    const level = state.technologies[t.id]||0;
    const quote = quoteResearch(state,t.id);
    // Show only confirmed active consumers. Raw registry effects are not automatically gameplay effects.
    const effectText=({'tech-01':'Tăng sản lượng lương thực','tech-02':'Tăng sản lượng gỗ','tech-03':'Tăng sản lượng đá','tech-04':'Tăng sản lượng đồng','tech-05':'Tăng thu vàng','tech-06':'Tăng sức chứa kho','tech-07':'Tăng sức tải và số đoàn vận tải','tech-08':'Tăng tốc xây dựng','tech-09':'Tăng tốc huấn luyện','tech-10':'Tăng công kích quân đội','tech-11':'Tăng hệ số phòng thủ quân đội','tech-12':'Tăng HP quân đội','tech-13':'Tăng sức chỉ huy','tech-14':'Tăng cơ hội trinh sát tiên sơn','tech-15':'Tăng cơ hội trinh sát tài nguyên','tech-16':'Tăng tốc hành quân và vận tải','tech-17':'Tăng cơ hội trinh sát quân đội','tech-18':'Thần phòng thuật','tech-19':'Tiết pháp thuật'})[t.id]||t.name;
    const pct=n=>fmt(n)+'%';
    const rate=fb=>mobileEffectRate(t.mobileLevelCosts?.find(x=>Number(x.level)===1)?.effect,fb);
    const direct=new Set(['tech-01','tech-02','tech-03','tech-04','tech-05','tech-06','tech-08','tech-09','tech-16','tech-18','tech-19']);
    const combat={'tech-10':.012,'tech-11':.004,'tech-12':.02};
    const scout=['tech-14','tech-15','tech-17'].includes(t.id);
    const activeEffect=lv=>{
      if(direct.has(t.id))return lv===0?'0%':pct(d08Level('technology',t.id,lv)?.effects?.effectPct??0);
      if(t.id==='tech-07'||t.id==='tech-13')return pct(lv*2);
      if(Object.hasOwn(combat,t.id))return pct(Math.max(0,Math.min(1,lv*rate(combat[t.id])))*100);
      if(scout)return '+'+pct(lv*rate(.02)*100);
      return '—';
    };
    const verified=direct.has(t.id)||Object.hasOwn(combat,t.id)||scout||['tech-07','tech-13'].includes(t.id);
    const liveCurrent=activeEffect(level),liveNext=quote.maxed?'Tối đa':activeEffect(quote.level);
    const label=!verified?'Chưa xác nhận tác dụng trong chiến đấu hiện tại':scout?'Điểm phần trăm cộng vào cơ hội trinh sát':t.id==='tech-07'?'Hệ số sức tải bổ sung':t.id==='tech-13'?'Hệ số sức chỉ huy bổ sung':t.id==='tech-18'?'Tăng chỉ số phòng ngự thần tiên':t.id==='tech-19'?'Giảm MP tiêu hao':'Hệ số cơ sở đang sử dụng';
    const liveEffect=t.id==='tech-07'?'Số đoàn vận tải: '+Math.min(6,1+Math.floor(level/10))+(quote.maxed?'':' → '+Math.min(6,1+Math.floor(quote.level/10)))+'. Tăng 2% sức tải mỗi cấp, trước thưởng công trình.':t.id==='tech-13'?'Tăng 2% sức chỉ huy mỗi cấp, trước các thưởng khác; giới hạn 300.000 sức chỉ huy mỗi thần tiên.':scout?'Cơ hội trinh sát còn phụ thuộc vọng lâu và danh vọng, tối đa 90%.':t.id==='tech-18'?'Tăng chỉ số phòng ngự cá nhân theo cấp; có hiệu lực khi đấu pháp, không cộng trực tiếp vào Thủ binh chủng.':t.id==='tech-19'?'Giảm MP thực trả của pháp bảo và phép có mức MP cố định, sau ưu đãi nghề và thiên phú. Bộc phát pháp lực vẫn chuyển lượng MP đã dùng thành sát thương.':verified?'Hệ số cơ sở; kết quả cuối còn phụ thuộc công trình, đội hình và hiệu ứng khác.':'Chưa xác nhận tác dụng.';
    const art=premiumSourceImage(t.mobileImage,'tech','tech-source-art');
    const ready=Boolean(state.levels.academy&&!state.queues.research&&!quote.maxed&&quote.requirementSatisfied&&isAffordable(state,quote.cost));
    const status=quote.maxed?'Đã tối đa':!state.levels.academy?'Cần Thái Học Viện':state.queues.research?.techId===t.id?'Đang nghiên cứu':state.queues.research?'Hàng nghiên cứu đang bận':!quote.requirementSatisfied?'Chưa đủ điều kiện':!isAffordable(state,quote.cost)?'Thiếu tài nguyên':'Có thể nghiên cứu';
    const requirement=!quote.maxed&&!quote.requirementSatisfied?'<div class="tk18-gate"><b>Điều kiện còn thiếu</b><small>'+esc(p3Requirements(quote)||'Cần hoàn thành điều kiện nghiên cứu')+'</small></div>':'';
    const preview=t.id==='tech-06'?'<div class="tk18-preview"><span>'+premiumIcon('food')+' Sức chứa kho lương</span><b data-tech18-metric="'+storageCapacity(state,'food')+'">'+fmt(storageCapacity(state,'food'))+'</b>'+(!quote.maxed?'<small>→ '+fmt(storageCapacity({...state,technologies:{...state.technologies,[t.id]:quote.level}},'food'))+'</small>':'')+'</div>':'';
    const cost=Object.entries(quote.cost).filter(([,value])=>value>0).map(([key,value])=>'<span data-affordable="'+((state.resources[key]||0)>=value)+'">'+(RESOURCE_INFO[key]?premiumIcon(key):'')+'<span><small>'+esc(RESOURCE_INFO[key]?.short||key)+'</small><b>'+fmt(value)+'</b></span></span>').join('');
    return `<article class="tech-card p08-tech-detail p08-study-card" data-p08-tech="${esc(t.id)}" data-ux170-tech-group="${['food','timber','stone','iron','gold','storage','transport','build'].includes(t.effect)?'economy':['training','attack','defense','troopHealth','leadCapacity','march','heroDefense','manaCost'].includes(t.effect)?'military':'strategy'}" data-ready="${ready}" data-study-status="${quote.maxed?'max':state.queues.research?.techId===t.id?'running':ready?'ready':'locked'}"><div class="tech-card-top">${art}<div><h3>${esc(t.name)}</h3><small>${esc(effectText)}</small></div><span class="tag ${t.mobileSourceId?'':'simulated'}">Cấp ${level} / ${t.maxLevel}</span></div><div class="p08-study-upgrade"><div><small>Cấp hiện tại</small><strong>${level}</strong><b>${verified?esc(liveCurrent):'—'}</b></div><span class="p08-study-arrow" aria-hidden="true">→</span><div><small>Cấp tiếp theo</small><strong>${quote.maxed?'MAX':quote.level}</strong><b>${verified?esc(liveNext):'—'}</b></div></div><p class="p08-study-effect-label">${esc(label)}</p>${preview}${nativeMeter('Tiến trình cấp',level,t.maxLevel,'jade')}${quote.maxed?'':`<div class="p08-study-cost-label"><b>Chi phí nghiên cứu</b><span>◷ ${esc(formatDuration(p3ResearchSeconds(state,quote)*1000))}</span></div><div class="p08-research-cost">${cost}</div>${requirement}${!verified?'<div class="tk18-gate"><b>Chưa xác nhận hiệu quả hiện hành</b><small>'+esc(liveEffect)+'</small></div>':''}${quote.requiredItems?.length?`<small>Vật phẩm: ${esc(p3Materials(quote,state))}</small>`:''}`}<div class="p08-study-action" data-ready="${ready}"><div><small>Trạng thái</small><b>${esc(status)}</b></div>${button('research',quote.maxed?'Đã tối đa':state.queues.research?.techId===t.id?'Đang nghiên cứu':'Nghiên cứu cấp '+quote.level,!ready,'button','data-tech="'+t.id+'"')}</div><details class="p08-source-note"><summary>Chi tiết tác dụng</summary><p>${esc(liveEffect)}</p></details></article>`;

  }).join('');
  const sourcedCount=TECHNOLOGIES.filter(row=>row.mobileSourceId).length;
  const archivedRows=Object.values(state.legacyResearchArchive||{}).filter(row=>row&&Number(row.level)>0);
  const archivedLevels=archivedRows.reduce((sum,row)=>sum+Number(row.level||0),0);
  const archivePanel=archivedRows.length?`<section class="panel"><div class="panel-title">Khoa kỹ cũ đã lưu</div><div class="panel-body"><div class="hint">${fmt(archivedLevels)} cấp từ ${archivedRows.length} nhánh cũ được giữ trong save để tra cứu; chúng không cộng chỉ số vì chưa có ánh xạ Mobile tương đương.</div><div class="tiny muted" style="margin-top:7px">${archivedRows.map(row=>`${esc(row.previousName||'UNKNOWN')} · cấp ${fmt(row.level)}`).join(' · ')}</div></div></section><div class="divider"></div>`:'';
  const opened=Object.values(state.technologies).filter(x=>x>0).length,active=state.queues.research;
  return `<section class="academy-screen p08-study-screen"><header class="p08-study-header ux28-toolbar"><div class="p08-study-institute"><img src="${esc(assetUrl('./assets/art09-buildings/academy.webp'))}" alt=""><div><h2>Thái Học Viện · Cấp ${state.levels.academy||0}</h2><small>${opened}/${TECHNOLOGIES.length} ngành đã nghiên cứu · ${TECHNOLOGIES.filter(t=>(state.technologies[t.id]||0)>=t.maxLevel).length} tối đa</small></div></div><div class="p08-study-queue" data-research-active="${!!active}"><small>${active?'Đang nghiên cứu':'Hàng nghiên cứu'}</small><b>${active?esc((TECHNOLOGIES.find(x=>x.id===active.techId)?.name||'Khoa kỹ')+' · Cấp '+active.level):'Rảnh · Chọn ngành nghiên cứu'}</b>${active?`<span data-queue-time="${active.finishAt}">${esc(formatDuration(Math.max(0,active.finishAt-Date.now())))}</span>`:'<span>1 vị trí</span>'}</div></header>${archivePanel}<section class="academy-research"><header class="academy-research-heading p08-study-heading"><div><h2>Chọn ngành khoa kỹ</h2></div><span>Chọn ngành · xem hiệu quả và chi phí cấp tiếp theo</span></header><div class="tech-grid">${cards}</div></section>${queuePanel(state,Date.now())}</section>`;

}

function p4ObjectiveLabel(o){
 if(o.kind==='event'){
  const unit=TROOPS.find(t=>t.id===o.unitId||String(t.mobileSourceId)===String(o.unitId));
  return unit&&o.unitId?String(o.label).replace('ID '+o.unitId,unit.name):String(o.label);
 }
 const name=BUILDINGS.find(b=>b.id===o.id)?.name||TECHNOLOGIES.find(t=>t.id===o.id)?.name||TROOPS.find(t=>t.id===o.id||String(t.mobileSourceId)===String(o.id))?.name||HEROES.find(h=>h.id===o.id)?.name;
 return name||String(o.label??'Mục tiêu');
}
// Product-quality quest navigation. All quotes and settlement remain D07/D08 canonical.
const questMilestone=Object.freeze({highestOwnedHeroLevel:['Cấp thần tiên cao nhất','heroes'],towerFloorWon:['Tầng Phong Thần Tháp','pve'],ownedTerritoryCount:['Lãnh địa đang giữ','world'],distinctMountainFloorsWon:['Tầng Tiên Sơn khác nhau đã thắng','pve'],distinctNamedCitiesCaptured:['Danh thành khác nhau đã thắng','world'],buzhouFloorWon:['Cửa Bất Chu Sơn cao nhất','pve'],distinctAdvancedBossWins:['Boss đại trận khác nhau đã thắng','pve']});
function questGo(o){
 const dest=questDestination(o);if(!dest)return '';
 const target=dest.focus==='building'?BUILDINGS.find(b=>b.id===o.id)?.name:dest.focus==='research'?TECHNOLOGIES.find(t=>t.id===o.id)?.name:null;
 return button('questNavigate','Tới '+esc(target||dest.label),false,'button ghost small','data-quest-focus="'+esc(dest.focus)+'" data-quest-objective="'+esc(JSON.stringify(o))+'"');
}
function questCycleTitle(row){
 const o=row.objective;
 if(row.cycle==='ONCE')return (o.metric==='building'?(BUILDINGS.find(b=>b.id===o.id)?.name||'Công trình')+' cấp':questMilestone[o.metric]?.[0]||'Thành tựu')+' '+fmt(o.need);
 if(row.cycle==='UTC_DAY'&&o.event==='landRaidWon')return 'Thắng trận cướp đất cấp '+fmt(o.minTargetLevel||1)+' trở lên';
 if(row.cycle==='UTC_DAY'&&o.event==='mountainFloorWon')return 'Thắng Tiên Sơn tầng '+fmt(o.minTargetLevel||1)+' trở lên';
 return row.title||o.title||'Nhiệm vụ';
}
function questCycleModel(state,row,now,policy=null){
 const q=d07CycleQuote(state,row,now,policy),rewards=[],held=[],chips=[];let grants=[];
 for(const x of row.knownSourceRewards||[]){if(x.kind==='fame'){rewards.push(fmt(x.quantity)+' danh vọng');chips.push({icon:'scroll',label:fmt(x.quantity)+' danh vọng',tip:'Danh vọng được cộng khi xác nhận nhận thưởng'});}else if(x.kind==='item'){const matches=x.namespace==='item'&&!archivedProductItem(x.id)&&!d08Item(x.id)?.hold?ITEMS.filter(i=>String(i.mobileSourceId)===String(x.id)&&i.fieldProvenance?.mobileSourceId?.sourceTable==='vat-pham'):[];const item=matches.length===1?matches[0]:null;if(item){grants.push(...Array(x.quantity).fill(item.id));rewards.push(item.name+' × '+fmt(x.quantity));chips.push({item,label:'×'+fmt(x.quantity),tip:item.name+' × '+fmt(x.quantity)});}else held.push(x);}}
 const full=!bagFits(state,grants),escrow=held.length+(row.escrowSourceRewardRows||[]).length,rankLocked=(state.gameplay?.official||0)<(row.rank||0),ready=q.ready&&!q.claimed;
 const reward=[...(q.vouchers?[fmt(q.vouchers)+' thẻ']:[]),...rewards,...(escrow?[escrow+' mục bảo lưu']:[])].join(' · ')||'Chỉ ghi nhận tiến độ';
 if(q.vouchers)chips.unshift({icon:'quests',label:fmt(q.vouchers)+' thẻ',tip:'Thẻ nhiệm vụ'});if(escrow)chips.push({icon:'library',label:escrow+' mục bảo lưu',tip:'Mục nguồn chưa được cấp trực tiếp; lưu biên nhận theo chính sách hiện hành'});return {row,q,full,rankLocked,ready,reward,chips,title:questCycleTitle(row)};
}
function g06ObjectiveArt(objective,state){
 const destination=questDestination(objective),id=objective?.id;
 const building=objective?.kind==='building'||objective?.metric==='building'?BUILDINGS.find(b=>b.id===id):null;
 if(building)return city05Art(building.id,state.levels[building.id]||1,'g06-mission-art');
 const map={city:'government',army:'barracks',tech:'academy',market:'market'};
 if(map[destination?.view])return city05Art(map[destination.view],state.levels[map[destination.view]]||1,'g06-mission-art');
 return premiumIcon(destination?.view||'quests','g06-mission-art');
}
function questCycleCard(model,mark,state,plan=null){
 const {row,q,full,rankLocked,ready,reward,chips,title}=model;
 const receipt=state.d08Runtime?.cycleClaims?.[q.key],isReserved=Boolean(receipt?.pendingItems?.length);const label=q.claimed?(isReserved?'Đã bảo lưu':'Đã nhận'):q.blocked?q.blocked:rankLocked?'Cần quan cấp '+row.rank:!q.ready?'Chưa đủ':full?'Bảo lưu thưởng':'Nhận thưởng';
 const hints={'d07-week-land':'5 dã địa khác nhau, cấp 3 trở lên','d07-week-mountain':'3 tầng Tiên Sơn khác nhau','d07-week-logistics':'3 chuyến vận tải đã giao khác nhau','d07-week-tower':'5 tầng mới đã vượt','d07-week-alliance':'3 lệnh đóng góp minh hội khác nhau'};
 const towerLimit=q.objective?.event==='towerFloorWon'&&TOWER_FLOORS-(state?.world.towerFloor||0)<Math.max(0,q.need-q.count);
 const detail=(row.description||hints[row.id]||'')+(q.objective?.minTargetLevel&&row.flex?' · cấp/tầng ≥ '+q.objective.minTargetLevel:'');
 const go=!q.claimed&&!rankLocked&&!q.ready&&!q.blocked?questGo(plan?.objective||q.objective||row.objective):!q.claimed&&q.ready&&full?button('view-inventory','Tới Túi đồ',false,'button ghost small'):'';
 const status=q.claimed?'received':rankLocked||q.blocked?'locked':ready&&full?'full':ready?'ready':'active';
 return '<article class="quest-card p09-quest p09-task-ticket p09-cycle-card" data-p09-status="'+status+'"><div class="quest-mark" aria-hidden="true">'+g06ObjectiveArt(q.objective||row.objective,state)+'</div><div class="p09-task-main"><div class="p09-task-heading"><div class="quest-title">'+esc(title)+'</div><small class="g06-state-label">'+esc(q.claimed?(isReserved?'Đã bảo lưu':'Đã nhận'):status==='full'?'Chờ chỗ trong túi':status==='ready'?'Có thể nhận':status==='locked'?'Chưa mở':'Đang thực hiện')+'</small></div><div class="quest-desc">'+(row.rank?'Quan '+row.rank+' · ':'')+esc(detail)+(towerLimit?' · Không còn đủ tầng mới trong kỳ':'')+(plan?.label?' · '+esc(plan.label):'')+'</div>'+nativeMeter('Tiến độ',Math.min(q.count,q.need),q.need,'jade')+'<div class="p09-reward-strip g06-cycle-reward"><small>Thưởng</small>'+(chips.length?chips.map(c=>'<span tabindex="0" data-native-tip="'+esc(c.tip)+'" title="'+esc(c.tip)+'">'+(c.item?itemArt(c.item):premiumIcon(c.icon))+'<b>'+esc(c.label)+'</b></span>').join(''):'<small>'+esc(reward)+'</small>')+'</div></div><div class="p09-task-action">'+go+button('claimD07Cycle',label,!ready,'button small','data-quest="'+esc(row.id)+'"')+'</div></article>';
}
function p01GemText(q){
 if(!q.available)return 'Chưa thể khảm: '+q.reason;
 const names={attack:'Công',magic:'Pháp',defense:'Thủ',resistance:'Kháng phép',maxHp:'HP tối đa',maxMana:'MP tối đa',speed:'Tốc',commandStrategy:'Mưu lược chỉ huy',commandAttack:'Hệ số công quân',commandDefense:'Hệ số thủ quân',double:'Liên kích',counter:'Phản kích',dodge:'Né',lifeSteal:'Hút máu',shieldBlock:'Đỡ đòn khiên vòng 1',mountMarch:'Bonus tốc độ ngựa'};
 const n=v=>new Intl.NumberFormat('vi-VN',{maximumFractionDigits:4}).format(v);
 const effects=rows=>rows.map(e=>e.target==='army_damage_proc'?'Proc '+e.chance+'% thêm '+e.bonusPct+'% (nhóm tối đa ×2)':e.target==='archer_attack'?'Cung vòng 1 +'+e.value+'%':e.target==='cavalry_attack'?'Kỵ +'+e.value+'%':({spear:'Kích',shield:'Thuẫn',archer:'Cung',cavalry:'Kỵ'}[e.attacker]||e.attacker)+' → '+({spear:'Kích',shield:'Thuẫn',archer:'Cung',cavalry:'Kỵ'}[e.defender]||e.defender)+' '+(e.target==='counter_crit_chance'?'bạo kích +':'khắc chế +')+e.value+(e.target==='counter_crit_chance'?' điểm %':'%')).join('; ')||'—';
 return (q.copyId?'Bản sao '+q.copyId+' · ':'')+(q.active?'Nếu khảm thành công: ':'Ngọc chưa có hiệu lực (kiểm tra cấp/độ bền). ')+(q.values.map(v=>(names[v.key]||v.key)+' '+n(v.from)+v.unit+' → '+n(v.to)+v.unit+' ('+(v.to>v.from?'+':'')+n(v.to-v.from)+(v.unit==='%'?' đ.%':v.unit)+')').join(' · ')||'Không đổi chỉ số trực tiếp')+((q.before.length||q.after.length)?' · Hiệu ứng có điều kiện trên món: '+effects(q.before)+' → '+effects(q.after):'')+(q.oldGem?' · Trả ngọc cũ; phí '+costText(q.cost):' · Rủi ro gốc '+n(q.failureChance*100)+'%')+'. Không dự báo sát thương trận.';
}
export function refreshFoundationGemImpact(state,select){
 const target=select.closest('.gear-upgrade-row')?.querySelector('[data-p01-gem-impact]');if(!target)return;
 const q=quoteGemImpact(state,select.dataset.p01Hero,select.dataset.p01Item,select.value);target.textContent=p01GemText(q);
}
function p01SkillText(hero,name){
 const q=combatSkillImpact(hero,name),n=v=>new Intl.NumberFormat('vi-VN',{maximumFractionDigits:2}).format(v);
 return 'Quân chiến: '+q.values.map(v=>v.label+' '+n(v.current)+'%'+(q.next>q.level?' → '+n(v.next)+'%':'')).join(' · ')+(q.saturated?' · Hệ số riêng đã bão hòa ở cấp này.':'')+(q.advanceKnown?' · Nâng cao giảm hồi quân địch 30% từ cấp 17.':' · Chưa xác minh lợi ích riêng khi nâng cao.')+' Hiệu quả thực còn phụ thuộc điều kiện, làm tròn và trần nhóm.';
}

function p01ProgressPanel(state){
 const q=foundationProgression(state,getEndgameBattles()),h=q.focal,hero=h&&HEROES.find(d=>d.id===h.id);
 return '<section class="panel ux169-progress-summary">'+subheading('Ba hướng tiến trình','Biên nhận hiện có')+'<div class="panel-body"><div class="city-overview">'+nativeFact('Đế nghiệp',q.required.done+'/'+q.required.total+' mục bắt buộc · chương '+q.chapter)+nativeFact('Thiên hạ',q.bosses+'/'+q.bossTotal+' Boss có biên nhận · Bất Chu '+q.buzhou+'/'+q.buzhouTotal)+nativeFact('Thần đạo',h?(hero?.name||h.id)+' · cấp '+h.current+' / từng đạt '+h.highest+' · '+h.skills+' Chiến Kỹ':'Chưa có thần tiên')+'</div><small>Bá chủ là mục tiêu tổng hợp tùy chọn, Toàn tập độc lập. '+q.optional.done+'/'+q.optional.total+' mục chính tuyến tùy chọn đã đạt; không cấp thêm thưởng hoặc tự đánh dấu hoàn tất.</small></div></section>';
}
function questCycleOverview(models,state){
 const kinds=[['UTC_DAY','Ngày','日'],['UTC_ISO_WEEK','Tuần','週'],['ONCE','Thành tựu','★']];
 const summary=kinds.map(([kind,label])=>{const rows=models.filter(m=>m.row.cycle===kind&&(!m.row.sourceDaily||m.q.policy?.legacy)&&(!m.q.policy?.legacy||!m.row.flex||m.row.originalWeekly));return '<span><b>'+label+': '+rows.filter(m=>m.ready).length+'</b> có thể nhận · '+rows.filter(m=>m.q.claimed).length+'/'+rows.length+' đã nhận</span>';}).join(' · ');
 const quick=kinds.flatMap(([kind,,mark])=>{
  const rows=models.filter(m=>m.row.cycle===kind&&!m.q.claimed&&!m.rankLocked&&!m.q.blocked&&(!m.row.sourceDaily||m.q.policy?.legacy));
  if(kind==='ONCE'||rows.some(m=>m.q.policy?.legacy)){const next=rows.find(m=>m.ready)||rows[0];return next?[questCycleCard(next,mark,state)]:[];}
  const flex=rows.filter(m=>m.row.flex),limit=Math.max(0,4-(flex[0]?.q.policy?.used||0));
  return flex.map((m,i)=>({m,i,plan:foundationQuestPlan(state,m.q,kind,state.lastTickAt)})).filter(x=>x.plan).sort((a,b)=>a.plan.rank-b.plan.rank||a.i-b.i).slice(0,limit).map(x=>questCycleCard(x.m,mark,state,x.plan));
 }).join('');
 return '<div class="p09-guide-condition"><b>Mục tiêu khả thi</b><div>'+summary+'</div><small>Ưu tiên thưởng đã đạt và hoạt động có điều kiện hiện tại. Không bảo đảm thắng hoặc giao hàng; các mục chưa xác định vẫn ở danh sách đầy đủ. Tối đa số lượt nhận flex còn lại của từng kỳ.</small></div>'+(quick?'<div class="quest-list">'+quick+'</div>':'');
}
function questCyclePanels(models,state,now){
 const day=Math.floor(now/86400000),week=Math.floor((day+3)/7);
 const nextDay=(day+1)*86400000,nextWeek=((week+1)*7-3)*86400000;
 const sortRows=rows=>rows.slice().sort((a,b)=>(a.q.claimed?3:a.ready?0:a.rankLocked?2:1)-(b.q.claimed?3:b.ready?0:b.rankLocked?2:1));
 const section=(kind,label,mark,reset)=>{
  const policy=kind==='ONCE'?null:questPeriodPolicy(state,kind,now),all=sortRows(models.filter(m=>m.row.cycle===kind));
  const source=kind==='UTC_DAY'&&!policy.legacy?all.filter(m=>m.row.sourceDaily):[];
  const rows=all.filter(m=>!source.includes(m)&&(!policy?.legacy||!m.row.flex||m.row.originalWeekly));
  const earned=rows.filter(m=>m.q.claimed).length,ready=rows.filter(m=>m.ready).length;
  const budget=policy?.budget||0;
  const resetNote=reset?'<div class="g06-period-head"><div class="g06-period-icon">'+premiumIcon('quests')+'</div><div><small>THỜI GIAN CÒN LẠI</small><b>'+esc(formatDuration(Math.max(0,reset-now)))+'</b><small>Làm mới '+(kind==='UTC_DAY'?'00:00 UTC mỗi ngày':'00:00 UTC thứ Hai')+'</small></div>'+(policy&&!policy.legacy?'<div class="g06-period-quota"><b>'+fmt(policy.used)+'/4 lượt nhận</b><div class="g06-period-slots">'+Array.from({length:4},(_,i)=>'<span data-used="'+(i<policy.used)+'" title="'+(i<policy.used?'Đã nhận':'Còn lượt')+'">'+premiumIcon(i<policy.used?'quests':'chest')+'</span>').join('')+'</div><small>'+fmt(policy.paid)+'/'+fmt(budget)+' thẻ · '+fmt(policy.unit)+' thẻ/mục</small></div>':'')+'<small class="g06-period-note">Xác nhận nhận hoặc bảo lưu thưởng trước khi kỳ kết thúc.</small></div>':'';
  let cards;
  if(kind==='ONCE'){
   const metrics=[...new Set(rows.map(m=>m.row.objective.metric))];
   cards=metrics.map(metric=>{const group=rows.filter(m=>m.row.objective.metric===metric),available=group.filter(m=>m.ready).length,label=metric==='building'?'Phát triển thành trì':questMilestone[metric]?.[0]||'Thành tựu';return '<details class="p09-chapter" '+(available?'open':'')+'><summary><span>'+esc(label)+'</span><small>'+group.filter(m=>m.q.claimed).length+'/'+group.length+' đã nhận · '+available+' có thể nhận</small></summary><div class="quest-list">'+group.map(m=>questCycleCard(m,mark,state)).join('')+'</div></details>';}).join('');
  }else{
   const locked=rows.filter(m=>m.rankLocked),open=rows.filter(m=>!m.rankLocked);
   cards='<div class="quest-list">'+open.map(m=>questCycleCard(m,mark,state)).join('')+'</div>'+(source.length?'<details class="p09-chapter"><summary><span>Thưởng nguồn dã địa / Tiên Sơn</span><small>Không cộng thêm thẻ</small></summary><div class="quest-list">'+source.map(m=>questCycleCard(m,mark,state)).join('')+'</div></details>':'')+(locked.length?'<details class="p09-chapter"><summary><span>Chưa đủ cấp quan</span><small>'+locked.length+' nhiệm vụ</small></summary><div class="quest-list">'+locked.map(m=>questCycleCard(m,mark,state)).join('')+'</div></details>':'');
  }
  return '<section class="panel p09-cycle-panel">'+subheading(label,ready+' có thể nhận · '+earned+'/'+rows.length+' đã nhận')+'<div class="panel-body">'+resetNote+(policy?.legacy?'<div class="p09-guide-condition">Kỳ cũ: giữ nguyên quyền nhận, đổi cơ chế sau reset. '+fmt(policy.paid)+'/'+fmt(budget)+' thẻ</div>':'')+cards+'</div></section>';
 };
 return section('UTC_DAY','Hằng ngày','日',nextDay)+section('UTC_ISO_WEEK','Hằng tuần','週',nextWeek)+section('ONCE','Thành tựu','★',null);
}
function questHeroPanel(state,now){
 const balance=state.gameplay.questVouchers||0,cap=rosterCapacity(state),shop=state.d08Runtime?.earnedShop,active=shop?.day===Math.floor(now/86400000),hunt=state.d08Runtime?.heroHunt;
 const chosen=['Lý Tịnh','Dương Tiễn','Bà Triệu','Thái Thượng Lão Quân'].map(name=>HEROES.find(h=>h.mobileSourceId&&h.name===name)).filter(Boolean);
 const current=HEROES.find(h=>h.id===hunt?.active),q=current?quoteHeroHunt(state,current.id,now):null;
 const pick=h=>button('selectHeroHunt',hunt?.active===h.id?'Đang theo dõi':'Theo đuổi',state.heroes.some(x=>x.id===h.id)||hunt?.active===h.id,'button small','data-hero="'+esc(h.id)+'"');
 let journey='';
 if(q){
  const gateReady=q.gates.every(g=>g.current>=g.need),reason=p02EarnedReason(state,current,q.earned,cap,now),can=q.routeReady&&state.heroes.length<cap;
  const steps=q.gates.map(g=>nativeMeter(g.label,Math.min(g.current,g.need),g.need,'jade')).join('')+nativeMeter('Cấp thần tiên cao nhất',Math.min(q.high,q.offer.minimumHighestOwnedHeroLevel),q.offer.minimumHighestOwnedHeroLevel,'jade')+q.goals.map(g=>nativeMeter(g.label,Math.min(g.count,g.need),g.need,'jade')).join('')+nativeMeter('Thẻ tích lũy',Math.min(q.balance,q.need),q.need,'gold');
  journey='<article class="panel p09-hunt-route"><header class="p09-hunt-header">'+premiumHeroImage(current,'avatar','',current.name)+'<div><h3>'+esc(current.name)+'</h3><small>'+esc(q.challenge)+' · '+fmt(q.need)+' thẻ · '+(q.done?'Đã gia nhập':'Hành trình đang theo dõi')+'</small></div></header><div class="panel-body">'+(q.done?'<p>Đã sở hữu thần tiên mục tiêu. Không cấp thêm tướng hoặc thưởng trùng.</p>':steps+'<div class="quest-desc">'+esc(reason)+'</div><div class="field-row">'+(!gateReady?button('view-city','Tới thành trì',false,'button ghost small'):q.high<q.offer.minimumHighestOwnedHeroLevel?button('view-heroes','Tu luyện',false,'button ghost small'):q.challengeCount<q.challengeNeed?button('view-'+q.view,'Làm thử thách',false,'button ghost small'):'')+button('redeemHeroHunt','Hoàn tất · đổi '+fmt(q.need)+' thẻ',!can,'button small','data-hero="'+esc(current.id)+'"')+'</div>')+'</div></article>';
 }
 const cards=chosen.map(h=>{const earned=quoteEarnedHero(state,h.id,now);if(!earned.offer)return '';const owned=state.heroes.some(x=>x.id===h.id);return '<article class="quest-card p09-hero-target"><div class="quest-mark">'+premiumIcon('heroes')+'</div><div><div class="quest-title">'+esc(h.name)+(owned?' · Đã sở hữu':'')+'</div>'+nativeMeter('Thẻ tích lũy',Math.min(balance,earned.offer.costVouchers),earned.offer.costVouchers,'gold')+'<div class="quest-desc">Cần thần tiên từng đạt cấp '+earned.offer.minimumHighestOwnedHeroLevel+'</div></div><div class="p09-task-action">'+pick(h)+questRecruitButton('Chiêu mộ',h.name)+'</div></article>';}).join('');
 const info='<div class="p09-guide-condition"><b>'+fmt(balance)+' thẻ nhiệm vụ</b> · Đổi thần tiên '+(active&&shop.heroUsed?1:0)+'/1 hôm nay · Cửa hàng chung '+(active?shop.used||0:0)+'/10 lượt · Tiên Gia Phủ '+state.heroes.length+'/'+cap+'</div>';
 return '<section class="panel p09-cycle-panel">'+subheading('Săn thần tiên','Chọn mục tiêu · hoàn thành hành trình')+'<div class="panel-body">'+info+journey+'<p class="muted">Chọn một thần tiên. Tiến độ chỉ tăng khi đang theo dõi; tạm dừng và bảo toàn khi đổi mục tiêu. Đổi bằng đúng giá hiện hành. Thần tiên mạnh phải hoàn thành nhiệm vụ dù nhận qua Dịch Quán, thẻ, rương hay Thần lệnh.</p><div class="quest-list">'+cards+'</div>'+questRecruitButton('Chọn trong toàn bộ thần tiên')+'</div></section>';
}
function rareGearPanel(state,now){
 const bySet=[['hoan-hi','Bộ Hoan Hỉ','3 tầng Tiên Sơn khác nhau trong tuần'],['ba-vuong','Bộ Bá Vương','2 Boss khác nhau trong tuần']];
 const sections=bySet.map(([key,name,task])=>{
  const quotes=RARE_SET_ROWS.filter(r=>r.set===key).map(r=>quoteEarnedItem(state,r.chest,now)).filter(q=>q?.rare);
  if(!quotes.length)return '';
  const progress=quotes[0].rare,owned=quotes.filter(q=>q.rare.owned||q.rare.claimed).length;
  return '<section class="p09-rare-set"><header><b>'+esc(name)+'</b><span>'+owned+'/6 món · 1 món/tuần</span></header>'+nativeMeter(task,Math.min(progress.progress,progress.need),progress.need,'jade')+'<div class="p09-rare-grid">'+quotes.map(q=>'<article class="quest-card p09-rare-card">'+itemArt(q.rare.target)+'<div><b>'+esc(q.rare.target.name)+'</b><small>'+fmt(q.row.offer.vouchers)+' thẻ · '+esc(q.reason||'Có thể đổi')+'</small></div>'+button('buyEarnedItem',q.rare.claimed?'Đã nhận':'Đổi & mở',!q.available,'button small','data-source-id="'+esc(q.row.id)+'"')+'</article>').join('')+'</div></section>';
 }).join('');
 return '<section class="panel p09-cycle-panel">'+subheading('Săn trang bị','Tiên Sơn · Boss · bộ Cam')+'<div class="panel-body"><div class="p09-guide-condition">'+fmt(state.gameplay.questVouchers||0)+' thẻ · Mỗi bộ tối đa một món mỗi tuần UTC. Rương nguồn mở đúng món, không quay ngẫu nhiên. Trang bị nhận từ đường này khóa bán.</div>'+sections+'<div class="field-row">'+button('view-pve','Tới thử thách',false,'button small')+button('view-market','Đổi đồ / nguyên liệu',false,'button ghost small')+button('view-inventory','Túi đồ / rèn',false,'button ghost small')+'</div></div></section>';
}

function g06RankPanel(state){
 const q=officialPromotionQuote(state,ITEMS),current=officialRankName(q.current);
 const seal=ITEMS.find(item=>{const effect=itemUseRule(item);return effect?.kind==='officialSeal'&&Math.min(18,Math.max(1,q.current||q.rank))>=effect.minimumRank&&Math.min(18,Math.max(1,q.current||q.rank))<=effect.maximumRank;});
 const sealArt=seal?itemArt(seal,'g06-rank-emblem'):premiumIcon('scroll','g06-rank-emblem');
 const ladder=Array.from({length:OFFICIAL_MAX_NEW_RANK},(_,i)=>{const rank=i+1,label=officialRankName(rank),status=rank<=q.current?'earned':rank===q.rank&&!q.maxed?'next':'locked';return '<div class="g06-ladder-step" data-rank-state="'+status+'" tabindex="0" title="'+esc(label+' · Bậc '+rank)+'" data-native-tip="'+esc(label+' · Bậc '+rank+(status==='earned'?' · Đã đạt':status==='next'?' · Mục tiêu tiếp theo':' · Chưa đạt'))+'"><span>'+fmt(rank)+'</span><small>'+esc(label)+'</small></div>';}).join('');
 const court='<div class="g06-rank-head g06-court-scene"><img class="g06-court-landscape" src="'+esc(assetUrl('./assets/city-panorama.jpg'))+'" alt=""><div class="g06-court-architecture" aria-hidden="true">'+city05Art('government',state.levels.government||1,'g06-court-art')+'</div><div class="g06-court-caption"><small>ĐIỆN SẮC PHONG</small><div class="g06-rank-emblem-frame" title="Minh họa quan ấn theo bậc; không biểu thị vật phẩm sở hữu">'+sealArt+'</div><div class="g06-rank-identity"><small>Quan chức hiện tại</small><h3>'+esc(current)+'</h3><small>Bậc '+fmt(q.current)+'</small></div></div></div>';
 const header='<section class="g06-ladder"><header><b>Quan lộ · 18 bậc</b><span>'+fmt(Math.min(q.current,OFFICIAL_MAX_NEW_RANK))+'/'+OFFICIAL_MAX_NEW_RANK+' đã đạt</span></header><div class="g06-ladder-grid">'+ladder+'</div></section>';
 if(q.maxed)return '<section class="panel g06-rank-panel">'+subheading('Thăng quan','Đã đạt tối đa')+'<div class="panel-body">'+court+header+'<p>Quan chức hiện tại được bảo toàn.</p></div></section>';
 const gate=(icon,label,value,need,kind)=>'<div class="g06-rank-gate" data-ready="'+(value>=need)+'"><span class="g06-gate-icon">'+premiumIcon(icon)+'</span><div>'+nativeMeter(label,value,need,kind)+'<small>'+esc(value>=need?'Đã đủ':'Thiếu '+fmt(need-value))+'</small></div></div>';
 const requirements='<div class="g06-rank-meters">'+gate('city','Tử Vi Thành',state.levels.citadel||0,q.row.citadel,'jade')+gate('scroll','Danh vọng',state.fame||0,q.fame,'gold')+gate('gold','Vàng',state.resources.gold||0,q.gold,'gold')+'</div>';
 const materials=q.materials.map(m=>{
  const has=m.owned+m.alternateOwned;const sourceId=m.alternative|| (isOfficialRankSourceMaterial(m.id)?m.id:null),offer=sourceId?quoteEarnedItem(state,sourceId,state.lastTickAt):null;const exchange=m.missing&&offer?.row?.offer?'<div class="g06-rank-exchange"><span tabindex="0" data-native-tip="'+esc(offer.reason||'Đổi bằng thẻ nhiệm vụ theo giá và giới hạn hiện hành')+'">'+button('buyEarnedItem','Đổi '+fmt(offer.row.offer.qty||1)+' · '+fmt(offer.row.offer.vouchers)+' thẻ',!offer.available,'button small','data-source-id="'+esc(sourceId)+'"')+'</span><small>'+esc(offer.available?'Đổi nguyên liệu còn thiếu':offer.reason||'Chưa thể đổi')+'</small></div>':'';
  const alternative=m.alternateItem?'<div class="g06-rank-alternative">'+itemArt(m.alternateItem)+'<div><b>'+esc(m.alternateItem.name)+'</b><small>'+fmt(m.alternateOwned)+' sở hữu · '+fmt(d08Item(m.alternative)?.offer?.vouchers||0)+' thẻ/món</small></div></div>':'';
  return '<article class="g06-rank-material" data-ready="'+(m.missing===0)+'">'+(m.original?itemArt(m.original):premiumIcon('library'))+'<div><b>'+esc(m.original?.name||m.id)+'</b>'+nativeMeter('Đủ nguyên liệu',Math.min(has,m.count),m.count,'jade')+'<small>Gốc '+fmt(m.owned)+' · thay thế '+fmt(m.alternateOwned)+' · sẽ dùng '+fmt(m.take)+' + '+fmt(m.alternateTake)+'</small>'+(m.missing?'<small>Thiếu '+fmt(m.missing)+'</small>':'<small>Đã đủ</small>')+alternative+exchange+(isOfficialRankSourceMaterial(m.id)?'<small>Đổi tại Triều Ca Thị hoặc mở Thỏ Vàng; không bảo đảm kết quả rương.</small>':'')+'</div></article>';
 }).join('');
 const tip=q.available?'Tiêu hao đúng vàng và nguyên liệu theo điều kiện. Thưởng chỉ cấp một lần.':q.unmet.join(' · ');
 return '<section class="panel g06-rank-panel">'+subheading('Thăng quan','Bậc '+fmt(q.rank)+' / '+OFFICIAL_MAX_NEW_RANK)+'<div class="panel-body"><div class="g06-court-layout">'+court+'<div class="g06-rank-target"><div class="g06-edict-title"><div>'+premiumIcon('scroll','g06-edict-scroll')+'</div><div><small>CHIẾU CHỈ · SẮC PHONG TIẾP THEO</small><h3>'+esc(q.row.name)+' <small>· '+fmt(q.rank)+' / '+OFFICIAL_MAX_NEW_RANK+'</small></h3></div><span class="g06-edict-seal" aria-hidden="true">'+sealArt+'</span></div>'+requirements+'<div class="g06-rank-reason" data-ready="'+q.available+'">'+esc(q.available?'Đủ điều kiện thăng quan':'Còn thiếu: '+q.unmet.join(' · '))+'</div><footer class="g06-rank-footer"><div class="p09-reward-strip"><small>Thưởng một lần</small><span>'+premiumIcon('quests')+'<b>'+fmt(q.row.reward.questVouchers)+' thẻ</b></span></div><div class="field-row"><span tabindex="0" data-native-tip="'+esc(tip)+'">'+button('officialPromote','Thăng '+q.row.name,!q.available,'button')+'</span>'+button('view-market','Đến thị trường',false,'button ghost small')+'</div></footer></div></div>'+(materials?'<h4>Nguyên liệu cần có</h4><div class="g06-rank-materials">'+materials+'</div>':'')+header+'</div></section>';
}

function questScreen(state,_now,uiState={}){
 const hold=d07LegacyHold(state);
 const focusIndex=D07_CHAPTERS.findIndex((ch,i)=>d07ChapterOpen(state,i)&&ch.tasks.some(t=>{const q=d07TaskQuote(state,t);return q.done&&!q.claimed&&!hold&&!Object.keys(questRewardShortage(state,t)).length||t.required&&!q.done;}));
 const sections=D07_CHAPTERS.map((ch,i)=>{
  const open=d07ChapterOpen(state,i);let received=0,available=0,blockedCount=0;const rows=ch.tasks.slice().sort((a,b)=>{const rank=t=>{const q=d07TaskQuote(state,t);return q.claimed?4:q.done&&!Object.keys(questRewardShortage(state,t)).length?0:q.done?1:t.required?2:3;};return rank(a)-rank(b);}).map(task=>{
   const q=d07TaskQuote(state,task),shortage=questRewardShortage(state,task),full=Object.keys(shortage).length>0,desc=q.objectives.map(o=>esc(p4ObjectiveLabel(o))+' '+fmt(Math.min(o.current,o.goal))+'/'+fmt(o.goal)).join(' · ');
   const ready=!q.claimed&&!hold&&open&&q.done,status=q.claimed?'received':ready&&full?'full':ready?'ready':hold?'hold':!open?'locked':'active';if(q.claimed)received++;if(ready)available++;if(status==='full')blockedCount++;
   const meters=nativePreview?'<div class="native-quest-objectives">'+q.objectives.map(o=>nativeMeter(p4ObjectiveLabel(o),o.current,o.goal,'jade')).join('')+'</div>':'<div class="quest-desc">'+desc+'</div>';
   const rewards='<div class="p09-reward-strip"><small>Thưởng</small>'+Object.entries(task.reward.resources||{}).filter(([,v])=>v>0).map(([k,v])=>'<span tabindex="0" title="'+esc(RESOURCE_INFO[k]?.name||k)+'">'+(RESOURCE_INFO[k]?premiumIcon(k):esc(k))+'<b>'+fmt(v)+'</b></span>').join('')+(task.reward.questVouchers?'<span title="Thẻ nhiệm vụ">'+premiumIcon('quests')+'<b>'+fmt(task.reward.questVouchers)+' thẻ</b></span>':'')+'</div>';
   return '<article class="quest-card p09-quest p09-task-ticket g06-story-ticket" data-p09-status="'+status+'"><div class="quest-mark" aria-hidden="true">'+g06ObjectiveArt(q.objectives.find(o=>o.current<o.goal)||q.objectives[0],state)+'</div><div class="p09-task-main"><div class="p09-task-heading"><div class="quest-title">'+esc(task.title)+'</div><small class="g06-state-label">'+(task.required?'Chính tuyến':'Tùy chọn')+' · '+esc(q.claimed?'Đã nhận':status==='full'?'Có thể bảo lưu':status==='ready'?'Có thể nhận':status==='locked'?'Chưa mở':status==='hold'?'Chờ đối chiếu':'Đang thực hiện')+'</small></div>'+meters+rewards+(status==='full'?'<div class="quest-desc">Cần thêm chỗ kho: '+esc(cityCostText(shortage))+'</div>':'')+'</div><div class="p09-task-action">'+(!q.claimed&&open&&!q.done?q.objectives.filter(o=>o.current<o.goal).map(questGo).join(''):status==='full'?questGo({kind:'building',id:'storehouse'}):'')+button('claimD07Task',q.claimed?'Đã nhận':hold?'Chờ đối chiếu':!open?'Chưa mở':q.done?(full?'Bảo lưu thưởng':'Nhận thưởng'):'Chưa xong',q.claimed||hold||!open||!q.done,'button small','data-quest="'+task.id+'"')+'</div></article>';
  }).join('');
  return '<details class="p09-chapter g06-story-chapter" data-chapter-state="'+(open?'open':'locked')+'" '+(i===focusIndex?'open':'')+'><summary><span class="g06-chapter-name">'+city05Art('citadel',state.levels.citadel||1,'g06-chapter-art')+'<span><small>THIÊN MỆNH · CHƯƠNG '+fmt(i+1)+'</small><b>'+esc(ch.title)+'</b></span></span><small>'+received+'/'+ch.tasks.length+' đã nhận · '+(available?available+' có thể nhận':open?'Đã mở':'Chưa mở')+(blockedCount?' · '+blockedCount+' chờ kho':'')+'</small></summary>'+nativeMeter('Thưởng đã nhận',received,ch.tasks.length,'jade')+'<div class="quest-list g06-story-grid">'+rows+'</div></details>';
 }).join('');
 const dayPolicy=questPeriodPolicy(state,'UTC_DAY',_now),weekPolicy=questPeriodPolicy(state,'UTC_ISO_WEEK',_now);
 const models=D07_CYCLES.map(row=>questCycleModel(state,row,_now,row.cycle==='UTC_DAY'?dayPolicy:row.cycle==='UTC_ISO_WEEK'?weekPolicy:null));
 const cycles=questCyclePanels(models,state,_now),pending=questPendingSummary(state);
 const heldItems=Object.entries(pending.items).map(([id,n])=>{const item=ITEMS.find(i=>i.id===id);return '<span tabindex="0" title="'+esc(item?.name||id)+' × '+fmt(n)+'">'+(item?itemArt(item):premiumIcon('inventory'))+'<b>×'+fmt(n)+'</b></span>';}).join('');
 const heldResources=Object.entries(pending.resources).map(([k,n])=>'<span tabindex="0" title="'+esc(RESOURCE_INFO[k]?.name||k)+'"><b>'+premiumIcon(k)+fmt(n)+'</b></span>').join('');const canReceive=pending.canReceive;
 const pendingPanel=pending.claims?'<section class="panel p09-cycle-panel">'+subheading('Thưởng bảo lưu',pending.claims+' biên nhận')+'<div class="panel-body"><div class="p09-reward-strip g06-pending-rewards">'+heldResources+heldItems+'</div><p class="muted">Thưởng đã xác nhận không mất qua reset. Nhận phần còn chỗ; phần còn lại giữ nguyên.</p><p class="g06-rank-reason" data-ready="'+canReceive+'">'+(canReceive?'Có thể nhận một phần hoặc toàn bộ.':'Kho hoặc túi chưa đủ chỗ.')+'</p>'+button('claimD07Pending','Nhận phần đủ chỗ',!canReceive,'button small')+' '+button('view-inventory','Túi đồ',false,'button ghost small')+'</div></section>':'';
 return tutorialPanel(state,questCycleOverview(models,state),true)+p01ProgressPanel(state)+pendingPanel+cycles+g06RankPanel(state)+questHeroPanel(state,_now)+rareGearPanel(state,_now)+'<section class="panel g06-story-panel">'+subheading('Chính tuyến D07',D07_CHAPTERS.length+' chương · '+D07_CHAPTERS.reduce((n,c)=>n+c.tasks.length,0)+' nhiệm vụ')+'<div class="panel-body">'+(hold?'<div class="hint">Thưởng chính tuyến save cũ đang chờ đối chiếu; không cấp trùng.</div>':'')+sections+'</div></section>'+g01RewardPanel(state,_now,'quests');
}


const SOURCE_CATEGORY_LABELS=Object.freeze({'than-tien':'Thần tiên','binh-chung':'Binh chủng','phap-bao':'Pháp bảo','vat-pham':'Vật phẩm','cong-trinh':'Công trình','khoa-ky':'Khoa kỹ','danh-thanh':'Danh thành','legacy-quest':'Lịch sử · Nhiệm vụ','legacy-city-garrison':'Lịch sử · Thủ quân','legacy-elfland':'Lịch sử · Tiên Sơn','legacy-buzhou':'Lịch sử · Bất Chu Sơn'});
const lib22Clean=v=>String(v??'').replace(/(?:VERIFIED_LEGACY|VERIFIED_MOBILE|SIMULATED_LOCAL_POLICY|SIMULATED|UNKNOWN|provenance|snapshot|WIKI|KanaWorks_AI|D0[1-8](?=\b))/gi,'').replace(/\s+/g,' ').trim();
const lib22Id=r=>String(r.sourceId??r.id);
const lib22Fold=v=>String(v??'').toLocaleLowerCase('vi').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d');
const lib22Index=(rows,key='mobileSourceId')=>new Map(rows.filter(x=>x[key]!=null).map(x=>[String(x[key]),x]));
const lib22Tech=lib22Index(TECHNOLOGIES),lib22City=lib22Index(WORLD_NODES,'mobileCityId');
const lib22TechText=['Tăng sản lượng lương thực','Tăng sản lượng gỗ','Tăng sản lượng đá','Tăng sản lượng đồng','Tăng thu vàng','Tăng sức chứa kho','Tăng sức tải và số đoàn vận tải','Tăng tốc xây dựng','Tăng tốc huấn luyện','Tăng công kích quân đội','Tăng hệ số phòng thủ','Tăng HP quân đội','Tăng sức chỉ huy','Tăng cơ hội trinh sát Tiên Sơn','Tăng cơ hội trinh sát tài nguyên','Tăng tốc hành quân và vận tải','Tăng cơ hội trinh sát quân đội','Tăng chỉ số phòng ngự thần tiên','Giảm MP tiêu hao của pháp bảo và phép có mức MP cố định'];
function lib22Records(category){
 if(category==='legacy-quest')return LEGACY_QUESTS.map(r=>({sourceId:r.sourceId??r.id,name:r.title,description:r.content,brief:r.brief,target:r.target}));
 if(category==='legacy-city-garrison')return LEGACY_CITY_GARRISONS.flatMap(c=>c.guards.map(g=>({sourceId:String(g.sourceRowIndex),name:g.generalName,description:[c.mobileCityName||'Danh thành cũ',c.coordinateKey,g.leadSoldierName,fmt(g.leadSoldierCount)+' quân'].join(' · ')})));
 if(category==='legacy-elfland')return LEGACY_ELFLAND_LOCATIONS.map(r=>({sourceId:r.ElflandID,name:r.ElflandName,description:r.ElflandDescribe,facts:[['Cấp',r.ElflandLevel],['Số tầng',r.FloorNum],['Tọa độ',r.PosX+', '+r.PosY]]}));
 if(category==='legacy-buzhou')return LEGACY_BUZHOU_FLOORS.map((r,i)=>({sourceId:r.sourceId??r.FloorID??i+1,name:'Cửa '+(i+1),description:'Đội hình và điều kiện theo hồ sơ lịch sử.',facts:[['Cấp thấp nhất',r.generalMinLevel],['Cấp cao nhất',r.generalMaxLevel],['Sức chỉ huy',r.generalLeadPopulation]]}));
 const records=MOBILE_SOURCE_DATABASE.categories[category]||[];
 if(category==='cong-trinh'){
  const known=new Set(records.map(lib22Id));
  return [...records,...PUBLIC_BUILDINGS.filter(b=>!known.has(publicBuildingSourceId(b))).map(b=>({sourceId:publicBuildingSourceId(b),name:b.name}))];
 }
 return records;
}
function lib22Projection(category,record,state){
 const id=lib22Id(record),historical=category.startsWith('legacy-');
 const item=['phap-bao','vat-pham'].includes(category)?libraryItemById.get(id):null;
 const hero=category==='than-tien'?libraryHeroById.get(id):null;
 const troop=category==='binh-chung'?libraryTroopById.get(id):null;
 const building=category==='cong-trinh'?libraryBuildingById.get(id):null;
 const tech=category==='khoa-ky'?lib22Tech.get(id):null;
 const city=category==='danh-thanh'?lib22City.get(id):null;
 let status=historical?'Hồ sơ lịch sử':'Chỉ tham khảo',facts=[],body='',route='';
 if(hero){status='Có trong danh mục thần tiên';facts=[['Phẩm chất',hero.mobileQuality||hero.quality],['Hệ',ELEMENT_NAMES[hero.element]||'Chưa xác định'],['Vai trò',hero.mobileOccupation||hero.role],['Đã sở hữu',state.heroes.some(h=>h.id===hero.id)?'Có':'Chưa']];body='Chỉ số chiến đấu phụ thuộc cấp, trang bị, binh chủng và pháp bảo.';route='heroes';}
 else if(troop){const row=d08Troop(id);status=row?'Binh chủng huấn luyện':'Chỉ tham khảo';facts=row?[...Object.entries(row.stats||{}),['Binh hệ',row.family],['Dân số / quân',row.population],['Thời gian cơ sở (giây)',row.baseSeconds]]:[];if(row){body='<div class="lib22-cost">'+r3ResourceChips(row.cost)+'</div><small>Chi phí cơ sở mỗi quân; điều kiện và thời gian thực tế xem tại Binh doanh.</small>';route='army';}}
 else if(building){status='Công trình trong game';facts=[['Khu vực',building.zone],['Cấp tối đa',building.maxLevel],['Cấp cao nhất tại kinh đô',highestBuildingLevel(state,building.id)]];body='Xem điều kiện, chi phí và tác dụng từng cấp tại Thành trì.';route='city';}
 else if(tech){const n=Number(tech.id.split('-').at(-1));status='Nghiên cứu trong game';facts=[['Cấp hiện tại',state.technologies[tech.id]||0],['Cấp tối đa',tech.maxLevel]];body=lib22TechText[n-1]||'';route='tech';}
 else if(item){const row=d08Item(id),held=archivedProductItem(id)||Boolean(row?.hold);status=held?'Bảo lưu · không xác nhận hiệu lực':row?'Có hồ sơ vật phẩm':'Có trong danh mục';facts=[['Loại',item.mobileGroup||item.type],['Phẩm chất',item.mobileQuality],['Vị trí',item.mobileEquipmentSlot],['Cấp yêu cầu',item.mobileRequiredLevel],['Trong túi',state.items.filter(x=>x===item.id).length]];body=held?'Vật phẩm đã sở hữu được giữ nguyên. Không mặc định hiệu lực hoặc nguồn nhận mới.':typeof row?.localEffect==='string'?esc(lib22Clean(row.localEffect)):'Xem điều kiện sử dụng, trang bị hoặc đổi tại giao diện tương ứng.';route='inventory';}
 else if(city){status='Địa điểm trên thế giới';facts=[['Loại',city.kind],['Tọa độ',city.col!=null&&city.row!=null?city.col+', '+city.row:null]];body='Đội hình phòng thủ, quyền sở hữu và sản lượng có thể thay đổi. Xem trạng thái hiện tại trên bản đồ.';route='world';}
 if(historical){facts=record.facts||[];body='Hồ sơ lịch sử chỉ dùng để tra cứu, không xác nhận điều kiện hoặc phần thưởng hiện tại.';}
 const factHtml=facts.filter(([k,v])=>v!=null&&v!=='').map(([k,v])=>nativeFact(k,typeof v==='number'?fmt(v):lib22Clean(v))).join('');
 const sourceText=[record.description,record.brief,record.target].filter(Boolean).map(lib22Clean).filter(Boolean);
 const history=sourceText.length?'<details class="lib22-history"><summary>'+(historical?'Nội dung lịch sử':'Mô tả tham khảo')+'</summary>'+sourceText.map(v=>'<p>'+esc(v)+'</p>').join('')+'<small>Không dùng nội dung tham khảo để tính chỉ số hoặc phần thưởng.</small></details>':'';
 return {status,html:'<div class="lib22-facts">'+factHtml+'</div><div class="lib22-effective"><b>'+(historical?'Phạm vi tra cứu':'Thông tin trong game')+'</b><div>'+body+'</div></div>'+history+(route?'<button type="button" class="button small lib22-route" data-view="'+route+'">Mở '+esc(NAV.find(x=>x[0]===route)?.[2]||'')+'</button>':'')};
}
function sourceLibraryScreen(state,_now,uiState={}){
 const category=Object.hasOwn(SOURCE_CATEGORY_LABELS,uiState.sourceCategory)?uiState.sourceCategory:'than-tien';
 const records=lib22Records(category),q=lib22Fold(String(uiState.sourceQuery||'').trim());
 const exact=q?records.filter(r=>lib22Fold(lib22Id(r))===q):[];
 const matched=q?(exact.length?exact:records.filter(r=>lib22Fold([lib22Id(r),r.name,r.description,r.brief,r.target,JSON.stringify(r.details||[])].join(' ')).includes(q))):records;
 const pageSize=24,pageCount=Math.max(1,Math.ceil(matched.length/pageSize)),page=Math.min(pageCount-1,Math.max(0,Number(uiState.sourcePage)||0));
 const historical=category.startsWith('legacy-');
 const cards=matched.slice(page*pageSize,(page+1)*pageSize).map(record=>{
  const image=libraryArt(category,record);
  const p=lib22Projection(category,record,state),displayImage=historical?premiumIcon(category==='legacy-city-garrison'?'army':'scroll'):image;
  return '<article class="source-entry lib22-entry" data-p10-source-id="'+esc(lib22Id(record))+'" data-lib22-status="'+esc(p.status)+'"><div class="source-entry-head"><div class="source-art">'+displayImage+'</div><div><span class="eyebrow">'+esc(SOURCE_CATEGORY_LABELS[category])+'</span><h3 title="'+esc(record.name)+'">'+esc(record.name)+'</h3><small>Mã tra cứu: '+esc(lib22Id(record))+'</small></div><span class="lib22-status">'+esc(p.status)+'</span></div>'+p.html+'</article>';
 }).join('')||'<div class="empty-state"><strong>Không tìm thấy hồ sơ</strong><p>Thử tên khác hoặc mã tra cứu.</p></div>';
 const options=Object.entries(SOURCE_CATEGORY_LABELS).map(([id,label])=>'<option value="'+id+'" '+(id===category?'selected':'')+'>'+esc(label)+' · '+fmt(lib22Records(id).length)+'</option>').join('');
 return '<section class="panel p10-source-panel lib22-panel" data-p10-source-category="'+esc(category)+'" data-p10-source-page="'+page+'">'+subheading('Thư tịch',fmt(matched.length)+' / '+fmt(records.length)+' hồ sơ')+'<div class="panel-body"><div class="source-library-toolbar ux28-toolbar"><label class="field">Danh mục<select class="input" data-source-category>'+options+'</select></label><form data-form="source-search" class="field"><label for="source-query">Tìm tên hoặc mã</label><div class="field-row"><input id="source-query" class="input" type="search" name="query" value="'+esc(uiState.sourceQuery||'')+'" placeholder="Tên hoặc mã tra cứu"><button class="button small" type="submit">Tìm</button></div></form></div><details class="hint ux170-source-note"><summary>Hướng dẫn tra cứu</summary><div>'+(historical?'Dữ liệu lịch sử không điều khiển gameplay.':'Thông tin trong game được tách khỏi mô tả tham khảo. Tra cứu không tiêu hao tài nguyên.')+'</div></details>'+pageNavigation(page,matched.length,pageSize,'sourcePage','hồ sơ')+'<div class="source-entry-list">'+cards+'</div>'+(nativePreview?'':pageNavigation(page,matched.length,pageSize,'sourcePage','hồ sơ'))+'</div></section>';
}
// P08-D: one visual exchange ticket; exact existing D05 quote and stock gates.
function tradeResourceOptions(selected){return Object.entries(RESOURCE_INFO).map(([id,r])=>'<option value="'+id+'"'+(id===selected?' selected':'')+'>'+esc(r.name)+'</option>').join('');}
function tradeResourcePicker(side,selected){return '<div class="p08-resource-picker" role="group" aria-label="'+(side==='from'?'Chọn tài nguyên đem đổi':'Chọn tài nguyên muốn nhận')+'">'+Object.entries(RESOURCE_INFO).map(([id,r])=>'<button type="button" class="p08-resource-choice" data-trade-side="'+side+'" data-trade-resource="'+id+'" aria-pressed="'+(selected===id)+'" title="'+esc(r.name)+'">'+premiumIcon(id)+'<span>'+esc(r.short)+'</span></button>').join('')+'</div>';}
function tradeWorkspace(state,uiState){
 const d=uiState.tradeDraft||{},from=RESOURCE_INFO[d.from]?d.from:'food',to=RESOURCE_INFO[d.to]&&d.to!==from?d.to:(from==='timber'?'food':'timber'),amount=String(d.amount??100),cities=state.cities.filter(c=>!c.isCapital&&state.world.captures.includes(c.nodeId)),cityId=cities.some(c=>c.id===d.cityId)?d.cityId:'capital';
 return '<section class="panel p08-trade-workspace" data-market-page="exchange">'+subheading('Thị trường Triều Ca','')+'<div class="panel-body"><form data-form="trade" class="p08-exchange-form"><header class="p08-exchange-header ux28-toolbar"><div><h3>Đổi tài nguyên</h3><p>Đưa tài nguyên bạn có, lấy tài nguyên bạn cần.</p></div><label>Giao dịch tại <select name="cityId" class="input"><option value="capital"'+(cityId==='capital'?' selected':'')+'>Thành chính</option>'+cities.map(c=>'<option value="'+esc(c.id)+'"'+(c.id===cityId?' selected':'')+'>'+esc(c.name)+'</option>').join('')+'</select></label></header><div class="p08-exchange-pair"><section class="p08-exchange-side p08-pay-side"><h4><span>1</span> Đem đổi</h4><select name="from" id="trade-from" hidden aria-label="Tài nguyên đem đổi">'+tradeResourceOptions(from)+'</select>'+tradeResourcePicker('from',from)+'<div class="p08-stock-line"><span>Trong kho</span><b data-trade-stock="from">—</b></div><label for="trade-amount" class="p08-amount-label">Số lượng đem đổi</label><div class="p08-amount-entry">'+premiumIcon(from,'p08-pay-icon')+'<input class="input" type="number" name="amount" id="trade-amount" min="1" max="100000" value="'+esc(amount)+'" inputmode="numeric"></div><div class="p08-quick-amounts">'+[100,500,1000,'max'].map(a=>'<button type="button" class="button ghost small" data-trade-amount="'+a+'">'+(a==='max'?'Tối đa':fmt(a))+'</button>').join('')+'</div></section><button type="button" class="p08-swap" data-trade-swap aria-label="Đảo tài nguyên đem đổi và nhận" title="Đảo chiều đổi">⇄</button><section class="p08-exchange-side p08-receive-side"><h4><span>2</span> Muốn nhận</h4><select name="to" id="trade-to" hidden aria-label="Tài nguyên muốn nhận">'+tradeResourceOptions(to)+'</select>'+tradeResourcePicker('to',to)+'<div class="p08-stock-line"><span>Trong kho</span><b data-trade-stock="to">—</b></div><div class="p08-receive-output">'+premiumIcon(to,'p08-receive-icon')+'<div><small>Thực nhận sau phí</small><strong data-trade-received>—</strong><b data-trade-received-unit>'+esc(RESOURCE_INFO[to].name)+'</b></div></div></section></div><div class="p08-exchange-footer ux170-exchange-confirm"><h4>3 · Xác nhận</h4><div class="p08-exchange-info" data-p3-trade-quote aria-live="polite"><strong data-trade-status>Đang tính...</strong><div class="p08-exchange-fee"><span data-trade-fee></span><span data-trade-limit></span><span data-trade-rate></span></div><details class="p08-exchange-detail"><summary>Chi tiết giao dịch</summary><div data-trade-detail></div></details></div><button type="submit" class="button p08-exchange-submit">Xác nhận đổi hàng</button></div></form></div></section>';
}
export function refreshTradeQuote(state,now=state.lastTickAt){
 const form=document.querySelector('form[data-form="trade"]');if(!form)return;
 const field=name=>form.elements.namedItem(name),cityId=field('cityId').value,city=cityId==='capital'?null:state.cities.find(c=>c.id===cityId&&!c.isCapital&&state.world.captures.includes(c.nodeId));
 const stock=city?city.resources:state.resources,from=field('from').value,to=field('to').value,raw=Number(field('amount').value),amount=Math.floor(raw);
 const box=form.querySelector('[data-p3-trade-quote]'),submit=form.querySelector('button[type="submit"]');
 const set=(selector,value)=>{const el=form.querySelector(selector);if(el&&el.textContent!==String(value))el.textContent=value;};
 const icon=(selector,key)=>{const el=form.querySelector(selector);if(el&&el.dataset.premiumIcon!==key){el.dataset.premiumIcon=key;el.src=assetUrl(premiumIconPath(key));}};
 for(const b of form.querySelectorAll('[data-trade-resource]'))b.setAttribute('aria-pressed',String(field(b.dataset.tradeSide).value===b.dataset.tradeResource));
 if(!box)return;
 const valid=!(cityId!=='capital'&&!city)&&RESOURCE_INFO[from]&&RESOURCE_INFO[to]&&from!==to;
 if(!valid){box.dataset.quoteState='invalid';set('[data-trade-status]','Chọn hai tài nguyên khác nhau.');set('[data-trade-received]','—');set('[data-trade-fee]','');set('[data-trade-limit]','');set('[data-trade-rate]','');set('[data-trade-detail]','');form.dataset.tradeMax='0';submit.disabled=true;return;}
 icon('.p08-pay-icon',from);icon('.p08-receive-icon',to);
 set('[data-trade-stock="from"]',fmt(Math.floor(stock[from]||0))+' '+RESOURCE_INFO[from].short);
 set('[data-trade-stock="to"]',fmt(Math.floor(stock[to]||0))+' '+RESOURCE_INFO[to].short);
 set('[data-trade-received-unit]',RESOURCE_INFO[to].name);
 const q=quoteCityTrade(state,cityId,from,to,raw,now,true),max=q.max||0;form.dataset.tradeMax=String(max);
 for(const btn of form.querySelectorAll('[data-trade-amount]'))btn.disabled=btn.dataset.tradeAmount==='max'?!max:Number(btn.dataset.tradeAmount)>max;
 const ready=q.ready;
 box.dataset.quoteState=ready?'ready':'blocked';
 set('[data-trade-received]',q.valid?fmt(q.received):'—');
 form.querySelector('[data-trade-received]').dataset.amount=q.valid?String(q.received):'';
 set('[data-trade-status]',(ready?'Có thể đổi ngay':q.reason)+(ready&&q.consumesVoucher?' · Dùng 1 vé giao thương':''));
 set('[data-trade-fee]','Phí '+fmt(q.fee*100)+'%');set('[data-trade-limit]','Hạn mức còn '+fmt(q.remaining));set('[data-trade-rate]',q.valid?'Thực nhận / 100: '+new Intl.NumberFormat('vi-VN',{maximumFractionDigits:2}).format(q.received*100/amount):'');
 const reserve=p01ReserveMap(state,cityId),fromCap=city?satelliteCapacity(city,from,state):storageCapacity(state,from),threshold=Math.floor(fromCap*(Number(reserve[from])||0)/100);
 const after=q.valid?q.stockFrom-amount:q.stockFrom;
 set('[data-trade-detail]','Đã dùng '+fmt(q.used)+' / '+fmt(q.limit)+' hôm nay (UTC). Kho nhận '+fmt(q.stockTo)+' / '+fmt(q.capacity)+'. Sau đổi còn '+fmt(Math.max(0,after))+' '+RESOURCE_INFO[from].short+(after<threshold?' · Dưới mức dự trữ tư vấn '+fmt(threshold):'')+'. Giao dịch tại quầy NPC.');
 submit.disabled=!ready;
 submit.textContent=ready?'Đổi '+fmt(amount)+' '+RESOURCE_INFO[from].short+' lấy '+fmt(q.received)+' '+RESOURCE_INFO[to].short:'Xác nhận đổi hàng';
}
function marketScreen(state,_now,uiState={}) {
  const day=Math.floor(_now/86400000),ledger=state.d08Runtime?.earnedShop;
  const used=ledger?.day===day?Number(ledger.used)||0:0;
  const marketTile=(item,price,action,condition,kind,quantity=1,ready=false)=>{
    if(!item)return '';
    return '<article class="gear-shop-tile mk19-offer" data-shop-kind="'+esc(kind)+'" data-offer-ready="'+String(ready)+'">'+shopPreview(item,price,{condition})+'<div class="mk19-offer-stock"><span>Nhận ×'+fmt(quantity)+'</span><span>Trong túi: '+fmt(state.items.filter(i=>i===item.id).length)+'</span></div><small class="mk19-offer-state" title="'+esc(condition)+'">'+esc(condition)+'</small>'+action+'</article>';
  };
  const offerSummary=(icon,label,value,detail)=>'<div class="mk19-summary ux28-toolbar">'+premiumIcon(icon)+'<div><small>'+esc(label)+'</small><b>'+esc(value)+'</b></div><span>'+esc(detail)+'</span></div>';
  const marketQuery=nativePreview?String(uiState.nativeMarketQuery||''):'';
  const match=(...values)=>!nativePreview||nativeMatches(marketQuery,...values);
  const earned=earnedItemQuotes(state,_now).filter(q=>!archivedProductItem(q.item.mobileSourceId)&&!archivedProductItem(q.rare?.target?.mobileSourceId)&&!d08Item(q.item.mobileSourceId)?.hold&&!d08Item(q.rare?.target?.mobileSourceId)?.hold&&match(q.item.name,q.item.id,q.item.mobileSourceId,q.row.id)),page=Math.min(Math.max(0,Number(uiState.earnedItemPage)||0),Math.max(0,Math.ceil(earned.length/20)-1)),earnedHtml='<div class="gear-shop-grid">'+earned.slice(page*20,page*20+20).map(q=>marketTile(q.rare?.target||q.item,fmt(q.row.offer.vouchers)+' thẻ',button('buyEarnedItem',q.rare?'Đổi & mở rương':'Đổi',!q.available,'button small','data-source-id="'+q.row.id+'"'),q.available?(q.rare?'Mở rương · khóa bán':'Có thể đổi'):q.reason||'Chưa đủ điều kiện','earned',q.row.offer.qty,q.available)).join('')+'</div>'+button('earnedItemPage','Trang trước',page===0,'button small','data-page="'+(page-1)+'"')+button('earnedItemPage','Trang sau',page+1>=Math.ceil(earned.length/20),'button small','data-page="'+(page+1)+'"');
  const xuOffers='<div class="gear-shop-grid">'+xuShopQuotes(state,_now).filter(q=>q.item&&!archivedProductItem(q.item.mobileSourceId)&&!d08Item(q.item.mobileSourceId)?.hold&&match(q.sku.name,q.sku.skuId)).map(q=>q.item?marketTile(q.item,fmt(q.sku.priceXu)+' Xu',button('buyXu','Mua',!q.available,'button small','data-sku="'+q.sku.skuId+'"'),q.available?'Có thể mua':q.reason||'Cần đủ điều kiện mua','xu',q.sku.quantity,q.available):'<div class="setting-row"><span>'+esc(q.sku.name)+' · '+q.sku.priceXu+' Xu</span>'+button('buyXu','Mua',!q.available,'button small','data-sku="'+q.sku.skuId+'"')+'</div>').join('')+'</div>';
  const gemOffers=gemRecipeQuotes(state).filter(q=>match(q.id,q.inputs.map(x=>x.item?.name||x.id),q.outputs.map(x=>x.item?.name||x.id))).map(q=>'<div class="setting-row gear-recipe-row"><span class="gear-recipe-items">'+q.inputs.map(recipeChip).join('')+' <b>→</b> '+q.outputs.map(recipeChip).join('')+'</span>'+button('combineGemD04','Hợp · '+q.goldFee+' Vàng',!q.available,'button small','data-recipe="'+q.id+'"')+'</div>').join('');
  const taxFlow=capitalEconomyFlow(state),taxPresets={relief:10,balanced:20,heavy:35},policies=Object.entries(TAX_POLICIES).map(([id,policy])=>{const rate=taxPresets[id],morale=.12-.006*rate,active=taxFlow.tax===rate;return '<div class="setting-row"><span><b>'+esc(policy.label)+'</b><small>Thuế '+rate+'% · dân tâm '+(morale>0?'+':'')+morale.toFixed(2)+'/giờ</small></span>'+button('setTaxPolicy',active?'Đang áp dụng':'Chọn',active,'button ghost small','data-policy="'+id+'"')+'</div>';}).join('');
  const heroLevel=Math.max(1,...state.heroes.map(hero=>hero.level));
  const allArtifactOffers=ITEMS.filter(item=>item.type==='pháp bảo'&&item.mobileSourceId&&!item.mobileOwner&&!archivedProductItem(item.mobileSourceId)&&!d08Item(item.mobileSourceId)?.hold&&(item.mobileRequiredLevel||1)<=heroLevel&&!state.items.includes(item.id)&&!state.heroes.some(hero=>Object.values(hero.equipment||{}).includes(item.id))&&match(item.name,item.id,item.mobileSourceId,item.mobileGroup,item.mobileQuality))
    .sort((a,b)=>(a.tier||1)-(b.tier||1)||(a.mobileRequiredLevel||1)-(b.mobileRequiredLevel||1)||String(a.mobileSourceId).localeCompare(String(b.mobileSourceId)));
  const artifactPage=Math.min(Math.max(0,Number(uiState.artifactPage)||0),Math.max(0,Math.ceil(allArtifactOffers.length/12)-1));
  const artifactOffers=allArtifactOffers.slice(artifactPage*12,(artifactPage+1)*12);
  const offers=artifactOffers.map(item=>{const quote=quoteArtifactPurchase(state,item.id);return marketTile(item,cityCostText(quote.cost),button('buyArtifact','Thỉnh',!quote.available,'button small','data-item="'+esc(item.id)+'"'),quote.available?'Có thể mua':quote.reason||'Chưa đủ điều kiện','artifact',1,quote.available);}).join('');
  const management='<section class="panel p08-market-management" data-market-page="manage">'+subheading('Quản lý','Thuế, thẻ nhiệm vụ và hàng chờ')+'<div class="panel-body"><details><summary>Thuế và dân tâm · '+taxFlow.tax+'%</summary><div class="overview-card"><span>Dân tâm '+Math.round(state.morale)+'%</span><small>Vàng thu '+fmt(taxFlow.gross.gold)+'/giờ · chi '+fmt(taxFlow.recurring.gold)+'/giờ</small></div>'+policies+'</details><details><summary>Đổi thẻ nhiệm vụ thành linh ngọc</summary><p>'+fmt(state.gameplay.questVouchers||0)+' thẻ · 1.000 thẻ đổi 1 linh ngọc (tỷ lệ mô phỏng)</p>'+button('redeemQuestVouchers','Đổi 1.000 thẻ',Number(state.gameplay.questVouchers||0)<1000,'button small','data-count="1"')+'</details><details><summary>Mệnh lệnh trong thành</summary>'+queuePanel(state,_now)+'</details></div></section>';
  return `${nativePreview?nativeSearchForm("native-market-search",marketQuery,"Tìm vật phẩm, pháp bảo, ngọc","","native-market-search"):""}${tradeWorkspace(state,uiState)}${panel('Thương Thành',offerSummary('gold','Số dư Xu',fmt(state.d08Runtime?.xu||0),'Chỉ vật phẩm đang bán')+xuOffers,'mk19-catalog')}${panel('Đổi vật phẩm',offerSummary('inventory','Thẻ nhiệm vụ',fmt(state.gameplay.questVouchers||0),'Còn '+Math.max(0,10-used)+'/10 lượt hôm nay')+earnedHtml,'mk19-catalog')}<section class="panel" data-market-page="artifact">${subheading('Thương hội pháp bảo','Pháp bảo có thể mua')}<div class="panel-body">${pageNavigation(artifactPage,allArtifactOffers.length,12,'artifactPage','pháp bảo')}<div class="gear-shop-grid">${offers||'<div class="empty-state"><strong>Chưa có hàng phù hợp</strong>Chiêu mộ thêm thần tiên hoặc tăng cấp.</div>'}</div>${pageNavigation(artifactPage,allArtifactOffers.length,12,'artifactPage','pháp bảo')}</div></section>${panel('Hợp ngọc',gemOffers,'mk19-catalog')}${g01RewardPanel(state,_now,'market')}${management}`;
}

function sourceEventReport(report){
 const effects=report.eventEffects;if(effects?.kind!=='war')return '';
 const matrix=effects.matrix,after=effects.matrixAfterSettlement,recovery=effects.recovery;
 const active=!!matrix?.active,count=Number(matrix?.controlledMatrixCount)||0,afterCount=Number(after?.controlledMatrixCount)||count;
 const summary=active?`Ma Trận đang giữ trong trận: ${count} · công +20% · thủ +20%. Buff áp dụng một lần; cộng dồn chưa xác minh.`:'Trận này không có buff Ma Trận đang giữ.';
 const gain=afterCount>count?` Chiếm Ma Trận ${afterCount-count} sau trận.`:'';
 const restored=recovery?.queuedTroops?` Quân tử trận chờ hồi: ${fmt(recovery.queuedTroops)}; offline hồi theo 3% quân điều động mỗi 10 giây (mô phỏng).`:'';
 return `<p class="report-event-effect">Loạn Chiến · ${summary}${gain}${restored}</p>`;
}

function reportRoundDamage(r,round,side){
 const own=side===0,events=round.events||[],actual=own?round.ownHpDamage:round.enemyHpDamage,count=own?round.ownDamage:round.enemyDamage;
 const parts=[];
 const damage=(types,label)=>{
  if(!events.some(e=>e.side===side&&types.includes(e.type)))return;
  const q=battleDamageSummary(events,side,types,'source');
  parts.push(formatBattleNumber(q.actual)+' '+label+(q.excess>1e-7?' (trước giới hạn '+formatBattleNumber(q.display)+')':''));
 };
 if(r.type==='duel'){damage(['damage'],'HP tướng');if(!parts.length&&Number.isFinite(count))parts.push(formatBattleNumber(count)+' HP tướng');}
 else{
  damage(['hpDamage','pursuit'],'HP quân');damage(['wallHit'],'HP thành');
  if(!parts.length&&Number.isFinite(actual))parts.push(formatBattleNumber(actual)+' HP quân');
  if(Number.isFinite(count))parts.push(formatBattleNumber(count)+' quân tổn thất do đòn đánh');
 }
 return parts.join(' · ')||'—';
}
/* Group 15: read-only report workspace, entirely from immutable settled receipts. */
const reportValue=n=>typeof n==='number'&&Number.isFinite(n)?fmt(n):'—';
const reportSum=rows=>rows&&typeof rows==='object'?Object.values(rows).reduce((a,b)=>a+(typeof b==='number'&&Number.isFinite(b)?b:0),0):null;
const reportUnit=id=>TROOPS.find(t=>t.id===id)||PVE_TROOPS.find(t=>t.id===id);
const reportUnitName=id=>reportUnit(id)?.name||'Binh chủng chưa xác định';
const reportHero=id=>HEROES.find(h=>id!=null&&(h.id===id||h.mobileSourceId!=null&&String(h.mobileSourceId)===String(id)));
const reportPct=n=>typeof n==='number'&&Number.isFinite(n)?(n>0?'+':'')+new Intl.NumberFormat('vi-VN',{maximumFractionDigits:2}).format(n*100)+'%':'—';
function reportSquads(row,side){
 if(!row)return '<p class="br15-empty">Không có đội hình lưu lại.</p>';
 const squads=row.squads?.length?row.squads:[row];
 return '<div class="br15-squads">'+squads.map((q,i)=>{
  const unknown=String(q.instanceId||'').startsWith('npc:unresolved:');
  const hero=unknown?null:reportHero(q.heroId);
  const name=hero?.name||(unknown?'Tiểu đội '+(i+1):q.name||'Tiểu đội '+(i+1));
  const units=(q.stacks||[]).map(t=>{const unit=reportUnit(t.id),art=unit&&battleTroopMaster(unit);return '<span class="br15-unit" title="'+esc(reportUnitName(t.id))+'">'+(art?'<img src="'+esc(mapAssetUrl(art))+'" alt="">':'')+'<span>'+esc(reportUnitName(t.id))+'<b>'+reportValue(t.count)+'</b></span></span>';}).join('');
  return '<article class="br15-squad" data-status="'+esc(q.status||'')+'">'+(hero?premiumHeroImage(hero,'avatar','br15-face',name):premiumIcon('army','br15-face'))+'<div class="br15-squad-copy"><b>'+esc(name)+'</b><small>'+({active:'Xuất trận',reserve:'Dự bị',defeated:'Mất khả năng chiến đấu'}[q.status]||'')+' · '+reportValue(q.troops)+' quân</small><div class="br15-vitals"><span>HP '+reportValue(q.vitality)+'</span><span>MP '+reportValue(q.mana)+'</span></div>'+units+'</div></article>';
 }).join('')+'</div>';
}
function reportEventRow(e,i,round){
 const side=e.side===0?'Ta':e.side===1?'Địch':'Trận đấu',c=round.sides?.[e.side];
 const actor=[...(c?.squads||[]),c].find(q=>q&&(q.instanceId===e.sideSquadId||q.id===e.sideSquadId));
 const h=actor&&!String(actor.instanceId||'').startsWith('npc:unresolved:')?reportHero(actor.heroId):null;
 const item=e.artifactId!=null?ITEMS.find(x=>String(x.mobileSourceId)===String(e.artifactId)):null;
 let label=battleEventDetail(e);
 if(e.type==='damage')label=side+' · '+reportValue(e.amount??e.damage)+' HP';
 if(e.type==='cast')label=side+' · '+(e.name||item?.name||'Thi triển pháp thuật');
 if(e.type==='stance')label=side+' · '+({auto:'Tùy cơ',balanced:'Cân bằng',assault:'Tiến công',attack:'Tiến công',guard:'Phòng thủ',siege:'Công thành'}[e.stance]||'Chọn chiến thuật');
 if(e.type==='artifactCast'&&item&&!e.name)label=side+' · '+item.name+' · −'+reportValue(e.manaCost)+' MP';
 if(e.type==='artifactCanceled')label=side+' · '+(item?.name||'Pháp bảo')+' bị vô hiệu';
 if(e.type==='convert')label=side+' · '+reportValue(e.spend)+' '+reportUnitName(e.from)+' → '+reportValue(e.gain)+' '+reportUnitName(e.to);
 if(e.type==='settlementIntent')label=side+' · Điều kiện quyết toán được ghi nhận';
 if(['artifactRejected','switchRejected','retreatRejected','duelRejected'].includes(e.type)){
  const reason=rejectionText(e.reason);label=side+' · '+(item?item.name+' · ':'')+(/^[A-Z][A-Z_0-9]+$/.test(reason)?'Không đủ điều kiện thực hiện lệnh':reason);
 }
 if(e.type==='commanderSwitch'){
  const name=id=>{const q=c?.squads?.find(x=>x.instanceId===id||x.id===id);const h=q&&!String(id).startsWith('npc:unresolved:')?reportHero(q.heroId):null;const n=c?.squads?.indexOf(q);return h?.name||(n>=0?'Tiểu đội '+(n+1):'Tiểu đội');};
  label=side+' · Đổi chỉ huy · '+name(e.fromSquadId)+' → '+name(e.toSquadId??e.instanceId);
 }
 // An unrecognized operation remains a row, not fabricated damage or a raw technical identifier.
 if(!label||label===e.type||label===side+' · '+e.type||label===('Quân '+(e.side===0?'ta':'địch')+' · '+e.type))label=side+' · Diễn biến khác';
 const family=['hpDamage','damage','pursuit','wallHit','strikeLoss'].includes(e.type)?'damage':['artifactCast','combatSkill','divineSkill','cast','commanderDuel'].includes(e.type)?'cast':['commanderSwitch','retreat','wallBreached'].includes(e.type)?'change':'other';
 return '<li class="br15-event" data-report-event="'+esc(e.type||'')+'" data-event-seq="'+esc(e.seq??i+1)+'" data-side="'+esc(e.side??'')+'" data-family="'+family+'"><span class="br15-event-order">'+(i+1)+'</span>'+(item?itemArt(item,'br15-event-icon'):h?premiumHeroImage(h,'avatar','br15-event-icon',h.name):premiumIcon(family==='damage'?'army':family==='cast'?'inventory':'scroll','br15-event-icon'))+'<div><small>'+esc(h?.name||side)+'</small><b>'+esc(label)+'</b></div></li>';
}
function reportReceiptRounds(r){
 if(!r.rounds?.length)return '<p class="br15-empty">Chiến báo này không lưu diễn biến từng hiệp.</p>';
 return '<section class="br15-rounds"><h3>Diễn biến từng hiệp <small>'+r.rounds.length+' hiệp</small></h3>'+r.rounds.map((x,i)=>{
  const n=x.round??i+1,events=Array.isArray(x.events)?x.events.filter(Boolean):[];
  // Preserve receipt order including non-animation operations. Sort only explicit complete sequence.
  const ordered=events.every(e=>Number.isFinite(e.seq))?[...events].sort((a,b)=>a.seq-b.seq):events;
  const pairs=(x.tactical||[]).map((t,side)=>'<div class="br15-counter"><b>'+(side?'Địch':'Ta')+' · Tương khắc '+reportPct(t.counter)+'</b>'+(t.pairs||[]).map(p=>'<small>'+esc(reportUnitName(p.attacker))+' → '+esc(reportUnitName(p.defender))+' <strong>'+reportPct(p.ratio)+'</strong></small>').join('')+'</div>').join('');
  const wall=x.wall?'<div class="br15-wall"><b>HP thành cuối hiệp</b> '+reportValue(x.wall.hp)+' / '+reportValue(x.wall.maxHp)+'</div>':'';
  const squads=x.sides?.length===2?'<details class="br15-round-army"><summary>Quân đội cuối hiệp · HP / MP</summary><div class="br15-two">'+reportSquads(x.sides[0],0)+reportSquads(x.sides[1],1)+'</div></details>':'';
  return '<details class="r3-report-round br15-round" data-report-round="'+esc(n)+'"><summary><span class="br15-round-number">'+esc(n)+'</span><span>Ta gây <b>'+esc(reportRoundDamage(r,x,0))+'</b></span><span>Địch gây <b>'+esc(reportRoundDamage(r,x,1))+'</b></span><small>'+ordered.length+' diễn biến</small></summary><div class="br15-round-body">'+(pairs?'<div class="br15-two">'+pairs+'</div>':'')+wall+squads+(ordered.length?'<ol class="br15-event-list">'+ordered.map((e,j)=>reportEventRow(e,j,x)).join('')+'</ol>':'<p>Không có sự kiện chi tiết được lưu.</p>')+'</div></details>';
 }).join('')+'</section>';
}
function reportsScreen(state){
 const list=state.reports||[];
 const items=list.map(r=>{
  const status=r.uncontested?'Tiếp quản':r.victory===true?'Chiến thắng':r.victory===false?'Thua / rút lui':r.type==='occupation'?'Chiếm đóng':'Quân vụ',cls=r.victory===true?'win':r.victory===false?'loss':'neutral';
  const at=Number.isFinite(r.at)?new Date(r.at).toLocaleString('vi-VN',{hour12:false}):'—',army=g03Orders(state).find(q=>q.battleId&&q.battleId===r.combatBattleId);
  const rounds=Array.isArray(r.rounds)?r.rounds:[],last=rounds.at(-1),sent=reportSum(r.troopsSent),dead=reportSum(r.dead),wounded=reportSum(r.wounded);
  // Final field strength is recorded in round snapshots. Do not infer it from casualty totals (conversion/recovery can occur).
  const own=last?.sides?.[0],enemy=last?.sides?.[1],final=own?.totalTroops??own?.troops;
  const facts=[['Điều động',sent],['Còn quân cuối trận',final],['Tử trận',dead],['Thương binh',wounded],['Số hiệp',rounds.length||null]];
  const ids=[...new Set([...Object.keys(r.troopsSent||{}),...Object.keys(r.dead||{}),...Object.keys(r.wounded||{})])];
  const losses=ids.length?'<details class="br15-losses"><summary>Tổn thất theo binh chủng</summary><div class="br15-loss-table"><div><b>Binh chủng</b><b>Xuất quân</b><b>Tử trận</b><b>Bị thương</b></div>'+ids.map(id=>{const t=reportUnit(id),art=t&&battleTroopMaster(t);return '<div><span>'+(art?'<img src="'+esc(mapAssetUrl(art))+'" alt="">':'')+esc(reportUnitName(id))+'</span><b>'+reportValue(r.troopsSent?.[id]??(r.troopsSent?0:null))+'</b><b>'+reportValue(r.dead?.[id]??(r.dead?0:null))+'</b><b>'+reportValue(r.wounded?.[id]??(r.wounded?0:null))+'</b></div>';}).join('')+'</div></details>':'';
  const local=r.localLoot,granted=Number(r.sourceLoot?.granted)>0;
  const localLabels={PENDING:'Bảo lưu',SKIPPED:'Chưa cấp',NONE:'Không rơi vật phẩm',GRANTED:'Đã nhận',CLAIMED:'Đã nhận'};
  const lootReasons={DAILY_LIMIT:'Hết lượt hôm nay',NODE_DAILY_LIMIT:'Đã xét thưởng địa điểm này hôm nay',PENDING_LIMIT:'Kho thưởng bảo lưu đầy',NO_PARTICIPATING_COMMANDER:'Không có chỉ huy đủ điều kiện',ALREADY_CLEARED:'Đã nhận trước đó',SOURCE_NODE_DAILY_LIMIT:'Đã xét thưởng tầng này hôm nay',UNVERIFIED_OR_AMBIGUOUS_SELECTOR:'Chưa đủ dữ liệu để cấp thưởng',HOLD_LEGACY_SEMANTIC_JOIN:'Chưa đủ dữ liệu để cấp thưởng'};
  const rewardNote=(local?.reason?'<small>'+esc(lootReasons[local.reason]||'Không đủ điều kiện nhận thưởng')+'</small>':'')+(r.sourceLoot?.skippedReason?'<small>'+esc(lootReasons[r.sourceLoot.skippedReason]||'Không đủ điều kiện nhận thưởng')+'</small>':'');
  const enemyLoss=Object.entries(r.enemyCasualties||{}).filter(([,n])=>Number.isFinite(n));
  const enemyInitial=(r.enemyFormation||[]).reduce((m,x)=>{const id=x.unitId??x.id;if(id&&Number.isFinite(x.count))m[id]=(m[id]||0)+x.count;return m;},{});
  const enemyIds=[...new Set([...Object.keys(enemyInitial),...enemyLoss.map(([id])=>id)])];
  const enemyDetail=enemyIds.length?'<details class="br15-losses"><summary>Quân địch · biên chế ban đầu và tổn thất</summary><div class="br15-loss-table"><div><b>Binh chủng</b><b>Ban đầu</b><b>Thương vong</b><b></b></div>'+enemyIds.map(id=>'<div><span>'+esc(reportUnitName(id))+'</span><b>'+reportValue(enemyInitial[id]??null)+'</b><b>'+reportValue(r.enemyCasualties?.[id]??(r.enemyCasualties?0:null))+'</b><b></b></div>').join('')+'</div></details>':'';
  const matrix=r.eventEffects?.matrix,afterMatrix=r.eventEffects?.matrixAfterSettlement,recovery=r.eventEffects?.recovery;
  const effects=[];
  if(r.governorDefense?.groups){const d=r.governorDefense;effects.push('Đội thủ thành: '+d.groups.length+' đạo · '+fmt(d.weight)+' / '+fmt(d.siteCap)+' điểm');for(const g of d.groups)effects.push(governorHeroName({id:g.heroId})+' · '+reportUnitName(g.unitId)+' · '+fmt(g.count)+' → '+fmt(g.remaining)+' quân · H '+fmt(g.H)+' · thủ +'+g04Rate(g.guard*100)+' điểm % · HP '+fmt(g.initialVitality)+' → '+fmt(g.finalVitality)+' · MP '+fmt(g.initialMana)+' → '+fmt(g.finalMana)+' · pháp bảo '+((g.artifactIds||[]).map(id=>ITEMS.find(i=>i.type==='pháp bảo'&&String(i.mobileSourceId)===String(id))?.name||id).join(', ')||'Không'));}else if(r.governorDefense){const d=r.governorDefense;effects.push('Thành chủ chỉ huy: '+(HEROES.find(h=>h.id===d.heroId)?.name||d.heroId)+' · '+reportUnitName(d.unitId)+' · '+fmt(d.count)+' quân');effects.push('Thống suất '+fmt(d.H)+' · sử dụng '+fmt(d.weight)+' / '+fmt(d.siteCap)+' điểm sức chứa');effects.push('Phòng ngự chuyên môn +'+g04Rate(d.guard*100)+' điểm % · thiếu lương '+g04Rate(d.shortage*100)+'%');effects.push('HP '+fmt(d.initialVitality)+' → '+fmt(d.finalVitality)+' · MP '+fmt(d.initialMana)+' → '+fmt(d.finalMana));if(d.artifactIds?.length)effects.push('Pháp bảo mang vào trận: '+d.artifactIds.map(id=>ITEMS.find(i=>i.type==='pháp bảo'&&String(i.mobileSourceId)===id)?.name||id).join(', '));}
  if(matrix)effects.push('Ma trận: '+(matrix.active?'Có hiệu lực trong trận':'Không có hiệu lực')+(Number.isFinite(matrix.controlledMatrixCount)?' · '+fmt(matrix.controlledMatrixCount)+' trận địa':''));
  if(Number.isFinite(matrix?.controlledMatrixCount)&&Number.isFinite(afterMatrix?.controlledMatrixCount)&&afterMatrix.controlledMatrixCount>matrix.controlledMatrixCount)effects.push('Chiếm thêm '+fmt(afterMatrix.controlledMatrixCount-matrix.controlledMatrixCount)+' Ma trận');
  if(Number.isFinite(recovery?.queuedTroops)&&recovery.queuedTroops>0)effects.push('Quân chờ hồi phục '+fmt(recovery.queuedTroops));
  for(const row of r.battleItems||[]){const item=ITEMS.find(x=>String(x.mobileSourceId)===String(row.sourceId));effects.push((item?.name||'Phù trận')+' · Đã sử dụng');}
  if(r.duelEnemy?.name)effects.push('Đối thủ đấu pháp: '+r.duelEnemy.name);
  if(r.remainingHealth&&r.type==='duel')effects.push('Thể lực cuối trận: ta '+reportValue(r.remainingHealth.own)+'% · địch '+reportValue(r.remainingHealth.enemy)+'%');
  const context=effects.length?'<details class="br15-losses"><summary>Hiệu ứng và điều kiện trận đấu</summary>'+effects.map(x=>'<p>'+esc(x)+'</p>').join('')+'</details>':'';
  const loot=(local?.items||[]).map(x=>rewardChip(ITEMS.find(i=>i.id===x.itemId),x.qty,x.bound)).join('');
  const growthRows=Array.isArray(r.heroGrowth)?r.heroGrowth.filter(x=>x&&typeof x.heroId==='string'):[];
  const growthDetail=growthRows.length?'<details class="br15-round-army"><summary>Kinh nghiệm từng thần tiên</summary>'+growthRows.map(x=>'<div class="br15-vitals"><b>'+esc(HEROES.find(h=>h.id===x.heroId)?.name||'Thần tiên')+'</b><span>EXP +'+reportValue(x.xp)+'</span><span>Điểm chiến kỹ +'+reportValue(x.skillPoints)+'</span><span>Cấp '+reportValue(x.levelBefore)+(x.levelAfter!==x.levelBefore?' → '+reportValue(x.levelAfter):'')+'</span></div>').join('')+'</details>':'';
  const rewards='<section class="br15-rewards"><h3>Chiến lợi phẩm</h3>'+r3ResourceChips(r.loot)+(granted?'<div class="gear-loot-list">'+rewardChip(ITEMS.find(i=>i.id===r.sourceLoot.itemId),r.sourceLoot.granted)+'</div>':'')+(local?'<small>'+esc(localLabels[local.status]||'Vật phẩm ghi nhận')+'</small>':'')+(loot?'<div class="gear-loot-list">'+loot+'</div>':'')+rewardNote+(r.itemDrop&&!local&&!granted?'<div class="gear-loot-list">'+rewardChip(ITEMS.find(i=>i.id===r.itemDrop),1)+'</div>':'')+'<small>Kinh nghiệm / danh vọng: '+(Number.isFinite(r.heroXp)||Number.isFinite(r.fame)?'EXP '+reportValue(r.heroXp)+' · Danh vọng '+reportValue(r.fame):'Không lưu riêng trong chiến báo này')+'</small>'+growthDetail+'</section>';
  const replay=rounds.some(x=>x.sides?.length===2)?button('battleReplay','Xem lại trận',false,'button br15-replay','data-report="'+esc(r.id)+'"'):'';
  const wall=last?.wall?'<div class="br15-wall"><b>HP thành cuối trận</b> '+reportValue(last.wall.hp)+' / '+reportValue(last.wall.maxHp)+'</div>':'';
  const detail=own||enemy?'<section class="br15-forces"><h3>Đội quân cuối trận</h3><div class="br15-two"><div><h4>Quân ta</h4>'+reportSquads(own,0)+'</div><div><h4>Quân địch'+(r.enemyCommander?' · '+esc(r.enemyCommander):'')+'</h4>'+reportSquads(enemy,1)+'</div></div></section>':'';
  const date=Number.isFinite(r.at)?new Date(r.at):null,day=date?date.getFullYear()+'-'+String(date.getMonth()+1).padStart(2,'0')+'-'+String(date.getDate()).padStart(2,'0'):'';
  const first=rounds[0], opening=first?.initialSides?.[0]??own;
  const commanders=[...new Set((opening?.squads?.length?opening.squads:opening?[opening]:[]).map(q=>reportHero(q.heroId)?.name||(!String(q.instanceId||'').startsWith('npc:unresolved:')?q.name:null)).filter(Boolean))].join(', ');
  return '<article class="report-card br15-report" data-p10-report-id="'+esc(r.id)+'" data-report-day="'+esc(day)+'" data-report-time="'+esc(at)+'" data-report-kind="'+esc(r.targetKind||'Quân vụ')+'" data-report-commanders="'+esc(commanders)+'" data-report-sent="'+esc(reportValue(sent))+'"><div class="report-head"><b>'+esc(r.target||'Chiến dịch')+'</b><span class="report-result '+cls+'">'+status+'</span></div><div class="report-body"><div class="br15-banner" data-result="'+cls+'"><div>'+premiumIcon(r.victory?'quests':'scroll','br15-seal')+'<div><small>'+esc(r.targetKind||'Quân vụ')+'</small><h2>'+status+'</h2><span>'+esc(at)+(army?' · '+esc(g03PhaseName(army)):r.returnStatus==='RETURNED'?' · Đã hồi quân':'')+'</span></div></div>'+replay+'</div><div class="br15-kpis">'+facts.map(([label,value])=>'<div><small>'+label+'</small><strong>'+reportValue(value)+'</strong></div>').join('')+'</div>'+wall+rewards+detail+losses+enemyDetail+context+reportReceiptRounds(r)+'</div></article>';
 }).join('');
 return g01PendingPanel(state)+'<section class="panel p10-report-panel br15-workspace"><div class="panel-title ux171-report-header ux28-toolbar"><span>Chiến báo · '+list.length+' báo cáo</span>'+button('opsOpen','Quân lệnh',false,'button small')+'</div><div class="panel-body"><div class="p10-report-totals">'+nativeFact('Tổng chiến báo',list.length)+nativeFact('Thắng',list.filter(r=>r.victory===true).length)+nativeFact('Thua / rút lui',list.filter(r=>r.victory===false).length)+nativeFact('Có diễn biến',list.filter(r=>r.rounds?.length).length)+'</div><details class="r3-report-note"><summary>Thông tin chiến báo</summary><p>Chỉ hiển thị trận đã quyết toán. Quân lệnh đang thực hiện theo dõi riêng.</p></details><div class="report-list">'+(items||'<div class="empty-state"><strong>Chưa có chiến báo</strong><p>Trận đã kết thúc sẽ ghi tại đây. Vào Quân lệnh để chỉ huy trận đang diễn ra.</p><div class="p10-report-empty-actions"><button class="button small" data-view="world">Mở thế giới</button><button class="button ghost small" data-view="pve">Mở thử thách</button></div></div>')+'</div></div></section>';
}

// Device-only mixer. Save v4 retains its existing master switch.
export const audioMix={music:100,effects:100};
for(const key of Object.keys(audioMix)){
 try{
  const value=localStorage.getItem('dacky-volume-'+key);
  if(value!==null&&Number.isFinite(+value))audioMix[key]=Math.max(0,Math.min(100,+value));
 }catch{}
}
function settingsScreen(state) {
  const mix=(key,label)=>`<label class="combat-mix"><span>${label}</span><input type="range" min="0" max="100" value="${audioMix[key]}" data-audio-mix="${key}" aria-label="${label}" ${state.settings.sound?'':'disabled'}><output>${audioMix[key]}%</output></label>`;
  const check=(key,label)=>{const detail={autosave:'Tự lưu sau thao tác và theo nhịp định kỳ. Các mốc hoàn thành quan trọng vẫn được ghi để bảo toàn giao dịch.',sound:'Tiếng giao diện, hành quân, nhạc và hiệu ứng giao chiến.',effects:'Hiển thị hiệu ứng chiến trường; không đổi kết quả giao chiến.',reducedMotion:'Giảm chuyển động trang trí và hiệu ứng mạnh.'}[key];return `<label class="setting-row p10-setting"><span><b>${label}</b><small>${esc(detail)}</small></span><span class="p10-setting-control"><small>${state.settings[key]?'Bật':'Tắt'}</small><input class="toggle" type="checkbox" data-setting="${key}" ${state.settings[key]?'checked':''} aria-label="${label}"></span></label>`;};
  const cosmeticOptions=slot=>ITEMS.filter(item=>state.profile.cosmeticsUnlocked?.includes(item.id)&&itemUseRule(item)?.slot===slot).map(item=>`<option value="${item.id}" ${state.profile.activeCosmetics?.[slot]===item.id?'selected':''}>${esc(item.name)}</option>`).join('');
  const cosmeticPanel=`<section class="panel" style="margin-top:12px">${subheading('Hình đại diện & viền','Mở khóa mỹ phẩm vĩnh viễn từ vật phẩm Mobile') }<div class="panel-body"><div class="field-row"><div class="field"><label>Khung hồ sơ</label><select class="input" data-cosmetic="frame"><option value="">Mặc định</option>${cosmeticOptions('frame')}</select></div><button class="button small" data-action="setCosmetic" data-slot="frame">Đeo khung</button><div class="field"><label>Bong bóng chat</label><select class="input" data-cosmetic="chatBubble"><option value="">Mặc định</option>${cosmeticOptions('chatBubble')}</select></div><button class="button small" data-action="setCosmetic" data-slot="chatBubble">Dùng bong bóng</button></div><p class="tiny muted">Đã mở khóa ${state.profile.cosmeticsUnlocked?.length||0} / 70 mỹ phẩm nguồn. Mỗi vật phẩm mở khóa chỉ tiêu hao một lần; lựa chọn được lưu cùng hồ sơ.</p></div></section>`;
  return `<div class="settings-grid"><section class="panel">${subheading('Tùy chỉnh trải nghiệm')}<div class="panel-body ux170-settings-actions">${check('autosave','Tự lưu sau mỗi thao tác')}${check('sound','Âm thanh trò chơi')}<div class="combat-mixer">${mix('music','Nhạc trận')}${mix('effects','Hiệu ứng âm thanh')}</div>${check('effects','Hiệu ứng chiến trường')}${check('reducedMotion','Giảm chuyển động')}<section class="st23-hud"><header class="ux29-hud-head"><h3>Hiển thị giao diện</h3><small>F2 · Bật/tắt toàn cảnh</small></header><div class="st23-hud-choices">${[['top','Tài nguyên'],['status','Trạng thái lưu'],['cityQueue','Hàng xây dựng'],['cityLabels','Tên công trình']].map(([key,label])=>`<button type="button" class="button ghost small" data-hud-key="${key}" aria-pressed="true" title="Ẩn hoặc hiện ${label.toLowerCase()}">${label}</button>`).join('')}<button type="button" class="button ghost small" data-hud-action="reset">Khôi phục mặc định</button></div></section><div class="divider"></div><div class="field ux29-rename-field"><label for="rename-city">Tên thành trì</label><div class="field-row ux171-rename-row"><input class="input" id="rename-city" maxlength="22" value="${esc(state.profile.name)}"><button class="button" data-action="rename">Đổi tên</button></div></div><div class="ux171-save-action">${button('save','Lưu ngay',false,'button ghost')}</div></div></section><section class="panel">${subheading('Sao lưu và chuyển thiết bị')}<div class="panel-body"><p class="tiny muted">Bản lưu v${state.version} được lưu trên thiết bị này, có bản dự phòng cục bộ. Xuất tệp JSON để giữ bản sao ngoài trình duyệt.</p>${nativePreview?'<div class="native-save-notice"><b>'+(isolatedNativePreview?'Save Native Preview riêng biệt':'Save v4 chính thức')+'</b><p>'+(isolatedNativePreview?'Xuất và nhập chỉ áp dụng cho phiên xem trước. Thoát xem trước không ghi đè cơ đồ chính.':'Tiến trình được lưu trên thiết bị này. Xuất tệp sao lưu trước khi đổi trình duyệt hoặc thiết bị.')+'</p></div>':''}<div class="st23-save-tools"><div><h3>Sao lưu tiến trình</h3><p class="tiny muted">Giữ một tệp để chuyển thiết bị hoặc phục hồi khi cần.</p><button class="button" data-action="export">Xuất tệp lưu JSON</button></div><div><h3>Khôi phục từ tệp</h3><p class="tiny muted">Kiểm tra tệp, xác nhận và sao lưu cơ đồ đang chơi trước khi thay thế.</p><label class="button ghost" for="import-file">Nhập tệp lưu</label><input class="sr-only" id="import-file" type="file" accept="application/json,.json"></div></div><div class="divider"></div><div class="field"><label for="new-campaign-name" class="st23-danger-title">Khai mở cơ đồ mới</label><div class="field-row"><input class="input" id="new-campaign-name" maxlength="22" placeholder="Triều Ca"><button class="button ghost" data-action="newCampaign">Tạo cơ đồ mới</button></div><p class="tiny muted">Sao lưu cơ đồ hiện tại trước khi tạo mới. Tải JSON để giữ bản sao ngoài trình duyệt.</p><button class="button ghost" data-action="campaignArchives">Bản sao lưu cơ đồ cũ</button></div><div class="divider"></div><p class="tiny muted">Dung lượng kho: ${Object.entries(RESOURCE_INFO).map(([id,r])=>esc(r.name)+' '+fmt(storageCapacity(state,id))).join(' · ')}. Sản xuất offline giới hạn 8 giờ; hàng đợi đã trả phí được xử lý theo quy tắc riêng.</p><div class="hint">Chỉ nhận tệp lưu Dacky Mobile hợp lệ, tối đa 64 MiB. Không nhập được bản lưu của game gốc.</div></div></section><section class="panel">${subheading('Kết nối và quyền riêng tư')}<div class="panel-body"><div class="setting-row"><span>Chế độ chơi</span><b>Chơi đơn · ngoại tuyến</b></div><div class="setting-row"><span>Đối thủ thế giới</span><b>Đối thủ do game điều khiển</b></div><div class="setting-row"><span>Đồng bộ máy chủ</span><b>Không sử dụng</b></div><p class="tiny muted">Chơi không cần mạng. Đối thủ do game điều khiển.</p></div></section><section class="panel">${subheading('Tình trạng bản phát hành')}<div class="panel-body"><div class="setting-row"><span>Phạm vi sản phẩm</span><b>Máy tính · ngoại tuyến</b></div><div class="setting-row"><span>Phiên bản</span><b>Đang phát triển</b></div><div class="setting-row"><span>Phiên bản dữ liệu lưu</span><b>Save v${state.version}</b></div><div class="hint">Không có yêu cầu cài APK hoặc dịch vụ mạng. Sao lưu JSON trước khi chuyển thư mục, trình duyệt hoặc thiết bị.</div></div></section></div>${cosmeticPanel} <section class="panel" style="margin-top:12px"><div class="panel-title">Ghi công</div><div class="panel-body"><p>VFX: KanaWorks_AI (@KanaWorks_AI)</p><p><a href="https://github.com/kanaworksai-hue/kanaworks-sakuga-vfx" target="_blank" rel="noopener noreferrer">Nguồn hiệu ứng và giấy phép</a> · <a href="https://github.com/kanaworksai-hue/kanaworks-sakuga-vfx/blob/7cfc9e6bd6ecc0239f3c141e9c5c42cbdc8bb365/LICENSE.md" target="_blank" rel="noopener noreferrer">Điều khoản sử dụng</a></p></div></section> `;
}

function eventScreen(state,_now,uiState={}){
 const p=state.gameplay?.liveProduct||{},now=Number.isFinite(_now)?_now:Date.now(),tab=uiState.eventTab||'activities',tabs=[['activities','Hoạt động'],['collection','Sưu tập'],['offers','Phúc lợi'],['ranking','Mốc cá nhân'],['honors','Vinh danh'],['war','Chiến trường']];
 const act=(action,label,off=false,attrs='')=>button(action,label,off,'button small',attrs);
 const rewardLine=(rows,label='Phần thưởng')=>rows.length?'<div class="ev20-rewards"><b>'+esc(label)+'</b><div>'+rows.map(([key,value])=>'<span class="ev20-reward" title="'+esc((RESOURCE_INFO[key]?.name||({token:'Tín vật',treasure:'Bảo vật'}[key])||key)+' ×'+fmt(value))+'">'+premiumIcon(key==='token'||key==='treasure'?'inventory':key)+'<span>'+esc(RESOURCE_INFO[key]?.short||({token:'Tín vật',treasure:'Bảo vật'}[key])||key)+' <strong>'+fmt(value)+'</strong></span></span>').join('')+'</div></div>':'';
 const progressBar=(value,max,label)=>'<div class="ev20-progress"><span>'+esc(label)+'</span><b>'+fmt(value)+' / '+fmt(max)+'</b><progress max="'+max+'" value="'+Math.min(max,Math.max(0,value))+'"></progress></div>';
 const eventArtFor=title=>{
  // Decorative category thumbnails only; reward data remains in the event copy.
  if(/Quà khởi đầu|Quà Lớn|Quà Tặng|Sale 11\.11|Black Friday|Hoan Hỉ|Điểm Danh|Bảo Long/.test(title)){
   const sourceId=/Sale 11\.11|Black Friday|Hoan Hỉ/.test(title)?'6465':'6174';
   return ITEMS.find(item=>String(item.mobileSourceId)===sourceId)?.mobileImage||null;
  }
  if(title.includes('Lộc Đài'))return premiumIconPath('chest');
  if(title.includes('Tuần Du'))return './assets/mobile-source/assets/map-ng/thanh/map008.webp';
  if(title.includes('Loạn Chiến')||title.includes('Cứ Điểm Chiến'))return './assets/visual/assets/battle/nen-thung-lung.jpg';
  if(title.includes('Miếu Hội'))return ITEMS.find(item=>String(item.mobileSourceId)==='6440')?.mobileImage||null;
  if(title.includes('Sưu tập'))return premiumHeroPortrait(HEROES.find(hero=>hero.mobileSourceId),'avatar')||null;
  if(title.includes('Danh hiệu'))return premiumHeroPortrait(HEROES.find(hero=>hero.mobileSourceId),'avatar')||null;
  if(title.includes('VIP'))return './assets/crest.svg';
  return null;
 };
 const card=(title,body)=>{const art=eventArtFor(title)||premiumIconPath(/Danh hiệu|Vinh danh|Mốc/.test(title)?'quests':/Nhiệm vụ/.test(title)?'scroll':'chest');return '<section class="p2-event-card ev20-card'+(art?' p2-event-illustrated':'')+'">'+(art?'<div class="p2-event-illustration"><img src="'+esc(assetUrl(art))+'" alt="" loading="lazy" decoding="async"></div>':'')+'<h3>'+title+'</h3>'+body+'</section>';};
 const milestones=(values,count,claims,action,attr='')=>'<div class="p2-milestones">'+values.map(n=>act(claims.includes(n)?'noop':action,claims.includes(n)?n+' ✓':'Mốc '+n,claims.includes(n)||count<n,attr+' data-milestone="'+n+'"')).join('')+'</div>';
 const counts=collectionCounts(state),bonus=collectionBonus(state);
 const collection=(tab==='collection'?(card('Sưu tập vĩnh viễn','<div class="p2-summary">Dũng võ +'+bonus.attack+' · Đạo pháp +'+bonus.magic+' · Phòng ngự +'+bonus.defense+'</div>'+COLLECTIONS.map(c=>'<div class="p2-collection-row"><b>'+esc(c.name)+'</b><span>'+({attack:'Dũng võ',magic:'Đạo pháp',defense:'Phòng ngự',all:'Toàn thuộc tính'}[c.stat])+' +'+c.per+' mỗi mốc</span>'+progressBar(counts[c.id],c.steps.at(-1),'Đã sưu tập')+milestones(c.steps,counts[c.id],c.steps.filter(n=>p.collectionClaims?.includes(c.id+':'+n)),'claimCollection','data-collection="'+c.id+'"')+'</div>').join(''))):'');
 const activities=(tab==='activities'?(card('Lộc Đài Mật Tàng','<div class="r3-spin-overview">'+nativeFact('Lượt còn hôm nay',Math.max(0,6-(p.spins||0))+'/6')+nativeFact('Tích lũy',fmt(p.totalSpins||0)+' lượt')+'</div><h4 class="r3-event-label">Chọn kho thưởng</h4><div class="p2-pools r3-prize-pools">'+POOLS.map(x=>act('selectPrizePool',x.name,p.spins>0||p.pool===x.id,'data-pool="'+x.id+'" aria-pressed="'+(p.pool===x.id)+'"')).join('')+'</div><p class="r3-event-selected">Kho đang chọn: <b>'+esc(POOLS.find(x=>x.id===p.pool)?.name||'Kho tài nguyên')+'</b></p><div class="r3-spin-action">'+act('spinPrize',p.spins?'Quay · 2 linh ngọc':'Quay miễn phí',(p.spins||0)>=6||p.spins>0&&state.resources.jade<2)+'</div><h4 class="r3-event-label">Thưởng tích lũy</h4>'+milestones([5,10,20],p.totalSpins||0,p.spinClaims||[],'claimSpinMilestone'))+
 card('Tuần Du Thần Linh','<div class="p2-board">'+Array.from({length:12},(_,i)=>'<span class="'+(p.position===i?'current':'')+'">'+(i%4===0?'Đại thành ':'Thành ')+(i+1)+'</span>').join('')+'</div><p>Vị trí '+((p.position||0)+1)+' · Xúc xắc '+(p.lastRoll||'—')+'</p>'+act('travelDice','Tung xúc xắc',!!p.travelUsed||!!p.travelDue)+(p.travelDue?act('claimTravel',p.travelDue<=now?'Nhận thưởng':'Chờ thần tiên về',p.travelDue>now):''))+
 card('Loạn Chiến · chiến trường NPC','<p>Mốc cá nhân offline sau đăng ký, không phải bảng xếp hạng máy chủ. Chiến thắng: '+Math.max(0,(state.stats.victories||0)-(p.warBase||0))+'</p>'+act('registerWar','Đăng ký',p.registered)+act('claimWar','Nhận chiến lợi phẩm',!p.registered||p.warClaimed||(state.stats.victories||0)<=(p.warBase||0)))+
 card('Miếu Hội','<p>Tín vật: '+(p.tokens||0)+'</p>'+act('exchangeFestivalItem','Đổi Bánh Trôi Nguyên Tiêu',!state.items.some(id=>ITEMS.some(i=>i.id===id&&String(i.mobileSourceId)==='6440')))+'<div class="p2-festival">'+FESTIVAL.map(([id,name,key,n])=>'<div><b>'+esc(name)+'</b><small>'+(key==='free'?'Miễn phí':key==='exchange'?'3 tín vật / lượt':Math.min(progressFor(state,key),n)+'/'+n)+'</small>'+(key==='exchange'?act('festivalExchange','Đổi thưởng',(p.tokens||0)<3):act('claimFestival',p.festivalClaims?.includes(id)?'Đã nhận':'Nhận',p.festivalClaims?.includes(id)||key!=='free'&&progressFor(state,key)<n,'data-festival="'+id+'"'))+'</div>').join('')+'</div>')):'');
 const ranking=(tab==='ranking'?(RANKS.map(x=>card(x.name.replace('Đua','Mốc'),'<p>Tiến độ cá nhân: '+rankCount(state,x.id)+'</p>'+milestones(x.steps.filter(n=>x.id!=='official'||n<=OFFICIAL_MAX_NEW_RANK||rankCount(state,x.id)>=n),rankCount(state,x.id),x.steps.filter(n=>p.rankClaims?.includes(x.id+':'+n)),'claimRank','data-rank="'+x.id+'"'))).join('')):'');
 const offers=(tab==='offers'?(card('Quà khởi đầu · 3 ngày',progressBar(p.starterDay||0,3,'Ngày đã nhận')+((p.starterDay||0)<3?rewardLine([['gold',900*((p.starterDay||0)+1)],['jade',2],['token',1]],'Quà ngày tiếp theo'):'<p>Đã hoàn thành quà khởi đầu.</p>')+act('claimStarterDay','Nhận quà ngày',(p.starterDay||0)>=3||p.starterLast===Math.floor(now/86400000)))+LIVE_EVENTS.filter(e=>!retiredProductEvent(e.id)&&!['loan_chien','loc_dai_mat_tang','tuan_du_than_linh','mieu_hoi','dua_top'].includes(e.id)).map(e=>{const q=eventQuote(state,e,now);return card(esc(e.id==='first_topup'?'Quà tiến trình phi thăng':e.name),'<p class="ev20-frequency">'+(e.daily?'Mỗi ngày · làm mới 00:00 UTC':'Một lần')+' · '+(q.claimed?'Đã nhận':q.available?'Có thể tham gia':'Chưa đủ điều kiện')+'</p>'+(e.goal?progressBar(state.stats[e.stat]||0,e.goal,'Tiến độ'):'')+rewardLine(Object.entries(e.cost||{}),'Chi phí')+rewardLine((q.rewards||[]).filter(x=>x.resource).map(x=>[x.resource,x.count]),e.random?'Một phần thưởng trong danh sách':'Phần thưởng')+(e.special?'<p class="ev20-special">'+esc(({ascension:'Kèm Lệnh Phi Thăng',matrix:'Nhận một Ảo Hóa theo kho thưởng',hoan_hi:'Nhận đủ sáu món bộ Hoan Hỉ'})[e.special]||'Phần thưởng đặc biệt')+'</p>':'')+(e.streak?progressBar(state.gameplay.liveEvents?.progress?.[e.id]?.streak||0,8,'Điểm danh liên tiếp'):'')+act('claimLiveEvent',q.claimed?'Đã nhận':e.action,!q.available,'data-event="'+e.id+'"'));}).join('')):'');
 const x=state.gameplay.r4||{},legacy=x.retiredBenefits||{minutes:[],vip:0};
 const honors=(tab==='honors'?(card('Danh hiệu & thành tựu','<div class="r4-honor-grid">'+TITLES.map(([id,name,stat,goal,kind,bonus])=>'<article><div class="ev20-title-head">'+premiumIcon(kind==='attack'?'damage':kind==='magic'?'skill':kind==='defense'?'guard':'quests')+'<b>'+esc(name)+'</b></div><small>'+({attack:'Công',magic:'Pháp',defense:'Thủ',all:'Toàn thuộc tính'}[kind])+' +'+bonus+' khi trang bị</small>'+progressBar(state.stats[stat]||0,goal,'Tiến độ')+(!x.titleClaims?.includes(id)?rewardLine([['jade',2]],'Thưởng mở danh hiệu'):'')+act(x.titleClaims?.includes(id)?'equipTitle':'claimTitle',x.activeTitle===id?'Đang dùng':x.titleClaims?.includes(id)?'Trang bị':'Nhận danh hiệu',x.activeTitle===id||(!x.titleClaims?.includes(id)&&(state.stats[stat]||0)<goal),'data-title="'+id+'"')+'</article>').join('')+'</div>')+
 ((legacy.vip||legacy.minutes.length)?card('Phúc lợi cũ chưa nhận','<p>Chỉ nhận quyền lợi đã tích lũy từ save cũ. Không phát sinh VIP hoặc quà thời gian mới.</p>'+(legacy.vip?act('claimVipGift','Nhận phúc lợi bảo lưu',false):'')+legacy.minutes.map(n=>act('claimOnlineGift','Nhận mốc '+n+' phút',false,'data-minutes="'+n+'"')).join('')):'')+
 card('Nhiệm vụ tuần & tháng','<p class="muted">'+(x.weekMode==='legacy-bridge'?'Kỳ cũ được giữ đến thứ Hai UTC kế tiếp sau khi hết kỳ.':'Tuần làm mới thứ Hai 00:00 UTC.')+'</p>'+WEEKLY.map(([id,name,stat,goal])=>'<div class="r4-line"><span>'+progressBar(weeklyMissionProgress(state,id),goal,id==='build'?'Kiến thiết / giao vận':name)+rewardLine([['gold',1000],['jade',3]])+'</span>'+act('claimWeekly',x.weeklyClaims?.includes(id)?'Đã nhận':'Nhận',x.weeklyClaims?.includes(id)||weeklyMissionProgress(state,id)<goal,'data-mission="'+id+'"')+'</div>').join('')+'<div class="r4-line"><span>'+progressBar(objectiveCount(state,'victories','monthly'),20,'Chinh chiến tháng')+rewardLine([['gold',5000],['jade',15]])+'</span>'+act('claimMonthly',x.monthlyClaims?.includes('conquest')?'Đã nhận':'Nhận',x.monthlyClaims?.includes('conquest')||objectiveCount(state,'victories','monthly')<20)+'</div>')):'');
 const timedTitles=(tab==='honors'?(card('Danh hiệu thần tiên','<p>Mỗi thần tiên một danh hiệu có thời hạn; không thể tháo trước hạn. Xem điều kiện và thời hạn từng danh hiệu.</p><select class="input" data-v4-title-hero>'+state.heroes.map(h=>'<option value="'+esc(h.id)+'">'+esc(HEROES.find(d=>d.id===h.id)?.name||h.id)+(h.sourceTitle?' · Đang đeo':'')+'</option>').join('')+'</select><div class="v4-title-list">'+HERO_TITLES.map(t=>'<div><b>'+esc(t.name)+'</b><small>'+titleProgress(state,t)+'/'+t.goal+' · +'+t.bonus+' · '+Math.round(t.durationMs/86400000)+' ngày</small>'+act('claimHeroTitle',state.gameplay.v4?.titleReceipts?.includes(t.id)?'Đã nhận':'Nhận',state.gameplay.v4?.titleReceipts?.includes(t.id)||titleProgress(state,t)<t.goal,'data-title="'+t.id+'"')+'</div>').join('')+'</div>')):'');
 const vx=state.gameplay.v4,ownedPlan=tab==='war'?sourcePlan(state):null,eventTiles=kind=>eventTargets(WORLD_NODES,kind).map((n,i)=>{const x=kind==='war'?vx.war:vx.stronghold;return '<article class="'+(x.secured.includes(i)?'captured':'')+'"><b>'+esc(kind==='war'?'Ma Trận '+(i+1):n.name)+'</b><small>'+esc(n.name)+' · '+(x.secured.includes(i)?'Đã chiếm':'NPC')+'</small>'+act('marchSourceEvent','Xuất chiến',!eventAvailable(state,kind,i,WORLD_NODES)||g03Orders(state).length>=g03Slots(state)||g03Target(state,n.id)||n.chapter>unlockedChapter(state),'data-event-kind="'+kind+'" data-event-index="'+i+'" data-node="'+esc(n.id)+'"')+'</article>';}).join('');
 const matrixStatus=warMatrixProfile(vx.war),pendingWarRecovery=(vx.war.recoveryBatches||[]).reduce((n,b)=>n+(Number(b.remaining)||0),0);
 const matrixHint=matrixStatus.active?`<p class="event-matrix-effect">Ma Trận đang giữ: công +20% · thủ +20% · hồi quân 3% mỗi 10 giây. Hiệu ứng không cộng dồn. Quân chờ hồi: ${fmt(pendingWarRecovery)}.</p>`:'<p class="event-matrix-effect">Chiếm Ma Trận để tăng công, thủ và hồi quân.</p>';
 const war=(tab==='war'?(card('Loạn Chiến · 4 cổng, 12 Ma Trận',`<p>Chiến trường NPC offline · điểm ${fmt(vx.war.score)} · chiếm ${vx.war.secured.length}/12. Chọn một cổng trong ngày, tiến quân qua các mục tiêu tương ứng.</p>${matrixHint}<div class="p2-pools">`+[0,1,2,3].map(i=>act('selectWarGate','Cổng '+(i+1),vx.war.gate!==null||state.levels.citadel<10,'data-gate="'+i+'"')).join('')+'</div><div class="v4-war-grid">'+eventTiles('war')+'</div>'+act('claimSourceWar','Nhận chiến công',vx.war.claimed||!vx.war.secured.length)) +
 card('Cứ Điểm Chiến · 27 cứ điểm','<p>Chiến dịch NPC · kỳ tuần ISO UTC · kiểm soát '+vx.stronghold.secured.length+' cứ điểm tuần này. Không có xếp hạng trực tuyến.</p>'+act('registerStronghold','Đăng ký chiến dịch',vx.stronghold.registered||!state.world.guildLevel)+'<div class="v4-war-grid">'+eventTiles('stronghold')+'</div>' +act('claimStronghold','Nhận thưởng',vx.stronghold.claimed||!vx.stronghold.secured.length)+progressionExchangePanel(state,now))):'');
 const choices=p.choice?card(p.choice==='hero'?'Rương chọn thần tiên':'Rương chọn bảo vật',(p.choice==='hero'?'<p>Chọn thần tiên phù hợp cấp đã đạt, nhiệm vụ chiêu mộ và sức chứa Tiên Gia Phủ. Nếu chưa đủ điều kiện, quyền chọn được giữ nguyên.</p>':'')+'<div class="p2-choices">'+(p.choice==='hero'?HEROES.filter(x=>x.mobileSourceId&&!state.heroes.some(h=>h.id===x.id)).map(h=>({h,q:quoteStarterHero(state,h.id,now)})).filter(x=>x.q.available).slice(0,30).map(({h,q})=>'<div>'+premiumHeroImage(h,'avatar','',h.name)+'<b>'+esc(h.name)+'</b><small>Cấp gốc '+q.baseLevel+'</small>'+act('chooseEventReward','Chọn',false,'data-choice="'+esc(h.id)+'"')+'</div>'):eventArtifactChoices(ITEMS).map(i=>'<div>'+itemArt(i)+'<b>'+esc(i.name)+'</b>'+act('chooseEventReward','Chọn',false,'data-choice="'+esc(i.id)+'"')+'</div>')).join('')+'</div>'):'';
 return '<section class="p2-event-screen"><nav class="p2-event-tabs ux28-toolbar">'+tabs.map(([id,label])=>'<button class="'+(tab===id?'active':'')+'" data-event-tab="'+id+'">'+label+'</button>').join('')+'</nav><div class="ux170-event-notes"><details class="hint"><summary>Phạm vi sự kiện offline</summary><p>Chỉ có hoạt động chơi đơn còn hiệu lực. Mốc cá nhân không phải bảng xếp hạng trực tuyến. Loạn Chiến làm mới theo ngày UTC, Cứ Điểm Chiến theo tuần. Không nạp tiền thật; quyền lợi cũ đã tích lũy vẫn có thể nhận.</p></details><details class="hint p11-claim-capacity"><summary>Điều kiện nhận thưởng: kho còn chỗ</summary><p>Nếu kho thiếu chỗ, không mất lượt hoặc chi phí; giải phóng kho rồi thử lại.</p></details></div><div class="p2-event-grid p2-tab-'+esc(tab)+'">'+choices+({activities,collection,offers,ranking,honors:honors+timedTitles,war}[tab]||activities)+'</div></section>';
}
function liveEventPanel(state){return '<section class="panel live-events"><h3>Sự kiện Đắc Kỷ</h3><p>12 hoạt động, phúc lợi và sưu tập vĩnh viễn.</p><button class="button" data-view="events">Mở hoạt động</button></section>';}

const screenMap = {
  city: ['Thành trì','Chỉ huy nội thành, tài nguyên và công trình.'],
  heroes: ['Thần tiên','Mời hiền sĩ, chỉnh đội hình và phân phối trang bị.'],
  inventory: ['Túi đồ','Sử dụng vật phẩm, trang bị thần tiên và rèn pháp bảo.'],
  army: ['Binh doanh','Huấn luyện quân đội, quản lý thương vong và đội hình.'],
  world: ['Bản đồ thiên hạ','Trinh sát, hành quân và giao chiến với NPC.'],
  pve: ['Phong Thần','Phong Thần Tháp, Tiên Sơn, Bất Chu Sơn và các trận NPC.'],
  tech: ['Khoa kỹ','Nghiên cứu kinh tế, công thành và binh pháp.'],
  library: ['Thư tịch nguồn','Tra cứu danh mục Mobile, chỉ số, chi phí và provenance theo trường.'],
  quests: ['Sổ nhiệm vụ','Theo dõi chính tuyến, mục tiêu và phần thưởng.'],
  events: ['Hoạt động thiên hạ','Sự kiện, phần thưởng và sưu tập.'],
  market: ['Triều Ca Thị','Đổi tài nguyên với thương nhân NPC.'],
  reports: ['Chiến báo','Xem từng hiệp, thương vong và phần thưởng đã quyết toán.'],
  settings: ['Thiết lập','Lưu game, xuất nhập save và cài đặt offline.']
};

function renderGameplayExpansion(state,view,uiState){
 if(!state.settings.combatV13)return '';
 const g=state.gameplay??{},btn=(action,label,attrs='',disabled=false)=>button(action,label,disabled,'button small',attrs),select=(id,rows,current=null)=>'<select class="input" id="'+id+'">'+rows.map(([k,v])=>'<option value="'+esc(k)+'"'+(current!==null&&String(k)===String(current)?' selected':'')+'>'+esc(v)+'</option>').join('')+'</select>';
 const panel=(title,body)=>'<section class="panel" style="margin-top:12px">'+subheading(title,'')+'<div class="panel-body">'+body+'</div></section>';
 const sourceQuestObjective=(q,o)=>{const item=o.kind==='item'?ITEMS.find(row=>row.id===o.id):null,missing=Math.max(0,(o.need||0)-(o.current||0)),offer=item?.legacySourceId&&missing?quoteItemPurchase(state,item.id,missing):null,purchase=offer?btn('buyItem','Đặt '+fmt(missing)+' tín vật','data-item="'+esc(item.id)+'" data-count="'+missing+'"',!offer.available):'';return '<div class="quest-objective"><small>'+esc(o.title||'Mục tiêu')+' · '+(o.kind==='hold'?'HOLD':fmt(o.current)+' / '+fmt(o.need))+' · '+esc(o.evidence||'MIXED')+'</small>'+purchase+'</div>';};
 if(view==='city'){
  const promotion=officialPromotionQuote(state,ITEMS),rank=promotion.current,nextRank=promotion.rank,maxed=promotion.maxed,promotionReady=promotion.available;
  const promotionStatus=maxed
    ? '<div class="setting-row"><span>Quan chức</span><b>'+esc(officialRankName(rank))+'</b></div>'
    : '<div class="setting-row"><span>'+esc(promotion.row.name)+' · bậc '+nextRank+'</span><b>Tử Vi Thành '+fmt(state.levels.citadel||0)+' / '+promotion.row.citadel+' · '+fmt(state.fame)+' / '+fmt(promotion.fame)+' danh vọng · '+fmt(state.resources.gold)+' / '+fmt(promotion.gold)+' vàng</b></div>'+promotion.materials.map(m=>'<div class="setting-row"><span>'+esc(m.original?.name||m.id)+(m.alternateItem?' hoặc '+esc(m.alternateItem.name):'')+'</span><b>'+fmt(m.owned+m.alternateOwned)+' / '+m.count+'</b></div>'+(m.alternateItem?'<small>Đổi '+esc(m.alternateItem.name)+' tại Triều Ca Thị bằng '+fmt(d08Item(m.alternative)?.offer?.vouchers||0)+' thẻ (điều kiện cấp thần tiên và hạn mức ngày).</small>':(isOfficialRankSourceMaterial(m.id)?'<small>Đổi trực tiếp tại Triều Ca Thị với '+fmt(d08Item(m.id)?.offer?.vouchers||0)+' thẻ/món, một lượt/món/ngày; hoặc mở Thỏ Vàng (9014) ngẫu nhiên.'+(m.id==='8941'?' Hồ sơ gốc còn ghi Bất Chu Sơn tầng 4 (chưa xác minh cấp thưởng runtime).':'')+'</small>':'<small>Nguồn vật phẩm gốc; xem Thư tịch.</small>'))).join('')+'<p>Thưởng một lần: '+promotion.row.reward.questVouchers+' thẻ nhiệm vụ.</p>';
  const civicCard=action=>{const q=civicActionQuote(state,action,Date.now());
   return '<div class="setting-row" data-civic-card="'+action+'"><span><b>'+esc(q.label)+'</b><small data-civic-effect>'+esc(civicEffectText(q))+'</small><small data-civic-reason>'+esc(q.reason)+'</small></span>'+btn(action,q.hold?'Tạm khóa':'Thực hiện','data-civic-action="'+action+'"',!q.available)+'</div>';};
  const actualTax=capitalEconomyFlow(state).tax,actualLabor=Number(g.laborRate??100),choices=(max,step,current,suffix)=>[...new Set([...Array.from({length:max/step+1},(_,i)=>i*step),current])].sort((a,b)=>a-b).map(n=>[n,n+suffix]);
  return panel('Phủ quan · Thành chủ và quản trị',
   governorControls(state,'capital')+'<div class="c05-civic-summary"><span tabindex="0" data-native-tip="Dân số hiện tại và sức chứa tối đa của thành chính.">'+constructionResourceIcon('heroes')+'<small>Dân số</small><b>'+fmt(state.population)+' / '+fmt(capitalPopulationCapacity(state))+'</b></span><span tabindex="0" data-native-tip="Dân tâm hiện tại; thuế và chính sách có thể ảnh hưởng đến chỉ số này.">'+constructionResourceIcon('hp')+'<small>Dân tâm</small><b>'+Math.round(state.morale)+'%</b></span><span tabindex="0" data-native-tip="Quan chức hiện tại. Xem điều kiện thăng quan ngay bên dưới.">'+constructionResourceIcon('gold')+'<small>Quan chức</small><b>'+esc(officialRankName(rank))+'</b></span></div><details class="c05-explanation"><summary>Điều kiện thăng quan</summary>'+promotionStatus+'</details>'+
   '<div class="field-row c05-civic-controls">'+select('tax-rate',choices(50,5,actualTax,'% thuế'),actualTax)+btn('setTaxRate','Đặt thuế')+select('labor-rate',choices(100,5,actualLabor,'% lao động'),actualLabor)+btn('setLaborRate','Đặt khai công')+'</div>'+
   '<section class="c05-civic-actions"><h4>An dân</h4><small>Thành chính · Chờ 15 phút giữa Cầu phúc, Cứu tế và Thêm dân. Trưng thu riêng một lượt/ngày. Chi phí và hiệu quả là thông số offline hiện hành; lệnh HOLD không thu phí.</small>'+['bless','relieveLabor','settlePopulation','sacrifice','disciplineLabor','collectLaborTaxes'].map(civicCard).join('')+btn('officialPromote',maxed?'Đã đạt tối đa':'Thăng '+promotion.row.name,'',maxed||!promotionReady)+'</section>');
 }
 if(view==='heroes')return '';
 if(view==='quests'){const all=gameplayQuestList(),page=Math.min(Math.ceil(all.length/20)-1,Math.max(0,uiState.legacyGameplayPage??0)),rows=all.slice(page*20,page*20+20).map(q=>questQuote(state,q.id,productionPerHour));return panel('Hồ sơ nhiệm vụ legacy (không phải chính tuyến D07) · '+all.length,'<p>Mục tiêu ghép theo ID nguồn; vật phẩm legacy thiếu bản Mobile có thể đặt từ thương nhân NPC với giá SIMULATED. Phần thưởng giữ nhãn provenance và phần chưa ánh xạ không tự cộng.</p><div class="field-row">'+btn('catalogPage','Trang trước','data-page-key="legacyGameplayPage" data-page="'+(page-1)+'"',page===0)+'<span>'+(page+1)+'/'+Math.ceil(all.length/20)+'</span>'+btn('catalogPage','Trang sau','data-page-key="legacyGameplayPage" data-page="'+(page+1)+'"',page>=Math.ceil(all.length/20)-1)+'</div>'+rows.map(q=>'<article class="quest-card"><div><b>'+esc(q.title)+'</b><p>'+esc(q.target)+'</p>'+q.rows.map(o=>sourceQuestObjective(q,o)).join('')+'<p>'+costText(q.reward)+' · '+esc(q.rewardEvidence||'MIXED')+(q.rewardDetail.unmapped.length?' · '+q.rewardDetail.unmapped.length+' dòng chưa ánh xạ':'')+'</p>'+btn('claimSourceQuest',q.claimed?'Đã nhận':'Lưu trữ','data-quest="'+esc(q.id)+'"',true)+'</div></article>').join(''));}
 if(view==='world'){
  const spells=strategicQuote(),nodes=WORLD_NODES.filter(x=>state.world.g02?.cities?.[x.id]&&!state.world.captures.includes(x.id));
  return city05SpellPanel(state,uiState,select);
 }
 if(view==='pve'){const b=buzhouPlan(state.world.buzhouFloor+1);return b?panel('Bất Chu · chuẩn bị hành quân','<p>Cửa '+b.floor+' · cấp thủ lĩnh '+b.minLevel+'–'+b.maxLevel+' · '+fmt(b.lead)+' quân.</p><small>'+ (b.formation.length?`Phá từng đợt để tiến tới thủ lĩnh và chinh phục cửa.`:'Đội hình đối thủ tăng theo sức mạnh của cửa; chinh phục từng đợt.')+' Thắng trận nhận chiến lợi phẩm một lần.</small><div class="field-row">'+btn('leaveMountain','Rời Tiên Sơn', '',(g.mountainRank||0)<1)+'</div>'):'';}
 return '';
}

function g03ArmyName(q){return 'Đạo quân '+String(q.armyId||'').replace(/^army-/,'').padStart(2,'0');}
function g03PhaseName(q){return ({PREPARING:'Chuẩn bị giao chiến',FIGHTING:'Đang giao chiến',MOVING:'Đang hành quân',RETURNING:'Đang hồi quân',REDEPLOYING:'Điều động liên thành',STRANDED:'Chờ đường hồi quân',OCCUPYING:q.occupation?.status==='SELECT_GARRISON'?'Chờ chọn quân đồn trú':'Đang chiếm đóng'})[q.phase]||(q.arrivedAt?'Chờ lệnh chiến đấu':'Đang hành quân');}
function g03SiteName(s,id){return id==='capital'?'Kinh đô '+s.profile.name:s.cities.find(c=>c.id===id)?.name||territorySite(id,s)?.name||getPveEncounter(id)?.name||'Ngoại vực';}
function g03PremiumOrderCard(state,q){
 const ids=q.commanderIds||[],names=ids.map(id=>HEROES.find(h=>h.id===id)?.name||'Thần tiên'),selected=state.queues.march?.armyId===q.armyId,phase=g03PhaseName(q);
 const dest=g03SiteName(state,q.phase==='RETURNING'?q.returnCityId:q.nodeId),from=g03SiteName(state,q.phase==='RETURNING'?q.nodeId:q.originCityId),to=dest,route=from+' → '+to;
 const attrs='data-army-id="'+esc(q.armyId)+'"',version=attrs+' data-army-version="'+q.version+'"';
 const icon=(key)=>'<img class="mpp-icon" src="'+esc(assetUrl(sharedRasterPath(key)||premiumIconPath(key)))+'" alt="" decoding="async">';
 const faces=ids.slice(0,3).map((id,i)=>'<span class="mpp-face" title="'+esc(names[i])+'">'+premiumHeroImage(HEROES.find(h=>h.id===id),'avatar','',names[i])+'</span>').join('')+(ids.length>3?'<span class="mpp-face-more">+'+(ids.length-3)+'</span>':'');
 const selectLabel=awaitingBattle(q)?'Vào chiến đấu':awaitingGarrison(q)?'Chọn đồn trú':selected?'Đang chọn':'Chọn đạo quân',selectShort=awaitingBattle(q)?'Đánh':awaitingGarrison(q)?'Đồn trú':selected?'Đã chọn':'Chọn';
 return '<article class="target-card mpp-order" data-g03-order="'+esc(q.armyId)+'" data-g03-selected="'+selected+'"><div class="mpp-order-head"><b>'+esc(g03ArmyName(q))+'</b><span class="mpp-phase" title="'+esc(phase)+'">'+esc(phase)+'</span></div><div class="mpp-order-party"><div class="mpp-faces">'+faces+'</div><div class="mpp-order-dest"><b title="'+esc(dest)+'">'+esc(dest)+'</b><small title="'+esc('Chỉ huy: '+names.join(', '))+'">Chỉ huy: '+esc(names.join(', '))+'</small></div></div><small class="mpp-route" title="'+esc(route)+'">'+esc(route)+'</small><div class="mpp-order-stats"><span title="Quân số còn lại">'+icon('unit')+'<b>'+fmt(Object.values(q.returnPayload?.remaining||q.troops).reduce((n,v)=>n+v,0))+'</b></span><span title="Lương mang theo">'+icon('food')+'<b data-g03-food="'+esc(q.armyId)+'">'+fmt(q.foodCarried||0)+'</b></span><span title="Thời gian thiếu lương"><small>Thiếu</small> <b data-g03-shortage="'+esc(q.armyId)+'">'+fmt(q.shortageHours||0)+'</b>h</span></div><div class="mpp-order-actions">'+button(awaitingBattle(q)||awaitingGarrison(q)?'g03Select':'opsLocateArmy',awaitingBattle(q)||awaitingGarrison(q)?selectShort:'Định vị',false,'button small',attrs+' title="'+esc(selectLabel)+'"')+button('opsLocateTarget','Đích',false,'button ghost small',attrs+' title="Về mục tiêu"')+button('g03Recall',icon('world')+' Hồi',q.phase==='OCCUPYING'||q.arrivedAt&&q.combatMode==='manual'&&!q.phase,'button ghost small',version+' title="Hồi quân" aria-label="Hồi quân"')+button('g03Supply',icon('food')+' Tế',!q.route||!(q.phase==='OCCUPYING'||q.phase==='STRANDED'||q.combatMode==='manual'&&q.arrivedAt&&!q.phase),'button ghost small',version+' title="Tiếp tế lương" aria-label="Tiếp tế lương"')+'</div><small class="mpp-order-eta" '+(marchMoving(q)?'data-g03-eta="'+esc(q.armyId)+'"':'')+'>'+(marchMoving(q)?formatDuration(Math.max(0,q.finishAt-state.lastTickAt)):esc(phase))+'</small></article>';
}
function g03Panel(state,uiState,liveBattle=false,view='world'){
 const orders=g03Orders(state),cities=state.cities.filter(c=>c.isCapital||state.world.captures.includes(c.nodeId)),origin=cities.find(c=>c.id===uiState.g03Origin)||cities[0],stock=origin.isCapital?state.resources:origin.resources,reserve=origin.isCapital?state.army:origin.army;
 const heroes=state.heroes.filter(h=>!g03Busy(state,h.id)&&!heroCultivating(state,h.id)&&g03Station(state,h.id)===origin.id&&h.combatVitality!==0&&!Object.values(state.d08Runtime?.governors||{}).includes(h.id));
 const rows=orders.map(q=>!liveBattle?g03PremiumOrderCard(state,q):'<article class="target-card" data-g03-order="'+esc(q.armyId)+'" data-g03-selected="'+(state.queues.march?.armyId===q.armyId)+'"><b>'+esc(g03ArmyName(q))+' · '+esc(g03SiteName(state,q.nodeId))+'</b><small> '+esc(g03SiteName(state,q.phase==='RETURNING'?q.nodeId:q.originCityId))+' → '+esc(g03SiteName(state,q.phase==='RETURNING'?q.returnCityId:q.nodeId))+' · '+esc(g03PhaseName(q))+' · '+fmt(Object.values(q.returnPayload?.remaining||q.troops).reduce((n,v)=>n+v,0))+' quân · Lương <span data-g03-food="'+esc(q.armyId)+'">'+fmt(q.foodCarried||0)+'</span> · Thiếu <span data-g03-shortage="'+esc(q.armyId)+'">'+fmt(q.shortageHours||0)+'</span> giờ · <span data-g03-eta="'+esc(q.armyId)+'">'+formatDuration(Math.max(0,q.finishAt-state.lastTickAt))+'</span></small><small>Chỉ huy: '+esc((q.commanderIds||[]).map(id=>HEROES.find(h=>h.id===id)?.name||'Thần tiên').join(', '))+'</small>'+button('g03Select',awaitingBattle(q)?'Vào chiến đấu':awaitingGarrison(q)?'Chọn đồn trú':state.queues.march?.armyId===q.armyId?'Đang chọn':'Chọn đạo quân',false,'button ghost small','data-army-id="'+esc(q.armyId)+'"')+button('g03Recall','Hồi quân',q.phase==='OCCUPYING'||q.arrivedAt&&q.combatMode==='manual'&&!q.phase,'button ghost small','data-army-id="'+esc(q.armyId)+'" data-army-version="'+q.version+'"')+button('g03Supply','Tiếp tế lương',!q.route||!(q.phase==='OCCUPYING'||q.phase==='STRANDED'||q.combatMode==='manual'&&q.arrivedAt&&!q.phase),'button ghost small','data-army-id="'+esc(q.armyId)+'" data-army-version="'+q.version+'"')+'</article>').join('');
 const picked=uiState.mapTile&&territoryAt(uiState.mapTile.col,uiState.mapTile.row,state),target=picked&&!picked.capital&&!picked.specialMountain?picked.id:uiState.nodeId||'node-001',node=territorySite(target,state)||getPveEncounter(target),options=cities.map(c=>'<option value="'+esc(c.id)+'"'+(c.id===origin.id?' selected':'')+'>'+esc(c.name)+'</option>').join(''),units=Object.entries(reserve||{}).filter(([,n])=>n>0).map(([id,n])=>'<option value="'+esc(id)+'"'+(uiState.g03Unit===id?' selected':'')+'>'+esc(TROOPS.find(t=>t.id===id)?.name||id)+' · '+fmt(n)+'</option>').join('');
 const cap=deploymentCapacity(state),saved=Array.isArray(uiState.g03Heroes)?uiState.g03Heroes.filter(id=>heroes.some(h=>h.id===id)).slice(0,cap):null;
 const defaults=heroes.filter(h=>h.assigned&&Object.values(h.sourceSquad||{}).some(n=>n>0)).slice(0,cap).map(h=>h.id);
 const pickedHeroes=saved??(defaults.length?defaults:heroes.slice(0,1).map(h=>h.id));
 const selectedUnit=Object.keys(reserve||{}).find(id=>id===uiState.g03Unit&&reserve[id]>0)||Object.keys(reserve||{}).find(id=>reserve[id]>0);
 const limit=quoteDispatchTroops(state,origin.id,pickedHeroes,selectedUnit),count=Math.min(limit,Math.max(1,Number(uiState.g03Count)||Math.min(18,limit)))||0;
 const blocked=orders.length>=g03Slots(state)||!heroes.length||g03Target(state,target);
 const ownedReady=pickedHeroes.length>0&&pickedHeroes.every(id=>Object.values(heroes.find(h=>h.id===id)?.sourceSquad||{}).some(n=>n>0));
 const chosen=(h)=>pickedHeroes.includes(h.id),heroOptions=heroes.map(h=>'<option value="'+esc(h.id)+'"'+(chosen(h)?' selected':'')+'>'+esc(HEROES.find(x=>x.id===h.id)?.name||h.id)+'</option>').join('');
 const heroChecks=heroes.map(h=>{const d=HEROES.find(x=>x.id===h.id),owned=Object.values(h.sourceSquad||{}).some(n=>n>0);return '<label class="field-row" style="align-items:center;gap:6px"><input type="checkbox" data-g03-hero-toggle="'+esc(h.id)+'" data-owned="'+owned+'" data-ready="'+Boolean(h.assigned&&!owned)+'" '+(chosen(h)?'checked':'')+'><span>'+esc(d?.name||h.id)+' · C'+fmt(h.level)+(owned?' · Đã phối binh':h.assigned?' · Ưu tiên':'')+'</span></label>';}).join('');
 const ready=blocked||!limit||count<1;
 const baseAttr=' data-g03-base-blocked="'+blocked+'"';
 // UX209: ordinary dispatch uses the single composer. The reserve form below
 // serves intercity redeployment only; preserve the live battle view unchanged.
 if(!liveBattle){
  const targetOK=view==='world'&&node&&!picked?.capital&&!picked?.specialMountain&&!node.capital&&!node.specialMountain;
  const targetBusy=orders.length>=g03Slots(state)||g03Target(state,target);
  const direct=view==='world'&&uiState.mapInspector!==false?'':targetOK?'<div class="wc-g03-direct"><small>Mục tiêu · '+esc(node.name)+'</small><div class="field-row">'+(node.territoryGenerated||node.kind==='Danh thành'?button('g03Compose','Cướp',targetBusy,'button ghost small','data-node="'+esc(target)+'" data-order="raid"'):'')+button('g03Compose',node.territoryGenerated?'Chiếm':'Xuất chinh',targetBusy,'button small','data-node="'+esc(target)+'" data-order="'+(node.territoryGenerated?'capture':'')+'"')+'</div></div>':view==='world'?'<small class="wc-g03-direct">Chọn đất hoặc thành trên bản đồ để xuất chinh.</small>':'';
  const redeploy=cities.length<2?'<small>Chiếm thêm thành để mở điều động liên thành.</small>':'<div class="field-row"><label>Thành xuất phát<select class="input" id="g03-origin">'+options+'</select></label><label>Thành đích<select class="input" id="g03-destination">'+cities.filter(c=>c.id!==origin.id).map(c=>'<option value="'+esc(c.id)+'">'+esc(c.name)+'</option>').join('')+'</select></label></div><b>Chọn thần tiên · <span data-g03-selected-count>'+pickedHeroes.length+'/'+cap+'</span></b><select multiple hidden id="g03-hero" aria-label="Thần tiên điều quân">'+heroOptions+'</select><div data-g03-hero-list style="max-height:132px;overflow:auto">'+(heroChecks||'<small>Không có thần tiên đủ điều kiện tại thành.</small>')+'</div>'+button('g03PickReady','Chọn ưu tiên',false,'button ghost small')+'<div class="field-row"><label>Binh chủng<select id="g03-unit" class="input">'+units+'</select></label><label>Số quân · <span data-g03-limit>'+fmt(limit)+'</span><input class="input" id="g03-count" type="number" min="1" max="'+limit+'" value="'+count+'"></label>'+button('g03Max','Tối đa',!limit,'button ghost small')+'</div><label>Lương dự phòng<input class="input" id="g03-extra" type="number" min="0" value="'+(uiState.g03Extra||0)+'"></label><small>Kho lương '+fmt(stock.food)+'</small>'+button('g03Redeploy','Điều động liên thành',!limit||orders.length>=g03Slots(state),'button small','data-g03-reserve="true" data-g03-base-blocked="'+(orders.length>=g03Slots(state))+'"');
  return '<details data-g03-panel data-order-count="'+orders.length+'" class="target-card g03-command-panel"'+(uiState.g03Open?' open':'')+'><summary><b>ĐIỀU QUÂN · '+orders.length+'/'+g03Slots(state)+'</b></summary><div class="g03-orders-list">'+rows+'</div>'+direct+'<details data-g03-dispatch class="g03-dispatch"'+(uiState.g03DispatchOpen?' open':'')+'><summary>Điều động liên thành</summary>'+redeploy+'</details></details>';
 }

 return '<details data-g03-panel class="target-card g03-command-panel"'+(uiState.g03Open?' open':'')+'><summary><b>ĐIỀU QUÂN · '+orders.length+'/'+g03Slots(state)+' · tốc độ ×20</b></summary><div class="g03-orders-list">'+rows+'</div><details data-g03-dispatch class="g03-dispatch"'+(uiState.g03DispatchOpen?' open':'')+'><summary>Xuất quân / liên thành / tiếp tế</summary><div class="field-row"><label>1. Thành xuất phát<select class="input" id="g03-origin">'+options+'</select></label></div><b>2. Chọn thần tiên · <span data-g03-selected-count>'+pickedHeroes.length+'/'+cap+'</span></b><select multiple hidden id="g03-hero" aria-label="Thần tiên điều quân">'+heroOptions+'</select><div data-g03-hero-list style="max-height:132px;overflow:auto">'+(heroChecks||'<small>Không có thần tiên đủ điều kiện tại thành.</small>')+'</div><div class="field-row">'+button('g03PickReady','Chọn ưu tiên',false,'button ghost small')+button('g03PickOwned','Chọn đội đã phối',false,'button ghost small')+'</div><div class="field-row"><label>3. Binh chủng<select id="g03-unit" class="input">'+units+'</select></label><label>Số quân · <span data-g03-limit>'+fmt(limit)+'</span><input class="input" id="g03-count" type="number" min="1" max="'+limit+'" value="'+count+'"></label>'+button('g03Max','Tối đa',!limit,'button ghost small')+'</div><small>Lương kho: '+fmt(stock.food)+' · Mục tiêu: '+esc(node?.name||g03SiteName(state,target))+'</small><div class="field-row">'+button('g03Manual','Xuất quân · chờ lệnh',ready,'button small','data-g03-reserve="true"'+baseAttr+' data-node="'+esc(target)+'" data-order="'+(node?.territoryGenerated?'capture':'')+'"')+button('g03Owned','Đội đã phối · chờ lệnh',blocked||!ownedReady,'button ghost small','data-g03-owned="true"'+baseAttr+' data-node="'+esc(target)+'" data-order="'+(node?.territoryGenerated?'capture':'')+'"')+'</div><details><summary>Điều quân nâng cao</summary><label>Lương dự phòng / hàng tiếp tế<input class="input" id="g03-extra" type="number" min="0" value="'+(uiState.g03Extra||0)+'"></label><div class="field-row">'+button('g03March','Tự động đánh khi đến',ready,'button ghost small','data-g03-reserve="true"'+baseAttr+' data-node="'+esc(target)+'" data-order="'+(node?.territoryGenerated?'capture':'')+'"')+button('g03Raid','Cướp đất/thành',ready||!node?.territoryGenerated&&node?.kind!=='Danh thành','button ghost small','data-g03-reserve="true" data-g03-base-blocked="'+(blocked||!node?.territoryGenerated&&node?.kind!=='Danh thành')+'" data-node="'+esc(target)+'" data-order="raid"')+'</div><div class="field-row"><label>Thành đích<select id="g03-destination" class="input">'+cities.filter(c=>c.id!==origin.id).map(c=>'<option value="'+esc(c.id)+'">'+esc(c.name)+'</option>').join('')+'</select></label>'+button('g03Redeploy','Điều động liên thành',cities.length<2||!limit||orders.length>=g03Slots(state),'button ghost small','data-g03-reserve="true" data-g03-base-blocked="'+(cities.length<2||orders.length>=g03Slots(state))+'"')+'</div></details></details></details>';
}

// Reconcile the world shell without detaching the camera or its terrain SVG.
// A full render is still used when entering/leaving the map or opening battle.
function updateWorldScene(scene,markup){
 const oldRoot=scene.querySelector('.map02-r4'),oldMap=oldRoot?.querySelector('[data-world-map]');
 if(!oldMap){scene.innerHTML=markup;return;}
 const template=document.createElement('template');template.innerHTML=markup;
 const fresh=template.content,newRoot=fresh.querySelector('.map02-r4'),newMap=newRoot?.querySelector('[data-world-map]');
 if(!newMap){scene.replaceChildren(fresh);return;}
 const reconcile=(parent,other,selector)=>{
  const a=[...parent.querySelectorAll(selector)],b=[...other.querySelectorAll(selector)];
  for(let i=0;i<Math.max(a.length,b.length);i++){if(!b[i])a[i]?.remove();else if(!a[i])parent.append(b[i]);else if(!a[i].isEqualNode(b[i]))a[i].replaceWith(b[i]);}
 };
 for(const name of ['data-world-pane','data-inspector','data-map-tools'])oldRoot.setAttribute(name,newRoot.getAttribute(name));
 const oc=oldMap.querySelector('.world-map-content'),nc=newMap.querySelector('.world-map-content');
 oc.dataset.showLevels=nc.dataset.showLevels;
 for(const selector of [':scope > .map02-strategy-layer',':scope > .map02-cell-grid',':scope > [data-g03-route]',':scope > .map02-picked'])reconcile(oc,nc,selector);
 const monitor=oldMap.querySelector('.march-monitor'),incoming=newMap.querySelector('.march-monitor');
 if(monitor&&incoming){incoming.open=monitor.open;const scroll=monitor.scrollTop;monitor.replaceWith(incoming);incoming.scrollTop=scroll;}
 else if(monitor)monitor.remove();else if(incoming)oldMap.prepend(incoming);
 for(const selector of [':scope > .map02-minimap',':scope > .map02-threat'])reconcile(oldMap,newMap,selector);
 reconcile(oldMap.parentElement,newMap.parentElement,':scope > .ux169-world-tools');
 reconcile(oldMap.parentElement,newMap.parentElement,':scope > .mil-focus-dock');
 // Preserve form focus/values only when the same form and target remain valid.
 const oldSide=oldRoot.querySelector('.map-side'),side=newRoot.querySelector('.map-side'),scroll=oldSide?.scrollTop||0;
 oldSide?.replaceWith(side);if(side)side.scrollTop=scroll;
 const oldToolbar=oldRoot.querySelector('.world-map-toolbar'),toolbar=newRoot.querySelector('.world-map-toolbar');
 if(oldToolbar&&!oldToolbar.isEqualNode(toolbar))oldToolbar.replaceWith(toolbar);
 reconcile(oldRoot,newRoot,':scope > .map02-open-inspector');
 oldRoot.querySelector('.map02-management')?.remove();
 const panel=scene.querySelector('[data-g03-panel]'),nextPanel=fresh.querySelector('[data-g03-panel]');
 if(panel&&nextPanel){const scroll=panel.scrollTop,orders=panel.querySelector('.g03-orders-list')?.scrollTop||0;panel.replaceWith(nextPanel);nextPanel.scrollTop=scroll;const list=nextPanel.querySelector('.g03-orders-list');if(list)list.scrollTop=orders;}else if(nextPanel)scene.prepend(nextPanel);else panel?.remove();
 const journey=scene.querySelector(':scope > .march-journey'),newJourney=fresh.querySelector(':scope > .march-journey');
 if(journey&&newJourney){if(!journey.isEqualNode(newJourney))journey.replaceWith(newJourney);}else if(newJourney)oldRoot.before(newJourney);else journey?.remove();
}

// Source set membership is derived from the same legal-slot consumer as combat.
let inv09SetMembers;
function inv09Members(){
 if(inv09SetMembers)return inv09SetMembers;
 const groups=new Map(SET_MILESTONES.map(s=>[s.name,[]]));
 for(const item of ITEMS){
  if(!item.mobileSourceId||!item.mobileEquipmentSlot)continue;
  const slot=equipmentSlot(item),row=sourceEquipmentSets({level:1000,equipment:{[slot]:item.id}})[0];
  if(row?.sourceName&&groups.has(row.sourceName))groups.get(row.sourceName).push({item,slot});
 }
 inv09SetMembers=groups;return groups;
}
function inv09SetEffectText(e){
 const flat=[[e.physical,'Vũ lực'],[e.strategy,'Mưu lược'],[e.internalGovernance,'Nội chính quản thành']];
 const pct=[[e.armyAttack,'Công quân'],[e.armyDefense,'Thủ quân'],[e.wallPierce,'Xuyên lợi thế tường thành'],[e.archerOpening,'Cung khai trận'],[e.speedPct,'Tốc độ cá nhân'],[e.dropBonus,'Săn đồ Tiên Sơn'],[e.reflect25,'Xác suất phản 25% quân'],[e.reflect50,'Xác suất phản 50% quân'],[e.reflect75,'Xác suất phản 75% quân'],[e.spearCargo,'Tải trường kích'],[e.siegeAttack,'Sát thương công thành'],[e.cityDefense,'Phòng thủ quân khi thủ thành'],[e.shieldPetrify,'Xác suất thạch hóa Đao Thuẫn (giảm 30% sát thương)']];
 return [...flat.filter(([v])=>v).map(([v,k])=>k+' +'+fmt(v)),...pct.filter(([v])=>v).map(([v,k])=>k+' +'+fmt(v*100)+'%')];
}
export function renderEquipmentSetBook(state,heroId,selected){
 const hero=state.heroes.find(h=>h.id===heroId);if(!hero)return '';
 const current=sourceEquipmentSets(hero),group=SET_MILESTONES.find(s=>s.name===selected)||SET_MILESTONES.find(s=>s.name===current.find(r=>r.sourceName)?.sourceName)||SET_MILESTONES[0];
 const row=current.find(r=>r.sourceName===group.name),count=row?.count||0,active=inv09SetEffectText(sourceSetEffects(row?[row]:[]));
 const options=SET_MILESTONES.map(s=>'<option value="'+esc(s.name)+'"'+(s===group?' selected':'')+'>'+esc(s.name)+(current.find(r=>r.sourceName===s.name)?' · '+current.find(r=>r.sourceName===s.name).count+'/6':'')+'</option>').join('');
 const slots=inv09Members().get(group.name)||[];
 const members=slots.map(({item,slot})=>{
  const worn=hero.equipment?.[slot]===item.id,legal=worn&&sourceEquipmentSets({...hero,equipment:{[slot]:item.id}}).some(r=>r.sourceName===group.name);
  const owned=state.items.includes(item.id),status=legal?'Đang có hiệu lực':worn?'Không có hiệu lực':owned?'Trong túi':'Chưa sở hữu';
  return '<article class="inv09-set-member" data-set-member="'+esc(item.id)+'" data-set-member-state="'+(legal?'active':worn?'inactive':owned?'owned':'missing')+'" title="'+esc(item.name+' · '+status)+'">'+itemArt(item)+'<div><small>'+esc(GEAR_SLOT_LABELS[slot]||slot)+'</small><b>'+esc(item.name)+'</b><small>'+esc(status)+'</small></div></article>';
 }).join('');
 const milestones=group.milestones.map(x=>{const reached=count>=x.pieces,label=x.localLabel||x.source,enabled=reached&&x.status==='ACTIVE';return '<article class="inv09-set-milestone" data-set-pieces="'+x.pieces+'" data-set-active="'+enabled+'" title="'+esc(label+' · '+(enabled?'Đã kích hoạt':'Chưa kích hoạt'))+'"><b>'+x.pieces+' món</b><span>'+esc(label.replace(/^\d+ món:\s*/,''))+'</span><small>'+ (enabled?'Đã kích hoạt':x.status!=='ACTIVE'?'Bảo lưu':'Chưa đạt')+'</small></article>';}).join('');
 const local=current.find(r=>r.local);
 return '<header class="inv09-set-book-heading"><h2>Cộng hưởng đồ bộ</h2><button class="button ghost small" type="button" data-inv09-close-sets>Đóng</button></header><label class="inv09-set-picker">Chọn bộ trang bị<select class="input" data-inv09-set-choice>'+options+'</select></label><section class="inv09-set-book-panel" data-set-name="'+esc(group.name)+'" data-set-count="'+count+'"><div class="inv09-set-book-summary"><b>'+esc(group.name)+'</b><strong>'+count+'/6 món hợp lệ</strong><progress max="6" value="'+count+'" aria-label="Số món có hiệu lực"></progress></div><div class="inv09-set-members">'+members+'</div><div class="inv09-set-milestones">'+milestones+'</div><div class="inv09-set-total" data-set-effective><b>Hiệu lực thực tế của bộ</b><span>'+esc(active.join(' · ')||'Chưa có cộng hưởng')+'</span></div></section>'+(local?'<small>Hoan Hỉ (offline) riêng: '+esc(setThresholdLabels(local).join(' · ')||'Chưa đạt mốc')+'</small>':'');
}
// Read-only book; reuse actual cast policy, exact source index, and existing per-copy evolution quotes.
export function renderArtifactBook(state,heroId,selected){
 const hero=state.heroes.find(h=>h.id===heroId);if(!hero)return '';
 const index=inv09Artifacts(),rows=Object.values(index.artifacts),itemsBySource=new Map(ITEMS.filter(i=>i.type==='pháp bảo'&&i.mobileSourceId).map(i=>[String(i.mobileSourceId),i]));
 const equipped=Object.values(hero.equipment||{}).filter(Boolean),a=index.artifacts[String(selected)]||rows.find(r=>equipped.includes(itemsBySource.get(r.id)?.id))||rows[0],item=itemsBySource.get(a.id);
 const options=rows.map(r=>{const i=itemsBySource.get(r.id);return '<option value="'+esc(r.id)+'"'+(r.id===a.id?' selected':'')+'>'+esc(r.name)+(equipped.includes(i?.id)?' · Đang dùng':'')+'</option>';}).join('');
 const sourceHero=index.heroes[hero.id]||index.heroes[String(HEROES.find(h=>h.id===hero.id)?.mobileSourceId)],elig=canEquip(a,sourceHero,{level:hero.level}),held=!!d08Item(a.id)?.hold,worn=equipped.includes(item?.id),owned=state.items.includes(item?.id);
 const condition=held?'Bảo lưu, không trang bị mới':elig.ok?'Đủ cấp và nghề':elig.reason==='LEVEL'?'Chưa đủ cấp':elig.reason==='OCCUPATION'?'Không đúng nghề':'Chưa xác định điều kiện';
 const base=artifactManaCost(a,PRODUCT_POLICY),commander=heroCombatDetails(hero,state).commander,paid=artifactManaCost(a,PRODUCT_POLICY,commander),tree=ARTIFACT_TREES.find(t=>String(t.id)===a.id);
 const owner=a.ownerIds.length?a.ownerIds.map(id=>index.heroes[id]?.name||'Thần tiên').join(', '):'Không có';
 const description=item&&(rankItemDescription(item)||a.text)||a.text;
 const paths=tree?tree.branches.map(b=>{const q=worn&&item?quoteArtifactEvolution(state,hero,item,b.key):null;return '<article class="inv09-artifact-path"><b>'+esc(b.name)+'</b><small>'+esc(tree.held?'Bảo lưu tiến hóa':q?'Bậc '+q.tier+' · '+q.casts+' lượt thi triển':'Trang bị để xem tiến trình bản sao')+'</small><div>'+b.nodes.map(n=>'<span>'+n.tier+' · '+n.validCastReceipts+' lượt · '+n.minimumAccountDay+' ngày · '+n.voucherCost+' thẻ</span>').join('')+'</div></article>';}).join(''):'<small>Chưa có lộ trình xác nhận.</small>';
 return '<header class="inv09-set-book-heading"><h2>Thư tịch pháp bảo</h2><button class="button ghost small" type="button" data-inv09-close-artifacts>Đóng</button></header><label class="inv09-set-picker">Chọn pháp bảo<select class="input" data-inv09-artifact-choice>'+options+'</select></label><section class="inv09-artifact-book-panel" data-artifact-source="'+esc(a.id)+'" data-artifact-base-mp="'+esc(base??'')+'" data-artifact-mapped="'+(a.status==='MAPPED')+'"><div class="inv09-artifact-book-identity">'+(item?itemArt(item):'')+'<div><small>'+esc(item?.mobileQuality||'Pháp bảo')+' · '+esc(worn?'Đang sử dụng':owned?'Trong túi':'Chưa sở hữu')+'</small><h3>'+esc(a.name)+'</h3><div class="inv09-artifact-book-facts"><span><small>MP cơ bản</small><b>'+esc(base==null?'—':fmt(base))+'</b></span><span><small>MP hiện có</small><b>'+fmt(commander.mana)+'</b></span><span><small>Cấp yêu cầu</small><b>'+esc(a.requiredLevel??'—')+'</b></span></div></div></div><div class="inv09-artifact-book-effect"><b>Công dụng</b><span>'+esc(description||'Chưa có mô tả')+'</span>'+(base!==paid&&paid!=null?'<small>Chi phí theo nghề / thiên phú hiện tại: '+fmt(paid)+' MP (chưa gồm tiến hóa).</small>':'')+'</div><div class="inv09-artifact-condition"><span>'+esc(a.occupation||'Chưa rõ nghề')+'</span><strong>'+esc(condition)+'</strong></div><details class="inv09-artifact-more"><summary>Chuyên thuộc</summary><small>'+esc(owner)+' · Chuyên thuộc không phải điều kiện trang bị thường.</small></details><details class="inv09-artifact-more" data-inv09-artifact-evolution><summary>Lộ trình tiến hóa'+(tree?.held?' · Bảo lưu':'')+'</summary><div>'+paths+'</div></details></section>';
}
export function renderScreen(state, activeView, uiState = {}) {
  const [name, description] = screenMap[activeView] || screenMap.city;
  const aside = activeView === 'city' ? `TỬ VI THÀNH · CẤP ${state.levels.citadel}` : activeView === 'world' ? `KHU VỰC ${Math.min(unlockedChapter(state),uiState.chapter||1)} · ${state.world.storyStage} CHẶNG` : `DANH VỌNG · ${fmt(state.fame)}`;
  const heading=document.querySelector('#page-heading'),headingKey=JSON.stringify([name,description,aside]);
  if(!heading.children.length||heading.dataset.p00Key!==headingKey){heading.innerHTML=title(name,description,aside);
    heading.dataset.page=activeView;
    if(!['world','city'].includes(activeView)){
      heading.querySelector('h1').insertAdjacentHTML('afterbegin',premiumIcon(activeView,'section-sigil'));
      const jumps={heroes:['inventory','army'],inventory:['heroes','market'],army:['heroes','world'],pve:['army','reports'],tech:['city','library'],library:['heroes','inventory'],quests:['events','world'],events:['quests','inventory'],market:['city','inventory'],reports:['world','army'],settings:['city']};
      const routes=(jumps[activeView]||[]).map(id=>'<button type="button" data-r3-jump="'+id+'">'+premiumIcon(id,'r3-route-icon')+esc(screenMap[id][0])+'</button>').join('');
      heading.insertAdjacentHTML('beforeend','<nav class="r3-links" aria-label="Màn liên quan">'+routes+'</nav><button class="view-finder" type="button" data-quick-views>Đi nhanh <kbd>Ctrl K</kbd></button>');
    }
    heading.dataset.p00Key=headingKey;}
  const screen = ({ city:cityScreen, heroes:heroScreen, inventory:inventoryScreen, army:armyScreen, world:worldScreen, pve:pveScreen, tech:techScreen, library:sourceLibraryScreen, quests:questScreen, events:eventScreen, market:marketScreen, reports:reportsScreen, settings:settingsScreen })[activeView] || cityScreen;
  const liveBattle=awaitingBattle(state.queues.march)&&!uiState.battleSuppressed;
  const battle=liveBattle?manualBattlePanel(state,Date.now(),uiState):'';
  const keepMap=activeView==='world'&&!liveBattle&&document.querySelector('.world-map-content');
  const previousPanel=document.querySelector('[data-g03-panel]'),panelScroll=previousPanel?.scrollTop||0,previousGear=document.querySelector('.gear-action-dialog[open]'),gearScroll=previousGear?.scrollTop||0;
  const prevCamera=document.querySelector('.art01-camera');
  if(prevCamera){if(!uiState.cityResetCamera)uiState.cityScroll={left:prevCamera.scrollLeft,top:prevCamera.scrollTop};}
  document.body.classList.toggle('art01-city-mode',activeView==='city'&&!liveBattle);
  document.body.classList.toggle('battle-mode',liveBattle);
  document.body.classList.toggle('b9-mode',activeView==='army'&&!liveBattle);
  document.body.classList.toggle('hero-view-mode',activeView==='heroes'&&!liveBattle);
  document.body.classList.toggle('r3-focus-mode',['world','inventory'].includes(activeView)&&!liveBattle);
  document.body.classList.toggle('p4-paper-mode',['heroes','events','inventory','army','world','pve','tech','quests','market','reports','settings','library'].includes(activeView)&&!liveBattle);
  const scene=document.querySelector('#scene');
  const logisticsDraft=activeView==='city'&&!liveBattle?captureLg16Draft(scene):null;
  if(scene.dataset.nativeView==='reports'){
   uiState.tpeReportOpen=[...scene.querySelectorAll('[data-p10-report-id]')].flatMap(card=>[...card.querySelectorAll(':scope > .report-body > details')].map((d,i)=>d.open?card.dataset.p10ReportId+':'+i:null).filter(Boolean));
   const list=scene.querySelector('.report-list');if(list)uiState.tpeReportScroll=list.scrollTop;
  }
  const markup = liveBattle ? battle+(state.levels.citadel>=8?g03Panel(state,uiState,true):'') : ((['world','pve'].includes(activeView)||activeView==='army'&&state.levels.citadel>=8)?g03Panel(state,uiState,false,activeView):'')+battle+screen(state, activeView === 'world' ? uiState : Date.now(), uiState)+(['city','world'].includes(activeView)?'':renderGameplayExpansion(state,activeView,uiState)+(activeView==='quests'?liveEventPanel(state):''));
  if(keepMap)updateWorldScene(scene,markup);else scene.innerHTML=markup;
  const nextPanel=document.querySelector('[data-g03-panel]');if(nextPanel&&previousPanel&&!keepMap)nextPanel.scrollTop=panelScroll;
  if(activeView==='city'&&!liveBattle){const camera=document.querySelector('.art01-camera');if(camera){const pos=uiState.cityResetCamera?null:uiState.cityScroll;uiState.cityResetCamera=false;camera.scrollLeft=pos?pos.left:(camera.scrollWidth-camera.clientWidth)/2;camera.scrollTop=pos?pos.top:(!uiState.cityOverview&&window.innerWidth>=1024?0:(camera.scrollHeight-camera.clientHeight)/2);}}
  if(activeView==='world'){
    const side=document.querySelector('.map-side');
    side?.querySelectorAll('.panel').forEach(node=>{if(node.innerText.includes('Ngoại giao và liên minh NPC'))node.remove();});
    // Keep management separate from the selected tile. No permanent panels under target actions.
    if(uiState.mapManagement){
      const root=document.querySelector('.map02-r4');
      const magic=uiState.mapManagement==='magic',lands=uiState.mapManagement==='land';
      root?.insertAdjacentHTML('beforeend','<section class="map02-management" role="dialog" aria-label="Quản lý thiên hạ"><header><b>QUẢN LÝ THIÊN HẠ</b>'+button('mapManageClose','Đóng',false,'button small')+'</header><nav>'+button('mapManageLand','Lãnh thổ',false,'button small')+button('mapManageSociety','Quân tình / ngoại giao',false,'button small')+button('mapManageMagic','Pháp thuật',false,'button small')+'</nav><div class="map02-management-body">'+(lands?renderTerritoryManagement(state,uiState):magic?renderGameplayExpansion(state,activeView,uiState):renderSocietyPanel(state,uiState))+'</div></section>');
    }
    const primary=document.querySelector('#march-unit')?.value;
    const support=Object.entries(state.army||{}).filter(([id,count])=>id!==primary&&count>0).map(([id,count])=>'<label class="march-support-row"><span>'+esc(TROOPS.find(t=>t.id===id)?.name||id)+' · có '+fmt(count)+'</span><input class="input" type="number" min="0" max="'+count+'" value="0" data-march-support="'+id+'" aria-label="Số '+esc(TROOPS.find(t=>t.id===id)?.name||id)+' hỗ trợ"></label>').join('');
    const formRow=document.querySelector('#march-unit')?.closest('.field-row');
    if(support&&formRow)formRow.insertAdjacentHTML('beforebegin','<details class="march-support"><summary>Thêm binh chủng hỗ trợ · '+(Object.keys(state.army).length-1)+'</summary><div class="march-support-list">'+support+'</div><small class="muted">Đạo quân kết hợp tận dụng tương khắc giữa các vai trò.</small></details>');
    if(formRow)formRow.insertAdjacentHTML('afterend',`<div class="field-row"><label for="combat-mode">Điều khiển trận</label><select class="input" id="combat-mode"><option value="squad-auto" ${!['auto','manual','squad'].includes(uiState.combatMode)?'selected':''}>Tự động đánh khi đến</option><option value="squad" ${uiState.combatMode==='squad'?'selected':''}>Chờ điều khiển khi đến</option><option value="auto" ${uiState.combatMode==='auto'?'selected':''}>Đội chung (legacy)</option><option value="manual" ${uiState.combatMode==='manual'?'selected':''}>Từng hiệp (legacy)</option></select></div>`);
  }
  decorateNativeScreen(activeView,liveBattle,TROOPS);
  if(activeView==='city'&&!liveBattle)restoreLg16Draft(state,scene,logisticsDraft);
  if(nativePreview){syncSharedShellRaster(activeView,liveBattle);syncItemRaster(scene,activeView,liveBattle);}
  // Keep the real army panel in the relevant work surface.
  if(nativePreview&&!liveBattle){
    const commandPanel=scene.querySelector('[data-g03-panel]');
    if(commandPanel&&activeView==='pve'){
      const tabs=scene.querySelector('.native-deck-tabs');
      if(tabs){const row=document.createElement('div');row.className='p07-navigation';tabs.before(row);row.append(tabs,commandPanel);}
    }else if(commandPanel&&activeView==='army'){
      const status=scene.querySelector('.b9-camp .b9-status');
      if(status)status.before(commandPanel);
    }
  }
  if(activeView==='reports'&&!liveBattle){const opened=new Set(uiState.tpeReportOpen||[]);for(const card of scene.querySelectorAll('[data-p10-report-id]'))[...card.querySelectorAll(':scope > .report-body > details')].forEach((d,i)=>{d.open=opened.has(card.dataset.p10ReportId+':'+i);});const list=scene.querySelector('.report-list');if(list)list.scrollTop=uiState.tpeReportScroll||0;}
  if(liveBattle)syncBattleDeck(document.querySelector('.manual-battle-panel'),uiState.battleDraft);
  if(activeView==='market'&&!liveBattle)refreshTradeQuote(state);
  if(activeView==='inventory'&&!liveBattle)refreshEquipQuote(state);
  if(nativePreview && activeView==='inventory' && !liveBattle){
    const detail=document.querySelector('.r3-bag-detail .inventory-item');
    const itemId=detail?.querySelector('[data-equip-select]')?.dataset.equipSelect;
    const item=itemId&&ITEMS.find(row=>row.id===itemId);
    if(item) addEquipmentComparison(detail,(heroId,artifactSlot)=>{
      const hero=state.heroes.find(row=>row.id===heroId);
      if(!hero)return null;
      const base=state.settings.combatV13?equipmentSlot(item):(item.type==='vũ khí'?'weapon':item.type==='giáp'?'armor':'artifact');
      const slot=base==='artifact'&&state.settings.combatV13
        ? (ARTIFACT_SLOTS.includes(artifactSlot)?artifactSlot:ARTIFACT_SLOTS.find(k=>!hero.equipment[k])||'artifact') : base;
      const current=ITEMS.find(row=>row.id===hero.equipment?.[slot]);
      const display=(row,progress,artifactCopy)=>{if(!row)return row;const template=document.createElement('template');template.innerHTML=itemArt(row);const im=row.id===item.id?detail.querySelector('.gear-dialog-preview img')||template.content.querySelector('img'):template.content.querySelector('img');const copyText=artifactCopy?'Lượt hợp lệ '+(artifactCopy.casts||0)+' · Bậc tiến hóa '+(artifactCopy.tier||0):progress?'Cường hóa +'+(progress.rank||0)+' · '+(progress.stars||0)+'★ · Ngọc '+(progress.gems||[]).length:'';return {name:row.name+(progress?.rank?' +'+progress.rank:''),stats:[sourceStatsText(row.mobileStats),copyText].filter(Boolean).join(' · '),effect:row.effect,tier:row.tier,visualTier:gearVisualTier(row),art:im?.getAttribute('src')||null,crop:im?.style.objectViewBox||null};};
      const copies=equipmentBagCopies(state,item),candidate=copies.find(c=>c.id===uiState.bagCopyId)||copies[0],ledger=state.d08Runtime?.artifactCopies;
      const equippedArtifact=base==='artifact'?ledger?.records?.[ledger.equipped?.[hero.id]?.[slot]]:null;
      return {current:display(current,hero.gearEnhancements?.[current?.id],equippedArtifact),candidate:display(item,candidate?.progress,item.type==='pháp bảo'?candidate:null),heroName:HEROES.find(row=>row.id===heroId)?.name||heroId,
        slotLabel:ARTIFACT_SLOTS.includes(slot)?'Pháp bảo '+(ARTIFACT_SLOTS.indexOf(slot)+1):GEAR_SLOT_LABELS[slot]||slot};
    });
    if(item&&uiState.bagSlot&&uiState.equipHeroId){
      const comparison=detail.querySelector(':scope > .native-comparison'),dialog=detail.closest('.gear-action-dialog');
      if(comparison&&dialog){
        dialog.classList.add('h01-slot-compare-dialog');
        const controls=document.createElement('div');controls.className='h01-slot-compare-controls';
        for(const child of [...detail.children])if(child!==comparison)controls.append(child);
        detail.prepend(controls);
      }
    }
  }
  const gearDialog=document.querySelector('.gear-action-dialog');
  if(gearDialog){
    gearDialog.addEventListener('cancel',event=>{event.preventDefault();gearDialog.querySelector('[data-bag-close]')?.click()});
    gearDialog.addEventListener('click',event=>{if(event.target!==gearDialog)return;const r=gearDialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)gearDialog.querySelector('[data-bag-close]')?.click()});
    if(!gearDialog.open)gearDialog.showModal();
    if(previousGear)gearDialog.scrollTop=gearScroll;
  }else if(activeView==='inventory')uiState.bagDetailOpen=false;
  renderShell(state, activeView);
  syncCityVisualStudio();
}


/* Presentation only: P50 stores pooled armies; never infer squad ownership. */
function fidelityBattlefield({sides,opening=sides,playback={},events=[],wall=null,effects=true,enemyLabel='Quân địch',reserves=[],targetKind='',targetName='',wallLevel=null}){
 const hasWall=Number.isFinite(Number(wall?.maxHp))&&Number(wall.maxHp)>0;
 const scene=hasWall?'siege':/^Boss$/i.test(targetKind)||WORLD_NODES.some(n=>n.isBoss&&n.name===targetName)?'boss':/Tiên Sơn|Bất Chu|Tiên sơn|Phong Thần|mountain|tower/i.test(targetKind+' '+targetName)?'immortal':'field';
 const sceneTitle=scene==='siege'?'CÔNG THÀNH':scene==='boss'?'BOSS':scene==='immortal'?'TIÊN CẢNH':'DÃ ĐỊA';
 const actualWall=hasWall?Math.max(0,Math.min(Number(wall.maxHp),Number(wall.hp)||0)):0;
 const wallHits=events.filter(e=>e.type==='wallHit');
 const initialWall=hasWall&&wallHits.length?Math.min(Number(wall.maxHp),Number(wallHits[0].hp)+Number(wallHits[0].amount)):actualWall;
 const displayWall=wallHits.length&&Number.isFinite(initialWall)?initialWall:actualWall;
 const wallState=displayWall===0?'breached':'standing';
 const wallPanel=hasWall?'<div class="siege-integrated-hud" data-siege-hp="'+displayWall+'" data-siege-max="'+Number(wall.maxHp)+'" data-siege-final="'+actualWall+'" data-wall-state="'+wallState+'"><span class="siege-hud-icon">'+factoryHud('strongpoint','siege')+'</span><div><b>'+esc(targetName||'Thành lũy')+(Number.isInteger(wallLevel)&&wallLevel>0?' · Thành cấp '+wallLevel:'')+'</b><small data-wall-label>'+ (wallState==='breached'?'Đã phá thành':'HP thành')+' · '+formatBattleNumber(displayWall)+' / '+formatBattleNumber(Number(wall.maxHp))+'</small><div class="siege-hp-track"><i style="width:'+Math.min(100,displayWall/Number(wall.maxHp)*100)+'%"></i></div></div></div>':'';
 const siegeBackdrop=hasWall?'<div class="siege-architecture" aria-hidden="true" data-wall-state="'+wallState+'"><span class="siege-gate-impact"></span><span class="siege-breach-dust"></span></div>':'';
 const terrainBackdrop=scene==='siege'?siegeBackdrop:'';

 const troopFor=id=>TROOPS.find(t=>t.id===id)||PVE_TROOPS.find(t=>t.id===id)||(()=>{const sourceId=String(id??'').match(/\d{4}/)?.[0];return sourceId?TROOPS.find(t=>String(t.mobileSourceId)===sourceId):null;})();
 const troopArt=t=>t?.mobileImage||(()=>{const sourceId=String(t?.id??'').match(/\d{4}/)?.[0];return sourceId?TROOPS.find(row=>String(row.mobileSourceId)===sourceId)?.mobileImage:null;})();
 const counts=row=>Array.isArray(row?.stacks)?row.stacks.filter(t=>Number(t.count)>0):null;
 const number=n=>Number.isFinite(Number(n))?Math.max(0,Number(n)):0;
 const heroFor=id=>id==null||id===''?null:HEROES.find(h=>h.id===id||(h.mobileSourceId!=null&&String(h.mobileSourceId)===String(id))||'dev:'+h.id===id);
 const sheet=(frame,scale=1)=>`<span class="fidelity-sprite" data-anim-ms="${frame.durationMs}" style="width:${frame.width*scale}px;height:${frame.height*scale}px;background-image:url('${esc(assetUrl(frame.path))}');background-size:${frame.width*frame.frames*scale}px ${frame.height*scale}px;--sprite-frames:${frame.frames};--sprite-duration:${frame.durationMs}ms"></span>`;
 const feedback=battleFeedback(events),motion=battleMotion(events),{losses,hpDamage,recovery}=feedback;
 effects=Boolean(effects&&!(typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches));
 const roleColor=hero=>({'Chân nhân':'jade','Đạo sĩ':'blue','Giáp sĩ':'violet'}[hero?.mobileOccupation??hero?.occupation]||'neutral');
 const vital=premiumVital;
 const active=events.some(e=>['strikeLoss','hpDamage','pursuit','wallHit','wallBreached','artifactCast','combatSkill','divineSkill','commanderDuel','commanderSwitch','troopDelta','retreat','gemBlock','commanderExhausted','commanderFatigue'].includes(e.type)),switched=events.filter(e=>e.type==='commanderSwitch'),cast=events.find(e=>['artifactCast','combatSkill','divineSkill','commanderDuel'].includes(e.type));
 // The battlefield commander is the same real active identity as the HUD.
 // Reserve commanders remain reserves; no extra soldiers or gameplay actors are created.
 const unresolvedNpc=row=>String(row?.instanceId??'').startsWith('npc:unresolved:');
 const unresolvedNpcLabel=row=>{const label=String(row?.instanceId??'').split(':')[4];try{return label?decodeURIComponent(label)+' · chưa ánh xạ':'Chỉ huy chưa xác định';}catch{return 'Chỉ huy chưa xác định';}};
 const battlefieldHero=row=>unresolvedNpc(row)?null:heroFor(row?.heroId);
 const squadName=(q,index)=>unresolvedNpc(q)?'Tiểu đội '+(index+1):battlefieldHero(q)?.name||q?.name||q?.heroName||q?.heroId||'Tiểu đội '+(index+1);
 // Compact roster rail is always visible; exact composition remains in the existing disclosure.
 const artifactNames=q=>Array.isArray(q?.equippedArtifactIds)?q.equippedArtifactIds.map(id=>ITEMS.find(x=>x.type==='pháp bảo'&&String(x.mobileSourceId)===String(id))?.name||'#'+id):null;
 const commanderBars=row=>{
  if(row.squads.length>3)return '';
  const meter=(label,value,max)=>{
   if(!Number.isFinite(value))return '';
   const known=Number.isFinite(max)&&max>0;
   const fill=known?Math.max(0,Math.min(100,100*value/max)):0;
   return '<span data-command-stat="'+label+'" style="--fill:'+fill+'%" title="'+label+' '+fmt(value)+(known?' / '+fmt(max):'')+'">'+label+' <b>'+formatBattleNumber(value)+'</b></span>';
  };
  return '<div class="command-bars">'+meter('HP',row.vitality,row.maxVitality??row.finalStats?.maxHp)+meter('MP',row.mana,row.maxMana??row.finalStats?.maxMana)+'</div>';
 };
 const squadRail=row=>Array.isArray(row?.squads)&&row.squads.length?'<div class="combat-squad-rail" aria-label="Biên chế tiểu đội">'+row.squads.map((q,index)=>{
  const types=[...new Set((q.stacks||[]).filter(t=>Number(t.count)>0).map(t=>t.id||t.unitId).filter(Boolean))];
  const units=types.map(id=>troopFor(id)?.name||id).join(' / '),status=q.status==='active'?'Xuất trận':q.status==='defeated'?'Không còn khả năng chiến đấu':'Dự bị';
  const h=battlefieldHero(q),label=squadName(q,index),n=fmt(number(q.troops));
  const icon=premiumHeroPortrait(h,'avatar')?premiumHeroImage(h,'avatar','',label):premiumIcon('unit');
  const tip=label+' · '+status+' · '+n+' quân'+(units?' · '+units:'')+(unresolvedNpc(q)?' · '+unresolvedNpcLabel(q):'')+(artifactNames(q)?.length?' · Pháp bảo: '+artifactNames(q).join(', '):'');
  return '<button type="button" class="combat-squad-chip" data-squad-inspect="'+index+'" data-squad-id="'+esc(q.instanceId??q.heroId??'')+'" data-status="'+esc(q.status||'reserve')+'" data-native-tip="'+esc(tip+' · HP '+(q.vitality??'—')+' · MP '+(q.mana??'—'))+'" title="'+esc(tip)+'" aria-label="'+esc(tip)+' · Xem chi tiết">'+icon+'<b>'+n+'</b></button>';
 }).join('')+commanderBars(row)+'</div>':'';
 const commander=(row,i)=>{
  if(!row)return '';
  const h=battlefieldHero(row),name=unresolvedNpc(row)?unresolvedNpcLabel(row):h?.name||row.heroName||row.name||(i?enemyLabel:'Chỉ huy quân ta');
  const isCasting=false,isHit=false;
  const isSwitched=false;
  const exhausted=row.vitality===0,retreat=effects&&row.retreating;
  const path=premiumHeroPortrait(h),fullBody=Boolean(heroStaticBinding(h,'full')?.kind==='direct'||premiumHeroPresentation(h)),portrait=path?premiumHeroImage(h,fullBody?'full':'avatar','r5-commander-art',name):'<span class="r5-commander-monogram" title="Chưa có ảnh chỉ huy nguồn">'+premiumIcon('heroes')+'<small>Chưa có ảnh nguồn</small></span>';
  const fieldName=unresolvedNpc(row)?'Tiểu đội '+((row.squads?.findIndex(q=>q.instanceId===row.instanceId)??-1)+1||'NPC'):name;
  return '<div class="r5-field-commander '+(i?'enemy':'ally')+(isCasting?' is-casting':'')+(isHit?' is-hit':'')+(isSwitched?' is-entering':'')+(exhausted?' is-exhausted':'')+(retreat?' is-retreating':'')+'" data-field-side="'+i+'" data-field-instance="'+esc(row.instanceId??row.heroId??'')+'" data-field-hero-id="'+esc(unresolvedNpc(row)?row.instanceId:h?.mobileSourceId??h?.id??row.heroId??row.instanceId??'')+'" data-field-layout="'+(fullBody?'body':'portrait')+'" data-field-art="'+(path?'available':'unavailable')+'"><div class="r5-commander-seal">'+portrait+'<i aria-hidden="true"></i></div><b title="'+esc(name)+'">'+esc(fieldName)+'</b><small>'+(retreat?'RÚT LUI':exhausted?'KIỆT SỨC':isSwitched?'VỪA NHẬP TRẬN':isCasting?'THI TRIỂN':row.activeMatrix?'MA TRẬN':'CHỈ HUY')+'</small></div>';
 };
 const panel=(row,i)=>{
  const loss=row===sides[i]?losses[i]:row?.recordedLoss||0;
  const hero=battlefieldHero(row),stacks=counts(row),name=unresolvedNpc(row)?unresolvedNpcLabel(row):hero?.name||row?.heroName||row?.name||(i?enemyLabel:'Chỉ huy quân ta');
  const activeCount=stacks===null?row?.troops??null:stacks.reduce((n,t)=>n+number(t.count),0);
  const total=row?.totalTroops??row?.troops??activeCount;
  const activeLabel=activeCount===null?'—':fmt(number(activeCount));
  // Never conceal a legacy mixed NPC squad or invent a separate commander.
  const activeTypes=stacks===null?[]:[...new Set(stacks.map(t=>t.id||t.unitId).filter(Boolean))];
  const activeTypeLabel=activeTypes.length===1?(troopFor(activeTypes[0])?.name||activeTypes[0]):activeTypes.length>1?'Biên chế hỗn hợp · '+activeTypes.length+' loại binh':'';
  const composition=activeTypeLabel?'<small class="fidelity-active-type" data-unit-types="'+activeTypes.length+'" title="'+esc(activeTypes.length>1?'Biên chế nhiều loại trong receipt hiện hữu; không xác nhận quy tắc một thần tiên một binh chủng.':activeTypeLabel)+'">'+esc(activeTypeLabel)+'</small>':'';
  const forceSummary='<strong class="fidelity-active-count" data-active-troops="'+esc(activeCount??'')+'">'+factoryHud('troop-count','unit','factory-combat-hud')+activeLabel+'<small> ĐANG ĐÁNH</small></strong>'+(row?.squads?'<small class="fidelity-total-force" data-total-troops="'+number(total)+'">Tổng '+fmt(number(total))+' · '+fmt(Math.max(0,number(total)-number(activeCount)))+' dự bị</small>':'');
  const portrait=premiumHeroPortrait(hero,'avatar')?premiumHeroImage(hero,'avatar','',name):`<span class="fidelity-monogram" title="Chưa có chân dung nguồn">${premiumIcon("heroes")}</span>`;
  const list=stacks===null?'<li class="fidelity-roster-empty">Chưa có số liệu từng binh chủng</li>':stacks.length?stacks.map(t=>{const troop=troopFor(t.id||t.unitId),art=troop?battleTroopMaster(troop):null,sourceIcon=troopArt(troop);return `<li>${art?`<span class="fidelity-roster-art">${factoryImage(unitCell(troop.mobileSourceId),art,"troop-master",troop.name,"","contain")||`<img class="troop-master" src="${esc(assetUrl(art))}" alt="" loading="lazy" decoding="async">`}${sourceIcon?`<img class="troop-source-icon" src="${esc(assetUrl(sourceIcon))}" alt="" loading="lazy" decoding="async">`:''}</span>`:'<span class="fidelity-roster-glyph" aria-hidden="true">'+premiumIcon('unit')+'</span>'}<span>${esc(troop?.name||t.id||t.unitId||'Quân chưa rõ loại')}</span><b>${fmt(number(t.count))}</b></li>`;}).join(''):'<li class="fidelity-roster-empty">Đã hết quân</li>';
  const squadList=row?.squads?.map((q,index)=>{const h=unresolvedNpc(q)?null:heroFor(q.instanceId)||heroFor(q.heroId);return `<div class="fidelity-squad-card" tabindex="-1" data-squad-index="${index}" data-squad-status="${esc(q.status)}"><b title="${esc(unresolvedNpc(q)?unresolvedNpcLabel(q):squadName(q,index))}">${esc(squadName(q,index))}</b><small>${q.status==='active'?'Xuất trận':q.status==='defeated'?'Mất khả năng chiến đấu':'Dự bị'} · ${fmt(number(q.troops))} quân</small><small>${(q.stacks||[]).filter(t=>t.count>0).map(t=>esc(troopFor(t.id)?.name||t.id)+' '+fmt(t.count)).join(' · ')}</small><small>HP ${q.vitality==null?'—':fmt(q.vitality)} · MP ${q.mana==null?'—':fmt(q.mana)}</small>${artifactNames(q)!==null?'<small>Pháp bảo: '+esc(artifactNames(q).join(' · ')||'Chưa trang bị')+'</small>':''}${i===0?'<button type="button" class="battle-pick-squad" data-pick-squad="'+esc(q.instanceId??q.heroId??'')+'">Chọn chỉ huy</button>':''}</div>`;}).join('');
  const spare=squadList??(i===0?reserves.filter(h=>h.id!==row?.heroId).map(h=>`<span class="fidelity-reserve">${esc(h.name||h.id)} · dự bị</span>`).join(''):'');
  return `<aside class="fidelity-roster ${i?'enemy':'ally'}" data-cast="0" data-hit="0" data-switch="0" data-guard="${effects&&row?.guarding?1:0}" data-exhausted="${row?.vitality===0?1:0}" data-retreat="${row?.retreating?1:0}" data-occupation="${roleColor(hero)}"><div class="fidelity-side-title"><span>${i?'QUÂN ĐỊCH':'QUÂN TA'}</span><i>${row?.squads?`${row.squads.length} TIỂU ĐỘI`:'LỰC LƯỢNG'}</i></div><div class="fidelity-hero"><div class="fidelity-hero-portrait" aria-hidden="true"></div><div class="fidelity-hero-summary"><b title="${esc(name)}">${esc(unresolvedNpc(row)?squadName(row,Math.max(0,row?.squads?.findIndex(q=>q.instanceId===row.instanceId)??0)):name)}</b><small>${row?.activeMatrix?'Ma Trận đang vận hành':hero?.quality?`Thần tiên · ${esc(hero.quality)}`:'Chỉ huy chiến trường'}</small>${forceSummary}${composition}${nativePreview?'':row?.mana!=null?`<small class="fidelity-mana">Pháp lực ${formatBattleNumber(row.mana)}</small>`:''}</div></div><div class="native-battle-vitals">${vital('HP',row?.vitality,row?.maxVitality??row?.finalStats?.maxHp,'hp')}${vital('MP',row?.mana,row?.maxMana??row?.finalStats?.maxMana,'mp')}</div>${row?.retreating||row?.vitality===0||row?.guarding||row?.activeMatrix?'<div class="battle-state-label">'+(row?.retreating?'RÚT LUI':row?.vitality===0?'KIỆT SỨC':row?.guarding?'PHÒNG THỦ':'MA TRẬN')+'</div>':''}${squadRail(row)}<details class="r10-roster-details"><summary title="Xem chỉ huy, HP, MP, binh chủng và toàn bộ tiểu đội">Chi tiết</summary><div class="combat-inspector-heading"><b>${esc(name)}</b><small>${esc(activeTypeLabel||"")}</small>${vital('HP',row?.vitality,row?.maxVitality??row?.finalStats?.maxHp,'hp')}${vital('MP',row?.mana,row?.maxMana??row?.finalStats?.maxMana,'mp')}</div><div class="fidelity-list-title">${row?.squads?'BINH CHỦNG ĐANG GIAO CHIẾN':'BIÊN CHẾ QUÂN'}</div><ul>${list}</ul>${loss?`<div class="fidelity-loss"><span>TỔN THẤT TRONG HIỆP</span><b>−${fmt(loss)}</b></div>`:''}${spare?`<div class="fidelity-squad-list">${spare}</div>`:''}</details></aside>`;
 };
 const crowd=9; // 3x3 representative figures; true troop totals remain in roster.
 const formations=rows=>rows.map((row,side)=>{
  const stacks=(counts(row)||[]).map(t=>({troop:troopFor(t.id||t.unitId),count:Math.floor(number(t.count))})).filter(t=>t.troop&&t.count>0);
  const allocation=allocateFigures(stacks,crowd);
  return stacks.map(({troop,count},k)=>{
   // NPC art aliases are presentation-only. Preserve real troop ID/name/count;
   // reuse approved factory-r2 art when legacy NPC has no canonical Mobile sprite.
   const source=String(troop.mobileSourceId??String(troop.id).match(/^legacy-npc-(?:r5-)?(\d+)$/)?.[1]??'');
   const exact=TROOPS.find(t=>String(t.mobileSourceId)===source);
   const label=[troop.parityFamily,troop.name,troop.role].filter(Boolean).join(' ').toLowerCase();
   const family=/công thành|siege|ballista/.test(label)?'siege':/kỵ|cavalry|chiến xa/.test(label)?'cavalry':/cung|tiễn|xạ|archer|đạo binh|mystic|thuật sĩ/.test(label)?'ranged':/đao|kiếm|thuẫn|khiên|shield|hộ vệ/.test(label)?'shield':(/^\d{4}$/.test(source)?({'1':'shield','2':'ranged','3':'cavalry'}[source.at(-1)]||'melee'):'melee');
   const alias=({melee:'1050',shield:'1051',ranged:'1052',cavalry:'1053'})[family];
   const artId=troopFrame(source,'stand')?source:side===1?alias:null;
   const visualTroop=exact||TROOPS.find(t=>String(t.mobileSourceId)===artId)||troop;
   const master=battleTroopMaster(visualTroop);
   const role=family==='siege'?'siege':exact?(master.includes('/siege.')?'siege':(master.includes('/archer.')||master.includes('/mystic.'))?'ranged':master.includes('/cavalry.')?'cavalry':master.includes('/shield.')?'shield':'melee'):family;
   const frame=state=>troopFrame(artId,state)||hdTroopFrame(master,state,side);
   return {id:troop.id,name:troop.name,count,n:allocation[k],role,idle:frame('stand'),run:frame('run'),attack:frame('attack'),hit:frame('injured1')};
  });
 });
 const timeline=battleTimeline(events).map(step=>({...step,element:battlefieldHero(sides[step.event.side])?.element||'',...(step.event.type==='artifactCast'?artifactVfxProfile(step.event.artifactId):{})}));
 const states=battleProjection(opening,sides,events,timeline);
 for(const state of states)state.formations=formations(state.sides);
 const canvasSides=states[0].formations;
 function updateRoster(field,previous,next){
  for(const [i,row] of next.entries()){
   if(JSON.stringify(previous[i])===JSON.stringify(row))continue;
   const hud=field.querySelector('.fidelity-roster.'+(i?'enemy':'ally'));
   const details=hud.querySelector('details'),focused=details.contains(document.activeElement),chipFocus=hud.contains(document.activeElement)?document.activeElement.closest('[data-squad-inspect]')?.dataset.squadInspect:null,cardFocus=focused?document.activeElement.closest('[data-squad-index]')?.dataset.squadIndex:null;
   const scroll=details.scrollTop,open=details.open,selected=details.dataset.selected;
   const template=document.createElement('template');
   template.innerHTML=panel(row,i);
   const replacement=template.content.firstElementChild;
   hud.replaceChildren(...replacement.childNodes);
   Object.assign(hud.dataset,replacement.dataset);
   const d=hud.querySelector('details');d.open=open;d.scrollTop=scroll;if(selected!=null)d.dataset.selected=selected;
   if(cardFocus!=null)d.querySelector('[data-squad-index="'+cardFocus+'"]')?.focus({preventScroll:true});else if(focused)d.querySelector('summary').focus({preventScroll:true});else if(chipFocus!=null)hud.querySelector('[data-squad-inspect="'+chipFocus+'"]')?.focus({preventScroll:true});
   const actor=field.querySelector('[data-field-side="'+i+'"]');
   if(previous[i].instanceId!==row.instanceId||previous[i].heroId!==row.heroId){
    actor.outerHTML=commander(row,i);
   }else{
    actor.classList.toggle('is-exhausted',row.vitality===0);
    actor.classList.toggle('is-retreating',!!row.retreating);
   }
  }
 }
 const canvas=battleCanvasMarkup({states,updateRoster,playback,duration:battlePlaybackMs(events),sides:canvasSides,losses,hpDamage,motion,wall,active,effects,events,timeline,colors:sides.map((row,i)=>({fire:'#ff956f',water:'#76d9ff',wood:'#81e8a2',metal:'#ffe0a0',earth:'#e9c181',wind:'#c8a3ff'}[battlefieldHero(row)?.element]||(i?'#f38b81':'#8dd8ff')))},assetUrl);
 const eventText=e=>{
  if(e.type==='artifactRejected'){const item=ITEMS.find(i=>String(i.mobileSourceId)===String(e.artifactId));return (e.side===0?'Quân ta':'Quân địch')+' · '+(item?.name||'#'+e.artifactId)+' · '+rejectionText(e.reason);}
  if(['switchRejected','retreatRejected','duelRejected'].includes(e.type))return (e.side===0?'Quân ta':'Quân địch')+' · '+rejectionText(e.reason);
  return battleEventDetail(e);
 };
 const eventStage=timeline.map(step=>{
  const e=step.event,item=e.artifactId!=null?ITEMS.find(i=>String(i.mobileSourceId)===String(e.artifactId)):null,kind=e.type==='artifactCast'?'artifact':e.type.includes('Rejected')?'guard':e.type==='commanderDuel'?'skill':'damage';
  const actor=states.findLast(s=>s.at<=step.start)?.sides?.[e.side],caster=actor?(unresolvedNpc(actor)?squadName(actor,Math.max(0,actor.squads?.findIndex(q=>q.instanceId===actor.instanceId)??0)):battlefieldHero(actor)?.name||actor.name):null;
  const casterText=e.type==='artifactCast'&&caster?'<small class="combat-event-caster">'+esc(caster)+' · Thi triển</small>':'';
  return '<div class="combat-event-stage" data-timeline-index="'+step.index+'" data-timeline-active="0" data-event-type="'+esc(e.type)+'" data-event-seq="'+esc(e.seq??step.index+1)+'" style="--event-tint:'+esc(step.tint||'#e9c78a')+'">'+(item?itemArt(item,'premium-cast-icon',kind):e.type==='wallBreached'?factoryHud('guard-break','siege','premium-cast-icon'):e.type==='modifier'&&Number(e.ratio)<0?factoryHud('debuff','guard','premium-cast-icon'):premiumIcon(kind,'premium-cast-icon'))+'<div><small>DIỄN BIẾN '+(step.index+1)+' / '+timeline.length+'</small><b data-receipt-text>'+esc(eventText(e))+'</b>'+casterText+'<b data-windup>'+(e.side===0?'Quân ta':'Quân địch')+' · '+(e.type==='wallHit'?'Công thành':e.type==='pursuit'?'Truy kích':'Tiến công')+'</b></div></div>';
 }).join('');
 const vfx=effects?timeline.map(step=>{
  const e=step.event,cue=battleEffectCue(e);if(!cue||cue.target==null)return '';
  const castEvent=['artifactCast','combatSkill','divineSkill','commanderDuel'].includes(e.type),kind=step.fx||premiumCue(e,cue),side=cue.target,left=cue.wall?81.5:castEvent?(side===0?10.6:89.4):side===0?35:65,top=cue.wall?36:castEvent?70:cue.recovery?66:62;
  return '<span aria-hidden="true" class="p5-fx r3-impact '+(side===1?'enemy-impact':'')+'" data-timeline-index="'+step.index+'" data-timeline-active="0" data-effect-kind="'+esc(kind)+'" data-effect-event="'+esc(e.type)+'" data-effect-format="original-svg" data-effect-recovery="'+(cue.recovery?1:0)+'" data-effect-family="'+esc(step.family||'')+'" style="--p5-x:'+left+'%;--p5-y:'+top+'%;--p5-delay:0ms;--p5-tint:'+esc(step.tint||({'normal':'#ffcf73','critical':'#ff7047','skill':'#5dcfff','magic':'#7ad9ff','recovery':'#6ff5af','guard':'#92caff','wall':'#ffbd7d'}[kind]||'#ffd39a'))+'"><i class="p5-fx-wave"></i><i class="p5-fx-ring"></i><img src="'+esc(assetUrl(premiumFxPath(kind)))+'" alt="" class="p5-fx-core"><i class="p5-fx-rays"></i></span>';
 }).join(''):'';
 const eventNumbers=(ev,step)=>premiumCombatNumbers(ev).map((r,i)=>{
  const hp=battleDamageSummary(ev,i),wallHit=battleDamageSummary(ev,i,['wallHit']),duelHit=battleDamageSummary(ev.flatMap(e=>e.type==='commanderDuel'&&Array.isArray(e.events)?e.events:[]),i,['damage']);
  const mpSpend=ev.filter(e=>e.type==='artifactCast'&&e.side===i).reduce((n,e)=>n+number(e.manaCost),0),heroHp=ev.filter(e=>e.type==='commanderFatigue'&&e.side===i).reduce((n,e)=>n+number(e.damage??e.amount),0);
  const label=(name,d)=>d.excess>1e-7?'DMG '+name+' · trừ '+formatBattleNumber(d.actual)+' HP':('HP '+name);
  const entries=[['hp',hp.display,'−',(r.critical?'CHÍ MẠNG · ':'')+label('quân',hp),r.critical?'critical':'damage',hp],['loss',r.loss,'−','quân','unit'],['heal',r.heal,'+','quân hồi phục','heal'],['mp',r.mp,'+','MP','mp'],['mp-cost',mpSpend,'−','MP','mp'],['hero-hp',heroHp,'−','HP tướng','hp'],['duel-hp',duelHit.display,'−',label('tướng',duelHit),'damage',duelHit],['wall',wallHit.display,'−',label('thành',wallHit),'siege',wallHit]].filter(x=>x[1]>0);
  return entries.length?'<div class="p5-combat-numbers '+(i?'enemy':'ally')+'" data-side="'+i+'" data-timeline-index="'+step+'" data-timeline-active="'+(step===-1?'1':'0')+'">'+entries.map(([kind,value,sign,label,icon,damage],j)=>'<div class="p5-combat-number" data-number-kind="'+kind+'" data-critical="'+(kind==='hp'&&r.critical?1:0)+'" data-overkill="'+(damage?.excess>1e-7?1:0)+'" title="'+esc(damage?.excess>1e-7?'DMG trước giới hạn '+formatBattleNumber(value)+' · HP thực trừ '+formatBattleNumber(damage.actual)+' · vượt '+formatBattleNumber(damage.excess):label)+'" style="--p5-n:'+j+'">'+premiumIcon(icon)+'<strong>'+sign+formatBattleNumber(value)+'</strong><small>'+esc(label)+'</small></div>').join('')+'</div>':'';
 }).join('');
 const numbers=timeline.map(step=>eventNumbers([step.event],step.index)).join('');
 const statusEffects=effects?opening.map((row,i)=>{const cues=[row?.activeMatrix?'matrix':''].filter(Boolean);return cues.map(c=>'<span aria-hidden="true" class="battle-code-cue p5-status-fx '+c+' '+(i?'enemy':'ally')+'"><img src="'+esc(assetUrl(premiumFxPath(c)))+'" alt=""></span>').join('');}).join(''):'';
 const battlefieldNote=playback.summary?'Chỉ có kết quả hiệp':events.length?'Diễn biến theo thứ tự giao chiến':sides.some(s=>s?.squads)?'Tiểu đội xuất trận · số quân thật trong HUD':'Quân số thật trong HUD · hình quân đại diện';
 return `<div class="battlefield-landscape fidelity-field r10-canvas-field p5-premium-field battle-screen-r1 ${effects?'':'fidelity-static'}" data-battle-scene="${scene}" data-event-count="${events.length}" data-crowd="${crowd}" data-timeline-step="-2" data-sequence-count="${timeline.length}" data-playback-ms="${battlePlaybackMs(events)}">${panel(opening[0],0)}<div class="fidelity-arena"><img class="battle-scenery" src="${esc(assetUrl('./assets/battle-screen-r2/'+scene+'.webp'))}" alt="${esc(sceneTitle)}">${terrainBackdrop}<div class="p6-formation-field" aria-hidden="true"><i></i><b></b></div><div class="r5-atmosphere" aria-hidden="true"></div><div class="fidelity-battle-note"><span>${sceneTitle}</span><b>${esc(battlefieldNote)}</b></div>${wallPanel}<div class="r5-ground-plane" aria-hidden="true"></div><div class="r5-battle-axis" aria-hidden="true"><i></i><span>${premiumIcon("damage")}</span><i></i></div>${canvas}${commander(opening[0],0)}${commander(opening[1],1)}${statusEffects}${vfx}${eventStage}${numbers}<div class="fidelity-key"><span>GIAO TRANH</span><b>${events.length?`${events.length} diễn biến trong hiệp`:'Chờ hiệu lệnh xuất quân'}</b></div></div>${panel(opening[1],1)}</div>`;
}
let livePlayback;
function manualBattlePanel(state,now,uiState={}){
 const q=state.queues.march;if(!q||!q.combatV13||q.combatMode!=='manual'&&!awaitingBattle(q))return '';
 const automatic=q.combatMode==='auto',preparing=q.phase==='PREPARING';
 const node=WORLD_NODES.find(x=>x.id===q.nodeId)??getPveEncounter(q.nodeId)??territorySite(q.nodeId,state),commands=q.battleCommands??[],round=automatic?Math.max(1,q.autoBattle.round):commands.length+1;
 if(!q.arrivedAt)return nativePreview?'':`<section class="march-journey"><span class="journey-seal">騎</span><div><small>ĐANG HÀNH QUÂN</small><b>${esc(node?.name??q.nodeId)}</b><span>Còn ${formatDuration(Math.max(0,q.finishAt-now))} · Trận sẽ mở tại chiến trường.</span></div></section>`;
 const snapshot=inspectManualBattle(state),result=snapshot?.result,lastRound=result?.rounds?.at(-1),latestEvents=lastRound?.events||[],eventKinds=[...new Set(latestEvents.map(x=>x.type))].join(' ');
 const projectInitial=row=>{if(!row?.squadStacks)return row;const roster=[row,...(row.reserves||[])];const active=roster.findIndex((c,i)=>c.vitality>0&&row.squadStacks[i].some(t=>t.count>0));const a=roster[Math.max(0,active)];const squads=roster.map((c,i)=>({id:c.instanceId,instanceId:c.instanceId,heroId:c.heroId,name:c.name,level:c.level,equippedArtifactIds:c.equippedArtifactIds,maxMana:c.maxMana,maxVitality:c.maxVitality,mana:c.mana,vitality:c.vitality,stacks:row.squadStacks[i],troops:row.squadStacks[i].reduce((n,t)=>n+t.count,0),status:!c.vitality||!row.squadStacks[i].length?'defeated':i===active?'active':'reserve'}));return {...a,stacks:active<0?[]:row.squadStacks[active],squads,totalTroops:squads.reduce((n,t)=>n+t.troops,0),activeSquadId:active<0?null:a.instanceId};};
 const initialVitals=(snapshot?.initialSides||[]).map(row=>[row,...(row.reserves||[])]);
 const withVitals=(row,side)=>{if(!row)return row;const roster=initialVitals[side]||[],matches=roster.filter(x=>row.instanceId!=null?String(x.instanceId)===String(row.instanceId):String(x.heroId)===String(row.heroId));const source=matches.length===1?matches[0]:null;return source?{...row,maxVitality:row.maxVitality??source.maxVitality,maxMana:row.maxMana??source.maxMana}:row;};
 const heroes=(q.commanderIds??[]).map(id=>state.heroes.find(h=>h.id===id)).filter(Boolean),latestSwitch=[...commands].reverse().find(c=>c.switchTo)?.switchTo,liveSides=lastRound?.sides?.map(withVitals)||(snapshot?.initialSides?.map(projectInitial))||[],ownState=liveSides[0],enemyState=liveSides[1];
 const activeHero=heroes.find(h=>h.id===(ownState?.instanceId||ownState?.heroId||latestSwitch))||heroes[0],heroData=HEROES.find(x=>x.id===activeHero?.id);
 const enemyHero=node?.enemy?.formation?.[0]?.commander,enemyData=HEROES.find(x=>x.id===enemyState?.heroId||String(x.mobileSourceId)===String(enemyState?.heroId))||HEROES.find(x=>x.name===enemyHero)||HEROES.find(x=>x.id===node?.enemy?.commanderId);
 const activeCasualties=latestEvents.filter(event=>event.type==='strikeLoss').reduce((loss,event)=>{loss[event.side===0?'own':'enemy']+=Math.max(0,Number(event.actual)||0);return loss;},{own:0,enemy:0});
 const impactSide=latestEvents.find(event=>event.type==='strikeLoss')?.side;
 const isExchange=latestEvents.some(event=>['strikeLoss','wallHit','wallBreached','artifactCast','commanderDuel','troopDelta'].includes(event.type));
 const ownStacks=(ownState?.stacks||Object.entries(q.troops||{}).map(([id,count])=>({id,count}))).filter(row=>row.count>0).map(row=>[row.id,row.count]);
 const enemyStacks=(enemyState?.stacks||node?.enemy?.formation?.map(row=>({id:row.unitId,count:row.count}))||[]).filter(row=>row.count>0);
 const casualtyTotals=activeCasualties;
 const stanceOptions=[['auto','應','Tùy cơ'],['assault','戰','Tiến công'],['balanced','平','Cân bằng'],['guard','盾','Phòng thủ'],['siege','攻','Công thành']];
 const draft=battleDraft(uiState,q.battleId+':'+round),activeId=activeHero?.id||'',roster=result?.commanders?.[0]||initialVitals[0]||[];
 const commanderRecord=roster.find(c=>String(c.instanceId)===String(activeId))||ownState||{};
 const currentCommander={...commanderRecord,...ownState,equippedArtifactIds:commanderRecord.equippedArtifactIds||[],ownedArtifactIds:commanderRecord.ownedArtifactIds,artifactEvolution:commanderRecord.artifactEvolution,level:commanderRecord.level};
 const planButtons=stanceOptions.map(([value,,label],index)=>'<button type="button" data-next-stance="'+value+'" aria-pressed="'+(value===draft.stance)+'">'+(index+1)+' · '+label+'</button>').join('');
 const stanceButtons=stanceOptions.map(([value,glyph,label],index)=>'<button data-key="'+(index+1)+'" class="battle-order"  type="button" data-battle-choice="stance" data-value="'+value+'" aria-pressed="false"><b>'+premiumIcon(({auto:'auto',assault:'damage',balanced:'balanced',guard:'guard',siege:'siege'})[value])+'</b><small>'+esc(label)+'</small></button>').join('');
 const switchButtons=heroes.map(h=>{
  const d=HEROES.find(x=>x.id===h.id),img=premiumHeroPortrait(d,'avatar'),c=roster.find(x=>String(x.instanceId)===String(h.id)),squad=ownState?.squads?.find(x=>String(x.instanceId)===String(h.id)),hp=c?.vitality??squad?.vitality??h.combatVitality,mp=c?.mana??squad?.mana??h.combatMana;
  const troopNames=(squad?.stacks||[]).filter(t=>t.count>0).map(t=>TROOPS.find(u=>u.id===t.id)?.name||PVE_TROOPS.find(u=>u.id===t.id)?.name||t.id).join(' / '),squadInfo=squad?fmt(squad.troops)+' quân'+(troopNames?' · '+troopNames:''):'';
  const blocked=h.id!==activeId&&(ownState?.switchLocked||hp===0||squad?.troops===0),why=ownState?.switchLocked?'Bị khóa đổi tướng':hp===0?'Kiệt sức':squad?.troops===0?'Hết quân':'Đổi tướng mất hành động';
  return '<button class="battle-commander-choice" type="button" data-battle-choice="switch" data-value="'+esc(h.id)+'" aria-pressed="false" '+(blocked?'disabled':'')+' title="'+esc((h.id===activeId?'Giữ chỉ huy':why)+(squadInfo?' · '+squadInfo:'')+' · HP '+(hp??'—')+' · MP '+(mp??'—'))+'">'+(img?premiumHeroImage(d,'avatar','',d?.name||''):'<span>'+esc((d?.name||'?').slice(0,1))+'</span>')+'<small>'+esc(d?.name||h.id)+'</small><small>'+esc(blocked?why:squad?fmt(squad.troops)+' quân'+(h.id===activeId?' · Đang đánh':' · Dự bị'):h.id===activeId?'Đang đánh':'HP '+(hp??'—')+' · MP '+(mp??'—'))+'</small><small class="combat-choice-unit">'+esc(troopNames||'')+'</small></button>';
 }).join('');
 const quotes=quoteBattleArtifacts(activeHero,currentCommander,result?.rounds||[],q.battleInput?.policy);
 const artifactCards=quotes.map(a=>{
  const item=a.item,tier=rarityTier(item),detail=a.effect||'Chưa trang bị';
  return '<button class="battle-artifact-choice combat-artifact-card" type="button" data-battle-choice="artifact-card" data-value="'+esc(a.id)+'" data-name="'+esc(item?.name||'Trống')+'" data-slot="'+a.index+'" data-key="'+('QWER'[a.index-1])+'" data-cost="'+esc(a.cost??'')+'" data-eligible="'+(a.eligible?'1':'0')+'" data-reason="'+esc(a.reason)+'" data-tier="'+tier+'" aria-label="'+esc((item?.name||'Ô trống')+' · '+(a.cost==null?'— MP':fmt(a.cost)+' MP')+' · '+detail)+'" aria-pressed="false" '+(!a.eligible?'disabled':'')+' data-native-tip="'+esc((item?.name||'Ô trống')+' · '+(a.cost==null?'— MP':fmt(a.cost)+' MP')+' · '+detail+(a.reason?' · '+a.reason:''))+'" title="'+esc(detail)+'"><span class="combat-artifact-icon">'+itemArt(item,'premium-artifact-icon','artifact')+'<i data-cast-order>Ô '+a.index+'</i></span><span class="combat-artifact-copy"><b>'+esc(item?.name||'Ô trống')+'</b><strong>'+esc(a.cost==null?'— MP':fmt(a.cost)+' MP')+'</strong><small class="combat-artifact-effect">'+esc(detail)+'</small><small data-cast-status>'+esc(a.reason||'Có thể chọn')+'</small></span></button>';
 });
 const queuedCards=quotes.map((a,i)=>!a.item?'':'<button type="button" data-plan-slot="'+i+'" aria-label="'+esc(a.item.name)+'" title="'+esc(a.item.name+' · '+(a.cost??'—')+' MP')+'">'+itemArt(a.item,'premium-artifact-icon','artifact')+'<kbd>'+('QWER'[i])+'</kbd><b></b></button>').join('');
 const queuedLeaders=heroes.length<2?'':heroes.map((h,i)=>{
  const d=HEROES.find(x=>x.id===h.id);
  return '<button type="button" data-plan-leader="'+i+'" title="'+esc((d?.name||h.id)+' · Đổi tướng mất lượt')+'" aria-label="'+esc(d?.name||h.id)+'">'+(premiumHeroPortrait(d,'avatar')?premiumHeroImage(d,'avatar','',d?.name||''):esc((d?.name||h.id)[0]))+'</button>';
 }).join('');
 const equippedCount=quotes.filter(a=>a.item).length;
 const occupiedCards=artifactCards.filter((_,i)=>quotes[i].item).join('');
 const emptyCards=artifactCards.filter((_,i)=>!quotes[i].item).join('');
 const artifactButtons='<div class="combat-artifact-grid" data-equipped-count="'+equippedCount+'" style="--combat-equipped:4">'+artifactCards.join('')+'</div>';
 const challengeAvailable=Boolean(currentCommander.vitality>0&&enemyState?.vitality>0&&!result?.challengeUsed?.[0]);
 const eventLabels=latestEvents.filter(e=>!['stance','initiative','modifier','artifactRejected','switchRejected','retreatRejected','duelRejected'].includes(e.type)).map(e=>e.name||({commanderSwitch:'Đổi thần tiên chỉ huy',wallBreached:'Phá vỡ thành lũy',commanderDuel:'Đấu pháp thần tiên',artifactCast:'Pháp bảo xuất trận',strikeLoss:'Trúng đòn',wallHit:'Công thành',troopDelta:'Pháp bảo đổi quân',dispelSpells:'Giải trừ hiệu ứng',switchLock:'Khóa đổi tướng',silenceSpell:'Phong ấn pháp thuật',cancelSpell:'Hấp thụ pháp thuật',cancelArtifactIntent:'Triệt tiêu pháp bảo',floorOne:'Bảo hộ binh lực',blockAttack:'Chặn đòn',artifactRejected:'Không thể thi triển',battleAttack:'Công kích đến hết trận',battleGuard:'Bảo hộ đến hết trận',battleSeal:'Phong ấn đến hết trận',absorbedRecovery:'Hồi phục từ tổn thất',spellAbsorbed:'Pháp thuật bị hấp thụ',gemBlock:'Ngọc đao thuẫn chống đỡ',gemProc:'Ngọc kích hoạt',artifactAbsorbIntent:'Chờ hấp thụ pháp bảo',artifactCanceled:'Pháp bảo bị triệt tiêu'}[e.type]||battleEventLabel(e))).filter(Boolean);
 const names=eventLabels.slice(0,3);
 const nativeEventStrip=battleLedger(latestEvents);
 const eventLine=[...names,...(casualtyTotals.own||casualtyTotals.enemy?[`Thương vong: quân ta ${fmt(casualtyTotals.own)} · địch ${fmt(casualtyTotals.enemy)}`]:[])].map(esc).join(' · ')||(commands.length?'Quân ta đang thăm dò thế trận':q.territoryOrder==='raid'&&!d07TaskQuote(state,D07_CHAPTERS[0].tasks[5]).done&&quotes.some(a=>a.id==='5061'&&a.eligible)&&quotes.some(a=>a.id==='5040'&&a.eligible)?'TÂN THỦ: chọn Thần Oanh Kim Nhãn + Đôi Cánh Phong Lôi, rồi Ra lệnh':'Chọn chiến thuật rồi ra lệnh cho hiệp đầu');
 const battleSpeed=automatic?1:uiState.battleSpeed||1;
 const key=JSON.stringify([state.profile.createdAt,q.battleId,automatic?q.autoBattle.round:commands.length]);
 if(livePlayback?.key!==key)livePlayback={key,...(automatic&&!preparing?{position:Math.max(0,Math.min(battlePlaybackMs(latestEvents),now-q.autoBattle.roundStartedAt))}:{})};
 const playingRound=latestEvents.length>0&&!livePlayback.done&&(livePlayback.position??0)<battlePlaybackMs(latestEvents)-500;
 const opening=lastRound?.initialSides??result?.rounds?.at(-2)?.sides.map(withVitals)??snapshot?.initialSides?.map(projectInitial);
 return `<section class="battle-theater manual-battle-panel battle-screen-shell" data-auto-field="${automatic?q.phase:''}" data-turn-round="${round}" data-turn-battle="${esc(q.battleId)}" data-order-playing="${playingRound?'1':'0'}" data-events="${esc(eventKinds)}" data-impact-side="${impactSide??''}" style="--battle-speed:${battleSpeed}"><header class="battle-header"><div><small data-live-round data-play-round="${fmt(lastRound?.round||round)}" data-next-round="${fmt(round)}">${preparing?'CHUẨN BỊ GIAO CHIẾN':'CHIẾN TRƯỜNG · HIỆP '+fmt(playingRound?(lastRound?.round||round):round)}</small><h2>${esc(node?.name||'Ngoại vực')}</h2></div>${!automatic&&queuedLeaders?'<div class="r3-leaders" role="group" aria-label="Đổi tướng"><small>Đổi tướng<br>Mất 1 lượt</small>'+queuedLeaders+'</div>':''}<div class="battle-header-tools">${automatic?'<div class="combat-turn-clock" data-turn-state="auto"><b data-g03-eta="'+esc(q.armyId)+'">'+formatDuration(Math.max(0,q.finishAt-now))+'</b><small>'+(preparing?'Chuẩn bị giao chiến':'Tự động · đang giao chiến')+'</small></div><button class="button ghost small" data-action="opsLeaveBattle">Quân lệnh</button><span>'+q.autoBattle.round+'/'+q.autoBattle.durations.length+' hiệp</span>'+(q.autoBattle.round<q.autoBattle.durations.length?'<button type="button" data-action="battleTakeControl" data-round="'+q.autoBattle.round+'" data-battle-id="'+esc(q.battleId)+'">Tự chỉ huy · H'+(q.autoBattle.round+1)+'</button>':'<b>Hiệp cuối</b>')+'':`<div class="combat-turn-clock" data-turn-clock data-turn-state="${playingRound?'playing':'loading'}" data-seconds="${round===1?30:20}" title="Hiệp đầu 30 giây, các hiệp sau 20 giây. Đồng hồ dừng khi giao chiến hoặc rời chiến trường."><b data-turn-seconds>${playingRound?'—':(round===1?30:20)+'s'}</b><small data-turn-caption>${playingRound?'Đang giao chiến':'Chuẩn bị ra lệnh'}</small><i aria-hidden="true"></i></div><button type="button" class="battle-speed-button combat-turn-mode" data-turn-mode aria-pressed="false" title="Bật tự động từng hiệp; tắt để tự ra lệnh ở hiệp kế tiếp">Thủ công</button><button class="button ghost small" data-action="opsLeaveBattle">Quân lệnh</button><span>${snapshot?.round||0}/${snapshot?.maxRounds||12} hiệp</span><button class="battle-speed-button" data-action="battleSpeed">${battleSpeed}× tốc độ</button>`}</div><div class="panel-title battle-round-title">${preparing?'Chuẩn bị':'Hiệp '+round}</div></header>${fidelityBattlefield({sides:[{...ownState,heroId:ownState?.heroId||heroData?.id,stacks:ownState?.stacks||ownStacks.map(([id,count])=>({id,count}))},{...enemyState,heroId:enemyState?.heroId||enemyData?.id,stacks:enemyState?.stacks||enemyStacks}],opening,playback:livePlayback,events:latestEvents,wall:lastRound?.wall??(q.battleInput?.siege?{...q.battleInput.siege,maxHp:q.battleInput.siege.hp}:null),effects:state.settings.effects&&!state.settings.reducedMotion,enemyLabel:node?.enemy?.commander||enemyHero||'Quân địch',targetKind:node?.isBoss?'Boss':node?.kind||'',targetName:node?.name||'',wallLevel:Number(node?.mobileWallLevel??node?.wallLevel),reserves:heroes.map(h=>({id:h.id,name:HEROES.find(x=>x.id===h.id)?.name||h.id}))})}<div class="battle-result-ribbon"><span class="battle-live-dot"></span><b>${automatic?(preparing?'Hai đội quân đã vào vị trí · chuẩn bị giao chiến':(lastRound?eventLine:'Đang giao chiến')):eventLine}</b><small>${automatic?'Chiến báo chỉ công bố sau hiệp cuối':commands.length?`Đã ghi ${commands.length} mệnh lệnh · trận sẽ quyết toán một lần khi kết thúc`:'Mệnh lệnh và kết quả được lưu cùng bản save'}</small>${nativeEventStrip}</div>${automatic?'':`<aside class="next-orders" aria-label="Chuẩn bị chiến thuật"><div class="r3-prep"><strong>Soạn lệnh · Hiệp ${round}</strong><small>Xác nhận khi hết hiệp</small></div><div class="r3-plan-row">${planButtons}</div><div class="r3-plan-loadout"><div>${queuedCards}</div><small data-plan-summary aria-live="polite"></small></div></aside><div class="battle-control-deck combat-order-deck" ${playingRound?'inert aria-busy="true"':'aria-busy="false"'} data-mp="${esc(currentCommander.mana??0)}" data-active-commander="${esc(activeId)}" data-artifact-sealed="${quotes.some(a=>a.reason===rejectionText('ROUND_SUPPRESSED'))?'1':'0'}" data-challenge="${challengeAvailable?'1':'0'}" data-exhausted="${currentCommander.vitality===0?'1':'0'}"><div class="battle-control-group battle-tactics"><label>CHIẾN THUẬT · HIỆP ${round}</label><div class="battle-choice-row">${stanceButtons}</div><div class="combat-switch-strip" hidden><div class="battle-choice-row">${switchButtons}</div></div><div class="battle-switch-feedback" data-stance-info aria-live="polite">Chọn chiến thuật hoặc để tướng tùy cơ</div></div><div class="battle-control-group battle-artifacts combat-artifact-deck"><div class="combat-artifact-heading"><label>PHÁP BẢO <small class="combat-deck-limit">Chọn tối đa 2</small></label><b>${esc(heroData?.name||'Chỉ huy')} · ${fmt(currentCommander.mana??0)} MP</b><div class="combat-mode-buttons"><button type="button" data-battle-choice="artifact-mode" data-value="auto">Tự chọn</button><button type="button" data-battle-choice="artifact-mode" data-value="none">Không dùng</button><button type="button" data-battle-choice="challenge" data-value="duel" ${challengeAvailable?'':'disabled'} title="${challengeAvailable?'Đấu pháp thay lượt pháp bảo':'Đã đấu pháp hoặc tướng kiệt sức'}">Đấu pháp</button></div></div>${artifactButtons}<div data-cast-summary aria-live="polite"></div></div><div class="battle-command-actions"><button class="battle-auto" data-action="battleAuto" title="Tự động quyết toán hết trận; xem lại từng diễn biến">${premiumIcon('auto')}<span>Đánh hết</span><small>Xem lại diễn biến</small></button>${q.route?.weightedEdges?`<button class="battle-auto" data-action="battleRetreat" data-round="${round}">Rút quân</button>`:""}<button class="battle-issue" data-action="battleCommand" data-round="${round}">Ra lệnh · Hiệp ${round}</button></div></div>`}</section>`;
}

function renderTerritoryManagement(state,uiState){
 const sites=territoryOwnedSites(state),pageSize=7;
 const query=nativePreview?String(uiState.nativeLandQuery||''):'',resource=nativePreview&&Object.hasOwn(RESOURCE_INFO,uiState.nativeLandResource)?uiState.nativeLandResource:'all';
 const matched=nativePreview?nativeLandFilter(sites,query,resource,n=>territoryView(state,n),id=>RESOURCE_INFO[id]?.name||id):sites;
 const page=Math.min(Math.max(0,uiState.mapLandPage||0),Math.max(0,Math.ceil(matched.length/pageSize)-1)),shown=matched.slice(page*pageSize,(page+1)*pageSize);
 const landSearch=nativePreview?nativeSearchForm('native-land-search',query,'Tìm tên, ID, tọa độ đất','<select class="input" name="resource" aria-label="Loại tài nguyên">'+[['all','Tất cả tài nguyên'],...Object.entries(RESOURCE_INFO).map(([id,row])=>[id,row.name])].map(([id,label])=>'<option value="'+esc(id)+'" '+(resource===id?'selected':'')+'>'+esc(label)+'</option>').join('')+'</select>')+'<small class="native-result-count">'+matched.length+'/'+sites.length+' địa điểm sở hữu</small>':'';
 const income={};let troops=0;for(const n of sites){const v=territoryView(state,n);income[v.resource]=(income[v.resource]||0)+v.production;troops+=Object.values(v.garrison).reduce((a,b)=>a+b,0);}
 const threat=state.world.territoryThreat,n=threat&&territorySite(threat.nodeId,state),log=state.world.territoryDefenseLog||[];
 const rows=shown.map(n=>{const v=territoryView(state,n),g=Object.values(v.garrison).reduce((a,b)=>a+b,0);return '<div class="map02-land-row lg16-land-row"><div><b>'+premiumIcon(RESOURCE_INFO[v.resource]?v.resource:'city')+esc(n.name)+'</b><small>Cấp '+v.level+' · '+n.mapCol+','+n.mapRow+'</small></div><div><b>'+fmt(v.production)+' '+esc(RESOURCE_INFO[v.resource]?.name||v.resource)+'/h</b><small>'+fmt(g)+' quân · '+fmt(v.supplyFood||0)+' lương</small></div><span data-connected="'+Boolean(v.connected)+'">'+(v.connected?'Đã nối':'Mất kết nối')+(v.shortageHours?' · Thiếu lương '+fmt(v.shortageHours)+'h':'')+'</span>'+button('mapLandFocus','Đến ô',false,'button small','data-node="'+esc(n.id)+'"')+'</div>';}).join('');
 return '<div class="map02-land-ledger"><div class="map02-land-summary"><b>'+territoryCount(state)+'/'+territoryCapacity(state)+' ô đất</b><b>'+state.cities.length+' thành trì</b><b>'+fmt(troops)+' quân đồn trú đất</b><span>'+esc(Object.values(income).some(v=>v>0)?costText(income):'0 tài nguyên')+'/h</span></div>'+landSearch+(n?'<div class="map02-alert-row"><b>'+factoryHud('contested','combat','factory-combat-hud')+'QUÂN ĐỊCH ĐANG TỚI '+esc(n.name)+'</b><span data-queue-time="'+threat.finishAt+'">'+formatDuration(Math.max(0,threat.finishAt-Date.now()))+'</span>'+button('mapLandFocus','Bố trí phòng thủ',false,'button small','data-node="'+esc(n.id)+'"')+'</div>':'<p class="map02-peace">Chưa phát hiện quân địch tiến công lãnh thổ.</p>')+'<div class="map02-land-rows">'+(rows||(nativePreview&&sites.length?'<div class="map02-ledger-empty"><b>Không có lãnh địa phù hợp bộ lọc</b></div>':'<div class="map02-ledger-empty"><b>Chưa có lãnh thổ ngoài thành</b><p>Chọn ô đất, trinh sát rồi xuất chinh để mở rộng địa phận.</p>'+button('mapLandBack','Trở về địa đồ',false,'button small')+'</div>'))+'</div><div class="map02-ledger-nav">'+button('mapLandPage','Trước',page===0,'button small','data-page="'+(page-1)+'"')+'<span>Trang '+(page+1)+' / '+Math.max(1,Math.ceil(matched.length/pageSize))+'</span>'+button('mapLandPage','Sau',(page+1)*pageSize>=matched.length,'button small','data-page="'+(page+1)+'"')+'</div><div class="map02-defense-log"><b>Phòng thủ gần đây</b>'+(!log.length?'<div>Chưa có trận phòng thủ.</div>':'')+log.slice(0,2).map(r=>'<div>'+esc(r.name)+' · '+(r.held?'Giữ đất':'Mất đất')+' · '+fmt(r.dead)+' tử trận / '+fmt(r.wounded)+' bị thương</div>').join('')+'</div></div>';
}

// P04–P06: only current receipts and existing legal commands, no new state.
function remainingAlliancePanel(state){
 const m=allianceReceiptView(state),recent=m.recent.map(r=>'<small>'+esc(r.id)+' · '+esc(r.from)+' → '+esc(r.to)+' · '+fmt(r.delivered)+' '+esc(r.resource||r.kind)+' đã giao</small>').join(' ');
 return panel('Sổ ngoại giao & tiếp tế','<div class="city-overview">'+nativeFact('Vàng góp có biên nhận',fmt(m.gold))+nativeFact('Công trạng ngoại giao',fmt(m.servicePoints))+nativeFact('Chuyến tiếp tế nội bộ đã giao',fmt(m.deliveredOrders))+'</div><small>Sổ tổng hợp cũ '+fmt(m.legacyAggregate)+' giữ nguyên; không quy đổi thành vàng. Tiếp tế nội bộ không phải viện trợ phe NPC.</small>'+(recent?'<div class="hint">'+recent+'</div>':'')+'<div class="field-row">'+questGo({kind:'event',event:'convoyDelivered'})+questGo({kind:'event',event:'allianceContributionSettled'})+'</div>');
}
function remainingEndgamePanel(state){
 const m=endgameReceiptView(state,unlockedChapter(state)),nodes=getEndgameBattles(),chapter=unlockedChapter(state),party=state.heroes.filter(h=>h.assigned&&h.combatVitality!==0).slice(0,deploymentCapacity(state)).map(h=>h.id);
 const action=(n,lock)=>{const q=g03Target(state,n.id),full=g03Orders(state).length>=g03Slots(state);return q?button('g03Select','Xem quân lệnh',false,'button small','data-army-id="'+esc(q.armyId)+'"'):button('pveMarch',lock?'Chưa thể đánh':full?'Hết đạo quân':'Xuất chinh',!!lock||full,'button small','data-node="'+esc(n.id)+'" title="'+esc(lock||(full?'Đã hết vị trí đạo quân':'Chuẩn bị đội hình'))+'"');};
 const roster=n=>{const current=n.buzhouFloor?pveAssaultProgress(state,n)?.formation:null,formation=current?.length?current:n.enemy.formation;return '<details class="ch17-enemy-details"><summary>Đội hình địch · '+formation.length+' nhóm</summary>'+formation.map(t=>{const u=PVE_TROOPS.find(x=>x.id===t.unitId)||TROOPS.find(x=>x.id===t.unitId),matched=TROOPS.find(x=>x.id===t.unitId||String(x.mobileSourceId)===String(t.unitId).replace(/^legacy-npc-(?:r5-)?/,'')),art=matched&&battleTroopMaster(matched);return '<div class="ch17-enemy-unit">'+(art?'<img src="'+esc(mapAssetUrl(art))+'" alt="">':premiumIcon('army'))+'<span>'+esc((t.commander&&t.heroLevel?t.commander+' · cấp '+t.heroLevel+' · ':'')+(u?.name||matched?.name||'Quân địch chưa rõ loại'))+'</span><b>'+fmt(t.count)+'</b></div>';}).join('')+'</details>';};
 const encounter=n=>{const displayName=String(n.name).replace(/^.+? Đại Trận\s*·\s*/,''),lock=pveDispatchLock(state,n,chapter),heads=n.enemy.formation.reduce((a,t)=>a+t.count,0),loot=g01LootPreview(state,n,party),won=!!state.world.pveWins?.[n.id],art=advancedBossArt(n.id)||premiumIcon('city','ch17-encounter-fallback');
 const reward=loot?'<details class="ch17-loot-tip"><summary>Chiến lợi phẩm · '+(loot.pendingFull?'Kho đầy':loot.alreadyToday?'Đã xét hôm nay':loot.remaining===0?'Hết lượt xét':'Cấp dự kiến '+fmt(loot.level))+'</summary><small>'+esc(loot.kind==='buzhou'?'Thưởng khi vượt cả cửa':(loot.first?'Lần đầu':'Đánh lại')+' · Tỷ trọng nhóm: '+loot.category[0]+'% trang bị · '+loot.category[1]+'% pháp bảo · '+loot.category[2]+'% nguyên liệu')+'</small><small>Không bảo đảm rơi đồ.</small></details>':'';
 return '<article class="ch17-encounter" data-ch17-node="'+esc(n.id)+'" data-ch17-ready="'+(!lock)+'"><header>'+art+'<div><b>'+esc(displayName)+'</b><small>Cấp '+fmt(n.r5Level??n.level)+' · '+fmt(heads)+' quân</small><span class="ch17-state">'+esc(lock|| (won?'Đã thắng · có thể đánh lại':'Có thể xuất chinh'))+'</span></div></header>'+action(n,lock)+roster(n)+reward+'</article>';};
 const bossGroups=new Map();for(const n of nodes.filter(n=>n.id.startsWith('advanced:'))){const group=n.name.split(' · ')[0];if(!bossGroups.has(group))bossGroups.set(group,[]);bossGroups.get(group).push(n);}
 const bosses=[...bossGroups].map(([name,rows],i)=>'<details class="ch17-region" data-ch17-region="'+i+'"'+(i===0?' open':'')+'><summary><b>'+esc(name)+'</b><small>'+rows.filter(n=>state.world.pveWins?.[n.id]).length+'/'+rows.length+' đã thắng</small></summary><div class="ch17-encounter-grid">'+rows.map(encounter).join('')+'</div></details>').join('');
 const doors=m.doors.map(f=>{const n=nodes.find(n=>n.id===f.id);if(!n)return '';const done=f.cleared?f.waves.length:f.waveIndex;return '<article class="ch17-door" data-ch17-door="'+f.floor+'"><header><b>Cửa '+f.floor+'</b><small>'+esc(f.cleared?'Đã vượt':f.lock||'Sẵn sàng')+'</small></header><progress max="'+Math.max(1,f.waves.length)+'" value="'+done+'"></progress><small>'+done+'/'+f.waves.length+' đợt</small><div class="ch17-wave-strip">'+f.waves.map((w,i)=>'<span data-done="'+(i<done)+'" title="Đợt '+w.wave+' · '+fmt(w.heads)+' quân">'+w.wave+'</span>').join('')+'</div>'+action(n,f.lock|| (f.cleared?'Đã vượt cửa':''))+roster(n)+'</article>';}).join('');
 const strong=nodes.filter(n=>n.id.startsWith('strongpoint:'));
 const endless=getEndlessBattles(state),endlessPanel='<h3 class="ch17-heading">Chinh phục vô hạn</h3><div class="ch17-endgame-summary">'+farmMetric('pve','Kỷ lục Đại trận',fmt(state.world.endlessProgress?.boss||0))+farmMetric('siege','Kỷ lục Bất Chu',fmt(state.world.endlessProgress?.buzhou||0))+'</div>'+(endless.length?'<div class="ch17-encounter-grid">'+endless.map(n=>'<div>'+encounter(n)+'<small>Quân lực NPC ×'+n.endlessScale.toFixed(1)+' · thêm '+fmt(n.endlessReward.qty)+ ' '+esc(ITEMS.find(i=>String(i.mobileSourceId)===n.endlessReward.sourceId)?.name||n.endlessReward.sourceId)+' khi vượt bậc</small></div>').join('')+'</div>':'<small>Vượt toàn bộ Đại trận hoặc cửa 5 Bất Chu Sơn để mở.</small>');
 return panel('Tuyến chinh phục','<div class="ch17-endgame-summary">'+farmMetric('pve','Boss đã thắng',m.bosses.filter(b=>b.cleared).length+'/'+m.bosses.length)+farmMetric('siege','Cửa đã vượt',m.doors.filter(f=>f.cleared).length+'/'+m.doors.length)+farmMetric('army','Đợt đã ghi nhận',m.recordedWaves+'/'+m.waveTotal)+'</div><h3 class="ch17-heading">Bất Chu Sơn</h3><div class="ch17-door-grid">'+doors+'</div><h3 class="ch17-heading">Đại trận · '+bossGroups.size+' khu</h3>'+bosses+endlessPanel+'<details class="ch17-region" data-ch17-strongpoints><summary><b>Cứ điểm NPC</b><small>'+strong.length+' địa điểm</small></summary><div class="ch17-encounter-grid">'+strong.map(encounter).join('')+'</div></details>','ch17-endgame');
}
function remainingFieldPanel(state,now){
 const f=fieldChoiceView(state,now);
 return '<div class="hint ux169-field-choice"><b>'+esc(f.name)+'</b> · '+fmt(f.remaining)+' lượt còn lại<div class="field-row">'+button('fieldEvent','A · Tuần tra: '+costText(f.cost),!f.ready,'button small')+questGo({kind:'event',event:'landScoutSettled'})+questGo({kind:'event',event:'convoyDelivered'})+'</div><small>'+esc(f.reason||'Thưởng theo báo giá hiện có: '+costText(f.reward))+'. Có thể bỏ qua, không mất phí hoặc lượt. Thám sát và vận tải là lệnh riêng, không thưởng kỳ ngộ mới.</small></div>';
}
function remainingTowerHint(state,now){
 const q=towerGuidance(state,now),dest=q.focus==='citadel'?{kind:'building',id:'citadel'}:q.focus==='growth'?{kind:'highestOwnedHeroLevel'}:q.focus==='formation'?{kind:'event',event:'squadAssigned'}:null;
 return '<div class="hint ux169-tower-status"><small>'+esc(q.reason||'Đã đủ điều kiện vào tháp theo trạng thái hiện tại')+' · '+fmt(q.used)+' trận hôm nay · còn '+fmt(q.remaining)+'/10 lượt</small>'+(dest?questGo(dest):'')+'</div>';
}

function renderSocietyPanel(state,uiState) {
  const node=WORLD_NODES.find(x=>x.id===uiState.nodeId);
  const guildLevel=state.world.guildLevel||0;
  const guildCost={gold:200*(guildLevel+1),timber:90*(guildLevel+1)};
  const guildReady=state.levels.embassy>0&&guildLevel<5&&isAffordable(state,guildCost);
  const alreadyTreatied=node&&state.world.treaties.includes(node.id);
  const diplomacyCost=node?120+node.chapter*40:0;
  const canTreaty=!!node&&node.kind==='Danh thành'&&!alreadyTreatied&&!state.world.captures.includes(node.id)&&state.levels.embassy>0&&state.resources.gold>=diplomacyCost;
  const towns=(state.cities||[]).filter(city=>city.isCapital||state.world.captures.includes(city.nodeId)).map(city=>'<div class="production-line"><span class="resource-glyph">'+(city.isCapital?'周':'城')+'</span><span>'+esc(city.name)+' · cấp '+city.level+'</span><b>'+(city.isCapital?'Kinh đô':'Thành phụ')+'</b></div>').join('');
  const x=state.gameplay.r4||{},troopOptions=Object.entries(state.army).filter(([,n])=>n>0).map(([id,n])=>'<option value="'+esc(id)+'">'+esc(TROOPS.find(t=>t.id===id)?.name||id)+' · '+fmt(n)+'</option>').join('');
  const outposts=state.cities.filter(c=>!c.isCapital&&state.world.captures.includes(c.nodeId)).map(c=>{const rows=x.garrisons?.[c.id]||{},n=Object.values(rows).reduce((a,b)=>a+b,0);const attr='data-city="'+esc(c.id)+'"';return '<article class="r4-garrison"><b>'+esc(c.name)+' · cấp '+c.level+'</b><small>Đồn trú '+fmt(n)+' / '+fmt(c.level*10000)+' · '+Object.entries(rows).map(([id,k])=>esc(TROOPS.find(t=>t.id===id)?.name||id)+' '+fmt(k)).join(', ')+'</small><select class="input" data-garrison-unit="'+esc(c.id)+'">'+troopOptions+'</select><input class="input" type="number" min="1" value="1" data-garrison-count="'+esc(c.id)+'">'+button('setGarrison','Đồn trú',!troopOptions||!!state.queues.march,'button small',attr)+button('recallGarrison','Thu quân',!n||!!state.queues.march,'button ghost small',attr)+'</article>';}).join('');
  const r4=panel('Quân tình & đồn trú','<p>Điểm cống hiến '+fmt(x.contribution||0)+' · chiến thắng hôm nay '+Math.max(0,state.stats.victories-(x.guildBase||0))+'</p>'+button('claimGuildMission','Nhận thưởng hỗ trợ NPC',!guildLevel||x.guildClaim||state.stats.victories<=(x.guildBase||0),'button small')+'<h4>Đồn trú thành phụ</h4>'+ (outposts||'<p>Chiếm danh thành để bố trí quân đồn trú.</p>'));
  // Presentation only: retain original quote formulas, gates and action IDs.
  const levelText=fmt(guildLevel)+'/5';
  const relationFee=guildLevel?'−'+fmt(guildLevel*.5)+'%':'0%';
  const relationBlocked=guildLevel>=5?'Đã đạt cấp tối đa':!state.levels.embassy?'Cần Bát Phương Quán cấp 1':!isAffordable(state,guildCost)?'Chưa đủ tài nguyên':'Có thể nâng quan hệ';
  const treatyState=alreadyTreatied?'Đã ký minh ước':canTreaty?'Có thể đề nghị':'Chưa đủ điều kiện';
  const treatyReason=alreadyTreatied?'Minh ước đang có hiệu lực.':!node||node.kind!=='Danh thành'?'Chọn danh thành NPC trên bản đồ.':state.world.captures.includes(node.id)?'Đây là thành đang sở hữu.':!state.levels.embassy?'Cần Bát Phương Quán cấp 1.':state.resources.gold<diplomacyCost?'Chưa đủ vàng.':'Có thể đề nghị minh ước.';
  const treatyPrice=node?.kind==='Danh thành'&&!alreadyTreatied&&!state.world.captures.includes(node.id)?'<div class="c05-court-quote"><small>Chi phí minh ước</small>'+city05Cost({gold:diplomacyCost})+'</div>':'';
  const seals='<div class="c05-studio-track"><span style="width:'+Math.max(0,Math.min(100,guildLevel*20))+'%"></span></div><div class="c05-studio-ticks" aria-hidden="true">'+Array.from({length:5},(_,i)=>'<i data-earned="'+(i<guildLevel)+'"></i>').join('')+'</div>';
  const courtShortcuts='<div class="c05-court-shortcuts"><div>'+premiumIcon('market')+button('view-market','Giao thương',false,'button small','title="Đổi tài nguyên nội bộ"')+'</div><div><span class="c05-studio-quest-icon" aria-hidden="true"></span>'+button('view-quests','Chính tuyến',false,'button ghost small')+'</div></div>';
  return '<section class="c05-society c05-court" data-studio-material="dark-ink"><section class="panel c05-diplomacy">'+
    '<header class="c05-court-banner"><div class="c05-court-landmark">'+city05Art('embassy',state.levels.embassy||1)+'</div><div class="c05-court-intro"><small>THIÊN HẠ · NGOẠI GIAO NPC</small><h2>Bát Phương Quán</h2><p>Quan hệ · Minh ước · Hỗ trợ</p><span class="c05-court-status" data-ready="'+(state.levels.embassy>0)+'">'+(state.levels.embassy>0?'Đã xây · Cấp '+fmt(state.levels.embassy):'Chưa xây')+'</span></div>'+courtShortcuts+'</header>'+
    '<div class="panel-body c05-court-body"><div class="c05-diplomacy-layout c05-court-main"><section class="c05-envoy c05-court-relations" aria-label="Quan hệ NPC"><div class="c05-court-title"><h3>Quan hệ NPC</h3><b>'+levelText+'</b></div><div class="c05-court-rating"><div><small>Giảm phí giao thương</small><strong>'+relationFee+'</strong></div><div class="c05-court-sealwrap"><small>Cấp quan hệ</small><div class="c05-court-seals" role="img" aria-label="Cấp '+levelText+'">'+seals+'</div></div></div><div class="c05-court-quote"><small>Chi phí nâng quan hệ</small>'+city05Cost(guildCost)+'</div><div class="c05-court-primary"><small class="c05-court-reason" title="'+esc(relationBlocked)+'">'+esc(relationBlocked)+'</small>'+button('guild',guildLevel>=5?'Đã tối đa':'Nâng cấp '+(guildLevel+1),!guildReady,'button small')+'</div><div class="c05-court-donation"><label for="guild-donate">Hỗ trợ vàng</label><input class="input" type="number" id="guild-donate" min="1" max="100000" value="100">'+button('guildDonate','Đóng góp',!guildLevel,'button small')+'</div></section>'+
    '<section class="c05-envoy c05-court-treaty" aria-label="Minh ước"><div class="c05-court-title"><h3>Minh ước</h3><span class="c05-court-status" data-ready="'+(!!canTreaty||!!alreadyTreatied)+'">'+treatyState+'</span></div><div class="c05-court-target">'+city05Art('citadel',1)+'<div><small>Danh thành mục tiêu</small><strong>'+esc(node?.name||'Chưa chọn')+'</strong><small>'+esc(treatyReason)+'</small></div></div>'+treatyPrice+'<div class="c05-court-treaty-action">'+button('diplomacy',alreadyTreatied?'Đã ký':'Đề nghị',!canTreaty||alreadyTreatied,'button small',node?'data-node="'+esc(node.id)+'"':'')+'</div></section></div>'+
    '<details class="c05-explanation c05-court-details"><summary>Thành đang sở hữu · '+fmt(state.cities.length)+'</summary><div class="production-list">'+towns+'</div></details></div></section><details class="c05-explanation c05-court-details"><summary>Quân tình và đồn trú</summary>'+r4+'</details><details class="c05-explanation c05-court-details"><summary>Quan hệ và hỗ trợ</summary>'+remainingAlliancePanel(state)+'</details></section>';
}

export function renderStartup() {
  document.querySelector('#realm-title').textContent = 'Tân chủ';
  document.querySelector('#fame-value').textContent = '0';
  document.querySelector('#resource-strip').innerHTML = '';
  document.querySelector('#primary-nav').innerHTML = '';
  const mobileNav=document.querySelector('#mobile-nav');if(mobileNav)mobileNav.innerHTML='';
  document.body.classList.add('startup-mode');
  document.querySelector('#offline-status').textContent = 'Thế giới đơn · dữ liệu lưu trên thiết bị';
  document.querySelector('#page-heading').innerHTML = '';
  document.querySelector('#scene').innerHTML = `<section class="game-login"><div class="game-login-card"><img src="./assets/crest.svg" alt="" class="login-crest"><h1>Đắc Kỷ Trụ Vương</h1><form data-form="new-game" class="startup-form"><label for="new-city-name">Tên thành trì</label><div class="login-fields"><input class="input" id="new-city-name" name="name" maxlength="22" value="Triều Ca" autocomplete="off"><button class="button" type="submit" data-native-tip="Tạo thành trì mới với tài sản khởi đầu theo quy định hiện hành.">Khai mở cơ đồ</button></div></form><label class="login-import" data-native-tip="Chọn tệp Save JSON đã xuất để tiếp tục tiến trình. Bản lưu sẽ được kiểm tra trước khi nhập."><span>Nhập bản lưu</span><input id="import-file" type="file" accept=".json,application/json" aria-label="Nhập bản lưu"></label><small>Chơi offline · Tự lưu</small></div></section>`;
}

function civicEffectText(q){const effect=q.hold||[q.populationDelta?'+'+fmt(q.populationDelta)+' dân':'',q.moraleDelta?'Dân tâm '+(q.moraleDelta>0?'+':'')+fmt(q.moraleDelta):'',q.gold?'+'+fmt(q.gold)+' vàng':''].filter(Boolean).join(' · '),cost=Object.entries(q.cost).map(([k,v])=>fmt(v)+' '+(RESOURCE_INFO[k]?.name||k)).join(' · ');return (effect||'Không tăng chỉ số khi đã tối đa')+(cost?' · '+cost:'');}
export function updateClock(state, now = Date.now()) {
 for(const el of document.querySelectorAll('[data-civic-action]')){const q=civicActionQuote(state,el.dataset.civicAction,now);if(q){el.disabled=!q.available;const reason=el.closest('[data-civic-card]')?.querySelector('[data-civic-reason]');if(reason)reason.textContent=q.reason;const effect=el.closest('[data-civic-card]')?.querySelector('[data-civic-effect]');if(effect)effect.textContent=civicEffectText(q);}}
  updateMarchHud(state,now);
  syncResourceValues(state);
  document.querySelectorAll('[data-gvs-craft-scope]').forEach(el=>{
    const scope=el.dataset.gvsCraftScope,job=scope==='capital'?state.d08Runtime?.blueprintCraft?.job:state.d08Runtime?.cityBlueprintCraft?.[scope]?.job;
    if(!job||String(job.startAt)!==el.dataset.gvsCraftStart||!Number.isSafeInteger(job.count)||job.count<1||job.count>3){el.hidden=true;return;}
    const a=gvsBlueprintState(state,job),bar=el.querySelector('progress'),label=el.querySelector('[data-gvs-craft-status]');
    el.dataset.held=String(a.held);
    if(bar&&bar.value!==a.pct)bar.value=a.pct;
    if(label&&label.textContent!==a.text)label.textContent=a.text;
  });
  const cityPop=document.querySelector('[data-city174-population]'),cityMorale=document.querySelector('[data-city174-morale]');
  if(cityPop){const value=fmt(Math.floor(state.population))+' / '+fmt(capitalPopulationCapacity(state));if(cityPop.textContent!==value)cityPop.textContent=value;}
  if(cityMorale){const value=Math.round(state.morale)+'%';if(cityMorale.textContent!==value)cityMorale.textContent=value;}
  document.querySelectorAll('.p01-build-progress[data-p01-start][data-p01-end]').forEach(el=>{
    const start=Number(el.dataset.p01Start),end=Number(el.dataset.p01End);
    const value=Math.max(0,Math.min(100,(now-start)/Math.max(1,end-start)*100)).toFixed(1)+'%';
    if(el.style.getPropertyValue('--p01-progress')!==value)el.style.setProperty('--p01-progress',value);
  });
  let byFinish;
  document.querySelectorAll('[data-queue-time]').forEach(el=>{
    const finishAt=Number(el.dataset.queueTime),remaining=finishAt-now;
    const label=remaining>0?formatDuration(remaining):'đang hoàn tất…';
    if(el.textContent!==label)el.textContent=label;
    const progress=el.closest('.queue-card')?.querySelector('[data-progress]');
    if(!progress)return;
    if(!byFinish){
      byFinish=new Map();
      for(const q of [state.queues.construction,...Object.values(state.queues.extraConstruction||{}),...allTrainingQueues(state),state.queues.research,...g03Orders(state)])if(q&&!byFinish.has(q.finishAt))byFinish.set(q.finishAt,q);
    }
    const q=byFinish.get(finishAt);
    if(q){
      const pct=Math.max(0,Math.min(100,(1-Math.max(0,remaining)/Math.max(1,q.finishAt-q.startAt))*100));
      const width=(Math.round(pct*10)/10)+'%';
      if(progress.style.width!==width)progress.style.width=width;
    }
  });
}

export function showToast(message, tone='normal', links=[]) {
  const stack=document.querySelector('#toast-stack');
  if(!stack)return;
  const toast=document.createElement('div');
  toast.className='toast '+tone;
  toast.textContent=message;
  if(tone==='warning'){toast.setAttribute('role','alert');toast.classList.add('gvs-warning-notice');}
  // Keep transient feedback readable without accumulating overlays over controls.
  // Replace stale passive feedback; do not let it accumulate over controls.
  for(const prior of stack.querySelectorAll('.toast:not([data-completion-notice])'))prior.remove();
  while(stack.children.length>=2)stack.firstElementChild.remove();
  if(links.length){
    toast.dataset.completionNotice='';
    toast.setAttribute('role','status');
    const actions=document.createElement('div');actions.style.cssText='display:flex;flex-wrap:wrap;gap:5px;margin-top:5px';
    for(const link of links){const b=document.createElement('button');b.type='button';b.className='button small';b.style.pointerEvents='auto';b.textContent=link.label;b.dataset.completionLink='';b.addEventListener('click',()=>{b.remove();for(const prior of stack.querySelectorAll('.toast:not([data-completion-notice])'))prior.remove();if(!actions.querySelector('[data-completion-link]'))toast.remove();link.onClick();});actions.append(b);}
    const close=document.createElement('button');close.type='button';close.className='button ghost small';close.style.pointerEvents='auto';close.textContent='×';close.setAttribute('aria-label','Đóng thông báo');close.dataset.completionDismiss='';close.addEventListener('click',()=>toast.remove());actions.append(close);
    toast.append(actions);
  }
  stack.append(toast);
  const expire=()=>{if(links.length&&(toast.matches(':hover')||toast.contains(document.activeElement)))setTimeout(expire,2000);else toast.remove();};
  setTimeout(expire,links.length?12000:4000);
  return toast;
}
// Existing art resolvers and toast stack: no fabricated portrait, grant or new modal.
export function showStudioReward(kind,id,label,detail){
 const itemKinds=['craft','craft-start','equip','trade'],hero=['recruit','recruit-shards'].includes(kind)?HEROES.find(x=>x.id===id):null,item=itemKinds.includes(kind)?ITEMS.find(x=>x.id===id):null;
 if((['recruit','recruit-shards'].includes(kind)&&!hero)||(itemKinds.includes(kind)&&!item))return null;
 const t=showToast('', 'normal');if(!t)return null;
 t.classList.add('gvs-reward-toast');t.dataset.studioReward=kind;t.setAttribute('role','status');
 const rankSeal=kind==='promotion'?ITEMS.find(item=>{const rule=itemUseRule(item);return rule?.kind==='officialSeal'&&Number(id)>=rule.minimumRank&&Number(id)<=rule.maximumRank;}):null;
 const art=hero?premiumHeroImage(hero,'avatar','gvs-reward-art',hero.name):item?itemArt(item,'gvs-reward-art'):rankSeal?itemArt(rankSeal,'gvs-reward-art'):premiumIcon(kind==='research'?'tech':kind==='promotion'?'scroll':'quests','gvs-reward-art');
 const headings={recruit:'TIÊN GIA PHỦ','recruit-shards':'MẢNH THẦN TIÊN',craft:'CHẾ TẠO HOÀN THÀNH','craft-start':'XƯỞNG CHẾ TẠO',equip:'TRANG BỊ',trade:'THƯƠNG HỘI',research:'THÁI HỌC VIỆN',milestone:'THÀNH TỰU',quest:'THIÊN MỆNH',promotion:'CHIẾU CHỈ SẮC PHONG'};
 t.innerHTML='<span class="gvs-reward-seal"><span class="gvs-reward-aura" aria-hidden="true"></span>'+art+'<span class="gvs-reward-sheen" aria-hidden="true"></span></span><span class="gvs-reward-copy"><small>'+esc(headings[kind]||'THÔNG BÁO')+'</small><b>'+esc(label)+'</b><span>'+esc(detail||'')+'</span></span>';
 return t;
}

function battleLedger(events){
 const rows=battleTimeline(events);
 if(!rows.length)return '';
 return '<details class="combat-event-ledger"><summary>Nhật ký '+rows.length+' diễn biến</summary><ol>'+rows.map(s=>'<li data-event-seq="'+esc(s.event.seq??s.index+1)+'">'+esc(battleEventDetail(s.event).replace(/· ([A-Z_]+)$/,(m,r)=>'· '+rejectionText(r)))+'</li>').join('')+'</ol></details>';
}
let replayGeneration=0;
export function showBattleReplay(report, effects, lastCommand=false) {
  const rounds=(report.rounds||[]).filter(round=>round.sides?.length===2);
  if(!rounds.length)return;
  const root=document.querySelector('#modal-root'),generation=String(++replayGeneration);let index=lastCommand?rounds.length-1:0,speed=1,firstDraw=true;
  const opener=document.activeElement;
  function draw(paused=false){
    const focus=document.activeElement?.closest('.replay-theater')?document.activeElement.getAttributeNames().find(n=>n.startsWith('data-replay-')):null;
    const playback={paused};
    const round=rounds[index];
    const previous=rounds[index-1];
    const consecutive=previous&&(!round.round||!previous.round||round.round===previous.round+1);
    const opening=round.initialSides?.length===2?round.initialSides:consecutive?previous.sides:!index&&(!round.round||round.round===1)?reportOpening(report,round):null;
    playback.summary=!opening;
    const events=[...new Set((round.events||[]).map(battleEventLabel).filter(Boolean))].slice(0,4).map(esc);
    const eventClass=[...new Set((round.events||[]).map(e=>e.type))].join(' ');
    // Stored report, never a second settlement. Only identify a boss when
    // the canonical encounter kind explicitly says Boss.
    const final=index===rounds.length-1&&typeof report.victory==='boolean';
    const result=final?(report.victory?(report.targetKind==='Boss'?'Đã đánh bại Boss':'Chiến thắng'):'Không thắng'):'';
    const entryClass=firstDraw&&effects?' gvs-replay-entry':'';firstDraw=false;
    root.innerHTML=`<section class="battle-theater replay-theater battle-screen-shell ${effects?'replay-effects':''}${entryClass}" role="dialog" aria-modal="true" aria-label="Xem lại chiến báo" data-replay-token="${generation}" data-replay-report="${esc(report.id)}" data-events="${esc(eventClass)}" style="--battle-speed:${speed}"><header class="battle-header"><div><small>PHÁT LẠI · ĐÃ KẾT THÚC</small><h2>${esc(report.target||'Chiến trường')}</h2></div><div class="battle-header-tools">${final?'<span class="gvs-replay-outcome" hidden data-victory="'+report.victory+'" tabindex="0" data-native-tip="Kết quả đã ghi trong chiến báo; xem lại không phát sinh thêm phần thưởng.">'+esc(result)+'</span>':''}<span data-replay-round="${index+1}">${factoryHud('round','auto','factory-combat-hud')}Hiệp ${index+1}/${rounds.length}</span><button class="battle-speed-button" data-replay-speed>${speed}× tốc độ</button></div></header>${fidelityBattlefield({sides:round.sides,opening:opening||round.sides,playback,events:opening?round.events||[]:[],wall:round.wall,effects,enemyLabel:report.target||'Quân địch',targetKind:report.targetKind||report.mode||'',targetName:report.target||'',wallLevel:Number((WORLD_NODES.find(n=>n.name===report.target)||{}).mobileWallLevel??(WORLD_NODES.find(n=>n.name===report.target)||{}).wallLevel)})}<div class="battle-result-ribbon"><span class="battle-live-dot"></span><b>${events.join(' · ')||'Hai đội hình giáp trận'}</b><small>${round.wall?`Thành lũy ${fmt(round.wall.hp)}/${fmt(round.wall.maxHp)}`:`Tổn thất ${fmt((round.incoming||[]).reduce((n,x)=>n+x,0))} quân`}</small>${battleLedger(round.events||[])}</div><div class="replay-controls"><input type="range" class="combat-scrub" min="0" max="${battlePlaybackMs(opening?round.events||[]:[])}" step="1" value="0" aria-label="Thời gian trong hiệp"><button class="button ghost" data-replay-close>Rời chiến báo</button><button class="button ghost" data-replay-back ${index===0?'disabled':''}>Hiệp trước</button><button class="button replay-play" data-replay-play>${paused?'Tiếp tục':'Tạm dừng'}</button><button class="button" data-replay-next ${index===rounds.length-1?'disabled':''}>Hiệp tiếp</button></div></section>`;
    const theater=root.querySelector('.replay-theater'),get=key=>theater.querySelector('[data-replay-'+key+']');
    const play=get('play'),scrub=theater.querySelector('.combat-scrub');
    const pause=value=>{
     playback.paused=value;
     theater.classList.toggle('combat-paused',value);
     play.textContent=playback.done?'Xem lại':value?'Tiếp tục':'Tạm dừng';
    };
    pause(paused);
    theater.onkeydown=e=>{
     if(e.key!=='Tab')return;
     const items=theater.querySelectorAll('button:enabled,input,summary,[tabindex="0"]:not([hidden])');
     const first=items[0],last=items[items.length-1];
     if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}
     if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}
    };
    playback.finish=()=>{
     if(!theater.isConnected)return;
     if(index<rounds.length-1){index++;draw();return;}
     pause(true);
    };
    scrub.oninput=()=>{playback.seek=Number(scrub.value);playback.done=false;pause(true);};
    get('close').onclick=()=>{root.replaceChildren();if(opener?.isConnected)opener.focus({preventScroll:true});};
    get('back').onclick=()=>{if(index>0){index--;draw(playback.paused);}};
    get('next').onclick=()=>{if(index<rounds.length-1){index++;draw(playback.paused);}};
    play.onclick=()=>{if(playback.done){index=0;draw();}else pause(!playback.paused);};
    get('speed').onclick=()=>{
     speed=speed===1?2:speed===2?4:1;
     theater.style.setProperty('--battle-speed',speed);
     get('speed').textContent=speed+'× tốc độ';
    };
    if(!entryClass)(focus&&theater.querySelector('['+focus+']:enabled')||play).focus({preventScroll:true});
  }
  draw();root.querySelector('[data-replay-close]')?.focus({preventScroll:true});
}
export function showDialog({ title:heading, message, confirm='Đồng ý', cancel='Đóng', onConfirm }) {
  if (nativePreview) return openNativeDialog({title:heading,message,confirm,cancel,onConfirm});
  const root = document.querySelector('#modal-root');
  root.innerHTML = `<div class="modal-card" role="dialog" aria-modal="true"><h2>${esc(heading)}</h2><p>${esc(message)}</p><div class="modal-actions"><button class="button ghost" data-dialog-cancel>${esc(cancel)}</button><button class="button" data-dialog-confirm>${esc(confirm)}</button></div></div>`;
  root.querySelector('[data-dialog-cancel]').addEventListener('click',()=>root.replaceChildren());
  root.querySelector('[data-dialog-confirm]').addEventListener('click',async()=>{root.replaceChildren(); await onConfirm?.();});
}

export function renderMap02Chunk(state,x,y,width,height,zoom,b=map02RenderBounds(x,y,width,height,zoom)){
 if(zoom<.4)return '';
 const key=map02TerrainKey(state,b);if(mapChunkCache.has(key)){const html=mapChunkCache.get(key);mapChunkCache.delete(key);mapChunkCache.set(key,html);return html;}
 const html=map02Terrain(MAP02_TILES,path=>esc(mapAssetUrl(path)),1,map02Layout(WORLD_NODES),(col,row)=>territoryAt(col,row,state),b);
 mapChunkCache.set(key,html);while(mapChunkCache.size>12)mapChunkCache.delete(mapChunkCache.keys().next().value);return html;
}
