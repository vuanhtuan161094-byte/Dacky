// PFE212: read-only farm view models and session-local counters.
// All battle admission, rewards, receipt settlement and Save remain engine-owned.
import {LEGACY_ELFLAND_LOCATIONS,TOWER_FLOORS} from './catalog.js';
import {towerRow} from './d08-content-runtime.js';
import {MIL_R7} from './mil-r7.js';
import {g03Orders,g03Slots,g03Target} from './g03-ledger.js';
import {getMountainBattles,pveLock} from './pve-campaign.js';
import {g01LootPreview} from './g01-pve-reward.js';

export function farmTowerQuote(state,floor,replay=true){
 const high=Number(state.world.towerFloor)||0,n=Number(floor);
 if(!Number.isSafeInteger(n)||n<1||n>TOWER_FLOORS||(replay?n>high:n!==high+1))return null;
 const row=towerRow(n);if(!row)return null;
 const rate=replay?MIL_R7.towerResourceRate:1;
 return {floor:n,gold:Math.floor(row[8]*rate),food:Math.floor(row[9]*rate),baseXp:row[10],fame:replay?0:row[11],npcLevel:row[2],replay};
}
export function newFarmSession(){return {battles:0,wins:0,losses:0,gold:0,food:0,lastId:null};}
export function recordFarmSession(session,report){
 if(!report||report.type!=='duel'||report.mode!=='tower'||!report.combatBattleId||session.lastId===report.combatBattleId)return session;
 session.lastId=report.combatBattleId;session.battles++;session[report.victory?'wins':'losses']++;
 for(const k of ['gold','food'])session[k]+=Math.max(0,Number(report.loot?.[k])||0);
 return session;
}
const orderedLocations=[...LEGACY_ELFLAND_LOCATIONS].sort((a,b)=>a.ElflandLevel-b.ElflandLevel||a.ElflandID-b.ElflandID);
export function suggestFarmMountain(state,chapter){
 // An unlocked, non-conflicting encounter, not a guarantee of combat victory.
 for(const location of orderedLocations){
  const node=getMountainBattles(location.ElflandID).find(n=>!pveLock(state,n,chapter)&&!g03Target(state,n.id));
  if(node)return {location,node};
 }
 return null;
}
export function farmMountainRows(state,locationId,chapter,commanderIds){
 const orders=g03Orders(state),full=orders.length>=g03Slots(state);
 return getMountainBattles(locationId).map(node=>{
  const lock=pveLock(state,node,chapter),cleared=!!state.world.pveWins?.[node.id];
  const busy=g03Target(state,node.id)?orders.find(q=>q.nodeId===node.id&&!['RETURNING','STRANDED','REDEPLOYING'].includes(q.phase)):null;
  const loot=g01LootPreview(state,node,commanderIds),eligible=!!loot&&!loot.pendingFull&&!loot.alreadyToday&&loot.remaining>0;
  return {node,lock,cleared,busy,full,loot,eligible,ready:!lock&&!busy&&!full};
 });
}
export function filterFarmMountains(rows,mode){
 if(mode==='ready')return rows.filter(r=>r.ready);
 if(mode==='loot')return rows.filter(r=>r.ready&&r.eligible);
 if(mode==='repeat')return rows.filter(r=>r.ready&&r.cleared);
 if(mode==='next')return rows.filter(r=>r.ready&&!r.cleared);
 return rows;
}
export function farmLootLabel(row){
 const q=row.loot;
 if(!q)return 'Chưa có báo giá loot';
 if(q.alreadyToday)return 'Đã xét G01 hôm nay';
 if(q.remaining===0)return 'Hết lượt G01';
 if(q.pendingFull)return 'Kho thưởng đang đầy';
 return row.eligible?'Còn lượt xét G01':'Chưa đủ điều kiện G01';
}
