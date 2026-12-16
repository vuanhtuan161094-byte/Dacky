// One canonical bridge: D08 source rows, exact runtime IDs, approved V2 policy only.
import {HEROES,ITEMS} from './catalog.js';
import {D08_HERO_ROWS} from './d08-content-data.js';
import {g03Busy,g03Station} from './g03-ledger.js';
import {effectiveRoot,potentialBudget,potentialUsed,migratedPotential,allocateBuckets,typedOrder,preserveDeficit,ascensionInheritance} from './hero-mechanics-v2.js';
const sourceRows=new Map(D08_HERO_ROWS.map(r=>[String(r.id),r]));
const defs=new Map(HEROES.map(r=>[r.id,r]));
const gifts={"ba-trieu":["95911"],"ba-trung":["95911"],"ho-xuan-huong":["95911"],"hung-dao-vuong":["95911"],"thanh-giong":["95911"],"cuu-dau-tri-ke-tinh":["8012"],"ti-ba-tinh":["8011"],"loi-chan-tu":["4955"],"ly-tinh":["4961"]};
const mapped=new Map([...defs].flatMap(([id,d])=>{const r=sourceRows.get(String(d.mobileSourceId));return r?[[id,{...r,occupation:r.sourceOccupation,rootGiftIds:gifts[r.id]||[]}]]:[];}));
export const heroV2Row=h=>mapped.get(h?.id)||null;
export function heroV2Idle(s,h){
 if(!h)return 'Chọn thần tiên';
 if(h.assigned)return 'Rời đội hình trước';
 if(g03Busy(s,h.id))return 'Đang hành quân';
 if(s.d08Runtime?.heroProgressionR2?.rooms?.[h.id])return 'Đang ở Tiên cảnh';
 if(Object.values(s.d08Runtime?.governors||{}).includes(h.id))return 'Miễn nhiệm Thành chủ trước';
 if(Object.values(h.sourceSquad||{}).some(n=>n>0))return 'Trả quân về dự bị trước';
 if(!s.cities?.some(c=>c.id===g03Station(s,h.id)&&(c.isCapital||s.world?.captures?.includes(c.nodeId))))return 'Thành đang đóng quân không còn thuộc sở hữu';
 return '';
}
export const heroV2Active=h=>h?.heroMechanicsRevision===2&&!!heroV2Row(h);
export function evolutionOrder(s,h,kind,items=ITEMS){
 const row=heroV2Row(h),sourceId=row?typedOrder(row,h,kind):null;
 const item=sourceId?items.find(i=>String(i.mobileSourceId)===sourceId&&i.type==='vật phẩm'):null;
 const owned=item?s.items.filter(id=>id===item.id).length:0;
 return {sourceId,itemId:item?.id??null,itemName:item?.name??null,owned,reason:!row?'Chưa xác minh ID thần tiên':!item?'Thiếu vật phẩm đúng ID nguồn':!owned?'Chưa sở hữu '+item.name:''};
}
export function v2ResourceDeficit(h,before,after){
 h.combatVitality=preserveDeficit(Math.round(before.maxHp),Math.min(Math.round(before.maxHp),Math.max(0,Math.floor(h.combatVitality??before.maxHp))),Math.round(after.maxHp),true);
 h.combatMana=preserveDeficit(Math.round(before.maxMana),Math.min(Math.round(before.maxMana),Math.max(0,Math.floor(h.combatMana??before.maxMana))),Math.round(after.maxMana));
}
export function migrateHeroV2(s,h,statsFor){
 const row=heroV2Row(h);if(!row){if(h.heroMechanicsRevision===2)throw Error('ID V2 không xác minh');return false;}
 if(h.heroMechanicsRevision===2){validatePotentialLedger(row,h);return true;}
 if(g03Busy(s,h.id))return false;
 const before=statsFor(h,s);
 h.rootBonus=Math.max(h.rootBonus||0,2*(h.rebirths||0));
 h.v2LegacyRetained={...h.ascensionRetained};
 h.ascensionRetained=Object.fromEntries(['physical','arcane','strategy'].map(k=>[k,Math.max(0,(h.ascensionRetained?.[k]||0)-row.sourceBase[k])]));
 const {credit,ledger}=migratedPotential(row,h);h.v2MigrationCredit=credit;h.v2AllocationLedger=ledger;h.v2InheritanceReceipts=[];
 h.heroMechanicsRevision=2;
 v2ResourceDeficit(h,before,statsFor(h,s));return true;
}
export function validatePotentialLedger(row,h){
 const ledger=h.v2AllocationLedger;if(!Array.isArray(ledger))throw Error('Thiếu sổ tiềm năng V2');
 allocateBuckets(row,h,{},ledger);
 const sums={};for(const r of ledger)sums[r.stat]=(sums[r.stat]||0)+r.points;
 for(const stat of ['physical','arcane','strategy','vitality','spirit','attack','magic','defense'])if((sums[stat]||0)!==(h.potential?.[stat]||0))throw Error('Sổ tiềm năng không khớp: '+stat);
}
export function commitPotentialV2(h,draft){
 const row=heroV2Row(h);if(!heroV2Active(h))throw Error('Chưa kích hoạt V2 cho thần tiên này');
 validatePotentialLedger(row,h);
 if(!draft||typeof draft!=='object'||Array.isArray(draft))throw Error('Điểm thử không hợp lệ');
 for(const [k,n] of Object.entries(draft))if(!['physical','arcane','strategy','vitality','spirit'].includes(k)||!Number.isSafeInteger(n)||n<0)throw Error('Điểm thử không hợp lệ');
 if(!Object.values(draft).some(n=>n>0))throw Error('Chưa chọn điểm tiềm năng');
 const next=allocateBuckets(row,h,draft,h.v2AllocationLedger);
 for(const [k,n] of Object.entries(draft))h.potential[k]=(h.potential[k]||0)+n;
 h.v2AllocationLedger=next;
}
export function sealInheritance(h){
 const row=heroV2Row(h);if(!heroV2Active(h))throw Error('Chưa kích hoạt V2');
 const entry=ascensionInheritance(row,h),cycle=(h.ascensionCount||0)+1;
 if(h.v2InheritanceReceipts.some(r=>r.cycle===cycle))throw Error('Chu kỳ phi thăng đã kết toán');
 h.ascensionRetained[entry.stat]=(h.ascensionRetained[entry.stat]||0)+entry.points;
 h.v2InheritanceReceipts.push({...entry,cycle,root:effectiveRoot(row,h),level:h.level});
}
export function resetPotentialV2(h,bucket=null){
 const row=heroV2Row(h);validatePotentialLedger(row,h);const removed=h.v2AllocationLedger.filter(r=>bucket===null||r.bucket===bucket);
 if(!removed.length)throw Error('Không có điểm tiềm năng đã phân bổ ở phạm vi này');
 for(const r of removed)h.potential[r.stat]-=r.points;
 h.v2AllocationLedger=h.v2AllocationLedger.filter(r=>bucket!==null&&r.bucket!==bucket);
 return removed.reduce((a,r)=>a+r.points,0);
}
export function heroV2Balance(h){const row=heroV2Row(h);return row?Math.max(0,potentialBudget(row,h)-potentialUsed(h)):0;}
