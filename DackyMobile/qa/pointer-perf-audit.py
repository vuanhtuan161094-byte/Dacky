"""Real pointer/paint audit of the exact offline HTML, not a simulated game.
Fresh account and explicit five-army late-game fixtures in isolated contexts.
No virtual clock during performance samples; no mutation of production saves.
"""
import json,os,time,statistics,traceback,re,io,hashlib
from PIL import Image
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
def motion(page,name,frames=5):
 # Actual browser pixels and measured capture intervals, not synthetic animation.
 imgs=[];times=[]
 for _ in range(max(6,frames)):
  times.append(time.perf_counter())
  imgs.append(Image.open(io.BytesIO(page.screenshot(timeout=20000,animations='allow'))).convert('RGB'))
  page.wait_for_timeout(65)
 durations=[max(60,min(800,round((b-a)*1000))) for a,b in zip(times,times[1:])]
 imgs[0].save(OUT/(name+'.gif'),save_all=True,append_images=imgs[1:],duration=durations+[durations[-1]],loop=0,optimize=True)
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
 # Classify the legacy center-hit candidates without counting clipped/closed
 # scroll content as a dead button. Intersect all actual overflow clips.
 rows=page.evaluate("""()=>[...document.querySelectorAll('#scene button:not(:disabled),#scene summary,#scene select:not(:disabled),#scene input:not(:disabled)')].map(e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);if(!r.width||!r.height||r.left<0||r.top<0||r.right>innerWidth||r.bottom>innerHeight||s.visibility!=='visible'||s.display==='none'||e.closest('[aria-hidden=true]'))return null;const cx=r.left+r.width/2,cy=r.top+r.height/2,h=document.elementFromPoint(cx,cy),hit=!!h&&(h===e||e.contains(h));let l=r.left,t=r.top,rr=r.right,b=r.bottom,reason='';for(let p=e;p;p=p.parentElement){const c=getComputedStyle(p);if(p.hidden||c.display==='none'||c.visibility==='hidden'||c.opacity==='0'){reason='hidden';break;}if(p.tagName==='DETAILS'&&!p.open&&!p.querySelector(':scope > summary')?.contains(e)){reason='closed-details';break;}if(p===e)continue;const pr=p.getBoundingClientRect();if(/hidden|clip|auto|scroll/.test(c.overflowX)){l=Math.max(l,pr.left);rr=Math.min(rr,pr.right);}if(/hidden|clip|auto|scroll/.test(c.overflowY)){t=Math.max(t,pr.top);b=Math.min(b,pr.bottom);}}if(!reason&&(rr<=l||b<=t))reason='clipped';let usable=false;if(!reason){for(const [x,y] of [[.5,.5],[.2,.2],[.8,.2],[.2,.8],[.8,.8]]){const a=document.elementFromPoint(l+(rr-l)*x,t+(b-t)*y);if(a&&(a===e||e.contains(a))){usable=true;break;}}if(!hit&&usable)reason='partial-hit';if(!hit&&!usable&&!reason)reason='covered';}return {label:(e.innerText||e.getAttribute('aria-label')||e.title||e.id||'').trim().slice(0,80),action:e.dataset.action||e.tagName,hit,reason,blocker:h?.className?.baseVal||String(h?.className||'').slice(0,100)};}).filter(Boolean)""")
 result['inputAudits'].append({'view':view,'onscreen':len(rows),'centerBlocked':[r for r in rows if not r['hit']][:100],'covered':[r for r in rows if r['reason']=='covered']})
def select_native_tabs(page,view):
 tabs=page.locator('#scene .native-deck-tabs [role=tab]')
 for i in range(tabs.count()):
  loc=tabs.nth(i)
  if not loc.is_visible():continue
  label=(loc.inner_text() or str(i)).strip()
  if click(page,loc,view+'/native-tab/'+label):
   if loc.get_attribute('aria-selected')!='true':issue(view+'/native-tab/'+label,'Tab selection did not update')
def soak(page):
 # Real clock, repeated navigation + map drag; no virtual-time FPS claims.
 start=time.perf_counter();rounds=0;before=len(result['clicks'])
 while time.perf_counter()-start<60:
  for view in ['world','city','heroes','army','inventory','pve','quests']:
   if not nav(page,view):continue
   if view=='world':
    panel=visible(page,'[data-g03-panel]')
    if panel and panel.evaluate('el=>el.open'):click(page,panel.locator(':scope > summary'),'soak/close-armies')
    vp=visible(page,'[data-world-map]')
    if vp:
     xy=vp.evaluate("""el=>{const r=el.getBoundingClientRect();for(const [a,b] of [[.50,.42],[.60,.35],[.40,.35],[.70,.5]]){const x=r.left+r.width*a,y=r.top+r.height*b,h=document.elementFromPoint(x,y);if(h?.closest('.world-map-content'))return [x,y]}return null}""")
     if xy:
      page.mouse.move(*xy);page.mouse.down();page.mouse.move(xy[0]-100,xy[1]+30,steps=12);page.mouse.up()
   page.wait_for_timeout(180)
  rounds+=1
 raw=page.evaluate("JSON.parse(localStorage.getItem('dacky-mobile-save-v1')||'null')")
 if not raw or raw.get('version')!=4:issue('soak/save','Save v4 missing')
 else:
  ids=sorted(raw.get('d08Runtime',{}).get('g03',{}).get('active',{}))
  page.reload(wait_until='domcontentloaded',timeout=90000)
  page.locator('#primary-nav [data-view="city"]').wait_for(timeout=60000)
  again=page.evaluate("JSON.parse(localStorage.getItem('dacky-mobile-save-v1')||'null')")
  if again.get('version')!=4 or sorted(again.get('d08Runtime',{}).get('g03',{}).get('active',{}))!=ids:issue('soak/reload','Active registry changed on reload')
 result['soak']={'seconds':round(time.perf_counter()-start,1),'rounds':rounds,'clicks':len(result['clicks'])-before,'save':raw.get('version') if raw else None}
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
 result.setdefault('startup',[]).append({'fixture':'late-game' if raw else 'fresh','seconds':round(time.perf_counter()-start,2),'marks':page.evaluate("()=>Object.fromEntries(performance.getEntriesByType('mark').filter(e=>e.name.startsWith('dacky:')).map(e=>[e.name,Math.round(e.startTime)]))")})
 return ctx,page
