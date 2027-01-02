import {heroV2Row} from './hero-v2-runtime.js';
import {recommendPotential,recommendationContext,potentialDirections} from './hero-potential-recommend.js';
import {heroPotentialPortrait,renderEquipmentSetBook,renderArtifactBook} from './ui.js';
import {effectiveRoot,potentialRate} from './hero-mechanics-v2.js';
import {farmBudget,farmConfig,farmResetQuote} from './auto-farm-policy.js';
import {cityReserve,cityStock,ownedCity} from './d06-city-services.js';
import {satelliteCapacity} from './d05-runtime.js';
import {storageCapacity} from './engine.js';
import {IMMORTAL_MOUNTAINS} from './catalog.js';
import {militaryPreview} from './world-command.js';
import {playHeroUiFx,clearHeroUiFx} from './hero-ui-fx.js';
import {equippedCopy} from './combat/artifact-copies.js';
import {heroUxIcon} from './hero-ux.js';
import {awaitingBattle,awaitingGarrison,renderOperations,updateOperationsBadge,primeBattleNotices,acknowledgeBattleNotices} from './operations-ui.js';
import {cityStudioCue,hudStudioReceipt,gs01Snapshot,gs01Delivered,gs01Publish,gs01Clear,studioAccent,studioNavigation,clearStudioAccents,studioResourceFlight,studioZoneAtmosphere,studioPanelOpen,studioHeroProgress,studioMapReveal,studioSummonReveal} from './visual-studio.js';
import {premiumHeroPortrait} from './premium-art.js';
import {gs01LootRow,showStudioReward} from './ui.js';
import {quoteHeroRefinement,quoteHeroCultivation} from './engine.js';
import {deploymentCapacity,potentialAvailable,BASE_ATTRIBUTES} from './hero-rules-d01.js';
import {leadership} from './source-v4.js';
import {heroPower} from './engine.js';
import {quoteDispatchTroops} from './engine.js';
import {openMilitaryCommand} from './world-command.js';
import {MIL_R7,freeTowerEntry,towerReadyHeroes,towerDefaultParty,towerTarget,militaryEnergy} from './mil-r7.js';
import {newFarmSession,recordFarmSession,farmTowerQuote,suggestFarmMountain,farmMountainRows,filterFarmMountains} from './farm-experience.js';
import {refreshFarmFloorQuote,refreshFarmDashboard,refreshSourceSpellQuote} from './ui.js';
import {heroCombatDetails,previewPracticeDuel,quotePotentialDraft,quoteHeroEvolution} from './engine.js';
import {g03Cell} from './g03-armies.js';
import {heroXpRoom} from './simulated-world.js';
import {itemUseRule} from './gameplay-p15.js';
import {officialRankName} from './official-rank.js';
import {formatDuration as g03FormatDuration} from './engine.js';
import {g03Orders,g03Ledger,g03Target,g03Slots,g03Station} from './g03-ledger.js';
import {renderMap02Chunk,map02RenderBounds,map02TerrainKey,syncMap02Markers} from './ui.js';
import {chooseBattleDeck,readBattleDeck} from './battle-command-ui.js';
import {d06ChunkBounds} from './d06-world.js';
import { constructionSpeedQuote, constructionCancelQuote, allConstructionQueues, allTrainingQueues, cityPlotRecord, cityPlotZone, cityInnerPage, cityPrimarySite, quoteTraining, quoteTrainingOrder, trainingAvailable, activeQuest, advance, createNewGame, doAction, newPlayerGuide, marchTroopCapacity, unlockedChapter } from './engine.js';
import { outerConstructionFamily, BUILDINGS, QUESTS, HEROES, WORLD_NODES, TROOPS, LEGACY_ELFLAND_LOCATIONS, ITEMS } from './catalog.js';
import {questDestination,guideQuestObjective} from './quest-navigation.js';
import {D07_TASKS} from './d07-runtime.js';
import {getMountainBattles,getEndgameBattles,pveLock,mountainQuestTarget} from './pve-campaign.js';
import {TERRITORY_HOME,territoryAt,territorySite,territoryFind,territoryView,validateTerritoryOrder,territoryShrines,questLandTarget} from './territory-r5.js';
import {MAP02_WORLD,MAP02_KIND_NAMES,map02Layout,map02PickCell,MAP02_TILES,map02NodeArt,map02CityArt} from './map02-renderer.js';
const map02Nodes=map02Layout(WORLD_NODES);
import { exportSave, checkpointGame, importSaveFile, loadGame, saveGame, archiveAndStartCampaign, campaignArchives } from './store.js';
import { initNativePreview, nativePreview, organizeNativeCity, resetPlayerNavigation, focusPlayerReport } from './native-runtime.js';
import { audioMix, marchPercent, marchPosition, constructionItemIcon, constructionResourceIcon, CITY_OUTER_IDS, NAV, cityConstructionPlan, cityManagementContent, refreshCityCommands, renderScreen, renderShell, renderStartup, refreshTradeQuote, refreshFoundationForecast, refreshFoundationGemImpact, refreshP03Labor, refreshP03Convoy, refreshEquipQuote, armyTrainingQuote, showBattleReplay, showDialog, showToast, updateClock } from './ui.js';

let game = null;
let activeView = 'city';
let dirty = false;
let busy = false;
let campaignSwitching = false;
const freshGrowthUi=()=>({hero:'assigned',mode:'repeat',floor:null,rotate:true,rest:true,hp:50,mp:30,running:false,cursor:0,nextAt:0,status:'',practiceOpen:false,pkA:'',pkB:'',session:newFarmSession()});
const freshMountainUi=()=>({running:false,status:'',nextAt:0,cursor:0,orders:{},deaths:0,baseline:0,panelOpen:false,draft:null});
const freshPlayerUi=()=>({fg:freshGrowthUi(),amd:freshMountainUi(),worldFocus:false,worldFocusTools:false,worldFocusNav:false,mapInspector:false,g03Origin:'capital',chapter:1,nodeId:'node-001',combatMode:'squad',opsOpen:false,opsTab:'all',battleSuppressed:false,cityOverview:false});
const uiState=freshPlayerUi();
const HUD_KEYS=['top','nav','heading','status','cityToolbar','cityCommands','cityQueue','cityTools','cityLabels','battleHeader','battleControls'];
const HUD_STORAGE=(nativePreview?'dacky-native-hud-v1:':'dacky-hud-v1:')+location.pathname.replace(/index\.html$/,'').replace(/offline\.html$/,'');
let hudPrefs=Object.fromEntries(HUD_KEYS.map(k=>[k,k!=='cityQueue'])),hudFocus=false,hudMenuOpen=false;
try{const saved=JSON.parse(localStorage.getItem(HUD_STORAGE)||'{}');for(const k of HUD_KEYS)if(typeof saved[k]==='boolean'&&(k!=='cityQueue'||saved.cityQueueNonBlocking===1))hudPrefs[k]=saved[k];}catch{}
function applyHud(){
  document.body.classList.toggle('hud-ready',Boolean(game));
  const focus=Boolean(game&&activeView==='world'&&uiState.worldFocus);
  document.body.classList.toggle('mil-world-focus',focus);
  document.body.classList.toggle('mil-world-tools',focus&&uiState.worldFocusTools);
  document.body.classList.toggle('mil-world-nav',focus&&uiState.worldFocusNav);
  document.body.classList.toggle('hud-focus',hudFocus);
  if (game) {
    document.body.classList.toggle('effects-off',!game.settings.effects);
    document.body.classList.toggle('reduce-motion',Boolean(game.settings.reducedMotion));
  }
  for(const k of HUD_KEYS)document.body.classList.toggle('hud-hide-'+k,hudFocus||!hudPrefs[k]);
  const panel=document.querySelector('#hud-menu'),trigger=document.querySelector('.hud-open');
  if(panel)panel.hidden=!hudMenuOpen;
  trigger?.setAttribute('aria-expanded',String(hudMenuOpen));
  document.querySelectorAll('[data-hud-key]').forEach(el=>el.setAttribute('aria-pressed',String(hudPrefs[el.dataset.hudKey]&&!hudFocus)));
  const focusButton=document.querySelector('.hud-focus-button');
  if(focusButton)focusButton.textContent=hudFocus?'Thoát toàn cảnh · F2':'Toàn cảnh · F2';
}
function setHud(action,key){
  if(action==='menu')hudMenuOpen=!hudMenuOpen;
  else if(action==='focus'){hudFocus=!hudFocus;hudMenuOpen=false;}
  else if(action==='reset'){for(const k of HUD_KEYS)hudPrefs[k]=k!=='cityQueue';hudFocus=false;hudMenuOpen=false;}
  else if(action==='toggle'&&HUD_KEYS.includes(key)){hudFocus=false;hudPrefs[key]=!hudPrefs[key];}
  try{localStorage.setItem(HUD_STORAGE,JSON.stringify({...hudPrefs,cityQueueNonBlocking:1}));}catch{}
  applyHud();
}

const validViews = new Set(NAV.map(x=>x[0]));
const fmtFileDate = () => new Date().toISOString().slice(0,10);
const soundAsset = path => globalThis.__DACKY_EMBEDDED_ASSETS__?.[path] || path;
let uiSound, battleMusic, marchSound, combatAudio;
let combatAudioBattle='',combatAudioSeen=new Set();
function unlockCombatAudio(){
 if(!game?.settings?.sound)return;
 try{const Context=globalThis.AudioContext||globalThis.webkitAudioContext;if(!Context)return;combatAudio ||= new Context();if(combatAudio.state==='suspended')combatAudio.resume().catch(()=>{});}catch{}
}
function playMarchSound(){
 if(!game?.settings?.sound||document.hidden)return;
 try{marchSound ||= new Audio(soundAsset('./assets/visual/assets/am-thanh/tieng/hanh-quan.mp3'));marchSound.volume=.24*audioMix.effects/100;marchSound.currentTime=0;marchSound.play().catch(()=>{});}catch{}
}
// One bounded bus, triggered at presentation contact for both theaters.
const activeVoices=new Set();
document.addEventListener('battle-impact',({target:field,detail:{kind,line,role}})=>{
  if(!audioMix.effects||!game?.settings?.sound||document.hidden||combatAudio?.state!=='running'||activeVoices.size>=4)return;
  const stage=field.closest('.battle-theater');
  const battle=stage.dataset.replayToken||String(game.queues?.march?.battleId||'');
  if(battle!==combatAudioBattle){combatAudioBattle=battle;combatAudioSeen.clear();}
  const key=field.dataset.timelineSeq||kind;
  if(combatAudioSeen.has(key))return;
  combatAudioSeen.add(key);
  const cue=kind==='victory'?[392,784,.32,'sine']:kind==='defeat'?[294,147,.30,'triangle']:['artifactCast','combatSkill','divineSkill','commanderDuel'].includes(kind)?[620,1120,.17,'sine']:
   ['wallHit','wallBreached'].includes(kind)?[110,32,.24,'triangle']:
   ['hpDamage','pursuit'].includes(kind)?line?[780,165,.085,'triangle']:role==='cavalry'?[122,38,.18,'triangle']:role==='shield'?[446,105,.105,'triangle']:[208,61,.12,'triangle']:
   ['gemBlock','battleGuard','artifactEvolutionGuard','absorbedRecovery'].includes(kind)?[440,720,.14,'sine']:null;
  if(!cue)return;
  try{const [from,to,duration,type]=cue,t=combatAudio.currentTime,o=combatAudio.createOscillator(),g=combatAudio.createGain();o.type=type;o.frequency.setValueAtTime(from,t);o.frequency.exponentialRampToValueAtTime(to,t+duration);g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(.065*audioMix.effects/100,t+.012);g.gain.exponentialRampToValueAtTime(.001,t+duration);o.connect(g).connect(combatAudio.destination);activeVoices.add(o);o.onended=()=>{activeVoices.delete(o);o.disconnect();g.disconnect();};o.start(t);o.stop(t+duration+.01);field.dataset.p06AudioCue=kind;}catch{}
});
function silenceCombat(){
 for(const o of activeVoices)o.stop();
 activeVoices.clear();
}
document.addEventListener('click',e=>{
 if(e.target.closest('[data-action=opsLeaveBattle],[data-replay-close],[data-replay-play],[data-replay-next],[data-replay-back]'))silenceCombat();
},true);


function setSaveStatus(text, saved=false) {
  const node = document.querySelector('#save-status');
  if (!node) return;
  if(node.textContent!==text)node.textContent=text;
  node.parentElement?.classList.toggle('is-saving', !saved);
}

document.addEventListener('input',({target})=>{
 const key=target.dataset?.audioMix;
 if(!Object.hasOwn(audioMix,key))return;
 audioMix[key]=target.valueAsNumber;
 target.nextElementSibling.textContent=target.value+'%';
 try{localStorage.setItem('dacky-volume-'+key,target.value);}catch{}
 if(key==='effects'){
  if(!audioMix.effects)silenceCombat();
  if(marchSound)marchSound.volume=.24*audioMix.effects/100;
  if(uiSound)uiSound.volume=.45*audioMix.effects/100;
 }
 syncBattleMusic();
});
function playChime() {
  if (!game?.settings?.sound) return;
  try {
    uiSound ||= new Audio(soundAsset('./assets/visual/assets/am-thanh/tieng/bam.mp3'));
    uiSound.currentTime = 0;
    uiSound.volume = .45*audioMix.effects/100;
    uiSound.play().catch(()=>{});
  } catch { /* Audio is optional and never blocks play. */ }
}

function syncBattleMusic() {
  const battle = Boolean(!document.hidden && game?.settings?.sound && awaitingBattle(game.queues?.march));
  try {
    if ((!game?.settings?.sound||document.hidden||battle)&&marchSound&&!marchSound.paused){marchSound.pause();marchSound.currentTime=0;}
    if ((!game?.settings?.sound||document.hidden)&&uiSound&&!uiSound.paused)uiSound.pause();
    if (battle) {
      battleMusic ||= new Audio(soundAsset('./assets/visual/assets/am-thanh/nhac/tran.mp3'));
      battleMusic.loop = true;
      battleMusic.volume = .18*audioMix.music/100;
      if (battleMusic.paused) battleMusic.play().catch(()=>{});
    } else if (battleMusic && !battleMusic.paused) {
      battleMusic.pause();
      battleMusic.currentTime = 0;
    }
  } catch { /* Mobile audio can remain locked until the next user gesture. */ }
}

async function persist(force=false) {
  if (campaignSwitching || !game || (!dirty && !force)) return false;
  if (!force && !game.settings.autosave) { setSaveStatus('Có thay đổi chưa lưu'); return false; }
  const snapshot=game;
  try {
    await saveGame(snapshot);
    // An older async write must not clear a newer dirty state.
    if(game===snapshot)dirty=false;
    lastSave=Date.now();
    setSaveStatus(dirty?'Có thay đổi chưa lưu':'Đã lưu cục bộ',!dirty);
    return true;
  }catch(error){
    if(error.fallbackSaved){
      setSaveStatus('Đã lưu bản dự phòng',true);
      showToast('IndexedDB chưa ghi được; đã lưu bản dự phòng.','warning');
      return true;
    }
    dirty=true;
    setSaveStatus('Chưa lưu được tiến trình');
    showToast('Không ghi được bản lưu. Hãy lưu lại hoặc xuất tệp Save.','warning');
    return false;
  }
}

function clearRecruitReceipts(){
 document.querySelectorAll('#toast-stack .gvs-reward-toast:is([data-studio-reward="recruit"],[data-studio-reward="recruit-shards"])').forEach(t=>t.remove());
}
function refreshHeroMilitaryVital(){
 if(activeView!=='heroes'||!game)return;
 const dossier=document.querySelector('.hero-dossier[data-p02-hero]'),meter=dossier?.querySelector('[data-vital="hl"]');
 if(!meter)return;
 const h=game.heroes.find(x=>x.id===dossier.dataset.p02Hero);if(!h)return;
 const value=militaryEnergy(h),track=meter.querySelector('[role="progressbar"]');
 if(!track||track.getAttribute('aria-valuenow')===String(value))return;
 track.setAttribute('aria-valuenow',String(value));meter.dataset.low=value<=MIL_R7.max/4?'1':'0';
 const text=meter.querySelector('.p5-vital-numbers>strong'),fill=track.firstElementChild;
 if(text)text.textContent=value+' / '+MIL_R7.max;if(fill)fill.style.width=(100*value/MIL_R7.max)+'%';
}
function setView(view, updateHash=true, intent=null) {
  if (!validViews.has(view)) return;
  if(view!=='heroes'&&activeView==='heroes')uiState.heroReturnArmy=false;
  uiState.opsOpen=false;if(awaitingBattle(game?.queues?.march))uiState.battleSuppressed=true;
  if(view==='heroes'&&(view!==activeView||intent==='recruit')){uiState.heroSupportOpen=intent==='recruit';if(intent==='recruit')uiState.heroPage=0;}
  const changed=activeView!==view;if(changed){uiState.bagDetailOpen=false;gs01Clear();clearStudioAccents();clearRecruitReceipts();}activeView = view;
  if(changed){const scene=document.querySelector('#scene');if(scene)scene.scrollTop=0;window.scrollTo(0,0);}
  if(view!=='world')uiState.mapManagement=null;
  document.body.classList.remove('startup-mode');
  if (updateHash) history.replaceState(null,'',`#${view}`);
  applyHud();
  renderScreen(game, activeView, uiState);
  renderOperations(game,uiState.opsOpen,uiState.opsTab);
  applyHud();if(activeView==='world')applyWorldCamera(document.querySelector('[data-world-map]'));
  if(changed){studioNavigation();if(view==='world')studioMapReveal();}
}

// Route to existing controls only. No purchase, claim, combat or construction on navigation.
function revealQuestControl(el){
 if(!el)return;
 for(let parent=el.parentElement;parent;parent=parent.parentElement){
   if(parent.tagName==='DETAILS')parent.open=true;
   if(parent.matches('.native-deck-page,.native-city-page')&&parent.hidden){
     document.querySelector('[aria-controls="'+CSS.escape(parent.id)+'"]')?.click();
   }
 }
 el.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});
 if(!el.disabled&&el.matches('button,input,select'))el.focus({preventScroll:true});
}
function questCityDrawer(tab){
 const drawer=document.querySelector('.city-management-drawer'),content=drawer?.querySelector('.city-drawer-content');
 if(!drawer||!content)return;
 drawer.open=true;uiState.cityManagementOpen=true;
 if(!content.childElementCount){content.innerHTML=cityManagementContent(game,Date.now());if(nativePreview)organizeNativeCity(drawer);}
 drawer.querySelector('#native-city-tab-'+CSS.escape(tab))?.click();
 return drawer;
}
// Completion links are view-only; identify real settled orders, never infer from toast text.
function completionSnapshot(s){
 const level=q=>{if(q.cityId){const c=s.cities.find(x=>x.id===q.cityId);return q.satellitePlot?c?.plots?.[q.satellitePlot]?.level||0:q.satelliteBuilding?c?.buildings?.[q.satelliteBuilding]||0:q.satelliteClinic?c?.clinicLevel||0:c?.level||0;}return q.plotId?cityPlotRecord(s,q.plotId)?.level||0:s.levels[q.buildingId]||0;};
 return {build:allConstructionQueues(s).map(({queue:q})=>({...q,before:level(q)})),train:[...allTrainingQueues(s).map(q=>({...q,cityId:'capital'})),...s.cities.filter(c=>!c.isCapital&&s.world.captures.includes(c.nodeId)).flatMap(c=>Object.values(c.trainingJobs||{}).map(q=>({...q,cityId:c.id})))],trained:s.stats.troopsTrained||0};
}
// Snapshot only actual active production jobs; never grant or mutate inventory.
// Presentation snapshots only, for the currently visible hero. Never infer EXP
// from a click, advance a level, or replay historical/offline gains.
function studioVisibleHero(s){
 if(activeView!=='heroes'||document.hidden||!s)return null;
 const id=document.querySelector('.hero01-studio .hero-dossier')?.dataset.p02Hero;
 const h=s.heroes.find(x=>x.id===id);
 return h?{id:h.id,level:Number(h.level),xp:Number(h.xp||0)}:null;
}
function studioVisibleHeroFeedback(before,s){
 if(!before||document.hidden||activeView!=='heroes')return;
 const h=s.heroes.find(x=>x.id===before.id);
 const card=document.querySelector('.hero01-studio .hero-dossier[data-p02-hero="'+CSS.escape(before.id)+'"]');
 if(!h||!card||!card.getClientRects().length)return;
 const level=Number(h.level),xp=Number(h.xp||0);
 if(level>before.level)studioHeroProgress(card,'Cấp '+before.level+' → '+level,true);
 else if(level===before.level&&xp>before.xp)studioHeroProgress(card,'+'+Math.round(xp-before.xp).toLocaleString('vi-VN')+' EXP',false,before.xp);
}

function studioBlueprintSnapshot(s){
 const jobs=[['capital',s.d08Runtime?.blueprintCraft?.job],...Object.entries(s.d08Runtime?.cityBlueprintCraft||{}).map(([id,c])=>[id,c.job])].filter(([,q])=>q&&Number.isSafeInteger(q.count)&&q.count>0);
 if(!jobs.length)return null;
 return {jobs:jobs.map(([id,q])=>[id,{...q}]),counts:Object.fromEntries(jobs.map(([,q])=>[q.itemId,s.items.filter(x=>x===q.itemId).length]))};
}
function studioBlueprintComplete(before,s,now){
 if(!before)return;
 const totals={};
 for(const [id,q] of before.jobs){
  const live=id==='capital'?s.d08Runtime?.blueprintCraft?.job:s.d08Runtime?.cityBlueprintCraft?.[id]?.job;
  if(live||q.finishAt>now||!ITEMS.some(x=>x.id===q.itemId&&String(x.mobileSourceId)==='4906'))continue;
  totals[q.itemId]=(totals[q.itemId]||0)+q.count;
 }
 for(const [id,n] of Object.entries(totals)){
  if(s.items.filter(x=>x===id).length-(before.counts[id]||0)<n)continue;
  const item=ITEMS.find(x=>x.id===id);
  const t=showStudioReward('craft',id,item.name,'×'+n+' · Đã nhận vào túi');studioAccent(t,'rare');
 }
}
function completedHudLinks(before){
 const after=completionSnapshot(game),links=[],account=game.profile.createdAt,name=game.profile.name;
 const route=fn=>()=>{if(game?.profile.createdAt===account&&game.profile.name===name&&!campaignSwitching)fn();};
 const satellite=(q,training=false)=>{
  setView('city');const drawer=questCityDrawer('satellites'),card=drawer?.querySelector('[data-satellite-city="'+CSS.escape(q.cityId)+'"]');
  if(!card)return;
  const target=training?card.querySelector('form[data-form="satelliteTrain"] select[name="troopId"]'):q.satelliteBuilding?card.querySelector('[data-action="upgradeSatelliteBuilding"][data-building="'+CSS.escape(q.satelliteBuilding)+'"]'+(q.satellitePlot?'[data-plot="'+CSS.escape(q.satellitePlot)+'"]':'')):card.querySelector('[data-action="'+(q.satelliteClinic?'upgradeSatelliteClinic':'upgradeCity')+'"]');
  if(training&&target)target.value=q.troopId;
  revealQuestControl(target||card);
 };
 for(const q of before.build){
  const c=q.cityId?game.cities.find(x=>x.id===q.cityId):null;
  const level=q.cityId?(q.satellitePlot?c?.plots?.[q.satellitePlot]?.level:q.satelliteBuilding?c?.buildings?.[q.satelliteBuilding]:q.satelliteClinic?c?.clinicLevel:c?.level):(q.plotId?cityPlotRecord(game,q.plotId)?.level:game.levels[q.buildingId]);
  if(!(level>q.before&&level===q.level))continue;
  const label=BUILDINGS.find(b=>b.id===(q.buildingId||q.satelliteBuilding))?.name||(q.satelliteClinic?'Hồi Xuân Đường':c?.name||'Công trình');
  links.push({label:label+' · cấp '+level,onClick:route(()=>{
   if(q.cityId)return satellite(q);
   const site=q.plotId||q.primarySite||cityPrimarySite(game,q.buildingId);
   uiState.cityZone=site?cityPlotZone(site)||'inner':CITY_OUTER_IDS.includes(outerConstructionFamily(q.buildingId))?'outer':'inner';
   uiState.cityInnerPage=site?cityInnerPage(site)||1:1;uiState.cityPlotId=site||null;uiState.cityBuildingId=site?null:q.buildingId;uiState.cityResetCamera=true;setView('city');
  })});
 }
 if(after.trained>before.trained)for(const q of before.train){
  if(q.finishAt>Date.now()||after.train.some(x=>x.cityId===q.cityId&&x.startAt===q.startAt&&x.finishAt===q.finishAt&&x.troopId===q.troopId))continue;
  const label=TROOPS.find(t=>t.id===q.troopId)?.name||'Quân sĩ';
  links.push({label:label+' × '+q.count,onClick:route(()=>{
   if(q.cityId!=='capital')return satellite(q,true);
   uiState.armyTab='roster';uiState.armyFamily='all';uiState.armyPage=0;uiState.armySelected=q.troopId;uiState.nativeArmyQuery=label;uiState.nativeArmyAvailability='all';setView('army');
  })});
 }
 if(links.length){showToast('Đã hoàn thành','normal',links);studioAccent(document.querySelector('#toast-stack [data-completion-notice]:last-child'),'rare');}
 return links.length;
}
function questSelectWorld(n){
 if(!n)return;
 uiState.mapCenterX=n.mapX;uiState.mapCenterY=n.mapY;uiState.mapZoom=1.05;
 if(n.territoryGenerated||n.capital||n.specialMountain)uiState.mapTile={col:n.mapCol,row:n.mapRow,x:n.mapX,y:n.mapY};
 else{uiState.nodeId=n.id;uiState.chapter=n.chapter;uiState.mapTile=null;}
 uiState.mapInspector=true;
}
function questLandCandidate(o,focus){
 if(o.nodeId){const n=territorySite(o.nodeId,game);if(n)return n;}
 const level=Math.max(1,Math.min(30,Math.floor(Number(o.minTargetLevel)||1))),chapter=unlockedChapter(game);
 const owned=Object.entries(game.world.territory||{}).filter(([,r])=>r.owned);
 if(focus==='garrison')return owned.map(([id])=>territorySite(id,game)).find(n=>n?.territoryGenerated)||null;
 if(focus==='named'){
   const candidates=map02Nodes.filter(n=>n.kind==='Danh thành'&&!game.world.captures.includes(n.id)).map(n=>territorySite(n.id,game)).filter(Boolean).sort((a,b)=>Number(a.chapter>chapter)-Number(b.chapter>chapter)||a.level-b.level);
   return candidates.find(n=>{try{validateTerritoryOrder(game,n.id,'capture',game.lastTickAt,chapter);return true}catch{return false}})||candidates[0]||null;
 }
 if(focus==='raid'||focus==='capture')return questLandTarget(game,{minLevel:level,mode:focus,chapter});
 // Bounded local scan, prefer correct level and a currently actionable land.
 // If all are locked, show a matching land with its real requirement instead.
 const c=TERRITORY_HOME.col,r=TERRITORY_HOME.row,targets=[];
 for(let dy=-12;dy<=12;dy++)for(let dx=-12;dx<=12;dx++){
   const n=territoryAt(c+dx,r+dy,game);
   if(!n?.territoryGenerated||n.kind!=='Dã địa'||n.level<level||game.world.territory?.[n.id]?.owned)continue;
   targets.push({n,d:Math.hypot(dx,dy)});
 }
 targets.sort((a,b)=>a.n.level-b.n.level||a.d-b.d);
 const suitable=targets.slice(0,32).find(({n})=>{try{
   if(focus==='scout')return !territoryView(game,n,game.lastTickAt).owned&&n.chapter<=chapter;
   validateTerritoryOrder(game,n.id,focus==='capture'?'capture':'raid',game.lastTickAt,chapter);return true;
 }catch{return false}});
 return suitable?.n||targets[0]?.n||null;
}
// Both entry paths share this read-only selection. Explicit confirmation
// remains upgrade/upgradePlot; no resource or queue mutation here.
function selectCityConstruction(id,mode='auto',requested=null){
 const plan=cityConstructionPlan(game,id,game.lastTickAt);if(!plan)return false;
 const entries=mode==='new'?plan.empty:mode==='existing'?plan.existing:[...plan.existing,...plan.pending,...plan.empty];
 const chosen=requested?entries.find(p=>p.id===requested):entries[0];
 if(requested&&!chosen){showToast('Vị trí không còn phù hợp. Hãy chọn lại ô đất.','warning');return false;}
 const site=chosen?.id||null,zone=plan.fixed?'inner':cityPlotZone(site)||plan.zone,page=site?cityInnerPage(site):1;
 uiState.cityZone=zone;uiState.cityInnerPage=page;uiState.cityPlotId=site;uiState.cityBuildingId=site?null:id;
 uiState.cityBuildTarget=id;uiState.cityDirectoryOpen=false;uiState.cityManagementOpen=false;uiState.cityResetCamera=true;
 return true;
}
function centerSelectedCityPlot(){
 const camera=document.querySelector('.art01-camera'),site=uiState.cityPlotId;
 const marker=Array.from(camera?.querySelectorAll('.city-building')||[]).find(el=>site?el.dataset.plot===site:el.dataset.building===uiState.cityBuildingId);
 if(camera&&marker){const a=camera.getBoundingClientRect(),b=marker.getBoundingClientRect();camera.scrollLeft+=b.left+b.width/2-a.left-a.width/2;camera.scrollTop+=b.top+b.height/2-a.top-a.height/2;}
}
function openQuestDestination(o){
 const route=questDestination(o);if(!game||!route)return;
 const {view,focus}=route;
 if(game.queues.march?.combatMode==='manual'&&game.queues.march?.arrivedAt&&game.queues.march?.phase!=='RETURNING'){
   showToast('Đang giao chiến. Hoàn thành trận trước khi chuyển nhiệm vụ.','warning');return;
 }
 let selector='',intent=null,mountainNode=null,worldTarget=null;
 if(view==='city'){
   uiState.cityDirectoryOpen=false;uiState.cityManagementOpen=false;
   if(focus==='building'||focus==='development'){
     const id=focus==='building'?o.id:'citadel';
     if(!BUILDINGS.some(b=>b.id===id))return;
     if(!selectCityConstruction(id))return;
     uiState.cityQuestBuilding={id,goal:Number(o.goal??o.need)||null};
     selector='.art01-inspector';
   }else{uiState.cityPlotId=null;uiState.cityBuildingId=null;}
 }else if(view==='heroes'){
   uiState.nativeRosterQuery='';uiState.nativeRosterAssignment='all';uiState.heroSupportOpen=false;
   if(focus==='recruit'){
     intent='recruit';uiState.heroRecruitQuery=o.heroId?HEROES.find(h=>h.id===o.heroId)?.name||'':'';uiState.heroRecruitDraft=uiState.heroRecruitQuery;uiState.heroRecruitQuality='all';uiState.heroRecruitProfession='all';uiState.heroRecruitRoot='all';uiState.heroRecruitPath='all';uiState.nativeRecruitStatus='all';uiState.heroPage=0;
   }else{
     const hero=game.heroes.find(h=>h.id===o.heroId)||(focus==='growth'?[...game.heroes].sort((a,b)=>b.level-a.level)[0]:game.heroes.find(h=>h.assigned)||game.heroes[0]);
     if(hero){uiState.selectedHeroId=hero.id;uiState.heroRosterPage=Math.floor(game.heroes.indexOf(hero)/(innerHeight<500?3:6));}
     uiState.heroTab=focus==='enhance'?'gear':focus;uiState.p02GrowthTab=focus==='growth'?'cultivation':'path';uiState.heroGearPage=0;uiState.heroTroopPage=0;
     if(focus==='enhance'&&hero){const i=Object.entries(hero.equipment||{}).filter(([,id])=>id).findIndex(([,id])=>id===o.itemId);if(i>=0)uiState.heroGearPage=i;}
     selector=focus==='enhance'?'[data-action="enhanceGear"]':'[data-live-hero-tab="'+CSS.escape(uiState.heroTab)+'"]';
   }
 }else if(view==='army'){
   const unit=TROOPS.find(t=>t.id===o.unitId||String(t.mobileSourceId)===String(o.unitId))||TROOPS.find(t=>t.mobileSourceId==='1000');
   uiState.armyTab='train';uiState.armyFamily='all';uiState.armyPage=0;uiState.armySelected=unit?.id||null;uiState.nativeArmyQuery=unit?.name||'';uiState.nativeArmyAvailability='all';uiState.armyCount=Math.max(1,Math.min(500,Number(o.goal??o.need??o.count)||20)-Math.min(Number(o.current)||0,499));uiState.armySite=o.siteId||'';
   selector='#train-count';
 }else if(view==='tech'){
   selector='[data-research-choice="'+CSS.escape(String(o.id))+'"]';
 }else if(view==='market'){
   if(o.cityId)uiState.tradeDraft={...uiState.tradeDraft,cityId:o.cityId,...(o.from&&o.to&&Number.isSafeInteger(o.amount)?{from:o.from,to:o.to,amount:o.amount}:{})};
   selector='form[data-form="trade"]';
 }else if(view==='pve'){
   uiState.g03Open=false;uiState.g03DispatchOpen=false;
   if(focus==='campaign')selector='.ending-progress [data-action="march"],.ending-banner';
   if(focus==='tower')selector='.p07-tower,.fg-dedicated-panel';
   if(focus==='buzhou')selector='.p07-buzhou,.ch17-door-grid';
   if(focus==='advanced'){
     const nodes=getEndgameBattles().filter(n=>n.id.startsWith('advanced:'));
     const n=nodes.find(n=>n.id==='advanced:'+o.bossId)||nodes.find(n=>!game.world.pveWins?.[n.id]&&!pveLock(game,n,unlockedChapter(game)))||nodes.find(n=>!game.world.pveWins?.[n.id])||nodes[0];
     selector=n?'[data-action="pveMarch"][data-node="'+CSS.escape(n.id)+'"]':'.p07-endgame';
   }
   if(focus==='mountain'){
     uiState.farmMountainFilter='all';uiState.mountainReadyOnly=false;
     const min=Math.max(1,Number(o.minTargetLevel)||1),chapter=unlockedChapter(game);
     const possible=LEGACY_ELFLAND_LOCATIONS.filter(l=>Number(l.FloorNum)>=min).sort((a,b)=>a.ElflandLevel-b.ElflandLevel);
     const route=mountainQuestTarget(game,min,chapter);
     if(route){mountainNode=route.node;uiState.elflandSourceID=route.locationId;if(route.prerequisite)showToast('Vượt tầng tiên quyết trước khi tới tầng '+min+'.');}
     if(!mountainNode&&possible.length){const location=possible[0];uiState.elflandSourceID=location.ElflandID;mountainNode=getMountainBattles(location.ElflandID).find(n=>Number(n.id.split(':')[2])>=min);}
     selector=mountainNode?'[data-action="pveMarch"][data-node="'+CSS.escape(mountainNode.id)+'"]':'#elfland-source-select';
   }
 }else if(view==='world'){
   uiState.mapManagement=['society','donation'].includes(focus)?'society':null;
   if(['scout','raid','capture','garrison','named'].includes(focus)){
     worldTarget=questLandCandidate(o,focus);questSelectWorld(worldTarget);
     if(!worldTarget){uiState.mapInspector=true;uiState.mapLandKind='flat';uiState.mapLandLevel=String(o.minTargetLevel||1);uiState.mapLandStatus=focus==='capture'?'capture':focus==='raid'?'raid':'all';showToast('Chưa tìm được mục tiêu đủ điều kiện gần thành; kiểm tra cấp thành, phạm vi và quân lệnh.','warning');}
     const action={scout:'territoryScout',raid:'territoryRaid',capture:'territoryCapture',garrison:'territoryGarrison',named:'territoryCapture'}[focus];
     selector=worldTarget?'[data-action="'+action+'"][data-node="'+CSS.escape(worldTarget.id)+'"]':'.map02-terrain-dock';
   }else if(focus==='dispatch'){const target=questLandCandidate(o,'raid');questSelectWorld(target);uiState.g03Open=false;uiState.g03DispatchOpen=false;selector=target?'[data-action="territoryRaid"][data-node="'+CSS.escape(target.id)+'"]':'.map02-terrain-dock';}
   else if(focus==='society')selector='[data-action="guild"]';
   else if(focus==='donation')selector='#guild-donate';
 }
 setView(view,true,intent);
 if(view==='heroes'&&focus==='recruit'&&!uiState.heroSupportOpen){uiState.heroSupportOpen=true;renderCurrent();}
 if(view==='city'&&focus==='convoy'){const drawer=questCityDrawer('satellites');revealQuestControl(drawer?.querySelector('[data-form="convoy"]')||drawer?.querySelector('#native-city-page-satellites'));return;}
 if(view==='city'&&['building','development'].includes(focus)){
   const camera=document.querySelector('.art01-camera'),site=uiState.cityPlotId||cityPrimarySite(game,uiState.cityBuildingId);
   const marker=Array.from(camera?.querySelectorAll('.city-building')||[]).find(el=>site?el.dataset.plot===site:el.dataset.building===uiState.cityBuildingId);
   if(camera&&marker){const a=camera.getBoundingClientRect(),b=marker.getBoundingClientRect();camera.scrollLeft+=b.left+b.width/2-a.left-a.width/2;camera.scrollTop+=b.top+b.height/2-a.top-a.height/2;}
 }
 if(view==='tech'){const choice=document.querySelector(selector);if(choice){revealQuestControl(choice);choice.click();selector='[data-p08-tech="'+CSS.escape(String(o.id))+'"]';}}
 if(selector)revealQuestControl(document.querySelector(selector));
 if(focus==='donation'&&Number.isSafeInteger(o.amount)&&o.amount>0){const el=document.querySelector('#guild-donate');if(el)el.value=String(o.amount);}
 if(view==='world'&&['scout','raid','capture','garrison','named'].includes(focus)&&!worldTarget)showToast('Chưa tìm thấy mục tiêu phù hợp gần thành. Dùng bộ lọc bản đồ để chọn.','warning');
}

