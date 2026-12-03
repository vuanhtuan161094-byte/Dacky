import {governanceEffect,synergy,buildingPolicyCost} from './d05-governance.js';
import { d08Level,d08Effect } from './d08-runtime.js';
import {cityUpkeep} from './d06-city-services.js';
import {TROOPS,TECHNOLOGIES,ITEMS,BUILDINGS} from './catalog.js';
import {d08Requirements} from './d08-runtime.js';
export function capitalPopulationCapacity(s){return 180+d08Effect(s,'housing','populationCapacity')+d08Effect(s,'citadel','populationCapacity');}
export function capitalStorage(s,key='gold'){
 if(key==='jade')return 99999;
 const base=d08Effect(s,'citadel','baseResourceStorage'),addition=key==='food'?d08Effect(s,'granary','foodStorage'):d08Effect(s,'storehouse','eachMaterialStorage');
 const tech=d08Level('technology','tech-06',s.technologies?.['tech-06']||0)?.effects?.effectPct||0;
 return Math.floor((base+addition)*(1+tech/100)*(1+(key==='food'?synergy(s,'farm','granary'):0)));
}
export function capitalIndustry(s){
 const defs=[['farm','foodPerHour','food'],['grove','timberPerHour','timber'],['lumber','timberPerHour','timber'],['mine','stonePerHour','stone'],['quarry','stonePerHour','stone'],['foundryfield','ironPerHour','iron'],['foundry','ironPerHour','iron'],['market','goldPerHour','gold']];
 const demand=defs.reduce((n,[id])=>n+d08Effect(s,id,'laborDemand'),0),available=Math.floor(Math.max(0,s.population)*.6*Math.max(0,Math.min(100,Number(s.gameplay?.laborRate??100)))/100);
 const ratio=demand?Math.min(1,available/demand):1,industry=.25+.75*ratio,morale=.6+.4*Math.max(0,Math.min(100,s.morale))/100;
 const out={food:0,timber:0,stone:0,iron:0,gold:0,jade:d08Effect(s,'altar','jadePerHour')};
 for(const [id,key,resource] of defs)out[resource]+=d08Effect(s,id,key)*industry*morale;
 return out;
}
export function d05TradeQuote(s,from,to,amount,now){
 const rates={food:1,timber:1.15,stone:1.3,iron:1.55,gold:2.2,jade:16};
 const day=Math.floor(now/86400000),used=s.d08Runtime?.trade?.day===day?s.d08Runtime.trade.used:0;
 const baseVolume=Math.floor(d08Effect(s,'market','tradeVolumePerDay')*(1+Math.min(.25,governanceEffect(s,'tradeVolume')+synergy(s,'market','caravan'))));
 const fee=Math.max(.02,.22-.004*(s.levels.caravan||0)-.001*(s.levels.embassy||0)-.005*(s.world.guildLevel||0));
 return {day,used,baseVolume,fee,received:Math.floor(amount*rates[from]/rates[to]*(1-fee))};
}

