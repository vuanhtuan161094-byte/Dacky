import {heroCultivating} from './hero-progression-r2.js';
import {ascensionCount} from './hero-rules-d01.js';
import {governorRosterRow} from './gov-r3-roster.js';
// Exact economic options from D05_03_CITY_ECONOMY_RULES_FINAL.
import {sourceEquipmentSets,sourceSetEffects} from './e02-equipment-plan.js';
import {g03Busy,g03Station} from './g03-ledger.js';
export const NATIONAL_POLICIES=Object.freeze({
 'trong-nong':{name:'Trọng nông',food:10,trainingSpeed:-5},
 'trong-thuong':{name:'Trọng thương',tradeVolume:15,convoyCost:5},
 'duong-dan':{name:'Dưỡng dân',populationGrowth:15,taxIncome:-10},
 'tong-dong-vien':{name:'Tổng động viên',trainingSpeed:15,foodUpkeep:10},
 'kien-quoc':{name:'Kiến quốc',constructionSpeed:15,constructionMaterialCost:5},
 'hung-tien':{name:'Hưng tiên',researchSpeed:15,researchGoldCost:5}
});
export const CAPITAL_ROLES=Object.freeze({
 agriculture:{name:'Nông nghiệp',food:10,trainingSpeed:-5},
 industry:{name:'Công nghiệp',iron:10,stone:10,food:-5},
 military:{name:'Quân sự',trainingSpeed:10,foodUpkeep:5},
 trade:{name:'Thương mại',tradeVolume:15,trainingSpeed:-5},
 immortal:{name:'Tu tiên',researchSpeed:10,taxIncome:-5}
});
const WEEK=7*86400000;
export function governanceEffect(s,key,capital=true){
 const p=NATIONAL_POLICIES[s.d08Runtime?.nationalPolicy?.id],r=capital?CAPITAL_ROLES[s.d08Runtime?.capitalRole?.id]:null;
 return Math.max(-.25,Math.min(.25,((p?.[key]||0)+(r?.[key]||0))/100));
}
export function governanceQuote(s,kind,id,now=s.lastTickAt){
 const national=kind==='nationalPolicy',options=national?NATIONAL_POLICIES:CAPITAL_ROLES,old=s.d08Runtime?.[kind];
 return {available:!!Object.hasOwn(options,id)&&(national?(s.levels.government||0)>=5:(s.levels.citadel||0)>=5)&&old?.id!==id&&(!old||now>=old.at+WEEK),readyAt:old?old.at+WEEK:0};
}
export function setGovernance(s,kind,id,now){
 if(!['nationalPolicy','capitalRole'].includes(kind)||!governanceQuote(s,kind,id,now).available)throw Error('Chưa đủ cấp hoặc chưa hết 7 ngày đổi chính sách');
 s.d08Runtime[kind]={id,at:now};
}
export function warningDuration(s,cityId,base){const c=s.cities?.find(c=>c.id===cityId&&!c.isCapital);const view=c?{levels:c.buildings||{},cityPlots:c.plots||{}}:s;return Math.round(base*(1+2*synergy(view,'wall','watch')));}
export function synergy(s,a,b){const highest=id=>Math.max(s.levels?.[id]||0,...Object.values(s.cityPlots||{}).filter(p=>p.buildingId===id).map(p=>p.level));return highest(a)>=5&&highest(b)>=5?.05:0;}
export function buildingPolicyCost(s,cost,capital=true){const rate=governanceEffect(s,'constructionMaterialCost',capital);return Object.fromEntries(Object.entries(cost).map(([k,v])=>[k,['food','timber','stone','iron'].includes(k)?Math.ceil(v*(1+rate)):v]));}