def city(page):
 # TCR01: full-height sharp city plus side command rail when idle.
 # Existing separate inspector, plot hit targets, all 27 functions and other gates remain.
 def city_geometry():
  return page.evaluate("""()=>{const s=document.querySelector('.city174-stage'),m=document.querySelector('.art07-map').getBoundingClientRect(),c=document.querySelector('.art01-camera').getBoundingClientRect(),d=document.querySelector('.city174-dock').getBoundingClientRect(),p=document.querySelector('.city174-context'),r=p.getBoundingClientRect();const w=document.querySelector('.art01-world').getBoundingClientRect();return {stageWidth:s.clientWidth,mapWidth:m.width,cameraHeight:c.height,worldWidth:w.width,worldHeight:w.height,sharpArea:Math.round(w.width*w.height),contextHidden:p.hidden,dockSeparate:m.bottom<=d.top+1||m.right<=d.left+1,contextSeparate:p.hidden||m.right<=r.left+1,sideDock:m.right<=d.left+1,blurSurround:!!document.querySelector('.city175-ambient-ground')};}""")
 result['city174Idle']=city_geometry()
 result['tcr02Header']=page.evaluate("""()=>{const b=document.querySelector('.city174-map-tools .city-tool-primary'),label=b.querySelector('small'),r=b.getBoundingClientRect(),s=getComputedStyle(b),l=getComputedStyle(label),h=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return {background:s.backgroundColor,color:l.color,width:r.width,hit:!!h&&(h===b||b.contains(h)),label:label.textContent};}""")
 v=result['tcr02Header']
 if v['background']!='rgb(203, 176, 121)' or v['color']!='rgb(20, 41, 42)' or not v['hit']:issue('TCR02/header','Readable build button must retain its real hit target: '+str(v))
 g=result['city174Idle']
 if not g['contextHidden'] or not g['dockSeparate'] or not g['sideDock'] or g['blurSurround'] or g['mapWidth']<g['stageWidth']*.78 or g['cameraHeight']<490 or g['worldWidth']<940 or g['sharpArea']<460000:issue('TCR01','Sharp city world >=940px and >=460k pixels, separate side command rail, no blurred surround: '+str(g))
 tabset(page,'data-zone','city/zone')
 # Capture both actual city zones and ensure all canonical plot IDs survive the new presentation anchors.
 inner_ids=set()
 grounds={}
 for zone,expected in [('inner',28),('inner2',28),('outer',37)]:
  if click(page,visible(page,'[data-zone="'+zone+'"]'),'city/p01/'+zone):
   ids=page.locator('.p01-living-city [data-plot]').evaluate_all("els=>els.filter(e=>e.classList.contains('city-extra-plot')).map(e=>e.dataset.plot)")
   result.setdefault('p01Plots',{})[zone]=len(set(ids))
   grounds[zone]=page.locator('.art01-terrain').evaluate("el=>el.currentSrc")
   if len(ids)!=expected or len(set(ids))!=expected:issue('city/p01/'+zone,'Canonical plot count changed: '+str(len(ids)))
   if zone!='outer':
    if inner_ids.intersection(ids):issue('city/p01/'+zone,'Inner districts duplicate plot identity')
    inner_ids.update(ids)
   plot_buttons=page.locator('.p01-living-city .city-extra-plot')
   hits=[point(plot_buttons.nth(i),False) for i in range(plot_buttons.count())]
   result.setdefault('p01PlotHits',{})[zone]={'total':len(hits),'center':sum(bool(h['center']['ok']) for h in hits),'usable':sum(bool(h['usable']) for h in hits)}
   if not all(h['usable'] for h in hits):issue('P01/plot/'+zone,'Plot with no usable pointer target')
   snap(page,'p01-'+zone)
   if zone=='inner':
    motion(page,'city176-ambient',7)
    result['city176Ambient']=page.evaluate("""()=>{const a=document.querySelector('.city-premium-r4 .p01-ambient');return {exists:!!a,pointer:getComputedStyle(a).pointerEvents,mist:getComputedStyle(a,'::after').animationName};}""")
    if not result['city176Ambient']['exists'] or result['city176Ambient']['pointer']!='none':issue('CITY-01/R4','Ambient layer must be noninteractive')
 if len(inner_ids)!=56:issue('city/p01','Expected 56 distinct inner plots')
 result['p01InnerDistinct']=len(inner_ids)
 result['p01DistinctGrounds']=len(set(grounds.values()))
 if result['p01DistinctGrounds']!=3:issue('city/p01','Expected three distinct embedded grounds')
 if click(page,visible(page,'[data-zone="inner2"]'),'city/second-district'):
  if click(page,visible(page,'.city-extra-plot[data-plot="i10"]'),'city/second-plot'):
   panel=page.locator('.art10-plot-inspector')
   if not panel.count() or not panel.locator('[data-action="upgradePlot"][data-plot="i10"]').count():issue('city/p01/i10','New district plot has no actual build controls')
   result['city174Selected']=city_geometry()
   g=result['city174Selected']
   if g['contextHidden'] or not g['contextSeparate'] or not g['dockSeparate'] or g['mapWidth']<420:issue('CITY-01/R2','Context selection requires separate reachable map and inspector: '+str(g))
   result['tcr02Inspector']=panel.locator('.art01-close').evaluate("""el=>{const r=el.getBoundingClientRect(),h=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2),p=el.closest('.city174-context').getBoundingClientRect(),stack=document.querySelector('#toast-stack'),t=stack?.getBoundingClientRect();return {width:r.width,height:r.height,hit:!!h&&(h===el||el.contains(h)),toastOverlap:!!t&&t.width>0&&t.height>0&&Math.min(p.right,t.right)>Math.max(p.left,t.left)&&Math.min(p.bottom,t.bottom)>Math.max(p.top,t.top)};}""")
   v=result['tcr02Inspector']
   if v['width']<34 or v['height']<34 or not v['hit'] or v['toastOverlap']:issue('TCR02/inspector','Close button too small or notification obstructs inspector: '+str(v))
   snap(page,'p01-inner2-inspector')
   page.keyboard.press('Escape')
 if click(page,visible(page,'.art01-camera-tools [data-action="cityDirectory"]'),'city/directory'):
  start_gallery=time.perf_counter()
  try:page.wait_for_function("""()=>{const a=[...document.querySelectorAll('.city174-building-tile>img')];return a.length===27&&a.every(i=>i.complete&&i.naturalWidth>0)}""",timeout=6000)
  except Exception as ex:issue('TCR02/catalog','Building artwork not decoded: '+str(ex))
  result['tcr02CatalogueImages']=page.evaluate("""()=>{const a=[...document.querySelectorAll('.city174-building-tile>img')];return {total:a.length,eager:a.filter(i=>i.loading==='eager').length,decoded:a.filter(i=>i.complete&&i.naturalWidth>0).length};}""")
  result['tcr02CatalogueImages']['waitMs']=round((time.perf_counter()-start_gallery)*1000)
  v=result['tcr02CatalogueImages']
  if v['total']!=27 or v['eager']!=27 or v['decoded']!=27:issue('TCR02/catalog','All genuine catalogue illustrations must load: '+str(v))
  snap(page,'city174-catalog')
  result['city176GalleryLabels']=page.evaluate("""()=>[...document.querySelectorAll('.city174-building-tile>i')].map(e=>({text:e.textContent,wrap:getComputedStyle(e).whiteSpace,scroll:e.scrollWidth,client:e.clientWidth}))""")
  if len(result['city176GalleryLabels'])!=27 or any(x['wrap']!='nowrap' for x in result['city176GalleryLabels']):issue('CITY-01/R4','Catalogue status labels must be single line')
  result['city175Gallery']=page.evaluate("""()=>{const p=document.querySelector('.city174-context'),s=document.querySelector('.city174-stage'),m=document.querySelector('.art07-map'),cards=[...p.querySelectorAll('.art01-directory-item')];return {width:p.getBoundingClientRect().width,stageWidth:s.clientWidth,mapHidden:getComputedStyle(m).visibility==='hidden',centerHits:cards.filter(e=>{const r=e.getBoundingClientRect(),h=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return h&&(h===e||e.contains(h))}).length};}""")
  g=result['city175Gallery']
  if not g['mapHidden'] or g['width']<g['stageWidth']*.96 or g['centerHits']<10:issue('CITY-01/R3','Full gallery and at least ten directly reachable cards: '+str(g))
  ids=page.locator('.art01-directory-item').evaluate_all("els=>els.map(e=>e.dataset.building)")
  result['city174Catalogue']={'total':len(ids),'unique':len(set(ids)),'groups':page.locator('[data-city174-purpose]').evaluate_all("els=>els.map(e=>({key:e.dataset.city174Purpose,count:e.querySelectorAll('.art01-directory-item').length}))")}
  if len(ids)!=27 or len(set(ids))!=27:issue('CITY-01/R2','All 27 actual buildings must appear in catalogue')
  for group in ['capital','economy','military','immortal']:
   if click(page,visible(page,'[data-city174-filter='+json.dumps(group)+']'),'city/catalog/'+group):
    visible_ids=page.locator('.art01-directory-item:visible').evaluate_all("els=>els.map(e=>e.closest('[data-city174-purpose]').dataset.city174Purpose)")
    if not visible_ids or any(key!=group for key in visible_ids):issue('CITY-01/R2','Category filter did not select actual group '+group)
    if group=='economy':snap(page,'city175-catalog-economy')
  click(page,visible(page,'[data-city174-filter="all"]'),'city/catalog/all')
  for id in ids:
   if not visible(page,'.art01-directory-item[data-building='+json.dumps(id)+']'):
    click(page,visible(page,'.art01-camera-tools [data-action="cityDirectory"]'),'city/directory/reopen')
   if click(page,visible(page,'.art01-directory-item[data-building='+json.dumps(id)+']'),'building/'+id):
    result['buildings'].append(id)
    panel=page.locator('.art01-inspector [data-building-function='+json.dumps(id)+']')
    if panel.count()!=1:issue('city/p01/'+id,'Missing unique building function panel')
    else:result.setdefault('p01BuildingFunctions',[]).append(id)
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
 # Check real map controls with the inspector open, not just after hiding it.
 if visible(page,'[data-action="mapOpen"]'):click(page,visible(page,'[data-action="mapOpen"]'),'world/open-inspector')
 dock=page.locator('.map02-terrain-dock [data-action="mapLandKind"]')
 terrain_hits=[point(dock.nth(i),False) for i in range(dock.count())]
 level=visible(page,'[data-map-land-level]')
 find=visible(page,'[data-action="mapFindLand"]')
 result['p05OpenInspectorHits']={'filters':len(terrain_hits),'center':sum(bool(h['center']['ok']) for h in terrain_hits),'level':bool(level and point(level,False)['center']['ok']),'find':bool(find and point(find,False)['center']['ok'])}
 if len(terrain_hits)!=8 or not all(h['center']['ok'] for h in terrain_hits) or not result['p05OpenInspectorHits']['level'] or not result['p05OpenInspectorHits']['find']:issue('P05/terrain','Terrain controls covered with inspector open')
 geometry=page.evaluate("""()=>{const a=document.querySelector('[data-world-map]').getBoundingClientRect(),b=document.querySelector('.map-side').getBoundingClientRect(),c=document.querySelector('.ux169-world-tools').getBoundingClientRect();return {cameraWidth:a.width,inspectorWidth:b.width,toolbarHeight:c.height,sideSeparate:a.right<=b.left+1,toolsSeparate:a.bottom<=c.top+1};}""")
 result['ux169WorldGeometry']=geometry
 geometry['terrainHits']=[{'label':dock.nth(i).inner_text(),'center':terrain_hits[i]['center']['ok'],'blocker':terrain_hits[i]['center']['hit']} for i in range(len(terrain_hits))]
 geometry['levelHit']=bool(level and point(level,False)['center']['ok']);geometry['findHit']=bool(find and point(find,False)['center']['ok'])
 command=visible(page,'[data-g03-panel] > summary')
 geometry['commandHit']=bool(command and point(command,False)['center']['ok'])
 if not geometry['commandHit']:issue('UX171/world-command','Command summary must stay reachable while all terrain filters are visible')
 if not geometry['sideSeparate'] or not geometry['toolsSeparate'] or geometry['cameraWidth']<420:issue('UX169/world-layout','Camera, target inspector and terrain tools must have separate desktop rectangles: '+str(geometry))
 snap(page,'p05-inspector-open')
 for action in ['mapClose','mapZoomIn','mapZoomOut','mapOverview','mapReset']:
  loc=visible(page,'[data-action="'+action+'"]')
  if loc:click(page,loc,'world/'+action)
 # Reopen control and terrain dock must coexist when the inspector is closed.
 closed=page.locator('.map02-terrain-dock [data-action="mapLandKind"]')
 hits=[point(closed.nth(i),False) for i in range(closed.count())]
 reopen=visible(page,'[data-action="mapOpen"]')
 result['p05ClosedInspectorHits']={'filters':len(hits),'center':sum(bool(h['center']['ok']) for h in hits),'reopen':bool(reopen and point(reopen,False)['center']['ok'])}
 if len(hits)!=8 or not all(h['center']['ok'] for h in hits) or not result['p05ClosedInspectorHits']['reopen']:issue('P05/closed','Terrain or reopen control blocked with inspector closed')
 snap(page,'p05-inspector-closed')
 # Collapse command panel while moving, to avoid deliberately open overlay.
 panel=visible(page,'[data-g03-panel]')
 if panel and panel.evaluate('el=>el.open'):click(page,panel.locator(':scope > summary'),'world/close-armies')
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
 for kind in ['veld','flat','forest','lake','mount','hill','bog','wonderland']:
  loc=visible(page,'[data-action="mapLandKind"][data-kind='+json.dumps(kind)+']')
  if click(page,loc,'world/terrain/'+kind):
   if not page.locator('[data-action="mapLandKind"][data-kind='+json.dumps(kind)+']').evaluate("el=>el.classList.contains('active')"):issue('world/terrain/'+kind,'Terrain filter did not select')
 result['terrainFilters']=len([x for x in result['clicks'] if x['where'].startswith('world/terrain/')])
 loc=visible(page,'[data-action="mapFindLand"]')
 if loc:click(page,loc,'world/find-land')
 click(page,visible(page,'[data-action="territoryHome"]'),'world/home')
 panel=visible(page,'[data-g03-panel]')
 if panel:
  if not panel.evaluate('el=>el.open'):click(page,panel.locator(':scope > summary'),'world/army-panel')
  ids=panel.locator('[data-g03-order]').evaluate_all("els=>els.map(e=>e.dataset.g03Order)")
  result['fiveVisible']=len(ids)
  for id in ids:
   if not panel.evaluate('el=>el.open'):click(page,panel.locator(':scope > summary'),'world/army-panel/reopen')
   click(page,visible(page,'[data-action="g03Select"][data-army-id='+json.dumps(id)+']'),'world/select/'+id)
  snap(page,'world-five-armies')
  if panel.evaluate('el=>el.open'):click(page,panel.locator(':scope > summary'),'world/army-panel/close')
