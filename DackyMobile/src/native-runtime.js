import {syncHeroExperience} from './hero-ux.js';
import {studioAccent,studioPanelOpen} from './visual-studio.js';
import {syncSharedSceneRaster,sharedRasterPath} from './ui-raster.js';
/** Desktop presentation profile. Product skin shares the canonical Save; QA stays isolated. */
export function resolveUiProfile(mode, desktop) {
  return {native: Boolean(desktop),
    isolated: Boolean(desktop && mode === 'native')};
}
const desktop = globalThis.matchMedia?.('(min-width: 1024px) and (min-height: 600px)').matches ?? false;
const profile = resolveUiProfile(globalThis.location ? new URLSearchParams(globalThis.location.search).get('ui') : null, desktop);
export const nativePreview = profile.native;
export const isolatedNativePreview = profile.isolated;

const positions = new Map();
const panelsByView = new Map();
const mountainQueries = new Map();
export function resetPlayerNavigation(){positions.clear();panelsByView.clear();mountainQueries.clear();researchChoice=undefined;Object.assign(r3ReportState,{query:'',outcome:'all',day:'',page:0,selected:null});Object.assign(r3QuestState,{query:'',claimable:false});sourceSelection='';}
export function playerTabKey(label,marketPage=''){return marketPage?'market:'+marketPage:String(label||'').replace(/\s+·\s+[\d.,\s]+(?:Xu|thẻ|mục)?\s*$/u,'').trim();}
let researchChoice;
let tooltip;
let clearDetachedTooltip=()=>{};

function node(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text) element.textContent = text;
  return element;
}

export function initNativePreview() {
  if (!desktop) return;
  if (isolatedNativePreview) {
    const canonical = new URL(location.href);
    canonical.searchParams.delete('ui');
    const link = node('a','native-exit','Thoát xem trước QA');
    link.href=canonical.href;
    link.addEventListener('click',()=>{canonical.hash=location.hash;link.href=canonical.href;});
    document.querySelector('.topbar')?.append(link);
  }
  if (!nativePreview) return;
  document.body.classList.add('native-ui');

  tooltip = node('div', 'native-tooltip');
  tooltip.role = 'tooltip';
  tooltip.id = 'native-tooltip';
  tooltip.hidden = true;
  document.body.append(tooltip);
  let owner, heroPinned=false;
  const close = () => {
    if (owner) {
      if (owner.dataset.nativeDescription) owner.setAttribute('aria-describedby', owner.dataset.nativeDescription);
      else owner.removeAttribute('aria-describedby');
      delete owner.dataset.nativeDescription;
    }
    owner = null;
    heroPinned=false;delete tooltip.dataset.pinned;
    tooltip.hidden = true;
    tooltip.classList.remove('gear-tooltip');
    delete tooltip.dataset.tipScope;
    for(const key of ['itemTier','itemRank','itemRankBand','itemStars','itemGems','itemFamily','itemOrigin'])delete tooltip.dataset[key];
    tooltip.classList.remove('gear-tip-dense','gear-tip-long');
    if(tooltip.parentNode!==document.body)document.body.append(tooltip);
  };
  clearDetachedTooltip=()=>{if(owner&&(!owner.isConnected||!owner.getClientRects().length||owner.closest('[hidden],dialog:not([open])')))close()};
  document.addEventListener('close',event=>{if(owner&&event.target.contains?.(owner))close()},true);
  const open = event => {
    const target = event.target.closest('[data-gear-tip]')||event.target.closest('[data-item-tip]')||event.target.closest('[data-native-tip]');
    if (heroPinned || !target || target === owner) return;
    if (target.matches('[aria-current="page"]') && event.type==='pointerover') return;
    close();
    owner = target;
    const itemText=target.dataset.gearTip||target.dataset.itemTip;
    if(target.closest('.hero01-studio,.h01-ux-dialog,#hero-potential-preview,.g08-artifact-action-dialog'))tooltip.dataset.tipScope='hero';
    if(itemText){
      tooltip.classList.add('gear-tooltip');tooltip.dataset.itemTier=target.dataset.itemTier||'1';
      for(const key of ['itemRank','itemRankBand','itemStars','itemGems','itemFamily','itemOrigin'])if(target.dataset[key]!=null)tooltip.dataset[key]=target.dataset[key];
      const [rawName,meta,...rawRows]=itemText.split('\n'),heroTip=tooltip.dataset.tipScope==='hero',name=heroTip&&Number(target.dataset.itemRank||0)?rawName.replace(/ \+\d+$/,''):rawName,rows=heroTip?rawRows.filter(row=>!row.startsWith('Cường hóa +')):rawRows,header=node('div','gear-tip-header'),identity=node('div','gear-tip-identity');
      const art=target.matches('img[data-item-art-id]')?target:target.querySelector('img[data-item-art-id]')||(target.matches('img')?target:null);
      if(art){const frame=node('span','gear-tip-icon-frame'),image=node('img','gear-tip-icon');image.src=art.currentSrc||art.src;image.alt='';const crop=art.style.objectViewBox||getComputedStyle(art).objectViewBox;if(crop&&crop!=='none')image.style.objectViewBox=crop;image.style.objectFit='contain';image.style.objectPosition='center';frame.append(node('span','gear-tip-sigil'),image,node('span','gear-tip-sparks'));header.append(frame);}
      if(!heroTip)identity.append(node('div','gear-tip-family',target.dataset.itemFamilyLabel||'Bảo vật'));
      identity.append(node('strong','gear-tip-name',name),node('div','gear-tip-meta',meta||''));
      const rank=Number(target.dataset.itemRank||0),stars=Number(target.dataset.itemStars||0),colors=(target.dataset.itemGemColors||'').split(' ').filter(Boolean);
      if(rank||stars||colors.length){
        const progress=node('div','gear-tip-progress');
        if(rank)progress.append(node('span','gear-tip-rank',(heroTip?'Cường hóa ':'')+'+'+rank));
        if(stars){if(heroTip)progress.append(node('strong','h01-tooltip-star-count','★ '+stars));else{const s=node('span','gear-tip-stars','★'.repeat(Math.min(stars,15)));s.setAttribute('aria-label',stars+' sao');progress.append(s);}}
        if(colors.length){const gems=node('span','gear-tip-sockets');for(const color of colors){const g=node('i','gear-socket','◆');g.dataset.gemColor=color;gems.append(g);}progress.append(gems);}
        identity.append(progress);
      }
      header.append(identity);
      const content=node('div','gear-tip-content');
      let group='facts';for(const row of rows){if(!row)continue;
        if(['Chỉ số gốc:','Công dụng:','Hồ sơ nguồn:'].includes(row)){group=row==='Chỉ số gốc:'?'stats':row==='Công dụng:'?'effect':'source';content.append(node('div','gear-tip-section',row));continue;}
        if(row.startsWith('Đang dùng · ')){group='compare';content.append(node('div','gear-tip-section',row));continue;}
        if(row.startsWith('Nhấp')||row.startsWith('Giá:')||row.startsWith('Điều kiện:')||row.startsWith('D08')){group='facts';}
        const r=node('div','gear-tip-row',row);r.dataset.group=group;content.append(r);
      }
      tooltip.replaceChildren(header,content);
      if(rows.length>12)tooltip.classList.add('gear-tip-dense');
    }else tooltip.textContent = target.dataset.nativeTip;
    if(tooltip.dataset.tipScope==='hero'){tooltip.append(node('small','h01-pin-hint','Giữ: chuột phải / I'));tooltip.setAttribute('aria-live','polite')}else tooltip.removeAttribute('aria-live');
    const dialog=target.closest('dialog[open]');if(dialog)dialog.append(tooltip);
    tooltip.hidden = false;
    if(itemText&&tooltip.scrollHeight>innerHeight-20)tooltip.classList.add('gear-tip-dense');
    if(itemText&&tooltip.scrollHeight>innerHeight-20){tooltip.classList.add('gear-tip-long');if(tooltip.dataset.tipScope!=='hero')tooltip.append(node('div','gear-tip-overflow-note','Hồ sơ dài · xem chi tiết trong thao tác vật phẩm hoặc Thư tịch'));}
    const bounds = target.getBoundingClientRect(),w=tooltip.offsetWidth,h=tooltip.offsetHeight;
    const clamp=(v,limit)=>Math.max(10,Math.min(v,limit-10));
    const side=itemText&&bounds.right+w+9<=innerWidth;
    const other=itemText&&bounds.left-w-9>=0;
    const left=side?bounds.right+8:other?bounds.left-w-8:bounds.left;
    const top=side||other?bounds.top:bounds.bottom+h+8>innerHeight?bounds.top-h-7:bounds.bottom+7;
    tooltip.style.left=clamp(left,innerWidth-w)+'px';
    tooltip.style.top=clamp(top,innerHeight-h)+'px';
    target.dataset.nativeDescription = target.getAttribute('aria-describedby') || '';
    const descriptions = [target.dataset.nativeDescription, tooltip.id].filter(Boolean).join(' ');
    target.setAttribute('aria-describedby', descriptions);
  };
  const leave = event => {
    if (!heroPinned && owner?.contains(event.target) && !owner.contains(event.relatedTarget)) close();
  };
  document.body.addEventListener('pointerover',open);
  document.body.addEventListener('focusin',open);
  document.body.addEventListener('pointerout',leave);
  document.body.addEventListener('focusout',leave);
  // Existing city drawer only; no generic mutation observer or repeated tick.
  document.addEventListener('toggle',event=>{if(event.target.matches?.('.city-management-drawer[open]'))studioPanelOpen(event.target);},true);
  const pinHeroTip=event=>{if(event.target.matches?.('input,textarea,select,[contenteditable=true]'))return false;const target=event.target.closest?.('[data-gear-tip],[data-item-tip],[data-native-tip]');if(!target?.closest('.hero01-studio,.h01-ux-dialog,#hero-potential-preview,.g08-artifact-action-dialog'))return false;if(!target)return false;if(heroPinned){close();return true;}if(owner!==target)open({target,type:'focusin'});if(owner===target&&tooltip.dataset.tipScope==='hero'){heroPinned=true;tooltip.dataset.pinned='true';const hint=tooltip.querySelector('.h01-pin-hint');if(hint)hint.textContent='Esc · Đóng';return true;}return false;};
  document.body.addEventListener('contextmenu',event=>{if(pinHeroTip(event))event.preventDefault()});
  document.body.addEventListener('click',event=>{if(!heroPinned||!tooltip.contains(event.target))close()});
  document.addEventListener('scroll',event=>{if(!heroPinned||!tooltip.contains(event.target))close()},true);
  document.addEventListener('keydown',event=>{if(event.key==='Escape')close();else if(!event.repeat&&event.key.toLowerCase()==='i'&&pinHeroTip(event))event.preventDefault()});
}

