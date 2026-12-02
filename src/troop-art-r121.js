import {spearAtlases} from './spear-atlases-r122.js';
// R12.3: preserve the best inspected infantry cels; retire damaged horse cels.
// Cavalry and other roles use the intact repository HD master, with Canvas
// advance/recoil/attack motion. Do not pretend that a still is a gallop atlas.
const cache=new Map();
export function hdTroopFrame(master,state,side){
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
