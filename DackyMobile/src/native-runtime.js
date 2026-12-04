/** Presentation for the opt-in desktop Web preview. Uses the canonical screen DOM. */
const requestedPreview = globalThis.location
  ? new URLSearchParams(globalThis.location.search).get('ui') === 'native'
  : false;

export const nativePreview = requestedPreview
  && (globalThis.matchMedia?.('(min-width: 1024px) and (min-height: 600px)').matches ?? false);

const positions = new Map();
const panelsByView = new Map();
let researchChoice;
let tooltip;

function node(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text) element.textContent = text;
  return element;
}

export function initNativePreview() {
  if (!nativePreview) return;
  document.body.classList.add('native-ui');
  const link = node('a', 'native-exit', 'Thoát xem trước');
  const canonical = new URL(location.href);
  canonical.searchParams.delete('ui');
  link.href = canonical.href;
  link.addEventListener('click',()=>{
    canonical.hash = location.hash;
    link.href = canonical.href;
  });
  document.querySelector('.topbar')?.append(link);

  tooltip = node('div', 'native-tooltip');
  tooltip.role = 'tooltip';
  tooltip.id = 'native-tooltip';
  tooltip.hidden = true;
  document.body.append(tooltip);
  let owner;
  const close = () => {
    if (owner) {
      if (owner.dataset.nativeDescription) owner.setAttribute('aria-describedby', owner.dataset.nativeDescription);
      else owner.removeAttribute('aria-describedby');
      delete owner.dataset.nativeDescription;
    }
    owner = null;
    tooltip.hidden = true;
  };
  const open = event => {
    const target = event.target.closest('[data-native-tip]');
    if (!target || target === owner) return;
    if (target.matches('[aria-current="page"]') && event.type==='pointerover') return;
    close();
    owner = target;
    tooltip.textContent = target.dataset.nativeTip;
    tooltip.hidden = false;
    const bounds = target.getBoundingClientRect();
    const left = Math.max(10, Math.min(bounds.left, innerWidth - tooltip.offsetWidth - 10));
    const above = bounds.bottom + tooltip.offsetHeight + 8 > innerHeight;
    tooltip.style.left = left + 'px';
    tooltip.style.top = (above ? bounds.top - tooltip.offsetHeight - 7 : bounds.bottom + 7) + 'px';
    target.dataset.nativeDescription = target.getAttribute('aria-describedby') || '';
    const descriptions = [target.dataset.nativeDescription, tooltip.id].filter(Boolean).join(' ');
    target.setAttribute('aria-describedby', descriptions);
  };
  const leave = event => {
    if (owner?.contains(event.target) && !owner.contains(event.relatedTarget)) close();
  };
  document.body.addEventListener('pointerover',open);
  document.body.addEventListener('focusin',open);
  document.body.addEventListener('pointerout',leave);
  document.body.addEventListener('focusout',leave);
  document.body.addEventListener('click',close);
  document.addEventListener('scroll',close,true);
  document.addEventListener('keydown',event=>{if (event.key==='Escape') close()});
}

function transferTooltip(element) {
  if (!element?.title) return;
  element.dataset.nativeTip = element.title;
  if (element.matches('button') && !element.textContent.trim() && !element.hasAttribute('aria-label')) {
    element.setAttribute('aria-label',element.title);
  }
  if (element.classList.contains('resource-pill')) element.tabIndex = 0;
  element.removeAttribute('title');
}

export function decorateNativeShell() {
  if (!nativePreview) return;
  tooltip && (tooltip.hidden = true);
  const nav = document.querySelector('#primary-nav');
  nav?.querySelector('.nav-item.active')?.setAttribute('aria-current','page');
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
    button.type = 'button';
    const artwork = card.querySelector('img');
    if (artwork) button.append(artwork.cloneNode());
    button.append(node('b','',name),node('small','',title));
    button.onclick = ()=>choose(key);
    return {card,button,key};
  });
  function choose(key) {
    researchChoice=key;
    for (const option of options) {
      option.card.hidden=option.key!==key;
      option.button.setAttribute('aria-pressed',String(option.key===key));
    }
  }
  for (const item of options) {list.append(item.button);detail.append(item.card)}
  layout.append(list,detail);
  choose(options.some(item=>item.key===researchChoice)?researchChoice:options[0].key);
}

