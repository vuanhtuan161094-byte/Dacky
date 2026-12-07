"""Real pointer/paint audit of the exact offline HTML, not a simulated game.
Fresh account and explicit five-army late-game fixtures in isolated contexts.
No virtual clock during performance samples; no mutation of production saves.
"""
import json,os,time,statistics,traceback,re
from pathlib import Path
from playwright.sync_api import sync_playwright
OUT=Path('qa/perf-evidence');OUT.mkdir(parents=True,exist_ok=True)
URL=Path('dist/offline.html').resolve().as_uri()
result={'head':os.environ.get('GITHUB_SHA'),'status':'INCOMPLETE','mode':'offline file://, real Chromium clock, 1280x720, headless CI','views':[],'clicks':[],'findings':[],'errors':[],'samples':[],'buildings':[],'inputAudits':[]}
NAV=['city','heroes','inventory','army','world','pve','tech','library','quests','events','market','reports','settings']
INIT="""()=>{
 window.__audit={long:[],events:[],images:[],mut:0};
 for(const type of ['longtask','event'])try{new PerformanceObserver(list=>{for(const e of list.getEntries())window.__audit[type==='longtask'?'long':'events'].push({name:e.name,duration:e.duration,start:e.startTime,delay:(e.processingStart||e.startTime)-e.startTime,interactionId:e.interactionId||0});}).observe({type,buffered:true,durationThreshold:16});}catch{}
 document.addEventListener('error',e=>{if(e.target?.tagName==='IMG')window.__audit.images.push((e.target.getAttribute('src')||'').slice(0,160))},true);
}"""
def issue(where,message,kind='functional'):
 result['findings'].append({'where':where,'kind':kind,'message':str(message)[:400]})
def snap(page,name):
 try:page.screenshot(path=str(OUT/(name+'.png')),timeout=20000,animations='allow')
 except Exception as ex:issue(name,'Screenshot: '+str(ex),'test')
def visible(page,selector):
 loc=page.locator(selector)
 for i in range(min(loc.count(),80)):
  q=loc.nth(i)
  if q.is_visible():return q
 return None
def point(loc,scroll=True):
 if scroll:loc.evaluate("el=>el.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'})")
 return loc.evaluate("""el=>{const r=el.getBoundingClientRect(),pts=[[.5,.5],[.25,.25],[.75,.25],[.25,.75],[.75,.75]],hit=pts.map(([a,b])=>{const x=r.left+r.width*a,y=r.top+r.height*b,h=document.elementFromPoint(x,y);return {x,y,ok:!!h&&(h===el||el.contains(h)),hit:h?.outerHTML.slice(0,140)}});return {disabled:el.disabled||el.getAttribute('aria-disabled')==='true',w:r.width,h:r.height,center:hit[0],usable:hit.find(p=>p.ok)||null}}""")
def click(page,loc,name,required=True):
 if loc is None:
  if required:issue(name,'No visible control')
  return False
 try:
  p=point(loc)
  if p['disabled']:return False
  if not p['usable']:
   issue(name,'Pointer blocked: '+str(p['center']['hit']));return False
  before=page.evaluate("performance.now()")
  # Mouse event goes through browser hit-testing. Wait until next two paints.
  page.mouse.click(p['usable']['x'],p['usable']['y'])
  after=page.evaluate("()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(performance.now()))))")
  result['clicks'].append({'where':name,'twoPaintMs':round(after-before,1),'centerHit':p['center']['ok']})
  return True
 except Exception as ex:issue(name,ex);return False
def sample(page,name,ms=1300):
 try:
  x=page.evaluate("""ms=>new Promise(resolve=>{let first=0,last=0,dt=[];const a=window.__audit,base=a.long.length,start=performance.now();function tick(now){if(!first){first=last=now;}else{dt.push(now-last);last=now;}if(now-start<ms)requestAnimationFrame(tick);else{const sorted=[...dt].sort((a,b)=>a-b);resolve({fps:+(dt.length*1000/Math.max(1,last-first)).toFixed(1),p95FrameMs:+(sorted[Math.floor((sorted.length-1)*.95)]||0).toFixed(1),maxFrameMs:+Math.max(0,...dt).toFixed(1),longTasks:a.long.slice(base).map(e=>e.duration),dom:document.getElementsByTagName('*').length,heapMB:performance.memory?+(performance.memory.usedJSHeapSize/1048576).toFixed(1):null});}}requestAnimationFrame(tick)})""",ms)
  x['where']=name;result['samples'].append(x)
 except Exception as ex:issue(name,ex,'test')
def nav(page,view):
 loc=visible(page,'#primary-nav [data-view="'+view+'"],#mobile-nav [data-view="'+view+'"]')
 if not click(page,loc,'nav/'+view):return False
 try:
  page.wait_for_function("view=>location.hash==='#'+view",arg=view,timeout=3500)
  return True
 except Exception:issue('nav/'+view,'Hash did not change after click');return False
