"""HERO01 real offline workspace review. Reuse full-options fixture, not earned progression.
All clicks go through the current HTML, no synthetic states or changed gameplay."""
import json, os, traceback, hashlib, subprocess
from pathlib import Path
from datetime import datetime,timezone
from playwright.sync_api import sync_playwright
from visual_audit_studio import VisualAuditStudio
OUT=Path('qa/hero01-evidence');OUT.mkdir(parents=True,exist_ok=True)
RAW=Path('qa/perf-evidence/full-options.json')
URL=Path('dist/offline.html').resolve().as_uri()
r={'head':os.environ.get('GITHUB_SHA'),'status':'FAIL','errors':[],'views':{},'growth':[]}
def need(ok,msg):
 if not ok:raise AssertionError(msg)
def click(p,selector):
 b=p.locator(selector).first
 # Use actual disclosure controls, never force clicks on hidden children.
 if b.count() and not b.is_visible():
  group=b.evaluate("el=>el.closest('.hero01-nav-links[hidden]')?.closest('.hero01-nav-group')?.querySelector('[data-hero-workspace-entry]')?.dataset.heroWorkspaceEntry||''")
  if group:p.locator('[data-hero-workspace-entry="'+group+'"]').click();b=p.locator(selector).first
  elif b.evaluate("el=>!!el.closest('.hero-roster-panel[hidden]')"):p.locator('[data-hero-roster-toggle]').click();b=p.locator(selector).first
 b.wait_for(state='visible',timeout=15000);b.scroll_into_view_if_needed(timeout=10000)
 hit=b.evaluate("""el=>{const r=el.getBoundingClientRect(),h=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return {ok:!!h&&(h===el||el.contains(h))&&!el.disabled,w:r.width,h:r.height,hitTag:h?.tagName,hitClass:String(h?.className||'').slice(0,140),hitText:(h?.textContent||'').trim().slice(0,80),targetClass:String(el.className||'').slice(0,140),x:r.x,y:r.y};}""")
 need(hit['ok'],'Blocked real click '+selector+': '+str(hit));b.click(timeout=10000)
def raster_stage(loc):
 return loc.evaluate("""async el=>{const im=el.parentElement.querySelector('img'),a=el.getBoundingClientRect(),b=im.getBoundingClientRect(),style=getComputedStyle(el),url=style.backgroundImage.slice(4,-1).replace(/^["']|["']$/g,''),asset=new Image();asset.src=url;await asset.decode();return {element:el.dataset.h01Art,width:a.width,height:a.height,portraitWidth:b.width,portraitHeight:b.height,decoded:im.complete&&im.naturalWidth>0,artDecoded:asset.naturalWidth>0&&asset.naturalHeight>0,pointer:style.pointerEvents,render:el.dataset.render,svg:el.querySelectorAll('svg').length,motion:style.animationName,decorative:el.getAttribute('aria-hidden')==='true',canvas:el.querySelectorAll('canvas').length};}""")
def raster_fx(loc,expected_action,kind,result,grid,frames,duration):
 loc.wait_for(state='visible',timeout=3500)
 loc.page.wait_for_function("action=>{const e=[...document.querySelectorAll('.h01-raster-fx')].find(x=>x.dataset.h01FxAction===action);return e?.dataset.decoded==='true'}",arg=expected_action,timeout=2500)
 data=loc.evaluate("""el=>({action:el.dataset.h01FxAction,kind:el.dataset.h01FxKind,result:el.dataset.h01FxResult,duration:+el.dataset.h01FxDuration,grid:+el.dataset.h01FxGrid,frames:+el.dataset.h01FxFrames,frame:+el.dataset.h01FxFrame,decoded:el.dataset.decoded,render:el.dataset.render,pointer:getComputedStyle(el).pointerEvents,background:getComputedStyle(el).backgroundImage.startsWith('url('),svg:el.querySelectorAll('svg').length,canvas:el.querySelectorAll('canvas').length})""")
 need(data['action']==expected_action and data['kind']==kind and data['result']==result and data['duration']==duration and data['grid']==grid and data['frames']==frames and data['decoded']=='true' and data['render']=='atlas' and data['pointer']=='none' and data['background'] and data['svg']==0 and data['canvas']==0,'Invalid raster FX: '+str(data))
 loc.page.wait_for_function("a=>{const e=[...document.querySelectorAll('.h01-raster-fx')].find(x=>x.dataset.h01FxAction===a.action);return e&&+e.dataset.h01FxFrame>a.frame}",arg=data,timeout=1500)
 data['advancedFrame']=int(loc.get_attribute('data-h01-fx-frame'))
 return data
