import {PLAYER_PRODUCTION_MULTIPLIER} from './production-policy.js';
import {INDUSTRIES,laborAllocation} from './p03-logistics.js';
import {governanceEffect,synergy,buildingPolicyCost,localEffect,governorBonus,governorProductionFactor,governorQueueFactor} from './d05-governance.js';
import { d08Level,d08Effect } from './d08-runtime.js';
import {cityUpkeep} from './d06-city-services.js';
import {isRetiredOuterProfile,TROOPS,TECHNOLOGIES,ITEMS,BUILDINGS} from './catalog.js';
import {d08Requirements} from './d08-runtime.js';
export function capitalPopulationCapacity(s){return 180+d08Effect(s,'housing','populationCapacity')+d08Effect(s,'citadel','populationCapacity');}
export function capitalStorage(s,key='gold'){
 if(key==='jade')return 99999;
 const base=d08Effect(s,'citadel','baseResourceStorage'),addition=key==='food'?d08Effect(s,'granary','foodStorage'):d08Effect(s,'storehouse','eachMaterialStorage');
 const tech=d08Level('technology','tech-06',s.technologies?.['tech-06']||0)?.effects?.effectPct||0;
 return Math.floor((base+addition)*(1+tech/100)*(1+(key==='food'?synergy(s,'farm','granary'):0)));
}
// Opt-in per-city labor policy. Missing/invalid or old-owner configuration remains AUTO.
const autoLabor=()=>({mode:'AUTO',choices:{}});
function validateLabor(mode,choices){
 if(!['AUTO','MANUAL','PRIORITY'].includes(mode))throw Error('Chế độ lao động không hợp lệ');
 if(mode==='AUTO')return autoLabor();
 if(!choices||typeof choices!=='object'||Array.isArray(choices))throw Error('Thiếu phân bổ lao động');
 const ids=INDUSTRIES.map(([id])=>id);
 if(Object.keys(choices).some(id=>!ids.includes(id)))throw Error('Ngành lao động không hợp lệ');
 const clean=Object.fromEntries(ids.map(id=>[id,choices[id]??(mode==='MANUAL'?0:'normal')]));
 if(mode==='MANUAL'&&Object.values(clean).some(n=>!Number.isInteger(n)||n<0||n>100))throw Error('Tỷ lệ phải là số nguyên từ 0 đến 100');
 laborAllocation(0,Object.fromEntries(ids.map(id=>[id,0])),mode,clean);
 return {mode,choices:clean};
}
export function cityLaborPolicy(s,cityId='capital'){
 const row=s.d08Runtime?.laborAllocations?.[cityId];
 if(!row)return autoLabor();
 if(cityId!=='capital'&&(!s.world?.captures?.includes(cityId)||row.ownerVersion!==(s.world.territory?.[cityId]?.ownerVersion||0)))return autoLabor();
 try{return validateLabor(row.mode,row.choices);}catch{return autoLabor();}
}
export function setCityLaborPolicy(s,cityId,mode,choices){
 if(cityId!=='capital'&&!s.cities?.some(c=>c.id===cityId&&!c.isCapital&&s.world.captures.includes(c.nodeId)))throw Error('Không sở hữu thành phụ');
 const q=validateLabor(mode,choices),rt=s.d08Runtime??={};
 const policies=rt.laborAllocations&&typeof rt.laborAllocations==='object'&&!Array.isArray(rt.laborAllocations)?rt.laborAllocations:(rt.laborAllocations={});
 if(q.mode==='AUTO')delete policies[cityId];
 else policies[cityId]={...q,ownerVersion:cityId==='capital'?0:s.world.territory?.[cityId]?.ownerVersion||0};
 return q;
}
export function capitalIndustry(s,policy=cityLaborPolicy(s)){
 return laborAllocationQuote(s,policy.mode,policy.choices).industry;
}
export function laborAllocationQuote(s,mode='AUTO',choices={}){
 const demand=Object.fromEntries(INDUSTRIES.map(([id])=>[id,d08Effect(s,id,'laborDemand')]));
 const available=Math.floor(Math.max(0,s.population)*.6*Math.max(0,Math.min(100,Number(s.gameplay?.laborRate??100)))/100),q=laborAllocation(available,demand,mode,choices);
 const morale=.6+.4*Math.max(0,Math.min(100,s.morale))/100,industry={food:0,timber:0,stone:0,iron:0,gold:0,jade:d08Effect(s,'altar','jadePerHour')};
 for(const [id,key,resource] of INDUSTRIES)industry[resource]+=d08Effect(s,id,key)*q.rows.find(r=>r.id===id).factor*morale;
 return {...q,industry};
}
// Exact D08 local transport effects; freeze factors at dispatch.
export function convoyBuildingEffects(s,cityId='capital'){
 const city=cityId==='capital'?null:(s.cities||[]).find(c=>!c.isCapital&&c.id===cityId&&s.world?.captures?.includes(c.nodeId));
 const view=city?{levels:city.buildings||{},cityPlots:city.plots||{}}:cityId==='capital'?s:{levels:{},cityPlots:{}};
 return {speedPct:d08Effect(view,'caravan','transportSpeedPct'),capacityPct:d08Effect(view,'stable','convoyCapacityBonusPct')};
}
export function d05TradeQuote(s,from,to,amount,now){
 const rates={food:1,timber:1.15,stone:1.3,iron:1.55,gold:2.2,jade:16};
 const day=Math.floor(now/86400000),used=s.d08Runtime?.trade?.day===day?s.d08Runtime.trade.used:0;
 const baseVolume=Math.floor(d08Effect(s,'market','tradeVolumePerDay')*(1+Math.min(.25,governanceEffect(s,'tradeVolume')+synergy(s,'market','caravan'))));
 const fee=Math.max(.02,.22-d08Effect(s,'caravan','tradeFeeReductionPct')/100-.001*(s.levels.embassy||0)-.005*(s.world.guildLevel||0));
 return {day,used,baseVolume,fee,received:Math.floor(amount*rates[from]/rates[to]*(1-fee))};
}

