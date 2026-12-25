import {r5Formation,r5TroopRows,r5Spec,endlessTier,endlessNext,endlessUnlocked,endlessProgress,endlessReward} from './combat/endgame-r6.js';
import {farmAdmission} from './auto-farm-policy.js';
import {D06_MOUNTAIN_FORMATIONS,D06_STRONG_FORMATIONS,D06_BUZHOU_WAVES,D06_LOOT_AUDIT} from './d06-encounter-data.js';
import { LEGACY_ELFLAND_FLOORS, LEGACY_ELFLAND_FORMATIONS, LEGACY_ELFLAND_LOCATIONS, LEGACY_ELFLAND_REWARD_RULES } from './legacy-elfland-catalog.js';
import { LEGACY_ADVANCED_FIELDS, LEGACY_ADVANCED_FIELD_BOSSES, LEGACY_STRONGPOINTS, LEGACY_STRONGPOINT_FORMATIONS } from './legacy-endgame-catalog.js';
import { LEGACY_PVE_TROOPS } from './legacy-pve-troops.js';
import { LEGACY_BUZHOU_FLOORS, LEGACY_BUZHOU_FORMATIONS } from './legacy-buzhou-catalog.js';
import { ITEMS } from './catalog.js';

const legacyId = id => `legacy-npc-${id}`;
const mountainDesign=new Map(D06_MOUNTAIN_FORMATIONS.map(x=>[x.id,x])),strongDesign=new Map(D06_STRONG_FORMATIONS.map(x=>[Number(x.id),x]));
const auditedLoot=new Map(D06_LOOT_AUDIT.filter(x=>x[0]==='legacy-mountain').map(x=>[x[1],x]));
const LEGACY_RUNTIME_PVE_TROOPS = [
  ...LEGACY_PVE_TROOPS.filter(row => row.life > 0).map(row => ({...row, id: legacyId(row.id)})),
  {id: legacyId(1051), name:'Quân hộ vệ', life:40, attack:32, defense:22, speed:100, population:2, evidence:'SIMULATED'}
];
export const PVE_TROOPS=[...LEGACY_RUNTIME_PVE_TROOPS,...r5TroopRows(LEGACY_RUNTIME_PVE_TROOPS)];
const troopById = new Map(PVE_TROOPS.map(row => [row.id, row]));
const encounters = new Map();
const locationFloors = new Map();
const rewardRulesByFloor = new Map();
for (const rule of LEGACY_ELFLAND_REWARD_RULES) {
  const key=`${rule.ElflandLevel}:${rule.ElflandFloor}`;
  const rows=rewardRulesByFloor.get(key)??[];
  const entries=[];
  for(let i=1;i<=10;i++){
    const match=String(rule[`RdmInfo${i}`]??'').match(/^(\d+)=(\d+),(\d+)$/);
    if(!match)continue;
    const [,sourceItemId,from,to]=match.map(Number);
    // The table encodes roll intervals, but six legacy rows overlap or run
    // backward. Keep those raw rows in the source catalog and omit malformed
    // intervals from the runtime interpretation.
    if(from<1||to<from||to>Number(rule.RandBaseNum))continue;
    entries.push({sourceItemId,from,to,sourceField:`RdmInfo${i}`});
  }
  rows.push({sourceTable:rule.sourceTable,sourceRowIndex:rule.sourceRowIndex,cfgClass:rule.CfgClass,
    randBase:Number(rule.RandBaseNum)||1000,openMin:Number(rule.OpenMinNum)||1,openMax:Number(rule.OpenMaxNum)||1,entries});
  rewardRulesByFloor.set(key,rows);
}

