"""GVS01 actual offline city; disposable fixture, real clicks and Chromium video."""
import json, os, traceback
from pathlib import Path
from playwright.sync_api import sync_playwright
OUT=Path('qa/gvs-evidence');OUT.mkdir(parents=True,exist_ok=True)
RAW=Path('qa/perf-evidence/district-review.json')
URL=Path('dist/offline.html').resolve().as_uri()
receipt={'head':os.environ.get('GITHUB_SHA'),'status':'INCOMPLETE','errors':[]}
def snap(p,name):p.screenshot(path=str(OUT/(name+'.png')),timeout=20000,animations='allow')
def click(p,sel):p.locator(sel).first.click(timeout=10000)
def check(ok,msg):
 if not ok:raise AssertionError(msg)
try:
 with sync_playwright() as pw:
  browser=pw.chromium.launch(executable_path='/usr/bin/google-chrome',headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
  ctx=browser.new_context(viewport={'width':1280,'height':720},service_workers='block',record_video_dir=str(OUT/'raw'),record_video_size={'width':1280,'height':720})
  page=ctx.new_page();video=page.video
  page.on('pageerror',lambda e:receipt['errors'].append(str(e)))
  fixture=json.loads(RAW.read_text())
  page.add_init_script("""(()=>{if(localStorage.getItem('dacky-mobile-save-v1'))return;const s="""+json.dumps(fixture,ensure_ascii=False)+""",delta=Date.now()-s.lastTickAt;function shift(v){if(Array.isArray(v))return v.map(shift);if(v&&typeof v==='object'){for(const k of Object.keys(v))v[k]=shift(v[k]);return v;}return typeof v==='number'&&v>1e12&&v<3e12?v+delta:v;}shift(s);localStorage.setItem('dacky-mobile-save-v1',JSON.stringify(s));})()""")
  try:
   page.goto(URL,wait_until='domcontentloaded',timeout=90000)
   page.locator('.city-premium-r4').wait_for(timeout=60000)
   page.wait_for_function("()=>Number(document.querySelector('.city-premium-r4')?.dataset.gvsFrames)>0",timeout=15000)
   receipt['shader']=page.evaluate("""()=>{const b=document.querySelector('.city-premium-r4'),c=b.querySelector('.gvs-city-shader');return {backend:b.dataset.gvsRenderer,version:b.dataset.gvsAnime,frames:+b.dataset.gvsFrames,width:c.width,height:c.height,pointer:getComputedStyle(c).pointerEvents};}""")
   s=receipt['shader'];check(s['backend']=='webgl-noise' and s['version']=='3.2.2' and s['frames']>0 and s['width']<=420 and s['height']<=240 and s['pointer']=='none','Shader not running or over budget')
   snap(page,'01-shader-city');page.wait_for_timeout(1200)
   click(page,'.art01-camera-tools [data-action="cityDirectory"]')
   page.wait_for_function("()=>document.querySelector('.city174-context')?.dataset.gvsMotion==='anime-3.2.2'")
   receipt['catalogue']=page.locator('.city174-building-tile').count();check(receipt['catalogue']==27,'Catalogue changed')
   snap(page,'02-anime-gallery');page.wait_for_timeout(700)
   click(page,'.art07-command-head [data-action="cityDirectory"]')
   click(page,'[data-zone="inner2"]');page.clock.install()
   click(page,'.city-extra-plot[data-plot="i10"]')
   click(page,'.art10-plot-inspector [data-action="upgradePlot"][data-plot="i10"][data-building="housing"]')
   page.wait_for_function("()=>!!document.querySelector('.city-building[data-plot=i10] .gvs-city-burst')",timeout=5000)
   receipt['burst']=page.evaluate("""()=>{const b=document.querySelector('.city-building[data-plot="i10"] .gvs-city-burst');return {tone:b?.dataset.tone,sparks:b?.querySelectorAll('.gvs-spark').length,smoke:b?.querySelectorAll('.gvs-smoke').length,embedded:[...(b?.querySelectorAll('img')||[])].every(i=>i.src.startsWith('data:image/'))};}""")
   check(receipt['burst']['tone']=='gold' and receipt['burst']['sparks']==8 and receipt['burst']['smoke']==2 and receipt['burst']['embedded'],'No embedded construction burst')
   snap(page,'03-real-construction');page.wait_for_timeout(650)
   page.wait_for_function("""()=>{const s=JSON.parse(localStorage.getItem('dacky-mobile-save-v1'));return [s.queues.construction,...Object.values(s.queues.extraConstruction||{})].some(q=>q?.plotId==='i10')}""",timeout=10000)
   q=page.evaluate("""()=>{const s=JSON.parse(localStorage.getItem('dacky-mobile-save-v1'));return [s.queues.construction,...Object.values(s.queues.extraConstruction||{})].find(q=>q?.plotId==='i10')}""")
   page.clock.fast_forward(max(1000,int(q['finishAt']-page.evaluate('Date.now()'))+2000))
   page.wait_for_function("""()=>document.querySelector('.city-building[data-plot="i10"] .gvs-city-burst')?.dataset.tone==='jade'""",timeout=10000)
   receipt['completion']=page.evaluate("""()=>{const b=document.querySelector('.city-building[data-plot="i10"]');return {tone:b?.querySelector('.gvs-city-burst')?.dataset.tone,state:b?.dataset.buildingState};}""")
   snap(page,'04-real-completion')
   page.wait_for_function("""()=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).cityPlots?.i10?.level===2""",timeout=10000)
   receipt['completion'].update(page.evaluate("""()=>{const s=JSON.parse(localStorage.getItem('dacky-mobile-save-v1'));return {level:s.cityPlots.i10.level,save:s.version};}"""))
   check(receipt['completion']['tone']=='jade' and receipt['completion']['state']=='built' and receipt['completion']['level']==2 and receipt['completion']['save']==4,'Completion or Save regression')
   page.emulate_media(reduced_motion='reduce');page.wait_for_timeout(150)
   receipt['reducedMotion']=page.evaluate("""()=>{const b=document.querySelector('.city-premium-r4'),c=b.querySelector('.gvs-city-shader');return {backend:b.dataset.gvsRenderer,hidden:!c||getComputedStyle(c).display==='none'};}""")
   check(receipt['reducedMotion']['hidden'],'Reduced motion failed')
   check(not receipt['errors'],'Page errors')
   receipt['status']='PASS'
  finally:
   ctx.close()
   if video:video.save_as(str(OUT/'city-gvs-runtime.webm'))
   browser.close()
except Exception as exc:
 receipt['status']='FAIL';receipt['failure']=str(exc);traceback.print_exc()
finally:
 (OUT/'receipt.json').write_text(json.dumps(receipt,ensure_ascii=False,indent=2))
 print(json.dumps(receipt,ensure_ascii=False))
if receipt['status']!='PASS':raise SystemExit(1)
