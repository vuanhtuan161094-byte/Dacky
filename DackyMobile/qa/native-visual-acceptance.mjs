import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdtemp, readFile, mkdir, writeFile, rm } from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';

const baseUrl = process.env.DACKY_REVIEW_URL || 'http://127.0.0.1:4173/';
const baseOrigin = new URL(baseUrl).origin;
const landscapeOnly = process.env.DACKY_LANDSCAPE_ONLY === '1';
const portraitOnly = process.env.DACKY_PORTRAIT_ONLY === '1';
const desktopOnly=process.env.DACKY_DESKTOP_ONLY==='1';
const outDir = path.resolve(process.env.DACKY_SCREENSHOT_DIR || 'qa/native-visual-acceptance');
const recordGameplay = process.env.DACKY_RECORD_GAMEPLAY === '1';
const videoFps = Math.min(15,Math.max(4,Number(process.env.DACKY_VIDEO_FPS)||8));
const videoPath = path.resolve(process.env.DACKY_VIDEO_PATH || 'qa/one-game/gameplay-visual-remake.mp4');
const chromiumPath = process.env.DACKY_CHROMIUM_PATH || ['/usr/bin/chromium','/usr/bin/google-chrome'].find(existsSync) || 'chromium';
const ffmpegPath = process.env.DACKY_FFMPEG_PATH || 'ffmpeg';
await mkdir(outDir,{recursive:true});
const profile = await mkdtemp(path.join(os.tmpdir(),'dacky-chromium-'));
const browser = spawn(chromiumPath,[
  '--headless=new','--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--disable-background-networking',
  '--disable-extensions','--disable-default-apps','--no-first-run','--remote-debugging-port=0',
  '--remote-allow-origins=*','--user-data-dir='+profile,'--window-size=1280,720','about:blank'
],{stdio:['ignore','ignore','pipe']});
let browserStderr='';browser.stderr?.on('data',chunk=>{browserStderr=(browserStderr+chunk).slice(-18000)});
let browserError=null;browser.on('error',error=>{browserError=error});
let socket;
let recorder;
let frameCapture;
let recordingActive=false;
let recordingStartedAt=0;
const pending=new Map();
const errors=[];
const externalRequests=new Set();
let nextId=0;
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const check=condition=>{if(!condition)throw new Error('QA assertion failed');};

async function endpoint() {
  for(let n=0;n<600;n++) {
    try {
      const active=await readFile(path.join(profile,'DevToolsActivePort'),'utf8');
      const port=active.split(/\r?\n/)[0].trim();
      const pages=await fetch('http://127.0.0.1:'+port+'/json/list').then(r=>r.json());
      const page=pages.find(x=>x.type==='page'&&x.webSocketDebuggerUrl);
      if(page)return page.webSocketDebuggerUrl;
    } catch {}
    if(browserError)throw browserError;
    if(browser.exitCode!==null)throw new Error('Chromium exited before DevTools became ready: '+browserStderr);
    await delay(100);
  }
  throw new Error('DevTools endpoint did not become ready: '+browserStderr);
}

function cdp(method,params={}) {
  const id=++nextId;
  return new Promise((resolve,reject)=>{
    const timer=setTimeout(()=>{pending.delete(id);reject(new Error('CDP timeout: '+method));},30000);
    pending.set(id,{resolve,reject,timer});
    socket.send(JSON.stringify({id,method,params}));
  });
}

