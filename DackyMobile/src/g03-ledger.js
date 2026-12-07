// One saved registry. The legacy queue is a non-enumerable read projection.
export const g03Ledger=s=>s?.d08Runtime?.g03;
export const g03Slots=s=>{const v=Number(s?.levels?.citadel)||1;return v>=30?5:v>=24?4:v>=16?3:v>=8?2:1;};
export const g03Orders=s=>g03Ledger(s)?Object.values(g03Ledger(s).active||{}):s?.queues?.march?[s.queues.march]:[];
export const g03Busy=(s,id)=>g03Orders(s).some(q=>q.commanderIds?.includes(id));
export const g03Target=(s,id)=>g03Orders(s).some(q=>q.nodeId===id&&!['RETURNING','STRANDED','REDEPLOYING'].includes(q.phase));
export const g03Station=(s,id)=>g03Ledger(s)?.heroStation?.[id]||'capital';
export const g03Selected=s=>{const g=g03Ledger(s);return g?(g.active[g.selected]||Object.values(g.active)[0]||null):s?.queues?.march||null;};
export function g03View(s){const g=g03Ledger(s);if(!g||!s.queues)return s;if(!g.active[g.selected])g.selected=Object.keys(g.active)[0]||null;delete s.queues.march;Object.defineProperty(s.queues,'march',{configurable:true,enumerable:false,get:()=>g03Selected(s)});return s;}
export function g03Writable(s,q){delete s.queues.march;s.queues.march=q||null;}
export function normalizeG03(s){
 const rt=s.d08Runtime??={},legacy=s.queues?.march,g=rt.g03??={version:1,serial:0,active:{},heroStation:{},receipts:{},cargoHolds:{},selected:null};
 if(g.version!==1||!g.active||Array.isArray(g.active)||!g.heroStation||!g.receipts||!g.cargoHolds||Object.keys(g.active).length>5)throw Error('G03_INVALID_REGISTRY');
 if(legacy&&!Object.values(g.active).some(q=>q.battleId&&q.battleId===legacy.battleId)){
  const id='army-'+(++g.serial);if(!legacy.phase&&!legacy.arrivedAt)legacy.phase='MOVING';Object.assign(legacy,{armyId:id,version:1,originCityId:'capital',returnCityId:'capital',originOwnerVersion:0,returnOwnerVersion:0,legacyPrepaid:true,boundBattleBuffs:structuredClone(s.gameplay?.nextBattleBuffs||[])});if(s.gameplay)s.gameplay.nextBattleBuffs=[];g.active[id]=legacy;g.selected=id;
 }
 if(!Number.isSafeInteger(g.serial)||g.serial<0)throw Error('G03_INVALID_SERIAL');
 for(const id of [...Object.keys(g.active),...Object.keys(g.receipts)]){const n=/^army-(\d+)$/.exec(id);if(!n)throw Error('G03_INVALID_ID');g.serial=Math.max(g.serial,Number(n[1]));}
 const heroes=new Set((s.heroes||[]).map(h=>h.id)),seen=new Set(),targets=new Set(),battles=new Set();
 for(const id of Object.keys(g.heroStation))if(!heroes.has(id))delete g.heroStation[id];for(const id of heroes)g.heroStation[id]??='capital';
 for(const [id,q] of Object.entries(g.active)){
  if(q.armyId!==id||!Number.isSafeInteger(q.version)||q.version<1||typeof q.nodeId!=='string'||!Number.isFinite(q.startAt)||!Number.isFinite(q.finishAt)||!q.troops||!Object.values(q.troops).every(n=>Number.isSafeInteger(n)&&n>0)||!q.originCityId||!q.returnCityId)throw Error('G03_INVALID_ORDER');
  if(Object.hasOwn(g.receipts,id))throw Error('G03_SETTLED_ORDER_REPLAY');
  if(q.returnPayload){const p=q.returnPayload;if(!p.remaining||!p.wounded||!p.cargo||!Array.isArray(p.squads)||[p.remaining,p.wounded].some(x=>Object.values(x).some(n=>!Number.isSafeInteger(n)||n<0))||Object.entries(q.troops).some(([k,n])=>(p.remaining[k]||0)+(p.wounded[k]||0)>n)||Object.values(p.cargo).some(n=>!Number.isFinite(n)||n<0))throw Error('G03_INVALID_RETURN_PAYLOAD');}
  if(q.battleId){if(battles.has(q.battleId))throw Error('G03_DUPLICATE_BATTLE');battles.add(q.battleId);}
  for(const h of q.commanderIds||[]){if(!heroes.has(h)||seen.has(h))throw Error('G03_DUPLICATE_COMMANDER');seen.add(h);}
  if(!['RETURNING','STRANDED','REDEPLOYING'].includes(q.phase)){if(targets.has(q.nodeId))throw Error('G03_DUPLICATE_TARGET');targets.add(q.nodeId);}
  if(!q.legacyPrepaid&&(!Number.isFinite(q.foodCarried)||q.foodCarried<0||!Number.isFinite(q.foodClock)||!Number.isFinite(q.shortageHours)||q.shortageHours<0||q.shortageHours>12))throw Error('G03_INVALID_SUPPLY');
 }
 return g03View(s);
}
export function g03Select(s,id){const g=g03Ledger(s);if(!g?.active[id])throw Error('Đạo quân không còn hoạt động');g.selected=id;return g03View(s);}
export function g03Order(s,id,version){if(g03Orders(s).length>1&&(!id||version===undefined))throw Error('Chọn rõ đạo quân và phiên bản quân lệnh');const q=id?g03Ledger(s)?.active[id]:g03Selected(s);if(!q)throw Error('Không có đạo quân');if(version!==undefined&&Number(version)!==q.version)throw Error('Quân lệnh đã cũ');return q;}
export function g03CommitOrder(s,old,q,at=s.lastTickAt){const g=g03Ledger(s);if(old){delete g.active[old.armyId];if(!q)g.receipts[old.armyId]={battleId:old.battleId||null,at,version:old.version};}if(q){g.active[q.armyId]=q;if(!g.selected||!g.active[g.selected])g.selected=q.armyId;}return g03View(s);}
