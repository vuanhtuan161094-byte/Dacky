"""WC focused acceptance: actual offline HTML and real G03 dispatch."""
import json,os,traceback
from pathlib import Path
from datetime import datetime,timezone
from playwright.sync_api import sync_playwright
OUT=Path('qa/world-command-evidence')
fixture=json.loads((OUT/'fixture.json').read_text())
r={'head':os.environ.get('GITHUB_SHA'),'status':'FAIL','errors':[]}
try:
 with sync_playwright() as pw:
  browser=pw.chromium.launch(executable_path='/usr/bin/google-chrome',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
  p=browser.new_page(viewport={'width':1280,'height':720},service_workers='block')
  p.on('pageerror',lambda e:r['errors'].append(str(e)))
  p.clock.install(time=datetime.fromtimestamp(fixture['state']['lastTickAt']/1000,tz=timezone.utc))
  p.add_init_script("if(!localStorage.getItem('dacky-mobile-save-v1'))localStorage.setItem('dacky-mobile-save-v1',"+json.dumps(json.dumps(fixture['state'],ensure_ascii=False))+");")
  p.goto(Path('dist/offline.html').resolve().as_uri()+'#world',wait_until='domcontentloaded',timeout=90000)
  p.locator('[data-world-map]').wait_for(timeout=90000)
  m=p.locator('[data-world-map]')
  r['wideMap']=m.evaluate("""el=>{const a=el.getBoundingClientRect(),b=document.querySelector('.map02-r4').getBoundingClientRect();return {mapWidth:a.width,rootWidth:b.width,fraction:a.width/b.width}}""")
  assert r['wideMap']['fraction']>=.85,r['wideMap']
  p.screenshot(path=str(OUT/'01-wide-world.png'))
  # Real terrain controls select a legal level-one raid target. The exact ID is
  # chosen from the same state and search implementation by the fixture.
  p.locator('[data-action="mapLandKind"][data-kind="flat"]').click()
  p.locator('[data-map-land-level]').select_option('1')
  p.locator('[data-map-land-status]').select_option('raid')
  p.locator('[data-action="mapFindLand"]').click()
  target=p.locator('.map-side [data-action="territoryRaid"]:enabled')
  target.wait_for(timeout=30000)
  node=target.get_attribute('data-node')
  target.click()
  dialog=p.locator('#wc-command-dialog')
  dialog.wait_for(timeout=30000)
  assert dialog.locator('[data-wc-hero][aria-pressed="true"]').count()==1
  assert dialog.locator('[data-wc-hero][aria-pressed="true"]').get_attribute('data-wc-hero')==fixture['heroId']
  assert dialog.locator('[data-wc-field="sourceOwned"]').input_value()=='owned'
  assert dialog.locator('[data-wc-field="troopId"]').count()==0
  # MPP01: actual HP and MP, existing raster art, no fixed dispatch fatigue.
  card=dialog.locator('[data-wc-hero][aria-pressed="true"]')
  vitals=card.locator('meter[data-wc-vital]').evaluate_all("els=>els.map(e=>({key:e.dataset.wcVital,value:e.value,max:e.max}))")
  assert {x['key'] for x in vitals}=={'hp','mp'} and all(0<=x['value']<=x['max'] and x['max']>0 for x in vitals),vitals
  art=card.locator('img').evaluate_all("""async els=>Promise.all(els.map(async i=>{try{await i.decode()}catch{}return {ok:i.naturalWidth>0,raster:i.src.startsWith('data:image/webp')||i.src.endsWith('.webp')||i.src.startsWith('data:image/png')||i.src.endsWith('.png')||i.src.startsWith('data:image/jpeg')||i.src.endsWith('.jpg')}}))""")
  assert all(x['ok'] and x['raster'] for x in art),art
  r['mppVitals']=vitals
  r['mppArt']=art
  p.screenshot(path=str(OUT/'02-hero-first.png'))
  dialog.locator('[data-wc-review]').click(timeout=30000)
  dialog.locator('[data-wc-confirm]:enabled').wait_for(timeout=30000)
  p.screenshot(path=str(OUT/'03-real-quote.png'))
  dialog.locator('[data-wc-confirm]').click(timeout=30000)
  p.wait_for_function("""id=>Object.values(JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).d08Runtime.g03.active).some(q=>q.nodeId===id)""",arg=node,timeout=30000)
  saved=p.evaluate("()=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1'))")
  order=next(q for q in saved['d08Runtime']['g03']['active'].values() if q['nodeId']==node)
  assert order['commanderIds']==[fixture['heroId']] and order['sourceOwned'] and order['troops'][fixture['unit']]==fixture['count']
  assert saved['version']==4 and not r['errors'],r
  p.screenshot(path=str(OUT/'04-real-march.png'))
  panel=p.locator('[data-g03-panel]')
  if not panel.evaluate('el=>el.open'):panel.locator(':scope > summary').click(timeout=15000)
  order_card=panel.locator('[data-g03-order="'+order['armyId']+'"].mpp-order')
  assert order_card.count()==1 and order_card.locator('[data-action="g03Select"]').count()==1
  assert order_card.locator('[data-g03-food],[data-g03-shortage],[data-g03-eta]').count()==3
  r['mppOrderCard']=order_card.evaluate("el=>{const a=el.getBoundingClientRect(),m=document.querySelector('[data-world-map]').getBoundingClientRect();return {width:a.width,height:a.height,mapHeight:m.height}}")
  assert r['mppOrderCard']['mapHeight']>100,r['mppOrderCard']
  p.screenshot(path=str(OUT/'05-premium-army-card.png'))
  r.update(status='PASS',order=order['armyId'],target=node,commanderIds=order['commanderIds'],troops=order['troops'],saveVersion=saved['version'])
  browser.close()
except Exception as e:
 r['errors'].append(str(e));r['trace']=traceback.format_exc()
finally:
 (OUT/'chromium.json').write_text(json.dumps(r,ensure_ascii=False,indent=2))
 print('WORLD COMMAND '+json.dumps(r,ensure_ascii=False))
if r['status']!='PASS':raise SystemExit(1)