export function rollPveLoot(node,seed=1,dropBonus=0){
  const candidates=node?.lootRuleCandidates??[];
  if(candidates.length!==1)return null;const audit=auditedLoot.get(candidates[0].sourceRowIndex);if(!audit||audit[8]?.length||audit[9]?.length)return null;
  let x=Number(seed)>>>0;
  const random=()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296;};
  const rule=candidates[0];
  let roll=1+Math.floor(random()*Math.max(1,rule.randBase));
  let hit=rule.entries.find(row=>roll>=row.from&&roll<=row.to);
  // Relative chance increase; original interval semantics are simulated. No second award.
  if(!hit&&dropBonus>0){const hits=new Set();for(const e of rule.entries)for(let n=Math.max(1,e.from);n<=Math.min(rule.randBase,e.to)&&n<=100000;n++)hits.add(n);const chance=hits.size/Math.max(1,rule.randBase);if(chance>0&&chance<1&&random()<Math.min(1,chance*dropBonus/(1-chance))){const choices=[...hits];roll=choices[Math.floor(random()*choices.length)];hit=rule.entries.find(row=>roll>=row.from&&roll<=row.to);}}
  if(!hit)return {sourceTable:rule.sourceTable,sourceRowIndex:rule.sourceRowIndex,cfgClass:rule.cfgClass,roll,randBase:rule.randBase,itemSourceId:null,count:0,evidence:'SIMULATED_LEGACY_INTERVAL_INTERPRETATION'};
  const count=rule.openMin+Math.floor(random()*(Math.max(rule.openMin,rule.openMax)-rule.openMin+1));
  return {sourceTable:rule.sourceTable,sourceRowIndex:rule.sourceRowIndex,cfgClass:rule.cfgClass,roll,randBase:rule.randBase,itemSourceId:String(hit.sourceItemId),sourceField:hit.sourceField,count,evidence:'SIMULATED_LEGACY_INTERVAL_INTERPRETATION'};
}

export function resolvePveLootItem(sourceItemId){return null;/* Legacy and Mobile numeric namespaces alone do not establish semantic identity. */}
export function resolvePveLootAward(drop,node,{inventoryCount=0,inventoryCapacity=500}={}){
 if(!drop?.itemSourceId)return null;if(!Number.isSafeInteger(drop.count)||drop.count<=0)return {kind:'none',granted:0};return {kind:'held',item:null,join:null,granted:0,reason:'HOLD_LEGACY_SEMANTIC_JOIN',fallbackResources:null,fallbackEvidence:null};
}
function localFormation(rows){return rows.map(x=>({unitId:legacyId(x.unitId),count:x.count,commander:x.npcKey,heroLevel:x.heroLevel}));}
export function d06BuzhouWave(floor,index){const row=D06_BUZHOU_WAVES.filter(x=>x.floor===floor)[index];return row?{...row,formation:row.defenders.map((x,i)=>({unitId:legacyId(x.id),count:x.n,commander:'d06-buzhou:'+floor+':'+row.wave+':'+i,sourceRowIndex:x.sourceRow}))}:null;}
function fixedFormation(rows) {
  return rows.filter(row => row.LeadSoldierNum > 0).map(row => {
    const unitId = legacyId(row.LeadSoldierID);
    if (!troopById.has(unitId)) throw new Error(`Unknown NPC troop ${unitId}`);
    return {unitId, count: row.LeadSoldierNum, commander: row.GeneralName, sourceRowIndex: row.sourceRowIndex};
  });
}

function generatedFormation(row, level, salt) {
  const choices = [1000, 1001, 1011, 1033].map(legacyId).filter(id => troopById.has(id));
  const count = Math.min(8, Math.max(1, row.GeneralMinNum || 1));
  const budget = Math.max(1, row.GeneralLeadPopulation || level * 4);
  return Array.from({length: count}, (_, i) => {
    const unitId = choices[(salt + i) % choices.length];
    return {unitId, count: Math.max(1, Math.floor(budget / count / Math.max(1, troopById.get(unitId).population)))};
  });
}

