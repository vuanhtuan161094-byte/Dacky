// WC01–WC20: one explicit G03 dispatch composer; no combat or save schema changes.
import {HEROES,TROOPS} from './catalog.js';
import {doAction,quoteDispatchTroops,quoteConvoyDraft,formatDuration,heroCombatDetails} from './engine.js';
import {sharedRasterPath} from './ui-raster.js';
import {MIL_R7,militaryEnergy,marchEnergyCost,assertMilitaryEnergy} from './mil-r7.js';
import {g03Busy,g03Station,g03Orders,g03Slots,g03Target} from './g03-ledger.js';
import {deploymentCapacity} from './hero-rules-d01.js';
import {heroCultivating} from './hero-progression-r2.js';
import {territorySite,territoryView} from './territory-r5.js';
import {getPveEncounter} from './pve-campaign.js';
import {premiumHeroPortrait,premiumIconPath} from './premium-art.js';
import {MAP02_TILES,map02NodeArt} from './map02-renderer.js';
import {battleTroopMaster} from './visual-art-catalog.js';
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=n=>Math.floor(Number(n)||0).toLocaleString('vi-VN');
const sum=o=>Object.values(o||{}).reduce((a,b)=>a+(Number(b)||0),0);
const asset=x=>globalThis.__DACKY_EMBEDDED_ASSETS__?.[x]||x;
const cityList=s=>s.cities.filter(c=>c.isCapital||s.world.captures.includes(c.nodeId));
const cityOf=(s,id)=>cityList(s).find(c=>c.id===id);
const reserveOf=(s,c)=>c?.isCapital?s.army:c?.army||{};
const stockOf=(s,c)=>c?.isCapital?s.resources:c?.resources||{};
// MPP01: read-only presentation of canonical commander HP/MP, not action energy.
const militaryIcon=(key,cls='')=>'<img class="wc-raster '+esc(cls)+'" src="'+esc(asset(sharedRasterPath(key)||premiumIconPath(key)))+'" alt="" decoding="async">';
function militaryVitalMeter(key,label,current,max){
 const top=Math.max(1,Number(max)||1),value=Math.max(0,Math.min(top,Number(current)||0)),hint=label+' '+fmt(value)+' / '+fmt(top);
 return '<span class="wc-vital wc-vital-'+key+'" title="'+esc(hint)+'">'+militaryIcon(key==='hl'?'world':key)+'<meter data-wc-vital="'+key+'" min="0" max="'+top+'" value="'+value+'" aria-label="'+esc(label)+'"></meter><small>'+fmt(value)+'/'+fmt(top)+'</small></span>';
}
function militaryVitals(h,s){
 const c=heroCombatDetails(h,s).commander;
 return '<span class="wc-vitals">'+militaryVitalMeter('hp','Thể lực (HP)',c.vitality,c.maxVitality)+militaryVitalMeter('mp','Pháp lực (MP)',c.mana,c.maxMana)+militaryVitalMeter('hl','Hành lực (HL)',militaryEnergy(h),MIL_R7.max)+'</span>';
}
const heroName=id=>HEROES.find(h=>h.id===id)?.name||id;
const troopName=id=>TROOPS.find(t=>t.id===id)?.name||id;
const dispatchTroopArt=id=>{const t=TROOPS.find(x=>x.id===id);return t?'<img class="wc12-troop-art" src="'+esc(asset(battleTroopMaster(t)))+'" alt="" title="Ảnh đại diện nhóm binh chủng">':'';};
export function militaryHeroStatus(s,h,origin){
 if(g03Busy(s,h.id))return 'Đang hành quân';
 if(Object.values(s.d08Runtime?.governors||{}).includes(h.id))return 'Đang quản thành';
 if(heroCultivating(s,h.id))return 'Đang tu luyện';
 if(g03Station(s,h.id)!==origin)return 'Ở thành khác';
 if(h.combatVitality===0)return 'Chưa hồi phục';
 return '';
}
export function militaryParty(s,origin,owned){
 return s.heroes.filter(h=>!militaryHeroStatus(s,h,origin)&&(sum(h.sourceSquad)>0)===owned);
}
export function militaryAction(s,d){
 if(d.mode==='march'){
  const ids=[...d.commanderIds],eligible=militaryParty(s,d.originCityId,d.sourceOwned);
  if(!ids.length||ids.length>deploymentCapacity(s)||new Set(ids).size!==ids.length||ids.some(id=>!eligible.some(h=>h.id===id)))throw Error('Chọn thần tiên đủ điều kiện tại thành xuất phát.');
  if(g03Orders(s).length>=g03Slots(s)||g03Target(s,d.nodeId))throw Error('Đã hết vị trí đạo quân hoặc mục tiêu đang có quân lệnh.');
  const a={type:'march',nodeId:d.nodeId,originCityId:d.originCityId,commanderIds:ids,combatMode:d.combatMode==='squad'?'squad':'squad-auto',extraRations:Math.max(0,Math.floor(Number(d.extraRations)||0))};
  if(d.territoryOrder)a.territoryOrder=d.territoryOrder;
  if(d.sourceEvent)a.sourceEvent={...d.sourceEvent};
  assertMilitaryEnergy(s,ids,marchEnergyCost(s,a));
  if(d.sourceOwned)a.sourceOwned=true;
  else{const n=Number(d.count),limit=quoteDispatchTroops(s,d.originCityId,ids,d.troopId);if(!Number.isSafeInteger(n)||n<1||n>limit)throw Error('Quân số vượt thống suất hoặc quân dự bị.');a.troops={[d.troopId]:n};}
  return a;
 }
 const city=cityOf(s,d.originCityId);if(!city)throw Error('Chọn thành hợp lệ.');
 if(d.mode==='supplyArmy'||d.mode==='supplyLand')return {type:'dispatchConvoy',kind:'resource',fromCity:city.id,troopId:d.troopId,count:Number(d.count),amount:Number(d.amount),...(d.mode==='supplyArmy'?{supplyArmyId:d.armyId,armyVersion:d.armyVersion}:{supplyLandId:d.nodeId})};
 return {type:d.mode,nodeId:d.nodeId,cityId:city.id,...(d.mode==='territoryAbandon'?{}:{troopId:d.troopId,count:Number(d.count),...(d.mode==='territoryGarrison'?{supplyFood:Math.max(0,Math.floor(Number(d.extraRations)||0))}:{})})};
}
export function militaryPreview(s,a){
 if(a.type==='dispatchConvoy'){const q=quoteConvoyDraft(s,a);if(!q.ready)throw Error(q.reason);return {count:q.count,food:q.food,amount:q.amount,eta:q.seconds*1000,capacity:q.capacity};}
 // Engine is a pure copy/advance/action/migrate pipeline. Preview does not write
 // receipts, resources, soldiers, pending buffs or current save to the live state.
 const before=new Set(g03Orders(s).map(q=>q.armyId)),moves=new Set(Object.keys(s.d08Runtime?.landMoves||{}));
 const next=doAction(s,a,s.lastTickAt);
 if(a.type==='march'){
  const q=g03Orders(next).find(x=>!before.has(x.armyId));if(!q)throw Error('Không có quân lệnh hợp lệ.');
  if(q.commanderIds.length!==a.commanderIds.length||q.commanderIds.some((id,i)=>id!==a.commanderIds[i]))throw Error('Đội hình không khớp thần tiên đã chọn.');
  return {count:sum(q.troops),food:q.foodCarried,eta:q.finishAt-q.startAt,route:q.route?.weightedEdges,armyId:q.armyId,energyCost:marchEnergyCost(s,a),commanders:q.commanderIds,squads:q.commanderIds.map((id,i)=>({id,stacks:q.squadAllocation?.[i]||[]}))};
 }
 const q=Object.entries(next.d08Runtime?.landMoves||{}).find(([id])=>!moves.has(id))?.[1];
 return q?{count:sum(q.force),food:(q.food||0)+(q.extra||0),eta:q.finishAt-q.startAt}:{count:0,food:0,eta:0};
}
const labels={march:'Xuất chinh',supplyLand:'Tiếp tế lãnh thổ',supplyArmy:'Tiếp tế đạo quân',territoryGarrison:'Đóng quân / tăng viện',territoryRecall:'Thu quân',territoryAbandon:'Bàn giao / bỏ đất'};
const field=(label,html)=>'<label class="wc-field"><span>'+esc(label)+'</span>'+html+'</label>';
const opt=(v,label,selected)=>'<option value="'+esc(v)+'"'+(selected?' selected':'')+'>'+esc(label)+'</option>';
const input=(key,value,min=0,max=null)=>'<input class="input" type="number" data-wc-field="'+key+'" min="'+min+'" '+(max==null?'':'max="'+max+'"')+' value="'+esc(value)+'">';
export function openMilitaryCommand({getState,perform,toast,request}){
 const s=getState();if(!s)return;
 document.querySelector('#wc-command-dialog')?.remove();
 const d={...request,mode:request.mode||'march',commanderIds:request.commanderIds?[...request.commanderIds]:[],combatMode:['squad-auto','auto'].includes(request.combatMode)?'squad-auto':'squad',extraRations:request.extraRations||0,amount:100,count:request.count||1,troopId:request.troopId||''};
 const cities=cityList(s);
 d.originCityId=cityOf(s,request.originCityId)?.id||cities[0]?.id;
 d.sourceOwned=typeof request.sourceOwned==='boolean'?request.sourceOwned:false;
 if(typeof request.sourceOwned!=='boolean'){
  if(d.commanderIds.length)d.sourceOwned=sum(s.heroes.find(h=>h.id===d.commanderIds[0])?.sourceSquad)>0;
  else if(d.mode==='march'){
   const own=militaryParty(s,d.originCityId,true).some(h=>militaryEnergy(h)>=marchEnergyCost(s,d));
   const reserve=sum(reserveOf(s,cityOf(s,d.originCityId)))>0;
   d.sourceOwned=own&&(!reserve||!militaryParty(s,d.originCityId,false).some(h=>militaryEnergy(h)>=marchEnergyCost(s,d)));
  }
 }
 // Explicit player selection; never auto-pick commanders.
 const previous=document.activeElement;
 d.heroQuery='';d.showBusy=true;
 const dialog=document.createElement('dialog');dialog.id='wc-command-dialog';dialog.className='wc-command-dialog';dialog.setAttribute('aria-label',labels[d.mode]||'Quân lệnh');document.body.append(dialog);
 let reviewed=null,inFlight=false,quoteTimer=0,backdropDown=false;
 const close=()=>{if(inFlight)return;clearTimeout(quoteTimer);dialog.close();dialog.remove();if(previous?.isConnected)previous.focus({preventScroll:true});else document.querySelector('#primary-nav [aria-current="page"]')?.focus({preventScroll:true});};
 dialog.addEventListener('cancel',e=>{e.preventDefault();close();});
 function targetName(state){const q=d.mode==='supplyArmy'?g03Orders(state).find(q=>q.armyId===d.armyId):null;return (q?'Đạo quân '+q.armyId.replace('army-','')+' · ':'')+(territorySite(q?.nodeId||d.nodeId,state)?.name||getPveEncounter(q?.nodeId||d.nodeId)?.name||d.nodeId||'Đạo quân');}
 function feedback(message,error=false){const out=dialog.querySelector('[data-wc-output]');if(out){out.textContent=message;out.dataset.error=String(error);}const confirm=dialog.querySelector('[data-wc-confirm]');if(confirm)confirm.disabled=true;reviewed=null;}
 const norm=value=>String(value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').toLowerCase();
 function filterHeroes(){
  const cards=[...dialog.querySelectorAll('[data-wc-hero]')],query=norm(d.heroQuery);
  for(const card of cards)card.hidden=(!d.showBusy&&card.disabled)||!norm(card.dataset.wcSearchText).includes(query);
  const count=cards.filter(card=>!card.hidden).length,grid=dialog.querySelector('.wc-hero-grid'),label=dialog.querySelector('[data-wc-filter-count]');
  if(grid)grid.dataset.visible=String(count);
  if(label)label.textContent=count+'/'+cards.length+' thần tiên';
  const empty=dialog.querySelector('[data-wc-empty]');if(empty)empty.hidden=count!==0;
 }
 function syncReserveQuote(state){
  if(d.mode!=='march'||d.sourceOwned)return;
  const reserve=reserveOf(state,cityOf(state,d.originCityId)),select=dialog.querySelector('[data-wc-field="troopId"]'),count=dialog.querySelector('[data-wc-field="count"]'),max=dialog.querySelector('[data-wc-max]'),label=dialog.querySelector('[data-wc-limit]'),stock=dialog.querySelector('[data-wc-stock]');
  const limit=quoteDispatchTroops(state,d.originCityId,d.commanderIds,d.troopId);
  if(select){for(const option of select.options)option.textContent=troopName(option.value)+' · '+fmt(reserve[option.value]);}
  if(count)count.max=String(limit);if(max)max.disabled=!limit;if(label)label.textContent=fmt(limit);
  const available=dialog.querySelector('[data-wc-reserve]');if(available)available.textContent=fmt(reserve[d.troopId]);
  if(stock)stock.textContent=fmt(stockOf(state,cityOf(state,d.originCityId)).food);
 }
 const quoteKey=q=>JSON.stringify([q.count,q.food,q.eta,q.amount??null,q.capacity??null,q.energyCost??0,q.commanders??[],q.squads??[]]);
 function showQuote(a,q){
  reviewed={action:a,quote:q};const out=dialog.querySelector('[data-wc-output]');out.dataset.error='false';
  out.innerHTML='<div class="wc-metrics"><span>'+militaryIcon('unit')+'<small>Quân số</small><b>'+fmt(q.count)+'</b></span><span>'+militaryIcon('food')+'<small>Lương cần</small><b>'+fmt(q.food)+'</b></span><span>'+militaryIcon('world')+'<small>Thời gian một chiều</small><b>'+esc(formatDuration(q.eta))+'</b></span>'+(q.energyCost!=null?'<span>'+militaryIcon('world')+'<small>HL mỗi tướng</small><b>'+fmt(q.energyCost)+'</b></span>':'')+(q.amount!=null?'<span>'+militaryIcon('food')+'<small>Lương gửi</small><b>'+fmt(q.amount)+'</b></span>':'')+'</div>'+(q.squads?'<div class="wc-squad-receipt">'+q.squads.map(row=>'<div><b>'+esc(heroName(row.id))+'</b><small>'+esc(row.stacks.map(t=>troopName(t.id)+' × '+fmt(t.count)).join(', ')||'Không có quân')+'</small></div>').join('')+'</div>':'');
  dialog.querySelector('[data-wc-confirm]').disabled=false;
 }
 function review(){
  clearTimeout(quoteTimer);if(!dialog.isConnected||inFlight)return;
  try{const state=getState();syncReserveQuote(state);if(d.mode==='march'&&!d.commanderIds.length){feedback('Chọn nguồn quân và thần tiên để xem dự toán.');return;}const a=militaryAction(state,d);showQuote(a,militaryPreview(state,a));}catch(err){feedback(err.message||'Quân lệnh không hợp lệ.',true);}
 }
 function scheduleReview(){clearTimeout(quoteTimer);if(d.mode==='march'&&!d.commanderIds.length){feedback('Chọn nguồn quân và thần tiên để xem dự toán.');return;}feedback('Đang tính quân lệnh…');quoteTimer=setTimeout(review,180);}
 function render(){
  const focus=document.activeElement,focusHero=dialog.contains(focus)?focus.dataset.wcHero:null,focusField=dialog.contains(focus)?focus.dataset.wcField:null,oldScroll=dialog.querySelector('.wc-hero-grid')?.scrollTop||0;
  const state=getState(),city=cityOf(state,d.originCityId),reserve=reserveOf(state,city),stock=stockOf(state,city);
  const node=territorySite(d.nodeId,state),v=node&&territoryView(state,node,state.lastTickAt);
  const origin=cityList(state).length===1?'<div class="wc-static-city"><small>'+(d.mode==='territoryRecall'||d.mode==='territoryAbandon'?'Thành nhận quân':'Thành xuất phát')+'</small><b>'+esc(city?.name||'')+'</b></div>':field(d.mode==='territoryRecall'||d.mode==='territoryAbandon'?'Thành nhận quân':'Thành xuất phát','<select class="input" data-wc-field="originCityId">'+cityList(state).map(c=>opt(c.id,c.name,c.id===d.originCityId)).join('')+'</select>');
  let body=origin;
  if(d.mode==='march'){
   const cap=deploymentCapacity(state),hlCost=marchEnergyCost(state,d),hasReserve=sum(reserve)>0;
   const list=state.heroes.filter(h=>!militaryHeroStatus(state,h,d.originCityId)&&militaryEnergy(h)>=hlCost&&(sum(h.sourceSquad)>0||hasReserve)),ok=new Set(list.map(h=>h.id));
   d.commanderIds=d.commanderIds.filter(id=>ok.has(id)&&(sum(state.heroes.find(h=>h.id===id)?.sourceSquad)>0)===d.sourceOwned).slice(0,cap);
   const all=[...state.heroes].sort((a,b)=>Number(ok.has(b.id))-Number(ok.has(a.id))||Number(d.commanderIds.includes(b.id))-Number(d.commanderIds.includes(a.id)));
   const cards=all.map(h=>{
    const def=HEROES.find(x=>x.id===h.id),status=militaryHeroStatus(state,h,d.originCityId),n=sum(h.sourceSquad),wrong=(n>0)!==d.sourceOwned,reason=status||(militaryEnergy(h)<hlCost?'Thiếu '+hlCost+' HL':'')||(!n&&!hasReserve?'Không có quân dự bị':''),hint=reason||(wrong?(n>0?'Chọn để dùng '+fmt(n)+' quân đã phối':'Chọn để phối từ dự bị'):'')||Object.keys(h.sourceSquad||{}).map(troopName).join(', ')||'Sẵn sàng phối quân',selected=d.commanderIds.includes(h.id);
    const portrait=premiumHeroPortrait(def,'avatar'),img=asset(portrait||sharedRasterPath('heroes')||premiumIconPath('heroes'));
    return '<button type="button" class="wc-hero wc-premium-hero" data-wc-hero="'+esc(h.id)+'" data-wc-search-text="'+esc(heroName(h.id)+' '+h.id+' '+Object.keys(h.sourceSquad||{}).map(troopName).join(' '))+'" aria-pressed="'+selected+'" '+(reason?'disabled':'')+' title="'+esc(reason||'Chọn thần tiên')+'"><span class="wc-portrait-stage"><img class="wc-portrait" src="'+esc(img)+'" alt="" loading="lazy" decoding="async">'+(selected?'<span class="wc-hero-check">'+militaryIcon('auto')+'</span>':'')+'<span class="wc-level">Lv.'+fmt(h.level)+'</span></span><span class="wc-hero-copy"><span class="wc-hero-name"><b>'+esc(heroName(h.id))+'</b></span><span class="wc-hero-troops">'+(Object.keys(h.sourceSquad||{}).find(id=>h.sourceSquad[id]>0)?dispatchTroopArt(Object.keys(h.sourceSquad||{}).find(id=>h.sourceSquad[id]>0)):militaryIcon('unit'))+' <strong>'+fmt(n)+'</strong> <small>quân đã phối</small></span><small class="wc-hero-role" title="'+esc(hint)+'">'+esc(hint)+'</small>'+militaryVitals(h,state)+'</span></button>';
   }).join('');
   body='<div class="wc-fields">'+origin+field('Nguồn quân','<select class="input" data-wc-field="sourceOwned">'+opt('owned','Quân đã phối',d.sourceOwned)+opt('reserve','Phối từ dự bị',!d.sourceOwned)+'</select>')+field('Giao chiến','<select class="input" data-wc-field="combatMode">'+opt('squad','Tự chỉ huy từng hiệp',d.combatMode==='squad')+opt('squad-auto','Tự động giao chiến',d.combatMode!=='squad')+'</select>')+'</div><div class="wc-section-title"><b>'+militaryIcon('heroes')+' Chọn thần tiên</b><span>'+d.commanderIds.length+'/'+cap+' · Đạo quân '+g03Orders(state).length+'/'+g03Slots(state)+'</span></div>'+(all.length>4||all.some(h=>!ok.has(h.id))?'<div class="wc-roster-filter"><input type="search" class="input" data-wc-search placeholder="Tìm thần tiên" aria-label="Tìm thần tiên" value="'+esc(d.heroQuery)+'"><label><input type="checkbox" data-wc-show-busy '+(d.showBusy?'checked':'')+'> Cả tướng chưa sẵn sàng</label><small data-wc-filter-count></small></div>':'')+'<div class="wc-hero-grid">'+cards+'</div><small data-wc-empty hidden>Không có thần tiên phù hợp.</small><small class="wc-vital-hint" title="HP=0 không thể xuất chinh. HL hồi 1/phút tại thành, không hồi khi đang hành quân.">Hành lực tiêu hao: '+hlCost+' HL / thần tiên khi xác nhận</small>';
   if(!d.sourceOwned){
    const ids=Object.keys(reserve).filter(id=>reserve[id]>0);if(!ids.includes(d.troopId))d.troopId=ids[0]||'';
    const limit=quoteDispatchTroops(state,d.originCityId,d.commanderIds,d.troopId);
    d.count=Math.max(1,Math.min(limit||1,Math.floor(Number(d.count)||1)));
    body+='<div class="wc-fields">'+field('Binh chủng dự bị','<select class="input" data-wc-field="troopId">'+ids.map(id=>opt(id,troopName(id)+' · '+fmt(reserve[id]),id===d.troopId)).join('')+'</select>')+'<label class="wc-field"><span>Quân số · tối đa <b data-wc-limit>'+fmt(limit)+'</b></span>'+input('count',d.count,1,limit)+'</label>'+'<button type="button" class="button small" data-wc-max '+(!limit?'disabled':'')+'>Tối đa</button></div><div class="wc12-reserve">'+dispatchTroopArt(d.troopId)+'<div><b>'+esc(troopName(d.troopId)||'Chưa có binh chủng')+'</b><small>Trong kho: <b data-wc-reserve>'+fmt(reserve[d.troopId])+'</b> · Giới hạn xuất quân theo kho và thống suất.</small></div></div>';
   }else body+='<div class="wc-owned-summary">'+militaryIcon('unit')+'<b>'+fmt(d.commanderIds.reduce((n,id)=>n+sum(state.heroes.find(h=>h.id===id)?.sourceSquad),0))+'</b> quân đã phối <small>· Không trừ lại dự bị</small></div>';
   body+='<div class="wc-fields">'+field('Lương dự phòng (thêm)',input('extraRations',d.extraRations,0))+'<small class="wc-stock">'+militaryIcon('food')+' Kho: <b data-wc-stock>'+fmt(stock.food)+'</b></small></div>';
  }else{
   const supply=d.mode==='supplyArmy'||d.mode==='supplyLand',recall=d.mode==='territoryRecall',abandon=d.mode==='territoryAbandon',pool=recall?v?.garrison||{}:reserve,ids=Object.keys(pool).filter(id=>pool[id]>0);
   if(!ids.includes(d.troopId))d.troopId=ids[0]||'';
   d.count=Math.max(1,Math.min(pool[d.troopId]||1,Math.floor(Number(d.count)||1)));
   body='<div class="wc-fields">'+origin+(abandon?'':field(supply?'Quân vận chuyển':'Binh chủng','<select class="input" data-wc-field="troopId">'+ids.map(id=>opt(id,troopName(id)+' · '+fmt(pool[id]),id===d.troopId)).join('')+'</select>')+field('Quân số',input('count',d.count,1,pool[d.troopId]||0)))+'</div>';
   if(supply)body+='<div class="wc-fields">'+field('Lương thực gửi',input('amount',d.amount,1))+'<small>Lương trong kho: '+fmt(stock.food)+'</small></div>';
   if(d.mode==='territoryGarrison')body+='<div class="wc-fields">'+field('Lương dự phòng đồn trú',input('extraRations',d.extraRations,0))+'<small>Đồn trú hiện tại: '+fmt(sum(v?.garrison))+' quân · sức chứa '+fmt(1000+1000*(v?.level||0))+' điểm</small></div>';
   if(abandon)body+='<p>Toàn bộ quân đồn trú sẽ hồi về thành đã chọn. Quyền sở hữu chỉ được xử lý theo điều kiện của engine.</p>';
  }
  reviewed=null;
  dialog.dataset.mode=d.mode;dialog.dataset.smallParty=String(state.heroes.length<=2);
  const targetArt=d.mode==='march'&&node?map02NodeArt(MAP02_TILES,node):'';
  dialog.innerHTML='<header><div class="wc-heading">'+(targetArt?'<img class="wc-title-art wc12-target-art" src="'+esc(asset(targetArt))+'" alt="">':militaryIcon(d.mode==='march'?'pve':'army','wc-title-art'))+'<div><h2>'+esc(labels[d.mode]||'Quân lệnh')+'</h2><small>'+esc(targetName(state))+(d.territoryOrder?' · '+(d.territoryOrder==='raid'?'Cướp':'Chiếm'):'')+'</small></div></div><button type="button" class="button ghost small" data-wc-close aria-label="Đóng">×</button></header><div class="wc-composer"><div class="wc-main">'+body+'</div><aside class="wc-summary"><div class="wc-summary-heading"><b>Quân lệnh</b><small>Tự cập nhật</small></div><section class="wc-output" data-wc-output role="status">Đang tính quân lệnh…</section><button type="button" class="button small wc-primary" data-wc-confirm disabled>'+esc(d.mode==='march'?(d.combatMode==='squad'?'Xuất quân · Chỉ huy':'Xuất quân · Tự động'):'Xác nhận quân lệnh')+'</button><div class="wc-secondary"><button type="button" class="button ghost small" data-wc-close>Hủy</button><button type="button" class="button ghost small" data-wc-review title="Tính lại quân lệnh">Cập nhật</button></div></aside></div>';
  filterHeroes();const grid=dialog.querySelector('.wc-hero-grid');if(grid)grid.scrollTop=oldScroll;
  if(focusHero)dialog.querySelector('[data-wc-hero="'+CSS.escape(focusHero)+'"]')?.focus({preventScroll:true});
  else if(focusField)dialog.querySelector('[data-wc-field="'+CSS.escape(focusField)+'"]')?.focus({preventScroll:true});
  scheduleReview();
 }
 dialog.addEventListener('input',e=>{const t=e.target;if(t.hasAttribute('data-wc-search')){d.heroQuery=t.value;filterHeroes();return;}const k=t.dataset.wcField;if(k&&t.type==='number'){d[k]=Number(t.value);scheduleReview();}});
 dialog.addEventListener('change',e=>{const t=e.target;if(t.hasAttribute('data-wc-show-busy')){d.showBusy=t.checked;filterHeroes();return;}const k=t.dataset.wcField;if(!k||t.type==='number')return;d[k]=k==='sourceOwned'?t.value==='owned':t.value;if(k==='originCityId'||k==='sourceOwned'){if(d.commanderIds.length)toast('Đã đổi thành hoặc nguồn quân. Hãy chọn lại thần tiên.','warning');d.troopId='';d.commanderIds=[];}render();});
 dialog.addEventListener('pointerdown',e=>{const r=dialog.getBoundingClientRect();backdropDown=e.target===dialog&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom);});
 dialog.addEventListener('click',e=>{if(!backdropDown||e.target!==dialog)return;const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close();backdropDown=false;});
 dialog.addEventListener('click',async e=>{
  const b=e.target.closest('button');if(!b||b.disabled)return;e.stopPropagation();if(inFlight)return;
  if(b.hasAttribute('data-wc-close'))return close();
  if(b.dataset.wcHero){
   const id=b.dataset.wcHero,state=getState(),h=state.heroes.find(h=>h.id===id);
   if(!h)return;
   const reason=militaryHeroStatus(state,h,d.originCityId);
   if(reason||militaryEnergy(h)<marchEnergyCost(state,d))return toast(reason||'Không đủ hành lực.','warning');
   if(d.commanderIds.includes(id))d.commanderIds=d.commanderIds.filter(x=>x!==id);
   else{
    const owned=sum(h.sourceSquad)>0;
    if(!owned&&!sum(reserveOf(state,cityOf(state,d.originCityId))))return toast('Không có quân dự bị.','warning');
    if(owned!==d.sourceOwned){d.sourceOwned=owned;d.commanderIds=[];d.troopId='';toast(owned?'Đã chuyển sang quân đã phối.':'Đã chuyển sang quân dự bị.');}
    if(d.commanderIds.length>=deploymentCapacity(state))return toast('Đã đủ số thần tiên xuất trận.','warning');
    d.commanderIds.push(id);
   }
   return render();
  }
  if(b.hasAttribute('data-wc-max')){d.count=quoteDispatchTroops(getState(),d.originCityId,d.commanderIds,d.troopId);return render();}
  if(b.hasAttribute('data-wc-review'))return review();
  if(b.hasAttribute('data-wc-confirm')&&reviewed){
   clearTimeout(quoteTimer);
   inFlight=true;b.disabled=true;try{const a=militaryAction(getState(),d),q=militaryPreview(getState(),a);
    if(JSON.stringify(a)!==JSON.stringify(reviewed.action)||quoteKey(q)!==quoteKey(reviewed.quote)){inFlight=false;showQuote(a,q);toast('Thông số đã đổi. Kiểm tra lại trước khi xuất chinh.','warning');return;}
    const {type,...data}=a;const ok=await perform(type,data);if(ok&&type==='march'){const out=dialog.querySelector('[data-wc-output]');if(out){out.textContent='Đạo quân đã xuất chinh.';out.dataset.error='false';}b.textContent='Đã xuất chinh';/* Keep the modal in the top layer during the double-click window: no map click-through. */setTimeout(()=>{inFlight=false;close();},350);return;}inFlight=false;if(ok)close();else scheduleReview();
   }catch(err){inFlight=false;feedback(err.message,true);}
  }
 });
 render();dialog.showModal();
}