def tabset(page,selector,name,limit=32):
 # Snapshot stable identifiers before re-render. Each click is a genuine UI action.
 vals=page.locator('['+selector+']').evaluate_all("(els,attr)=>[...new Set(els.map(e=>e.getAttribute(attr))) ]",selector)[:limit]
 for value in vals:
  loc=visible(page,'['+selector+'='+json.dumps(value)+']')
  if loc is not None:click(page,loc,name+'/'+str(value))
def hit_audit(page,view):
 # Onscreen enabled buttons only; offscreen items need scrolling, not defects.
 rows=page.evaluate("""()=>[...document.querySelectorAll('#scene button:not(:disabled),#scene summary,#scene select:not(:disabled),#scene input:not(:disabled)')].filter(e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width>0&&r.height>0&&r.left>=0&&r.top>=0&&r.right<=innerWidth&&r.bottom<=innerHeight&&s.visibility==='visible'&&s.display!=='none'&&!e.closest('[aria-hidden=true]')}).map(e=>{const r=e.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,h=document.elementFromPoint(x,y);return {label:(e.innerText||e.getAttribute('aria-label')||e.title||e.id||'').trim().slice(0,80),action:e.dataset.action||e.tagName,hit:!!h&&(h===e||e.contains(h)),blocker:h?.className?.baseVal||String(h?.className||'').slice(0,100)}})""")
 result['inputAudits'].append({'view':view,'onscreen':len(rows),'centerBlocked':[r for r in rows if not r['hit']][:60]})
def fixture_context(browser,raw=None):
 ctx=browser.new_context(viewport={'width':1280,'height':720},service_workers='block')
 page=ctx.new_page();page.on('pageerror',lambda ex:result['errors'].append(str(ex)))
 page.add_init_script("("+INIT+")()")
 if raw:
  # Preserve all remaining durations relative to actual clock. No free player assets.
  page.add_init_script("""(()=>{if(localStorage.getItem('dacky-mobile-save-v1'))return;const s="""+json.dumps(raw,ensure_ascii=False)+""",delta=Date.now()-s.lastTickAt;function shift(v){if(Array.isArray(v))return v.map(shift);if(v&&typeof v==='object'){for(const k of Object.keys(v))v[k]=shift(v[k]);return v;}return typeof v==='number'&&v>1e12&&v<3e12?v+delta:v;}shift(s);localStorage.setItem('dacky-mobile-save-v1',JSON.stringify(s));})()""")
 start=time.perf_counter();page.goto(URL,wait_until='domcontentloaded',timeout=90000)
 if raw:page.locator('#primary-nav [data-view="city"]').wait_for(state='attached',timeout=60000)
 else:
  page.locator('form[data-form="new-game"]').wait_for(timeout=60000)
  page.locator('#new-city-name').fill('QA phản hồi chuột')
  click(page,page.locator('form[data-form="new-game"] button').first,'fresh/create')
  page.locator('.art01-guide').wait_for(timeout=60000)
 page.wait_for_timeout(400)
 result.setdefault('startup',[]).append({'fixture':'late-game' if raw else 'fresh','seconds':round(time.perf_counter()-start,2)})
 return ctx,page
def city(page):
 tabset(page,'data-zone','city/zone')
 if click(page,visible(page,'.art01-camera-tools [data-action="cityDirectory"]'),'city/directory'):
  ids=page.locator('.art01-directory-item').evaluate_all("els=>els.map(e=>e.dataset.building)")
  for id in ids:
   if not visible(page,'.art01-directory-item[data-building='+json.dumps(id)+']'):
    click(page,visible(page,'.art01-camera-tools [data-action="cityDirectory"]'),'city/directory/reopen')
   if click(page,visible(page,'.art01-directory-item[data-building='+json.dumps(id)+']'),'building/'+id):
    result['buildings'].append(id)
    page.keyboard.press('Escape')
  if visible(page,'.art01-directory .art01-close'):click(page,visible(page,'.art01-directory .art01-close'),'city/directory/close')
 click(page,visible(page,'[data-action="cityZoom"]'),'city/zoom')
 cam=visible(page,'.art01-camera')
 if cam:
  r=cam.bounding_box();x=r['x']+r['width']*.42;y=r['y']+r['height']*.5
  prev=cam.evaluate("el=>[el.scrollLeft,el.scrollTop]");page.mouse.move(x,y);page.mouse.down();page.mouse.move(x-170,y-55,steps=14);page.mouse.up()
  result['cityDrag']={'before':prev,'after':cam.evaluate("el=>[el.scrollLeft,el.scrollTop]")}
 click(page,visible(page,'[data-action="cityCenter"]'),'city/center')
