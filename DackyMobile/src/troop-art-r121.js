import {spearAtlases} from './spear-atlases-r122.js';
import {BATTLE_TROOP_FRAMES} from './visual-art-catalog.js';
// Existing native action strips. Keep the HD masters for portraits and map pins.
export const formationArt={shield:['army02','army03'],cavalry:['army12','army13'],archer:['army22','army23']};
const cache=new Map();
export function hdTroopFrame(master,state,side){
 const role=master.split('/').at(-1).split('.')[0],family=formationArt[role]?.[side];
 if(family){
  const strip=BATTLE_TROOP_FRAMES[family][state];
  const pivot=state==='attack'?{shield:.34,cavalry:.37,archer:.47}[role]:.5;
  // Skip the three white silhouettes and the two bleached transition cels.
  const reaction=state==='injured1'?{indices:[5,6,7,8,9,10,11],frames:7}:{};
  return {...strip,...reaction,art:'native-strip',family,state,role,visibleHeight:BATTLE_TROOP_FRAMES[family].stand.height,
   anchorX:Math.round(strip.width*pivot),anchorY:strip.height-2};
 }
 const spear=master.includes('/spear.'), action=state==='injured1'?'stand':state;
 if(!spear)return {path:master,width:1,height:1,visibleHeight:1,frames:1,durationMs:850,wholeImage:true,art:'master-hd',state};
 const key='spear-'+action+'-'+side;
 if(cache.has(key))return cache.get(key);
 const data=spearAtlases[key];
 if(!data)throw Error('R12.3 atlas missing: '+key);
 // Curated frame indices; skip damaged thrust and edge-clipped poses.
 const indices=action==='stand'?[0,1,2,3]:action==='run'?[0,1,2,3,4,5,6,7]:[0,1,2,4];
 const f={path:'data:image/webp;base64,'+data,width:320,height:256,frames:indices.length,atlasFrames:action==='stand'?4:action==='attack'?5:8,indices,anchorX:160,anchorY:230,visibleHeight:190,durationMs:action==='attack'?850:action==='run'?650:1050,art:'r123',role:'spear'};
 cache.set(key,f);return f;
}
