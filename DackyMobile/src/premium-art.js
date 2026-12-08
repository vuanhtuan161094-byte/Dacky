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

export const PREMIUM_ITEM_IDS=Object.freeze({"4404":"assets/premium/items/4404.svg","4405":"assets/premium/items/4405.svg","4406":"assets/premium/items/4406.svg","4820":"assets/premium/items/4820.svg","4822":"assets/premium/items/4822.svg","4823":"assets/premium/items/4823.svg","4824":"assets/premium/items/4824.svg","4825":"assets/premium/items/4825.svg","4826":"assets/premium/items/4826.svg","4827":"assets/premium/items/4827.svg","4828":"assets/premium/items/4828.svg","4829":"assets/premium/items/4829.svg","4830":"assets/premium/items/4830.svg","4831":"assets/premium/items/4831.svg","4832":"assets/premium/items/4832.svg","4833":"assets/premium/items/4833.svg","4834":"assets/premium/items/4834.svg","6045":"assets/premium/items/6045.svg","6080":"assets/premium/items/6080.svg","6090":"assets/premium/items/6090.svg","6091":"assets/premium/items/6091.svg","6100":"assets/premium/items/6100.svg","6102":"assets/premium/items/6102.svg","6103":"assets/premium/items/6103.svg","6104":"assets/premium/items/6104.svg","6105":"assets/premium/items/6105.svg","6106":"assets/premium/items/6106.svg","6107":"assets/premium/items/6107.svg","6108":"assets/premium/items/6108.svg","6109":"assets/premium/items/6109.svg","6110":"assets/premium/items/6110.svg","6140":"assets/premium/items/6140.svg","6148":"assets/premium/items/6148.svg","6149":"assets/premium/items/6149.svg","6150":"assets/premium/items/6150.svg","6159":"assets/premium/items/6159.svg","6160":"assets/premium/items/6160.svg","6161":"assets/premium/items/6161.svg","6162":"assets/premium/items/6162.svg","6166":"assets/premium/items/6166.svg","6184":"assets/premium/items/6184.svg","6192":"assets/premium/items/6192.svg","6193":"assets/premium/items/6193.svg","6194":"assets/premium/items/6194.svg","6195":"assets/premium/items/6195.svg","6196":"assets/premium/items/6196.svg","6197":"assets/premium/items/6197.svg","6198":"assets/premium/items/6198.svg","6242":"assets/premium/items/6242.svg","6243":"assets/premium/items/6243.svg","6244":"assets/premium/items/6244.svg","6245":"assets/premium/items/6245.svg","6246":"assets/premium/items/6246.svg","6247":"assets/premium/items/6247.svg","6248":"assets/premium/items/6248.svg","6249":"assets/premium/items/6249.svg","6263":"assets/premium/items/6263.svg","6264":"assets/premium/items/6264.svg","6265":"assets/premium/items/6265.svg","6266":"assets/premium/items/6266.svg","6267":"assets/premium/items/6267.svg","6268":"assets/premium/items/6268.svg","6269":"assets/premium/items/6269.svg","6292":"assets/premium/items/6292.svg","6297":"assets/premium/items/6297.svg","6311":"assets/premium/items/6311.svg","6312":"assets/premium/items/6312.svg","6313":"assets/premium/items/6313.svg","6315":"assets/premium/items/6315.svg","6317":"assets/premium/items/6317.svg","6318":"assets/premium/items/6318.svg","7078":"assets/premium/items/7078.svg","7079":"assets/premium/items/7079.svg","8892":"assets/premium/items/8892.svg","8893":"assets/premium/items/8893.svg","8894":"assets/premium/items/8894.svg","8895":"assets/premium/items/8895.svg"});
export const premiumItemPath=item=>{const id=String(item?.mobileSourceId??item?.sourceId??item?.id??'');return PREMIUM_ITEM_IDS[id]?'./'+PREMIUM_ITEM_IDS[id]:null;};

