"""Actual Chromium UI and Save v4 receipt checks for owner-approved R2; fixture is disposable."""
import json,os,traceback
from pathlib import Path
from datetime import datetime,timezone
from playwright.sync_api import sync_playwright
OUT=Path('qa/hero-progression-r2-evidence')
data=json.loads((OUT/'fixture.json').read_text());hero=data['heroes'][0]['id'];at=data['lastTickAt']
scope=os.environ.get('DACKY_PLAYER_SCOPE','');scoped=scope in ('08.02','08.03','08.04')
res={'head':os.environ.get('GITHUB_SHA'),'status':'FAIL','errors':[],'checks':[],'scope':scope if scoped else 'R2 full','fixture':'Existing R2 prepared level-20 hero and materials'}
def need(x,m):
 if not x:raise AssertionError(m)
try:
 with sync_playwright() as pw:
  browser=pw.chromium.launch(executable_path='/usr/bin/google-chrome',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
  page=browser.new_page(viewport={'width':1280,'height':720},service_workers='block')
  page.on('pageerror',lambda e:res['errors'].append(str(e)))
  page.clock.install(time=datetime.fromtimestamp(at/1000,tz=timezone.utc))
  page.add_init_script("if(!localStorage.getItem('dacky-mobile-save-v1'))localStorage.setItem('dacky-mobile-save-v1',"+json.dumps(json.dumps(data,ensure_ascii=False))+");")
  page.goto((Path('dist/offline.html').resolve().as_uri() if scoped else 'http://127.0.0.1:4173/')+'#heroes',wait_until='domcontentloaded',timeout=90000)
  def save():return page.evaluate("JSON.parse(localStorage.getItem('dacky-mobile-save-v1'))")
  def click(loc):
   loc.wait_for(state='visible',timeout=30000)
   loc.evaluate("el=>el.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'})")
   p=loc.evaluate("""el=>{const r=el.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,h=document.elementFromPoint(x,y);return {x,y,ok:!el.disabled&&!!h&&(h===el||el.contains(h)),hit:h?.outerHTML.slice(0,150)};}""")
   need(p['ok'],'Obstructed or disabled '+str(p));page.mouse.click(p['x'],p['y'])
  def view(v):
   click(page.locator('#primary-nav [data-view="'+v+'"]'))
   page.wait_for_function("v=>location.hash==='#'+v",arg=v,timeout=30000)
  if scope=='08.04':
   def h():return next(x for x in save()['heroes'] if x['id']==hero)
   click(page.locator('[data-hero-workspace-entry="skills"]').first)
   card=page.locator('.h01-skill-card[data-h01-skill="Truy kích"]')
   card.wait_for(state='visible')
   points=h()['combatSkillPoints']
   page.mouse.move(2,2);page.screenshot(path=str(OUT/'08.04-skill-before.png'))
   click(card.locator('[data-h01-open-skill]'))
   dialog=page.locator('dialog[open]').last
   need(dialog.locator('.h01-skill-inspector-columns').count()==1,'Original skill inspector missing')
   page.screenshot(path=str(OUT/'08.04-skill-inspector.png'));page.keyboard.press('Escape');dialog.wait_for(state='hidden')
   need(h()['combatSkillPoints']==points,'Read-only inspector spent points')
   click(card.locator('[data-action="learnCombatSkill"]'))
   page.wait_for_function("id=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).heroes.find(h=>h.id===id)?.combatSkills?.['Truy kích']?.level===1",arg=hero)
   need(h()['combatSkillPoints']==points-15000,'Learn cost mismatch')
   click(card.locator('[data-action="upgradeCombatSkill"]'))
   page.wait_for_function("id=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).heroes.find(h=>h.id===id)?.combatSkills?.['Truy kích']?.level===2",arg=hero)
   need(h()['combatSkillPoints']==points-16800,'Upgrade cost mismatch')
   page.mouse.move(2,2);page.screenshot(path=str(OUT/'08.04-skill-upgraded.png'))
   click(page.locator('[data-h01-gallery-choice="Tử chiến"]'))
   other=page.locator('.h01-skill-card[data-h01-skill="Tử chiến"]')
   click(other.locator('[data-action="learnCombatSkill"]'))
   page.wait_for_function("id=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).heroes.find(h=>h.id===id)?.combatSkills?.['Tử chiến']?.level===1",arg=hero)
   extra=other.locator('.h01-skill-extra')
   need(extra.get_attribute('open') is None,'Secondary skill actions exposed')
   click(extra.locator('summary'))
   page.screenshot(path=str(OUT/'08.04-skill-actions.png'))
   click(extra.locator('[data-action="selectCombatSkill"]'))
   page.wait_for_function("id=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).heroes.find(h=>h.id===id)?.activeCombatSkill==='Tử chiến'",arg=hero)
   need(h()['combatSkillPoints']==points-31800 and h()['combatSkills']['Truy kích']['level']==2,'Selection changed learned skills or balance')
   res['skillReceipt']={'beforePoints':points,'afterPoints':h()['combatSkillPoints'],'learned':h()['combatSkills'],'selected':h()['activeCombatSkill']}
   click(page.locator('[data-live-hero-tab="matrix"]'))
   panel=page.locator('.h01-matrix-workspace');panel.wait_for(state='visible')
   firstId=panel.locator('.live-matrix-card[data-h01-matrix-state="ready"]').first.get_attribute('data-item-id')
   click(panel.locator('[data-h01-gallery-choice="'+firstId+'"]'))
   page.mouse.move(2,2);page.screenshot(path=str(OUT/'08.04-matrix-before.png'))
   click(panel.locator('.live-matrix-card[data-item-id="'+firstId+'"] [data-action="useMatrix"]'))
   page.wait_for_function("a=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).heroes.find(h=>h.id===a[0])?.matrices?.includes(a[1])",arg=[hero,firstId])
   secondId=panel.locator('.live-matrix-card[data-h01-matrix-state="ready"]').first.get_attribute('data-item-id')
   need(firstId!=secondId,'Second matrix missing')
   click(panel.locator('[data-h01-gallery-choice="'+secondId+'"]'))
   click(panel.locator('.live-matrix-card[data-item-id="'+secondId+'"] [data-action="useMatrix"]'))
   page.wait_for_function("a=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).heroes.find(h=>h.id===a[0])?.activeMatrix===a[1]",arg=[hero,secondId])
   need(firstId in h()['matrices'] and secondId in h()['matrices'] and firstId not in save()['items'] and secondId not in save()['items'],'Matrix ownership or consumption mismatch')
   buffs=panel.locator('.live-stat-row').inner_text()
   click(panel.locator('[data-h01-gallery-choice="'+firstId+'"]'))
   click(panel.locator('.live-matrix-card[data-item-id="'+firstId+'"] [data-action="switchMatrix"]'))
   page.wait_for_function("a=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).heroes.find(h=>h.id===a[0])?.activeMatrix===a[1]",arg=[hero,firstId])
   need(panel.locator('.live-stat-row').inner_text()==buffs,'Switch changed cumulative matrix stats')
   res['matrixReceipt']={'unlocked':h()['matrices'],'active':h()['activeMatrix'],'cumulative':buffs}
   page.mouse.move(2,2);page.screenshot(path=str(OUT/'08.04-matrix-switched.png'))
   click(page.locator('[data-hero-workspace-entry="formation"]').first)
   click(page.locator('[data-live-hero-tab="specialty"]'))
   spec=page.locator('.h01-specialty');spec.wait_for(state='visible')
   page.mouse.move(2,2);page.screenshot(path=str(OUT/'08.04-specialty-closed.png'))
   res['specialty']=spec.get_attribute('data-h01-specialty')
   if res['specialty']=='known':
    disclosure=spec.locator('.h01-specialty-disclosure')
    need(disclosure.get_attribute('open') is None and spec.locator('[data-h01-rank]').count()==5,'Specialty milestones missing or exposed')
    click(disclosure.locator('summary'))
    need(disclosure.locator('[data-h01-rank]:visible').count()==5,'Specialty milestones unreachable')
    page.screenshot(path=str(OUT/'08.04-specialty-open.png'))
   res['checks'].extend(['skill-learn-upgrade-select','matrix-use-switch','specialty-disclosure'])
  else:
   click(page.locator('[data-hero-workspace-entry="growth"]').first)
   if scope!='08.03':
    panel=page.locator('[data-r2-room="'+hero+'"]')
    panel.wait_for(state='visible',timeout=30000)
    need('Miễn phí' in panel.inner_text(),'Room must show free sessions')
    duration=panel.locator('[data-r2-duration]')
    need(duration.locator('option').count()==3 and panel.locator('[data-action="startCultivation"][data-floor="0"]:visible').count()==1,'Expected three duration choices and one start action')
    duration.select_option('6')
    need(panel.locator('[data-action="startCultivation"][data-floor="0"]').get_attribute('data-hours')=='6','Duration did not update canonical action')
    duration.select_option('2')
    start=panel.locator('[data-action="startCultivation"][data-hours="2"][data-floor="0"]')
    start.scroll_into_view_if_needed()
    res['ux172Layout']=start.evaluate("""el=>{const r=el.getBoundingClientRect(),info=el.closest('.hero-card-info').getBoundingClientRect(),footer=el.closest('.hero-dossier').querySelector('.p02-hero-footer').getBoundingClientRect(),pane=el.closest('.p02-growth-panel').getBoundingClientRect(),h=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return {infoAboveFooter:info.bottom<=footer.top+1,scrollPaneAboveFooter:pane.bottom<=footer.top+1,paneHeight:pane.height,buttonAboveFooter:r.bottom<=footer.top+1,center:!!h&&(h===el||el.contains(h))};}""")
    page.screenshot(path=str(OUT/'01-tien-canh.png'))
    need(res['ux172Layout']['infoAboveFooter'] and res['ux172Layout']['scrollPaneAboveFooter'] and res['ux172Layout']['paneHeight']>0 and res['ux172Layout']['buttonAboveFooter'] and res['ux172Layout']['center'],'Hero layout: '+str(res['ux172Layout']))
    click(start)
    page.wait_for_function("id=>!!JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).d08Runtime.heroProgressionR2.rooms[id]",arg=hero,timeout=30000)
    need(save()['heroes'][0]['level']==20,'Must not grant EXP at start')
    res['heroArtCue']=page.locator('.hero01-studio .h01-ux-event[data-h01-action="startCultivation"]').evaluate("""el=>({icon:!!el.querySelector('img.h01-raster-icon'),pointer:getComputedStyle(el).pointerEvents,animation:getComputedStyle(el).animationName,result:el.dataset.result,text:el.textContent,role:el.getAttribute('role')})""")
    v=res['heroArtCue']
    need(v['icon'] and v['pointer']=='none' and v['animation']!='none' and v['result']=='success' and '2 giờ' in v['text'] and v['role']=='status','Actual cultivation receipt not conveyed: '+str(v))
    fx=page.locator('.h01-premium-fx[data-h01-fx-action="startCultivation"][data-h01-fx-kind="breath"]')
    need(fx.count()==1 and fx.get_attribute('data-h01-fx-result')=='success','Missing true cultivation start VFX')
    page.wait_for_function("()=>document.querySelector('.h01-raster-fx[data-h01-fx-action=startCultivation]')?.dataset.decoded==='true'",timeout=2500)
    page.wait_for_timeout(350);need(int(fx.get_attribute('data-h01-fx-frame'))>0 and fx.locator('svg').count()==0,'Cultivation atlas did not play')
    res['rasterCultivation']={'frame':int(fx.get_attribute('data-h01-fx-frame')),'grid':fx.get_attribute('data-h01-fx-grid'),'decoded':True}
    page.screenshot(path=str(OUT/'pf05-cultivation-start.png'))
    page.screenshot(path=str(OUT/'02-dang-tu-luyen.png'))
    res['checks'].append('start-real-room')
    page.clock.fast_forward(2*3600000+15000)
    page.wait_for_function("id=>{const p=JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).d08Runtime.heroProgressionR2;return !p.rooms[id]&&p.last[id]?.kind==='cultivation'&&p.last[id].finished}",arg=hero,timeout=30000)
    need(save()['d08Runtime']['heroProgressionR2']['last'][hero]['xp']>0,'Missing actual EXP')
    res['checks'].append('elapsed-receipt')
    # A foreground completion may have finished and cleaned up during the clock jump.
    # Completion XP is always proven by the real saved receipt above; no synthetic replay.
  
   if scope=='08.02':
    panel=page.locator('[data-r2-room="'+hero+'"]')
    panel.locator('[data-r2-duration]').select_option('6')
    panel.locator('[data-r2-boost]').check()
    start=panel.locator('[data-action="startCultivation"][data-floor="0"]')
    need(start.get_attribute('data-hours')=='6' and start.is_enabled(),'Boosted six-hour quote unavailable')
    page.screenshot(path=str(OUT/'08.02-boost-preview.png'))
    click(start)
    page.wait_for_function("id=>!!JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).d08Runtime.heroProgressionR2.rooms[id]",arg=hero,timeout=30000)
    room=save()['d08Runtime']['heroProgressionR2']['rooms'][hero]
    need(room['finishAt']-room['startAt']==6*3600000,'Selected duration not applied')
    page.clock.fast_forward(3600000)
    click(panel.locator('[data-action="cancelCultivation"]'))
    page.wait_for_function("id=>{const p=JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).d08Runtime.heroProgressionR2;return !p.rooms[id]&&p.last[id]?.kind==='cultivation'&&!p.last[id].finished}",arg=hero,timeout=30000)
    receipt=save()['d08Runtime']['heroProgressionR2']['last'][hero]
    need(receipt['xp']>=room['rate'] and receipt['xp']<room['rate']*2,'Cancel credit must match elapsed time')
    res['cancelReceipt']=receipt
    page.screenshot(path=str(OUT/'08.02-cancel-receipt.png'))
    res['checks'].append('boosted-duration-cancel')
   else:
    click(page.locator('[data-hero-v2-sub="refinement"]'))
    refine=page.locator('[data-r2-refine="'+hero+'"]')
    refine.wait_for(state='visible')
    need(refine.locator('[data-r2-material] option').count()==5 and refine.locator('[data-r2-refine-tier]:visible').count()==1,'Five materials must remain selectable, only one visible')
    supplements=refine.locator('.h01-refine-supplements')
    need(supplements.get_attribute('open') is None,'Supplements must start collapsed')
    btn=refine.locator('[data-action="refineHero"]:enabled:visible').first
    card=btn.locator('..')
    page.mouse.move(2,2)
    page.screenshot(path=str(OUT/'08.03-refinement-closed.png'))
    if scope=='08.03':
     geo=refine.evaluate("""el=>{const a=el.querySelector('.commercial-refinement-scene').getBoundingClientRect(),b=el.querySelector('.h01-refine-composer').getBoundingClientRect(),s=el.querySelector('[data-r2-material]').getBoundingClientRect(),f=el.closest('.hero-dossier').querySelector('.p02-hero-footer').getBoundingClientRect();return {separate:a.right<=b.left+1,selectInside:s.left>=b.left-1&&s.right<=b.right+1,selectAboveFooter:s.bottom<=f.top+1}}""")
     need(all(geo.values()),'Refinement artwork overlaps controls '+str(geo))
     res['refinementGeometry']=geo
    supplements.locator('summary').click()
    probability=card.locator('.h01-ga-refine-chance')
    before=float(probability.get_attribute('value') or probability.evaluate('el=>el.value'))
    boost=refine.locator('[data-r2-success]')
    boost.select_option('4719')
    actual=float(probability.evaluate('el=>el.value'))
    need(actual==min(95,before+5),'Alchemy supplement quote did not update exact probability')
    need(card.locator('[data-h01-metric="chance"] b').inner_text()==str(int(actual))+'%','Probability label disagrees with bar')
    page.screenshot(path=str(OUT/'ga04-alchemy-quote.png'))
    if scope=='08.03':
     geo=supplements.evaluate("""el=>{const a=el.closest('[data-r2-refine]').querySelector('.commercial-refinement-scene').getBoundingClientRect(),f=el.closest('.hero-dossier').querySelector('.p02-hero-footer').getBoundingClientRect(),pane=el.closest('.p02-growth-panel').getBoundingClientRect();return [...el.querySelectorAll('select')].every(e=>{const b=e.getBoundingClientRect(),h=document.elementFromPoint(b.x+b.width/2,b.y+b.height/2);return b.left>=a.right-1&&b.bottom<=Math.min(f.top,pane.bottom)+1&&!!h&&(h===e||e.contains(h))})}""")
     need(geo,'Supplement controls overlap art or clip below pane')
     res['supplementsGeometry']=geo
    boost.select_option('')
    need(float(probability.evaluate('el=>el.value'))==before,'Removing supplement left stale quote')
    res['ga04Alchemy']={'before':before,'boosted':actual,'restored':True}
    supplements.locator('summary').click()
    btn=refine.locator('[data-action="refineHero"]:enabled:visible').first
    btn.scroll_into_view_if_needed()
    page.screenshot(path=str(OUT/'03-luyen-tien.png'))
    page.once('dialog',lambda dialog:dialog.accept())
    click(btn)
    page.wait_for_function("id=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).d08Runtime.heroProgressionR2.last[id]?.kind==='refinement'",arg=hero,timeout=30000)
    res['checks'].append('refinement-receipt')
    receipt=save()['d08Runtime']['heroProgressionR2']['last'][hero]
    fx=page.locator('.h01-premium-fx[data-h01-fx-action="refineHero"]')
    need(fx.count()==1 and fx.get_attribute('data-h01-fx-kind')==('alchemy' if receipt['success'] else 'dissipate') and fx.get_attribute('data-h01-fx-result')==('success' if receipt['success'] else 'unchanged'),'Refinement FX disagrees with real outcome')
    res['pf05Refinement']={'success':receipt['success'],'gain':receipt['gained'],'kind':fx.get_attribute('data-h01-fx-kind')}
    page.wait_for_function("()=>document.querySelector('.h01-raster-fx[data-h01-fx-action=refineHero]')?.dataset.decoded==='true'",timeout=2500)
    page.wait_for_timeout(500);need(int(fx.get_attribute('data-h01-fx-frame'))>0 and fx.locator('svg').count()==0,'Refinement atlas did not play')
    res['rasterRefinement']={'frame':int(fx.get_attribute('data-h01-fx-frame')),'grid':fx.get_attribute('data-h01-fx-grid'),'decoded':True}
    page.screenshot(path=str(OUT/'pf05-refinement-result.png'))
    if scope=='08.03':
     click(page.locator('[data-hero-v2-sub="path"]'))
     path=page.locator('.h01-growth-path')
     path.wait_for(state='visible')
     stages=path.locator('.native-growth-card')
     need(stages.count()==4 and path.locator('.h01-stage-disclosure[open]').count()==0,'Four stages must be present and closed')
     page.mouse.move(2,2)
     page.screenshot(path=str(OUT/'08.03-evolution-closed.png'))
     res['evolutionGeometry']={}
     for i,kind in enumerate(['ascendHero','deifyHero','rebirthHero','trainDivine']):
      stage=stages.nth(i)
      click(stage.locator('summary'))
      action=stage.locator('[data-action="'+kind+'"]')
      need(action.is_visible() and stage.locator('.h01-stage-hint').is_visible(),'Original evolution action and conditions unreachable '+kind)
      # The existing workspace is intentionally scrollable; test normal player scroll,
      # not a hidden/forced click. Both action and conditions must fit after scroll.
      action.scroll_into_view_if_needed()
      page.mouse.move(2,2)
      page.screenshot(path=str(OUT/('08.03-evolution-open.png' if i==0 else '08.03-evolution-'+kind+'.png')))
      geo=action.evaluate("""el=>{const b=el.getBoundingClientRect(),p=el.closest('.p02-growth-panel').getBoundingClientRect(),f=el.closest('.hero-dossier').querySelector('.p02-hero-footer').getBoundingClientRect(),h=document.elementFromPoint(b.x+b.width/2,b.y+b.height/2),c=el.closest('details').querySelector('.h01-stage-hint').getBoundingClientRect();return {inside:b.top>=p.top-1&&b.bottom<=Math.min(p.bottom,f.top)+1,uncovered:!!h&&(h===el||el.contains(h)),conditionsInside:c.top>=p.top-1&&c.bottom<=p.bottom+1}}""")
      need(all(geo.values()),'Evolution action clipped '+kind+' '+str(geo))
      res['evolutionGeometry'][kind]=geo
      click(stage.locator('summary'))
     res['checks'].append('four-evolution-stages-disclosed')
    else:
     view('city')
     click(page.locator('[data-governor-quick]'))
     gov=page.locator('#native-city-page-governor [data-governor-city="capital"]')
     gov.wait_for(state='visible',timeout=30000)
     res['tcr02GovernorSurface']=page.evaluate("""()=>{const m=document.querySelector('.city174-stage>.art07-map'),d=document.querySelector('.city175-management[open]>.city-drawer-content'),p=document.querySelector('#native-city-page-governor .governor-active-art'),r=p.getBoundingClientRect();return {mapOpacity:getComputedStyle(m).opacity,mapVisibility:getComputedStyle(m).visibility,drawerOpacity:getComputedStyle(d).opacity,portraitWidth:r.width,portraitHeight:r.height};}""")
     v=res['tcr02GovernorSurface']
     need(v['mapOpacity']=='0' and v['mapVisibility']=='hidden' and v['drawerOpacity']=='1' and v['portraitWidth']>=140 and v['portraitHeight']>=170,'Governor office must be opaque with clear portrait: '+str(v))
     page.screenshot(path=str(OUT/'04a-thanh-chu-chon.png'))
     click(gov.locator('[data-governor-appoint][data-hero="'+hero+'"]'))
     page.wait_for_function("id=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).d08Runtime.governors.capital===id",arg=hero,timeout=30000)
     gov.wait_for(state='visible')
     gov.scroll_into_view_if_needed()
     page.screenshot(path=str(OUT/'04-thanh-chu.png'))
     click(gov.locator('[data-governor-dismiss]'))
     page.wait_for_function("!JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).d08Runtime.governors.capital",timeout=30000)
     res['checks'].append('governor-assign-dismiss')
     view('world')
     # Current single commander-first composer, not the removed preselection form.
     click(page.locator('[data-action="mapLandKind"][data-kind="flat"]'))
     page.locator('[data-map-land-level]').select_option('1')
     page.locator('[data-map-land-status]').select_option('raid')
     click(page.locator('[data-action="mapFindLand"]'))
     click(page.locator('.map-side [data-action="territoryRaid"]:enabled'))
     dialog=page.locator('#wc-command-dialog')
     dialog.wait_for(timeout=30000)
     need(dialog.locator('[data-wc-field="sourceOwned"]').input_value()=='reserve','Expected reserve roster')
     candidate=dialog.locator('[data-wc-hero="'+hero+'"]')
     need(candidate.is_enabled(),'Dismissed governor should be eligible: '+str(candidate.get_attribute('title')))
     if candidate.get_attribute('aria-pressed')!='true':click(candidate)
     need(candidate.get_attribute('aria-pressed')=='true','Explicit commander selection failed')
     click(dialog.locator('[data-wc-max]'))
     dialog.locator('[data-wc-confirm]:enabled').wait_for(timeout=30000)
     need(int(dialog.locator('[data-wc-field="count"]').input_value())>0,'No valid reserve quote')
     need(dialog.locator('[data-wc-output]').get_attribute('data-error')=='false','Quote invalid')
     page.screenshot(path=str(OUT/'05-dieu-quan.png'))
     before=save()['d08Runtime']['g03']['active']
     page.keyboard.press('Escape');dialog.wait_for(state='detached',timeout=10000)
     need(save()['d08Runtime']['g03']['active']==before,'Cancel must not issue an order')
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
