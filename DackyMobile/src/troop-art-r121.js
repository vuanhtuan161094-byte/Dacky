import {spearAtlases} from './spear-atlases-r121.js';
import {cavalryAtlases} from './cavalry-atlases-r121.js';
// R12.1: separated, alpha-matted, individually aligned AI-painted source cels.
// No SVG/vector fallback. Stand/run/attack are separate painted poses;
// hit reuses idle with renderer impact feedback (no dedicated hit art yet).
const cache=new Map();
export function hdTroopFrame(master,state,side){
 const role=master.includes('/spear.')?'spear':master.includes('/cavalry.')?'cavalry':null;
 const action=state==='injured1'?'stand':state;
 if(!role)return {path:master,width:1,height:1,visibleHeight:1,frames:1,durationMs:1000,wholeImage:true,art:'master-hd'};
 const key=role+'-'+action+'-'+side;
 if(cache.has(key))return cache.get(key);
 const atlases=role==='spear'?spearAtlases:cavalryAtlases;
 const data=atlases[key];
 if(!data)throw Error('R12.1 atlas missing: '+key);
 const f={path:'data:image/webp;base64,'+data,width:320,height:256,frames:action==='attack'?10:8,anchorX:160,anchorY:230,visibleHeight:role==='spear'?190:195,durationMs:action==='attack'?850:action==='run'?650:1050,art:'r121',role};
 cache.set(key,f);return f;
}
