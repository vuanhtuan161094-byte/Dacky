// Save v4 companion ledger. Definition IDs remain in existing bag/equipment APIs.
const slots=['artifact','artifact2','artifact3','artifact4'];
const own=(o,k)=>Object.hasOwn(o,k);
const record=(r,id,itemId)=>({id,itemId,casts:0,tier:0,branch:null});
function ledger(s){const r=s.d08Runtime??={};return r.artifactCopies??={serial:0,records:{},bag:{},equipped:{},legacyEscrow:{}};}
function make(r,itemId){const id='artifact-copy:'+ ++r.serial;r.records[id]=record(r,id,itemId);return id;}
export function syncArtifactCopies(s,items){
 const r=ledger(s),defs=new Map(items.filter(i=>i.type==='pháp bảo').map(i=>[i.id,i])),used=new Set(),bag={},equipped={};
 const take=(id,itemId)=>{if(typeof id==='string'&&own(r.records,id)&&r.records[id].itemId===itemId&&!used.has(id)){used.add(id);return id;}const next=make(r,itemId);used.add(next);return next;};
 for(const h of s.heroes||[]){const group={};for(const slot of slots){const itemId=h.equipment?.[slot];if(defs.has(itemId))group[slot]=take(r.equipped[h.id]?.[slot],itemId);}if(Object.keys(group).length)equipped[h.id]=group;}
 const counts={};for(const id of s.items||[])if(defs.has(id))counts[id]=(counts[id]||0)+1;
 for(const [id,n] of Object.entries(counts)){bag[id]=[];for(let i=0;i<n;i++)bag[id].push(take(r.bag[id]?.[i],id));}
 r.bag=bag;r.equipped=equipped;
 // Preserve unmatched progression in escrow; never reattach it to a different copy.
 for(const [id,p] of Object.entries(r.records))if(!used.has(id)){if(p.casts||p.tier)r.legacyEscrow[id]={...p,reason:'UNMATCHED_COPY'};delete r.records[id];}
 if(!r.legacyMigrated){for(const [source,p] of Object.entries(s.d08Runtime.artifactEvolution||{})){
  const matches=Object.values(r.records).filter(c=>String(defs.get(c.itemId)?.mobileSourceId)===source);
  if(matches.length===1&&!p.ambiguous)Object.assign(matches[0],{casts:Math.min(180,Math.max(0,Math.floor(Number(p.casts)||0))),tier:Math.min(3,Math.max(0,Math.floor(Number(p.tier)||0))),branch:p.branch??null});
  else r.legacyEscrow['legacy:'+source]={...p,reason:'AMBIGUOUS_DEFINITION'};
 }r.legacyMigrated=true;}
 return r;
}
export function equippedCopy(s,hero,itemId){const r=s?.d08Runtime?.artifactCopies;const slot=slots.find(k=>hero?.equipment?.[k]===itemId);return slot?r?.records?.[r.equipped?.[hero.id]?.[slot]]:null;}
export function equipArtifactCopy(s,hero,slot,itemId,items,requested){
 const r=syncArtifactCopies(s,items),bag=r.bag[itemId]||[],i=requested?bag.indexOf(requested):0;
 if(i<0||!bag[i])throw Error('Không tìm thấy bản sao pháp bảo');
 const id=bag.splice(i,1)[0],group=r.equipped[hero.id]??={},previous=group[slot];
 if(previous){const old=r.records[previous].itemId;(r.bag[old]??=[]).push(previous);}
 group[slot]=id;
}
export function unequipArtifactCopy(s,hero,slot,items){
 const r=syncArtifactCopies(s,items),group=r.equipped[hero.id],id=group?.[slot];if(!id)throw Error('Không tìm thấy bản sao đang trang bị');
 (r.bag[r.records[id].itemId]??=[]).push(id);delete group[slot];
}
export function sellArtifactCopy(s,itemId,items){
 const r=syncArtifactCopies(s,items),bag=r.bag[itemId]||[],i=bag.findIndex(id=>!r.records[id].casts&&!r.records[id].tier);
 if(i<0)throw Error('Bản sao đã tu luyện được bảo vệ; chưa hỗ trợ bán bản sao tiến hóa');
 delete r.records[bag.splice(i,1)[0]];
}
