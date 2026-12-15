// AMD-R2: independent account-wide admission. G01 and combat untouched.
export const FARM_LIMIT=Object.freeze({ordinary:12,resetItems:3,perReset:4,tower:10});
const DAY=86400000,dayOf=(s,at=s.lastTickAt)=>Math.floor(Math.max(Number(s.lastTickAt)||0,Number(at)||0)/DAY);
const nodeId=id=>typeof id==='string'&&/^elfland:\d+:\d+$/.test(id);
const integer=(n,max)=>Number.isSafeInteger(n)&&n>=0?Math.min(n,max):0;
const record=s=>s.d08Runtime?.amdR2,active=s=>Object.values(s.d08Runtime?.g03?.active||{});
const inFlight=(s,id)=>active(s).some(q=>q.nodeId===id&&!['RETURNING','STRANDED','REDEPLOYING'].includes(q.phase));
const cleared=(s,id,day)=>s.world?.pveWins?.[id]===true&&Number.isInteger(s.world?.pveLastClearDay?.[id])&&s.world.pveLastClearDay[id]>=day;
function knownOldStarts(s,day){const ids=new Set(Object.entries(s.world?.pveLastClearDay||{}).filter(([id,d])=>nodeId(id)&&d===day&&s.world?.pveWins?.[id]).map(([id])=>id));for(const q of active(s))if(nodeId(q.nodeId)&&Math.floor(q.startAt/DAY)===day)ids.add(q.nodeId);return Math.min(12,ids.size);}
function dayRecord(s,at=s.lastTickAt){const d=dayOf(s,at),r=record(s);if(r?.day===d)return r;return {version:1,day:d,ordinary:r?0:knownOldStarts(s,d),grants:[],config:r?.config||{}};}
export function farmBudget(s,at=s.lastTickAt){const r=dayRecord(s,at);return {day:r.day,ordinary:Math.max(0,12-r.ordinary),extra:r.grants.reduce((a,g)=>a+g.remaining,0),resetsUsed:r.grants.length,resets:3-r.grants.length};}
export function farmAdmission(s,id,at=s.lastTickAt){
 if(!nodeId(id))return {kind:'other',reason:''};const r=dayRecord(s,at);
 if(cleared(s,id,r.day)){const g=r.grants.find(x=>x.remaining>0&&x.nodes.includes(id));return g?{kind:'reset',grant:g.id,day:r.day,reason:''}:{kind:'blocked',reason:'Tầng đã vượt hôm nay · cần Khóa Thời Gian'};}
 return r.ordinary<12?{kind:'ordinary',day:r.day,reason:''}:{kind:'blocked',reason:'Hết 12 lượt Tiên Sơn hôm nay'};
}
export function farmResetQuote(s,ids,at=s.lastTickAt){const r=dayRecord(s,at);if(r.grants.length>=3)return {nodes:[],remaining:0,reason:'Hết 3 lần reset hôm nay'};const nodes=[...new Set(ids)].filter(id=>nodeId(id)&&cleared(s,id,r.day)&&!inFlight(s,id)&&!r.grants.some(g=>g.remaining>0&&g.nodes.includes(id)));return {nodes,remaining:Math.min(4,nodes.length),reason:nodes.length?'':'Không có tầng đủ điều kiện làm mới'};}
function writable(s,at){const r=dayRecord(s,at);s.d08Runtime??={};s.d08Runtime.amdR2=r;return r;}
export function farmGrantReset(s,ids,at){const q=farmResetQuote(s,ids,at);if(q.reason)throw Error(q.reason+' · Khóa Thời Gian chưa bị tiêu hao');const r=writable(s,at);r.grants.push({id:r.grants.length+1,remaining:q.remaining,nodes:q.nodes});return q;}
export function farmDebitStart(s,q,at){const a=farmAdmission(s,q.nodeId,at);if(a.reason)throw Error(a.reason);if(a.kind==='other')return;const r=writable(s,at);if(a.kind==='ordinary')r.ordinary++;else r.grants.find(g=>g.id===a.grant).remaining--;q.amdFarm={day:r.day,grant:a.grant||0};}
export function farmSettleWin(s,q,at){if(!q?.amdFarm?.grant||q.amdFarm.day!==dayOf(s,at))return;const r=writable(s,at),g=r.grants.find(x=>x.id===q.amdFarm.grant);if(g)g.nodes=g.nodes.filter(id=>id!==q.nodeId);}
export function farmResetSource(q,at){return !!q?.amdFarm?.grant&&q.amdFarm.day===Math.floor(at/DAY);}
const percent=(x,fallback)=>x!=null&&Number.isFinite(Number(x))?Math.max(0,Math.min(100,Math.floor(Number(x)))):fallback;
export function farmConfig(s,scope){return record(s)?.config?.[scope]||{};}
function cleanConfig(s,scope,x={}){x=x&&typeof x==='object'?x:{};const known=new Set((s.heroes||[]).map(h=>h.id)),ids=[...new Set(Array.isArray(x.ids)?x.ids.filter(id=>known.has(id)):[])].slice(0,100);
 if(scope==='tower')return {ids,hero:known.has(x.hero)?x.hero:'assigned',mode:x.mode==='climb'?'climb':'repeat',floor:Math.max(1,integer(Number(x.floor),9999)),rotate:x.rotate!==false,hp:percent(x.hp,50),mp:percent(x.mp,30)};
 const squads={};for(const id of ids){const a=x.squads?.[id];if(a&&typeof a.unit==='string'&&/^troop-[\w-]+$/.test(a.unit)&&Number.isSafeInteger(a.count)&&a.count>0)squads[id]={unit:a.unit,count:Math.min(a.count,9999999)};}
 return {ids,sourceId:integer(Number(x.sourceId),1000000),mode:['smart','loot','next','repeat'].includes(x.mode)?x.mode:'smart',teamSize:Math.max(1,integer(Number(x.teamSize),6)),hp:percent(x.hp,80),mp:percent(x.mp,60),resetBudget:integer(Number(x.resetBudget),3),foodReserve:percent(x.foodReserve,20),replenish:x.replenish===true,squads};}
export function farmSaveConfig(s,scope,config,at){if(!['mountain','tower'].includes(scope))throw Error('Cấu hình auto không hợp lệ');const r=writable(s,at);r.config={...r.config,[scope]:cleanConfig(s,scope,config)};return s;}
export function normalizeFarm(s){s.d08Runtime??={};const old=record(s);if(old){
 if(old.version!==1||!Number.isSafeInteger(old.day)||old.day<0||!Number.isSafeInteger(old.ordinary)||old.ordinary<0||old.ordinary>12||!Array.isArray(old.grants)||old.grants.length>3||old.grants.some((g,i)=>g.id!==i+1||!Number.isSafeInteger(g.remaining)||g.remaining<0||g.remaining>4||!Array.isArray(g.nodes)||g.nodes.length>30||g.nodes.some(id=>!nodeId(id))||new Set(g.nodes).size!==g.nodes.length||new Set(g.nodes.map(id=>id.split(':')[1])).size>1))throw Error('AMD-R2_INVALID_LEDGER');
 const pending=old.grants.filter(g=>g.remaining>0).flatMap(g=>g.nodes);if(new Set(pending).size!==pending.length)throw Error('AMD-R2_DUPLICATE_RESET');old.config={mountain:cleanConfig(s,'mountain',old.config?.mountain),tower:cleanConfig(s,'tower',old.config?.tower)};
 }else s.d08Runtime.amdR2=dayRecord(s);return s;}
