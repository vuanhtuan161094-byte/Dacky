"""Actual offline Chromium screenshots/GIFs; isolated gallery is not earned combat."""
import io,json,time,os,hashlib,traceback
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright
OUT=Path('qa/premium-vfx-evidence');OUT.mkdir(parents=True,exist_ok=True)
URL=Path('dist/offline.html').resolve().as_uri()
result={'head':os.environ.get('GITHUB_SHA'),'status':'INCOMPLETE','mode':'offline HTML Chromium actual pixels','galleryMode':'ISOLATED_PRESENTATION_ONLY_QA','captureSpeed':0.5,'credit':'VFX: KanaWorks_AI (@KanaWorks_AI)','sourceRevision':'7cfc9e6bd6ecc0239f3c141e9c5c42cbdc8bb365','clips':[],'errors':[]}
def context(browser,save):
 c=browser.new_context(viewport={'width':1280,'height':720},service_workers='block')
 p=c.new_page();p.on('pageerror',lambda e:result['errors'].append(str(e)))
 # Install before navigation so native requestAnimationFrame and performance.now share one clock.
 p.clock.install()
 p.add_init_script("(()=>{if(localStorage.getItem('dacky-mobile-save-v1'))return;const s="+json.dumps(save,ensure_ascii=False)+",delta=Date.now()-s.lastTickAt;function shift(v){if(Array.isArray(v))return v.map(shift);if(v&&typeof v==='object'){for(const k of Object.keys(v))v[k]=shift(v[k]);return v;}return typeof v==='number'&&v>1e12&&v<3e12?v+delta:v;}shift(s);localStorage.setItem('dacky-mobile-save-v1',JSON.stringify(s));})()")
 p.goto(URL,wait_until='domcontentloaded',timeout=90000)
 p.locator('#primary-nav [data-view="reports"]').wait_for(state='attached',timeout=60000)
 p.locator('#primary-nav [data-view="reports"]').click(timeout=10000)
 replay=p.locator('[data-action="battleReplay"]:visible').first
 replay.wait_for(state='visible',timeout=10000)
 # Stop wall time BEFORE creating the first replay canvas. A normal locator
 # click waits for animation-frame stability, so dispatch the same UI handler
 # on the already-visible, enabled button while the test clock is paused.
 if not replay.is_enabled():raise RuntimeError('Replay button disabled')
 p.clock.pause_at(p.evaluate('Date.now()')+100)
 replay.evaluate('(el)=>el.click()')
 p.locator('.replay-theater').wait_for(state='attached',timeout=10000)
 slow_capture(p)
 return c,p
def slow_capture(p):
 # QA-only half speed: same native renderer and receipts; no game setting or Save change.
 p.evaluate("()=>{for(const el of document.querySelectorAll('.battle-theater,.r10-battle-canvas'))el.style.setProperty('--battle-speed','0.5','important')}")
def capture(p,name,output=None):
 output=output or name
 slow_capture(p)
 # Advance native RAF in bounded 64ms steps until the real effect is painted.
 for _ in range(240):
  ready=p.evaluate("n=>{const c=document.querySelector('.r10-battle-canvas');return c?.dataset.premiumFx===n&&(!/^(energy-|artifact-)/.test(n)||c.dataset.energyFx===n)}",name)
  if ready:break
  p.clock.run_for(64)
 else:raise RuntimeError('Native effect not reached: '+name)
 frames=[];times=[];indices=[]
 for _ in range(24):
  state=p.evaluate("()=>{const c=document.querySelector('.r10-battle-canvas');return [c?.dataset.premiumFx,Number(c?.dataset.premiumFrame)]}")
  if state[0]!=name:break
  start=p.evaluate('performance.now()')/1000
  im=Image.open(io.BytesIO(p.screenshot(timeout=20000,animations='allow'))).convert('RGB')
  frames.append(im);times.append(start);indices.append(state[1])
  p.clock.run_for(128)
 if len(frames)<3 or len(set(indices))<3:raise RuntimeError('Too few distinct native timeline frames '+name+str(indices))
 peak=min(range(len(indices)),key=lambda i:abs(indices[i]-(13 if name.startswith(('energy-','artifact-')) else 12)));frames[peak].save(OUT/(output+'.png'))
 durations=[max(30,min(500,round((b-a)*1000))) for a,b in zip(times,times[1:])]
 frames[0].save(OUT/(output+'.gif'),save_all=True,append_images=frames[1:],duration=durations+[durations[-1]],loop=0,optimize=True)
 return {'name':name,'frames':len(frames),'timelineFrames':indices,'sha256':hashlib.sha256((OUT/(output+'.gif')).read_bytes()).hexdigest()}
try:
 gallery=json.loads(Path('qa/perf-evidence/artist-vfx-gallery.json').read_text())
 with sync_playwright() as pw:
  browser=pw.chromium.launch(executable_path='/usr/bin/google-chrome',headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader'])
  c,p=context(browser,gallery['save'])
  for i,name in enumerate(gallery['names']):
   try:result['clips'].append(capture(p,name))
   except Exception as e:result['errors'].append(name+': '+str(e))
   if i<len(gallery['names'])-1:
    try:
     # Auto playback may already have advanced. Use the real enabled controls to select the exact next round.
     current=int(p.locator('[data-replay-round]').get_attribute('data-replay-round'))
     target=i+2
     while current!=target:
      control=p.locator('[data-replay-next]' if current<target else '[data-replay-back]')
      if not control.is_enabled():raise RuntimeError('Round navigation disabled before target '+str(target))
      control.evaluate('(el)=>el.click()')
      updated=int(p.locator('[data-replay-round]').get_attribute('data-replay-round'))
      if updated==current:raise RuntimeError('Round did not change')
      current=updated
     slow_capture(p)
    except Exception as e:result['errors'].append('Next round: '+str(e));break
  c.close()
  real=json.loads(Path('qa/perf-evidence/overkill-battle.json').read_text())
  c,p=context(browser,real['save'])
  p.locator('.p5-combat-number[data-overkill="1"]').first.wait_for(state='attached',timeout=10000)
  rows=p.locator('.p5-combat-number[data-overkill="1"] strong').all_text_contents()
  expected=round(real['hit']['rawDamage']);values=[int(''.join(ch for ch in v if ch.isdigit()) or '0') for v in rows]
  if expected not in values:raise RuntimeError('Real Overkill display mismatch')
  result['overkill']={'expected':expected,'actual':real['hit']['amount'],'shown':rows,'receiptMode':'REAL_ENGINE_QA'}
  result['overkillClip']=capture(p,'energy-contact','overkill-real')
  c.close();browser.close()
 result['status']='PASS' if not result['errors'] and len(result['clips'])==len(gallery['names']) else 'FAIL'
except Exception as e:
 result['errors'].append(str(e));result['trace']=traceback.format_exc();result['status']='FAIL'
finally:
 (OUT/'audit.json').write_text(json.dumps(result,ensure_ascii=False,indent=2));print('ENERGY_ARTIFACT_R2 '+json.dumps(result,ensure_ascii=False))
if result['status']!='PASS':raise SystemExit(1)
