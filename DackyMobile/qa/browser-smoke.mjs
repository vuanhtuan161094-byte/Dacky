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
const outDir = path.resolve(process.env.DACKY_SCREENSHOT_DIR || 'qa/screenshots');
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
  '--remote-allow-origins=*','--user-data-dir='+profile,'--window-size=1280,720',baseUrl
],{stdio:'ignore'});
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
  for(let n=0;n<100;n++) {
    try {
      const active=await readFile(path.join(profile,'DevToolsActivePort'),'utf8');
      const port=active.split(/\r?\n/)[0].trim();
      const pages=await fetch('http://127.0.0.1:'+port+'/json/list').then(r=>r.json());
      const page=pages.find(x=>x.type==='page'&&x.webSocketDebuggerUrl);
      if(page)return page.webSocketDebuggerUrl;
    } catch {}
    if(browser.exitCode!==null)throw new Error('Chromium exited before DevTools became ready.');
    await delay(100);
  }
  throw new Error('DevTools endpoint did not become ready.');
}

function cdp(method,params={}) {
  const id=++nextId;
  return new Promise((resolve,reject)=>{
    const timer=setTimeout(()=>{pending.delete(id);reject(new Error('CDP timeout: '+method));},10000);
    pending.set(id,{resolve,reject,timer});
    socket.send(JSON.stringify({id,method,params}));
  });
}