function clearCitySelection(){
  uiState.cityBuildTarget=null;uiState.cityQuestBuilding=null;uiState.cityBuildingId=null;uiState.cityPlotId=null;uiState.cityDirectoryOpen=false;
}
function hasCitySelection(){return Boolean(uiState.cityBuildingId||uiState.cityPlotId||uiState.cityDirectoryOpen);}
function closeCitySelection(){
  const marker=document.querySelector('.art01-camera .city-building[aria-pressed="true"]');
  clearCitySelection();renderCitySelection();marker?.focus({preventScroll:true});
}
function closeCityManagement(){
  const drawer=document.querySelector('.city-management-drawer');
  if(drawer?.open)drawer.open=false;
  uiState.cityManagementOpen=false;
}
function renderCitySelection() {
  if (!refreshCityCommands(game, uiState)) renderCurrent();
}

// Preserve the player's focused draft across an unrelated world tick.
function captureFocusedDraft(){
 const el=document.activeElement,scene=document.querySelector('#scene');
 if(!el||!scene?.contains(el)||!el.matches('input:not([type="checkbox"]):not([type="radio"]):not([type="file"]):not([type="hidden"]):not([type="range"]):not([type="button"]):not([type="submit"]),textarea')||el.disabled||el.readOnly)return null;
 let selector=el.id?'#'+CSS.escape(el.id):'';
 const form=el.closest('form[data-form]');
 if(!selector&&el.name&&form)selector='form[data-form="'+CSS.escape(form.dataset.form)+'"] [name="'+CSS.escape(el.name)+'"]';
 if(!selector)for(const attr of ['data-source-troop','data-item-name','data-item-count','data-gear-level'])if(el.hasAttribute(attr)){selector='['+attr+'="'+CSS.escape(el.getAttribute(attr))+'"]';break;}
 if(!selector||scene.querySelectorAll(selector).length!==1)return null;
 return {selector,value:el.value,start:el.selectionStart,end:el.selectionEnd};
}
function restoreFocusedDraft(draft){
 if(!draft)return;
 const el=document.querySelector('#scene')?.querySelector(draft.selector);
 if(!el||el.disabled||el.readOnly||!el.getClientRects().length)return;
 el.value=draft.value;el.focus({preventScroll:true});
 if(draft.start!==null&&typeof el.setSelectionRange==='function')try{el.setSelectionRange(draft.start,draft.end);}catch{}
}

 // Combat turn clock: local foreground presentation state, never a combat formula or save field.
 // A timer belongs to one profile, battle, army and command index, not to a DOM render.
 const turnRecords=new Map(),turnModes=new Map();
 let turnVisible=null,turnTickAt=performance.now(),turnPersistAt=0;
 const turnBudget=round=>round===1?30000:20000;
 function turnContext(){
  const stage=document.querySelector('.manual-battle-panel');
  const q=game?.queues?.march;
  if(!stage||!q||q.combatMode!=='manual'||!awaitingBattle(q)||uiState.battleSuppressed||document.hidden||campaignSwitching||document.querySelector('.replay-theater'))return null;
  const round=(q.battleCommands?.length??0)+1;
  if(stage.dataset.turnRound!==String(round)||stage.dataset.turnBattle!==String(q.battleId))return null;
  const canvas=stage.querySelector('.r10-battle-canvas'),field=stage.querySelector('.p5-premium-field');
  const ready=stage.dataset.orderPlaying==='0'&&!stage.querySelector('.combat-order-deck')?.inert&&
   (canvas?.dataset.error||canvas?.dataset.ready==='1'&&field?.dataset.timelineStep==='-1');
  const battleKey=JSON.stringify([game.profile.createdAt,q.armyId,q.battleId]);
  const key=JSON.stringify([battleKey,round]);
  return {stage,q,round,battleKey,key,ready:Boolean(ready)};
 }
 function turnMode(c){
  if(!turnModes.has(c.battleKey)){
   let mode=false;try{mode=sessionStorage.getItem('dacky-turn-mode:'+c.battleKey)==='auto';}catch{}
   turnModes.set(c.battleKey,mode);
  }
  return turnModes.get(c.battleKey);
 }
 function turnRecord(c){
  if(!turnRecords.has(c.key)){
   let remaining=turnBudget(c.round);
   try{const stored=sessionStorage.getItem('dacky-turn-clock:'+c.key);if(stored!==null&&Number.isFinite(Number(stored)))remaining=Math.max(0,Math.min(remaining,Number(stored)));}catch{}
   turnRecords.set(c.key,{remaining,autoWait:1000,pending:false,failed:false});
  }
  return turnRecords.get(c.key);
 }
 function saveTurn(key,record){try{sessionStorage.setItem('dacky-turn-clock:'+key,String(Math.ceil(record.remaining)));}catch{}}
 function pauseTurnClock(){
  if(turnVisible){const r=turnRecords.get(turnVisible);if(r)saveTurn(turnVisible,r);}
  turnVisible=null;turnTickAt=performance.now();
 }
 function paintTurnClock(c,r,auto){
  const clock=c.stage.querySelector('[data-turn-clock]'),toggle=c.stage.querySelector('[data-turn-mode]');
  if(!clock||!toggle)return;
  const seconds=Math.ceil(r.remaining/1000),state=!c.ready?'playing':r.failed?'error':r.pending?'sending':auto?'auto':seconds===0?'expired':'ready';
  clock.dataset.turnState=state;clock.dataset.seconds=String(seconds);
  clock.querySelector('[data-turn-seconds]').textContent=!c.ready?'—':auto?'AUTO':seconds+'s';
  clock.querySelector('[data-turn-caption]').textContent=!c.ready?'Đang giao chiến':r.failed?'Không gửi được · ra lệnh lại':r.pending?'Đang ra lệnh':auto?'Tự ra lệnh từng hiệp':seconds===0?'Hết giờ · tùy cơ':'Thời gian ra lệnh';
  clock.style.setProperty('--turn-left',Math.max(0,r.remaining/turnBudget(c.round))*100+'%');
  toggle.textContent=auto?'Lấy lại quyền':'Bật tự động';
  toggle.setAttribute('aria-pressed',String(auto));
 }
 function tickTurnClock(){
  const now=performance.now(),c=turnContext();
  if(!c){pauseTurnClock();return;}
  const r=turnRecord(c),auto=turnMode(c),delta=turnVisible===c.key?Math.max(0,now-turnTickAt):0;
  turnTickAt=now;
  if(!c.ready){turnVisible=null;paintTurnClock(c,r,auto);return;}
  turnVisible=c.key;
  if(!busy&&!r.pending&&!r.failed){
   if(auto)r.autoWait=Math.max(0,r.autoWait-delta);
   else r.remaining=Math.max(0,r.remaining-delta);
  }
  if(now-turnPersistAt>=500){saveTurn(c.key,r);turnPersistAt=now;}
  if(!busy&&!r.pending&&!r.failed&&(auto?r.autoWait===0:r.remaining===0)){
   r.pending=true;saveTurn(c.key,r);paintTurnClock(c,r,auto);
   // No draft retreat/switch/challenge is implicitly confirmed. Auto policy selects legal casts.
   perform('battleCommand',{round:c.round,armyId:c.q.armyId,armyVersion:c.q.version,stance:'auto'}).then(ok=>{
    r.pending=false;if(!ok)r.failed=true; // stop retry loops; player can still issue a legal command.
   });
   return;
  }
  paintTurnClock(c,r,auto);
 }
 setInterval(tickTurnClock,100);
 document.addEventListener('visibilitychange',pauseTurnClock);
 window.addEventListener('pagehide',pauseTurnClock);

// Live input changes the next order only. Existing order/version checks handle submission.
function prepareOrder(c,choice){
 const r=turnRecord(c);
 if(busy||r.pending||!choice||choice.disabled||!uiState.battleDraft)return;
 if(turnMode(c)){
  turnModes.set(c.battleKey,false);
  try{sessionStorage.setItem('dacky-turn-mode:'+c.battleKey,'manual');}catch{}
  paintTurnClock(c,r,false);
 }
 chooseBattleDeck(c.stage,uiState.battleDraft,choice);
 const selected=uiState.battleDraft.stance;
 for(const el of c.stage.querySelectorAll('[data-next-stance]'))el.setAttribute('aria-pressed',String(el.dataset.nextStance===selected));
}
function orderKey(event){
 if(event.defaultPrevented||event.repeat||event.altKey||event.metaKey||event.ctrlKey||uiState.opsOpen||
    event.target.closest?.('input,select,textarea,[contenteditable],dialog')||document.querySelector('.r10-roster-details[open]'))return;
 const c=turnContext();if(!c)return;
 const key=event.key.toLowerCase(),slot='qwer'.indexOf(key);
 const choice=/^[1-5]$/.test(key)?c.stage.querySelectorAll('[data-battle-choice="stance"]')[Number(key)-1]:
    (c.ready||c.stage.dataset.orderPlaying==='1')&&slot>=0?c.stage.querySelectorAll('[data-battle-choice="artifact-card"]')[slot]:null;
 if(choice){event.preventDefault();prepareOrder(c,choice);return true;}
}
function openQuickViews(){
 if(!game||document.querySelector('dialog[open],.battle-theater,#modal-root:not(:empty)')||uiState.opsOpen)return;
 const dialog=document.createElement('dialog');
 dialog.id='quick-views';dialog.setAttribute('aria-label','Đi nhanh');
 const query=document.createElement('input');
 query.type='search';query.placeholder='Tìm màn hình hoặc chức năng…';query.setAttribute('aria-label','Tìm nhanh');
 const title=document.createElement('h2');title.textContent='Đi nhanh';
 const close=document.createElement('button');close.textContent='Đóng · Esc';close.onclick=()=>dialog.close();
 const list=document.createElement('div');
 const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('đ','d');
 for(const [id,,label,description] of NAV){
  const button=document.createElement('button'),copy=document.createElement('span'),name=document.createElement('b'),hint=document.createElement('small');
  const art=document.querySelector('#primary-nav [data-view="'+id+'"] .nav-art')?.cloneNode(true);
  if(art)button.append(art);
  name.textContent=label;hint.textContent=description;copy.append(name,hint);button.append(copy);
  button.dataset.search=norm(label+' '+description);button.setAttribute('aria-current',id===activeView?'page':'false');
  button.onclick=()=>{dialog.close();document.querySelector('#primary-nav [data-view="'+id+'"]')?.click();};
  list.append(button);
 }
 const empty=document.createElement('p');empty.textContent='Không tìm thấy màn hình.';empty.hidden=true;
 query.oninput=()=>{for(const btn of list.children)btn.hidden=!btn.dataset.search.includes(norm(query.value.trim()));empty.hidden=Boolean(list.querySelector('button:not([hidden])'));};
 query.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();list.querySelector('button:not([hidden])')?.click();}};
 dialog.append(close,title,query,list,empty);document.body.append(dialog);
 dialog.addEventListener('close',()=>dialog.remove(),{once:true});dialog.showModal();query.focus();
}

function renderCurrent(preserveDraft=false) {
  const draft=preserveDraft?captureFocusedDraft():null;
  clearHeroUiFx();
  if (game) { applyHud();renderScreen(game, activeView, uiState);renderOperations(game,uiState.opsOpen,uiState.opsTab);applyHud();if(activeView==='world')applyWorldCamera(document.querySelector('[data-world-map]'));syncBattleMusic(); }
  else {renderStartup();applyHud();}
  updateFarmStop();restoreFocusedDraft(draft);if(game)refreshSourceSpellQuote(game);
}

function markChanged(message) {
  dirty = true;
  if (message) showToast(message);
  playChime();
  renderCurrent();
  persist().catch(()=>{});
}

