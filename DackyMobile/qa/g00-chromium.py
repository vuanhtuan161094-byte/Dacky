"""Focused real UI test: no injected save/resources, no fake battle receipt."""
import json,os,traceback,hashlib
from pathlib import Path
from playwright.sync_api import sync_playwright
OUT=Path('qa/g00-evidence');OUT.mkdir(exist_ok=True,parents=True)
scoped=os.environ.get('DACKY_PLAYER_SCOPE')=='06.01'
result={'head':os.environ.get('GITHUB_SHA'),'status':'FAIL','actions':[],'errors':[]}
if scoped:
    offline=Path('dist/offline.html').resolve()
    result.update(scope='06.01',htmlBytes=offline.stat().st_size,sha256=hashlib.sha256(offline.read_bytes()).hexdigest(),networkAttempts=[],localDependencies=[],freshAccount=True,clock='advance scheduled jobs only; no injected save or resource grants')
def need(x,m):
    if not x:raise AssertionError(m)
try:
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path='/usr/bin/google-chrome',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
        page=browser.new_page(viewport={'width':1280,'height':720},service_workers='block',offline=scoped)
        page.on('pageerror',lambda e:result['errors'].append(str(e)))
        if scoped:
            def request(req):
                url=req.url.split('#')[0]
                if url.startswith(('http:','https:','ws:','wss:')):
                    result['networkAttempts'].append(url)
                elif url.startswith('file:') and url!=offline.as_uri():
                    result['localDependencies'].append(url)
            page.on('request',request)
            page.on('console',lambda m:result['errors'].append(m.text[:500]) if m.type=='error' else None)
        page.clock.install()
        page.goto(offline.as_uri() if scoped else 'http://127.0.0.1:4173/',wait_until='domcontentloaded',timeout=90000)
        page.locator('form[data-form="new-game"]').wait_for(timeout=90000)
        if scoped:need(page.evaluate("localStorage.getItem('dacky-mobile-save-v1')===null"),'Fresh account must not contain an injected save')
        page.locator('#new-city-name').fill('QA Tân Chủ G00')
        page.locator('form[data-form="new-game"] button').click()
        page.locator('.art01-guide [data-g00-action="claimD07Task"]').wait_for(timeout=90000)
        page.screenshot(path=str(OUT/'00-fresh.png'))
        # Keep a real pointer click, but avoid Playwright's two-RAF stability
        # heuristic when its own virtual clock has just jumped. Require the
        # center to hit the visible enabled button and a persisted receipt.
        def click_visible(locator):
            locator.wait_for(state='visible',timeout=30000)
            # scroll_into_view_if_needed also waits for RAF stability. Scroll without
            # animation, then verify the actual hit target before the real pointer click.
            locator.evaluate("el=>el.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'})")
            point=locator.evaluate("""el=>{const r=el.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,hit=document.elementFromPoint(x,y),css=getComputedStyle(el);return {x,y,w:r.width,h:r.height,valid:!el.disabled&&r.width>0&&r.height>0&&css.visibility==='visible'&&css.display!=='none'&&!!hit&&(hit===el||el.contains(hit)),hit:hit?.outerHTML.slice(0,250)};}""")
            need(point['valid'],'Button is obstructed or disabled: '+str(point))
            page.mouse.click(point['x'],point['y'])
        guide_check=page.locator('.art01-guide').evaluate("""el=>{const box=el.getBoundingClientRect(),copy=el.querySelector('div'),b=el.querySelector('b'),btn=el.querySelector('button');return {width:box.width,copyWidth:copy.getBoundingClientRect().width,description:getComputedStyle(copy.querySelector('span')).display,overflow:b.scrollWidth>b.clientWidth,button:btn.getBoundingClientRect().width};}""")
        need(guide_check['width']>=220 and guide_check['copyWidth']>=180 and guide_check['description']!='none' and not guide_check['overflow'],'Guide must be readable: '+str(guide_check))
        result['guideLayout']=guide_check
        def save():
            return page.evaluate("""()=>{const s=JSON.parse(localStorage.getItem('dacky-mobile-save-v1')||'null');if(s){const g=s.d08Runtime?.g03;s.queues.march=g?.active?.[g.selected]||Object.values(g?.active||{})[0]||s.queues.march||null;}return s;}""")
        page.wait_for_function("localStorage.getItem('dacky-mobile-save-v1')!==null",timeout=30000)
        def advance_job(s):
            q=s['queues'].get('march') or s['queues'].get('construction') or s['queues'].get('training')
            if q and q.get('finishAt',0)>s['lastTickAt']:
                page.clock.fast_forward(max(1000,int(q['finishAt']-s['lastTickAt'])+2000))
                page.wait_for_function("""old=>{const s=JSON.parse(localStorage.getItem('dacky-mobile-save-v1')||'null');return s&&s.lastTickAt>old;}""",arg=s['lastTickAt'],timeout=30000)
                return True
            return False
        for i in range(75):
            s=save()
            if not s:page.wait_for_timeout(500);continue
            if s['levels']['citadel']>=3:break
            live=page.locator('.manual-battle-panel .combat-order-deck')
            if live.count():
                deck=live.first
                used_auto=bool(s['queues']['march'].get('battleCommands'))
                if not used_auto:
                    page.wait_for_function("document.querySelector('.r10-battle-canvas')?.dataset.ready==='1'",timeout=30000)
                    page.screenshot(path=str(OUT/'01-first-battle.png'))
                    click_visible(deck.locator('[data-battle-choice="artifact-card"][data-value="5061"]'))
                    click_visible(deck.locator('[data-battle-choice="artifact-card"][data-value="5040"]'))
                    need(json.loads(deck.get_attribute('data-selection'))==['5061','5040'],'Ordered two starter artifacts')
                    need(int(deck.get_attribute('data-projected-mp'))==int(deck.get_attribute('data-mp'))-270,'Starter MP quote')
                    click_visible(deck.locator('[data-battle-choice="stance"][data-value="balanced"]'))
                    page.screenshot(path=str(OUT/'01b-two-casts-selected.png'))
                    click_visible(page.locator('.battle-issue'))
                    result['actions'].append('first-two-casts')
                else:click_visible(page.locator('.battle-auto[data-action="battleAuto"]'))
                page.wait_for_function("""old=>{const s=JSON.parse(localStorage.getItem('dacky-mobile-save-v1')||'null');return s&&JSON.stringify(s.d08Runtime?.g03?.active?.[s.d08Runtime?.g03?.selected]||null)!==old;}""",arg=json.dumps(s['queues']['march'],ensure_ascii=False,separators=(',',':')),timeout=30000)
                if used_auto:
                    page.locator('[data-replay-close]').wait_for(state='visible',timeout=30000)
                    click_visible(page.locator('[data-replay-close]'))
                    need(page.locator('.replay-theater').count()==0,'Replay still obstructs next guide')
                elif page.locator('[data-replay-close]').count():click_visible(page.locator('[data-replay-close]'))
                continue
            if advance_job(s):continue
            guide=page.locator('.art01-guide').first
            action=guide.locator('[data-g00-action]')
            need(action.count()==1 and action.is_enabled(),'Guide unavailable: '+guide.inner_text())
            name=action.get_attribute('data-g00-action')
            result['actions'].append(name)
            previous=len(s.get('d08Runtime',{}).get('receipts',{}))
            if name=='territoryScout':page.screenshot(path=str(OUT/'00b-scout-guide.png'))
            click_visible(action)
            page.wait_for_function("""n=>{const s=JSON.parse(localStorage.getItem('dacky-mobile-save-v1')||'null');return s&&Object.keys(s.d08Runtime?.receipts||{}).length>n;}""",arg=previous,timeout=30000)
        s=save()
        need(s['levels']['citadel']==3 and s['tutorialStep']==6,'Chapter I not completed in actual UI')
        need(any(h['id']=='hero-02' for h in s['heroes']),'Na Tra not recruited')
        need(any(r.get('victory') for r in s['reports']),'No genuine battle victory')
        # Close the remaining 24.01 evidence gap on this same earned account.
        if scoped:
            won=next(r for r in s['reports'] if r.get('victory') and r.get('combatBattleId'))
            battle_id=won['combatBattleId']
            q=s.get('queues',{}).get('march')
            if q and q.get('battleId')==battle_id and q.get('phase')=='RETURNING':
                advance_job(s);s=save()
            g=s.get('d08Runtime',{}).get('g03',{})
            need(not any(q.get('battleId')==battle_id for q in g.get('active',{}).values()),'First victorious army still active')
            receipt=next((r for r in g.get('receipts',{}).values() if r.get('battleId')==battle_id),None)
            need(receipt is not None,'Missing actual first army return receipt')
            result['firstArmyReturn']={'battleId':battle_id,'receipt':receipt}
            page.screenshot(path=str(OUT/'24-first-army-returned.png'))
        casts=[e for r in s['reports'] for rnd in r.get('rounds',[]) for e in rnd.get('events',[]) if e.get('type')=='artifactCast' and e.get('side')==0]
        need([(str(e.get('artifactId')),e.get('manaCost')) for e in casts[:2]]==[('5061',120),('5040',150)],'Two genuine starter casts not recorded')
        page.screenshot(path=str(OUT/'02-chapter-two.png'))
        page.reload(wait_until='domcontentloaded')
        page.locator('.art01-guide').wait_for(timeout=90000)
        again=save();need(again['version']==4 and again['levels']['citadel']==3 and again['tutorialStep']==6,'Save reload')
        # Continue the earned account into chapter II; no late-game fixture or grants.
        guide=page.locator('.art01-guide [data-g00-action="claimD07Task"]')
        click_visible(guide)
        page.wait_for_function("()=>Boolean(JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).d08Runtime.questClaims?.['d07-c2-q1'])",timeout=30000)
        result['chapterTwoClaim']='d07-c2-q1'
        page.screenshot(path=str(OUT/'p11-chapter-two-claimed.png'))
        if scoped:
            result['claims']=list(save()['d08Runtime'].get('questClaims',{}))
            need(all('d07-c1-q'+str(i) in result['claims'] for i in range(1,7)),'All six starter task claims required')
            result['heroes']=[h['id'] for h in save()['heroes']]
            result['victories']=sum(bool(r.get('victory')) for r in save()['reports'])
            need(not result['networkAttempts'] and not result['localDependencies'],'Standalone dependencies')
            # Real player navigation to next group item; no further acceptance asserted.
            click_visible(page.locator('#primary-nav [data-view="quests"]'))
            page.screenshot(path=str(OUT/'06.02-quest-screen.png'))
        else:
            # Real first-win report, not the empty report view of the five-army fixture.
            click_visible(page.locator('#primary-nav [data-view="reports"]'))
            page.locator('.p10-record-detail .report-card:visible').wait_for(timeout=30000)
            replay=page.locator('.p10-record-detail .report-card:visible [data-action="battleReplay"]').first
            page.screenshot(path=str(OUT/'p10-earned-report.png'))
            click_visible(replay)
            page.locator('.replay-theater').wait_for(timeout=30000)
            page.screenshot(path=str(OUT/'p10-earned-replay.png'))
            click_visible(page.locator('[data-replay-close]').first)
            result['earnedReportReplay']=True
            click_visible(page.locator('#primary-nav [data-view="library"]'))
            cards=page.locator('.p10-record-rail [data-p10-source-choice]')
            cards.nth(1).wait_for(timeout=30000)
            click_visible(cards.nth(1))
            need(cards.nth(1).get_attribute('aria-pressed')=='true','Source record did not select')
            page.screenshot(path=str(OUT/'p10-source-record.png'))
            result['sourceRecord']=page.locator('.p10-record-detail .source-entry:visible').get_attribute('data-p10-source-id')
            click_visible(page.locator('#primary-nav [data-view="settings"]'))
            toggle=page.locator('[data-setting="reducedMotion"]')
            old=save()['settings']['reducedMotion']
            click_visible(toggle)
            page.wait_for_function("old=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).settings.reducedMotion!==old",arg=old,timeout=30000)
            page.screenshot(path=str(OUT/'p10-settings.png'))
            page.reload(wait_until='domcontentloaded')
            page.wait_for_function("old=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).settings.reducedMotion!==old",arg=old,timeout=30000)
            result['settingsPersisted']=True
        need(save()['version']==4,'Save version changed')
        need(not result['errors'],str(result['errors']))
        result.update(status='PASS',save=4,city=3,progress=6,casts=casts[:2])
        browser.close()
except Exception as e:
    result['errors'].append(str(e));result['trace']=traceback.format_exc()
finally:
    (OUT/'chromium.json').write_text(json.dumps(result,ensure_ascii=False,indent=2))
    print('G00 CHROMIUM '+json.dumps(result,ensure_ascii=False))
if result['status']!='PASS':raise SystemExit(1)
