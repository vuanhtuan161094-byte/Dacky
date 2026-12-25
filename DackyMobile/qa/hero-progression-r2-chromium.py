"""Actual Chromium UI and Save v4 receipt checks for owner-approved R2; fixture is disposable."""
import json,os,traceback,subprocess,time,tempfile,shutil
from pathlib import Path
from datetime import datetime,timezone
from playwright.sync_api import sync_playwright
OUT=Path('qa/hero-progression-r2-evidence')
data=json.loads((OUT/'fixture.json').read_text());hero=data['heroes'][0]['id'];at=data['lastTickAt']
scope=os.environ.get('DACKY_PLAYER_SCOPE','');scoped=scope in ('08.02','08.03','08.04','08.05','08.06','09.01','09.02','09.03','09.04','09.05','09.06','09.07','10.01','10.02','10.03','11.01')
res={'head':os.environ.get('GITHUB_SHA'),'status':'FAIL','errors':[],'checks':[],'scope':scope if scoped else 'R2 full','fixture':'Existing R2 prepared level-20 hero and materials'}
def need(x,m):
 if not x:raise AssertionError(m)
# Actions may supply an abbreviated event without head_commit. Resolve from checked-out SHA.
commit_message=subprocess.check_output(['git','log','-1','--format=%B'],text=True)
dispatch12=scope=='11.01' and '[dispatch12]' in commit_message
march13=scope=='11.01' and '[march13]' in commit_message
map_art='[map-art]' in commit_message or dispatch12 or march13
geometry=scope=='11.01' and '[world-geometry]' in commit_message
strategic=scope=='11.01'  # Strategic destination UI is now canonical, not a commit-message feature.
final_destination=scope=='11.01' and '[world-final]' in commit_message
legacy=None
if geometry:
 x0=json.loads((OUT/'11-discovery-fixture.json').read_text())
 w=data['world'];need(w.get('d06MapVersion')==1,'Expected prior map version fixture')
 excluded=set(w.get('landmarkCells',{}))|set(w.get('territory',{}))|set(w.get('territoryShrines',{}))|{'land-65-64'}|{f"land-{n['col']}-{n['row']}" for n in x0['cities']+x0['shrines']+[x0['raid'],x0['capture'],x0['cooling'],x0['owned']]}
 aux=next(k for y in range(64,69) for x in range(65,70) if (k:=f'land-{x}-{y}') not in excluded)
 legacy={'aux':aux,'shrines':dict(w['territoryShrines']),'anchors':dict(w.get('landmarkCells',{})),'owned':dict(w['territory'][x0['owned']['id']])}
 w.setdefault('landmarkCells',{})[aux]='capital'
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
  if scope=='11.01' and '[compact-ui]' in commit_message:
   # Release viewport sweep uses the same disposable account; no new game transactions.
   # Actual earned fresh journey is covered by the existing G00 runner.
   views=['city','heroes','inventory','army','world','pve','tech','library','quests','events','market','reports','settings']
   requested=os.environ.get('DACKY_VIEWPORT_VIEWS','')
   if requested:
    selected=requested.split(',')
    need(all(v in views for v in selected),'Unknown viewport scope')
    views=selected
   matrix=[]
   for width,height in [(1280,720),(1920,1080)]:
    page.set_viewport_size({'width':width,'height':height})
    for v in views:
     view(v)
     scene=page.locator('#scene')
     need(scene.is_visible(),'Missing scene '+v)
     bounds=scene.bounding_box()
     need(bounds and bounds['height']>150 and bounds['width']>300,'Collapsed scene '+v)
     nav=page.locator('#primary-nav')
     nb=nav.bounding_box()
     need(nb and nb['y']+nb['height']<=height+2,'Navigation clipped '+v)
     shotpath=OUT/('24-'+str(width)+'-'+v+'.png')
     page.mouse.move(2,2);page.screenshot(path=str(shotpath))
     matrix.append({'view':v,'width':width,'height':height,'scene':bounds})
   (OUT/'24-viewport.json').write_text(json.dumps(matrix,indent=2))
   page.set_viewport_size({'width':1280,'height':720})
   view('library')
   res['checks'].append('24-main-view-geometry-two-resolutions' if not requested else '24-selected-view-geometry-two-resolutions')
  elif scope=='11.01' and '[endgame-final]' in commit_message:
   res['fixture']='Prepared tower admission at level40, actual opt-in auto and new campaign archive. Not earned progression.'
   view('pve')
   click(page.locator('.native-deck-tab[aria-label="Phong Thần Tháp"]'))
   page.locator('[data-fg-tower]').wait_for(state='visible')
   page.locator('#fg-mode').select_option('climb')
   page.locator('#fg-hero').select_option(hero)
   before=save()
   def used(s):return s.get('d08Runtime',{}).get('tower',{}).get('used',0)
   def shot(name):
    page.mouse.move(2,2);page.screenshot(path=str(OUT/name))
   shot('17-auto-before.png')
   click(page.locator('[data-action="fgAutoToggle"]'))
   page.wait_for_function("n=>{const s=JSON.parse(localStorage.getItem('dacky-mobile-save-v1'));return (s.d08Runtime?.tower?.used||0)>n;}",arg=used(before),timeout=45000)
   after=save()
   need(used(before)<used(after)<=10,'Auto admission outside daily limit')
   need(any(r.get('type')=='duel' and r.get('mode')=='tower' for r in after['reports']),'No actual tower combat receipt')
   need(after.get('d08Runtime',{}).get('amdR2',{}).get('config',{}).get('tower',{}).get('ids')==[hero],'Auto party not explicitly saved')
   shot('17-auto-actual-receipt.png')
   stop=page.locator('#amd-global-stop')
   if stop.count() and stop.is_visible():click(stop)
   page.wait_for_function("!document.querySelector('#amd-global-stop') && document.querySelector('[data-fg-status]')?.dataset.running==='false'")
   stopped=used(save())
   page.clock.run_for(12000)
   need(used(save())==stopped,'Auto continued issuing fights after stop')
   shot('17-auto-stopped.png')
   page.reload(wait_until='domcontentloaded',timeout=90000)
   page.clock.run_for(12000)
   need(used(save())==stopped and not page.locator('#amd-global-stop').count(),'Reload silently restarted auto')
   res['checks'].extend(['tower-auto-opt-in-actual-receipt','tower-stop-no-extra-admission','tower-reload-does-not-restart'])
   res['auto']={'before':used(before),'stopped':stopped,'reload':used(save())}
   view('settings')
   click(page.locator('.native-deck-tab[aria-label="Sao lưu và chuyển thiết bị"]'))
   page.clock.pause_at(datetime.fromtimestamp((page.evaluate('Date.now()')+1000)/1000,tz=timezone.utc))
   with page.expect_download(timeout=15000) as dl:click(page.locator('[data-action="export"]'))
   current=json.loads(Path(dl.value.path()).read_text(encoding='utf-8'))['save']
   page.locator('#new-campaign-name').fill('Release QA New')
   click(page.locator('[data-action="newCampaign"]'))
   modal=page.locator('.native-modal[open]')
   modal.wait_for()
   need('sao lưu' in modal.inner_text().lower(),'Campaign archive warning missing')
   shot('23-new-campaign-confirm.png')
   click(modal.get_by_role('button',name='Giữ cơ đồ hiện tại',exact=True))
   need(save()['profile']['createdAt']==current['profile']['createdAt'],'Cancel replaced campaign')
   page.locator('#new-campaign-name').fill('Release QA New')
   click(page.locator('[data-action="newCampaign"]'))
   modal.wait_for()
   click(modal.locator('[data-dialog-confirm]'))
   deadline=time.monotonic()+30
   while time.monotonic()<deadline and save()['profile']['name']!='Release QA New':time.sleep(.1)
   need(save()['profile']['name']=='Release QA New','New campaign did not commit')
   need(save()['version']==4 and save()['profile']['createdAt']!=current['profile']['createdAt'],'Campaign identity or schema mismatch')
   view('settings')
   click(page.locator('.native-deck-tab[aria-label="Sao lưu và chuyển thiết bị"]'))
   click(page.locator('[data-action="campaignArchives"]'))
   archive=page.locator('.native-modal[open] [data-campaign-archive]').filter(has_text=current['profile']['name'])
   archive.wait_for()
   with page.expect_download(timeout=15000) as dl:click(archive)
   archived=json.loads(Path(dl.value.path()).read_text(encoding='utf-8'))['save']
   need(archived==current,'New campaign archive differs from same-clock original')
   shot('23-new-campaign-archive.png')
   res['checks'].extend(['new-campaign-cancel-preserved','new-campaign-actual-confirm','new-campaign-archive-full-equality'])
   page.clock.resume()
  elif scope=='11.01' and '[library22]' in commit_message:
   res['fixture']='Read-only catalog and history, identity audit only.'
   f=json.loads((OUT/'22-library-fixture.json').read_text())
   view('library')
   before=save()
   def shot(name):
    page.mouse.move(2,2);page.screenshot(path=str(OUT/('22-'+name+'.png')))
   def choose(cat):
    page.locator('[data-source-category]').select_option(cat)
    page.locator('.p10-source-panel[data-p10-source-category="'+cat+'"]').wait_for()
   def search(q):
    form=page.locator('form[data-form="source-search"]')
    form.locator('input').fill(q);click(form.locator('button[type="submit"]'))
   for cat,v in f['coverage'].items():
    choose(cat)
    need(page.locator('.lib22-entry').count()==min(24,v['count']),'Catalog page count '+cat)
    need(not page.locator('.lib22-entry .source-provenance').count(),'Technical disclosure in player catalog')
    visible=page.locator('.lib22-entry:visible')
    need(visible.count()==1,'No unique visible record '+cat)
    box=visible.bounding_box()
    need(box and box['width']>100 and box['height']>60,'Collapsed record '+cat)
    rail=page.locator('.p10-record-rail')
    need(rail.bounding_box()['height']>100,'Collapsed record rail '+cat)
    click(rail.locator('[data-p10-source-choice]').first)
    shot(cat)
   choose('than-tien')
   click(page.locator('[data-page-key="sourcePage"][data-page="1"]').first)
   need(page.locator('.p10-source-panel').get_attribute('data-p10-source-page')=='1','Pagination failed')
   shot('page-two')
   search(f['coverage']['than-tien']['sampleId'])
   need(page.locator('.lib22-entry[data-p10-source-id="'+f['coverage']['than-tien']['sampleId']+'"]').count()>0,'ID lookup failed')
   shot('id-search')
   search('zz-no-library-record-zz')
   need(page.locator('.lib22-entry').count()==0,'Empty search failed')
   shot('empty')
   search('')
   for cat in ['legacy-quest','legacy-city-garrison','legacy-elfland','legacy-buzhou']:
    choose(cat);need(page.locator('.lib22-entry').count()>0,'History empty '+cat)
    need(page.locator('.lib22-entry .lib22-status').first.inner_text()=='Hồ sơ lịch sử','History status')
    shot(cat)
   after=save()
   for k in ['heroes','items','technologies','levels','reports']:
    need(before.get(k)==after.get(k),'Read-only browsing changed '+k)
   res['checks'].extend(['seven-catalogs','pagination','id-search','empty-search','four-history-catalogs','no-source-provenance-in-cards','read-only-browsing'])
   if '[closure24]' in commit_message:
    # Release viewport sweep uses the same disposable account; no new game transactions.
    # Actual earned fresh journey is covered by the existing G00 runner.
    views=['city','heroes','inventory','army','world','pve','tech','library','quests','events','market','reports','settings']
    matrix=[]
    for width,height in [(1280,720),(1920,1080)]:
     page.set_viewport_size({'width':width,'height':height})
     for v in views:
      view(v)
      scene=page.locator('#scene')
      need(scene.is_visible(),'Missing scene '+v)
      bounds=scene.bounding_box()
      need(bounds and bounds['height']>150 and bounds['width']>300,'Collapsed scene '+v)
      nav=page.locator('#primary-nav')
      nb=nav.bounding_box()
      need(nb and nb['y']+nb['height']<=height+2,'Navigation clipped '+v)
      shotpath=OUT/('24-'+str(width)+'-'+v+'.png')
      page.mouse.move(2,2);page.screenshot(path=str(shotpath))
      matrix.append({'view':v,'width':width,'height':height,'scene':bounds})
    (OUT/'24-viewport.json').write_text(json.dumps(matrix,indent=2))
    page.set_viewport_size({'width':1280,'height':720})
    view('library')
    res['checks'].append('24-main-view-geometry-two-resolutions')
   if '[settings23]' in commit_message:
    view('settings')
    def stab(label):
     click(page.locator('.native-deck-tab[aria-label="'+label+'"]'))
    def sshot(name):
     page.mouse.move(2,2);page.screenshot(path=str(OUT/('23-'+name+'.png')))
    stab('Tùy chỉnh trải nghiệm')
    sshot('experience')
    def setting(k,v):
     loc=page.locator('[data-setting="'+k+'"]')
     if loc.is_checked()!=v:click(loc)
     page.locator('[data-setting="'+k+'"]').wait_for()
     need(page.locator('[data-setting="'+k+'"]').is_checked()==v,'Setting '+k)
    setting('autosave',True)
    setting('sound',False)
    need(page.locator('[data-audio-mix="music"]').is_disabled(),'Sound off mixer enabled')
    setting('sound',True)
    need(page.locator('[data-audio-mix="music"]').is_enabled(),'Sound on mixer disabled')
    mix=page.locator('[data-audio-mix="music"]')
    mix.evaluate("(el)=>{el.value='35';el.dispatchEvent(new Event('input',{bubbles:true}));}")
    need(page.evaluate("localStorage.getItem('dacky-volume-music')")=='35','Mixer not persisted')
    setting('effects',False)
    need(page.locator('body').evaluate("el=>el.classList.contains('effects-off')"),'VFX class not set')
    setting('reducedMotion',True)
    need(page.locator('body').evaluate("el=>el.classList.contains('reduce-motion')"),'Reduced motion class not set')
    click(page.locator('.st23-hud [data-hud-key="cityLabels"]'))
    need(page.locator('body').evaluate("el=>el.classList.contains('hud-hide-cityLabels')"),'HUD setting not applied')
    sshot('hud-effects')
    click(page.locator('.st23-hud [data-hud-action="reset"]'))
    need(not page.locator('body').evaluate("el=>el.classList.contains('hud-hide-cityLabels')"),'HUD reset failed')
    setting('autosave',False)
    page.wait_for_function("JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).settings.autosave===false")
    page.locator('#rename-city').fill('Thu tich QA')
    click(page.locator('[data-action="rename"]'))
    need(save()['profile']['name']!='Thu tich QA','Autosave-off rename persisted immediately')
    click(page.locator('[data-action="save"]'))
    page.wait_for_function("JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).profile.name==='Thu tich QA'")
    setting('autosave',True)
    res['checks'].extend(['settings-mixer','settings-effects-motion','settings-hud-reset','settings-manual-save'])
    stab('Sao lưu và chuyển thiết bị');sshot('backup')
    # Freeze the game clock before the live export and the archive. The previous
    # comparison used a stale localStorage checkpoint while native HP/MP recovered.
    # Preserve exact equality of the entire actual live Save v4; no field exclusions.
    page.clock.pause_at(datetime.fromtimestamp((page.evaluate('Date.now()')+1000)/1000,tz=timezone.utc))
    frozen=page.evaluate('Date.now()')
    with page.expect_download(timeout=15000) as export_dl:click(page.locator('[data-action="export"]'))
    exported=json.loads(Path(export_dl.value.path()).read_text(encoding='utf-8'))
    current=exported['save']
    need(current['version']==4 and current['profile']['name']=='Thu tich QA','Live pre-import export wrong identity')
    restored=json.loads(json.dumps(current))
    restored['profile']['name']='Kho phuc hoi QA'
    envelope={'format':'dacky-mobile-save','version':1,'save':restored}
    page.locator('#import-file').set_input_files({'name':'restore.json','mimeType':'application/json','buffer':json.dumps(envelope).encode()})
    modal=page.locator('.native-modal[open]')
    modal.wait_for()
    need('sao lưu' in modal.inner_text().lower(),'Archive warning missing')
    sshot('import-confirmation')
    click(modal.get_by_role('button',name='Đóng',exact=True))
    need(save()['profile']['name']=='Thu tich QA','Cancel replaced current campaign')
    page.locator('#import-file').set_input_files({'name':'restore.json','mimeType':'application/json','buffer':json.dumps(envelope).encode()})
    modal.wait_for()
    click(modal.locator('[data-dialog-confirm]'))
    # Native IndexedDB resolves while virtual game time is paused. Poll on host
    # time rather than a frozen requestAnimationFrame.
    deadline=time.monotonic()+30
    while time.monotonic()<deadline and save()['profile']['name']!='Kho phuc hoi QA':time.sleep(.1)
    need(save()['profile']['name']=='Kho phuc hoi QA','Import did not commit')
    need(page.evaluate('Date.now()')==frozen,'Game clock changed during snapshot comparison')
    view('settings');stab('Sao lưu và chuyển thiết bị')
    click(page.locator('[data-action="campaignArchives"]'))
    archive=page.locator('.native-modal[open] [data-campaign-archive]').filter(has_text='Thu tich QA')
    archive.wait_for()
    sshot('import-archive')
    with page.expect_download(timeout=15000) as dl:click(archive)
    archived=json.loads(Path(dl.value.path()).read_text(encoding='utf-8'))
    need(archived['save']['version']==4 and archived['save']['profile']['name']=='Thu tich QA','Old Save not archived')
    different=[k for k in sorted(set(archived['save'])|set(current)) if archived['save'].get(k)!=current.get(k)]
    (OUT/'23-archive-integrity.json').write_text(json.dumps({'sameClock':page.evaluate('Date.now()')==frozen,'fullPayloadEqual':not different,'differentTopLevelKeys':different,'beforeProfile':current['profile']['name'],'archiveProfile':archived['save']['profile']['name'],'saveVersion':archived['save']['version']},ensure_ascii=False,indent=2))
    need(archived['save']==current,'Archive differs from same-clock live export: '+str(different))
    click(page.locator('.native-modal[open]').get_by_role('button',name='Đóng',exact=True))
    page.clock.resume()
    page.reload(wait_until='domcontentloaded',timeout=90000)
    need(save()['profile']['name']=='Kho phuc hoi QA' and save()['version']==4,'Reload imported save')
    res['checks'].extend(['import-cancel-preserves-current','import-archives-current-save','archive-full-payload-equal-same-clock','import-reload-v4'])
  elif scope=='11.01' and '[event20]' in commit_message:
   res['fixture']='Prepared progression: actual daily reward, earned title, collection and weekly claims; no fresh journey.'
   f=json.loads((OUT/'20-event-fixture.json').read_text())
   view('events')
   def tab(name):
    click(page.locator('[data-event-tab="'+name+'"]'))
   def choose(name):
    click(page.locator('.p09-event-choice').filter(has_text=name).first)
    return page.locator('.p09-event-detail > .p2-event-card:not([hidden])')
   def shot(name):
    page.mouse.move(2,2);page.screenshot(path=str(OUT/('20-'+name+'.png')))
   shot('activities')
   tab('offers')
   need(not page.locator('.p09-event-choice').filter(has_text='Black Friday').count(),'Retired offer exposed')
   need(not page.locator('.p09-event-choice').filter(has_text='Sale 11.11').count(),'Retired offer exposed')
   card=choose('Quà Tặng Mỗi Ngày')
   claim=card.locator('[data-action="claimLiveEvent"][data-event="qua_moi_ngay"]')
   shot('daily-ready')
   before=save()
   click(claim)
   page.wait_for_function("r=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).gameplay.liveEvents.receipts.includes(r)",arg=f['receipt'])
   after=save()
   need(after['resources']['gold']>=before['resources']['gold']+300,'Daily reward not credited')
   need(claim.is_disabled(),'Daily repeat enabled')
   shot('daily-claimed')
   tab('honors')
   card=choose('Danh hiệu & thành tựu')
   click(card.locator('[data-action="claimTitle"][data-title="builder"]'))
   page.wait_for_function("JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).gameplay.r4.titleClaims.includes('builder')")
   shot('title-claimed')
   card=choose('Nhiệm vụ tuần & tháng')
   click(card.locator('[data-action="claimWeekly"][data-mission="battle"]'))
   page.wait_for_function("JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).gameplay.r4.weeklyClaims.includes('battle')")
   shot('weekly-claimed')
   tab('collection')
   card=choose('Sưu tập vĩnh viễn')
   click(card.locator('[data-action="claimCollection"][data-collection="artifacts"][data-milestone="3"]'))
   page.wait_for_function("JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).gameplay.liveProduct.collectionClaims.includes('artifacts:3')")
   shot('collection-claimed')
   tab('ranking');shot('personal-milestones')
   tab('war');shot('npc-war')
   before=save()
   page.reload(wait_until='domcontentloaded',timeout=90000)
   after=save()
   for section,key in [('liveEvents','receipts'),('r4','titleClaims'),('r4','weeklyClaims'),('liveProduct','collectionClaims')]:
    need(after['gameplay'][section][key]==before['gameplay'][section][key],'Reload changed '+key)
   res['checks'].extend(['event-tabs','retired-offers-hidden','actual-daily-claim','actual-title-claim','actual-weekly-claim','actual-collection-claim','reload-receipts'])
  elif scope=='11.01' and '[market19]' in commit_message:
   res['fixture']='Existing market quotes; prepared stock; actual trade, invalid amount and reload. Prior item transaction receipts inherited.'
   f=json.loads((OUT/'19-market-fixture.json').read_text())
   view('market')
   def shot(name):
    page.mouse.move(2,2);page.screenshot(path=str(OUT/('19-'+name+'.png')))
   form=page.locator('form[data-form="trade"]')
   need(form.locator('[data-trade-received]').get_attribute('data-amount')==str(f['received']),'Quote mismatch')
   shot('resource-ready')
   form.locator('#trade-amount').fill('100001')
   need(form.locator('button[type="submit"]').is_disabled(),'Overlimit trade allowed')
   shot('resource-invalid')
   form.locator('#trade-amount').fill('100')
   before=save()
   click(form.locator('button[type="submit"]'))
   page.wait_for_function("n=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).stats.tradeCount===n",arg=before['stats']['tradeCount']+1,timeout=30000)
   after=save()
   need(abs(before['resources']['food']-after['resources']['food']-100)<=2,'Trade debit mismatch')
   need(abs(after['resources']['timber']-before['resources']['timber']-f['received'])<=2,'Trade credit mismatch')
   need(after['d08Runtime']['trade']['used']==100,'Trade quota mismatch')
   shot('resource-settled')
   page.reload(wait_until='domcontentloaded',timeout=90000)
   need(save()['stats']['tradeCount']==after['stats']['tradeCount'],'Reload duplicated trade')
   for tab,name in [('Thương Thành','xu'),('Đổi vật phẩm','voucher'),('Thương hội pháp bảo','artifact'),('Hợp ngọc','gem')]:
    click(page.get_by_role('tab',name=tab,exact=False).first)
    shot(name)
   res['checks'].extend(['quote-parity','invalid-amount-rejected','actual-trade-debit-credit','daily-quota','reload-no-duplicate','market-catalog-navigation'])
  elif scope=='11.01' and '[technology18]' in commit_message:
   res['fixture']='Prepared academy level 1; actual storage research and consumer, single queue and reload.'
   f=json.loads((OUT/'18-research-fixture.json').read_text())
   view('tech')
   def choose(id):
    click(page.locator('[data-research-choice="'+id+'"]'))
    return page.locator('[data-p08-tech="'+id+'"]')
   def shot(name):
    page.mouse.move(2,2);page.screenshot(path=str(OUT/('18-'+name+'.png')))
   need(page.locator('[data-research-choice]').count()==19,'Technology roster mismatch')
   card=choose(f['id'])
   need(card.locator('[data-tech18-metric]').get_attribute('data-tech18-metric')==str(f['before']),'Initial consumer display mismatch')
   shot('overview-ready')
   maxcard=choose(f['max'])
   need(maxcard.locator('[data-action="research"]').is_disabled(),'Max technology not locked')
   shot('max-level')
   locked=page.locator('[data-research-choice][data-study-status="locked"]').first
   if locked.count():
    lc=choose(locked.get_attribute('data-research-choice'))
    need(lc.locator('[data-action="research"]').is_disabled(),'Locked technology can start')
    shot('prerequisite')
   card=choose(f['id'])
   click(card.locator('[data-action="research"]'))
   page.wait_for_function("id=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).queues.research?.techId===id",arg=f['id'],timeout=30000)
   job=save()['queues']['research']
   need(job['cost']==f['cost'],'Actual research cost differs from quote')
   need(job['level']==1,'Wrong target level')
   shot('running')
   other=choose('tech-05')
   need(other.locator('[data-action="research"]').is_disabled(),'Single research queue not enforced')
   shot('queue-busy')
   page.reload(wait_until='domcontentloaded',timeout=90000)
   page.wait_for_function("id=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).queues.research?.techId===id",arg=f['id'],timeout=30000)
   choose(f['id']);shot('reload-running')
   page.clock.fast_forward(max(1000,job['finishAt']-page.evaluate('Date.now()')+2000))
   page.wait_for_function("id=>{const s=JSON.parse(localStorage.getItem('dacky-mobile-save-v1'));return s.technologies[id]===1&&!s.queues.research}",arg=f['id'],timeout=30000)
   card=choose(f['id'])
   need(card.locator('[data-tech18-metric]').get_attribute('data-tech18-metric')==str(f['after']),'Completed storage consumer mismatch')
   shot('complete')
   page.reload(wait_until='domcontentloaded',timeout=90000)
   need(save()['technologies'][f['id']]==1 and not save()['queues']['research'],'Reload duplicated research')
   res['checks'].extend(['19-technology-entries','max-level-lock','prerequisite-lock','actual-research-cost','single-queue','reload-running','actual-completion','storage-consumer-delta','reload-no-duplicate'])
  elif scope=='11.01' and '[challenge17]' in commit_message:
   res['fixture']='Existing prepared save; group17 view and selection only. Engine receipts inherited.'
   view('pve')
   def tab(label):
    click(page.locator('.native-deck-tab[aria-label="'+label+'"]'))
   def shot(name):
    page.mouse.move(2,2);page.screenshot(path=str(OUT/('17-'+name+'.png')))
   tab('Chọn thử thách')
   need(page.locator('.ch17-choice').count()==4,'Four challenge entries missing')
   shot('overview')
   click(page.locator('.ch17-choice[data-ch17-mode="mountain"] [data-action="mountainOpen"]'))
   page.locator('.farm-mountain-heading').wait_for(state='visible')
   need(page.locator('.farm-floor-card').count()>0,'No mountain floors')
   shot('mountain')
   auto=page.locator('[data-amd-panel]')
   if auto.get_attribute('open') is None:click(auto.locator(':scope > summary'))
   auto.scroll_into_view_if_needed();shot('mountain-auto')
   tab('Phong Thần Tháp')
   page.locator('[data-fg-tower]').wait_for(state='visible')
   shot('tower')
   tab('Tuyến chinh phục')
   need(page.locator('.ch17-region[data-ch17-region]').count()==5,'Five boss regions missing')
   need(page.locator('.ch17-region[data-ch17-region] .ch17-encounter').count()==25,'Boss roster missing')
   need(page.locator('.ch17-wave-strip span').count()==19,'Wave ledger missing')
   shot('buzhou')
   region=page.locator('[data-ch17-region]').first
   if region.get_attribute('open') is None:click(region.locator(':scope > summary'))
   region.scroll_into_view_if_needed();shot('boss')
   card=region.locator('.ch17-encounter').first
   click(card.locator('.ch17-enemy-details > summary'))
   card.scroll_into_view_if_needed();shot('boss-roster')
   strong=page.locator('[data-ch17-strongpoints]')
   if strong.get_attribute('open') is None:click(strong.locator(':scope > summary'))
   need(strong.locator('.ch17-encounter').count()==27,'Strongpoint registry missing')
   strong.scroll_into_view_if_needed();shot('strongpoints')
   tab('Chiến công → trang bị')
   shot('loot')
   need(not save()['d08Runtime'].get('g03',{}).get('active',{}),'Browsing launched an army')
   res['checks'].extend(['four-challenge-entries','mountain-navigation','auto-configuration','tower-workspace','25-bosses-five-regions','19-wave-rows','27-strongpoints','loot-workspace','browse-no-dispatch'])
  elif scope=='11.01' and '[logistics16]' in commit_message:
   f=json.loads((OUT/'12-dispatch-fixture.json').read_text())
   city=f['city'];unit=f['unit']
   view('city')
   drawer=page.locator('.city-management-drawer')
   if drawer.get_attribute('open') is None:click(drawer.locator('summary').first)
   click(page.locator('#native-city-tab-satellites'))
   form=page.locator('form.lg16-composer')
   form.wait_for(state='visible',timeout=30000)
   form.scroll_into_view_if_needed()
   initial=save()
   initial_city=next(c for c in initial['cities'] if c['id']==city)
   need(initial_city['army'].get(unit)==37,'Prepared city reserve mismatch: '+str(initial_city['army']))
   before=initial['d08Runtime'].get('convoys',{})
   form.locator('[name="fromCity"]').select_option(city)
   form.locator('[name="toCity"]').select_option('capital')
   form.locator('[name="troopId"]').select_option(unit)
   form.locator('[name="kind"]').select_option('troops')
   form.locator('[name="count"]').fill('5')
   click(form.locator('[data-action="quoteConvoy"]'))
   page.screenshot(path=str(OUT/'16-city-convoy-quote.png'))
   actual_max=form.locator('[name="count"]').get_attribute('max')
   need(actual_max=='37','Origin reserve mismatch: '+str({'max':actual_max,'origin':form.locator('[name="fromCity"]').input_value(),'unit':form.locator('[name="troopId"]').input_value(),'quote':form.locator('[data-p03-convoy-quote]').inner_text()}))
   need(save()['d08Runtime'].get('convoys',{})==before,'Quote unexpectedly issued a convoy')
   need(form.locator('[name="amount"]').input_value()=='5','Troop amount must equal transport unit count')
   need(form.locator('[type="submit"]').is_enabled(),'Legal city quote unavailable: '+form.locator('[data-p03-convoy-quote]').inner_text())
   page.screenshot(path=str(OUT/'16-city-convoy-quote.png'))
   form.locator('[name="count"]').fill('38')
   click(form.locator('[data-action="quoteConvoy"]'))
   need(form.locator('[type="submit"]').is_disabled(),'Invalid reserve accepted')
   page.screenshot(path=str(OUT/'16-city-convoy-rejected.png'))
   need(save()['d08Runtime'].get('convoys',{})==before,'Quote created order')
   page.locator('.lg16-stations').scroll_into_view_if_needed()
   page.screenshot(path=str(OUT/'16-city-reserve-treatment.png'))
   view('world')
   click(page.locator('[data-action="mapManageLand"]').first)
   page.locator('.lg16-land-row').first.wait_for(state='visible')
   page.screenshot(path=str(OUT/'16-owned-land-ledger.png'))
   click(page.locator('.map02-management [data-action="mapManageSociety"]'))
   page.screenshot(path=str(OUT/'16-npc-diplomacy.png'))
   res['checks'].extend(['source-city-reserve-37','legal-troop-convoy-quote','over-reserve-rejection','quote-read-only','owned-ledger','existing-diplomacy-navigation'])
   view('city')
   drawer=page.locator('.city-management-drawer')
   if drawer.get_attribute('open') is None:click(drawer.locator('summary').first)
   tab=page.locator('#native-city-tab-satellites')
   if tab.get_attribute('aria-selected')!='true':click(tab)
   form=page.locator('form.lg16-composer')
   form.locator('[name="fromCity"]').select_option(city)
   form.locator('[name="toCity"]').select_option('capital')
   form.locator('[name="troopId"]').select_option(unit)
   form.locator('[name="kind"]').select_option('troops')
   form.locator('[name="count"]').fill('5')
   click(form.locator('[data-action="quoteConvoy"]'))
   before=save()
   keys=list(before['d08Runtime'].get('convoys',{}))
   click(form.locator('[type="submit"]'))
   page.wait_for_function("keys=>Object.keys(JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).d08Runtime.convoys||{}).some(id=>!keys.includes(id))",arg=keys,timeout=30000)
   sent=save();order=next(q for k,q in sent['d08Runtime']['convoys'].items() if k not in keys)
   need(order['from']==city and order['to']=='capital' and order['kind']=='troops' and order['count']==5,'Unexpected actual transport')
   need(next(c for c in sent['cities'] if c['id']==city)['army'][unit]==32,'Source reserve debit mismatch')
   page.locator('.lg16-convoy[data-lg16-phase="MOVING"]').first.scroll_into_view_if_needed()
   page.screenshot(path=str(OUT/'16-troop-convoy-moving.png'))
   page.clock.fast_forward(max(1000,order['arriveAt']-page.evaluate('Date.now()')+2000))
   page.wait_for_function("id=>(JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).d08Runtime.convoyLog||[]).some(r=>r.id===id&&r.delivered===5)",arg=order['id'],timeout=30000)
   arrived=save()
   need(arrived['army'].get(unit,0)==before['army'].get(unit,0)+5,'Destination reserve credit mismatch')
   need(next(c for c in arrived['cities'] if c['id']==city)['army'][unit]==32,'Source reserve changed after delivery')
   page.reload(wait_until='domcontentloaded',timeout=90000)
   page.locator('.city-management-drawer').wait_for(timeout=30000)
   drawer=page.locator('.city-management-drawer')
   if drawer.get_attribute('open') is None:click(drawer.locator('summary').first)
   tab=page.locator('#native-city-tab-satellites')
   if tab.get_attribute('aria-selected')!='true':click(tab)
   log=page.locator('.lg16-workspace details.lg16-section').last
   if log.get_attribute('open') is None:click(log.locator(':scope > summary'))
   log.scroll_into_view_if_needed()
   page.screenshot(path=str(OUT/'16-troop-convoy-delivered.png'))
   need(save()['army'].get(unit,0)==arrived['army'].get(unit,0),'Reload duplicated transfer')
   res['checks'].extend(['actual-source-debit-5','actual-destination-credit-5','delivery-receipt','reload-no-duplicate'])
   res['fixture']='Existing prepared city and owned land; real troop transfer from satellite to capital. Prior resource supply receipts retained.'
  elif scope=='11.01':
   x=json.loads((OUT/'11-discovery-fixture.json').read_text())
   res['fixture']='Prepared isolated world account, 2 pre-existing territory states; actual clicks, no DOM/save mutation during play'
   res['discovery']={'registry':{'cities':len(x['cities']),'shrines':len(x['shrines']),'uniqueCityIds':len(set(a['source'] for a in x['cities'])),'uniqueShrineIds':len(set(a['source'] for a in x['shrines']))},'cases':[]}
   cases=res['discovery']['cases']
   def shot(name):
    page.mouse.move(2,2);page.screenshot(path=str(OUT/(name+'.png')))
   def act(name,root=page):
    click(root.locator('[data-action="'+name+'"]').first)
   def panel():return page.locator('.map-side')
   def tools():
    if not page.locator('[data-map-search]').is_visible():act('mapToolsToggle')
   def home():
    view('world')
    if page.locator('[data-action="worldFocusExit"]').is_visible():act('worldFocusExit')
    if page.locator('.map02-management').is_visible():act('mapManageClose')
    act('territoryHome',page.locator('.world-zoom-controls'))
   def select(kind,level='',status='all'):
    home();tools()
    click(page.locator('[data-action="mapLandKind"][data-kind="'+kind+'"]'))
    page.locator('[data-map-land-level]').select_option(level)
    page.locator('[data-map-land-status]').select_option(status)
    act('mapFindLand')
    page.wait_for_timeout(250)
   def point_target(row):
    # Use actual map canvas coordinate transform, never set UI or Save directly.
    home()
    if page.locator('[data-action="mapClose"]').is_visible():act('mapClose')
    m=page.locator('[data-world-map]');mini=m.locator('[data-map-minimap]')
    b=mini.bounding_box()
    wx=row['col']*120+(60 if row['row']%2 else 0)+60;wy=row['row']*36+36
    page.mouse.click(b['x']+b['width']*wx/61500,b['y']+b['height']*wy/18468)
    page.wait_for_timeout(250)
    pt=m.evaluate("""(el,p)=>{const r=el.getBoundingClientRect(),[cx,cy,z]=el.dataset.mapCamera.split(',').map(Number);return [r.left+r.width/2+(p[0]-cx)*z,r.top+r.height/2+(p[1]-cy)*z]}""",[wx,wy])
    page.mouse.click(*pt);page.wait_for_timeout(200)
    need(panel().locator('[data-territory-id="'+row['id']+'"]').count()==1,'Pointer did not select '+row['id'])
   def run_case(name,fn):
    try:
     fn();cases.append({'case':name,'status':'PASS'});res['checks'].append(name)
    except Exception as e:
     cases.append({'case':name,'status':'FAIL','reason':str(e)[:900]})
     try:shot(name+'-FAIL')
     except Exception:pass
     try:
      if page.locator('#wc-command-dialog').is_visible():page.keyboard.press('Escape')
      if page.locator('.map02-management').is_visible():act('mapManageClose')
     except Exception:pass
   res['fixture']='CI410 supplement: existing prepared owned-land fixture; only actual supply convoy and duplicate target action regression. Prior 14/15 discovery + four settlement receipts retained.'
   def supply():
    row=x['owned'];uid=x['unit']
    point_target(row)
    base=save();stock=base['world']['territory'][row['id']]['supplyFood'];reserve=base['army'].get(uid,0)
    act('supplyLand',panel())
    d=page.locator('#wc-command-dialog');d.wait_for(state='visible')
    d.locator('[data-wc-field="troopId"]').select_option(uid)
    d.locator('[data-wc-field="count"]').fill('10')
    d.locator('[data-wc-field="amount"]').fill('100')
    d.locator('[data-wc-confirm]:enabled').wait_for(timeout=20000)
    shot('11.06-supply-quote')
    click(d.locator('[data-wc-confirm]'))
    page.wait_for_function("id=>Object.values(JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).d08Runtime.convoys||{}).some(q=>q.supplyLandId===id&&q.status==='MOVING')",arg=row['id'],timeout=20000)
    o=next(v for v in save()['d08Runtime']['convoys'].values() if v.get('supplyLandId')==row['id'] and v['status']=='MOVING')
    need(o['amount']==100 and o['count']==10,'Supply order differs from quote')
    need(save()['army'].get(uid,0)==reserve-10,'Supply escort not debited')
    shot('11.06-supply-moving')
    page.clock.fast_forward(max(1000,o['arriveAt']-page.evaluate('Date.now()')+1000))
    page.wait_for_function("id=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).d08Runtime.convoys[id]?.delivered===100",arg=o['id'],timeout=20000)
    point_target(row);shot('11.06-supply-delivered')
    o=save()['d08Runtime']['convoys'][o['id']]
    page.clock.fast_forward(max(1000,o['returnAt']-page.evaluate('Date.now()')+1000))
    page.wait_for_function("id=>(JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).d08Runtime.convoyLog||[]).some(q=>q.id===id&&q.returned===10&&q.delivered===100)",arg=o['id'],timeout=20000)
    s=save();receipt=next(q for q in s['d08Runtime']['convoyLog'] if q['id']==o['id'] and q.get('returned')==10)
    need(receipt.get('delivered')==100 and receipt.get('remaining')==0 and receipt.get('returned')==10 and s['army'].get(uid,0)==reserve,'Supply cargo/escort settlement failed')
    need(s['world']['territory'][row['id']]['supplyFood']>stock,'Supply not credited to land')
    point_target(row);shot('11.06-supply-returned')
    page.reload(wait_until='domcontentloaded',timeout=90000)
    page.locator('#primary-nav [data-view="world"]').wait_for(state='visible')
    s=save();logs=[q for q in s['d08Runtime']['convoyLog'] if q['id']==o['id'] and q.get('returned')==10]
    need(len(logs)==1 and logs[0]['delivered']==100 and s['army'].get(uid,0)==reserve,'Supply duplicated on reload')
    res['discovery']['supplySettlement']={'id':o['id'],'delivered':100,'escortReturned':10,'stockBefore':stock,'stockAfter':s['world']['territory'][row['id']]['supplyFood'],'status':logs[0]['status']}
   # CI412/413 already proved the identical convoy transaction. A visual-only map-art push must not repeat it.
   # Scope switches use the checkout commit, not optional event payload fields.
   if map_art:
    res['discovery']['retainedSupplyEvidence']='CI412 51243513670 / CI413 51244804067; prior convoy settlement evidence, geometry migration verified separately'
   else:
    run_case('11.06-real-supply-convoy-return',supply)
   def visual_world():
    home()
    if page.locator('[data-action="mapClose"]').is_visible():act('mapClose')
    need(page.locator('.map11-strategic').get_attribute('data-map-tools')=='closed','Tools not closed by default')
    need(not page.locator('.map11-search-drawer').is_visible(),'Search drawer visible by default')
    m=page.locator('[data-world-map]')
    need(m.locator('.map11-semantic-ground').count()==1,'Missing rebuilt terrain')
    need(m.locator('.map11-quiet-grid').count()==1,'Missing cell foundation')
    if map_art:
     capital=m.locator('.map02-home');art=capital.locator('img')
     need(art.evaluate("el=>parseFloat(getComputedStyle(el).width)")>=200,'Capital raster was shrunk')
     if geometry:
      land=save()['world'];reservations=land.get('landmarkCells',{})
      need(all(k==v for k,v in reservations.items()),'Auxiliary artificial footprint survived migration')
      need(x['owned']['id'] in land.get('territory',{}) and land['territory'][x['owned']['id']]['owned'],'Existing owned cell lost')
      need(legacy is not None and legacy['aux'] not in reservations,'Seeded old reservation not released')
      need(land.get('territoryShrines',{})==legacy['shrines'],'Existing shrine IDs/coordinates changed')
      need(all(reservations.get(k)==v for k,v in legacy['anchors'].items() if k==v),'Encounter anchor lost')
      owned=land['territory'][x['owned']['id']]
      need(all(owned.get(k)==legacy['owned'].get(k) for k in ('owned','terrain','level','guardCount','garrison','ownerVersion')),'Owned land identity or garrison changed')
      res['discovery']['geometry']={'seededLegacyReservation':legacy['aux'],'auxiliaryReservations':sum(k!=v for k,v in reservations.items()),'encounterAnchors':len(reservations),'shrineRegistryExact':True,'ownedPreserved':True}
     else:
      reservations=save()['world'].get('landmarkCells',{})
      need(all(k==v for k,v in reservations.items()),'Removed artificial campus returned')
     need(capital.locator('.map02-node-foot').evaluate("el=>getComputedStyle(el).width")=='120px','Gameplay anchor hitbox changed')
     need(capital.locator('.map02-node-level').evaluate("el=>el.getBoundingClientRect().height")<25,'Landmark level badge stretched')
     need(art.evaluate("el=>Math.abs(el.getBoundingClientRect().x+el.getBoundingClientRect().width/2-el.parentElement.getBoundingClientRect().x-el.parentElement.getBoundingClientRect().width/2)")<3,'Capital visual not centered on anchor')

    shot('11-v2-home-closed')
    act('mapOverview',m)
    need(m.get_attribute('data-map-tier')=='overview','Overview not active')
    need(m.locator('.map02-strategy-layer path[stroke="#537f89"]').count()==0,'Decorative river remains')
    clusters=m.locator('.map02-strategy-layer [data-shrine-count]').evaluate_all("els=>els.reduce((n,e)=>n+Number(e.dataset.shrineCount),0)")
    need(clusters==624,'Shrine overview omitted registry')
    shot('11-v2-overview')
    if strategic:
     pins=m.locator('.map11-strategic-pin[data-kind="city"]:visible')
     need(pins.count()>=12,'Too few readable strategic city markers')
     chosen=pins.first;city_id=chosen.get_attribute('data-node');name=chosen.get_attribute('aria-label').split(' · cấp ')[0]
     need(chosen.bounding_box()['width']>=32,'City pin too small')
     click(chosen);need(m.get_attribute('data-map-tier')=='local' and name in panel().inner_text(),'City pin did not focus correct city')
     shot('11-strategic-city-click')
     home();act('mapClose') if page.locator('[data-action="mapClose"]').is_visible() else None
     act('mapOverview',m);act('mapZoomIn',page.locator('.world-zoom-controls'))
     before=m.get_attribute('data-map-camera');b=m.bounding_box();px=b['x']+b['width']*.55;py=b['y']+b['height']*.55
     page.mouse.move(px,py);page.mouse.down();page.mouse.move(px-95,py-35,steps=8);page.mouse.up();page.wait_for_timeout(250)
     need(m.get_attribute('data-map-camera')!=before,'Strategic drag did not move camera')
     shot('11-strategic-pan')
     act('mapOverview',m)
     res['discovery']['strategicNavigation']={'visibleCityPins':pins.count(),'clickedCity':city_id,'dragMoved':True}
    # One click on the minimap returns to a normal readable local camera.
    mini=m.locator('[data-map-minimap]');b=mini.bounding_box()
    page.mouse.click(b['x']+b['width']*65/512,b['y']+b['height']*64/512)
    need(m.get_attribute('data-map-tier')=='local','Minimap did not restore local view')
    act('mapZoomOut',page.locator('.world-zoom-controls'));shot('11-v2-zoom')
    tools();need(page.locator('.map11-search-drawer').is_visible(),'Search drawer not accessible')
    shot('11-v2-tools-open')
    page.locator('[data-map-filter]').select_option('Tiên sơn')
    opts=page.locator('[data-map-search] option').evaluate_all("els=>els.map(e=>e.value)")
    shrine=next(a for a in x['shrines'] if a['id'] in opts)
    need(sum(1 for a in x['shrines'] if a['id'] in opts)==624,'Unified shrine lookup incomplete')
    page.locator('[data-map-search]').select_option(shrine['id'])
    need(panel().locator('[data-action="mapShrineOpen"]').is_visible(),'Unified lookup did not reach shrine')
    shot('11-v2-shrine')
    if strategic:
     act('mapShrineOpen',panel());page.locator('.farm-mountain-heading').wait_for(state='visible',timeout=20000)
     need(page.locator('.farm-floor-grid').count()==1,'Shrine floor workspace missing')
     need(str(page.locator('#elfland-source-select').input_value())==str(shrine['source']),'Wrong shrine opened')
     need(page.locator('.map11-shrine-portrait').evaluate('el=>el.complete && el.naturalWidth>0'),'Missing source shrine raster')
     shot('11-shrine-entered');act('mountainBack');page.locator('[data-world-map]').wait_for(state='visible');tools()
    page.locator('[data-map-filter]').select_option('Danh thành')
    opts=page.locator('[data-map-search] option').evaluate_all("els=>els.map(e=>e.value)")
    city=next(a for a in x['cities'] if a['id'] in opts)
    page.locator('[data-map-search]').select_option(city['id'])
    need(city['name'] in panel().inner_text(),'Wrong city from unified lookup')
    shot('11-v2-city')
    if strategic:
     act('mapCityOpen',panel());need(panel().locator('.map11-city-hero img').evaluate('el=>el.complete && el.naturalWidth>0'),'Missing city destination art')
     shot('11-city-destination');act('mapCityBack',panel());tools()
     city_march=panel().locator('[data-action="march"]').first
     if city_march.count() and city_march.is_enabled():
      click(city_march);dialog=page.locator('#wc-command-dialog');dialog.wait_for(state='visible',timeout=20000)
      shot('11-city-command-entry')
      if final_destination:
       need(dialog.locator('[data-wc-hero][aria-pressed="true"]').count()==0,'Commander selected before player input')
       before=save();click(dialog.locator('[data-wc-hero]:enabled').first)
       dialog.locator('[data-wc-field="count"]').fill('1')
       dialog.locator('[data-wc-confirm]:enabled').wait_for(timeout=20000)
       shot('11-city-command-ready')
       res['discovery']['commandPreview']={'selectedCommander':True,'count':1,'confirmEnabled':True,'submitted':False}
      page.keyboard.press('Escape');dialog.wait_for(state='hidden')
      if final_destination:
       after=save();need(after['army']==before['army'] and after['d08Runtime']['g03']['active']==before['d08Runtime']['g03']['active'],'Cancel changed reserve or orders')
       res['discovery']['commandPreview']['cancelPreserved']=True
      res['discovery']['strategicNavigation']['cityCommandEntry']=True
     else:res['discovery']['strategicNavigation']['cityCommandEntry']='Unavailable in fixture; target inspector captured'
    # Coordinate search directly exposes the selected source cell, not a fake camera target.
    page.locator('#map11-col').fill(str(x['raid']['col']));page.locator('#map11-row').fill(str(x['raid']['row']))
    act('mapGoCoordinate')
    need(panel().locator('[data-territory-id="'+x['raid']['id']+'"]').count()==1,'Wrong coordinate target')
    need(not page.locator('.map11-search-drawer').is_visible(),'Search did not close after direct coordinate')
    shot('11-v2-coordinate')
    act('worldFocusArmy',page.locator('.world-zoom-controls'))
    gp=page.locator('[data-g03-panel]')
    need(gp.is_visible() and gp.evaluate('el=>el.open'),'Army drawer inaccessible')
    need(gp.locator('[data-action="g03Compose"]').count()==0,'Duplicate target command returned')
    shot('11-v2-army-open')
    act('worldFocusArmy',page.locator('.world-zoom-controls'))
    need(not gp.is_visible(),'Army drawer did not close')
    point_target(x['owned']);shot('11-v2-owned')
    need(panel().locator('[data-action="territoryGarrison"]').count()==1,'Owned action lost')
    if geometry:
     point_target(x['cooling'])
     need(panel().locator('.map11-recovery-info').is_visible(),'Recovery status not visible')
     mark=m.locator('[data-recovery-cell="'+x['cooling']['id']+'"] img')
     need(mark.count()==1 and mark.evaluate('el=>el.complete && el.naturalWidth>0'),'Recovery raster missing')
     shot('11-v2-recovery')
     page.reload(wait_until='domcontentloaded',timeout=90000)
     page.locator('#primary-nav [data-view="world"]').wait_for(state='visible')
     w=save()['world'];need(legacy['aux'] not in w.get('landmarkCells',{}) and w['territoryShrines']==legacy['shrines'],'Migration not persistent after reload')
     need(w['territory'][x['owned']['id']]['garrison']==legacy['owned']['garrison'],'Owned garrison not persistent')
     res['discovery']['geometry']['reloadPreserved']=True
   def dispatch_group12():
    fx=json.loads((OUT/'12-dispatch-fixture.json').read_text())
    res['fixture']='Prepared canonical four-hero, two-owned-city fixture; actual UI selection and one real dispatch, not earned progression.'
    home();tools();page.locator('[data-map-filter]').select_option('Danh thành')
    opts=page.locator('[data-map-search] option').evaluate_all("els=>els.map(e=>e.value)")
    chosen=None
    for candidate in x['cities']:
     if candidate['id']==fx['city'] or candidate['id'] not in opts:continue
     page.locator('[data-map-search]').select_option(candidate['id'])
     btn=panel().locator('[data-action="march"]').first
     if btn.count() and btn.is_enabled():chosen=candidate;break
    need(chosen is not None,'No legal city target in fixture')
    def open_command():
     act('march',panel());d=page.locator('#wc-command-dialog');d.wait_for(state='visible')
     need(d.locator('[data-wc-hero][aria-pressed="true"]').count()==0,'Commander auto-selected')
     need(d.locator('[data-wc-confirm]').is_disabled(),'Confirm enabled without commanders')
     return d
    def card(d,id):return d.locator('[data-wc-hero="'+id+'"]')
    def pick(d,id):
     need(card(d,id).is_enabled(),'Ineligible expected commander '+id+' '+str(card(d,id).get_attribute('title')))
     click(card(d,id))
    def quote(d,n):
     d.locator('[data-wc-field="count"]').fill(str(n))
     d.locator('[data-wc-confirm]:enabled').wait_for(timeout=20000)
     need(d.locator('.wc-metrics').is_visible(),'Missing real quote')
    d=open_command()
    need(d.locator('[data-wc-hero]').count()==len(save()['heroes']),'Roster omitted a commander')
    need(card(d,fx['paired']).is_disabled() and card(d,fx['alternate']).is_disabled(),'Wrong origin/source selectable')
    need(d.locator('[data-wc-hero]').evaluate_all("""els=>els.every(e=>{const r=e.getBoundingClientRect(),hl=e.querySelector('.wc-vital-hl')?.getBoundingClientRect();return hl&&hl.bottom<=r.bottom+1&&hl.top>=r.top-1})"""),'Hero card clips HL')
    shot('12.01-empty-explicit')
    d.locator('[data-wc-field="sourceOwned"]').select_option('owned')
    need(d.locator('[data-wc-hero][aria-pressed="true"]').count()==0,'Source change auto-selected')
    pick(d,fx['paired']);d.locator('[data-wc-confirm]:enabled').wait_for(timeout=20000)
    shot('12.04-paired-quote')
    d.locator('[data-wc-field="sourceOwned"]').select_option('reserve')
    need(d.locator('[data-wc-hero][aria-pressed="true"]').count()==0,'Mixed source retained selected hero')
    origin=d.locator('[data-wc-field="originCityId"]')
    origin.select_option(fx['city']);need(card(d,fx['capital'][0]).is_disabled(),'Capital hero selectable from alternate city')
    pick(d,fx['alternate']);quote(d,1)
    maximum=int(d.locator('[data-wc-field="count"]').get_attribute('max'))
    displayed=int(d.locator('[data-wc-reserve]').inner_text().replace('.',''))
    need(1<=maximum<=displayed,'Alternate reserve and command cap disagree')
    shot('12.03-alternate-origin')
    origin.select_option('capital')
    need(d.locator('[data-wc-hero][aria-pressed="true"]').count()==0,'Origin changed with stale selected commanders')
    for id in fx['capital']:pick(d,id)
    quote(d,4);need(d.locator('.wc-squad-receipt>div').count()==2,'Quote missing two commanders')
    maximum=int(d.locator('[data-wc-field="count"]').get_attribute('max'))
    displayed=int(d.locator('[data-wc-reserve]').inner_text().replace('.',''))
    need(4<=maximum<=displayed,'Capital reserve and command cap disagree')
    shot('12.05-multi-commander-quote')
    before=save();old_ids=set(before['d08Runtime']['g03']['active'])
    b=d.locator('[data-wc-confirm]').bounding_box()
    page.mouse.dblclick(b['x']+b['width']/2,b['y']+b['height']/2,delay=30)
    page.wait_for_function("ids=>Object.keys(JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).d08Runtime.g03.active).some(id=>!ids.includes(id))",arg=list(old_ids),timeout=20000)
    d.wait_for(state='hidden',timeout=20000)
    after=save();created=[q for k,q in after['d08Runtime']['g03']['active'].items() if k not in old_ids]
    need(len(created)==1,'Duplicate dispatch created')
    order=created[0]
    need(order['commanderIds']==fx['capital'] and sum(order['troops'].values())==4 and order['originCityId']=='capital' and order['nodeId']==chosen['id'],'Confirmed order differs from selected commanders, origin, troop count or target')
    need(chosen['name'] in panel().inner_text(),'Double click leaked through to another map target')
    shot('12.07-dispatch-confirmed')
    capital_order=order
    capital_maximum=maximum;capital_displayed=displayed
    # Exercise the other origin on a different legal target; retain prior capital receipt.
    tools();page.locator('[data-map-filter]').select_option('Danh thành')
    opts=page.locator('[data-map-search] option').evaluate_all("els=>els.map(e=>e.value)")
    second=None
    for candidate in x['cities']:
     if candidate['id'] in (fx['city'],chosen['id']) or candidate['id'] not in opts:continue
     page.locator('[data-map-search]').select_option(candidate['id'])
     btn=panel().locator('[data-action="march"]').first
     if btn.count() and btn.is_enabled():second=candidate;break
    need(second is not None,'No second legal city target')
    d=open_command()
    d.locator('[data-wc-field="originCityId"]').select_option(fx['city'])
    pick(d,fx['alternate']);quote(d,1)
    before_alt=save();alt_ids=set(before_alt['d08Runtime']['g03']['active'])
    alt_city=next(c for c in before_alt['cities'] if c['id']==fx['city'])
    alt_stock=alt_city['army'].get(fx['unit'],0)
    cap_stock=before_alt['army'].get(fx['unit'],0)
    need(alt_stock>=1,'Alternate city fixture reserve missing')
    shot('12.06-alternate-ready')
    click(d.locator('[data-wc-confirm]'))
    page.wait_for_function("ids=>Object.keys(JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).d08Runtime.g03.active).some(id=>!ids.includes(id))",arg=list(alt_ids),timeout=20000)
    d.wait_for(state='hidden',timeout=20000)
    after_alt=save();alt_created=[q for k,q in after_alt['d08Runtime']['g03']['active'].items() if k not in alt_ids]
    need(len(alt_created)==1,'Alternate dispatch missing or duplicated')
    alt=alt_created[0]
    need(alt['originCityId']==fx['city'] and alt['commanderIds']==[fx['alternate']] and alt['nodeId']==second['id'] and alt['troops'].get(fx['unit'])==1,'Alternate dispatch identity differs from quote')
    need(next(c for c in after_alt['cities'] if c['id']==fx['city'])['army'].get(fx['unit'],0)==alt_stock-1,'Wrong alternate-city reserve debit')
    need(after_alt['army'].get(fx['unit'],0)==cap_stock,'Capital reserve incorrectly debited')
    need(capital_order['armyId'] in after_alt['d08Runtime']['g03']['active'],'First army lost on second dispatch')
    shot('12.07-alternate-dispatched')
    res['dispatch12']={'selectedExplicit':True,'sourceSeparated':True,'alternateOriginPreview':True,'capitalReserveShown':displayed,'capitalLimit':maximum,'commanderIds':order['commanderIds'],'originCityId':order['originCityId'],'troops':order['troops'],'newOrders':len(created),'target':order['nodeId'],'cancelEvidence':'CI423; no repeat cancellation transaction','alternateOriginActualDispatch':True,'alternateReceipt':{'armyId':alt['armyId'],'originCityId':alt['originCityId'],'commanderIds':alt['commanderIds'],'troops':alt['troops'],'target':alt['nodeId'],'reserveBefore':alt_stock,'reserveAfter':alt_stock-1,'capitalReservePreserved':True}}
   def march_group13():
    fx=json.loads((OUT/'13-march-fixture.json').read_text())
    res['fixture']='Two actual engine-issued orders prepared before browser boot; no repeat dispatch acceptance.'
    a,b=fx['orders']
    def active():return save()['d08Runtime']['g03']['active']
    def hud(id):return page.locator('[data-march13-hud-army="'+id+'"]')
    def locate(id):click(hud(id).locator('[data-action="opsLocateArmy"]'))
    view('world')
    need(page.locator('[data-march13-hud-army]').count()==2,'All active armies not shown')
    need(page.locator('[data-g03-route]').count()==2,'Actual routes omitted')
    locate(a['armyId'])
    marker=page.locator('[data-g03-route="'+a['armyId']+'"] [data-g03-marker]')
    need(marker.locator('image').count()>0,'Army raster absent')
    shot('13.01-marching-army')
    # Record actual browser frames over real elapsed time, without fast-forwarding
    # or drawing synthetic movement. Preserve timing using the concat demuxer.
    encoder=shutil.which('ffmpeg')
    if not encoder:
     try:
      import imageio_ffmpeg
      encoder=imageio_ffmpeg.get_ffmpeg_exe()
     except (ImportError,RuntimeError):pass
    if encoder:
     with tempfile.TemporaryDirectory(prefix='march13-') as tmp:
      frames=[];start=time.monotonic()
      while time.monotonic()-start<5 and len(frames)<40:
       stamp=time.monotonic()-start;f=Path(tmp)/('%04d.png'%len(frames))
       page.screenshot(path=str(f),animations='allow')
       frames.append((f,stamp));page.wait_for_timeout(120)
      if len(frames)>=2:
       manifest=Path(tmp)/'frames.txt'
       lines=[]
       for i,(f,stamp) in enumerate(frames):
        lines.extend(["file '"+f.name+"'",'duration '+str(max(.04,(frames[i+1][1]-stamp) if i+1<len(frames) else .15))])
       lines.append("file '"+frames[-1][0].name+"'")
       manifest.write_text('\n'.join(lines)+'\n')
       result=subprocess.run([encoder,'-hide_banner','-loglevel','error','-y','-f','concat','-safe','0','-i',str(manifest),'-vf','fps=20','-c:v','libx264','-pix_fmt','yuv420p','-movflags','+faststart',str((OUT/'13-march-runtime.mp4').resolve())],capture_output=True,text=True)
       res['marchVideo']={'frames':len(frames),'sampledRealTimeSeconds':round(frames[-1][1],2),'encoded':result.returncode==0,'error':result.stderr[-500:]}
    else:res['marchVideo']={'encoded':False,'reason':'ffmpeg not installed'}
    t0=marker.get_attribute('transform')
    page.clock.fast_forward(3000)
    page.wait_for_function("(p)=>document.querySelector('[data-g03-route='+JSON.stringify(p.id)+'] [data-g03-marker]')?.getAttribute('transform')!==p.transform",arg={'id':a['armyId'],'transform':t0},timeout=15000)
    locate(b['armyId'])
    page.wait_for_function("id=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).d08Runtime.g03.selected===id",arg=b['armyId'],timeout=10000)
    click(page.locator('[data-g03-route="'+b['armyId']+'"] [data-march13-hit]'))
    shot('13.02-second-army')
    click(hud(b['armyId']).locator('[data-action="opsLocateTarget"]'))
    need(any(n['name'] in panel().inner_text() for n in x['cities'] if n['id']==b['nodeId']),'Target did not return to exact city')
    shot('13.02-target-eta')
    click(page.locator('#ops-trigger'));need(page.locator('[data-ops-army]').count()==2,'Quân lệnh omitted active army')
    shot('13.06-independent-orders');act('opsClose')
    need(not page.locator('#ops-center').is_visible(),'Operations overlay did not close')
    before=active()
    page.reload(wait_until='domcontentloaded',timeout=90000);page.locator('#primary-nav [data-view="world"]').wait_for(state='visible')
    after=active()
    need(set(after)==set(before) and all(all(after[id].get(k)==q.get(k) for k in ('nodeId','originCityId','commanderIds','troops','route','startAt')) for id,q in before.items()),'Reload altered independent order identities')
    view('world')
    early=min(after.values(),key=lambda q:q['finishAt']);late=max(after.values(),key=lambda q:q['finishAt'])
    page.clock.fast_forward(max(1000,early['finishAt']-page.evaluate('Date.now()')+2000))
    page.wait_for_function("id=>{const q=JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).d08Runtime.g03.active[id];return q?.arrivedAt&&!q.phase}",arg=early['armyId'],timeout=20000)
    arrival=page.locator('[data-march13-arrived="'+early['armyId']+'"] [data-action="opsBattle"]')
    arrival.wait_for(state='visible',timeout=10000)
    need(not page.locator('body').evaluate("el=>el.classList.contains('battle-mode')"),'Manual arrival auto-opened after reload')
    need(arrival.get_attribute('data-army-id')==early['armyId'],'Wrong arrival army')
    shot('13.03-arrival-notice')
    click(page.locator('#ops-trigger'))
    click(page.locator('[data-ops-army="'+late['armyId']+'"] [data-action="opsRecall"]'))
    page.wait_for_function("id=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).d08Runtime.g03.active[id]?.phase==='RETURNING'",arg=late['armyId'],timeout=20000)
    q=active()[late['armyId']]
    need(q['returnCityId']==late['originCityId'] and q['route']['cells'],'Recall destination or route missing')
    if page.locator('#ops-center').is_visible():act('opsClose')
    locate(late['armyId']);shot('13.04-returning')
    need(active()[early['armyId']]['arrivedAt'],'Other order lost on recall')
    # Enter only the selected waiting battle, after checking independent recall.
    arrival=page.locator('[data-march13-arrived="'+early['armyId']+'"] [data-action="opsBattle"]')
    click(arrival)
    page.wait_for_function("id=>document.body.classList.contains('battle-mode')&&JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).d08Runtime.g03.selected===id",arg=early['armyId'],timeout=20000)
    shot('13.03-explicit-entry')
    res['march13']={'twoOrders':True,'movingRaster':True,'weightedPositionChanged':True,'markerAndTargetNavigation':True,'reloadPreserved':True,'arrivalArmy':early['armyId'],'recallArmy':late['armyId'],'returnCity':q['returnCityId'],'retainedDispatch':'CI425/426','retainedSupply':'CI417; no repeat transaction','remaining':['Actual return settlement, redeploy, auto arrival, shortage/reroute/stranded/intercept need targeted evidence if not covered by retained receipts.']}
   if march13:
    run_case('13.01-13.06-march-candidate',march_group13)
   elif dispatch12:
    run_case('12.01-12.07-dispatch-candidate',dispatch_group12)
   else:
    run_case('11-v2-visual-navigation',visual_world)
   if '[world-destination]' in commit_message and not final_destination:
    def moving_migration():
     home();tools();page.locator('[data-map-filter]').select_option('Danh thành')
     opts=page.locator('[data-map-search] option').evaluate_all("els=>els.map(e=>e.value)")
     chosen=next(a for a in x['cities'] if a['id'] in opts)
     page.locator('[data-map-search]').select_option(chosen['id']);act('march',panel())
     d=page.locator('#wc-command-dialog');d.wait_for(state='visible');click(d.locator('[data-wc-hero]:enabled').first)
     d.locator('[data-wc-field="count"]').fill('1');d.locator('[data-wc-confirm]:enabled').wait_for(timeout=20000);click(d.locator('[data-wc-confirm]'))
     page.wait_for_function("()=>Object.values(JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).d08Runtime.g03.active).some(q=>q.phase==='MOVING')",timeout=20000)
     old=save();order=next(q for q in old['d08Runtime']['g03']['active'].values() if q['phase']=='MOVING');need(order.get('route',{}).get('cells'),'Missing actual moving route')
     w=old['world'];exclude=set(w.get('landmarkCells',{}))|set(w.get('territory',{}))|set(w.get('territoryShrines',{}))|{'land-65-64'}|{f"land-{n['col']}-{n['row']}" for n in x['cities']+x['shrines']}
     aux=next(k for y in range(64,69) for x1 in range(65,70) if (k:=f'land-{x1}-{y}') not in exclude)
     w.setdefault('landmarkCells',{})[aux]='capital'
     # Isolated legacy reservation fixture on a real moving order; no player data touched.
     page.evaluate("s=>localStorage.setItem('dacky-mobile-save-v1',JSON.stringify(s))",old)
     page.reload(wait_until='domcontentloaded',timeout=90000);page.locator('#primary-nav [data-view="world"]').wait_for(state='visible');after=save();new=after['d08Runtime']['g03']['active'].get(order['armyId'])
     need(new is not None and new['phase']=='MOVING','Active order lost on migration')
     need(all(new.get(k)==order.get(k) for k in ('armyId','nodeId','route','startAt','finishAt','troops','commanderIds','originCityId','returnCityId')),'Moving order identity, route or clock changed')
     need(aux not in after['world'].get('landmarkCells',{}),'Legacy reservation not released while moving')
     need(after['army']==old['army'],'Army reserve changed on migration')
     res['discovery']['movingMigration']={'armyId':order['armyId'],'routeCells':len(order['route']['cells']),'identityRouteClockPreserved':True,'legacyAuxReleased':True,'reservePreserved':True,'fixture':'Real current-engine order + legacy reservation, not full historical client save'}
    run_case('11-moving-legacy-reservation',moving_migration)
   if final_destination:
    res['discovery']['retainedMigrationEvidence']=['CI418 51276597874: auxiliary reservations, exact shrine registry, owned and reload','CI421 51279863758: real moving order + legacy reservation, 444 route cells and reserve preserved']
   res['discovery']['remaining']=(['Group13 candidate: inspect actual march screenshots and retained logistics evidence; no combat/report redesign.'] if march13 else ['Group12 exact-head visual review; alternate-origin actual dispatch included; combat and report redesign deferred.'] if dispatch12 else ['Review exact-head images before visual LOCK; group12 multi-commander and alternate origin and separate combat/report visual batches remain open.'])
   need(all(a['status']=='PASS' for a in cases),'Discovery supplement exposed failures')
  elif scope=='10.01':
   meta=json.loads((OUT/'10.01-fixture.json').read_text())
   res['fixture']='Existing D08 exact source troop registry and per-ID idle atlas; no training transactions'
   res['troopAudit']={'families':meta['counts'],'sheets':meta['artSheets'],'units':[]}
   def shot(name):
    page.mouse.move(2,2);page.screenshot(path=str(OUT/(name+'.png')))
   def check_art(loc,row):
    need(loc.count()==1,'Missing per-ID art '+row['source'])
    loc.wait_for(state='visible')
    from playwright.sync_api import expect
    expect(loc).to_have_attribute('data-inv10-ready','true',timeout=15000)
    art=loc.evaluate("""async e=>{const img=new Image();img.src=e.dataset.inv10Atlas;await img.decode();
      const [col,row,cols,rows]=e.dataset.inv10Cell.split(',').map(Number),x=Math.round(img.naturalWidth*col/cols),y=Math.round(img.naturalHeight*row/rows),w=Math.round(img.naturalWidth*(col+1)/cols)-x,h=Math.round(img.naturalHeight*(row+1)/rows)-y;
      const ref=document.createElement('canvas');ref.width=w;ref.height=h;ref.getContext('2d').drawImage(img,x,y,w,h,0,0,w,h);
      const expected=ref.getContext('2d').getImageData(0,0,w,h).data,actual=e.getContext('2d').getImageData(0,0,e.width,e.height).data,r=e.getBoundingClientRect();
      return {source:e.dataset.inv10Source,cell:e.dataset.inv10Cell,sheet:e.dataset.factorySheet,rect:[x,y,w,h].join(','),loaded:e.dataset.inv10Ready==='true',visible:r.width>0&&r.height>0,pixelExact:e.width===w&&e.height===h&&actual.length===expected.length&&actual.every((v,i)=>v===expected[i]),objectFit:getComputedStyle(e).objectFit};}""")
    need(art['source']==row['source'] and art['cell']==row['cell'] and art['sheet']==row['sheet'] and art['loaded'] and art['visible'] and art['pixelExact'] and art['objectFit']=='contain','Isolated pixel crop mismatch '+str(art))
    return art
   view('army')
   initial=save()
   click(page.locator('[data-army-tab="catalog"]'))
   for family,n in meta['counts'].items():
    click(page.locator('[data-army-family="'+family+'"]'))
    cards=page.locator('.b9-grid [data-army-unit]')
    ids=cards.evaluate_all("els=>els.map(e=>e.dataset.armyUnit)")
    rows=[x for x in meta['rows'] if x['family']==family]
    need(len(ids)==n and set(ids)==set(x['id'] for x in rows),'Family coverage '+family)
    from playwright.sync_api import expect
    for art in cards.locator('canvas.inv10-troop-card').all():expect(art).to_have_attribute('data-inv10-ready','true',timeout=15000)
    expect(page.locator('.inv10-troop-detail')).to_have_attribute('data-inv10-ready','true',timeout=15000)
    shot('10.01-'+family+'-catalog')
    buttons=page.locator('.b16-family-filter [data-army-family]').evaluate_all("els=>els.map(e=>Math.round(e.getBoundingClientRect().top))")
    need(len(buttons)==5 and len(set(buttons))==1,'Four-family filter wraps')
    for row in rows:
     card=page.locator('[data-army-unit="'+row['id']+'"]')
     card_art=check_art(card.locator('.inv10-troop-card'),row)
     click(card)
     detail=page.locator('.b14-detail-art[data-army-troop="'+row['id']+'"] .inv10-troop-detail')
     art=check_art(detail,row)
     need(card_art['rect']==art['rect'],'Card and inspector crops differ')
     need(page.locator('.b9-unit-head h2').inner_text()==row['name'],'Selected name mismatch')
     res['troopAudit']['units'].append({'source':row['source'],'family':family,'sheet':art['sheet'],'cell':art['cell'],'loaded':True,'pixelExact':art['pixelExact'],'nativeRect':art['rect']})
     shot('10.01-unit-'+row['source'])
   need(len(res['troopAudit']['units'])==25,'Missing troop evidence')
   click(page.locator('[data-army-tab="train"]'))
   click(page.locator('[data-army-family="cavalry"]'))
   card=page.locator('[data-army-unit="'+next(x['id'] for x in meta['rows'] if x['source']=='1063')+'"]')
   click(card);check_art(page.locator('.inv10-troop-detail'),next(x for x in meta['rows'] if x['source']=='1063'));shot('10.01-1063-train')
   final=save()
   need(initial['items']==final['items'] and initial['army']==final['army'],'Viewing changed player property')
   res['checks'].extend(['25-exact-cells','native-pixel-crop-no-neighbor','four-source-families-single-row','card-inspector-parity','1063-existing-art','read-only-catalog'])
  elif scope=='10.02':
   from playwright.sync_api import expect
   meta=json.loads((OUT/'10.01-fixture.json').read_text())
   res['fixture']='Existing exact D08 registry, prepared read-only army catalogue; no training or battle transactions'
   def shot(name):
    page.mouse.move(2,2);page.screenshot(path=str(OUT/(name+'.png')))
   def exact_pose(loc,row,cell):
    expect(loc).to_have_attribute('data-inv10-ready','true',timeout=15000)
    need(loc.get_attribute('data-inv10-cell')==cell and loc.get_attribute('data-factory-sheet')==row['sheet'],'Wrong pose mapping '+row['source'])
    exact=loc.evaluate("""async e=>{const im=new Image();im.src=e.dataset.inv10Atlas;await im.decode();const [c,r,cs,rs]=e.dataset.inv10Cell.split(',').map(Number),x=Math.round(im.naturalWidth*c/cs),y=Math.round(im.naturalHeight*r/rs),w=Math.round(im.naturalWidth*(c+1)/cs)-x,h=Math.round(im.naturalHeight*(r+1)/rs)-y;const a=document.createElement('canvas');a.width=w;a.height=h;a.getContext('2d').drawImage(im,x,y,w,h,0,0,w,h);const expected=a.getContext('2d').getImageData(0,0,w,h).data;return e.width===w&&e.height===h&&e.getContext('2d').getImageData(0,0,w,h).data.every((v,i)=>v===expected[i]);}""")
    need(exact,'Wrong native pixels '+row['source'])
   # Read-only samples from all four families and the unique 1063 source.
   view('army');initial=save();click(page.locator('[data-army-tab="catalog"]'))
   res['troopDossiers']=[]
   for source in ['1000','1001','1002','1003','1063']:
    row=next(x for x in meta['rows'] if x['source']==source)
    click(page.locator('[data-army-family="'+row['family']+'"]'))
    click(page.locator('[data-army-unit="'+row['id']+'"]'))
    detail=page.locator('.b9-detail')
    need(detail.locator('.inv10-source-badge').count()==0,'Duplicate portrait badge')
    need(page.locator('.b9-list .b9-pages').count()==0,'Single-page paginator remains')
    need(detail.locator('.b9-unit-head h2').inner_text()==row['name'],'Wrong identity')
    for key,value in list(row['stats'].items())+[('Dân số',row['population'])]:
     if key not in ['Máu','Công','Thủ','Tốc','Tải','Lương','Dân số']:continue
     loc=detail.locator('[data-inv10-stat="'+key+'"] b')
     need(float(loc.inner_text().replace('.','').replace(',','.'))==float(value),'Stat mismatch '+source+' '+key)
    more=detail.locator('.inv10-dossier-more')
    need(more.locator('details[open]').count()==0,'Secondary facts expanded by default')
    need(more.locator('.inv10-unlock').get_attribute('data-locked')==str(row['locked']).lower(),'Unlock mismatch '+source)
    expect(detail.locator('.inv10-troop-detail')).to_have_attribute('data-inv10-ready','true',timeout=15000)
    shot('10.02-'+source+'-closed')
    for kind in ['counter','unlock','action']:
     d=more.locator('.inv10-'+kind);click(d.locator(':scope > summary'))
     if kind=='counter':
      for counter in row['counters']:
       need(counter['target'] in d.inner_text() and str(counter['rate']) in d.inner_text(),'Missing counter row')
     if kind=='action':
      poses=d.locator('canvas.inv10-pose');need(poses.count()==2,'Missing pose')
      exact_pose(poses.nth(0),row,row['cell']);exact_pose(poses.nth(1),row,row['attack'])
     if source=='1063' or kind=='action':shot('10.02-'+source+'-'+kind)
     click(d.locator(':scope > summary'))
    res['troopDossiers'].append({'source':source,'stats':row['stats'],'locked':row['locked'],'attackCell':row['attack']})
   final=save();need(initial['items']==final['items'] and initial['army']==final['army'],'Browsing mutated property')
   res['checks'].extend(['five-representative-dossiers','base-stats','actual-unlock-quote','closed-secondary-facts','native-idle-attack-pixels','read-only'])
  elif scope=='10.03':
   x=json.loads((OUT/'10.03-fixture.json').read_text())
   res['fixture']='Prepared two idle barracks, one owned satellite with 37 reserve units, paid treatment; retain CI405 actual orders and settlement'
   def shot(name):
    page.mouse.move(2,2);page.screenshot(path=str(OUT/(name+'.png')))
   view('army');click(page.locator('.b9-tabs [data-army-tab="queue"]'))
   station=page.locator('[data-mil10-site="'+x['sites'][1]+'"]')
   click(station.locator('[data-army-site]'))
   need(page.locator('#train-barracks').input_value()==x['sites'][1],'Wrong station chosen')
   click(page.locator('[data-army-family="spear"]'))
   click(page.locator('[data-army-unit="'+x['unit']+'"]'))
   click(page.locator('[data-army-count="max"]'))
   maximum=int(page.locator('#train-count').input_value())
   need(0<maximum<=500 and page.locator('[data-action="train"]').is_enabled(),'Maximum quote invalid')
   shot('10.03-context-site-max')
   click(page.locator('.b9-tabs [data-army-tab="roster"]'))
   click(page.locator('.mil10-reserve-cities > summary'))
   cities=page.locator('.mil10-reserve-cities')
   city=cities.locator('details').filter(has_text=x['satellite'])
   need(city.count()==1,'Missing satellite reserve disclosure')
   click(city.locator(':scope > summary'))
   need(str(x['satelliteCount']) in city.inner_text(),'Missing 37 satellite units')
   shot('10.05-satellite-reserve')
   click(page.locator('.b9-tabs [data-army-tab="clinic"]'))
   need(page.locator('[data-action="heal"]').count()==0,'Inactive admission button visible')
   batch=page.locator('[data-mil10-batch]').first
   batch.wait_for(state='visible')
   click(batch.locator('details > summary'));shot('10.06-cost-polish')
   need(batch.locator('[data-action="cancelTreatment"]').is_visible(),'Treatment cancel inaccessible')
   res['militarySupplement']={'selectedSite':x['sites'][1],'maximum':maximum,'satellite':x['satellite'],'satelliteCount':x['satelliteCount'],'trainingCancel':'Owner deferred'}
   res['checks'].extend(['station-context-link','maximum-quote','nonzero-satellite-reserve','inactive-admission-hidden','treatment-cost-disclosure'])
  elif scope=='09.07':
   x=json.loads((OUT/'09.07-fixture.json').read_text())
   res['fixture']='Prepared legal trade stock and existing pending receipt; no earned progression or fresh battle claim'
   res['boundaries']={k:x[k] for k in ['fullClaimRejected','repeatClaimRejected','boundClaim','archivedPurchaseRejected']}
   def shot(name):
    page.mouse.move(2,2);page.screenshot(path=str(OUT/(name+'.png')))
   def search(kind,value):
    form=page.locator('form[data-form="'+kind+'"]:visible')
    form.locator('input[name="query"]').fill(value)
    click(form.locator('button[type="submit"]').first)
   def count(item):return save()['items'].count(item)
   def wait_count(item,n):page.wait_for_function("a=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).items.filter(i=>i===a[0]).length===a[1]",arg=[item,n])
   def debit(before,cost):
    for k,v in cost.items():need(abs(before['resources'][k]-save()['resources'][k]-v)<=2,'Debit mismatch '+k)
   view('inventory')
   root=page.locator('.inventory05-studio')
   pending=root.locator('.inv09-pending-disclosure')
   need(pending.get_attribute('open') is None,'Pending reward should start collapsed')
   shot('09.07-pending-closed')
   click(pending.locator(':scope > summary'))
   shot('09.07-pending-open')
   n=count(x['loot']['id']);click(pending.locator('[data-action="claimG01Reward"]'))
   wait_count(x['loot']['id'],n+1)
   need(save()['d08Runtime']['g01Loot']['receipts'][x['loot']['battleId']]['status']=='DELIVERED','Claim status mismatch')
   need(save()['d08Runtime']['g01Loot']['boundBag'][x['loot']['id']]==1,'Claim lost binding')
   shot('09.07-pending-claimed')
   click(root.locator('[data-bag-tab="merchant"]'))
   search('native-bag-search',x['archived']['name'])
   need(root.locator('[data-action="buyItem"][data-item="'+x['archived']['id']+'"]').count()==0,'Archived item offered')
   shot('09.07-archived-not-offered')
   search('native-bag-search',x['buy']['name'])
   btn=root.locator('[data-action="buyItem"][data-item="'+x['buy']['id']+'"]')
   shot('09.07-merchant-buy')
   n=count(x['buy']['id']);before=save();click(btn);wait_count(x['buy']['id'],n+1);debit(before,x['buy']['cost'])
   click(root.locator('[data-bag-tab="bag"]'))
   search('native-bag-search',x['buy']['name'])
   click(root.locator('[data-bag-item="'+x['buy']['id']+'"]'))
   d=page.locator('.r3-bag-detail[open]')
   sale=d.locator('.inv09-sale-disclosure')
   need(sale.get_attribute('open') is None,'Sale must start closed')
   click(sale.locator(':scope > summary'));shot('09.07-sale')
   before=save();n=count(x['buy']['id']);click(sale.locator('[data-action="sellItem"]'));wait_count(x['buy']['id'],n-1)
   need(abs(save()['resources']['gold']-before['resources']['gold']-x['buy']['sale'])<=2,'Sale credit mismatch')
   if d.is_visible():click(d.locator('[data-bag-close]'))
   search('native-bag-search',x['archived']['name'])
   need(root.locator('[data-bag-item="'+x['archived']['id']+'"]').count()==1 and count(x['archived']['id'])==1,'Archived property removed')
   shot('09.07-archived-owned')
   view('market')
   def market_tab(label):click(page.get_by_role('tab',name=label).first)
   market_tab('Đổi vật phẩm')
   search('native-market-search',x['exchange']['name'])
   btn=page.locator('[data-action="buyEarnedItem"][data-source-id="'+x['exchange']['source']+'"]:visible')
   shot('09.07-exchange')
   n=count(x['exchange']['id']);before=save();click(btn);wait_count(x['exchange']['id'],n+x['exchange']['qty'])
   need(before['gameplay']['questVouchers']-save()['gameplay']['questVouchers']==x['exchange']['cost'],'Voucher debit mismatch')
   market_tab('Thương hội pháp bảo')
   search('native-market-search',x['artifact']['name'])
   btn=page.locator('[data-action="buyArtifact"][data-item="'+x['artifact']['id']+'"]:visible')
   shot('09.07-artifact-buy')
   before=save();n=count(x['artifact']['id']);click(btn);wait_count(x['artifact']['id'],n+1);debit(before,x['artifact']['cost'])
   res['tradeReceipt']={'buy':x['buy'],'exchange':x['exchange'],'artifact':x['artifact'],'loot':x['loot'],'archivedPreserved':count(x['archived']['id'])==1}
   res['checks'].extend(['pending-disclosure','claim-once-bound','buy-exact-debit','sell-exact-credit','voucher-exchange','artifact-purchase','archived-excluded-and-retained'])
  elif scope=='09.06':
   meta=json.loads((OUT/'09.06-fixture.json').read_text());res['artifactAudit']={'mapped':len(meta['meta']),'sourceMP8906':meta['sourceMP'],'baseMP8906':meta['baseMP'],'cast8906':meta['cast']}
   def shot(name):
    page.mouse.move(2,2);page.screenshot(path=str(OUT/(name+'.png')))
   def book():
    # Progressive disclosure: the equipment group owns the artifact subtab.
    click(page.locator('[data-hero-workspace-entry="gear"]').first)
    click(page.locator('[data-live-hero-tab="artifacts"]:visible').first)
    panel=page.locator('[data-live-hero-panel="artifacts"]:not([hidden])')
    panel.wait_for(state='visible')
    shot('09.06-workspace')
    click(panel.locator('[data-inv09-open-artifacts]'))
    d=page.locator('#inv09-artifact-book[open]');d.wait_for(state='visible');return d
   d=book();initial=save()
   need(d.locator('select option').count()==151,'Artifact book coverage mismatch')
   choices=d.locator('select option').evaluate_all("els=>els.map(e=>e.value)")
   need(set(choices)==set(x['source'] for x in meta['meta']),'Wrong source IDs')
   res['checks'].append('151-source-options')
   for source in ['5001','8821','8906']:
    row=next(x for x in meta['meta'] if x['source']==source)
    d.locator('[data-inv09-artifact-choice]').select_option(source)
    panel=d.locator('.inv09-artifact-book-panel')
    panel.wait_for(state='visible')
    shot('09.06-'+source+'-detail')
    need(panel.get_attribute('data-artifact-base-mp')==str(row['mp'] if row['mp'] is not None else ''),'MP label mismatch')
    need(panel.get_attribute('data-artifact-mapped')=='true','Unmapped visible artifact')
    need(panel.locator('.inv09-artifact-book-identity img').evaluate("async e=>{await e.decode();return e.naturalWidth>0}"),'Artifact icon missing')
    need(d.locator('[data-inv09-artifact-evolution]').get_attribute('open') is None,'Evolution not closed')
    need(row['occupation'] in panel.locator('.inv09-artifact-condition').inner_text(),'Occupation label mismatch '+source)
    need(str(row['level']) in panel.locator('.inv09-artifact-book-facts').inner_text(),'Level label mismatch '+source)
    if source=='8906':
     need('25%' in panel.locator('.inv09-artifact-book-effect').inner_text() and '250' in panel.locator('.inv09-artifact-book-effect').inner_text(),'8906 offline effect text mismatch')
    if source=='8821':
     exclusive=panel.locator('.inv09-artifact-more').first
     need(exclusive.get_attribute('open') is None,'Exclusive owner should start collapsed')
     click(exclusive.locator(':scope > summary'))
     shot('09.06-8821-exclusive')
     need('Triệu Công Minh' in exclusive.inner_text(),'Source exclusive owner missing')
     click(exclusive.locator(':scope > summary'))
   evo=d.locator('[data-inv09-artifact-evolution]');click(evo.locator(':scope > summary'))
   need('Bảo lưu' in evo.inner_text(),'8906 evolution HOLD missing')
   shot('09.06-8906-evolution')
   click(d.locator('[data-inv09-close-artifacts]'))
   final=save();need(initial['items']==final['items'] and initial['heroes'][0]['equipment']==final['heroes'][0]['equipment'],'Read-only book mutated property')
   res['checks'].extend(['151-mapped-source-ids','canonical-mp','8906-real-round-cast-and-insufficient-mp','8906-evolution-held','artifact-read-only-disclosure'])
  elif scope=='09.05':
   meta=json.loads((OUT/'09.05-fixture.json').read_text());demo=meta['demo'];res['setAudit']={'sets':len(meta['sets']),'members':sum(len(s['members']) for s in meta['sets']),'thresholds':meta['thresholds'],'offlineHelpers':meta['offline']}
   def shot(name):
    page.mouse.move(2,2);page.screenshot(path=str(OUT/(name+'.png')))
   def h():return next(x for x in save()['heroes'] if x['id']==hero)
   def open_book():
    click(page.locator('[data-hero-workspace-entry="gear"]').first)
    click(page.locator('[data-inv09-open-sets]'))
    d=page.locator('#inv09-set-book[open]');d.wait_for(state='visible')
    return d
   def choose(d,name):d.locator('[data-inv09-set-choice]').select_option(name)
   d=open_book();need(d.locator('select option').count()==43,'Missing source set options')
   initial=save()['items'][:]
   for row in meta['sets']:
    choose(d,row['name'])
    panel=d.locator('.inv09-set-book-panel')
    ids=panel.locator('[data-set-member]').evaluate_all("els=>els.map(e=>e.dataset.setMember)")
    need(set(ids)==set(x['id'] for x in row['members']) and len(ids)==6,'Book members mismatch '+row['name'])
    need(panel.locator('[data-set-pieces]').evaluate_all("els=>els.map(e=>e.dataset.setPieces)")==['2','4','6'],'Missing milestone')
   choose(d,'Bộ Câu Mang');shot('09.05-offline-petrify')
   choose(d,'Bộ Ngũ Sắc');shot('09.05-offline-city')
   choose(d,'Bộ Tử Kim');shot('09.05-offline-siege')
   choose(d,demo['name'])
   need(d.locator('.inv09-set-book-panel').get_attribute('data-set-count')=='1','Initial legal piece count')
   shot('09.05-set-1');click(d.locator('[data-inv09-close-sets]'))
   need(save()['items']==initial,'Book browsing mutated inventory')
   res['setReceipts']=[]
   for i,member in enumerate(demo['members'][1:],2):
    view('inventory')
    tile=page.locator('[data-bag-item="'+member['id']+'"]');click(tile)
    bag=page.locator('.r3-bag-detail[open]');bag.locator('[data-equip-select]').select_option(hero)
    click(bag.locator('[data-action="equip"]'))
    page.wait_for_function("a=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).heroes.find(h=>h.id===a[0])?.equipment?.[a[1]]===a[2]",arg=[hero,member['slot'],member['id']])
    if bag.is_visible():click(bag.locator('[data-bag-close]'))
    if i in (2,4,6):
     view('heroes');d=open_book();choose(d,demo['name']);panel=d.locator('.inv09-set-book-panel')
     need(panel.get_attribute('data-set-count')==str(i),'Actual equipped count mismatch')
     need(panel.locator('[data-set-active="true"]').count()==i//2,'Active threshold mismatch')
     need(panel.locator('[data-set-member-state="active"]').count()==i,'Legal item indicator mismatch')
     text=panel.locator('[data-set-effective]').inner_text()
     if i>=4:need('100%' in text and '150%' not in text,'Wall cap tooltip mismatch')
     shot('09.05-set-'+str(i));res['setReceipts'].append({'pieces':i,'effect':text,'activeThresholds':i//2})
     click(d.locator('[data-inv09-close-sets]'))
   need(not any(x['id'] in save()['items'] for x in demo['members']),'Equipped member duplicated in bag')
   res['checks'].extend(['43-source-set-options','258-source-members','129-milestones','18-offline-helper-boundaries','equip-2-4-6','effective-capped-label','read-only-book'])
  elif scope=='09.04':
   x=json.loads((OUT/'09.04-fixture.json').read_text())
   res['fixture']='Prepared source 7232 at +4; targeted disclosure geometry only; CI394 transactions retained'
   res['boundaries']=x['boundaries']
   def h():return next(z for z in save()['heroes'] if z['id']==hero)
   def shot(name):
    page.mouse.move(2,2);page.screenshot(path=str(OUT/(name+'.png')))
   def geometry(loc):
    return loc.evaluate("""el=>{const r=el.getBoundingClientRect(),p=el.closest('[data-live-hero-panel]')?.getBoundingClientRect(),footer=el.closest('.hero-dossier')?.querySelector('.p02-hero-footer')?.getBoundingClientRect(),h=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return {inside:r.width>0&&r.height>0&&r.left>=0&&r.right<=innerWidth+1&&r.top>=0&&r.bottom<=Math.min(innerHeight,p?.bottom??innerHeight,footer?.top??innerHeight)+1,hit:!!h&&(h===el||el.contains(h))}}""")
   click(page.locator('[data-hero-workspace-entry="gear"]').first)
   work=page.locator('.native-forge-workshop');work.wait_for(state='visible')
   initial=save()
   need(work.locator('.inv09-forge-operation[open]').count()==0,'Operations should start collapsed')
   shot('09.04-workshop')
   res['geometry']={}
   for kind,action in [('enhance','enhanceGear'),('star','starUpGear'),('socket','socketGearGem'),('repair','repairGear')]:
    d=work.locator('[data-forge-operation="'+kind+'"]')
    click(d.locator(':scope > summary'))
    btn=d.locator('[data-action="'+action+'"]')
    shot('09.04-'+kind+'-focused')
    g=geometry(btn);res['geometry'][kind]=g
    need(all(g.values()),'Action clipped or obscured without scroll '+kind+' '+str(g))
    need(work.locator('.inv09-forge-operation[open]').count()==1,'Multiple operations open')
    if kind=='star':need(not btn.is_enabled(),'Star rank gate changed')
    else:need(btn.is_enabled(),'Existing eligible action unavailable '+kind)
    need(work.locator('.inv09-forge-operation:not([open]):visible').count()==0,'Inactive operations still shown')
    click(d.locator(':scope > summary'))
    need(work.locator('.inv09-forge-operation:visible').count()==4,'Operation list not restored')
   view('inventory');click(page.locator('[data-bag-tab="forge"]'))
   root=page.locator('.inventory05-studio[data-inv05-tab="forge"]')
   recipes=root.locator('.inv09-gem-recipes');catalog=root.locator('.inv09-forge-catalog')
   need(recipes.get_attribute('open') is None and catalog.is_visible(),'Default catalog unavailable')
   click(recipes.locator(':scope > summary'))
   recipe=recipes.locator('[data-forge-recipe="'+x['recipe']+'"]')
   shot('09.04-gem-recipe-focused')
   need(not catalog.is_visible(),'Forge catalog must be concealed while viewing gem recipes')
   g=geometry(recipe.locator('[data-action="combineGemD04"]'));res['geometry']['gemRecipe']=g
   need(all(g.values()),'Gem recipe action clipped '+str(g))
   click(recipes.locator(':scope > summary'))
   need(catalog.is_visible(),'Forge catalog did not restore')
   shot('09.04-forge-restored')
   final=save()
   need(initial['items']==final['items'] and initial['heroes'][0]['gearEnhancements']==final['heroes'][0]['gearEnhancements'],'Viewing changed player property')
   res['checks'].extend(['focused-operations','visible-action-geometry','repair-in-workshop','gem-recipe-disclosure','catalog-restored','read-only-visual-scope'])
  elif scope=='09.03':
   meta=json.loads((OUT/'09.03-fixture.json').read_text())
   res['fixture']='Prepared exact source chests and key; reuse CI391 non-chest evidence; no earned progression claim'
   def h():return next(x for x in save()['heroes'] if x['id']==hero)
   def shot(name):
    page.mouse.move(2,2);page.screenshot(path=str(OUT/(name+'.png')))
   view('inventory')
   root=page.locator('.inventory05-studio[data-inv05-tab="bag"]');root.wait_for(state='visible')
   res['useReceipts']=[]
   for x in meta['cases']:
    item=x['id'];kind=x['kind']
    tile=root.locator('[data-bag-item="'+item+'"]');click(tile)
    dialog=page.locator('.r3-bag-detail[open]');dialog.wait_for(state='visible')
    before=save();count=before['items'].count(item)
    need(count==1,'Expected single source consumable')
    btn=dialog.locator('[data-action="useItem"]')
    target=dialog.locator('[data-item-target="'+item+'"]')
    if target.count() and kind in ('restore','xp'):target.select_option(hero)
    need(dialog.locator('.inv09-use-preview').is_visible(),'Real effect preview missing '+kind)
    shot('09.03-'+kind+'-before')
    if kind in ('speed','lockedChest'):
     need(not btn.is_enabled() and dialog.locator('[data-inv09-use-blocked]').is_visible(),'Missing disabled condition '+kind)
     need(save()['items']==before['items'],'Disabled preview mutated items')
     res['useReceipts'].append({'kind':kind,'item':item,'blocked':True})
     click(dialog.locator('[data-bag-close]'));continue
    if kind in ('chest','keyedChest'):
     rewards=dialog.locator('.inv09-chest-rewards')
     need(rewards.get_attribute('open') is None,'Reward list must start collapsed')
     click(rewards.locator(':scope > summary'));shot('09.03-'+kind+'-rewards')
    click(btn)
    page.wait_for_function("id=>!JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).items.includes(id)",arg=item,timeout=15000)
    after=save();receipt={'kind':kind,'item':item,'consumed':count-after['items'].count(item)}
    need(receipt['consumed']==1,'Wrong consumption')
    if kind=='restore':
     need(h()['combatVitality']==meta['maxVitality'],'Incorrect restored vitality')
     receipt['vitality']=[next(z for z in before['heroes'] if z['id']==hero)['combatVitality'],h()['combatVitality']]
    if kind=='xp':
     need(h()['level']==x['expected']['level'] and h()['xp']==x['expected']['xp'],'XP awarded to wrong target or amount')
     receipt['level']=h()['level'];receipt['xp']=h()['xp']
    if kind=='ticket':
     need(after['gameplay']['fieldTripBonus']==before['gameplay']['fieldTripBonus']+1,'Ticket increment wrong')
     receipt['tickets']=after['gameplay']['fieldTripBonus']
    if kind=='resource':
     gain=after['resources']['gold']-before['resources']['gold']
     need(abs(gain-x['expected']['goldGain'])<=2,'Resource delta wrong '+str(gain))
     receipt['goldGain']=gain
    if kind in ('chest','keyedChest'):
     from collections import Counter
     gains=dict(Counter(after['items'])-Counter(before['items']))
     removed=dict(Counter(before['items'])-Counter(after['items']))
     expected={item:1}
     if x.get('keyId'):expected[x['keyId']]=1
     need(gains==x['gains'],'Source chest reward mismatch '+str(gains))
     need(removed==expected,'Unexpected chest/key debit '+str(removed))
     receipt['rewards']=gains;receipt['removed']=removed
    need(after['version']==4,'Save version changed')
    shot('09.03-'+kind+'-after')
    res['useReceipts'].append(receipt)
    if dialog.is_visible():click(dialog.locator('[data-bag-close]'))
    need(root.locator('[data-bag-item="'+item+'"]').count()==0,'Consumed item still in bag')
   res['checks'].extend(['source-chest-exact-quantity','missing-key-blocked','keyed-chest-exact-debit'])
  elif scope=='09.02':
   meta=json.loads((OUT/'09.02-fixture.json').read_text())
   res['registryAudit']=meta['audit'];res['capacityBoundary']=meta['limits']
   res['fixture']='Prepared full 500-slot bag, eight actual item groups, protected copy ledger, not earned progression'
   def shot(name):
    page.mouse.move(2,2);page.screenshot(path=str(OUT/(name+'.png')))
   view('inventory')
   root=page.locator('.inventory05-studio[data-inv05-tab="bag"]');root.wait_for(state='visible')
   cap=root.locator('.p03-capacity');need(cap.get_attribute('data-inv09-full')=='true' and '500/500' in cap.inner_text(),'Full bag indicator incorrect')
   initial=save()['items'][:];before=save()['d08Runtime']
   need(before.get('g01Loot',{}).get('boundBag',{}).get(meta['gear'])==1,'Actual save lost G01 binding')
   shot('09.02-full-bag')
   res['groupDetails']=[]
   for x in meta['groups']:
    click(root.locator('[data-bag-filter="'+x['group']+'"]'))
    tile=root.locator('[data-bag-item="'+x['id']+'"]');click(tile)
    dialog=page.locator('.r3-bag-detail[open]');dialog.wait_for(state='visible')
    shot('09.02-'+x['group']+'-detail')
    need(dialog.locator('h3').inner_text()==x['name'],'Wrong detail '+x['group'])
    need('×'+str(x['count']) in dialog.locator('.r3-bag-count').inner_text(),'Wrong stack or copy count')
    need(('ô xếp chồng' if x['type']=='vật phẩm' else 'ô riêng') in dialog.locator('.r3-bag-count').inner_text(),'Wrong capacity unit')
    im=dialog.locator('article img[data-item-art-id]').first
    need(im.evaluate("async e=>{await e.decode();return e.naturalWidth>0}"),'Missing item image')
    sales=dialog.locator('.inv09-sale-disclosure')
    if sales.count():need(sales.get_attribute('open') is None,'Secondary sale action exposed')
    if x['group'] in ('gear','artifact'):
     select=dialog.locator('[data-gear-copy]')
     need(select.locator('option').count()==3,'Missing copy choices')
     need('3 bản được bảo vệ' in dialog.locator('[data-inv09-protected]').inner_text(),'Protected count wrong')
     wanted=select.locator('option').last.get_attribute('value')
     select.select_option(wanted)
     need(select.input_value()==wanted and 'Khóa bán' in dialog.locator('[data-inv09-current-copy]').inner_text(),'Copy protection not displayed')
     shot('09.02-'+x['group']+'-closed')
     click(sales.locator(':scope > summary'))
     need(not sales.locator('[data-action="sellItem"]').is_enabled(),'Protected copy must not offer sale')
     shot('09.02-'+x['group']+'-protected')
    res['groupDetails'].append({'group':x['group'],'item':x['id'],'count':x['count']})
    click(dialog.locator('[data-bag-close]'))
   need(save()['items']==initial,'Viewing item details changed inventory')
   for name in ['gearCopies','artifactCopies','g01Loot']:
    need(save()['d08Runtime'][name]==before[name],'Viewing changed '+name)
   res['checks'].extend(['eight-item-groups','copy-protection','full-bag-capacity','registry-reconciliation','read-only-details'])
  elif scope=='09.01':
   meta=json.loads((OUT/'09.01-fixture.json').read_text());byid={x['id']:x for x in meta}
   res['fixture']='Prepared catalog inventory: '+str(len(meta))+' unique actual items, chest stack, not earned progression'
   def shot(name):
    page.mouse.move(2,2);page.screenshot(path=str(OUT/(name+'.png')))
   # Only the outstanding non-transaction disclosure from CI387; do not replay its army journey.
   click(page.locator('[data-hero-workspace-entry="formation"]').first)
   opt=page.locator('.h01-formation-options')
   need(opt.get_attribute('open') is None,'Formation options should start collapsed')
   click(opt.locator(':scope > summary'))
   need(opt.locator('[data-action="setReplenish"]').is_visible(),'Replenish option unavailable')
   shot('08.06-formation-options')
   click(opt.locator(':scope > summary'));res['checks'].append('08.06-options-disclosure')
   view('inventory')
   root=page.locator('.inventory05-studio[data-inv05-tab="bag"]');root.wait_for(state='visible')
   tiles=root.locator('.r3-bag-tile')
   initial=save()['items'][:]
   def ids_now():return tiles.evaluate_all("els=>els.map(e=>e.dataset.bagItem)")
   def full_page(name):
    need(tiles.count()==24,'Expected exactly 24 real item cards')
    geom=root.locator('.r3-bag-grid').evaluate("""async grid=>{const g=grid.getBoundingClientRect(),p=grid.closest('.ux170-bag-content').getBoundingClientRect(),tiles=[...grid.querySelectorAll('.r3-bag-tile')],inside=(r,b)=>r.left>=b.left-1&&r.top>=b.top-1&&r.right<=b.right+1&&r.bottom<=b.bottom+1;
      await Promise.all(tiles.map(e=>e.querySelector('.inv05-art-well>img')?.decode()));
      return {columns:getComputedStyle(grid).gridTemplateColumns.split(' ').length,rows:new Set(tiles.map(e=>Math.round(e.getBoundingClientRect().top))).size,tiles:tiles.map(e=>{const r=e.getBoundingClientRect(),im=e.querySelector('.inv05-art-well>img'),a=im.getBoundingClientRect(),n=e.querySelector('.inv05-item-name').getBoundingClientRect(),q=e.querySelector('.inv05-item-count'),hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return {id:e.dataset.bagItem,count:q.textContent.trim(),tier:e.dataset.tier,inside:inside(r,g)&&inside(r,p)&&r.bottom<=innerHeight+1&&r.top>=0,art:im.naturalWidth>0&&inside(a,r)&&a.bottom<=n.top+1,hit:!!hit&&(hit===e||e.contains(hit)),label:!!e.querySelector('.inv05-item-name').textContent.trim()}})}}
    """)
    shot(name);res.setdefault('inventoryGeometry',{})[name]=geom
    need(geom['columns']==6 and geom['rows']==4,'Expected six columns and four rows')
    need(all(x['inside'] and x['art'] and x['hit'] and x['label'] and x['tier'] and x['count']=='×'+str(byid[x['id']]['count']) for x in geom['tiles']),'Item art, count, rarity or geometry mismatch')
   full_page('09.01-bag-page-01');first=ids_now()
   click(root.locator('[data-action="catalogPage"][data-page-key="bagPage"][data-page="1"]'))
   full_page('09.01-bag-page-02');second=ids_now()
   need(not set(first)&set(second),'Repeated IDs on next page')
   click(root.locator('[data-action="catalogPage"][data-page-key="bagPage"][data-page="2"]'))
   third=ids_now();need(set(first+second+third)==set(byid) and len(first+second+third)==len(byid),'Pagination dropped or repeated items')
   shot('09.01-bag-page-03')
   click(root.locator('[data-bag-filter="chest"]'))
   need(root.locator('[data-bag-filter="chest"]').get_attribute('aria-pressed')=='true','Chest filter inactive')
   got=ids_now();want={x['id'] for x in meta if x['group']=='chest'}
   need(bool(got) and set(got)==want,'Chest filter incorrect')
   shot('09.01-bag-chest-filter')
   click(root.locator('[data-bag-filter="all"]'))
   target=next(x for x in meta if x['group']=='chest' and x['count']>=3)
   form=root.locator('form[data-form="native-bag-search"]')
   form.locator('input[name="query"]').fill(target['name'])
   click(form.locator('button[type="submit"]').first)
   need(target['id'] in ids_now(),'Name search failed')
   shot('09.01-bag-name-search')
   click(root.locator('[data-bag-item="'+target['id']+'"]'))
   dialog=page.locator('.r3-bag-detail[open]')
   need(dialog.locator('h3').inner_text()==target['name'],'Wrong selected item')
   shot('09.01-bag-detail')
   click(dialog.locator('[data-bag-close]'))
   form.locator('input[name="query"]').fill('zz-no-item-0901')
   click(form.locator('button[type="submit"]').first)
   need(tiles.count()==0 and root.locator('.r3-bag-grid .empty-state').is_visible(),'Missing empty state')
   shot('09.01-bag-empty')
   click(form.locator('button[name="clear"]'))
   need(ids_now()==first,'Clear search did not restore first page')
   need(save()['items']==initial,'Browsing mutated inventory')
   res['inventoryReceipt']={'unique':len(meta),'totalCopies':len(initial),'pageSizes':[len(first),len(second),len(third)],'chestStack':target['count'],'unchanged':True}
   res['checks'].extend(['6x4-grid','pagination','filter','name-search','item-popup','empty-clear','inventory-unchanged'])
  elif scope=='08.06':
   ids=json.loads((OUT/'08.06-fixture.json').read_text())
   def h():return next(x for x in save()['heroes'] if x['id']==hero)
   def conserved():return {i:save()['army'].get(i,0)+sum(x.get('sourceSquad',{}).get(i,0) for x in save()['heroes']) for i in ids}
   def shot(name):
    page.mouse.move(2,2);page.screenshot(path=str(OUT/(name+'.png')))
   click(page.locator('[data-hero-workspace-entry="formation"]').first)
   panel=page.locator('.h01-formation-workspace');panel.wait_for(state='visible')
   choose=panel.locator('[data-hero-formation-choice]');choose.select_option(ids[0])
   row=panel.locator('.v4-troop-row');need(row.count()==1,'Only selected troop should be visible')
   opt=panel.locator('.h01-formation-options')
   need(opt.get_attribute('open') is None,'Secondary formation options should be collapsed')
   start=conserved();before=h().get('sourceSquad',{}).copy()
   field=row.locator('[data-source-troop]');savebtn=row.locator('[data-action="setSourceTroops"]')
   limit=int(field.get_attribute('max'));need(0<limit<save()['army'][ids[0]],'Prepared reserve must exceed leadership limit')
   shot('08.06-formation-before')
   field.fill(str(limit+1));need(not savebtn.is_enabled(),'Overflow should disable save')
   need(conserved()==start and h().get('sourceSquad',{})==before,'Invalid draft mutated troops')
   shot('08.06-formation-overflow')
   click(row.get_by_role('button',name='Phối tối đa (chưa lưu)'))
   need(int(field.input_value())==limit and h().get('sourceSquad',{})==before,'Max draft changed saved army')
   shot('08.06-formation-draft')
   click(savebtn)
   page.wait_for_function("a=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).heroes.find(h=>h.id===a[0])?.sourceSquad?.[a[1]]===a[2]",arg=[hero,ids[0],limit])
   need(conserved()==start,'Assign lost troops')
   shot('08.06-formation-assigned')
   choose.select_option(ids[1])
   row=panel.locator('.v4-troop-row');field=row.locator('[data-source-troop]');savebtn=row.locator('[data-action="setSourceTroops"]')
   limit2=int(field.get_attribute('max'));n=min(100,limit2);need(n>0,'Replacement capacity missing')
   field.fill(str(n))
   need('Trả ' in row.locator('.h01-ga-troop-draft').inner_text(),'Replacement return warning missing')
   need(h()['sourceSquad'].get(ids[0])==limit,'Switch draft mutated saved squad')
   shot('08.06-formation-switch-draft')
   click(savebtn)
   page.wait_for_function("a=>{const h=JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).heroes.find(h=>h.id===a[0]);return h.sourceSquad?.[a[1]]===a[2]&&!h.sourceSquad?.[a[3]]}",arg=[hero,ids[1],n,ids[0]])
   need(conserved()==start,'Switch lost troops')
   shot('08.06-formation-switched')
   click(row.get_by_role('button',name='Trả hết quân (chưa lưu)'))
   need(h()['sourceSquad'].get(ids[1])==n,'Return draft changed saved army')
   click(row.locator('[data-action="setSourceTroops"]'))
   page.wait_for_function("id=>Object.values(JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).heroes.find(h=>h.id===id)?.sourceSquad||{}).every(n=>!n)",arg=hero)
   need(conserved()==start,'Return lost troops')
   shot('08.06-formation-returned')
   res['formationReceipt']={'units':ids,'totalBefore':start,'totalAfter':conserved(),'firstLimit':limit,'replacementLimit':limit2,'replacementCount':n,'finalSquad':h().get('sourceSquad',{})}
   res['checks'].extend(['single-selected-troop','capacity-validation','max-assign','switch-return-old','return-all'])
   click(opt.locator(':scope > summary'));need(opt.locator('[data-action="setReplenish"]').is_visible(),'Replenish option unavailable')
   shot('08.06-formation-options')
   res['checks'].append('options-disclosure')
  elif scope=='08.05':
   chosen=json.loads((OUT/'08.05-fixture.json').read_text())
   def h():return next(x for x in save()['heroes'] if x['id']==hero)
   def shot(name):
    page.mouse.move(2,2);page.screenshot(path=str(OUT/(name+'.png')))
   res['fixture']='Prepared level-100 hero with two real compatible gear and artifact copies'
   res['equipmentReceipts']=[]
   for case in chosen:
    slot,item=case['slot'],case['id'];artifact=slot=='artifact';ledger='artifactCopies' if artifact else 'gearCopies'
    if page.evaluate("location.hash")!='#heroes':view('heroes')
    click(page.locator('[data-hero-workspace-entry="gear"]').first)
    if artifact:click(page.locator('[data-live-hero-tab="artifacts"]'))
    cell=page.locator('[data-artifact-slot="artifact"][data-hero-gear-slot]' if artifact else '[data-hero-gear-slot="'+slot+'"]')
    need(cell.count()==1,'Missing unique equipment slot')
    if not artifact:
     need(page.locator('.p02-gear-grid>.p02-gear-cell').count()==9,'Nine gear slots required')
     geom=page.locator('.p02-gear-grid>.p02-gear-cell').evaluate_all("""els=>els.map(e=>{const a=e.querySelector('.h01-loadout-art').getBoundingClientRect(),b=e.querySelector('.hero-atelier-slot-label').getBoundingClientRect(),r=e.getBoundingClientRect();const p=e.closest('[data-live-hero-panel]').getBoundingClientRect(),f=e.closest('.hero-dossier').querySelector('.p02-hero-footer').getBoundingClientRect();return {inside:a.left>=r.left-1&&b.right<=r.right+1,separate:a.right<=b.left+1,viewport:r.top>=p.top-1&&r.bottom<=Math.min(p.bottom,f.top)+1}})""")
     shot('08.05-helmet-before')
     need(all(x['inside'] and x['separate'] and x['viewport'] for x in geom),'Nine gear slots must fit without clipping '+str(geom))
     res['loadoutGeometry']=geom
    shot('08.05-'+slot+'-before')
    if h()['equipment'].get(slot):
     click(cell);dialog=page.locator('#hero-gear-action-dialog[open]');dialog.wait_for(state='visible')
     click(dialog.get_by_role('button',name='Đổi / so sánh'))
    else:click(cell)
    page.wait_for_function("location.hash==='#inventory'")
    click(page.locator('[data-bag-item="'+item+'"]'))
    bag=page.locator('.r3-bag-detail[open]')
    select=bag.locator('[data-gear-copy="'+item+'"]');select.wait_for(state='visible')
    ids=save()['d08Runtime'][ledger]['bag'][item]
    need(len(ids)>=2,'Missing duplicate copies')
    wanted=ids[-1];select.select_option(wanted)
    need(select.input_value()==wanted,'Copy selection was not retained')
    comparison=bag.locator('.native-comparison')
    need(comparison.get_attribute('open') is None,'Comparison should start closed')
    click(comparison.locator('summary'))
    need(comparison.locator('.native-comparison-card').count()==2,'Missing two comparison cards')
    shot('08.05-'+slot+'-compare')
    geom=comparison.evaluate("""el=>{const d=el.closest('dialog').getBoundingClientRect(),cards=[...el.querySelectorAll('.native-comparison-card')],a=cards[0].getBoundingClientRect(),b=cards[1].getBoundingClientRect(),c=el.parentElement.querySelector('[data-action="equip"]').getBoundingClientRect();const inside=r=>r.left>=d.left-1&&r.right<=d.right+1&&r.top>=d.top-1&&r.bottom<=d.bottom+1;return {bothInside:inside(a)&&inside(b),sideBySide:a.right<=b.left+1,actionInside:inside(c)}}""")
    need(all(geom.values()),'Opened comparison clipped '+slot+' '+str(geom))
    res.setdefault('comparisonGeometry',{})[slot]=geom
    click(bag.locator('[data-action="equip"]'))
    page.wait_for_function("a=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).d08Runtime[a[0]].equipped[a[1]]?.[a[2]]===a[3]",arg=[ledger,hero,slot,wanted])
    if bag.is_visible():click(bag.locator('[data-bag-close]'))
    view('heroes')
    cell.wait_for(state='visible');shot('08.05-'+slot+'-equipped')
    click(cell);dialog=page.locator('#hero-gear-action-dialog[open]');dialog.wait_for(state='visible')
    need(dialog.locator('.g08-artifact-action-art').count()==1,'Original item art missing from equipped action')
    shot('08.05-'+slot+'-actions')
    click(dialog.get_by_role('button',name='Đổi / so sánh'))
    page.wait_for_function("location.hash==='#inventory'")
    click(page.locator('[data-bag-item="'+item+'"]'))
    bag=page.locator('.r3-bag-detail[open]')
    remaining=save()['d08Runtime'][ledger]['bag'][item]
    chosenOther=next(x for x in remaining if x!=wanted)
    sel=bag.locator('[data-gear-copy="'+item+'"]')
    if sel.count():sel.select_option(chosenOther)
    click(bag.locator('[data-action="equip"]'))
    page.wait_for_function("a=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).d08Runtime[a[0]].equipped[a[1]]?.[a[2]]===a[3]",arg=[ledger,hero,slot,chosenOther])
    need(wanted in save()['d08Runtime'][ledger]['bag'][item],'Swap lost first copy')
    if bag.is_visible():click(bag.locator('[data-bag-close]'))
    view('heroes');click(cell);dialog=page.locator('#hero-gear-action-dialog[open]')
    click(dialog.get_by_role('button',name='Tháo về túi'))
    page.wait_for_function("a=>!JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).heroes.find(h=>h.id===a[0])?.equipment?.[a[1]]",arg=[hero,slot])
    need(all(x in save()['d08Runtime'][ledger]['bag'][item] for x in [wanted,chosenOther]),'Unequip lost copy')
    shot('08.05-'+slot+'-unequipped')
    res['equipmentReceipts'].append({'slot':slot,'item':item,'first':wanted,'second':chosenOther,'bothReturned':True})
   res['checks'].extend(['nine-slots','gear-exact-copy-swap-unequip','artifact-exact-copy-swap-unequip','original-art-comparison'])
  elif scope=='08.04':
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
