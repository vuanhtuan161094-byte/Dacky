import {ITEMS} from './catalog.js';
// Save v4 keeps definition IDs in the existing flat bag for old consumers. Slots
// count stacks, not entries. Every ordinary equipment copy has a stable ID.
const defs=new Map(ITEMS.map(i=>[i.id,i]));
const isGear=id=>['vũ khí','giáp'].includes(defs.get(id)?.type);
const count=ids=>{const m=new Map();for(const id of ids||[])m.set(id,(m.get(id)||0)+1);return m;};
const slots=m=>[...m].reduce((n,[id,qty])=>n+(defs.get(id)?.type==='vật phẩm'?Math.ceil(Math.max(0,qty)/9999):Math.max(0,qty)),0);
export function inventorySlots(s){return slots(count(s.items));}
export function bagFits(s,add=[],remove=[]){const m=count(s.items),before=slots(m);for(const id of remove){const n=m.get(id)||0;if(n<1)return false;m.set(id,n-1);}for(const id of add)m.set(id,(m.get(id)||0)+1);return slots(m)<=Math.max(500,before);}
export function copiesOf(id,n=1){return Array(Math.max(0,Math.floor(n))).fill(id);}
const ledger=s=>{s.d08Runtime??={};return s.d08Runtime.gearCopies??={serial:0,records:{},bag:{},equipped:{},legacyEscrow:{}};};
const invested=p=>!!(p?.rank||p?.stars||p?.gems?.length||Object.values(p?.pity||{}).some(Boolean));
const make=(r,id)=>{let key;do{key='gear-copy:'+ ++r.serial;}while(Object.hasOwn(r.records,key));r.records[key]={id:key,itemId:id,progress:{rank:0,stars:0,gems:[],pity:{}},durability:100,bound:false};return key;};
const copyProgress=(h,id)=>structuredClone(h.gearEnhancements?.[id]||{rank:0,stars:0,gems:[],pity:{}});
const readBound=(s,id)=>Math.max(0,Number(s.d08Runtime?.g01Loot?.boundBag?.[id])||0);
function snapshot(h,id,c){c.progress=copyProgress(h,id);c.durability=Math.max(0,Math.min(100,Number(h.combatDurability?.[id]??100)));}
function clear(h,id){if(h.gearEnhancements)delete h.gearEnhancements[id];if(h.combatDurability)delete h.combatDurability[id];}
function restore(h,c){h.gearEnhancements??={};h.combatDurability??={};h.gearEnhancements[c.itemId]=structuredClone(c.progress);h.combatDurability[c.itemId]=c.durability;}
export function syncGearCopies(s){
 const r=ledger(s);r.serial=Math.max(0,Math.floor(Number(r.serial)||0));r.records??={};r.bag??={};r.equipped??={};r.legacyEscrow??={};
 const used=new Set(),bag={},equipped={};const take=(key,id)=>{if(typeof key==='string'&&Object.hasOwn(r.records,key)&&r.records[key]?.itemId===id&&!used.has(key)){used.add(key);return key;}const k=make(r,id);used.add(k);return k;};
 for(const h of s.heroes||[]){const group={};for(const [slot,id] of Object.entries(h.equipment||{})){if(!isGear(id))continue;const key=take(r.equipped[h.id]?.[slot],id),c=r.records[key];snapshot(h,id,c);c.bound=s.d08Runtime?.g01Loot?.boundEquipped?.[h.id]?.[slot]===id;group[slot]=key;}if(Object.keys(group).length)equipped[h.id]=group;}
 for(const [id,n] of count(s.items)){if(!isGear(id))continue;const prior=(r.bag[id]||[]).filter(k=>r.records[k]?.itemId===id&&!used.has(k));const keys=prior.slice(0,n).map(k=>take(k,id));while(keys.length<n)keys.push(take(null,id));let bound=readBound(s,id);for(const k of keys.filter(k=>r.records[k].bound)){if(bound>0)bound--;else r.records[k].bound=false;}for(const k of keys){if(bound<=0)break;if(!r.records[k].bound){r.records[k].bound=true;bound--;}}bag[id]=keys;}
 r.bag=bag;r.equipped=equipped;for(const [key,c] of Object.entries(r.records))if(!used.has(key)){if(invested(c?.progress)||c?.bound)r.legacyEscrow[key]={...c,reason:'UNMATCHED_COPY'};delete r.records[key];}return r;
}
export function gearBagCopies(s,id){const r=s.d08Runtime?.gearCopies;return (r?.bag?.[id]||[]).map(k=>r.records[k]).filter(Boolean).sort((a,b)=>Number(b.bound)-Number(a.bound)||Number(invested(b.progress))-Number(invested(a.progress))||(b.progress?.rank||0)-(a.progress?.rank||0)||a.id.localeCompare(b.id));}
export function equipGearCopy(s,h,slot,id,requested){const r=syncGearCopies(s),choices=gearBagCopies(s,id),c=requested?choices.find(x=>x.id===requested):choices[0];if(!c)throw Error('Không tìm thấy bản sao trang bị');const group=r.equipped[h.id]??={},old=group[slot];if(old){const prev=r.records[old];snapshot(h,prev.itemId,prev);(r.bag[prev.itemId]??=[]).push(old);clear(h,prev.itemId);}r.bag[id].splice(r.bag[id].indexOf(c.id),1);group[slot]=c.id;restore(h,c);return c.bound;}
export function unequipGearCopy(s,h,slot){const r=syncGearCopies(s),group=r.equipped[h.id],key=group?.[slot],c=r.records[key];if(!c)throw Error('Không tìm thấy bản sao đang trang bị');snapshot(h,c.itemId,c);(r.bag[c.itemId]??=[]).push(key);delete group[slot];clear(h,c.itemId);return c.bound;}
export function sellableGearCopy(s,id){if(!isGear(id))return true;const choices=gearBagCopies(s,id);return choices.length?choices.some(c=>!c.bound&&!invested(c.progress)):readBound(s,id)<(count(s.items).get(id)||0);}
export function sellGearCopy(s,id){if(!isGear(id))return;const r=syncGearCopies(s),c=gearBagCopies(s,id).find(c=>!c.bound&&!invested(c.progress));if(!c)throw Error('Bản sao đã đầu tư hoặc khóa bán được bảo vệ');r.bag[id].splice(r.bag[id].indexOf(c.id),1);delete r.records[c.id];}
export function unbindGearSlot(s,h,slot,id){const r=s.d08Runtime?.g01Loot;if(r?.boundEquipped?.[h.id]?.[slot]===id){delete r.boundEquipped[h.id][slot];r.boundBag[id]=(r.boundBag[id]||0)+1;}}
