// Owner: one read-only live ledger; no duplicate timers, battle or resource mutations.
import {BUILDINGS,HEROES,TROOPS,TECHNOLOGIES,WORLD_NODES} from './catalog.js';
import {allConstructionQueues,allTrainingQueues,formatDuration} from './engine.js';
import {g03Orders,g03Slots} from './g03-ledger.js';
import {territorySite} from './territory-r5.js';
import {getPveEncounter} from './pve-campaign.js';
const esc=v=>String(v??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[ch]);
const fmt=v=>Math.floor(Number(v)||0).toLocaleString('vi-VN');
export const awaitingBattle=q=>!!q&&q.combatV13&&!!q.arrivedAt&&(q.combatMode==='manual'&&!q.phase||q.combatMode==='auto'&&['PREPARING','FIGHTING'].includes(q.phase));
export const awaitingGarrison=q=>q?.phase==='OCCUPYING'&&q.occupation?.status==='SELECT_GARRISON';
const name=(s,id)=>!id||id==='capital'?'Kinh đô '+s.profile.name:s.cities.find(c=>c.id===id)?.name||territorySite(id,s)?.name||getPveEncounter(id)?.name||WORLD_NODES.find(n=>n.id===id)?.name||(String(id).startsWith('army:')?'Đạo quân '+String(id).split('army-').at(-1):String(id));
const phase=q=>q.phase==='PREPARING'?'Chuẩn bị giao chiến':q.phase==='FIGHTING'?'Đang giao chiến':awaitingBattle(q)?'Đã đến · chờ lệnh':awaitingGarrison(q)?'Chờ chọn đồn trú':({MOVING:'Đang hành quân',RETURNING:'Hồi quân',REDEPLOYING:'Điều động liên thành',STRANDED:'Chờ đường về',OCCUPYING:'Chiếm đóng'})[q.phase]||'Đang hành quân';
const btn=(action,label,attrs='',primary=false,disabled=false)=>'<button type="button" class="button small '+(primary?'':'ghost')+'" data-action="'+action+'" '+attrs+(disabled?' disabled':'')+'>'+esc(label)+'</button>';
const timer=(q,now,end=q.finishAt)=>Number.isFinite(end)?'<b class="ops-time" data-queue-time="'+end+'">'+formatDuration(Math.max(0,end-now))+'</b>':'';
const train=s=>[...allTrainingQueues(s).map(q=>({q,city:'capital'})),...s.cities.filter(c=>!c.isCapital&&s.world.captures.includes(c.nodeId)).flatMap(c=>Object.values(c.trainingJobs||{}).map(q=>({q,city:c.id})))];
const convoys=s=>Object.values(s.d08Runtime?.convoys||{}).filter(q=>['MOVING','RETURNING','HELD','ENGAGED'].includes(q.status));
const moves=s=>Object.values(s.d08Runtime?.landMoves||{});
const rooms=s=>Object.values(s.d08Runtime?.heroProgressionR2?.rooms||{});
export function operationsCounts(s){
 const armies=g03Orders(s),building=allConstructionQueues(s).length,training=train(s).length,research=s.queues.research?1:0,cultivation=rooms(s).length,transport=convoys(s).length+moves(s).length,waiting=armies.filter(q=>awaitingBattle(q)||awaitingGarrison(q)).length;
 return {building,training,research,cultivation,transport,waiting,armies:armies.length,total:building+training+research+cultivation+transport+armies.length};
}
export function updateOperationsBadge(s,open){
 const b=document.querySelector('#ops-trigger');if(!b)return;
 const n=operationsCounts(s),label=n.waiting?'! '+n.waiting:String(n.total),badge=b.querySelector('[data-ops-count]');
 if(badge.textContent!==label)badge.textContent=label;
 b.dataset.waiting=String(n.waiting);b.title='Quân lệnh: '+n.building+' xây dựng, '+n.armies+' đạo quân, '+n.waiting+' chờ lệnh · F3';
 if(open!==undefined)b.setAttribute('aria-expanded',String(!!open));
}
// Player-facing battle bulletin. All rows derive from actual G03 orders and
// settled reports; acknowledgement is UI-local and never touches Save v4.
const noticeCache=new Map();
const noticeKey=s=>'dacky-battle-notice-v2:'+s.profile.createdAt;
const oldNoticeKey=s=>'dacky-battle-notice-v1:'+s.profile.createdAt+':'+s.profile.name;
const noticeReceipt=r=>JSON.stringify([String(r.id),String(r.combatBattleId)]);
const armyReports=s=>(s.reports||[]).filter(r=>r.type==='army'&&r.combatBattleId&&typeof r.victory==='boolean'&&r.id!=null);
function seenNotices(s){
 const k=noticeKey(s);if(noticeCache.has(k))return noticeCache.get(k);
 let saved=null,legacy=null;try{saved=localStorage.getItem(k);if(saved===null)legacy=localStorage.getItem(oldNoticeKey(s));}catch{}
 let ids;try{ids=JSON.parse(saved??legacy);}catch{}
 const seen=saved!==null?new Set(Array.isArray(ids)?ids.map(String):[]):new Set(armyReports(s).filter(r=>Array.isArray(ids)&&ids.map(String).includes(String(r.id))).map(noticeReceipt));
 noticeCache.set(k,seen);return seen;
}
function persistNotices(s,seen){try{localStorage.setItem(noticeKey(s),JSON.stringify([...seen].slice(-200)));}catch{}}
export function primeBattleNotices(s){
 const k=noticeKey(s);if(noticeCache.has(k))return;
 let present=false;try{present=localStorage.getItem(k)!==null||localStorage.getItem(oldNoticeKey(s))!==null;}catch{}
 const seen=seenNotices(s);if(!present)for(const r of armyReports(s))seen.add(noticeReceipt(r));persistNotices(s,seen);
}
export function acknowledgeBattleNotices(s,id=null){
 const seen=seenNotices(s);for(const r of armyReports(s))if(id===null||String(r.id)===String(id))seen.add(noticeReceipt(r));
 persistNotices(s,seen);renderBattleNotice(s);
}
export function renderBattleNotice(s){
 let host=document.querySelector('#battle-notice');
 if(!host){host=document.createElement('aside');host.id='battle-notice';host.setAttribute('aria-label','Thông báo chiến đấu');host.setAttribute('aria-live','polite');document.body.append(host);}
 const ready=g03Orders(s).filter(awaitingBattle),reports=armyReports(s).filter(r=>!seenNotices(s).has(noticeReceipt(r))),q=ready[0],r=reports[0];
 const key=JSON.stringify([ready.map(x=>[x.armyId,x.version,x.phase,x.autoBattle?.round]),reports.map(noticeReceipt)]);
 const nav=document.querySelector('#primary-nav [data-view="reports"]');
 if(nav){
  if(reports.length)nav.dataset.unread=String(reports.length);else delete nav.dataset.unread;
  nav.setAttribute('aria-label','Chiến báo'+(reports.length?' · '+reports.length+' chưa đọc':''));
 }
 host.hidden=!q&&!r;if(host.dataset.noticeKey===key)return;host.dataset.noticeKey=key;
 if(host.hidden){host.replaceChildren();return;}
 const extra=ready.length>1?' · '+ready.length+' đạo quân':'';
 const readyBody=q?'<div class="battle-notice-head"><span class="battle-notice-title">Quân đã đến'+extra+'</span></div><div class="march13-arrivals">'+ready.map(o=>'<div class="march13-arrival" data-march13-arrived="'+esc(o.armyId)+'"><div class="battle-notice-line">'+esc('Đạo quân '+o.armyId.replace('army-','')+' · '+name(s,o.nodeId)+' · '+phase(o))+(o.phase==='PREPARING'?'<b data-g03-eta="'+esc(o.armyId)+'"> '+formatDuration(Math.max(0,o.finishAt-s.lastTickAt))+'</b>':o.phase==='FIGHTING'?' · Hiệp '+o.autoBattle.round+'/'+o.autoBattle.durations.length:'')+'</div><div class="battle-notice-actions">'+btn('opsBattle',o.combatMode==='manual'?'Chỉ huy':'Vào trận','data-army-id="'+esc(o.armyId)+'" data-army-version="'+o.version+'"',true)+'</div></div>').join('')+'</div>':'';
 const reportBody=r?'<div class="battle-notice-head"><span class="battle-notice-title">Chiến báo mới · '+reports.length+'</span><button type="button" data-action="battleNoticeDismiss" data-report="'+esc(r.id)+'" aria-label="Đánh dấu đã đọc chiến báo này" title="Đã đọc chiến báo này" >×</button></div><div class="battle-notice-line">'+esc(r.target||'Chiến dịch')+' · '+(r.victory?'Thắng':'Thua / rút lui')+'</div><div class="battle-notice-actions">'+btn('battleNoticeReport','Xem chiến báo','data-report="'+esc(r.id)+'"',true)+(r.rounds?.some(x=>x.sides?.length===2)?btn('battleReplay','Xem lại','data-report="'+esc(r.id)+'"'):'')+'</div>':'';
 host.innerHTML=readyBody+reportBody;
}
export function renderOperations(s,open,tab='all',now=Date.now()){
 updateOperationsBadge(s,open);renderBattleNotice(s);
 const host=document.querySelector('#ops-center');if(!host)return;host.hidden=!open;if(!open)return;
 const scroll=host.querySelector('.ops-body')?.scrollTop||0,n=operationsCounts(s),section=(label,rows,empty)=>'<section class="ops-section"><h3>'+label+'</h3>'+(rows||'<p class="ops-empty">'+empty+'</p>')+'</section>';
 const row=(title,meta,clock,controls='',attrs='')=>'<article class="ops-row" '+attrs+'><div class="ops-row-head"><b>'+esc(title)+'</b>'+clock+'</div><small>'+esc(meta)+'</small>'+(controls?'<div class="ops-row-foot">'+controls+'</div>':'')+'</article>';
 const unread=armyReports(s).filter(r=>!seenNotices(s).has(noticeReceipt(r)));
 const completed=unread.map(r=>row(r.target||'Chiến trường',r.victory?'Chiến thắng':'Thua / rút lui','',btn('battleNoticeReport','Xem chiến báo','data-report="'+esc(r.id)+'"',true)+(r.rounds?.some(x=>x.sides?.length===2)?btn('battleReplay','Xem lại trận','data-report="'+esc(r.id)+'"'):'')).replace('<article class="ops-row"','<article class="ops-row" data-ops-completed="'+esc(r.id)+'"')).join('');
 const armies=g03Orders(s).map(q=>{
  const ready=awaitingBattle(q),occupy=awaitingGarrison(q),back=q.phase==='RETURNING',from=back?q.nodeId:q.originCityId,to=back?q.returnCityId:q.nodeId,attrs='data-army-id="'+esc(q.armyId)+'" data-army-version="'+q.version+'"',who=(q.commanderIds||[]).map(id=>HEROES.find(h=>h.id===id)?.name||id).join(', '),count=Object.values(q.returnPayload?.remaining||q.troops||{}).reduce((a,b)=>a+b,0);
  const control=btn(ready?'opsBattle':occupy?'opsOccupation':'opsLocateArmy',ready?'Vào chiến đấu':occupy?'Chọn đồn trú':'Định vị',attrs,true)+btn('opsLocateTarget','Về đích',attrs)+(ready||occupy?'':btn('opsRecall','Hồi quân',attrs,false,q.phase==='OCCUPYING'))+btn('g03Supply','Tiếp tế',attrs,false,!q.route||!(q.phase==='OCCUPYING'||q.phase==='STRANDED'||ready));
  return '<article class="ops-row ops-army" data-ops-army="'+esc(q.armyId)+'" data-ops-phase="'+esc(ready?(q.phase||'WAITING_COMMAND'):occupy?'WAITING_GARRISON':q.phase||'MOVING')+'"><div class="ops-row-head"><b>Đạo quân '+esc(q.armyId.replace('army-',''))+'</b><span class="ops-phase '+(ready||occupy?'urgent':'')+'">'+esc(phase(q))+'</span></div><strong>'+esc(name(s,from))+' → '+esc(name(s,to))+'</strong><small>'+esc(who)+' · '+fmt(count)+' quân · lương '+fmt(q.foodCarried)+'</small><div class="ops-row-foot">'+(ready?(q.phase==='PREPARING'?'<b class="ops-time" data-g03-eta="'+esc(q.armyId)+'">'+formatDuration(Math.max(0,q.finishAt-now))+'</b>':q.phase==='FIGHTING'?'<b>Hiệp '+q.autoBattle.round+'/'+q.autoBattle.durations.length+'</b>':'<b>Hiệp '+((q.battleCommands?.length||0)+1)+'</b>'):occupy||q.phase==='STRANDED'?'':'<b class="ops-time" data-g03-eta="'+esc(q.armyId)+'">'+formatDuration(Math.max(0,q.finishAt-now))+'</b>')+'<div>'+control+'</div></div></article>';
 }).join('');
 const construction=allConstructionQueues(s).map(({key,queue:q})=>row((BUILDINGS.find(b=>b.id===(q.satelliteBuilding||q.buildingId))?.name||(q.satelliteClinic?'Hồi Xuân Đường':q.cityId?'Thành phụ':'Công trình'))+' · cấp '+q.level,name(s,q.cityId)+(q.plotId?' · '+q.plotId:''),timer(q,now),btn('opsBuild','Xem công trình','data-city="'+esc(q.cityId||'capital')+'" data-building="'+esc(q.buildingId||q.satelliteBuilding||'')+'" data-plot="'+esc(q.plotId||'')+'"'),'data-ops-build="'+esc(key)+'"')).join('');
 const training=train(s).map(({q,city})=>row((TROOPS.find(t=>t.id===q.troopId)?.name||q.troopId)+' × '+fmt(q.count),name(s,city),timer(q,now),btn('opsGoto','Binh doanh','data-target="army" data-city="'+esc(city)+'"'))).join('');
 const q=s.queues.research,research=q?row((TECHNOLOGIES.find(t=>t.id===q.techId)?.name||q.techId)+' · cấp '+q.level,'Đang nghiên cứu',timer(q,now),btn('opsGoto','Khoa kỹ','data-target="tech"')):'';
 const cultivation=rooms(s).map(q=>row(HEROES.find(h=>h.id===q.heroId)?.name||q.heroId,name(s,q.cityId)+' · '+fmt(q.rate)+' EXP/giờ',timer(q,now),btn('opsGoto','Tiên cảnh','data-target="heroes" data-hero="'+esc(q.heroId)+'"'))).join('');
 const transport=convoys(s).map(q=>row('Vận tải · '+({MOVING:'Đang đi',RETURNING:'Đang về',HELD:'Chờ nhập kho',ENGAGED:'Giao chiến'})[q.status],name(s,q.status==='RETURNING'?q.to:q.from)+' → '+name(s,q.status==='RETURNING'?q.home:q.to),['MOVING','RETURNING'].includes(q.status)?timer(q,now,q.status==='RETURNING'?q.returnAt:q.arriveAt):'',btn('opsGoto','Quản lý thành','data-target="city" data-city="'+esc(q.home||'capital')+'"'))).join('')+moves(s).map(q=>row(q.mode==='GARRISON'?'Đồn trú':'Rút quân',name(s,q.city)+' ↔ '+name(s,q.nodeId),q.status==='STRANDED'?'Chờ đường':timer(q,now),btn('opsGoto','Lãnh thổ','data-target="world"'))).join('');
 host.innerHTML='<header class="ops-header"><div><small>ĐẮC KỶ · QUÂN VỤ & THÀNH VỤ</small><h2>Trung tâm quân lệnh</h2></div>'+btn('opsClose','Đóng ×')+'</header><nav class="ops-tabs">'+[['all','Tổng hợp',n.total],['army','Quân đội',n.armies+n.transport],['city','Thành vụ',n.building+n.training+n.research+n.cultivation]].map(([id,label,count])=>btn('opsTab',label+' · '+count,'data-ops-tab="'+id+'" aria-pressed="'+(id===tab)+'"',id===tab)).join('')+'</nav><div class="ops-body">'+(tab!=='city'&&unread.length?section('CHIẾN BÁO MỚI · '+unread.length,completed,''):'')+(tab!=='city'?section('ĐẠO QUÂN · '+n.armies+'/'+g03Slots(s),armies,'Không có đạo quân ngoài thành'):'')+(tab!=='army'?section('XÂY DỰNG · '+n.building,construction,'Thợ xây rảnh')+section('LUYỆN QUÂN · '+n.training,training,'Binh doanh rảnh')+section('KHOA KỸ · '+n.research,research,'Không có nghiên cứu')+section('TIÊN CẢNH · '+n.cultivation,cultivation,'Không có phiên tu luyện'):'')+(tab!=='city'?section('VẬN TẢI / ĐỒN TRÚ · '+n.transport,transport,'Không có lệnh vận tải / đồn trú'):'')+'</div><footer>'+btn('opsGoto','Chiến báo đã kết thúc','data-target="reports"')+'<small>F3 · mở / đóng</small></footer>';
 host.querySelector('.ops-body').scrollTop=scroll;
}