// Visual-only feedback tied to successful real actions/settled construction.
function p01p02Cue(target,text,tone='gold'){
  if(!target||!target.isConnected)return;
  target.querySelector(':scope > .p01p02-action-cue')?.remove();
  const cue=document.createElement('span');cue.className='p01p02-action-cue';cue.dataset.tone=tone;cue.textContent=text;cue.setAttribute('aria-hidden','true');
  // One transient ring and six CSS sparks. No canvas, filter loop, or timer per particle.
  const fx=document.createElement('span');fx.className='p01p02-action-fx';fx.dataset.tone=tone;fx.setAttribute('aria-hidden','true');
  for(let i=0;i<6;i++){const spark=document.createElement('i');spark.style.setProperty('--spark-angle',(i*60)+'deg');fx.append(spark);}
  target.querySelector(':scope > .p01p02-action-fx')?.remove();
  target.append(fx,cue);setTimeout(()=>{cue.remove();fx.remove();},2100);
}
function p01PlotCue(plotId,buildingId,text,tone){
  if(activeView!=='city')return;
  const target=plotId?document.querySelector('.city-building[data-plot="'+CSS.escape(plotId)+'"]'):document.querySelector('.city-building[data-building="'+CSS.escape(buildingId||'')+'"]');
  p01p02Cue(target,text,tone);
  cityStudioCue(target,tone);
}
function p02HeroCue(heroId,text,tone='jade'){
  if(activeView!=='heroes'||!heroId)return;
  const dossier=document.querySelector('.hero-dossier[data-p02-hero="'+CSS.escape(heroId)+'"]');
  const card=dossier?.querySelector('.p4-hero-portrait')||dossier?.querySelector('.hero-title-row');
  p01p02Cue(card,text,tone);
}
// Actual action receipt, never optimistic success. Scoped to hero screen.
const h01GearActions=new Set(['enhanceGear','starUpGear','socketGearGem','removeGearGem']);
function h01GearSnapshot(action,data){
 if(!h01GearActions.has(action)||!data.heroId||!data.itemId)return null;
 const hero=game.heroes.find(h=>h.id===data.heroId),up=hero?.gearEnhancements?.[data.itemId];
 return {rank:Number(up?.rank||0),stars:Number(up?.stars||0),gems:[...(up?.gems||[])]};
}
function h01GearCue(action,data,before,after){
 if(activeView!=='heroes'||!before||!after)return;
 const target=document.querySelector('.hero01-studio .hero-dossier[data-p02-hero="'+CSS.escape(data.heroId)+'"] .native-forge-item[data-item-id="'+CSS.escape(data.itemId)+'"]');
 if(!target)return;
 const changed=action==='starUpGear'?after.stars>before.stars:action==='enhanceGear'?after.rank>before.rank:JSON.stringify(after.gems)!==JSON.stringify(before.gems);
 const label=action==='starUpGear'?'Tăng sao':action==='enhanceGear'?'Cường hóa':action==='socketGearGem'?'Khảm ngọc':'Tháo ngọc';
 const from=action==='starUpGear'?before.stars:action==='enhanceGear'?before.rank:before.gems.length;
 const to=action==='starUpGear'?after.stars:action==='enhanceGear'?after.rank:after.gems.length;
 const suffix=action==='starUpGear'?' ★':action==='enhanceGear'?'':' ngọc';
 const prefix=action==='enhanceGear'?'+':'';
 target.querySelector(':scope > .h01-forge-cue')?.remove();
 const cue=document.createElement('div');cue.className='h01-forge-cue';cue.dataset.result=changed?'success':'unchanged';cue.dataset.action=action;cue.dataset.from=String(from);cue.dataset.to=String(to);cue.setAttribute('aria-hidden','true');
 const message=changed?(action==='socketGearGem'&&from===to?'Đã thay ngọc':label+' · '+prefix+from+' → '+prefix+to+suffix):(label+' · giữ '+prefix+to+suffix);
 cue.removeAttribute('aria-hidden');cue.setAttribute('role','status');cue.setAttribute('aria-live','polite');
 const result=document.createElement('span');result.className='h01-ux-forge-result';result.append(heroUxIcon(changed?(action==='starUpGear'?'star':action==='enhanceGear'?'level':'gem'):'alert'),document.createTextNode(message));cue.append(result);
 target.append(cue);playHeroUiFx(target.querySelector('img')||target,action,changed);if(changed)studioAccent(target,'rare');setTimeout(()=>cue.remove(),2350);
}
// Actual persisted progression signal; never infer success from clicking a button.
function h01ActionSnapshot(action,data){
 const h=game.heroes.find(x=>x.id===data.heroId);if(!h)return null;
 const last=game.d08Runtime?.heroProgressionR2?.last?.[h.id],room=game.d08Runtime?.heroProgressionR2?.rooms?.[h.id];
 return {hero:h.id,level:h.level,xp:h.xp,talent:h.talentRank||1,ascension:Number(h.ascensionCount||0),rebirths:h.rebirths||0,divine:h.divineLevel||0,deified:!!h.deified,skill:h.combatSkills?.[data.skill]?.level||0,advanced:!!h.combatSkills?.[data.skill]?.advanced,points:h.combatSkillPoints||0,title:h.sourceTitle?.id||'',matrix:h.activeMatrix||'',matrices:[...(h.matrices||[])],potential:Number(h.potential?.[data.stat]||0),allocated:Object.values(h.potential||{}).reduce((n,v)=>n+Number(v||0),0),root:heroV2Row(h)?effectiveRoot(heroV2Row(h),h):null,giftPoints:(h.mobilePotentialBonuses||[]).reduce((n,v)=>n+Number(v.points||0),0),artifactTier:action==='evolveArtifact'?Number(equippedCopy(game,h,data.itemId)?.tier||0):0,troops:Number(h.sourceSquad?.[data.troopId]||0),last:last?{...last}:null,room:room?{...room}:null};
}
function h01ActionFeedback(action,data,before,after){
 if(activeView!=='heroes'||!before||!after)return;
 let icon='',text='',ok=true,fxAction=action;
 if(['learnCombatSkill','upgradeCombatSkill'].includes(action)&&after.skill>before.skill){icon='level';text=(data.skill||'Chiến Kỹ')+' · '+before.skill+' → '+after.skill+' · −'+(before.points-after.points)+' điểm'}
 else if(action==='advanceCombatSkill'&&after.advanced&&!before.advanced){icon='star';text=(data.skill||'Chiến Kỹ')+' · Nâng cao'}
 else if(action==='upgradeTalent'&&after.talent>before.talent){icon='star';text='Thiên phú '+before.talent+' → '+after.talent}
 else if(action==='allocatePotential'&&after.allocated>before.allocated){icon='level';text='Tiềm năng +'+(after.allocated-before.allocated)}
 else if(action==='ascendHero'&&after.ascension>before.ascension){icon='level';text='Phi thăng '+before.ascension+' → '+after.ascension+' · Cấp '+after.level}
 else if(action==='evolveArtifact'&&after.artifactTier>before.artifactTier){icon='gem';text='Pháp bảo · Bậc '+before.artifactTier+' → '+after.artifactTier}
 else if(action==='deifyHero'&&after.deified&&!before.deified){icon='star';text='Phong thần'}
 else if(action==='rebirthHero'&&after.rebirths>before.rebirths){icon='path';text='Chuyển sinh '+before.rebirths+' → '+after.rebirths+(after.root>before.root?' · Căn cốt +'+(after.root-before.root):'')}
 else if(action==='trainDivine'&&after.divine>before.divine){icon='fire';text='Thần thông '+before.divine+' → '+after.divine}
 else if(action==='refineHero'&&after.last?.kind==='refinement'&&after.last.serial!==before.last?.serial){ok=!!after.last.success;icon=ok?'potion':'alert';text=ok?'Căn cốt +'+after.last.gained:'Thất bại · Căn cốt '+after.last.rootAfter}
 else if(action==='startCultivation'&&after.room&&!before.room){icon='clock';text='Tu luyện · '+Math.round((after.room.finishAt-after.room.startAt)/3600000)+' giờ'}
 else if(['cancelCultivation','finishCultivation'].includes(action)&&after.last?.kind==='cultivation'&&after.last.serial!==before.last?.serial){icon='clock';text='+'+after.last.xp.toLocaleString('vi-VN')+' EXP'}
 else if(action==='claimHeroTitle'&&after.title&&after.title!==before.title){icon='medal';text='Đã nhận danh hiệu'}
 else if(action==='useItem'&&after.matrices.includes(data.itemId)&&!before.matrices.includes(data.itemId)){fxAction='useMatrix';icon='matrix';text='Đã mở ma trận'}
 else if(action==='useItem'&&after.root>before.root){fxAction='heroRootGift';icon='potion';text='Căn cốt '+before.root+' → '+after.root}
 else if(action==='useItem'&&after.giftPoints>before.giftPoints){fxAction='heroRootGift';icon='star';text='Tiềm năng +'+(after.giftPoints-before.giftPoints)}
 else if(action==='useItem'&&(after.level<before.level||after.allocated<before.allocated)){fxAction='heroReset';icon='path';text=after.level<before.level?'Hoàn nguyên · Cấp '+before.level+' → '+after.level:'Đã trả '+(before.allocated-after.allocated)+' điểm'}
 else if(action==='reinvestHeroXp'&&after.level>before.level){fxAction='reinvestHeroXp';icon='level';text='Cấp '+before.level+' → '+after.level+' · dùng EXP tích lũy'}
 else if(action==='switchMatrix'&&after.matrix&&after.matrix!==before.matrix){icon='matrix';text='Ma trận đã kích hoạt'}
 else if(action==='setSourceTroops'&&after.troops!==before.troops){icon='army';text=before.troops.toLocaleString('vi-VN')+' → '+after.troops.toLocaleString('vi-VN')}
 if(!text)return;
 const card=document.querySelector('.hero01-studio .hero-dossier[data-p02-hero="'+CSS.escape(after.hero)+'"]');
 const growthReceipt=['allocatePotential','upgradeTalent','heroReset','reinvestHeroXp','heroRootGift'].includes(fxAction);const anchor=(growthReceipt?card?.querySelector('.g08-growth-feedback'):null)||card?.querySelector('.hero-title-row');if(!anchor)return;
 anchor.querySelector('.h01-ux-event')?.remove();const cue=document.createElement('div');cue.className='h01-ux-event';cue.dataset.result=ok?'success':'failure';cue.dataset.h01Action=fxAction;cue.setAttribute('role','status');cue.append(heroUxIcon(icon),document.createTextNode(text));anchor.append(cue);
 const attr=(key,v)=>'['+key+'="'+CSS.escape(String(v??''))+'"]';
 let focus=null;
 if(['learnCombatSkill','upgradeCombatSkill','advanceCombatSkill'].includes(action))focus=card.querySelector('.h01-skill-card'+attr('data-h01-skill',data.skill)+':not([hidden]) .h01-skill-icon');
 else if(action==='refineHero')focus=card.querySelector('[data-r2-refine] .commercial-refinement-scene')||card.querySelector('[data-action="refineHero"]'+attr('data-source-id',data.sourceId))?.closest('.target-card')?.querySelector('.h01-ga-alchemy-stand,.h01-ux-refine-head');
 else if(['startCultivation','finishCultivation','cancelCultivation'].includes(action))focus=card.querySelector('[data-r2-room] .commercial-cultivation-scene')||card.querySelector('[data-r2-room] .h01-room-visual')||card.querySelector('[data-r2-room] .h01-ux-time-ring');
 else if(['ascendHero','deifyHero','rebirthHero','trainDivine'].includes(action))focus=card.querySelector('.g08-command-portrait')||card.querySelector('[data-action="'+action+'"]')?.closest('.native-growth-card')?.querySelector('.h01-ux-stage-emblem');
 else if(fxAction==='useMatrix'||action==='switchMatrix')focus=card.querySelector('.live-matrix-card'+attr('data-item-id',data.itemId)+':not([hidden]) .h01-ga-matrix-seal');
 else if(action==='evolveArtifact')focus=card.querySelector('.v4-artifact-dock article'+attr('data-item-id',data.itemId)+' img');
 else if(action==='claimHeroTitle')focus=card.querySelector('.hero-title-grid article:not([hidden]) .h01-ga-title-crest');
 else if(action==='setSourceTroops')focus=card.querySelector('[data-source-troop]'+attr('data-source-troop',after.hero+':'+data.troopId))?.closest('.v4-troop-row')?.querySelector('.v4-troop-art');
 else if(action==='allocatePotential'){const selected=Object.entries(data.draft||{[data.stat]:1}).filter(([,n])=>Number(n)>0).sort((a,b)=>b[1]-a[1]);for(const [stat,amount] of selected){const tile=card.querySelector('[data-p02-allocated]'+attr('data-p02-allocated',stat))?.closest('.p02-potential-stat');if(tile){tile.dataset.g08Gain='+'+Number(amount).toLocaleString('vi-VN');tile.classList.add('g08-attribute-received');setTimeout(()=>{tile.classList.remove('g08-attribute-received');delete tile.dataset.g08Gain},1400);}}focus=card.querySelector('.g08-command-portrait')||card.querySelector('[data-p02-allocated]'+attr('data-p02-allocated',selected[0]?.[0]||data.stat))?.closest('.p02-potential-stat');}else if(action==='upgradeTalent')focus=card.querySelector('.g08-command-portrait')||card.querySelector('.h01-talent-brief h4');
 else if(fxAction==='heroRootGift'||fxAction==='heroReset')focus=card.querySelector('[data-potential-item]'+attr('data-potential-item',data.itemId))?.closest('.h01-potential-item')?.querySelector('img');
 else if(fxAction==='reinvestHeroXp')focus=card.querySelector('.g08-command-portrait')||card.querySelector('.hero-affinity progress')||card.querySelector('.hero-affinity-head');
 // Offscreen targets use the actual dossier header; never float in an unrelated screen.
 const r=focus?.getBoundingClientRect();if(!r||r.bottom<=0||r.top>=innerHeight||r.width===0||r.height===0){focus=action==='refineHero'?card.querySelector('[data-action="refineHero"]'+attr('data-source-id',data.sourceId))?.closest('.target-card')?.querySelector('.h01-ga-alchemy-stand,.h01-ux-refine-head'):['startCultivation','finishCultivation','cancelCultivation'].includes(action)?card.querySelector('[data-r2-room] .h01-room-visual,[data-r2-room] .h01-ux-time-ring'):null;const b=focus?.getBoundingClientRect();if(!b||b.bottom<=0||b.top>=innerHeight||!b.width||!b.height)focus=anchor;}
 playHeroUiFx(focus,fxAction,ok);if(ok)studioAccent(focus,['ascendHero','deifyHero','rebirthHero','evolveArtifact'].includes(fxAction)?'rare':'normal');setTimeout(()=>cue.remove(),2500);
}
function openConstructionDialog(mode,key,startAt){
 const quote=constructionSpeedQuote(game,key,startAt,Date.now());if(!quote.available)return showToast('Công trình đã hoàn thành hoặc không còn tồn tại.','warning');
 document.querySelector('#construction-action-dialog')?.remove();
 const d=document.createElement('dialog');d.id='construction-action-dialog';d.className='construction-action-dialog';d.setAttribute('aria-label',mode==='speed'?'Chọn vật phẩm tăng tốc':mode==='finish'?'Hoàn thành ngay':'Hủy xây dựng');
 const node=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;};
 const icon=(html,label)=>{const t=document.createElement('template');t.innerHTML=html;const img=t.content.firstElementChild;img.title=label;img.setAttribute('aria-label',label);return img;};
 const itemIcon=row=>icon(constructionItemIcon(row.itemId),row.name);
 const heading=node('h2',d.getAttribute('aria-label')),sub=node('p',quote.name+' · C.'+quote.level+' · '+g03FormatDuration(quote.remainingMs),'construction-dialog-sub');
 d.append(heading,sub);
 const close=()=>d.close();d.addEventListener('close',()=>d.remove(),{once:true});
 const btn=(label,fn,disabled=false)=>{const n=node('button',label,'button small');n.type='button';n.disabled=disabled;n.addEventListener('click',fn);return n;};
 const submit=async(action,data)=>{close();if(await perform(action,{queueKey:key,queueStartAt:startAt,...data})&&action!=='finishConstruction')showToast(action==='cancelConstruction'?'Đã hủy công trình':'Đã sử dụng vật phẩm tăng tốc');};
 if(mode==='finish'){
  const grid=node('div',undefined,'construction-plan-grid');for(const row of quote.plan){const line=node('div',undefined,'construction-dialog-row construction-plan-tile');line.dataset.constructionItem=row.itemId;line.title=row.name;line.append(itemIcon(row),node('span',g03FormatDuration(row.amountMs)),node('b','× '+row.count));grid.append(line);}d.append(grid);
  d.append(node('p',quote.canFinish?'Còn lại: 0':'Thiếu '+g03FormatDuration(quote.missingMs),'construction-dialog-result'));
  d.append(btn('Xác nhận hoàn thành',()=>submit('finishConstruction',{plan:quote.plan.map(({itemId,count})=>({itemId,count}))}),!quote.canFinish));
 }else if(mode==='speed'){
  for(const row of quote.rows){
   const line=node('div',undefined,'construction-dialog-row construction-speed-row'),info=node('div',undefined,'construction-item-info');line.dataset.constructionItem=row.itemId;line.title=row.name;
   info.append(node('b',row.once?'−35%':g03FormatDuration(row.amountMs)),node('small',row.used?'Đã dùng':'Có '+row.count));
   const input=node('input');input.type='number';input.min='1';input.max=String(row.max);input.value=row.max?'1':'0';input.disabled=!row.max;input.setAttribute('aria-label','Số lượng '+row.name);
   const preview=node('small',undefined,'construction-dialog-preview');const refresh=()=>{const n=Math.max(0,Math.min(row.max,Math.floor(Number(input.value)||0)));preview.textContent='Còn lại: '+g03FormatDuration(Math.max(0,quote.remainingMs-row.amountMs*n));};input.addEventListener('input',refresh);refresh();
   line.append(itemIcon(row),info,input,btn('Dùng',()=>{const n=Number(input.value);if(!Number.isSafeInteger(n)||n<1||n>row.max){input.reportValidity();return;}submit('speedConstructionItems',{itemId:row.itemId,count:n});},!row.max),preview);d.append(line);
  }
 }else{
  const q=constructionCancelQuote(game,key,startAt,Date.now()),labels={food:'Lương',timber:'Gỗ',stone:'Đá',iron:'Đồng',gold:'Vàng'};
  const grid=node('div',undefined,'construction-refund-grid');for(const [k,v] of Object.entries(q.refund||{})){const line=node('div',undefined,'construction-dialog-row construction-refund-tile');line.dataset.resource=k;line.title=labels[k]||k;line.append(icon(constructionResourceIcon(k),labels[k]||k),node('b',String(v)));grid.append(line);}d.append(grid);
  if(q.returned?.length){const blueprint=node('div',undefined,'construction-blueprint');blueprint.append(icon(constructionItemIcon(q.returned[0]),'Bản Vẽ Xây Dựng'),node('b','× '+q.returned.length));d.append(blueprint);}
  d.append(node('p',q.reason||'Không hoàn lại vật phẩm tăng tốc.','construction-dialog-result'));
  d.append(btn('Xác nhận hủy',()=>submit('cancelConstruction',{}),!q.available));
 }
 d.append(btn('Đóng',close));document.body.append(d);d.showModal();studioPanelOpen(d);
}
function openPotentialPreview(heroId,stat,count,recommend=false){
  const h=game?.heroes.find(x=>x.id===heroId);if(!h||!BASE_ATTRIBUTES.includes(stat)||!potentialAvailable(h))return;
  const previousFocus=document.activeElement;document.querySelector('#hero-potential-preview')?.remove();
  const d=document.createElement('dialog');d.id='hero-potential-preview';d.className='hero-gear-action-dialog hero-potential-preview';d.setAttribute('aria-label','Xem trước tiềm năng');
  const labels={physical:'Dũng Vũ',arcane:'Đạo Pháp',strategy:'Mưu Lược',vitality:'Thể Lực',spirit:'Tinh Lực'},available=potentialAvailable(h);
  const node=(tag,txt)=>{const n=document.createElement(tag);if(txt!=null)n.textContent=txt;return n;};
  const title=node('h2','Tu dưỡng thống soái'),note=node('p','Thử phân bổ điểm và xem thay đổi của đạo quân trước khi xác nhận.');title.className='h01-potential-title';note.className='h01-potential-note';
  const identity=HEROES.find(x=>x.id===heroId),context=recommendationContext(game,h),heroHead=node('div');heroHead.className='g08-sanctuary-head';const art=node('div');art.className='g08-sanctuary-art';art.innerHTML=heroPotentialPortrait(identity);const identityText=node('div');identityText.append(node('h3',identity?.name||heroId),node('small',(context.family?'Đang thống lĩnh: '+context.family:context.preferred.length?'Chuyên tinh: '+context.preferred.join(' / '):context.occupation)+' · Cấp '+h.level),node('b','Quỹ '+available.toLocaleString('vi-VN')+' điểm'));heroHead.append(art,identityText);
  const purpose={physical:'Cường công đạo quân',arcane:'Công quân · HP lính theo ngưỡng',strategy:'Thống suất · thủ quân',vitality:'HP chỉ huy · thủ quân',spirit:'MP pháp bảo'};
  const display=(key,v,delta=false)=>{const n=Number(v),ratio=key==='commandAttack'||key==='commandDefense';if(!Number.isFinite(n))return '—';return (delta&&n>0?'+':'')+new Intl.NumberFormat('vi-VN',{maximumFractionDigits:ratio?3:2}).format(ratio?n*100:n)+(ratio?(delta?' đpt':'%'):'');};
  const controls=node('div');controls.className='hero-potential-preview-controls';
  const draft=Object.fromEntries(BASE_ATTRIBUTES.map(k=>[k,k===stat?Math.min(available,Math.max(0,count)):0])),inputs={};
  const balance=node('p');balance.dataset.previewRemaining='';const budgetMeter=node('progress');budgetMeter.className='g08-draft-meter';budgetMeter.max=available;budgetMeter.setAttribute('aria-label','Điểm đã chọn trong bản thử');const table=node('div');table.className='hero-potential-preview-table';const summary=node('p');summary.className='g08-result-summary';summary.setAttribute('aria-live','polite');
  const toolbar=node('div');toolbar.className='g08-recommend-tools';const mode=node('select');mode.className='input';mode.setAttribute('aria-label','Hướng đề cử');for(const [key,name] of Object.entries(potentialDirections)){const opt=node('option',name);opt.value=key;mode.append(opt);}const suggest=node('button','Đề cử toàn bộ');suggest.type='button';suggest.className='button small g08-suggest';suggest.dataset.recommendPotential='';const explanation=node('small','Đề cử dựa trên chỉ số Engine; không tự tiêu điểm.');explanation.className='g08-recommend-explanation';toolbar.append(mode,suggest);
  const cancel=node('button','Hủy thử');cancel.type='button';cancel.className='button small';cancel.addEventListener('click',()=>d.close());
  const clear=node('button','Xóa bản thử');clear.type='button';clear.className='button small';clear.addEventListener('click',()=>{for(const k of BASE_ATTRIBUTES){draft[k]=0;inputs[k].value='0';}refresh();});
  const confirm=node('button','Xác nhận cộng điểm');confirm.type='button';confirm.className='button small';confirm.dataset.confirmPotential='';
  let lastQuote=null;
  function applySuggestion(){try{const result=recommendPotential(game,heroId,mode.value);for(const k of BASE_ATTRIBUTES){draft[k]=result.draft[k];inputs[k].value=String(draft[k]);}explanation.textContent='Đề cử '+(mode.value==='auto'?(result.role==='guard'?'kiên thủ':result.role==='attack'?'cường công':'cân bằng quân sự'):potentialDirections[mode.value])+' · '+(context.costs.length?'Xét MP của '+context.costs.length+' pháp bảo.':'Chưa trang bị pháp bảo có chi phí xác định.')+' Có thể chỉnh lại.';refresh();}catch(e){explanation.textContent=e.message;}}
  suggest.onclick=applySuggestion;
  for(const k of BASE_ATTRIBUTES){
    const input=node('input');input.type='number';input.min='0';input.max=String(available);input.step='1';input.value=String(draft[k]);input.className='input';input.setAttribute('aria-label',labels[k]);inputs[k]=input;
    input.addEventListener('input',()=>{const other=Object.entries(draft).reduce((n,[key,v])=>n+(key===k?0:v),0);draft[k]=Math.max(0,Math.min(available-other,Math.floor(Number(input.value)||0)));input.value=String(draft[k]);refresh();});
    input.id='g08-potential-'+k;
    const label=node('label');label.htmlFor=input.id;const copy=node('span');copy.className='g08-attribute-copy';const name=node('b',labels[k]);const hint=node('small',purpose[k]);hint.className='g08-attribute-purpose';copy.append(name,hint);label.append(heroUxIcon(({physical:'sword',arcane:'fire',strategy:'scroll',vitality:'shield',spirit:'pulse'})[k]),copy);
    const adjust=node('div');adjust.className='g08-potential-adjust';
    const change=n=>{input.value=String(n);input.dispatchEvent(new Event('input'));};
    const minus=node('button','−');minus.type='button';minus.className='button small ghost';minus.setAttribute('aria-label','Giảm '+labels[k]);minus.onclick=()=>change(draft[k]-1);
    const plus=node('button','+');plus.type='button';plus.className='button small';plus.setAttribute('aria-label','Tăng '+labels[k]);plus.onclick=()=>change(draft[k]+1);
    adjust.append(minus,input,plus);controls.append(label,adjust);
  }
  function refresh(){
    table.replaceChildren();summary.textContent='';lastQuote=null;confirm.disabled=true;
    const total=Object.values(draft).reduce((a,b)=>a+b,0);balance.textContent='Đã chọn '+total+' · Còn '+(available-total)+' / '+available;balance.dataset.remaining=String(available-total);balance.dataset.allocated=String(total);budgetMeter.value=total;
    if(!total)return;
    try{
      lastQuote=quotePotentialDraft(game,heroId,draft);confirm.disabled=false;const military=[['commandAttack','Công quân'],['commandDefense','Thủ quân'],['leadership','Thống suất']].filter(([k])=>Math.abs(lastQuote.after[k]-lastQuote.before[k])>1e-10).map(([k,label])=>label+' '+display(k,lastQuote.after[k]-lastQuote.before[k],true));summary.textContent=military.length?military.join(' · '):'Bản thử này chưa thay đổi ba chỉ số điều binh chính.';
      for(const [key,label] of [['commandAttack','Công quân'],['commandDefense','Thủ quân'],['leadership','Thống suất'],['maxHp','HP chỉ huy'],['maxMana','MP tối đa'],['currentHP','HP hiện tại'],['currentMP','MP hiện tại'],['attack','Công cá nhân'],['magic','Pháp công'],['defense','Thủ cá nhân'],['resistance','Kháng phép'],['speed','Tốc cá nhân']]){
        const a=lastQuote.before[key],b=lastQuote.after[key],row=node('div');row.dataset.previewStat=key;row.dataset.delta=b>a?'up':b<a?'down':'same';const primary=['commandAttack','commandDefense','leadership'].includes(key);row.className=primary?'g08-command-result':'g08-secondary-result';const lab=node('span',label);if(primary){lab.prepend(heroUxIcon(({commandAttack:'sword',commandDefense:'shield',leadership:'formation'})[key]));row.append(lab,node('b',display(key,b)),node('small','Trước: '+display(key,a)),node('strong',Math.abs(b-a)<1e-10?'Không đổi':display(key,b-a,true)));}else{const before=node('b',display(key,a)),after=node('b',display(key,b));before.className='g08-before';after.className='g08-after';row.append(lab,before,after,node('strong',Math.abs(b-a)<1e-10?'—':display(key,b-a,true)));}table.append(row);
      }
    }catch(error){balance.textContent=error.message;}
  }
  confirm.addEventListener('click',async()=>{if(!lastQuote)return;confirm.disabled=true;if(await perform('allocatePotential',{heroId,stat,draft:{...draft},quoteRevision:lastQuote.revision}))d.close();else refresh();});
  const actions=node('div');actions.className='hero-gear-dialog-actions';actions.append(clear,cancel,confirm);
  const layout=node('div');layout.className='g08-potential-layout';
  const editor=node('section');editor.className='g08-potential-editor';editor.append(heroHead,toolbar,explanation,balance,budgetMeter,controls);
  const results=node('section');results.className='g08-potential-results';const heading=node('div');heading.className='g08-result-heading';heading.append(node('b','Hiệu quả điều binh'),node('span','Bản thử · chưa tiêu điểm'));results.append(heading,summary,table);layout.append(editor,results);
  d.append(title,note,layout,actions);d.addEventListener('close',()=>{d.remove();if(previousFocus?.isConnected)previousFocus.focus({preventScroll:true});},{once:true});document.body.append(d);if(recommend)applySuggestion();else refresh();d.showModal();
}
async function perform(action, data={}, originControl=null) {
  if (!game || busy) return false;
  busy = true;
  try {
    const priorBattle=awaitingBattle(game.queues?.march)?game.queues.march.battleId:null;
    const combatId=action==='battleAuto'?game.queues?.march?.battleId:action==='battleCommand'?priorBattle:null;
    const previousHero=['trainHero','recruit','recruitEarned','redeemHeroHunt','allocatePotential','upgradeTalent'].includes(action)?game.heroes.find(h=>h.id===data.heroId):null;
    const beforePotential=Number(previousHero?.potential?.[data.stat]||0);
    const hadHero=Boolean(previousHero),oldShards=Number(previousHero?.shards||0);
    const isD07Claim=['claimD07Task','claimD07Cycle','claimD07Pending'].includes(action);
    const rankBefore=['officialPromote','useItem'].includes(action)?{rank:Number(game.gameplay.official||0),keys:new Set(Object.keys(game.d08Runtime?.officialPromotionReceipts||{}))}:null;
    const priorClaimKeys=isD07Claim?new Set(Object.keys(game.d08Runtime?.[action==='claimD07Cycle'?'cycleClaims':'questClaims']||{})):null;
    const oldVouchers=isD07Claim?Number(game.gameplay.questVouchers||0):0;
    const trigger=originControl||document.activeElement?.closest?.('[data-action]');
    const rewardOrigin=isD07Claim&&trigger?.isConnected&&(trigger.dataset.action===action||trigger.dataset.g00Action===action)?trigger.getBoundingClientRect():null;
    const rewardView=activeView;
    const pendingBefore=action==='claimD07Pending'?Object.values(game.d08Runtime?.questClaims||{}).reduce((sum,r)=>{for(const [k,n] of Object.entries(r.pendingResources||{}))sum[k]=(sum[k]||0)+Number(n||0);return sum;},{}):null;
    const diplomacyBefore=activeView==='world'&&document.querySelector('.c05-court')&&['guild','guildDonate','diplomacy'].includes(action)?{level:game.world.guildLevel||0,donation:game.gameplay.guildDonation||0,treaty:game.world.treaties.includes(data.nodeId)}:null;
    const hudBefore=!data._freeGrowthAuto&&['city','world','quests','market','army'].includes(activeView)&&['guild','guildDonate','diplomacy','upgrade','upgradePlot','finishConstruction','claimQuest','claimD07Task','claimD07Cycle','claimD07Pending','strategicCast','dispatchConvoy','upgradeSatelliteBuilding','upgradeCity','train','heal','cancelTreatment','marketTrade'].includes(action)?{...game.resources}:null;
    const gs01Before=gs01Snapshot(game);
    const studioHeroBefore=data._freeGrowthAuto?null:studioVisibleHero(game);
    // Additional presentation consumers: snapshot existing transactions, never infer a grant from a click.
    const itemUseBefore=action==='useItem'&&activeView==='inventory'?{items:[...game.items],hero:game.heroes.find(h=>h.id===data.heroId)}:null;
    const studioItemAction=['equip','buyItem','buyArtifact','sellItem'].includes(action);
    const itemBefore=studioItemAction?{count:game.items.filter(x=>x===data.itemId).length,equipped:game.stats.itemsEquipped||0,gold:Number(game.resources.gold||0),purchases:game.stats.itemPurchases||0}:null;
    const craftBefore=['buyItem','craftSatelliteBlueprint'].includes(action)?studioBlueprintSnapshot(game):null;
    const researchBefore=action==='research'?game.queues.research?.techId:null;
    const beforeGear=h01GearSnapshot(action,data);
    const beforeHeroUX=activeView==='heroes'?h01ActionSnapshot(action,data):null;
    if(['battleAuto','battleCommand','confirmOccupation','cancelOccupation'].includes(action)&&game.queues.march&&!data.armyId){data={...data,armyId:game.queues.march.armyId,armyVersion:game.queues.march.version};}
    const completionBefore=action==='finishConstruction'?completionSnapshot(game):null;
    game = doAction(game, { type:action, ...data, commandId:globalThis.crypto?.randomUUID?.()||('cmd-'+Date.now()+'-'+Math.random().toString(36).slice(2)) }, Date.now());
    const hudAfter=hudBefore?{...game.resources}:null;
    const gs01New=gs01Delivered(gs01Before,game),gs01Profile=game.profile?.createdAt;
    dirty = true;
    if(action==='duel'&&data.mode==='tower'){const r=game.reports[0];recordFarmSession(uiState.fg.session,r);uiState.fg.status=r?.target+' · '+(r?.victory?'Thắng':'Thua');}
    if(action==='battleCommand'||action==='battleAuto')unlockCombatAudio();
    if(priorBattle&&['battleAuto','battleCommand'].includes(action)&&game.queues?.march?.battleId!==priorBattle){uiState.battleDraft=null;uiState.battleSuppressed=true;}
    if(['equip','sellItem','useItem'].includes(action)&&activeView!=='inventory')uiState.bagDetailOpen=false;
    renderCurrent();
    if(itemUseBefore){
      const used=ITEMS.find(i=>i.id===data.itemId),before=new Map(),after=new Map();
      for(const id of itemUseBefore.items)before.set(id,(before.get(id)||0)+1);
      for(const id of game.items)after.set(id,(after.get(id)||0)+1);
      const spent=(before.get(data.itemId)||0)-(after.get(data.itemId)||0);
      const gains=[...after].filter(([id,n])=>n>(before.get(id)||0)).map(([id,n])=>(ITEMS.find(i=>i.id===id)?.name||'Vật phẩm')+' ×'+(n-(before.get(id)||0)));
      const target=game.heroes.find(h=>h.id===data.heroId),targetName=target&&HEROES.find(h=>h.id===target.id)?.name;
      if(spent>0||gains.length)showToast((used?.name||'Vật phẩm')+(spent>0?' · đã dùng '+spent:' · hoàn tất')+(targetName?' · '+targetName:'')+(gains.length?' · Nhận '+gains.slice(0,3).join(', ')+(gains.length>3?' và '+(gains.length-3)+' loại khác':''):' · còn '+(after.get(data.itemId)||0)));
    }
    if(['march','redeployArmy','dispatchConvoy'].includes(action))playMarchSound();else if(!data._freeGrowthAuto)playChime();
    if(['upgrade','upgradePlot'].includes(action)){p01PlotCue(data.plotId,data.buildingId,'Đã khởi công','gold');showToast('Đã khởi công · '+(BUILDINGS.find(b=>b.id===data.buildingId)?.name||'Công trình'));}
    if(beforeGear)h01GearCue(action,data,beforeGear,h01GearSnapshot(action,data));
    if(beforeHeroUX&&!beforeGear)h01ActionFeedback(action,data,beforeHeroUX,h01ActionSnapshot(action,data));
    if(studioHeroBefore&&action!=='reinvestHeroXp')studioVisibleHeroFeedback(studioHeroBefore,game);
    if(completionBefore)completedHudLinks(completionBefore);
    // VAS02: do not duplicate generic action banners. Persisted values and specific receipts remain.
    if(action==='allocatePotential'&&activeView!=='heroes'){const gained=Number(game.heroes.find(h=>h.id===data.heroId)?.potential?.[data.stat]||0)-beforePotential;if(gained>0)p02HeroCue(data.heroId,'Tiềm năng +'+gained);}

    // Present the requested replay before yielding to asynchronous persistence.
    if(combatId){const report=game.reports.find(r=>r.combatBattleId===combatId);if(report?.rounds?.some(x=>x.sides?.length===2)){acknowledgeBattleNotices(game,report.id);showBattleReplay(report,game.settings.effects&&!game.settings.reducedMotion,action==='battleCommand');}}
    await persist();
    if(game?.profile?.createdAt===gs01Profile)gs01Publish(gs01New,gs01LootRow);
    if(hudBefore&&game?.profile?.createdAt===gs01Profile)hudStudioReceipt(hudBefore,hudAfter);
    if(game?.profile?.createdAt===gs01Profile&&!document.hidden&&!data._freeGrowthAuto){
      const item=itemBefore&&ITEMS.find(x=>x.id===data.itemId);
      const count=item?game.items.filter(x=>x===item.id).length:0;
      if(item&&action==='equip'&&(game.stats.itemsEquipped||0)>itemBefore.equipped&&game.heroes.some(h=>h.id===data.heroId&&Object.values(h.equipment||{}).includes(item.id))){
        const t=showStudioReward('equip',item.id,item.name,'Đã trang bị');studioAccent(t,'normal');
      }else if(item&&['buyItem','buyArtifact'].includes(action)&&count>itemBefore.count&&(game.stats.itemPurchases||0)>itemBefore.purchases){
        const t=showStudioReward('trade',item.id,item.name,'Đã mua ×'+(count-itemBefore.count));studioAccent(t,'normal');
      }else if(item&&action==='sellItem'&&count<itemBefore.count&&Number(game.resources.gold)>itemBefore.gold){
        const t=showStudioReward('trade',item.id,item.name,'Đã bán · +'+Math.round(Number(game.resources.gold)-itemBefore.gold).toLocaleString('vi-VN')+' Vàng');studioAccent(t,'normal');
      }
      if(['buyItem','craftSatelliteBlueprint'].includes(action)){
        const started=studioBlueprintSnapshot(game)?.jobs.find(([id,q])=>id===(action==='craftSatelliteBlueprint'?data.cityId:'capital')&&!craftBefore?.jobs.some(([oldId,old])=>oldId===id&&old.startAt===q.startAt&&old.finishAt===q.finishAt));
        if(started){const q=started[1],def=ITEMS.find(x=>x.id===q.itemId&&String(x.mobileSourceId)==='4906');if(def){const t=showStudioReward('craft-start',def.id,def.name,'Đang chế tạo ×'+q.count);studioAccent(t,'normal');}}
      }
      if(action==='research'&&!researchBefore&&game.queues.research?.techId===data.techId){
        const t=showStudioReward('research',null,'Đã bắt đầu nghiên cứu','Cấp '+game.queues.research.level+' · Xem hàng chờ');studioAccent(t,'normal');
      }
    }
    if(isD07Claim&&hudBefore&&rewardOrigin&&activeView===rewardView&&game?.profile?.createdAt===gs01Profile){
      const delivered={};
      if(action==='claimD07Task'){
        const rec=game.d08Runtime?.questClaims?.[data.questId];
        if(rec&&!priorClaimKeys.has(data.questId)&&!rec.pendingResources)Object.assign(delivered,D07_TASKS.find(t=>t.id===data.questId)?.reward?.resources||{});
      }else if(action==='claimD07Pending'&&pendingBefore){
        const left=Object.values(game.d08Runtime?.questClaims||{}).reduce((sum,r)=>{for(const [k,n] of Object.entries(r.pendingResources||{}))sum[k]=(sum[k]||0)+Number(n||0);return sum;},{});
        for(const [k,n] of Object.entries(pendingBefore))if(n>(left[k]||0))delivered[k]=n-(left[k]||0);
      }
      studioResourceFlight(rewardOrigin,hudBefore,hudAfter,delivered);
    }
    if(isD07Claim&&action!=='claimD07Pending'&&game?.profile?.createdAt===gs01Profile){
      const records=game.d08Runtime?.[action==='claimD07Cycle'?'cycleClaims':'questClaims']||{};
      const key=Object.keys(records).find(k=>!priorClaimKeys.has(k));
      if(key){const r=records[key],delta=Number(game.gameplay.questVouchers||0)-oldVouchers;
        const t=showStudioReward('quest',null,'Đã nhận thưởng nhiệm vụ',r.pendingResources||r.pendingItems?'Một phần thưởng đang bảo lưu':delta>0?'+'+delta.toLocaleString('vi-VN')+' thẻ nhiệm vụ':'Xem chi tiết tại Nhiệm vụ');studioAccent(t,'rare');}
    }
    if(rankBefore&&game?.profile?.createdAt===gs01Profile&&!document.hidden){
      const rank=Number(game.gameplay.official||0),key='official-rank-'+rank,receipt=game.d08Runtime?.officialPromotionReceipts?.[key];
      if(rank===rankBefore.rank+1&&!rankBefore.keys.has(key)&&receipt?.rank===rank){
        const t=showStudioReward('promotion',rank,officialRankName(rank),'Bậc '+rank+' · +'+Number(receipt.vouchers||0).toLocaleString('vi-VN')+' thẻ nhiệm vụ');
        studioAccent(t,'rare');
        const court=document.querySelector('.g06-court-scene');
        if(activeView==='quests'&&court?.getClientRects().length&&!court.closest('[hidden]'))studioAccent(court.querySelector('.g06-rank-emblem-frame'),'rare');
      }
    }
    if(diplomacyBefore){const increased=action==='guild'&&game.world.guildLevel>diplomacyBefore.level,donated=action==='guildDonate'&&game.gameplay.guildDonation>diplomacyBefore.donation,signed=action==='diplomacy'&&!diplomacyBefore.treaty&&game.world.treaties.includes(data.nodeId);if(increased||donated||signed){const target=document.querySelector(signed?'.c05-court-treaty-action':increased?'.c05-court-rating':'.c05-court-donation');if(target){target.dataset.studioReceipt=action;cityStudioCue(target,'jade');}}else if(action==='diplomacy')showToast('Sứ giả chưa đạt thỏa thuận.','warning');}
    if(action==='train'){showToast('Lệnh huấn luyện đã được chuyển vào hàng đợi.');if(activeView==='army'){const target=document.querySelector('.r3-training-commit');if(target)cityStudioCue(target,'jade');}}
    if(['heal','cancelTreatment'].includes(action)&&activeView==='army'){const target=document.querySelector('.mil10-service-head');if(target)cityStudioCue(target,'jade');}
    if(action==='startCultivation'&&activeView!=='heroes')showToast('Đã vào Tiên cảnh.');
    if(action==='selectHeroHunt'){setView('quests');document.querySelector('[role="tab"][aria-label="Săn thần tiên"]')?.click();showToast('Đã chọn mục tiêu chiêu hiền');}
    if(['recruit','recruitEarned','redeemHeroHunt'].includes(action)){
      const hero=game.heroes.find(h=>h.id===data.heroId),def=HEROES.find(h=>h.id===data.heroId),name=def?.name||'Thần tiên';
      if(hero&&!hadHero){
        const detail='Đã gia nhập · Cấp '+hero.level,t=showStudioReward('recruit',hero.id,name,detail);
        studioAccent(t,'rare');studioSummonReveal(hero.id,premiumHeroPortrait(def),name,detail,String(def?.mobileQuality??def?.quality??1));
      }else if(hero&&Number(hero.shards||0)>oldShards){
        const t=showStudioReward('recruit-shards',hero.id,name,'+'+(Number(hero.shards)-oldShards)+' mảnh · Tổng '+Number(hero.shards||0));studioAccent(t,'normal');
      }
    }
    return true;
  } catch (error) {
    showToast(error?.message || 'Không thực hiện được mệnh lệnh.', 'warning');return false;
  } finally { busy = false; }
}