function transferTooltip(element) {
  if(element?.closest('.hero01-studio')&&(element.dataset.gearTip||element.dataset.itemTip||element.dataset.nativeTip))element.setAttribute('aria-keyshortcuts','I');
  if (!element?.title) return;
  if(!element.dataset.gearTip&&!element.dataset.itemTip)element.dataset.nativeTip = element.title;
  if (element.matches('button') && !element.textContent.trim() && !element.hasAttribute('aria-label')) {
    element.setAttribute('aria-label',element.title);
  }
  if (element.classList.contains('resource-pill')) element.tabIndex = 0;
  element.removeAttribute('title');
}

export function decorateNativeShell() {
  if (!nativePreview) return;
  // A periodic HUD refresh must not hide an open tooltip or discard keyboard focus.
  const nav = document.querySelector('#primary-nav');
  for (const first of ['domain','campaign','service']) {
    nav?.querySelector(`[data-nav-group="${first}"]`)?.classList.add('native-group-start');
  }
  document.querySelectorAll('#resource-strip .resource-pill, #primary-nav .nav-item').forEach(transferTooltip);
}

function panelTitle(panel) {
  const heading = panel.querySelector(':scope > .panel-title, :scope > header h2, :scope > h2, :scope > h3');
  return heading?.firstChild?.textContent.trim();
}

function deckSections(scene, view) {
  if (view==='settings') return [...scene.querySelectorAll('.settings-grid > .panel'), ...scene.querySelectorAll(':scope > .panel')];
  if (view==='market') return [...scene.querySelectorAll('.world-layout > .panel, .world-layout > aside > .panel, :scope > .panel')];
  if (view==='pve') return [...scene.children].filter(panel=>!panel.matches('.divider') &&
    !panel.matches('.march-journey') && (panelTitle(panel) || panel.matches('.pve-briefings')));
  if (view==='tech') return [...scene.querySelectorAll('.academy-screen > .academy-research, .academy-screen > .panel')];
  if (view==='quests' || view==='library') return [...scene.querySelectorAll(':scope > .panel')];
  return [];
}

function preparePveControls(scene,deck,pages) {
  const fields = scene.querySelector('#pve-unit')?.closest('.field-row');
  if (!fields) return;
  const tray = node('section','native-march-tray');
  tray.setAttribute('aria-label','Chuẩn bị xuất chiến');
  const supports = fields.nextElementSibling;
  tray.append(node('strong','','Chuẩn bị xuất chiến'),fields);
  if (supports?.matches('.march-support')) tray.append(supports);
  deck.classList.add('native-deck-march');
  deck.insertBefore(tray,pages);
}

function organizeResearch(scene) {
  const cards = [...scene.querySelectorAll('.tech-card')];
  const layout = cards[0]?.parentElement;
  if (!layout || cards.some(card=>card.parentElement!==layout)) return;
  layout.classList.add('native-research-layout');
  const list = node('nav','native-research-list');
  list.setAttribute('aria-label','Ngành khoa kỹ');
  const detail = node('div','native-research-detail');
  const options = cards.map((card,index)=>{
    const name = card.querySelector('h3')?.textContent;
    const title = card.querySelector('.tag')?.textContent;
    const key = card.querySelector('[data-action="research"]')?.dataset.tech || String(index);
    const button = node('button','native-research-choice');
    button.type = 'button';button.dataset.researchChoice=key;
    const artwork = card.querySelector('img');
    if (artwork) button.append(artwork.cloneNode());
    button.append(node('b','',name),node('small','',title));
    const state=card.dataset.studyStatus;if(state){button.dataset.studyStatus=state;button.append(node('span','p08-study-state',({ready:'Có thể nâng',locked:'Chưa đủ',running:'Đang chạy',max:'Tối đa'})[state]||''));}
    button.onclick = ()=>choose(key);
    return {card,button,key,group:card.dataset.ux170TechGroup||'strategy'};
  });
  function choose(key) {
    researchChoice=key;
    for (const option of options) {
      option.card.hidden=option.key!==key;
      option.button.setAttribute('aria-pressed',String(option.key===key));
    }
  }
  // Classify by the existing technology effect, not invented prerequisite arrows.
  for(const [group,label] of [['economy','Kinh tế & xây dựng'],['military','Quân sự & hành quân'],['strategy','Trinh sát']]){const items=options.filter(o=>o.group===group);if(!items.length)continue;const section=node('section','ux170-tech-branch'),header=node('h4','',label+' · '+items.length),grid=node('div','ux170-tech-choices');section.append(header,grid);for(const item of items){grid.append(item.button);detail.append(item.card)}list.append(section)}
  layout.append(list,detail);
  choose(options.some(item=>item.key===researchChoice)?researchChoice:options[0].key);
}

