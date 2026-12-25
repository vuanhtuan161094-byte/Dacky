// R4/R3 isolated NPC build projection. No production encounter registration or Save mutation.
import {HEROES,ITEMS,TROOPS,MOBILE_SOURCE_DATABASE} from '../catalog.js';
import {PVE_TROOPS} from '../pve-campaign.js';
import {createCombatRuntime} from './runtime-v7.js';
import {heroV2Row,validatePotentialLedger} from '../hero-v2-runtime.js';
import {allocateBuckets,potentialBudget} from '../hero-mechanics-v2.js';
import {ARTIFACT_SLOTS,leadership,populationCost} from '../source-v4.js';
import {d04Gear,gearNeed} from '../d04-runtime.js';
import {d08Item} from '../d08-content-runtime.js';
import {socketQuote} from '../d04-sockets.js';
import {equipmentSlot,mountEligibilityReason,sourceGearGemRule} from '../gameplay-p15.js';
import {canEquip,artifactManaCost} from './army-artifacts.js';
const SLOT_NAMES={'Mũ':'helmet','Giáp':'armor','Đai':'belt','Giày':'boots','Tay':'gloves','Vũ Khí':'weapon','Cổ Khí':'relic','Cấm Khí':'relic2','Ngựa':'mount'};
const qualities={'Phàm':0,'Lục':1,'Lam':2,'Tím':3,'Cam':4};
const sourceItems=new Map();
for(const item of ITEMS){const id=String(item.mobileSourceId);if(!sourceItems.has(id))sourceItems.set(id,[]);sourceItems.get(id).push(item);}
const lookup=(id,fn)=> (sourceItems.get(String(id))||[]).find(fn);
const gearItems=ITEMS.filter(x=>x.mobileEquipmentSlot&&d04Gear(x.mobileSourceId)&&!d08Item(x.mobileSourceId)?.hold);
const neutral=()=>({lastTickAt:0,technologies:{},gameplay:{},d08Runtime:{},items:[],heroes:[]});
const totalStacks=groups=>{const m=new Map();for(const x of groups.flat())m.set(x.id,(m.get(x.id)||0)+x.count);return [...m].map(([id,count])=>({id,count}));};
const assert=(c,m)=>{if(!c)throw Error(m);};
export function createNpcParityCore(registry,{storageCapacity=()=>0,createProductCombat,PRODUCT_POLICY}={}){
 if(typeof createProductCombat!=='function'||!PRODUCT_POLICY)throw Error('NPC_COMPILER_CONSUMER_REQUIRED');
 const meta=new Map(registry.troops.map(x=>[x.runtimeId,x]));
 // Do not mutate shared PVE_TROOPS, player troop catalog, or the live runtime.
 const npcRows=PVE_TROOPS.map(t=>{const row=meta.get(t.id);if(!row?.usedInR3)return t;return {...t,npcParity:true,parityFamily:row.family,...(row.canonicalMobileSourceId?{mobileSourceId:row.canonicalMobileSourceId}:{})};});
 const runtime=createCombatRuntime({database:MOBILE_SOURCE_DATABASE,troopRows:[...TROOPS,...npcRows],allowSimulatedLife:true});
 const service=createProductCombat({storageCapacity,runtime});
 function compile(s,mapping,profile,band){
  const defs=HEROES.filter(h=>String(h.mobileSourceId)===String(mapping.profileSourceId));
  assert(defs.length===1,'NPC_PROFILE_JOIN:'+mapping.profileSourceId+':'+defs.length);
  const def=defs[0],h={id:def.id,heroMechanicsRevision:2,level:mapping.levelCandidate,highestLevel:mapping.levelCandidate,rootBonus:0,rebirths:0,ascensionCount:0,ascended:false,deified:false,divineLevel:0,talentRank:1,skillLevel:1,affinity:0,specialtyXp:s.specialty.xp,combatMana:null,combatVitality:null,equipment:{},gearEnhancements:{},combatDurability:{},potential:{},v2AllocationLedger:[],ascensionRetained:{}};
  const row=heroV2Row(h);assert(row&&row.id===mapping.profileSourceId,'NPC_V2_JOIN:'+mapping.profileSourceId);
  const level=h.level;assert(Number.isInteger(level)&&level>=row.sourceLevel&&level<=300,'NPC_LEVEL');
  const points=potentialBudget(row,h),strategy=Math.floor(points*.45),vitality=Math.floor(points*.25),rest=points-strategy-vitality;
  // Keep the R3 allocation choice (Chân nhân spirit), not a new formula.
  h.potential={strategy,vitality,[row.occupation==='Giáp sĩ'?'physical':row.occupation==='Đạo sĩ'?'arcane':'spirit']:rest};
  h.v2AllocationLedger=allocateBuckets(row,h,h.potential);validatePotentialLedger(row,h);
  const ctx=neutral(),notes=[],gear=[];
  const legal=(item,slot)=>{const g=d04Gear(item?.mobileSourceId);return !!g&&equipmentSlot(item)===slot&&!d08Item(item.mobileSourceId)?.hold&&g.sourceLevel<=Math.min(level,band.gearLv)&&Number(item.mobileRequiredLevel||0)<=level&&(!item.mobileOccupation||item.mobileOccupation==='Mọi nghề'||item.mobileOccupation===row.occupation)&&qualities[g.sourceQuality]<=qualities[band.quality]&&!mountEligibilityReason(item,h)&&!Object.values(h.equipment).includes(item.id);};
  for(const planned of profile.items){
   const slot=SLOT_NAMES[planned.slot];assert(slot,'NPC_GEAR_SLOT:'+planned.slot);
   let item=lookup(planned.id,x=>legal(x,slot));
   if(!item){item=gearItems.filter(x=>legal(x,slot)).sort((a,b)=>d04Gear(b.mobileSourceId).sourceLevel-d04Gear(a.mobileSourceId).sourceLevel||String(a.mobileSourceId).localeCompare(String(b.mobileSourceId),'en',{numeric:true}))[0];notes.push({kind:'gearReplacement',slot,from:planned.id,to:item?.mobileSourceId??null});}
   if(!item)continue;
   const g=d04Gear(item.mobileSourceId),rank=Math.min(planned.rank,band.rank,g.local.enhancementCap),target=Math.min(planned.stars,band.stars,g.local.starCap);
   let stars=0;while(stars<target){const q=gearNeed(g,{rank,stars},'star');if(!q||q.maxed||rank<q.minEnhancement)break;stars++;}
   h.equipment[slot]=item.id;h.combatDurability[item.id]=100;h.gearEnhancements[item.id]={rank,stars,gems:[],pity:{}};
   for(const id of planned.gems??[]){const gem=lookup(id,x=>!!sourceGearGemRule(x)&&!d08Item(x.mobileSourceId)?.hold);if(!gem){notes.push({kind:'gemRejected',id,reason:'HOLD_OR_NO_CONSUMER',slot});continue;}
    const q=socketQuote(h,item,g,gem,ITEMS),rule=sourceGearGemRule(gem);
    if(!q.available||(rule.requiredSlot&&rule.requiredSlot!==slot)){notes.push({kind:'gemRejected',id,slot,reason:q.reason??'REQUIRED_SLOT'});continue;}
    h.gearEnhancements[item.id].gems.push(gem.id);
   }
   gear.push({slot,itemId:item.id,sourceId:String(item.mobileSourceId),name:item.name,rank,stars,gems:h.gearEnhancements[item.id].gems.map(id=>String(ITEMS.find(x=>x.id===id).mobileSourceId))});
  }
  const initial=service.commander(h,ctx),p=runtime.index.heroes[initial.heroId];
  const requested=(s.artifactSlots??[]).map(x=>String(x.id)),priority=[...requested,...(s.artifactRejected??[]).map(x=>String(x.id)),...['5003','5009','5004','5002','5008','5031','5032','5033','5034','5036','5037','5039','5040','5043','5101','5102','5110']];
  const candidates=[...new Set([...priority,...Object.keys(runtime.index.artifacts).sort((a,b)=>Number(a)-Number(b))])];
  const artifacts=[],rejected=[];
  for(const id of candidates){if(artifacts.length===4)break;
   const art=runtime.index.artifacts[id],item=lookup(id,x=>x.type==='pháp bảo'&&!d08Item(x.mobileSourceId)?.hold),cost=artifactManaCost(art,PRODUCT_POLICY,initial);
   const reason=id==='8906'?'R3_EXCLUDED':!item?'MISSING_OR_HOLD':art?.status!=='MAPPED'?'NOT_MAPPED':!canEquip(art,p,{level}).ok?'REQUIREMENTS':!Number.isFinite(cost)||cost<=0||cost>initial.maxMana?'MP':null;
   if(reason){if(requested.includes(id))rejected.push({id,reason});continue;}
   const slot=ARTIFACT_SLOTS[artifacts.length];h.equipment[slot]=item.id;h.combatDurability[item.id]=100;artifacts.push({slot,id,itemId:item.id,name:item.name});
  }
  let c=service.commander(h,ctx),stats=service.heroStats(h,ctx);
  assert(c.equippedArtifactIds.length===artifacts.length&&artifacts.every(a=>c.equippedArtifactIds.includes(a.id)),'NPC_ARTIFACT_CONSUMER_MISMATCH');
  for(const a of artifacts){a.paidMP=artifactManaCost(runtime.index.artifacts[a.id],PRODUCT_POLICY,c);assert(a.paidMP>0&&a.paidMP<=c.maxMana,'NPC_ARTIFACT_MP');}
  const unit=runtime.troops[mapping.unitId],pop=populationCost({...unit,mobilePopulation:unit.population}).value;
  assert(pop===unit.population,'NPC_POPULATION_MISMATCH');
  const cap=leadership(h,HEROES,ctx,stats).value,requestedCount=mapping.quantityR3,legalCount=Math.min(requestedCount,Math.floor(cap/pop));
  assert(legalCount>0,'NPC_EMPTY_LEGAL_SQUAD');
  assert(Object.values(stats).filter(x=>typeof x==='number').every(Number.isFinite),'NPC_INVALID_STATS');
  c={...c,instanceId:mapping.instanceKey,name:mapping.canonicalName,artifactCopyIds:Object.fromEntries(artifacts.map(a=>[a.id,mapping.instanceKey+':'+a.slot]))};
  return {instanceId:mapping.instanceKey,sourceId:mapping.profileSourceId,legacyName:mapping.legacyDisplayName,level,hero:h,stats,commander:c,gear,artifacts,rejected,notes,potentialBudget:points,cap,unitId:mapping.unitId,pop,requestedCount,legalCount,overage:requestedCount-legalCount,requestedWeight:requestedCount*pop,legalWeight:legalCount*pop};
 }
 function side(builds,stacks=null,prefix=null){const groups=stacks??builds.map(b=>[{id:b.unitId,count:b.legalCount}]);const commanders=builds.map((b,i)=>prefix?{...b.commander,instanceId:prefix+':'+i,artifactCopyIds:Object.fromEntries(b.artifacts.map(a=>[a.id,prefix+':'+i+':'+a.slot]))}:b.commander);return {...commanders[0],reserves:commanders.slice(1),stacks:totalStacks(groups),squadStacks:groups,stance:'auto',commanderMode:'deplete',morale:80};}
 return {runtime,service,compile,side};
}