// Owner-approved HERO STATIC FINAL R4 remains intact; dedicated portraits can
// supersede identity mismatches without modifying the recovered source archive.
export const HERO_STATIC_IDS=new Set(["dat-ky","na-tra","than-cong-bao","loi-chan-tu","van-tieu-tien-tu","quynh-tieu-tien-tu","bich-tieu-tien-tu","trieu-cong-minh","long-cat-cong-chua","ly-tinh","khong-tuyen","hau-tho","chuc-dung","cong-cong","thai-at-chan-nhan","thai-thuong-lao-quan","vo-dang-thanh-mau","hoang-phi-ho","dang-thien-ngoc","hoang-thien-hoa","vi-ho","ngoc-dinh-chan-nhan","tu-hang-dao-nhan","ngao-quang","ngao-binh","ba-trung","ba-trieu","thanh-giong","hung-dao-vuong"]);
export const HERO_STATIC_SUBSTITUTES=Object.freeze({"le-son-lao-mau":"hau-tho","nam-cuc-tien-ong":"thai-thuong-lao-quan","thien-bong-nguyen-soai":"hoang-phi-ho","chung-quy":"than-cong-bao","duong-tien":"ngao-binh","khuong-tu-nha":"thai-at-chan-nhan","thach-co-nuong-nuong":"vo-dang-thanh-mau"});
export const HERO_STATIC_CLASS=Object.freeze({'Chân nhân':'class-chan-nhan','Đạo sĩ':'class-dao-si','Giáp sĩ':'class-giap-si'});
const namedPortraits=Object.freeze({
 'hero-01':{name:'Khương Tử Nha',path:'./assets/hero-refinement/khuong-tu-nha.webp',avatarPath:'./assets/hero-refinement/khuong-tu-nha-avatar.webp',override:true,fit:'contain'},
 'hero-02':{name:'Na Tra',path:'./assets/portraits/na-tra.webp'},
 'hero-03':{name:'Dương Tiễn',path:'./assets/hero-static-r1/duong-tien.webp',avatarPath:'./assets/hero-static-r1/duong-tien-avatar.webp',override:true,fit:'contain'}
});
export function premiumHeroPresentation(hero){const portrait=namedPortraits[hero?.id];return portrait?.override&&portrait.name===hero.name?portrait:null;}
export function heroStaticBinding(hero,variant='full'){
 if(!hero||!hero.mobileSourceId)return null;
 if(premiumHeroPresentation(hero))return null;
 const sourceId=String(hero.mobileSourceId);
 const kind=HERO_STATIC_IDS.has(sourceId)?'direct':Object.hasOwn(HERO_STATIC_SUBSTITUTES,sourceId)?'substitute':'classFallback';
 const key=kind==='direct'?sourceId:kind==='substitute'?HERO_STATIC_SUBSTITUTES[sourceId]:HERO_STATIC_CLASS[hero.mobileOccupation];
 if(!key)return null;
 const v=variant==='avatar'?'avatar':'full';
 return {sourceId,key,kind,variant:v,path:'./assets/hero-static-r1/'+key+(v==='avatar'?'-avatar':'')+'.webp'};
}
export function premiumHeroPortrait(hero,variant='full'){
 const a=namedPortraits[hero?.id];if(a&&a.name===hero.name&&a.override)return variant==='avatar'?(a.avatarPath||a.path):a.path;
 const binding=heroStaticBinding(hero,variant);if(binding)return binding.path;
 return a&&a.name===hero.name?a.path:hero?.mobileImage||null;
}
export const PREMIUM_BUILDING_IDS=Object.freeze(["citadel","wall","government","academy","altar","manor","hostel","embassy","clinic","housing","market","granary","storehouse","caravan","foundry","barracks","training","workshop","watch","skirmisher","stable","lumber","quarry","farm","grove","mine","foundryfield"]);
export const buildingArtTier=level=>level>=30?4:level>=20?3:level>=10?2:level>=5?1:0;
export function buildingUpgradeArt(id,level){const tier=buildingArtTier(Number(level)||0);return tier&&PREMIUM_BUILDING_IDS.includes(id)?'./assets/premium/buildings/'+id+'-'+tier+'.svg':null;}
export function rarityTier(item){if(!item)return 0;const q=String(item.mobileQuality||'').trim();return ({'Phàm':1,'Lục':2,'Lam':3,'Tím':4,'Cam':5,'Đỏ':6})[q]||Math.min(6,Math.max(1,Number(item.tier)||1));}

/* P7: role-specific architectural compositions, not extra gameplay sites.
 * Each tier adds real existing architecture art in a new spatial composition.
 * Original art and P6 ornament layers remain intact. No inferred stats. */
export const P7_ARCHITECTURE=Object.freeze({
 citadel:['government','watch','manor','altar'],
 wall:['watch','watch','wall','watch'],
 government:['embassy','academy','manor','watch'],
 academy:['government','manor','academy','altar'],
 altar:['manor','altar','academy','watch'],
 manor:['housing','altar','manor','grove'],
 hostel:['housing','hostel','market','manor'],
 embassy:['government','hostel','embassy','watch'],
 clinic:['housing','clinic','grove','storehouse'],
 housing:['housing','housing','manor','housing'],
 market:['caravan','storehouse','market','hostel'],
 granary:['farm','storehouse','granary','caravan'],
 storehouse:['granary','caravan','storehouse','watch'],
 caravan:['stable','storehouse','market','caravan'],
 foundry:['mine','workshop','foundry','storehouse'],
 barracks:['training','watch','barracks','stable'],
 training:['barracks','skirmisher','training','watch'],
 workshop:['foundry','storehouse','workshop','watch'],
 watch:['wall','barracks','watch','watch'],
 skirmisher:['training','barracks','skirmisher','watch'],
 stable:['housing','training','stable','caravan'],
 lumber:['grove','storehouse','lumber','workshop'],
 quarry:['storehouse','workshop','quarry','watch'],
 farm:['farm','granary','farm','storehouse'],
 grove:['grove','lumber','grove','manor'],
 mine:['quarry','storehouse','mine','foundry'],
 foundryfield:['mine','workshop','foundryfield','storehouse']
});
export function buildingArchitecture(id,level){
 const tier=buildingArtTier(Number(level)||0),plan=P7_ARCHITECTURE[id];
 if(!plan||!PREMIUM_BUILDING_IDS.includes(id))return [];
 return plan.slice(0,tier).map((buildingId,index)=>({id:buildingId,slot:index+1,path:'./assets/art09-buildings/'+buildingId+'.webp'}));
}