/** Keeps real controls and their existing event delegation, even across deck tabs. */
function installDeck(scene, view) {
  const sections = deckSections(scene,view);
  if (sections.length < 2) return;
  const parent = view==='tech' ? sections[0].parentElement : scene;
  const deck = node('div','native-deck'+(['quests','pve','settings'].includes(view)?' ux170-side-deck':''));deck.dataset.ux170Deck=view;
  const nav = node('div','native-deck-tabs');
  const pages = node('div','native-deck-pages');
  nav.role = 'tablist';
  nav.setAttribute('aria-label','Chức năng trong màn');
  deck.append(nav,pages);
  if (view==='tech') parent.insertBefore(deck,sections[0]);
  else if (view==='pve' && scene.querySelector(':scope > .march-journey')) {
    scene.querySelector(':scope > .march-journey').after(deck);
  } else parent.prepend(deck);

  const tabs = [];
  const wrappers = [];
  const keys = [];
  const labels = new Map([
    ['pve-selector-title','Thử thách'],
    ['pve-briefings','Việc trong ngày'],
    ['academy-research','Các ngành khoa kỹ'],
  ]);
  sections.forEach((section,index)=>{
    const label = [...labels].find(([className])=>section.classList.contains(className))?.[1]
      || panelTitle(section)
      || (section.classList.contains('live-events') ? 'Sự kiện' : '');
    if (!label) return;

    const pane = node('div','native-deck-page');
    pane.role = 'tabpanel';
    pane.id = `native-${view}-panel-${index}`;
    pane.tabIndex = 0;
    const marketLabels=view==='market'?{'Thị trường Triều Ca':'Đổi tài nguyên','Thương hội pháp bảo':'Pháp bảo','Hợp ngọc D04':'Hợp ngọc','Chiến công → trang bị':'Chiến lợi phẩm'}:{};
    const questLabels=view==='quests'?{'Chỉ dẫn chính tuyến D07':'Việc cần làm','Chính tuyến D07':'Chính tuyến','Chiến công → trang bị':'Đổi thưởng','Hồ sơ nhiệm vụ legacy':'Tra cứu cũ','Sự kiện':'Hoạt động'}:{};
    const shortLabels=view==='pve'?{'Tuyến chinh phục':'Boss & Bất Chu','Đội hình thần tiên':'Đội hình','Tiến trình PvE':'Thành tích','Chiến công → trang bị':'Đổi thưởng','Việc trong ngày':'Hằng ngày'}:view==='settings'?{'Tùy chỉnh trải nghiệm':'Trải nghiệm','Sao lưu và chuyển thiết bị':'Lưu & khôi phục','Kết nối và quyền riêng tư':'Kết nối','Tình trạng bản phát hành':'Phiên bản','Hình đại diện & viền':'Mỹ phẩm','Ghi nhận phiên bản dữ liệu':'Dữ liệu nguồn'}:view==='quests'?{'Ba hướng tiến trình':'Mục tiêu dài hạn','Thưởng bảo lưu':'Thưởng chờ kho','Săn trang bị':'Săn đồ'}:{};
    const displayLabel=marketLabels[label]||questLabels[label]||shortLabels[label]||(view==='quests'&&label.startsWith('Hồ sơ nhiệm vụ legacy')?'Tra cứu cũ':label);
    const button = node('button','native-deck-tab',displayLabel);
    if(['quests','pve','settings'].includes(view))button.setAttribute('aria-label',label);
    if(view==='market'){button.setAttribute('aria-label',label);button.dataset.marketSearch=String(/Thương Thành|Đổi vật phẩm|Thương hội pháp bảo|Hợp ngọc/.test(label));}
    button.type = 'button';
    button.role = 'tab';
    button.id = `native-${view}-tab-${index}`;
    button.setAttribute('aria-controls',pane.id);
    button.title=label;
    if(['pve','quests','settings'].includes(view)){
      const count=section.querySelectorAll('button[data-action]:not(:disabled)').length;
      if(count&&view!=='settings'){const mark=node('span','ux170-tab-count',String(count));mark.title='Số thao tác khả dụng trong mục';mark.setAttribute('aria-hidden','true');button.append(mark);}
    }
    pane.setAttribute('aria-labelledby',button.id);
    nav.append(button);
    pages.append(pane);
    pane.append(section);
    const baseKey=playerTabKey(label,section.dataset.marketPage||''),key=keys.includes(baseKey)?baseKey+':'+keys.filter(k=>k===baseKey||k.startsWith(baseKey+':')).length:baseKey;
    button.dataset.tpeTabKey=key;pane.dataset.tpeTabKey=key;keys.push(key);
    tabs.push(button);
    wrappers.push(pane);
  });

  function choose(index, focus=false) {
    if(!tabs[index])return;
    panelsByView.set(view,keys[index]);
    tabs.forEach((tab,i)=>{
      const active = i===index;
      tab.setAttribute('aria-selected',String(active));
      tab.tabIndex = active ? 0 : -1;
      wrappers[i].hidden = !active;
    });
    const key = view + ':' + keys[index];
    pages.scrollTop = positions.get(key) || 0;
    if (focus) tabs[index]?.focus({preventScroll:true});
    const selected=tabs[index];if(selected){const a=selected.getBoundingClientRect(),b=nav.getBoundingClientRect();if(nav.scrollWidth>nav.clientWidth){if(a.left<b.left)nav.scrollLeft+=a.left-b.left-4;else if(a.right>b.right)nav.scrollLeft+=a.right-b.right+4;}if(nav.scrollHeight>nav.clientHeight){if(a.top<b.top)nav.scrollTop+=a.top-b.top-4;else if(a.bottom>b.bottom)nav.scrollTop+=a.bottom-b.bottom+4;}}
  }

  tabs.forEach((tab,i)=>tab.onclick = ()=>{const changed=tab.getAttribute('aria-selected')!=='true';choose(i);if(changed)studioAccent(tab);});
  nav.addEventListener('keydown',event=>{
    const index = tabs.indexOf(event.target);
    if (index<0) return;
    const direction = {ArrowLeft:-1,ArrowRight:1,ArrowUp:-1,ArrowDown:1}[event.key];
    const next = event.key==='Home' ? 0 : event.key==='End' ? tabs.length-1
      : direction && (index+direction+tabs.length)%tabs.length;
    if (next===undefined) return;
    event.preventDefault();
    choose(next,true);
  });
  pages.addEventListener('scroll',()=>positions.set(view+':'+panelsByView.get(view),pages.scrollTop),{passive:true});
  const current=keys.indexOf(panelsByView.get(view));
  choose(current>=0?current:0);
  if (view==='pve') preparePveControls(scene,deck,pages);
  for (const link of scene.querySelectorAll('a[href^="#"]')) link.addEventListener('click',event=>{
    const target = document.getElementById(link.hash.slice(1));
    const index = wrappers.findIndex(wrapper=>wrapper.contains(target));
    if (index<0) return;
    event.preventDefault();
    choose(index);
    target.scrollIntoView({block:'nearest'});
  });
  // The market aside acted as a column of panels. Remove its empty layout shell.
  if (view==='market') {
    const shell = scene.querySelector(':scope > .world-layout:not(.map02-r4)');
    const aside = shell?.querySelector(':scope > aside');
    if (aside && !aside.children.length) aside.remove();
    if (shell && !shell.children.length) shell.remove();
  }
}

// R3: local presentation state only; never change a report, quest, troop or save.
const REPORT_PAGE_SIZE=8;
const r3ReportState={query:'',outcome:'all',day:'',page:0,selected:null};
export function focusPlayerReport(id,index=0){Object.assign(r3ReportState,{query:'',outcome:'all',page:Math.floor(Math.max(0,index)/REPORT_PAGE_SIZE),selected:String(id)});}
const r3QuestState={query:'',claimable:false};
const r3Normalize=value=>String(value??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\u0111/g,'d').trim();

function r3Toolbar(label){
  const toolbar=node('div','native-r3-toolbar');
  toolbar.setAttribute('role','group');toolbar.setAttribute('aria-label',label);
  return toolbar;
}
function r3Search(label,value){
  const input=node('input','input native-r3-search');input.type='search';
  input.setAttribute('aria-label',label);input.placeholder=label;input.value=value;return input;
}
function r3Status(){const status=node('small','native-r3-status');status.setAttribute('role','status');status.setAttribute('aria-live','polite');return status;}
function r3PageButton(label){const button=node('button','button ghost small',label);button.type='button';return button;}

function organizeR3Reports(scene){
  const list=scene.querySelector('.report-list');if(!list||list.previousElementSibling?.classList.contains('native-r3-report-tools'))return;
  const cards=[...list.querySelectorAll(':scope > .report-card')];if(!cards.length)return;
  const toolbar=r3Toolbar('Lọc chiến báo');toolbar.classList.add('native-r3-report-tools');
  const search=r3Search('Tìm mục tiêu, chỉ huy, vật phẩm',r3ReportState.query);
  const day=node('input','input native-r3-date');day.type='date';day.value=r3ReportState.day||'';day.setAttribute('aria-label','Ngày chiến đấu');day.title='Lọc ngày chiến đấu theo giờ thiết bị';
  const clearDay=r3PageButton('Mọi ngày');clearDay.dataset.reportClearDay='1';
  const outcome=node('select','input native-r3-select');outcome.setAttribute('aria-label','K\u1ebft qu\u1ea3 chi\u1ebfn \u0111\u1ea5u');
  for(const [value,label] of [['all','M\u1ecdi k\u1ebft qu\u1ea3'],['win','\u0110\u1ea1i th\u1eafng'],['loss','Thua / rút lui'],['neutral','Quân vụ']]){const opt=node('option','',label);opt.value=value;outcome.append(opt);}
  outcome.value=r3ReportState.outcome;
  const prev=r3PageButton('Trang tr\u01b0\u1edbc'),next=r3PageButton('Trang sau'),status=r3Status();
  toolbar.setAttribute('aria-label','L\u1ecdc chi\u1ebfn b\u00e1o');toolbar.append(search,outcome,day,clearDay,prev,next,status);list.before(toolbar);
  const empty=node('div','empty-state native-r3-empty','Kh\u00f4ng c\u00f3 chi\u1ebfn b\u00e1o ph\u00f9 h\u1ee3p b\u1ed9 l\u1ecdc.');list.after(empty);
  const pageSize=REPORT_PAGE_SIZE;
  const rail=node('nav','p10-record-rail'),detail=node('div','p10-record-detail');
  rail.setAttribute('aria-label','Danh sách chiến báo');list.classList.add('p10-record-workspace');
  const rows=cards.map((card,index)=>({card,id:card.dataset.p10ReportId||String(index),title:card.querySelector('.report-head b')?.textContent||'Chiến báo',text:r3Normalize(card.textContent),outcome:card.querySelector('.report-result.win')?'win':card.querySelector('.report-result.loss')?'loss':'neutral'}));
  for(const row of rows)detail.append(row.card);
  list.append(rail,detail);
  function render(){
    const matched=rows.filter(row=>(r3ReportState.outcome==='all'||row.outcome===r3ReportState.outcome)&&(!r3ReportState.day||row.card.dataset.reportDay===r3ReportState.day)&&r3Normalize(row.text+' '+(row.card.dataset.reportCommanders||'')+' '+(row.card.dataset.reportKind||'')).includes(r3Normalize(r3ReportState.query)));
    const pages=Math.max(1,Math.ceil(matched.length/pageSize));r3ReportState.page=Math.max(0,Math.min(r3ReportState.page,pages-1));
    const pageRows=matched.slice(r3ReportState.page*pageSize,(r3ReportState.page+1)*pageSize);
    if(!pageRows.some(row=>row.id===r3ReportState.selected))r3ReportState.selected=pageRows[0]?.id??null;
    rail.replaceChildren();
    for(const row of pageRows){const btn=node('button','p10-record-choice');btn.type='button';btn.dataset.p10ReportChoice=row.id;btn.setAttribute('aria-pressed',String(row.id===r3ReportState.selected));const d=row.card.dataset;btn.dataset.outcome=row.outcome;
      const result=node('small','r21-rail-outcome',(row.card.querySelector('.report-result')?.textContent||'Quân vụ')+' · '+(d.reportKind||''));
      btn.append(node('b','',row.title),result);
      if(d.reportTime)btn.append(node('small','r21-rail-time',d.reportTime));
      if(d.reportCommanders)btn.append(node('small','r21-rail-commander',d.reportCommanders));
      if(d.reportSent&&d.reportSent!=='—')btn.append(node('small','r21-rail-force',d.reportSent+' quân xuất trận'));
      btn.title=[row.title,d.reportCommanders,d.reportTime].filter(Boolean).join(' · ');btn.onclick=()=>{r3ReportState.selected=row.id;render();detail.scrollTop=0;};rail.append(btn);}
    for(const row of rows)row.card.hidden=row.id!==r3ReportState.selected;
    list.hidden=!matched.length;
    empty.hidden=matched.length>0;prev.disabled=r3ReportState.page===0;next.disabled=r3ReportState.page+1>=pages;
    status.textContent=`${matched.length}/${cards.length} chi\u1ebfn b\u00e1o \u00b7 ${r3ReportState.page+1}/${pages}`;
  }
  search.addEventListener('input',()=>{r3ReportState.query=search.value;r3ReportState.page=0;render();});
  outcome.addEventListener('change',()=>{r3ReportState.outcome=outcome.value;r3ReportState.page=0;render();});
  day.addEventListener('change',()=>{r3ReportState.day=day.value;r3ReportState.page=0;render();});
  clearDay.onclick=()=>{day.value='';r3ReportState.day='';r3ReportState.page=0;render();};
  prev.addEventListener('click',()=>{r3ReportState.page--;render();});next.addEventListener('click',()=>{r3ReportState.page++;render();});render();
}