export function cityRoleQuote(s,city,id,now=s.lastTickAt){
 const old=city?.role;return {available:!!city&&!city.isCapital&&s.world.captures.includes(city.nodeId)&&city.level>=5&&Object.hasOwn(CAPITAL_ROLES,id)&&old?.id!==id&&(!old||now>=old.at+WEEK)};
}
export function localEffect(s,city,key){
 const p=NATIONAL_POLICIES[s.d08Runtime?.nationalPolicy?.id],r=CAPITAL_ROLES[city?.role?.id];
 return Math.max(-.25,Math.min(.25,((p?.[key]||0)+(r?.[key]||0))/100));
}
export function normalizedCityRole(role){return role&&Object.hasOwn(CAPITAL_ROLES,role.id)&&Number.isFinite(role.at)?{id:role.id,at:role.at}:null;}
export function governorCity(s,heroId){return Object.entries(s.d08Runtime?.governors||{}).find(([,id])=>id===heroId)?.[0]||null;}
function governorIdle(s,h,cityId=null){
 return !!h&&!h.assigned&&!Object.values(h.sourceSquad||{}).some(n=>n>0)&&!g03Busy(s,h.id)&&!heroCultivating(s,h.id)&&!s.queues?.march?.commanderIds?.includes(h.id)&&(cityId===null||g03Station(s,h.id)===cityId);
}
export function governorHall(s,cityId){
 const c=s.cities?.find(c=>c.id===cityId&&(c.isCapital||s.world?.captures?.includes(c.nodeId)));
 return !!c&&(c.isCapital?(s.levels?.government||0):(c.buildings?.government||0))>=1;
}
export function governorEligible(s,h,cityId=null){return governorIdle(s,h,cityId)&&!governorCity(s,h.id)&&(cityId===null||governorHall(s,cityId));}
export function activeGovernorHero(s,cityId){
 if(!governorHall(s,cityId))return null;
 const id=s.d08Runtime?.governors?.[cityId],h=s.heroes?.find(h=>h.id===id);
 return governorIdle(s,h,cityId)&&governorCity(s,id)===cityId?h:null;
}
export function governorItemPoints(h){
 return h?Math.max(0,Number(sourceSetEffects(sourceEquipmentSets(h)).internalGovernance)||0):0;
}

// GOV-R3 approved, design b958ef59. Split accrual at implementation authorization
// so pre-authorization elapsed time is not repriced.
export const GOV_R3_EFFECTIVE_AT=Date.parse('2026-12-12T10:04:41Z');
export const GOVERNOR_MODES=Object.freeze({agriculture:'Nông nghiệp',industry:'Công nghiệp',trade:'Thương nghiệp',internal:'Nội chính',military:'Quân sự',guard:'Thủ thành'});
const boundedInt=(v,lo,hi)=>Math.max(lo,Math.min(hi,Math.floor(Number(v)||0)));
export function governorProfile(h,mode=null){
 const row=governorRosterRow(h?.id);if(!row)return null;
 const points={base:40,level:Math.floor(.6*boundedInt(h.level,1,300)),grade:5*(row.grade-1),root:Math.floor(row.root/5),ascension:4*ascensionCount(h),rebirth:2*boundedInt(h.rebirths,0,5),divine:Math.floor((h.deified?boundedInt(h.divineLevel,0,20):0)/2)};
 const G0=Object.values(points).reduce((a,b)=>a+b,0);
 const E=governorItemPoints(h),G=G0+Math.min(300,E),q=Math.min(1,Math.max(0,G/350)),selected=Object.hasOwn(GOVERNOR_MODES,mode)?mode:row.primary;
 const affinity=selected==='guard'?row.guardAffinity:selected===row.primary?1:selected===row.secondary ? .85 : .70;
 return {...row,points,G0,E,G,q,mode:selected,affinity};
}
// GOV-D03: one selected mode per appointment. Old saves default to primary.
// Explicit choice is legal only through the existing appointment transaction.
export function governorModeAllowed(h,mode){return mode==null||mode===''||!!governorRosterRow(h?.id)&&Object.hasOwn(GOVERNOR_MODES,mode);}
export function governorSelectedMode(s,cityId,h){const r=s.d08Runtime?.governorModes?.[cityId];return r&&h&&r.heroId===h.id&&governorModeAllowed(h,r.mode)?r.mode:null;}
export function activeGovernorProfile(s,cityId){
 if((s.lastTickAt??0)<GOV_R3_EFFECTIVE_AT)return null;
 const h=activeGovernorHero(s,cityId);return governorProfile(h,governorSelectedMode(s,cityId,h));
}
const productionSpecialty=Object.freeze({food:'agriculture',timber:'industry',stone:'industry',iron:'industry',gold:'trade'});
export function governorIndustryBonus(profile,key){
 if(!profile||!Object.hasOwn(productionSpecialty,key))return 0;
 return .10*profile.q+(profile.mode===productionSpecialty[key]?99.90*profile.q*profile.affinity:0);
}
export function governorProductionFactor(s,cityId,key){return 1+governorIndustryBonus(activeGovernorProfile(s,cityId),key);}
export function governorQueueFactor(s,cityId,kind){
 const p=activeGovernorProfile(s,cityId);if(!p)return 1;
 const b=kind==='construction'&&p.mode==='internal' ? .25 : kind==='research'&&p.mode==='internal' ? .15 : kind==='training'&&p.mode==='military' ? .25 : 0;
 return 1+b*p.q*p.affinity;
}

