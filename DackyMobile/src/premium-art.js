// Original art bindings only. No state changes or combat rule changes.
export const PREMIUM_ICON_IDS=Object.freeze(["city","heroes","inventory","army","world","pve","tech","library","quests","events","market","reports","settings","food","timber","stone","iron","gold","jade","hp","mp","damage","critical","heal","guard","artifact","skill","armor","helmet","mount","gem","scroll","potion","chest","unit","unknown","auto","balanced","siege"]);
const ids=new Set(PREMIUM_ICON_IDS);
export const premiumIconPath=key=>'./assets/premium/icons/'+(ids.has(key)?key:'unknown')+'.svg';
export const premiumFxPath=key=>'./assets/premium/fx/'+(["normal","critical","artifact","skill","magic","recovery","guard","wall","matrix","projectile"].includes(key)?key:'normal')+'.svg';
export function itemIconKey(item){
 const type=String(item?.type||''),slot=String(item?.mobileEquipmentSlot||''),name=String(item?.name||'').toLocaleLowerCase('vi');
 if(type==='pháp bảo')return 'artifact';if(type==='vũ khí')return 'damage';
 if(/mũ|nón|helmet/i.test(slot))return 'helmet';if(/ngựa|mount/i.test(slot))return 'mount';
 if(type==='giáp'||slot)return 'armor';if(/ngọc|đá|tiên thạch/i.test(name))return 'gem';
 if(/rương|hộp|hòm/i.test(name))return 'chest';if(/đan|dược|thuốc/i.test(name))return 'potion';
 if(/phù|lệnh|sách|quyển|thư|bản vẽ/i.test(name))return 'scroll';return 'inventory';
}
export function premiumCue(event,cue){if(!cue)return null;if(cue.wall)return 'wall';if(cue.recovery)return 'recovery';if(event?.type==='divineSkill'&&event?.name==='Hộ Thần')return 'guard';return cue.kind;}
export function premiumCombatNumbers(events=[]){
 const rows=Array.from({length:2},()=>({hp:0,loss:0,heal:0,mp:0,critical:false}));
 const n=x=>Number.isFinite(Number(x))?Math.max(0,Number(x)):0;
 for(const e of events){if(!e)continue;const side=e.side===0||e.side===1?e.side:null,target=e.targetSide===0||e.targetSide===1?e.targetSide:null;
  if((e.type==='hpDamage'||e.type==='pursuit')&&target!==null){rows[target].hp+=n(e.amount);rows[target].critical ||= e.critical===true&&n(e.amount)>0;}
  if(side===null)continue;
  if(e.type==='strikeLoss'){rows[side].loss+=n(e.actual);rows[side].critical ||= e.critical===true&&n(e.actual)>0;}
  if(e.type==='troopDelta'){if(Number(e.actual)>0)rows[side].heal+=n(e.actual);else rows[side].loss+=n(-Number(e.actual));}
  if(e.type==='combatSkill')rows[side].heal+=n(e.recovery);
  if(e.type==='absorbedRecovery')rows[side].heal+=n(e.amount);
  if(e.type==='divineSkill')rows[side].mp+=n(e.mana);
 }return rows;
}