def map_moves(page):
 for action in ['mapClose','mapZoomIn','mapZoomOut','mapOverview','mapReset']:
  loc=visible(page,'[data-action="'+action+'"]')
  if loc:click(page,loc,'world/'+action)
 # Collapse command panel while moving, to avoid deliberately open overlay.
 panel=visible(page,'[data-g03-panel]')
 if panel and panel.evaluate('el=>el.open'):click(page,panel.locator('summary'),'world/close-armies')
 loc=visible(page,'[data-world-map]')
 if not loc:return
 r=loc.bounding_box();x=r['x']+r['width']*.5;y=r['y']+r['height']*.45
 def transform():return page.locator('.world-map-content').evaluate("el=>el.style.transform")
 old=transform();page.mouse.move(x,y);page.mouse.wheel(0,-380);page.wait_for_timeout(150);zoomed=transform()
 page.mouse.down();page.mouse.move(x-180,y+65,steps=20);page.mouse.up();dragged=transform()
 result['worldPointer']={'before':old,'zoom':zoomed,'drag':dragged}
 if old==zoomed:issue('world/wheel','Wheel did not change camera')
 if zoomed==dragged:issue('world/drag','Drag did not change camera')
 sample(page,'world/after-pan')
 click(page,visible(page,'[data-action="territoryHome"]'),'world/home')
 panel=visible(page,'[data-g03-panel]')
 if panel:
  if not panel.evaluate('el=>el.open'):click(page,panel.locator('summary'),'world/army-panel')
  ids=panel.locator('[data-g03-order]').evaluate_all("els=>els.map(e=>e.dataset.g03Order)")
  result['fiveVisible']=len(ids)
  for id in ids:
   if not panel.evaluate('el=>el.open'):click(page,panel.locator('summary'),'world/army-panel/reopen')
   click(page,visible(page,'[data-action="g03Select"][data-army-id='+json.dumps(id)+']'),'world/select/'+id)
  snap(page,'world-five-armies')
  if panel.evaluate('el=>el.open'):click(page,panel.locator('summary'),'world/army-panel/close')
try:
 with sync_playwright() as pw:
  browser=pw.chromium.launch(executable_path='/usr/bin/google-chrome',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
  result['browser']=browser.version
  fresh,page=fixture_context(browser)
  sample(page,'fresh/city');snap(page,'fresh-city')
  fresh.close()
  data=json.loads(Path('qa/g03-evidence/five-armies.json').read_text())
  ctx,page=fixture_context(browser,data)
  for view in NAV:
   if not nav(page,view):continue
   result['views'].append(view);sample(page,view);snap(page,'view-'+view);hit_audit(page,view)
   if view=='city':city(page)
   elif view=='heroes':tabset(page,'data-live-hero-tab','hero/tab');tabset(page,'data-select-hero','hero/roster',6)
   elif view=='inventory':tabset(page,'data-bag-tab','bag/tab');tabset(page,'data-bag-filter','bag/filter',12)
   elif view=='army':tabset(page,'data-army-tab','army/tab');tabset(page,'data-army-family','army/family',8)
   elif view=='world':map_moves(page)
   elif view=='events':tabset(page,'data-event-tab','event/tab')
  result['lateGameImageErrors']=page.evaluate("window.__audit.images")
  result['lateGameLongTasks']=page.evaluate("window.__audit.long")
  ctx.close()
  battle=Path('qa/perf-evidence/manual-battle.json')
  if battle.exists():
   bc,bp=fixture_context(browser,json.loads(battle.read_text()))
   live=bp.locator('.manual-battle-panel')
   live.wait_for(timeout=30000);sample(bp,'combat/live',2500);snap(bp,'combat-live')
   for value in ['balanced','attack','defense']:
    loc=visible(bp,'[data-battle-choice="stance"][data-value="'+value+'"]')
    if loc:click(bp,loc,'combat/stance/'+value)
   click(bp,visible(bp,'[data-action="battleSpeed"]'),'combat/speed',False)
   if click(bp,visible(bp,'.battle-issue'),'combat/issue'):
    bp.wait_for_timeout(300);sample(bp,'combat/after-command',1500);snap(bp,'combat-after-command')
   loc=visible(bp,'.battle-auto[data-action="battleAuto"]')
   if loc:click(bp,loc,'combat/auto');bp.wait_for_timeout(500);sample(bp,'combat/replay',1800)
   if visible(bp,'[data-replay-close]'):click(bp,visible(bp,'[data-replay-close]'),'combat/close-replay')
   result['combatImageErrors']=bp.evaluate("window.__audit.images");bc.close()
  browser.close()
  result['status']='AUDITED'
except Exception as ex:
 issue('harness',ex,'test');result['trace']=traceback.format_exc()
finally:
 (OUT/'audit.json').write_text(json.dumps(result,ensure_ascii=False,indent=2))
 summary={k:result[k] for k in ['head','status','mode','views','findings','errors','samples','buildings']}
 summary.update(clicks=len(result['clicks']),centerBlocked=sum(len(x['centerBlocked']) for x in result['inputAudits']),fiveVisible=result.get('fiveVisible'),worldPointer=result.get('worldPointer'),cityDrag=result.get('cityDrag'),startup=result.get('startup'))
 print('DACKY_POINTER_PERF '+json.dumps(summary,ensure_ascii=False))
