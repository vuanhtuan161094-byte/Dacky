import {bagFits,copiesOf} from './inventory-d04.js';
import {D04_GEAR,D04_ENHANCEMENT,D04_STARS,D04_GEM_RECIPES,D04_XU_WALLET,D04_XU_SHOP} from './d04-runtime-data.js';
const gears=new Map(D04_GEAR.map(r=>[r.id,r]));
export const d04Gear=id=>gears.get(String(id))||null;
export const d04GemRecipe=id=>D04_GEM_RECIPES.find(r=>r.id===id)||null;
export const d04GemRecipes=D04_GEM_RECIPES;
const safe=v=>Math.max(0,Math.min(999999999,Math.floor(Number(v)||0)));
export function d04Wallet(s){const r=s.d08Runtime??={};r.xu=safe(r.xu);return r;}
export function recordXu(s,kind,target,firstClear=false){
 const r=d04Wallet(s),day=Math.floor(s.lastTickAt/86400000),source=D04_XU_WALLET.sources.repeatable.find(x=>x.id===kind);
 if(!source||!target)return;
 const daily=r.xuDaily?.day===day?r.xuDaily:{day,groups:{},total:0},group=daily.groups[kind]??=[];
 if(!group.includes(target)&&group.length<source.maxReceiptsPerDay){const award=source.rewards[group.length];if(daily.total+award<=60){group.push(target);daily.total+=award;r.xu=Math.min(D04_XU_WALLET.cap,r.xu+award);}}
 r.xuDaily=daily;
 if(firstClear){const keys=r.xuFirstClears??=[];if(keys.length<60&&!keys.includes(target)){keys.push(target);r.xu=Math.min(D04_XU_WALLET.cap,r.xu+15);}}
}
export function recordXuMilestones(s,before){
 const r=d04Wallet(s),high=Math.max(0,...s.heroes.map(h=>h.highestLevel||h.level||0)),m=D04_XU_WALLET.sources.oneTime.find(x=>x.id==='xu-milestone');
 r.xuMilestones??=[];
 for(let i=0;i<m.levels.length;i++){const lv=m.levels[i];if(before<lv&&high>=lv&&!r.xuMilestones.includes(lv)){r.xuMilestones.push(lv);r.xu=Math.min(D04_XU_WALLET.cap,r.xu+m.amounts[i]);}}
}
export function gearNeed(row,upgrade,kind){
 const l=row?.local;if(!l)return null;
 const rank=upgrade?.rank||0,stars=upgrade?.stars||0;
 if(kind==='enhance'){
  const target=rank+1;if(target>l.enhancementCap)return {maxed:true};
  const tier=D04_ENHANCEMENT.tiers.find(t=>target>=t.min&&target<=t.max);
  const failures=upgrade?.pity?.[target]||0;
  return {target,gold:l.enhanceGold[rank],material:l.enhanceMaterial[rank],forge:l.requiredForgeLevels[Math.floor(rank/5)],failureChance:failures+1>=tier.guaranteeAttempts?0:1-tier.probability,guarantee:tier.guaranteeAttempts,failures};
 }
 const target=stars+1;if(target>l.starCap)return {maxed:true};
 const tier=D04_STARS.tiers.find(t=>target>=t.min&&target<=t.max);
 return {target,gold:l.starGold[stars],material:l.starMaterial[stars],forge:1,minEnhancement:tier.requiresEnhancement};
}
export function xuQuote(s,skuId,now,hasDemand,items){
 const sku=D04_XU_SHOP.skus.find(x=>x.skuId===skuId),day=Math.floor(now/86400000);
 if(!sku)return null;
 const r=s.d08Runtime||{},q=r.xuShop?.day===day?r.xuShop:{day,used:0,spent:0,counts:{}},item=items.find(x=>String(x.mobileSourceId)===sku.definitionId);
 const supported=['4712','4713','95601','95602','95603','8747'].includes(sku.definitionId);
 const high=Math.max(0,...s.heroes.map(h=>h.highestLevel||h.level||0));
 return {sku,item,day,available:supported&&!sku.hold&&!!item&&hasDemand(sku.definitionId)&&high>=sku.minimumHeroLevel&&safe(r.xu)>=sku.priceXu&&q.used<10&&q.spent+sku.priceXu<=300&&(q.counts[skuId]||0)<sku.maxTransactionsPerDay&&bagFits(s,copiesOf(item.id,sku.quantity))};
}
export const d04XuSkus=D04_XU_SHOP.skus;