// MIL-R7: session-only scheduler. No hidden offline battle simulation.
function readGrowthUi(){
 const fg=uiState.fg;
 for(const [id,key] of [['fg-hero','hero'],['fg-mode','mode'],['fg-floor','floor'],['fg-pk-a','pkA'],['fg-pk-b','pkB'],['fg-hp','hp'],['fg-mp','mp']]){const el=document.getElementById(id);if(el)fg[key]=['floor','hp','mp'].includes(key)?Number(el.value):el.value;}
 for(const [id,key] of [['fg-rotate','rotate'],['fg-rest','rest']]){const el=document.getElementById(id);if(el)fg[key]=el.checked;}
 return fg;
}
const sumFarm=o=>Object.values(o||{}).reduce((a,n)=>a+(Number(n)||0),0);
function healthyFarm(h,hp,mp){const c=heroCombatDetails(h,game).commander;return c.vitality>=c.maxVitality*hp/100&&c.mana>=c.maxMana*mp/100;}
function growthParty(auto=false){
 const fg=uiState.fg,ready=towerReadyHeroes(game);
 if(!auto)return fg.hero&&fg.hero!=='assigned'?ready.filter(h=>h.id===fg.hero).map(h=>h.id):towerDefaultParty(game).map(h=>h.id);
 const cfg=farmConfig(game,'tower'),pool=ready.filter(h=>cfg.ids?.includes(h.id)&&healthyFarm(h,cfg.hp??50,cfg.mp??30));
 if(!pool.length)return [];
 if(cfg.rotate){const h=pool[fg.cursor%pool.length];fg.cursor++;return [h.id];}
 if(pool.length!==cfg.ids?.length)return [];
 return pool.slice(0,deploymentCapacity(game)).map(h=>h.id);
}
let farmStartGeneration=0;
function restoreFarmUi(){
 farmStartGeneration++;
 uiState.amd=freshMountainUi();uiState.fg=freshGrowthUi();
 const c=farmConfig(game,'tower'),m=farmConfig(game,'mountain');
 if(c.ids?.length)Object.assign(uiState.fg,{hero:c.hero,mode:c.mode,floor:c.floor,rotate:c.rotate,hp:c.hp,mp:c.mp});
 if(m.sourceId&&getMountainBattles(m.sourceId).length)uiState.elflandSourceID=m.sourceId;
}
function updateFarmStop(){
 let b=document.getElementById('amd-global-stop');const on=!!game&&(uiState.fg.running||uiState.amd.running);
 if(!on){b?.remove();return;}
 if(!b){b=document.createElement('button');b.id='amd-global-stop';b.className='button small';b.dataset.action='amdStopAll';b.style.cssText='position:fixed;right:12px;bottom:76px;z-index:90;';b.title='Dừng auto; quân đã xuất vẫn hành quân và hồi thành theo lệnh.';document.body.append(b);}
 b.textContent='■ Dừng auto '+(uiState.fg.running&&uiState.amd.running?'Tháp + Sơn':uiState.fg.running?'Tháp':'Tiên Sơn');
}
function growthStatus(text,stop=false){
 const fg=uiState.fg,changed=fg.status!==text||stop&&fg.running;
 fg.status=text;if(stop)fg.running=false;
 if(changed&&activeView==='pve')renderCurrent();else updateFarmStop();
}
function mountainStatus(text,stop=false){
 const f=uiState.amd,changed=f.status!==text||stop&&f.running;
 f.status=text;if(stop)f.running=false;
 if(changed&&activeView==='pve')renderCurrent();else updateFarmStop();
}
function stopTowerFarm(){farmStartGeneration++;growthStatus('Đã dừng auto.',true);}
function stopMountainFarm(){farmStartGeneration++;mountainStatus('Đã dừng · quân đang đi vẫn hồi thành bình thường.',true);}
function stopAllFarm(){stopTowerFarm();stopMountainFarm();}
async function startTowerAuto(){
 const fg=readGrowthUi();if(fg.running||busy)return stopTowerFarm();
 const entry=freeTowerEntry(game,Date.now());if(!entry.unlocked||!entry.remaining)return showToast('Tháp chưa mở hoặc hết lượt ngày.','warning');
 if(fg.mode==='repeat'&&!farmTowerQuote(game,fg.floor,true))return showToast('Chọn tầng đã vượt hợp lệ.','warning');
 const ids=growthParty();if(!ids.length)return showToast('Chọn thần tiên rảnh.','warning');
 if(uiState.amd.running&&ids.some(id=>farmConfig(game,'mountain').ids?.includes(id)))return showToast('Thần tiên đã được chọn cho auto Tiên Sơn.','warning');
 const generation=farmStartGeneration;
 if(!await perform('farmConfigure',{scope:'tower',config:{ids,hero:fg.hero,mode:fg.mode,floor:fg.floor,rotate:fg.rotate,hp:fg.hp,mp:fg.mp},_freeGrowthAuto:true}))return;
 if(generation!==farmStartGeneration||uiState.fg!==fg)return;
 fg.running=true;fg.nextAt=0;fg.cursor=0;growthStatus('Auto tháp · giới hạn 10 lượt/ngày, HP/MP thực tế.');
}
async function tickFreeGrowth(now){
 const fg=uiState.fg;
 if(!game||!fg.running||busy||document.visibilityState!=='visible'||now<fg.nextAt||document.querySelector('dialog[open]'))return;
 fg.nextAt=now+MIL_R7.autoIntervalMs;
 const entry=freeTowerEntry(game,now);if(!entry.unlocked||!entry.remaining)return growthStatus('Tháp đã hết lượt hoặc chưa đủ điều kiện.',true);
 let target;try{target=towerTarget(game,fg.mode==='climb'?undefined:fg.floor||game.world.towerFloor);}catch(err){return growthStatus(err.message,true);}
 const ids=growthParty(true);if(!ids.length)return growthStatus('Chờ thần tiên đã chọn hồi đủ HP/MP.');
 const generation=farmStartGeneration;
 const ok=await perform('duel',{mode:'tower',towerFloor:target.floor,commanderIds:ids,_freeGrowthAuto:true});
 if(generation!==farmStartGeneration||uiState.fg!==fg||!fg.running)return;
 if(!ok)return growthStatus('Auto dừng: trận không hợp lệ.',true);
 if(!game.reports[0]?.victory)return growthStatus('Auto dừng sau trận thua.',true);
 if(!freeTowerEntry(game,now).remaining)growthStatus('Đã dùng hết 10 lượt hôm nay.',true);
}
function resetKeyAction(sourceId){
 const item=ITEMS.find(i=>String(i.mobileSourceId)==='4408'),mountain=IMMORTAL_MOUNTAINS.find(x=>Number(x.legacySourceId)===Number(sourceId));
 if(!item||!mountain||!game.items.includes(item.id))return null;
 return {itemId:item.id,mountainId:mountain.id};
}
async function resetFarmMountain(sourceId){
 const a=resetKeyAction(sourceId);if(!a)return showToast('Không có Khóa Thời Gian hợp lệ.','warning');
 return perform('useItem',a);
}
// Keep unsaved UI choices through automatic renders; only farmConfigure persists them.
function readMountainDraft(){
 const f=uiState.amd,panel=document.querySelector('[data-amd-panel]');
 if(!panel||f.running)return;
 const value=(id,fallback)=>panel.querySelector('#'+id)?.value??fallback;
 f.panelOpen=panel.open;
 f.draft={ids:[...panel.querySelectorAll('[data-amd-hero]:checked')].map(x=>x.value),mode:value('amd-mode','smart'),teamSize:value('amd-team-size','1'),hp:value('amd-hp','80'),mp:value('amd-mp','60'),resetBudget:value('amd-resets','0'),foodReserve:value('amd-food','20'),replenish:!!panel.querySelector('#amd-replenish')?.checked};
 const count=panel.querySelector('[data-amd-selected]');
 if(count)count.textContent=f.draft.ids.length+' đã chọn';
 const start=panel.querySelector('[data-action="amdMountainToggle"]');
 if(start)start.disabled=!f.draft.ids.length;
}
async function startMountainAuto(sourceId){
 const f=uiState.amd;if(f.running||busy)return stopMountainFarm();
 readMountainDraft();const ids=uiState.amd.draft?.ids||[],squads={};
 for(const id of ids){const h=game.heroes.find(x=>x.id===id),stack=Object.entries(h?.sourceSquad||{}).find(([,n])=>n>0);if(!stack)return showToast('Chỉ chọn thần tiên có quân đã phối.','warning');squads[id]={unit:stack[0],count:stack[1]};}
 if(!ids.length||!getMountainBattles(sourceId).length)return showToast('Chọn Tiên Sơn và thần tiên có quân đã phối.','warning');
 if(uiState.fg.running&&ids.some(id=>farmConfig(game,'tower').ids?.includes(id)))return showToast('Thần tiên đã được chọn cho auto tháp.','warning');
 const value=(id,d)=>document.getElementById(id)?.value??d;
 const config={ids,squads,sourceId:Number(sourceId),mode:value('amd-mode','smart'),teamSize:Number(value('amd-team-size',1)),hp:Number(value('amd-hp',80)),mp:Number(value('amd-mp',60)),resetBudget:Number(value('amd-resets',0)),foodReserve:Number(value('amd-food',20)),replenish:!!document.getElementById('amd-replenish')?.checked};
 const generation=farmStartGeneration;
 if(!await perform('farmConfigure',{scope:'mountain',config,_freeGrowthAuto:true}))return;
 if(generation!==farmStartGeneration||uiState.amd!==f)return;
 Object.assign(f,{running:true,panelOpen:true,draft:null,nextAt:0,cursor:0,orders:{},deaths:0,baseline:Object.values(squads).reduce((n,q)=>n+q.count,0)});
 mountainStatus('Auto Tiên Sơn · sử dụng quân đã phối, ưu tiên mục tiêu hợp lệ.');
}
// A receipt snapshot is view-only and session-local; never credits any resource.
function syncMountainReceipts(){
 const orders=uiState.amd.orders;
 for(const [id,q] of Object.entries(orders)){
  if(q.result)continue;
  const r=game.reports.find(r=>r.combatBattleId===id&&r.type==='army');
  if(r)q.result={victory:!!r.victory,dead:sumFarm(r.dead),wounded:sumFarm(r.wounded)};
 }
}
function farmGroups(cfg){
 const byCity=new Map(),cap=Math.max(1,Math.min(deploymentCapacity(game),cfg.teamSize||1));
 for(const id of cfg.ids||[]){const h=game.heroes.find(x=>x.id===id);if(!h)continue;const city=g03Station(game,id);if(!byCity.has(city))byCity.set(city,[]);byCity.get(city).push(id);}
 return [...byCity].flatMap(([city,ids])=>{const groups=[];for(let i=0;i<ids.length;i+=cap)groups.push({city,ids:ids.slice(i,i+cap)});return groups;});
}
async function tickMountainFarm(now){
 const f=uiState.amd;if(!game||!f.running||busy||document.visibilityState!=='visible'||now<f.nextAt||document.querySelector('dialog[open]'))return;
 f.nextAt=now+MIL_R7.autoIntervalMs;
 const generation=farmStartGeneration,stillRunning=()=>generation===farmStartGeneration&&uiState.amd===f&&f.running;
 const cfg=farmConfig(game,'mountain'),budget=farmBudget(game,now),ready=new Set(towerReadyHeroes(game).map(h=>h.id));
 for(const [id,q] of Object.entries(f.orders)){if(q.seen)continue;const r=game.reports.find(r=>r.combatBattleId===id);if(!r)continue;q.seen=true;const dead=sumFarm(r.dead),wounded=sumFarm(r.wounded);f.deaths+=dead;if(!r.victory||(dead+wounded)/Math.max(1,q.count)>.15||f.deaths/Math.max(1,f.baseline)>=.05)return mountainStatus('Dừng bảo toàn quân · thua trận hoặc thương vong vượt ngưỡng.',true);}
 if(g03Orders(game).length>=g03Slots(game))return mountainStatus('Chờ đạo quân hồi thành · đủ vị trí G03.');
 const groups=farmGroups(cfg);if(!groups.length)return mountainStatus('Không còn đội farm hợp lệ.',true);
 let hasTeam=false,hasTarget=false,reason='Chờ hồi HP/MP hoặc quân đã phối.';
 for(let off=0;off<groups.length;off++){
  const idx=(f.cursor+off)%groups.length,g=groups[idx],city=ownedCity(game,g.city);
  if(!city||g.ids.some(id=>!ready.has(id)||!healthyFarm(game.heroes.find(h=>h.id===id),cfg.hp??80,cfg.mp??60)))continue;
  hasTeam=true;
  const rows=farmMountainRows(game,cfg.sourceId,unlockedChapter(game),g.ids).filter(r=>r.ready),eligible=cfg.mode==='smart'?rows.slice().sort((a,b)=>Number(b.eligible)-Number(a.eligible)):filterFarmMountains(rows,cfg.mode);
  const target=eligible[0];if(!target)continue;hasTarget=true;
  let invalid=false;
  for(const id of g.ids){const h=game.heroes.find(x=>x.id===id),goal=cfg.squads?.[id],current=goal?Number(h.sourceSquad?.[goal.unit])||0:0;
   if(!goal||Object.entries(h.sourceSquad||{}).some(([unit,n])=>n>0&&unit!==goal.unit)){invalid=true;reason='Đội đã đổi binh chủng · cần cấu hình lại.';break;}
   if(cfg.replenish&&current<goal.count&&!g03Orders(game).length){const reserve=cityReserve(game,g.city)?.[goal.unit]||0,want=Math.min(goal.count,current+reserve);if(want>current){const ok=await perform('setSourceTroops',{heroId:id,troopId:goal.unit,count:want,_freeGrowthAuto:true});if(!stillRunning())return;if(!ok)mountainStatus('Dừng: bổ sung quân bị từ chối.',true);else mountainStatus('Đã bổ sung từ quân dự bị thực tế.');return;}}
   if(current<Math.ceil(goal.count*.9)){invalid=true;reason='Chờ quân dự bị/hồi phục · dưới 90% quân đã đăng ký.';break;}
  }
  if(invalid)continue;
  const a={type:'march',nodeId:target.node.id,originCityId:g.city,commanderIds:g.ids,sourceOwned:true,combatMode:'squad-auto'};
  let quote;try{quote=militaryPreview(game,a);}catch(err){reason=err.message;continue;}
  const stock=cityStock(game,g.city),capacity=g.city==='capital'?storageCapacity(game,'food'):satelliteCapacity(city,'food',game);
  if(!stock||stock.food-quote.food<capacity*(cfg.foodReserve??20)/100){reason='Chờ lương · bảo vệ dự trữ thành.';continue;}
  const prior=new Set(g03Orders(game).map(q=>q.armyId)),ok=await perform('march',{nodeId:a.nodeId,originCityId:a.originCityId,commanderIds:a.commanderIds,sourceOwned:true,combatMode:'squad-auto',_freeGrowthAuto:true});
  if(!stillRunning())return;
  if(!ok)return mountainStatus('Dừng: quân lệnh bị từ chối.',true);
  const order=g03Orders(game).find(q=>!prior.has(q.armyId));if(order?.battleId)f.orders[order.battleId]={count:sumFarm(order.troops),seen:false,armyId:order.armyId};
  f.cursor=(idx+1)%groups.length;return mountainStatus('Đã xuất quân · '+g03Orders(game).length+'/'+g03Slots(game)+' đạo quân.');
 }
 if(hasTeam&&!hasTarget&&!g03Orders(game).some(q=>q.nodeId?.startsWith('elfland:'+cfg.sourceId+':'))&&cfg.mode!=='loot'&&cfg.mode!=='next'&&budget.resetsUsed<(cfg.resetBudget||0)){
  const a=resetKeyAction(cfg.sourceId),q=farmResetQuote(game,getMountainBattles(cfg.sourceId).map(n=>n.id),now);
  if(a&&q.remaining){const ok=await perform('useItem',{...a,_freeGrowthAuto:true});if(!stillRunning())return;return mountainStatus(ok?'Đã dùng 1 Khóa Thời Gian theo ngân sách.':'Dừng: reset bị từ chối.',!ok);}
 }
 if(!hasTarget&&hasTeam&&!g03Orders(game).some(q=>q.nodeId?.startsWith('elfland:'+cfg.sourceId+':')))return mountainStatus('Hết mục tiêu/lượt hợp lệ tại Tiên Sơn đã chọn.',true);
 if(!budget.ordinary&&!budget.extra&&budget.resetsUsed>=(cfg.resetBudget||0))return mountainStatus('Hết lượt hôm nay.',true);
 mountainStatus(reason);
}
async function tickFarmSchedulers(now){await tickFreeGrowth(now);await tickMountainFarm(now);}
function launchCommand(request){return openMilitaryCommand({getState:()=>game,perform:async(action,data)=>{
 const sortie=action==='march',prior=uiState.battleSuppressed;
 if(sortie)uiState.battleSuppressed=true; // Both modes wait for arrival; player may open the native battlefield.
 const ok=await perform(action,data);if(sortie&&!ok)uiState.battleSuppressed=prior;return ok;
},toast:showToast,request});}

function resetPlayerSession(){gs01Clear();clearStudioAccents();resetPlayerNavigation();for(const key of Object.keys(uiState))delete uiState[key];Object.assign(uiState,freshPlayerUi());document.querySelector('[data-replay-close]')?.click();}
function startGame(name, prepared=null) {
  const cityName=String(name??'').trim().slice(0,22)||'Triều Ca';
  game = prepared??createNewGame(cityName, Date.now());primeBattleNotices(game);resetPlayerSession();
  restoreFarmUi();uiState.worldFocus=false;
  activeView = 'city';
  uiState.chapter = 1;
  uiState.nodeId = 'node-001';
  uiState.mapCenterX=TERRITORY_HOME.x;uiState.mapCenterY=TERRITORY_HOME.y;uiState.mapZoom=.85;uiState.mapTile={col:TERRITORY_HOME.col,row:TERRITORY_HOME.row,x:TERRITORY_HOME.x,y:TERRITORY_HOME.y};uiState.mapInspector=false;
  dirty = !prepared;
  document.body.classList.remove('startup-mode');
  history.replaceState(null,'','#city');
  renderCurrent();
  showToast(`Cơ đồ ${game.profile.name} đã khai mở.`);
  if(!prepared)persist(true).catch(()=>{});
  else setSaveStatus('Đã lưu cục bộ',true);
}

async function initialize() {
  performance.mark('dacky:init-start');
  initNativePreview();
  document.body.classList.add('startup-mode');
  try { game = await loadGame(); } catch (error) { showToast(`Không đọc được save: ${error.message}`, 'warning'); }
  performance.mark('dacky:save-loaded');
  if (game) {
    primeBattleNotices(game);
    const result = advance(game, Date.now());
    performance.mark('dacky:save-advanced');
    game = result.state;restoreFarmUi();
    activeView = location.hash.slice(1);
    if (!validViews.has(activeView)) activeView = 'city';
    // Restore world navigation, not automatic battle entry, for manual orders.
    if (activeView==='world' && g03Orders(game).some(q=>awaitingBattle(q)||q.combatMode==='manual')) uiState.battleSuppressed=true;
    document.body.classList.remove('startup-mode');
    if (result.elapsedSeconds > 1) {
      dirty = true;
      if (result.offlineCapped) showToast('Tiến trình offline đã tính tối đa 8 giờ.', 'normal');
      await persist(true).catch(()=>{});
    }
    renderCurrent();
  } else renderStartup();
  performance.mark('dacky:first-view-rendered');
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(reg=>{
      reg.update().catch(()=>{});
      if (reg.waiting) showToast('Có bản game mới sẵn sàng sau khi tải lại.');
    }).catch(error=>console.info('PWA offline cache chưa đăng ký:',error.message));
  }
}

