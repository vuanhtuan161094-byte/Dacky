import {g03Target} from './g03-ledger.js';
import {sourceMarchSlow} from './combat/strategic-v6.js';
// G02 source identity is verified; strategic and economic rules are local gameplay design.
// No direct Combat Engine changes. All armies, training and expeditions are saved.
import {WORLD_NODES,TROOPS} from './catalog.js';
import {d08Troop,d08Level} from './d08-runtime.js';
import {satelliteProduction,satelliteCapacity,capitalPopulationCapacity,satelliteView} from './d05-runtime.js';
import {d06Route} from './d06-world.js';
import {tickTreatment} from './d06-treatment.js';
export const G02_SOURCE=Object.freeze([{"id":"250002","name":"Tây Kì","faction":"Tiên tộc","wall":25,"official":25,"x":264,"y":252,"role":"immortal","capital":true},{"id":"250021","name":"Bạc Cô Huyền","faction":"Tiên tộc","wall":25,"official":25,"x":115,"y":81,"role":"immortal","capital":false},{"id":"250035","name":"Bác Đô Huyền","faction":"Yêu tộc","wall":30,"official":30,"x":151,"y":27,"role":"industry","capital":false},{"id":"250061","name":"Bạc Thủy Huyền","faction":"Yêu tộc","wall":30,"official":30,"x":11,"y":494,"role":"industry","capital":false},{"id":"250015","name":"Bạch Thạch Huyền","faction":"Yêu tộc","wall":30,"official":30,"x":439,"y":27,"role":"trade","capital":false},{"id":"250013","name":"Bàn Khê Huyền","faction":"Tiên tộc","wall":25,"official":25,"x":342,"y":316,"role":"immortal","capital":false},{"id":"250065","name":"Càn Nguyên Huyền","faction":"Man tộc","wall":25,"official":25,"x":68,"y":248,"role":"defense","capital":false},{"id":"250008","name":"Càn Nguyên Sơn Huyền","faction":"Man tộc","wall":25,"official":25,"x":328,"y":400,"role":"industry","capital":false},{"id":"250064","name":"Canh Huyền","faction":"Man tộc","wall":25,"official":25,"x":286,"y":411,"role":"defense","capital":false},{"id":"250026","name":"Chấn Trạch Huyền","faction":"Tiên tộc","wall":25,"official":25,"x":216,"y":76,"role":"industry","capital":false},{"id":"250074","name":"Cổ Cương Huyền","faction":"Tiên tộc","wall":25,"official":25,"x":114,"y":380,"role":"military","capital":false},{"id":"250023","name":"Cố Huyền","faction":"Tiên tộc","wall":25,"official":25,"x":92,"y":402,"role":"agriculture","capital":false},{"id":"250073","name":"Cô Trúc","faction":"Tiên tộc","wall":25,"official":25,"x":385,"y":80,"role":"military","capital":false},{"id":"250049","name":"Công Phương Huyền","faction":"Tiên tộc","wall":25,"official":25,"x":347,"y":231,"role":"immortal","capital":false},{"id":"250072","name":"Cự Kiều","faction":"Yêu tộc","wall":30,"official":30,"x":173,"y":166,"role":"agriculture","capital":false},{"id":"250010","name":"Cửu Long Huyền","faction":"Man tộc","wall":25,"official":25,"x":312,"y":437,"role":"agriculture","capital":false},{"id":"250046","name":"Dịch Mã Huyền","faction":"Tiên tộc","wall":25,"official":25,"x":428,"y":217,"role":"military","capital":false},{"id":"250054","name":"Dịch Tự Huyền","faction":"Man tộc","wall":25,"official":25,"x":290,"y":353,"role":"defense","capital":false},{"id":"250024","name":"Dũ Lí Huyền","faction":"Man tộc","wall":25,"official":25,"x":401,"y":351,"role":"immortal","capital":false},{"id":"250004","name":"Đại Tông Huyền","faction":"Tiên tộc","wall":25,"official":25,"x":335,"y":328,"role":"industry","capital":false},{"id":"250069","name":"Đồ Huyền","faction":"Man tộc","wall":25,"official":25,"x":452,"y":155,"role":"trade","capital":false},{"id":"250032","name":"Đông Hải Trấn","faction":"Yêu tộc","wall":30,"official":30,"x":67,"y":151,"role":"immortal","capital":false},{"id":"250011","name":"Giai Đông Huyền","faction":"Tiên tộc","wall":25,"official":25,"x":328,"y":293,"role":"trade","capital":false},{"id":"250057","name":"Giang Dương Huyền","faction":"Yêu tộc","wall":30,"official":30,"x":453,"y":123,"role":"agriculture","capital":false},{"id":"250007","name":"Hà Khôi Huyền","faction":"Yêu tộc","wall":30,"official":30,"x":390,"y":273,"role":"defense","capital":false},{"id":"250045","name":"Hà Khôi Huyền","faction":"Tiên tộc","wall":25,"official":25,"x":31,"y":198,"role":"defense","capital":false},{"id":"250056","name":"Hà Phương Huyền","faction":"Man tộc","wall":25,"official":25,"x":343,"y":495,"role":"trade","capital":false},{"id":"250027","name":"Hàm Trì Huyền","faction":"Yêu tộc","wall":30,"official":30,"x":289,"y":110,"role":"industry","capital":false},{"id":"250017","name":"Hoa Cái Huyền","faction":"Man tộc","wall":25,"official":25,"x":258,"y":356,"role":"defense","capital":false},{"id":"250053","name":"Hoa Lai Huyền","faction":"Yêu tộc","wall":30,"official":30,"x":495,"y":304,"role":"immortal","capital":false},{"id":"250059","name":"Hoài Dịch Huyền","faction":"Yêu tộc","wall":30,"official":30,"x":177,"y":445,"role":"industry","capital":false},{"id":"250058","name":"Hoài Phương Huyền","faction":"Yêu tộc","wall":30,"official":30,"x":388,"y":309,"role":"agriculture","capital":false},{"id":"250055","name":"Hoài Thụy Huyền","faction":"Man tộc","wall":25,"official":25,"x":431,"y":133,"role":"defense","capital":false},{"id":"250036","name":"Hồng Đức Huyền","faction":"Yêu tộc","wall":30,"official":30,"x":398,"y":414,"role":"defense","capital":false},{"id":"250014","name":"Huyền Đô Huyền","faction":"Yêu tộc","wall":30,"official":30,"x":92,"y":449,"role":"immortal","capital":false},{"id":"250063","name":"Khương Phương","faction":"Man tộc","wall":25,"official":25,"x":185,"y":464,"role":"agriculture","capital":false},{"id":"250019","name":"Kim Kê Lĩnh","faction":"Man tộc","wall":25,"official":25,"x":473,"y":18,"role":"industry","capital":false},{"id":"250044","name":"Kim Phủ Huyền","faction":"Tiên tộc","wall":25,"official":25,"x":72,"y":339,"role":"agriculture","capital":false},{"id":"250068","name":"Lễ Huyền","faction":"Yêu tộc","wall":30,"official":30,"x":422,"y":379,"role":"agriculture","capital":false},{"id":"250025","name":"Lê Thành","faction":"Yêu tộc","wall":30,"official":30,"x":475,"y":66,"role":"military","capital":false},{"id":"250030","name":"Lịch Thành","faction":"Man tộc","wall":25,"official":25,"x":342,"y":342,"role":"agriculture","capital":false},{"id":"250066","name":"Liêm Vân Huyền","faction":"Man tộc","wall":25,"official":25,"x":400,"y":427,"role":"trade","capital":false},{"id":"250031","name":"Lô Thành","faction":"Yêu tộc","wall":30,"official":30,"x":296,"y":199,"role":"industry","capital":false},{"id":"250051","name":"Lục Hợp Huyền","faction":"Tiên tộc","wall":25,"official":25,"x":427,"y":420,"role":"immortal","capital":false},{"id":"250028","name":"Mật Huyền","faction":"Yêu tộc","wall":30,"official":30,"x":415,"y":124,"role":"defense","capital":false},{"id":"250034","name":"Ngô Duẫn Huyền","faction":"Yêu tộc","wall":30,"official":30,"x":440,"y":332,"role":"agriculture","capital":false},{"id":"250037","name":"Ngô Hưng Phong","faction":"Yêu tộc","wall":30,"official":30,"x":426,"y":405,"role":"industry","capital":false},{"id":"250041","name":"Ngũ Cốc Huyền","faction":"Man tộc","wall":25,"official":25,"x":180,"y":488,"role":"military","capital":false},{"id":"250048","name":"Ngũ Cương Trấn","faction":"Tiên tộc","wall":25,"official":25,"x":347,"y":187,"role":"immortal","capital":false},{"id":"250009","name":"Ngũ Long Huyền","faction":"Man tộc","wall":25,"official":25,"x":79,"y":17,"role":"industry","capital":false},{"id":"250060","name":"Nguyên Giang Huyền","faction":"Yêu tộc","wall":30,"official":30,"x":73,"y":351,"role":"agriculture","capital":false},{"id":"250022","name":"Phong Huyền","faction":"Tiên tộc","wall":25,"official":25,"x":11,"y":293,"role":"agriculture","capital":false},{"id":"250016","name":"Phong Vân Huyền","faction":"Yêu tộc","wall":30,"official":30,"x":150,"y":465,"role":"agriculture","capital":false},{"id":"250006","name":"Phổ Hóa Huyền","faction":"Tiên tộc","wall":25,"official":25,"x":351,"y":162,"role":"industry","capital":false},{"id":"250067","name":"Phùng Huyền","faction":"Yêu tộc","wall":30,"official":30,"x":270,"y":111,"role":"defense","capital":false},{"id":"250042","name":"Quỷ Công Huyền","faction":"Man tộc","wall":25,"official":25,"x":58,"y":118,"role":"industry","capital":false},{"id":"250071","name":"Sa Khâu","faction":"Man tộc","wall":25,"official":25,"x":134,"y":67,"role":"immortal","capital":false},{"id":"250070","name":"Tất Vân Huyền","faction":"Yêu tộc","wall":30,"official":30,"x":164,"y":421,"role":"immortal","capital":false},{"id":"250043","name":"Thanh Nguyên Huyền","faction":"Man tộc","wall":25,"official":25,"x":194,"y":11,"role":"agriculture","capital":false},{"id":"250012","name":"Thanh Phong Huyền","faction":"Tiên tộc","wall":25,"official":25,"x":469,"y":440,"role":"industry","capital":false},{"id":"250050","name":"Thành Phương Huyền","faction":"Tiên tộc","wall":25,"official":25,"x":140,"y":101,"role":"agriculture","capital":false},{"id":"250038","name":"Thiên Canh Huyền","faction":"Tiên tộc","wall":25,"official":25,"x":244,"y":17,"role":"military","capital":false},{"id":"250075","name":"Thiên Diêu Huyền","faction":"Tiên tộc","wall":25,"official":25,"x":304,"y":352,"role":"military","capital":false},{"id":"250039","name":"Thiên Đức Huyền","faction":"Tiên tộc","wall":25,"official":25,"x":276,"y":423,"role":"defense","capital":false},{"id":"250040","name":"Thiên Hỉ Huyền","faction":"Man tộc","wall":25,"official":25,"x":85,"y":297,"role":"trade","capital":false},{"id":"250047","name":"Thiên La Huyền","faction":"Tiên tộc","wall":25,"official":25,"x":252,"y":32,"role":"agriculture","capital":false},{"id":"250052","name":"Thiên Phong Huyền","faction":"Tiên tộc","wall":25,"official":25,"x":229,"y":324,"role":"military","capital":false},{"id":"250020","name":"Thủ Dương Sơn","faction":"Man tộc","wall":25,"official":25,"x":220,"y":252,"role":"defense","capital":false},{"id":"250018","name":"Thúy Bình Sơn Huyền","faction":"Man tộc","wall":25,"official":25,"x":305,"y":14,"role":"trade","capital":false},{"id":"250033","name":"Tuyệt Long Lĩnh","faction":"Man tộc","wall":25,"official":25,"x":340,"y":446,"role":"agriculture","capital":false},{"id":"250062","name":"Úc Huyền","faction":"Man tộc","wall":25,"official":25,"x":270,"y":255,"role":"agriculture","capital":false},{"id":"250029","name":"Ứng Huyền","faction":"Yêu tộc","wall":30,"official":30,"x":35,"y":410,"role":"immortal","capital":false},{"id":"250005","name":"Yểm Huyền","faction":"Tiên tộc","wall":25,"official":25,"x":455,"y":221,"role":"trade","capital":false}]);
export const G02_POLICY=Object.freeze({
 'Tiên tộc':{keep:.70,advantage:1.50,foodHours:72},
 'Yêu tộc':{keep:.50,advantage:1.15,foodHours:48},
 'Man tộc':{keep:.65,advantage:1.30,foodHours:72}
});
export const G02_MAX_MARCHES=2,G02_MAX_OFFLINE_CYCLES=4;
const H=3600000,STEP=6*H,DAY=24*H,keys=['food','timber','stone','iron','gold','jade'];
const defs=new Map(G02_SOURCE.map(x=>[x.id,x]));
const troops=new Map(TROOPS.map(x=>[x.id,x]));
const unit=id=>d08Troop(troops.get(id)?.mobileSourceId);
const finite=n=>Number.isFinite(n)&&n>=0;
const count=n=>Number.isSafeInteger(n)&&n>0?n:0;
const clean=o=>Object.fromEntries(Object.entries(o||{}).filter(([id,n])=>troops.has(id)&&count(n)));
const sum=o=>Object.values(o||{}).reduce((a,b)=>a+b,0);
const merge=(a,b)=>{for(const [id,n] of Object.entries(b||{}))if(n>0)a[id]=(a[id]||0)+n;return a;};
const take=(a,b)=>{for(const [id,n] of Object.entries(b))if(!count(n)||(a[id]||0)<n)throw Error('G02_FORCE_MISMATCH');for(const [id,n] of Object.entries(b)){a[id]-=n;if(!a[id])delete a[id];}};
const aggregate=rows=>rows.reduce((o,r)=>(o[r.unitId]=(o[r.unitId]||0)+r.count,o),{});
const byNode=new Map(WORLD_NODES.filter(n=>n.mobileCityId&&defs.has(String(n.mobileCityId))).map(n=>[n.id,n]));
if(byNode.size!==73||new Set([...byNode.values()].map(n=>String(n.mobileCityId))).size!==73||[...byNode.values()].some(n=>n.mobileFaction!==defs.get(String(n.mobileCityId)).faction))throw Error('G02_SOURCE_JOIN');
const tech={}; // No assumed player research, rare material or source progression unlocks.
const neutral={technologies:tech,heroes:[],queues:{},gameplay:{},d08Runtime:{}};
const ledger=s=>s?.world?.g02;
const rowOf=(s,id)=>ledger(s)?.cities?.[id];
const meta=id=>{const n=byNode.get(id);return n&&defs.get(String(n.mobileCityId));};
const strength=o=>Object.entries(o||{}).reduce((v,[id,n])=>v+n*Math.max(1,(troops.get(id)?.attack||0)+(troops.get(id)?.defense||0)*.85),0);
const upkeep=o=>Object.entries(o||{}).reduce((v,[id,n])=>v+n*(unit(id)?.stats?.['Lương']||0)*.25/24,0);
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const playerOwns=(s,id)=>s.world.captures?.includes(id)===true;
const locked=(s,id)=>g03Target(s,id)||s.world.territoryThreat?.nodeId===id;
const log=(s,event)=>{const g=ledger(s);g.log.unshift(event);g.log=g.log.slice(0,80);};
export function g02Owner(s,id){const c=rowOf(s,id);return c?(playerOwns(s,id)?'self':c.faction):null;}
export function g02Counts(s){const out={'Tiên tộc':0,'Yêu tộc':0,'Man tộc':0,self:0};for(const id of Object.keys(ledger(s)?.cities||{})){const owner=g02Owner(s,id);out[owner]++;}return out;}
const activeNpc=(s,id)=>!!rowOf(s,id)&&!playerOwns(s,id);
function initialCity(n,s,at){
 const m=meta(n.id),level=Math.max(1,Math.min(30,Math.floor(m.official||m.wall||1)));
 const buildings=Object.fromEntries(['housing','farm','grove','mine','foundryfield','market','government','granary','storehouse','barracks','training','wall'].map(k=>[k,Math.max(1,Math.min(30,k==='wall'?m.wall:level))]));
 const c={id:n.id,sourceId:m.id,faction:m.faction,level,buildings,plots:{},role:{id:m.role,at},population:0,morale:82,taxRate:20,laborRate:100,resources:{},army:clean(aggregate(n.enemy.formation)),wounded:{},training:null,version:0};
 c.population=Math.floor(capitalPopulationCapacity(satelliteView(c,neutral)));
 for(const k of keys)c.resources[k]=k==='jade'?0:Math.floor(satelliteCapacity(c,k,neutral));
 c.cap=sum(c.army);if(playerOwns(s,n.id))c.army={};
 // A previously persisted strategic troop loss must not be regenerated on migration.
 const prev=s.gameplay?.strategic?.npc?.[n.id]?.troops;
 if(prev&&!playerOwns(s,n.id))for(const id of Object.keys(c.army)){c.army[id]=Math.min(c.army[id],count(prev[id]));if(!c.army[id])delete c.army[id];}
 return c;
}
export function normalizeG02(s,at){
 if(!s.world.g02){
  const start=Math.max(0,Number(s.lastTickAt)||at),cities=Object.fromEntries([...byNode].map(([id,n])=>[id,initialCity(n,s,start)]));
  s.world.g02={version:1,cities,orders:[],nextAt:start+STEP,serial:0,lastWarningAt:null,log:[],initial:Object.values(cities).reduce((v,c)=>v+sum(c.army),0),trained:0,dead:0,surrendered:0};
  // Retire the old regenerated site pools. Old in-flight warnings were never sourced
  // from these 73 cities, so they cannot be credited to a new faction.
  if(s.world.territoryThreat&&!s.world.territoryThreat.g02Origin)s.world.territoryThreat=null;
 }
 const g=ledger(s);
 if(g.version!==1||Object.keys(g.cities||{}).length!==73||[...byNode.keys()].some(id=>!g.cities[id]||g.cities[id].sourceId!==meta(id).id||!G02_POLICY[g.cities[id].faction]))throw Error('G02_INVALID_SAVE_REGISTRY');
 if(!Array.isArray(g.orders)||g.orders.length>6||!finite(g.nextAt)||!Array.isArray(g.log)||Object.keys(G02_POLICY).some(f=>activeMarches(s,f)>G02_MAX_MARCHES))throw Error('G02_INVALID_SAVE_CLOCK');
 g.lastWarningAt=finite(g.lastWarningAt)?g.lastWarningAt:null;
 // Current player ownership is defined exclusively by existing D06 captures.
 for(const [id,c] of Object.entries(g.cities)){
  if(!c.army||!c.wounded||!c.resources||!finite(c.population)||keys.some(k=>!finite(c.resources[k]))||Object.entries(c.army).some(([id,n])=>!troops.has(id)||!count(n))||Object.entries(c.wounded).some(([id,n])=>!troops.has(id)||!count(n)))throw Error('G02_INVALID_SAVE_CITY');
  if(playerOwns(s,id)&&(sum(c.army)||sum(c.wounded)||c.training))g02PlayerCapture(s,id,at);
 }
 syncG02Strategic(s);
 return g;
}
export function syncG02Strategic(s){
 for(const [id,npc] of Object.entries(s.gameplay?.strategic?.npc||{}))if(activeNpc(s,id))npc.troops={...rowOf(s,id).army};
}
export function g02BeforeSpell(s,id){const c=rowOf(s,id);if(c&&activeNpc(s,id)){const g=s.gameplay.strategic;g.npc??={};g.npc[id]??={morale:80,loyalty:100,effects:[]};g.npc[id].troops={...c.army};}}
export function g02AfterSpell(s,id,at){
 const c=rowOf(s,id),n=s.gameplay?.strategic?.npc?.[id]?.troops;if(!c||!n||!activeNpc(s,id))return;
 const loss={};for(const [k,v] of Object.entries(c.army)){const left=Math.min(v,count(n[k]));if(v>left)loss[k]=v-left;}
 take(c.army,loss);ledger(s).dead+=sum(loss);if(sum(loss))log(s,{at,type:'SPELL_LOSS',city:id,dead:sum(loss)});syncG02Strategic(s);
}
export function g02Site(s,node){
 const c=rowOf(s,node?.id);if(!c||!activeNpc(s,node.id))return node;
 const remaining={...c.army},formation=[];
 // Preserve actual Mobile commander grouping for surviving source unit IDs.
 for(const old of node.enemy.formation||[]){
  const original=(node.enemy.formation||[]).filter(x=>x.unitId===old.unitId).reduce((n,x)=>n+x.count,0);
  const qty=Math.min(remaining[old.unitId]||0,Math.floor((c.army[old.unitId]||0)*old.count/Math.max(1,original)));
  if(qty){formation.push({...old,count:qty});remaining[old.unitId]-=qty;}
 }
 for(const [unitId,n] of Object.entries(remaining))if(n>0)formation.push({unitId,count:n,commander:node.enemy.commander});
 const loot=Object.fromEntries(Object.entries(node.loot||{}).map(([k,v])=>[k,Math.max(0,Math.min(v,Math.floor(c.resources[k]||0)))]));
 return {...node,factionOwner:c.faction,power:strength(c.army),loot,enemy:{...node.enemy,formation}};
}
export const g02Empty=(s,id)=>activeNpc(s,id)&&sum(rowOf(s,id).army)===0;
export function g02RaidStock(s,id){const c=activeNpc(s,id)&&rowOf(s,id);return c?Math.floor(c.resources.gold):null;}
function refuge(s,id,faction){return Object.values(ledger(s).cities).filter(c=>c.id!==id&&activeNpc(s,c.id)&&c.faction===faction&&!locked(s,c.id)).sort((a,b)=>dist(meta(id),meta(a.id))-dist(meta(id),meta(b.id))||a.id.localeCompare(b.id))[0];}
function withdraw(s,id,faction,army,wounded){const dest=refuge(s,id,faction);if(dest){merge(dest.army,army);merge(dest.wounded,wounded);}else ledger(s).surrendered+=sum(army)+sum(wounded);}
function changeFaction(s,id,faction,army,at){const c=rowOf(s,id);if(!c)return false;withdraw(s,id,c.faction,c.army,c.wounded);c.army={...army};c.wounded={};c.training=null;delete c.treatment;c.faction=faction;c.version++;log(s,{at,type:'OWNERSHIP',city:id,faction});syncG02Strategic(s);return true;}
export function g02PlayerCapture(s,id,at){
 const c=rowOf(s,id);if(!c)return;
 withdraw(s,id,c.faction,c.army,c.wounded);c.army={};c.wounded={};c.training=null;delete c.treatment;c.version++;log(s,{at,type:'OWNERSHIP',city:id,faction:'self'});
}
function casualty(s,force,settlement){
 const out={remaining:{},wounded:{},dead:{}};
 for(const [id,n] of Object.entries(force)){
  for(const k of ['remaining','wounded','dead']){const v=settlement?.[k]?.[id]||0;if(!Number.isSafeInteger(v)||v<0)throw Error('G02_INVALID_CASUALTY');if(v)out[k][id]=v;}
  if((out.remaining[id]||0)+(out.wounded[id]||0)+(out.dead[id]||0)!==n)throw Error('G02_CASUALTY_MISMATCH');
 }
 ledger(s).dead+=sum(out.dead);return out;
}
export function g02PlayerBattle(s,q,battle,loot,at){
 const c=rowOf(s,q.nodeId);if(!c||!activeNpc(s,q.nodeId))return;
 const settled=casualty(s,c.army,battle.settlement[1]);c.army=settled.remaining;merge(c.wounded,settled.wounded);
 for(const [k,v] of Object.entries(loot||{})){if(!finite(v)||v>(c.resources[k]||0)+1e-6)throw Error('G02_LOOT_STOCK_MISMATCH');c.resources[k]=Math.max(0,c.resources[k]-v);}
 log(s,{at,type:'PLAYER_BATTLE',city:c.id,faction:c.faction,dead:sum(settled.dead),wounded:sum(settled.wounded),victory:battle.victory});syncG02Strategic(s);
}
function eligibleUnit(c,id,s){
 const r=unit(id),req=r?.requirements;if(!r||!req||req.rare||!r.baseSeconds||!r.population)return false;
 const levels={...c.buildings,citadel:c.level};
 if((req.buildings||[]).some(x=>(levels[x.id]||0)<x.need)||(req.tech||[]).some(x=>(tech[x.id]||0)<x.need))return false;
 if(req.faction&&!Object.values(ledger(s).cities).some(a=>activeNpc(s,a.id)&&a.faction===c.faction&&req.faction.ownedAnyNamedCityIds.includes(a.sourceId)))return false;
 return true;
}
function completeTraining(s,c,at){
 if(!c.training||c.training.finishAt>at)return;
 const j=c.training;c.training=null;merge(c.army,{[j.id]:j.count});ledger(s).trained+=j.count;log(s,{at:j.finishAt,type:'TRAINED',city:c.id,count:j.count});
}
function treatCity(s,c,at){
 if(!sum(c.wounded))return;
 // Use the same D06 paid treatment capacity, productivity, costs and overflow deadlines.
 // NPC clinic level follows the local initial city-development level; a captured clinic's
 // paid treatment is interrupted on transfer, its unhealed men remain wounded.
 const view={levels:{clinic:c.level},cityPlots:{},army:c.army,wounded:c.wounded,resources:c.resources,d08Runtime:{treatment:c.treatment??{serial:0,batches:[],dead:0,recovered:0}}};
 const old=view.d08Runtime.treatment,beforeDead=old.dead||0,beforeRecovered=old.recovered||0;
 tickTreatment(view,TROOPS,at,{maxCount:500});c.treatment=view.d08Runtime.treatment;
 const dead=c.treatment.dead-beforeDead,recovered=c.treatment.recovered-beforeRecovered;
 ledger(s).dead+=dead;if(dead||recovered)log(s,{at,type:'TREATMENT',city:c.id,dead,recovered});
}
function economy(s,c,at){
 const rates=satelliteProduction(c,neutral),cost=upkeep(c.army)+.25*upkeep(c.wounded);
 for(const k of keys)c.resources[k]=Math.max(0,Math.min(satelliteCapacity(c,k,neutral),c.resources[k]+(rates[k]-(k==='food'?cost:0))*6));
 const cap=capitalPopulationCapacity(satelliteView(c,neutral)),growth=(1+c.population*.002+(d08Level('building','housing',c.buildings.housing)?.effects?.growthPerHour||0))*(.6+.4*c.morale/100)*Math.max(0,1-c.population/Math.max(1,cap));
 c.population=Math.min(cap,c.population+6*growth);
 treatCity(s,c,at);
 if(c.training||sum(c.army)>=c.cap||locked(s,c.id))return;
 const candidates=[...new Set([...Object.keys(c.army),...Object.keys(c.wounded),...Object.keys(aggregate(byNode.get(c.id).enemy.formation)),...TROOPS.map(t=>t.id)])].filter(id=>eligibleUnit(c,id,s));
 for(const id of candidates){
  const r=unit(id),limit=Math.min(500,c.cap-sum(c.army),Math.floor(c.population/r.population),...Object.entries(r.cost||{}).filter(([,v])=>v>0).map(([k,v])=>Math.floor(Math.max(0,(c.resources[k]||0)-(k==='food'?upkeep(c.army)*G02_POLICY[c.faction].foodHours:0))/v)));
  const n=Math.floor(limit);if(n<1)continue;
  const cost=Object.fromEntries(Object.entries(r.cost||{}).map(([k,v])=>[k,v*n])),populationCost=r.population*n;
  const beforeStock={...c.resources},beforePopulation=c.population;
  for(const [k,v] of Object.entries(cost))c.resources[k]-=v;
  c.population-=populationCost;
  c.training={id,count:n,cost,populationCost,startAt:at,finishAt:at+Math.max(4000,Math.ceil(r.baseSeconds*n*1000/(1+(d08Level('building','barracks',c.buildings.barracks)?.effects?.trainingSpeedPct||0)/100)))};
  log(s,{at,type:'TRAINING_ORDER',city:c.id,unit:id,count:n,cost,populationCost,beforeStock,afterStock:{...c.resources},beforePopulation,afterPopulation:c.population,finishAt:c.training.finishAt});
  break;
 }
}
export function quoteG02Reserve(s,c,target,epoch,at){
 const p=G02_POLICY[c.faction],force=Object.fromEntries(Object.entries(c.army).map(([id,n])=>[id,Math.floor(n*(1-p.keep))]).filter(([,n])=>n>0));
 if(!sum(force)||sum(c.army)-sum(force)<Math.ceil(c.cap*p.keep))return null;
 if(c.resources.food<upkeep(c.army)*p.foodHours)return null;
 const a=meta(c.id),b=target,route=d06Route({col:a.x,row:a.y},{col:b.x,row:b.y},epoch);
 if(!route)return null;
 const speed=Math.min(...Object.keys(force).map(id=>unit(id)?.stats?.['Tốc']||0));if(speed<=0)return null;
 const duration=Math.max(30*60000,Math.ceil(route.weightedEdges*60*100/(speed*(1-sourceMarchSlow(s,c.id,at))))*1000),food=Math.ceil(upkeep(force)*2*duration/H);
 if(c.resources.food<food+upkeep(c.army)*p.foodHours)return null;
 return {force,food,duration,route:{weightedEdges:route.weightedEdges}};
}
function activeMarches(s,f){return ledger(s).orders.filter(q=>q.faction===f).length+(s.world.territoryThreat?.g02Faction===f&&s.world.territoryThreat.g02Origin?1:0);}
function busyFaction(s,f){return activeMarches(s,f)>=G02_MAX_MARCHES;}
function debitOrder(c,o){take(c.army,o.force);c.resources.food-=o.food;}
function settleOrder(s,q,resolve){
 const c=rowOf(s,q.target),origin=rowOf(s,q.origin),at=q.finishAt;
 if(!c||!activeNpc(s,q.target)||c.faction===q.faction||locked(s,q.target)){withdraw(s,q.target,q.faction,q.force,{});log(s,{at,type:'WITHDRAW',city:q.target,faction:q.faction});return;}
 const defense={...c.army};
 const battle=sum(defense)?resolve({sent:defense,enemy:Object.entries(q.force).map(([id,count])=>({id,count})),seed:q.seed,battleId:q.id}):null;
 const a=battle?casualty(s,q.force,battle.settlement[1]):{remaining:q.force,wounded:{},dead:{}};
 const d=battle?casualty(s,defense,battle.settlement[0]):{remaining:{},wounded:{},dead:{}};
 c.army=d.remaining;merge(c.wounded,d.wounded);
 const won=(!battle||battle.winner===1)&&sum(a.remaining)>0;
 if(won){changeFaction(s,q.target,q.faction,a.remaining,at);merge(c.wounded,a.wounded);}
 else {if(origin&&activeNpc(s,q.origin)&&origin.faction===q.faction){merge(origin.army,a.remaining);merge(origin.wounded,a.wounded);}else withdraw(s,q.target,q.faction,a.remaining,a.wounded);}
 log(s,{at,type:'NPC_BATTLE',city:q.target,faction:q.faction,won,dead:sum(a.dead)+sum(d.dead),wounded:sum(a.wounded)+sum(d.wounded),id:q.id,combatBattleId:battle?.battleId??null,rounds:battle?.rounds?.length??0,defenderCount:sum(defense),attackerCount:sum(q.force)});
}
function settleDue(s,through,resolve){
 const g=ledger(s);
 for(;;){
  const training=Object.values(g.cities).filter(c=>activeNpc(s,c.id)&&!locked(s,c.id)&&c.training&&c.training.finishAt<=through);
  const orders=g.orders.filter(q=>q.finishAt<=through);
  const at=Math.min(Infinity,...training.map(c=>c.training.finishAt),...orders.map(q=>q.finishAt));
  if(!Number.isFinite(at))break;
  for(const c of training)completeTraining(s,c,at);
  for(const q of orders.filter(q=>q.finishAt<=at).sort((a,b)=>a.id.localeCompare(b.id))){settleOrder(s,q,resolve);g.orders=g.orders.filter(x=>x.id!==q.id);}
 }
}
function strategicCycle(s,at){
 const g=ledger(s);
 for(const c of Object.values(g.cities))if(activeNpc(s,c.id)&&!locked(s,c.id))economy(s,c,at);
 for(const [f,p] of Object.entries(G02_POLICY)){
  if(busyFaction(s,f))continue;
  const origins=Object.values(g.cities).filter(c=>activeNpc(s,c.id)&&c.faction===f&&!locked(s,c.id)).sort((a,b)=>strength(b.army)-strength(a.army)||a.id.localeCompare(b.id));
  let launched=false;
  for(const c of origins){
   const possible=Object.fromEntries(Object.entries(c.army).map(([id,n])=>[id,Math.floor(n*(1-p.keep))]).filter(([,n])=>n>0));
   if(!sum(possible)||sum(c.army)-sum(possible)<Math.ceil(c.cap*p.keep))continue;
   const targets=Object.values(g.cities).filter(t=>activeNpc(s,t.id)&&t.faction!==f&&!locked(s,t.id)&&!g.orders.some(q=>q.target===t.id)&&strength(possible)>=p.advantage*strength(t.army)).sort((a,b)=>dist(meta(c.id),meta(a.id))-dist(meta(c.id),meta(b.id))||a.id.localeCompare(b.id));
   for(const t of targets.slice(0,1)){
    const o=quoteG02Reserve(s,c,meta(t.id),s.world.territoryEpoch,at);if(!o)continue;
    debitOrder(c,o);g.orders.push({id:'g02:'+ (++g.serial),origin:c.id,target:t.id,faction:f,force:o.force,food:o.food,startAt:at,finishAt:at+o.duration,seed:(at^g.serial)>>>0,route:o.route});log(s,{at,type:'MARCH',city:t.id,faction:f,origin:c.id,count:sum(o.force),finishAt:at+o.duration});launched=true;break;
   }
   if(launched)break;
  }
 }

}
export function tickG02(s,at,resolve){
 const g=ledger(s);if(!g)return;
 // Keep the most recent four due strategic cycles only. Settle already-paid jobs
 // and in-transit orders at their recorded times; repeated advance/reload cannot
 // replay skipped production or issue a second decision at the same timestamp.
 const due=at<g.nextAt?0:1+Math.floor((at-g.nextAt)/STEP);
 if(due>G02_MAX_OFFLINE_CYCLES)g.nextAt+=(due-G02_MAX_OFFLINE_CYCLES)*STEP;
 for(let i=0;i<Math.min(due,G02_MAX_OFFLINE_CYCLES);i++){
  const cycle=g.nextAt;settleDue(s,cycle,resolve);strategicCycle(s,cycle);g.nextAt=cycle+STEP;
 }
 settleDue(s,at,resolve);
 syncG02Strategic(s);
}
export function reserveG02Threat(s,q,site,at){
 if(!ledger(s)||at-s.profile.createdAt<7*DAY)return [];
 if(q.g02Origin&&Array.isArray(q.force))return q.force;
 const g=ledger(s);if(g.lastWarningAt!==null&&at-g.lastWarningAt<DAY)return [];
 const target={x:site.mapCol,y:site.mapRow},defense=s.world.territory?.[site.id]?.garrison||{};
 const candidates=Object.values(ledger(s).cities).filter(c=>activeNpc(s,c.id)&&!locked(s,c.id)&&!busyFaction(s,c.faction)).sort((a,b)=>dist(meta(a.id),target)-dist(meta(b.id),target)||a.id.localeCompare(b.id));
 for(const c of candidates.slice(0,6)){
  const p=G02_POLICY[c.faction],force=Object.fromEntries(Object.entries(c.army).map(([id,n])=>[id,Math.floor(n*(1-p.keep))]).filter(([,n])=>n>0));if(strength(force)<p.advantage*strength(defense))continue;
  const o=quoteG02Reserve(s,c,target,s.world.territoryEpoch,at);if(!o)continue;
  debitOrder(c,o);q.g02Origin=c.id;q.g02Faction=c.faction;q.g02Food=o.food;g.lastWarningAt=at;q.finishAt=Math.max(q.finishAt,at+o.duration);q.force=Object.entries(o.force).map(([id,count])=>({id,count}));log(s,{at,type:'PLAYER_WARNING',city:site.id,faction:c.faction,origin:c.id,count:sum(o.force),finishAt:q.finishAt});syncG02Strategic(s);return q.force;
 }
 return [];
}
export function releaseG02Threat(s,q,settlement=null,captured=null){
 if(!q?.g02Origin||!Array.isArray(q.force)||!ledger(s))return;
 const force=Object.fromEntries(q.force.map(x=>[x.id,x.count])),c=rowOf(s,q.g02Origin),a=settlement?casualty(s,force,settlement):{remaining:force,wounded:{},dead:{}};
 if(captured&&rowOf(s,captured)&&sum(a.remaining)){changeFaction(s,captured,q.g02Faction,a.remaining,q.finishAt);merge(rowOf(s,captured).wounded,a.wounded);}
 else if(c&&activeNpc(s,c.id)&&c.faction===q.g02Faction){merge(c.army,a.remaining);merge(c.wounded,a.wounded);}
 else withdraw(s,q.g02Origin,q.g02Faction,a.remaining,a.wounded);
 delete q.force;delete q.g02Origin;syncG02Strategic(s);
}
export function g02Conservation(s){
 const g=ledger(s);let stationed=0,wounded=0;for(const c of Object.values(g.cities)){stationed+=sum(c.army);wounded+=sum(c.wounded);}
 const transit=g.orders.reduce((n,q)=>n+sum(q.force),0)+(s.world.territoryThreat?.g02Origin?s.world.territoryThreat.force.reduce((n,t)=>n+t.count,0):0);
 return {initial:g.initial,trained:g.trained,dead:g.dead,surrendered:g.surrendered,stationed,wounded,transit,balanced:g.initial+g.trained===g.dead+g.surrendered+stationed+wounded+transit};
}
