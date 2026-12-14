"""HERO01 real offline workspace review. Reuse full-options fixture, not earned progression.
All clicks go through the current HTML, no synthetic states or changed gameplay."""
import json, os, traceback
from pathlib import Path
from playwright.sync_api import sync_playwright
OUT=Path('qa/hero01-evidence');OUT.mkdir(parents=True,exist_ok=True)
RAW=Path('qa/perf-evidence/full-options.json')
URL=Path('dist/offline.html').resolve().as_uri()
r={'head':os.environ.get('GITHUB_SHA'),'status':'FAIL','errors':[],'views':{},'growth':[]}
def need(ok,msg):
 if not ok:raise AssertionError(msg)
def click(p,selector):
 b=p.locator(selector).first;b.wait_for(state='visible',timeout=15000);b.scroll_into_view_if_needed(timeout=10000)
 hit=b.evaluate("""el=>{const r=el.getBoundingClientRect(),h=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return {ok:!!h&&(h===el||el.contains(h))&&!el.disabled,w:r.width,h:r.height};}""")
 need(hit['ok'],'Blocked real click '+selector+': '+str(hit));b.click(timeout=10000)
def snap(p,name):p.screenshot(path=str(OUT/(name+'.png')),timeout=20000,animations='allow')
def prepared_page(browser,fixture,tag):
 # Separate storage partition: no stale IndexedDB checkpoint or unload overwrite.
 ctx=browser.new_context(viewport={'width':1280,'height':720},service_workers='block',record_video_dir=str(OUT/'raw'),record_video_size={'width':1280,'height':720})
 page=ctx.new_page();page.on('pageerror',lambda e:r['errors'].append(str(e)))
 page.add_init_script("""(()=>{if(localStorage.getItem('dacky-mobile-save-v1'))return;const s="""+json.dumps(fixture,ensure_ascii=False)+""",delta=Date.now()-s.lastTickAt;function shift(v){if(Array.isArray(v))return v.map(shift);if(v&&typeof v==='object'){for(const k of Object.keys(v))v[k]=shift(v[k]);return v;}return typeof v==='number'&&v>1e12&&v<3e12?v+delta:v;}shift(s);localStorage.setItem('dacky-mobile-save-v1',JSON.stringify(s));})()""")
 return ctx,page
def check_tip(page,loc,name,expect_gear=True):
 loc.hover(timeout=15000)
 tip=page.locator('#native-tooltip');tip.wait_for(state='visible',timeout=10000)
 info=tip.evaluate("""el=>{const b=el.getBoundingClientRect();return {inside:b.left>=0&&b.top>=0&&b.right<=innerWidth+1&&b.bottom<=innerHeight+1,gear:el.classList.contains('gear-tooltip'),scope:el.dataset.tipScope,pointer:getComputedStyle(el).pointerEvents,name:el.querySelector('.gear-tip-name')?.textContent||el.textContent,stars:el.dataset.itemStars||null,icon:!!el.querySelector('.gear-tip-icon')}}""")
 need(info['inside'] and info['scope']=='hero' and info['pointer']=='none' and info['gear']==expect_gear and bool(info['name']),'Invalid hero tooltip '+str(info))
 if expect_gear:need(info['icon'],'Missing actual item icon')
 snap(page,name);return info
def first_view(p,selector,clip):
 return p.evaluate("""({selector,clip})=>{const c=document.querySelector(clip),b=c.getBoundingClientRect(),els=[...c.querySelectorAll(selector)],rows=els.map(el=>{const r=el.getBoundingClientRect(),h=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return {inside:r.width>0&&r.height>0&&r.top>=b.top-1&&r.bottom<=b.bottom+1&&r.left>=b.left-1&&r.right<=b.right+1,hit:!!h&&(h===el||el.contains(h)),disabled:!!el.disabled}});return {total:rows.length,visible:rows.filter(v=>v.inside).length,hits:rows.filter(v=>v.inside&&(v.hit||v.disabled)).length,rows};}""",{'selector':selector,'clip':clip})
