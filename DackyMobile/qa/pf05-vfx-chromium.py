"""Independent Chromium evidence of remaining 17 PF05 profiles, no synthetic event or DOM mutation.
Pre-seeded eligibility is not earned progression. Each action uses a new storage partition.
"""
import json, os, traceback, re
from pathlib import Path
from datetime import datetime, timezone
from playwright.sync_api import sync_playwright
OUT=Path('qa/pf05-vfx-evidence')
manifest=json.loads((OUT/'manifest.json').read_text())
URL=Path('dist/offline.html').resolve().as_uri()
receipt={'baseline':manifest['baseline'],'head':os.environ.get('GITHUB_SHA'),'scope':'17 previously unproven profiles only','status':'FAIL','cases':[]}
def need(ok,msg):
 if not ok: raise AssertionError(msg)
def attr(key,val): return '['+key+'='+json.dumps(str(val),ensure_ascii=False)+']'
def snap(page,path):page.screenshot(path=str(path),timeout=20000,animations='allow')
def click(loc):
 loc.wait_for(state='visible',timeout=12000)
 loc.scroll_into_view_if_needed(timeout=10000)
 hit=loc.evaluate("""el=>{const r=el.getBoundingClientRect(),h=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return !!h&&(h===el||el.contains(h))&&!el.disabled}""")
 need(hit,'Real control obstructed or disabled: '+loc.inner_text()[:200])
 loc.click(timeout=10000)
PROJECT=r"""({a,hero})=>{
 const s=JSON.parse(localStorage.getItem('dacky-mobile-save-v1')),h=s.heroes.find(x=>x.id===hero),p=s.d08Runtime?.heroProgressionR2,u=h.gearEnhancements?.[a.itemId]||{};
 switch(a.type){
 case 'enhanceGear':return {rank:u.rank||0};
 case 'socketGearGem':case 'removeGearGem':return {gems:u.gems||[]};
 case 'finishCultivation':case 'cancelCultivation':return {room:!!p?.rooms?.[h.id],kind:p?.last?.[h.id]?.kind||null,serial:p?.last?.[h.id]?.serial||null,finished:!!p?.last?.[h.id]?.finished,xp:p?.last?.[h.id]?.xp||0};
 case 'advanceCombatSkill':return {advanced:!!h.combatSkills?.[a.skill]?.advanced,points:h.combatSkillPoints};
 case 'upgradeTalent':return {rank:h.talentRank,shards:h.shards};
 case 'allocatePotential':return {value:h.potential?.[a.stat]||0};
 case 'ascendHero':return {count:h.ascensionCount,level:h.level};
 case 'deifyHero':return {deified:!!h.deified,divine:h.divineLevel};
 case 'rebirthHero':return {count:h.rebirths||0,level:h.level,root:h.rootBonus||0};
 case 'trainDivine':return {divine:h.divineLevel};
 case 'evolveArtifact':{const slot=Object.keys(h.equipment||{}).find(k=>h.equipment[k]===a.itemId),r=s.d08Runtime.artifactCopies,p=r.records[r.equipped[h.id][slot]];return {copyId:p.id,tier:p.tier||0,branch:p.branch||null,vouchers:s.gameplay.questVouchers}}
 case 'useMatrix':case 'switchMatrix':return {matrices:h.matrices||[],active:h.activeMatrix||null};
 case 'claimHeroTitle':return {id:h.sourceTitle?.id||null,received:s.gameplay.v4.titleReceipts.includes(a.titleId)};
 case 'setSourceTroops':return {count:h.sourceSquad?.[a.troopId]||0,reserve:s.army[a.troopId]||0};
 }}"""
