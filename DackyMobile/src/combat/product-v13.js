import {nativeR5Side} from './endgame-native-r5.js';
import {R5_REVISION,recordEndlessWin} from './endgame-r6.js';
import {getLegacyPveEncounter} from '../pve-campaign.js';
import {r2BattleReward} from '../hero-progression-r2.js';
import {heroV2Active,heroV2Row,heroV2Talent} from '../hero-v2-runtime.js';
import {naturalAttributes} from '../hero-mechanics-v2.js';
import {commanderEvolution,recordArtifactMastery} from './artifact-evolution.js';
import {equippedCopy} from './artifact-copies.js';
import {readManualBattle} from './manual-snapshot.js';
import {gemEffects,gemFlat,gemPercent,gemItemBonus,gemDuelTraits,gemRow} from './gem-d04.js';
import {d08Level,d08Troop} from '../d08-runtime.js';
import {specialtyProfile,awardSpecialty,specialtyMultiplier} from './specialty-d02.js';
import { d04Gear } from '../d04-runtime.js';
import { D04_ENHANCEMENT,D04_STARS } from '../d04-runtime-data.js';
import { d08Hero,towerRow } from '../d08-content-runtime.js';
import {HERO_RULES,heroIdentity,ascensionCount,recordHeroLevel,rosterCapacity,deploymentCapacity} from '../hero-rules-d01.js';
import {territoryCombatNode,settleTerritory,territoryView} from '../territory-r5.js';
import {ARTIFACT_SLOTS,heroTitleBonus,warMatrixProfile} from '../source-v4.js';
import {titleBonus} from '../completion-r4.js';
import { collectionBonus } from '../live-product-p2.js';
import { experienceForLevel } from '../simulated-world.js';
import { getPveEncounter, PVE_TROOPS } from '../pve-campaign.js';
// Product-facing pure adapter. Caller owns persistence and dispatch, never runs legacy settlement in parallel.
import { MOBILE_SOURCE_DATABASE,TROOPS,HEROES,ITEMS,TECHNOLOGIES,WORLD_NODES,IMMORTAL_MOUNTAINS,TOWER_FLOORS,BUZHOU_FLOORS } from '../catalog.js';
import { createCombatRuntime } from './runtime-v7.js';
import { createSourceDuelHero } from './hero-progression.js';
import { buzhouPlan,cityEffects,npcEffects,equipmentSets,itemBuff,pendingBattleBuff,itemUseRule,sourceGearGemRule,mountEligibilityReason } from '../gameplay-p15.js';
import { canEquip } from './army-artifacts.js';
import { distributeSquads, validateSquadAllocation,distributeWeightedSquads } from './squad-ownership.js';
import { matrixStats,isHoanHi,dropBonusForHeroes,LOCAL_GROWTH,skillBattlePolicy } from '../live-source-p1.js';
import { mobileEffectRate } from '../mobile-effect-rate.js';
import {sourceEquipmentSets,sourceSetEffects,spearCargoMultiplier} from '../e02-equipment-plan.js';
// Three missing source costs use only the exact owner-locked D04 ID overrides.
// Unlisted missing costs remain blocked; conversion remains the existing local policy.
export const PRODUCT_POLICY=Object.freeze({maxRounds:50,damageScale:.24,siegeDamageModel:'hp-v1',commandGrowthModel:'strong-v2',professionModel:'restore-v1',equipmentSetModel:'source-v1',offlineBalanceV1:true,heroCommandScale:.0005,enableTacticsV8:true,enableTacticsV10:true,enableBalanceV12:true,artifactCastsPerRound:2,artifactPaidFirstCastV1:true,unknownManaCost:null,artifactManaOverrides:Object.freeze({'8825':200,'8827':150,'8838':150}),recoverFromInitialDeployment:true,stopCastsOnElimination:true,defenderWinsTimeout:true,nativeHp:true,exactD02:true,enableSimulatedConversion:true,unknownManaEvidence:'D04_OWNER_LOCK_LOCAL_COST',conversionEvidence:'SIMULATED'});
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
// Owner endgame scaling: keep pre-knee ratios, raise post-knee slope without a hard cap.
// Local Dacky design informed by historical player reports, not verified Mobile formula.
function commandGrowth(raw,knee,slope){
 if(!Number.isFinite(raw))throw Error('Invalid command growth input');
 return raw<=knee?Math.max(0,raw):knee+slope*(raw-knee);
}
const copy=x=>structuredClone(x);
const integer=(n,k,min=0)=>{if(!Number.isSafeInteger(n)||n<min)throw Error('Invalid '+k);return n};
const seeded=seed=>{let x=Number(seed)>>>0;return()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296}};
const troopClassFor=id=>{const source=Number(TROOPS.find(row=>row.id===id)?.mobileSourceId);if([1000,1010,1020,1030,1040,1050].includes(source))return 'spear';if([1001,1011,1021,1031,1041,1051].includes(source))return 'shield';if([1002,1012,1022,1032,1042,1052].includes(source))return 'archer';if([1003,1013,1023,1033,1043,1053,1063].includes(source))return 'cavalry';return null;};
const formationAttackPower=(troops,formation,klass=null)=>formation.reduce((sum,row)=>{const id=row.id??row.unitId;if(klass&&troopClassFor(id)!==klass)return sum;return sum+(troops[id]?.attack??0)*row.count;},0);
// Owner correction: each newly frozen NPC squad is homogeneous. A source
// name is bound only when it resolves exactly; unresolved detachments are
// technical NPC slots, not new named immortals or verified source identities.
// In a dynamic garrison, retain source assignments up to source quantities;
// reinforcements above those quantities are explicitly unassigned.
export function npcSourceFormation(source,override){
 if(!override)return source;
 const result=[];
 for(const [unitId,count] of Object.entries(override)){
  if(!(count>0))continue;
  const rows=source.filter(r=>r.unitId===unitId&&r.count>0);
  const original=rows.reduce((sum,r)=>sum+r.count,0),kept=Math.min(original,count);
  if(original&&kept){
   const shares=rows.map((r,i)=>{const exact=r.count*kept/original;return {r,i,count:Math.floor(exact),fraction:exact-Math.floor(exact)}});
   let left=kept-shares.reduce((sum,r)=>sum+r.count,0);
   for(const part of [...shares].sort((a,b)=>b.fraction-a.fraction||a.i-b.i)){if(left<=0)break;part.count++;left--;}
   for(const part of shares)if(part.count)result.push({...part.r,count:part.count});
  }
  if(count>kept)result.push({unitId,count:count-kept});
 }
 return result;
}
export function planNpcSquads(formation,knownNames,preferredName){
 const used=new Map(),slots=new Map();
 for(const row of formation){
  const count=integer(row.count,'NPC troops',1),unit=row.unitId;
  const raw=typeof row.commander==='string'?row.commander.trim():'';
  const name=raw&&knownNames.has(raw)?raw:null;
  // A real source label that has no exact profile match is still an identity
  // to preserve; never treat a generated wave key as a human name.
  const label=!name&&raw&&(row.sourceRowIndex!=null||row.sourceTroopText)&&!/^d06-buzhou:|^npc:|^legacy-npc-/.test(raw)?raw:null;
  const identity=name||label;
  const assigned=identity&&(!used.has(identity)||used.get(identity)===unit)?identity:null;
  if(assigned)used.set(assigned,unit);
  const resolved=assigned&&name?name:null,sourceLabel=assigned&&!name?label:null;
  const key=resolved?'named:'+resolved:sourceLabel?'source-unmapped:'+sourceLabel:'unresolved:'+unit;
  const slot=slots.get(key)||{name:resolved,sourceLabel,unitId:unit,count:0,sourceNames:[]};
  slot.count+=count;
  if(row.commander&&!slot.sourceNames.includes(row.commander))slot.sourceNames.push(row.commander);
  slots.set(key,slot);
 }
 const out=[...slots.values()];
 // When only an encounter leader is known, bind that existing identity once.
 // Its unit assignment is a local deterministic policy, not a source claim.
 if(!out.some(x=>x.name||x.sourceLabel)&&knownNames.has(preferredName)&&out.length)Object.assign(out[0],{name:preferredName,assignment:'LOCAL_PRIMARY'});
 if(out.length>6)throw Error('NPC_HOMOGENEOUS_ROSTER_EXCEEDS_SIX:'+out.length);
 return out;
}