function organizeR3Quests(scene){
  const section=[...scene.querySelectorAll('.panel')].find(panel=>panel.querySelector(':scope > .panel-title')?.textContent.includes('Ch\u00ednh tuy\u1ebfn D07'));
  const body=section?.querySelector(':scope > .panel-body');if(!body||body.querySelector('.native-r3-quest-tools'))return;
  const groups=[...body.querySelectorAll(':scope > details')],cards=groups.flatMap(group=>[...group.querySelectorAll('.quest-card')]);if(!cards.length)return;
  const toolbar=r3Toolbar('L\u1ecdc nhi\u1ec7m v\u1ee5');toolbar.classList.add('native-r3-quest-tools');
  const search=r3Search('T\u00ecm nhi\u1ec7m v\u1ee5',r3QuestState.query),label=node('label','native-r3-toggle'),checkbox=node('input');checkbox.type='checkbox';checkbox.checked=r3QuestState.claimable;label.append(checkbox,node('span','','C\u00f3 th\u1ec3 nh\u1eadn'));
  const status=r3Status();toolbar.append(search,label,status);body.prepend(toolbar);
  const empty=node('div','empty-state native-r3-empty','Kh\u00f4ng c\u00f3 nhi\u1ec7m v\u1ee5 ph\u00f9 h\u1ee3p b\u1ed9 l\u1ecdc.');body.append(empty);
  let savedOpen=null;
  function render(){
    const query=r3Normalize(r3QuestState.query),filtering=Boolean(query||r3QuestState.claimable);
    if(filtering&&!savedOpen)savedOpen=groups.map(group=>group.open);
    let count=0;
    for(const card of cards){const action=card.querySelector('[data-action="claimD07Task"],[data-action="claimD07Cycle"]');const visible=r3Normalize(card.textContent).includes(query)&&(!r3QuestState.claimable||Boolean(action&&!action.disabled));card.hidden=!visible;if(visible)count++;}
    for(const [i,group] of groups.entries()){
      const visible=[...group.querySelectorAll('.quest-card')].some(card=>!card.hidden);group.hidden=!visible;
      if(filtering&&visible)group.open=true;else if(!filtering&&savedOpen)group.open=savedOpen[i];
    }
    if(!filtering)savedOpen=null;empty.hidden=count>0;status.textContent=`${count}/${cards.length} nhi\u1ec7m v\u1ee5`;
  }
  search.addEventListener('input',()=>{r3QuestState.query=search.value;render();});checkbox.addEventListener('change',()=>{r3QuestState.claimable=checkbox.checked;render();});render();
}

// Comparative display only, based on the exact mobile-source roster and actual numeric fields.
// Shared rank for ties: SSS = rank 1, SS = rank 2-3, S = rank 4-5. No changes to combat.
function r3TroopRank(troop,roster,key){
  if(!troop?.mobileSourceId||troop[key]==null||!Number.isFinite(Number(troop[key])))return null;
  const peers=roster.filter(row=>row.mobileSourceId&&row[key]!=null&&Number.isFinite(Number(row[key])));
  if(peers.length<5||!peers.some(row=>row.id===troop.id))return null;
  const rank=1+peers.filter(row=>Number(row[key])>Number(troop[key])).length;
  return {rank,total:peers.length,grade:rank===1?'SSS':rank<=3?'SS':rank<=5?'S':null};
}
// Crop at original pixel density, then let CSS fit the isolated cell.
 // Cache only the seven source images; no new persistent art, no downsampling.
const inv10AtlasImages=new Map();
function hydrateInv10TroopArt(scene){
 for(const canvas of scene.querySelectorAll('canvas[data-inv10-atlas]')){
  if(canvas.dataset.inv10Ready)continue;
  canvas.dataset.inv10Ready='loading';
  const url=canvas.dataset.inv10Atlas;
  let pending=inv10AtlasImages.get(url);
  if(!pending){
   const img=new Image();img.src=url;
   pending=img.decode().then(()=>img);
   inv10AtlasImages.set(url,pending);
   pending.catch(()=>inv10AtlasImages.delete(url));
  }
  pending.then(img=>{
   if(!canvas.isConnected)return;
   const [col,row,cols,rows]=canvas.dataset.inv10Cell.split(',').map(Number);
   if(!Number.isInteger(col)||!Number.isInteger(row)||col<0||row<0||col>=cols||row>=rows)throw Error('Invalid troop crop');
   const x0=Math.round(img.naturalWidth*col/cols),x1=Math.round(img.naturalWidth*(col+1)/cols),
         y0=Math.round(img.naturalHeight*row/rows),y1=Math.round(img.naturalHeight*(row+1)/rows);
   canvas.width=x1-x0;canvas.height=y1-y0;
   const ctx=canvas.getContext('2d');ctx.imageSmoothingEnabled=false;
   ctx.drawImage(img,x0,y0,canvas.width,canvas.height,0,0,canvas.width,canvas.height);
   canvas.dataset.inv10Rect=[x0,y0,canvas.width,canvas.height].join(',');
   canvas.dataset.inv10Ready='true';
  }).catch(()=>{canvas.dataset.inv10Ready='error';canvas.setAttribute('aria-label',canvas.getAttribute('aria-label')+' · Không tải được ảnh');});
 }
}
function decorateR3Troops(scene,troops){
  hydrateInv10TroopArt(scene);
  const id=scene.querySelector('.b14-detail-art[data-army-troop]')?.dataset.armyTroop;
  const troop=troops.find(row=>row.id===id),stats=scene.querySelector('.b9-stats');if(!troop||!stats||stats.dataset.nativeRanked)return;
  const keys=new Map([['C\u00f4ng','attack'],['Th\u1ee7','defense'],['T\u1ea7m','range'],['T\u1ed1c','speed'],['Sinh l\u1ef1c','mobileLife']]);
  let count=0;
  for(const entry of stats.children){const key=keys.get(entry.firstChild?.textContent.trim());if(!key)continue;const result=r3TroopRank(troop,troops,key);if(!result?.grade)continue;
    const badge=node('small','native-stat-grade',result.grade);badge.dataset.grade=result.grade;badge.title=`H\u1ea1ng ${result.rank}/${result.total} trong danh m\u1ee5c Mobile c\u00f3 ch\u1ec9 s\u1ed1 n\u00e0y`;badge.setAttribute('aria-label',badge.title);entry.dataset.statKey=key;entry.dataset.statGrade=result.grade;entry.append(badge);count++;
  }
  stats.dataset.nativeRanked='true';if(count){const legend=node('p','native-rank-legend','SSS / SS / S · Hạng chỉ số');legend.title='Thế mạnh tương đối trong danh mục Mobile: SSS hạng 1, SS hạng 2–3, S hạng 4–5. Không phải phẩm chất hay buff.';stats.after(legend);}
}
function decorateR3(scene,view,troops=[]){
  if(view==='reports')organizeR3Reports(scene);
  if(view==='quests')organizeR3Quests(scene);
  if(view==='army')decorateR3Troops(scene,troops);
}


/** R4 view-only search helpers. No Save v4 mutations or economy changes. */
export function nativeMatches(query,...values) {
  const norm=value=>String(value??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/đ/g,'d').trim();
  const words=norm(query).split(/\s+/).filter(Boolean);
  const text=norm(values.flat(Infinity).join(' '));
  return words.every(word=>text.includes(word));
}

export function nativeRosterFilter(rows,query,assignment='all') {
  return rows.filter(({data,save})=>
    (assignment==='all'||(assignment==='assigned'&&!!save.assigned)||(assignment==='reserve'&&!save.assigned))&&
    nativeMatches(query,data.id,data.mobileSourceId,data.name,data.mobileFaction,data.mobileOccupation,data.role,save.level));
}