async function evaluate(expression) {
  const reply=await cdp('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});
  if(reply.exceptionDetails)throw new Error(reply.exceptionDetails.text||'Browser evaluation failed');
  return reply.result?.value;
}

async function waitFor(expression,timeout=8000) {
  const start=Date.now();
  while(Date.now()-start<timeout) {
    const value=await evaluate(expression);
    if(value)return value;
    await delay(150);
  }
  const visible=await evaluate('document.querySelector("#scene")?.innerText||""');
  throw new Error('Browser condition timed out: '+expression+'; visible scene: '+JSON.stringify(visible.slice(-700)));
}

async function click(selector) {
  const found=await evaluate('(function(){var x=document.querySelector('+JSON.stringify(selector)+');if(!x||x.disabled)return false;x.click();return true})()');
  check(found);
}

async function selectWorldTarget(id, {occupation=false}={}) {
  const action = '.map-side [data-action="scout"][data-node="'+id+'"]';
  const choice = JSON.stringify(id);
  check(await evaluate(`(() => {
    const search = document.querySelector('[data-map-search]');
    const option = search && [...search.options].find(opt => opt.value === ${choice});
    if (!option || option.disabled) return false;
    search.value = option.value;
    search.dispatchEvent(new Event('change', {bubbles:true}));
    return true;
  })()`));
  if(occupation)await waitFor(`Boolean(document.querySelector(".map02-land-actions #occupation-unit"))`);
  else await waitFor(`Boolean(document.querySelector(${JSON.stringify(action)}))`);
}

async function advanceToScheduledTime(finishAt) {
  check(Number.isFinite(finishAt) && finishAt>0);
  // Advance the browser clock to the confirmed queue deadline. The real runtime settles the action.
  await evaluate(`(() => {
    window.__qaWallClock ||= Date.now.bind(Date);
    const target = ${finishAt + 50};
    if (target > Date.now()) {
      const offset = target - window.__qaWallClock();
      Date.now = () => window.__qaWallClock()+offset;
    }
    return true;
  })()`);
}

async function shot(name) {
  const result=await cdp('Page.captureScreenshot',{format:'png',captureBeyondViewport:false,fromSurface:true});
  await writeFile(path.join(outDir,name+'.png'),Buffer.from(result.data,'base64'));
}

try {
  socket=new WebSocket(await endpoint());
  await new Promise((resolve,reject)=>{socket.addEventListener('open',resolve,{once:true});socket.addEventListener('error',reject,{once:true});});
  socket.addEventListener('message',event=>{
    const message=JSON.parse(event.data);
    if(message.id&&pending.has(message.id)) {
      const item=pending.get(message.id);pending.delete(message.id);clearTimeout(item.timer);
      if(message.error)item.reject(new Error(message.error.message));else item.resolve(message.result||{});
    }
    if(message.method==='Network.responseReceived'&&message.params.response?.status>=400) {
      errors.push(`HTTP ${message.params.response.status} ${message.params.response.url}`);
    }
    if(message.method==='Network.requestWillBeSent') {
      const requested=message.params.request?.url||'';
      if(/^https?:/i.test(requested)&&new URL(requested).origin!==baseOrigin)externalRequests.add(requested);
    }
    if(message.method==='Runtime.exceptionThrown')errors.push(message.params.exceptionDetails?.text||'Runtime exception');
    if(message.method==='Log.entryAdded'&&message.params.entry?.level==='error')errors.push(message.params.entry.text);
    if(message.method==='Runtime.consoleAPICalled'&&message.params.type==='error')errors.push(message.params.args?.map(x=>x.value||x.description).join(' '));
  });
  await cdp('Page.enable');
  await cdp('Runtime.enable');
  await cdp('Emulation.setDeviceMetricsOverride',{width:1280,height:720,deviceScaleFactor:1,mobile:false});
  await cdp('Log.enable');
  await cdp('Network.enable');
  await cdp('Page.setLifecycleEventsEnabled',{enabled:true});

  const previewUrl=new URL(baseUrl);previewUrl.searchParams.set('ui','native');previewUrl.hash='';
  await cdp('Page.navigate',{url:previewUrl.href});
  await waitFor('document.readyState==="complete"&&document.body.classList.contains("native-ui")&&!!document.querySelector("form[data-form=new-game]")',30000);
  const catalog=JSON.parse(await readFile('docs/visual-u16/MOCKUP_CATALOGUE.json','utf8'));
  const records=new Map(catalog.rows.map(r=>[r.id,{id:r.id,title:r.title,status:'NOT_CAPTURED',candidate:null,notes:'No matching state captured; no visual approval.'}]));
  const states=[];
  let evidenceProfile='fresh-isolated-native';
  const visible=selector=>'Array.from(document.querySelectorAll('+JSON.stringify(selector)+')).some(e=>!e.closest("[hidden]")&&e.getBoundingClientRect().width>0&&e.getBoundingClientRect().height>0&&getComputedStyle(e).visibility!=="hidden")';
  const settle=()=>delay(250);
  async function openPaneFor(selector){
    const id=await evaluate('(()=>{const el=document.querySelector('+JSON.stringify(selector)+');return el?.closest(".native-deck-page")?.getAttribute("aria-labelledby")||null})()');
    if(id)await click('#'+id);
    await waitFor(visible(selector));
  }
  async function focusTarget(selector){
    check(await evaluate('(()=>{const x=[...document.querySelectorAll('+JSON.stringify(selector)+')].find(e=>!e.closest("[hidden]")&&e.getBoundingClientRect().width>0&&e.getBoundingClientRect().height>0);if(!x)return false;x.scrollIntoView({block:"nearest",inline:"nearest"});return true})()'));
  }
  async function capture(name,ids,selector){
    await settle();
    if(selector&&!await evaluate(visible(selector)))throw Error('Visible element not found: '+selector);
    const metrics=await evaluate('({width:innerWidth,height:innerHeight,scrollWidth:document.documentElement.scrollWidth,native:document.body.classList.contains("native-ui"),view:document.querySelector("#scene")?.dataset.nativeView||null})');
    if(!metrics.native||metrics.width!==1280||metrics.height!==720)throw Error('Not 1280x720 native runtime: '+JSON.stringify(metrics));
    await shot(name);
    states.push({name,ids,metrics,profile:evidenceProfile});
    for(const id of ids){const row=records.get(id);if(row){row.candidate=name+'.png';row.status='RUNTIME_CANDIDATE';row.notes='Actual native screenshot at 1280x720 ('+evidenceProfile+'); required field and visual review remain separate.';}}
  }
  async function attempt(name,ids,operation,selector){
    try{if(operation)await operation();await capture(name,ids,selector);}
    catch(error){states.push({name,ids,error:String(error)});for(const id of ids){const row=records.get(id);if(row&&row.status==='NOT_CAPTURED')row.notes=String(error);}}
  }
  async function nav(view){
    await click('#primary-nav [data-view="'+view+'"]');
    await waitFor('document.querySelector("#scene")?.dataset.nativeView==='+JSON.stringify(view),12000);
  }
  const tap=selector=>()=>click(selector);
  const go=view=>()=>nav(view);
  async function openPaneByText(needle){
    const found=await evaluate('(()=>{const x=[...document.querySelectorAll(".native-deck-tabs button")].find(e=>e.textContent.toLocaleLowerCase("vi").includes('+JSON.stringify(needle.toLocaleLowerCase("vi"))+'));if(!x)return false;x.click();return true})()');
    if(!found)throw Error('No native tab: '+needle);
  }
  await capture('startup',[],'form[data-form=new-game]');
  await evaluate('(()=>{document.querySelector("#new-city-name").value="Nghiệm thu R7";document.querySelector("form[data-form=new-game]").requestSubmit();return true})()');
  await waitFor('location.hash==="#city"&&document.querySelector("#scene")?.dataset.nativeView==="city"',20000);
  await attempt('new-game-notice',['A06'],null,'#toast-stack .toast');
  await attempt('city',['A01','A02','B01'],null,'.city-building');
  await attempt('hud-tooltip',['A05'],async()=>{
    check(await evaluate('(()=>{const el=[...document.querySelectorAll("[data-native-tip]")].find(e=>!e.closest("[hidden]")&&e.getBoundingClientRect().width>0&&e.getAttribute("aria-current")!=="page");if(!el)return false;el.dispatchEvent(new PointerEvent("pointerover",{bubbles:true}));return true})()'));
  },'.native-tooltip:not([hidden])');
  await attempt('hud-controls',['A07'],async()=>{
    await evaluate('document.dispatchEvent(new KeyboardEvent("keydown",{key:"Escape",bubbles:true}))');
    await click('.hud-open');
  },'#hud-menu:not([hidden])');
  if(await evaluate('!!document.querySelector("#hud-menu:not([hidden])")'))await click('.hud-open');
  await attempt('city-directory',['B02'],tap('.art01-camera-tools [data-action="cityDirectory"]'),'.art01-directory');
  await attempt('city-building',['B03','B04'],async()=>{await click('.art01-directory [data-action="cityLocate"]');},'.art07-command-head');
  await attempt('city-management',['A04'],async()=>{await click('.city-management-drawer>summary');},'.native-city-tabs');
  for(const [key,ids] of [['production',['B06']],['governor',['B07']],['satellites',['B09']],['queue',['B10']],['policy',['B11']]])await attempt('city-'+key,ids,tap('#native-city-tab-'+key),'#native-city-page-'+key);
  await attempt('hero-stats',['C01','C02','C03'],async()=>{await nav('heroes');await click('[data-live-hero-tab="stats"]');},'.native-stat-dossier');
  await attempt('hero-stat-inputs',[],async()=>{await click('.native-r7-input-details summary');},'.native-input-stats');
  for(const [key,ids,sel] of [['growth',['C04','C05','C06'],'.native-growth-grid'],['skills',['C07'],'.native-skill-preview'],['gear',['C09','D06'],'.native-set-ledger'],['artifacts',['C10','D09'],'.v4-artifact-dock'],['specialty',['C11'],'.native-specialty-panel'],['formation',['C12','E06','E07'],'[data-live-hero-panel="formation"]']])await attempt('hero-'+key,ids,tap('[data-live-hero-tab="'+key+'"]'),sel);
  await attempt('hero-recruit',['C13'],tap('[data-open-hero-support]'),'.hero-recruit-grid');
  await attempt('inventory',['A03','D01','D02','D13'],go('inventory'),'.r3-bag-layout');
  await attempt('item-source',['D12'],tap('.native-r7-source summary'),'.native-r7-source-body');
  await attempt('item-forge',[],tap('[data-bag-tab="forge"]'),'.r3-bag-catalog');
  await attempt('item-equipped',[],tap('[data-bag-tab="equipped"]'),'.r3-bag-catalog');
  await attempt('army-train',['E01','E03','E04'],go('army'),'.b9-stats');
  await attempt('army-roster',['E05'],tap('[data-army-tab="roster"]'),'.b9-body');
  await attempt('army-catalog',['E02'],tap('[data-army-tab="catalog"]'),'.b9-troop');
  await attempt('army-special',['E09'],tap('[data-army-tab="special"]'),'.native-special-troop-gate');
  await attempt('army-clinic',['E08'],tap('[data-army-tab="queue"]'),'.b9-detail');
  await attempt('army-transit',['E10'],tap('.native-military-transit summary'),'.native-military-transit-body');
  await attempt('world',['F01','F10'],go('world'),'.map02-minimap');
  await attempt('world-selected-city',['F04'],async()=>{await click('.map-node.map02-city-site');},'.map-side');
  await attempt('world-land',['F02'],async()=>{await click('[data-action="mapFindLand"]');},'.map-side');
  await attempt('world-territory',['F03'],tap('[data-action="mapManageLand"]'),'.map02-land-ledger');
  await attempt('challenge',['G01'],go('pve'),'.native-deck');
  await attempt('pve-mountain',['G02'],async()=>{await openPaneFor('#elfland-source-select');await focusTarget('#elfland-source-select')},'#elfland-source-select');
  await attempt('pve-tower',['G04'],async()=>{await openPaneFor('[data-action="duel"][data-mode="tower"]');await focusTarget('[data-action="duel"][data-mode="tower"]')},'[data-action="duel"][data-mode="tower"]');
  await attempt('pve-buzhou',['G03'],async()=>{await openPaneFor('.buzhou-door-list');await focusTarget('.buzhou-door-list')},'.buzhou-door-list');
  for(const [group,id] of [['strongpoint','F05'],['advanced','G05']]){
    const root='[data-endgame-group="'+group+'"]';
    await attempt('pve-'+group,[id],async()=>{await openPaneFor(root);await click(root+' > summary');await focusTarget(root+' [data-action="pveMarch"]')},root+'[open] [data-action="pveMarch"]');
  }
  await attempt('tech',['B08'],go('tech'),'.native-research-list');
  await attempt('library',['C14','H04'],go('library'),'.source-library-toolbar');
  await attempt('quests',['H01'],go('quests'),'.quest-list');
  await attempt('events',['H02'],go('events'),'.p2-event-screen');
  await attempt('market',['H03'],go('market'),'.native-market-deck');
  await attempt('market-trade',['B12'],()=>openPaneFor('form[data-form="trade"]'),'form[data-form="trade"]');
  await attempt('market-gem',['D08'],()=>openPaneFor('[data-action="combineGemD04"]'),'[data-action="combineGemD04"]');
  await attempt('reports',[],go('reports'),'#scene');
  await attempt('settings',['H05'],go('settings'),'#scene');
  await attempt('settings-save',['H06'],async()=>{const tab=await evaluate('document.querySelector(".native-save-notice")?.closest("[role=tabpanel]")?.getAttribute("aria-labelledby")');if(tab)await click('#'+tab);},'.native-save-notice');
  // The browser profile is disposable. Seed only the existing QA prerequisites into the canonical store.
  // No report, reward, occupation result, cast receipt, or game-state outcome is injected.
  try {
    const fixture=JSON.parse(await readFile('qa/playtest/visual-product.json','utf8'));
    const fixtureMeta=JSON.parse(await readFile('qa/playtest/visual-meta.json','utf8'));
    const fixtureName=fixture.profile?.name||'QA advanced';
    check(await evaluate('(()=>{localStorage.setItem("dacky-mobile-save-v1",'+JSON.stringify(JSON.stringify(fixture))+');return true})()'));
    const productUrl=new URL(baseUrl);productUrl.searchParams.set('ui','product');productUrl.hash='city';
    await cdp('Page.navigate',{url:productUrl.href});
    await waitFor('document.body.classList.contains("native-ui")&&document.querySelector("#scene")?.dataset.nativeView==="city"',30000);
    evidenceProfile='advanced-disposable-canonical-save';
    const readSave='JSON.parse(localStorage.getItem("dacky-mobile-save-v1")||"null")';
    check(await evaluate('Boolean('+readSave+')'));
    check(await evaluate('document.querySelector("#realm-title")?.textContent.trim()==='+JSON.stringify(fixtureName)));
    await capture('product-canonical-city',[],'.city-building');
    // Independent shared-Save gate: finish a real canonical write before starting combat.
    try{
      const savedName='QA Premium Save';
      await nav('settings');await openPaneFor('#rename-city');
      check(await evaluate('(()=>{const x=document.querySelector("#rename-city");if(!x)return false;x.value='+JSON.stringify(savedName)+';return true})()'));
      await click('[data-action="rename"]');
      await waitFor('('+readSave+')?.profile?.name==='+JSON.stringify(savedName),15000);
      // Check the actual IndexedDB campaign record; localStorage alone is insufficient.
      await waitFor(`new Promise(resolve=>{const request=indexedDB.open('dacky-mobile-local',1);request.onerror=()=>resolve(false);request.onsuccess=()=>{const db=request.result;if(!db.objectStoreNames.contains('saves')){db.close();resolve(false);return}const tx=db.transaction('saves','readonly');const get=tx.objectStore('saves').get('campaign');get.onsuccess=()=>resolve(get.result?.payload?.profile?.name===${JSON.stringify(savedName)});get.onerror=()=>resolve(false);tx.oncomplete=()=>db.close()}})`,15000);
      const classicHref=await evaluate('document.querySelector("a.product-ui-switch")?.href');check(Boolean(classicHref));
      await cdp('Page.navigate',{url:classicHref});
      await waitFor('document.readyState==="complete"&&!document.body.classList.contains("native-ui")&&document.querySelector("#realm-title")?.textContent.trim()==='+JSON.stringify(savedName),30000);
      check(await evaluate('('+readSave+')?.profile?.name==='+JSON.stringify(savedName)));
      const premiumHref=await evaluate('document.querySelector("a.product-ui-switch")?.href');check(Boolean(premiumHref));
      await cdp('Page.navigate',{url:premiumHref});
      await waitFor('document.readyState==="complete"&&document.body.classList.contains("native-ui")&&document.querySelector("#realm-title")?.textContent.trim()==='+JSON.stringify(savedName),30000);
      states.push({name:'product-shared-save-classic-return',ids:[],profile:evidenceProfile,fixtureName,fixtureMeta,savedName,verified:true});
    }catch(error){states.push({name:'product-shared-save-classic-return',ids:[],profile:evidenceProfile,error:String(error),verified:false});
      await cdp('Page.navigate',{url:productUrl.href});await waitFor('document.readyState==="complete"&&document.body.classList.contains("native-ui")&&document.querySelector("#scene")?.dataset.nativeView==="city"',30000);}
    async function persistedMarch(){return await evaluate('('+readSave+')?.queues?.march||null')}
    async function settleReturn(){
      for(let i=0;i<5;i++){
        const q=await persistedMarch();if(!q)return;
        if(q.phase==='OCCUPYING'&&q.occupation?.status==='SELECT_GARRISON'){
          await nav('world');await selectWorldTarget(q.nodeId,{occupation:true});await click('.map02-land-actions [data-action="cancelOccupation"]');
          await waitFor('('+readSave+')?.queues?.march?.phase==="RETURNING"',15000);await delay(500);continue;
        }
        if(!['RETURNING','OCCUPYING'].includes(q.phase))throw Error('Unsettled non-return march: '+q.phase);
        await advanceToScheduledTime(Number(q.finishAt));
        await waitFor('!('+readSave+')?.queues?.march||('+readSave+')?.queues?.march?.phase!=='+JSON.stringify(q.phase),20000);
      }
      await waitFor('!('+readSave+')?.queues?.march',20000);
    }
    await attempt('reward-choice',['D14'],async()=>{await nav('events');await click('[data-event-tab="offers"]');if(!await evaluate('!!document.querySelector(".p2-choices")'))await click('[data-action="claimStarterDay"]');await waitFor(visible('.p2-choices [data-action="chooseEventReward"]'),12000);},'.p2-choices [data-action="chooseEventReward"]');
    await attempt('product-comparison',['D03'],async()=>{
      await nav('inventory');
      const item=await evaluate('document.querySelector("[data-bag-item=item-01]")?.dataset.bagItem');
      if(item)await click('[data-bag-item="item-01"]');
      await waitFor('!!document.querySelector(".native-comparison-card")');
    },'.native-comparison[open] .native-comparison-card');
    const forgeSelector='[data-action="enhanceGear"][data-item="'+fixtureMeta.gear+'"]';
    const socketSelector='[data-gem-select="'+fixtureMeta.hero+':'+fixtureMeta.gear+'"]';
    await attempt('hero-enhancement',['D04'],async()=>{
      await nav('heroes');await click('[data-live-hero-tab="gear"]');
      for(let i=0;i<12&&!await evaluate(visible(forgeSelector));i++)await click('[data-action="catalogPage"][data-page-key="heroGearPage"]:not([disabled]):last-child');
      await waitFor(visible(forgeSelector));await focusTarget(forgeSelector);
    },forgeSelector);
    await attempt('hero-socket',['D07'],async()=>{
      await waitFor(visible(socketSelector));
      check(await evaluate('(()=>{const x=document.querySelector('+JSON.stringify(socketSelector)+');if(!x||![...x.options].some(o=>o.value==='+JSON.stringify(fixtureMeta.gem)+'))return false;x.value='+JSON.stringify(fixtureMeta.gem)+';x.dispatchEvent(new Event("change",{bubbles:true}));return true})()'));
      await focusTarget(socketSelector);
    },socketSelector);
    await attempt('artifact-evolution',['D10'],async()=>{
      await click('[data-live-hero-tab="artifacts"]');
    },'.native-artifact-branch [data-action="evolveArtifact"]');
    await attempt('artifact-specialty',['D11'],null,'.native-artifact-branch progress');
    await attempt('city-convoy',['F07'],async()=>{
      await nav('city');await click('.city-management-drawer>summary');await click('#native-city-tab-satellites');
    },'#native-city-page-satellites form[data-form="convoy"]');
    await attempt('world-scout',['F08'],async()=>{
      await nav('world');await selectWorldTarget('node-001');
      await click('.map-side [data-action="scout"]');
      await waitFor('!!document.querySelector(".map-side .recon-intel")',12000);
    },'.map-side .recon-intel');
    await attempt('world-prepare',['G06'],async()=>{
      await nav('world');await selectWorldTarget('node-001');
    },'.map-side #march-count');
    await attempt('world-march-active',['F06'],async()=>{
      check(await evaluate('(()=>{const x=document.querySelector("#march-count");if(!x)return false;x.value=String(Math.min(18,Number(x.max)||18));x.dispatchEvent(new Event("input",{bubbles:true}));return true})()'));
      const mode=await evaluate('document.querySelector("#combat-mode")?.tagName');
      if(mode==='SELECT')await evaluate('(()=>{const x=document.querySelector("#combat-mode");x.value="squad";x.dispatchEvent(new Event("change",{bubbles:true}));return true})()');
      await click('.map-side [data-action="march"]');
      await waitFor('Boolean(('+readSave+')?.queues?.march)',15000);
    },'.map-side .recon-intel');
    await attempt('battle-live',['G07'],async()=>{
      const finish=await evaluate('('+readSave+')?.queues?.march?.finishAt');
      await advanceToScheduledTime(Number(finish));
      await waitFor('!!document.querySelector(".manual-battle-panel [data-action=battleCommand]")',30000);
      await waitFor('document.querySelector(".r10-battle-canvas")?.dataset.ready==="1"',20000);
    },'.manual-battle-panel .battle-header');
    await attempt('battle-artifact-controls',['G08'],null,'.manual-battle-panel .battle-artifacts [data-battle-choice="artifact"]:not([data-value="auto"]):not([data-value="none"])');
    await attempt('battle-settled-report',['G09'],async()=>{
      const q=await persistedMarch(),old=Number(await evaluate('('+readSave+')?.stats?.battles')||0),rounds=q?.battleCommands?.length||0;
      if(await evaluate('!!document.querySelector(".manual-battle-panel [data-action=battleCommand]")')){
        await click('.manual-battle-panel [data-action="battleCommand"]');
        await waitFor('('+readSave+')?.stats?.battles>'+old+'|| (('+readSave+')?.queues?.march?.battleCommands?.length||0)>'+rounds,15000);
        await delay(750); // Let the in-flight IndexedDB transaction release the production action lock.
        if(await evaluate('!!document.querySelector(".manual-battle-panel .r3-impact, .manual-battle-panel .battle-code-cue")'))await shot('battle-event-vfx');
      }
      if(Number(await evaluate('('+readSave+')?.stats?.battles')||0)===old){
        await click('.manual-battle-panel [data-action="battleAuto"]');
        await waitFor('('+readSave+')?.stats?.battles==='+ (old+1),30000);
      }
      await waitFor('!document.querySelector(".manual-battle-panel")',20000);
      const reportId=await evaluate('('+readSave+')?.reports?.find(r=>r.combatBattleId==='+JSON.stringify(q?.battleId)+')?.id');
      check(Boolean(reportId));await nav('reports');
      const replaySelector='[data-action="battleReplay"][data-report="'+reportId+'"]';
      await waitFor(visible(replaySelector),20000);await focusTarget(replaySelector);
    },'.report-card .native-report-summary');
    await attempt('battle-replay',['G10'],async()=>{
      const report=await evaluate('('+readSave+')?.reports?.find(r=>r.rounds?.some(x=>x.sides?.length===2))?.id');
      check(Boolean(report));await click('[data-action="battleReplay"][data-report="'+report+'"]');
      await waitFor('!!document.querySelector(".replay-theater")',12000);
    },'.replay-theater');
    // Capture the real occupation state before issuing a return or garrison order.
    await attempt('world-occupation',['F09'],async()=>{
      if(await evaluate('!!document.querySelector("[data-replay-close]")'))await click('[data-replay-close]');
      await nav('world');let q=await persistedMarch();
      if(q?.phase!=='OCCUPYING'){
        await settleReturn();await nav('world');
        check(Boolean(fixtureMeta.uncaptured));await selectWorldTarget(fixtureMeta.uncaptured);
        check(await evaluate('(()=>{const x=document.querySelector("#march-count");if(!x||Number(x.max)<1)return false;x.value=x.max;return true})()'));
        check(await evaluate('(()=>{const x=document.querySelector("#combat-mode");if(!x)return false;x.value="squad-auto";x.dispatchEvent(new Event("change",{bubbles:true}));return true})()'));
        await click('.map-side [data-action="march"]');
        await waitFor('Boolean(('+readSave+')?.queues?.march)',15000);
        q=await persistedMarch();await advanceToScheduledTime(Number(q.finishAt));
        await waitFor('('+readSave+')?.queues?.march?.phase==="OCCUPYING"',30000);
      }
      q=await persistedMarch();check(q?.occupation?.status==='SELECT_GARRISON');
      await selectWorldTarget(q.nodeId,{occupation:true});await focusTarget('.map02-land-actions #occupation-unit');
    },'.map02-land-actions #occupation-unit');
  }catch(error){
    states.push({name:'product-advanced-gate',ids:[],profile:evidenceProfile,error:String(error)});
  }
  const result={head:process.env.GITHUB_SHA||null,scope:'NATIVE_RUNTIME_CANDIDATES_NOT_ART_APPROVAL',viewport:[1280,720],total:records.size,captured:[...records.values()].filter(r=>r.candidate).length,rows:[...records.values()],states,errors,externalRequests:[...externalRequests]};
  await writeFile(path.join(outDir,'acceptance.json'),JSON.stringify(result,null,2));
  console.log(JSON.stringify({head:result.head,total:result.total,captured:result.captured,states:states.length,errors:errors.length}));
  console.log('MISSING_IDS='+JSON.stringify(result.rows.filter(r=>!r.candidate).map(r=>({id:r.id,notes:r.notes}))));
  if(records.size!==80||result.captured!==80||!states.some(s=>s.name==='city'&&!s.error)||!states.some(s=>s.name==='product-shared-save-classic-return'&&s.verified)||errors.length)throw Error('Native visual runtime gate failed; see acceptance.json');
} finally {
  try{socket?.close();}catch{}
  browser.kill('SIGTERM');await delay(300);await writeFile(path.join(outDir,'chromium-stderr.log'),browserStderr).catch(()=>{});await rm(profile,{recursive:true,force:true}).catch(()=>{});
}
