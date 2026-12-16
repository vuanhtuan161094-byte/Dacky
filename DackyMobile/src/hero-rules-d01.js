import {exactHero} from './d08-content-runtime.js';
import {heroV2Active,heroV2Balance} from './hero-v2-runtime.js';
// D01-07 canonical local policies. Source base facts are not modified.
export const HERO_RULES=Object.freeze({levelCap:300,ownedCap:100,deployedCap:6,ascensionGates:Object.freeze([80,120,160,200,250]),rebirthCap:5,divineCap:20,skillCap:50});
export const BASE_ATTRIBUTES=Object.freeze(['physical','arcane','strategy','vitality','spirit']);
const legacy=['attack','magic','defense'];
const int=(v,max=Number.MAX_SAFE_INTEGER)=>Math.max(0,Math.min(max,Math.floor(Number(v)||0)));
export const rosterCapacity=s=>Math.min(100,5+5*int(s.levels?.manor));
export const deploymentCapacity=s=>Math.min(6,1+Math.floor(int(s.levels?.citadel)/4));
export const ascensionCount=h=>Math.max(h?.ascended===true?1:0,int(h?.ascensionCount,5));
export const talentCost=h=>[10,20,40,80][Math.max(1,int(h?.talentRank,5))-1]??null;
export function normalizeHeroProgress(h){
 h.ascensionCount=ascensionCount(h);h.ascended=h.ascensionCount>0;
 h.highestLevel=Math.min(300,Math.max(1,int(h.highestLevel),int(h.level),h.ascensionCount?HERO_RULES.ascensionGates[h.ascensionCount-1]:1,h.rebirths?59:1));
 h.talentRank=Math.max(1,int(h.talentRank,5));h.shards=int(h.shards);h.specialtyXp=Math.max(0,Math.min(7500,Number(h.specialtyXp)||0));
 h.potential=Object.fromEntries([...legacy,...BASE_ATTRIBUTES].map(k=>[k,int(h.potential?.[k],100000)]));
 return h;
}
export function potentialAvailable(h){
 if(heroV2Active(h))return heroV2Balance(h);
 const used=[...legacy,...BASE_ATTRIBUTES].reduce((n,k)=>n+int(h.potential?.[k]),0);
 const gifts=(h.mobilePotentialBonuses||[]).reduce((n,x)=>n+int(x.points),0);
 return Math.max(0,5*Math.max(int(h.highestLevel,300),int(h.level,300))+10*int(h.rebirths,5)+gifts-used);
}
export function gradeNumber(value){const n=Number(value);if(Number.isInteger(n)&&n>=1&&n<=5)return n;return ({'Phàm':1,'Nhân':1,'Địa':2,'Thiên':3,'Thánh':4,'Thần':5})[value]||1;}
function hash(s){let n=2166136261;for(const c of String(s)){n=Math.imul(n^c.charCodeAt(0),16777619)}return n>>>0}
export function heroIdentity(profile,grade=profile?.quality){
 const exact=exactHero(profile);if(exact)return {coefficient:exact.coefficient,talent:{...exact.talent,name:exact.name+' · Thiên phú'},evidence:'D08_FINAL'};
 const id=String(profile?.id??profile?.name??'unknown'),rank=gradeNumber(grade);
 const bands=[[.85,.95],[.95,1.05],[1.05,1.15],[1.15,1.20],[1.20,1.25]], [lo,hi]=bands[rank-1];
 const coefficient=Math.round((lo+(hi-lo)*(hash(id+':growth')%10001)/10000)*10000)/10000;
 const pool=profile?.occupation==='Giáp sĩ'?['attack','maxHp','defense']:profile?.occupation==='Đạo sĩ'?['magic','maxMana','resistance']:['defense','resistance','maxHp'];
 const stat=pool[hash(id+':talent')%pool.length];
 return {coefficient,talent:{id:'talent:'+id,name:(profile?.name||id)+' · '+({attack:'Vũ uy',maxHp:'Kiên thể',defense:'Hộ trận',magic:'Đạo uy',maxMana:'Tụ linh',resistance:'Tĩnh tâm'})[stat],stat,perRank:.02},evidence:'SIMULATED_LOCAL_POLICY'};
}
export function recordHeroLevel(h){h.highestLevel=Math.min(300,Math.max(int(h.highestLevel),int(h.level)));return h}

export function recruitmentOffers(state,heroes,now){
 const day=Math.floor(now/86400000),refresh=state.gameplay?.recruitmentRefresh===day?1:0,seed=String(state.profile?.createdAt??0)+':'+day+':'+refresh;
 return heroes.filter(h=>h.mobileSourceId&&gradeNumber(h.mobileQuality??h.quality)>=3).map(h=>({id:h.id,score:hash(seed+':'+h.mobileSourceId)})).sort((a,b)=>a.score-b.score||a.id.localeCompare(b.id)).slice(0,8).map(h=>h.id);
}
export function recruitmentQuote(state,hero,heroes,now){
 const grade=gradeNumber(hero?.mobileQuality??hero?.quality),owned=state.heroes.some(h=>h.id===hero?.id),offered=recruitmentOffers(state,heroes,now).includes(hero?.id),tutorial=hero?.id==='hero-02'&&!state.stats?.heroesRecruited;
 const direct=grade<=2||tutorial,route=direct?'direct':'hostel';
 const discount=Math.min(.25,(state.levels.hostel||0)*.01)+(offered?.10:0);
 const gold=Math.ceil((220+(Number(hero?.wisdom)||0)*2)*(1-discount)),jade=grade>=3?2:1;
 const unlocked=!!hero?.mobileSourceId&&state.levels.altar>=1&&state.levels.manor>=1&&(direct||offered&&state.levels.hostel>=1);
 return {grade,owned,offered,route,gold,jade,unlocked,available:unlocked&&(owned||state.heroes.length<rosterCapacity(state))&&state.resources.gold>=gold&&state.resources.jade>=jade};
}