export function nativeRecruitFilter(hero,status,ownedIds,todayIds) {
  return status==='all'||(status==='owned'&&ownedIds.has(hero.id))||
    (status==='unowned'&&!ownedIds.has(hero.id))||(status==='offer'&&todayIds.has(hero.id));
}

let nativeCityTab='guide';
export function organizeNativeCity(scene) {
  const content=scene.querySelector('.city-drawer-content');
  if(content&&!content.querySelector('.native-city-tabs')){
    // Keep original panels, forms, buttons, and IDs; only reorganize their presentation.
    const sections=[...content.children];
    const known=[
      ['guide','Chỉ dẫn',sections.find(s=>s.classList.contains('tutorial-panel'))],
      ['satellites','Thành phụ',sections.find(s=>s.querySelector(':scope > .panel-title')?.textContent.includes('Quản lý thành phụ'))],
      ['policy','Quốc sách',sections.find(s=>s.matches('details')&&s.querySelector('summary')?.textContent.includes('Quốc sách'))],
      ['queue','Hàng chờ',sections.find(s=>s.querySelector(':scope > .panel-title')?.textContent.includes('Mệnh lệnh trong thành'))],
      ['governor','Thành chủ',sections.find(s=>s.querySelector(':scope > .panel-title')?.textContent.includes('Phủ quan'))],
      ['production','Sản xuất',sections.find(s=>s.classList.contains('production-list'))]
    ].filter(row=>row[2]);
    const board=content.closest('[data-golden="1"]');
    if(board){
      const art=globalThis.__DACKY_GOLDEN__,sites=[...board.querySelectorAll('.gold-site')];
      const atlas=node('section','gold-atlas'),summary=node('div','gold-census');
      summary.append(node('strong','','Nội thành I'));
      for(const [state,label] of [['built','Đã xây'],['building','Thi công'],['foundation','Chưa xây']]){
        summary.append(node('span','',label+'  '+sites.filter(x=>x.dataset.buildingState===state).length));
      }
      const menu=node('nav','court-districts'),index=node('div','court-places');
      menu.setAttribute('aria-label','Khu phố');
      atlas.append(summary,menu,index);
      const labels={capital:'Hoàng thành',civic:'Văn trị',trade:'Thương lộ',defense:'Tây doanh',reserve:'Đông phường'};
      for(const zone of [{id:'capital',plots:['citadel','wall']},...art.plan.zones]){
        const row=node('div','gold-ward'),choice=node('button','court-filter',labels[zone.id]);
        choice.type='button';choice.dataset.ward=zone.id;
        const count=zone.plots.filter(id=>sites.some(site=>site.dataset.site===id&&site.dataset.occupied==='true')).length;
        choice.append(node('small','',count+'/'+zone.plots.length));
        menu.append(choice);row.dataset.ward=zone.id;
        choice.addEventListener('click',()=>{
          for(const child of index.children)child.hidden=child!==row;
          for(const b of menu.children)b.setAttribute('aria-pressed',String(b===choice));
          index.scrollTop=0;
        });
        for(const id of zone.plots){
          const site=sites.find(x=>x.dataset.site===id);if(!site)continue;
          const link=node('button','gold-jump');link.type='button';
          const model=site.querySelector('img');
          const label=site.getAttribute('aria-label'),[title,level]=label.split(' · ');
          link.setAttribute('aria-label',label);link.title=label;
          link.append(model?model.cloneNode():node('b','','+'),node('span','',title));
          if(site.dataset.buildingState==='building')link.append(node('i','','Đang xây'));
          else if(model&&level)link.append(node('i','',level.replace('Cấp ','')));
          link.addEventListener('click',event=>{
            event.stopPropagation();site.click();
            const camera=board.querySelector('.art01-camera'),spot=site.getBoundingClientRect(),rect=camera.getBoundingClientRect();
            camera.scrollTop+=spot.y+spot.height*.58-rect.y-rect.height/2;
            site.focus({preventScroll:true});
          });
          row.append(link);
        }
        index.append(row);
      }
      menu.querySelector('[data-ward="civic"]').click();
      known.unshift(['atlas','Khu phố',atlas]);
    }
    const handled=new Set(known.map(row=>row[2]));
    const unknown=sections.filter(s=>!handled.has(s));
    if(known.length>1){
      const tabs=node('div','native-city-tabs');tabs.role='tablist';tabs.setAttribute('aria-label','Quản thành');
      const pages=node('div','native-city-pages');
      const items=known.map(([key,label,section])=>{
        const tab=node('button','native-deck-tab',label);tab.type='button';tab.role='tab';tab.id='native-city-tab-'+key;
        const page=node('section','native-city-page');page.role='tabpanel';page.id='native-city-page-'+key;
        tab.setAttribute('aria-controls',page.id);page.setAttribute('aria-labelledby',tab.id);
        page.append(section);pages.append(page);tabs.append(tab);
        if(key==='governor'){
          // City-only reflow of the real governor and administration controls.
          const card=section.querySelector('.governor-card[data-governor-city="capital"]');
          if(card){
            const body=card.parentElement,office=node('div','city175-office'),candidates=node('div','city175-candidates'),layout=node('div','city175-governor-layout');
            const title=card.querySelector(':scope > h4'),rules=card.querySelector(':scope > .governor-rules');
            for(const child of [...card.children]){
              if(child===title||child===rules)continue;
              (child.matches('.governor-active,.muted')?office:candidates).append(child);
            }
            layout.append(office,candidates);if(rules)card.insertBefore(layout,rules);else card.append(layout);
            if(board){
              // Keep each live form and its data bindings. Only one office task at a time.
              for(const person of candidates.querySelectorAll('.governor-candidate-card')){
                const choices=node('div','court-choices');
                const entries=person.querySelectorAll(':scope > details');
                for(const detail of entries){
                  const caption=detail.querySelector('summary');
                  if(caption)caption.textContent=detail.matches('[data-governor-mode-options]')?'Chọn chuyên môn':'So sánh hiệu quả';
                  detail.addEventListener('toggle',()=>{
                    if(detail.open)for(const other of entries)if(other!==detail)other.open=false;
                  });
                  choices.append(detail);
                }
                if(choices.childElementCount)person.append(choices);
              }
              const switcher=node('nav','court-appointments'),panes=[];
              switcher.setAttribute('aria-label','Điều hành Thành chủ');
              const modes=[['Bổ nhiệm','.governor-pick-heading,.governor-candidate-grid,.governor-empty,.governor-locked,.governor-blocked'],['Thủ thành','[data-governor-defense]'],['Hiệu quả','[data-governor-active-impact]']];
              for(const [label,selector] of modes){
                const children=Array.from(candidates.children).filter(x=>x.matches(selector));
                if(!children.length)continue;
                const pane=node('section','court-appointment'),btn=node('button','court-filter',label);btn.type='button';
                pane.append(...children);panes.push({btn,pane});switcher.append(btn);
                btn.addEventListener('click',()=>{
                  for(const item of panes){
                    item.pane.hidden=item.pane!==pane;
                    item.btn.setAttribute('aria-pressed',String(item.btn===btn));
                  }
                  if(label==='Hiệu quả')children[0].open=true;
                  candidates.scrollTop=0;
                });
              }
              candidates.prepend(switcher,...panes.map(x=>x.pane));panes[0]?.btn.click();
            }
            const admin=node('section','city175-administration'),adminTitle=node('h4','city175-admin-heading','Nội chính & dân cư');
            admin.append(adminTitle);for(const child of [...body.children])if(child!==card)admin.append(child);body.append(admin);
          }
        }
        if(section.matches('details'))section.open=true;
        return {key,tab,page};
      });
      if(unknown.length){
        const page=node('section','native-city-page');page.role='tabpanel';page.id='native-city-page-other';
        const tab=node('button','native-deck-tab','Khác');tab.type='button';tab.role='tab';tab.id='native-city-tab-other';
        tab.setAttribute('aria-controls',page.id);page.setAttribute('aria-labelledby',tab.id);page.append(...unknown);tabs.append(tab);pages.append(page);
        items.push({key:'other',tab,page});
      }
      function select(key,focus=false){
        const selected=items.find(item=>item.key===key)||items[0];nativeCityTab=selected.key;
        if(board)content.dataset.office=selected.key;
        for(const item of items){const active=item===selected;item.tab.setAttribute('aria-selected',String(active));item.tab.tabIndex=active?0:-1;item.page.hidden=!active;}
        if(focus)selected.tab.focus();
      }
      for(const item of items)item.tab.addEventListener('click',()=>{const changed=item.tab.getAttribute('aria-selected')!=='true';select(item.key);if(changed)studioAccent(item.tab);});
      tabs.addEventListener('keydown',event=>{
        const index=items.findIndex(item=>item.tab===event.target);if(index<0)return;
        const next=event.key==='Home'?0:event.key==='End'?items.length-1:event.key==='ArrowLeft'?(index+items.length-1)%items.length:event.key==='ArrowRight'?(index+1)%items.length:-1;
        if(next<0)return;event.preventDefault();select(items[next].key,true);
      });
      content.replaceChildren(tabs,pages);select(nativeCityTab);
    }
  }
  const directory=scene.querySelector('.art01-directory-body');
  if(directory&&!directory.querySelector('.native-city-search')){
    const sections=[...directory.querySelectorAll(':scope > section')],buttons=[...directory.querySelectorAll('[data-action="cityLocate"]')];
    if(!buttons.length)return;
    const form=node('div','native-city-search'),input=node('input','input');
    input.type='search';input.placeholder='Tìm công trình';input.setAttribute('aria-label','Tìm công trình trong thành');
    const count=node('small','native-search-count');count.role='status';
    form.append(input,count);directory.prepend(form);
    let purpose='all';
    const groups=node('nav','city174-purpose-tabs');groups.setAttribute('aria-label','Nhóm công trình');
    const groupButtons=[['all','Tất cả'],['capital','Trung tâm'],['economy','Kinh tế'],['military','Quân vụ'],['immortal','Tu tiên']].map(([key,label])=>{
      const btn=node('button','button ghost small',label);btn.type='button';btn.dataset.city174Filter=key;
      btn.addEventListener('click',()=>{purpose=key;filter()});groups.append(btn);return btn;
    });
    if(sections.some(s=>s.dataset.city174Purpose))form.after(groups);
    function filter(){
      let total=0;
      for(const button of buttons){
        const group=button.closest('[data-city174-purpose]')?.dataset.city174Purpose;
        button.hidden=(purpose!=='all'&&group!==purpose)||!nativeMatches(input.value,button.textContent,button.dataset.building);
        if(!button.hidden)total++;
      }
      for(const section of sections)section.hidden=![...section.querySelectorAll('[data-action="cityLocate"]')].some(button=>!button.hidden);
      for(const btn of groupButtons)btn.setAttribute('aria-pressed',String(btn.dataset.city174Filter===purpose));
      count.textContent=total+'/'+buttons.length+' công trình';
    }
    input.addEventListener('input',filter);filter();
  }
}