async function evaluate(expression) {
  const reply=await cdp('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});
  if(reply.exceptionDetails)throw new Error(reply.exceptionDetails.text||'Browser evaluation failed');
  return reply.result?.value;
}

async function indexedSave(dbName='dacky-mobile-local') {
  return evaluate(`new Promise(resolve=>{const r=indexedDB.open(${JSON.stringify(dbName)},1);r.onsuccess=()=>{const db=r.result;const q=db.transaction('saves','readonly').objectStore('saves').get('campaign');q.onsuccess=()=>{const payload=q.result?.payload||null;db.close();resolve(payload)};q.onerror=()=>{db.close();resolve(null)}};r.onerror=()=>resolve(null)})`);
}

function savedMarch(save) {
  return save?.queues?.march || Object.values(save?.d08Runtime?.g03?.active || {}).find(order => order.nodeId === 'node-001') || null;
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

async function selectWorldTarget(id) {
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
  await waitFor(`Boolean(document.querySelector(${JSON.stringify(action)}))`);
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
  await waitFor('document.readyState==="complete"&&!!document.querySelector("#scene")');
  await waitFor('document.querySelector("#scene").innerText.includes("Khai mở cơ đồ")');
  check((await evaluate('document.title')).includes('Đắc Kỷ'));
  check((await evaluate('document.querySelector("#scene").innerText')).includes('Khai mở cơ đồ'));
  if(recordGameplay){
    recorder=spawn(ffmpegPath,['-y','-hide_banner','-loglevel','error','-f','image2pipe','-framerate',String(videoFps),'-vcodec','mjpeg','-i','pipe:0','-vf','scale=1280:720:force_original_aspect_ratio=increase,crop=1280:720','-an','-c:v','libx264','-preset','ultrafast','-crf','24','-pix_fmt','yuv420p','-movflags','+faststart',videoPath],{stdio:['pipe','ignore','pipe']});
    recordingStartedAt=Date.now();
    recordingActive=true;
    frameCapture=(async()=>{while(recordingActive&&recorder?.stdin.writable){const began=Date.now();try{const frame=await cdp('Page.captureScreenshot',{format:'jpeg',quality:68,fromSurface:true});if(!recorder.stdin.write(Buffer.from(frame.data,'base64')))await new Promise(resolve=>recorder.stdin.once('drain',resolve));}catch{break;}await delay(Math.max(15,1000/videoFps-(Date.now()-began)));}})();
  }
  const recordingHold=ms=>recordGameplay?delay(ms):Promise.resolve();
  if(portraitOnly){
    await cdp('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
    await evaluate('(function(){var i=document.querySelector("#new-city-name");i.value="Tây Kỳ";document.querySelector("form[data-form=new-game]").requestSubmit();return true})()');
    await waitFor('document.querySelector("#page-heading h1")?.innerText==="Thành trì"');
    await waitFor('document.querySelectorAll("#toast-stack .toast").length===0',7000);
    if(await evaluate('document.querySelector(".art01-camera")?.classList.contains("art01-overview")'))await click('[data-action="cityZoom"]');
    const layout=await evaluate('(function(){var c=document.querySelector(".art01-camera"),w=document.querySelector(".art01-world"),r=x=>{var a=document.querySelector(x).getBoundingClientRect();return {top:a.top,bottom:a.bottom,height:a.height}};return {width:innerWidth,height:innerHeight,scroll:document.documentElement.scrollWidth,nav:getComputedStyle(document.querySelector("#primary-nav")).display,buildings:document.querySelectorAll(".city-building").length,camera:c.clientHeight,world:w.getBoundingClientRect().height,overview:c.classList.contains("art01-overview"),topbar:r(".topbar"),status:r(".status-row"),game:r(".game-layout"),stage:r(".main-stage"),scene:r("#scene"),dock:r("#primary-nav")}})()');
    console.log('PORTRAIT city camera: '+JSON.stringify(layout));
    check(layout.width===390&&layout.nav!=="none"&&layout.scroll<=layout.width&&layout.buildings===30);
    if(!layout.overview)check(Math.abs(layout.camera-layout.world)<=2);
    await shot('13-city-mobile-390');
    console.log('PASS 390px portrait city camera: '+JSON.stringify(layout));
  } else if(landscapeOnly){
    await cdp('Emulation.setDeviceMetricsOverride',{width:844,height:390,deviceScaleFactor:1,mobile:true});
    await evaluate('(function(){var i=document.querySelector("#new-city-name");i.value="Tây Kỳ";document.querySelector("form[data-form=new-game]").requestSubmit();return true})()');
    await waitFor('document.querySelector("#page-heading h1")?.innerText==="Thành trì"');
    await waitFor('document.querySelectorAll("#toast-stack .toast").length===0',7000);
    await delay(100);
    const landscape=await evaluate('({width:innerWidth,height:innerHeight,scroll:document.documentElement.scrollWidth,nav:getComputedStyle(document.querySelector("#primary-nav")).display,navItems:document.querySelectorAll("#primary-nav .nav-item").length,navOverflows:document.querySelector("#primary-nav").scrollWidth>document.querySelector("#primary-nav").clientWidth})');
    check(landscape.width===844&&landscape.nav!=="none"&&landscape.scroll<=landscape.width&&landscape.navItems===13&&!landscape.navOverflows);
    await shot('15-city-mobile-landscape-844');
    console.log('PASS 844px mobile landscape: '+JSON.stringify(landscape));
    let mobileIndex=16;
    for(const view of ['heroes','inventory','army','pve','tech']){
      await click('#primary-nav [data-view='+JSON.stringify(view)+']');
      await waitFor('location.hash==="#'+view+'"&&document.querySelector("#scene").innerText.length>40');
      const layout=await evaluate('({width:innerWidth,scroll:document.documentElement.scrollWidth,scene:document.querySelector("#scene").scrollWidth})');
      check(layout.width===844&&layout.scroll<=layout.width&&layout.scene<=layout.width);
      if(view==='heroes')check(await evaluate('(function(){var s=document.querySelector("#scene").getBoundingClientRect(),p=document.querySelector(".p4-hero-portrait").getBoundingClientRect(),t=document.querySelector(".live-hero-tabs").getBoundingClientRect(),a=document.querySelector(".hero-stats").getBoundingClientRect(),b=document.querySelector(".hero-footer .button")?.getBoundingClientRect();return p.width>=130&&p.height>=120&&t.width>0&&a.width>0&&a.top>=s.top&&a.bottom<=s.bottom&&b&&b.bottom<=s.bottom})()'));
      if(view==='inventory')check(await evaluate('(function(){var f=document.querySelector(".r3-bag-filters"),a=document.querySelector(".r3-bag-detail .inventory-item .button"),s=document.querySelector("#scene").getBoundingClientRect(),r=a?.getBoundingClientRect();return f&&f.getBoundingClientRect().height<=42&&r&&r.width>0&&r.bottom<=s.bottom})()'));
      if(view==='army')check(await evaluate('(function(){var s=document.querySelector("#scene").getBoundingClientRect(),b=document.querySelector("[data-action=train]")?.getBoundingClientRect();return b&&b.width>0&&b.bottom<=s.bottom})()'));
      if(view==='tech'){const research=await evaluate('(function(){var s=document.querySelector("#scene").getBoundingClientRect(),c=document.querySelector(".tech-card [data-action=research]")?.getBoundingClientRect();return {sceneTop:s.top,sceneBottom:s.bottom,actionTop:c?.top,actionBottom:c?.bottom,actionWidth:c?.width}})()');check(research.actionWidth>0&&research.actionTop>=research.sceneTop&&research.actionBottom<=research.sceneBottom);}
      await shot(String(mobileIndex++).padStart(2,'0')+'-'+view+'-mobile-landscape-844');
      console.log('PASS 844px mobile landscape '+view+': '+JSON.stringify(layout));
    }
  } else {
  await shot('01-start-desktop');
  console.log('PASS startup screen and original art rendered in Chromium.');

  await evaluate('(function(){var i=document.querySelector("#new-city-name");i.value="Tây Kỳ";document.querySelector("form[data-form=new-game]").requestSubmit();return true})()');
  await waitFor('document.querySelector("#page-heading h1")?.innerText==="Thành trì"');
  await waitFor('document.querySelectorAll("#toast-stack .toast").length===0',7000);
  await waitFor('document.querySelectorAll(".city-extra-plot").length===28&&document.querySelectorAll(".city-building").length===30');
  await waitFor('document.querySelector(".resource-pill")!==null');
  check((await evaluate('document.querySelector(".art01-guide")?.textContent||""')).includes('An cư lập nghiệp'));
  check(await evaluate('!!document.querySelector(".art01-guide [data-action=cityGuide][data-g00-action=claimD07Task]")'));
  console.log('PASS new save with 28 inner city plots and 2 fixed landmarks.');

  const screens=['city','heroes','inventory','army','world','pve','tech','quests','market','reports','settings','library'];
  let index=2;
  for(const view of screens) {
    await click('#primary-nav [data-view='+JSON.stringify(view)+']');
    await waitFor('location.hash==="#'+view+'"');
    await waitFor('document.querySelector("#scene").innerText.length>40');
    if(view==='army')check(await evaluate('(function(){var a=document.querySelector(".hud-open").getBoundingClientRect(),b=document.querySelector("[data-action=train]").getBoundingClientRect();return a.right<=b.left||a.left>=b.right||a.bottom<=b.top||a.top>=b.bottom})()'));
    if(view==='world'){
      check(await evaluate('Array.from(document.querySelectorAll("#world-chapter option")).find(x=>x.value==="2")?.disabled===true'));
      check(await evaluate('document.querySelector(".map-side .target-card")?.innerText.includes("KINH ĐÔ")&&!document.querySelector(".map-side #march-count")'));
      await selectWorldTarget('node-001');
      check(await evaluate('Number(document.querySelector("#march-count")?.max)>0&&document.querySelector(".target-card")?.innerText.includes("Số quân điều động")'));
      const mapInspector=await evaluate('(()=>{const p=document.querySelector(".map-side"),t=p?.querySelector(".target-name"),r=p?.getBoundingClientRect();return {width:r?.width,titleSize:t?parseFloat(getComputedStyle(t).fontSize):0}})()');
      if(!(mapInspector.width>=440&&mapInspector.titleSize>=24))throw new Error('Desktop map inspector remains too small: '+JSON.stringify(mapInspector));
      await waitFor("(async()=>{const tiles=[...document.querySelectorAll('.map02-ground defs image')];if(!tiles.length)return false;return (await Promise.all(tiles.map(t=>new Promise(resolve=>{const img=new Image();img.onload=()=>resolve(img.naturalWidth>0);img.onerror=()=>resolve(false);img.src=t.getAttribute('href')})))).every(Boolean)})()",15000);
      check(await evaluate('document.querySelectorAll(".map-node").length>0&&document.querySelector("[data-action=mapZoomIn]")&&document.querySelector("[data-world-map]")'));
      check(await evaluate('document.querySelector(".map-side")?.innerText.match(/provenance|snapshot legacy|VERIFIED_MOBILE|VERIFIED_LEGACY|ID binh chủng/i)===null'));
      await selectWorldTarget('node-011');
      check(await evaluate('document.querySelector(".target-card")?.innerText.includes("Trinh sát tài nguyên")'));
      await selectWorldTarget('node-014');
      check(await evaluate('document.querySelector(".target-card")?.innerText.includes("Trinh sát tiên pháp")'));
      await selectWorldTarget('node-001');
      await waitFor('Array.from(document.querySelectorAll(".map-node img")).some(x=>x.complete&&x.naturalWidth>0)');
    }
    if(view==='tech'){
      check(await evaluate('document.querySelectorAll(".tech-card").length===19&&document.querySelector("#scene")?.innerText.includes("THÁI HỌC · KHOA KỸ QUỐC GIA")&&document.querySelector("#scene")?.innerText.includes("19 NGÀNH NGHIÊN CỨU")&&document.querySelector("#scene")?.innerText.includes("570 cấp tối đa")'));
      check(await evaluate('document.querySelectorAll(".tech-card [data-action=research]").length===19&&Array.from(document.querySelectorAll(".tech-card")).every(card=>card.querySelector(".progress-note")&&card.querySelector(".tech-card-top h3"))'));
    }
    if(view==='library')await waitFor('Array.from(document.querySelectorAll(".source-entry img")).some(x=>x.complete&&x.naturalWidth>0)');
    if(view==='heroes'){
      await waitFor('document.querySelector(".hero-dossier .portrait img")?.complete&&document.querySelector(".hero-dossier .portrait img").naturalWidth>0');
      check(await evaluate('document.querySelector(".hero-dossier .hero-name")?.innerText==="Khương Tử Nha"&&document.querySelector(".hero-dossier .hero-equipment-dock .hero-equipment-slot")&&document.querySelector(".hero-dossier .hero-skill-panel")'));
      check(await evaluate('document.querySelector(".hero-dossier .portrait img")?.src.includes("jiang-zia.webp")&&!document.querySelector(".hero-source-reference")?.open'));
    }
    await shot(String(index++).padStart(2,'0')+'-'+view+'-desktop');
    await recordingHold(6500);
  }
  console.log('PASS all 12 primary menu screens render with source artwork.');

  await click('#primary-nav [data-view="heroes"]');
  await click('[data-live-hero-tab="growth"]');
  await waitFor('!document.querySelector("[data-live-hero-panel=growth]").hidden&&!!document.querySelector(".hero-potential-row")');
  const heroGrowthSaveBefore=await evaluate('localStorage.getItem("dacky-mobile-save-v1")');
  const heroGrowthIndexedBefore=await indexedSave();
  const heroGrowthBefore=await evaluate('(()=>{const s=JSON.parse(localStorage.getItem("dacky-mobile-save-v1"));const h=s.heroes.find(x=>x.id==="hero-01");return {level:h.level,xp:h.xp,affinity:h.affinity,food:s.resources.food,gold:s.resources.gold}})()');
  check(await evaluate('(()=>{const b=document.querySelector("[data-action=trainHero][data-hero=hero-01]");return !!b&&!b.disabled})()'));
  await click('[data-action="trainHero"][data-hero="hero-01"]');
  await waitFor(`JSON.parse(localStorage.getItem("dacky-mobile-save-v1")).heroes.find(x=>x.id==="hero-01").xp>${heroGrowthBefore.xp}`);
  const heroGrowthAfter=await evaluate('(()=>{const s=JSON.parse(localStorage.getItem("dacky-mobile-save-v1"));const h=s.heroes.find(x=>x.id==="hero-01");return {level:h.level,xp:h.xp,affinity:h.affinity,food:s.resources.food,gold:s.resources.gold}})()');
  check(heroGrowthAfter.xp>heroGrowthBefore.xp&&heroGrowthAfter.affinity===heroGrowthBefore.affinity+3&&heroGrowthAfter.food<heroGrowthBefore.food&&heroGrowthAfter.gold<heroGrowthBefore.gold);
  await cdp('Page.reload',{ignoreCache:true});
  await waitFor(`location.hash==="#heroes"&&!!document.querySelector(".hero-dossier")&&document.querySelector("[data-live-hero-panel=growth] .hero-affinity-head b")?.textContent.includes("${heroGrowthAfter.xp} /")`);
  console.log('PASS P02 portrait binding, growth XP/cost/affinity and saved progress: '+JSON.stringify({before:heroGrowthBefore,after:heroGrowthAfter}));
  const heroRestore=await evaluate(`(()=>{localStorage.setItem("dacky-mobile-save-v1",${JSON.stringify(heroGrowthSaveBefore)});return new Promise(resolve=>{const r=indexedDB.open("dacky-mobile-local",1);r.onsuccess=()=>{const db=r.result,tx=db.transaction("saves","readwrite");tx.objectStore("saves").put({id:"campaign",payload:${JSON.stringify(heroGrowthIndexedBefore)},savedAt:Date.now()});tx.oncomplete=()=>{db.close();resolve(true)};tx.onerror=()=>{db.close();resolve(false)}};r.onerror=()=>resolve(false)})})()`);
  check(heroRestore===true);
  await cdp('Page.reload',{ignoreCache:true});
  await waitFor(`location.hash==="#heroes"&&!!document.querySelector(".hero-dossier")&&JSON.parse(localStorage.getItem("dacky-mobile-save-v1")).heroes.find(x=>x.id==="hero-01").xp===${heroGrowthBefore.xp}`);

  await click('#primary-nav [data-view="library"]');
  await evaluate('(function(){var s=document.querySelector("[data-source-category]");s.value="legacy-quest";s.dispatchEvent(new Event("change",{bubbles:true}));return true})()');
  await waitFor('document.querySelector(".source-entry h3")?.innerText==="Khí thế ngất trời"');
  const legacyQuestCard=await evaluate('document.querySelector(".source-entry")?.innerText||""');
  check(legacyQuestCard.includes('Mở [lễ hộp]')&&legacyQuestCard.includes('UNKNOWN')&&legacyQuestCard.includes('VERIFIED_LEGACY'));
  await click('.source-provenance summary');
  check(await evaluate('document.querySelector(".source-provenance")?.innerText.includes("13d969fc88c141553535c70943aaa98cf9f86616")'));
  console.log('PASS legacy quest reference shows source text, UNKNOWN mechanics, and pinned provenance.');

  await evaluate('(function(){var s=document.querySelector("[data-source-category]");s.value="legacy-city-garrison";s.dispatchEvent(new Event("change",{bubbles:true}));return true})()');
  await waitFor('document.querySelector(".source-entry .tag")?.innerText==="VERIFIED_LEGACY"');
  check(await evaluate('document.querySelector(".source-entry-list")?.innerText.includes("VERIFIED_LEGACY")&&document.querySelector(".hint")?.innerText.includes("375 kết quả")&&document.querySelector(".hint")?.innerText.includes("2 thành legacy-only")'));
  await evaluate('(function(){var i=document.querySelector("#source-query");i.value="Legacy-only";document.querySelector("form[data-form=source-search]").requestSubmit();return true})()');
  await waitFor('document.querySelectorAll(".source-entry").length===10');
  check(await evaluate('Array.from(document.querySelectorAll(".source-entry")).every(x=>x.innerText.includes("Legacy-only"))'));
  console.log('PASS legacy city NPC library exposes all 375 rows and searchable legacy-only references.');

  // D08 requires a functioning market. Build it through the real plot inspector.
  await click('#primary-nav [data-view="city"]');
  await click('[data-action="cityPlotSelect"][data-plot="b-market"]');
  await click('[data-action="upgradePlot"][data-plot="b-market"][data-building="market"]');
  await waitFor(`document.querySelector('[data-plot="b-market"][data-building-state="building"]') !== null`);
  const marketFinish=await waitFor(`JSON.parse(localStorage.getItem('dacky-mobile-save-v1'))?.queues.construction?.finishAt`);
  await advanceToScheduledTime(marketFinish);
  await waitFor(`document.querySelector('[data-plot="b-market"][data-building-state="built"]') !== null`);
  await click('#primary-nav [data-view="market"]');
  for (const [from,amount,received] of [['food',400,141],['stone',200,92],['iron',200,109]]) {
    const saved = () => evaluate(`JSON.parse(localStorage.getItem('dacky-mobile-save-v1'))`);
    const before = await saved();
    await evaluate(`(() => {
      const form = document.querySelector('form[data-form="trade"]');
      form.querySelector('#trade-from').value = ${JSON.stringify(from)};
      form.querySelector('#trade-to').value = 'gold';
      form.querySelector('#trade-amount').value = String(${amount});
      form.requestSubmit();
      return true;
    })()`);
    await waitFor(`JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).stats.tradeCount === ${before.stats.tradeCount+1}`);
    const after = await saved();
    // Stock is fractional and production continues between the two stored snapshots.
    check(Math.abs(after.resources[from]-(before.resources[from]-amount))<1);
    check(Math.abs(after.resources.gold-(before.resources.gold+received))<1);
    check(after.notifications[0].startsWith(`Đổi ${amount} `) && after.notifications[0].includes(` lấy ${received} `));
    check(after.d08Runtime.trade.used === (before.d08Runtime.trade?.used || 0)+amount);
  }
  console.log('PASS constructed the market and verified three settled trade receipts.');
  for(let page=0;page<16&&!(await evaluate('!!document.querySelector(`[data-action="buyArtifact"][data-item="item-1749"]`)'));page++){
    const hasNext=await evaluate('!!Array.from(document.querySelectorAll(`[data-page-key="artifactPage"][data-page]`)).find(x=>x.innerText.includes("Tiếp")&&!x.disabled)');
    if(!hasNext)break;
    await click('[data-page-key="artifactPage"][data-page]');
  }
  check(await evaluate('!!document.querySelector(`[data-action="buyArtifact"][data-item="item-1749"]`)'));
  await click('[data-action="buyArtifact"][data-item="item-1749"]');
  await waitFor('!document.querySelector(`[data-action="buyArtifact"][data-item="item-1749"]`)');
  await delay(400);
  await click('[data-action="setTaxPolicy"][data-policy="heavy"]');
  await waitFor('document.querySelector("[data-action=setTaxPolicy][data-policy=heavy]")?.disabled===true');
  await delay(200);
  await click('[data-action="setTaxPolicy"][data-policy="balanced"]');
  await waitFor('document.querySelector("[data-action=setTaxPolicy][data-policy=balanced]")?.disabled===true');
  console.log('PASS tax policy changes are saved into the economy state.');

  await click('#primary-nav [data-view="heroes"]');
  await click('[data-open-hero-support]');
  await waitFor('document.querySelector(".hero-support-drawer")?.open===true');
  await waitFor('document.querySelectorAll("[data-page-key=heroPage]").length===2');
  await click('[data-page-key="heroPage"][data-page="1"]');
  await waitFor('document.querySelector(".catalog-pages span")?.innerText.includes("Trang 2")');
  check((await evaluate('document.querySelectorAll(".hero-recruit-grid .hero-recruit-card").length'))===8);
  await click('[data-page-key="heroPage"][data-page="0"]');
  await click('.hero-support-drawer > summary');

  await click('#primary-nav [data-view="inventory"]');
  await click('[data-bag-tab="merchant"]');
  await waitFor('document.querySelectorAll("[data-page-key=consumablePage]").length===2');
  await click('[data-page-key="consumablePage"][data-page="1"]');
  await waitFor('Array.from(document.querySelectorAll(".catalog-pages span")).some(x=>x.innerText.includes("Trang 2")&&x.innerText.includes("vật phẩm tiêu hao"))');
  check(await evaluate('Array.from(document.querySelectorAll(".panel")).find(x=>x.querySelector(".panel-title")?.innerText.includes("Thương nhân vật phẩm"))?.querySelectorAll(".inventory-item").length')===24);
  await click('[data-page-key="consumablePage"][data-page="0"]');
  await click('[data-action="buyItem"][data-item="item-0022"]');
  await waitFor('Array.from(document.querySelectorAll(".panel")).find(x=>x.querySelector(".panel-title")?.innerText.includes("Thương nhân vật phẩm"))?.innerText.includes("Trong túi: 1")');
  await click('[data-bag-tab="forge"]');
  await click('[data-page-key="forgePage"][data-page="1"]');
  await waitFor('Array.from(document.querySelectorAll(".catalog-pages span")).some(x=>x.innerText.includes("Trang 2")&&x.innerText.includes("công thức rèn"))');
  await click('[data-page-key="forgePage"][data-page="0"]');

  await click('#primary-nav [data-view="quests"]');
  const legacyQuestIds = () => evaluate(`[...document.querySelectorAll('[data-action="claimSourceQuest"]')].map(row=>row.dataset.quest)`);
  const firstLegacyPage=await legacyQuestIds();
  check(firstLegacyPage.length===20);
  await click('[data-page-key="legacyGameplayPage"][data-page="1"]');
  await waitFor(`document.querySelector('[data-page-key="legacyGameplayPage"]')?.parentElement.querySelector('span')?.innerText === '2/58'`);
  const secondLegacyPage=await legacyQuestIds();
  check(secondLegacyPage.length===20&&secondLegacyPage.every(id=>!firstLegacyPage.includes(id)));
  await click('[data-page-key="legacyGameplayPage"][data-page="0"]');
  check(JSON.stringify(await legacyQuestIds())===JSON.stringify(firstLegacyPage));

  await click('#primary-nav [data-view="pve"]');
  const pveRuntime=await evaluate('({elflandLocations:document.querySelectorAll("#elfland-source-select option").length,buzhouControl:Array.from(document.querySelectorAll("[data-action=pveMarch]")).some(x=>x.dataset.node==="buzhou:1"),elflandBattle:Array.from(document.querySelectorAll("[data-action=pveMarch]")).some(x=>x.dataset.node?.startsWith("elfland:"))})');
  check(pveRuntime.elflandLocations===624&&pveRuntime.buzhouControl&&pveRuntime.elflandBattle);
  await click('.buzhou-door-details > summary');
  check(await evaluate('document.querySelectorAll(".buzhou-door-row").length===5&&Array.from(document.querySelectorAll(".buzhou-door-row")).some(x=>x.innerText.includes("Cửa 5"))'));
  await click('#primary-nav [data-view="library"]');
  await waitFor('document.querySelectorAll(".buzhou-source-floor").length===5');
  await click('.buzhou-source-floor:nth-of-type(4) > summary');
  const buzhouReference=await evaluate('(()=>{const p=Array.from(document.querySelectorAll(".panel")).find(x=>x.querySelector(".panel-title")?.textContent.includes("Bất Chu Sơn"));return {floorCount:document.querySelectorAll(".buzhou-source-floor").length,formationName:Array.from(document.querySelectorAll(".buzhou-source-floor")).map(x=>x.textContent).join(" ").includes("Mục Kiền Liên"),inactive:p?.textContent.includes("xác suất đã xác minh")}})()');
  if(!(buzhouReference.floorCount===5&&buzhouReference.formationName&&buzhouReference.inactive))throw new Error('Buzhou source reference mismatch: '+JSON.stringify(buzhouReference));
  await click('#primary-nav [data-view="library"]');
  await waitFor('!!document.querySelector("[data-change=elflandSource]")');
  await evaluate('(function(){var s=document.querySelector("[data-change=elflandSource]");s.value="4";s.dispatchEvent(new Event("change",{bubbles:true}));return true})()');
  await waitFor('document.querySelector("[data-change=elflandSource]")?.value==="4"&&document.querySelectorAll(".elfland-source-floor").length===30');
  const elflandReference=await evaluate('({locations:document.querySelectorAll("[data-change=elflandSource] option").length,selected:document.querySelector("[data-change=elflandSource]")?.value,floors:document.querySelectorAll(".elfland-source-floor").length,sourceRoster:document.querySelector(".elfland-source-floor ul")?.textContent||"",hasElflandPanel:Array.from(document.querySelectorAll(".panel-title")).some(x=>x.innerText.includes("Tiên Sơn · dữ liệu NPC legacy"))})');
  check(elflandReference.locations===624&&elflandReference.selected==="4"&&elflandReference.floors===30);
  check(elflandReference.sourceRoster.includes("ID binh chủng legacy")&&elflandReference.hasElflandPanel);
  await evaluate('(function(){var s=document.querySelector("[data-change=elflandSource]");s.value="5";s.dispatchEvent(new Event("change",{bubbles:true}));return true})()');
  await waitFor('document.querySelector("[data-change=elflandSource]")?.value==="5"&&document.querySelectorAll(".elfland-source-floor").length===15');
  check(await evaluate('document.querySelector("[data-change=elflandSource]")?.closest(".panel")?.querySelector(".panel-body p b")?.innerText==="Linh Thạch Tịnh Đài"'));
  await evaluate('(function(){var s=document.querySelector("[data-change=elflandSource]");s.value="4";s.dispatchEvent(new Event("change",{bubbles:true}));return true})()');
  await waitFor('document.querySelector("[data-change=elflandSource]")?.value==="4"&&document.querySelectorAll(".elfland-source-floor").length===30');
  check(await evaluate('Array.from(document.querySelectorAll(".elfland-source-floor")).some(x=>x.textContent.includes("ID binh chủng legacy"))'));
  console.log('PASS paginated hero, shop and quest screens; Tiên Sơn and Bất Chu source rosters remain searchable references.');

  await click('#primary-nav [data-view="city"]');
  await click('[data-action="cityPlotSelect"][data-plot="b-altar"]');
  await click('[data-action="upgradePlot"][data-plot="b-altar"][data-building="altar"]');
  await waitFor('Array.from(document.querySelectorAll(".city-extra-plot")).some(x=>x.dataset.plot==="b-altar"&&x.dataset.buildingState==="building")');
  console.log('PASS recruitment building enters its construction state through the plot inspector.');
  const altarFinish=await waitFor(`JSON.parse(localStorage.getItem('dacky-mobile-save-v1'))?.queues.construction?.finishAt`);
  await advanceToScheduledTime(altarFinish);
  await waitFor('Array.from(document.querySelectorAll(".city-extra-plot")).some(x=>x.dataset.plot==="b-altar"&&x.dataset.buildingState==="built")');
  console.log('PASS altar construction completes through the game timer.');

  await click('#primary-nav [data-view="heroes"]');
  await waitFor('Array.from(document.querySelectorAll(".portrait img")).some(x=>x.complete&&x.naturalWidth>0)');
  if(!await evaluate('document.querySelector(".hero-support-drawer")?.open'))await click('[data-open-hero-support]');
  await waitFor('document.querySelector(".hero-support-drawer")?.open');
  check(await evaluate('document.querySelector(".hero-recruit-window .hero-premium-header")?.innerText.includes("Chiêu mộ thần tiên")'));
  check(await evaluate('!!document.querySelector("#hero-recruit-query")&&!!document.querySelector("#hero-recruit-quality")'));
  const recruitId = await waitFor(`document.querySelector('.hero-recruit-card [data-action="recruit"]:not(:disabled)')?.dataset.hero`);
  await click(`[data-action="recruit"][data-hero="${recruitId}"]`);
  await waitFor(`JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).heroes.some(hero=>hero.id===${JSON.stringify(recruitId)})`);
  await click('.hero-support-drawer > summary');
  await waitFor(`!!document.querySelector('[data-select-hero="${recruitId}"]')`);
  await click('#primary-nav [data-view="inventory"]');
  await click('[data-bag-tab="bag"]');
  await click('[data-bag-item="item-01"]');
  await waitFor('!!document.querySelector("[data-equip-select=item-01]")');
  check(await evaluate(`(() => {
    const select=document.querySelector('[data-equip-select="item-01"]');
    select.value=${JSON.stringify(recruitId)};
    return select.value===${JSON.stringify(recruitId)};
  })()`));
  await click('[data-action="equip"][data-item="item-01"]');
  await waitFor('!Array.from(document.querySelectorAll("[data-bag-item]")).some(x=>x.dataset.bagItem==="item-01")');
  await click('#primary-nav [data-view="heroes"]');
  await click(`[data-select-hero="${recruitId}"]`);
  await waitFor('Array.from(document.querySelectorAll(".hero-equipment-slot")).some(x=>x.innerText.includes("Bạch Ngọc Kiếm"))');
  await click('#primary-nav [data-view="inventory"]');
  await click('[data-bag-tab="bag"]');
  await click('[data-bag-item="item-1749"]');
  await waitFor('!!document.querySelector("[data-equip-select=item-1749]")');
  await evaluate('(function(){var s=document.querySelector("[data-equip-select=item-1749]");if(s)s.value="hero-01";return true})()');
  await click('[data-action="equip"][data-item="item-1749"]');
  await waitFor('!Array.from(document.querySelectorAll("[data-bag-item]")).some(x=>x.dataset.bagItem==="item-1749")');
  await click('#primary-nav [data-view="heroes"]');
  await click('[data-select-hero="hero-01"]');
  await waitFor('document.querySelector(".v4-artifact-dock")?.innerText.includes("Phạm Hoang Trần")');
  console.log('PASS recruitment and equipment linked to hero state.');

  await click('#primary-nav [data-view="city"]');
  await click('[data-action="cityPlotSelect"][data-plot="b-altar"]');
  await waitFor('!!document.querySelector("[data-action=demolishPlot][data-plot=b-altar]:not(:disabled)")');
  await evaluate('window.confirm=()=>true');
  await click('[data-action="demolishPlot"][data-plot="b-altar"]');
  await waitFor('(()=>{const s=JSON.parse(localStorage.getItem("dacky-mobile-save-v1")||"{}");return !s.cityPlots?.["b-altar"]&&!Object.values(s.cityPrimarySites||{}).includes("b-altar")})()');
  await waitFor('document.querySelector("#save-status")?.textContent.includes("Đã lưu cục bộ")',5000);
  await delay(300);
  await cdp('Page.reload',{ignoreCache:true});
  await waitFor('document.querySelector("#page-heading h1")?.innerText==="Thành trì"');
  await waitFor('(()=>{const s=JSON.parse(localStorage.getItem("dacky-mobile-save-v1")||"{}");return !s.cityPlots?.["b-altar"]&&!Object.values(s.cityPrimarySites||{}).includes("b-altar")})()');
  await waitFor('document.querySelector(".city-extra-plot[data-plot=b-altar]")?.dataset.occupied==="false"');
  console.log('PASS altar demolition was applied and survived reload.');

  await click('#primary-nav [data-view="army"]');
  const troopRecruitment=await evaluate('({total:Number(document.querySelector(".b16-family-filter [data-army-family=all] small")?.textContent||0),visible:document.querySelectorAll(".b15-family-list [data-army-unit]").length,internalLabels:Array.from(document.querySelectorAll(".b15-family-list [data-army-unit]")).filter(x=>/VERIFIED|SIMULATED|UNKNOWN|Mobile \d+/.test(x.textContent)).length})');
  check(troopRecruitment.total===25&&troopRecruitment.visible===4&&troopRecruitment.internalLabels===0);
  const trainingTroop=await evaluate('(function(){var c=Array.from(document.querySelectorAll(".b15-family-list [data-army-unit]")).find(x=>x.innerText.includes("Trường Kích Binh"));return c?{id:c.dataset.armyUnit,name:c.querySelector(".b9-troop-text b")?.textContent||""}:null})()');
  check(trainingTroop?.id&&trainingTroop.name.length>0);
  await click('[data-army-unit="'+trainingTroop.id+'"]');
  check(await evaluate('document.querySelector(".b15-family-list [data-army-unit][aria-pressed=true]")?.dataset.armyUnit==='+JSON.stringify(trainingTroop.id)+'&&document.querySelector("[data-action=train]")?.dataset.troop==='+JSON.stringify(trainingTroop.id)));
  const trainingTroopName=trainingTroop.name;
  await evaluate('(function(){var n=document.querySelector("#train-count");n.value="1";n.dispatchEvent(new Event("input",{bubbles:true}));return true})()');
  await click('[data-action="train"]');
  await click('[data-army-tab="queue"]');
  const trainingQueue=`Array.from(document.querySelectorAll(".queue-card")).some(x=>x.innerText.includes(${JSON.stringify(trainingTroopName)}))`;
  await delay(350);
  await waitFor(trainingQueue,5000);
  const trainingFinish=await waitFor(`JSON.parse(localStorage.getItem('dacky-mobile-save-v1'))?.queues.training?.finishAt`);
  await advanceToScheduledTime(trainingFinish);
  await waitFor(`!${trainingQueue}`,8000);
  await click('#primary-nav [data-view="world"]');
  await selectWorldTarget('node-001');
  if(recordGameplay)await evaluate('(function(){var s=document.querySelector("#combat-mode");s.value="manual";s.dispatchEvent(new Event("change",{bubbles:true}));return true})()');
  await evaluate('(function(){document.querySelector("#march-count").value="18";return true})()');
  await click('.map-side [data-action="march"][data-node="node-001"]');
  await waitFor('document.querySelector(".map-side")?.innerText.includes("Đang hành quân")',5000);
  let outward=null,fallbackSave=null;
  const saveDeadline=Date.now()+5000;
  do {
    outward=await indexedSave();
    fallbackSave=await evaluate('(()=>{try{return JSON.parse(localStorage.getItem("dacky-mobile-save-v1")||"null")}catch{return null}})()');
    if(savedMarch(outward)&&savedMarch(fallbackSave))break;
    await delay(150);
  } while(Date.now()<saveDeadline);
  const march=savedMarch(outward)||savedMarch(fallbackSave);
  const fallbackMarch=savedMarch(fallbackSave);
  if(!savedMarch(outward)||!fallbackMarch)throw new Error('March missing from canonical G03 save stores: '+JSON.stringify({idb:outward?.d08Runtime?.g03?.active,local:fallbackSave?.d08Runtime?.g03?.active,keys:await evaluate('Object.keys(localStorage)'),toasts:await evaluate('document.querySelector("#toast-stack")?.innerText||""')}));
  const troopTotal=Object.values(march.troops||{}).reduce((sum,count)=>sum+count,0);
  const marchCheck=await evaluate('document.querySelector(".map-side")?.innerText.includes("Đang hành quân")');
  if(!(march.nodeId==='node-001'&&troopTotal===18&&march.finishAt>march.startAt&&march.route?.weightedEdges>0&&marchCheck))throw new Error('March QA mismatch: '+JSON.stringify({nodeId:march.nodeId,troopTotal,finishAt:march.finishAt,startAt:march.startAt,route:march.route,marchCheck}));
  await advanceToScheduledTime(march.finishAt);
  if(recordGameplay){
    await waitFor('document.querySelector("#battle-artifact")!==null',15000);
    await waitFor('document.querySelector(".manual-battle-panel .fidelity-roster.ally .fidelity-hero")&&document.querySelector(".manual-battle-panel .fidelity-roster.enemy .fidelity-hero")&&getComputedStyle(document.querySelector(".manual-battle-panel")).visibility==="visible"',5000);
    await waitFor('document.querySelectorAll(".manual-battle-panel .fidelity-formation .fidelity-sprite").length>=2&&document.querySelector(".manual-battle-panel .battle-scenery")?.naturalWidth>0&&getComputedStyle(document.querySelector(".manual-battle-panel .fidelity-sprite")).backgroundImage.includes("battle-ng/quan")',5000);
    check(await evaluate('document.querySelector(".manual-battle-panel .battle-result-ribbon")&&document.querySelector(".manual-battle-panel .battle-control-deck")&&document.querySelector(".manual-battle-panel .fidelity-arena")'));
    await shot('combat-01-manual-command');
    await click('.battle-artifact-choice[data-value="5045"]');
    await click('.battle-order[data-value="assault"]');
    const artifactCommand=await evaluate('document.querySelector("#battle-artifact")?.selectedOptions[0]?.textContent||""');
    check(artifactCommand.includes('Phạm Hoang Trần'));
    await click('[data-action="battleCommand"]');
    await waitFor('document.querySelector(".manual-battle-panel .battle-header small")?.innerText.includes("HIỆP 2")',5000);
    await recordingHold(6000);
    await click('[data-action="battleAuto"]');
  }
  const settled=await waitFor(`(() => {
    const save=JSON.parse(localStorage.getItem('dacky-mobile-save-v1') || '{}');
    const orders=Object.values(save.d08Runtime?.g03?.active||{});
    const order=orders.find(x=>x.nodeId==='node-001');
    return order?.phase==='RETURNING' ? {finishAt:order.finishAt} : !order && {finishAt:0};
  })()`,12000);
  if(settled.finishAt)await advanceToScheduledTime(settled.finishAt);
  await waitFor(`!Object.values(JSON.parse(localStorage.getItem('dacky-mobile-save-v1') || '{}').d08Runtime?.g03?.active||{}).some(x=>x.nodeId==='node-001')
    && !document.querySelector('.map02-march-mini')`,45000);
  await click('#primary-nav [data-view="reports"]');
  await waitFor('document.querySelector(".report-card")!==null');
  if(recordGameplay)await shot('combat-02-settled-report');
  const observedBattle=await evaluate('document.querySelector(".report-card").innerText.slice(0,1600)');
  check(observedBattle.includes('Chiến lợi phẩm'));
  const battleOutcome=await evaluate('document.querySelector(".report-card .report-result")?.innerText||""');
  check(battleOutcome==='Đại thắng'||battleOutcome==='Rút lui');
  console.log('Observed PvE report ('+battleOutcome+'): '+JSON.stringify(observedBattle));
  const battleTrace=await evaluate('document.querySelector(".report-card details p")?.textContent||"Không có log hiệp"');
  console.log('Observed combat rounds: '+JSON.stringify(battleTrace));
  if(recordGameplay)check((await evaluate('document.querySelector(".report-card").textContent')).includes('Phạm Hoang Trần'));
  if(recordGameplay){
    check(await evaluate('!!document.querySelector(".report-card [data-action=battleReplay]")'));
    await click('.report-card [data-action=battleReplay]');
    await waitFor('document.querySelector(".replay-theater .fidelity-arena")&&document.querySelector(".replay-theater .battle-header-tools")?.innerText.includes("Hiệp 1/")');
    await shot('combat-03-replay-round-1');
    await recordingHold(1600);
    const replayHasNext=await evaluate('!!document.querySelector(".replay-theater [data-replay-next]:not(:disabled)")');
    if(replayHasNext){await click('.replay-theater [data-replay-next]');await recordingHold(1800);}
    await click('.replay-theater [data-replay-play]');
    await recordingHold(3200);
    await click('.replay-theater [data-replay-close]');
    await waitFor('!document.querySelector(".replay-theater")');
  }
  await recordingHold(9000);
  console.log('PASS troop training, march settlement, loot and battle report.');
  await click('#primary-nav [data-view="city"]');
  await click('.city-management-drawer>summary');
  await waitFor('document.querySelector(".city-management-drawer")?.open');
  await waitFor('Array.from(document.querySelectorAll(".panel-title")).some(x=>x.textContent.includes("Quản lý thành phụ"))');
  if(recordGameplay)await shot('product-01-developed-city');
  await recordingHold(8000);
  const cityLedger=await evaluate('({actions:Array.from(document.querySelectorAll(".city-management-drawer [data-action=upgradeCity]")).map(x=>x.dataset.city),empty:document.querySelector(".city-management-drawer .empty-state")?.innerText||""})');
  if(battleOutcome==='Đại thắng')check(cityLedger.actions.includes('node-001'));
  else check(cityLedger.actions.length===0&&cityLedger.empty.includes('Chưa có thành phụ'));
  console.log('PASS city manager matches the actual '+battleOutcome+' settlement: '+JSON.stringify(cityLedger));

  await click('#primary-nav [data-view="settings"]');
  await click('[data-action="export"]');
  await delay(300);
  const saved=await evaluate('new Promise(function(resolve){var q=indexedDB.open("dacky-mobile-local",1);q.onsuccess=function(){var r=q.result.transaction("saves").objectStore("saves").get("campaign");r.onsuccess=function(){resolve(!!r.result?.payload)}};q.onerror=function(){resolve(false)}})');
  check(saved===true);
  await cdp('Page.reload',{ignoreCache:true});
  await waitFor('document.querySelector("#page-heading h1")?.innerText==="Thiết lập"');
  await waitFor('document.querySelector("#realm-title")?.innerText==="Tây Kỳ"');
  console.log('PASS IndexedDB save survives reload.');

  if(recordGameplay){
    const route=['city','heroes','inventory','army','world','pve','quests','market','reports','city'];let index=0;
    while(Date.now()-recordingStartedAt<190000){
      const view=route[index++%route.length];await click('#primary-nav [data-view='+JSON.stringify(view)+']');await waitFor('location.hash==="#'+view+'"');await recordingHold(4500);
    }
  }

  if(!desktopOnly){
  await cdp('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
  await click('#primary-nav [data-view="city"]');
  await waitFor('document.querySelector("#page-heading h1")?.innerText==="Thành trì"');
  if(await evaluate('document.querySelector(".art01-camera")?.classList.contains("art01-overview")'))await click('[data-action="cityZoom"]');
  await delay(120);
  await waitFor('document.documentElement.scrollWidth<=innerWidth',5000);
  const mobile=await evaluate('({width:innerWidth,scroll:document.documentElement.scrollWidth,nav:getComputedStyle(document.querySelector("#primary-nav")).display,buildings:document.querySelectorAll(".city-building").length})');
  if(mobile.scroll>mobile.width)console.log('Portrait overflow elements: '+JSON.stringify(await evaluate('(function(){return Array.from(document.querySelectorAll("body *")).map(e=>{var r=e.getBoundingClientRect();return {tag:e.tagName,id:e.id,cls:typeof e.className==="string"?e.className:"",left:Math.round(r.left),right:Math.round(r.right),width:Math.round(r.width),scroll:e.scrollWidth,client:e.clientWidth,overflow:getComputedStyle(e).overflowX}}).filter(e=>e.right>innerWidth+1||e.left< -1).sort((a,b)=>b.right-a.right).slice(0,16)})()')));
  check(mobile.width===390&&mobile.nav!=='none'&&mobile.buildings===30&&mobile.scroll<=mobile.width);
  const portraitCity=await evaluate('(function(){var c=document.querySelector(".art01-camera"),w=document.querySelector(".art01-world");return {camera:c.clientHeight,world:w.getBoundingClientRect().height,overview:c.classList.contains("art01-overview")}})()');
  console.log('PORTRAIT city camera: '+JSON.stringify(portraitCity));
  if(!portraitCity.overview)check(Math.abs(portraitCity.camera-portraitCity.world)<=2);
  console.log('PASS 390px portrait city camera fills its available height: '+JSON.stringify(portraitCity));
  await shot('13-city-mobile-390');
  await click('#primary-nav [data-view="world"]');
  await shot('14-world-mobile-390');
  console.log('PASS 390px mobile layout: '+JSON.stringify(mobile));
  await cdp('Emulation.setDeviceMetricsOverride',{width:844,height:390,deviceScaleFactor:1,mobile:true});
  await click('#primary-nav [data-view="city"]');
  const landscape=await evaluate('({width:innerWidth,height:innerHeight,scroll:document.documentElement.scrollWidth,nav:getComputedStyle(document.querySelector("#primary-nav")).display})');
  check(landscape.width===844&&landscape.height===390&&landscape.nav!=='none'&&landscape.scroll<=landscape.width);
  await shot('15-city-mobile-landscape-844');
  console.log('PASS 844x390 Android-landscape layout: '+JSON.stringify(landscape));
  }

  }


  // R4 exercises the opt-in preview against a new isolated real Save v4.
  // Keep the canonical smoke path above intact; do not bypass its assertions.
  if(!portraitOnly&&!landscapeOnly){
    await cdp('Emulation.setDeviceMetricsOverride',{width:1440,height:900,deviceScaleFactor:1,mobile:false});
    const previewUrl=new URL(baseUrl);previewUrl.searchParams.set('ui','native');previewUrl.hash='';
    await cdp('Page.navigate',{url:previewUrl.href});
    await waitFor('document.readyState==="complete"&&document.body.classList.contains("native-ui")&&!!document.querySelector("form[data-form=new-game]")',30000);
    await evaluate('(()=>{document.querySelector("#new-city-name").value="Nghiệm thu R4";document.querySelector("form[data-form=new-game]").requestSubmit();return true})()');
    await waitFor('location.hash==="#city"&&!!document.querySelector(".city-management-drawer")');
    await click('.city-management-drawer>summary');
    await waitFor('document.querySelectorAll(".native-city-tabs [role=tab]").length>=6');
    await click('#native-city-tab-queue');
    check(await evaluate('!document.querySelector("#native-city-page-queue").hidden&&document.querySelector("#native-city-page-queue").textContent.includes("Mệnh lệnh trong thành")'));
    await click('#native-city-tab-production');
    check(await evaluate('!document.querySelector("#native-city-page-production").hidden&&document.querySelectorAll("#native-city-page-production .city-production").length>0'));
    await shot('native-r4-city-production');
    await click('.city-management-drawer>summary');
    await click('.art01-camera-tools [data-action="cityDirectory"]');
    check(await evaluate('(()=>{const input=document.querySelector(".native-city-search input");if(!input)return false;input.value="zzzz-not-a-building";input.dispatchEvent(new Event("input",{bubbles:true}));return [...document.querySelectorAll(".art01-directory-item")].every(x=>x.hidden)})()'));
    check(await evaluate('(()=>{const input=document.querySelector(".native-city-search input");input.value="";input.dispatchEvent(new Event("input",{bubbles:true}));return [...document.querySelectorAll(".art01-directory-item")].some(x=>!x.hidden)})()'));
    await click('#primary-nav [data-view="heroes"]');
    await waitFor('!!document.querySelector("form[data-form=native-hero-roster]")');
    const searchForm=async (kind,value)=>{
      const selector='form[data-form="'+kind+'"]';
      check(await evaluate('(()=>{const form=document.querySelector('+JSON.stringify(selector)+');if(!form)return false;form.elements.query.value='+JSON.stringify(value)+';form.requestSubmit();return true})()'));
    };
    await searchForm('native-hero-roster','zzzz-no-hero');
    await waitFor('document.querySelector(".hero-vacant")?.textContent.includes("Không có thần tiên phù hợp")');
    await searchForm('native-hero-roster','');
    await waitFor('document.querySelectorAll(".hero-roster-choice").length>0');
    await shot('native-r4-heroes');
    await click('[data-open-hero-support]');
    await waitFor('!!document.querySelector("#native-recruit-status")');
    check(await evaluate('(()=>{document.querySelector("#native-recruit-status").value="owned";document.querySelector("[data-hero-recruit-search]").click();return true})()'));
    await waitFor('document.querySelector("#native-recruit-status")?.value==="owned"');
    await shot('native-r4-recruit');
    await click('#primary-nav [data-view="inventory"]');
    await waitFor('!!document.querySelector("form[data-form=native-bag-search]")');
    await searchForm('native-bag-search','zzzz-no-item');
    await waitFor('document.querySelectorAll("[data-bag-item]").length===0');
    await searchForm('native-bag-search','');
    await waitFor('document.querySelectorAll("[data-bag-item]").length>0');
    await shot('native-r4-inventory');
    await click('#primary-nav [data-view="market"]');
    await waitFor('!!document.querySelector(".native-market-deck form[data-form=native-market-search]")');
    await searchForm('native-market-search','zzzz-no-offer');
    await waitFor('document.querySelectorAll("[data-action=buyXu],[data-action=buyEarnedItem],[data-action=combineGemD04],[data-action=buyArtifact]").length===0');
    await searchForm('native-market-search','');
    await waitFor('document.querySelectorAll("[data-action=buyXu],[data-action=buyEarnedItem],[data-action=combineGemD04],[data-action=buyArtifact]").length>0');
    await shot('native-r4-market');
    console.log('PASS Native R4 isolated city tabs, full-catalogue hero/item/market filters and real recruit state.');

    await click('#primary-nav [data-view="army"]');
    await waitFor('!!document.querySelector("form[data-form=native-army-search]")');
    await searchForm('native-army-search','zzzz-no-unit');
    await waitFor('document.querySelectorAll("[data-army-unit]").length===0&&!document.querySelector("[data-action=train]")');
    await searchForm('native-army-search','');
    await waitFor('document.querySelectorAll("[data-army-unit]").length>0');
    await shot('native-r5-army');
    check(await evaluate('(()=>{const s=document.querySelector(".b9-stats");if(!s)return false;const c=getComputedStyle(s);return c.gridTemplateColumns.split(" ").length===4&&Array.from(s.children).every(x=>x.textContent.trim())&&!!Array.from(s.children).find(x=>x.textContent.startsWith("Tải"))})()'));
    await shot('native-r7-army-compact');
    await click('#primary-nav [data-view="pve"]');
    await waitFor('!!document.querySelector(".native-mountain-search input")');
    check(await evaluate('(()=>{const sel=document.querySelector("select[data-change=elflandSource]"),search=sel.previousElementSibling.querySelector("input"),id=sel.value,total=sel.options.length;search.value="zzzz-no-mountain";search.dispatchEvent(new Event("input",{bubbles:true}));const ok=sel.value===id&&sel.options.length===1;search.value="";search.dispatchEvent(new Event("input",{bubbles:true}));return ok&&total===624&&sel.options.length===624&&sel.value===id})()'));
    const mountainTab=await evaluate('(()=>{const pane=document.querySelector(".native-mountain-search")?.closest("[role=tabpanel]");return pane?.getAttribute("aria-labelledby")||""})()');
    if(mountainTab)await click('#'+mountainTab);
    await shot('native-r5-mountain');
    await click('#primary-nav [data-view="world"]');
    await waitFor('!!document.querySelector("[data-action=mapManageLand]")');
    await click('[data-action="mapManageLand"]');
    await waitFor('!!document.querySelector("form[data-form=native-land-search]")');
    await searchForm('native-land-search','zzzz-no-land');
    await waitFor('document.querySelector("form[data-form=native-land-search] input[name=query]")?.value==="zzzz-no-land"');
    await searchForm('native-land-search','');
    await shot('native-r5-territory');
    await click('#primary-nav [data-view="settings"]');
    await waitFor('!!document.querySelector(".native-save-notice")');
    const saveTab=await evaluate('document.querySelector(".native-save-notice")?.closest("[role=tabpanel]")?.getAttribute("aria-labelledby")||""');
    if(saveTab)await click('#'+saveTab);
    await shot('native-r5-save');
    console.log('PASS Native R5 army search with no-match guard, all 624 mountain choices, territory filter and isolated save notice.');
    await click('#primary-nav [data-view="heroes"]');
    if(await evaluate('!!document.querySelector(".hero-support-drawer > summary")'))await click('.hero-support-drawer > summary');
    await click('[data-live-hero-tab="stats"]');
    await waitFor('!!document.querySelector(".native-stat-dossier")');
    check(await evaluate('document.querySelectorAll(".native-final-stats .native-fact").length>=5&&document.querySelectorAll(".hero-stat-exp progress").length>=1'));
    await shot('native-r6-hero-stats');
    check(await evaluate('(()=>{const s=document.querySelector("[data-live-hero-panel=stats]");return !!s.querySelector(".native-r7-input-details")&&!s.querySelector(".native-r7-input-details").open&&getComputedStyle(s.querySelector(".hero-stats")).display==="none"})()'));
    await shot('native-r7-hero-compact');
    await click('[data-live-hero-tab="growth"]');
    await waitFor('!document.querySelector("[data-live-hero-panel=growth]").hidden&&document.querySelectorAll(".native-growth-card").length===4');
    check(await evaluate('["ascendHero","deifyHero","rebirthHero","trainDivine"].every(action=>document.querySelectorAll(".native-growth-grid [data-action="+action+"]").length===1)'));
    await shot('native-r6-growth');
    await click('[data-live-hero-tab="artifacts"]');
    await waitFor('!document.querySelector("[data-live-hero-panel=artifacts]").hidden&&document.querySelectorAll("[data-live-hero-panel=artifacts] .v4-artifact-dock article").length===4');
    await shot('native-r6-artifacts');
    await click('[data-live-hero-tab="specialty"]');
    await waitFor('!document.querySelector("[data-live-hero-panel=specialty]").hidden&&!!document.querySelector(".native-specialty-panel")');
    await shot('native-r6-specialty');
    await click('[data-live-hero-tab="skills"]');
    await waitFor('!document.querySelector("[data-live-hero-panel=skills]").hidden&&!!document.querySelector(".native-skill-preview")');
    if(await evaluate('!!document.querySelector("[data-native-skill-preview]")')){
      await click('[data-native-skill-preview]');
      await waitFor('document.querySelector(".native-skill-preview [role=status]").textContent.includes("xem thử")||document.querySelector(".native-skill-preview [role=status]").textContent.includes("xem xong")');
    }
    await shot('native-r6-skill-preview');
    await click('#primary-nav [data-view="pve"]');
    await waitFor('document.querySelectorAll(".pve-challenge-selector .native-meter progress").length===2');
    const pveTab=await evaluate('document.querySelector(".pve-challenge-selector")?.closest("[role=tabpanel]")?.getAttribute("aria-labelledby")||""');
    if(pveTab)await click('#'+pveTab);
    await shot('native-r6-pve');
    await click('#primary-nav [data-view="quests"]');
    await waitFor('document.querySelectorAll(".native-quest-objectives .native-meter").length>0');
    await shot('native-r6-quests');
    console.log('PASS Native R6 real hero stats, growth actions, artifact slots, specialty, skill preview and progression meters.');

  }

  if(errors.length)throw new Error('Browser console/runtime errors: '+errors.join(' | '));
  if(new URL(baseUrl).pathname.endsWith('/offline.html'))check(externalRequests.size===0);
  if(new URL(baseUrl).pathname.endsWith('/offline.html'))console.log('PASS single-file page made no cross-origin HTTP requests.');
  console.log('PASS zero browser runtime/console errors.');
} finally {
  if(recorder){
    recordingActive=false;
    await frameCapture;
    recorder.stdin.end();
    const exitCode=recorder.exitCode??await new Promise(resolve=>recorder.once('exit',resolve));
    if(exitCode!==0)throw new Error('Gameplay video encoder exited with code '+exitCode);
  }
  try { socket?.close(); } catch {}
  browser.kill('SIGTERM');
  await delay(300);
  await rm(profile,{recursive:true,force:true}).catch(()=>{});
}
