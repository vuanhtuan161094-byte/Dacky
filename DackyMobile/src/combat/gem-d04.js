import {GEM_ROWS} from './gem-d04-data.js';
const rows=new Map(GEM_ROWS.map(r=>[r.id,r]));
const personal={physicalAttack:'attack',physicalDefense:'defense',magicAttack:'magic',magicResistance:'resistance'};
const attr={dungVu:'physical',daoPhap:'arcane',muuLuoc:'strategy'};
export const gemRow=id=>rows.get(String(id));
export function gemEffects(hero,items){
 const byId=new Map(items.map(i=>[i.id,i])),seen=new Set(),out=[];
 for(const id of Object.values(hero.equipment||{})){
  if(!id||seen.has(id)||(hero.combatDurability?.[id]??100)<=0||(Number.isFinite(hero.level)&&hero.level<Number(byId.get(id)?.mobileRequiredLevel||1)))continue;seen.add(id);
  for(const gem of hero.gearEnhancements?.[id]?.gems||[]){
   const r=gemRow(byId.get(gem)?.mobileSourceId);if(r)out.push({...r.effect,id:r.id,itemId:id});
  }
 }return out;
}
export function gemFlat(effects){
 const flat={physical:0,arcane:0,strategy:0};
 for(const e of effects)if(e.scope==='own_hero_only')for(const [k,v] of Object.entries(e.flat||{}))if(attr[k])flat[attr[k]]+=v;
 return flat;
}
export function gemPercent(effects,stats){
 const pct={};
 for(const e of effects){if(e.scope==='own_hero_only')for(const [k,v] of Object.entries(e.percent||{})){const key=personal[k];if(key)pct[key]=(pct[key]||0)+v;}
 else if(e.scope==='own_hero_duel'&&personal[e.target]){const key=personal[e.target];pct[key]=(pct[key]||0)+e.value;}}
 for(const [k,v] of Object.entries(pct))stats[k]*=1+v/100;return stats;
}
export function gemItemBonus(effects,itemId,stat){const key=Object.keys(attr).find(k=>attr[k]===stat);return effects.filter(e=>e.itemId===itemId&&e.target==='equipped_item_base_stat'&&e.stats.includes(key)).reduce((n,e)=>n+e.value/100,0);}
export function gemDuelTraits(effects){
 const sum=key=>effects.filter(e=>e.target===key).reduce((n,e)=>n+e.value/100,0);
 return {double:Math.min(1,sum('doubleStrikeChance')),counter:Math.min(1,sum('counterChance')),dodge:Math.min(1,sum('dodgeChance')),lifeSteal:Math.min(1,sum('normal_attack_lifesteal'))};
}
const family={'Trường kích':'spear','Cung tiễn':'archer','Đao thuẫn':'shield','Kỵ binh':'cavalry'};
export function gemArmyMultiplier(effects,defenderEffects,attacker,defender,round,random,emit=()=>{}){
 const a=family[attacker],b=family[defender];let proc=0,ratio=0,crit=0;
 for(const e of effects){if(e.target==='army_damage_proc'&&random()<e.chance/100){proc+=e.bonusPct/100;emit(e.id,'damageProc');}
 else if(e.target==='archer_attack'&&a==='archer'&&round===1)ratio+=e.value/100;
 else if(e.target==='cavalry_attack'&&a==='cavalry')ratio+=e.value/100;
 else if(e.attacker===a&&e.defender===b){if(e.target==='counter_damage')ratio+=e.value/100;if(e.target==='counter_crit_chance')crit+=e.value/100;}}
 const critical=crit>0&&random()<Math.min(1,crit);if(critical)emit(null,'counterCrit');
 return (1+Math.min(1,proc))*(1+ratio)*(critical?1.5:1);
}

export function mountMarchBonus(hero,items,gearLookup){
 const id=hero?.equipment?.mount,item=items.find(i=>i.id===id),row=gearLookup(item?.mobileSourceId);
 if(!id||!row?.local?.mountMarchBasePct||(hero.combatDurability?.[id]??100)<=0||hero.level<row.sourceLevel)return 0;
 const up=hero.gearEnhancements?.[id]||{},rank=Math.min(row.local.enhancementCap,Math.max(0,Number(up.rank)||0)),stars=Math.min(row.local.starCap,Math.max(0,Number(up.stars)||0));
 const gem=gemEffects(hero,items).filter(e=>e.itemId===id&&e.target==='mount_march_bonus').reduce((m,e)=>Math.max(m,e.value/100),0);
 return row.local.mountMarchBasePct/100*(1+.02*rank+.03*stars)*(1+gem);
}

// D04 adds percentage points, not a permanent defense modifier. Block applies to active matching shield stacks in round one.
export function shieldGemChance(effects,family,round){return family==='Đao thuẫn'&&round===1?Math.min(1,effects.filter(e=>e.target==='shield_block_probability').reduce((n,e)=>n+e.value/100,0)):0;}

// E03: use actual attack contributions of each family instead of letting
// the first living stack's counter gem multiply every mixed attacker.
// One global proc per hit, one counter-critical roll per eligible family pair.
export function gemMixedHitProfile(effects,attackParts,round,random,emit=()=>{},pairTrait=null){
 let proc=0;
 for(const e of effects)if(e.target==='army_damage_proc'&&random()<e.chance/100){proc+=e.bonusPct/100;emit(e.id,'damageProc');}
 const total=attackParts.reduce((n,p)=>n+Math.max(0,p.weight||0),0),cache=new Map();
 return defender=>{
  if(cache.has(defender))return cache.get(defender);
  let weighted=0;
  for(const p of attackParts){
   if(!(p.weight>0))continue;
   const a=family[p.family],b=family[defender];let ratio=0,crit=0;
   for(const e of effects){
    if(e.target==='archer_attack'&&a==='archer'&&round===1)ratio+=e.value/100;
    else if(e.target==='cavalry_attack'&&a==='cavalry')ratio+=e.value/100;
    else if(a&&b&&e.attacker===a&&e.defender===b){
     if(e.target==='counter_damage')ratio+=e.value/100;
     if(e.target==='counter_crit_chance')crit+=e.value/100;
    }
   }
   const critical=crit>0&&random()<Math.min(1,crit);
   if(critical)emit(null,'counterCrit');
   weighted+=p.weight*(1+ratio)*(critical?1.5:1)*(pairTrait?pairTrait(p.family,defender,round):1);
  }
  const result=(1+Math.min(1,proc))*(total>0?weighted/total:1);cache.set(defender,result);return result;
 };
}
