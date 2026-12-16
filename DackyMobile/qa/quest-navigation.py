"""Real offline quest button clicks: navigation must not perform a gameplay action."""
import json,os,traceback
from pathlib import Path
from playwright.sync_api import sync_playwright
OUT=Path('qa/quest-navigation-evidence');OUT.mkdir(exist_ok=True,parents=True)
res={'head':os.environ.get('GITHUB_SHA'),'status':'FAIL','cases':[],'errors':[]}
def check(v,m):
    if not v:raise AssertionError(m)
try:
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path='/usr/bin/google-chrome',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
        page=browser.new_page(viewport={'width':1280,'height':720},service_workers='block')
        page.on('pageerror',lambda e:res['errors'].append(str(e)))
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
        go('building','city','.art01-inspector')
        go('train','army','#train-count')
        check(page.locator('#train-count').input_value()=='20','Training quantity not selected')
        go('recruit','heroes','.hero-recruit-view')
        go('formation','heroes','[data-live-hero-tab="formation"][aria-pressed="true"]')
        go('scout','world','.map-side')
        go('raid','world','.map-side')
        check(page.evaluate("JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).version")==4,'Save schema changed')
        check(not res['errors'],'Browser runtime errors '+str(res['errors']))
        browser.close()
        res['status']='PASS'
except Exception as e:
    res['failure']=str(e);traceback.print_exc()
finally:
    (OUT/'browser.json').write_text(json.dumps(res,ensure_ascii=False,indent=2),encoding='utf-8')
    print('QUEST NAVIGATION BROWSER '+json.dumps(res,ensure_ascii=False))
if res['status']!='PASS':raise SystemExit(1)
