"""Real offline quest button clicks: navigation must not perform a gameplay action."""
import json,os,traceback,hashlib
from pathlib import Path
from playwright.sync_api import sync_playwright
OUT=Path('qa/quest-navigation-evidence');OUT.mkdir(exist_ok=True,parents=True)
res={'head':os.environ.get('GITHUB_SHA'),'status':'FAIL','cases':[],'errors':[]}
scoped=os.environ.get('DACKY_PLAYER_SCOPE')=='06.02'
offline=Path('dist/offline.html').resolve()
if scoped:res.update(scope='06.02',htmlBytes=offline.stat().st_size,sha256=hashlib.sha256(offline.read_bytes()).hexdigest(),networkAttempts=[],localDependencies=[])
def check(v,m):
    if not v:raise AssertionError(m)
try:
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path='/usr/bin/google-chrome',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
        page=browser.new_page(viewport={'width':1280,'height':720},service_workers='block',offline=scoped)
        page.on('pageerror',lambda e:res['errors'].append(str(e)))
        if scoped:
            def request(req):
                url=req.url.split('#')[0]
                if url.startswith(('http:','https:','ws:','wss:')):res['networkAttempts'].append(url)
                elif url.startswith('file:') and url!=offline.as_uri():res['localDependencies'].append(url)
            page.on('request',request)
            page.on('console',lambda m:res['errors'].append(m.text[:500]) if m.type=='error' else None)
        page.goto(Path('dist/offline.html').resolve().as_uri(),wait_until='domcontentloaded',timeout=90000)
        page.locator('#new-city-name').fill('QA Điều hướng',timeout=60000)
        page.locator('form[data-form="new-game"] button').first.click()
        page.locator('.art01-guide').wait_for(timeout=60000)
        check('0/3' in page.locator('.city-queue-toggle').inner_text(),'Starter HUD missing three slots')
        def main_tasks():
            page.locator('#primary-nav [data-view="quests"]').click()
            tab=page.locator('[role="tab"][aria-label="Chính tuyến D07"]')
            if tab.count():tab.click()
            chapter=page.locator('.p09-chapter').filter(has_text='Tây Kỳ khởi nghĩa').first
            chapter.locator('summary').click() if not chapter.evaluate('el=>el.open') else None
            return chapter
        def go(focus,expected,selector):
            chapter=main_tasks()
            target=chapter.locator('[data-quest-focus="'+focus+'"]').first
            target.wait_for(state='visible',timeout=15000)
            target.click()
            page.wait_for_function("view=>location.hash==='#'+view",arg=expected,timeout=15000)
            page.locator(selector).first.wait_for(state='visible',timeout=15000)
            res['cases'].append(focus)
            page.screenshot(path=str(OUT/(focus+'.png')),timeout=20000)
        if scoped:
            chapter=main_tasks()
            page.screenshot(path=str(OUT/'06.02-main-before.png'))
            claim=chapter.locator('[data-action="claimD07Task"][data-quest="d07-c1-q1"]')
            check(claim.is_enabled(),'Starter earned claim must be available')
            claim.click()
            page.wait_for_function("Boolean(JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).d08Runtime.questClaims?.['d07-c1-q1'])")
            chapter=main_tasks()
            check(chapter.locator('[data-action="claimD07Task"][data-quest="d07-c1-q1"]').is_disabled(),'Claimed reward must not be clickable again')
            res['claimedStarter']=True
            page.screenshot(path=str(OUT/'06.03-main-claimed.png'))
            for name in ('Hằng ngày','Hằng tuần','Thành tựu','Thăng quan'):
                tab=page.get_by_role('tab',name=name,exact=True)
                tab.click()
                pane=page.locator('#'+tab.get_attribute('aria-controls'))
                check(pane.is_visible(),name+' tab hidden')
                page.screenshot(path=str(OUT/({'Hằng ngày':'06.04-daily','Hằng tuần':'06.04-weekly','Thành tựu':'06.04-milestone','Thăng quan':'06.05-rank'}[name]+'.png')))
            res['cycleAndRankTabs']='OBSERVED'
        go('building','city','.art01-inspector')
        go('train','army','#train-count')
        check(page.locator('#train-count').input_value()=='20','Training quantity not selected')
        go('recruit','heroes','.hero-recruit-view')
        go('formation','heroes','[data-live-hero-tab="formation"][aria-pressed="true"]')
        go('scout','world','.map-side')
        go('raid','world','.map-side')
        check(page.evaluate("JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).version")==4,'Save schema changed')
        check(not res['errors'],'Browser runtime errors '+str(res['errors']))
        if scoped:check(not res['networkAttempts'] and not res['localDependencies'],'Standalone dependencies')
        browser.close()
        res['status']='PASS'
except Exception as e:
    res['failure']=str(e);traceback.print_exc()
finally:
    (OUT/'browser.json').write_text(json.dumps(res,ensure_ascii=False,indent=2),encoding='utf-8')
    print('QUEST NAVIGATION BROWSER '+json.dumps(res,ensure_ascii=False))
if res['status']!='PASS':raise SystemExit(1)