export const cityResourceKeys=['food','timber','stone','iron','gold','jade'];
export function satelliteStock(city){return Object.fromEntries(cityResourceKeys.map(k=>[k,Math.max(0,Number(city.resources?.[k])||0)]));}
// Local economy uses completed D08 rows; no implicit buildings from captured NPCs.
export const satelliteBuildingIds=['government','housing','market','granary','storehouse','altar','grove','mine','farm','foundryfield','lumber','quarry','foundry','caravan','stable','embassy'];
export function normalizeSatelliteBuildings(raw){
 return Object.fromEntries(satelliteBuildingIds.map(id=>[id,Math.max(0,Math.min(BUILDINGS.find(b=>b.id===id)?.maxLevel||30,Math.floor(Number(raw?.[id])||0)))]).filter(([,lv])=>lv>0));
}
function satelliteView(city,s){
 return {...s,levels:{...normalizeSatelliteBuildings(city.buildings),citadel:city.level,clinic:city.clinicLevel||0},cityPlots:{},population:city.population,morale:city.morale,resources:city.resources,gameplay:{...s.gameplay,laborRate:city.laborRate??100,taxRate:city.taxRate??20}};
}
export function satelliteBuildingQuote(s,cityId,id){
 const city=s.cities?.find(c=>c.id===cityId&&!c.isCapital);
 if(!city||!satelliteBuildingIds.includes(id))return null;
 const view=satelliteView(city,s),current=view.levels[id]||0,level=current+1,row=d08Level('building',id,level);
 const req=row?d08Requirements(view,row,current,ITEMS):{unmet:[],requiredItems:[],status:'LOCKED'};
 const owned=s.world.captures.includes(city.nodeId),cost=row?.cost||{};
 const adjustedCost=buildingPolicyCost(s,cost,false);
 const pending=[s.queues.construction,...Object.values(s.queues.extraConstruction||{})].some(q=>q?.cityId===cityId);
 const locked=!owned||!row||req.status==='LOCKED';
 return {level,cost:adjustedCost,seconds:row?.seconds||0,maxed:!row,locked,unmetRequirements:req.unmet,requiredItems:req.requiredItems,available:!locked&&!pending&&Object.entries(adjustedCost).every(([k,v])=>(city.resources[k]||0)>=v)};
}
export function satelliteCapacity(city,key){
 if(key==='jade')return 99999;
 const levels={...city.buildings,citadel:city.level},view={levels,cityPlots:{}};
 return d08Effect(view,'citadel','baseResourceStorage')+(key==='food'?d08Effect(view,'granary','foodStorage'):d08Effect(view,'storehouse','eachMaterialStorage'));
}
export function satelliteProduction(city,s){
 const base={food:18,timber:10,stone:8,iron:5,gold:10,jade:.12},view=satelliteView(city,s),industry=capitalIndustry(view);
 const ids={food:'tech-01',timber:'tech-02',stone:'tech-03',iron:'tech-04',gold:'tech-05'},bonus=k=>1+(d08Level('technology',ids[k],s.technologies[ids[k]]||0)?.effects?.effectPct||0)/100;
 const tax=Math.floor(Math.max(0,city.population)*.12*(effectiveTax(view)/20)*(.5+city.morale/200)*bonus('gold')*(1+d08Effect(view,'government','taxAdministrationPct')/100)*(1+governanceEffect(s,'taxIncome',false)));
 return Object.fromEntries(cityResourceKeys.map(k=>[k,base[k]+industry[k]*(k==='gold'?1:bonus(k))*(1+governanceEffect(s,k,false))+(k==='gold'?tax:0)]));
}
export function advanceSatellites(s,hours){for(const city of s.cities||[]){
 if(city.isCapital||!s.world.captures.includes(city.nodeId))continue;
 const rates=satelliteProduction(city,s),view=satelliteView(city,s);
 for(const k of cityResourceKeys){const old=city.resources[k];city.resources[k]=Math.min(Math.max(old,satelliteCapacity(city,k)),Math.max(0,old+(rates[k]-(k==='food'?cityUpkeep(s,TROOPS,city.id)*(1+governanceEffect(s,'foodUpkeep',false)):0))*hours));}
 const cap=capitalPopulationCapacity(view),growth=(1+city.population*.002+d08Effect(view,'housing','growthPerHour'))*(.6+.4*city.morale/100)*Math.max(0,1-city.population/cap)*(1+governanceEffect(s,'populationGrowth',false));
 city.population=Math.min(Math.max(city.population,cap),city.population+growth*hours);
 city.morale=Math.min(100,Math.max(0,city.morale+(.12-.006*city.taxRate)*hours));
}}
export function effectiveTax(s){const r=s.gameplay?.taxRate;return Number.isFinite(r)?Math.min(50,Math.max(0,r)):({relief:10,balanced:20,heavy:35}[s.taxPolicy]??20);}