export const cityResourceKeys=['food','timber','stone','iron','gold','jade'];
export function satelliteStock(city){return Object.fromEntries(cityResourceKeys.map(k=>[k,Math.max(0,Number(city.resources?.[k])||0)]));}
// Local economy uses completed D08 rows; no implicit buildings from captured NPCs.
export const satelliteBuildingIds=['government','housing','market','granary','storehouse','altar','grove','mine','farm','foundryfield','lumber','quarry','foundry','caravan','stable','embassy','barracks','training','workshop','skirmisher','watch','academy','manor','hostel','wall'];
export function normalizeSatelliteBuildings(raw){
 return Object.fromEntries(satelliteBuildingIds.map(id=>[id,Math.max(0,Math.min(BUILDINGS.find(b=>b.id===id)?.maxLevel||30,Math.floor(Number(raw?.[id])||0)))]).filter(([,lv])=>lv>0));
}
export const satelliteRepeatable=['housing','market','granary','storehouse','foundry','farm','grove','mine','foundryfield','barracks','training','workshop'];
const outerIds=['lumber','quarry','farm','grove','mine','foundryfield'];
export function normalizeSatellitePlots(raw){
 return Object.fromEntries(Object.entries(raw||{}).filter(([id,p])=>/^p[1-9][0-9]?$/.test(id)&&satelliteRepeatable.includes(p?.buildingId)&&Number.isInteger(p.level)&&p.level>=1&&p.level<=(BUILDINGS.find(b=>b.id===p.buildingId)?.maxLevel||30)).slice(0,65));
}
export function satellitePlotSlots(city,id){
 const outer=outerIds.includes(id),all=[...Object.keys(city.buildings||{}),...Object.values(city.plots||{}).map(p=>p.buildingId),...(city.clinicLevel?['clinic']:[])],used=all.filter(x=>outerIds.includes(x)===outer).length;
 return Math.max(0,(outer?8+city.level-1:Math.min(28,8+Math.floor(city.level*2/3)))-used);
}
export function satelliteQueueCapacity(s,city){return Math.max(1,Math.min(5,d08Level('building','citadel',city.level)?.effects?.buildQueueCap||1));}
export function nextSatellitePlot(city){for(let i=1;i<=65;i++)if(!city.plots?.['p'+i])return 'p'+i;return null;}
export function satelliteView(city,s){
 return {...s,levels:{...normalizeSatelliteBuildings(city.buildings),citadel:city.level,clinic:city.clinicLevel||0},cityPlots:normalizeSatellitePlots(city.plots),population:Math.max(0,Number(city.population)||0),morale:Math.max(0,Math.min(100,Number(city.morale??82))),resources:satelliteStock(city),gameplay:{...s.gameplay,laborRate:city.laborRate??100,taxRate:city.taxRate??20}};
}
export function satelliteBuildingQuote(s,cityId,id,plotId=null){
 const city=s.cities?.find(c=>c.id===cityId&&!c.isCapital);
 if(!city||!satelliteBuildingIds.includes(id))return null;
 const view=satelliteView(city,s),plot=plotId&&view.cityPlots[plotId];
 if(plotId&&(!satelliteRepeatable.includes(id)||plot&&plot.buildingId!==id||!plot&&plotId!==nextSatellitePlot(city)))return null;
 const current=plotId?plot?.level||0:view.levels[id]||0;if(!current&&isRetiredOuterProfile(id))return null;const level=current+1,row=d08Level('building',id,level);
 const req=row?d08Requirements(view,row,current,ITEMS):{unmet:[],requiredItems:[],status:'LOCKED'};
 const owned=s.world.captures.includes(city.nodeId),cost=row?.cost||{};
 const adjustedCost=buildingPolicyCost(s,cost,false);
 const jobs=[s.queues.construction,...Object.values(s.queues.extraConstruction||{})].filter(q=>q?.cityId===cityId);
 const pending=jobs.some(q=>q.satelliteBuilding===id&&(q.satellitePlot||null)===plotId||plotId&&q.satellitePlot===plotId)||jobs.length>=satelliteQueueCapacity(s,city);
 const queuedNew=jobs.filter(q=>q.satelliteBuilding&&q.level===1&&outerIds.includes(q.satelliteBuilding)===outerIds.includes(id)).length;
 const landLocked=!current&&id!=='wall'&&satellitePlotSlots(city,id)<=queuedNew;if(landLocked)req.unmet.push('Không còn ô đất phù hợp');
 const locked=!owned||!row||req.status==='LOCKED'||landLocked;
 return {level,cost:adjustedCost,seconds:(row?.seconds||0)/governorQueueFactor(s,cityId,'construction'),maxed:!row,locked,unmetRequirements:req.unmet,requiredItems:req.requiredItems,available:!locked&&!pending&&Object.entries(adjustedCost).every(([k,v])=>(city.resources[k]||0)>=v)};
}
export function satelliteCapacity(city,key,s=null){
 if(key==='jade')return 99999;
 const levels={...city.buildings,citadel:city.level},view={levels,cityPlots:normalizeSatellitePlots(city.plots),technologies:s?.technologies||{}};
 return capitalStorage(view,key);
}
export function satelliteProduction(city,s,previewIndustry=null){
 const base={food:18,timber:10,stone:8,iron:5,gold:10,jade:.12},view=satelliteView(city,s),industry=previewIndustry??capitalIndustry(view,cityLaborPolicy(s,city.id));
 const ids={food:'tech-01',timber:'tech-02',stone:'tech-03',iron:'tech-04',gold:'tech-05'},bonus=k=>1+(d08Level('technology',ids[k],s.technologies[ids[k]]||0)?.effects?.effectPct||0)/100;
 const tax=cityTaxPerHour(s,city.id,view);
 // NPC factions share this function with a neutral state. Only player-owned cities get the locked x5; governor factor is local industry only.
 const multiplier=s.world?.captures?.includes(city.nodeId)?PLAYER_PRODUCTION_MULTIPLIER:1;
 return Object.fromEntries(cityResourceKeys.map(k=>[k,multiplier*(base[k]+industry[k]*(k==='gold'?1:bonus(k))*(1+localEffect(s,city,k))*governorProductionFactor(s,city.id,k)+(k==='gold'?tax:0))]));
}
export function advanceSatellites(s,hours){for(const city of s.cities||[]){
 if(city.isCapital||!s.world.captures.includes(city.nodeId))continue;
 const rates=satelliteProduction(city,s),view=satelliteView(city,s);
 for(const k of cityResourceKeys){const old=city.resources[k];city.resources[k]=Math.min(Math.max(old,satelliteCapacity(city,k,s)),Math.max(0,old+(rates[k]-(k==='food'?cityUpkeep(s,TROOPS,city.id)*(1+localEffect(s,city,'foodUpkeep')):0))*hours));}
 const cap=capitalPopulationCapacity(view),growth=cityPopulationGrowthPerHour(s,city.id,view);
 city.population=Math.min(Math.max(city.population,cap),city.population+growth*hours);
 city.morale=Math.min(100,Math.max(0,city.morale+(.12-.006*city.taxRate)*hours));
}}
export function effectiveTax(s){const r=s.gameplay?.taxRate;return Number.isFinite(r)?Math.min(50,Math.max(0,r)):({relief:10,balanced:20,heavy:35}[s.taxPolicy]??20);}

