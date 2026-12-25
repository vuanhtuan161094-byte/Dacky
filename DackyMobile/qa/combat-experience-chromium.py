"""Click actual combat UI; inspect persisted commands and immutable engine receipts."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json, os, traceback
from PIL import Image
OUT=Path('qa/combat-experience')
OUT.mkdir(parents=True,exist_ok=True)
def need(ok,msg):
    if not ok:raise AssertionError(msg)
def state(page):
    return page.evaluate("async()=>{const s=JSON.parse(localStorage.getItem('dacky-mobile-save-v1'));const {inspectManualBattle}=await import('/src/engine.js');return {commands:s.queues?.march?.battleCommands||[],rounds:inspectManualBattle(s)?.result?.rounds||[],reports:s.reports.filter(r=>r.combatBattleId),version:s.version};}")
def wait_round(page,n):
    page.wait_for_function("(n)=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).queues?.march?.battleCommands?.length===n",arg=n,timeout=30000)
    page.locator('.combat-order-deck').wait_for(timeout=30000)
    return state(page)
def capture(page,name):
    page.screenshot(path=str(OUT/(name+'.png')),animations='allow')


def report15():
    meta=json.loads(Path('qa/playtest/report15-meta.json').read_text())
    out={'head':os.environ.get('GITHUB_SHA'),'scope':'report15 read-only receipt UI','cases':[]}
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-dev-shm-usage'])
        for case in meta['reports']:
            ctx=browser.new_context(viewport={'width':1280,'height':720},service_workers='block')
            page=ctx.new_page()
            rec={'kind':case['kind'],'status':'FAIL'}
            out['cases'].append(rec)
            try:
                page.goto('http://127.0.0.1:4173/',wait_until='domcontentloaded',timeout=90000)
                page.locator('form[data-form="new-game"]').wait_for(timeout=90000)
                save=json.loads(Path('qa/playtest/report15-'+case['kind']+'.json').read_text())
                page.evaluate("(s)=>localStorage.setItem('dacky-mobile-save-v1',JSON.stringify(s))",save)
                page.reload(wait_until='domcontentloaded',timeout=90000)
                page.wait_for_function("document.querySelector('[data-view=reports]')",timeout=90000)
                page.locator('[data-view="reports"]').first.click()
                choice=page.locator('[data-p10-report-choice="'+str(case['id'])+'"]')
                if choice.count():choice.click()
                card=page.locator('[data-p10-report-id="'+str(case['id'])+'"]')
                card.wait_for(state='visible',timeout=30000)
                need(card.locator('.br15-round').count()==case['rounds'],'Round count differs')
                baseline=page.evaluate("id=>JSON.stringify(JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).reports.find(r=>String(r.id)===String(id)))",case['id'])
                capture(page,'15-'+case['kind']+'-overview')
                first=card.locator('.br15-round').first
                first.locator('summary').first.click()
                first.scroll_into_view_if_needed()
                capture(page,'15-'+case['kind']+'-round')
                need(first.locator('[data-report-event]').count()==case['events'][0],'Event count differs')
                need(card.locator('[data-report-event]').count()==sum(case['events']),'Report omitted receipt events')
                need(not any(x in card.inner_text() for x in ['KanaWorks','SIMULATED','D02_EXACT_MATRIX','MIXED']), 'Technical source label visible')
                card.locator('[data-action="battleReplay"]').click()
                page.locator('.replay-theater').wait_for(state='visible',timeout=30000)
                capture(page,'15-'+case['kind']+'-replay')
                page.locator('[data-replay-close]').click()
                after=page.evaluate("id=>JSON.stringify(JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).reports.find(r=>String(r.id)===String(id)))",case['id'])
                need(baseline==after,'Report mutated by browsing/replay')
                rec.update(status='PASS',rounds=case['rounds'],events=sum(case['events']),immutable=True)
            except Exception as e:
                rec['error']=str(e)
                try:capture(page,'15-'+case['kind']+'-FAIL')
                except Exception:pass
            finally:ctx.close()
        browser.close()
    out['status']='PASS' if len(out['cases'])>=3 and all(c['status']=='PASS' for c in out['cases']) else 'INCOMPLETE'
    (OUT/'report15-acceptance.json').write_text(json.dumps(out,ensure_ascii=False,indent=2))
    print('REPORT15 '+json.dumps(out,ensure_ascii=False))
    return 0 if out['status']=='PASS' else 1
def replay21():
    meta=json.loads(Path('qa/playtest/replay21-meta.json').read_text())
    save=json.loads(Path('qa/playtest/replay21.json').read_text())
    out={'head':os.environ.get('GITHUB_SHA'),'scope':'replay21 report navigation and notice only','status':'FAIL','checks':[],'errors':[]}
    try:
        with sync_playwright() as p:
            browser=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-dev-shm-usage'])
            page=browser.new_page(viewport={'width':1280,'height':720},service_workers='block')
            page.on('pageerror',lambda e:out['errors'].append(str(e)))
            page.goto('http://127.0.0.1:4173/',wait_until='domcontentloaded',timeout=90000)
            page.locator('form[data-form="new-game"]').wait_for(timeout=90000)
            key='dacky-battle-notice-v2:'+str(meta['createdAt'])
            page.evaluate("(x)=>{localStorage.setItem('dacky-mobile-save-v1',JSON.stringify(x.save));localStorage.setItem(x.key,'[]')}",{'save':save,'key':key})
            page.reload(wait_until='domcontentloaded',timeout=90000)
            reportId=str(meta['id'])
            receipt=lambda:page.evaluate("id=>JSON.stringify(JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).reports.find(r=>String(r.id)===id))",reportId)
            baseline=receipt()
            notice=page.locator('#battle-notice [data-action="battleNoticeReport"][data-report="'+reportId+'"]')
            notice.wait_for(state='visible',timeout=30000)
            capture(page,'21-unread-notice')
            notice.click()
            card=page.locator('[data-p10-report-id="'+reportId+'"]')
            card.wait_for(state='visible',timeout=30000)
            choice=page.locator('[data-p10-report-choice="'+reportId+'"]')
            need(choice.get_attribute('aria-pressed')=='true','Wrong report selected by notice')
            need(meta['receipt'] in page.evaluate("k=>JSON.parse(localStorage.getItem(k)||'[]')",key),'Notice not acknowledged')
            capture(page,'21-report-list')
            out['checks'].append('notice-target-and-acknowledgment')
            search=page.locator('.native-r3-report-tools input[type="search"]')
            search.fill('zz-no-such-battle-zz')
            need(not choice.count(),'Unmatched search visible')
            capture(page,'21-search-empty')
            search.fill(meta['target'])
            choice.wait_for(state='visible',timeout=10000)
            outcome=page.locator('.native-r3-report-tools select')
            outcome.select_option('loss' if meta['victory'] else 'win')
            need(not choice.count(),'Wrong outcome visible')
            outcome.select_option('win' if meta['victory'] else 'loss')
            choice.wait_for(state='visible',timeout=10000)
            date=page.locator('.native-r3-report-tools input[type="date"]')
            date.fill('2000-01-01')
            need(not choice.count(),'Wrong date visible')
            date.fill(card.get_attribute('data-report-day'))
            choice.wait_for(state='visible',timeout=10000)
            capture(page,'21-date-filter')
            page.locator('[data-report-clear-day]').click()
            search.fill('')
            outcome.select_option('all')
            out['checks'].extend(['target-search','result-filter','day-filter','clear-day'])
            card.locator('[data-action="battleReplay"]').click()
            page.locator('.replay-theater').wait_for(state='visible',timeout=30000)
            capture(page,'21-replay-from-report')
            page.locator('[data-replay-close]').click()
            need(receipt()==baseline,'Receipt changed after replay')
            page.reload(wait_until='domcontentloaded',timeout=90000)
            card.wait_for(state='visible',timeout=30000)
            need(not notice.is_visible(),'Acknowledged report repeated after reload')
            need(receipt()==baseline,'Receipt changed after reload')
            capture(page,'21-reload')
            out['checks'].extend(['replay-read-only','acknowledgment-reload'])
            browser.close()
        need(not out['errors'],'Page errors')
        out['status']='PASS'
    except Exception as e:
        out['errors'].append(str(e))
        out['trace']=traceback.format_exc()
    (OUT/'replay21-acceptance.json').write_text(json.dumps(out,ensure_ascii=False,indent=2))
    print('REPLAY21 '+json.dumps(out,ensure_ascii=False))
    return 0 if out['status']=='PASS' else 1
if '--replay21' in __import__('sys').argv:
    raise SystemExit(replay21())
if '--report-only' in __import__('sys').argv:
    raise SystemExit(report15())

# Scoped runtime-first video. Existing detailed four-slot / five-family test below
# remains available; this mode does not certify those controls.
def runtime_first():
    meta=json.loads(Path('qa/playtest/combat-runtime-meta.json').read_text())
    boss_only='--boss-only' in __import__('sys').argv
    max_studio='--max-studio' in __import__('sys').argv
    out={'head':os.environ.get('GITHUB_SHA'),'scope':'max-studio' if max_studio else 'boss-only' if boss_only else 'combat14 runtime-first','fixtureSearch':meta,'cases':[],'errors':[]}
    def raw(page):
        return page.evaluate("JSON.parse(localStorage.getItem('dacky-mobile-save-v1'))")
    def enter(page,case):
        # CI433: loading the prepared arrived order can already open the battle.
        # Wait for either real destination, never require the hidden map trigger.
        page.wait_for_function("()=>['.combat-order-deck','#ops-trigger'].some(sel=>{const e=document.querySelector(sel);return e&&e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden'})",timeout=90000)
        if not page.locator('.combat-order-deck').is_visible():
            page.locator('#ops-trigger').click()
            page.locator('[data-action="opsBattle"][data-army-id="'+case['armyId']+'"]').first.click()
        page.locator('.combat-order-deck').wait_for(state='visible',timeout=30000)
        page.wait_for_function("document.querySelector('.manual-battle-panel .r10-battle-canvas')?.dataset.ready==='1'",timeout=30000)
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-dev-shm-usage'])
        for case in meta['cases']:
            kind=case['kind']
            receipt={'kind':kind,'node':case['node'],'battleId':case['battleId'],'checks':{}}
            out['cases'].append(receipt)
            ctx=browser.new_context(viewport={'width':1280,'height':720},service_workers='block',reduced_motion='no-preference',record_video_dir=str(OUT/'recording'),record_video_size={'width':1280,'height':720})
            page=ctx.new_page()
            video=page.video
            try:
                page.on('pageerror',lambda e:out['errors'].append(str(e)))
                page.goto('http://127.0.0.1:4173/',wait_until='domcontentloaded',timeout=90000)
                page.locator('form[data-form="new-game"]').wait_for(timeout=90000)
                save=json.loads(Path('qa/playtest/combat-runtime-'+kind+'.json').read_text())
                page.evaluate("(s)=>localStorage.setItem('dacky-mobile-save-v1',JSON.stringify(s))",save)
                page.reload(wait_until='domcontentloaded',timeout=90000)
                enter(page,case)
                capture(page,'14-'+kind+'-01-formation')
                if kind=='boss':
                    need(page.locator('.manual-battle-panel .p5-premium-field').get_attribute('data-battle-scene')=='boss','Boss scene not selected')
                    receipt['checks']['bossSceneLive']=True
                if kind=='field':
                    clock=page.locator('[data-turn-clock]')
                    page.wait_for_function("document.querySelector('[data-turn-clock]')?.dataset.turnState==='ready'")
                    need(28<=int(clock.get_attribute('data-seconds'))<=30,'First turn is not 30 seconds')
                    receipt['checks']['firstTurnBudget']=30
                    capture(page,'14-turn-first-clock')
                    chip=page.locator('.manual-battle-panel .fidelity-roster.ally [data-squad-inspect="1"]')
                    chip.click()
                    need(page.locator('.manual-battle-panel .fidelity-roster.ally details').evaluate('(e)=>e.open'),'Squad details did not open')
                    need(page.locator('.manual-battle-panel .fidelity-roster.ally [data-squad-index="1"]').evaluate('(e)=>e===document.activeElement'),'Wrong squad detail')
                    capture(page,'14-field-squad-inspector')
                    page.locator('.manual-battle-panel .fidelity-roster.ally details summary').click()
                page.evaluate("""()=>{window.qaCombat=[];const sample=()=>{const f=document.querySelector('.manual-battle-panel .p5-premium-field, .replay-theater .p5-premium-field');if(f){const key=[f.dataset.timelineSeq,f.dataset.contactPhase,f.dataset.visualArtifact].join(':');if(window.qaCombat.at(-1)?.key!==key)window.qaCombat.push({key,seq:f.dataset.timelineSeq,phase:f.dataset.contactPhase,time:performance.now(),counts:[...f.querySelectorAll('[data-active-troops]')].map(x=>x.dataset.activeTroops),drawn:f.querySelector('canvas')?.dataset.drawn});}if(window.qaCombat.length<3000)requestAnimationFrame(sample);};requestAnimationFrame(sample);}""")
                deck=page.locator('.combat-order-deck')
                if kind=='mixed':
                    need(deck.locator('[data-battle-choice="switch"]').count()==6,'Six commanders not rendered')
                    need(page.locator('.manual-battle-panel .fidelity-roster.ally [data-squad-inspect]').count()==6,'Six squad chips not rendered')
                    receipt['checks']['sixCommanders']=True
                    capture(page,'14-mixed-six-commanders')
                    page.locator('.manual-battle-panel .fidelity-roster.ally [data-squad-inspect="5"]').click()
                    capture(page,'14-mixed-sixth-inspector')
                    page.locator('.manual-battle-panel .fidelity-roster.ally details summary').click()
                if max_studio:
                    need(page.locator('.manual-battle-panel .fidelity-roster.ally [data-squad-inspect]').count()==6,'Six actual commanders')
                    for aid in case['artifacts']:deck.locator('[data-battle-choice="artifact-card"][data-value="'+aid+'"]').click()
                    capture(page,'14-'+kind+'-artifact-selection')
                else:deck.locator('[data-battle-choice="artifact-mode"][data-value="none"]').click()
                deck.locator('[data-battle-choice="stance"][data-value="balanced"]').click()
                deck.locator('[data-action="battleCommand"]').click()
                # A legitimate one-round win is not a fixture failure. The actual report drives replay.
                if max_studio and case.get('firstFinished'):
                    page.locator('.replay-theater').wait_for(state='visible',timeout=90000)
                    report=next(r for r in raw(page)['reports'] if r.get('combatBattleId')==case['battleId'])
                    need(report['rounds'][0]['events']==case['firstRoundEvents'],'First-round receipt mismatch')
                    receipt['checks']['settlement']={'rounds':len(report['rounds']),'victory':report['victory'],'firstRoundPreserved':True}
                    receipt['report']=report
                    capture(page,'14-'+kind+'-04-replay')
                    page.wait_for_timeout(max(7000,case['playbackMs']+1000))
                    receipt['checks']['replayPhases']=page.evaluate('window.qaCombat')
                    receipt['status']='PASS';continue
                # Current Save v4 stores orders in G03; queues.march is a non-enumerable projection.
                page.wait_for_function("id=>(JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).d08Runtime.g03.active[id]?.battleCommands||[]).length===1",arg=case['armyId'],timeout=30000)
                if kind=='field':
                    need(deck.evaluate('(e)=>e.inert'),'Future order deck exposed during actual playback')
                    receipt['checks']['orderLockDuringPlayback']=True
                    page.wait_for_function("document.querySelector('[data-turn-clock]')?.dataset.turnState==='playing'")
                    need(int(page.locator('[data-turn-clock]').get_attribute('data-seconds'))==20,'Next turn budget consumed during animation')
                    capture(page,'14-turn-playback-paused')
                # Capture each real phase once when reached. No synthetic drawings or invented events.
                captures=[]
                # Observe phases only during playback. Never spend the next turn's
                # command budget waiting for a phase that has already passed.
                page.wait_for_function("document.querySelector('.manual-battle-panel .p5-premium-field')?.dataset.timelineStep!=='-1'",timeout=5000)
                import time
                deadline=time.monotonic()+max(30,case['playbackMs']/1000+10)
                while time.monotonic()<deadline:
                    state=page.locator('.manual-battle-panel .p5-premium-field').evaluate("(e)=>({step:e.dataset.timelineStep,phase:e.dataset.contactPhase})")
                    if state['step']=='-1':break
                    phase=state['phase']
                    if phase in ['approach','impact','recover','casualty'] and phase not in captures:
                        capture(page,'14-'+kind+'-02-'+phase);captures.append(phase)
                    page.wait_for_timeout(60)
                page.wait_for_function("document.querySelector('.manual-battle-panel .p5-premium-field')?.dataset.timelineStep==='-1'",timeout=max(30000,case['playbackMs']+10000))
                if kind=='field':
                    need(not deck.evaluate('(e)=>e.inert'),'Order deck remained locked after playback')
                    receipt['checks']['orderUnlockAfterPlayback']=True
                receipt['checks']['livePhases']=page.evaluate('window.qaCombat')
                receipt['checks']['capturedPhases']=captures
                capture(page,'14-'+kind+'-03-round-result')
                q=raw(page)['d08Runtime']['g03']['active'][case['armyId']]
                need(len(q['battleCommands'])==1,'Actual manual order not persisted')
                if kind=='field':
                    page.wait_for_function("document.querySelector('[data-turn-clock]')?.dataset.turnState==='ready'")
                    need(18<=int(clock.get_attribute('data-seconds'))<=20,'Next turn is not 20 seconds after playback')
                    receipt['checks']['nextTurnBudget']=20
                    capture(page,'14-turn-second-clock')
                    page.wait_for_function("Number(document.querySelector('[data-turn-clock]')?.dataset.seconds)<=5",timeout=25000)
                    capture(page,'14-turn-expiring')
                    page.wait_for_function("id=>(JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).d08Runtime.g03.active[id]?.battleCommands||[]).length===2",arg=case['armyId'],timeout=15000)
                    q=raw(page)['d08Runtime']['g03']['active'][case['armyId']]
                    need(q['battleCommands'][1].get('stance')=='auto','Timeout did not issue one auto turn')
                    receipt['checks']['timeoutSingleTurn']=True
                    toggle=page.locator('[data-turn-mode]')
                    toggle.click()
                    need(toggle.get_attribute('aria-pressed')=='true','Auto mode not enabled')
                    page.wait_for_function("id=>(JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).d08Runtime.g03.active[id]?.battleCommands||[]).length===3",arg=case['armyId'],timeout=30000)
                    toggle.click()
                    need(toggle.get_attribute('aria-pressed')=='false','Manual mode not restored')
                    page.wait_for_function("document.querySelector('[data-turn-clock]')?.dataset.turnState==='ready'",timeout=30000)
                    need(len(raw(page)['d08Runtime']['g03']['active'][case['armyId']]['battleCommands'])==3,'Auto sent duplicate or continued after manual toggle')
                    receipt['checks']['autoManualSwitch']=True
                    capture(page,'14-turn-manual-restored')
                if kind=='mixed':
                    page.locator('.manual-battle-panel .fidelity-roster.ally [data-squad-id="'+case['switchTarget']+'"]').click()
                    page.locator('.manual-battle-panel .fidelity-roster.ally [data-pick-squad="'+case['switchTarget']+'"]').click()
                    capture(page,'14-mixed-switch-selected')
                    deck.locator('[data-action="battleCommand"]').click()
                    page.wait_for_function("id=>(JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).d08Runtime.g03.active[id]?.battleCommands||[]).length===2",arg=case['armyId'],timeout=30000)
                    page.wait_for_function("document.querySelector('.manual-battle-panel .p5-premium-field')?.dataset.timelineStep==='-1'",timeout=30000)
                    need(deck.get_attribute('data-active-commander')==case['switchTarget'],'Manual switch did not update active commander')
                    receipt['checks']['manualSwitch']=case['switchTarget']
                    capture(page,'14-mixed-switch-complete')
                deck.locator('[data-action="battleAuto"]').click()
                page.locator('.replay-theater').wait_for(state='visible',timeout=90000)
                page.wait_for_function("id=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).reports.some(r=>r.combatBattleId===id)",arg=case['battleId'],timeout=30000)
                reports=[r for r in raw(page)['reports'] if r.get('combatBattleId')==case['battleId']]
                need(len(reports)==1,'Settlement duplicated')
                report=reports[0]
                need(all(len([t for t in sq.get('stacks',[]) if t['count']>0])<=1 for rd in report['rounds'] for side in rd['sides'] for sq in side.get('squads',[])),'Mixed squad in actual settled receipt')
                receipt['checks']['homogeneousReceipt']=True
                need(report['rounds'] and report['rounds'][0]['events']==case['firstRoundEvents'],'Actual manual receipt changed on auto settlement')
                receipt['checks']['settlement']={'rounds':len(report['rounds']),'victory':report['victory'],'firstRoundPreserved':True}
                capture(page,'14-'+kind+'-04-replay')
                if kind=='boss':
                    need(page.locator('.replay-theater .p5-premium-field').get_attribute('data-battle-scene')=='boss','Boss Replay scene mismatch')
                    receipt['checks']['bossSceneReplay']=True
                if max_studio:
                    receipt['report']=report
                    page.wait_for_timeout(min(120000,max(6500,len(report['rounds'])*case['playbackMs']+3000)))
                else:page.wait_for_timeout(6500)
                capture(page,'14-'+kind+'-05-replay-playing')
                receipt['checks']['replayPhases']=page.evaluate('window.qaCombat')
                if kind=='field':
                    switches=[(i+1,e) for i,rd in enumerate(report['rounds']) for e in rd['events'] if e['type']=='commanderSwitch' and e.get('side')==1 and e.get('fromSquadId') and e.get('toSquadId')]
                    receipt['checks']['recordedNpcSwitches']=len(switches)
                    if switches:
                        rn,event=switches[0];replay=page.locator('.replay-theater')
                        # Pause then advance by real round controls. No replay settlement.
                        play=replay.locator('[data-replay-play]')
                        if play.inner_text()=='Tạm dừng':play.click()
                        for _ in range(len(report['rounds'])+1):
                            current=int(replay.locator('[data-replay-round]').get_attribute('data-replay-round'))
                            if current==rn:break
                            replay.locator('[data-replay-next]' if current<rn else '[data-replay-back]').click()
                        need(int(replay.locator('[data-replay-round]').get_attribute('data-replay-round'))==rn,'Cannot select recorded switch round')
                        # Rewind to the beginning using the existing scrub control.
                        replay.locator('.combat-scrub').evaluate("el=>{el.value='0';el.dispatchEvent(new Event('input',{bubbles:true}));}")
                        page.wait_for_timeout(200)
                        replay.locator('[data-replay-play]').click()
                        for ph,identity in [('squad-exit',event['fromSquadId']),('squad-enter',event['toSquadId'])]:
                            page.wait_for_function("([phase,id])=>{const f=document.querySelector('.replay-theater .p5-premium-field');return f?.dataset.contactPhase===phase&&f.querySelector('[data-field-side=\"1\"]')?.dataset.fieldInstance===id}",arg=[ph,identity],timeout=20000)
                            capture(page,'14-field-'+ph)
                        receipt['checks']['npcSwitchPresentation']={'round':rn,'from':event['fromSquadId'],'to':event['toSquadId'],'phases':['squad-exit','squad-enter']}
                    else:
                        receipt['checks']['npcSwitchPresentation']='NOT_OBSERVED'
                # Missing phase observation is reported rather than replaced with a fabricated frame.
                receipt['status']='PASS' if any(x.get('phase')=='impact' for x in receipt['checks']['livePhases']) else 'INCOMPLETE'
            except Exception as e:
                receipt['status']='FAIL';receipt['error']=str(e)
                try:capture(page,'14-'+kind+'-FAIL')
                except Exception:pass
            finally:
                ctx.close()
                if video:
                    video.save_as(str(OUT/('14-'+kind+'-live-replay.webm')))
        # Layout-only snapshots for intermediate roster sizes; no duplicate combat settlement.
        out['layoutCases']=[]
        for case in meta.get('layoutCases',[]):
            ctx=browser.new_context(viewport={'width':1280,'height':720},service_workers='block')
            page=ctx.new_page()
            record={'count':case['count']}
            out['layoutCases'].append(record)
            try:
                page.goto('http://127.0.0.1:4173/',wait_until='domcontentloaded',timeout=90000)
                page.locator('form[data-form="new-game"]').wait_for(timeout=90000)
                save=json.loads(Path('qa/playtest/combat-runtime-'+case['kind']+'.json').read_text())
                page.evaluate("(s)=>localStorage.setItem('dacky-mobile-save-v1',JSON.stringify(s))",save)
                page.reload(wait_until='domcontentloaded',timeout=90000)
                enter(page,case)
                rail=page.locator('.manual-battle-panel .fidelity-roster.ally [data-squad-inspect]')
                need(rail.count()==case['count'],'Wrong roster length')
                record['geometry']=page.locator('.manual-battle-panel .fidelity-arena').bounding_box()
                need(record['geometry']['height']>=504,'Battlefield below 70% viewport')
                capture(page,'14-'+case['kind'])
                rail.last.click()
                capture(page,'14-'+case['kind']+'-inspector')
                record['status']='PASS'
            except Exception as e:
                record['status']='FAIL';record['error']=str(e)
                try:capture(page,'14-'+case['kind']+'-FAIL')
                except Exception:pass
            finally:ctx.close()
        browser.close()
    complete=(len(out['cases'])==1 and out['cases'][0]['kind']=='boss' and out['cases'][0]['checks'].get('bossSceneLive') and out['cases'][0]['checks'].get('bossSceneReplay')) if boss_only else (len(out.get('layoutCases',[]))==4 and all(c['status']=='PASS' for c in out['layoutCases']) and len(out['cases'])==5)
    if max_studio:complete=len(out['cases'])==2 and {c['kind'] for c in out['cases']}=={'boss','buzhou'} and all(c.get('report') and c['checks'].get('settlement',{}).get('firstRoundPreserved') for c in out['cases'])
    out['status']='PASS' if complete and all(c['status']=='PASS' for c in out['cases']) and not out['errors'] else 'INCOMPLETE'
    (OUT/'acceptance.json').write_text(json.dumps(out,ensure_ascii=False,indent=2))
    print('COMBAT14 RUNTIME '+json.dumps({k:v for k,v in out.items() if k!='fixtureSearch'},ensure_ascii=False))
    return 0 if out['status']=='PASS' else 1
if '--runtime-first' in __import__('sys').argv:
    raise SystemExit(runtime_first())

four_only='--four-only' in __import__('sys').argv
families_only='--families-only' in __import__('sys').argv
meta=None if (four_only or families_only) else json.loads(Path('qa/playtest/combat-experience-meta.json').read_text())['selected']
result={'head':os.environ.get('GITHUB_SHA'),'scope':'four-only' if four_only else 'families-only' if families_only else 'full','fixture':meta,'checks':{},'errors':[]}
try:
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-dev-shm-usage'])
        if not (four_only or families_only):
            ctx=browser.new_context(viewport={'width':1280,'height':720},service_workers='block',reduced_motion='no-preference',record_video_dir=str(OUT/'recording'),record_video_size={'width':1280,'height':720})
            page=ctx.new_page()
            video=page.video
            try:
                page.on('pageerror',lambda e:result['errors'].append(str(e)))
                page.goto('http://127.0.0.1:4173/',wait_until='domcontentloaded',timeout=90000)
                page.locator('form[data-form="new-game"]').wait_for(timeout=90000)
                fixture=json.loads(Path('qa/playtest/combat-experience.json').read_text())
                page.evaluate("(s)=>localStorage.setItem('dacky-mobile-save-v1',JSON.stringify(s))",fixture)
                page.reload(wait_until='domcontentloaded',timeout=90000)
                deck=page.locator('.combat-order-deck')
                deck.wait_for(timeout=90000)
                page.wait_for_function("document.querySelector('.r10-battle-canvas')?.dataset.ready==='1'",timeout=30000)
                cards=deck.locator('[data-battle-choice="artifact-card"]')
                need(cards.count()==4,'Must show all four real slots')
                need(page.locator('#battle-artifact2').count()==0,'Legacy slot-2 dropdown still present')
                need(deck.locator('[data-battle-choice="switch"]').count()>=2,'Missing real reserve commander')
                a,b=meta['artifacts']
                def card(id):return deck.locator('[data-battle-choice="artifact-card"][data-value="'+id+'"]')
                for q in [a,b]:
                    need(card(q['id']).get_attribute('data-cost')==str(q['cost']),'Quoted MP mismatch '+q['id'])
                deck.locator('[data-battle-choice="artifact-mode"][data-value="none"]').click()
                need(json.loads(deck.get_attribute('data-selection'))==[],'None retains casts')
                card(a['id']).click();card(b['id']).click()
                need(json.loads(deck.get_attribute('data-selection'))==[a['id'],b['id']],'Order is wrong')
                need(deck.get_attribute('data-projected-mp')==str(meta['mp']-a['cost']-b['cost']),'Projected MP incorrect')
                need(card(a['id']).locator('[data-cast-order]').inner_text()=='LẦN 1' and card(b['id']).locator('[data-cast-order]').inner_text()=='LẦN 2','Ordered icons missing')
                card(a['id']).click()
                need(json.loads(deck.get_attribute('data-selection'))==[b['id']],'Deselect should compact')
                card(a['id']).click()
                need(json.loads(deck.get_attribute('data-selection'))==[b['id'],a['id']],'Reorder should work')
                card(a['id']).click();card(b['id']).click();card(a['id']).click();card(b['id']).click()
                deck.locator('[data-battle-choice="stance"][data-value="balanced"]').click()
                capture(page,'01-two-artifacts-selected')
                # Observe real sequence changes, even if a short phase passes between screenshots.
                page.evaluate("""()=>{window.qaObserved=[];const fn=()=>{const e=document.querySelector('.manual-battle-panel .combat-event-stage[data-timeline-active="1"]');if(e){const k=e.dataset.eventSeq;if(window.qaObserved.at(-1)?.seq!==k)window.qaObserved.push({seq:k,type:e.dataset.eventType,text:e.innerText,family:e.closest('.p5-premium-field')?.dataset.visualFamily,artifact:e.closest('.p5-premium-field')?.dataset.visualArtifact,signature:e.closest('.p5-premium-field')?.dataset.visualSignature});}};new MutationObserver(fn).observe(document.querySelector('#scene'),{subtree:true,childList:true,attributes:true,attributeFilter:['data-timeline-active']});}""")
                page.evaluate("""()=>{window.qaContact=[];const tick=()=>{const f=document.querySelector('.manual-battle-panel .p5-premium-field');if(f){const phase=f.dataset.contactPhase,seq=f.dataset.timelineSeq;if(phase&&phase!=='idle'){const k=seq+':'+phase;if(window.qaContact.at(-1)?.key!==k)window.qaContact.push({key:k,seq,phase,time:performance.now(),drawn:f.querySelector('.r10-battle-canvas')?.dataset.drawn,counts:[...f.querySelectorAll('[data-active-troops]')].map(n=>n.dataset.activeTroops)});}}if(window.qaContact.length<2000)requestAnimationFrame(tick);};requestAnimationFrame(tick);}""")
                deck.locator('[data-action="battleCommand"]').click()
                s=wait_round(page,1)
                need(s['version']==4,'Save v4 changed')
                c=s['commands'][0]
                need(c['artifactId']==a['id'] and c['artifactId2']==b['id'] and c['stance']=='balanced','Actual UI command incorrect')
                casts=[e for e in s['rounds'][0]['events'] if e['type']=='artifactCast' and e['side']==0]
                need([(e['artifactId'],e['manaCost'],e['castSlot']) for e in casts]==[(a['id'],a['cost'],1),(b['id'],b['cost'],2)],'Actual Engine casts mismatch')
                result['checks']['twoCasts']=casts
                page.wait_for_function("document.querySelector('.manual-battle-panel .p5-premium-field')?.dataset.timelineStep==='-1'",timeout=max(30000,meta['playbackMs']+10000))
                observed=page.evaluate('window.qaObserved')
                seqs=[x['seq'] for x in observed]
                expected=[str(e['seq']) for e in casts]
                need(all(x in seqs for x in expected) and seqs.index(expected[0])<seqs.index(expected[1]),'Visual cast order missing or reversed '+str(observed))
                result['checks']['actualTimeline']=observed
                result['checks']['contactPhases']=page.evaluate('window.qaContact')
                actual_casts=[x for x in observed if x['seq'] in expected]
                need(len(actual_casts)==2 and all(x.get('family') in ['seal','recovery','guard','strike','boost'] and x.get('artifact') and x.get('signature') for x in actual_casts),'Missing source-specific visual choreography '+str(actual_casts))
                need([x['artifact'] for x in actual_casts]==[a['id'],b['id']],'VFX identity differs from Engine receipts')
                need(len({x['signature'] for x in actual_casts})==2,'Source motifs must differ')
                result['checks']['sourceVfxChoreography']=actual_casts
                capture(page,'02-resolved-first-round')
                deck.locator('[data-battle-choice="switch"][data-value="'+meta['commanders'][1]+'"]').click()
                need(deck.locator('[data-battle-choice="artifact-card"]:enabled').count()==0,'Cast while switching allowed')
                need(deck.locator('[data-battle-choice="challenge"]').is_disabled(),'Duel while switching allowed')
                capture(page,'03-switch-order')
                deck.locator('[data-action="battleCommand"]').click()
                s=wait_round(page,2)
                r=s['rounds'][1]
                need(s['commands'][1]['switchTo']==meta['commanders'][1] and s['commands'][1]['artifactId'] is None and s['commands'][1]['artifactId2'] is None,'Incorrect switch command')
                need(any(e['type']=='commanderSwitch' and e['side']==0 and e['instanceId']==meta['commanders'][1] for e in r['events']),'Real switch event missing')
                need(not any(e['type']=='artifactCast' and e['side']==0 for e in r['events']),'Switch produced an extra cast')
                result['checks']['switch']=s['commands'][1]
                deck.locator('[data-battle-choice="challenge"]').click()
                need(deck.locator('[data-battle-choice="artifact-card"]:enabled').count()==0,'Artifact enabled during duel')
                capture(page,'04-duel-order')
                deck.locator('[data-action="battleCommand"]').click()
                s=wait_round(page,3)
                need(s['commands'][2]['challenge'] is True and s['commands'][2]['artifactId'] is None,'Duel command wrong')
                duels=[e for e in s['rounds'][2]['events'] if e['type']=='commanderDuel' and e['side']==0]
                need(len(duels)==1,'No real commander duel')
                result['checks']['duel']=duels
                before=s['rounds']
                page.reload(wait_until='domcontentloaded',timeout=90000)
                deck.wait_for(timeout=90000)
                s=wait_round(page,3)
                need(s['rounds']==before,'Save reload changed round history')
                result['checks']['reload']='PASS'
                deck.locator('[data-action="battleAuto"]').click()
                page.locator('.replay-theater').wait_for(timeout=90000)
                page.wait_for_function("(id)=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).reports.some(r=>r.combatBattleId===id)",arg=meta['battleId'],timeout=30000)
                s=state(page)
                reports=[r for r in s['reports'] if r['combatBattleId']==meta['battleId']]
                need(len(reports)==1,'Automatic settlement duplicated report')
                report=reports[0]
                need(report['rounds'][:3] and all(report['rounds'][i]['events']==before[i]['events'] for i in range(3)),'Auto changed recorded command prefix')
                result['checks']['autoSettlement']={'reports':len(reports),'rounds':len(report['rounds']),'victory':report['victory']}
                capture(page,'05-auto-recorded-replay')
                page.wait_for_timeout(3500) # real playback, not synthetic frames
                capture(page,'05b-replay-playing')
                page.locator('[data-replay-close]').click()
                need(page.locator('.replay-theater').count()==0,'Replay close failed')
                page.reload(wait_until='domcontentloaded',timeout=90000)
                page.wait_for_function("document.querySelector('#realm-title')?.textContent.trim()==='QA Combat Điều Khiển'",timeout=90000)
                need(len([r for r in state(page)['reports'] if r['combatBattleId']==meta['battleId']])==1,'Reload duplicated settlement')
                need(not result['errors'],'Runtime errors '+str(result['errors']))
            except Exception:
                try:capture(page,'14-live-replay-FAIL')
                except Exception:pass
                raise
            finally:
                ctx.close()
                if video:
                    video.save_as(str(OUT/'14-live-replay.webm'))
                    result['video']={'file':'14-live-replay.webm','capture':'native Playwright browser recording','viewport':[1280,720]}
        if not families_only:
            # Separate real four-slot fixtures; the live player's save is never modified.
            result['checks']['fourSlotControls']=[]
            for mana in [700,300]:
                ctx=browser.new_context(viewport={'width':1280,'height':720},service_workers='block')
                page=ctx.new_page()
                page.on('pageerror',lambda e:result['errors'].append(str(e)))
                page.goto('http://127.0.0.1:4173/',wait_until='domcontentloaded',timeout=90000)
                page.locator('form[data-form="new-game"]').wait_for(timeout=90000)
                save=json.loads(Path('qa/playtest/combat-experience-four-'+str(mana)+'.json').read_text())
                page.evaluate("(s)=>localStorage.setItem('dacky-mobile-save-v1',JSON.stringify(s))",save)
                page.reload(wait_until='domcontentloaded',timeout=90000)
                deck=page.locator('.combat-order-deck');deck.wait_for(timeout=90000)
                need(deck.locator('[data-battle-choice="artifact-card"][data-eligible="1"]').count()==4,'Four equipped cards required')
                def card(id):return deck.locator('[data-battle-choice="artifact-card"][data-value="'+id+'"]')
                card('95901').click()
                if mana==700:
                    card('95902').click()
                    need(card('5001').is_disabled() and card('5002').is_disabled(),'Third cast can be selected')
                    need(deck.get_attribute('data-projected-mp')=='250','Four-card projected MP wrong')
                else:
                    need(card('95902').is_disabled() and card('5001').is_disabled(),'Insufficient MP selection not blocked')
                    card('5002').click()
                    need(deck.get_attribute('data-projected-mp')=='10','Low-MP two-cast quote wrong')
                    need(json.loads(deck.get_attribute('data-selection'))==['95901','5002'],'Low-MP legal cast order wrong')
                capture(page,'06-four-equipped-'+str(mana)+'mp')
                result['checks']['fourSlotControls'].append({'initialMp':mana,'selection':json.loads(deck.get_attribute('data-selection')),'projectedMp':deck.get_attribute('data-projected-mp'),'thirdBlocked':card('5001').is_disabled()})
                ctx.close()
        if not four_only:
            # Capture real Engine receipts using a paused Playwright presentation clock.
            # RAF and performance.now advance by deterministic increments; PNG encoding
            # cannot consume any of the 1250ms artifact event. No runtime instrumentation.
            import base64
            reports=json.loads(Path('qa/playtest/visual-family-reports.json').read_text())
            need(set(reports)=={'seal','recovery','guard','strike','boost'},'Five real visual families required')
            ctx=browser.new_context(viewport={'width':1280,'height':720},service_workers='block',reduced_motion='no-preference')
            page=ctx.new_page()
            page.on('pageerror',lambda e:result['errors'].append(str(e)))
            page.clock.install()
            page.goto('http://127.0.0.1:4173/',wait_until='domcontentloaded',timeout=90000)
            page.locator('form[data-form="new-game"]').wait_for(timeout=90000)
            page.evaluate("""async()=>{const {createNewGame}=await import('/src/engine.js');const s=createNewGame('QA Năm Pháp Trận',Date.now());s.settings.effects=true;s.settings.reducedMotion=false;localStorage.setItem('dacky-mobile-save-v1',JSON.stringify(s));}""")
            page.reload(wait_until='domcontentloaded',timeout=90000)
            page.wait_for_function("document.querySelector('#realm-title')?.textContent.trim()==='QA Năm Pháp Trận'",timeout=90000)
            page.clock.pause_at(page.evaluate('Date.now()')+1000)
            cdp=ctx.new_cdp_session(page)
            result['checks']['fiveVfxCaptures']=[]
            def phase():
                return page.evaluate("""()=>{const f=document.querySelector('.replay-theater .p5-premium-field'),c=f?.querySelector('.r10-battle-canvas');return {ready:c?.dataset.ready||'',id:f?.dataset.visualArtifact||'',family:f?.dataset.visualFamily||'',seq:f?.dataset.timelineSeq||'',clock:performance.now()};}""")
            for family,case in reports.items():
                page.evaluate("""async(r)=>{const {showBattleReplay}=await import('/src/ui.js');showBattleReplay(r,true,false);document.querySelector('.replay-theater').style.setProperty('--battle-speed','1','important');}""",case['report'])
                # Decode/network work continues normally. Advance RAF in small increments
                # until the existing real receipt is first displayed.
                expected={'id':case['id'],'family':family,'seq':str(case['event']['seq'])}
                observed=None
                for _ in range(600):
                    page.clock.run_for(32)
                    observed=phase()
                    if observed['ready']=='1' and all(observed[k]==v for k,v in expected.items()):break
                need(observed and observed['ready']=='1' and all(observed[k]==v for k,v in expected.items()),'Real cast phase not reached: '+family+' '+str(observed))
                frames=[];captures=[];sample_clock=[]
                for i,step_ms in enumerate([120,190,220,220,170]):
                    page.clock.run_for(step_ms)
                    before=phase()
                    need(all(before[k]==v for k,v in expected.items()),'Unexpected event while stepping controlled clock: '+str(before))
                    # Chromium compositor screenshot, not a synthetic canvas drawing.
                    # Unlike screenshot automation's frame waits, CDP works while RAF is paused.
                    target=OUT/('vfx-'+family+'-%02d.png'%i)
                    target.write_bytes(base64.b64decode(cdp.send('Page.captureScreenshot',{'format':'png','fromSurface':True,'captureBeyondViewport':False})['data']))
                    after=phase()
                    need(after==before,'Presentation clock or event advanced during capture: '+family)
                    sample_clock.append(before['clock'])
                    with Image.open(target) as im:frames.append(im.convert('RGB').resize((960,540)))
                    captures.append(target.name)
                need(len(frames)==5,'Five actual active-event frames required: '+family)
                need(len({im.tobytes() for im in frames})==5,'Repeated frozen image: '+family)
                need(all(b>a for a,b in zip(sample_clock,sample_clock[1:])),'Controlled clock did not advance: '+family)
                frames[0].save(OUT/('vfx-'+family+'.gif'),save_all=True,append_images=frames[1:],duration=200,loop=0,optimize=True)
                result['checks']['fiveVfxCaptures'].append({'family':family,'artifactId':case['id'],'name':case['name'],'receipt':case['event'],'signature':case['profile']['signature'],'sampleStepsMs':[120,190,220,220,170],'sampleClock':sample_clock,'frames':captures})
                page.evaluate("document.querySelector('.replay-theater [data-replay-close]').click()")
                page.clock.run_for(32)
            cdp.detach()
            ctx.close()
        need(not result['errors'],'Runtime errors '+str(result['errors']))
        browser.close();result['status']='PASS'
except Exception as e:
    result['status']='FAIL';result['errors'].append(str(e));result['trace']=traceback.format_exc()
finally:
    filename='four-acceptance.json' if four_only else 'families-acceptance.json' if families_only else 'acceptance.json'
    (OUT/filename).write_text(json.dumps(result,ensure_ascii=False,indent=2))
    print('COMBAT EXPERIENCE '+json.dumps(result,ensure_ascii=False))
if result['status']!='PASS':raise SystemExit(1)