function add(id, name, kind, level, formation, row, previousId = null, simulatedFormation = false, lootRuleCandidates = []) {
  const chapter = Math.min(8, Math.max(1, Math.ceil(level / 10)));
  const power = formation.reduce((sum, stack) => sum + stack.count * troopById.get(stack.unitId).attack, 0);
  const node = {
    id, name, kind, level, chapter, power, previousId,
    enemy: {formation}, pveEncounter: true,
    sourceTable: row.sourceTable, sourceRowIndex: row.sourceRowIndex,
    formationEvidence: simulatedFormation ? 'SIMULATED_FROM_SOURCE_BANDS' : 'VERIFIED_LEGACY',
    commanderLevel: Math.max(1, Math.round(((row.GeneralMinLevel || level) + (row.GeneralMaxLevel || level)) / 2)),
    loot: {},
    lootEvidence:'SIMULATED',
    lootRuleCandidates,
    lootRuleEvidence:lootRuleCandidates.length?'VERIFIED_LEGACY_REFERENCE_SIMULATED_INTERVAL_INTERPRETATION':'SIMULATED_FALLBACK',
    wallLevel: kind === 'Thành trì NPC' ? row.RampartLevel : 0
  };
  if (encounters.has(id)) throw new Error(`Duplicate PvE encounter ${id}`);
  encounters.set(id, node);
  return node;
}

export function getLegacyPveEncounter(id) {
  if (!encounters.size) buildEncounters();
  return encounters.get(id);
}
const withR5=node=>{const f=r5Formation(node.id);if(!f)return node;return {...node,enemy:{...node.enemy,formation:f},r5Level:r5Spec(node.id).row.level,power:f.reduce((n,t)=>n+t.count*troopById.get(t.unitId).attack,0),formationEvidence:'R5_MEASURED_NATIVE'};};
export function getPveEncounter(id) {
 const legacy=getLegacyPveEncounter(id);if(legacy)return withR5(legacy);
 const x=endlessTier(id);if(!x)return undefined;
 const base=getLegacyPveEncounter(x.kind==='boss'?'advanced:25':'buzhou:5'),formation=r5Formation(id);
 return {...base,id,name:(x.kind==='boss'?'Đại trận vô hạn':'Bất Chu vô hạn')+' · Bậc '+x.tier,kind:x.kind==='boss'?'Boss':'Bất Chu',buzhouFloor:undefined,previousId:null,level:150,chapter:8,enemy:{formation},power:formation.reduce((n,t)=>n+t.count*troopById.get(t.unitId).attack,0),r5Level:r5Spec(id).row.level,endlessKind:x.kind,endlessTier:x.tier,endlessScale:x.scale,endlessReward:endlessReward(x.tier),lootRuleCandidates:[],bossLoadout:undefined,formationEvidence:'R6_NATIVE_TIER'};
}
export function getEndlessBattles(state){return ['boss','buzhou'].map(k=>endlessNext(state,k)).filter(Boolean).map(getPveEncounter);}
export function getMountainBattles(id) {
  if (!encounters.size) buildEncounters();
  return locationFloors.get(Number(id)) || [];
}
export function getEndgameBattles() {
  if (!encounters.size) buildEncounters();
  return [...encounters.values()].filter(row => row.kind !== 'Tiên Sơn').map(withR5);
}

const formationCounts=formation=>formation.reduce((out,row)=>{out[row.unitId]=(out[row.unitId]||0)+Math.max(0,Number(row.count)||0);return out;},{});
// Reserve and owned troops are disjoint. Only assigned squads are available to march.
const countArmy=state=>[state?.army||{},...(state?.heroes||[]).filter(h=>h.assigned).map(h=>h.sourceSquad||{})].flatMap(rows=>Object.values(rows)).reduce((sum,value)=>sum+Math.max(0,Number(value)||0),0);
function proportionalWave(remaining,budget){
  const rows=Object.entries(remaining).filter(([,count])=>count>0),total=rows.reduce((sum,[,count])=>sum+count,0),target=Math.min(total,Math.max(0,Math.floor(budget)));
  if(!target||!total)return [];
  const parts=rows.map(([unitId,count])=>{const exact=count*target/total,base=Math.min(count,Math.floor(exact));return {unitId,count:base,fraction:exact-base,available:count-base};});
  let left=target-parts.reduce((sum,row)=>sum+row.count,0);
  for(const row of [...parts].sort((a,b)=>b.fraction-a.fraction))while(left>0&&row.available>0){row.count++;row.available--;left--;}
  return parts.filter(row=>row.count>0).map(({unitId,count})=>({unitId,count}));
}