// Shared read-only rates: actual settlement and appointment preview use the same formulas.
export function cityTaxPerHour(s,id='capital',view=null){
 const c=id==='capital'?null:s.cities?.find(c=>c.id===id&&!c.isCapital);if(id!=='capital'&&!c)return 0;
 const v=view||(c?satelliteView(c,s):s),tech=1+(d08Level('technology','tech-05',v.technologies?.['tech-05']||0)?.effects?.effectPct||0)/100;
 return Math.floor(v.population*.12*(effectiveTax(v)/20)*(.5+v.morale/200)*tech*(1+d08Effect(v,'government','taxAdministrationPct')/100)*(1+(c?localEffect(s,c,'taxIncome'):governanceEffect(s,'taxIncome')))*(1+governorBonus(s,id)));
}
export function cityPopulationGrowthPerHour(s,id='capital',view=null){
 const c=id==='capital'?null:s.cities?.find(c=>c.id===id&&!c.isCapital);if(id!=='capital'&&!c)return 0;
 const v=view||(c?satelliteView(c,s):s),cap=capitalPopulationCapacity(v);
 return (1+v.population*.002+d08Effect(v,'housing','growthPerHour'))*(.6+.4*v.morale/100)*Math.max(0,1-v.population/Math.max(1,cap))*(1+(c?localEffect(s,c,'populationGrowth'):governanceEffect(s,'populationGrowth')))*(1+governorBonus(s,id));
}