export function governorBonus(s,cityId){
 const h=activeGovernorHero(s,cityId);
 // The source hero's base internal-governance stat is unknown and contributes
 // zero. Only exact known set points contribute. D05: floor(points/20)%,
 // cap 15%, local city's tax and population growth only. Never use strategy.
 if(!h)return 0;
 const points=governorItemPoints(h);
 return Math.min(15,Math.floor(Math.max(0,points)/20))/100;
}
export function assignGovernor(s,cityId,heroId,mode=null){
 const r=s.d08Runtime.governors??={},m=s.d08Runtime.governorModes??={};
 if(!heroId){if(!governorHall(s,cityId)&&!r[cityId])throw Error('Không có chức Thành chủ để miễn nhiệm');delete r[cityId];delete m[cityId];return;}
 if(!governorHall(s,cityId))throw Error('Cần Phủ Quan cấp 1 tại thành');
 const h=s.heroes.find(h=>h.id===heroId);if(!governorEligible(s,h,cityId))throw Error('Thần tiên phải ở đúng thành, nghỉ, không phối quân và chưa quản thành khác');
 if(!governorModeAllowed(h,mode))throw Error('Chuyên môn không hợp lệ hoặc chưa có hồ sơ GOV-R3');
 r[cityId]=heroId;delete m[cityId];if(mode)m[cityId]={heroId,mode};
}
export function normalizeGovernors(s){
 const out={},seen=new Set();
 for(const [city,id] of Object.entries(s.d08Runtime?.governors||{})){
 const c=s.cities.find(c=>c.id===city&&(c.isCapital||s.world.captures.includes(c.nodeId))),h=s.heroes.find(h=>h.id===id);
 if(c&&governorHall(s,city)&&governorIdle(s,h,city)&&!seen.has(id)){out[city]=id;seen.add(id);}
 }
 s.d08Runtime.governors=out;
 const modes={};for(const [city,r] of Object.entries(s.d08Runtime.governorModes||{})){const h=s.heroes.find(h=>h.id===out[city]);if(h&&r?.heroId===h.id&&r.mode&&governorModeAllowed(h,r.mode))modes[city]={heroId:h.id,mode:r.mode};}s.d08Runtime.governorModes=modes;
}
export const salaryRate=s=>s.heroes.reduce((n,h)=>n+2+.15*Math.max(1,Number(h.level)||1),0);
export function settleSalary(s,hours){
 const rate=salaryRate(s),old=Math.max(0,Number(s.d08Runtime.salaryArrears)||0),due=old+rate*Math.max(0,hours);
 const paid=Math.min(Math.max(0,s.resources.gold),due);
 s.resources.gold-=paid;s.d08Runtime.salaryArrears=Math.min(24*rate,Math.max(0,due-paid));
 return paid;
}
