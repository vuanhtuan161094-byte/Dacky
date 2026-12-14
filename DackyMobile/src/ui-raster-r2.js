// TRM03/04 presentation only. Original resolvers and all existing art remain immutable.
import {ITEMS,HEROES} from './catalog.js';
import {premiumIconPath,PREMIUM_ITEM_IDS,premiumHeroPortrait} from './premium-art.js';
import {itemArtBinding} from './item-art-r1.js';
import {d08Item} from './d08-content-runtime.js';
import {LOCAL_ITEM_SPRITES} from './item-art-r1-data.js';
const asset=p=>globalThis.__DACKY_EMBEDDED_ASSETS__?.[p]||p;
const common=k=>'./assets/ui-raster-r2/icons/'+k+'.webp';
const hero=k=>'./assets/hero-raster-r1/icons/'+k+'.webp';
const eligibleViews=new Set(['heroes','inventory','army','world','pve','tech','library','quests','events','market','settings']);
const itemIds=['4404','4405','6268','6269','6315','6318','6317','6292','4822','4823','4824','4825','4826','4827','4829','6249'];
const iconPaths=Object.freeze({
 ...Object.fromEntries(['city','world','pve','tech','library','quests','events','market','reports','settings','food','timber','stone','iron','jade','mount'].map(k=>[k,common(k)])),
 heroes:premiumHeroPortrait(HEROES.find(h=>h.id==='hero-01'),'avatar'),
 inventory:hero('bag'),army:hero('army'),gold:hero('gold'),hp:hero('pulse'),mp:hero('neutral'),damage:hero('sword'),critical:hero('star'),heal:hero('growth'),guard:hero('shield'),artifact:LOCAL_ITEM_SPRITES.pagoda,skill:hero('scroll'),armor:hero('armor'),helmet:LOCAL_ITEM_SPRITES['beast-helmet'],gem:hero('gem'),scroll:hero('scroll'),potion:hero('potion'),chest:'./assets/mobile-source/assets/items/n_item_6397.jpg',unit:'./assets/mobile-source/assets/barback/icon-soldier-1010.png',unknown:hero('help'),balanced:common('market'),siege:'./assets/visual/assets/combat-units/siege.webp'
});
// auto has no matching approved icon; keep original. Do not mutate premiumIconPath or itemArtBinding.
let cached=null;
function indexes(){
 if(cached)return cached;
 const icons=new Map(),items=new Map(),counts=new Map(),bySrc=new Map();
 for(const [key,path] of Object.entries(iconPaths)){if(!path)continue;icons.set(asset(premiumIconPath(key)),{key,from:asset(premiumIconPath(key)),to:asset(path),kind:'icon'})}
 for(const path of Object.values(PREMIUM_ITEM_IDS)){const old=asset('./'+path);counts.set(old,(counts.get(old)||0)+1)}
 for(const id of itemIds){
  const defs=ITEMS.filter(i=>String(i.mobileSourceId)===id),row=d08Item(id),i=defs[0],binding=i&&itemArtBinding(i);
  if(defs.length!==1||!row||row.hold||i.mobileImage||i.localImage||binding?.kind!=='APPROVED_ORIGINAL'||binding.path!=='./assets/premium/items/'+id+'.svg')continue;
  const from=asset(binding.path),entry={key:id,from,to:asset('./assets/ui-raster-r2/items/'+id+'.webp'),kind:'item'};
  items.set(id,entry);if(counts.get(from)===1)bySrc.set(from,entry);
 }
 return cached={icons,items,bySrc};
}
const enabled=(view,battle)=>eligibleViews.has(view)&&!battle;
const battleSurface='.manual-battle-panel,.battle-replay,.native-battle-replay,.p5-battle,.fidelity-battlefield,.battlefield,.battle-scene';
function update(root,allow,scene=false){
 if(!root)return;
 const ix=indexes();
 for(const im of root.querySelectorAll('img')){
  if(scene&&im.closest(battleSurface))continue;
  if(!allow){
   if(im.dataset.trmRaster){const old=im._trmOriginal;if(old)im.setAttribute('src',old);delete im.dataset.trmRaster;delete im.dataset.trmRasterKey;delete im.dataset.trmRasterProvenance;delete im._trmOriginal;}
   continue;
  }
  const src=im.getAttribute('src');if(!src||im.dataset.trmRaster)continue;
  const id=im.dataset.itemArtId;
  let r=id?ix.items.get(id):ix.bySrc.get(src);
  if(r&&(r.from!==src||im.dataset.itemArtKind==='MOBILE_SOURCE'))r=null;
  if(!r)r=ix.icons.get(src);
  if(!r||!r.to||r.from===r.to)continue;
  im._trmOriginal=src;im.setAttribute('src',r.to);im.dataset.trmRaster=r.kind;im.dataset.trmRasterKey=r.key;
  if(r.kind==='item'){im.dataset.trmRasterProvenance='REPRESENTATIVE_RASTER_ADAPTATION';im.title='Minh họa raster bổ sung · ID '+r.key;}
 }
}
export function syncRasterUiShell(view,battle){
 const allow=enabled(view,battle);
 for(const selector of ['#primary-nav','#mobile-nav','#resource-strip'])update(document.querySelector(selector),allow);
}
export function syncRasterUiScene(scene,view,battle){update(scene,enabled(view,battle),true)}
export function rasterUiAudit(){
 const a=indexes();return {iconRoles:a.icons.size,itemIds:[...a.items.keys()],held4406:a.items.has('4406'),autoReplaced:Object.hasOwn(iconPaths,'auto')};
}
