// TRM03: static art only; old SVG bindings remain for locked consumers.
import {premiumIconPath} from './premium-art.js';
const direct=new Set(['artifact','balanced','chest','city','critical','events','food','helmet','heroes','iron','jade','library','market','mount','mp','quests','reports','settings','siege','stone','tech','timber','unit','world']);
const reused=Object.freeze({inventory:'bag',army:'army',pve:'combat',gold:'gold',hp:'pulse',damage:'sword',heal:'potion',guard:'shield',skill:'scroll',armor:'armor',gem:'gem',scroll:'scroll',potion:'potion',unknown:'info',auto:'check'});
const unlocked=new Set(['heroes','inventory','army','world','pve','tech','library','quests','events','market','reports','settings']);
const embedded=p=>globalThis.__DACKY_EMBEDDED_ASSETS__?.[p]||p;
export const sharedRasterPath=key=>direct.has(key)?'./assets/ui-raster-r1/icons/'+key+'.webp':Object.hasOwn(reused,key)?'./assets/hero-raster-r1/icons/'+reused[key]+'.webp':null;
export const isSharedRasterView=(view,liveBattle=false)=>!liveBattle&&unlocked.has(view);
function syncImage(img,enabled){
 const key=img.dataset.premiumIcon;if(!key)return;
 const raster=enabled?sharedRasterPath(key):null;
 if(raster){const src=embedded(raster);if(img.getAttribute('src')!==src)img.src=src;img.dataset.sharedRasterIcon=key;}
 else if(img.dataset.sharedRasterIcon){const src=embedded(premiumIconPath(key));if(img.getAttribute('src')!==src)img.src=src;delete img.dataset.sharedRasterIcon;}
}
export function syncSharedSceneRaster(scene,view,liveBattle=false){
 if(!scene||!isSharedRasterView(view,liveBattle)||view==='heroes')return;
 for(const img of scene.querySelectorAll('img[data-premium-icon]')){
  if(img.closest('.battle-theater,.manual-battle-panel,.fidelity-field,.map02-ground,.map02-route,.map02-strategy-layer'))continue;
  if(img.dataset.itemArtKind&&img.dataset.itemArtKind!=='LEGACY_UNKNOWN'&&img.dataset.itemArtKind!=='UNKNOWN')continue;
  syncImage(img,true);
 }
}
export function syncSharedShellRaster(view,liveBattle=false){
 // Persistent global HUD has one canonical raster set, including city.
 const enabled=true;
 for(const root of [document.querySelector('#primary-nav'),document.querySelector('#mobile-nav'),document.querySelector('#resource-strip')]){
  if(root)for(const img of root.querySelectorAll('img[data-premium-icon]'))syncImage(img,enabled);
 }
}