# Isolated roster-only scope: retain previous HERO01 receipts instead of
# replaying growth, forge, combat, cultivation or the locked quest group.
if os.environ.get('DACKY_PLAYER_SCOPE')=='07.01':
 receipt={'head':os.environ.get('GITHUB_SHA'),'status':'FAIL','scope':'07.01','errors':[],'networkAttempts':[],'localDependencies':[]}
 offline=Path('dist/offline.html').resolve()
 receipt.update(htmlBytes=offline.stat().st_size,sha256=hashlib.sha256(offline.read_bytes()).hexdigest())
 try:
  source="""
import {HEROES} from './src/catalog.js';
import {premiumHeroPortrait,premiumHeroPresentation,heroStaticBinding} from './src/premium-art.js';
const rows=HEROES.filter(h=>h.mobileSourceId).map(h=>({id:h.id,source:String(h.mobileSourceId),name:h.name,occupation:h.mobileOccupation||h.role,quality:String(h.mobileQuality??h.quality),art:premiumHeroPresentation(h)?'dedicated':heroStaticBinding(h)?.kind||(premiumHeroPortrait(h)?'source':'category'),path:premiumHeroPortrait(h)||null}));
console.log(JSON.stringify(rows));
"""
  rows=json.loads(subprocess.check_output(['node','--input-type=module','-e',source],text=True).strip().splitlines()[-1])
  need(len(rows)==482 and len({x['source'] for x in rows})==482 and len({x['id'] for x in rows})==482,'Expected 482 unique canonical IDs')
  need(all(x['name'] and x['occupation'] and x['quality'] for x in rows),'Missing identity fields')
  counts={}
  for x in rows:counts[x['art']]=counts.get(x['art'],0)+1
  receipt['catalog']={'count':len(rows),'artKinds':counts,'uniquePortraitPaths':len({x['path'] for x in rows if x['path']})}
  with sync_playwright() as pw:
   browser=pw.chromium.launch(executable_path='/usr/bin/google-chrome',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
   ctx=browser.new_context(viewport={'width':1280,'height':720},service_workers='block',offline=True)
   p=ctx.new_page()
   p.on('pageerror',lambda e:receipt['errors'].append(str(e)))
   p.on('console',lambda m:receipt['errors'].append(m.text[:500]) if m.type=='error' else None)
   def request(req):
    url=req.url.split('#')[0]
    if url.startswith(('http:','https:','ws:','wss:')):receipt['networkAttempts'].append(url)
    elif url.startswith('file:') and url!=URL:receipt['localDependencies'].append(url)
   p.on('request',request)
   p.goto(URL,wait_until='domcontentloaded',timeout=90000)
   p.locator('#new-city-name').fill('QA Danh sách',timeout=60000)
   p.locator('form[data-form="new-game"] button').first.click()
   p.locator('.art01-guide').wait_for(timeout=60000)
   click(p,'#primary-nav [data-view="heroes"]')
   if p.locator('[data-hero-roster-toggle]').count():click(p,'[data-hero-roster-toggle]')
   p.locator('.hero-roster-choice').first.wait_for(state='visible',timeout=30000)
   owned=p.locator('.hero-roster-choice').first.get_attribute('data-select-hero')
   click(p,'.hero-roster-choice')
   need(p.locator('.hero-dossier').get_attribute('data-p02-hero')==owned,'Owned hero selection mismatch')
   p.screenshot(path=str(OUT/'07.01-owned-selection.png'))
   click(p,'[data-open-hero-support]')
   p.locator('.p02-recruit-card').first.wait_for(state='visible')
   def read_cards():
    cards=p.locator('.p02-recruit-card').evaluate_all("""async els=>Promise.all(els.map(async e=>{const im=e.querySelector('.hero-recruit-art');if(im){try{await im.decode()}catch{}}return {id:e.dataset.p02Hero,source:e.dataset.recruitSourceId,name:e.querySelector('.hero-recruit-caption>b')?.textContent,occupation:e.dataset.recruitOccupation,quality:e.dataset.recruitQuality,art:e.dataset.p02ArtKind,decoded:!!im&&im.naturalWidth>0};}))""")
    expected={x['source']:x for x in rows}
    need(all(x['source'] in expected and x['id']==expected[x['source']]['id'] and x['name']==expected[x['source']]['name'] and x['occupation']==expected[x['source']]['occupation'] and x['quality']==expected[x['source']]['quality'] and x['decoded'] for x in cards),'Card identity or art mismatch '+str(cards))
    return cards
   first=read_cards()
   receipt['page1']=first
   need(len(first)==6 and '482' in p.locator('.hero-recruit-content .catalog-pages').inner_text(),'Roster total/pagination')
   p.screenshot(path=str(OUT/'07.01-roster-page1.png'))
   click(p,'.hero-recruit-content [data-page-key="heroPage"][data-page="1"]')
   second=read_cards()
   receipt['page2']=second
   need(not ({x['source'] for x in first}&{x['source'] for x in second}),'Page overlap')
   p.screenshot(path=str(OUT/'07.01-roster-page2.png'))
   # Source ID is exact, not substring matching (first and last actual IDs).
   for expected in (rows[0],rows[-1]):
    requested='#'+expected['source']
    p.locator('#hero-recruit-query').fill(requested)
    click(p,'[data-hero-recruit-search]')
    # Inspect applied query and resulting source IDs before asserting.
    found=read_cards()
    applied=p.locator('.hero-recruit-grid').get_attribute('data-recruit-query')
    detail={'requested':requested,'applied':applied,'input':p.locator('#hero-recruit-query').input_value(),'found':[x['source'] for x in found]}
    receipt.setdefault('exactSearchAttempts',[]).append(detail)
    p.screenshot(path=str(OUT/('07.01-search-'+expected['source']+'.png')))
    need(applied==requested and len(found)==1 and found[0]['source']==expected['source'],'Exact ID search mismatch '+json.dumps(detail,ensure_ascii=False))
   p.screenshot(path=str(OUT/'07.01-exact-id.png'))
   p.locator('#hero-recruit-query').fill('')
   p.locator('#hero-recruit-query').press('Enter')
   target=rows[0];p.locator('#hero-recruit-quality').select_option(target['quality'])
   p.locator('#hero-recruit-profession').select_option(target['occupation'])
   filtered=read_cards();expected_count=sum(x['quality']==target['quality'] and x['occupation']==target['occupation'] for x in rows)
   need(expected_count>0 and len(filtered)==min(6,expected_count) and all(x['quality']==target['quality'] and x['occupation']==target['occupation'] for x in filtered),'Combined filters mismatch')
   need(('· '+str(expected_count)+' thần tiên') in p.locator('.hero-recruit-content .catalog-pages').inner_text(),'Filtered total mismatch')
   p.screenshot(path=str(OUT/'07.01-filter.png'))
   p.locator('#hero-recruit-query').fill('#000000000');p.locator('#hero-recruit-query').press('Enter')
   need(p.locator('.hero-empty-note').is_visible() and p.locator('.p02-recruit-card').count()==0,'Empty search mismatch')
   need(not receipt['errors'] and not receipt['networkAttempts'] and not receipt['localDependencies'],'Offline runtime errors')
   receipt['checks']={'ownedSelection':owned,'page1':first,'page2':second,'exactIds':[rows[0]['source'],rows[-1]['source']],'combinedFilterCount':expected_count,'emptySearch':True}
   ctx.close();browser.close()
  receipt['status']='PASS'
 except Exception as e:
  receipt['failure']=str(e);traceback.print_exc()
 finally:
  (OUT/'07.01-receipt.json').write_text(json.dumps(receipt,ensure_ascii=False,indent=2))
  print('PLAYER 07.01 '+json.dumps(receipt,ensure_ascii=False))
 raise SystemExit(0 if receipt['status']=='PASS' else 1)
# 07.02–03: exact existing transaction controls; do not repeat accepted roster or quests.
if os.environ.get('DACKY_PLAYER_SCOPE') in ('07.02','07.04'):
 visual_only=os.environ.get('DACKY_PLAYER_SCOPE')=='07.04'
 resume_r2=not visual_only and os.environ.get('DACKY_RECRUITMENT_R2_RESUME')=='1'
 receipt={'head':os.environ.get('GITHUB_SHA'),'status':'FAIL','scope':'07.04 visual/assignment resume' if visual_only else '07.02–07.03','fixture':'Prepared canonical saves; not earned progression','errors':[],'networkAttempts':[],'localDependencies':[],'checks':{}}
 offline=Path('dist/offline.html').resolve()
 receipt.update(htmlBytes=offline.stat().st_size,sha256=hashlib.sha256(offline.read_bytes()).hexdigest())
 try:
  source="""
import * as E from './src/engine.js';
import {HEROES,ITEMS} from './src/catalog.js';
import {rosterCapacity,recruitmentOffers} from './src/hero-rules-d01.js';
import {recordD07} from './src/d07-runtime.js';
const now=Date.now(),defs=HEROES.filter(h=>h.mobileSourceId),act=(s,type,data={})=>E.doAction(s,{type,...data},now);
const refill=s=>{s.resources.gold=Math.min(100000,E.storageCapacity(s,'gold'));s.resources.jade=100;return s;};
function fresh(name,manor=4){
 let s=E.createNewGame(name,now);Object.assign(s.levels,{citadel:12,storehouse:12,market:8,altar:8,manor,hostel:8});
 s.heroes[0].highestLevel=65;s.gameplay.questVouchers=3000;s.gameplay.recruitmentRefresh=-1;refill(s);return E.migrateSave(s,now);
}
const identity=h=>({id:h.id,source:String(h.mobileSourceId),name:h.name});
let s=fresh('QA Chiêu mộ');
const paid=defs.find(h=>{const q=E.quoteHeroRecruitment(s,h,now);return !q.owned&&q.grade<=2&&q.available;});
if(!paid)throw Error('No payable direct candidate');
const first=E.quoteHeroRecruitment(s,paid,now);
let preview=act(structuredClone(s),'recruit',{heroId:paid.id}),repeat=E.quoteHeroRecruitment(preview,paid,now);
if(!repeat.available||!repeat.owned)throw Error('Repeat quote not ready');
preview=act(preview,'recruit',{heroId:paid.id});
const afterRefresh=act(structuredClone(preview),'refreshRecruitment');
const earned=defs.find(h=>!afterRefresh.heroes.some(x=>x.id===h.id)&&E.quoteEarnedHero(afterRefresh,h.id,now)?.available);
if(!earned)throw Error('No available earned candidate');
const eQuote=E.quoteEarnedHero(afterRefresh,earned.id,now);
const afterEarned=act(structuredClone(afterRefresh),'recruitEarned',{heroId:earned.id});
const huntEntry=defs.find(h=>!afterEarned.heroes.some(x=>x.id===h.id)&&E.quoteHeroHunt(afterEarned,h.id,now)?.offer);
if(!huntEntry)throw Error('No available hunt entry');
let full=fresh('QA Phủ đầy',1);
while(full.heroes.length<rosterCapacity(full)){
 refill(full);
 const h=defs.find(h=>{const q=E.quoteHeroRecruitment(full,h,now);return !q.owned&&q.grade<=2&&q.available;});
 if(!h)throw Error('Cannot prepare full roster via canonical actions');
 full=act(full,'recruit',{heroId:h.id});
}
refill(full);full=E.migrateSave(full,now);
const blocked=defs.find(h=>{const q=E.quoteHeroRecruitment(full,h,now);return !q.owned&&q.grade<=2&&q.unlocked;});
const owned=defs.find(h=>{const q=E.quoteHeroRecruitment(full,h,now);return q.owned&&q.available;});
if(!blocked||!owned||E.quoteHeroRecruitment(full,blocked,now).available)throw Error('Full roster fixture invalid');
let hunt=fresh('QA Săn thần tiên');
const target=defs.find(h=>!hunt.heroes.some(x=>x.id===h.id)&&E.quoteHeroHunt(hunt,h.id,now)?.mandatory&&E.quoteHeroHunt(hunt,h.id,now)?.earned.available&&E.quoteHeroHunt(hunt,h.id,now)?.row.sourceOccupation==='Giáp sĩ');
if(!target)throw Error('No hunt fixture candidate');
const highHeroes=defs.filter(h=>['Tát Cường','Tát Kiên','Tiểu Tài Thần'].includes(h.name));
if(highHeroes.length!==3)throw Error('Missing high-level grade-2 records');
const early=E.createNewGame('QA fresh gate',now);Object.assign(early.levels,{altar:1,manor:1,market:1,hostel:1});early.resources.gold=100000;early.resources.jade=100;early.gameplay.questVouchers=3000;
for(const h of highHeroes){
 if(E.quoteHeroRecruitment(early,h,now).available||E.quoteEarnedHero(early,h.id,now).available||E.quoteStarterHero(early,h.id,now).available)throw Error('High-level fresh acquisition bypass '+h.name);
 for(const type of ['recruit','recruitEarned','redeemHeroHunt']){let denied=false;try{act(structuredClone(early),type,{heroId:h.id});}catch{denied=true;}if(!denied)throw Error('Fresh transaction bypass '+type+' '+h.name);}
}
if(E.quoteEarnedHero(hunt,target.id,now).available)throw Error('Strong voucher bypass');
hunt=act(hunt,'selectHeroHunt',{heroId:target.id});
let hq=E.quoteHeroHunt(hunt,target.id,now);
if(E.quoteEarnedHero(hunt,target.id,now).available||hq.challengeReady)throw Error('Selection bypass');
for(const g of hq.goals)for(let i=0;i<g.need;i++)recordD07(hunt,g.event,{level:Math.max(9,g.min||0),target:'fixture-'+g.event+'-'+i,at:now});
hq=E.quoteHeroHunt(hunt,target.id,now);
if(!hq.routeReady||!E.quoteEarnedHero(hunt,target.id,now).available)throw Error('Prepared hunt not ready');
let summon=fresh('QA Thần lệnh');
const summonIds=Object.fromEntries(['6156','8993','6304'].map(id=>[id,ITEMS.find(x=>String(x.mobileSourceId)===id)?.id]));
if(Object.values(summonIds).some(x=>!x))throw Error('Missing source item fixture');
summon.items.push(...Object.values(summonIds));
const commonHero=defs.find(h=>String(h.mobileSourceId)==='loi-chan-tu'),legendHero=defs.find(h=>String(h.mobileSourceId)==='thai-thuong-lao-quan');
if(!commonHero||!legendHero||summon.heroes.some(h=>h.id===commonHero.id))throw Error('Invalid summon fixture');
let legend=act(structuredClone(summon),'selectHeroHunt',{heroId:legendHero.id});
console.log(JSON.stringify({now,s,paid:identity(paid),first,repeat,earned:identity(earned),earnedCost:eQuote.offer.costVouchers,huntEntry:identity(huntEntry),offersBefore:recruitmentOffers(preview,HEROES,now),offersAfter:recruitmentOffers(afterRefresh,HEROES,now),full,cap:rosterCapacity(full),blocked:identity(blocked),owned:identity(owned),hunt,target:identity(target),huntCost:hq.need,huntCount:hq.challengeCount,highLevelFreshBlocked:highHeroes.map(identity),summon,summonIds,commonHero:identity(commonHero),legend,legendHero:identity(legendHero)}));
"""
  f=json.loads(subprocess.check_output(['node','--input-type=module','-e',source],text=True).strip().splitlines()[-1])
  with sync_playwright() as pw:
   browser=pw.chromium.launch(executable_path='/usr/bin/google-chrome',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
   def prepared(payload,view='heroes'):
    ctx=browser.new_context(viewport={'width':1280,'height':720},service_workers='block',offline=True)
    p=ctx.new_page()
    p.on('pageerror',lambda e:receipt['errors'].append(str(e)))
    p.on('console',lambda m:receipt['errors'].append(m.text[:500]) if m.type=='error' else None)
    def request(req):
     url=req.url.split('#')[0]
     if url.startswith(('http:','https:','ws:','wss:')):receipt['networkAttempts'].append(url)
     elif url.startswith('file:') and url!=URL:receipt['localDependencies'].append(url)
    p.on('request',request)
    p.clock.set_fixed_time(datetime.fromtimestamp(f['now']/1000,tz=timezone.utc))
    raw=json.dumps(payload,ensure_ascii=True)
    p.add_init_script("if(!localStorage.getItem('dacky-mobile-save-v1'))localStorage.setItem('dacky-mobile-save-v1',"+json.dumps(raw)+");")
    p.goto(URL+'#'+view,wait_until='domcontentloaded',timeout=90000)
    p.locator('#primary-nav [data-view="'+view+'"]').wait_for(state='visible',timeout=60000)
    if view=='heroes':
     p.locator('[data-open-hero-support]').wait_for(state='visible',timeout=30000)
     click(p,'[data-open-hero-support]')
     p.locator('.p02-recruit-card').first.wait_for(state='visible')
    return ctx,p
   def saved(p):return p.evaluate("JSON.parse(localStorage.getItem('dacky-mobile-save-v1'))")
   def hero(s,id):return next((x for x in s['heroes'] if x['id']==id),None)
   def find(p,h):
    p.locator('#hero-recruit-query').fill('#'+h['source'])
    p.locator('#hero-recruit-query').press('Enter')
    card=p.locator('.p02-recruit-card[data-p02-hero="'+h['id']+'"]')
    card.wait_for(state='visible')
    need(p.locator('.p02-recruit-card').count()==1,'Unexpected search result')
    return card
   def snap07(p,name):p.screenshot(path=str(OUT/(name+'.png')),animations='allow',timeout=20000)
   def wait_owned(p,id):p.wait_for_function("id=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).heroes.some(h=>h.id===id)",arg=id)
   if resume_r2:
    prior=json.loads(Path('qa/recruitment-r2-prior/07.02-receipt.json').read_text())
    need(prior.get('head')=='2d36ef7aa03b9b18285a33ff0d8ab777d42cbfce' and prior.get('sha256')=='b12f06e6103d8d64cfe08d1cd2a8167e17528f114617596cd205e6cb45946297','Prior exact receipt mismatch')
    need(not prior.get('errors') and not prior.get('networkAttempts') and not prior.get('localDependencies'),'Prior native errors')
    expected={'direct','repeat','refresh','earned','huntEntry'}
    need(expected.issubset(prior.get('checks',{})),'Incomplete inherited transactions')
    receipt['inherited']={'run':52732388212,'head':prior['head'],'sha256':prior['sha256'],'checks':{k:prior['checks'][k] for k in sorted(expected)}}
   else:
    ctx,p=prepared(f['s'])
    if visual_only:
     def face_info(loc):
      return loc.evaluate("""async im=>{await im.decode();const css=getComputedStyle(im),a=im.getBoundingClientRect(),p=im.parentElement.getBoundingClientRect();return {key:im.dataset.heroFaceCrop||'',variant:im.dataset.heroArtVariant||'dedicated',decoded:im.naturalWidth>0,fit:css.objectFit,viewBox:css.objectViewBox,transform:css.transform,within:a.top>=p.top-.5&&a.bottom<=p.bottom+.5&&a.left>=p.left-.5&&a.right<=p.right+.5}}""")
     gallery=p.locator('.p02-recruit-card .hero-recruit-art')
     faces=[face_info(gallery.nth(i)) for i in range(gallery.count())]
     need(len(faces)==6 and all(x['key'] and x['decoded'] and x['fit']=='contain' and x['viewBox'].startswith('inset(') and x['within'] for x in faces),'Gallery source crop failure '+str(faces))
     receipt['checks']['galleryFaces']=faces
     snap07(p,'07.04-gallery-faces')
     other=find(p,f['earned']);other_face=face_info(other.locator('.hero-recruit-art'))
     need(other_face['key'] and other_face['viewBox'].startswith('inset(') and other_face['within'],'Second source face failure '+str(other_face))
     receipt['checks']['secondFace']=other_face
     snap07(p,'07.04-avatar-second')
    h=f['paid'];card=find(p,h);btn=card.locator('[data-action="recruit"]')
    need(card.get_attribute('data-h01-recruit-state')=='ready' and btn.is_enabled(),'Ready candidate state')
    if visual_only:
     art=face_info(card.locator('.hero-recruit-art'))
     need(art['decoded'] and art['fit']=='contain' and art['transform']=='none' and art['within'] and art['key'] and art['viewBox'].startswith('inset(') and art['variant'] in ('full','dedicated'),'Face source presentation '+str(art))
     receipt['checks']['avatar']=art
     snap07(p,'07.04-avatar-ready')
    else:snap07(p,'07.02-unowned-ready')
    before=saved(p);btn.click();wait_owned(p,h['id']);after=saved(p)
    need(len(after['heroes'])==len(before['heroes'])+1,'Recruit count')
    need(before['resources']['gold']-after['resources']['gold']==f['first']['gold'] and before['resources']['jade']-after['resources']['jade']==f['first']['jade'],'Direct debit mismatch')
    need(card.get_attribute('data-h01-recruit-state')=='owned' and '10 mảnh' in btn.inner_text(),'Owned state/shard label')
    if visual_only:
     reveal=p.locator('[data-studio-recruit-reveal="'+h['id']+'"]')
     reveal.wait_for(state='visible',timeout=3000)
     p.wait_for_timeout(530)
     layers=reveal.locator('img').evaluate_all("""async imgs=>Promise.all(imgs.map(async im=>{try{await im.decode()}catch{}return {class:im.className,decoded:im.complete&&im.naturalWidth>0,embedded:im.src.startsWith('data:')}}))""")
     need(len(layers)==16 and all(x['decoded'] and x['embedded'] for x in layers),'Reveal raster layer decode/embed '+str(layers))
     receipt['checks']['summonRaster']=layers
     snap07(p,'07.04-summon-reveal')
     receipt['checks']['summon']={'id':h['id'],'layers':reveal.locator('img').count(),'nonblocking':reveal.evaluate("e=>getComputedStyle(e).pointerEvents==='none'")}
     need(receipt['checks']['summon']['nonblocking'],'Reveal intercepts input')
     reveal.wait_for(state='detached',timeout=3500)
     snap07(p,'07.04-avatar-owned')
     click(p,'.hero-support-drawer > summary')
     click(p,'[data-select-hero="'+h['id']+'"]')
     dossier=p.locator('.hero-dossier[data-p02-hero="'+h['id']+'"]')
     dossier.wait_for(state='visible')
     need(dossier.locator('.portrait-source img').first.is_visible() and dossier.locator('.native-final-stats [data-h01-stat="leadership"]').is_visible(),'Dossier portrait/leadership absent')
     snap07(p,'07.04-dossier')
     receipt['checks']['dossier']={'id':h['id'],'stats':dossier.locator('.native-final-stats [data-h01-stat]').count(),'vitals':dossier.locator('.native-vitality-grid').inner_text()}
     previous=bool(hero(saved(p),h['id']).get('assigned'))
     assign=dossier.locator('[data-action="assignHero"]')
     need(assign.is_enabled(),'Priority toggle unavailable')
     assign.click()
     p.wait_for_function("x=>Boolean(JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).heroes.find(h=>h.id===x.id)?.assigned)===x.value",arg={'id':h['id'],'value':not previous})
     receipt['checks']['assignment']={'before':previous,'after':not previous,'status':dossier.get_attribute('data-p02-status')}
     snap07(p,'07.05-priority-toggle')
     need(not receipt['errors'] and not receipt['networkAttempts'] and not receipt['localDependencies'],'Offline visual errors')
     receipt['status']='PASS'
     ctx.close();browser.close()
     raise SystemExit(0)
    snap07(p,'07.02-owned-after')
    receipt['checks']['direct']={'hero':h,'gold':f['first']['gold'],'jade':f['first']['jade'],'count':len(after['heroes'])}
    # Owned/unowned filters on the same exact profile.
    p.locator('#native-recruit-status').select_option('unowned')
    need(p.locator('.p02-recruit-card').count()==0,'Owned candidate leaked into unowned filter')
    p.locator('#native-recruit-status').select_option('owned')
    card.wait_for(state='visible')
    before=saved(p);shards=hero(before,h['id']).get('shards',0)
    need(btn.is_enabled(),'Owned repeat unavailable')
    btn.click();p.wait_for_function("a=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).heroes.find(h=>h.id===a.id)?.shards===a.shards",arg={'id':h['id'],'shards':shards+10})
    after=saved(p)
    need(len(after['heroes'])==len(before['heroes']) and sum(x['id']==h['id'] for x in after['heroes'])==1,'Duplicate hero')
    need(before['resources']['gold']-after['resources']['gold']==f['repeat']['gold'] and before['resources']['jade']-after['resources']['jade']==f['repeat']['jade'],'Shard debit mismatch')
    snap07(p,'07.02-shards')
    receipt['checks']['repeat']={'hero':h['id'],'shards':10,'countUnchanged':True,'gold':f['repeat']['gold'],'jade':f['repeat']['jade']}
    p.locator('#native-recruit-status').select_option('all')
    p.locator('#hero-recruit-query').fill('');p.locator('#hero-recruit-query').press('Enter')
    guest=p.locator('.hero-guest')
    if not guest.evaluate('e=>e.open'):guest.locator(':scope > summary').click()
    refresh=guest.locator('[data-action="refreshRecruitment"]')
    need(refresh.is_enabled(),'Guest refresh unavailable')
    before=saved(p);refresh.click()
    p.wait_for_function("day=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).gameplay.recruitmentRefresh===day",arg=f['now']//86400000)
    after=saved(p)
    need(before['resources']['gold']-after['resources']['gold']==50,'Refresh debit')
    if not guest.evaluate('e=>e.open'):guest.locator(':scope > summary').click()
    need(refresh.is_disabled(),'Refresh repeated within same day')
    snap07(p,'07.03-guest-refresh')
    receipt['checks']['refresh']={'gold':50,'repeatDisabled':True,'offersBefore':f['offersBefore'],'offersAfter':f['offersAfter']}
    e=f['earned'];card=find(p,e);exchange=card.locator('[data-action="recruitEarned"]')
    need(exchange.is_enabled(),'Earned quote unavailable')
    snap07(p,'07.03-exchange-ready')
    before=saved(p);exchange.click();wait_owned(p,e['id']);after=saved(p)
    need(before['gameplay']['questVouchers']-after['gameplay']['questVouchers']==f['earnedCost'],'Voucher debit mismatch')
    need(len(after['heroes'])==len(before['heroes'])+1 and after['d08Runtime']['earnedShop']['heroUsed'],'Earned recruit quota')
    need(exchange.is_disabled(),'Second earned hero exchange enabled')
    snap07(p,'07.03-exchange-settled')
    receipt['checks']['earned']={'hero':e,'cost':f['earnedCost'],'dailyHeroUsed':True}
    entry=f['huntEntry'];card=find(p,entry);before=saved(p)
    card.locator('[data-action="selectHeroHunt"]').click()
    p.wait_for_function("id=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).d08Runtime.heroHunt?.active===id",arg=entry['id'])
    p.locator('.p09-hunt-route').wait_for(state='visible',timeout=15000)
    after=saved(p)
    need(after['gameplay']['questVouchers']==before['gameplay']['questVouchers'] and len(after['heroes'])==len(before['heroes']),'Hunt selection debited or granted')
    need(p.locator('.p09-hunt-route [data-action="redeemHeroHunt"]').is_disabled(),'Incomplete hunt can redeem')
    snap07(p,'07.03-hunt-entry');receipt['checks']['huntEntry']={'hero':entry,'noDebit':True,'incompleteBlocked':True}
    ctx.close()
   ctx,p=prepared(f['full'])
   card=find(p,f['blocked']);need(card.locator('[data-action="recruit"]').is_disabled(),'Full roster permits new recruit')
   locked=card.locator('[data-action="recruit"]')
   reason=locked.get_attribute('data-native-tip') or locked.get_attribute('title') or ''
   need('đầy' in reason.lower(),'Missing full roster explanation: '+reason)
   snap07(p,'07.02-capacity-full')
   card=find(p,f['owned']);need(card.locator('[data-action="recruit"]').is_enabled(),'Full roster blocks owned shards')
   receipt['checks']['capacity']={'cap':f['cap'],'count':len(saved(p)['heroes']),'newBlocked':True,'ownedShardAvailable':True}
   ctx.close()
   ctx,p=prepared(f['hunt'],'quests')
   p.get_by_role('tab',name='Săn thần tiên',exact=True).click()
   redeem=p.locator('.p09-hunt-route [data-action="redeemHeroHunt"]')
   need(redeem.is_enabled(),'Prepared eligible hunt blocked')
   snap07(p,'07.03-hunt-ready')
   before=saved(p);redeem.click();wait_owned(p,f['target']['id']);after=saved(p)
   need(before['gameplay']['questVouchers']-after['gameplay']['questVouchers']==f['huntCost'],'Hunt voucher debit')
   need(len(after['heroes'])==len(before['heroes'])+1 and after['d08Runtime']['heroHunt']['targets'][f['target']['id']]['completedAt'],'Hunt receipt')
   need(p.locator('.p09-hunt-route [data-action="redeemHeroHunt"]').count()==0,'Hunt remains redeemable')
   snap07(p,'07.03-hunt-settled')
   receipt['checks']['highLevelFreshBlocked']=f['highLevelFreshBlocked']
   receipt['checks']['huntRedeem']={'hero':f['target'],'cost':f['huntCost'],'preparedChallengeCount':f['huntCount'],'completed':True}
   need(after['version']==4,'Save schema')
   ctx.close()
   if resume_r2:
    ctx,p=prepared(f['legend'],'quests')
    p.get_by_role('tab',name='Săn thần tiên',exact=True).click()
    route=p.locator('.p09-hunt-route')
    route.wait_for(state='visible')
    details=route.inner_text()
    need(all(x in details for x in ['Thái Thượng truyền pháp','Tiên Sơn','Boss','Tiên Thạch Cao Cấp','công thành']),'Legendary objective display incomplete: '+details)
    need(route.locator('[data-action="redeemHeroHunt"]').is_disabled(),'Incomplete legendary quest enabled')
    snap07(p,'07.03-legendary-objectives')
    receipt['checks']['legendaryObjectives']={'hero':f['legendHero'],'visible':True,'locked':True}
    ctx.close()
    ctx,p=prepared(f['summon'],'inventory')
    def summon_open(sid):
     item=f['summonIds'][sid]
     p.locator('[data-bag-item="'+item+'"]').click(timeout=20000)
     detail=p.locator('dialog.r3-bag-detail')
     detail.wait_for(state='visible')
     action=detail.locator('[data-action="useItem"][data-item="'+item+'"]')
     action.wait_for(state='visible')
     return detail,action
    detail,action=summon_open('8993')
    need(action.is_disabled() and '100' in detail.locator('.inv09-use-preview').inner_text(),'Legendary seal bypass or reason missing')
    snap07(p,'07.03-summon-locked')
    detail.locator('[data-bag-close]').click()
    detail,action=summon_open('6156')
    need(action.is_enabled(),'Eligible deterministic seal unavailable')
    before=saved(p);action.click();wait_owned(p,f['commonHero']['id']);after=saved(p)
    need(len(after['heroes'])==len(before['heroes'])+1 and f['summonIds']['6156'] not in after['items'],'Deterministic summon receipt mismatch')
    receipt['checks']['summonNamed']={'hero':f['commonHero'],'consumed':True,'count':len(after['heroes'])}
    snap07(p,'07.03-summon-named')
    close=p.locator('dialog.r3-bag-detail [data-bag-close]')
    if close.is_visible():close.click()
    detail,action=summon_open('6304')
    need(action.is_enabled(),'Random seal draw unavailable')
    before=saved(p);action.click()
    p.wait_for_function("()=>Boolean(JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).d08Runtime.heroSummons?.['6304']?.pending)")
    after=saved(p);pending=after['d08Runtime']['heroSummons']['6304']['pending']
    need(after['items'].count(f['summonIds']['6304'])==before['items'].count(f['summonIds']['6304']) and len(after['heroes'])==len(before['heroes']),'Random draw spent or granted before merit')
    if not detail.is_visible():detail,action=summon_open('6304')
    need(action.is_disabled(),'Random pending hero bypass')
    snap07(p,'07.03-summon-pending')
    p.reload(wait_until='domcontentloaded',timeout=90000)
    p.locator('[data-bag-item="'+f['summonIds']['6304']+'"]').wait_for(state='visible',timeout=30000)
    detail,action=summon_open('6304')
    need(saved(p)['d08Runtime']['heroSummons']['6304']['pending']==pending and action.is_disabled(),'Random result lost or unlocked on reload')
    snap07(p,'07.03-summon-reload')
    receipt['checks']['summonRandom']={'sourceId':'6304','pending':pending,'itemRetained':True,'reloadStable':True,'blocked':True}
    ctx.close()
   browser.close()
   need(not receipt['errors'] and not receipt['networkAttempts'] and not receipt['localDependencies'],'Offline runtime errors '+str(receipt['errors']))
  receipt['status']='PASS'
 except Exception as e:
  receipt['failure']=str(e);traceback.print_exc()
 finally:
  (OUT/('07.04-receipt.json' if visual_only else '07.02-receipt.json')).write_text(json.dumps(receipt,ensure_ascii=False,indent=2))
  print('PLAYER 07.02–07.03 '+json.dumps(receipt,ensure_ascii=False))
 raise SystemExit(0 if receipt['status']=='PASS' else 1)
# 07.05: current dossier status and HL; prior accepted recruitment is not replayed.
if os.environ.get('DACKY_PLAYER_SCOPE')=='07.05':
 receipt={'head':os.environ.get('GITHUB_SHA'),'status':'FAIL','scope':'07.04 HL / 07.05 exclusion / 08.01 potential resume','fixture':'Prepared via canonical engine actions; not earned progression','errors':[],'networkAttempts':[],'localDependencies':[],'checks':{}}
 offline=Path('dist/offline.html').resolve()
 receipt.update(htmlBytes=offline.stat().st_size,sha256=hashlib.sha256(offline.read_bytes()).hexdigest())
 try:
  source="""
import * as E from './src/engine.js';
import {HEROES} from './src/catalog.js';
import {militaryEnergy} from './src/mil-r7.js';
import {g03Orders,g03Busy} from './src/g03-ledger.js';
import {militaryPreview} from './src/world-command.js';
import {TERRITORY_HOME,territoryFind,validateTerritoryOrder} from './src/territory-r5.js';
const now=Date.now(),act=(s,type,data={},at=s.lastTickAt)=>E.doAction(s,{type,...data},at);
let s=E.createNewGame('QA Trạng thái',now);
Object.assign(s.levels,{citadel:12,storehouse:12,manor:4,altar:8,hostel:8,market:8});
s.resources.gold=Math.min(100000,E.storageCapacity(s,'gold'));s.resources.jade=100;
s=E.migrateSave(s,now);
while(s.heroes.length<4){
 const h=HEROES.find(h=>{const q=E.quoteHeroRecruitment(s,h,now);return h.mobileSourceId&&!q.owned&&q.grade<=2&&q.available;});
 if(!h)throw Error('Missing recruit for prepared roster');s=act(s,'recruit',{heroId:h.id});
}
const [march,governor,cultivation,reserve]=s.heroes.map(h=>h.id);
for(const id of [governor,cultivation,reserve])if(s.heroes.find(h=>h.id===id).assigned)s=act(s,'assignHero',{heroId:id});
s=act(s,'assignGovernor',{cityId:'capital',heroId:governor});
s=act(s,'startCultivation',{heroId:cultivation,hours:2});
const unit=Object.keys(s.army).find(id=>s.army[id]>0);if(!unit)throw Error('Missing prepared troops');
s=act(s,'setSourceTroops',{heroId:march,troopId:unit,count:s.army[unit]});
const draft={type:'march',territoryOrder:'raid',originCityId:'capital',commanderIds:[march],sourceOwned:true,combatMode:'squad-auto'};
const n=territoryFind('flat',1,TERRITORY_HOME.x,TERRITORY_HOME.y,null,s,site=>{try{validateTerritoryOrder(s,site.id,'raid',now,E.unlockedChapter(s));militaryPreview(s,{...draft,nodeId:site.id});return true}catch{return false}});
if(!n)throw Error('No canonical raid site');
s=act(s,'march',{...draft,nodeId:n.id});
if(!g03Busy(s,march)||militaryEnergy(s.heroes.find(h=>h.id===march))!==236)throw Error('Raid fixture energy');
const order=g03Orders(s)[0],mid=Math.floor((order.startAt+order.finishAt)/2);
let returning=E.advance(s,mid).state;const q=g03Orders(returning)[0];
returning=act(returning,'recallArmy',{armyId:q.armyId,armyVersion:q.version});
const ret=g03Orders(returning)[0];if(ret.phase!=='RETURNING')throw Error('Recall fixture phase');
const done=E.advance(returning,ret.finishAt).state;
if(g03Busy(done,march))throw Error('Return did not release hero');
const expected=(x,id)=>({id,energy:militaryEnergy(x.heroes.find(h=>h.id===id)),assigned:!!x.heroes.find(h=>h.id===id).assigned});
console.log(JSON.stringify({s,returning,done,roles:{march,governor,cultivation,reserve},expected:[march,governor,cultivation,reserve].map(id=>expected(s,id)),returningExpected:expected(returning,march),doneExpected:expected(done,march)}));
"""
  f=json.loads(subprocess.check_output(['node','--input-type=module','-e',source],text=True).strip().splitlines()[-1])
  with sync_playwright() as pw:
   browser=pw.chromium.launch(executable_path='/usr/bin/google-chrome',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
   def prepared(payload):
    ctx=browser.new_context(viewport={'width':1280,'height':720},service_workers='block',offline=True)
    p=ctx.new_page()
    p.on('pageerror',lambda e:receipt['errors'].append(str(e)))
    p.on('console',lambda m:receipt['errors'].append(m.text[:500]) if m.type=='error' else None)
    def request(req):
     url=req.url.split('#')[0]
     if url.startswith(('http:','https:','ws:','wss:')):receipt['networkAttempts'].append(url)
     elif url.startswith('file:') and url!=URL:receipt['localDependencies'].append(url)
    p.on('request',request)
    p.clock.set_fixed_time(datetime.fromtimestamp(payload['lastTickAt']/1000,tz=timezone.utc))
    raw=json.dumps(payload,ensure_ascii=True)
    p.add_init_script("if(!localStorage.getItem('dacky-mobile-save-v1'))localStorage.setItem('dacky-mobile-save-v1',"+json.dumps(raw)+");")
    p.goto(URL+'#heroes',wait_until='domcontentloaded',timeout=90000)
    p.locator('.hero-dossier').wait_for(state='visible',timeout=60000)
    return ctx,p
   def saved(p):return p.evaluate("JSON.parse(localStorage.getItem('dacky-mobile-save-v1'))")
   def snap(p,name):p.screenshot(path=str(OUT/(name+'.png')),animations='allow',timeout=20000)
   def inspect(p,expected,status,label,enabled,tag):
    id=expected['id'];click(p,'[data-select-hero="'+id+'"]')
    d=p.locator('.hero-dossier[data-p02-hero="'+id+'"]')
    d.wait_for(state='visible')
    hl=d.locator('.native-vitality-grid [data-vital="hl"]')
    need(hl.is_visible(),'Missing dossier HL')
    energy=int(hl.locator('[role="progressbar"]').get_attribute('aria-valuenow'))
    need(energy==expected['energy'] and hl.locator('[role="progressbar"]').get_attribute('aria-valuemax')=='240','HL not canonical')
    state=d.get_attribute('data-p02-status')
    need(state==status and label in d.locator('.p02-portrait-status').inner_text(),'Dossier state '+str([state,label]))
    b=d.locator('[data-action="assignHero"]');need(b.is_enabled()==enabled,'Priority exclusion mismatch '+tag)
    snap(p,tag)
    receipt['checks'][tag]={'id':id,'status':state,'label':d.locator('.p02-portrait-status').inner_text(),'energy':energy,'priorityEnabled':enabled,'reason':b.get_attribute('title')}
    return d
   ctx,p=prepared(f['s'])
   rows=f['expected']
   inspect(p,rows[0],'busy','Đang xuất chinh',False,'07.05-marching')
   inspect(p,rows[1],'governor','Thành chủ',False,'07.05-governor')
   inspect(p,rows[2],'cultivation','Đang ở Tiên cảnh',False,'07.05-cultivating')
   click(p,'[data-hero-potential]')
   p.locator('.p02-potential-grid').wait_for(state='visible')
   need(all(b.is_disabled() for b in p.locator('.p02-potential-grid [data-action="allocatePotential"]').all()),'Cultivation exposes invalid allocation controls')
   receipt['checks']['cultivationPotentialBlocked']=True
   click(p,'[data-live-hero-tab="stats"]')
   d=inspect(p,rows[3],'reserve','Dự bị',True,'07.05-reserve')
   # Resume 08.01 at the existing non-mutating preview, not a new growth system.
   before=saved(p);h=next(x for x in before['heroes'] if x['id']==rows[3]['id'])
   click(p,'[data-hero-potential]')
   click(p,'.p02-potential-grid [data-action="allocatePotential"][data-stat="physical"]')
   dialog=p.locator('#hero-potential-preview[open]');dialog.wait_for(state='visible')
   need(dialog.locator('[data-confirm-potential]').is_enabled() and dialog.locator('[data-preview-stat]').count()==12,'Potential preview unavailable')
   snap(p,'08.01-potential-preview')
   dialog.get_by_role('button',name='Hủy thử',exact=True).click()
   after=next(x for x in saved(p)['heroes'] if x['id']==h['id'])
   need(after['potential']==h['potential'],'Preview canceled but allocation mutated')
   receipt['checks']['08.01-previewCancel']={'id':h['id'],'noMutation':True,'statsCompared':12}
   ctx.close()
   ctx,p=prepared(f['returning'])
   inspect(p,f['returningExpected'],'busy','Đang hồi quân',False,'07.05-returning')
   ctx.close()
   ctx,p=prepared(f['done']);row=f['doneExpected']
   inspect(p,row,'assigned' if row['assigned'] else 'reserve','Ưu tiên xuất chiến' if row['assigned'] else 'Dự bị',True,'07.05-returned')
   need(saved(p)['version']==4,'Save schema changed')
   ctx.close();browser.close()
   need(not receipt['errors'] and not receipt['networkAttempts'] and not receipt['localDependencies'],'Offline runtime errors '+str(receipt['errors']))
  receipt['status']='PASS'
 except Exception as e:
  receipt['failure']=str(e);traceback.print_exc()
 finally:
  (OUT/'07.05-receipt.json').write_text(json.dumps(receipt,ensure_ascii=False,indent=2))
  print('PLAYER 07.05 '+json.dumps(receipt,ensure_ascii=False))
 raise SystemExit(0 if receipt['status']=='PASS' else 1)
# 08.01: fresh prepared progression only; reuse CI341 cancellation and six-state receipts.
if os.environ.get('DACKY_PLAYER_SCOPE')=='08.01':
 receipt={'head':os.environ.get('GITHUB_SHA'),'status':'FAIL','scope':'08.01','fixture':'Prepared XP, shards and reset item; all settlement through actual UI','errors':[],'networkAttempts':[],'localDependencies':[],'checks':{}}
 offline=Path('dist/offline.html').resolve()
 receipt.update(htmlBytes=offline.stat().st_size,sha256=hashlib.sha256(offline.read_bytes()).hexdigest())
 try:
  source="""
import * as E from './src/engine.js';
import {ITEMS} from './src/catalog.js';
import {ARTIFACT_TREES} from './src/combat/artifact-evolution-data.js';
import {ARTIFACT_SLOTS} from './src/source-v4.js';
import {equipmentSlot} from './src/gameplay-p15.js';
import {experienceForLevel} from './src/simulated-world.js';
import {potentialAvailable,HERO_RULES} from './src/hero-rules-d01.js';
const now=Date.now();let s=E.createNewGame('QA Tiềm năng',now),id=s.heroes[0].id;
s=E.doAction(s,{type:'assignHero',heroId:id},now);
let h=s.heroes[0];h.xp=experienceForLevel(h.level);h.shards=10;
const reset=ITEMS.find(i=>String(i.mobileSourceId)==='4911');
if(!reset)throw Error('Missing reset source 4911');
s.items.push(reset.id);s=E.migrateSave(s,now);
h=s.heroes[0];const draft={physical:2,arcane:1,vitality:1},q=E.quotePotentialDraft(s,id,draft);
const cap=structuredClone(s);cap.heroes[0].level=HERO_RULES.levelCap;cap.heroes[0].highestLevel=HERO_RULES.levelCap;cap.heroes[0].xp=0;
// Prepared visual fixture only: use legal equip actions, never fabricate item effects or copy IDs.
let filled=E.migrateSave(structuredClone(cap),now);const equipped=[];const trees=new Set(ARTIFACT_TREES.filter(x=>!x.held).map(x=>String(x.id)));
for(const item of ITEMS.filter(i=>i.type==='pháp bảo'&&equipmentSlot(i)==='artifact'&&trees.has(String(i.mobileSourceId))).sort((a,b)=>b.name.length-a.name.length)){
 if(equipped.length===4)break;try{let candidate=structuredClone(filled);candidate.items.push(item.id);candidate=E.migrateSave(candidate,now);const slot=ARTIFACT_SLOTS[equipped.length];candidate=E.doAction(candidate,{type:'equip',heroId:id,itemId:item.id,slot},now);if(candidate.heroes.find(x=>x.id===id).equipment[slot]!==item.id)continue;filled=candidate;equipped.push({slot,id:item.id,name:item.name});}catch(error){/* incompatible candidate: retain prior valid fixture */}
}
if(equipped.length!==4)throw Error('Could not prepare four valid artifact sockets');
console.log(JSON.stringify({s,id,reset:reset.id,draft,q,remaining:potentialAvailable(h),level:h.level,xp:h.xp,cap:E.migrateSave(cap,now),filled,equipped}));
"""
  f=json.loads(subprocess.check_output(['node','--input-type=module','-e',source],text=True).strip().splitlines()[-1])
  with sync_playwright() as pw:
   browser=pw.chromium.launch(executable_path='/usr/bin/google-chrome',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
   def prep(payload):
    ctx=browser.new_context(viewport={'width':1280,'height':720},service_workers='block',offline=True)
    p=ctx.new_page()
    p.on('pageerror',lambda e:receipt['errors'].append(str(e)))
    p.on('console',lambda m:receipt['errors'].append(m.text[:500]) if m.type=='error' else None)
    def request(req):
     url=req.url.split('#')[0]
     if url.startswith(('http:','https:','ws:','wss:')):receipt['networkAttempts'].append(url)
     elif url.startswith('file:') and url!=URL:receipt['localDependencies'].append(url)
    p.on('request',request)
    p.clock.set_fixed_time(datetime.fromtimestamp(payload['lastTickAt']/1000,tz=timezone.utc))
    p.add_init_script("if(!localStorage.getItem('dacky-mobile-save-v1'))localStorage.setItem('dacky-mobile-save-v1',"+json.dumps(json.dumps(payload,ensure_ascii=True))+");")
    p.goto(URL+'#heroes',wait_until='domcontentloaded',timeout=90000)
    p.locator('.hero-dossier').wait_for(state='visible',timeout=60000)
    click(p,'[data-hero-potential]')
    return ctx,p
   def saved(p):return p.evaluate("JSON.parse(localStorage.getItem('dacky-mobile-save-v1'))")
   def h(p):return next(x for x in saved(p)['heroes'] if x['id']==f['id'])
   def snap08(p,name):p.screenshot(path=str(OUT/(name+'.png')),animations='allow',timeout=20000)
   ctx,p=prep(f['s'])
   nav=p.locator('.hero01-nav')
   navGeometry=nav.evaluate("el=>{const b=el.getBoundingClientRect(),groups=[...el.querySelectorAll('.hero01-nav-group')],links=[...el.querySelectorAll('.live-hero-tab')],growth=[...el.querySelectorAll('[data-hero-v2-sub]')],visible=links.filter(x=>x.getClientRects().length),rects=visible.map(x=>x.getBoundingClientRect()),rail=el.closest('.hero-studio-rail'),roster=rail?.querySelector('.hero-roster-panel'),entries=[...el.querySelectorAll('[data-hero-workspace-entry]')];return {singleRail:!!rail&&!!roster,rosterHidden:roster.hidden&&roster.getClientRects().length===0,groupCount:groups.length,groupIds:groups.map(x=>x.dataset.hero01Group),groupEntries:entries.length,expandedGroups:entries.filter(x=>x.getAttribute('aria-expanded')==='true').length,direct:el.querySelectorAll('[data-live-hero-tab]').length,growthSub:growth.length,links:links.length,visibleLinks:visible.length,width:b.width,height:b.height,noHorizontalOverflow:el.scrollWidth<=el.clientWidth+2,columnAligned:rects.length>0&&rects.every(r=>r.width>0&&r.height>0),allInside:[...rects,...entries.map(x=>x.getBoundingClientRect())].every(x=>x.left>=b.left-1&&x.right<=b.right+1&&x.top>=b.top-1&&x.bottom<=b.bottom+1),contentWidth:document.querySelector('.hero-detailed-stage').getBoundingClientRect().width};}")
   snap08(p,'08.01-navigation-closed')
   need(navGeometry['singleRail'] and navGeometry['groupCount']==5 and navGeometry['direct']==9 and navGeometry['growthSub']==3 and navGeometry['links']==12 and navGeometry['noHorizontalOverflow'] and navGeometry['columnAligned'] and navGeometry['allInside'] and navGeometry['contentWidth']>=800,'Vertical Hero navigation geometry '+str(navGeometry))
   need(navGeometry['rosterHidden'] and navGeometry['groupEntries']==5 and navGeometry['expandedGroups']==1 and navGeometry['visibleLinks']==4,'Progressive disclosure is not active '+str(navGeometry))
   click(p,'[data-hero-roster-toggle]');need(p.locator('.hero-roster-panel').is_visible(),'Roster drawer did not open')
   need(not p.locator('.hero01-nav').is_visible(),'Roster and navigation visible together')
   snap08(p,'08.01-roster-disclosed')
   click(p,'[data-hero-roster-toggle]');need(not p.locator('.hero-roster-panel').is_visible(),'Roster drawer did not close')
   receipt['checks']['verticalNavigation']=navGeometry
   # Structural guard for CI371: the full art stage must not exist in task mode.
   def task_layout(p):
    d=p.locator('.hero-dossier[data-hero01-mode="task"]')
    geo=d.evaluate("""el=>{const q=s=>el.querySelector(s),r=s=>q(s)?.getBoundingClientRect(),i=r('.hero-card-info'),f=r('.p02-hero-footer'),a=r('.hero01-identity-avatar'),n=r('.hero01-name-block');return {fullArt:el.querySelectorAll(':scope > .p4-hero-portrait').length,avatar:!!a&&a.width>0&&a.height>0,nameWidth:n?.width||0,footerSeparated:!!i&&!!f&&i.bottom<=f.top+1};}""")
    need(geo['fullArt']==0 and geo['avatar'] and geo['nameWidth']>=110 and geo['footerSeparated'],'Task layout overlaps or lacks identity '+str(geo))
    return geo
   receipt['checks']['taskLayout']={'potential':task_layout(p)}
   snap08(p,'08.01-navigation-vertical')
   old=h(p)
   snap08(p,'08.01-potential-before-recommend')
   menu=p.locator('.hero-action-disclosure')
   need(menu.get_attribute('open') is None and menu.locator('button:visible').count()==0,'Secondary actions exposed by default')
   menu.locator('summary').click()
   need(menu.locator('[data-action="assignHero"]').is_visible() and menu.locator('[data-action="openCultivation"]').is_visible(),'Original actions unreachable in contextual menu')
   snap08(p,'08.01-context-actions')
   menu.locator('summary').click()
   p.mouse.move(2,2);p.wait_for_timeout(150)
   need(p.locator('.p02-potential-grid [data-action="allocatePotential"]:visible').count()==1,'Potential exposes duplicate allocation actions')
   click(p,'.p02-potential-grid [data-action="allocatePotential"]')
   recommend=p.locator('#hero-potential-preview[open]');recommend.wait_for(state='visible')
   need(recommend.locator('[data-preview-remaining]').get_attribute('data-allocated')=='0','Opening allocation must start without allocating a point')
   click(p,'#hero-potential-preview [data-recommend-potential]')
   need(recommend.locator('[data-preview-remaining]').get_attribute('data-remaining')=='0','Recommendation did not allocate entire budget')
   need(h(p)['potential']==old['potential'],'Recommendation mutated save')
   need(recommend.locator('[data-confirm-potential]').is_enabled(),'Recommendation is not a legal engine quote')
   receipt['checks']['recommendation']={'allocated':recommend.locator('[data-preview-remaining]').get_attribute('data-allocated'),'noMutation':True}
   snap08(p,'08.01-army-recommendation')
   recommend.get_by_role('button',name='Hủy thử').click()
   need(h(p)['potential']==old['potential'],'Cancel recommendation mutated save')
   click(p,'.p02-potential-grid [data-action="allocatePotential"]')
   d=p.locator('#hero-potential-preview[open]');d.wait_for(state='visible')
   for k,n in f['draft'].items():d.locator('#g08-potential-'+k).fill(str(n))
   need(d.locator('[data-preview-remaining]').get_attribute('data-remaining')==str(f['q']['remaining']),'Quoted remaining differs')
   need(d.locator('[data-preview-stat]').count()==12,'Missing 12 compared stats')
   geometry=d.evaluate("""el=>{const b=el.getBoundingClientRect(),f=el.querySelector('[data-confirm-potential]'),r=f.getBoundingClientRect(),hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return {dialogInside:b.top>=0&&b.bottom<=innerHeight,footerInside:r.top>=b.top&&r.bottom<=b.bottom,hit:hit===f||f.contains(hit),allRows:el.querySelectorAll('[data-preview-stat]').length};}""")
   need(geometry['dialogInside'] and geometry['footerInside'] and geometry['hit'],'Confirmation clipped '+str(geometry))
   snap08(p,'08.01-potential-comparison')
   need(h(p)['potential']==old['potential'],'Draft mutated save before commit')
   d.locator('[data-confirm-potential]').click()
   p.wait_for_function("a=>{const h=JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).heroes.find(h=>h.id===a.id);return Object.entries(a.draft).every(([k,n])=>h.potential[k]===n)}",arg={'id':f['id'],'draft':f['draft']})
   need(p.locator('[data-potential-remaining]').get_attribute('data-potential-remaining')==str(f['q']['remaining']),'Committed remaining mismatch')
   receipt['checks']['allocation']={'draft':f['draft'],'remaining':f['q']['remaining'],'geometry':geometry,'ledger':h(p)['v2AllocationLedger']}
   fx=p.locator('.h01-raster-fx[data-h01-fx-action="allocatePotential"]').first
   receipt['checks']['allocationFx']=raster_fx(fx,'allocatePotential','essence','success',4,16,1200)
   snap08(p,'08.01-allocation-fx')
   before=h(p);click(p,'[data-action="upgradeTalent"]')
   p.wait_for_function("a=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).heroes.find(h=>h.id===a.id).talentRank===a.rank",arg={'id':f['id'],'rank':before['talentRank']+1})
   need(before['shards']-h(p)['shards']==10 and p.locator('[data-action="upgradeTalent"]').is_disabled(),'Talent cost or shortage mismatch')
   receipt['checks']['talent']={'before':before['talentRank'],'after':h(p)['talentRank'],'shardsSpent':10}
   snap08(p,'08.01-talent')
   items=p.locator('.h01-potential-items').first
   if not items.evaluate('e=>e.open'):items.locator('summary').click()
   reset=items.locator('[data-potential-item="'+f['reset']+'"]')
   need(reset.is_enabled(),'Prepared reset unavailable')
   old=saved(p);cost=int(reset.get_attribute('data-cost'))
   p.once('dialog',lambda dialog:dialog.accept());reset.click()
   p.wait_for_function("id=>Object.values(JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).heroes.find(h=>h.id===id).potential).every(n=>n===0)",arg=f['id'])
   need(old['items'].count(f['reset'])-saved(p)['items'].count(f['reset'])==cost and h(p)['level']==old['heroes'][0]['level'] and h(p)['xp']==old['heroes'][0]['xp'],'Reset receipt')
   receipt['checks']['reset']={'source':'4911','consumed':cost,'pointsReturned':sum(f['draft'].values()),'levelPreserved':True,'xpPreserved':True}
   snap08(p,'08.01-reset')
   before=h(p);p.once('dialog',lambda dialog:dialog.accept());click(p,'.g08-xp-reinvest')
   p.wait_for_function("a=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).heroes.find(h=>h.id===a.id).level===a.level",arg={'id':f['id'],'level':before['level']+1})
   need(h(p)['xp']==0 and h(p)['highestLevel']>=h(p)['level'],'XP settlement')
   receipt['checks']['xp']={'before':before['level'],'after':h(p)['level'],'spent':before['xp'],'remaining':h(p)['xp']}
   snap08(p,'08.01-level-up')
   # Same prepared account; visual navigation only, not full transaction replays.
   for sub in ['cultivation','refinement','path','potential']:
    if sub=='cultivation':click(p,'[data-live-hero-tab="growth"]')
    else:click(p,'[data-hero-v2-sub="'+sub+'"]')
    p.locator('[data-p02-growth-panel="'+sub+'"]:not([hidden])').wait_for(state='visible')
    receipt['checks']['taskLayout'][sub]=task_layout(p)
    snap08(p,'08.01-commercial-'+sub)
   for tab in ['skills','matrix','specialty','gear','artifacts','formation']:
    click(p,'[data-live-hero-tab="'+tab+'"]')
    p.locator('[data-live-hero-panel="'+tab+'"]:not([hidden])').wait_for(state='visible')
    # Owner disclosure rule: commander summary is persistent only in army contexts.
    metrics=p.locator('.hero-dossier .g08-command-metrics')
    if tab in ['specialty','formation']:
     need(metrics.count()==1 and metrics.is_visible() and metrics.locator(':scope > span').count()==3,'Missing real army command context '+tab)
    else:
     need(metrics.count()==0,'Unrelated command metrics exposed '+tab)
    need(p.locator('.hero-action-disclosure').count()==1 and p.locator('.hero-action-disclosure').get_attribute('open') is None,'Secondary hero actions must start closed '+tab)
    receipt['checks']['taskLayout'][tab]=task_layout(p)
    if tab=='skills':
     beforeSkills=json.dumps(h(p).get('combatSkills',{}),sort_keys=True)
     detail=p.locator('.h01-skill-card:not([hidden]) [data-h01-open-skill]').first
     click(p,'.h01-skill-card:not([hidden]) [data-h01-open-skill]')
     dialog=p.locator('.h01-ux-dialog[data-kind="skill"][open]');dialog.wait_for(state='visible')
     need(dialog.locator('.h01-ga-skill-diagram').count()==1 and dialog.locator('.h01-skill-effects').count()>0 and dialog.locator('.h01-ux-skill-description').inner_text().strip(),'Skill dossier missing actual mechanic, conditions or current/next values')
     need(dialog.locator('.h01-skill-inspector-columns').count()==1,'Skill inspector did not use separated mechanic and effects')
     need(not p.locator('.hero-command-atelier .h01-skill-card:not([hidden])>.h01-skill-effects').is_visible(),'Skill details exposed on main workspace')
     snap08(p,'08.01-skill-inspector')
     dialog.get_by_role('button',name='Đóng').click()
     need(json.dumps(h(p).get('combatSkills',{}),sort_keys=True)==beforeSkills,'Read-only skill inspector mutated combat skills')
     detail.focus();p.keyboard.press('i');tip=p.locator('#native-tooltip[data-pinned="true"]');tip.wait_for(state='visible')
     need('Esc' in tip.inner_text(),'Pinned skill tooltip missing close guidance')
     p.keyboard.press('Escape');need(not tip.is_visible(),'Pinned skill tooltip did not close')
     receipt['checks']['skillInspector']={'diagram':True,'currentNextValues':True,'noMutation':True,'pinnableTooltip':True}
    if tab=='artifacts':
     # Targeted CI362 visual regression: all four initial sockets must fit above the footer.
     geo=p.locator('.g08-artifact-layout').evaluate("""el=>{const footer=document.querySelector('.p02-hero-footer').getBoundingClientRect(),panel=el.closest('[data-live-hero-panel]'),bottom=Math.min(footer.top,panel.getBoundingClientRect().bottom);return {slots:[...el.querySelectorAll('.artifact-slot-empty')].map(b=>{const r=b.closest('article').getBoundingClientRect();return {inside:r.bottom<=bottom+1,hit:!!b.getClientRects().length}}),footer:[...document.querySelectorAll('.p02-hero-footer>.button:not(:disabled)')].map(b=>getComputedStyle(b).backgroundImage)}}""")
     need(len(geo['slots'])==4 and all(x['inside'] and x['hit'] for x in geo['slots']),'Empty artifact socket layout clipped: '+str(geo))
     need(all('url(' not in x for x in geo['footer']),'Legacy raster button chrome remains')
     receipt['checks']['artifactSanctuaryGeometry']=geo
    snap08(p,'08.01-commercial-'+tab)
   click(p,'[data-live-hero-tab="titles"]')
   p.locator('[data-live-hero-panel="titles"]:not([hidden])').wait_for(state='visible')
   receipt['checks']['taskLayout']['titles']=task_layout(p)
   snap08(p,'08.01-commercial-titles')
   click(p,'[data-live-hero-tab="stats"]')
   overview=p.locator('.hero-dossier[data-hero01-mode="overview"]')
   overview.wait_for(state='visible')
   need(overview.locator(':scope > .p4-hero-portrait').is_visible(),'Overview missing full portrait')
   need(overview.locator('.hero-command-overview .g08-command-metrics>span').count()==3,'Overview missing authoritative command metrics')
   snap08(p,'08.01-commercial-stats')
   receipt['checks']['commercialWorkspaceNavigation']=['cultivation','refinement','path','potential','skills','matrix','specialty','gear','artifacts','formation','titles','stats']
   ctx.close()
   ctx,p=prep(f['cap'])
   need('Đã đạt cấp tối đa' in p.locator('.hero-affinity').inner_text() and p.locator('.g08-xp-reinvest').count()==0,'Level cap UI mismatch')
   receipt['checks']['levelCap']=h(p)['level']
   snap08(p,'08.01-level-cap')
   need(saved(p)['version']==4,'Save schema')
   ctx.close()
   # Only the missing populated sanctuary, real tooltip crop and action popup evidence.
   ctx,p=prep(f['filled']);click(p,'[data-live-hero-tab="artifacts"]')
   panel=p.locator('[data-live-hero-panel="artifacts"]:not([hidden])');panel.wait_for(state='visible')
   cards=panel.locator('.g08-artifact-layout>article[data-h01-artifact-state="equipped"]')
   need(cards.count()==4,'Four prepared artifact sockets not rendered')
   actual=h(p)['equipment'];need(all(actual.get(x['slot'])==x['id'] for x in f['equipped']),'Equipped fixture identity changed')
   filledGeometry=cards.evaluate_all("""els=>els.map(e=>{const r=e.getBoundingClientRect(),panel=e.closest('[data-live-hero-panel]').getBoundingClientRect(),footer=document.querySelector('.p02-hero-footer').getBoundingClientRect();return {name:e.querySelector('b')?.textContent,inside:r.top>=panel.top-1&&r.bottom<=Math.min(panel.bottom,footer.top)+1}})""")
   receipt['checks']['populatedGeometry']=filledGeometry
   need(all(x['inside'] for x in filledGeometry),'Populated artifact slots clipped '+str(filledGeometry))
   buttons=cards.evaluate_all("""els=>els.map(e=>{const a=e.querySelector('[data-hero-gear-slot]'),b=e.querySelector('[data-action=unequipArtifact]'),r=a.getBoundingClientRect(),s=b.getBoundingClientRect();return {separate:r.right<=s.left+1||s.right<=r.left+1||r.bottom<=s.top+1||s.bottom<=r.top+1};})""")
   need(all(x['separate'] for x in buttons),'Artifact actions overlap '+str(buttons))
   need(cards.locator('[data-action="unequipArtifact"]:visible').count()==0 and cards.locator('.gear-artifact-evolution:visible').count()==0,'Duplicate artifact actions exposed on main workspace')
   receipt['checks']['artifactActionsSeparate']=buttons
   snap08(p,'08.01-pilot-artifacts-equipped')
   inspector=p.locator('.h01-ux-open-inspector').first
   need(inspector.count()==1,'Artifact inspector trigger missing')
   click(p,'.h01-ux-open-inspector')
   inspectorDialog=p.locator('.h01-ux-dialog[data-kind="artifact"][open]');inspectorDialog.wait_for(state='visible')
   need(inspectorDialog.locator('.native-artifact-branch').count()>0,'Artifact inspector omitted actual evolution branches')
   identity=inspectorDialog.locator('.h01-ux-item-art')
   need(identity.count()==1,'Artifact inspector missing actual item art')
   artMatch=identity.evaluate("""im=>{const src=[...document.querySelectorAll('.g08-artifact-layout>article[data-h01-artifact-state=equipped] img[data-item-art-id]')].find(a=>a.dataset.itemArtId===im.dataset.itemArtId);return !!src&&im.src===src.src&&getComputedStyle(im).objectViewBox===getComputedStyle(src).objectViewBox}""")
   need(artMatch,'Artifact inspector art identity or crop differs from equipped source')
   snap08(p,'08.01-pilot-artifact-inspector')
   inspectorDialog.get_by_role('button',name='Đóng').click()
   need(h(p)['equipment']==actual,'Read-only artifact inspector changed equipment')
   receipt['checks']['artifactInspector']={'evolutionBranches':True,'noMutation':True,'originalArtAndCrop':artMatch}
   card=cards.first;art=card.locator('img[data-item-art-id]').first;art.hover(timeout=15000)
   tip=p.locator('#native-tooltip');tip.wait_for(state='visible')
   crop=tip.evaluate("""el=>{const b=el.getBoundingClientRect(),im=el.querySelector('.gear-tip-icon'),src=document.querySelector('.g08-artifact-layout>article[data-h01-artifact-state=equipped] img[data-item-art-id]');return {inside:b.left>=0&&b.top>=0&&b.right<=innerWidth+1&&b.bottom<=innerHeight+1,decoded:!!im&&im.complete&&im.naturalWidth>0,cropMatches:!!im&&!!src&&getComputedStyle(im).objectViewBox===getComputedStyle(src).objectViewBox};}""")
   need(crop['inside'] and crop['decoded'] and crop['cropMatches'],'Artifact tooltip crop or bounds '+str(crop))
   snap08(p,'08.01-pilot-artifact-tooltip');p.mouse.move(1,1)
   card.locator('[data-hero-gear-slot]').click();dialog=p.locator('#hero-gear-action-dialog[open]');dialog.wait_for(state='visible')
   need(dialog.locator('.g08-artifact-action-art').count()==1,'Missing equipped item illustration in action popup')
   dialog.locator('.g08-artifact-action-art').evaluate('im=>im.decode()')
   need(dialog.locator('.h01-artifact-action-body .native-artifact-branch').count()>0,'Action popup missing true evolution branch')
   snap08(p,'08.01-pilot-artifact-popup')
   path=dialog.locator('.h01-artifact-path-disclosure')
   need(path.count()==1 and path.get_attribute('open') is None,'Evolution must start collapsed')
   path.locator('summary').click()
   need(path.locator('.native-artifact-branch:visible').count()>0,'Missing actual visible evolution branch')
   snap08(p,'08.01-pilot-artifact-evolution')
   dialog.get_by_role('button',name='Đóng',exact=True).click()
   need(h(p)['equipment']==actual,'Read-only artifact inspection changed equipment')
   receipt['checks']['populatedArtifactPilot']={'equipped':f['equipped'],'tooltip':crop,'popup':True,'evolution':True,'noMutation':True}
   ctx.close();browser.close()
   need(not receipt['errors'] and not receipt['networkAttempts'] and not receipt['localDependencies'],'Offline runtime errors '+str(receipt['errors']))
  receipt['status']='PASS'
 except Exception as e:
  receipt['failure']=str(e);traceback.print_exc()
 finally:
  (OUT/'08.01-receipt.json').write_text(json.dumps(receipt,ensure_ascii=False,indent=2))
  print('PLAYER 08.01 '+json.dumps(receipt,ensure_ascii=False))
 raise SystemExit(0 if receipt['status']=='PASS' else 1)
studio=VisualAuditStudio(OUT,os.environ.get('GITHUB_SHA'))
def snap(p,name):
 p.screenshot(path=str(OUT/(name+'.png')),timeout=20000,animations='allow')
 studio.capture(p,name)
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
   r['trm03Shell']=p.locator('#primary-nav img[data-shared-raster-icon],#resource-strip img[data-shared-raster-icon]').evaluate_all("""async els=>Promise.all(els.map(async e=>{try{await e.decode()}catch{}return {key:e.dataset.sharedRasterIcon,decoded:e.naturalWidth>0&&e.naturalHeight>0,raster:e.src.startsWith('data:image/webp')||e.src.endsWith('.webp')}}))""")
   need(len(r['trm03Shell'])==19 and all(x['decoded'] and x['raster'] for x in r['trm03Shell']),'TRM03 shell did not decode 13 navigation + 6 resource icons')
   r['groups']=p.locator('.hero01-nav-group').evaluate_all("els=>els.map(e=>({id:e.dataset.hero01Group,tabs:[...e.querySelectorAll('[data-live-hero-tab]')].map(b=>b.dataset.liveHeroTab),growth:[...e.querySelectorAll('[data-hero-v2-sub]')].map(b=>b.dataset.heroV2Sub)}))")
   need([x['id'] for x in r['groups']]==['profile','growth','equipment','combat','army'] and sum(len(x['tabs']) for x in r['groups'])==9 and sum(len(x['growth']) for x in r['groups'])==3,'Vertical navigation lost a workspace or original view')
   for sub in ['potential','path','refinement']:
    click(p,'[data-hero-v2-sub="'+sub+'"]');p.locator('[data-p02-growth-panel="'+sub+'"]:not([hidden])').wait_for(state='visible',timeout=10000)
    need(p.locator('.hero01-nav [aria-pressed="true"]').count()==1,'V2 workspace active state incorrect')
    snap(p,'v2-workspace-'+sub)
   for tab in ['stats','growth','gear','artifacts','specialty','skills','matrix','formation','titles']:
    click(p,'[data-live-hero-tab="'+tab+'"]')
    p.locator('[data-live-hero-panel="'+tab+'"]:not([hidden])').wait_for(state='visible',timeout=10000)
    v=p.evaluate("""tab=>{const card=document.querySelector('.hero-dossier'),pane=card.querySelector('[data-live-hero-panel="'+tab+'"]'),info=card.querySelector('.hero-card-info'),footer=card.querySelector('.p02-hero-footer'),a=pane.getBoundingClientRect(),b=info.getBoundingClientRect(),f=footer.getBoundingClientRect(),visible=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(e).visibility!=='hidden'},hit=e=>{const r=e.getBoundingClientRect(),h=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return !!h&&(e===h||e.contains(h))};return {mode:card.dataset.hero01Mode,width:a.width,height:a.height,footerSeparate:b.bottom<=f.top+1,footerHits:[...footer.querySelectorAll('button:not(:disabled)')].filter(visible).every(hit),active:document.querySelectorAll('.hero01-nav [aria-pressed="true"]').length,portrait:!!card.querySelector('.p4-hero-portrait'),overviewSlots:[...card.querySelectorAll('.hero-equipment-dock [data-gear-slot]')].filter(visible).length,gearSlots:[...pane.querySelectorAll('.p02-gear-cell')].filter(visible).length,artifactSlots:pane.querySelectorAll('.v4-artifact-dock>div>article').length,overflow:pane.scrollWidth>pane.clientWidth+3};}""",tab)
    r['views'][tab]=v
    # Actual per-screen decorative generator removal, independent of art quality.
    assets=p.locator('.hero01-studio').evaluate("""el=>({svg:el.querySelectorAll('svg').length,icons:[...el.querySelectorAll('img.h01-raster-icon')].filter(e=>e.getBoundingClientRect().width>0&&e.getBoundingClientRect().height>0).length})""")
    need(assets['svg']==0 and assets['icons']>0,'HERO01 raster bindings: '+tab+' '+str(assets))
    r['views'][tab]['raster']=assets
    need(v['active']==1 and v['footerSeparate'] and v['footerHits'] and not v['overflow'],'Hero workspace layout: '+tab+' '+str(v))
    if tab=='stats':need(v['mode']=='overview' and v['portrait'] and v['overviewSlots']==9,'Overview gear/portrait lost')
    else:need(v['mode']=='task' and not v['portrait'] and v['width']>=750 and v['height']>=170,'Task workspace too small: '+tab+' '+str(v))
    if tab=='stats':
     art=p.locator('.hero01-portrait-art > .h01-art-stage')
     need(art.count()==1,'Missing actual elemental stage')
     r['premiumArt']=raster_stage(art)
     a=r['premiumArt'];need(a['decoded'] and a['artDecoded'] and a['render']=='raster' and a['svg']==0 and a['pointer']=='none' and a['decorative'] and a['canvas']==0 and a['width']>100 and a['height']>150 and a['portraitWidth']>100 and a['portraitHeight']>150 and a['motion']=='none','Raster art geometry/animation: '+str(a))
     p.wait_for_timeout(650);snap(p,'art-stage-motion')
     p.emulate_media(reduced_motion='reduce')
     r['artReducedMotion']=art.evaluate("el=>getComputedStyle(el).animationName")
     need(r['artReducedMotion']=='none','Reduced motion not respected')
     p.emulate_media(reduced_motion='no-preference')
     r['r2Roster']=first_view(p,'[data-select-hero]','.hero-roster-list')
     n=r['r2Roster'];need(n['total']==6 and n['visible']==6 and n['hits']==6,'All six roster choices must be visible without scrolling: '+str(n))
     r['uxStats']=p.locator('.h01-stat-tile').evaluate_all("els=>els.map(e=>({key:e.dataset.h01Stat,icon:!!e.querySelector('img'),value:e.querySelector('b').textContent,tip:!!e.dataset.nativeTip}))")
     need(len(r['uxStats'])==7 and all(x['icon'] and x['tip'] and x['value'] for x in r['uxStats']),'Missing actual stat visual')
     r['trm02R2Stats']=p.locator('.h01-stat-tile').evaluate_all("""async els=>Promise.all(els.map(async e=>{const i=e.querySelector('img');try{await i.decode()}catch{}return {key:e.dataset.h01Stat,icon:i?.dataset.h01RasterIcon,decoded:!!i?.naturalWidth}}))""")
     need({x['key']:x['icon'] for x in r['trm02R2Stats']}=={'attack':'sword','magic':'scroll','defense':'armor','resistance':'shield','speed':'wind','leadership':'army','power':'combat'} and all(x['decoded'] for x in r['trm02R2Stats']),'R2 stat mapping/decoding mismatch')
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
     r['vas02Loadout']=p.locator('.p02-gear-grid>.p02-gear-cell').evaluate_all("els=>els.map(e=>({width:e.getBoundingClientRect().width,height:e.getBoundingClientRect().height,badges:e.querySelectorAll('.h01-loadout-rank,.h01-loadout-stars,.h01-loadout-copy').length,tip:!!e.dataset.gearTip||!e.dataset.itemId}))")
     need(len(r['vas02Loadout'])==9 and all(not x['badges'] and x['tip'] for x in r['vas02Loadout']),'Loadout loses icon or exact item tooltip')
     a.focus();p.keyboard.press('i');p.locator('#native-tooltip[data-pinned="true"]').wait_for(state='visible')
     p.mouse.move(1,1);need(p.locator('#native-tooltip[data-pinned="true"]').is_visible(),'Pinned tooltip did not persist')
     snap(p,'vas02-pinned-item');p.keyboard.press('Escape')
     need(not p.locator('#native-tooltip').is_visible(),'Pinned tooltip not dismissed')
     a.hover();strip=p.locator('.h01-ux-inspector-strip')
     need(strip.get_attribute('data-selected-item')==a.get_attribute('data-item-id'),'Hover selection not reflected in inspector')
     for prop in ['rank','stars','gems']:
      need(strip.get_attribute('data-selected-'+prop)==(a.get_attribute('data-item-'+prop) or '0'),'Inspector lost exact '+prop)
     click(p,'.h01-ux-inspector-strip .h01-ux-open-inspector')
     p.locator('.h01-ux-dialog[open]').wait_for(state='visible')
     need(p.locator('.h01-ux-item-values .h01-ux-info-line').count()==3,'Item inspector lost progression values')
     snap(p,'hux03-item-inspector');p.keyboard.press('Escape')
     click(p,'.h01-ux-help-trigger')
     need(p.locator('.h01-ux-dialog[open] .h01-ux-help-row').count()>=3,'Gear help missing')
     snap(p,'hux03-help-gear');p.keyboard.press('Escape')
     other=p.locator('.p02-gear-cell[data-gear-tip]').nth(1)
     other.hover()
     target_id=other.get_attribute('data-item-id')
     jump=p.locator('.h01-ga-forge-jump')
     jump.scroll_into_view_if_needed();jump.click()
     need(p.locator('.native-forge-item').get_attribute('data-item-id')==target_id,'Forge selection points at wrong item')
     snap(p,'ga04-direct-forge')
    if tab in ['skills','matrix','titles']:
     gallery=p.locator('[data-h01-gallery="'+tab+'"]')
     choices=gallery.locator('[data-h01-gallery-choice]')
     need(choices.count()>=3,'Visual selector missing '+tab)
     seen=[]
     for i in range(choices.count()):
      c=choices.nth(i);c.scroll_into_view_if_needed();c.click(timeout=10000)
      detail=gallery.locator('[data-h01-gallery-visible="true"]')
      need(detail.count()==1 and detail.is_visible() and detail.locator('button[data-action]').count()>0,'Selection lost actual action '+tab)
      seen.append(gallery.get_attribute('data-selected'))
     need(len(set(seen))==choices.count(),'Repeated gallery selection '+tab)
     choices.first.scroll_into_view_if_needed();choices.first.click()
     r.setdefault('ga04Gallery',{})[tab]=seen
     snap(p,'ga04-gallery-'+tab)
    if tab in ['skills','matrix','formation']:
     key={'skills':'heroSkillPage','matrix':'heroMatrixPage','formation':'heroTroopPage'}[tab]
     n=first_view(p,'[data-page-key="'+key+'"]','[data-live-hero-panel="'+tab+'"]')
     r.setdefault('ux04Pager',{})[tab]=n
     need(n['total']==2 and n['visible']==2 and n['hits']==2,'Clipped task page controls '+tab+': '+str(n))
    if tab=='skills':
     r['microSkills']=[]
     for page_no in range(2):
      cards=p.locator('.h01-skill-card')
      got=cards.evaluate_all("""els=>els.map(e=>({name:e.dataset.h01Skill,level:Number(e.dataset.h01Level),state:e.dataset.h01SkillState,icon:!!e.querySelector('.h01-skill-icon'),effects:[...e.querySelectorAll('[data-h01-current]')].map(v=>Number(v.dataset.h01Current)),actions:e.querySelectorAll('.h01-skill-actions button').length}))""")
      need(len(got)==3 and all(x['icon'] and x['effects'] and x['actions'] for x in got),'Incomplete actual skill cards '+str(got))
      r['microSkills']+=got
      if page_no==0:
       r['microSkillTip']=check_tip(p,p.locator('.h01-skill-detail').first,'micro-skill-tooltip',False)
       p.mouse.move(1,1)
       click(p,'[data-page-key="heroSkillPage"][data-page="1"]')
      else:
       snap(p,'micro-skill-page2')
       click(p,'[data-page-key="heroSkillPage"][data-page="0"]')
     need(len(set(x['name'] for x in r['microSkills']))==6,'Not all six real combat skills')
    if tab=='specialty':
     r['microSpecialty']=p.locator('.h01-specialty').evaluate("""el=>({known:el.dataset.h01Specialty,bonus:el.querySelector('[data-h01-specialty-bonus]')?.dataset.h01SpecialtyBonus||null,ranks:[...el.querySelectorAll('[data-h01-rank]')].map(x=>({rank:x.dataset.h01Rank,current:x.dataset.h01Current,bonus:x.querySelector('strong').textContent}))})""")
     n=r['microSpecialty']
     if n['known']=='known':need(len(n['ranks'])==5 and sum(x['current']=='true' for x in n['ranks'])==1 and n['ranks'][3]['bonus']=='+12,5%','Specialty rank or exact 12.5% incorrect: '+str(n))
    if tab=='matrix':
     r['microMatrix']=p.locator('.live-matrix-card[data-h01-matrix-state]').evaluate_all("""els=>els.map(e=>({state:e.dataset.h01MatrixState,active:e.dataset.matrixActive==='true',unlocked:e.dataset.matrixUnlocked==='true',item:e.dataset.itemId,icon:!!e.querySelector('img'),status:!!e.querySelector('.h01-state-chip'),action:!!e.querySelector('button[data-action]')}))""")
     need(len(r['microMatrix'])==6 and all(x['item'] and x['icon'] and x['status'] and x['action'] and (not x['active'] or x['state']=='active') for x in r['microMatrix']),'Invalid actual matrix cards')
     r['microMatrixTip']=check_tip(p,p.locator('.live-matrix-card[data-gear-tip]').first,'micro-matrix-tooltip');p.mouse.move(1,1)
     # CI193 actual blocker: verify paging works after sequential selection, not just on initial mount.
     page1=p.locator('[data-h01-gallery="matrix"] [data-h01-gallery-choice]').evaluate_all("els=>els.map(e=>e.dataset.h01GalleryChoice)")
     click(p,'[data-page-key="heroMatrixPage"][data-page="1"]')
     page2=p.locator('[data-h01-gallery="matrix"] [data-h01-gallery-choice]').evaluate_all("els=>els.map(e=>e.dataset.h01GalleryChoice)")
     need(len(page1)==6 and len(page2)==6 and not set(page1)&set(page2),'Matrix pager did not change real items')
     next_choices=p.locator('[data-h01-gallery="matrix"] [data-h01-gallery-choice]')
     for i in range(next_choices.count()):
      c=next_choices.nth(i);c.scroll_into_view_if_needed();c.click(timeout=10000)
     n2=first_view(p,'[data-page-key="heroMatrixPage"]','[data-live-hero-panel="matrix"]')
     need(n2['total']==2 and n2['visible']==2 and n2['hits']==2,'Matrix pager inaccessible after page 2 selection: '+str(n2))
     snap(p,'pf05-matrix-page2')
     click(p,'[data-page-key="heroMatrixPage"][data-page="0"]')
     restored=p.locator('[data-h01-gallery="matrix"] [data-h01-gallery-choice]').evaluate_all("els=>els.map(e=>e.dataset.h01GalleryChoice)")
     need(restored==page1,'Matrix pager did not restore page 1')
     r['pf05MatrixPaging']={'first':page1,'second':page2,'restored':True,'page2Pager':n2}
     r['r2MatrixColor']=p.locator('[data-live-hero-panel="matrix"] .live-stat-row>b').first.evaluate('el=>getComputedStyle(el).color')
     need(r['r2MatrixColor']=='rgb(233, 213, 164)','Unreadable matrix totals: '+r['r2MatrixColor'])
    if tab=='artifacts':
     need(v['artifactSlots']==4,'Missing artifact slots')
     r['microArtifact']=p.locator('.v4-artifact-dock article[data-h01-artifact-state]').evaluate_all("""els=>els.map(e=>({state:e.dataset.h01ArtifactState,quality:!!e.querySelector('.h01-artifact-quality'),status:!!e.querySelector('.h01-state-chip'),branch:!!e.querySelector('.gear-artifact-evolution')}))""")
     need(len(r['microArtifact'])==4 and all(x['status'] and (x['state']!='equipped' or x['quality'] and x['branch']) for x in r['microArtifact']),'Artifact identity or evolution lost')
     r['uxArtifactTip']=check_tip(p,p.locator('.v4-artifact-dock article[data-gear-tip] img[data-item-art-id]').first,'ux-artifact-tooltip')
     p.mouse.move(1,1)
    snap(p,'view-'+tab);p.wait_for_timeout(250)
    if tab=='formation':
     controls=p.locator('.h01-formation-workspace :is([data-action="setSourceTroops"],[data-action="setReplenish"])')
     rows=[]
     for i in range(controls.count()):
      c=controls.nth(i);c.scroll_into_view_if_needed(timeout=10000)
      rows.append(c.evaluate("el=>{const b=el.getBoundingClientRect(),h=document.elementFromPoint(b.x+b.width/2,b.y+b.height/2);return {inside:b.top>=0&&b.bottom<=innerHeight,hit:!!h&&(h===el||el.contains(h)),disabled:el.disabled}}"))
     r['vas02Formation']=rows
     first=p.locator('.h01-ga-troop-controls').first
     inp=first.locator('[data-source-troop]')
     before=inp.input_value()
     maxbtn=first.locator('.h01-ga-count-button').last
     if maxbtn.is_enabled():
      maxbtn.scroll_into_view_if_needed();maxbtn.click()
      need(inp.input_value()==inp.get_attribute('max'),'Max draft count mismatch')
      snap(p,'ga04-formation-draft')
      first.locator('.h01-ga-count-button').first.click()
      need(inp.input_value()=='0','Return-all draft mismatch')
      inp.fill(before)
     need(rows and all(x['inside'] and (x['hit'] or x['disabled']) for x in rows),'Formation controls unreachable '+str(rows))
     snap(p,'vas02-formation-last')
    if tab=='skills':
     need(p.locator('.p02-skill-preview-drawer').count()==0,'Generic mock skill preview still displayed')
     help=p.locator('.h01-rules-drawer>summary');help.scroll_into_view_if_needed();help.click()
     p.locator('.h01-rules-drawer>small').scroll_into_view_if_needed();snap(p,'vas02-skill-rules')
     help.scroll_into_view_if_needed();help.click()
    if tab=='growth':
     for sub in ['refinement','path','potential','cultivation']:
      if sub=='cultivation':click(p,'[data-live-hero-tab="growth"]')
      else:click(p,'[data-hero-v2-sub="'+sub+'"]')
      p.locator('[data-p02-growth-panel="'+sub+'"]:not([hidden])').wait_for(state='visible',timeout=10000)
      r['growth'].append(sub)
      if sub=='path':
       r['ux04CompletedGrowth']=p.locator('.h01-growth-path .native-growth-card').evaluate_all("""els=>els.map(e=>({stage:e.dataset.stage,state:e.dataset.h01GrowthState,complete:e.querySelector('.h01-state-chip')?.dataset.state==='complete',disabled:e.querySelector('button').disabled,wrongLabel:e.textContent.includes('Chưa đủ điều kiện')}))""")
       need(len(r['ux04CompletedGrowth'])==4 and all(x['state']=='complete' and x['complete'] and x['disabled'] and not x['wrongLabel'] for x in r['ux04CompletedGrowth']),'Completed max growth shown as locked: '+str(r['ux04CompletedGrowth']))
      if sub=='refinement':
       n=first_view(p,'.r2-refine-grid [data-action="refineHero"]','[data-p02-growth-panel="refinement"]');r['r2Refinement']=n
       need(n['total']==5 and p.locator('[data-r2-material] option').count()==5 and p.locator('.h01-ga-refine-chance:visible').count()==1,'Missing five selectable alchemy actions and single visible quote: '+str(n))
      if sub=='cultivation':
       n=first_view(p,'.r2-session-grid [data-action="startCultivation"]','[data-p02-growth-panel="cultivation"]');r['r2Sessions']=n
       need(n['total']==1 and n['visible']==1 and p.locator('[data-r2-duration] option').count()==3,'One start action and three duration choices must be accessible: '+str(n))
       r['r2AffinityColor']=p.locator('.hero-affinity>small').first.evaluate('el=>getComputedStyle(el).color')
       need(r['r2AffinityColor']=='rgb(194, 214, 205)','Unreadable affinity copy: '+r['r2AffinityColor'])
      snap(p,'growth-'+sub);p.wait_for_timeout(200)
      if sub in ['path','refinement']:
       if sub=='path':
        for summary in p.locator('.h01-stage-disclosure>summary').all():summary.click()
       controls=p.locator('.native-growth-card button' if sub=='path' else '.r2-refine-grid [data-action="refineHero"]:visible')
       rows=[]
       for i in range(controls.count()):
        c=controls.nth(i);c.scroll_into_view_if_needed(timeout=10000)
        rows.append(c.evaluate("el=>{const b=el.getBoundingClientRect(),h=document.elementFromPoint(b.x+b.width/2,b.y+b.height/2);return {inside:b.top>=0&&b.bottom<=innerHeight,hit:!!h&&(h===el||el.contains(h)),disabled:el.disabled}}"))
       r['vas02Scroll'+sub]=rows
       need(rows and all(x['inside'] and (x['hit'] or x['disabled']) for x in rows),'Growth control unreachable '+sub+' '+str(rows))
       snap(p,'vas02-growth-'+('path' if sub=='path' else 'refine')+'-last')
   click(p,'[data-live-hero-tab="stats"]')
   for tag,width,height in [('compact',1024,600),('wide',1600,900)]:
    p.set_viewport_size({'width':width,'height':height});p.wait_for_timeout(300)
    snap(p,'vas02-'+tag+'-stats')
   p.set_viewport_size({'width':1280,'height':720});p.wait_for_timeout(300)
   r['artRoster']=[]
   ids=p.locator('[data-select-hero]').evaluate_all("els=>els.map(e=>e.dataset.selectHero)")
   for idx,hero_id in enumerate(ids[:6]):
    click(p,'[data-select-hero="'+hero_id+'"]')
    card=p.locator('.hero-dossier[data-p02-hero="'+hero_id+'"]');card.wait_for(state='visible')
    element=card.get_attribute('data-hero01-element')
    stage=card.locator('.h01-art-stage')
    if stage.count():
     need(stage.get_attribute('data-h01-art')==element,'Element/portrait mismatch')
     motion=stage.evaluate('el=>getComputedStyle(el).animationName')
     need(raster_stage(stage)['artDecoded'],'Undecoded actual raster stage')
     if hero_id=='hero-05':
      need(element=='wind' and motion=='none' and 'Phong' in card.locator('.hero-subtitle').inner_text(),'Source wind identity not localized')
     r['artRoster'].append({'id':hero_id,'element':element,'motion':motion})
     snap(p,'art-roster-'+str(idx+1));p.wait_for_timeout(350)
   if len(ids)>1:snap(p,'roster-selected')
   click(p,'[data-open-hero-support]');p.locator('.p02-recruit-card').first.wait_for(state='visible');snap(p,'recruitment')
   r['recruitCards']=p.locator('.p02-recruit-card').count()
   r['microRecruit']=p.locator('.p02-recruit-card').evaluate_all("""els=>els.map(e=>({state:e.dataset.h01RecruitState,element:e.dataset.h01RecruitElement,icon:!!e.querySelector('.h01-recruit-element img.h01-raster-icon'),source:!!e.querySelector('.p02-recruit-art-label[data-native-tip]'),reason:!!e.querySelector('.p02-recruit-status[data-native-tip]'),action:e.querySelector('[data-action="recruit"]')?.getBoundingClientRect().height||0}))""")
   need(len(r['microRecruit'])==6 and all(x['icon'] and x['source'] and x['reason'] and x['action']>=30 for x in r['microRecruit']),'Recruit identity/actions: '+str(r['microRecruit']))
   r['ux04RecruitHits']=p.locator('.p02-recruit-card').evaluate_all("""els=>els.map(e=>{const c=e.querySelector('.hero-recruit-caption'),a=e.getBoundingClientRect(),b=c.getBoundingClientRect();return {id:e.dataset.p02Hero,actions:[...e.querySelectorAll('.p02-recruit-actions button')].map(x=>{const r=x.getBoundingClientRect(),h=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return {action:x.dataset.action,inside:r.width>0&&r.height>=30&&r.top>=Math.max(a.top,b.top)-1&&r.bottom<=Math.min(a.bottom,b.bottom)+1&&r.left>=Math.max(a.left,b.left)-1&&r.right<=Math.min(a.right,b.right)+1,hit:!!h&&(h===x||x.contains(h)),disabled:x.disabled}})}})""")
   need(len(r['ux04RecruitHits'])==6 and all(c['actions'] and all(x['inside'] and (x['hit'] or x['disabled']) for x in c['actions']) for c in r['ux04RecruitHits']),'Recruitment action clipped or blocked: '+str(r['ux04RecruitHits']))
   r['microRecruitTip']=check_tip(p,p.locator('.p02-recruit-status').first,'micro-recruit-reason',False);p.mouse.move(1,1)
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
    r['artWood']=raster_stage(stage)
    r['artWood'].update({'id':wood['id'],'name':wood['name']})
    w=r['artWood'];need(w['element']=='wood' and w['motion']=='none' and w['decoded'] and w['artDecoded'] and w['render']=='raster' and w['svg']==0 and w['pointer']=='none','Missing Mộc actual raster art: '+str(w))
    wp.wait_for_timeout(500);snap(wp,'art-wood');wp.wait_for_timeout(700)
    # Actual paid learn and upgrade in the same isolated prepared account.
    click(wp,'[data-live-hero-tab="skills"]')
    skill=wp.locator('.h01-skill-card[data-h01-skill="Truy kích"]')
    before=wp.evaluate("id=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).heroes.find(h=>h.id===id)?.combatSkillPoints",wood['id'])
    click(wp,'.h01-skill-card[data-h01-skill="Truy kích"] [data-action="learnCombatSkill"]')
    wp.wait_for_function("id=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).heroes.find(h=>h.id===id)?.combatSkills?.['Truy kích']?.level===1",arg=wood['id'],timeout=30000)
    need(skill.get_attribute('data-h01-level')=='1','Learned level not reflected')
    fx=wp.locator('.h01-premium-fx[data-h01-fx-action="learnCombatSkill"][data-h01-fx-kind="script"]')
    r['rasterSkillLearn']=raster_fx(fx,'learnCombatSkill','script','success',5,25,1750)
    wp.wait_for_timeout(350);snap(wp,'pf05-skill-learn');snap(wp,'micro-skill-learned')
    click(wp,'.h01-skill-card[data-h01-skill="Truy kích"] [data-action="upgradeCombatSkill"]')
    wp.wait_for_function("id=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).heroes.find(h=>h.id===id)?.combatSkills?.['Truy kích']?.level===2",arg=wood['id'],timeout=30000)
    after=wp.evaluate("id=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).heroes.find(h=>h.id===id)?.combatSkillPoints",wood['id'])
    r['microSkillPaid']={'hero':wood['id'],'beforePoints':before,'afterPoints':after,'level':int(skill.get_attribute('data-h01-level')),'effect':skill.locator('[data-h01-current]').first.get_attribute('data-h01-current')}
    need(after<before and r['microSkillPaid']['level']==2,'Actual paid upgrade not reflected')
    fx=wp.locator('.h01-premium-fx[data-h01-fx-action="upgradeCombatSkill"][data-h01-fx-kind="script"]')
    r['rasterSkillUpgrade']=raster_fx(fx,'upgradeCombatSkill','script','success',5,25,1550)
    wp.wait_for_timeout(450);snap(wp,'pf05-skill-upgrade');snap(wp,'micro-skill-upgraded')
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
    r['uxStarResult']=cue.evaluate("""el=>({result:el.dataset.result,from:Number(el.dataset.from),to:Number(el.dataset.to),sparks:el.querySelectorAll('.h01-forge-burst>i').length,pointer:getComputedStyle(el).pointerEvents,motion:getComputedStyle(el,'::before').animationName})""")
    v=r['uxStarResult'];need(v['result']=='success' and v['from']==forge['before'] and v['to']==forge['after'] and v['sparks']==0 and v['pointer']=='none','Invalid actual star feedback '+str(v))
    layer=fp.locator('.h01-premium-fx[data-h01-fx-action="starUpGear"]')
    layer.wait_for(state='visible',timeout=10000)
    r['pf05Star']=raster_fx(layer,'starUpGear','constellation','success',5,25,2050)
    need(r['pf05Star']['advancedFrame']>r['pf05Star']['frame'],'Atlas did not advance')
    fp.wait_for_timeout(230);snap(fp,'pf05-star-gather')
    fp.wait_for_timeout(400);snap(fp,'pf05-star-impact');snap(fp,'ux-forge-star-burst')
    fp.emulate_media(reduced_motion='reduce')
    need(not layer.is_visible(),'Reduced motion must hide active premium FX')
    fp.emulate_media(reduced_motion='no-preference')
    fp.wait_for_function("x=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).heroes.find(h=>h.id===x.heroId)?.gearEnhancements?.[x.itemId]?.stars===x.after",arg=forge,timeout=30000)
    cue.wait_for(state='detached',timeout=10000)
    need(layer.count()==0,'Premium FX not cleaned up')
    need(int(target.get_attribute('data-item-stars'))==forge['after'],'Updated UI stars missing')
    r['uxStarAfter']=int(target.get_attribute('data-item-stars'))
    snap(fp,'ux-forge-after')
    r['uxForgeUpdatedTooltip']=check_tip(fp,target,'ux-forge-updated-tooltip')
    need(r['uxForgeUpdatedTooltip']['stars']==str(forge['after']),'Tooltip stale after actual upgrade')
   finally:
    fc.close()
    if fv:fv.save_as(str(OUT/'hero01-forge-runtime.webm'))
   need(not r['errors'],'Page errors in supplementary fixtures')
   r['visualAudit']=studio.finish()
   need(r['visualAudit']['status']=='PASS_GEOMETRY_CONTRACTS_ONLY','PF05 evidence contract: '+str(r['visualAudit']))
   r['status']='PASS'
  finally:
   ctx.close()
   if video:video.save_as(str(OUT/'hero01-runtime.webm'))
   browser.close()
except Exception as e:
 r['failure']=str(e);traceback.print_exc()
finally:
 if 'visualAudit' not in r:r['visualAudit']=studio.finish()
 (OUT/'receipt.json').write_text(json.dumps(r,ensure_ascii=False,indent=2));print(json.dumps(r,ensure_ascii=False))
if r['status']!='PASS':raise SystemExit(1)