function organizeNativeMarket(scene){
  const search=scene.querySelector(':scope > .native-market-search'),deck=scene.querySelector(':scope > .native-deck');
  if(search&&deck){deck.classList.add('native-market-deck');const nav=deck.querySelector('.native-deck-tabs');nav.after(search);const sync=()=>{search.hidden=nav.querySelector('[aria-selected="true"]')?.dataset.marketSearch!=='true';deck.classList.toggle('p08-with-search',!search.hidden);};nav.addEventListener('click',sync);nav.addEventListener('keydown',sync);sync();}
}


/** R5 presentation filters: use source values and existing quotes. */
export function nativeArmyFilter(rows,query,availability,quote){
  return rows.filter(row=>nativeMatches(query,row.id,row.mobileSourceId,row.name,row.role,row.mobileFaction,row.tier)&&
    (availability==='all'||(availability==='open'&&!quote(row).locked)||(availability==='locked'&&!!quote(row).locked)));
}
export function nativeLandFilter(rows,query,resource,readView,resourceName){
  return rows.filter(row=>{
    const view=readView(row);
    return (resource==='all'||view.resource===resource)&&nativeMatches(query,row.id,row.name,row.kind,
      row.mapCol+','+row.mapRow,row.mapCol,row.mapRow,view.level,resourceName(view.resource));
  });
}
/** Filter real location options without silently switching the selected target. */
function organizeNativeMountain(scene){
  for(const select of scene.querySelectorAll('select[data-change="elflandSource"]')){
    if(select.previousElementSibling?.classList.contains('native-mountain-search'))continue;
    const options=[...select.options].map(option=>({element:option.cloneNode(true),text:option.textContent,value:option.value}));
    const selected=select.value,queryKey=select.id||'elfland';
    const bar=node('div','native-mountain-search native-search-form');
    const input=node('input','input');input.type='search';input.placeholder='Tìm Tiên Sơn theo tên, ID, cấp';input.setAttribute('aria-label','Tìm Tiên Sơn');input.value=mountainQueries.get(queryKey)||'';
    const count=node('small','native-search-count');count.setAttribute('role','status');
    const clear=node('button','button ghost small','Xóa');clear.type='button';
    bar.append(input,clear,count);select.before(bar);
    function filter(){
      mountainQueries.set(queryKey,input.value);
      const matches=options.filter(option=>nativeMatches(input.value,option.text,option.value));
      const selectedRow=options.find(option=>option.value===selected);
      const rows=matches.some(option=>option.value===selected)||!selectedRow?matches:[selectedRow,...matches];
      select.replaceChildren(...rows.map(option=>option.element.cloneNode(true)));
      select.value=selected;
      count.textContent=matches.length+'/'+options.length+' địa điểm'+(matches.some(row=>row.value===selected)?'':' · Giữ mục tiêu hiện tại');
    }
    input.addEventListener('input',filter);clear.addEventListener('click',()=>{input.value='';filter();input.focus()});filter();
  }
}


/** R6 view-only meter model: never invent an unknown cap. */
export function nativeMeterModel(value,max) {
  if(typeof value!=='number'||!Number.isFinite(value)||value<0)return null;
  const known=typeof max==='number'&&Number.isFinite(max)&&max>0;
  return {value,max:known?max:null,fill:known?Math.min(max,value):null};
}
function installNativeSkillPreview(scene){
  const root=scene.querySelector('.native-skill-preview'),play=root?.querySelector('[data-native-skill-preview]'),sprite=root?.querySelector('.native-skill-sprite'),status=root?.querySelector('[role=status]');
  if(!play||!sprite||!status)return;
  let timer;
  play.onclick=()=>{
    clearTimeout(timer);
    if(document.body.matches('.reduce-motion,.effects-off')||globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches){
      status.textContent='Hiệu ứng động đang tắt; không phát xem thử.';return;
    }
    sprite.classList.remove('playing');void sprite.offsetWidth;sprite.classList.add('playing');
    status.textContent='Đang xem thử hiệu ứng dùng chung; không thi triển.';
    timer=setTimeout(()=>{sprite.classList.remove('playing');status.textContent='Đã xem xong. Không tiêu hao hoặc thay đổi Save.';},Number(sprite.dataset.duration)||856);
  };
}
// P09: one selected activity; retain each real card and delegated actions.
const eventChoices=new Map();
function organizeNativeEvents(scene){
  const grid=scene.querySelector('.p2-event-grid');if(!grid)return;
  const cards=[...grid.children].filter(el=>el.classList.contains('p2-event-card'));if(!cards.length)return;
  const tab=scene.querySelector('[data-event-tab].active')?.dataset.eventTab||'activities';
  const list=node('nav','p09-event-list'),detail=node('div','p09-event-detail');
  list.setAttribute('aria-label','Danh sách hoạt động');
  const options=cards.map((card,i)=>{
    const name=card.querySelector('h3')?.textContent||'Hoạt động '+(i+1);
    const key=name+'#'+i,btn=node('button','p09-event-choice');btn.type='button';btn.dataset.eventChoice=String(i);
    const art=card.querySelector('.p2-event-illustration img');if(art)btn.append(art.cloneNode());else btn.append(node('span','p09-event-glyph','◆'));
    const enabled=[...card.querySelectorAll('button[data-action]:not(:disabled)')],claimable=enabled.filter(b=>/^claim|^chooseEventReward$/.test(b.dataset.action)).length,free=enabled.some(b=>b.dataset.action==='spinPrize'&&b.textContent.includes('miễn phí'));const copy=node('span','p09-event-choice-copy'),label=claimable?claimable+' mục có thể nhận':free?'Có lượt miễn phí':enabled.length?'Có thể tham gia':'Chưa có thao tác';btn.dataset.eventReady=String(!!claimable||free);copy.append(node('b','',name),node('small','p09-event-status',label));
    btn.append(copy);btn.onclick=()=>choose(key);list.append(btn);detail.append(card);return {card,key,btn};
  });
  function choose(key){eventChoices.set(tab,key);for(const opt of options){const active=opt.key===key;opt.card.hidden=!active;opt.btn.setAttribute('aria-pressed',String(active));}detail.scrollTop=0;}
  grid.classList.add('p09-event-workspace');grid.append(list,detail);
  const pending=options.find(o=>o.card.querySelector('[data-action="chooseEventReward"]'));
  choose(pending?.key||options.find(o=>o.key===eventChoices.get(tab))?.key||options[0].key);
}
// P10: preserve source data/provenance; select one canonical record at a time.
let sourceSelection='';
function organizeNativeLibrary(scene){
 const panel=scene.querySelector('.p10-source-panel'),list=panel?.querySelector('.source-entry-list');if(!list)return;
 const cards=[...list.querySelectorAll(':scope > .source-entry')];if(!cards.length)return;
 const rail=node('nav','p10-record-rail'),detail=node('div','p10-record-detail');
 rail.setAttribute('aria-label','Danh sách bản ghi nguồn');list.classList.add('p10-record-workspace');
 const options=cards.map((card,index)=>{
  const key=panel.dataset.p10SourceCategory+':'+card.dataset.p10SourceId+':'+index;
  const btn=node('button','p10-record-choice p10-source-choice');btn.type='button';btn.dataset.p10SourceChoice=String(index);
  const art=card.querySelector('.source-art img,.source-art .premium-icon');if(art)btn.append(art.cloneNode());
  const copy=node('span','p10-source-choice-copy');copy.append(node('b','',card.querySelector('h3')?.textContent||card.dataset.p10SourceId),node('small','',card.dataset.lib22Status||'Mã '+card.dataset.p10SourceId));btn.append(copy);
  btn.onclick=()=>choose(key);rail.append(btn);detail.append(card);return {key,btn,card};
 });
 function choose(key){sourceSelection=key;for(const opt of options){const active=opt.key===key;opt.card.hidden=!active;opt.btn.setAttribute('aria-pressed',String(active));}detail.scrollTop=0;}
 list.append(rail,detail);choose(options.some(opt=>opt.key===sourceSelection)?sourceSelection:options[0].key);
}
// COMPACT06: presentation-only compaction. Preserve all real controls, source notes,
 // and canonical item/quest/army data. Locked CITY, HERO01, map, battle and TRM05 are not touched.