function applyHeroRecruitFilters(){
 if(!game||activeView!=='heroes'||!uiState.heroSupportOpen)return;
 const root=document.querySelector('.hero-recruit-content');
 if(!root)return;
 for(const [id,key,defaultValue] of [['hero-recruit-query','heroRecruitQuery',''],['hero-recruit-quality','heroRecruitQuality','all'],['hero-recruit-profession','heroRecruitProfession','all'],['hero-recruit-root','heroRecruitRoot','all'],['hero-recruit-path','heroRecruitPath','all'],['native-recruit-status','nativeRecruitStatus','all']]){
  const field=root.querySelector('#'+id);
  uiState[key]=field?.value??uiState[key]??defaultValue;
 }
 uiState.heroRecruitDraft=uiState.heroRecruitQuery;
 uiState.heroPage=0;
 renderCurrent();
}
document.body.addEventListener('click', async event => {
  if(campaignSwitching){event.preventDefault();return;}
  const hudButton=event.target.closest('[data-hud-action],[data-hud-key]');
  if(hudButton){setHud(hudButton.dataset.hudAction||'toggle',hudButton.dataset.hudKey);return;}
  if(hudMenuOpen&&!event.target.closest('#hud-controller')){hudMenuOpen=false;applyHud();}
  if(worldDragSuppress&&event.target.closest('[data-world-map]')){event.preventDefault();return;}
  if(cityDragSuppress&&event.target.closest('.art01-camera')){event.preventDefault();return;}
  if(event.target.closest('.art01-camera')&&!event.target.closest('button')&&(uiState.cityBuildingId||uiState.cityPlotId)){uiState.cityBuildingId=null;uiState.cityPlotId=null;renderCitySelection();return;}
  const artifactBookButton=event.target.closest('[data-inv09-open-artifacts]');
  if(game&&artifactBookButton){
    const heroId=artifactBookButton.dataset.inv09OpenArtifacts;
    document.querySelector('#inv09-artifact-book')?.remove();
    const d=document.createElement('dialog');d.id='inv09-artifact-book';d.className='hero-gear-action-dialog inv09-set-book-dialog inv09-artifact-book-dialog';d.setAttribute('aria-label','Thư tịch pháp bảo');
    const draw=selected=>{d.innerHTML=renderArtifactBook(game,heroId,selected);};
    draw();d.addEventListener('change',e=>{if(e.target.matches('[data-inv09-artifact-choice]')){draw(e.target.value);d.querySelector('[data-inv09-artifact-choice]')?.focus({preventScroll:true});}});
    d.addEventListener('click',e=>{if(e.target.closest('[data-inv09-close-artifacts]'))d.close();});
    d.addEventListener('close',()=>{d.remove();artifactBookButton.focus({preventScroll:true});},{once:true});document.body.append(d);d.showModal();return;
  }
  const setBookButton=event.target.closest('[data-inv09-open-sets]');
  if(game&&setBookButton){
    const heroId=setBookButton.dataset.inv09OpenSets;
    document.querySelector('#inv09-set-book')?.remove();
    const d=document.createElement('dialog');d.id='inv09-set-book';d.className='hero-gear-action-dialog inv09-set-book-dialog';d.setAttribute('aria-label','Cộng hưởng đồ bộ');
    const draw=(selected)=>{d.innerHTML=renderEquipmentSetBook(game,heroId,selected);};
    draw();d.addEventListener('change',e=>{if(e.target.matches('[data-inv09-set-choice]')){draw(e.target.value);d.querySelector('[data-inv09-set-choice]')?.focus({preventScroll:true});}});
    d.addEventListener('click',e=>{if(e.target.closest('[data-inv09-close-sets]'))d.close();});
    d.addEventListener('close',()=>{d.remove();setBookButton.focus({preventScroll:true});},{once:true});document.body.append(d);d.showModal();return;
  }
  const heroSupportSummary=event.target.closest('.hero-support-drawer > summary');
  if(heroSupportSummary){event.preventDefault();uiState.heroSupportOpen=false;clearStudioAccents();clearRecruitReceipts();renderCurrent();return;}
  const tradeButton=event.target.closest('[data-trade-resource],[data-trade-amount],[data-trade-swap]');
  if(game&&tradeButton){const form=tradeButton.closest('form[data-form="trade"]');if(!form)return;const from=form.elements.namedItem('from'),to=form.elements.namedItem('to'),amount=form.elements.namedItem('amount');if(tradeButton.hasAttribute('data-trade-swap')){[from.value,to.value]=[to.value,from.value];}else if(tradeButton.dataset.tradeResource){const field=tradeButton.dataset.tradeSide==='from'?from:to,other=field===from?to:from,old=field.value;field.value=tradeButton.dataset.tradeResource;if(other.value===field.value)other.value=old;}else{amount.value=tradeButton.dataset.tradeAmount==='max'?form.dataset.tradeMax:tradeButton.dataset.tradeAmount;}rememberTradeDraft(form);refreshTradeQuote(game);return;}
  const countButton=event.target.closest('[data-army-count]');if(countButton){const input=document.querySelector('#train-count'),id=document.querySelector('.b16-family-list [data-army-unit][aria-pressed="true"]')?.dataset.armyUnit||uiState.armySelected,site=document.querySelector('#train-barracks')?.value;if(input&&id&&game){const batch=quoteTraining(game,id,1)?.batchSize||1,q=quoteTrainingOrder(game,id,batch,site||null),base=Math.floor(Math.max(0,Number(input.value)||0)/batch)*batch,next=countButton.dataset.armyCount==='max'?(q?.maxCount||0):/^\d+$/.test(countButton.dataset.armyCount)?Math.min(Number(countButton.dataset.armyCount),q?.maxCount||0):base+(countButton.dataset.armyCount==='plus'?batch:-batch);input.value=String(Math.max(0,Math.min(Math.floor(500/batch)*batch,Math.floor(next/batch)*batch)));refreshArmyQuote();playChime();}return;}
  const armyTab=event.target.closest('[data-army-tab]');if(armyTab){uiState.armyTab=armyTab.dataset.armyTab;uiState.armyPage=0;if(armyTab.dataset.armySite)uiState.armySite=armyTab.dataset.armySite;if(uiState.armyTab==='train'&&!uiState.armySelected){uiState.armyFamily='all';}playChime();renderCurrent();return;}
  const armyFamily=event.target.closest('[data-army-family]');if(armyFamily){uiState.armyFamily=armyFamily.dataset.armyFamily;uiState.armyPage=0;uiState.armySelected=armyFamily.dataset.armyFirstUnit||null;playChime();renderCurrent();document.querySelector('[data-army-unit][aria-pressed="true"]')?.focus({preventScroll:true});return;}
  const armyUnit=event.target.closest('[data-army-unit]');if(armyUnit){uiState.armySelected=armyUnit.dataset.armyUnit;playChime();renderCurrent();document.querySelector('[data-army-unit="'+CSS.escape(uiState.armySelected)+'"]')?.focus({preventScroll:true});return;}
  const armyPage=event.target.closest('[data-army-page]');if(armyPage){uiState.armyPage=Math.max(0,Number(armyPage.dataset.armyPage)||0);if(armyPage.dataset.armyFirstUnit)uiState.armySelected=armyPage.dataset.armyFirstUnit;playChime();renderCurrent();return;}
  const worldPaneChoice=event.target.closest('[data-world-pane-choice]');if(worldPaneChoice){uiState.worldPane=worldPaneChoice.dataset.worldPaneChoice;renderCurrent();return;}
  const bagTabChoice=event.target.closest('[data-bag-tab]');if(bagTabChoice){uiState.bagDetailOpen=false;uiState.bagTab=bagTabChoice.dataset.bagTab;renderCurrent();return;}
  const troopFocus=event.target.closest('[data-p02-troop-focus]');
  if(troopFocus){const input=document.querySelector('[data-source-troop="'+CSS.escape(troopFocus.dataset.p02TroopFocus)+'"]');input?.focus({preventScroll:true});input?.select();return;}
  const forgeJump=event.target.closest('.hero01-studio [data-h01-forge-jump]');
  if(forgeJump&&!forgeJump.disabled&&activeView==='heroes'){
    const hero=game?.heroes?.find(h=>h.id===forgeJump.dataset.h01ForgeHero),page=Number(forgeJump.dataset.h01ForgeJump);
    if(hero&&Number.isInteger(page)&&page>=0&&page<Object.values(hero.equipment||{}).filter(Boolean).length){uiState.selectedHeroId=hero.id;uiState.heroTab='gear';uiState.heroGearPage=page;renderCurrent();document.querySelector('.hero01-studio .native-forge-item')?.focus({preventScroll:true})}return;
  }
  const potentialItem=event.target.closest('[data-potential-item]');if(potentialItem){if(potentialItem.disabled)return;const item=ITEMS.find(x=>x.id===potentialItem.dataset.potentialItem);if(item&&window.confirm('Dùng '+potentialItem.dataset.cost+' '+item.name+'? '+potentialItem.dataset.description))await perform('useItem',{itemId:item.id,heroId:potentialItem.dataset.hero});return;}
  if(event.target.closest('[data-hero-potential]')){uiState.heroTab='growth';uiState.p02GrowthTab='potential';renderCurrent();document.querySelector('[data-p02-growth-tab="potential"]')?.focus({preventScroll:true});return;}
  const artifactArt=event.target.closest('.g08-artifact-layout>article[data-h01-artifact-state="equipped"] img[data-item-art-id]');if(artifactArt){artifactArt.closest('article')?.querySelector('[data-hero-gear-slot]')?.click();return;}
  const heroGearSlotChoice=event.target.closest('[data-hero-gear-slot]');
  if(heroGearSlotChoice){
    const slot=heroGearSlotChoice.dataset.heroGearSlot,heroId=heroGearSlotChoice.dataset.hero||uiState.selectedHeroId||game?.heroes?.[0]?.id;
    const artifactSlot=heroGearSlotChoice.dataset.artifactSlot||null,actualSlot=artifactSlot||slot;
    const openBag=()=>{uiState.bagDetailOpen=false;uiState.bagTab='bag';uiState.bagSlot=slot;uiState.bagFilter=slot==='artifact'?'artifact':'gear';uiState.bagPage=0;uiState.bagSelected=null;if(nativePreview)uiState.nativeBagQuery='';uiState.equipHeroId=heroId;uiState.equipArtifactSlot=artifactSlot;setView('inventory');};
    const h=game?.heroes?.find(x=>x.id===heroId),item=ITEMS.find(x=>x.id===h?.equipment?.[actualSlot]);
    if(nativePreview&&item){
      document.querySelector('#hero-gear-action-dialog')?.remove();
      const d=document.createElement('dialog');d.id='hero-gear-action-dialog';d.className='hero-gear-action-dialog';d.setAttribute('aria-label',item.name);
      const heading=document.createElement('h2');heading.textContent=item.name;
      const state=document.createElement('p');state.textContent='Đang trang bị · '+(HEROES.find(x=>x.id===heroId)?.name||'Thần tiên');
      const origin=heroGearSlotChoice;let artifactIdentity=null;
      if(artifactSlot){d.classList.add('g08-artifact-action-dialog');artifactIdentity=document.createElement('div');artifactIdentity.className='g08-artifact-action-identity';const imageSource=origin.closest('article')?.querySelector('img[data-item-art-id]');if(imageSource){const im=document.createElement('img');im.className='g08-artifact-action-art';im.alt=item.name;im.src=imageSource.currentSrc||imageSource.src;const crop=imageSource.style.objectViewBox||getComputedStyle(imageSource).objectViewBox;if(crop&&crop!=='none')im.style.objectViewBox=crop;artifactIdentity.append(im);}const copy=document.createElement('div');const quality=document.createElement('small');quality.textContent=item.mobileQuality&&item.mobileQuality!=='UNKNOWN'?item.mobileQuality:'Bậc nội bộ '+(item.tier||1);copy.append(heading,quality,state);artifactIdentity.append(copy);}
      const actions=document.createElement('div');actions.className='hero-gear-dialog-actions';
      const btn=(label,fn,disabled=false)=>{const b=document.createElement('button');b.type='button';b.className='button small';b.textContent=label;b.disabled=disabled;b.addEventListener('click',fn);return b;};
      d.addEventListener('close',()=>{d.remove();if(origin.isConnected)origin.focus({preventScroll:true});},{once:true});
      actions.append(btn('Đổi / so sánh',()=>{d.close();openBag();}),btn('Tháo về túi',async()=>{if(await perform(artifactSlot?'unequipArtifact':'unequipGear',{heroId,slot:actualSlot}))d.close();},Boolean(game.queues.march)),btn('Đóng',()=>d.close()));
      if(artifactIdentity){const body=document.createElement('section');body.className='h01-artifact-action-body';const facts=document.createElement('div');facts.className='h01-inspector-facts';const effectTitle=document.createElement('h3');effectTitle.textContent='Công dụng hiện tại';facts.append(effectTitle);const raw=String(origin.closest('article')?.dataset.gearTip||'').split('\n');let effect=false;for(const line of raw.slice(2)){if(line==='Công dụng:'||line==='Chỉ số gốc:'){effect=true;continue}if(line==='Hồ sơ nguồn:')break;if(effect&&line&&!/^Nhấp|^Ảnh|^ID nguồn/.test(line)){const p=document.createElement('p');p.textContent=line;facts.append(p)}}const evo=origin.closest('article')?.querySelector('.gear-artifact-evolution');if(evo){const path=document.createElement('details');path.className='h01-inspector-path h01-artifact-path-disclosure';const label=document.createElement('summary');label.textContent='Lộ trình tiến hóa';path.append(label);for(const source of evo.querySelectorAll('.native-artifact-branch')){const row=source.cloneNode(true);for(const control of row.querySelectorAll('button[data-action="evolveArtifact"]')){const data={heroId:control.dataset.hero,itemId:control.dataset.item,branch:control.dataset.branch};control.removeAttribute('data-action');control.addEventListener('click',async e=>{e.stopPropagation();if(await perform('evolveArtifact',data))d.close()});}path.append(row)}body.append(facts,path)}else body.append(facts);d.append(artifactIdentity,body,actions)}else{
       d.classList.add('g08-artifact-action-dialog','h01-gear-action-dialog');
       const identity=document.createElement('div');identity.className='g08-artifact-action-identity';
       const source=origin.querySelector('img[data-item-art-id]');if(source){const im=document.createElement('img');im.className='g08-artifact-action-art';im.alt=item.name;im.src=source.currentSrc||source.src;const crop=source.style.objectViewBox||getComputedStyle(source).objectViewBox;if(crop&&crop!=='none')im.style.objectViewBox=crop;identity.append(im)}
       const copy=document.createElement('div');const quality=document.createElement('small');quality.textContent=item.mobileQuality&&item.mobileQuality!=='UNKNOWN'?item.mobileQuality:'Bậc '+(item.tier||1);copy.append(heading,quality,state);identity.append(copy);
       const body=document.createElement('section');body.className='h01-artifact-action-body';const facts=document.createElement('div');facts.className='h01-inspector-facts';const title=document.createElement('h3');title.textContent='Trang bị hiện tại';facts.append(title);
       const p=h.gearEnhancements?.[item.id]||{};const details=document.createElement('p');details.textContent='Cường hóa +'+(p.rank||0)+' · '+(p.stars||0)+'★ · Ngọc '+(p.gems||[]).length+' · Bền '+(h.combatDurability?.[item.id]??100)+'%';facts.append(details);
       const stats=document.createElement('p');stats.textContent=Array.isArray(item.mobileStats)&&item.mobileStats.length?item.mobileStats.map(v=>v.join(' ')).join(' · '):item.effect||'Xem so sánh khi chọn món thay thế.';facts.append(stats);body.append(facts);d.append(identity,body,actions)
      }document.body.append(d);d.showModal();return;
    }
    openBag();return;
  }
  const clearBagSlot=event.target.closest('[data-clear-bag-slot]');if(clearBagSlot){uiState.bagDetailOpen=false;uiState.bagSlot=null;uiState.bagFilter='all';uiState.bagPage=0;uiState.bagSelected=null;uiState.equipArtifactSlot=null;renderCurrent();return;}
  const bagFilterChoice=event.target.closest('[data-bag-filter]');if(bagFilterChoice){uiState.bagDetailOpen=false;uiState.bagFilter=bagFilterChoice.dataset.bagFilter;uiState.bagSlot=null;uiState.equipArtifactSlot=null;uiState.bagPage=0;uiState.bagSelected=null;renderCurrent();return;}
  if(event.target.closest('[data-bag-close]')){const id=uiState.bagSelected;uiState.bagDetailOpen=false;renderCurrent();document.querySelector('[data-bag-item="'+CSS.escape(id||'')+'"]')?.focus({preventScroll:true});return;}
  const bagItemChoice=event.target.closest('[data-bag-item]');if(bagItemChoice){uiState.bagSelected=bagItemChoice.dataset.bagItem;uiState.bagCopyId=null;uiState.bagDetailOpen=true;renderCurrent();return;}
  const eventTabChoice=event.target.closest('[data-event-tab]');
  if(eventTabChoice){uiState.eventTab=eventTabChoice.dataset.eventTab;renderCurrent();return;}
  const growthChoice=event.target.closest('[data-p02-growth-tab]');
  if(growthChoice){uiState.p02GrowthTab=growthChoice.dataset.p02GrowthTab;renderCurrent();document.querySelector('[data-p02-growth-tab="'+CSS.escape(uiState.p02GrowthTab)+'"]')?.focus({preventScroll:true});return;}
  const rosterToggle=event.target.closest('[data-hero-roster-toggle]');if(rosterToggle){uiState.heroRosterOpen=!uiState.heroRosterOpen;renderCurrent();document.querySelector('[data-hero-roster-toggle]')?.focus({preventScroll:true});return;}
  const workspaceEntry=event.target.closest('[data-hero-workspace-entry]');if(workspaceEntry){uiState.heroRosterOpen=false;const id=workspaceEntry.dataset.heroWorkspaceEntry;if(uiState.heroTab!==id){uiState.heroTab=id;if(id==='growth')uiState.p02GrowthTab='cultivation';}renderCurrent();document.querySelector('[data-hero-workspace-entry="'+CSS.escape(id)+'"]')?.focus({preventScroll:true});return;}
  const v2Tab=event.target.closest('[data-hero-v2-tab]');if(v2Tab){uiState.heroRosterOpen=false;const tab=v2Tab.dataset.heroV2Tab,sub=v2Tab.dataset.heroV2Sub;uiState.heroTab=tab;uiState.p02GrowthTab=sub;renderCurrent();document.querySelector('[data-hero-v2-tab="'+CSS.escape(tab)+'"][data-hero-v2-sub="'+CSS.escape(sub)+'"]')?.focus({preventScroll:true});return;}
  const heroTabChoice=event.target.closest('[data-live-hero-tab]');
  if(heroTabChoice){uiState.heroRosterOpen=false;uiState.heroTab=heroTabChoice.dataset.liveHeroTab;if(uiState.heroTab==='growth')uiState.p02GrowthTab='cultivation';renderCurrent();document.querySelector('[data-live-hero-tab="'+CSS.escape(uiState.heroTab)+'"]')?.focus({preventScroll:true});return;}
  const heroChoice=event.target.closest('[data-select-hero]');
  if(heroChoice){uiState.heroRosterOpen=false;const changed=uiState.selectedHeroId!==heroChoice.dataset.selectHero;uiState.selectedHeroId=heroChoice.dataset.selectHero;for(const key of ['heroGearPage','heroTroopPage','heroMatrixPage','heroSkillPage','heroTitlePage'])uiState[key]=0;renderCurrent();const selected=document.querySelector('[data-hero-roster-toggle]')||document.querySelector('[data-select-hero="'+CSS.escape(uiState.selectedHeroId)+'"]');selected?.focus({preventScroll:true});if(changed)studioAccent(selected);return;}
  const recruitPane=event.target.closest('[data-open-hero-support]');
  if(recruitPane){uiState.heroSupportOpen=true;uiState.heroPage=0;renderCurrent();return;}
  if(event.target.closest('[data-hero-recruit-search]')){event.preventDefault();applyHeroRecruitFilters();return;}
  if(event.target.closest('[data-quick-views]')){hudMenuOpen=false;applyHud();openQuickViews();return;}
  const turnToggle=event.target.closest('[data-turn-mode]');
  if(turnToggle){
   const c=turnContext();if(!c)return;
   const next=!turnMode(c),r=turnRecord(c);turnModes.set(c.battleKey,next);r.autoWait=1000;r.failed=false;
   try{sessionStorage.setItem('dacky-turn-mode:'+c.battleKey,next?'auto':'manual');}catch{}
   paintTurnClock(c,r,next);return;
  }
  const route=event.target.closest('[data-r3-jump]');
  if(route){document.querySelector('#primary-nav [data-view="'+route.dataset.r3Jump+'"]')?.click();return;}
  const proxy=event.target.closest('[data-plan-slot],[data-plan-leader]');
  if(proxy){
   const c=turnContext();
   if(!c||!c.stage.contains(proxy)||(!c.ready&&c.stage.dataset.orderPlaying!=='1'))return;
   const slot=proxy.dataset.planSlot,kind=slot==null?'switch':'artifact-card';
   prepareOrder(c,c.stage.querySelectorAll('[data-battle-choice="'+kind+'"]')[Number(slot??proxy.dataset.planLeader)]);
   return;
  }
  const plan=event.target.closest('[data-next-stance]');
  if(plan){
   const c=turnContext();
   if(c&&c.stage.contains(plan))prepareOrder(c,c.stage.querySelector('[data-battle-choice="stance"][data-value="'+plan.dataset.nextStance+'"]'));
   return;
  }
  const battleChoice=event.target.closest('[data-battle-choice]');
  if(battleChoice){
    const c=turnContext();if(c?.ready&&c.stage.contains(battleChoice))prepareOrder(c,battleChoice);
    return;
  }
  const speedButton=event.target.closest('[data-action="battleSpeed"]');
  if(speedButton){const prior=uiState.battleSpeed||1;uiState.battleSpeed=prior===1?2:prior===2?4:1;const stage=speedButton.closest('.battle-theater');stage?.style.setProperty('--battle-speed',uiState.battleSpeed);stage?.querySelectorAll('[data-anim-ms]:not([data-effect-event])').forEach(node=>{node.style.animationDuration=`${Number(node.dataset.animMs)/uiState.battleSpeed}ms`;});speedButton.textContent=`${uiState.battleSpeed}× tốc độ`;return;}
  const reportChoice=event.target.closest('[data-p10-report-choice]');if(game&&reportChoice){acknowledgeBattleNotices(game,reportChoice.dataset.p10ReportChoice);return;}
  const viewButton = event.target.closest('[data-view]');
  if (viewButton) { setView(viewButton.dataset.view); return; }
  const button = event.target.closest('[data-action]');
  if (!button || button.disabled) return;
  const action = button.dataset.action;
  if (action.startsWith('view-')) { const view=action.slice(5),intent=view==='heroes'&&button.dataset.intent==='recruit'?'recruit':null;if(intent){uiState.heroRecruitQuery=String(button.dataset.heroQuery||'').slice(0,80);uiState.heroRecruitDraft=uiState.heroRecruitQuery;uiState.heroRecruitQuality='all';uiState.heroRecruitProfession='all';uiState.heroRecruitRoot='all';uiState.heroRecruitPath='all';uiState.nativeRecruitStatus='all';}setView(view,true,intent); return; }
  switch(action) {
    case 'planConvoy':case 'quoteConvoy':{event.preventDefault();refreshP03Convoy(game,button.closest('form[data-form="convoy"]'),action==='planConvoy');return;}
    case 'questNavigate': {try{return openQuestDestination(JSON.parse(button.dataset.questObjective||'null'));}catch(error){showToast(error.message||'Không mở được mục tiêu nhiệm vụ.','warning');return;}}
    case 'catalogPage': {
      const key=button.dataset.pageKey;
      if(['heroRosterPage','heroGearPage','heroMatrixPage','heroSkillPage','heroTitlePage','heroTroopPage','heroPage','bagPage','forgePage','consumablePage','questPage','mountainPage','sourcePage','legacyGameplayPage','artifactPage'].includes(key)){if(key==='bagPage')uiState.bagDetailOpen=false;uiState[key]=Math.max(0,Number(button.dataset.page)||0);renderCurrent();}
      return;
    }
    case 'selectNode': {const n=map02Nodes.find(n=>n.id===button.dataset.node);if(!n)return;uiState.nodeId=n.id;uiState.chapter=n.chapter;uiState.mapTile=null;uiState.mapInspector=true;renderCurrent();return;}
    case 'territoryHome':uiState.mapCenterX=TERRITORY_HOME.x;uiState.mapCenterY=TERRITORY_HOME.y;uiState.mapZoom=.85;uiState.mapTile={col:TERRITORY_HOME.col,row:TERRITORY_HOME.row,x:TERRITORY_HOME.x,y:TERRITORY_HOME.y};uiState.mapInspector=true;renderCurrent();return;
    case 'opsOpen':uiState.opsOpen=true;renderOperations(game,true,uiState.opsTab);return;
    case 'opsClose':uiState.opsOpen=false;renderOperations(game,false,uiState.opsTab);return;
    case 'opsTab':uiState.opsTab=button.dataset.opsTab;renderOperations(game,true,uiState.opsTab);return;
    case 'opsLeaveBattle':uiState.battleSuppressed=true;uiState.battleDraft=null;uiState.opsOpen=true;uiState.opsTab='army';renderCurrent();return;
    case 'opsRecall':return perform('recallArmy',{armyId:button.dataset.armyId,armyVersion:Number(button.dataset.armyVersion)});
    case 'opsBattle':case 'opsOccupation':case 'opsLocateArmy':case 'opsLocateTarget':case 'g03Select':{
      const q=g03Orders(game).find(q=>q.armyId===button.dataset.armyId);if(!q)return showToast('Quân lệnh đã hoàn tất','warning');
      if(action==='opsBattle'&&!awaitingBattle(q))return showToast('Đạo quân chưa đến hoặc đã kết thúc','warning');
      uiState.opsOpen=false;uiState.battleDraft=null;if(button.closest('.farm-floor-card'))uiState.g03Open=true;
      if(button.dataset.armyVersion!=null&&Number(button.dataset.armyVersion)!==q.version)return showToast('Quân lệnh đã thay đổi; mở lại Quân lệnh.','warning');
      if(action==='opsLocateArmy'||action==='opsLocateTarget'||awaitingGarrison(q)){setView('world');const dest=q.phase==='RETURNING'?q.returnCityId:q.nodeId,last=q.route?.cells?.at(-1),n=territorySite(dest,game)||(last&&territoryAt(last[0],last[1],game));if(n){uiState.mapCenterX=n.mapX;uiState.mapCenterY=n.mapY;uiState.mapZoom=1.05;uiState.mapToolsOpen=false;if(n.territoryGenerated||n.capital||n.specialMountain)uiState.mapTile={col:n.mapCol,row:n.mapRow,x:n.mapX,y:n.mapY};else{uiState.nodeId=n.id;uiState.mapTile=null;uiState.chapter=n.chapter;}uiState.mapInspector=true;}}
      if(action==='opsLocateArmy'){
       const p=marchPosition(q,game.lastTickAt);
       if(p){uiState.mapCenterX=p.x;uiState.mapCenterY=p.y;uiState.mapZoom=1.05;uiState.mapInspector=false;}
      }
      uiState.battleSuppressed=action==='opsLocateArmy'||action==='opsLocateTarget'||!awaitingBattle(q);
      await perform('selectArmy',{armyId:q.armyId});if(awaitingGarrison(q))document.querySelector('[data-action="confirmOccupation"]')?.scrollIntoView({block:'nearest'});return;
    }
    case 'opsBuild':{
      const city=button.dataset.city,id=button.dataset.building,plot=button.dataset.plot;setView('city');
      if(city!=='capital'){const drawer=document.querySelector('.city-management-drawer');if(drawer&&!drawer.open)drawer.querySelector('summary')?.click();return;}
      const site=plot||cityPrimarySite(game,id),zone=site?cityPlotZone(site):CITY_OUTER_IDS.includes(outerConstructionFamily(id))?'outer':'inner';uiState.cityZone=zone||'inner';uiState.cityInnerPage=cityInnerPage(site);uiState.cityPlotId=site||null;uiState.cityBuildingId=site?null:id;uiState.cityResetCamera=true;renderCurrent();return;
    }
    case 'opsGoto':{
      const v=button.dataset.target;if(v==='heroes'){uiState.selectedHeroId=button.dataset.hero;uiState.heroRosterPage=Math.floor(Math.max(0,game.heroes.findIndex(h=>h.id===button.dataset.hero))/(innerHeight<500?3:6));uiState.heroTab=button.dataset.heroTab==='formation'?'formation':'growth';uiState.p02GrowthTab='cultivation';uiState.nativeRosterAssignment='all';uiState.nativeRosterQuery='';}
      if(v==='army')uiState.armyTab='queue';setView(v);if(v==='city'&&button.dataset.city!=='capital'){const drawer=document.querySelector('.city-management-drawer');if(drawer&&!drawer.open)drawer.querySelector('summary')?.click();}return;
    }
    case 'g03Recall':return perform('recallArmy',{armyId:button.dataset.armyId,armyVersion:Number(button.dataset.armyVersion)});
    case 'g03Supply':return launchCommand({mode:'supplyArmy',armyId:button.dataset.armyId,armyVersion:Number(button.dataset.armyVersion)});
    case 'marchFillMax': {const prefix=button.dataset.prefix,unit=document.querySelector('#'+prefix+'-unit')?.value,input=document.querySelector('#'+prefix+'-count');if(input&&unit){input.value=String(Math.min(game.army[unit]||0,marchTroopCapacity(game,unit)));}return;}
    case 'armyFormation':{const h=game.heroes.find(x=>x.id===uiState.selectedHeroId)||game.heroes.find(x=>x.assigned)||game.heroes[0];if(!h)return;uiState.selectedHeroId=h.id;uiState.heroRosterPage=Math.floor(game.heroes.indexOf(h)/(innerHeight<500?3:6));uiState.heroTab='formation';uiState.heroSupportOpen=false;uiState.nativeRosterQuery='';uiState.nativeRosterAssignment='all';uiState.heroReturnArmy=true;setView('heroes');return;}
    case 'armyReturn':uiState.heroReturnArmy=false;setView('army');return;
    case 'g03Compose':return launchCommand({mode:'march',nodeId:button.dataset.node,territoryOrder:button.dataset.order||undefined,combatMode:uiState.combatMode});
    case 'g03Max': {refreshG03Dispatch(true);return;}
    case 'g03PickReady':case 'g03PickOwned': {const all=[...document.querySelectorAll('[data-g03-hero-toggle]')],match=all.filter(x=>action==='g03PickOwned'?x.dataset.owned==='true':x.dataset.ready==='true'),fallback=action==='g03PickReady'&&!match.length?all.filter(x=>x.dataset.owned==='false'):match,ids=new Set(fallback.slice(0,deploymentCapacity(game)).map(x=>x.dataset.g03HeroToggle));for(const x of all)x.checked=ids.has(x.dataset.g03HeroToggle);refreshG03Dispatch(true);return;}
    case 'g03March':case 'g03Manual':case 'g03Raid':case 'g03Owned':case 'g03Redeploy': {refreshG03Dispatch();const originCityId=document.querySelector('#g03-origin')?.value,commanderIds=[...document.querySelector('#g03-hero').selectedOptions].map(o=>o.value),troop=document.querySelector('#g03-unit')?.value,count=Number(document.querySelector('#g03-count')?.value),extraRations=Number(document.querySelector('#g03-extra')?.value)||0;if(!commanderIds.length)return showToast('Chọn ít nhất một thần tiên.','warning');if(action!=='g03Owned'&&(!Number.isSafeInteger(count)||count<1||count>quoteDispatchTroops(game,originCityId,commanderIds,troop)))return showToast('Quân số vượt thống suất hoặc đội đã phối binh.','warning');const data={originCityId,commanderIds,extraRations,...(action==='g03Owned'?{sourceOwned:true}:{troops:{[troop]:count}})};if(action==='g03Redeploy')return perform('redeployArmy',{...data,destinationCityId:document.querySelector('#g03-destination')?.value});return launchCommand({mode:'march',nodeId:button.dataset.node,territoryOrder:button.dataset.order||undefined,originCityId,commanderIds,sourceOwned:action==='g03Owned',troopId:troop,count,extraRations,combatMode:['g03Manual','g03Owned','g03Raid'].includes(action)?'squad':'squad-auto'});}
    case 'confirmOccupation': return perform(action,{armyId:button.dataset.armyId,armyVersion:Number(button.dataset.armyVersion),troopId:document.querySelector('#occupation-unit')?.value,count:Number(document.querySelector('#occupation-count')?.value)});
    case 'cancelOccupation': return perform(action,{armyId:button.dataset.armyId,armyVersion:Number(button.dataset.armyVersion)});
    case 'supplyLand':return launchCommand({mode:'supplyLand',nodeId:button.dataset.node});
    case 'territoryScout':return perform(action,{nodeId:button.dataset.node});
    case 'territoryAbandon':case 'territoryGarrison':case 'territoryRecall':return launchCommand({mode:action,nodeId:button.dataset.node});
    case 'territoryRaid':case 'territoryCapture':return launchCommand({mode:'march',nodeId:button.dataset.node,territoryOrder:action==='territoryRaid'?'raid':'capture',combatMode:uiState.combatMode});
    case 'mapCityOpen':uiState.mapCityDestination=button.dataset.node;uiState.mapToolsOpen=false;uiState.mapInspector=true;renderCurrent();return;
    case 'mapCityBack':uiState.mapCityDestination=null;renderCurrent();return;
    case 'mapShrineSelect':{const n=territorySite(button.dataset.node,game);if(!n?.specialMountain)return;uiState.mapTile={col:n.mapCol,row:n.mapRow,x:n.mapX,y:n.mapY};uiState.mapInspector=true;renderCurrent();return;}
    case 'mapShrineOpen':uiState.elflandSourceID=Number(button.dataset.sourceId);uiState.elflandFromWorld=true;uiState.mountainReadyOnly=false;uiState.farmMountainFilter='all';uiState.mapManagement=null;setView('pve');document.querySelector('.native-deck-tab[aria-label="Chinh phạt"]')?.click();return;
    case 'challengeOpen':{const tab=button.dataset.challengeTab;if(!['Tuyến chinh phục','Chiến công → trang bị'].includes(tab))return;document.querySelector('.native-deck-tab[aria-label="'+tab+'"]')?.click();return;}
    case 'mountainOpen':uiState.elflandFromWorld=false;setView('pve');document.querySelector('.native-deck-tab[aria-label="Chinh phạt"]')?.click();return;
    case 'mountainBack':uiState.elflandFromWorld=false;setView('world');return;
    case 'mountainFilter':uiState.mountainReadyOnly=button.dataset.ready==='true';uiState.farmMountainFilter=button.dataset.farmFilter||(uiState.mountainReadyOnly?'ready':'all');renderCurrent();return;
    case 'mountainSuggest':{const q=suggestFarmMountain(game,unlockedChapter(game));if(!q)return showToast('Chưa có Tiên Sơn đã mở không trùng quân lệnh.','warning');uiState.elflandSourceID=q.location.ElflandID;uiState.mountainReadyOnly=g03Orders(game).length<g03Slots(game);uiState.farmMountainFilter=uiState.mountainReadyOnly?'ready':'all';uiState.elflandFromWorld=false;renderCurrent();return;}
    case 'fgOpen':setView('pve');document.querySelector('.native-deck-tab[aria-label="Phong Thần Tháp"]')?.click();return;
    case 'fgOverview':document.querySelector('.native-deck-tab[aria-label="Chọn thử thách"]')?.click();return;
    case 'mapGrid':uiState.mapGrid=uiState.mapGrid!==true;renderCurrent();return;
    case 'mapGoCoordinate':{const cx=document.querySelector('#map11-col')?.value,cy=document.querySelector('#map11-row')?.value,x=Number(cx),y=Number(cy);if(!cx||!cy||!Number.isInteger(x)||!Number.isInteger(y)||x<0||x>511||y<0||y>511){showToast('Tọa độ phải từ 0 đến 511.','warning');return;}let n=territoryAt(x,y,game);if(n?.landmarkReserved)n=territorySite(n.landmarkId,game)||n;if(!n)return;uiState.mapCenterX=n.mapX;uiState.mapCenterY=n.mapY;uiState.mapZoom=.85;uiState.mapInspector=true;uiState.mapToolsOpen=false;uiState.worldFocusTools=false;if(n.capital||n.territoryGenerated||n.specialMountain||n.landmarkReserved){uiState.mapTile={col:n.mapCol,row:n.mapRow,x:n.mapX,y:n.mapY};}else{uiState.nodeId=n.id;uiState.chapter=n.chapter;uiState.mapTile=null;}renderCurrent();return;}
    case 'mapLandKind':uiState.mapLandKind=button.dataset.kind;uiState.mapLandLevel='';renderCurrent();return;
    case 'mapFindLand':{const level=uiState.mapLandLevel==null||uiState.mapLandLevel===''?null:Number(uiState.mapLandLevel);const kind=uiState.mapLandKind==='bog'&&!Object.values(game.world.territory||{}).some(r=>r.terrain==='bog')?'flat':uiState.mapLandKind||'flat';const n=territoryFind(kind,level,uiState.mapCenterX,uiState.mapCenterY,uiState.mapTile?territoryAt(uiState.mapTile.col,uiState.mapTile.row,game)?.id:null,game,site=>{const status=uiState.mapLandStatus||'all';if(status==='all')return true;if(status==='owned')return territoryView(game,site,game.lastTickAt).owned;if(status==='recovering'){const v=territoryView(game,site,game.lastTickAt),record=game.world.territory?.[site.id];return !!record?.raidAt&&!v.owned&&!g03Target(game,site.id)&&(v.raidReadyAt>game.lastTickAt||v.stock<=0);}if(g03Target(game,site.id)||game.world.territoryThreat?.nodeId===site.id||Object.values(game.d08Runtime?.landMoves||{}).some(q=>q.nodeId===site.id&&q.status!=='STRANDED'))return false;try{validateTerritoryOrder(game,site.id,status,game.lastTickAt,unlockedChapter(game));return true}catch{return false}});if(!n){showToast('Không tìm thấy ô phù hợp.','warning');return;}uiState.mapCenterX=n.mapX;uiState.mapCenterY=n.mapY;uiState.mapZoom=1.05;if(n.territoryGenerated){uiState.mapTile={col:n.mapCol,row:n.mapRow,x:n.mapX,y:n.mapY};}else{uiState.nodeId=n.id;uiState.chapter=n.chapter;uiState.mapTile=null;}uiState.mapInspector=true;renderCurrent();return;}
    case 'mapManageLand':uiState.mapManagement='land';uiState.mapLandPage=0;renderCurrent();return;
    case 'mapLandPage':uiState.mapLandPage=Math.max(0,Number(button.dataset.page)||0);renderCurrent();return;
    case 'mapLandmarkFocus':{const n=territorySite(button.dataset.node,game);if(!n)return;uiState.mapManagement=null;uiState.mapCenterX=n.mapX;uiState.mapCenterY=n.mapY;uiState.mapZoom=.85;if(n.capital||n.specialMountain){uiState.mapTile={col:n.mapCol,row:n.mapRow,x:n.mapX,y:n.mapY};}else{uiState.nodeId=n.id;uiState.chapter=n.chapter;uiState.mapTile=null;}uiState.mapInspector=true;renderCurrent();return;}
    case 'mapLandFocus':{const n=territorySite(button.dataset.node,game);if(!n)return;uiState.mapManagement=null;uiState.mapCenterX=n.mapX;uiState.mapCenterY=n.mapY;uiState.mapZoom=1.05;if(n.territoryGenerated||n.capital||n.specialMountain)uiState.mapTile={col:n.mapCol,row:n.mapRow,x:n.mapX,y:n.mapY};else{uiState.nodeId=n.id;uiState.chapter=n.chapter;uiState.mapTile=null;}uiState.mapInspector=true;renderCurrent();return;}
    case 'mapManageSociety':uiState.mapManagement='society';renderCurrent();return;
    case 'mapManageMagic':uiState.mapManagement='magic';renderCurrent();return;
    case 'mapLandBack':case 'mapManageClose':uiState.mapManagement=null;renderCurrent();return;
    case 'worldFocus':uiState.worldFocus=true;uiState.worldFocusTools=false;uiState.worldFocusNav=false;uiState.mapInspector=false;uiState.g03Open=false;renderCurrent();return;
    case 'worldFocusExit':uiState.worldFocus=false;uiState.worldFocusTools=false;uiState.worldFocusNav=false;renderCurrent();return;
    case 'mapToolsToggle':uiState.mapToolsOpen=!uiState.mapToolsOpen;renderCurrent();return;
    case 'worldFocusTools':uiState.worldFocusTools=!uiState.worldFocusTools;uiState.mapToolsOpen=uiState.worldFocusTools;renderCurrent();return;
    case 'worldFocusArmy':uiState.g03Open=!uiState.g03Open;renderCurrent();return;
    case 'worldFocusNav':uiState.worldFocusNav=!uiState.worldFocusNav;applyHud();applyWorldCamera(document.querySelector('[data-world-map]'));return;
    case 'worldFocusHome':setView('city');return;
    case 'mapClose':uiState.mapCityDestination=null;uiState.mapInspector=false;renderCurrent();return;
    case 'mapOpen':uiState.mapInspector=true;renderCurrent();return;
    case 'mapReturnTarget':uiState.mapTile=null;renderCurrent();return;
    case 'mapZoomIn': {const z=Number(uiState.mapZoom)||.85;uiState.mapZoom=Math.min(1.8,z*(z<.4?1.65:1.2));applyWorldCamera(document.querySelector('[data-world-map]'));return;}
    case 'mapZoomOut': {const v=document.querySelector('[data-world-map]'),z=Number(uiState.mapZoom)||.85;if(v)uiState.mapZoom=Math.max(Math.min(v.clientWidth/MAP02_WORLD.width,v.clientHeight/MAP02_WORLD.height),z/(z<.4?1.65:1.2));applyWorldCamera(v);return;}
    case 'mapOverview':{const v=document.querySelector('[data-world-map]');if(v){uiState.mapZoom=Math.min(v.clientWidth/MAP02_WORLD.width,v.clientHeight/MAP02_WORLD.height);uiState.mapCenterX=MAP02_WORLD.width/2;uiState.mapCenterY=MAP02_WORLD.height/2;applyWorldCamera(v);}return;}
    case 'mapReset':{const n=(uiState.mapTile&&territoryAt(uiState.mapTile.col,uiState.mapTile.row,game))||map02Nodes.find(n=>n.id===uiState.nodeId)||map02Nodes[0];uiState.mapZoom=.85;uiState.mapCenterX=n.mapX;uiState.mapCenterY=n.mapY;applyWorldCamera(document.querySelector('[data-world-map]'));return;}
    case 'cityPlotSelect': {const id=button.dataset.plot,zone=cityPlotZone(id);if(!zone)return;closeCityManagement();
      const record=cityPlotRecord(game,id),target=uiState.cityBuildTarget,plan=target?cityConstructionPlan(game,target):null;
      const retain=!!target&&(record?.buildingId===target||plan?.empty.some(p=>p.id===id));
      if(!retain){uiState.cityQuestBuilding=null;uiState.cityBuildTarget=record?.buildingId||null;}const page=cityInnerPage(id);if((uiState.cityZone||'inner')!==zone||(zone==='inner'&&(uiState.cityInnerPage||1)!==page)){uiState.cityZone=zone;if(zone==='inner')uiState.cityInnerPage=page;uiState.cityResetCamera=true;}uiState.cityBuildingId=null;uiState.cityPlotId=id;uiState.cityDirectoryOpen=false;renderCitySelection();return;}
    case 'citySelect': closeCityManagement();uiState.cityQuestBuilding=null;uiState.cityBuildTarget=button.dataset.building;uiState.cityPlotId=null;uiState.cityBuildingId=button.dataset.building;uiState.cityDirectoryOpen=false;renderCitySelection();return;
    case 'cityZone': {closeCityManagement();const zone=button.dataset.zone==='palace'?'palace':button.dataset.zone==='outer'?'outer':'inner',page=button.dataset.zone==='inner2'?2:1;if((uiState.cityZone||'inner')===zone&&(zone==='outer'||(uiState.cityInnerPage||1)===page))return;uiState.cityZone=zone;if(zone==='inner')uiState.cityInnerPage=page;uiState.cityQuestBuilding=null;uiState.cityBuildTarget=null;uiState.cityBuildingId=null;uiState.cityPlotId=null;uiState.cityDirectoryOpen=false;uiState.cityResetCamera=true;renderCurrent();studioAccent(document.querySelector('.art06-zone-tabs [aria-pressed="true"]'));studioZoneAtmosphere();return;}
    case 'citySurvey': {
      const board=button.closest('[data-golden="1"]');
      uiState.revealCitySites=board.dataset.revealSites!=='true';
      board.dataset.revealSites=String(uiState.revealCitySites);
      button.setAttribute('aria-pressed',board.dataset.revealSites);
      return;
    }
    case 'cityPurpose': {
      const picker=button.closest('.city-plot-picker');
      for(const filter of picker.querySelectorAll('[data-purpose]'))filter.setAttribute('aria-pressed',String(filter===button));
      for(const item of picker.querySelectorAll('[data-group]'))item.hidden=button.dataset.purpose!=='all'&&item.dataset.group!==button.dataset.purpose;
      return;
    }
    case 'cityChooseType': {
      const id=button.dataset.building,site=button.dataset.plot,plan=cityConstructionPlan(game,id);
      if(!plan?.empty.some(p=>p.id===site)){showToast(button.closest('[data-golden="1"]')&&plan?.placementBlocked?'Công trình chính đang xây ở ô khác. Hãy đợi hoàn tất.':'Ô này không còn phù hợp.','warning');return;}
      uiState.cityQuestBuilding=null;uiState.cityBuildTarget=id;uiState.cityPlotId=site;uiState.cityBuildingId=null;uiState.cityDirectoryOpen=false;renderCitySelection();return;
    }
    case 'cityLocate': case 'cityBuildNew': case 'cityBuildSite': {
      closeCityManagement();uiState.cityQuestBuilding=null;
      if(!selectCityConstruction(button.dataset.building,action==='cityBuildNew'?'new':action==='cityBuildSite'?button.dataset.buildMode:'auto',action==='cityBuildSite'?button.dataset.plot:null))return;
      renderCurrent();centerSelectedCityPlot();return;
    }
    case 'cityUseBuilding': {
      const view=button.dataset.cityView,tab=button.dataset.cityTab||'';
      if(view==='manage'){
        clearCitySelection();renderCitySelection();
        const drawer=document.querySelector('.city-management-drawer'),content=drawer?.querySelector('.city-drawer-content');
        if(drawer&&content){
          drawer.open=true;uiState.cityManagementOpen=true;
          if(!content.childElementCount){content.innerHTML=cityManagementContent(game,Date.now());if(nativePreview)organizeNativeCity(drawer);}
          if(tab)drawer.querySelector('#native-city-tab-'+CSS.escape(tab))?.click();
        }
        return;
      }
      if(view==='army'&&['train','roster','catalog','queue'].includes(tab)){uiState.armyTab=tab;uiState.armyPage=0;}
      if(view==='inventory'&&['forge','merchant'].includes(tab)){uiState.bagTab=tab;uiState.bagDetailOpen=false;uiState.bagPage=0;uiState.forgePage=0;uiState.consumablePage=0;uiState.nativeBagQuery=button.dataset.cityItemQuery||'';}
      if(validViews.has(view))setView(view,true,tab);
      return;
    }
    case 'cityDirectory': closeCityManagement();uiState.cityBuildTarget=null;uiState.cityQuestBuilding=null;uiState.cityDirectoryOpen=!uiState.cityDirectoryOpen;uiState.cityBuildingId=null;uiState.cityPlotId=null;renderCitySelection();return;
    case 'cityGuide': {
      const guide=newPlayerGuide(game);
      if(guide.action==='upgrade'){return openQuestDestination({...guideQuestObjective(guide),kind:'building',id:guide.data.buildingId,goal:guide.objective?.goal??guide.buildTargetLevel});}
      if(!guide.action||guide.blocked){showToast(guide.reason||'Đang chờ tác vụ hoàn thành.','warning');return;}
      if(guide.action.startsWith('view-')){const objective=guideQuestObjective(guide);if(objective)return openQuestDestination(objective);setView(guide.action.slice(5));return;}
      if(guide.target){
        const n=territorySite(guide.target,game);
        if(n){uiState.mapCenterX=n.mapX;uiState.mapCenterY=n.mapY;uiState.mapZoom=1.05;uiState.mapTile={col:n.mapCol,row:n.mapRow,x:n.mapX,y:n.mapY};uiState.mapInspector=true;}
      }
      // Stay on the city so the next objective is visible immediately after
      // any queued action or manual battle has settled.
      if(activeView!=='city')setView('city');
      if(guide.action==='march')uiState.battleSuppressed=false;
      return perform(guide.action,guide.data,button);
    }
    case 'cityClose': closeCitySelection();return;
    case 'cityLabels': {const board=document.querySelector('.city-ux-r1');if(!board)return;uiState.cityLabelsAll=board.dataset.cityLabels!=='all';board.dataset.cityLabels=uiState.cityLabelsAll?'all':'compact';button.setAttribute('aria-pressed',String(uiState.cityLabelsAll));return;}
    case 'cityZoom': closeCityManagement();uiState.cityOverview=!uiState.cityOverview;uiState.cityResetCamera=true;renderCurrent();return;
    case 'cityCenter': {const camera=document.querySelector('.art01-camera');if(camera){camera.scrollLeft=(camera.scrollWidth-camera.clientWidth)/2;camera.scrollTop=(camera.scrollHeight-camera.clientHeight)/2;}}return;
    case 'demolishPlot': if(window.confirm('Phá dỡ công trình này? Không hoàn trả tài nguyên; sức chứa và sản lượng có thể giảm.'))return perform('demolishPlot',{plotId:button.dataset.plot});return;
    case 'speedConstruction': case 'finishConstruction': case 'cancelConstruction': return openConstructionDialog(action==='speedConstruction'?'speed':action==='finishConstruction'?'finish':'cancel',button.dataset.queueKey,Number(button.dataset.queueStart));
    case 'upgradePlot': return perform('upgradePlot',{plotId:button.dataset.plot,buildingId:button.dataset.building});
    case 'upgrade': return perform('upgrade',{buildingId:button.dataset.building});
    case 'upgradeCity': return perform('upgradeCity',{cityId:button.dataset.city});
    case 'upgradeSatelliteBuilding':return perform(action,{cityId:button.dataset.city,buildingId:button.dataset.building,plotId:button.dataset.plot});
    case 'paySalary':return perform(action,{});
    case 'setDefenseRoster':{const panel=button.closest('[data-governor-defense]');const groups=[...panel.querySelectorAll('[data-defense-slot]')].map(e=>({heroId:e.querySelector('[data-defense-hero]').value,unitId:e.querySelector('[data-defense-unit]').value,count:Number(e.querySelector('[data-defense-count]').value)})).filter(g=>g.heroId||g.unitId||g.count);return perform(action,{cityId:button.dataset.city,groups});}
    case 'setGovernorDefense':return perform(action,{cityId:button.dataset.city,enabled:button.dataset.enabled==='true'});
    case 'assignGovernor':{const selected=button.dataset.selectGovernor==='true',heroId=selected?button.closest('[data-governor-city]')?.querySelector('[data-governor-candidate]')?.value:button.dataset.hero||null;if(selected&&!heroId)return showToast('Chọn thần tiên để bổ nhiệm.','warning');return perform(action,{cityId:button.dataset.city,heroId,mode:button.dataset.mode||null});}
    case 'setSatelliteRole':return perform(action,{cityId:button.dataset.city,policyId:button.dataset.policy});
    case 'setNationalPolicy':case 'setCapitalRole':return perform(action,{policyId:button.dataset.policy});
    case 'setLaborAllocation':{const panel=button.closest('[data-p03-labor-city]');if(!panel)return;const mode=panel.querySelector('[data-p03-labor-mode]').value;const choices=mode==='MANUAL'?Object.fromEntries([...panel.querySelectorAll('[data-p03-manual]')].map(el=>[el.dataset.p03Manual,Number(el.value)])):mode==='PRIORITY'?Object.fromEntries([...panel.querySelectorAll('[data-p03-priority]')].map(el=>[el.dataset.p03Priority,el.value])):{};return perform(action,{cityId:panel.dataset.p03LaborCity,mode,choices});}
    case 'setSatelliteEconomy':return perform(action,{cityId:button.dataset.city,kind:button.dataset.kind,rate:Number(button.dataset.rate)});
    case 'setTaxPolicy': return perform('setTaxPolicy',{policy:button.dataset.policy});
    case 'redeemQuestVouchers': return perform('redeemQuestVouchers',{count:button.dataset.count||1});
    case 'setCosmetic': return perform('setCosmetic',{slot:button.dataset.slot,itemId:document.querySelector('[data-cosmetic="'+button.dataset.slot+'"]')?.value||null});
    case 'train': {const count=document.querySelector('#train-count')?.value||button.dataset.count;if(!Number.isInteger(Number(count))||Number(count)<1||Number(count)>500){showToast('Số lượng luyện quân phải từ 1 đến 500.','warning');return;}return perform('train',{troopId:button.dataset.troop||document.querySelector('.b16-family-list [data-army-unit][aria-pressed="true"]')?.dataset.armyUnit||uiState.armySelected,count,barracksId:document.querySelector('#train-barracks')?.value||undefined});}
    case 'openCultivation':uiState.heroTab='growth';uiState.p02GrowthTab='cultivation';renderCurrent();return;
    case 'openR2Ingredient':setView('heroes',true,'growth');uiState.heroTab='growth';uiState.p02GrowthTab=button.dataset.sourceId==='4405'?'cultivation':'refinement';renderCurrent();return;
    case 'trainHero':case 'startCultivation':{const heroId=button.dataset.hero,hours=Number(button.dataset.hours)||2,floor=Number(button.dataset.floor)||0,boost=!!button.closest('[data-r2-room]')?.querySelector('[data-r2-boost]')?.checked,q=quoteHeroCultivation(game,heroId,hours,Date.now(),{floor,boost});if(!q.available)return showToast(q.reason,'warning');uiState.r2CultivationBoost=false;return perform('startCultivation',{heroId,hours,floor,boost});}
    case 'cancelCultivation':return perform(action,{heroId:button.dataset.hero});
    case 'exchangeProgression':return perform(action,{sourceId:button.dataset.sourceId,count:1});
    case 'claimProgressionPending':return perform(action,{});
    case 'refineHero':{const box=button.closest('[data-r2-refine]'),heroId=button.dataset.hero,sourceId=button.dataset.sourceId,incrementId=box?.querySelector('[data-r2-increment]')?.value||'',successId=box?.querySelector('[data-r2-success]')?.value||'',q=quoteHeroRefinement(game,heroId,sourceId,incrementId,successId);if(!q.available)return showToast(q.reason,'warning');if(!window.confirm('Luyện Tiên: '+q.p+'% thành công · căn cốt '+q.root+' → '+(q.root+q.delta)+' (giới hạn '+q.cap+'). '+(q.delta<q.rawDelta?'Phần vượt giới hạn sẽ không được nhận. ':'')+'Tiêu hao: '+q.ids.map(id=>ITEMS.find(i=>i.id===id)?.name||'Vật phẩm').join(', ')+'. Thất bại mất nguyên liệu, giữ căn cốt. Tiếp tục?'))return;return perform(action,{heroId,sourceId,incrementId,successId,allowClip:true});}
    case 'selectHeroHunt': case 'redeemHeroHunt': case 'recruit': case 'recruitEarned': return perform(action,{heroId:button.dataset.hero});
    case 'assignHero': return perform('assignHero',{heroId:button.dataset.hero});
    case 'equip': return perform('equip',{itemId:button.dataset.item,heroId:document.querySelector(`[data-equip-select="${button.dataset.item}"]`)?.value||button.dataset.hero,slot:document.querySelector(`[data-artifact-slot="${button.dataset.item}"]`)?.value,copyId:document.querySelector(`[data-gear-copy="${button.dataset.item}"]`)?.value});
    case 'selectBuzhouRoute':return perform(action,{route:button.dataset.route});
    case 'selectWarGate':return perform(action,{gate:Number(button.dataset.gate)});
    case 'registerStronghold':case 'claimSourceWar':case 'claimStronghold':return perform(action,{});
    case 'marchSourceEvent':return launchCommand({mode:'march',nodeId:button.dataset.node,sourceEvent:{kind:button.dataset.eventKind,index:Number(button.dataset.eventIndex)},combatMode:uiState.combatMode});
    case 'claimHeroTitle':return perform(action,{heroId:button.dataset.hero||document.querySelector('[data-v4-title-hero]')?.value,titleId:button.dataset.title});
    case 'unequipGear':case 'unequipArtifact':return perform(action,{heroId:button.dataset.hero,slot:button.dataset.slot});
    case 'setSourceTroops':return perform(action,{heroId:button.dataset.hero,troopId:button.dataset.troop,count:Number(document.querySelector('[data-source-troop="'+button.dataset.hero+':'+button.dataset.troop+'"]')?.value)});
    case 'marchOwned':return launchCommand({mode:'march',nodeId:button.dataset.node,sourceOwned:true,combatMode:uiState.combatMode});
    case 'useItem': {
      if(button.dataset.kind==='demolishPlot'&&!window.confirm('Phá dỡ công trình này ngay? Vật phẩm sẽ mất và không hoàn trả tài nguyên.'))return;
      const heroId=document.querySelector('[data-item-target="'+button.dataset.item+'"]')?.value,hero=game.heroes.find(h=>h.id===heroId),xpRule=itemUseRule(ITEMS.find(i=>i.id===button.dataset.item)),xpAmount=xpRule?.kind==='heroXp'&&xpRule.scope==='hero'?xpRule.amount:0,room=xpAmount?heroXpRoom(hero):0;
      let allowClip=false;if(xpRule?.kind==='heroRootGift'&&hero){if(!window.confirm('Căn cốt tăng '+xpRule.minimum+'–'+xpRule.maximum+', giới hạn '+xpRule.rootCap+'. Nếu vượt giới hạn, chỉ nhận phần còn thiếu. Vẫn sử dụng?'))return;allowClip=true;}if(['heroPotentialReset','heroFullReset','heroLevelStepReset'].includes(xpRule?.kind)&&!window.confirm('Xác nhận sử dụng vật phẩm Hoàn nguyên? EXP được giữ lại; cấp độ và điều kiện trang bị có thể thay đổi.'))return;
      let allowXpWaste=false;if(xpAmount&&room>0&&xpAmount>room){if(!window.confirm('Sách vượt '+(xpAmount-room).toLocaleString('vi-VN')+' EXP tới cấp 300. Vẫn dùng một quyển?'))return;allowXpWaste=true;}
      const queueChoice=document.querySelector('[data-item-queue="'+button.dataset.item+'"]');return perform('useItem',{itemId:button.dataset.item,index:Number(button.dataset.index),heroId,allowXpWaste,allowClip,queueKey:queueChoice?.value,queueStartAt:queueChoice?.selectedOptions[0]?.dataset.start,cityId:document.querySelector('[data-item-city="'+button.dataset.item+'"]')?.value,plotId:document.querySelector('[data-item-plot="'+button.dataset.item+'"]')?.value,name:document.querySelector('[data-item-name="'+button.dataset.item+'"]')?.value,flag:document.querySelector('[data-item-flag="'+button.dataset.item+'"]')?.value,mountainId:document.querySelector('[data-item-mountain="'+button.dataset.item+'"]')?.value,nodeId:document.querySelector('[data-item-node="'+button.dataset.item+'"]')?.value});
    }
    case 'exchangeItem': return perform('exchangeItem',{itemId:button.dataset.item});
    case 'buyItem': return perform('buyItem',{itemId:button.dataset.item,count:button.dataset.count||document.querySelector(`[data-buy-count="${button.dataset.item}"]`)?.value||1});
    case 'buyArtifact': return perform('buyArtifact',{itemId:button.dataset.item});
    case 'forge': return perform('forge',{itemId:button.dataset.item});
    case 'enhanceGear': return perform('enhanceGear',{heroId:button.dataset.hero,itemId:button.dataset.item,protectionItemId:document.querySelector('[data-gear-enhance-protection="'+button.dataset.hero+':'+button.dataset.item+'"]')?.value||null});
    case 'starUpGear': return perform('starUpGear',{heroId:button.dataset.hero,itemId:button.dataset.item});
    case 'evolveArtifact': return perform('evolveArtifact',{heroId:button.dataset.hero,itemId:button.dataset.item,branch:button.dataset.branch});
    case 'removeGearGem': return perform('removeGearGem',{heroId:button.dataset.hero,itemId:button.dataset.item,gemId:button.dataset.gem});
    case 'socketGearGem': return perform('socketGearGem',{heroId:button.dataset.hero,itemId:button.dataset.item,gemId:document.querySelector('[data-gem-select="'+button.dataset.hero+':'+button.dataset.item+'"]')?.value||button.dataset.gem,replace:true,protectionItemId:document.querySelector('[data-gear-socket-protection="'+button.dataset.hero+':'+button.dataset.item+'"]')?.value||null});
    case 'claimTowerReward': return perform(action);
    case 'claimG01Reward': return perform(action,{battleId:button.dataset.battleId});
    case 'sellItem': return perform('sellItem',{itemId:button.dataset.item});
    case 'research': return perform('research',{techId:button.dataset.tech});
    case 'scout': return perform('scout',{nodeId:button.dataset.node||uiState.nodeId});
    case 'dailyReward': case 'fieldEvent': case 'refreshRecruitment': return perform(action, {});
    case 'battleNoticeDismiss':acknowledgeBattleNotices(game,button.dataset.report);return;
    case 'battleNoticeReport':{
      const index=game.reports.findIndex(row=>String(row.id)===button.dataset.report),report=game.reports[index];
      if(!report)return;
      focusPlayerReport(report.id,index);setView('reports');
      const target=document.querySelector('[data-p10-report-id="'+CSS.escape(String(report.id))+'"]');
      if(target&&!target.hidden){acknowledgeBattleNotices(game,report.id);target.scrollIntoView({block:'nearest'});}return;
    }
    case 'battleReplay': {
      if(uiState.opsOpen){uiState.opsOpen=false;renderOperations(game,false,uiState.opsTab);}
      unlockCombatAudio();
      const report = game.reports.find(row => String(row.id) === button.dataset.report);
      if (report){acknowledgeBattleNotices(game,report.id);showBattleReplay(report, game.settings.effects && !game.settings.reducedMotion);}
      return;
    }
    case 'pveMarch':return launchCommand({mode:'march',nodeId:button.dataset.node,combatMode:uiState.combatMode});
    case 'battleTakeControl': {
      const q=game.queues.march;
      if(!q||q.combatMode!=='auto'||!awaitingBattle(q)||q.battleId!==button.dataset.battleId||q.autoBattle?.round!==Number(button.dataset.round))return;
      return perform('battleTakeControl',{armyId:q.armyId,armyVersion:q.version,battleId:q.battleId,round:q.autoBattle.round});
    }
    case 'battleCommand': {
      const c=turnContext();if(!c?.ready||c.round!==Number(button.dataset.round)||turnRecord(c).pending)return;
      try{return perform('battleCommand',{round:c.round,armyId:c.q.armyId,armyVersion:c.q.version,...readBattleDeck(button.closest('.battle-theater'),uiState.battleDraft)});}
      catch(error){showToast(error.message,'warning');return;}
    }
    case 'battleAuto': {const c=turnContext();if(!c?.ready||turnRecord(c).pending)return;return perform('battleAuto',{armyId:c.q.armyId,armyVersion:c.q.version});}
    case 'battleRetreat': {const c=turnContext();if(!c?.ready||c.round!==Number(button.dataset.round)||turnRecord(c).pending)return;return perform('battleCommand',{round:c.round,armyId:c.q.armyId,armyVersion:c.q.version,retreat:true});}
    case 'march':return launchCommand({mode:'march',nodeId:button.dataset.node||uiState.nodeId,combatMode:uiState.combatMode});
    case 'guild': return perform('guild',{});
    case 'diplomacy': return perform('diplomacy',{nodeId:button.dataset.node||uiState.nodeId});
    case 'fgFloorPreset':{const fg=readGrowthUi(),high=game.world.towerFloor||0;if(!high||fg.running)return;const cur=Math.max(1,Math.min(high,Math.floor(Number(fg.floor)||high)));fg.floor=button.dataset.farmPreset==='highest'?high:Math.max(1,Math.min(high,cur+(button.dataset.farmPreset==='prev'?-1:1)));const input=document.getElementById('fg-floor');if(input){input.value=String(fg.floor);refreshFarmFloorQuote(game,uiState);}return;}
    case 'fgAutoStop':return stopTowerFarm();
    case 'fgFarmOnce':{const fg=readGrowthUi(),ids=growthParty();if(!ids.length)return showToast('Chọn thần tiên rảnh còn HP.','warning');return perform('duel',{mode:'tower',towerFloor:fg.floor,commanderIds:ids});}
    case 'fgAutoToggle':return startTowerAuto();
    case 'amdMountainToggle':return startMountainAuto(Number(button.dataset.sourceId));
    case 'amdReset':return resetFarmMountain(Number(button.dataset.sourceId));
    case 'amdStopAll':return stopAllFarm();
    case 'fgPractice':{const fg=readGrowthUi();try{fg.practiceResult=previewPracticeDuel(game,[fg.pkA,fg.pkB],Date.now());fg.practiceOpen=true;renderCurrent();}catch(err){showToast(err.message,'warning');}return;}
    case 'duel':{if(button.dataset.mode==='tower'&&game.settings.combatV13){readGrowthUi();const ids=growthParty();if(!ids.length)return showToast('Chọn thần tiên rảnh còn HP.','warning');return perform('duel',{mode:'tower',commanderIds:ids});}return perform('duel',{mode:button.dataset.mode,mountainId:button.dataset.mountain});}
    case 'claimSourceQuest':return perform(action,{questId:button.dataset.quest});
    case 'allocatePotential':return openPotentialPreview(button.dataset.hero,button.dataset.stat,button.dataset.count==null?1:Number(button.dataset.count)||0,button.dataset.recommend==='true');
    case 'rebirthHero':case 'ascendHero':case 'deifyHero':case 'trainDivine':{
      const heroId=button.dataset.hero,kind={rebirthHero:'rebirth',ascendHero:'ascend',deifyHero:'deify',trainDivine:'divine'}[action],q=quoteHeroEvolution(game,heroId,kind);
      if(!q.available)return showToast(q.reason,'warning');
      const names={level:'Cấp',root:'Căn cốt',potential:'Tiềm năng còn',attack:'Công',magic:'Pháp công',defense:'Thủ',resistance:'Kháng phép',maxHp:'HP',maxMana:'MP',leadership:'Thống suất'};
      const d=document.createElement('dialog');d.className='hero-gear-action-dialog hero-potential-preview';const title=document.createElement('h2');title.textContent=button.textContent.trim();d.append(title);
      const cost=document.createElement('p');cost.textContent=q.gold.toLocaleString('vi-VN')+' vàng'+(q.itemName?' · 1 '+q.itemName:'');d.append(cost);
      const table=document.createElement('div');table.className='hero-potential-preview-table';for(const [key,name] of Object.entries(names)){const row=document.createElement('div'),label=document.createElement('span'),value=document.createElement('b');label.textContent=name;value.textContent=q.before[key]+' → '+q.after[key];row.append(label,value);table.append(row);}d.append(table);
      const buttons=document.createElement('div');buttons.className='hero-gear-dialog-actions';const cancel=document.createElement('button'),ok=document.createElement('button');for(const b of [cancel,ok]){b.type='button';b.className='button small';}cancel.textContent='Hủy';ok.textContent='Xác nhận';cancel.onclick=()=>d.close();ok.onclick=async()=>{ok.disabled=true;if(await perform(action,{heroId,quoteRevision:q.revision}))d.close();else ok.disabled=false;};buttons.append(cancel,ok);d.append(buttons);d.addEventListener('close',()=>d.remove(),{once:true});document.body.append(d);d.showModal();return;
    }
    case 'reinvestHeroXp':if(window.confirm('Dùng EXP đang tích lũy để tăng cấp?'))return perform(action,{heroId:button.dataset.hero});return;
    case 'upgradeTalent':case 'repairGear':return perform(action,{heroId:button.dataset.hero});
    case 'learnCombatSkill':case 'advanceCombatSkill':case 'upgradeCombatSkill':case 'selectCombatSkill':return perform(action,{heroId:button.dataset.hero,skill:button.dataset.skill});
    case 'switchMatrix':return perform(action,{heroId:button.dataset.hero,itemId:button.dataset.item});
    case 'useMatrix':return perform('useItem',{heroId:button.dataset.hero,itemId:button.dataset.item});
    case 'setSquadWeight':return perform(action,{heroId:button.dataset.hero,weight:Number(document.querySelector('[data-squad-weight="'+button.dataset.hero+'"]')?.value)});
    case 'exchangeFestivalItem':return perform(action,{});
    case 'claimTitle':case 'equipTitle':return perform(action,{titleId:button.dataset.title});
    case 'claimOnlineGift':return perform(action,{minutes:Number(button.dataset.minutes)});
    case 'claimVipGift':case 'claimMonthly':case 'claimGuildMission':return perform(action,{});
    case 'claimWeekly':return perform(action,{mission:button.dataset.mission});
    case 'setGarrison':return perform(action,{cityId:button.dataset.city,troopId:document.querySelector('[data-garrison-unit="'+button.dataset.city+'"]')?.value,count:Number(document.querySelector('[data-garrison-count="'+button.dataset.city+'"]')?.value)});
    case 'recallGarrison':return perform(action,{cityId:button.dataset.city});
    case 'setReplenish':return perform(action,{heroId:button.dataset.hero,value:button.dataset.value==='true'});
    case 'claimLiveEvent':return perform(action,{eventId:button.dataset.event});
    case 'selectPrizePool':return perform(action,{pool:button.dataset.pool});
    case 'spinPrize':case 'travelDice':case 'claimTravel':case 'registerWar':case 'claimWar':case 'claimStarterDay':return perform(action,{});
    case 'claimSpinMilestone':return perform(action,{milestone:Number(button.dataset.milestone)});
    case 'claimFestival':return perform(action,{festivalId:button.dataset.festival});
    case 'festivalExchange':return perform(action,{quantity:1});
    case 'claimRank':return perform(action,{rank:button.dataset.rank,milestone:Number(button.dataset.milestone)});
    case 'claimCollection':return perform(action,{collection:button.dataset.collection,milestone:Number(button.dataset.milestone)});
    case 'chooseEventReward':return perform(action,{choiceId:button.dataset.choice});
    case 'setTaxRate':return perform(action,{rate:document.querySelector('#tax-rate')?.value});
    case 'setLaborRate':return perform(action,{rate:document.querySelector('#labor-rate')?.value});
    case 'guildDonate':return perform(action,{amount:document.querySelector('#guild-donate')?.value});
    case 'bless':case 'sacrifice':case 'settlePopulation':case 'officialPromote':case 'disciplineLabor':case 'relieveLabor':case 'collectLaborTaxes':case 'leaveMountain':return perform(action,{});
    case 'strategicCast':return perform(action,{heroId:document.querySelector('#spell-hero')?.value,spellId:Number(document.querySelector('#spell-id')?.value),nodeId:document.querySelector('#spell-target')?.value});
    case 'buyEarnedItem': return perform(action,{sourceId:button.dataset.sourceId});
    case 'earnedItemPage':uiState.earnedItemPage=Number(button.dataset.page)||0;renderCurrent();return;
    case 'buyXu': return perform(action,{skuId:button.dataset.sku});
    case 'combineGemD04': return perform(action,{recipeId:button.dataset.recipe});
    case 'claimD07Task': case 'claimD07Cycle': return perform(action,{questId:button.dataset.quest},button);
    case 'claimD07Pending': return perform(action,{},button);
    case 'claimQuest': {
      await perform('claimQuest',{questId:button.dataset.quest});
      const current=activeQuest(game);
      const index=QUESTS.findIndex(q=>q.id===current?.id);
      if(index>=0){uiState.questPage=Math.floor(index/24);renderCurrent();}
      return;
    }
    case 'heal': return perform('heal',{});
    case 'upgradeSatelliteClinic': return perform(action,{cityId:button.dataset.city});
    case 'cancelSatelliteTreatment': return perform(action,{cityId:button.dataset.city,batchId:button.dataset.batch});
    case 'cancelTreatment': return perform(action,{batchId:button.dataset.batch});
    case 'newCampaign': {
      if(busy||!game)return;
      const name=String(document.querySelector('#new-campaign-name')?.value||'').trim().slice(0,22)||'Triều Ca';
      const identity=game.profile.createdAt;
      showDialog({title:'Khai mở cơ đồ mới?',message:'Cơ đồ '+game.profile.name+' sẽ được sao lưu riêng trên thiết bị trước khi chuyển sang '+name+'. Tài sản cũ không chuyển sang cơ đồ mới. Bạn có thể tải bản lưu cũ ở Cài đặt để nhập lại.',confirm:'Sao lưu và tạo mới',cancel:'Giữ cơ đồ hiện tại',onConfirm:async()=>{
        if(busy||campaignSwitching||!game||game.profile.createdAt!==identity)return;
        busy=true;campaignSwitching=true;
        try{
          const next=createNewGame(name,Date.now());
          const prepared=await archiveAndStartCampaign(game,next);
          startGame(name,prepared);
          showToast('Đã sao lưu cơ đồ cũ. Có thể tải lại trong Cài đặt.');
        }catch(error){showToast('Không thể tạo cơ đồ mới: '+error.message,'warning');}
        finally{campaignSwitching=false;busy=false;}
      }});return;
    }
    case 'campaignArchives': {
      try{
        const rows=await campaignArchives();
        const root=document.querySelector('#modal-root'),d=document.createElement('dialog');
        d.className='modal-card native-modal';d.setAttribute('aria-label','Bản sao lưu cơ đồ cũ');
        const heading=document.createElement('h2');heading.textContent='Bản sao lưu cơ đồ cũ';d.append(heading);
        const list=document.createElement('div');list.style.cssText='max-height:50vh;overflow:auto;display:grid;gap:8px';
        if(!rows.length){const p=document.createElement('p');p.textContent='Chưa có bản sao lưu trước khi tạo mới.';list.append(p);}
        for(const row of rows){
          const b=document.createElement('button');b.type='button';b.className='button ghost';b.dataset.campaignArchive=row.id;
          b.textContent='Tải '+row.name+' · '+new Date(row.archivedAt).toLocaleString('vi-VN');
          b.addEventListener('click',()=>{const url=URL.createObjectURL(new Blob([row.raw],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='dacky-backup-'+row.id.split(':').pop()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);});
          list.append(b);
        }
        const close=document.createElement('button');close.type='button';close.className='button';close.textContent='Đóng';close.onclick=()=>d.close();
        d.append(list,close);d.addEventListener('close',()=>d.remove(),{once:true});root.replaceChildren(d);d.showModal();
      }catch(error){showToast('Không đọc được bản sao lưu: '+error.message,'warning');}return;
    }
    case 'export': {
      const blob=exportSave(game), url=URL.createObjectURL(blob), anchor=document.createElement('a');
      anchor.href=url; anchor.download=`dacky-save-${fmtFileDate()}.json`; anchor.click();
      setTimeout(()=>URL.revokeObjectURL(url),1500); showToast('Đã xuất bản lưu JSON.'); return;
    }
    case 'save': if(await persist(true))showToast('Đã lưu tiến trình hiện tại.'); return;
    case 'rename': return perform('rename',{name:document.querySelector('#rename-city')?.value});
    default: showToast('Mệnh lệnh chưa được nối vào hệ thống.', 'warning');
  }
});

document.addEventListener('toggle', event => {
  const drawer = event.target;
  if (!game || !drawer.matches('.city-management-drawer') || !drawer.isConnected) return;
  uiState.cityManagementOpen = drawer.open;
  if(drawer.open&&hasCitySelection()){clearCitySelection();renderCitySelection();}
  const content = drawer.querySelector('.city-drawer-content');
  if (drawer.open && !content.childElementCount) {
    content.innerHTML = cityManagementContent(game, Date.now());
    if (nativePreview) organizeNativeCity(drawer);
  }
}, true);

document.body.addEventListener('keydown',event=>{
 const cam=event.target.closest('[data-golden="1"] .art01-camera');
 if(!cam||event.altKey||event.metaKey||event.ctrlKey)return;
 const step=cam.clientHeight*.7;
 const offset={ArrowUp:-55,ArrowDown:55,PageUp:-step,PageDown:step,Home:-cam.scrollHeight,End:cam.scrollHeight}[event.key];
 if(typeof offset==='number'){event.preventDefault();cam.scrollBy(0,offset);}
});
// Scroll the selected area without re-rendering the city. Zoom continues to use the original overview switch.
document.body.addEventListener('wheel',event=>{
 const camera=event.target.closest('[data-golden="1"] .art01-camera:not(.art01-overview)');
 if(!camera||event.ctrlKey||event.metaKey||event.shiftKey||!event.deltaY||camera.scrollHeight<=camera.clientHeight)return;
 event.preventDefault();
 camera.scrollBy(0,event.deltaY*(event.deltaMode===1?16:event.deltaMode===2?camera.clientHeight:1));
},{passive:false});
let cityDrag=null,cityDragSuppress=false;
document.body.addEventListener('pointerdown',event=>{
  const camera=event.target.closest('.art01-camera');
  if(!camera||event.pointerType!=='mouse'||event.button!==0)return;
  cityDragSuppress=false;
  cityDrag={id:event.pointerId,camera,x:event.clientX,y:event.clientY,left:camera.scrollLeft,top:camera.scrollTop,moved:false,frame:0};
});
document.body.addEventListener('pointermove',event=>{
  if(!cityDrag||cityDrag.id!==event.pointerId)return;
  if(!cityDrag.camera.isConnected){cityDrag=null;return;}
  const dx=event.clientX-cityDrag.x,dy=event.clientY-cityDrag.y;
  if(!cityDrag.moved&&Math.hypot(dx,dy)<6)return;
  if(!cityDrag.moved){cityDrag.moved=true;cityDrag.camera.classList.add('is-panning');try{cityDrag.camera.setPointerCapture(event.pointerId);}catch{}}
  event.preventDefault();
  const drag = cityDrag;
  drag.nextLeft = drag.left - dx;
  drag.nextTop = drag.top - dy;
  if (!drag.frame) drag.frame = requestAnimationFrame(() => {
    drag.frame = 0;
    if (drag.camera.isConnected) drag.camera.scrollTo(drag.nextLeft, drag.nextTop);
  });
});
function endCityDrag(event) {
  if (!cityDrag || cityDrag.id !== event.pointerId) return;
  if (cityDrag.frame) {
    cancelAnimationFrame(cityDrag.frame);
    cityDrag.camera.scrollTo(cityDrag.nextLeft, cityDrag.nextTop);
  }
  cityDrag.camera.classList.remove('is-panning');
  if (cityDrag.moved) {
    cityDragSuppress = true;
    setTimeout(() => { cityDragSuppress = false; }, 150);
  }
  cityDrag = null;
}
document.body.addEventListener('pointerup',endCityDrag);document.body.addEventListener('pointercancel',endCityDrag);
// 07.01: Apply selection filters without an invisible/extra submit action.
document.body.addEventListener('change',event=>{
 if(game&&activeView==='heroes'&&uiState.heroSupportOpen&&['hero-recruit-quality','native-recruit-status','hero-recruit-profession','hero-recruit-root','hero-recruit-path'].includes(event.target?.id))applyHeroRecruitFilters();
});
document.body.addEventListener('keydown',event=>{
 const armyPin=event.target.closest?.('.map13-army-marker,.map13-destination');if(armyPin&&(event.key==='Enter'||event.key===' ')){event.preventDefault();armyPin.dispatchEvent(new MouseEvent('click',{bubbles:true}));return;}
 if(!game||document.querySelector('dialog[open]'))return;
 const replay=document.querySelector('#modal-root .replay-theater');if(replay){if(event.key==='Escape'){event.preventDefault();replay.querySelector('[data-replay-close]')?.click();}return;}
 if(event.ctrlKey&&event.key.toLowerCase()==='k'&&!event.repeat){event.preventDefault();openQuickViews();return;}
 if(orderKey(event))return;
 if(event.key==='Enter'&&event.target?.id==='hero-recruit-query'){event.preventDefault();applyHeroRecruitFilters();return;}
 if(event.key==='F3'&&!event.repeat){event.preventDefault();uiState.opsOpen=!uiState.opsOpen;renderOperations(game,uiState.opsOpen,uiState.opsTab);return;}
 if(event.key==='Escape'&&uiState.opsOpen){uiState.opsOpen=false;renderOperations(game,false,uiState.opsTab);return;}
 if(event.key==='F2'&&!event.repeat){event.preventDefault();setHud('focus');return;}
 if(event.key==='Escape'&&hudMenuOpen){hudMenuOpen=false;applyHud();return;}
 if(event.key==='Escape'&&hudFocus){setHud('focus');return;}
 if(event.key!=='Escape')return;
 if(activeView==='world'){
  if(uiState.mapManagement){uiState.mapManagement=null;renderCurrent();return;}
  if(uiState.g03Open){uiState.g03Open=false;renderCurrent();return;}
  if(uiState.mapInspector){uiState.mapInspector=false;renderCurrent();return;}
  if(uiState.mapToolsOpen&&!uiState.worldFocus){uiState.mapToolsOpen=false;renderCurrent();return;}
  if(uiState.worldFocusTools||uiState.worldFocusNav){uiState.worldFocusTools=false;uiState.worldFocusNav=false;applyHud();applyWorldCamera(document.querySelector('[data-world-map]'));return;}
  if(uiState.worldFocus){uiState.worldFocus=false;renderCurrent();return;}
 }
 if(activeView!=='city'&&activeView!=='world'&&!document.body.classList.contains('battle-mode')){const d=event.target.closest?.('details[open]');if(d&&!d.matches('.hero-support-drawer')&&d.closest('#scene')){d.open=false;d.querySelector(':scope > summary')?.focus({preventScroll:true});return;}}
 if(activeView==='heroes'&&uiState.heroSupportOpen){uiState.heroSupportOpen=false;clearStudioAccents();clearRecruitReceipts();renderCurrent();return;}
 if(activeView!=='city')return;
 const drawer=document.querySelector('.city-management-drawer');
 if(drawer?.open){closeCityManagement();drawer.querySelector(':scope > summary')?.focus({preventScroll:true});return;}
 if(hasCitySelection())closeCitySelection();
});
// Screen-space strategic pins; no changes to terrain, anchor IDs or game rules.
function syncStrategicPins(viewport,cx,cy,z,vw,vh){
 let layer=viewport.querySelector('.map11-strategic-pins');
 if(z>=.4||!game){if(layer)layer.hidden=true;return;}
 if(!layer){
  layer=document.createElement('div');layer.className='map11-strategic-pins';layer.setAttribute('aria-label','Địa điểm chiến lược');
  layer.style.cssText='position:absolute;inset:0;pointer-events:none;z-index:4;overflow:hidden';
  const css=document.createElement('style');
  css.textContent='.map11-strategic-pins[hidden],.map11-strategic-pin[hidden]{display:none!important}.map11-strategic-pins .map11-strategic-pin{position:absolute;transform:translate(-50%,-50%);display:flex;align-items:center;justify-content:center;width:40px;height:34px;padding:0;border:1px solid #b6a06a80;border-radius:5px;background:#243b2b50;box-shadow:none;pointer-events:auto;cursor:pointer}.map11-strategic-pin img{width:36px;height:29px;object-fit:contain;pointer-events:none}.map11-strategic-pins .map11-strategic-pin[data-kind=capital]{width:50px;height:43px;border-color:#f0d48d;background:#3d5944}.map11-strategic-pin[data-kind=capital] img{width:48px;height:40px}.map11-strategic-pins .map11-strategic-pin[data-kind=shrine]{border-color:#b3a0cb;background:#39374cb8}.map11-strategic-pins .map11-strategic-pin[data-owned=true]{border-color:#c6e09b}.map11-strategic-pin span{display:none;position:absolute;left:50%;top:100%;transform:translateX(-50%);white-space:nowrap;padding:2px 5px;border-radius:3px;background:#172d31;color:#fff0cc;font-size:11px;line-height:15px;pointer-events:none}.map11-strategic-pin:hover,.map11-strategic-pin:focus-visible{z-index:9;border-color:#fff0b5;outline:1px solid #fff0b5}.map11-strategic-pin:hover span,.map11-strategic-pin:focus-visible span,.map11-strategic-pin[data-kind=capital] span,.map11-strategic-pin[data-selected=true] span,.map11-strategic-pin[data-major=true] span{display:block}';
  layer.append(css);viewport.append(layer);
 }
 layer.hidden=false;
 const own=new Set([...(game.world.captures||[]),...Object.entries(game.world.territory||{}).filter(([,v])=>v.owned).map(([id])=>id)]);
 const picked=uiState.mapTile&&territoryAt(uiState.mapTile.col,uiState.mapTile.row,game),selected=picked?.id||uiState.nodeId;
 const signature=JSON.stringify([game.profile.name,game.profile.createdAt,selected,[...own].sort(),Object.entries(game.world.territoryShrines||{})]);
 if(layer.dataset.signature!==signature){
  layer.dataset.signature=signature;
  const cities=map02Nodes.filter(n=>n.kind==='Danh thành'||n.isBoss),important=new Map();
  for(const n of territoryShrines(game)){const key=Math.floor(n.mapCol/128)+','+Math.floor(n.mapRow/128),old=important.get(key);if(!old||n.level>old.level||(n.level===old.level&&n.id<old.id))important.set(key,n);}
  if(picked?.specialMountain)important.set('selected',picked);
  const capital={...TERRITORY_HOME,mapX:TERRITORY_HOME.x,mapY:TERRITORY_HOME.y,name:game.profile.name+' · Kinh đô'};
  const variants=['linh','dai','dao','dong'].map(k=>MAP02_TILES.find(t=>t.role==='object-elfland-'+k)).filter(Boolean);
  const rows=[{n:capital,kind:'capital',art:map02CityArt(MAP02_TILES)},...cities.map(n=>({n,kind:'city',art:map02NodeArt(MAP02_TILES,n)})),...[...new Map([...important.values()].map(n=>[n.id,n])).values()].map(n=>({n,kind:'shrine',art:variants.length?variants[n.legacySourceId%variants.length].path:MAP02_TILES.find(t=>t.role==='object-wonderland')?.path}))];
  const rank=({n,kind})=>kind==='capital'?10000:n.id===selected?9000:own.has(n.id)?8000:kind==='city'?2000+(n.level||0):1000+(n.level||0);
  rows.sort((a,b)=>rank(b)-rank(a)||a.n.id.localeCompare(b.n.id));layer.querySelectorAll('button').forEach(b=>b.remove());
  for(const {n,kind,art} of rows){
   const b=document.createElement('button');b.type='button';b.className='map11-strategic-pin';b.dataset.action=kind==='capital'?'territoryHome':'mapLandmarkFocus';b.dataset.node=n.id;b.dataset.kind=kind;b.dataset.wx=n.mapX;b.dataset.wy=n.mapY;b.dataset.owned=String(kind==='capital'||own.has(n.id));b.dataset.selected=String(n.id===selected);b.dataset.major=String(kind==='capital'||n.isBoss||own.has(n.id)||kind==='city'&&n.level>=28);b.title=n.name+(n.level?' · cấp '+n.level:'');b.setAttribute('aria-label',b.title);
   if(art){const img=document.createElement('img');img.src=soundAsset(art);img.alt='';img.draggable=false;b.append(img);}const name=document.createElement('span');name.textContent=n.name;b.append(name);layer.append(b);
  }
 }
 viewport.querySelector('.map02-strategy-layer')?.querySelectorAll('.map11-shrine-cluster,circle[stroke="#3e3a2d"],g[opacity=".46"]').forEach(el=>el.style.visibility='hidden');
 const mr=viewport.querySelector('.map02-minimap')?.getBoundingClientRect(),vr=viewport.getBoundingClientRect(),boxes=[];
 for(const b of layer.querySelectorAll('button')){
  const x=vw/2+(Number(b.dataset.wx)-cx)*z,y=vh/2+(Number(b.dataset.wy)-cy)*z,w=b.dataset.kind==='capital'?52:42,h=b.dataset.kind==='capital'?47:36,box={x:x-w/2,y:y-h/2,w,h};
  const hits=boxes.some(a=>box.x<a.x+a.w+3&&box.x+box.w+3>a.x&&box.y<a.y+a.h+3&&box.y+box.h+3>a.y);
  const coversMini=mr&&box.x<mr.right-vr.left&&box.x+box.w>mr.left-vr.left&&box.y<mr.bottom-vr.top&&box.y+box.h>mr.top-vr.top;
  b.hidden=x<w/2||x>vw-w/2||y<h/2||y>vh-h/2||hits||!!coversMini;if(!b.hidden){b.style.left=x+'px';b.style.top=y+'px';boxes.push(box);}
 }
}
function applyWorldCamera(viewport){
 if(!viewport)return;
 const W=MAP02_WORLD.width,H=MAP02_WORLD.height,vw=viewport.clientWidth,vh=viewport.clientHeight;if(!vw||!vh)return;
 const z=Math.max(Math.min(vw/W,vh/H),Math.min(1.8,Number(uiState.mapZoom)||1.05));uiState.mapZoom=z;
 const hx=vw/(2*z),hy=vh/(2*z),clamp=(v,h,m)=>h>=m/2?m/2:Math.min(m-h,Math.max(h,v));
 uiState.mapCenterX=clamp(Number(uiState.mapCenterX)||W/2,hx,W);uiState.mapCenterY=clamp(Number(uiState.mapCenterY)||H/2,hy,H);
 const content=viewport.querySelector('.world-map-content');
 if(content){
  content.style.transform='translate('+(-uiState.mapCenterX*z)+'px,'+(-uiState.mapCenterY*z)+'px) scale('+z+')';
  content.dataset.detail=z<.4?'overview':'local';viewport.dataset.mapTier=z<.4?'overview':z<.75?'strategic':'local';
  if(game){const bounds=map02RenderBounds(uiState.mapCenterX,uiState.mapCenterY,vw,vh,Math.max(.4,z)),key=map02TerrainKey(game,bounds);
   if(z>=.4&&content.dataset.chunk!==key){const html=renderMap02Chunk(game,uiState.mapCenterX,uiState.mapCenterY,vw,vh,z,bounds),old=content.querySelector('.map02-ground');if(old)old.outerHTML=html;else content.insertAdjacentHTML('afterbegin',html);content.dataset.chunk=key;}
   syncMap02Markers(content,uiState,bounds,z<.4);
  }
 }
 syncStrategicPins(viewport,uiState.mapCenterX,uiState.mapCenterY,z,vw,vh);
 const f=viewport.querySelector('.map02-mini-frame');if(f){f.setAttribute('x',String(Math.max(0,(uiState.mapCenterX-hx)/W*100)));f.setAttribute('y',String(Math.max(0,(uiState.mapCenterY-hy)/H*100)));f.setAttribute('width',String(Math.min(100,2*hx/W*100)));f.setAttribute('height',String(Math.min(100,2*hy/H*100)));}
 const center=map02PickCell(uiState.mapCenterX,uiState.mapCenterY),cell=uiState.mapTile||map02Nodes.find(n=>n.id===uiState.nodeId)||center,label=document.querySelector('[data-map-coord]'),chosen=document.querySelector('[data-map-selected-coord]'),zoomLabel=viewport.querySelector('[data-map-zoom]');
 if(center&&label)label.textContent='Tâm: '+center.col+', '+center.row;
 if(cell&&chosen)chosen.textContent='Chọn: '+(cell.col??cell.mapCol)+', '+(cell.row??cell.mapRow);
 if(zoomLabel)zoomLabel.textContent=z<.4?'Toàn bản đồ':Math.round(z*100)+'%';
 viewport.dataset.mapCamera=[uiState.mapCenterX,uiState.mapCenterY,z].join(',');
}
let worldDrag=null,worldDragSuppress=false,worldCameraFrame=0,worldCameraViewport=null;
function queueWorldCamera(viewport){worldCameraViewport=viewport;if(!worldCameraFrame)worldCameraFrame=requestAnimationFrame(()=>{worldCameraFrame=0;if(worldCameraViewport?.isConnected)applyWorldCamera(worldCameraViewport);});}
function flushWorldCamera(viewport){if(worldCameraFrame)cancelAnimationFrame(worldCameraFrame);worldCameraFrame=0;if(viewport?.isConnected)applyWorldCamera(viewport);}
document.body.addEventListener('pointerdown',event=>{
 const mini=event.target.closest('[data-map-minimap]');
 if(mini){const r=mini.getBoundingClientRect();if(event.button!==0||!r.width||!r.height)return;uiState.mapCenterX=(event.clientX-r.left)/r.width*MAP02_WORLD.width;uiState.mapCenterY=(event.clientY-r.top)/r.height*MAP02_WORLD.height;if((uiState.mapZoom||.85)<.4)uiState.mapZoom=.85;applyWorldCamera(mini.closest('[data-world-map]'));return;}
 if(event.target.closest('.march-monitor,.map13-army-marker,.map13-destination'))return;const viewport=event.target.closest('[data-world-map]'),pin=event.target.closest('.map02-anchored,.map02-campus-cell,.map11-strategic-pin');if(!viewport||event.button!==0||event.target.closest('select,input,.map02-minimap,.map02-terrain-dock,.map02-threat')||event.target.closest('button')&&!pin)return;
 worldDragSuppress=false;worldDrag={pointerId:event.pointerId,viewport,x:event.clientX,y:event.clientY,cx:uiState.mapCenterX,cy:uiState.mapCenterY,moved:false,pin:!!pin};
});
document.body.addEventListener('pointermove',event=>{
 const hover=document.querySelector('.map02-hover-cell'),hoverLabel=document.querySelector('[data-map-hover]');if(hoverLabel&&!worldDrag){const v=event.target.closest('[data-world-map]'),z=uiState.mapZoom||.85;if(v&&z>=.4&&!event.target.closest('button,.map02-minimap,.march-monitor,.map11-camera-hint')){const r=v.getBoundingClientRect(),c=map02PickCell(uiState.mapCenterX+(event.clientX-r.left-r.width/2)/z,uiState.mapCenterY+(event.clientY-r.top-r.height/2)/z);const site=c&&territoryAt(c.col,c.row,game);hoverLabel.textContent=c?(site?.capital?'Kinh đô':site?.landmarkReserved?'Khuôn viên':MAP02_KIND_NAMES[site?.mapTerrain]||'Ô đất')+' · '+c.col+', '+c.row:'Kéo để di chuyển';}else hoverLabel.textContent='Kéo để di chuyển · cuộn để thu phóng';}
 if(hover){const v=event.target.closest('[data-world-map]'),z=uiState.mapZoom||.85;if(!worldDrag&&v&&!event.target.closest('button,.map02-minimap')&&z>=.4){const r=v.getBoundingClientRect(),cell=map02PickCell(uiState.mapCenterX+(event.clientX-r.left-r.width/2)/z,uiState.mapCenterY+(event.clientY-r.top-r.height/2)/z);hover.hidden=!cell;if(cell){hover.style.left=cell.x+'px';hover.style.top=cell.y+'px';}}else hover.hidden=true;}
 if(!worldDrag||event.pointerId!==worldDrag.pointerId)return;const d=worldDrag,dx=event.clientX-d.x,dy=event.clientY-d.y;if(!d.moved&&Math.hypot(dx,dy)<5)return;
 if(!d.moved){d.moved=true;try{d.viewport.setPointerCapture(event.pointerId);}catch{}d.viewport.classList.add('is-panning');}event.preventDefault();uiState.mapCenterX=d.cx-dx/uiState.mapZoom;uiState.mapCenterY=d.cy-dy/uiState.mapZoom;queueWorldCamera(d.viewport);
});
const endWorldDrag=event=>{
 if(!worldDrag||event.pointerId!==worldDrag.pointerId)return;const d=worldDrag;worldDrag=null;d.viewport.classList.remove('is-panning');if(d.moved){flushWorldCamera(d.viewport);worldDragSuppress=true;setTimeout(()=>worldDragSuppress=false,150);return;}if(event.type==='pointercancel'||d.pin)return;
 const rect=d.viewport.getBoundingClientRect(),z=uiState.mapZoom||.85,wx=uiState.mapCenterX+(event.clientX-rect.left-rect.width/2)/z,wy=uiState.mapCenterY+(event.clientY-rect.top-rect.height/2)/z;if(z<.4){uiState.mapCenterX=wx;uiState.mapCenterY=wy;uiState.mapZoom=.85;applyWorldCamera(d.viewport);return;}const cell=map02PickCell(wx,wy);if(!cell)return;
 const reserved=territoryAt(cell.col,cell.row,game);if(reserved?.landmarkReserved){const a=territorySite(reserved.landmarkId,game);if(a){if(a.capital||a.specialMountain){uiState.mapTile={col:a.mapCol,row:a.mapRow,x:a.mapX,y:a.mapY};}else{uiState.nodeId=a.id;uiState.chapter=a.chapter;uiState.mapTile=null;}uiState.mapInspector=true;renderCurrent();}return;}const n=map02Nodes.find(n=>n.mapCol===cell.col&&n.mapRow===cell.row);if(n){uiState.nodeId=n.id;uiState.chapter=n.chapter;uiState.mapTile=null;}else uiState.mapTile=cell;uiState.mapInspector=true;renderCurrent();
};
document.body.addEventListener('pointerup',endWorldDrag);document.body.addEventListener('pointercancel',endWorldDrag);
document.body.addEventListener('wheel',event=>{
 const v=event.target.closest('[data-world-map]');if(!v||event.target.closest('.march-monitor,.map02-minimap,.map02-threat,.map11-camera-hint'))return;event.preventDefault();const z=uiState.mapZoom||.85,r=v.getBoundingClientRect(),dx=event.clientX-r.left-r.width/2,dy=event.clientY-r.top-r.height/2;
 const fit=Math.min(r.width/MAP02_WORLD.width,r.height/MAP02_WORLD.height),factor=z<.4?1.45:1.12,next=Math.max(fit,Math.min(1.8,z*(event.deltaY<0?factor:1/factor)));uiState.mapCenterX+=dx/z-dx/next;uiState.mapCenterY+=dy/z-dy/next;uiState.mapZoom=next;queueWorldCamera(v);
},{passive:false});
window.addEventListener('resize',()=>applyWorldCamera(document.querySelector('[data-world-map]')));

document.body.addEventListener('submit', async event => {
  if(campaignSwitching){event.preventDefault();return;}
  const form=event.target;
  if(nativePreview&&['native-hero-roster','native-bag-search','native-market-search','native-army-search','native-land-search'].includes(form.dataset.form)){
    event.preventDefault();
    const fields=new FormData(form),clear=event.submitter?.name==='clear';
    const query=clear?'':String(fields.get('query')||'').trim().slice(0,80);
    if(form.dataset.form==='native-hero-roster'){
      uiState.nativeRosterQuery=query;uiState.nativeRosterAssignment=clear?'all':String(fields.get('assignment')||'all');
      uiState.heroRosterPage=0;uiState.selectedHeroId=null;
      for(const key of ['heroGearPage','heroTroopPage','heroMatrixPage','heroSkillPage','heroTitlePage'])uiState[key]=0;
    }else if(form.dataset.form==='native-bag-search'){
      uiState.bagDetailOpen=false;uiState.nativeBagQuery=query;uiState.bagPage=0;uiState.bagSelected=null;uiState.forgePage=0;uiState.consumablePage=0;
    }else if(form.dataset.form==='native-army-search'){
      uiState.nativeArmyQuery=query;uiState.nativeArmyAvailability=clear?'all':String(fields.get('availability')||'all');uiState.armyPage=0;uiState.armySelected=null;
    }else if(form.dataset.form==='native-land-search'){
      uiState.nativeLandQuery=query;uiState.nativeLandResource=clear?'all':String(fields.get('resource')||'all');uiState.mapLandPage=0;
    }else{
      uiState.nativeMarketQuery=query;uiState.artifactPage=0;uiState.earnedItemPage=0;
    }
    renderCurrent();return;
  }
  if (form.dataset.form==='new-game') {
    event.preventDefault();
    const name=new FormData(form).get('name');
    if(!game)startGame(name);
  } else if (form.dataset.form==='trade') {
    event.preventDefault();
    const data=Object.fromEntries(new FormData(form).entries());
    rememberTradeDraft(form);await perform('trade',{...data,amount:Number(data.amount)});
  } else if(form.dataset.form==='satelliteBlueprint'){event.preventDefault();const data=Object.fromEntries(new FormData(form).entries());await perform('craftSatelliteBlueprint',{...data,count:Number(data.count)});
  } else if(form.dataset.form==='satelliteResearch'){event.preventDefault();await perform('researchSatellite',Object.fromEntries(new FormData(form).entries()));
  } else if(form.dataset.form==='satelliteTrain'){event.preventDefault();const data=Object.fromEntries(new FormData(form).entries());await perform('trainSatellite',{...data,count:Number(data.count)});
  } else if(form.dataset.form==='redirectConvoy'){event.preventDefault();await perform('redirectConvoy',Object.fromEntries(new FormData(form).entries()));
  } else if(form.dataset.form==='convoy'){event.preventDefault();const data=Object.fromEntries(new FormData(form).entries());await perform('dispatchConvoy',{...data,amount:Number(data.amount),count:Number(data.count)});
  } else if (form.dataset.form==='source-search') {
    event.preventDefault();
    uiState.sourceQuery=String(new FormData(form).get('query')||'').trim();
    uiState.sourcePage=0;
    renderCurrent();
  }
});

function refreshArmyQuote(){if(!game)return;const id=document.querySelector('.b16-family-list [data-army-unit][aria-pressed="true"]')?.dataset.armyUnit||uiState.armySelected,count=document.querySelector('#train-count')?.value,site=document.querySelector('#train-barracks')?.value,box=document.querySelector('#b9-quote');if(!id||!box)return;uiState.armySelected=id;uiState.armyCount=count;uiState.armySite=site;box.innerHTML=armyTrainingQuote(game,id,count,site);const q=quoteTrainingOrder(game,id,count,site||null),btn=document.querySelector('.b9-primary[data-action="train"]'),max=document.querySelector('[data-army-count="max"]');if(btn)btn.disabled=!q?.ready||!Number.isInteger(Number(count))||Number(count)<1||Number(count)>500;if(max)max.disabled=!q?.maxCount;for(const b of document.querySelectorAll('.r2-army-presets [data-army-count]'))b.disabled=Number(b.dataset.armyCount)>(q?.maxCount||0);}
function rememberTradeDraft(form){uiState.tradeDraft=Object.fromEntries(new FormData(form).entries());}
document.body.addEventListener('input',event=>{if(game&&event.target.id==='hero-recruit-query'){uiState.heroRecruitDraft=event.target.value.slice(0,80);return;}if(game&&event.target.closest('[data-amd-panel]')){readMountainDraft();return;}if(game&&event.target.id==='fg-floor'){refreshFarmFloorQuote(game,uiState);return;}if(game&&['fg-hp','fg-mp'].includes(event.target.id)){const v=event.target.value;if(v!==''&&Number.isFinite(Number(v)))uiState.fg[event.target.id==='fg-hp'?'hp':'mp']=Number(v);return;}if(event.target.id==='train-count')refreshArmyQuote();else if(game&&event.target.closest('form[data-form="trade"]')){rememberTradeDraft(event.target.closest('form[data-form="trade"]'));refreshTradeQuote(game);}});
document.body.addEventListener('change', async event => {
  if(campaignSwitching)return;
  const target=event.target;
  if(game&&target.matches?.('#spell-id,#spell-hero,#spell-target,[data-item-target],[data-item-node]'))refreshSourceSpellQuote(game);
  if(game&&target.closest('[data-amd-panel]')){readMountainDraft();return;}
  if(game&&target.id?.startsWith('fg-')){readGrowthUi();if(target.id==='fg-hero'||target.id==='fg-mode'){renderCurrent();}return;}
  if(game&&target.matches('[data-p01-reserve]')){refreshFoundationForecast(game);return;}
  if(game&&target.matches('[data-p03-labor-mode],[data-p03-manual],[data-p03-priority]')){refreshP03Labor(game,target.closest('[data-p03-labor-city]'));return;}
  if(game&&target.closest('form[data-form="convoy"]')){const form=target.closest('form[data-form="convoy"]');if(form.classList.contains('lg16-composer'))refreshP03Convoy(game,form);else{const el=form.querySelector('[data-p03-convoy-quote]');if(el)el.textContent='Thông số đã đổi · xem lại báo giá trước khi xác nhận.';}return;}
  if(game&&target.matches('[data-gem-select]')){refreshFoundationGemImpact(game,target);return;}
  if(game&&['pve-unit','march-unit'].includes(target.id)){
    const id=target.id.replace('-unit','-count'),input=document.getElementById(id),max=Math.min(game.army[target.value]||0,marchTroopCapacity(game,target.value));
    if(input){input.max=String(max);input.value=String(Math.min(max,Math.max(1,Number(input.value)||1)));const label=document.querySelector('label[for="'+id+'"]');if(label)label.textContent=(id==='pve-count'?'Quân số':'Số quân điều động')+' · tối đa '+max.toLocaleString('vi-VN');}
  }
  else if(game&&target.matches('[data-hero-formation-choice]')){uiState.heroFormationTroop=target.value;renderCurrent();document.querySelector('[data-hero-formation-choice]')?.focus({preventScroll:true});}
  else if(game&&target.matches('[data-gear-copy]')){uiState.bagCopyId=target.value;renderCurrent();document.querySelector('[data-gear-copy]')?.focus({preventScroll:true});}
  else if(game&&target.matches('[data-equip-select],[data-artifact-slot]')){if(target.matches('[data-equip-select]'))uiState.equipHeroId=target.value;else uiState.equipArtifactSlot=target.value;refreshEquipQuote(game);}
  else if(game&&target.closest('form[data-form="trade"]')){rememberTradeDraft(target.closest('form[data-form="trade"]'));refreshTradeQuote(game);}
  else if(target.id==='train-barracks'||target.id==='train-count'){refreshArmyQuote();}
  else if (target.id==='combat-mode') {
    uiState.combatMode=['auto','manual','squad','squad-auto'].includes(target.value)?target.value:'squad';
  } else if (target.matches('[data-source-category]')) {
    uiState.sourceCategory=target.value;
    uiState.sourcePage=0;
    renderCurrent();
  } else if (target.matches('[data-map-land-status]')) {uiState.mapLandStatus=target.value;
  } else if (target.id==='occupation-unit') {const count=document.querySelector('#occupation-count'),max=Number(target.selectedOptions[0]?.dataset.max)||0;if(count){count.max=String(max);count.value=String(Math.min(max,Math.max(1,Number(count.value)||1)));}
  } else if (target.matches('[data-map-land-level]')) {uiState.mapLandLevel=target.value;
  } else if (target.matches('[data-map-filter]')) {uiState.mapFilter=target.value;renderCurrent();
  } else if (target.matches('[data-map-search]')||target.matches('[data-change="chapter"]')) {const n=target.matches('[data-map-search]')?(map02Nodes.find(n=>n.id===target.value)||territorySite(target.value,game)):map02Nodes.find(n=>n.chapter===Number(target.value));if(!n)return;uiState.mapCenterX=n.mapX;uiState.mapCenterY=n.mapY;uiState.mapZoom=.85;uiState.mapInspector=true;if(n.specialMountain){uiState.mapTile={col:n.mapCol,row:n.mapRow,x:n.mapX,y:n.mapY};}else{uiState.nodeId=n.id;uiState.chapter=n.chapter;uiState.mapTile=null;}renderCurrent();
  } else if (target.matches('[data-change="elflandSource"]')) {
    uiState.elflandSourceID=Number(target.value)||0;
    uiState.farmMountainFilter='all';uiState.mountainReadyOnly=false;uiState.elflandFromWorld=false;
    renderCurrent();
  } else if (target.matches('[data-setting]')) {
    const settingKey=target.dataset.setting;
    await perform('setting',{key:settingKey,value:target.checked});
    if(settingKey==='autosave'&&!game.settings.autosave)await persist(true);
    document.body.classList.toggle('effects-off',!game.settings.effects);
    document.body.classList.toggle('reduce-motion',game.settings.reducedMotion);
  } else if (target.id==='import-file' && target.files?.[0]) {
    try {
      const imported=await importSaveFile(target.files[0]);
      const identity=game?.profile.createdAt;
      showDialog({title:'Thay thế bản lưu?',message:`Tệp hợp lệ cho ${imported.profile.name}. ${game?'Cơ đồ đang chơi sẽ được sao lưu riêng trước khi thay thế.':'Tệp sẽ được mở trên thiết bị này.'}`,confirm:'Nhập và thay save',onConfirm:async()=>{
        if(busy||campaignSwitching||game?.profile.createdAt!==identity)return;
        if(!game){
          const next=advance(imported,Date.now()).state;startGame(next.profile.name,next);dirty=true;
          if(await persist(true))showToast('Đã nhập và kiểm tra bản lưu.');
          return;
        }
        busy=true;campaignSwitching=true;
        try{
          const next=advance(imported,Date.now()).state;
          const prepared=await archiveAndStartCampaign(game,next);
          startGame(prepared.profile.name,prepared);
          showToast('Đã nhập bản lưu. Cơ đồ trước đã được sao lưu riêng.');
        }catch(error){showToast('Không thể nhập save: '+error.message,'warning');}
        finally{campaignSwitching=false;busy=false;}
      }});
    } catch(error) { showToast(`Không thể nhập save: ${error.message}`,'warning'); }
    target.value='';
  }
});

window.addEventListener('hashchange',()=>{
  if (game) { const view=location.hash.slice(1); if (validViews.has(view)) setView(view,false); }
});
let exitCheckpoint=null;
function checkpointOnExit(){
  if(campaignSwitching||!game||!dirty||!game.settings.autosave||game===exitCheckpoint)return;
  if(checkpointGame(game))exitCheckpoint=game;
}
window.addEventListener('beforeunload',checkpointOnExit);
window.addEventListener('pagehide',checkpointOnExit);
// G04: blueprint orders live outside s.queues, but completion must refresh and persist just like construction.
const queueStamp=s=>JSON.stringify([s.queues,Object.values(s.d08Runtime?.heroProgressionR2?.rooms||{}).map(q=>[q.heroId,q.finishAt]),Object.values(s.d08Runtime?.convoys||{}).map(q=>[q.id,q.status,q.arriveAt,q.returnAt]),Object.values(s.d08Runtime?.landMoves||{}).map(q=>[q.id,q.status,q.finishAt]),s.cities.map(c=>[c.id,c.trainingJobs]),s.d08Runtime?.blueprintCraft?.job||null,Object.entries(s.d08Runtime?.cityBlueprintCraft||{}).filter(([,c])=>c.job).map(([id,c])=>[id,c.job]),g03Ledger(s)?.selected,g03Orders(s).map(q=>[q.armyId,q.version,q.phase,q.arrivedAt,q.occupation?.status,q.battleCommands?.length,q.autoBattle?.round,q.returnCityId])]);
document.addEventListener('visibilitychange',()=>{
  if(document.visibilityState!=='visible'){silenceCombat();gs01Clear();checkpointOnExit();syncBattleMusic();return;}
  exitCheckpoint=null;
  if(!game)return;
  const oldQueues=queueStamp(game);
  const result=advance(game,Date.now()); game=result.state;
  renderCurrent(true);
  if (queueStamp(game)!==oldQueues||result.elapsedSeconds>0) { dirty=true; persist().catch(()=>{}); }
  if (result.offlineCapped) showToast('Tiến trình offline đã tính tối đa 8 giờ.');
});

let lastHud=0, lastSave=0,lastForeground=Date.now();
setInterval(()=>{
  if (campaignSwitching||!game) return;
  const readyBefore=new Set(g03Orders(game).filter(q=>awaitingBattle(q)||awaitingGarrison(q)).map(q=>q.armyId));
  const before=queueStamp(game),oldTreatment=JSON.stringify(game.d08Runtime?.treatment),now=Date.now(),seconds=Math.floor((now-lastForeground)/1000);lastForeground=now;
  const oldThreat=game.world?.territoryThreat?.nodeId,oldTerritoryEpoch=game.world?.territoryEpoch,previousTick=game.lastTickAt,oldDay=game.gameplay?.liveProduct?.day,due=game.gameplay?.liveProduct?.travelDue||0;
  const dueConstruction=activeView==='city'?allConstructionQueues(game).map(x=>x.queue).filter(q=>!q.cityId&&q.finishAt<=now).map(q=>({plotId:q.plotId||q.primarySite,buildingId:q.buildingId,before:q.plotId?cityPlotRecord(game,q.plotId)?.level||0:game.levels[q.buildingId]||0})):[];
  const visibleCultivationId=activeView==='heroes'?document.querySelector('.hero01-studio .hero-dossier')?.dataset.p02Hero:null;
  const cultivationBefore=visibleCultivationId?h01ActionSnapshot('finishCultivation',{heroId:visibleCultivationId}):null;
  const completionBefore=completionSnapshot(game);
  const blueprintBefore=studioBlueprintSnapshot(game);
  const studioHeroBefore=studioVisibleHero(game);
  const gs01Before=gs01Snapshot(game);
  const result=advance(game,now); game=result.state;
  const gs01New=gs01Delivered(gs01Before,game);
  syncMountainReceipts();
  const cultivationAfter=visibleCultivationId?h01ActionSnapshot('finishCultivation',{heroId:visibleCultivationId}):null;
  const newCultivationReceipt=!!(cultivationBefore?.room&&!cultivationAfter?.room&&cultivationAfter?.last?.kind==='cultivation'&&cultivationAfter.last.finished&&cultivationAfter.last.serial!==cultivationBefore.last?.serial);
  const periodChanged=oldDay!==game.gameplay?.liveProduct?.day,travelReady=due>previousTick&&due<=now;
  let refresh=periodChanged||oldThreat!==game.world?.territoryThreat?.nodeId||oldTerritoryEpoch!==game.world?.territoryEpoch||(travelReady&&activeView==='events');
  if(refresh)dirty=true;
  const queueChanged=queueStamp(game)!==before;
  const treatmentChanged=JSON.stringify(game.d08Runtime?.treatment)!==oldTreatment;
  if(treatmentChanged){dirty=true;if(activeView==='army')refresh=true;}
  updateClock(game,Date.now());updateOperationsBadge(game,uiState.opsOpen);refreshHeroMilitaryVital();
  const newlyReady=g03Orders(game).filter(q=>(awaitingBattle(q)||awaitingGarrison(q))&&!readyBefore.has(q.armyId));if(newlyReady.length)playChime();
  if(newlyReady.length)showToast(newlyReady.length+' đạo quân đã đến · mở Quân lệnh (F3) để vào trận.');
  for(const q of g03Orders(game)){
   const id=CSS.escape(q.armyId),p=marchPosition(q,now);
   const marker=document.querySelector('[data-g03-route="'+id+'"] [data-g03-marker]');
   if(p&&marker){marker.setAttribute('transform','translate('+p.x+' '+p.y+')');marker.querySelector('[data-march13-heading]')?.setAttribute('transform','rotate('+p.angle+')');}
   for(const bar of document.querySelectorAll('[data-march13-progress="'+id+'"]'))bar.setAttribute('width',String(marchPercent(q,now)*1.6));
   const values={food:Math.floor(q.foodCarried||0).toLocaleString('vi-VN'),
    shortage:Number(q.shortageHours||0).toFixed(1).replace('.',','),
    eta:g03FormatDuration(Math.max(0,q.finishAt-now))};
   for(const [key,val] of Object.entries(values)){
    for(const el of document.querySelectorAll('[data-g03-'+key+'="'+id+'"]'))if(el.textContent!==val)el.textContent=val;
   }
   for(const bar of document.querySelectorAll('[data-g03-progress="'+id+'"]'))bar.value=marchPercent(q,now);
  }
  if(queueChanged||refresh){dirty=true;renderCurrent(true);}
  else if(activeView==='pve'&&document.visibilityState==='visible')refreshFarmDashboard(game,now);
  if(newCultivationReceipt)h01ActionFeedback('finishCultivation',{heroId:visibleCultivationId},cultivationBefore,cultivationAfter);
  if(studioHeroBefore)studioVisibleHeroFeedback(studioHeroBefore,game);
  for(const q of dueConstruction){const level=q.plotId?cityPlotRecord(game,q.plotId)?.level||0:game.levels[q.buildingId]||0;if(level>q.before)p01PlotCue(q.plotId,q.buildingId,'Cấp '+level+' · Hoàn thành','jade');}
  if (queueChanged) {
    const linked=completedHudLinks(completionBefore);
    const latest=game.notifications[0]; if (!linked&&latest&&!(newCultivationReceipt&&String(latest).startsWith('Tiên cảnh · Hoàn tất'))) showToast(latest);
    if(awaitingBattle(game.queues.march)&&!uiState.battleSuppressed)document.querySelector('.manual-battle-panel')?.scrollIntoView({behavior:'smooth',block:'center'});
  }
  if(!document.hidden)studioBlueprintComplete(blueprintBefore,game,now);
  if(queueChanged||refresh||treatmentChanged)persist().catch(()=>{});
  if(gs01New.length)gs01Publish(gs01New,gs01LootRow);
  if (Date.now()-lastHud>9000) {
    renderShell(game,activeView);
    if(activeView==='market')refreshTradeQuote(game);
    if(activeView==='world'||activeView==='inventory')refreshSourceSpellQuote(game);
    lastHud=Date.now();
  }
  if (game.settings.autosave && dirty && Date.now()-lastSave>25000) { lastSave=Date.now(); persist().catch(()=>{}); }
  void tickFarmSchedulers(now).catch(err=>{growthStatus(err.message||'Auto gặp lỗi.',true);mountainStatus(err.message||'Auto gặp lỗi.',true);});
},1000);

if(globalThis.__DACKY_COMBAT_PREVIEW__&&new URLSearchParams(location.search).get('squadSmoke')==='1'){
 try{
  const t=Date.now()-60000;game=createNewGame('Tây Kỳ · D2 DEV',t);
  // Preview-only fixture: D01 requires citadel level 4 for a second deployed hero.
  game.levels.citadel=4;
  const second=HEROES.find(h=>h.id!==game.heroes[0].id&&h.mobileSourceId);
  if(!second)throw Error('Missing second hero');
  game.heroes.push({...structuredClone(game.heroes[0]),id:second.id});
  const id=Object.keys(game.army)[0];game.army[id]=5000;
  game=doAction(game,{type:'march',nodeId:'node-001',troopId:id,count:5000,combatMode:'squad'},t);
  game=advance(game,Math.ceil(game.queues.march.finishAt)).state;
  if(!game.queues.march?.arrivedAt||game.queues.march.squadAllocation.length!==2)throw Error('Squad march absent');
  document.body.classList.remove('startup-mode');renderCurrent();
  if(document.querySelectorAll('.fidelity-roster.ally .fidelity-squad-card').length!==2)throw Error('Squad UI absent');
  document.body.dataset.squadSmoke='PASS';
 }catch(error){document.body.dataset.squadSmoke='FAIL';document.body.dataset.squadError=error.message;}
}else if(globalThis.__DACKY_COMBAT_PREVIEW__&&new URLSearchParams(location.search).get('productSmoke')==='1'){
  try{
    const t=Date.now();game=createNewGame('Tân chủ DEV',t);
    game=doAction(game,{type:'equip',heroId:game.heroes[0].id,itemId:'item-01'},t);
    const id=Object.keys(game.army)[0];game=doAction(game,{type:'march',nodeId:'node-001',troopId:id,count:18},t);
    game=advance(game,Math.ceil(game.queues.march.finishAt)).state;
    if(game.stats.battles!==1||game.combatReceipts.length!==1)throw Error('March receipt absent');
    game=doAction(game,{type:'duel',mode:'tower'},game.lastTickAt+1200000);
    if(game.stats.duels!==1||game.combatReceipts.length!==2)throw Error('Tower receipt absent');
    document.body.classList.remove('startup-mode');
    activeView='reports';if(!validViews.has(activeView))activeView='city';renderCurrent();
    document.body.dataset.productSmoke='PASS';
  }catch(error){document.body.dataset.productSmoke='FAIL';document.body.dataset.productError=error.message;}
}else initialize();

function refreshG03Dispatch(fill=false){
 if(!game)return;const sel=document.querySelector('#g03-hero'),origin=document.querySelector('#g03-origin'),unit=document.querySelector('#g03-unit'),count=document.querySelector('#g03-count');if(!sel||!origin||!unit||!count)return;
 const checked=[...document.querySelectorAll('[data-g03-hero-toggle]:checked')],cap=deploymentCapacity(game);if(checked.length>cap){checked.slice(cap).forEach(x=>x.checked=false);showToast('Tối đa '+cap+' thần tiên xuất trận.','warning');}
 const ids=checked.slice(0,cap).map(x=>x.dataset.g03HeroToggle);for(const opt of sel.options)opt.selected=ids.includes(opt.value);
 uiState.g03Heroes=ids;uiState.g03Unit=unit.value;
 const limit=quoteDispatchTroops(game,origin.value,ids,unit.value),n=fill?limit:Math.min(limit,Math.max(1,Math.floor(Number(count.value)||1)));count.max=String(limit);count.value=String(n);uiState.g03Count=n;
 const selected=document.querySelector('[data-g03-selected-count]'),label=document.querySelector('[data-g03-limit]');if(selected)selected.textContent=ids.length+'/'+cap;if(label)label.textContent=limit.toLocaleString('vi-VN');
 const max=document.querySelector('[data-action="g03Max"]');if(max)max.disabled=!limit;
 for(const b of document.querySelectorAll('[data-g03-reserve]'))b.disabled=b.dataset.g03BaseBlocked==='true'||!n||!limit;
 const owned=ids.length>0&&checked.slice(0,cap).every(x=>x.dataset.owned==='true');for(const b of document.querySelectorAll('[data-g03-owned]'))b.disabled=b.dataset.g03BaseBlocked==='true'||!owned;
}
document.addEventListener('change',event=>{const t=event.target;if(t.id==='g03-origin'){uiState.g03Origin=t.value;uiState.g03Heroes=null;uiState.g03Unit=null;uiState.g03Count=null;renderCurrent();}else if(t.matches('[data-g03-hero-toggle]')||t.id==='g03-unit'||t.id==='g03-count'){refreshG03Dispatch();}else if(t.id==='g03-hero'){const ids=[...t.selectedOptions].map(o=>o.value);for(const x of document.querySelectorAll('[data-g03-hero-toggle]'))x.checked=ids.includes(x.dataset.g03HeroToggle);refreshG03Dispatch();}});

document.addEventListener('toggle',event=>{if(!event.target.isConnected)return;if(event.target.matches?.('[data-amd-panel]')){uiState.amd.panelOpen=event.target.open;return;}if(event.target.matches?.('.fg-practice')){uiState.fg.practiceOpen=event.target.open;return;}const panel=event.target.matches?.('[data-g03-panel]'),dispatch=event.target.matches?.('[data-g03-dispatch]');if(panel)uiState.g03Open=event.target.open;else if(dispatch)uiState.g03DispatchOpen=event.target.open;if((panel||dispatch)&&activeView==='world'){const viewport=document.querySelector('[data-world-map]');if(viewport)queueWorldCamera(viewport);}},true);

document.addEventListener('input',e=>{if(e.target.id==='g03-count')uiState.g03Count=Math.max(1,Number(e.target.value)||1);if(e.target.id==='g03-extra')uiState.g03Extra=Math.max(0,Number(e.target.value)||0);});

// Refresh actual booking quote when the optional session medicine is toggled, not the full screen.
document.addEventListener('change',e=>{
 if(!game||!e.target.matches?.('[data-r2-boost],[data-r2-duration]'))return;
 const p=e.target.closest('[data-r2-room]'),id=p?.dataset.r2Room;if(!id)return;
 const duration=p.querySelector('[data-r2-duration]'),boost=!!p.querySelector('[data-r2-boost]')?.checked,hours=Number(duration?.value)||2;
 uiState.r2CultivationHours=hours;uiState.r2CultivationBoost=boost;
 for(const b of p.querySelectorAll('[data-action="startCultivation"]')){
  const floor=Number(b.dataset.floor)||0;if(!floor)b.dataset.hours=String(hours);
  const q=quoteHeroCultivation(game,id,Number(b.dataset.hours),Date.now(),{floor,boost});
  b.disabled=!q.available;b.title=q.reason;
  const l=b.closest('.target-card')?.querySelector('[data-r2-room-quote]');if(l){l.dataset.r2RoomQuote=String(q.hours);l.textContent=q.available?q.xp.toLocaleString('vi-VN')+' EXP · '+q.rate.toLocaleString('vi-VN')+'/giờ':(q.reason||'Chưa đủ điều kiện');}
 }
});


// Live alchemy quote: supplements update exact chance and gain before confirmation.
document.addEventListener('change',event=>{
 if(!game||activeView!=='heroes'||!event.target.matches?.('[data-r2-increment],[data-r2-success],[data-r2-material]'))return;
 const panel=event.target.closest('[data-r2-refine]');if(!panel)return;
 if(event.target.matches('[data-r2-material]')){uiState.r2RefineTier=event.target.value;for(const card of panel.querySelectorAll('[data-r2-refine-tier]'))card.hidden=card.dataset.r2RefineTier!==event.target.value;}
 const incrementId=panel.querySelector('[data-r2-increment]')?.value||'',successId=panel.querySelector('[data-r2-success]')?.value||'';
 const fmt=n=>Number(n).toLocaleString('vi-VN');
 for(const button of panel.querySelectorAll('[data-action="refineHero"]')){
  const q=quoteHeroRefinement(game,button.dataset.hero,button.dataset.sourceId,incrementId,successId),card=button.closest('.target-card');
  if(!card)continue;button.disabled=!q.available;button.title=q.reason||'Luyện Tiên';
  for(const [key,label,value] of [['root','Căn cốt',fmt(q.root)+'/'+fmt(q.cap)],['chance','Thành công',q.p+'%']]){const e=card.querySelector('[data-h01-metric="'+key+'"]');if(e){e.dataset.nativeTip=label+': '+value;e.querySelector('b').textContent=value}}
  const progress=card.querySelector('.h01-ga-refine-chance');if(progress)progress.value=q.p;
  const result=card.querySelector('[data-h01-refine-result]');if(result)result.textContent=q.reason||'Nếu thành công: '+q.root+' → '+(q.root+q.delta)+' căn cốt'+(potentialRate(q.root+q.delta)>potentialRate(q.root)?' · Tăng điểm/cấp cao nhất':'');
  card.dataset.nativeTip=q.reason||q.p+'% thành công · +'+q.delta+' căn cốt';
 }
});
