"""WC focused acceptance: actual offline HTML and real G03 dispatch."""
import json,os,traceback
from pathlib import Path
from datetime import datetime,timezone
from playwright.sync_api import sync_playwright
OUT=Path('qa/world-command-evidence')
fixture=json.loads((OUT/'fixture.json').read_text())
r={'head':os.environ.get('GITHUB_SHA'),'status':'FAIL','errors':[]}
if os.environ.get('DACKY_WORLD_COMMAND_SCOPE')=='territory-warning':
 r['scope']='territory-warning'
 try:
  with sync_playwright() as pw:
   browser=pw.chromium.launch(executable_path='/usr/bin/google-chrome',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
   p=browser.new_page(viewport={'width':1280,'height':720},service_workers='block')
   p.on('pageerror',lambda e:r['errors'].append(str(e)))
   p.clock.install(time=datetime.fromtimestamp(fixture['state']['lastTickAt']/1000,tz=timezone.utc))
   p.add_init_script("if(!localStorage.getItem('dacky-mobile-save-v1'))localStorage.setItem('dacky-mobile-save-v1',"+json.dumps(json.dumps(fixture['state'],ensure_ascii=False))+");")
   p.goto(Path('dist/offline.html').resolve().as_uri()+'#world',wait_until='domcontentloaded',timeout=90000)
   p.locator('[data-world-map]').wait_for(timeout=90000)
   p.locator('#primary-nav [data-view="world"]').click()
   badge=p.locator('.map02-threat[data-node="'+fixture['target']+'"]')
   badge.wait_for(state='visible',timeout=30000)
   assert badge.locator('[data-queue-time]').get_attribute('data-queue-time')==str(fixture['threat']['finishAt'])
   assert 'Quân địch' in p.locator('.map02-mini-legend').inner_text()
   p.screenshot(path=str(OUT/'11-warning-overview.png'))
   badge.click()
   marker=p.locator('.release-map-inbound[data-node="'+fixture['target']+'"]')
   marker.wait_for(state='visible',timeout=30000)
   marker.click(timeout=15000)
   selected=p.locator('[data-map-selected-coord]').inner_text()
   assert (str(fixture['coords'][0])+', '+str(fixture['coords'][1])) in selected,selected
   assert p.locator('.world-layout').get_attribute('data-inspector')=='open'
   p.screenshot(path=str(OUT/'11-warning-selected.png'))
   actual=p.evaluate("JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).world.territoryThreat")
   assert actual['nodeId']==fixture['target'] and actual['finishAt']==fixture['threat']['finishAt']
   assert not r['errors'],r
   r.update(status='PASS',warning={'node':fixture['target'],'etaFinish':actual['finishAt'],'selected':selected,'legend':True,'markerClickable':True,'nativeWarning':True})
   browser.close()
 except Exception as e:
  r['errors'].append(str(e));r['trace']=traceback.format_exc()
 finally:
  (OUT/'chromium.json').write_text(json.dumps(r,ensure_ascii=False,indent=2))
  print('WORLD COMMAND '+json.dumps(r,ensure_ascii=False))
 raise SystemExit(0 if r['status']=='PASS' else 1)
try:
 with sync_playwright() as pw:
  browser=pw.chromium.launch(executable_path='/usr/bin/google-chrome',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
  mountain_only=os.environ.get('DACKY_WORLD_COMMAND_SCOPE')=='mountain-auto'
  if mountain_only:r['scope']='mountain-auto'
  if not mountain_only:
   p=browser.new_page(viewport={'width':1280,'height':720},service_workers='block')
   p.on('pageerror',lambda e:r['errors'].append(str(e)))
   p.clock.install(time=datetime.fromtimestamp(fixture['state']['lastTickAt']/1000,tz=timezone.utc))
   p.add_init_script("if(!localStorage.getItem('dacky-mobile-save-v1'))localStorage.setItem('dacky-mobile-save-v1',"+json.dumps(json.dumps(fixture['state'],ensure_ascii=False))+");")
   p.goto(Path('dist/offline.html').resolve().as_uri()+'#world',wait_until='domcontentloaded',timeout=90000)
   p.locator('[data-world-map]').wait_for(timeout=90000)
   # Exact user-reported cross-screen shell regression (not per-encounter QA).
   p.locator('#primary-nav [data-view="city"]').click(timeout=60000)
   snapshot=lambda:p.locator('#primary-nav .nav-item img').evaluate_all("els=>els.map(x=>[x.dataset.premiumIcon,x.getAttribute('src')])")
   city_icons=snapshot()
   assert len(city_icons)==13 and all(x[1].startswith('data:image/webp') or x[1].endswith('.webp') for x in city_icons)
   family=p.locator('.realm-name b').evaluate("el=>getComputedStyle(el).fontFamily")
   assert 'Dacky Be Vietnam Pro' in family,family
   p.screenshot(path=str(OUT/'16a-global-shell-city.png'))
   p.locator('#primary-nav [data-view="inventory"]').click(timeout=60000)
   assert snapshot()==city_icons
   p.screenshot(path=str(OUT/'16b-global-shell-inventory.png'))
   r['sharedShellStable']={'icons':len(city_icons),'font':family}
   p.locator('#primary-nav [data-view="world"]').click(timeout=60000)
   assert snapshot()==city_icons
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
   assert dialog.locator('[data-wc-hero][aria-pressed="true"]').count()==0
   assert dialog.locator('[data-wc-confirm]').is_disabled()
   dialog.locator('[data-wc-hero="'+fixture['heroId']+'"]').click()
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
   candidate=dialog.locator('[data-wc-hero="'+fixture['heroId']+'"]')
   candidate.wait_for(state='visible',timeout=30000)
   if candidate.get_attribute('aria-pressed')!='true':candidate.click()
   dialog.locator('[data-wc-field="combatMode"]').select_option('squad')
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
   if order.get('combatMode')=='manual':
    p.locator('#primary-nav [data-view="settings"]').click(timeout=30000)
    draft=p.locator('#rename-city');draft.fill('QA dang nhap ten')
    p.clock.fast_forward(max(1000,int(order['finishAt']-p.evaluate("Date.now()"))+2000))
    p.wait_for_function("id=>Boolean(JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).d08Runtime.g03.active[id]?.arrivedAt)",arg=order['armyId'],timeout=30000)
    notice=p.locator('#battle-notice [data-action="opsBattle"]')
    notice.wait_for(state='visible',timeout=30000)
    assert draft.input_value()=='QA dang nhap ten' and draft.evaluate('el=>document.activeElement===el')
    assert p.evaluate("()=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).profile.name")==saved['profile']['name']
    p.screenshot(path=str(OUT/'17a-arrival-while-editing.png'))
    notice.click(timeout=30000)
    p.locator('.manual-battle-panel').wait_for(state='visible',timeout=30000)
    speed=p.locator('.manual-battle-panel [data-action="battleSpeed"]')
    speed.click();assert '2×' in speed.inner_text()
    p.screenshot(path=str(OUT/'17b-enter-real-battle.png'))
    p.locator('[data-action="opsLeaveBattle"]').click()
    assert p.locator('#ops-center').is_visible()
    r['arrivalInteraction']={'draftRetained':True,'focusRetained':True,'explicitEntry':True,'firstSpeed':2}
   else:
    raise AssertionError('Expected manual G03 sortie in focused fixture')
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
   # PFE212: actual floor quote, selected roster and invalid-floor prevention.
   p.locator('#fg-floor').fill('2')
   assert p.locator('#fg-floor').get_attribute('aria-invalid')=='true'
   assert p.locator('[data-action="fgFarmOnce"]').is_disabled()
   p.locator('[data-action="fgFloorPreset"][data-farm-preset="highest"]').click()
   assert p.locator('#fg-floor').input_value()=='1'
   assert p.locator('#fg-floor').get_attribute('aria-invalid')=='false'
   p.locator('#fg-hero').select_option(tower['heroes'][1]['id'])
   selected=p.locator('[data-farm-hero="'+tower['heroes'][1]['id']+'"]')
   selected.wait_for(timeout=15000)
   meters=selected.locator('meter').evaluate_all("els=>els.map(e=>({value:e.value,max:e.max}))")
   assert len(meters)==2 and all(0<=x['value']<=x['max'] and x['max']>0 for x in meters),meters
   quote={'gold':int(p.locator('[data-farm-quote-gold]').get_attribute('data-farm-quote-gold')),'food':int(p.locator('[data-farm-quote-food]').get_attribute('data-farm-quote-food'))}
   assert p.locator('[data-farm-session-battles]').get_attribute('data-farm-session-battles')=='0'
   p.screenshot(path=str(OUT/'12-farm-tower-quote.png'))
   p.locator('[data-action="fgFarmOnce"]').click(timeout=30000)
   p.wait_for_function("()=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).d08Runtime.tower.used>=7",timeout=30000)
   s=p.evaluate("()=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1'))")
   assert s['world']['towerFloor']==1 and s['reports'][0]['towerFarm']['commanderIds']==[tower['heroes'][1]['id']]
   assert s['version']==4 and s['fame']==tower['fame']
   assert s['reports'][0]['towerFarm']['expected']==quote
   assert p.locator('[data-farm-session-battles]').get_attribute('data-farm-session-battles')=='1'
   for resource in ['gold','food']:
    assert int(p.locator('[data-farm-session-'+resource+']').get_attribute('data-farm-session-'+resource))==s['reports'][0]['loot'][resource]
   r['pfe212TowerQuote']={'expected':quote,'meters':meters,'actual':s['reports'][0]['loot'],'sessionBattles':1}
   p.screenshot(path=str(OUT/'08-tower-repeat.png'))
   p.locator('#fg-mode').select_option('repeat')
   p.locator('[data-action="fgAutoToggle"]').click(timeout=30000)
   p.clock.run_for(5000)
   p.wait_for_function("()=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).d08Runtime.tower.used>=8",timeout=30000)
   assert p.locator('[data-fg-auto-roster]').get_attribute('data-fg-auto-roster')=='1'
   p.screenshot(path=str(OUT/'09a-tower-live.png'))
   p.locator('[data-action="fgAutoToggle"]').click(timeout=30000)
   p.screenshot(path=str(OUT/'09-tower-auto.png'))
   s=p.evaluate("()=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1'))")
   count=s['d08Runtime']['tower']['used']-tower['d08Runtime']['tower']['used']
   assert int(p.locator('[data-farm-session-battles]').get_attribute('data-farm-session-battles'))==count
   recent=[x for x in s['reports'] if x.get('type')=='duel' and x.get('mode')=='tower'][:count]
   assert len(recent)==count
   session={k:int(p.locator('[data-farm-session-'+k+']').get_attribute('data-farm-session-'+k)) for k in ['gold','food']}
   assert session=={k:sum(x.get('loot',{}).get(k,0) for x in recent) for k in ['gold','food']}
   r['pfe212Session']={'battles':count,'delivered':session}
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
   # PFE212: use the exact UI data model. Filtering must never issue a march or spend G01.
   before=p.evaluate("()=>{const s=JSON.parse(localStorage.getItem('dacky-mobile-save-v1'));return {seq:s.combatSequence,armies:Object.keys(s.d08Runtime.g03.active)}}")
   budget=p.locator('[data-farm-g01-budget]').get_attribute('data-farm-g01-budget')
   p.locator('[data-action="mountainSuggest"]').click()
   p.locator('[data-action="mountainFilter"][data-farm-filter="loot"]').click()
   assert p.locator('.farm-floor-grid[data-farm-filter-mode="loot"]').count()==1
   assert p.locator('.farm-floor-grid .farm-floor-card:not([data-farm-loot="true"]),.farm-floor-grid .farm-floor-card:not([data-farm-ready="true"])').count()==0
   p.screenshot(path=str(OUT/'13-mountain-loot-filter.png'))
   p.locator('[data-action="mountainFilter"][data-farm-filter="repeat"]').click()
   assert p.locator('.farm-floor-grid[data-farm-filter-mode="repeat"]').count()==1
   p.locator('[data-action="mountainFilter"][data-ready="true"]').click()
   assert p.locator('.farm-floor-grid[data-farm-filter-mode="ready"] .farm-floor-card:not([data-farm-ready="true"])').count()==0
   assert p.locator('[data-farm-g01-budget]').get_attribute('data-farm-g01-budget')==budget
   after=p.evaluate("()=>{const s=JSON.parse(localStorage.getItem('dacky-mobile-save-v1'));return {seq:s.combatSequence,armies:Object.keys(s.d08Runtime.g03.active)}}")
   assert after==before
   r['pfe212MountainFilters']={'budget':budget,'ready':p.locator('.farm-floor-grid .farm-floor-card').count(),'noDispatch':True}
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
  # AMD-R2: actual opt-in mountain scheduler, exact debit and stop/reload behavior.
  if not mountain_only:p.close()
  mountain=json.loads((OUT/'amd-mountain-fixture.json').read_text())
  p=browser.new_page(viewport={'width':1280,'height':720},service_workers='block')
  p.on('pageerror',lambda e:r['errors'].append(str(e)))
  p.clock.install(time=datetime.fromtimestamp(mountain['state']['lastTickAt']/1000,tz=timezone.utc))
  p.add_init_script("if(!localStorage.getItem('dacky-mobile-save-v1'))localStorage.setItem('dacky-mobile-save-v1',"+json.dumps(json.dumps(mountain['state'],ensure_ascii=False))+");")
  p.goto(Path('dist/offline.html').resolve().as_uri()+'#pve',wait_until='domcontentloaded',timeout=90000)
  p.locator('#primary-nav [data-view="pve"]').click(timeout=60000)
  p.locator('[data-action="mountainOpen"]').click(timeout=30000)
  p.locator('#elfland-source-select').select_option(str(mountain['sourceId']))
  p.locator('[data-amd-panel]>summary').click()
  p.locator('[data-amd-hero][value="'+mountain['heroId']+'"]').check()
  p.locator('#amd-food').fill('0')
  p.locator('#amd-hp').fill('0')
  p.locator('#amd-mp').fill('0')
  p.locator('[data-action="mountainFilter"][data-farm-filter="all"]').click()
  assert p.locator('[data-amd-panel]').get_attribute('open') is not None
  assert p.locator('[data-amd-hero][value="'+mountain['heroId']+'"]').is_checked()
  assert p.locator('#amd-food').input_value()=='0' and p.locator('#amd-hp').input_value()=='0' and p.locator('#amd-mp').input_value()=='0'
  p.screenshot(path=str(OUT/'14a-amd-mountain-config.png'))
  p.locator('[data-action="amdMountainToggle"]').click(timeout=30000)
  p.clock.run_for(4000)
  p.wait_for_function("()=>{const s=JSON.parse(localStorage.getItem('dacky-mobile-save-v1'));return s.d08Runtime.amdR2.ordinary>=1}",timeout=30000)
  p.locator('[data-amd-session-starts="1"]').wait_for(timeout=30000)
  live=p.evaluate("()=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1'))")
  army_id=next(iter(live['d08Runtime']['g03']['active']))
  assert p.locator('[data-amd-dashboard]').get_attribute('data-amd-running')=='true'
  assert p.locator('[data-amd-order-count]').get_attribute('data-amd-order-count')=='1'
  assert p.locator('[data-amd-order="'+army_id+'"]').count()==1
  assert p.locator('[data-amd-dashboard] [data-farm-hero="'+mountain['heroId']+'"] meter').count()==2
  p.screenshot(path=str(OUT/'14b-amd-mountain-live.png'))
  p.locator('#amd-global-stop').click()
  assert p.locator('[data-amd-dashboard]').get_attribute('data-amd-running')=='false'
  assert p.locator('[data-amd-order="'+army_id+'"]').count()==1
  saved=p.evaluate("()=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1'))")
  assert saved['version']==4 and saved['d08Runtime']['amdR2']['ordinary']==1
  assert saved['d08Runtime']['amdR2']['config']['mountain']['ids']==[mountain['heroId']]
  p.screenshot(path=str(OUT/'14-amd-mountain-actual.png'))
  p.reload(wait_until='domcontentloaded',timeout=90000)
  p.locator('#primary-nav [data-view="pve"]').click(timeout=60000)
  p.locator('[data-action="mountainOpen"]').click(timeout=30000)
  assert p.locator('[data-amd-status]').get_attribute('data-running')=='false'
  assert p.locator('#amd-global-stop').count()==0
  assert p.locator('[data-amd-dashboard]').get_attribute('data-amd-running')=='false'
  assert p.locator('[data-amd-order="'+army_id+'"]').count()==1
  assert p.locator('[data-amd-session-starts]').get_attribute('data-amd-session-starts')=='0'
  p.screenshot(path=str(OUT/'14c-amd-mountain-reload.png'))
  r['amdR2Mountain']={'ordinaryUsed':saved['d08Runtime']['amdR2']['ordinary'],'savedConfig':True,'stoppedAfterReload':True,'liveOrder':army_id,'dashboardVerified':True,'orderSurvivedStopReload':True}
  # AMD-R2 advanced real browser: opt-in only, two G03 parties, exact 4408 debit.
  p.close()
  parallel=json.loads((OUT/'amd-parallel-fixture.json').read_text())
  p=browser.new_page(viewport={'width':1280,'height':720},service_workers='block')
  p.on('pageerror',lambda e:r['errors'].append(str(e)))
  p.clock.install(time=datetime.fromtimestamp(parallel['state']['lastTickAt']/1000,tz=timezone.utc))
  p.add_init_script("if(!localStorage.getItem('dacky-mobile-save-v1'))localStorage.setItem('dacky-mobile-save-v1',"+json.dumps(json.dumps(parallel['state'],ensure_ascii=False))+");")
  p.goto(Path('dist/offline.html').resolve().as_uri()+'#pve',wait_until='domcontentloaded',timeout=90000)
  p.locator('#primary-nav [data-view="pve"]').click(timeout=60000)
  p.locator('[data-action="mountainOpen"]').click(timeout=30000)
  p.locator('#elfland-source-select').select_option(str(parallel['sourceId']))
  p.locator('[data-amd-panel]>summary').click()
  for hero in parallel['heroIds']:
   p.locator('[data-amd-hero][value="'+hero+'"]').check()
  p.locator('#amd-team-size').select_option('1')
  p.locator('#amd-mode').select_option('repeat')
  for key in ['food','hp','mp']:
   p.locator('#amd-'+key).fill('0')
  p.locator('#amd-resets').select_option('0')
  g01_before=p.locator('[data-farm-g01-budget]').get_attribute('data-farm-g01-budget')
  p.locator('[data-action="amdMountainToggle"]').click(timeout=30000)
  p.clock.run_for(4000)
  p.wait_for_function("()=>document.querySelector('[data-amd-status]')?.dataset.running==='false'",timeout=30000)
  read=lambda:p.evaluate("()=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1'))")
  off=read()
  assert off['d08Runtime']['amdR2']['ordinary']==12 and not off['d08Runtime']['amdR2']['grants']
  assert not off['d08Runtime']['g03']['active'] and off['items'].count(parallel['keyId'])==2
  # Legal reset once, and deliberately disallow food expenditure with 100% reserve.
  p.locator('#amd-resets').select_option('1')
  p.locator('#amd-food').fill('100')
  p.locator('[data-action="amdMountainToggle"]').click(timeout=30000)
  p.clock.run_for(7000)
  p.wait_for_function("()=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).d08Runtime.amdR2.grants.length===1",timeout=30000)
  blocked=read()
  assert blocked['items'].count(parallel['keyId'])==1
  assert blocked['d08Runtime']['amdR2']['grants'][0]['remaining']==4
  assert not blocked['d08Runtime']['g03']['active']
  assert 'lương' in p.locator('[data-amd-status]').inner_text().lower()
  p.screenshot(path=str(OUT/'15a-amd-food-guard.png'))
  p.locator('#amd-global-stop').click()
  p.locator('#amd-food').fill('0')
  p.locator('[data-action="amdMountainToggle"]').click(timeout=30000)
  for i in range(4):
   p.clock.run_for(4000)
   if len(read()['d08Runtime']['g03']['active'])==2:break
  p.wait_for_function("()=>Object.keys(JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).d08Runtime.g03.active).length===2",timeout=30000)
  p.locator('[data-amd-session-starts="2"]').wait_for(timeout=30000)
  live=read();active=list(live['d08Runtime']['g03']['active'].values());budget=live['d08Runtime']['amdR2']
  assert live['version']==4 and budget['ordinary']==12 and len(budget['grants'])==1 and budget['grants'][0]['remaining']==2
  assert live['items'].count(parallel['keyId'])==1
  assert {q['commanderIds'][0] for q in active}==set(parallel['heroIds']) and all(len(q['commanderIds'])==1 for q in active)
  assert len({q['nodeId'] for q in active})==2 and all(q['nodeId'] in parallel['eligible'] for q in active)
  assert all(q['amdFarm']['grant']==1 and q['troops'][parallel['unit']]==1 for q in active)
  assert p.locator('[data-amd-order-count]').get_attribute('data-amd-order-count')=='2'
  assert p.locator('[data-farm-g01-budget]').get_attribute('data-farm-g01-budget')==g01_before
  assert all(next(h for h in live['heroes'] if h['id']==id)['militaryEnergy']==240 for id in parallel['heroIds'])
  p.screenshot(path=str(OUT/'15b-amd-parallel-live.png'))
  p.clock.run_for(4000)
  assert read()['items'].count(parallel['keyId'])==1 and len(read()['d08Runtime']['g03']['active'])==2
  # Advance actual browser clock to the first battle, not an injected result.
  first=min(active,key=lambda q:q['finishAt'])
  p.clock.fast_forward(max(1000,int(first['finishAt']-p.evaluate("Date.now()"))+2000))
  p.wait_for_function("id=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).reports.some(r=>r.combatBattleId===id)",arg=first['battleId'],timeout=30000)
  settled=read();battle=next(x for x in settled['reports'] if x.get('combatBattleId')==first['battleId'])
  dead=sum(battle.get('dead',{}).values());wounded=sum(battle.get('wounded',{}).values());sent=sum(first['troops'].values())
  guarded=(not battle['victory']) or (dead+wounded)/max(1,sent)>.15 or dead/2>=.05
  if guarded:
   p.wait_for_function("()=>document.querySelector('[data-amd-dashboard]')?.dataset.amdRunning==='false'",timeout=30000)
  p.screenshot(path=str(OUT/'15c-amd-parallel-settlement.png'))
  if p.locator('#amd-global-stop').count():p.locator('#amd-global-stop').click()
  p.reload(wait_until='domcontentloaded',timeout=90000)
  p.locator('#primary-nav [data-view="pve"]').click(timeout=60000)
  p.locator('[data-action="mountainOpen"]').click(timeout=30000)
  assert p.locator('[data-amd-dashboard]').get_attribute('data-amd-running')=='false'
  after=read()
  assert after['version']==4 and after['d08Runtime']['amdR2']['ordinary']==12 and after['items'].count(parallel['keyId'])==1
  assert sum(1 for x in after['reports'] if x.get('combatBattleId')==first['battleId'])==1
  if not mountain_only:
   # Newly settled army report must be directly accessible without hunting through menus.
   notice=p.locator('#battle-notice')
   notice.locator('[data-action="battleNoticeReport"]').wait_for(timeout=30000)
   report_id=notice.locator('[data-action="battleNoticeReport"]').get_attribute('data-report')
   assert any(str(x.get('id'))==report_id and x.get('type')=='army' for x in after['reports'])
   p.screenshot(path=str(OUT/'16c-real-battle-notice.png'))
   p.locator('#primary-nav [data-view="reports"]').click(timeout=30000)
   search=p.locator('.native-r3-report-tools input[type="search"]')
   search.fill('QA-filter-no-matching-report-923')
   assert not p.locator('[data-p10-report-id="'+report_id+'"]').is_visible()
   notice.locator('[data-action="battleNoticeReport"]').click(timeout=30000)
   card=p.locator('[data-p10-report-id="'+report_id+'"]')
   card.wait_for(state='visible',timeout=30000)
   assert p.locator('[data-p10-report-choice="'+report_id+'"]').get_attribute('aria-pressed')=='true'
   assert p.locator('.native-r3-report-tools input[type="search"]').input_value()==''
   p.screenshot(path=str(OUT/'17c-report-exact-filter-reset.png'))
   replay=card.locator('[data-action="battleReplay"]')
   if replay.count():
    replay.click();p.locator('.replay-theater').wait_for(state='visible',timeout=30000)
    p.keyboard.press('Escape');assert not p.locator('.replay-theater').count()
   p.locator('#primary-nav [data-view="settings"]').click(timeout=30000)
   old_key='dacky-battle-notice-v2:'+str(after['profile']['createdAt'])
   old_seen=p.evaluate("key=>localStorage.getItem(key)",old_key)
   assert old_seen and any(json.loads(v)[0]==report_id for v in json.loads(old_seen))
   p.locator('#rename-city').fill('QA renamed notice')
   p.locator('[data-action="rename"]').click()
   p.wait_for_function("()=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).profile.name==='QA renamed notice'",timeout=30000)
   assert p.evaluate("key=>localStorage.getItem(key)",old_key)==old_seen
   assert notice.locator('[data-action="battleNoticeReport"][data-report="'+report_id+'"]').count()==0
   r['battleNotice']={'reportId':report_id,'realReport':True,'directNavigation':True,'filterReset':True,'stableAfterRename':True}
  r['amdR2Parallel']={'parties':[q['commanderIds'] for q in active],'nodes':[q['nodeId'] for q in active],'ordinaryUsed':12,'resetItemsConsumed':1,'resetRemainingAtDispatch':2,'optOutNoSpend':True,'foodGuardNoDispatch':True,'g01UnchangedAtDispatch':True,'realBattle':{'victory':battle['victory'],'dead':dead,'wounded':wounded,'sent':sent},'lossGuardTriggered':guarded,'reloadStopped':True}
  assert not r['errors'],r
  r.update(status='PASS')
  browser.close()
except Exception as e:
 r['errors'].append(str(e));r['trace']=traceback.format_exc()
finally:
 (OUT/'chromium.json').write_text(json.dumps(r,ensure_ascii=False,indent=2))
 print('WORLD COMMAND '+json.dumps(r,ensure_ascii=False))
if r['status']!='PASS':raise SystemExit(1)