// The last two Buzhou rosters exceed the documented 100k-per-commander march
// limit by an order of magnitude. Preserve every source soldier and make these
// two source formations multi-sortie sieges instead of truncating their rosters.
export function pveAssaultProgress(state,node,maxForce=0){
 if(!node?.buzhouFloor)return null;
 const rows=D06_BUZHOU_WAVES.filter(w=>w.floor===node.buzhouFloor),index=Math.min(rows.length,Math.max(0,Math.floor(Number(state.d08Runtime?.buzhouWaves?.[node.id])||0))),sum=w=>w.defenders.reduce((n,x)=>n+x.n,0);
 const total=rows.reduce((n,w)=>n+sum(w),0),cleared=rows.slice(0,index).reduce((n,w)=>n+sum(w),0),current=d06BuzhouWave(node.buzhouFloor,index);
 const formations=rows.map((_,i)=>r5Formation(node.id,i)??d06BuzhouWave(node.buzhouFloor,i).formation),formation=formations[index]??[],counts=formations.map(f=>f.reduce((n,t)=>n+t.count,0));
 const wave=Object.entries(formationCounts(formation)).map(([unitId,count])=>({unitId,count}));
 return {nodeId:node.id,total:counts.reduce((a,b)=>a+b,0),cleared:counts.slice(0,index).reduce((a,b)=>a+b,0),remaining:counts.slice(index).reduce((a,b)=>a+b,0),sortiesRemaining:rows.length-index,sortieSize:wave.reduce((n,x)=>n+x.count,0),wave,remainingByTroop:formationCounts(formations.slice(index).flat()),waveIndex:index,waveCount:rows.length,formation};
}
function buildEncounters() {
  for (const location of LEGACY_ELFLAND_LOCATIONS) {
    const floors = location.floorRowIndexes.map(i => LEGACY_ELFLAND_FLOORS[i - 1]).filter(row => row.IsFight).sort((a,b) => a.FloorID-b.FloorID);
    const levels = [];
    for (const floor of floors) {
      const sourceRoster=fixedFormation(floor.formationRowIndexes.map(i => LEGACY_ELFLAND_FORMATIONS[i - 1]));const design=mountainDesign.get(location.ElflandID+':'+floor.FloorID);const roster=sourceRoster.length?sourceRoster:design?localFormation(design.formation):[];
      // The location level is only an area label. Each playable floor has its
      // own commander level band and must drive the fight's difficulty.
      const level = Math.max(1, Math.round(((floor.GeneralMinLevel || location.ElflandLevel) + (floor.GeneralMaxLevel || location.ElflandLevel)) / 2));
      levels.push(add(`elfland:${location.ElflandID}:${floor.FloorID}`, `${location.ElflandName} · Tầng ${floor.FloorID}`, 'Tiên Sơn',
        level, roster.length ? roster : generatedFormation(floor, level, location.ElflandID + floor.FloorID),
        floor, levels.at(-1)?.id, !sourceRoster.length,rewardRulesByFloor.get(`${location.ElflandLevel}:${floor.FloorID}`)??[]));
    }
    locationFloors.set(location.ElflandID, levels);
  }
  for (const point of LEGACY_STRONGPOINTS) {
    const sourceRoster=fixedFormation(point.formationRowIndexes.map(i => LEGACY_STRONGPOINT_FORMATIONS[i - 1]));const design=strongDesign.get(Number(point.PointID)),roster=sourceRoster.length?sourceRoster:design?localFormation(design.formation):[];
    const level = Math.max(1, point.GeneralMinLevel || point.RampartLevel || 1);
    add(`strongpoint:${point.PointID}`, point.PointName, 'Thành trì NPC', level,
      roster.length ? roster : generatedFormation(point, level, point.PointID), point, null, !sourceRoster.length);
  }
  let previousBuzhou=null;
  for(const source of LEGACY_BUZHOU_FLOORS.filter(row=>row.isFight).sort((a,b)=>a.floorId-b.floorId)){
    const level=source.generalMaxLevel||Math.min(150,80+(source.floorId-3)*35);
    const adapter={...source,GeneralMinLevel:source.generalMinLevel||level,GeneralMaxLevel:source.generalMaxLevel||level,
      GeneralMinNum:source.generalMinNum||source.floorId*10,GeneralMaxNum:source.generalMaxNum||source.floorId*10,
      GeneralLeadPopulation:source.generalLeadPopulation||150000*source.floorId,RampartLevel:0,sourceTable:'buzhoumountainfloorconfig'};
    const rows=LEGACY_BUZHOU_FORMATIONS.filter(row=>Number(row.FloorID)===source.floorId);
    const roster=fixedFormation(rows),first=d06BuzhouWave(source.floorId,0),formation=first?.formation||roster;
    const node=add(`buzhou:${source.floorId}`,`Bất Chu Sơn · Cửa ${source.floorId}`,'Bất Chu',level,formation,adapter,previousBuzhou,!roster.length);
    node.buzhouFloor=source.floorId;node.sourceTable='buzhoumountainfloorconfig';node.sourceRowIndex=source.sourceRowIndex;
    node.formationEvidence=roster.length?'VERIFIED_LEGACY':'SIMULATED_FROM_SOURCE_BANDS';node.rewardEvidence='SIMULATED';
    previousBuzhou=node.id;
  }
  for (const site of LEGACY_ADVANCED_FIELDS) {
    let previousId;
    for (const index of site.bossRowIndexes) {
      const boss = LEGACY_ADVANCED_FIELD_BOSSES[index - 1];
      const level = Math.min(150, 32 + site.AdvFieldID * 8 + Math.max(0,boss.ID-(site.AdvFieldID-1)*5-1)*2);
      const node = add(`advanced:${boss.ID}`, `${site.AdvFieldName} · ${boss.GeneralName}`, 'Boss', level, fixedFormation([boss]), boss, previousId);
      // Local fifth-field growth, based on the existing eight-level field offset.
      // Do not resolve a near-match source name or modify the verified roster.
      const localGrowthLevels=site.AdvFieldID===5&&['Điền Tiểu Tiên','Thái Tiểu Tiên','Biện Đại Tiên','Lý Thượng Tiên'].includes(boss.GeneralName)?8:0;
      node.bossLoadout={sourceTable:boss.sourceTable,sourceRowIndex:boss.sourceRowIndex,evidence:boss.evidence,equipment:[1,2,3,4,5].map(i=>({id:boss[`EquipID${i}`]||0,forgeLevel:boss[`ForgeLevel${i}`]||0})).filter(x=>x.id>0),spells:[1,2,3,4].map(i=>boss[`Magic${i}`]||0).filter(Boolean),adapterEvidence:'SIMULATED_FROM_VERIFIED_LEGACY_IDS',localGrowthLevels};
      previousId = node.id;
    }
  }
}