try:
 with sync_playwright() as pw:
  browser=pw.chromium.launch(executable_path='/usr/bin/google-chrome',headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader'])
  result['browser']=browser.version
  fresh,page=fixture_context(browser)
  sample(page,'fresh/city');snap(page,'fresh-city')
  fresh.close()
  # Owner-requested 13-screen visual receipt first, before long interaction paths.
  # Same canonical five-army fixture as the main CI168 view-* comparisons.
  review_data=json.loads(Path('qa/g03-evidence/five-armies.json').read_text())
  review_data['levels']['manor']=max(1,review_data['levels'].get('manor',0))
  vc,vp=fixture_context(browser,review_data)
  result['ux172Review']={'fixture':'five-armies, manor >= 1, disposable QA, not earned progression','screens':[]}
  try:
   for dest in NAV:
    if not nav(vp,dest):continue
    vp.wait_for_function("v=>document.querySelector('#scene').dataset.nativeView===v",arg=dest,timeout=6000)
    name='ux172-review-'+dest
    snap(vp,name)
    if (OUT/(name+'.png')).is_file():result['ux172Review']['screens'].append(dest)
  finally:
   (OUT/'ux172-review-receipt.json').write_text(json.dumps({'head':result['head'],**result['ux172Review']},ensure_ascii=False,indent=2))
   vc.close()
  if len(result['ux172Review']['screens'])!=13:issue('UX172/review','Expected 13 authentic screen captures')
  # Separate visual review route: real prebuilt district, actual pointer
  # upgrade, virtual clock only for its construction completion (not FPS).
  district_path=OUT/'district-review.json'
  if district_path.exists():
   dc,dp=fixture_context(browser,json.loads(district_path.read_text()))
   dp.clock.install()
   if nav(dp,'city') and click(dp,visible(dp,'[data-zone="inner2"]'),'city/district-review'):
    snap(dp,'p01-inner2-populated')
    if click(dp,visible(dp,'.city-extra-plot[data-plot="i10"]'),'city/district-housing'):
     up=visible(dp,'.art10-plot-inspector [data-action="upgradePlot"][data-plot="i10"][data-building="housing"]')
     if click(dp,up,'city/district-upgrade'):
      dp.wait_for_function("""()=>{const s=JSON.parse(localStorage.getItem('dacky-mobile-save-v1'));return [s.queues.construction,...Object.values(s.queues.extraConstruction||{})].some(q=>q?.plotId==='i10')}""",timeout=10000)
      snap(dp,'p01-inner2-building')
      result['city176Construction']=dp.evaluate("""()=>{const b=document.querySelector('.city-building[data-plot=\"i10\"]'),fx=b.querySelector('.city176-work-fx');return {state:b.dataset.buildingState,fx:!!fx,pointer:fx?getComputedStyle(fx).pointerEvents:null,count:document.querySelectorAll('.city176-work-fx').length,nonPending:document.querySelectorAll('.city-building:not([data-building-state=\"building\"]) .city176-work-fx').length};}""")
      if result['city176Construction']['state']!='building' or not result['city176Construction']['fx'] or result['city176Construction']['pointer']!='none' or result['city176Construction']['nonPending']:issue('CITY-01/R4','Construction FX must follow only real queues')
      motion(dp,'p01-construction',7)
      queue=dp.evaluate("""()=>{const s=JSON.parse(localStorage.getItem('dacky-mobile-save-v1'));return [s.queues.construction,...Object.values(s.queues.extraConstruction||{})].find(q=>q?.plotId==='i10')}""")
      dp.clock.fast_forward(max(1000,int(queue['finishAt']-dp.evaluate('Date.now()'))+2000))
      dp.wait_for_function("""()=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).cityPlots?.i10?.level===2""",timeout=10000)
      snap(dp,'p01-inner2-upgraded')
      motion(dp,'p01-upgrade-complete',7)
      result['city176Completed']=dp.evaluate("""()=>{const b=document.querySelector('.city-building[data-plot=\"i10\"]');return {state:b.dataset.buildingState,fx:!!b.querySelector('.city176-work-fx')};}""")
      if result['city176Completed']['state']!='built' or result['city176Completed']['fx']:issue('CITY-01/R4','Finished plot must stop construction FX')
      dp.reload(wait_until='domcontentloaded',timeout=90000)
      dp.locator('#primary-nav [data-view="city"]').wait_for(timeout=60000)
      saved=dp.evaluate("""()=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1'))""")
      result['p01DistrictUpgrade']={'plot':'i10','level':saved['cityPlots']['i10']['level'],'save':saved['version']}
      if saved['cityPlots']['i10']['level']!=2 or saved['version']!=4:issue('P01/district','Upgrade or Save reload not retained')
   # Reuse the completed district context for the three observed P02 consumer gaps.
   review_path=OUT/'hero-review-items.json'
   if review_path.exists():
    review=json.loads(review_path.read_text());hero=review['heroId']
    if nav(dp,'heroes'):
     click(dp,visible(dp,'[data-live-hero-tab="gear"]'),'hero/review/gear')
     snap(dp,'p02-gear-equipped')
     if click(dp,visible(dp,'.p02-gear-cell[data-hero-gear-slot="weapon"]'),'hero/review/compare-slot'):
      gear_dialog=dp.locator('#hero-gear-action-dialog[open]')
      if gear_dialog.count():gear_dialog.get_by_role('button',name='Đổi trang bị',exact=True).click()
      if click(dp,visible(dp,'[data-bag-item='+json.dumps(review['candidate'])+']'),'hero/review/compare-item'):
       comp=visible(dp,'.native-comparison')
       if comp and comp.locator('.native-comparison-card').count()==2:
        if not comp.evaluate('el=>el.open'):click(dp,comp.locator('summary'),'hero/review/open-compare')
        comp.scroll_into_view_if_needed(timeout=5000);snap(dp,'p02-gear-comparison')
        result['p02Comparison']={'current':review['current'],'candidate':review['candidate'],'cards':2}
       else:issue('P02/compare','Missing two real comparison cards')
       equip=visible(dp,'[data-action="equip"][data-item='+json.dumps(review['candidate'])+']')
       if click(dp,equip,'hero/review/replace-gear'):
        dp.wait_for_function("""r=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).heroes.find(h=>h.id===r.heroId).equipment.weapon===r.candidate""",arg=review,timeout=10000)
        result['p02GearReplace']=review['candidate']
       else:issue('P02/compare','Replacement action unavailable')
     if nav(dp,'heroes') and click(dp,visible(dp,'[data-live-hero-tab="artifacts"]'),'hero/review/artifact-tab'):
      if click(dp,visible(dp,'.artifact-slot-empty[data-artifact-slot='+json.dumps(review['slot'])+']'),'hero/review/artifact-slot'):
       if click(dp,visible(dp,'[data-bag-item='+json.dumps(review['artifact'])+']'),'hero/review/artifact-item'):
        if click(dp,visible(dp,'[data-action="equip"][data-item='+json.dumps(review['artifact'])+']'),'hero/review/equip-artifact'):
         dp.wait_for_function("""r=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).heroes.find(h=>h.id===r.heroId).equipment[r.slot]===r.artifact""",arg=review,timeout=10000)
         result['p02ArtifactEquipped']={'id':review['artifact'],'slot':review['slot']}
         if nav(dp,'heroes') and click(dp,visible(dp,'[data-live-hero-tab="artifacts"]'),'hero/review/artifact-equipped'):snap(dp,'p02-artifact-equipped')
        else:issue('P02/artifact','Equip action unavailable')
     if nav(dp,'heroes') and click(dp,visible(dp,'[data-live-hero-tab="matrix"]'),'hero/review/matrix'):
      if click(dp,visible(dp,'[data-action="useMatrix"][data-item='+json.dumps(review['matrix'])+']'),'hero/review/activate-matrix'):
       dp.wait_for_function("""r=>{const s=JSON.parse(localStorage.getItem('dacky-mobile-save-v1')),h=s.heroes.find(h=>h.id===r.heroId);return h.activeMatrix===r.matrix&&h.matrices.includes(r.matrix)&&!s.items.includes(r.matrix)}""",arg=review,timeout=10000)
       snap(dp,'p02-matrix-active');result['p02MatrixActivated']={'id':review['matrix'],'expected':review['matrixExpected']}
      else:issue('P02/matrix','Activation action unavailable')
    if not all(k in result for k in ['p02Comparison','p02GearReplace','p02ArtifactEquipped','p02MatrixActivated']):issue('P02/consumers','Missing real consumer receipt')
   # Reuse district's real resources/market/academy and the normal action pipeline.
   if nav(dp,'tech'):
    tech_tab=dp.get_by_role('tab',name='Các ngành khoa kỹ',exact=True)
    if tech_tab.count():click(dp,tech_tab.first,'p08/research/tab')
    click(dp,visible(dp,'[data-research-choice="tech-01"]'),'p08/research/select')
    snap(dp,'p08-research-before')
    research=visible(dp,'[data-action="research"][data-tech="tech-01"]')
    if research and research.is_enabled() and click(dp,research,'p08/research/start'):
     dp.wait_for_function("()=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).queues.research?.techId==='tech-01'",timeout=10000)
     result['p08Research']=dp.evaluate("()=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).queues.research")
     snap(dp,'p08-research-started')
    else:issue('P08/research','Expected legal research action in district fixture')
   if nav(dp,'market'):
    trade_tab=dp.get_by_role('tab',name='Thị trường Triều Ca',exact=False)
    if trade_tab.count():click(dp,trade_tab.first,'p08/trade/tab')
    form=dp.locator('form[data-form="trade"]')
    if form.is_visible():
     click(dp,visible(dp,'[data-trade-side="from"][data-trade-resource="food"]'),'p08/trade/pay-food')
     click(dp,visible(dp,'[data-trade-side="to"][data-trade-resource="timber"]'),'p08/trade/receive-timber')
     click(dp,visible(dp,'[data-trade-amount="100"]'),'p08/trade/amount100')
     if dp.locator('.native-market-search').is_visible():issue('P08/trade','Unrelated item search visible on exchange')
     receipt=form.locator('[data-trade-received]').get_attribute('data-amount')
     if not receipt or int(receipt)<1:issue('P08/trade','No valid receipt on exchange')
     snap(dp,'p08-trade-quote')
     before=dp.evaluate("()=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).stats.tradeCount||0")
     stock_before=dp.evaluate("()=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).resources")
     submit=form.locator('button[type="submit"]')
     if submit.is_enabled() and click(dp,submit,'p08/trade/settle'):
      dp.wait_for_function("n=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).stats.tradeCount===n+1",arg=before,timeout=10000)
      result['p08Trade']=dp.evaluate("()=>{const s=JSON.parse(localStorage.getItem('dacky-mobile-save-v1'));return {tradeCount:s.stats.tradeCount,used:s.d08Runtime.trade?.used,version:s.version}}")
      stock_after=dp.evaluate("()=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).resources")
      result['p08Trade']['quoted']=int(receipt);result['p08Trade']['receivedDelta']=stock_after['timber']-stock_before['timber']
      if abs(result['p08Trade']['receivedDelta']-int(receipt))>1:issue('P08/trade','Receipt not credited to real stock')
      snap(dp,'p08-trade-settled')
     else:issue('P08/trade','Expected legal 100-food quote in district fixture')
    else:issue('P08/trade','Trade form not visible')
   if nav(dp,'quests'):snap(dp,'p09-guide')
   if nav(dp,'events'):
    click(dp,visible(dp,'[data-event-tab="activities"]'),'p09/activities')
    click(dp,visible(dp,'[data-event-choice="0"]'),'p09/spin-select')
    spin=visible(dp,'[data-action="spinPrize"]')
    before=dp.evaluate("()=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).gameplay.liveProduct.totalSpins||0")
    if spin and spin.is_enabled():
     hit=point(spin,True);result['ux169SpinHit']={'center':hit['center']['ok'],'usable':bool(hit['usable'])}
     if not hit['center']['ok']:issue('UX169/event-spin','Spin button center must be accessible after native scrolling')
    if spin and spin.is_enabled() and click(dp,spin,'p09/spin'):
     dp.wait_for_function("n=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).gameplay.liveProduct.totalSpins===n+1",arg=before,timeout=10000)
     result['p09Spin']=dp.evaluate("()=>{const s=JSON.parse(localStorage.getItem('dacky-mobile-save-v1'));return {spins:s.gameplay.liveProduct.spins,total:s.gameplay.liveProduct.totalSpins,version:s.version}}")
     snap(dp,'p09-spin-receipt')
    else:issue('P09/spin','Expected unused free spin')
    click(dp,visible(dp,'[data-event-choice="1"]'),'p09/travel-select')
    snap(dp,'p09-travel')
   # G04: reuse the prepared district and genuine clicks, no additional browser or long simulation.
   city_save=lambda:dp.evaluate("()=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1'))")
   def locate_building(id,tab):
    if not nav(dp,'city'):return False
    drawer=dp.locator('.city-management-drawer')
    if drawer.count() and drawer.evaluate('el=>el.open'):
     if not click(dp,drawer.locator(':scope > summary'),'g04/close-drawer'):return False
    if not click(dp,visible(dp,'.art01-camera-tools [data-action="cityDirectory"]'),'g04/directory/'+id):return False
    if not click(dp,visible(dp,'.art01-directory-item[data-building='+json.dumps(id)+']'),'g04/locate/'+id):return False
    return click(dp,visible(dp,'.art01-inspector .p01-use-building[data-city-tab='+json.dumps(tab)+']'),'g04/shortcut/'+id)
   def production_receipt():
    return dp.locator('.g04-flow-table tr[data-g04-resource]').evaluate_all("""rows=>Object.fromEntries(rows.map(r=>[r.dataset.g04Resource,{gross:Number(r.querySelector('[data-g04-gross]').dataset.g04Gross),recurring:Number(r.querySelector('[data-g04-recurring]').dataset.g04Recurring),net:Number(r.querySelector('[data-g04-net]').dataset.g04Net)}]))""")
   g04={}
   if locate_building('government','governor'):
    tax=dp.locator('#tax-rate');labor=dp.locator('#labor-rate')
    initial=city_save()
    if tax.input_value()!=str(initial['gameplay']['taxRate']) or labor.input_value()!=str(initial['gameplay']['laborRate']):issue('g04/initial','Tax/labor selection does not match save')
    if click(dp,visible(dp,'#native-city-tab-production'),'g04/production-before'):
     g04['before']=production_receipt();snap(dp,'g04-economy-before')
    if click(dp,visible(dp,'#native-city-tab-governor'),'g04/governor'):
     dp.locator('#tax-rate').select_option('35')
     if click(dp,visible(dp,'[data-action="setTaxRate"]'),'g04/tax'):
      dp.wait_for_function("()=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).gameplay.taxRate===35",timeout=10000)
     if dp.locator('#tax-rate').input_value()!='35':issue('g04/tax','Selected tax not retained')
     if click(dp,visible(dp,'#native-city-tab-production'),'g04/production-tax'):
      g04['tax']=production_receipt()
     if click(dp,visible(dp,'#native-city-tab-governor'),'g04/governor-labor'):
      dp.locator('#labor-rate').select_option('0')
      if click(dp,visible(dp,'[data-action="setLaborRate"]'),'g04/labor'):
       dp.wait_for_function("()=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).gameplay.laborRate===0",timeout=10000)
      if dp.locator('#labor-rate').input_value()!='0':issue('g04/labor','Selected labor not retained')
      before_population=city_save()['population']
      if click(dp,visible(dp,'[data-action="settlePopulation"]'),'g04/add-population'):
       dp.wait_for_function("n=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).population>=n+9.99",arg=before_population,timeout=10000)
       g04['population']={'before':before_population,'after':city_save()['population']}
      else:issue('g04/population','Expected legal population action')
      if click(dp,visible(dp,'#native-city-tab-production'),'g04/production-after'):
       g04['after']=production_receipt();snap(dp,'g04-economy-after')
       if len(g04['after'])!=6 or any(abs(r['gross']-r['recurring']-r['net'])>1e-7 for r in g04['after'].values()):issue('g04/economy','Running flow does not reconcile')
       if g04.get('tax',{}).get('food',{}).get('gross',0)<=g04['after'].get('food',{}).get('gross',0):issue('g04/labor','Labor change did not lower actual production')
       if g04.get('tax',{}).get('gold',{}).get('gross',0)<=g04.get('before',{}).get('gold',{}).get('gross',0):issue('g04/tax','Tax change did not raise actual gross gold')
   if locate_building('workshop','merchant'):
    if dp.locator('form[data-form="native-bag-search"] input[name="query"]').input_value()!='4906':issue('g04/workshop','Workshop did not open exact blueprint search')
    item=visible(dp,'.gear-shop-tile [data-action="buyItem"]')
    if item and item.is_enabled():
     item_id=item.get_attribute('data-item');before=city_save()['items'].count(item_id)
     snap(dp,'g04-workshop-order')
     if click(dp,item,'g04/order-blueprint'):
      dp.wait_for_function("()=>!!JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).d08Runtime.blueprintCraft?.job",timeout=10000)
      job=city_save()['d08Runtime']['blueprintCraft']['job']
      if job['itemId']!=item_id:issue('g04/workshop','Incorrect blueprint order')
      snap(dp,'g04-workshop-running')
      dp.clock.fast_forward(max(1000,int(job['finishAt']-dp.evaluate('Date.now()'))+2000))
      dp.wait_for_function("a=>{const s=JSON.parse(localStorage.getItem('dacky-mobile-save-v1'));return !s.d08Runtime.blueprintCraft?.job&&s.items.filter(x=>x===a.id).length===a.before+1}",arg={'id':item_id,'before':before},timeout=12000)
      dp.locator('.gear-shop-tile [data-action="buyItem"]:enabled').wait_for(timeout=10000)
      g04['blueprint']={'id':item_id,'countBefore':before,'countAfter':city_save()['items'].count(item_id),'used':city_save()['d08Runtime']['blueprintCraft']['used'],'save':city_save()['version']}
      snap(dp,'g04-workshop-complete')
    else:issue('g04/workshop','No enabled blueprint order in prepared fixture')
   if not all(k in g04 for k in ['before','tax','after','population','blueprint']):issue('G04','Missing direct city/economy receipt')
   result['g04CityEconomy']=g04
   dc.close()
  # Full-bag/full-equipment visual acceptance, separate from the earned run.
  full=json.loads((OUT/'equipment-full-receipt.json').read_text())
  ec,ep=fixture_context(browser,json.loads((OUT/'equipment-full.json').read_text()))
  high=full['high'];receipt={'slots':full['slots'],'heroes':full['heroes'],'equipped':len(full['equipped']),'high':high,'grades':full['grades'],'groupCounts':full['groupCounts'],'familyCounts':full['familyCounts'],'captures':[],'shopLayouts':[],'purchases':[]}
  def shop_layout(pg,kind,check_buttons=True):
   selector='.gear-shop-tile[data-shop-kind='+json.dumps(kind)+']'
   cards=pg.locator(selector)
   geometry=cards.evaluate_all("""els=>{
     const records=els.map(el=>{const r=el.getBoundingClientRect();if(!r.width||!r.height)return null;const rect=x=>{const b=x.getBoundingClientRect();return {x:b.x,y:b.y,right:b.right,bottom:b.bottom,w:b.width,h:b.height}};const price=el.querySelector('.gear-shop-price'),preview=el.querySelector('.gear-shop-preview'),btn=el.querySelector('button[data-action]');return {id:preview?.dataset.itemId,card:rect(el),preview:preview?rect(preview):null,price:price?rect(price):null,priceClipped:price?price.scrollHeight>price.clientHeight+1:true,button:btn?rect(btn):null};}).filter(Boolean);
     const overlap=(a,b)=>a.x<b.right-1&&a.right>b.x+1&&a.y<b.bottom-1&&a.bottom>b.y+1,inside=(a,b)=>a&&b&&a.x>=b.x-1&&a.right<=b.right+1&&a.y>=b.y-1&&a.bottom<=b.bottom+1;
     const errors=[];for(let i=0;i<records.length;i++){const a=records[i];if(!inside(a.preview,a.card)||!inside(a.price,a.preview)||!inside(a.button,a.card)||a.priceClipped||overlap(a.preview,a.button))errors.push({id:a.id,reason:'price/button/card overflow'});for(let j=i+1;j<records.length;j++)if(overlap(a.card,records[j].card))errors.push({id:a.id,other:records[j].id,reason:'card overlap'});}
     return {cards:records.length,errors,minHeight:records.length?Math.min(...records.map(x=>x.card.h)):0};
   }""")
   checked=0
   if check_buttons:
    for btn in pg.locator(selector+' button[data-action]:enabled').all():
     if not btn.is_visible():continue
     hit=point(btn)
     if not hit['usable']:geometry['errors'].append({'reason':'purchase hit target blocked','item':btn.get_attribute('data-item')})
     checked+=1
   geometry['kind']=kind;geometry['enabledButtonsChecked']=checked
   receipt['shopLayouts'].append(geometry)
   if not geometry['cards'] or geometry['errors']:issue('P03/layout/'+kind,json.dumps(geometry,ensure_ascii=False)[:400])
   return geometry
  def search_item(pg,view,query):
   form=pg.locator('form[data-form="native-'+('bag' if view=='inventory' else 'market')+'-search"]')
   form.locator('input[name="query"]').fill(query)
   return click(pg,form.locator('button[type=submit]').first,'item/search/'+query)
  def item_motion(loc,name,progress=False):
   if loc is None:issue(name,'Expected real item target');return
   loc.evaluate("el=>el.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'})")
   loc.hover(timeout=5000)
   tip=ep.locator('#native-tooltip.gear-tooltip')
   tip.wait_for(state='visible',timeout=5000)
   rect=tip.bounding_box()
   if not rect or rect['x']<0 or rect['y']<0 or rect['x']+rect['width']>1281 or rect['y']+rect['height']>721:issue(name,'Tooltip out of viewport')
   if not tip.locator('.gear-tip-icon').count():issue(name,'Missing real item icon')
   if progress:
    expected=high['progress'];is_hero=tip.get_attribute('data-tip-scope')=='hero'
    star=tip.locator('.h01-tooltip-star-count' if is_hero else '.gear-tip-stars')
    if not star.count() or tip.get_attribute('data-item-rank')!=str(expected['rank']) or tip.get_attribute('data-item-stars')!=str(expected['stars']) or tip.get_attribute('data-item-gems')!=str(len(expected['gems'])) or tip.locator('.gear-tip-sockets .gear-socket').count()!=len(expected['gems']):issue(name,'Actual rank/star/gem state missing')
    if is_hero and star.count() and str(expected['stars']) not in star.inner_text():issue(name,'Exact hero star count not shown')
   grade=tip.get_attribute('data-item-tier')
   family=tip.get_attribute('data-item-family')
   if not family or not tip.locator('.gear-tip-sigil').count():issue(name,'Missing visual family and animated ornament')
   if loc.get_attribute('data-bag-item') and family in ('potion','gem','chest','material','speed','production','quest') and 'Đang dùng ·' in tip.inner_text():issue(name,'Non-equipment falsely compared with equipped item')
   snap(ep,name)
   motion(ep,name,12)
   with Image.open(OUT/(name+'.gif')) as im:
    box=(max(0,int(rect['x'])),max(0,int(rect['y'])),min(1280,int(rect['x']+rect['width'])),min(720,int(rect['y']+rect['height'])))
    distinct=set()
    for idx in range(im.n_frames):
     im.seek(idx);distinct.add(hashlib.sha256(im.convert('RGB').crop(box).tobytes()).hexdigest())
    receipt['captures'].append({'name':name,'frames':im.n_frames,'distinctTooltipFrames':len(distinct),'box':rect,'grade':grade,'family':family,'origin':tip.get_attribute('data-item-origin'),'rank':tip.get_attribute('data-item-rank'),'stars':tip.get_attribute('data-item-stars'),'gems':tip.get_attribute('data-item-gems')})
    # A static HERO01 inspector is intentional; actual action feedback is tested separately. Preserve other tooltip VFX gates.
    if len(distinct)<2 and tip.get_attribute('data-tip-scope')!='hero':issue(name,'No animation in actual tooltip pixels')
   ep.mouse.move(4,4)
   if tip.is_visible():issue(name,'Tooltip did not disappear')
  if nav(ep,'inventory'):
   snap(ep,'p03-full-bag-500')
   if '500/500' not in ep.locator('.p03-capacity').inner_text() or ep.locator('.r3-bag-tile').count()!=36:issue('P03/full','Expected full bag and 36 real item cards')
   receipt['pageGrades']=ep.locator('.r3-bag-tile').evaluate_all("els=>[...new Set(els.map(e=>e.dataset.itemTier))].sort()")
   tile=visible(ep,'[data-bag-item='+json.dumps(high['itemId'])+']')
   item_motion(tile,'p03-full-bag-vfx',True)
   if tile is not None:
    tile.hover();sample(ep,'equipment/full-bag/hover',1800);ep.mouse.move(4,4)
    if click(ep,tile,'equipment/full/action'):
     dialog=ep.locator('.gear-action-dialog[open]')
     if not dialog.is_visible():issue('P03/full/action','Missing operation dialog')
     else:
      receipt['dialogBox']=dialog.bounding_box()
      if receipt['dialogBox']['height']>566:issue('P03/full/action','Dialog exceeds compact limit')
      snap(ep,'p03-full-bag-action')
      ep.keyboard.press('Escape')
   # Every canonical visual family must be seen with its real item ID.
   for family,entry in full['familyRepresentatives'].items():
    if family=='gear':continue
    if search_item(ep,'inventory',entry['id']):
     group_tile=visible(ep,'[data-bag-item='+json.dumps(entry['id'])+']')
     if group_tile is None or group_tile.get_attribute('data-item-family')!=family:issue('item/family/'+family,'Actual representative missing')
     else:item_motion(group_tile,'p03-family-'+family)
   search_item(ep,'inventory','')
   if click(ep,visible(ep,'[data-bag-tab="merchant"]'),'equipment/full/merchant'):
    shop_layout(ep,'merchant')
    snap(ep,'p03-merchant-compact')
    loc=visible(ep,'.gear-shop-tile[data-shop-kind="merchant"] .gear-shop-preview:not([data-item-tier="1"])')
    if loc is None:loc=visible(ep,'.gear-shop-tile[data-shop-kind="merchant"] .gear-shop-preview')
    item_motion(loc,'p03-merchant-tooltip')
   if click(ep,visible(ep,'[data-bag-tab="forge"]'),'equipment/full/forge'):
    shop_layout(ep,'forge')
    snap(ep,'p03-forge-compact')
    loc=visible(ep,'.gear-shop-tile[data-shop-kind="forge"] .gear-shop-preview:not([data-item-tier="1"])')
    if loc is None:loc=visible(ep,'.gear-shop-tile[data-shop-kind="forge"] .gear-shop-preview')
    if loc is not None:item_motion(loc,'p03-forge-tooltip')
  if nav(ep,'heroes'):
   hero=visible(ep,'[data-select-hero='+json.dumps(high['heroId'])+']')
   if hero is not None:click(ep,hero,'equipment/full/hero')
   snap(ep,'p02-fully-equipped-heroes')
   item_motion(visible(ep,'.hero-equipment-dock [data-gear-slot='+json.dumps(high['slot'])+']'),'p02-hero-gear-vfx',True)
   if click(ep,visible(ep,'[data-live-hero-tab="artifacts"]'),'equipment/full/artifacts'):snap(ep,'p02-full-artifact-dock')
  if nav(ep,'market'):
   for title,kind in [('Thương Thành','xu'),('Đổi vật phẩm','earned'),('Thương hội pháp bảo','artifact')]:
    tabs=ep.get_by_role('tab',name=re.compile(title))
    if tabs.count():click(ep,tabs.first,'equipment/full/shop/'+kind)
    selector='.gear-shop-tile[data-shop-kind='+json.dumps(kind)+'] .gear-shop-preview'
    loc=visible(ep,selector+':not([data-item-tier="1"])')
    if loc is None:loc=visible(ep,selector)
    if loc is not None:
     shop_layout(ep,kind)
     snap(ep,'p08-shop-'+kind+'-compact')
     item_motion(loc,'p08-shop-'+kind+'-vfx')
    else:issue('P08/shop/'+kind,'No actual shop item visible')
  receipt['imageErrors']=ep.evaluate('window.__audit.images')
  # Real G01 battle receipt, not a seeded reward. Capture the actual report's loot consumer.
  rc,rp=fixture_context(browser,json.loads(Path('qa/g01-evidence/reward-visual-save.json').read_text()))
  if nav(rp,'reports'):
   old_page=ep;ep=rp
   loot=visible(ep,'.gear-loot-chip[data-item-origin="loot"]')
   if loot is None:issue('item/loot','Real battle report loot card missing')
   else:item_motion(loot,'p10-rare-reward-vfx')
   ep=old_page
  rc.close()
  # Five real legal purchases on a separate capacity-available save.
  purchase=json.loads((OUT/'equipment-purchase-plan.json').read_text())
  pc,pp=fixture_context(browser,json.loads((OUT/'equipment-purchase.json').read_text()))
  shop_titles={'artifact':'Thương hội pháp bảo','earned':'Đổi vật phẩm','xu':'Thương Thành'}
  for tx in purchase['transactions']:
   kind=tx['kind'];view='inventory' if kind in ('merchant','forge') else 'market'
   if not nav(pp,view):continue
   if view=='market':
    tabs=pp.get_by_role('tab',name=re.compile(shop_titles[kind]))
    if not tabs.count() or not click(pp,tabs.first,'purchase/tab/'+kind):continue
   if not search_item(pp,view,tx['query']):continue
   if view=='inventory':
    click(pp,visible(pp,'[data-bag-tab='+json.dumps(kind)+']'),'purchase/tab/'+kind)
   selector='.gear-shop-tile[data-shop-kind='+json.dumps(kind)+']'
   shop_layout(pp,kind)
   card=pp.locator(selector).filter(has=pp.locator('.gear-shop-preview[data-item-id='+json.dumps(tx['itemId'])+']'))
   control=visible(pp,selector+' button[data-action='+json.dumps(tx['action']['type'])+']:enabled')
   if card.count():
    target=card.locator('button[data-action='+json.dumps(tx['action']['type'])+']:enabled')
    if target.count() and target.first.is_visible():control=target.first
   if control is None:issue('purchase/'+kind,'No enabled actual purchase button');continue
   before=pp.evaluate("""id=>{const s=JSON.parse(localStorage.getItem('dacky-mobile-save-v1'));return {count:s.items.filter(x=>x===id).length,xu:s.d08Runtime.xu,vouchers:s.gameplay.questVouchers,version:s.version}}""",tx['itemId'])
   snap(pp,'p03-buy-'+kind+'-before')
   if not click(pp,control,'purchase/'+kind):continue
   pp.wait_for_function("""a=>{const s=JSON.parse(localStorage.getItem('dacky-mobile-save-v1'));return s.items.filter(x=>x===a.id).length>=a.count+a.qty}""",arg={'id':tx['itemId'],'count':before['count'],'qty':tx['qty']},timeout=12000)
   after=pp.evaluate("""id=>{const s=JSON.parse(localStorage.getItem('dacky-mobile-save-v1'));return {count:s.items.filter(x=>x===id).length,xu:s.d08Runtime.xu,vouchers:s.gameplay.questVouchers,version:s.version}}""",tx['itemId'])
   actual={'kind':kind,'id':tx['itemId'],'qty':after['count']-before['count'],'xuSpent':before['xu']-after['xu'],'vouchersSpent':before['vouchers']-after['vouchers'],'version':after['version']}
   receipt['purchases'].append(actual)
   if actual['qty']!=tx['qty'] or actual['xuSpent']!=tx['xuSpent'] or actual['vouchersSpent']!=tx['vouchersSpent'] or actual['version']!=4:issue('purchase/'+kind,'Actual purchase receipt mismatch')
   snap(pp,'p03-buy-'+kind+'-after')
  pc.close()
  if len(receipt['purchases'])!=len(purchase['transactions']):issue('purchase','Missing real purchase receipt')
  result['equipmentFull']=receipt
  (OUT/'equipment-visual-receipt.json').write_text(json.dumps(receipt,ensure_ascii=False,indent=2))
  ec.close()
  # One maximum-capacity fixture across all 13 views; preserve the earned route and existing detailed checks.
  fo=json.loads((OUT/'full-options-receipt.json').read_text())
  fc,fp=fixture_context(browser,json.loads((OUT/'full-options.json').read_text()))
  fo['views']=[];fo['screenshots']=[]
  def full_snap(name):
   snap(fp,'full-options-'+name);fo['screenshots'].append('full-options-'+name+'.png')
  for view in NAV:
   if not nav(fp,view):continue
   fo['views'].append(view);full_snap(view)
   if view=='city':
    for zone in ['inner2','outer']:
     if click(fp,visible(fp,'[data-zone='+json.dumps(zone)+']'),'full-options/city/'+zone):full_snap('city-'+zone)
    click(fp,visible(fp,'[data-zone="inner"]'),'full-options/city/inner')
   elif view=='heroes':
    for tab in ['growth','gear','artifacts','formation','specialty','skills','matrix','titles']:
     if click(fp,visible(fp,'[data-live-hero-tab='+json.dumps(tab)+']'),'full-options/heroes/'+tab):
      full_snap('heroes-'+tab)
      if tab=='growth':
       for sub in ['refinement','path','potential','cultivation']:
        if click(fp,visible(fp,'[data-p02-growth-tab='+json.dumps(sub)+']'),'full-options/heroes/growth/'+sub):full_snap('heroes-growth-'+sub)
    click(fp,visible(fp,'[data-live-hero-tab="stats"]'),'full-options/heroes/stats')
   elif view=='inventory':
    if click(fp,visible(fp,'[data-bag-tab="equipped"]'),'full-options/inventory/equipped'):
     full_snap('equipped')
     cards=fp.locator('.p03-equipped-hero')
     fo['equippedOverview']=[c.locator('.p03-equipped-slot').count() for c in cards.all()]
     if len(fo['equippedOverview'])!=len(fo['heroes']) or any(n!=13 for n in fo['equippedOverview']):issue('full-options/equipped','Missing canonical 9+4 slots')
     fo['equippedLayout']=fp.locator('.p03-equipped-slot').evaluate_all("els=>({count:els.length,minNameWidth:Math.min(...els.map(e=>e.querySelector('b').getBoundingClientRect().width)),overflow:els.filter(e=>e.scrollWidth>e.clientWidth+2).length})")
     if fo['equippedLayout']['minNameWidth']<72 or fo['equippedLayout']['overflow']:issue('full-options/equipped','Item name squeezed or slot overflow: '+str(fo['equippedLayout']))
   elif view=='world':
    panel=visible(fp,'[data-g03-panel]')
    if panel and not panel.evaluate('el=>el.open'):click(fp,panel.locator(':scope > summary'),'full-options/world/open-armies')
    # WC target inspector can also expose a legitimate "Xem quan lenh"
    # shortcut to an existing army. Count canonical order rows, not actions.
    # Preserve the five-army gate and verify one matching select per row.
    expected_ids=sorted(json.loads((OUT/'full-options.json').read_text())['d08Runtime']['g03']['active'])
    rows=fp.locator('[data-g03-panel] [data-g03-order]').evaluate_all("""els=>els.map(e=>({id:e.dataset.g03Order,selectIds:[...e.querySelectorAll('[data-action="g03Select"][data-army-id]')].map(b=>b.dataset.armyId)}))""")
    shortcuts=fp.locator('[data-action="g03Select"][data-army-id]').evaluate_all("""els=>els.filter(e=>!e.closest('[data-g03-panel]')).map(e=>e.dataset.armyId)""")
    fo['activeArmiesVisible']=len(rows)
    fo['activeArmyRows']=rows
    fo['targetArmyShortcuts']=shortcuts
    if len(expected_ids)!=5 or sorted(row['id'] for row in rows)!=expected_ids or any(row['selectIds']!=[row['id']] for row in rows) or any(id not in expected_ids for id in shortcuts):
     issue('full-options/world','Expected five distinct canonical orders, matching row selectors and valid target shortcuts: '+str({'expected':expected_ids,'rows':rows,'shortcuts':shortcuts}))
    full_snap('world-armies')
   elif view=='army':
    unit=fp.locator('.b14-unit-data').first
    if unit.count():
     fo['armyStats']=unit.evaluate("el=>({visible:el.clientHeight,content:el.scrollHeight,rows:el.querySelectorAll('.b9-stats>span').length})")
     if fo['armyStats']['content']>fo['armyStats']['visible']+2:issue('full-options/army','Selected troop stats still clipped')
    train=visible(fp,'[data-action="train"]')
    if train and train.is_enabled() and not point(train,False)['usable']:issue('full-options/army','Training action not visible without scroll')
  if len(fo['views'])!=13:issue('full-options','Expected 13 real views')
  result['fullOptions']=fo
  (OUT/'full-options-visual-receipt.json').write_text(json.dumps(fo,ensure_ascii=False,indent=2))
  fc.close()
  data=json.loads(Path('qa/g03-evidence/five-armies.json').read_text())
  # Prepared offline QA fixture only: unlock the real R2 room for the idle sixth hero.
  data['levels']['manor']=max(1,data['levels'].get('manor',0))
  ctx,page=fixture_context(browser,data)
  page.evaluate("window.__p00Dock=Array.from(document.querySelectorAll('#primary-nav .nav-item'));window.__p00Resources=Array.from(document.querySelectorAll('#resource-strip .resource-pill'))")
  for view in NAV:
   if not nav(page,view):continue
   shell=page.evaluate("""view=>{const dock=Array.from(document.querySelectorAll('#primary-nav .nav-item')),res=Array.from(document.querySelectorAll('#resource-strip .resource-pill'));return {dock:dock.length===13&&dock.every((el,i)=>el===window.__p00Dock[i]),resources:res.length===6&&res.every((el,i)=>el===window.__p00Resources[i]),active:dock.filter(el=>el.getAttribute('aria-current')==='page').map(el=>el.dataset.view).join(',')===view}}""",view)
   if not all(shell.values()):issue('P00/'+view,'Persistent shell or active destination changed: '+str(shell))
   result.setdefault('p00Shell',{})[view]=shell
   result['views'].append(view);sample(page,view);snap(page,'view-'+view);hit_audit(page,view)
   result.setdefault('ux170Screens',{})[view]=page.evaluate("""view=>{const s=document.querySelector('#scene'),r=s.getBoundingClientRect();return {workspace:s.dataset.ux170Workspace,stageWidth:r.width,stageHeight:r.height,layout:view==='world'?'map-inspector-tools':s.querySelector('.ux170-side-deck')?'side-deck':view==='heroes'?'hero-dossier':view==='inventory'?'bag-workspace':view==='army'?'military-workspace':view};}""",view)
   if result['ux170Screens'][view]['workspace']!=view:issue('UX170/'+view,'Screen workspace not bound to active destination')
   if view=='city':
    shortcuts=page.locator('.city-r3-idle .city-r3-shortcut')
    if shortcuts.count():
     hits=[point(shortcuts.nth(i),False) for i in range(shortcuts.count())]
     result['ux169CityShortcuts']={'total':len(hits),'center':sum(bool(h['center']['ok']) for h in hits)}
     if len(hits)!=4 or not all(h['center']['ok'] for h in hits):issue('UX169/city-shortcuts','Four initial shortcuts must have reachable centers without scrolling: '+str(result['ux169CityShortcuts']))
    city(page)
   elif view=='heroes':
    # The three native header elements must not overlap, including the recruit button.
    header=page.locator('.p02-hero-screen>.hero-premium-header')
    if header.count():
     geometry=header.evaluate("""el=>{const r=[...el.children].map(x=>{const b=x.getBoundingClientRect();return {left:b.left,right:b.right,width:b.width}});return {count:r.length,nonoverlap:r.length===3&&r.every((b,i)=>b.width>0&&(!i||r[i-1].right<=b.left+.5))}}""")
     result['p02HeaderGeometry']=geometry
     if not geometry['nonoverlap']:issue('P02/header','Native header counters overlap: '+str(geometry))
    # Existing hero route: capture the exact native profile and nine real
    # equipment hit targets; no separate suite or synthetic hero state.
    slots=page.locator('.hero-equipment-dock [data-gear-slot]')
    if page.locator('.hero-dossier[data-p02-hero="hero-01"]').count():snap(page,'p02-khuong-tu-nha-female')
    hits=[bool(point(slots.nth(i),False)['usable']) for i in range(slots.count())]
    result['p02GearHits']={'count':len(hits),'usable':sum(hits)}
    if len(hits)!=9 or not all(hits):issue('P02/equipment','Clipped or obstructed equipment slots: '+str(hits))
    hero_tabs=page.locator('[data-live-hero-tab]').evaluate_all("els=>els.map(e=>e.dataset.liveHeroTab)")
    for tab in hero_tabs:
     if click(page,visible(page,'[data-live-hero-tab='+json.dumps(tab)+']'),'hero/tab/'+tab):
      snap(page,'p02-tab-'+tab)
      if tab=='skills':
       skill=visible(page,'[data-live-hero-panel="skills"] .live-skill-grid')
       if not skill or not skill.locator('button').count():issue('P02/skills','Missing real skill actions')
       else:
        cards=skill.locator(':scope > div');result['p02SkillCards']=cards.count()
    tabset(page,'data-select-hero','hero/roster',6)
    if click(page,visible(page,'[data-select-hero="hero-06"]'),'hero/p02/reserve'):
     priority=visible(page,'[data-action="assignHero"][data-hero="hero-06"]')
     if not priority or priority.inner_text().strip()!='Ưu tiên xuất chiến':issue('P02/priority','Missing clear quick-selection label')
     else:
      info=page.locator('[data-p02-priority-city]')
      if not info.count() or not info.get_attribute('data-p02-priority-city'):issue('P02/priority','Missing stationed city')
      snap(page,'p02-priority')
     click(page,visible(page,'[data-live-hero-tab="growth"]'),'hero/p02/growth')
     click(page,visible(page,'[data-p02-growth-tab="cultivation"]'),'hero/p02/cultivation')
     train=visible(page,'[data-r2-room="hero-06"] [data-action="startCultivation"][data-hours="2"][data-floor="0"]')
     before=page.evaluate("""()=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).heroes.find(h=>h.id==='hero-06')""")
     if train and train.is_enabled() and click(page,train,'hero/p02/start-room'):
      try:
       page.wait_for_function("""()=>!!JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).d08Runtime.heroProgressionR2.rooms['hero-06']""",timeout=10000)
       after=page.evaluate("""()=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).heroes.find(h=>h.id==='hero-06')""")
       if any(after[k]!=before[k] for k in ['level','xp','affinity']):issue('P02/training','Starting a timed room must not grant instant EXP or affinity')
       result['p02Training']={'hero':'hero-06','mode':'R2 timed room','before':{k:before[k] for k in ['level','xp','affinity']},'after':{k:after[k] for k in ['level','xp','affinity']}}
       snap(page,'p02-growth')
       motion(page,'p02-cultivation',4)
       cancel=visible(page,'[data-r2-room="hero-06"] [data-action="cancelCultivation"]')
       if not click(page,cancel,'hero/p02/cancel-room'):issue('P02/training','Cannot cancel active room')
       else:page.wait_for_function("""()=>!JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).d08Runtime.heroProgressionR2.rooms['hero-06']""",timeout=10000)
      except Exception as ex:issue('P02/training','No persisted R2 room start/cancel: '+str(ex))
     else:
      issue('P02/training','Idle fixture hero cannot start real R2 room: '+str(train.get_attribute('title') if train else 'missing control'))
      snap(page,'p02-growth')
     if click(page,visible(page,'[data-p02-growth-tab="potential"]'),'hero/p02/potential'):
      snap(page,'p02-potential')
      potential=visible(page,'[data-p02-growth-panel="potential"] [data-action="allocatePotential"][data-stat="physical"]')
      old=page.evaluate("""()=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).heroes.find(h=>h.id==='hero-06').potential?.physical||0""")
      if potential and potential.is_enabled() and click(page,potential,'hero/p02/allocate'):
       preview=page.locator('#hero-potential-preview')
       preview.wait_for(state='visible',timeout=10000)
       assert page.evaluate("""()=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).heroes.find(h=>h.id==='hero-06').potential.physical""")==old
       preview.locator('[data-confirm-potential]').click(timeout=10000)
       page.wait_for_function("""old=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).heroes.find(h=>h.id==='hero-06').potential.physical===old+1""",arg=old,timeout=10000)
       result['p02Potential']={'hero':'hero-06','stat':'physical','before':old,'after':old+1}
       snap(page,'p02-potential-allocated')
       motion(page,'p02-potential-feedback',4)
      else:issue('P02/potential','Reserve hero cannot allocate available point')
      click(page,visible(page,'[data-p02-growth-tab="path"]'),'hero/p02/growth-path')
    if click(page,visible(page,'[data-open-hero-support]'),'hero/p02/recruit'):
     cards=page.locator('.p02-recruit-card')
     result['p02RecruitCards']=cards.count()
     result['p02RecruitDistinctPortraits']=cards.locator('.hero-recruit-art').evaluate_all("els=>new Set(els.map(e=>e.currentSrc||e.getAttribute('src'))).size")
     if not cards.count() or cards.locator('.p02-recruit-art-label').count()!=cards.count():issue('P02/recruit','Missing recruitment cards or art provenance')
     snap(page,'p02-recruit')
     click(page,visible(page,'.hero-support-drawer > summary'),'hero/p02/recruit-back')
    click(page,visible(page,'[data-live-hero-tab="stats"]'),'hero/p02/stats')
   elif view=='inventory':
    # Reuse the existing route; capture actual tabs and check all visible bag filters.
    for tab in ['bag','merchant','forge','equipped']:
     if click(page,visible(page,'[data-bag-tab='+json.dumps(tab)+']'),'bag/tab/'+tab):
      snap(page,'p03-'+tab)
      if tab in ('merchant','forge'):
       key='consumablePage' if tab=='merchant' else 'forgePage'
       nxt=visible(page,'[data-action="catalogPage"][data-page-key="'+key+'"][data-page="1"]')
       if nxt and nxt.is_enabled():
        if not point(nxt,False)['center']['ok']:issue('P03/'+tab,'Pagination center obscured')
        if click(page,nxt,'bag/'+tab+'/next'):
         back=visible(page,'[data-action="catalogPage"][data-page-key="'+key+'"][data-page="0"]')
         click(page,back,'bag/'+tab+'/previous')
    if click(page,visible(page,'[data-bag-tab="bag"]'),'bag/return'):
     # P03-B: no permanent inspector; actual hover and click use the existing item.
     tile=visible(page,'.r3-bag-tile[data-gear-tip]')
     if tile:
      if page.locator('.gear-action-dialog').count():issue('P03/dialog','Inspector visible before selection')
      tile.hover(timeout=5000)
      tip=page.locator('#native-tooltip.gear-tooltip')
      if not tip.is_visible() or not tip.locator('.gear-tip-name').inner_text().strip():issue('P03/tooltip','Rich item hover missing')
      else:snap(page,'p03-item-hover')
      page.mouse.move(4,4)
      if tip.is_visible():issue('P03/tooltip','Tooltip did not close on pointer leave')
      if click(page,tile,'bag/item/dialog'):
       dialog=page.locator('.gear-action-dialog[open]')
       if not dialog.is_visible():issue('P03/dialog','Item operation dialog missing')
       else:
        snap(page,'p03-item-dialog')
        page.keyboard.press('Escape')
        if page.locator('.gear-action-dialog[open]').count():issue('P03/dialog','Escape did not close')
        else:snap(page,'p03-full-width')
     filters=page.locator('[data-bag-filter]')
     hits=[point(filters.nth(i),False) for i in range(filters.count())]
     result['p03FilterHits']={'count':len(hits),'center':sum(bool(h['center']['ok']) for h in hits),'usable':sum(bool(h['usable']) for h in hits)}
     if len(hits)!=9 or not all(h['center']['ok'] for h in hits):issue('P03/filters','Nine inventory filters must be fully accessible')
     tabset(page,'data-bag-filter','bag/filter',12)
     click(page,visible(page,'[data-bag-filter="all"]'),'bag/filter/all-return')
   elif view=='army':
    for tab in ['train','roster','queue','catalog','special']:
     loc=visible(page,'[data-army-tab='+json.dumps(tab)+']')
     if loc and click(page,loc,'army/tab/'+tab):snap(page,'p04-'+tab)
    if click(page,visible(page,'[data-army-tab="train"]'),'army/return-train'):
     tabset(page,'data-army-family','army/family',8)
     click(page,visible(page,'[data-army-family="all"]'),'army/family/all-return')
     troops=page.locator('.b15-family-list .b9-troop')
     hits=[point(troops.nth(i),False) for i in range(troops.count())]
     result['p04TroopHits']={'count':len(hits),'center':sum(bool(h['center']['ok']) for h in hits),'usable':sum(bool(h['usable']) for h in hits)}
     if not hits or not all(h['center']['ok'] for h in hits):issue('P04/troops','Binh chung cards clipped')
     if troops.count()>1:
      original=troops.first.get_attribute('data-army-unit')
      second=troops.nth(1).get_attribute('data-army-unit')
      if click(page,troops.nth(1),'army/select/second'):
       if not page.locator('[data-army-unit='+json.dumps(second)+']').evaluate("el=>el.getAttribute('aria-pressed')==='true'"):issue('P04/troops','Selected troop not reflected')
      click(page,visible(page,'[data-army-unit='+json.dumps(original)+']'),'army/select/first')
     ready=visible(page,'.b15-family-list .b9-troop[data-troop-locked="false"]')
     if ready:click(page,ready,'army/select/unlocked')
     snap(page,'p04-train-selected')
    train=visible(page,'[data-action="train"]')
    if train and train.is_enabled():
     hit=point(train);result['trainButtonHit']=bool(hit['usable'])
     if not hit['usable']:issue('army/train','Enabled training button blocked')
   elif view=='world':map_moves(page)
   elif view=='pve':
    selectors=['.p07-tower [data-action="duel"]','.p07-buzhou .buzhou-door-row.current [data-action="pveMarch"]','.p07-endgame [data-action="view-world"]']
    hits={}
    for selector in selectors:
     control=visible(page,selector)
     hits[selector]=bool(control and point(control,False)['center']['ok'])
    result['p07ChallengeHits']=hits
    if not all(hits.values()):issue('P07/challenge','Challenge action clipped or covered')
    snap(page,'p07-challenge')
   elif view=='events':
    for tab in ['activities','collection','offers','ranking','honors','war']:
     if click(page,visible(page,'[data-event-tab='+json.dumps(tab)+']'),'event/tab/'+tab):
      options=page.locator('.p09-event-list [data-event-choice]')
      if not options.count():issue('P09/'+tab,'Missing real activity navigation')
      snap(page,'p09-'+tab)
  for view in ['pve','tech','library','quests','market','settings']:
   if nav(page,view):select_native_tabs(page,view)
  soak(page)
  result['lateGameImageErrors']=page.evaluate("window.__audit.images")
  result['lateGameLongTasks']=page.evaluate("window.__audit.long")
  ctx.close()
  battle=Path('qa/perf-evidence/manual-battle.json')
  if battle.exists():
   audio_fixture=json.loads(battle.read_text());audio_fixture['settings']['sound']=True
   bc,bp=fixture_context(browser,audio_fixture)
   live=bp.locator('.manual-battle-panel')
   live.wait_for(timeout=30000);sample(bp,'combat/live',2500);snap(bp,'combat-live')
   bp.evaluate("""()=>{window.__artistFxSeen=[];new MutationObserver(rs=>{for(const r of rs){const v=r.target.dataset?.premiumFx;if(v&&!window.__artistFxSeen.includes(v))window.__artistFxSeen.push(v)}}).observe(document.body,{subtree:true,attributes:true,attributeFilter:['data-premium-fx']})}""")
   for value in ['balanced','attack','defense']:
    loc=visible(bp,'[data-battle-choice="stance"][data-value="'+value+'"]')
    if loc:click(bp,loc,'combat/stance/'+value)
   click(bp,visible(bp,'[data-action="battleSpeed"]'),'combat/speed',False)
   if click(bp,visible(bp,'.battle-issue'),'combat/issue'):
    motion(bp,'p06-live-command',6)
    result['p06AudioCue']=bp.locator('.manual-battle-panel .p5-premium-field').get_attribute('data-p06-audio-cue',timeout=3000)
    sample(bp,'combat/after-command',1500);snap(bp,'combat-after-command')
    numbers=bp.locator('.p5-combat-number strong').all_text_contents()
    if any(',' in n for n in numbers):issue('combat/integers','Decimal damage/HP/MP display: '+str(numbers[:12]))
    try:bp.wait_for_function("window.__artistFxSeen.length>0",timeout=12000)
    except Exception:issue('combat/artist-vfx','No energy or SAKUGA source animation in live combat')
    result['combatVisualLive']={'numbers':numbers[:32],'artist':bp.evaluate('window.__artistFxSeen')}
    snap(bp,'combat-licensed-vfx')
   loc=visible(bp,'.battle-auto[data-action="battleAuto"]')
   if loc:
    bp.evaluate("window.__artistFxSeen=[]")
    click(bp,loc,'combat/auto');bp.wait_for_timeout(500);sample(bp,'combat/replay',1800)
    numbers=bp.locator('.p5-combat-number strong').all_text_contents()
    if any(',' in n for n in numbers):issue('combat/replay-integers','Decimal number in replay')
    try:bp.wait_for_function("window.__artistFxSeen.length>0",timeout=12000)
    except Exception:issue('combat/replay-artist-vfx','No energy or SAKUGA source animation in replay')
    result['combatVisualReplay']={'numbers':numbers[:32],'artist':bp.evaluate('window.__artistFxSeen')}
    snap(bp,'combat-replay-licensed-vfx')
   if visible(bp,'[data-replay-close]'):click(bp,visible(bp,'[data-replay-close]'),'combat/close-replay')
   result['combatImageErrors']=bp.evaluate("window.__audit.images");bc.close()
  # Real engine overkill receipt rendered through the existing report and replay consumer.
  overkill_path=Path('qa/perf-evidence/overkill-battle.json')
  if overkill_path.exists():
   fixture=json.loads(overkill_path.read_text());oc,op=fixture_context(browser,fixture['save'])
   if nav(op,'reports') and click(op,visible(op,'[data-action="battleReplay"]'),'overkill/replay'):
    op.locator('.replay-theater').wait_for(timeout=10000)
    op.locator('.p5-combat-number[data-overkill="1"]').first.wait_for(state='attached',timeout=10000)
    rows=op.locator('.p5-combat-number[data-overkill="1"] strong').all_text_contents()
    expected=round(fixture['hit']['rawDamage'])
    values=[int(re.sub(r'[^0-9]','',v) or '0') for v in rows]
    result['overkillVisual']={'raw':fixture['hit']['rawDamage'],'actual':fixture['hit']['amount'],'shown':rows}
    if expected not in values:issue('combat/overkill-visual','Displayed DMG does not match real engine pre-cap receipt')
    if any(',' in v for v in rows):issue('combat/overkill-visual','Fractional DMG')
    try:
     op.wait_for_function("""()=>!!document.querySelector('.p5-combat-numbers[data-timeline-active="1"] .p5-combat-number[data-overkill="1"]')""",timeout=12000)
     snap(op,'combat-overkill-real')
     motion(op,'combat-overkill-real',8)
    except Exception as ex:issue('combat/overkill-visual','No actual active timeline damage label: '+str(ex))
   else:issue('combat/overkill-visual','Could not open real replay')
   oc.close()
  else:issue('combat/overkill-visual','Missing real engine overkill fixture')
  # Focused R2 actual GIF acceptance is an independent workflow gate.
  browser.close()
  result['status']='PASS' if not result['findings'] and not result['errors'] and len(result['views'])==13 and len(set(result['buildings']))==27 and result.get('fiveVisible')==5 and result.get('terrainFilters')==8 and result.get('soak',{}).get('seconds',0)>=60 else 'FAIL'
except Exception as ex:
 issue('harness',ex,'test');result['trace']=traceback.format_exc()
finally:
 (OUT/'audit.json').write_text(json.dumps(result,ensure_ascii=False,indent=2))
 summary={k:result[k] for k in ['head','status','mode','views','findings','errors','samples','buildings']}
 summary.update(equipmentFull=result.get('equipmentFull'),clicks=len(result['clicks']),centerBlocked=sum(len(x['centerBlocked']) for x in result['inputAudits']),fiveVisible=result.get('fiveVisible'),worldPointer=result.get('worldPointer'),cityDrag=result.get('cityDrag'),startup=result.get('startup'),terrainFilters=result.get('terrainFilters'),trainButtonHit=result.get('trainButtonHit'),covered=sum(len(x.get('covered',[])) for x in result['inputAudits']),soak=result.get('soak'))
 print('DACKY_POINTER_PERF '+json.dumps(summary,ensure_ascii=False))

if result['status']!='PASS':raise SystemExit(1)