def prepare_control(page,c):
 a=c['action'];name=c['name'];extra=c['extra']
 click(page.locator('[data-live-hero-tab='+json.dumps(c['tab'])+']'))
 if extra.get('growth'):click(page.locator('[data-p02-growth-tab='+json.dumps(extra['growth'])+']'))
 if c['tab']=='gear':
  for n in range(1,extra['gearPage']+1):click(page.locator('[data-page-key="heroGearPage"]'+attr('data-page',n)))
 if c['tab']=='skills':click(page.locator('[data-h01-gallery="skills"] '+attr('data-h01-gallery-choice',a['skill'])))
 if c['tab']=='matrix':click(page.locator('[data-h01-gallery="matrix"] '+attr('data-h01-gallery-choice',a['itemId'])))
 if c['tab']=='titles':click(page.locator('[data-h01-gallery="titles"] '+attr('data-h01-gallery-choice',a['titleId'])))
 if name=='evolveArtifact':
  drawer=page.locator('.v4-artifact-dock article'+attr('data-item-id',a['itemId'])+' .gear-artifact-evolution')
  click(drawer.locator('summary'))
 if name=='finishCultivation':return None
 sel='[data-action='+json.dumps(name)+']'
 for key,field in [('itemId','data-item'),('skill','data-skill'),('branch','data-branch'),('titleId','data-title'),('troopId','data-troop'),('stat','data-stat')]:
  if key in a:sel+=attr(field,a[key])
 if name=='removeGearGem':sel+=attr('data-gem',a['gemId'])
 if name=='allocatePotential':sel+=(':not([data-count])' if a['count']==1 else attr('data-count',a['count']))
 if name=='socketGearGem':
  gem=page.locator('[data-gem-select='+json.dumps(a['heroId']+':'+a['itemId'])+']')
  gem.select_option(a['gemId'])
 if name=='setSourceTroops':
  field=page.locator('[data-source-troop='+json.dumps(a['heroId']+':'+a['troopId'])+']')
  # Formation pages may include only a subset of units. Real page controls, not hidden DOM.
  for _ in range(50):
   if field.count():break
   nxt=page.locator('[data-page-key="heroTroopPage"]:enabled').last
   if not nxt.count():break
   click(nxt)
  field.fill(str(a['count']))
 loc=page.locator(sel).first
 loc.wait_for(state='visible',timeout=10000);loc.scroll_into_view_if_needed(timeout=10000)
 return loc
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path='/usr/bin/google-chrome',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 for c in manifest['cases']:
  out=OUT/c['name'];out.mkdir(exist_ok=True)
  row={'name':c['name'],'kind':c['kind'],'status':'FAIL','errors':[]};receipt['cases'].append(row)
  if c['prepare']!='READY':
   row.update(status='FAIL_PREPARE',error=c.get('error'),trace=c.get('trace'));continue
  ctx=None;video=None;page=None
  try:
   data=json.loads((OUT/c['fixture']).read_text());a=c['action'];args={'a':a,'hero':a['heroId']}
   ctx=browser.new_context(viewport={'width':1280,'height':720},service_workers='block',record_video_dir=str(out/'raw'),record_video_size={'width':1280,'height':720})
   page=ctx.new_page();video=page.video
   page.on('pageerror',lambda e:row['errors'].append(str(e)))
   page.clock.install(time=datetime.fromtimestamp(data['lastTickAt']/1000,tz=timezone.utc))
   page.add_init_script("if(!localStorage.getItem('dacky-mobile-save-v1'))localStorage.setItem('dacky-mobile-save-v1',"+json.dumps(json.dumps(data,ensure_ascii=False))+");")
   page.on('dialog',lambda d:d.accept())
   page.goto(URL,wait_until='domcontentloaded',timeout=90000)
   click(page.locator('#primary-nav [data-view="heroes"]'))
   hero=page.locator('.hero-dossier'+attr('data-p02-hero',a['heroId']))
   hero.wait_for(state='visible',timeout=20000)
   loc=prepare_control(page,c);row['before']=page.evaluate(PROJECT,args)
   need(row['before']==c['before'],'Initial save differs from prepared engine state: '+str(row['before']))
   snap(page,out/'before.png')
   if c['name']=='finishCultivation':
    remaining=page.evaluate("""id=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).d08Runtime.heroProgressionR2.rooms[id].finishAt-Date.now()""",a['heroId'])
    need(remaining>1200,'Room already expired before observation')
    page.clock.fast_forward(int(remaining)-600)
    page.clock.run_for(1300)
   else:click(loc)
   fx=page.locator('.h01-premium-fx'+attr('data-h01-fx-action',c['name']))
   fx.wait_for(state='visible',timeout=3500)
   page.wait_for_function("name=>document.querySelector('.h01-premium-fx[data-h01-fx-action='+JSON.stringify(name)+']')?.dataset.decoded==='true'",arg=c['name'],timeout=3000)
   row['fx']=fx.evaluate("""el=>({action:el.dataset.h01FxAction,kind:el.dataset.h01FxKind,result:el.dataset.h01FxResult,duration:+el.dataset.h01FxDuration,pointer:getComputedStyle(el).pointerEvents,render:el.dataset.render,grid:+el.dataset.h01FxGrid,frames:+el.dataset.h01FxFrames,frame:+el.dataset.h01FxFrame,asset:el.dataset.h01FxAsset,svg:el.querySelectorAll('svg').length})""")
   v=row['fx'];need(v['kind']==c['kind'] and v['result']=='success' and v['pointer']=='none' and v['render']=='atlas' and v['grid'] in (4,5,6) and v['frames']==v['grid']**2 and v['svg']==0 and v['asset'].endswith('/'+c['name']+'.webp'),'Actual raster VFX mismatch '+str(v))
   page.wait_for_timeout(220);need(int(fx.get_attribute('data-h01-fx-frame'))>v['frame'],'Raster frame did not advance');snap(page,out/'phase-1.png')
   page.wait_for_timeout(350);snap(page,out/'phase-2.png')
   page.wait_for_function("(arg)=>{const p="+PROJECT+";return JSON.stringify(p(arg.args))!==JSON.stringify(arg.before)}",arg={'args':args,'before':row['before']},timeout=12000)
   row['after']=page.evaluate(PROJECT,args)
   expected=c['expected'];actual=row['after']
   if c['name'] in ('finishCultivation','cancelCultivation'):
    need(not actual['room'] and actual['kind']=='cultivation' and actual['serial']!=row['before']['serial'] and actual['xp']>0 and actual['finished']==(c['name']=='finishCultivation'),'Wrong real room settlement '+str(actual))
    if c['name']=='finishCultivation':need(actual['xp']==expected['xp'],'Finished XP differs from engine quote')
   else:need(actual==expected,'Saved result differs from engine preflight: '+str(actual)+' expected '+str(expected))
   need(page.evaluate("JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).version")==4,'Save changed')
   fx.wait_for(state='detached',timeout=6000);snap(page,out/'after.png')
   need(not row['errors'],'Chromium errors: '+str(row['errors']))
   row['status']='PASS_REAL_ACTION'
  except Exception as e:
   row.update(error=str(e),trace=traceback.format_exc())
   if page:
    try:
     row['observedAfter']=page.evaluate(PROJECT,args)
     snap(page,out/'failure.png')
    except Exception:pass
  finally:
   if ctx:ctx.close()
   if video:
    try:video.save_as(str(out/'runtime.webm'));row['video']=c['name']+'/runtime.webm'
    except Exception as e:row['videoError']=str(e);row['status']='FAIL'
   print('PF05_CASE '+json.dumps(row,ensure_ascii=False),flush=True)
   (OUT/'receipt.json').write_text(json.dumps(receipt,ensure_ascii=False,indent=2))
 browser.close()
receipt['passed']=sum(1 for x in receipt['cases'] if x['status']=='PASS_REAL_ACTION' and x.get('video'))
receipt['total']=len(receipt['cases'])
receipt['status']='PASS' if receipt['passed']==receipt['total']==17 else 'FAIL'
(OUT/'receipt.json').write_text(json.dumps(receipt,ensure_ascii=False,indent=2))
print('PF05_TOTAL '+json.dumps({'passed':receipt['passed'],'total':receipt['total'],'status':receipt['status']}))
if receipt['status']!='PASS':raise SystemExit(1)
