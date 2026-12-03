import { d08Level,d08Effect } from './d08-runtime.js';
export function capitalPopulationCapacity(s){return 180+d08Effect(s,'housing','populationCapacity')+d08Effect(s,'citadel','populationCapacity');}
export function capitalStorage(s,key='gold'){
 if(key==='jade')return 99999;
 const base=d08Effect(s,'citadel','baseResourceStorage'),addition=key==='food'?d08Effect(s,'granary','foodStorage'):d08Effect(s,'storehouse','eachMaterialStorage');
 const tech=d08Level('technology','tech-06',s.technologies?.['tech-06']||0)?.effects?.effectPct||0;
 return Math.floor((base+addition)*(1+tech/100));
}
export function capitalIndustry(s){
 const defs=[['farm','foodPerHour','food'],['grove','timberPerHour','timber'],['lumber','timberPerHour','timber'],['mine','stonePerHour','stone'],['quarry','stonePerHour','stone'],['foundryfield','ironPerHour','iron'],['foundry','ironPerHour','iron'],['market','goldPerHour','gold']];
 const demand=defs.reduce((n,[id])=>n+d08Effect(s,id,'laborDemand'),0),available=Math.floor(Math.max(0,s.population)*.6);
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
