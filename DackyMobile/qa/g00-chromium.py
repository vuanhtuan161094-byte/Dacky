"""Focused real UI test: no injected save/resources, no fake battle receipt."""
import json,os,traceback
from pathlib import Path
from playwright.sync_api import sync_playwright
OUT=Path('qa/g00-evidence');OUT.mkdir(exist_ok=True,parents=True)
result={'head':os.environ.get('GITHUB_SHA'),'status':'FAIL','actions':[],'errors':[]}
def need(x,m):
    if not x:raise AssertionError(m)
try:
    with sync_playwright() as pw:
        browser=pw.chromium.launch(headless=True,channel='chromium',args=['--no-sandbox'])
        page=browser.new_page(viewport={'width':1280,'height':720},service_workers='block')
        page.on('pageerror',lambda e:result['errors'].append(str(e)))
        page.clock.install()
        page.goto('http://127.0.0.1:4173/',wait_until='domcontentloaded',timeout=90000)
        page.locator('#new-city-name').fill('QA Tân Chủ G00')
        page.locator('form[data-form="new-game"] button').click()
        page.locator('.art01-guide [data-g00-action="claimD07Task"]').wait_for(timeout=90000)
        page.screenshot(path=str(OUT/'00-fresh.png'))
        def save():
            return page.evaluate("""async()=>{const {loadGame}=await import('/src/store.js');return await loadGame();}""")
        page.wait_for_function("localStorage.getItem('dacky-mobile-save-v1')!==null",timeout=30000)
        def advance_job(s):
            q=s['queues'].get('march') or s['queues'].get('construction') or s['queues'].get('training')
            if q and q.get('finishAt',0)>s['lastTickAt']:
                page.clock.fast_forward(max(1000,int(q['finishAt']-s['lastTickAt'])+2000))
                page.wait_for_timeout(1000)
                return True
            return False
        for i in range(75):
            s=save()
            if not s:page.wait_for_timeout(500);continue
            if s['levels']['citadel']>=3:break
            live=page.locator('.manual-battle-panel .combat-order-deck')
            if live.count():
                deck=live.first
                if not s['queues']['march'].get('battleCommands'):
                    page.screenshot(path=str(OUT/'01-first-battle.png'))
                    deck.locator('[data-battle-choice="artifact-card"][data-value="5061"]').click()
                    deck.locator('[data-battle-choice="artifact-card"][data-value="5040"]').click()
                    need(deck.get_attribute('data-projected-mp')=='20','Starter MP quote')
                    page.locator('.battle-issue').click()
                    result['actions'].append('first-two-casts')
                else:page.locator('.battle-auto[data-action="battleAuto"]').click()
                page.wait_for_timeout(800)
                if page.locator('[data-replay-close]').count():page.locator('[data-replay-close]').click()
                continue
            if advance_job(s):continue
            guide=page.locator('.art01-guide').first
            action=guide.locator('[data-g00-action]')
            need(action.count()==1 and action.is_enabled(),'Guide unavailable: '+guide.inner_text())
            name=action.get_attribute('data-g00-action')
            result['actions'].append(name)
            action.click()
            page.wait_for_timeout(750)
        s=save()
        need(s['levels']['citadel']==3 and s['tutorialStep']==6,'Chapter I not completed in actual UI')
        need(any(h['id']=='hero-02' for h in s['heroes']),'Na Tra not recruited')
        need(any(r.get('victory') for r in s['reports']),'No genuine battle victory')
        casts=[e for r in s['reports'] for rnd in r.get('rounds',[]) for e in rnd.get('events',[]) if e.get('type')=='artifactCast' and e.get('side')==0]
        need([(str(e.get('artifactId')),e.get('manaCost')) for e in casts[:2]]==[('5061',120),('5040',150)],'Two genuine starter casts not recorded')
        page.screenshot(path=str(OUT/'02-chapter-two.png'))
        page.reload(wait_until='domcontentloaded')
        page.locator('.art01-guide').wait_for(timeout=90000)
        again=save();need(again['version']==4 and again['levels']['citadel']==3 and again['tutorialStep']==6,'Save reload')
        need(not result['errors'],str(result['errors']))
        result.update(status='PASS',save=4,city=3,progress=6,casts=casts[:2])
        browser.close()
except Exception as e:
    result['errors'].append(str(e));result['trace']=traceback.format_exc()
finally:
    (OUT/'chromium.json').write_text(json.dumps(result,ensure_ascii=False,indent=2))
    print('G00 CHROMIUM '+json.dumps(result,ensure_ascii=False))
if result['status']!='PASS':raise SystemExit(1)