try:
 with sync_playwright() as pw:
  browser=pw.chromium.launch(executable_path='/usr/bin/google-chrome',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
  ctx=browser.new_context(viewport={'width':1280,'height':720},service_workers='block',record_video_dir=str(OUT/'raw'),record_video_size={'width':1280,'height':720})
  p=ctx.new_page();video=p.video;p.on('pageerror',lambda e:r['errors'].append(str(e)))
  fixture=json.loads(RAW.read_text())
  p.add_init_script("""(()=>{if(localStorage.getItem('dacky-mobile-save-v1'))return;const s="""+json.dumps(fixture,ensure_ascii=False)+""",delta=Date.now()-s.lastTickAt;function shift(v){if(Array.isArray(v))return v.map(shift);if(v&&typeof v==='object'){for(const k of Object.keys(v))v[k]=shift(v[k]);return v;}return typeof v==='number'&&v>1e12&&v<3e12?v+delta:v;}shift(s);localStorage.setItem('dacky-mobile-save-v1',JSON.stringify(s));})()""")
  try:
   p.goto(URL,wait_until='domcontentloaded',timeout=90000)
   p.locator('#primary-nav [data-view="heroes"]').wait_for(timeout=60000);click(p,'#primary-nav [data-view="heroes"]')
   p.locator('.hero01-studio .hero-dossier').wait_for(timeout=30000)
   r['groups']=p.locator('.hero01-nav-group').evaluate_all("els=>els.map(e=>({id:e.dataset.hero01Group,tabs:[...e.querySelectorAll('[data-live-hero-tab]')].map(b=>b.dataset.liveHeroTab)}))")
   need(len(r['groups'])==5 and sum(len(x['tabs']) for x in r['groups'])==9,'Navigation lost a group or original view')
   for tab in ['stats','growth','gear','artifacts','specialty','skills','matrix','formation','titles']:
    click(p,'[data-live-hero-tab="'+tab+'"]')
    p.locator('[data-live-hero-panel="'+tab+'"]:not([hidden])').wait_for(state='visible',timeout=10000)
    v=p.evaluate("""tab=>{const card=document.querySelector('.hero-dossier'),pane=card.querySelector('[data-live-hero-panel="'+tab+'"]'),info=card.querySelector('.hero-card-info'),footer=card.querySelector('.p02-hero-footer'),a=pane.getBoundingClientRect(),b=info.getBoundingClientRect(),f=footer.getBoundingClientRect(),visible=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(e).visibility!=='hidden'},hit=e=>{const r=e.getBoundingClientRect(),h=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return !!h&&(e===h||e.contains(h))};return {mode:card.dataset.hero01Mode,width:a.width,height:a.height,footerSeparate:b.bottom<=f.top+1,footerHits:[...footer.querySelectorAll('button:not(:disabled)')].every(hit),active:document.querySelectorAll('.hero01-nav [aria-pressed="true"]').length,portrait:!!card.querySelector('.p4-hero-portrait'),overviewSlots:[...card.querySelectorAll('.hero-equipment-dock [data-gear-slot]')].filter(visible).length,gearSlots:[...pane.querySelectorAll('.p02-gear-cell')].filter(visible).length,artifactSlots:pane.querySelectorAll('.v4-artifact-dock>div>article').length,overflow:pane.scrollWidth>pane.clientWidth+3};}""",tab)
    r['views'][tab]=v
    need(v['active']==1 and v['footerSeparate'] and v['footerHits'] and not v['overflow'],'Hero workspace layout: '+tab+' '+str(v))
    if tab=='stats':need(v['mode']=='overview' and v['portrait'] and v['overviewSlots']==9,'Overview gear/portrait lost')
    else:need(v['mode']=='task' and not v['portrait'] and v['width']>=750 and v['height']>=170,'Task workspace too small: '+tab+' '+str(v))
    if tab=='stats':
     art=p.locator('.hero01-portrait-art > .h01-art-stage')
     need(art.count()==1,'Missing actual elemental stage')
     r['premiumArt']=art.evaluate("""el=>{const image=el.parentElement.querySelector('img'),a=el.getBoundingClientRect(),b=image.getBoundingClientRect(),wheel=el.querySelector('.h01-wheel'),energy=el.querySelector('.h01-energy');return {element:el.dataset.h01Art,width:a.width,height:a.height,portraitWidth:b.width,portraitHeight:b.height,decoded:image.complete&&image.naturalWidth>0,pointer:getComputedStyle(el).pointerEvents,svgLayers:el.children.length,motion:[getComputedStyle(wheel).animationName,getComputedStyle(energy).animationName],decorative:el.getAttribute('aria-hidden')==='true',canvas:el.querySelectorAll('canvas').length};}""")
     a=r['premiumArt'];need(a['decoded'] and a['pointer']=='none' and a['decorative'] and a['canvas']==0 and a['width']>100 and a['height']>150 and a['portraitWidth']>100 and a['portraitHeight']>150 and a['motion'][0]=='h01-wheel-turn' and a['motion'][1].startswith('h01-'),'Art geometry/animation: '+str(a))
     p.wait_for_timeout(650);snap(p,'art-stage-motion')
     p.emulate_media(reduced_motion='reduce')
     r['artReducedMotion']=art.evaluate("el=>[...el.querySelectorAll('.h01-wheel,.h01-energy')].map(x=>getComputedStyle(x).animationName)")
     need(r['artReducedMotion']==['none','none'],'Reduced motion not respected')
     p.emulate_media(reduced_motion='no-preference')
     r['r2Roster']=first_view(p,'[data-select-hero]','.hero-roster-list')
     n=r['r2Roster'];need(n['total']==6 and n['visible']==6 and n['hits']==6,'All six roster choices must be visible without scrolling: '+str(n))
     r['uxStats']=p.locator('.h01-stat-tile').evaluate_all("els=>els.map(e=>({key:e.dataset.h01Stat,icon:!!e.querySelector('img'),value:e.querySelector('b').textContent,tip:!!e.dataset.nativeTip}))")
     need(len(r['uxStats'])==7 and all(x['icon'] and x['tip'] and x['value'] for x in r['uxStats']),'Missing actual stat visual')
     r['uxStatTip']=check_tip(p,p.locator('.h01-stat-tile').first,'ux-stat-tooltip',False)
     a=p.locator('.hero-equipment-slot[data-gear-tip]').first
     b=p.locator('.hero-equipment-slot[data-gear-tip]').nth(1)
     r['uxOverviewTips']=[check_tip(p,a,'ux-overview-item-tip'),check_tip(p,b,'ux-overview-item-tip-switch')]
     need(r['uxOverviewTips'][0]['name']!=r['uxOverviewTips'][1]['name'],'Hover did not switch item')
     p.keyboard.press('Escape');need(not p.locator('#native-tooltip').is_visible(),'Tooltip Escape not working')
     p.mouse.move(1,1)
    if tab=='gear':
     need(v['gearSlots']==9 and v['overviewSlots']==0,'Duplicated or missing normal slots')
     r['r2Loadout']=first_view(p,'.p02-gear-cell','[data-live-hero-panel="gear"]')
     n=r['r2Loadout'];need(n['total']==9 and n['visible']==9 and n['hits']==9,'All nine loadout slots must be directly visible: '+str(n))
     r['uxGearTip']=check_tip(p,p.locator('.p02-gear-cell[data-gear-tip]').first,'ux-loadout-tooltip')
     p.mouse.move(1,1);need(not p.locator('#native-tooltip').is_visible(),'Item tooltip stayed after leave')
     a=p.locator('.p02-gear-cell[data-gear-tip]').first
     a.focus();p.locator('#native-tooltip').wait_for(state='visible',timeout=10000)
     snap(p,'ux-keyboard-item-tooltip');p.keyboard.press('Escape')
     r['uxStarFont']=p.locator('.p02-gear-cell .h01-gear-state .gear-stars strong').first.evaluate("el=>parseFloat(getComputedStyle(el).fontSize)")
     need(r['uxStarFont']>=14,'Unreadable actual star count')
    if tab=='matrix':
     r['r2MatrixColor']=p.locator('[data-live-hero-panel="matrix"] .live-stat-row>b').first.evaluate('el=>getComputedStyle(el).color')
     need(r['r2MatrixColor']=='rgb(233, 213, 164)','Unreadable matrix totals: '+r['r2MatrixColor'])
    if tab=='artifacts':
     need(v['artifactSlots']==4,'Missing artifact slots')
     r['uxArtifactTip']=check_tip(p,p.locator('.v4-artifact-dock article[data-gear-tip]').first,'ux-artifact-tooltip')
     p.mouse.move(1,1)
    snap(p,'view-'+tab);p.wait_for_timeout(250)
    if tab=='growth':
     for sub in ['refinement','path','potential','cultivation']:
      click(p,'[data-p02-growth-tab="'+sub+'"]');p.locator('[data-p02-growth-panel="'+sub+'"]:not([hidden])').wait_for(state='visible',timeout=10000)
      r['growth'].append(sub)
      if sub=='refinement':
       n=first_view(p,'.r2-refine-grid [data-action="refineHero"]','[data-p02-growth-panel="refinement"]');r['r2Refinement']=n
       need(n['total']>=3 and all(x['inside'] for x in n['rows'][:3]),'First three refinement controls must be visible without scrolling: '+str(n))
      if sub=='cultivation':
       n=first_view(p,'.r2-session-grid [data-action="startCultivation"]','[data-p02-growth-panel="cultivation"]');r['r2Sessions']=n
       need(n['total']==3 and n['visible']==3,'All three durations must be visible without scrolling: '+str(n))
       r['r2AffinityColor']=p.locator('.hero-affinity>small').first.evaluate('el=>getComputedStyle(el).color')
       need(r['r2AffinityColor']=='rgb(194, 214, 205)','Unreadable affinity copy: '+r['r2AffinityColor'])
      snap(p,'growth-'+sub);p.wait_for_timeout(200)
   click(p,'[data-live-hero-tab="stats"]')
   r['artRoster']=[]
   ids=p.locator('[data-select-hero]').evaluate_all("els=>els.map(e=>e.dataset.selectHero)")
   for idx,hero_id in enumerate(ids[:6]):
    click(p,'[data-select-hero="'+hero_id+'"]')
    card=p.locator('.hero-dossier[data-p02-hero="'+hero_id+'"]');card.wait_for(state='visible')
    element=card.get_attribute('data-hero01-element')
    stage=card.locator('.h01-art-stage')
    if stage.count():
     need(stage.get_attribute('data-h01-art')==element,'Element/portrait mismatch')
     motion=stage.locator('.h01-energy').evaluate('el=>getComputedStyle(el).animationName')
     if hero_id=='hero-05':
      need(element=='wind' and motion=='h01-wind-flow' and 'Phong' in card.locator('.hero-subtitle').inner_text(),'Source wind identity not localized')
     r['artRoster'].append({'id':hero_id,'element':element,'motion':motion})
     snap(p,'art-roster-'+str(idx+1));p.wait_for_timeout(350)
   if len(ids)>1:snap(p,'roster-selected')
   click(p,'[data-open-hero-support]');p.locator('.p02-recruit-card').first.wait_for(state='visible');snap(p,'recruitment')
   r['recruitCards']=p.locator('.p02-recruit-card').count()
   click(p,'.hero-support-drawer > summary');p.locator('.hero01-nav').wait_for(state='visible')
   r['save']=p.evaluate("()=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).version")
   need(r['save']==4 and not r['errors'],'Save or Chromium error')
   # Supplementary actual-catalog Mộc portrait in isolated browser storage.
   wood=json.loads(Path('qa/perf-evidence/hero01-wood.json').read_text())
   wc,wp=prepared_page(browser,wood['save'],'wood')
   wvideo=wp.video
   try:
    wp.goto(URL,wait_until='domcontentloaded',timeout=90000)
    wp.locator('#primary-nav [data-view="heroes"]').wait_for(timeout=60000)
    click(wp,'#primary-nav [data-view="heroes"]')
    need(wp.evaluate("id=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).heroes.some(h=>h.id===id)",wood['id']),'Isolated Mộc save not loaded')
    click(wp,'[data-select-hero="'+wood['id']+'"]')
    click(wp,'[data-live-hero-tab="stats"]')
    stage=wp.locator('.hero-dossier[data-p02-hero="'+wood['id']+'"] .h01-art-stage')
    stage.wait_for(state='visible',timeout=20000)
    wp.wait_for_function("()=>{const im=document.querySelector('.hero01-portrait-art>img');return im?.complete&&im.naturalWidth>0}",timeout=20000)
    r['artWood']=stage.evaluate("""el=>{const im=el.parentElement.querySelector('img');return {element:el.dataset.h01Art,motion:getComputedStyle(el.querySelector('.h01-energy')).animationName,decoded:im.complete&&im.naturalWidth>0,gradients:el.querySelectorAll('linearGradient,radialGradient').length,pointer:getComputedStyle(el).pointerEvents}}""")
    r['artWood'].update({'id':wood['id'],'name':wood['name']})
    w=r['artWood'];need(w['element']=='wood' and w['motion']=='h01-wood-sway' and w['decoded'] and w['gradients']==4 and w['pointer']=='none','Missing Mộc actual art: '+str(w))
    wp.wait_for_timeout(500);snap(wp,'art-wood');wp.wait_for_timeout(700)
   finally:
    wc.close()
    if wvideo:wvideo.save_as(str(OUT/'hero01-wood-runtime.webm'))
   # Actual successful star operation in a separate prepared save. Never simulate
   # a success animation by changing DOM or incrementing the saved star count.
   forge=json.loads(Path('qa/perf-evidence/hero01-forge.json').read_text())
   fc,fp=prepared_page(browser,forge['save'],'forge')
   fv=fp.video
   try:
    fp.goto(URL,wait_until='domcontentloaded',timeout=90000)
    fp.locator('#primary-nav [data-view="heroes"]').wait_for(timeout=60000)
    click(fp,'#primary-nav [data-view="heroes"]')
    click(fp,'[data-select-hero="'+forge['heroId']+'"]')
    click(fp,'[data-live-hero-tab="gear"]')
    for page in range(1,forge['page']+1):
     click(fp,'[data-page-key="heroGearPage"][data-page="'+str(page)+'"]')
    target=fp.locator('.native-forge-item[data-item-id="'+forge['itemId']+'"]')
    target.wait_for(state='visible',timeout=15000)
    r['uxStarBefore']=int(target.get_attribute('data-item-stars'))
    need(r['uxStarBefore']==forge['before'],'Fixture star mismatch')
    r['uxForgeTooltip']=check_tip(fp,target,'ux-forge-tooltip')
    fp.mouse.move(1,1);snap(fp,'ux-forge-before')
    click(fp,'[data-action="starUpGear"][data-item="'+forge['itemId']+'"]')
    cue=target.locator('.h01-forge-cue[data-action="starUpGear"]')
    cue.wait_for(state='visible',timeout=15000)
    r['uxStarResult']=cue.evaluate("""el=>({result:el.dataset.result,from:Number(el.dataset.from),to:Number(el.dataset.to),sparks:el.querySelectorAll('.h01-forge-burst>i').length,pointer:getComputedStyle(el).pointerEvents,motion:getComputedStyle(el.querySelector('.h01-forge-emblem')).animationName})""")
    v=r['uxStarResult'];need(v['result']=='success' and v['from']==forge['before'] and v['to']==forge['after'] and v['sparks']==8 and v['pointer']=='none' and v['motion']=='h01-forge-emblem','Invalid actual star feedback '+str(v))
    fp.wait_for_timeout(250);snap(fp,'ux-forge-star-burst')
    fp.wait_for_function("x=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).heroes.find(h=>h.id===x.heroId)?.gearEnhancements?.[x.itemId]?.stars===x.after",arg=forge,timeout=30000)
    cue.wait_for(state='detached',timeout=10000)
    need(int(target.get_attribute('data-item-stars'))==forge['after'],'Updated UI stars missing')
    r['uxStarAfter']=int(target.get_attribute('data-item-stars'))
    snap(fp,'ux-forge-after')
    r['uxForgeUpdatedTooltip']=check_tip(fp,target,'ux-forge-updated-tooltip')
    need(r['uxForgeUpdatedTooltip']['stars']==str(forge['after']),'Tooltip stale after actual upgrade')
   finally:
    fc.close()
    if fv:fv.save_as(str(OUT/'hero01-forge-runtime.webm'))
   need(not r['errors'],'Page errors in supplementary fixtures')
   r['status']='PASS'
  finally:
   ctx.close()
   if video:video.save_as(str(OUT/'hero01-runtime.webm'))
   browser.close()
except Exception as e:
 r['failure']=str(e);traceback.print_exc()
finally:
 (OUT/'receipt.json').write_text(json.dumps(r,ensure_ascii=False,indent=2));print(json.dumps(r,ensure_ascii=False))
if r['status']!='PASS':raise SystemExit(1)