/** Keeps real controls and their existing event delegation, even across deck tabs. */
function installDeck(scene, view) {
  const sections = deckSections(scene,view);
  if (sections.length < 2) return;
  const parent = view==='tech' ? sections[0].parentElement : scene;
  const deck = node('div','native-deck');
  const nav = node('div','native-deck-tabs');
  const pages = node('div','native-deck-pages');
  nav.role = 'tablist';
  nav.setAttribute('aria-label','Chức năng trong màn');
  deck.append(nav,pages);
  if (view==='tech') parent.insertBefore(deck,sections[0]);
  else if (view==='pve' && scene.firstElementChild.matches('.march-journey')) {
    scene.firstElementChild.after(deck);
  } else parent.prepend(deck);

  const tabs = [];
  const wrappers = [];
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
    const button = node('button','native-deck-tab',label);
    button.type = 'button';
    button.role = 'tab';
    button.id = `native-${view}-tab-${index}`;
    button.setAttribute('aria-controls',pane.id);
    pane.setAttribute('aria-labelledby',button.id);
    nav.append(button);
    pages.append(pane);
    pane.append(section);
    tabs.push(button);
    wrappers.push(pane);
  });

  function choose(index, focus=false) {
    panelsByView.set(view,index);
    tabs.forEach((tab,i)=>{
      const active = i===index;
      tab.setAttribute('aria-selected',String(active));
      tab.tabIndex = active ? 0 : -1;
      wrappers[i].hidden = !active;
    });
    const key = view + ':' + index;
    pages.scrollTop = positions.get(key) || 0;
    if (focus) tabs[index]?.focus();
  }

  tabs.forEach((tab,i)=>tab.onclick = ()=>choose(i));
  nav.addEventListener('keydown',event=>{
    const index = tabs.indexOf(event.target);
    if (index<0) return;
    const direction = {ArrowLeft:-1,ArrowRight:1}[event.key];
    const next = event.key==='Home' ? 0 : event.key==='End' ? tabs.length-1
      : direction && (index+direction+tabs.length)%tabs.length;
    if (next===undefined) return;
    event.preventDefault();
    choose(next,true);
  });
  pages.addEventListener('scroll',()=>positions.set(view+':'+panelsByView.get(view),pages.scrollTop),{passive:true});
  const current = panelsByView.get(view) || 0;
  choose(Math.min(current,tabs.length-1));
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

export function decorateNativeScreen(view, liveBattle) {
  if (!nativePreview) return;
  const scene = document.querySelector('#scene');
  scene.dataset.nativeView = liveBattle ? 'battle' : view;
  if (!liveBattle) installDeck(scene,view);
  if (!liveBattle && view==='tech') organizeResearch(scene);
  for (const button of scene.querySelectorAll(
    '[data-live-hero-tab],[data-bag-tab],[data-event-tab],[data-bag-item],[data-army-tab],[data-bag-filter]'
  )) {
    const selected = button.classList.contains('active') || button.classList.contains('selected')
      || button.classList.contains('chosen');
    if (!button.hasAttribute('aria-pressed')) button.setAttribute('aria-pressed',String(selected));
  }
  scene.querySelectorAll('.r3-bag-tile,.hero-equipment-slot,.b9-troop').forEach(transferTooltip);
}

export function addEquipmentComparison(container, readSelection) {
  if (!nativePreview || !container) return;
  const hero = container.querySelector('[data-equip-select]');
  const slot = container.querySelector('select[data-artifact-slot]');
  if (!hero) return;
  const details = node('details','native-comparison');
  const content = node('div','native-comparison-content');
  const heading = node('summary','','So sánh trang bị');
  const render = () => {
    const selection = readSelection(hero.value,slot?.value);
    if (!selection) {content.replaceChildren();return}
    const {current,candidate,slotLabel,heroName} = selection;
    const comparison = [{label:'Đang dùng', item:current},{label:'Đang chọn',item:candidate}];
    const cards = comparison.map(({label,item})=>{
      const row = node('article','native-comparison-card');
      row.append(node('small','',label),node('b','',item?.name || 'Ô trống'));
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
  dialog.addEventListener('close',async()=>{
    dialog.remove();
    if (previous?.isConnected) previous.focus();
    if (dialog.returnValue==='accept') await onConfirm?.();
  },{once:true});
  actions.append(reject,accept);
  dialog.append(heading,node('p','',message),actions);
  root.replaceChildren(dialog);
  dialog.showModal();
}