const compactViews=new Set(['army','pve','tech','library','quests','events','market','reports','settings']);
const compactInfoArt='./assets/hero-raster-r1/icons/info.webp';
function compactDisclosure(details, label, visibleText=''){
  if(!details||details.classList.contains('compact06-disclosure'))return;
  const summary=details.querySelector(':scope > summary');if(!summary)return;
  const full=summary.textContent.trim()||label;
  const content=node('div','compact06-disclosure-content');
  for(const child of [...details.childNodes])if(child!==summary)content.append(child);
  const image=node('img','compact06-info-art');
  image.src=globalThis.__DACKY_EMBEDDED_ASSETS__?.[compactInfoArt]||compactInfoArt;
  image.alt='';image.setAttribute('aria-hidden','true');image.decoding='async';
  summary.replaceChildren(image);
  if(visibleText)summary.append(node('span','',visibleText));
  summary.setAttribute('aria-label',full);
  summary.title=full;
  details.append(content);
  details.classList.add('compact06-disclosure');
}
function compactLibrary(scene){
  const panel=scene.querySelector('.p10-source-panel'),body=panel?.querySelector(':scope > .panel-body');
  const toolbar=body?.querySelector(':scope > .source-library-toolbar'),note=body?.querySelector(':scope > .ux170-source-note');
  const list=body?.querySelector(':scope > .source-entry-list'),pager=body?.querySelector(':scope > .catalog-pages');
  if(!toolbar||!note||!list||!pager)return;
  const category=toolbar.querySelector('[data-source-category]'),categoryLabel=category?.closest('label');
  const search=toolbar.querySelector('form[data-form="source-search"]'),searchLabel=search?.querySelector('label[for="source-query"]');
  if(categoryLabel){
    // A select remains properly labelled; only its redundant visible caption is removed.
    category.setAttribute('aria-label','Danh mục hồ sơ nguồn');
    for(const child of [...categoryLabel.childNodes])if(child.nodeType===3&&child.textContent.trim())child.textContent='';
  }
  if(searchLabel)searchLabel.classList.add('compact06-sr-only');
  const query=search?.querySelector('input[name="query"]');if(query)query.placeholder='Tên, ID hoặc thuộc tính';
  const heading=panel.querySelector(':scope > .panel-title');
  if(heading){
    // Keep provenance and counts available verbatim, but stop dedicating a full row to them.
    note.append(heading);
    heading.classList.add('compact06-library-provenance');
  }
  compactDisclosure(note,'Phạm vi hồ sơ nguồn');
  toolbar.append(note);
  toolbar.classList.add('compact06-library-toolbar');
  if(list.classList.contains('p10-record-workspace')){
    // Keep pagination outside the scrollable record grid, in normal flow.
    list.before(pager);list.classList.add('compact06-library-records');
    pager.classList.add('lib22-pager');
  }else{
    list.before(pager);pager.classList.add('lib22-pager');
    list.classList.add('compact06-library-empty');
  }
  panel.classList.add('compact06-library');
}
function compactDeck(scene,view){
  for(const pane of scene.querySelectorAll('.native-deck-page[aria-labelledby]')){
    const tab=document.getElementById(pane.getAttribute('aria-labelledby'));
    const section=pane.firstElementChild;
    const heading=section?.querySelector(':scope > .panel-title');
    if(!tab||!heading||section.classList.contains('p10-source-panel'))continue;
    // Remove a row only when its entire content is already the tab's title.
    // Never hide counters, actions, contextual state or a genuinely different title.
    if(heading.querySelector('button,input,select,a,details,small,[data-action]'))continue;
    const title=heading.textContent.trim(),name=(tab.getAttribute('aria-label')||tab.title||tab.textContent).trim();
    if(title&&title===name){
      heading.classList.add('compact06-redundant-heading');
      heading.setAttribute('aria-hidden','true');
    }
  }
}
// COMPACT07: exact visual issues found in CI199/CI200 screenshots.
function compact07Inventory(scene,view,liveBattle){
  if(view!=='inventory'||liveBattle)return;
  const studio=scene.querySelector('.inventory05-studio');if(!studio)return;
  const dialog=studio.querySelector('.gear-action-dialog'),title=dialog?.querySelector('.p03-detail-heading h3');
  if(!title)return;
  for(const card of dialog.querySelectorAll('.inventory-item')){
    const name=card.querySelector(':scope > b');
    if(name&&name.textContent.trim()===title.textContent.trim()){
      name.classList.add('inv07-repeated-name');name.setAttribute('aria-hidden','true');
    }
    const notes=[...card.querySelectorAll(':scope > small')];
    const primary=notes.find(n=>!n.textContent.startsWith('Hồ sơ nguồn: ')&&!n.classList.contains('p3-hold'));
    for(const note of notes){
      if(!primary||!note.textContent.startsWith('Hồ sơ nguồn: '))continue;
      const original=note.textContent.slice('Hồ sơ nguồn: '.length).trim();
      const shown=primary.textContent.trim();
      if(original&&(shown===original||shown.endsWith(' · '+original))){
        note.classList.add('inv07-repeat-source');note.setAttribute('aria-hidden','true');
        primary.title='Hồ sơ nguồn';
      }
    }
  }
}
function compact07Unlocked(scene,view){
  if(view==='pve'){
    const tray=scene.querySelector('.native-march-tray');
    if(tray){
      for(const label of tray.querySelectorAll('label[for="pve-unit"],label[for="combat-mode"]')){
        const control=tray.querySelector('#'+label.htmlFor);
        if(control){control.setAttribute('aria-label',label.textContent.trim());label.classList.add('compact06-sr-only');}
      }
      tray.querySelector(':scope > strong')?.classList.add('compact06-sr-only');
    }
  }
  if(view==='quests'){
    for(const section of scene.querySelectorAll('.p09-guide-condition')){
      const heading=section.querySelector(':scope > b'),note=section.querySelector(':scope > small');
      if(heading?.textContent.trim()!=='Mục tiêu khả thi'||!note)continue;
      const row=node('div','compact07-quest-note-row'),details=node('details','compact07-quest-note'),summary=node('summary','','Cách xác định mục tiêu khả thi');
      section.prepend(row);row.append(heading,details);details.append(summary,note);compactDisclosure(details,'Cách xác định mục tiêu khả thi');
    }
  }
}