// TPE01: separate combat admission from same-day reward eligibility.
export function pveSameDayCleared(state,node,now=state.lastTickAt){
 const lastClear=state.world.pveLastClearDay?.[node.id],day=Math.floor((Number(now)||0)/86400000);
 return !!state.world.pveWins?.[node.id]&&Number.isInteger(lastClear)&&lastClear>=day;
}
export const isMountainEncounter=node=>!!node?.id?.startsWith('elfland:');
export function pveLock(state, node, chapter) {
  if(node.endlessKind){if(!endlessUnlocked(state,node.endlessKind))return 'Cần vượt tuyến gốc';if(node.endlessTier!==endlessProgress(state,node.endlessKind)+1)return 'Chỉ mở bậc kế tiếp';if(chapter<8)return 'Cần mở chương 8';return '';}
  if(node.buzhouFloor&&state.world.pveWins?.[node.id])return 'Đã vượt cửa Bất Chu Sơn';
  if(node.buzhouFloor&&state.gameplay?.endgameAssaults?.[node.id]&&!state.d08Runtime?.buzhouWaves?.[node.id])return 'Tiến trình công thành legacy đang bảo lưu, chưa ánh xạ đợt nguồn';
  // AMD-R2: mountain admission has a separate finite account budget.
  if(!isMountainEncounter(node)&&pveSameDayCleared(state,node))return 'Đã nhận thưởng hôm nay';
  if (chapter < node.chapter) return `Cần mở chương ${node.chapter}`;
  if (node.previousId && !state.world.pveWins?.[node.previousId]) return 'Cần thắng trận trước';
  if(isMountainEncounter(node)){const q=farmAdmission(state,node.id);if(q.reason)return q.reason;}
  // The roster threshold gates the first sortie. Once a source-sized siege has
  // made real progress, let the player regroup and resume with the recovered
  // force instead of requiring the original entry strength for every sortie.
  const assault=node.buzhouFloor?pveAssaultProgress(state,node):null;
  const resuming=!!assault&&assault.cleared>0&&assault.remaining>0;
  if(node.buzhouFloor===4&&!resuming){const ready=countArmy(state);if(ready<25_000)return `Cần ít nhất 25.000 quân sẵn sàng · hiện có ${ready.toLocaleString('vi-VN')}`;}
  if(node.buzhouFloor===5&&!resuming){const ready=countArmy(state);if(ready<100_000)return `Cần ít nhất 100.000 quân sẵn sàng · hiện có ${ready.toLocaleString('vi-VN')}`;}
  return '';
}

