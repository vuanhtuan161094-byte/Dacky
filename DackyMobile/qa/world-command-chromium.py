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
  p.locator('[data-action="worldFocus"]').click()
  p.locator('body.mil-world-focus').wait_for()
  r['milR7Focus']=p.locator('[data-world-map]').evaluate("el=>{const b=el.getBoundingClientRect();return {w:b.width,h:b.height}}")
  assert r['milR7Focus']['h']>=600,r['milR7Focus']
  p.screenshot(path=str(OUT/'06-world-focus.png'))
  p.locator('[data-action="worldFocusTools"]').click()
  p.locator('[data-map-land-level]').wait_for(state='visible')
  p.screenshot(path=str(OUT/'07-world-focus-tools.png'))
  p.locator('[data-action="worldFocusExit"]').click()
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
  assert {x['key'] for x in vitals}=={'hp','mp','hl'} and all(0<=x['value']<=x['max'] and x['max']>0 for x in vitals),vitals
  art=card.locator('img').evaluate_all("""async els=>Promise.all(els.map(async i=>{try{await i.decode()}catch{}return {ok:i.naturalWidth>0,raster:i.src.startsWith('data:image/webp')||i.src.endsWith('.webp')||i.src.startsWith('data:image/png')||i.src.endsWith('.png')||i.src.startsWith('data:image/jpeg')||i.src.endsWith('.jpg')}}))""")
  assert all(x['ok'] and x['raster'] for x in art),art
  assert next(x for x in vitals if x['key']=='hl')['value']==240,vitals
  r['mppVitals']=vitals
  r['mppArt']=art
  p.screenshot(path=str(OUT/'02-hero-first.png'))
  # The quote must appear without any manual Review click. Escape must cancel
  # only the modal and leave the selected map target in place.
  dialog.locator('[data-wc-confirm]:enabled').wait_for(timeout=30000)
  assert dialog.locator('[data-wc-output]').get_attribute('data-error')=='false'
  r['ux209AutoQuote']=True
  p.screenshot(path=str(OUT/'03-real-quote.png'))
  p.keyboard.press('Escape')
  dialog.wait_for(state='detached',timeout=15000)
  assert target.is_visible()
  before=p.evaluate("()=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1'))")
  assert not before['d08Runtime']['g03']['active'] and next(h for h in before['heroes'] if h['id']==fixture['heroId'])['militaryEnergy']==240
  r['ux209EscapeNoDebit']=True
  target.click()
  dialog.locator('[data-wc-confirm]:enabled').wait_for(timeout=30000)
  dialog.locator('[data-wc-confirm]').click(timeout=30000)
  p.wait_for_function("""id=>Object.values(JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).d08Runtime.g03.active).some(q=>q.nodeId===id)""",arg=node,timeout=30000)
  saved=p.evaluate("()=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1'))")
  order=next(q for q in saved['d08Runtime']['g03']['active'].values() if q['nodeId']==node)
  assert order['commanderIds']==[fixture['heroId']] and order['sourceOwned'] and order['troops'][fixture['unit']]==fixture['count']
  assert saved['version']==4 and not r['errors'],r
  assert next(h for h in saved['heroes'] if h['id']==fixture['heroId'])['militaryEnergy']==236
  r['milR7RaidHL']=236
  p.screenshot(path=str(OUT/'04-real-march.png'))
  panel=p.locator('[data-g03-panel]')
  if not panel.evaluate('el=>el.open'):panel.locator(':scope > summary').click(timeout=15000)
  order_card=panel.locator('[data-g03-order="'+order['armyId']+'"].mpp-order')
  assert order_card.count()==1 and order_card.locator('[data-action="g03Select"]').count()==1
  assert order_card.locator('[data-g03-food],[data-g03-shortage],[data-g03-eta]').count()==3
  r['mppOrderCard']=order_card.evaluate("el=>{const a=el.getBoundingClientRect(),m=document.querySelector('[data-world-map]').getBoundingClientRect();return {width:a.width,height:a.height,mapHeight:m.height}}")
  assert r['mppOrderCard']['mapHeight']>=350 and r['mppOrderCard']['width']<500,r['mppOrderCard']
  p.screenshot(path=str(OUT/'05-premium-army-card.png'))
  p.keyboard.press('Escape')
  assert not panel.evaluate('el=>el.open')
  r['ux209OrderOverlay']=True
  r.update(order=order['armyId'],target=node,commanderIds=order['commanderIds'],troops=order['troops'],saveVersion=saved['version'])
  p.close()
  tower=json.loads((OUT/'mil-r7-tower-fixture.json').read_text())
  p=browser.new_page(viewport={'width':1280,'height':720},service_workers='block')
  p.on('pageerror',lambda e:r['errors'].append(str(e)))
  p.clock.install(time=datetime.fromtimestamp(tower['lastTickAt']/1000,tz=timezone.utc))
  p.add_init_script("if(!localStorage.getItem('dacky-mobile-save-v1'))localStorage.setItem('dacky-mobile-save-v1',"+json.dumps(json.dumps(tower,ensure_ascii=False))+");")
  p.goto(Path('dist/offline.html').resolve().as_uri()+'#pve',wait_until='domcontentloaded',timeout=90000)
  p.locator('#primary-nav [data-view="pve"]').click(timeout=60000)
  p.locator('[data-action="fgOpen"]').click(timeout=30000)
  p.locator('[data-fg-tower]').wait_for(timeout=30000)
  assert p.get_by_role('tab',name='Phong Thần Tháp',exact=True).get_attribute('aria-selected')=='true'
  r['ux209TowerWorkspace']=p.locator('[data-fg-tower]').evaluate("""el=>{const q=s=>{const n=el.querySelector(s),b=n.getBoundingClientRect(),h=document.elementFromPoint(b.x+b.width/2,b.y+b.height/2);return {top:b.top,bottom:b.bottom,hit:n===h||n.contains(h)}};return {farm:q('[data-action="fgFarmOnce"]'),auto:q('[data-action="fgAutoToggle"]'),pk:q('.fg-practice>summary')}}""")
  assert all(x['top']>=0 and x['bottom']<=720 and x['hit'] for x in r['ux209TowerWorkspace'].values()),r['ux209TowerWorkspace']
  p.locator('#fg-hero').select_option(tower['heroes'][1]['id'])
  p.locator('[data-action="fgFarmOnce"]').click(timeout=30000)
  p.wait_for_function("()=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).d08Runtime.tower.used>=11",timeout=30000)
  s=p.evaluate("()=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1'))")
  assert s['world']['towerFloor']==1 and s['reports'][0]['towerFarm']['commanderIds']==[tower['heroes'][1]['id']]
  assert s['version']==4 and s['fame']==tower['fame']
  p.screenshot(path=str(OUT/'08-tower-repeat.png'))
  p.locator('#fg-mode').select_option('repeat')
  p.locator('[data-action="fgAutoToggle"]').click(timeout=30000)
  p.clock.run_for(5000)
  p.wait_for_function("()=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).d08Runtime.tower.used>=12",timeout=30000)
  p.locator('[data-action="fgAutoToggle"]').click(timeout=30000)
  p.screenshot(path=str(OUT/'09-tower-auto.png'))
  s=p.evaluate("()=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1'))")
  r['milR7Tower']={'attempts':s['d08Runtime']['tower']['used'],'floor':s['world']['towerFloor'],'fame':s['fame'],'auto':True}
  assert s['world']['towerFloor']==1 and s['fame']==tower['fame']
  p.locator('.fg-practice>summary').click()
  p.locator('#fg-pk-a').select_option(tower['heroes'][0]['id'])
  p.locator('#fg-pk-b').select_option(tower['heroes'][1]['id'])
  p.locator('[data-action="fgPractice"]').click(timeout=30000)
  p.locator('[data-fg-practice-result]').wait_for(timeout=30000)
  p.screenshot(path=str(OUT/'10-pk-practice.png'))
  after=p.evaluate("()=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1'))")
  assert after['combatSequence']==s['combatSequence'] and after['d08Runtime']['tower']['used']==s['d08Runtime']['tower']['used']
  p.locator('[data-action="fgOverview"]').click(timeout=30000)
  p.locator('[data-action="mountainOpen"]').click(timeout=30000)
  p.locator('.wc-mountain-navigation').wait_for(timeout=30000)
  assert p.get_by_role('tab',name='Chinh phạt',exact=True).get_attribute('aria-selected')=='true'
  p.locator('[data-action="mountainFilter"][data-ready="true"]').click()
  p.screenshot(path=str(OUT/'11-mountain-ready.png'))
  p.locator('[data-action="mountainBack"]').click()
  p.locator('[data-world-map]').wait_for(timeout=30000)
  p.locator('[data-action="mapLandKind"][data-kind="wonderland"]').click()
  p.locator('[data-map-land-status]').select_option('all')
  p.locator('[data-action="mapFindLand"]').click()
  shrine=p.locator('.map-side [data-action="mapShrineOpen"]')
  shrine.wait_for(timeout=30000)
  source=shrine.get_attribute('data-source-id')
  shrine.click()
  p.locator('.wc-mountain-navigation').wait_for(timeout=30000)
  assert p.locator('#elfland-source-select').input_value()==source
  p.locator('[data-action="mountainBack"]').click()
  shrine.wait_for(timeout=30000)
  r['ux209ShrineRoundtrip']={'source':source,'returned':shrine.get_attribute('data-source-id')==source}
  assert r['ux209ShrineRoundtrip']['returned']
  assert not r['errors'],r
  r.update(status='PASS')
  browser.close()
except Exception as e:
 r['errors'].append(str(e));r['trace']=traceback.format_exc()
finally:
 (OUT/'chromium.json').write_text(json.dumps(r,ensure_ascii=False,indent=2))
 print('WORLD COMMAND '+json.dumps(r,ensure_ascii=False))
if r['status']!='PASS':raise SystemExit(1)
