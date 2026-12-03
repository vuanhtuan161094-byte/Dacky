// Exact economic options from D05_03_CITY_ECONOMY_RULES_FINAL.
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
export function synergy(s,a,b){const highest=id=>Math.max(s.levels?.[id]||0,...Object.values(s.cityPlots||{}).filter(p=>p.buildingId===id).map(p=>p.level));return highest(a)>=5&&highest(b)>=5?.05:0;}
export function buildingPolicyCost(s,cost,capital=true){const rate=governanceEffect(s,'constructionMaterialCost',capital);return Object.fromEntries(Object.entries(cost).map(([k,v])=>[k,['food','timber','stone','iron'].includes(k)?Math.ceil(v*(1+rate)):v]));}