export function createProductCombat({storageCapacity, runtime=null}={}){
 if(typeof storageCapacity!=='function')throw Error('Production storageCapacity callback required');
 const rt=runtime??createCombatRuntime({database:MOBILE_SOURCE_DATABASE,troopRows:[...TROOPS, ...PVE_TROOPS],allowSimulatedLife:true});
 const heroes=Object.values(rt.index.heroes),byHero=new Map(HEROES.map(x=>[x.id,x])),byItem=new Map(ITEMS.map(x=>[x.id,x])),bySourceItem=new Map(ITEMS.filter(x=>x.mobileSourceId!=null).map(x=>[String(x.mobileSourceId),x]));
 function profileFor(save){
  const def=byHero.get(save.id);if(!def)throw Error('Unknown runtime hero '+save.id);
  let p=rt.index.heroes[String(def.mobileSourceId)];
  if(!p){const id='dev:'+def.id; p=rt.index.heroes[id]??{id,name:def.name,occupation:'Giáp sĩ',baseLevel:1,root:0,physical:def.attack*3,arcane:def.wisdom*3,strategy:def.wisdom*2,vitality:Math.max(1,def.defense*15),spirit:Math.max(1,def.wisdom*10),exclusiveArtifactIds:[],evidence:'SIMULATED'};rt.index.heroes[id]=p;}
  return p;
 }
 function eligibleGearView(p,save){
  const equipment=Object.fromEntries(Object.entries(save.equipment||{}).map(([slot,id])=>{
   const item=byItem.get(id),row=d04Gear(item?.mobileSourceId),artifact=rt.index.artifacts[String(item?.mobileSourceId)];
   const level=Math.max(Number(item?.mobileRequiredLevel)||1,Number(row?.sourceLevel)||1);
   const legal=!!item&&save.level>=level&&(!item.mobileOccupation||item.mobileOccupation==='Mọi nghề'||item.mobileOccupation===p.occupation)&&(!artifact||canEquip(artifact,p,{level:save.level}).ok)&&(slot!=='mount'||!mountEligibilityReason(item,save));
   return [slot,legal?id:null];
  }));
  return {...save,equipment};
 }
 function gearBonus(save,slot){const id=save.equipment?.[slot],item=byItem.get(id);if(!item||(save.combatDurability?.[id]??100)<=0)return 0;const key=slot==='weapon'?['công','dũng']:['phòng','thể'];const sourced=(item.mobileStats??[]).filter(r=>key.some(k=>String(r[0]).toLowerCase().includes(k))).reduce((n,r)=>n+(Number(String(r[1]).replace(/[^0-9.]/g,''))||0),0),base=clamp(Math.max(Number(item.bonus)||0,sourced),0,300),upgrade=save.gearEnhancements?.[id];return clamp(base*(1+(upgrade?.rank||0)*.02+(upgrade?.stars||0)*.03),0,300);}
 // D04 exact-ID base attributes; no slot-based estimate for an approved record.
 function exactGearStats(save){
  const out={physical:0,arcane:0,strategy:0,vitality:0,attack:0,defense:0},seen=new Set(),effects=gemEffects(save,ITEMS);
  const targets={'hero.dungVu.flat':'physical','hero.daoPhap.flat':'arcane','hero.muuLuoc.flat':'strategy','hero.theLuc.flat':'vitality','personal.physicalAttack.flat':'attack','personal.defense.flat':'defense'};
  for(const id of Object.values(save.equipment??{})){
   if(!id||seen.has(id)||(save.combatDurability?.[id]??100)<=0)continue;
   seen.add(id);
   const item=byItem.get(id),row=d04Gear(item?.mobileSourceId);
   if(!row){if(item?.type==='pháp bảo'&&!item.mobileSourceId&&['attack','defense'].includes(item.localPassiveStat))out[item.localPassiveStat]+=Math.max(0,Number(item.bonus)||0);continue;}if(save.level<row.sourceLevel)continue;
   const up=save.gearEnhancements?.[id],local=row.local;
   // Mount enhancement/stars affect movement only, not personal attributes.
   const scale=row.slot==='Ngựa'?1:1+clamp(Math.floor(Number(up?.rank)||0),0,local.enhancementCap)*D04_ENHANCEMENT.baseStatBonusPerLevel+clamp(Math.floor(Number(up?.stars)||0),0,local.starCap)*D04_STARS.baseStatBonusPerStar;
   for(const stat of row.sourceStats??[]){const key=targets[stat.target];if(key&&stat.unit==='flat'&&Number.isFinite(stat.value))out[key]+=Math.round(stat.value*scale+stat.value*gemItemBonus(effects,id,key));}
  }
  return out;
 }
 function duelStats(p,save,state=null,tower=false){
  if(heroV2Active(save))save=eligibleGearView(p,save);
  const now=state?.lastTickAt??0,flat=key=>state?itemBuff(state,key,now):0;
  const gear=exactGearStats(save),set=sourceSetEffects(sourceEquipmentSets(save)),matrix=matrixStats(save,ITEMS),retained=save.ascended?save.ascensionRetained??{}:{},identity=heroIdentity(p,byHero.get(save.id)?.mobileQuality??byHero.get(save.id)?.quality),potential=save.potential??{},effects=gemEffects(save,ITEMS),gemBase=gemFlat(effects);
  const promoted=ascensionCount(save)>0,capstone=promoted&&save.deified&&save.divineLevel>=20,giap=p.occupation==='Giáp sĩ',dao=p.occupation==='Đạo sĩ',chan=p.occupation==='Chân nhân';
  const legacyGenerated=()=>createSourceDuelHero({...p,...(save.ascended?{baseLevel:1}:{}),growthCoefficient:identity.coefficient,ascensionCount:ascensionCount(save),root:p.root+(save.rootBonus??0)+(save.sourceRootBonus??0)+Object.values(save.mobileRootBonuses||{}).reduce((n,v)=>n+(Number(v)||0),0),physical:Math.max(retained.physical??0,p.physical)+(promoted&&giap?Math.round(p.physical*.10):0)+flat('heroFlatPhysical')+matrix.physical+(potential.physical??0)+gear.physical+gemBase.physical+set.physical,arcane:Math.max(retained.arcane??0,p.arcane)+(promoted&&dao?Math.round(p.arcane*.10):0)+flat('heroFlatArcane')+matrix.arcane+(potential.arcane??0)+gear.arcane+gemBase.arcane,strategy:Math.max(retained.strategy??0,p.strategy)+(promoted&&chan?Math.round(p.strategy*.10):0)+flat('heroFlatStrategy')+matrix.strategy+(potential.strategy??0)+gear.strategy+gemBase.strategy+set.strategy,vitality:p.vitality+(potential.vitality??0)+gear.vitality,spirit:p.spirit+(potential.spirit??0)},{level:save.level});
  const v2=heroV2Active(save),raw=v2?naturalAttributes(heroV2Row(save),save):null;
  const generated=v2?createSourceDuelHero({...p,baseLevel:save.level,physical:raw.physical+(promoted&&giap?Math.round(p.physical*.10):0)+flat('heroFlatPhysical')+matrix.physical+(potential.physical??0)+gear.physical+gemBase.physical+set.physical,arcane:raw.arcane+(promoted&&dao?Math.round(p.arcane*.10):0)+flat('heroFlatArcane')+matrix.arcane+(potential.arcane??0)+gear.arcane+gemBase.arcane,strategy:raw.strategy+(promoted&&chan?Math.round(p.strategy*.10):0)+flat('heroFlatStrategy')+matrix.strategy+(potential.strategy??0)+gear.strategy+gemBase.strategy+set.strategy,vitality:raw.vitality+(potential.vitality??0)+gear.vitality,spirit:raw.spirit+(potential.spirit??0)},{level:save.level}):legacyGenerated();
  const stats=generated.stats;let commandStrategy=generated.progress.values.strategy;
  if(capstone&&giap)stats.attack=Math.round(stats.attack*1.20);
  if(promoted){stats.maxHp=Math.round(stats.maxHp*(chan?1.10:1.05));stats.maxMana=Math.round(stats.maxMana*(giap?1.10:1.05));}
  if(state){
   const now=state.lastTickAt??0,bonus=key=>Math.max(itemBuff(state,key,now),itemBuff(state,'hero:'+save.id+':'+key,now));
   const physical=bonus('heroPhysical'),arcane=bonus('heroArcane'),strategy=bonus('heroStrategy'),vitality=bonus('heroVitality'),mana=bonus('heroMana');
   stats.attack=Math.round(stats.attack*(1+physical));stats.magic=Math.round(stats.magic*(1+arcane));
   stats.defense=Math.round(stats.defense*(1+strategy*.3+vitality*.2));stats.resistance=Math.round(stats.resistance*(1+strategy*.3+mana*.2));
   commandStrategy=Math.round(commandStrategy*(1+strategy));stats.speed=Math.round(stats.speed*(1+strategy*.4));stats.maxHp=Math.round(stats.maxHp*(1+vitality));stats.maxMana=Math.round(stats.maxMana*(1+mana));
  }
  // D04: ordinary artifact stars do not provide combat stats.
  const legacyGear=slot=>d04Gear(byItem.get(save.equipment?.[slot])?.mobileSourceId)?0:gearBonus(save,slot),weapon=legacyGear('weapon')+legacyGear('relic')+legacyGear('relic2'),armor=['armor','helmet','belt','boots','gloves','mount'].reduce((n,k)=>n+legacyGear(k),0),mastery=1+clamp(Number(save.skillLevel)||1,1,10)*.025+clamp(Number(save.affinity)||0,0,100)*.001;
  const out={...stats,speed:Math.round(stats.speed*(1+set.speedPct)),attack:Math.round((stats.attack+gear.attack+weapon+(save.potential?.attack??0))*mastery),magic:Math.round((stats.magic+weapon*.4+(save.potential?.magic??0))*mastery),defense:Math.round((stats.defense+gear.defense+armor+(save.potential?.defense??0))),resistance:stats.resistance+Math.round(armor*.6)};
  if(state){const c=collectionBonus(state),t=titleBonus(state),ht=heroTitleBonus(save,state.lastTickAt??0);out.attack+=c.attack+t.attack+ht.attack;out.magic+=c.magic+t.magic+ht.magic;out.defense+=c.defense+t.defense+ht.defense;}
  if(save.deified){const scale=1+.03*(save.divineLevel||1);for(const k of ['attack','magic','defense','resistance','maxHp','maxMana'])out[k]=Math.round(out[k]*scale);}
  const book=tower&&itemUseRule(bySourceItem.get(String(save.towerBookSourceId||'')))?.towerEffects;
  for(const [key,ratio] of Object.entries(book?.stats||{}))if(Number.isFinite(out[key])&&Number.isFinite(ratio))out[key]=Math.round(out[key]*(1+ratio));
  gemPercent(effects,out);
  const t=identity.talent;if(Number.isFinite(out[t.stat]))out[t.stat]=out[t.stat]*(1+t.perRank*clamp(save.talentRank??1,1,5));
  for(const k of ['maxHp','maxMana'])out[k]=Math.max(k==='maxHp'?1:0,Math.round(out[k]));
  out.commandDaoPhap=generated.progress.values.arcane;out.commandStrategy=commandStrategy;out.commandLeadBonus=promoted?(dao?.10:.05):0;out.commandCapacityBonus=state?Math.max(0,itemBuff(state,'marchCapacity',now),pendingBattleBuff(state,'marchCapacity')):0;
  return out;
 }
 // Source technology IDs 41/42, exact cumulative D08 rows, no new balance values.
 function personalResearchPct(state,id){
  const level=Math.max(0,Math.min(30,Math.floor(Number(state?.technologies?.[id])||0)));
  return level?Number(d08Level('technology',id,level)?.effects?.effectPct)||0:0;
 }
 function personalDefense(stats,state){
  const pct=personalResearchPct(state,'tech-18');
  return pct?{...stats,defense:Math.round(stats.defense*(100+pct)/100)}:stats;
 }
 function commander(save,state){
  const p=profileFor(save),level=integer(save.level,'hero level',1);if(heroV2Active(save))save=eligibleGearView(p,save);const stats=duelStats(p,save,state);
  const ids=[...new Set(ARTIFACT_SLOTS.flatMap(slot=>{const gear=byItem.get(save.equipment?.[slot]),aid=gear?.mobileSourceId==null?null:String(gear.mobileSourceId),artifact=rt.index.artifacts[aid];return artifact&&canEquip(artifact,p,{level}).ok?[aid]:[];}))];
  return {heroId:p.id,instanceId:save.id,heroMechanicsRevision:save.heroMechanicsRevision===2?2:1,heroV2Talent:heroV2Talent(save),activeMatrix:save.activeMatrix??null,level,mana:clamp(Math.floor(save.combatMana??stats.maxMana),0,stats.maxMana),maxMana:stats.maxMana,vitality:clamp(Math.floor(save.combatVitality??stats.maxHp),0,stats.maxHp),maxVitality:stats.maxHp,equippedArtifactIds:ids,ownedArtifactIds:ids,commandAttack:commandGrowth((stats.attack+stats.magic*.3)*PRODUCT_POLICY.heroCommandScale,1,10),commandDefense:commandGrowth(stats.defense*.0005,.3,4),finalStats:personalDefense(stats,state),researchManaDiscountPct:personalResearchPct(state,'tech-19'),equipmentSet:sourceSetEffects(sourceEquipmentSets(save)),profession:{stage:save.deified&&save.divineLevel>=20&&ascensionCount(save)>0?2:ascensionCount(save)>0?1:0,armyLife:(ascensionCount(save)>0&&p.occupation==='Giáp sĩ'?.10:0)+Math.min(1.5,Math.max(0,stats.magic-1000)*.0002),armyAttack:ascensionCount(save)>0&&p.occupation==='Chân nhân'?.10:0,armyDefense:ascensionCount(save)>0&&save.deified&&save.divineLevel>=20&&p.occupation==='Giáp sĩ'?.10:0,artifactManaFactor:ascensionCount(save)>0&&save.deified&&save.divineLevel>=20&&p.occupation==='Đạo sĩ'?.5:1,marchSpeed:ascensionCount(save)>0&&save.deified&&save.divineLevel>=20&&p.occupation==='Chân nhân'?.10:0},gemEffects:gemEffects(save,ITEMS),duelGemTraits:gemDuelTraits(gemEffects(save,ITEMS)),artifactEvolution:commanderEvolution(state,ids,ITEMS,rt.index,save),artifactCopyIds:Object.fromEntries(ids.map(id=>{const item=ITEMS.find(i=>i.type==='pháp bảo'&&String(i.mobileSourceId)===id&&Object.values(save.equipment||{}).includes(i.id));return [id,equippedCopy(state,save,item?.id)?.id??null];})),specialty:specialtyProfile(p,save),divineLevel:save.deified?Math.min(20,save.divineLevel||1):0,occupation:p.occupation,combatSkills:save.combatSkills??{},activeCombatSkill:skillBattlePolicy(save).name,activeCombatSkillLevel:skillBattlePolicy(save).level,troopRecoverySuppression:save.combatSkills?.['Truy kích']?.advanced&&save.combatSkills['Truy kích'].level>=17?.30:0,evidence:p.evidence};
 }
 function recover(state,now){if(!Number.isFinite(now))throw Error('INVALID_TIME');const s=copy(state);for(const h of s.heroes){const last=h.combatUpdatedAt;if(!Number.isFinite(last)||now<=last)continue;const c=commander(h,s),ticks=Math.floor((now-last)/60000);if(ticks<=0)continue;h.combatMana=Math.min(c.maxMana,c.mana+Math.ceil(c.maxMana*.05)*ticks);h.combatVitality=Math.min(c.maxVitality,c.vitality+Math.ceil(c.maxVitality*.05)*ticks);h.combatUpdatedAt=last+ticks*60000;}return s;}
 function enemyCommander(n, requestedLevel, name, bossLoadout=null){
  const named=name?heroes.find(row=>row.name===name):null,p=named??heroes[(Math.max(0,n-1)*37)%heroes.length],level=requestedLevel??p.baseLevel;
  // Source base-level floors previously swallowed the local fifth-field
  // increment. Only the stat-growth input changes; keep nominal combat level
  // (artifact eligibility/fatigue), source roster, strong-v2 and restore-v1.
  const bossGrowthLevels=bossLoadout&&named?Math.max(0,Number(bossLoadout.localGrowthLevels)||0):0,growthLevel=bossGrowthLevels?Math.max(p.baseLevel,level)+bossGrowthLevels:level,stats=createSourceDuelHero(p,{level:growthLevel}).stats;
  const spells=[...new Set((bossLoadout?.spells??[]).map(String).filter(id=>rt.index.artifacts[id]?.status==='MAPPED'))];
  const gear=(bossLoadout?.equipment??[]).map(row=>({row,item:ITEMS.find(item=>String(item.mobileSourceId)===String(row.id)&&item.fieldProvenance?.mobileSourceId?.sourceTable==='vat-pham')})).filter(x=>x.item);
  const stat=(item,re)=>(item.mobileStats??[]).filter(row=>re.test(String(row[0]).toLowerCase())).reduce((sum,row)=>sum+(Number(String(row[1]).replace(/[^0-9.]/g,''))||0),0);
  // Exact Mobile IDs are reused where available; forge scaling is a clearly
  // labeled local adapter because the legacy equipment formula is unknown.
  const attackGear=gear.reduce((sum,{row,item})=>sum+Math.max(stat(item,/công|đánh|attack/),stat(item,/pháp/))*(1+Math.max(0,row.forgeLevel||0)*.05),0);
  const defenseGear=gear.reduce((sum,{row,item})=>sum+Math.max(stat(item,/thủ|phòng|defen/),stat(item,/thể/))*(1+Math.max(0,row.forgeLevel||0)*.05),0);
  return {heroId:p.id,instanceId:'npc:'+n,name:name||p.name,level,mana:stats.maxMana,maxMana:stats.maxMana,vitality:stats.maxHp,maxVitality:stats.maxHp,equippedArtifactIds:spells,ownedArtifactIds:spells,commandAttack:commandGrowth((stats.attack+attackGear+stats.magic*.3)*PRODUCT_POLICY.heroCommandScale,1,10),commandDefense:commandGrowth((stats.defense+defenseGear)*.0005,.3,4),specialty:specialtyProfile(p),profession:{stage:0,armyLife:Math.min(1.5,Math.max(0,stats.magic-1000)*.0002),armyAttack:0,armyDefense:0,artifactManaFactor:1,marchSpeed:0},finalStats:{...stats,attack:stats.attack+attackGear,defense:stats.defense+defenseGear},equipmentSourceIds:gear.map(x=>x.item.mobileSourceId),...(bossLoadout?{bossGrowthLevels}:{}),loadoutEvidence:bossLoadout?'MIXED':'SIMULATED'};
 }
 function assigned(state){const out=state.heroes.filter(h=>h.assigned&&h.combatVitality!==0).slice(0,deploymentCapacity(state));if(!out.length)throw Error('No assigned commander');return out}
 function ensureNew(state,id){if(typeof id!=='string'||!id)throw Error('Missing battle ID');if((state.combatReceipts??[]).includes(id))throw Error('ALREADY_SETTLED');}
 function marchInput(state,q){
  const node=territoryCombatNode(state,q)??WORLD_NODES.find(n=>n.id===q.nodeId)??(q.endgameRevision===R5_REVISION?getPveEncounter(q.nodeId):getLegacyPveEncounter(q.nodeId));if(!node)throw Error('UNKNOWN_NODE');
  if(q.battleInput)return {node,input:readManualBattle(q)};
  const stacks=Object.entries(q.troops??{}).map(([id,count])=>{if(!rt.troops[id])throw Error('UNKNOWN_TROOP');return {id,count:integer(count,'troop count',1)}});
  if(!stacks.length)throw Error('EMPTY_MARCH');
  const r5=q.endgameRevision===R5_REVISION?nativeR5Side(node.id,q.pveAssault?.waveIndex??0,{createProductCombat,PRODUCT_POLICY}):null;
  const e=new Map();const override=state.gameplay?.strategic?.npc?.[node.id]?.troops;
  const sourceFormation=WORLD_NODES.find(x=>x.id===node.id)?.enemy?.formation??node.enemy?.formation??[];
  const formation=r5?r5.squadStacks.flatMap(g=>g.map(t=>({unitId:t.id,count:t.count}))):q.pveAssault?.formation?.length?q.pveAssault.formation:override?npcSourceFormation(sourceFormation,override):node.enemy?.formation??[];for(const r of formation){if(!rt.troops[r.unitId])throw Error('UNKNOWN_NPC_TROOP');const count=integer(r.count,'NPC troops',1);e.set(r.unitId,(e.get(r.unitId)??0)+count)}
  if(!e.size)throw Error('EMPTY_NPC');
  const party=q.commanderIds?q.commanderIds.map(id=>{const h=state.heroes.find(x=>x.id===id);if(!h)throw Error('COMMANDER_MISSING');return h}):assigned(state);
  const [a,...reserves]=party.map(h=>commander(h,state));
  if(a.vitality===0&&!reserves.some(x=>x.vitality>0))throw Error('EXHAUSTED');
  const n=Number(node.id.split(/[-:]/).at(-1))||1,primaryName=node.enemy.commander??node.enemy.formation?.[0]?.commander,battleBuff=key=>pendingBattleBuff(state,key);
  let enemy=enemyCommander(n,node.commanderLevel,primaryName,node.bossLoadout);
  const eventMatrix=q.sourceEvent?.kind==='war'?warMatrixProfile(state.gameplay?.v4?.war):null;
  a.commandAttack=Math.max(0,a.commandAttack*(1+battleBuff('artifactPower')));

  const rate=(id,fallback)=>mobileEffectRate(TECHNOLOGIES.find(x=>x.id===id)?.mobileLevelCosts?.find(x=>Number(x.level)===1)?.effect,fallback);
  const research=(id,fallback)=>clamp((state.technologies?.[id]??0)*rate(id,fallback),0,1);
  const ownMagic=cityEffects(state,state.lastTickAt??0),enemyMagic=npcEffects(state,node.id,state.lastTickAt??0),enemyStacks=[...e].map(([id,count])=>({id,count})),ownPower=formationAttackPower(rt.troops,stacks),enemyPower=formationAttackPower(rt.troops,enemyStacks),armyGems=party.flatMap(hero=>Object.values(hero.equipment??{}).filter(id=>id&&(hero.combatDurability?.[id]??100)>0).flatMap(id=>hero.gearEnhancements?.[id]?.gems??[]).map(id=>sourceGearGemRule(byItem.get(id)))).filter(gem=>gem?.kind==='armyCombatGem');
  let ownSquads,enemySquads,enemyReserves=[];
  if(q.squadMode===true){
   ownSquads=q.squadAllocation?validateSquadAllocation(stacks,q.squadAllocation,party.length):q.squadCap?distributeWeightedSquads(stacks,[a,...reserves],party.map(h=>h.squadWeight||50),q.squadCap):distributeSquads(stacks,[a,...reserves]);
   if(r5){enemy=r5;enemyReserves=r5.reserves;enemySquads=r5.squadStacks;}else{
   const knownNames=new Set(heroes.map(h=>h.name)),plan=planNpcSquads(formation,knownNames,primaryName);
   const roster=plan.map((slot,i)=>{
    // Unresolved NPCs reuse the encounter's existing baseline stat profile,
    // without copying boss gear or artifacts. Their instance is never shown
    // as that underlying template hero's identity or portrait.
    const profile=enemyCommander(!slot.name||i===0?n:n*10+i,node.commanderLevel,slot.name??primaryName,i===0?node.bossLoadout:null);
    if(!slot.name){
     profile.instanceId='npc:unresolved:'+n+':'+i+(slot.sourceLabel?':'+encodeURIComponent(slot.sourceLabel):'');
     profile.name=slot.sourceLabel?slot.sourceLabel+' · chưa ánh xạ':'Chỉ huy chưa xác định';
     if(i>0){profile.equippedArtifactIds=[];profile.ownedArtifactIds=[];}
    }else profile.instanceId=i===0?'npc:'+n:'npc:'+n+':'+i;
    return {...profile,npcSourceNames:slot.sourceNames,npcAssignment:slot.assignment??(slot.name?'SOURCE_NAME_MATCH':slot.sourceLabel?'SOURCE_NAME_UNMAPPED':'UNRESOLVED_LOCAL_SLOT')};
   });
   enemy=roster[0];enemyReserves=roster.slice(1);
   enemySquads=validateSquadAllocation(enemyStacks,plan.map(x=>[{id:x.unitId,count:x.count}]),roster.length);
   }
  }
  enemy.commandAttack=Math.max(0,enemy.commandAttack*(1-battleBuff('enemyArtifactPowerReduction')));
  if(battleBuff('enemyArtifactBlock'))enemy.equippedArtifactIds=[];
  // Army core has no per-stack colored-socket events. Keep troop-class effects
  // in this product adapter; first-round effects use a simulated six-round mean.

  // The captured wall level is a difficulty input. HP is the local siege curve.
  const cityWallHp = 8 + (node.mobileWallLevel ?? node.level ?? 1) * (1 + node.chapter / 2) + node.power * .025;
  const wallLevel=Number(node.mobileWallLevel??node.wallLevel),wallRow=Number.isInteger(wallLevel)&&wallLevel>0?d08Level('building','wall',wallLevel):null;
  const siege=['Thành trì NPC','Danh thành'].includes(node.kind)?wallRow?.effects?.wallHP?{hp:wallRow.effects.wallHP,armor:10+2*wallLevel}:node.kind==='Thành trì NPC'?{hp:Math.max(1,(node.wallLevel||1)*60),armor:12}:{hp:Math.max(1,Math.round(cityWallHp)),armor:4+node.chapter}:null;
  const attritionAttack=Math.min(.35,battleBuff('enemyTroopLoss')*3);
  const matrixAttack=eventMatrix?.troopAttackRatio??0,matrixDefense=eventMatrix?.troopDefenseRatio??0;
  const eventEffects=q.sourceEvent?.kind==='war'?{kind:'war',index:q.sourceEvent.index,matrix:eventMatrix,evidence:'LIVE_UI_VALUES_WITH_SIMULATED_NONSTACKING_POLICY'}:null;
  return {node,input:{
   battleId:q.battleId??'march:'+q.nodeId+':'+q.startAt+':'+q.seed,seed:q.seed,
   sides:[
    {...a,reserves,retreatAllowed:!!q.route?.weightedEdges,stance:'auto',commanderMode:q.sourceOwned?'deplete':'adaptive',stacks,...(ownSquads?{squadStacks:ownSquads}:{}),armyAttack:research('tech-10',.012)+(ownMagic.attack??0)+battleBuff('attack')+attritionAttack+matrixAttack,armyDefense:research('tech-11',.004)+(ownMagic.defense??0)+(ownMagic.wallDefense??0)+battleBuff('defense')+matrixDefense,armyLife:research('tech-12',.02),armyMorale:clamp((state.morale??80)/500,0,.2),morale:clamp(state.morale??80,0,100)},
    {...enemy,stance:'auto',armyAttack:(state.world.treaties.includes(node.id)?-.12:0)+(enemyMagic.attack??0)-battleBuff('enemyAttackReduction'),armyDefense:(enemyMagic.defense??0)-battleBuff('enemyDefenseReduction'),stacks:enemyStacks,...(enemySquads?{reserves:enemyReserves,squadStacks:enemySquads}: {})}
   ],siege,policy:{...PRODUCT_POLICY},...(eventEffects?{eventEffects}:{})
  }};
 }
 function credit(s,reward){const cap=storageCapacity(s);if(!Number.isFinite(cap)||cap<0)throw Error('INVALID_CAPACITY');const granted={};for(const [k,v] of Object.entries(reward)){if(!Object.hasOwn(s.resources,k)||!Number.isFinite(v)||v<0)continue;const before=s.resources[k];s.resources[k]=Math.min(Math.max(before,k==='jade'?99999:cap),before+v);granted[k]=s.resources[k]-before}return granted;}
 function report(s,entry,now){s.reports.unshift({id:s.nextReportId++,at:now,...entry});s.reports=s.reports.slice(0,100);}
 function note(s,message){s.notifications=[message,...(s.notifications??[])].slice(0,12);}
 function xp(h,amount){if(h.level>=HERO_RULES.levelCap)return 0;const before=h.xp??0;let consumed=0;h.xp=before+amount;while(h.level<HERO_RULES.levelCap&&h.xp>=experienceForLevel(h.level)){const required=experienceForLevel(h.level);consumed+=required;h.xp-=required;h.level++;recordHeroLevel(h);if(h.level%4===0)h.skillLevel=Math.min(10,(h.skillLevel??1)+1)}if(h.level>=HERO_RULES.levelCap)h.xp=0;return Math.max(0,Math.min(amount,consumed+h.xp-before));}
 function recordGrowth(rows,h,reward){const levelBefore=h.level,skillBefore=h.combatSkillPoints||0,granted=xp(h,reward.xp);h.combatSkillPoints=skillBefore+reward.skill;rows.push({heroId:h.id,xp:granted,skillPoints:h.combatSkillPoints-skillBefore,levelBefore,levelAfter:h.level});}
 function growthReceipt(s,before,rows){return {heroXp:rows.reduce((n,x)=>n+x.xp,0),fame:s.fame-before,heroGrowth:rows};}
 function receipt(s,id){s.combatReceipts=[...(s.combatReceipts??[]),id];}
 function finishMarch(state,{now,commands=null}={}){
  const q=state.queues?.march;if(!q)throw Error('NO_PENDING_MARCH');if(!Number.isFinite(now)||now<q.finishAt)throw Error('MARCH_NOT_ARRIVED');
  const {node,input}=marchInput(state,q);ensureNew(state,input.battleId);
  let battle;if(commands){const session=rt.session(input);let prefix=commands.length;while(prefix>0&&Object.keys(commands[prefix-1]).length===0)prefix--;for(const cmd of commands.slice(0,prefix))session.step(cmd);const snap=prefix<commands.length?session.complete():session.snapshot();if(!snap.finished||snap.commands.length!==commands.length)throw Error('BATTLE_NOT_FINISHED');battle=snap.result;}else battle=rt.army(input);
  const consumedBattleBuffs=(state.gameplay?.nextBattleBuffs??[]).map(({sourceId,key,ratio,evidence,simulated})=>({sourceId,key,ratio,evidence,simulated}));
  const s=copy(state),growth=[];s.queues.march=null;if(s.gameplay)s.gameplay.nextBattleBuffs=[];recordArtifactMastery(s,battle,ITEMS);const settlement=battle.settlement[0];
  for(const [id,n] of Object.entries(q.troops)){const left=settlement.remaining[id],w=settlement.wounded[id],d=settlement.dead[id];if(left+w+d!==n)throw Error('CASUALTY_MISMATCH');s.army[id]=(s.army[id]??0)+left;s.wounded[id]=(s.wounded[id]??0)+w;}
  for(const c of battle.commanders?.[0]??[]){const h=s.heroes.find(x=>x.id===c.instanceId);if(!h)throw Error('COMMANDER_MISSING');h.combatMana=c.mana;h.combatVitality=c.vitality;h.combatUpdatedAt=now;const engaged=battle.rounds.some(r=>r.sides?.[0]?.instanceId===h.id&&r.sides[0].stacks.some(t=>t.count>0)||r.events.some(e=>e.side===0&&e.sideSquadId===h.id));if(engaged){h.affinity=clamp((h.affinity??0)+(battle.victory?2:1),0,100);if(!(commands??q.battleCommands??[]).some(cmd=>cmd.retreat===true)){const reward=r2BattleReward(node,battle.victory,itemBuff(s,'heroXp',now));recordGrowth(growth,h,reward);}awardSpecialty(h,c,node,battle.rounds,battle.victory,now,rt.troops);}}
  // Unmapped durability/loyalty must be acknowledged by caller; cannot silently discard.
  const unresolved=battle.settlementIntents.filter(e=>e.targetSide===0);for(const intent of unresolved){const h=s.heroes.find(x=>x.id===battle.commanders?.[0]?.find(c=>c.heroId===intent.heroId)?.instanceId);if(!h)throw Error('INTENT_HERO_MISSING');if(intent.kind==='loyalty')h.combatLoyalty=clamp((h.combatLoyalty??100)+intent.amount,0,100);else if(intent.kind==='durability'){h.combatDurability={...(h.combatDurability??{})};for(const [slot,id] of Object.entries(h.equipment??{}))if(id&&byItem.get(id)?.type!=='pháp bảo')h.combatDurability[id]=clamp((h.combatDurability[id]??100)+intent.amount,0,100);}else throw Error('UNMAPPED_SETTLEMENT_INTENT');}
  let loot={},capturedHero=null;s.stats.battles++;
  if(battle.victory){s.stats.victories++;s.fame+=10+node.chapter*3;const chapter=s.world.chapterProgress[String(node.chapter)]??={wins:0,fieldWins:0,citiesCaptured:0};if(!node.pveEncounter&&(!q.territoryOrder||q.territoryOrder==='capture'&&!node.territoryGenerated))chapter.wins++;
   const captureChance=clamp(itemBuff(s,'captureChance',now),0,.25),enemyHero=HEROES.find(row=>String(row.mobileSourceId)===String(input.sides[1].heroId)),heroLimit=rosterCapacity(s);
   if(captureChance&&enemyHero&&!s.heroes.some(row=>row.id===enemyHero.id)&&s.heroes.length<heroLimit&&seeded((q.seed^0x85ebca6b)>>>0)()<captureChance){const profile=rt.index.heroes[String(enemyHero.mobileSourceId)];capturedHero=enemyHero.id;s.heroes.push({id:enemyHero.id,level:clamp(profile?.baseLevel??1,1,100),xp:0,assigned:false,equipment:{weapon:null,armor:null,artifact:null},skillLevel:1,affinity:0});s.stats.heroesRecruited++;s.gameplay.actions.recruit=(s.gameplay.actions.recruit??0)+1;note(s,`Bắt giữ được thần tiên ${enemyHero.name} · tỷ lệ 5% theo lệnh bài; cơ chế bắt giữ có ngưỡng SIMULATED.`);}
   const reward=node.pveEncounter?{}:{...node.loot};
   if(q.territoryOrder&&(q.territoryOrder==='raid'||node.territoryGenerated)){
     // Territory actions do not unlock campaign chapters by farming generated cells.
   }else if (node.pveEncounter) {
     if(node.endlessKind){recordEndlessWin(s,node.id);}else s.world.pveWins = {...s.world.pveWins, [node.id]: true};
     if(node.buzhouFloor)s.world.buzhouFloor=Math.max(s.world.buzhouFloor??0,node.buzhouFloor);
   } else if(node.kind==='Danh thành'){/* Ownership is settled only by the timed occupation ledger. */}
   else {if(s.gameplay&&node.kind==='Dã địa')s.gameplay.fieldRank=Math.max(s.gameplay.fieldRank??0,node.level??1);chapter.fieldWins++;s.world.storyStage=Math.max(s.world.storyStage,node.chapter*3);}
   if(node.isBoss&&!s.world.campaignComplete){s.world.campaignComplete=true;s.stats.bossesDefeated++;s.world.storyStage=24;s.fame+=1000;/* no unsourced additional campaign payout */}
   if(q.territoryOrder==='raid'){
    const roster=battle.commanders?.[0]??[],squads=battle.sides[0].squads;
    const groups=squads?.length?squads.map(x=>({stacks:x.stacks,commander:roster.find(c=>c.instanceId===x.instanceId||c.instanceId===x.id)})):[{stacks:battle.sides[0].stacks,commander:roster[battle.activeCommanderIndices?.[0]??0]}];
    let remaining=Math.max(0,Math.floor(groups.reduce((total,g)=>total+g.stacks.reduce((n,t)=>{const unit=rt.troops[t.id],carry=d08Troop(unit?.mobileSourceId)?.stats?.['Tải']??0;return n+t.count*carry*specialtyMultiplier(g.commander,unit)*spearCargoMultiplier(g.commander?.equipmentSet,d08Troop(unit?.mobileSourceId)?.family);},0),0))-(q.carriedFood??0));
    const view=territoryView(s,node,now);
    for(const k of Object.keys(reward)){const available=k===view.resource?view.stock:0;reward[k]=Math.max(0,Math.min(reward[k],available,remaining));remaining-=reward[k];}
    loot=credit(s,reward);settleTerritory(s,q,node,true,now,loot);
   }else{settleTerritory(s,q,node,true,now);loot=credit(s,reward);}
   // R2 EXP and skill points are settled once for actual participants above.
  }
  const itemDrop=null; // D06/D04: no unbound random gear grant.
  const enemySettlement=battle.settlement?.[1],enemyCasualties=Object.fromEntries(Object.keys(enemySettlement?.dead||{}).map(id=>[id,(enemySettlement.dead[id]||0)+(enemySettlement.wounded?.[id]||0)]).filter(([,count])=>count>0));
  s.morale=clamp(s.morale+(battle.victory?2:-5),0,100);receipt(s,input.battleId);report(s,{type:'army',...growthReceipt(s,state.fame,growth),target:node.name,targetKind:node.kind,victory:battle.victory,rounds:battle.rounds.map(r=>({...r,ownDamage:r.incoming[1],enemyDamage:r.incoming[0],...(r.hpIncoming?{ownHpDamage:r.hpIncoming[1],enemyHpDamage:r.hpIncoming[0]}:{}),ownMorale:s.morale,activeSkills:r.events.filter(e=>e.type==='artifactCast').map(e=>e.name)})),ownPower:Object.values(q.troops).reduce((n,v)=>n+v,0),enemyPower:input.sides[1].stacks.reduce((n,t)=>n+t.count,0),enemyCommander:input.sides[1].name||rt.index.heroes[input.sides[1].heroId].name,enemyFormation:input.sides[1].stacks.map(t=>({unitId:t.id,count:t.count})),enemyCasualties,bossLoadout:node.bossLoadout?{...node.bossLoadout,localGrowthLevels:input.sides[1].bossGrowthLevels??0}:null,enemyEquipmentSourceIds:input.sides[1].equipmentSourceIds??[],enemyCommandBonuses:{attack:input.sides[1].commandAttack??0,defense:input.sides[1].commandDefense??0},enemyLoadoutEvidence:input.sides[1].loadoutEvidence??'SIMULATED',...(node.endlessKind?{endless:{kind:node.endlessKind,tier:node.endlessTier,scale:node.endlessScale,record:s.world.endlessProgress?.[node.endlessKind]??0}}:{}),battleCommands:q.battleCommands??commands??[],battleItems:consumedBattleBuffs,eventEffects:input.eventEffects??null,events:battle.events,dead:settlement.dead,wounded:settlement.wounded,loot,itemDrop,capturedHero,troopsSent:{...q.troops},combatBattleId:input.battleId,...(q.territoryOrder?{territoryOrder:q.territoryOrder,territoryId:node.id}:{}),evidence:'SIMULATED'},now);note(s,node.name+(battle.victory?' · Thắng trận':' · Rút lui'));return {state:s,battle,loot};
 }
 function quoteDuel(state,mode,mountainId){
  if(!['mountain','tower','buzhou'].includes(mode))throw Error('UNKNOWN_MODE');
  const mountain=mode==='mountain'?IMMORTAL_MOUNTAINS.find(x=>x.id===mountainId):null;
  if(mode==='mountain'&&(!mountain||state.world.mountainWins.includes(mountain.id)))throw Error('MOUNTAIN_UNAVAILABLE');
  const floor=mountain?mountain.rank:integer((mode==='tower'?state.world.towerFloor:state.world.buzhouFloor)+1,'floor',1);
  if(!mountain&&floor>(mode==='tower'?TOWER_FLOORS:BUZHOU_FLOORS))throw Error('FLOOR_CAP');
  const sourcePlan=mode==='buzhou'?buzhouPlan(floor):null;
  const difficulty=mountain?mountain.power:sourcePlan?Math.round(sourcePlan.minLevel*2+sourcePlan.lead/2000+sourcePlan.formation.reduce((n,r)=>n+r.count,0)/10000):42+floor*6.3;
  const row=mode==='tower'?towerRow(floor):null;if(mode==='tower'&&!row)throw Error('Thiếu dữ liệu tầng D07');
  return {mode,mountainId:mountain?.id??null,floor,difficulty,sourcePlan,towerRow:row,target:mountain?.name??(mode==='tower'?'Phong Thần Tháp':'Bất Chu Sơn')+' · '+floor,reward:row?{gold:row[8],food:row[9]}:mountain?mountain.loot:{gold:65+floor*9,jade:floor%3===0?1:0,food:40+floor*4},evidence:row?'D07_FINAL':'SIMULATED'};
 }
 function runDuel(state,{battleId,mode,mountainId,seed=1,now}){
  ensureNew(state,battleId);if(!Number.isFinite(now))throw Error('INVALID_TIME');const q=quoteDuel(state,mode,mountainId),s=copy(state),party=assigned(s),growth=[];
  // Existing source-based hero stats vs an explicitly simulated NPC difficulty curve.
  let d=q.difficulty,enemyStats={attack:Math.max(1,d*.65),magic:Math.max(1,d*.65),defense:d*.3,resistance:d*.3,speed:10+Math.sqrt(d),maxHp:Math.max(1,d*3),maxMana:Math.max(0,d*2)};
  if(q.towerRow){const row=q.towerRow,h=d08Hero(row[1]);if(!h)throw Error('NPC D07 không có ID');const p={id:h.id,name:h.name,occupation:h.sourceOccupation,baseLevel:h.sourceLevel,...h.sourceBase,growthCoefficient:h.coefficient,ascensionCount:row[3],exclusiveArtifactIds:[]};enemyStats=createSourceDuelHero(p,{level:Math.max(row[2],h.sourceLevel)}).stats;if(h.talent?.stat&&Object.hasOwn(enemyStats,h.talent.stat))enemyStats[h.talent.stat]=Math.round(enemyStats[h.talent.stat]*(1+h.talent.perRank*row[5]));}
  let enemy={id:'npc',stats:enemyStats,hp:enemyStats.maxHp,mana:enemyStats.maxMana,...(q.towerRow?{divineLevel:q.towerRow[4],occupation:d08Hero(q.towerRow[1]).sourceOccupation}:{})},rounds=[],events=[],victory=false;const participants=[];
  for(let i=0;i<party.length;i++){const h=party[i],c=commander(h,s);if(!c.vitality)continue;participants.push(h);const p=rt.index.heroes[c.heroId],stats=personalDefense(duelStats(p,h,s,mode==='tower'),s),towerBook=mode==='tower'?itemUseRule(bySourceItem.get(String(h.towerBookSourceId||'')))?.towerEffects:null;
   const hpRatio=c.maxVitality?c.vitality/c.maxVitality:0,duelInput={fighters:[{id:h.id,stats,hp:Math.min(stats.maxHp,Math.round(stats.maxHp*hpRatio)),mana:c.mana,heroMechanicsRevision:c.heroMechanicsRevision,divineLevel:c.divineLevel,occupation:c.occupation,duelGemTraits:c.duelGemTraits,researchManaDiscountPct:c.researchManaDiscountPct},enemy],seed:(Number(seed)+i*7919)>>>0,maxRounds:12,enableManaBurst:true};
   const r=rt.duel(duelInput);
   if(r.fighters[0].hp<=0&&towerBook?.reviveChance&&seeded((Number(seed)^Math.imul(i+1,0x9e3779b1))>>>0)()<towerBook.reviveChance){r.fighters[0].hp=Math.max(1,Math.floor(stats.maxHp*towerBook.reviveHp));r.events.push({type:'towerBookRevive',heroId:h.id,sourceId:h.towerBookSourceId,hp:r.fighters[0].hp,evidence:towerBook.runtimeEffect||'SIMULATED'});}
   h.combatVitality=Math.max(0,Math.ceil(r.fighters[0].hp));h.combatMana=Math.max(0,Math.floor(r.fighters[0].mana));h.combatUpdatedAt=now;enemy={...enemy,hp:r.fighters[1].hp,mana:r.fighters[1].mana};
   rounds.push(...r.rounds.map(x=>({...x,commanderId:h.id})));events.push(...r.events.map((x,j)=>({...x,commanderId:h.id,seq:events.length+j+1})));
   if(enemy.hp<=0){victory=true;break;}
  }
  s.stats.duels++;let loot={};if(victory){if(mode==='tower')s.world.towerFloor=q.floor;else if(mode==='buzhou')s.world.buzhouFloor=q.floor;else {s.world.mountainWins.push(q.mountainId);if(s.gameplay)s.gameplay.mountainRank=Math.max(s.gameplay.mountainRank??0,q.floor);}loot=credit(s,q.reward);/* No unsourced time-based artifact payout: D04/D06 exact acquisition only. */s.fame+=q.towerRow?q.towerRow[11]:5+q.floor;}for(const h of participants){h.affinity=clamp((h.affinity??0)+(heroV2Active(h)&&victory?2:1),0,100);const reward=r2BattleReward({level:q.towerRow?q.towerRow[2]:q.floor,buzhouFloor:mode==='buzhou'?q.floor:0},victory,itemBuff(s,'heroXp',now),q.towerRow?q.towerRow[10]:null);recordGrowth(growth,h,reward);}
  receipt(s,battleId);report(s,{type:'duel',...growthReceipt(s,state.fame,growth),mode,target:q.target,victory,rounds:rounds.map((r,i)=>({...r,round:i+1,ownDamage:r.events.filter(e=>e.type==='damage'&&e.side===0).reduce((n,e)=>n+e.amount,0),enemyDamage:r.events.filter(e=>e.type==='damage'&&e.side===1).reduce((n,e)=>n+e.amount,0),ownMorale:s.morale,activeSkills:r.events.filter(e=>e.type==='cast').map(e=>e.name)})),dead:{},wounded:{},loot,combatBattleId:battleId,evidence:'SIMULATED'},now);note(s,q.target+(victory?' · Chiến thắng':' · Thất bại'));return {state:s,battle:{victory,rounds,events},loot,quote:q};
 }
 return {runtime:rt,commander,recover,marchInput,finishMarch,quoteDuel,runDuel,heroStats:(save,state)=>personalDefense(duelStats(profileFor(save),save,state),state),heroIdentity:(save)=>heroIdentity(profileFor(save),byHero.get(save.id)?.mobileQuality??byHero.get(save.id)?.quality)};
}
