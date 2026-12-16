// Owner-approved Hero Progression R2. Original EXP table and server odds remain unrecovered.
import {g03Busy,g03Station} from './g03-ledger.js';
import {ascensionCount,HERO_RULES} from './hero-rules-d01.js';
import {heroXpRoom} from './simulated-world.js';
const H=3600000,D=86400000;
const num=n=>Math.max(0,Math.floor(Number(n)||0));
const source=(items,id)=>items.find(i=>String(i.mobileSourceId)===String(id)&&i.type==='vật phẩm');
const count=(s,id)=>s.items.filter(x=>x===id).length;
const owned=(s,id)=>s.cities?.some(c=>c.id===id&&(c.isCapital||s.world.captures.includes(c.nodeId)));
const map=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{};
export const R2_RATES=Object.freeze([[10000,5000,600],[35000,12000,900],[70000,25000,1500],[120000,45000,2400],[200000,75000,3600],[250000,100000,4800]].map(Object.freeze));
export const R2_BOOKS=Object.freeze(['8902','8903','8904','6316','8905']);
export const R2_BOOK_INTERVAL=Object.freeze([2,2,5,4,30]);
export const R2_EXCHANGES=Object.freeze({'4301':{cost:1,limit:10},'4302':{cost:2,limit:5},'4303':{cost:10,limit:1},'4716':{cost:8,limit:1},'4717':{cost:15,limit:1},'4718':{cost:10,limit:1},'4719':{cost:10,limit:1},'4724':{cost:25,limit:1},'4725':{cost:40,limit:1}});
export const R2_TIERS=Object.freeze({'4716':{base:.85,cap:35},'4717':{base:.75,cap:40},'4723':{base:.65,minInitial:40},'8955':{base:.55,min:50},'8956':{base:.45,min:55}});
export const R2_INGREDIENTS=new Set(['4405',...Object.keys(R2_TIERS),'4718','4719','4721','4722']);
export const heroCultivating=(s,id)=>!!s.d08Runtime?.heroProgressionR2?.rooms?.[id];
export const r2RoomSlots=s=>{const n=num(s.levels?.manor);return n>=20?6:n>=15?4:n>=10?3:n>=5?2:n>=1?1:0;};
export function r2Ledger(s){
 const rt=s.d08Runtime??={};
 return rt.heroProgressionR2??={version:1,serial:0,rooms:{},usage:{},refine:{},refineReceipts:{},contribution:0,day:{day:-1,used:{},seen:{}},nextBookAt:{},pending:{},last:{}};
}
export function normalizeR2(s){
 const r=r2Ledger(s);if(r.version!==1)throw Error('Không nhận diện được sổ Tiên cảnh R2');
 for(const k of ['rooms','usage','refine','refineReceipts','nextBookAt','pending','last'])r[k]=map(r[k]);
 r.serial=num(r.serial);r.contribution=num(r.contribution);
 for(const [id,receipt] of Object.entries(r.refineReceipts)){if(!receipt||String(receipt.serial)!==id||!Number.isSafeInteger(receipt.serial)||receipt.serial<1)throw Error('Biên nhận Luyện Tiên không hợp lệ');r.serial=Math.max(r.serial,receipt.serial);}
 r.day=map(r.day);if(!Number.isSafeInteger(r.day.day))r.day.day=-1;r.day.used=map(r.day.used);r.day.seen=map(r.day.seen);
 for(const [id,q] of Object.entries(r.rooms)){
  if(!s.heroes.some(h=>h.id===id)||!q||q.heroId!==id||!Number.isSafeInteger(q.serial)||q.serial<1||!Number.isSafeInteger(q.startAt)||!Number.isSafeInteger(q.finishAt)||![2*H,6*H,12*H].includes(q.finishAt-q.startAt)||!Number.isFinite(q.rate)||q.rate<10000||q.rate>937500||!Number.isInteger(q.floor)||q.floor<0||q.floor>5||q.floor>0&&q.finishAt-q.startAt!==12*H||typeof q.cityId!=='string')throw Error('Sổ Tiên cảnh R2 không hợp lệ');
  r.serial=Math.max(r.serial,q.serial);
 }
 return s;
}
const dayKey=at=>String(Math.floor(at/D));
function segments(start,end){const out=[];while(start<end){const stop=Math.min(end,(Math.floor(start/D)+1)*D);out.push([dayKey(start),stop-start]);start=stop;}return out;}
function idleReason(s,h){
 if(!h)return 'Chọn thần tiên';
 if(h.assigned)return 'Rời đội hình trước';
 if(g03Busy(s,h.id))return 'Đang hành quân';
 if(Object.values(s.d08Runtime?.governors||{}).includes(h.id))return 'Cần miễn nhiệm Thành chủ';
 if(Object.values(h.sourceSquad||{}).some(n=>n>0))return 'Trả quân đã phối về dự bị';
 if(!owned(s,g03Station(s,h.id)))return 'Thành đã mất';
 return '';
}
export function r2ContentPhase(node={}){
 if(Number.isInteger(node.buzhouFloor)&&node.buzhouFloor>0)return Math.min(5,node.buzhouFloor);
 const level=num(node.level),chapter=num(node.chapter);
 return Math.max([80,120,160,200,250].filter(x=>level>=x).length,[3,5,6,7,8].filter(x=>chapter>=x).length);
}
export function r2RoomPhase(s,h){
 const w=s.world||{},cleared=Math.max(Math.min(5,num(w.buzhouFloor)),[20,50,100,150,200].filter(x=>num(w.towerFloor)>=x).length,r2ContentPhase({chapter:Math.floor(num(w.storyStage)/3)}));
 return Math.min(ascensionCount(h),cleared);
}
export function r2BattleReward(node,victory,buff=0,towerXp=null){
 const phase=r2ContentPhase(node),row=R2_RATES[phase],ratio=victory?1:.5;
 return {xp:Math.floor((towerXp===null?row[1]*(1+Math.max(0,Math.min(2,Number(buff)||0))):Math.max(0,Number(towerXp)||0))*ratio),skill:Math.floor(row[2]*ratio),phase};
}
export function r2RoomQuote(s,h,hours,now,items,{floor=0,boost=false,xpBuff=0}={}){
 hours=Number(hours);floor=Number(floor)||0;now=Math.max(num(s.lastTickAt),num(now));
 const ledger=s.d08Runtime?.heroProgressionR2,slots=r2RoomSlots(s),active=Object.values(ledger?.rooms||{}),startAt=now,finishAt=now+hours*H;
 const phase=r2RoomPhase(s,h),boostItem=source(items,'4405'),rate=Math.floor(R2_RATES[phase][0]*(1+Math.max(0,Math.min(2,Number(xpBuff)||0)))*(boost?1.25:1)),xp=Math.min(heroXpRoom(h),Math.floor(rate*hours));
 let reason=idleReason(s,h);
 if(!reason)reason=heroCultivating(s,h.id)?'Đang tu luyện':!slots?'Cần Tiên Gia Phủ cấp 1':h.level>=HERO_RULES.levelCap?'Đã đạt cấp 300':active.length>=slots?'Hết suất Tiên cảnh':![2,6,12].includes(hours)?'Chọn phiên 2, 6 hoặc 12 giờ':'';
 if(!reason&&segments(startAt,finishAt).some(([day,ms])=>(num(ledger?.usage?.[h.id]?.[day])+ms)>18*H))reason='Vượt 18 giờ tu luyện trong ngày UTC';
 if(!reason&&boost&&(!boostItem||!count(s,boostItem.id)))reason='Thiếu Đan Kinh Nghiệm Treo Máy';
 if(!reason&&floor){
  if(!Number.isInteger(floor)||floor<1||floor>5||hours!==12)reason='Bất Chu Sơn cần phiên 12 giờ đúng tầng';
  else if(num(s.world.buzhouFloor)<floor)reason='Chưa vượt cửa Bất Chu Sơn '+floor;
  else if(active.some(q=>q.floor===floor))reason='Tầng này đã có thần tiên tu luyện';
  else if(now<num(ledger?.nextBookAt?.[floor]))reason='Chưa hết hồi chiêu nhận sách tầng này';
  else if(!source(items,R2_BOOKS[floor-1]))reason='Thiếu vật phẩm đúng ID nguồn';
 }
 return {available:!reason,reason,slots,active:active.length,rate,xp,phase,hours,floor,boost,boostItemId:boostItem?.id??null,startAt,finishAt,book:floor>=1&&floor<=5?R2_BOOKS[floor-1]:null};
}
export function r2StartRoom(s,h,a,now,items,xpBuff=0){
 const q=r2RoomQuote(s,h,a.hours??2,now,items,{floor:a.floor,boost:a.boost===true,xpBuff});
 if(!q.available)throw Error(q.reason+'; chưa tiêu hao vật phẩm.');
 const r=r2Ledger(s);
 if(q.boost)s.items.splice(s.items.indexOf(q.boostItemId),1);
 r.rooms[h.id]={serial:++r.serial,heroId:h.id,cityId:g03Station(s,h.id),startAt:q.startAt,finishAt:q.finishAt,rate:q.rate,phase:q.phase,floor:q.floor,boost:q.boost};
 return r.rooms[h.id];
}
function grant(s,sourceId,items,bagFits,qty=1){
 const i=source(items,sourceId);if(!i)throw Error('Thiếu vật phẩm nguồn '+sourceId);
 if(bagFits(s,Array(qty).fill(i.id)))s.items.push(...Array(qty).fill(i.id));
 else {const r=r2Ledger(s);r.pending[i.id]=num(r.pending[i.id])+qty;}
}
export function r2FinishRoom(s,id,now,items,bagFits,awardXp,record,note,cancel=false){
 const r=r2Ledger(s),q=r.rooms[id],h=s.heroes.find(h=>h.id===id);
 if(!q||!h)throw Error('Không có phiên Tiên cảnh');
 if(!cancel&&now<q.finishAt)throw Error('Phiên Tiên cảnh chưa hoàn thành');
 const at=Math.max(q.startAt,Math.min(q.finishAt,now)),elapsed=at-q.startAt,finished=at===q.finishAt&&!cancel;
 const used=r.usage[id]??={};for(const [day,ms] of segments(q.startAt,at))used[day]=num(used[day])+ms;
 for(const day of Object.keys(used))if(Number(day)<Math.floor(now/D)-2)delete used[day];
 const xp=Math.min(heroXpRoom(h),Math.floor(q.rate*elapsed/H));
 awardXp(h,xp);delete r.rooms[id];
 if(finished){s.gameplay.actions.trainHero=(s.gameplay.actions.trainHero||0)+1;record(s,'cultivationCompleted',{target:id,at,order:'cultivation:'+q.serial});
  if(q.floor){grant(s,R2_BOOKS[q.floor-1],items,bagFits);r.nextBookAt[q.floor]=at+R2_BOOK_INTERVAL[q.floor-1]*D;}
 }
 r.last[id]={kind:'cultivation',serial:q.serial,at,xp,finished,floor:q.floor,elapsed};
 note(s,'Tiên cảnh · '+(finished?'Hoàn tất':'Dừng phiên')+' · '+xp.toLocaleString('vi-VN')+' EXP'+(finished&&q.floor?' · nhận sách tầng '+q.floor:''));
 return r.last[id];
}
export function r2TickRooms(s,now,items,bagFits,awardXp,record,note){
 const r=r2Ledger(s);for(const [id,q] of Object.entries(r.rooms)){
  const h=s.heroes.find(x=>x.id===id);if(!h)continue;
  const invalid=!owned(s,q.cityId)||g03Station(s,id)!==q.cityId||g03Busy(s,id)||h.assigned||Object.values(s.d08Runtime?.governors||{}).includes(id);
  if(invalid||q.finishAt<=now)r2FinishRoom(s,id,now,items,bagFits,awardXp,record,note,invalid);
 }
}
function dayLedger(s,now){const r=r2Ledger(s),d=Math.floor(now/D);if(r.day.day!==d)r.day={day:d,used:{},seen:{}};return r.day;}
export function r2FieldReward(s,kind,site,now,items,bagFits,note){
 if(!site||site.kind!=='Dã địa')return;
 const level=num(site.level),day=dayLedger(s,now),key=kind+':'+site.id;
 if(day.seen[key])return;
 let id=null,limit=0;if(kind==='raid'&&level>=3&&level<=7){id='4301';limit=10;}else if(kind==='raid'&&level>=8&&level<=10){id='4302';limit=5;}else if(kind==='scout'&&level>=3&&level<=10){id='4301';limit=3;}
 if(!id)return;
 const quota=kind+':'+id;if(num(day.used[quota])>=limit)return;
 day.seen[key]=true;day.used[quota]=num(day.used[quota])+1;grant(s,id,items,bagFits);note(s,'Nhận '+source(items,id).name+' từ '+(kind==='raid'?'thắng dã địa':'trinh sát')+' · R2');
 if(kind==='raid'&&level>=8&&level<=10&&!day.used.fieldMaterial){
  const r=r2Ledger(s),pool=['4716','4718','4719','4724'],sid=pool[num(r.fieldMaterialSerial)%pool.length];r.fieldMaterialSerial=num(r.fieldMaterialSerial)+1;day.used.fieldMaterial=1;grant(s,sid,items,bagFits);note(s,'Chiến lợi phẩm Luyện Tiên · '+source(items,sid).name);
 }
}
export function r2StrongholdContribution(s,now,note){
 const r=r2Ledger(s);r.contribution=num(r.contribution)+10;note(s,'Cứ điểm · +10 điểm cống hiến R2');
}
export function r2ExchangeQuote(s,id,qty,now,items,bagFits){
 id=String(id);qty=Number(qty);const row=R2_EXCHANGES[id],item=source(items,id),r=s.d08Runtime?.heroProgressionR2,d=r?.day?.day===Math.floor(now/D)?r.day:null;
 const left=row?Math.max(0,row.limit-num(d?.used?.['exchange:'+id])):0,cost=row&&Number.isSafeInteger(qty)&&qty>0?row.cost*qty:0;
 const reason=!row||!item?'Không có vật phẩm trong quầy Cứ điểm':!Number.isSafeInteger(qty)||qty<1||qty>left?'Vượt giới hạn đổi trong ngày':num(r?.contribution)<cost?'Thiếu điểm cống hiến':!bagFits(s,Array(qty).fill(item.id))?'Túi đồ đầy':'';
 return {available:!reason,reason,item,cost,left,row};
}
export function r2Exchange(s,id,qty,now,items,bagFits,note){
 const q=r2ExchangeQuote(s,id,qty,now,items,bagFits);if(!q.available)throw Error(q.reason);
 const r=r2Ledger(s),d=dayLedger(s,now),key='exchange:'+id;r.contribution-=q.cost;d.used[key]=num(d.used[key])+Number(qty);
 s.items.push(...Array(Number(qty)).fill(q.item.id));note(s,'Đổi '+qty+' '+q.item.name+' tại Cứ điểm');
}
export function r2ClaimPending(s,items,bagFits,note){
 const r=r2Ledger(s);let n=0;for(const [id,qty] of Object.entries(r.pending)){
  if(!items.some(i=>i.id===id))continue;const batch=Math.min(num(qty),9999);
  if(batch>0&&bagFits(s,Array(batch).fill(id))){s.items.push(...Array(batch).fill(id));r.pending[id]-=batch;n+=batch;if(!r.pending[id])delete r.pending[id];}
 }
 if(!n)throw Error('Không có sách/nguyên liệu chờ nhận hoặc túi đã đầy');note(s,'Đã nhận '+n+' vật phẩm bảo lưu Tiên cảnh');
}
export function r2RefineQuote(s,h,baseRoot,sourceId,incrementId,successId,items){
 const tier=R2_TIERS[String(sourceId)],r=s.d08Runtime?.heroProgressionR2,old=r?.refine?.[h?.id]?.[sourceId];
 const root=num(baseRoot)+num(h?.rootBonus)+num(h?.sourceRootBonus)+Object.values(h?.mobileRootBonuses||{}).reduce((n,v)=>n+num(v),0);
 const anchor=Number.isFinite(old?.anchor)?old.anchor:root,cap=tier?.cap??anchor+5,gained=num(old?.gained);
 const increment=({'4718':1,'4721':2})[incrementId]||0,success=({'4719':.05,'4722':.20})[successId]||0;
 const p=tier?Math.round(Math.min(.95,Math.max(.2,tier.base-.05*gained)+success)*100):0,delta=Math.max(0,Math.min(cap-root,1+increment));
 const ids=[sourceId,incrementId,successId].filter(Boolean).map(id=>source(items,id)?.id);
 let reason=idleReason(s,h)||(!Number.isFinite(baseRoot)?'Thiếu căn cốt gốc':!tier?'Chọn Bầu Luyện Tiên':heroCultivating(s,h?.id)?'Đang ở Tiên cảnh':!s.levels?.manor?'Cần Tiên Gia Phủ':tier.minInitial&&baseRoot<tier.minInitial?'Chưa đủ căn cốt ban đầu':tier.min&&root<tier.min?'Chưa đủ căn cốt hiện tại':!delta?'Đạt giới hạn của bầu':incrementId&&!increment||successId&&!success?'Vật phẩm bổ trợ không hợp lệ':ids.some(id=>!id||!count(s,id))?'Thiếu nguyên liệu':'');
 return {available:!reason,reason,sourceId:String(sourceId),incrementId:incrementId||'',successId:successId||'',root,anchor,cap,p,delta,rawDelta:1+increment,ids,gained};
}
export function r2Refine(s,h,q,now,note,allowClip=false){
 if(!q.available)throw Error(q.reason+'; chưa mất nguyên liệu');
 if(q.delta<q.rawDelta&&!allowClip)throw Error('Cần xác nhận phần tăng căn cốt vượt giới hạn');
 const r=r2Ledger(s),byHero=r.refine[h.id]??={},tier=byHero[q.sourceId]??={anchor:q.anchor,gained:0,attempts:0};
 let hash=2166136261;const serial=++r.serial;for(const ch of [s.profile.createdAt,h.id,q.sourceId,serial].join('|'))hash=Math.imul(hash^ch.charCodeAt(0),16777619);
 const roll=(hash>>>0)%10000,ok=roll<q.p*100;
 for(const id of q.ids)s.items.splice(s.items.indexOf(id),1);
 tier.attempts=num(tier.attempts)+1;
 if(ok){h.mobileRootBonuses??={};h.mobileRootBonuses[q.sourceId]=num(h.mobileRootBonuses[q.sourceId])+q.delta;tier.gained=num(tier.gained)+q.delta;h.mobileRootBonusEvidence={...(h.mobileRootBonusEvidence||{}),[q.sourceId]:{evidence:'OWNER_R2_SIMULATED_ODDS',rootCap:q.cap,sourceId:q.sourceId}};}
 r.last[h.id]={kind:'refinement',serial,at:now,sourceId:q.sourceId,success:ok,probability:q.p,roll,gained:ok?q.delta:0,rootBefore:q.root,rootAfter:q.root+(ok?q.delta:0)};
 (r.refineReceipts??={})[String(serial)]={...r.last[h.id],heroId:h.id,anchor:q.anchor,cap:q.cap,consumedItemIds:[...q.ids]};
 note(s,'Luyện Tiên · '+(ok?'Thành công +'+q.delta+' căn cốt':'Thất bại, giữ nguyên căn cốt')+' · tỷ lệ '+q.p+'%');return r.last[h.id];
}