// COMMERCIAL08: screen-local visual hierarchy; all source data/actions remain in their original DOM.
const commercial08TabArt=Object.freeze({
 'quests':{'Việc cần làm':'quests','Mục tiêu dài hạn':'path','Hằng ngày':'clock','Hằng tuần':'clock','Thành tựu':'medal','Săn thần tiên':'heroes','Săn đồ':'armor','Chính tuyến':'scroll','Đổi thưởng':'chest','Tra cứu cũ':'library','Sự kiện Đắc Kỷ':'events','Thưởng chờ kho':'bag','Thưởng bảo lưu':'bag','Thăng quan':'medal'},
 'pve':{'Phong Thần Tháp':'pve','Chọn thử thách':'pve','Thử thách':'pve','Đổi thưởng':'chest','Hằng ngày':'clock','Boss & Bất Chu':'siege','Chinh phạt':'world','Đội hình':'army','Thành tích':'medal','Bất Chu · chuẩn bị hành quân':'formation'},
 'settings':{'Trải nghiệm':'settings','Lưu & khôi phục':'shield','Kết nối':'world','Phiên bản':'info','Mỹ phẩm':'heroes','Dữ liệu nguồn':'library'}
});
const commercial08Own=new Set(['path','clock','medal','scroll','bag','formation','shield','info']);
function commercial08Icon(key){
 const path=commercial08Own.has(key)?'./assets/hero-raster-r1/icons/'+key+'.webp':sharedRasterPath(key);
 if(!path)return null;
 const img=node('img','commercial08-tab-icon');img.src=globalThis.__DACKY_EMBEDDED_ASSETS__?.[path]||path;
 img.alt='';img.decoding='async';img.setAttribute('aria-hidden','true');img.dataset.commercial08Icon=key;
 return img;
}
function commercial08Workspace(scene,view){
 const mapping=commercial08TabArt[view];
 if(view==='quests'){
  const story=scene.querySelector('.g06-story-panel>.panel-title'),rank=scene.querySelector('.g06-rank-panel>.panel-title');
  for(const [el,label] of [[story,'Sổ thiên mệnh'],[rank,'Điện sắc phong']])if(el&&!el.dataset.g06DisplayTitle){el.dataset.g06DisplayTitle='true';const first=[...el.childNodes].find(n=>n.nodeType===3);if(first)first.nodeValue=label;}
 }
 if(mapping){
  for(const tab of scene.querySelectorAll('.native-deck-tabs>.native-deck-tab')){
   if(tab.querySelector('.commercial08-tab-icon'))continue;
   const label=[...tab.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join('').trim();
   const artKey=mapping[label];if(!artKey)continue;
   const icon=commercial08Icon(artKey);if(!icon)continue;
   const title=node('span','commercial08-tab-label',label);
   for(const child of [...tab.childNodes])if(child.nodeType===3)child.remove();
   tab.prepend(icon,title);
  }
 }
 if(view==='quests'){
  const guide=scene.querySelector('.p09-guide'),body=guide?.querySelector(':scope > .panel-body'),main=body?.querySelector(':scope > .p09-guide-main');
  if(main){
   const eyebrow=main.querySelector(':scope > small');
   if(eyebrow?.textContent.trim()==='HÀNH TRÌNH CHÍNH TUYẾN')eyebrow.classList.add('compact06-sr-only');
   for(const list of main.querySelectorAll(':scope > .quest-list')){list.classList.add('commercial08-quest-list');body.append(list);}
  }
 }
 if(view==='tech'){
  for(const card of scene.querySelectorAll('.p08-study-card[data-study-status="max"]')){
   const next=card.querySelector('.p08-study-upgrade>div:last-child');
   if(next&&next.querySelector('strong')?.textContent.trim()==='MAX'){
    next.classList.add('commercial08-complete');const label=next.querySelector('small');
    if(label)label.classList.add('compact06-sr-only');
    next.querySelector('b')?.classList.add('compact06-sr-only');
   }
  }
 }
 if(view==='reports'){
  const header=scene.querySelector('.p10-report-panel>.ux171-report-header'),totals=scene.querySelector('.p10-report-panel>.panel-body>.p10-report-totals');
  if(header&&totals){
   const title=header.querySelector(':scope > span'),button=header.querySelector(':scope > button');
   if(title&&button){title.classList.add('compact06-sr-only');header.insertBefore(totals,button);header.classList.add('commercial08-report-toolbar');}
  }
 }
 if(view==='market'){
  const h=scene.querySelector('.p08-exchange-header>div>h3'),hint=h?.nextElementSibling;
  if(h?.textContent.trim()==='Đổi tài nguyên'&&hint?.textContent.trim()==='Đưa tài nguyên bạn có, lấy tài nguyên bạn cần.'){
   h.title=hint.textContent;hint.classList.add('compact06-sr-only');h.classList.add('commercial08-exchange-title');
  }
 }
}

function compactNativeWorkspace(scene,view,liveBattle){
  const enabled=!liveBattle&&compactViews.has(view);
  scene.classList.toggle('compact06',enabled);
  compact07Inventory(scene,view,liveBattle);
  if(!enabled)return;
  if(view==='library')compactLibrary(scene);
  compactDeck(scene,view);
  compact07Unlocked(scene,view);
  commercial08Workspace(scene,view);
  if(view==='events'){
    const root=scene.querySelector('.p2-event-screen'),tabs=root?.querySelector(':scope > .p2-event-tabs'),notes=root?.querySelector(':scope > .ux170-event-notes');
    if(tabs&&notes){for(const note of notes.querySelectorAll(':scope > details'))compactDisclosure(note,'Thông tin sự kiện',note.classList.contains('p11-claim-capacity')?'Kho thưởng':'');tabs.append(notes);}
  }
  if(view==='reports'){
    const panel=scene.querySelector('.p10-report-panel'),heading=panel?.querySelector(':scope > .ux171-report-header'),note=panel?.querySelector('.r3-report-note');
    if(heading&&note){compactDisclosure(note,'Thông tin quyết toán trận chiến');heading.append(note);}
  }
  if(view==='army'){
    const form=scene.querySelector('.native-army-search'),count=scene.querySelector('.b9-list > .native-result-count');
    if(form&&count)form.append(count);
    const note=scene.querySelector('.b14-unit-data > .p4-source-note');
    if(note&&note.textContent.trim()==='Chỉ số cơ sở · chưa cộng hiệu ứng chiến đấu.'){
      const details=node('details','compact06-army-note'),summary=node('summary','','Chỉ số cơ sở');
      note.before(details);details.append(summary,note);compactDisclosure(details,'Chỉ số cơ sở','Chỉ số gốc');
    }
  }
  if(view==='tech'){
    const heading=scene.querySelector('.p08-study-heading'),hint=heading?.querySelector(':scope > span');
    if(hint&&hint.textContent.trim()==='Chọn một ngành để xem cấp tiếp theo'){
      heading.title=hint.textContent.trim();hint.classList.add('compact06-sr-only');
    }
  }
}

export function decorateNativeScreen(view, liveBattle, troops=[]) {
  if (!nativePreview) return;
  clearDetachedTooltip();
  const scene = document.querySelector('#scene');
  scene.dataset.nativeView = liveBattle ? 'battle' : view;
  scene.dataset.ux170Workspace=liveBattle?'battle':view;
  if (!liveBattle) installDeck(scene,view);
  if (!liveBattle && view==='tech') organizeResearch(scene);
  if (!liveBattle) decorateR3(scene,view,troops);
  if (!liveBattle && view==='city') organizeNativeCity(scene);
  if (!liveBattle && view==='market') organizeNativeMarket(scene);
  if (!liveBattle && view==='events') organizeNativeEvents(scene);
  if (!liveBattle && view==='library') organizeNativeLibrary(scene);
  if (!liveBattle && view==='pve') organizeNativeMountain(scene);
  if (!liveBattle && view==='heroes') installNativeSkillPreview(scene);
  compactNativeWorkspace(scene,view,liveBattle);
  for (const button of scene.querySelectorAll(
    '[data-live-hero-tab],[data-bag-tab],[data-event-tab],[data-bag-item],[data-army-tab],[data-bag-filter]'
  )) {
    const selected = button.classList.contains('active') || button.classList.contains('selected')
      || button.classList.contains('chosen');
    if (!button.hasAttribute('aria-pressed')) button.setAttribute('aria-pressed',String(selected));
  }
  scene.querySelectorAll('.r3-bag-tile,.hero-equipment-slot,.b9-troop,[data-item-tip],[data-gear-tip]').forEach(transferTooltip);
  if (!liveBattle && view==='heroes') syncHeroExperience(scene);
  else syncSharedSceneRaster(scene,view,liveBattle);
}

export function addEquipmentComparison(container, readSelection) {
  if (!nativePreview || !container) return;
  const hero = container.querySelector('[data-equip-select]');
  const slot = container.querySelector('select[data-artifact-slot]');
  if (!hero) return;
  const details = node('details','native-comparison');
  const content = node('div','native-comparison-content');
  const heading = node('summary','','So sánh trang bị · hồ sơ gốc');
  details.open = false;
  const render = () => {
    const selection = readSelection(hero.value,slot?.value);
    if (!selection) {content.replaceChildren();return}
    const {current,candidate,slotLabel,heroName} = selection;
    const comparison = [{label:'Đang dùng', item:current},{label:'Đang chọn',item:candidate}];
    const cards = comparison.map(({label,item})=>{
      const row = node('article','native-comparison-card');if(item?.visualTier)row.dataset.itemTier=item.visualTier;
      row.append(node('small','',label));
      if(item?.art){const img=node('img','native-comparison-art');img.src=item.art;img.alt='';img.decoding='async';if(item.crop&&item.crop!=='none')img.style.objectViewBox=item.crop;row.append(img);}
      row.append(node('b','',item?.name || 'Ô trống'));
      if(item?.tier!=null)row.append(node('small','native-comparison-tier','Bậc '+item.tier));
      if (item?.stats) row.append(node('p','',item.stats));
      if (item?.effect) row.append(node('p','',item.effect));
      return row;
    });
    content.replaceChildren(node('p','native-comparison-slot',heroName+' · '+slotLabel),...cards);
  };
  details.append(heading,content);
  hero.addEventListener('change',render);
  slot?.addEventListener('change',render);
  render();
  container.append(details);
}

export function openNativeDialog({ title, message, confirm, cancel, onConfirm }) {
  const root = document.querySelector('#modal-root');
  const previous = document.activeElement;
  const dialog = node('dialog','modal-card native-modal');
  const heading = node('h2','',title);
  heading.id = 'native-modal-title';
  dialog.setAttribute('aria-labelledby',heading.id);
  const actions = node('div','modal-actions');
  const reject = node('button','button ghost',cancel);
  reject.autofocus = true;
  reject.dataset.dialogCancel = '';
  const accept = node('button','button',confirm);
  accept.dataset.dialogConfirm = '';
  reject.onclick = ()=>dialog.close();
  accept.onclick = ()=>dialog.close('accept');
  let outsideDown=false;
  const outside=e=>{const r=dialog.getBoundingClientRect();return e.target===dialog&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom);};
  dialog.addEventListener('pointerdown',e=>{outsideDown=outside(e);});
  dialog.addEventListener('click',e=>{if(outsideDown&&outside(e))dialog.close();outsideDown=false;});
  dialog.addEventListener('close',async()=>{
    dialog.remove();
    if (previous?.isConnected) previous.focus({preventScroll:true});
    if (dialog.returnValue==='accept') await onConfirm?.();
  },{once:true});
  actions.append(reject,accept);
  dialog.append(heading,node('p','',message),actions);
  root.replaceChildren(dialog);
  dialog.showModal();
  studioPanelOpen(dialog);
}
