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
// Exact signature links projected from approved registry; no duplicate base roster.
const signatures={"le-son-lao-mau":["9035"],"nam-cuc-tien-ong":["9039"],"thien-bong-nguyen-soai":["9037"],"ba-trieu":["95902"],"ba-trung":["95901"],"duong-tien":["5048","5058","5112","8837","8840"],"ho-xuan-huong":["95905"],"hung-dao-vuong":["95903"],"khong-tuyen":["8901"],"khuong-tu-nha":["6553"],"na-tra":["5047","5051","5100","8836"],"thanh-giong":["95904"],"than-cong-bao":["6554"],"trieu-cong-minh":["8722","8821","8822"],"van-tieu-tien-tu":["5062","5110","8841"],"vien-hong":["8769"],"cu-luu-ton":["5123"],"dao-hanh-thien-ton":["5124"],"hoang-long-chan-nhan":["5126"],"linh-bao-dai-phap-su":["5122"],"long-cat-cong-chua":["8735"],"ngoc-dinh-chan-nhan":["5116"],"pho-hien-chan-nhan":["5120"],"quang-thanh-tu":["5115"],"thai-at-chan-nhan":["5118"],"thanh-hu-dao-duc-chan-quan":["5125"],"tu-hang-dao-nhan":["5121"],"van-thu-quang-phap-thien-ton":["5119"],"xich-tinh-tu":["5117"],"dat-ky":["5111","5113"],"dang-cuu-cong":["8823"],"dang-thien-ngoc":["8824"],"hoang-thien-tuong":["8830"],"ma-le-hai":["5065"],"ma-le-hong":["5064"],"ma-le-thanh":["5063"],"ma-le-tho":["5066"],"hoang-phi-ho":["5049","5061","8838"],"kim-tra":["8833"],"moc-tra":["8834"],"sung-hac-ho":["8826"],"tuong-hung":["8829"],"co-thuc-khon":["8828"],"tho-hanh-ton":["8825"],"ham-chi-tien":["8831"],"thai-van-tien-tu":["8832"],"loi-chan-tu":["5040","5041","8835"],"ly-tinh":["5050","8839"]};
export function heroV2Talent(h){const row=heroV2Row(h);if(!row||h.heroMechanicsRevision!==2)return null;const rank=Math.min(5,Math.max(1,h.talentRank||1)),ids=signatures[row.id];return ids?{type:'signatureManaDiscount',artifactSourceIds:ids,rank}:{type:'matchedTroopTalent',families:row.specialtyFamilies,stat:({attack:'attack',magic:'attack',defense:'defense',resistance:'defense',maxHp:'life',maxMana:'life'})[row.talent.stat],rank};}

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
