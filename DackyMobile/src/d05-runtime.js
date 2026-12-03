import { d08Level,d08Effect } from './d08-runtime.js';
import {cityUpkeep} from './d06-city-services.js';
import {TROOPS} from './catalog.js';
export function capitalPopulationCapacity(s){return 180+d08Effect(s,'housing','populationCapacity')+d08Effect(s,'citadel','populationCapacity');}
export function capitalStorage(s,key='gold'){
 if(key==='jade')return 99999;
 const base=d08Effect(s,'citadel','baseResourceStorage'),addition=key==='food'?d08Effect(s,'granary','foodStorage'):d08Effect(s,'storehouse','eachMaterialStorage');
 const tech=d08Level('technology','tech-06',s.technologies?.['tech-06']||0)?.effects?.effectPct||0;
 return Math.floor((base+addition)*(1+tech/100));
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
 const baseVolume=d08Effect(s,'market','tradeVolumePerDay');
 const fee=Math.max(.02,.22-.004*(s.levels.caravan||0)-.001*(s.levels.embassy||0)-.005*(s.world.guildLevel||0));
 return {day,used,baseVolume,fee,received:Math.floor(amount*rates[from]/rates[to]*(1-fee))};
}

export const cityResourceKeys=['food','timber','stone','iron','gold','jade'];
export function satelliteStock(city){return Object.fromEntries(cityResourceKeys.map(k=>[k,Math.max(0,Number(city.resources?.[k])||0)]));}
export function satelliteCapacity(city,key){return key==='jade'?99999:(d08Level('building','citadel',city.level)?.effects?.baseResourceStorage||0);}
export function satelliteProduction(city,s){
 const base={food:18,timber:10,stone:8,iron:5,gold:10,jade:.12};
 const level=Math.max(1,Math.min(30,Math.floor(Number(city.level)||1)));
 const morale=Math.max(0,Math.min(100,Number(city.morale??82)));
 const taxRate=Math.max(0,Math.min(50,Number(city.taxRate??20)));
 const factor=level*(.6+.4*morale/100);
 const tax=Math.floor(Math.max(0,Number(city.population)||0)*.12*(taxRate/20)*(.5+morale/200));
 return {...Object.fromEntries(Object.entries(base).map(([k,v])=>[k,v*factor])),gold:base.gold*factor+tax};
}
export function advanceSatellites(s,hours){for(const city of s.cities||[]){if(city.isCapital||!s.world.captures.includes(city.nodeId))continue;const rates=satelliteProduction(city,s);for(const k of cityResourceKeys){const old=city.resources[k];city.resources[k]=Math.min(Math.max(old,satelliteCapacity(city,k)),Math.max(0,old+(rates[k]-(k==='food'?cityUpkeep(s,TROOPS,city.id):0))*hours));}const cap=180+(d08Level('building','citadel',city.level)?.effects?.populationCapacity||0);city.population=Math.min(Math.max(city.population,cap),city.population+(1+city.population*.002)*(.6+.4*city.morale/100)*Math.max(0,1-city.population/cap)*hours);city.morale=Math.min(100,Math.max(0,city.morale+(.12-.006*city.taxRate)*hours));}}
export function effectiveTax(s){const r=s.gameplay?.taxRate;return Number.isFinite(r)?Math.min(50,Math.max(0,r)):({relief:10,balanced:20,heavy:35}[s.taxPolicy]??20);}