// D07 destination is a real legal floor on a path that can satisfy the objective.
// Never skip an uncleared prerequisite, nor mistake location level for floor number.
export function mountainQuestTarget(state,minFloor,chapter,{maxDefenders=Infinity}={}){
 const required=Math.max(1,Math.floor(Number(minFloor)||1)),candidates=[];
 const heads=n=>n.enemy.formation.reduce((v,t)=>v+t.count,0);
 const losses=new Set((state.reports||[]).filter(r=>r.targetKind==='Tiên Sơn'&&r.victory===false&&r.targetNodeId).map(r=>r.targetNodeId));
 for(const location of LEGACY_ELFLAND_LOCATIONS){const rows=getMountainBattles(location.ElflandID);
  const target=rows.find(n=>Number(n.id.split(':').at(-1))>=required&&n.chapter<=chapter);if(!target)continue;
  const chain=[];let node=target;
  while(node){chain.unshift(node);node=node.previousId&&!state.world.pveWins?.[node.previousId]?rows.find(x=>x.id===node.previousId):null;}
  if(chain.some(n=>n.chapter>chapter))continue;
  const next=chain.find(n=>!state.world.pveWins?.[n.id])||target;
  if(pveLock(state,next,chapter)||heads(next)>maxDefenders)continue;
  const peakHeads=Math.max(...chain.map(heads)),peakPower=Math.max(...chain.map(n=>n.power));
  candidates.push({node:next,locationId:location.ElflandID,requiredFloor:required,prerequisite:next.id!==target.id,remainingFloors:chain.length,peakHeads,peakPower,priorLoss:losses.has(next.id)});
 }
 return candidates.sort((a,b)=>Number(a.priorLoss)-Number(b.priorLoss)||Number(a.prerequisite)-Number(b.prerequisite)||a.peakHeads-b.peakHeads||a.peakPower-b.peakPower||a.remainingFloors-b.remainingFloors||a.node.power-b.node.power||a.node.id.localeCompare(b.node.id))[0]||null;
}
