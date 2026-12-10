"""Actual Chromium UI and Save v4 receipt checks for owner-approved R2; fixture is disposable."""
import json,os,traceback
from pathlib import Path
from datetime import datetime,timezone
from playwright.sync_api import sync_playwright
OUT=Path('qa/hero-progression-r2-evidence')
data=json.loads((OUT/'fixture.json').read_text());hero=data['heroes'][0]['id'];at=data['lastTickAt']
res={'head':os.environ.get('GITHUB_SHA'),'status':'FAIL','errors':[],'checks':[]}
def need(x,m):
 if not x:raise AssertionError(m)
try:
 with sync_playwright() as pw:
  browser=pw.chromium.launch(executable_path='/usr/bin/google-chrome',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
  page=browser.new_page(viewport={'width':1280,'height':720},service_workers='block')
  page.on('pageerror',lambda e:res['errors'].append(str(e)))
  page.clock.install(time=datetime.fromtimestamp(at/1000,tz=timezone.utc))
  page.add_init_script("if(!localStorage.getItem('dacky-mobile-save-v1'))localStorage.setItem('dacky-mobile-save-v1',"+json.dumps(json.dumps(data,ensure_ascii=False))+");")
  page.goto('http://127.0.0.1:4173/#heroes',wait_until='domcontentloaded',timeout=90000)
  def save():return page.evaluate("JSON.parse(localStorage.getItem('dacky-mobile-save-v1'))")
  def click(loc):
   loc.wait_for(state='visible',timeout=30000)
   loc.evaluate("el=>el.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'})")
   p=loc.evaluate("""el=>{const r=el.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,h=document.elementFromPoint(x,y);return {x,y,ok:!el.disabled&&!!h&&(h===el||el.contains(h)),hit:h?.outerHTML.slice(0,150)};}""")
   need(p['ok'],'Obstructed or disabled '+str(p));page.mouse.click(p['x'],p['y'])
  def view(v):
   click(page.locator('#primary-nav [data-view="'+v+'"]'))
   page.wait_for_function("v=>location.hash==='#'+v",arg=v,timeout=30000)
  click(page.locator('[data-action="openCultivation"]').first)
  panel=page.locator('[data-r2-room="'+hero+'"]')
  panel.wait_for(state='visible',timeout=30000)
  need('Miễn phí' in panel.inner_text(),'Room must show free sessions')
  page.screenshot(path=str(OUT/'01-tien-canh.png'))
  click(panel.locator('[data-action="startCultivation"][data-hours="2"][data-floor="0"]'))
  page.wait_for_function("id=>!!JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).d08Runtime.heroProgressionR2.rooms[id]",arg=hero,timeout=30000)
  need(save()['heroes'][0]['level']==20,'Must not grant EXP at start')
  page.screenshot(path=str(OUT/'02-dang-tu-luyen.png'))
  res['checks'].append('start-real-room')
  page.clock.fast_forward(2*3600000+15000)
  page.wait_for_function("id=>{const p=JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).d08Runtime.heroProgressionR2;return !p.rooms[id]&&p.last[id]?.kind==='cultivation'&&p.last[id].finished}",arg=hero,timeout=30000)
  need(save()['d08Runtime']['heroProgressionR2']['last'][hero]['xp']>0,'Missing actual EXP')
  res['checks'].append('elapsed-receipt')
  click(page.locator('[data-p02-growth-tab="refinement"]'))
  refine=page.locator('[data-r2-refine="'+hero+'"]')
  refine.wait_for(state='visible')
  page.screenshot(path=str(OUT/'03-luyen-tien.png'))
  btn=refine.locator('[data-action="refineHero"]:enabled').first
  page.once('dialog',lambda dialog:dialog.accept())
  click(btn)
  page.wait_for_function("id=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).d08Runtime.heroProgressionR2.last[id]?.kind==='refinement'",arg=hero,timeout=30000)
  res['checks'].append('refinement-receipt')
  view('city')
  click(page.locator('.art07-command-head [data-action="cityDirectory"]'))
  click(page.locator('.art01-directory [data-action="cityLocate"][data-building="government"]'))
  gov=page.locator('[data-building-function="government"] [data-governor-city="capital"]')
  gov.wait_for(state='visible',timeout=30000)
  click(gov.locator('[data-action="assignGovernor"][data-select-governor="true"]'))
  page.wait_for_function("id=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).d08Runtime.governors.capital===id",arg=hero,timeout=30000)
  gov.wait_for(state='visible')
  gov.scroll_into_view_if_needed()
  page.screenshot(path=str(OUT/'04-thanh-chu.png'))
  click(gov.locator('[data-action="assignGovernor"]:not([data-select-governor])'))
  page.wait_for_function("!JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).d08Runtime.governors.capital",timeout=30000)
  res['checks'].append('governor-assign-dismiss')
  view('world')
  panel=page.locator('[data-g03-panel]');panel.wait_for(state='visible',timeout=30000)
  if not panel.evaluate('el=>el.open'):click(panel.locator(':scope > summary'))
  dispatch=panel.locator('[data-g03-dispatch]')
  if not dispatch.evaluate('el=>el.open'):click(dispatch.locator(':scope > summary'))
  click(dispatch.locator('[data-action="g03PickReady"]'))
  click(dispatch.locator('[data-action="g03Max"]'))
  need(int(dispatch.locator('#g03-count').input_value())>0,'No valid reserve quote')
  need('×20' in panel.locator(':scope > summary').inner_text(),'Missing speed policy label')
  page.screenshot(path=str(OUT/'05-dieu-quan.png'))
  res['checks'].append('quick-dispatch-quote')
  need(save()['version']==4,'Save version changed')
  need(not res['errors'],'Page errors '+str(res['errors']))
  browser.close();res['status']='PASS'
except Exception as exc:
 res['errors'].append(str(exc));res['trace']=traceback.format_exc()
finally:
 (OUT/'chromium.json').write_text(json.dumps(res,ensure_ascii=False,indent=2))
 print('HERO PROGRESSION R2 CHROMIUM '+json.dumps(res,ensure_ascii=False))
if res['status']!='PASS':raise SystemExit(1)
