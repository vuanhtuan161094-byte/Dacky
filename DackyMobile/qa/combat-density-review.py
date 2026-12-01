import json, pathlib, traceback, datetime, os
from playwright.sync_api import sync_playwright
out=pathlib.Path('qa/playtest');out.mkdir(exist_ok=True)
fixture=json.loads((out/'advanced.json').read_text())
KEY='dacky-mobile-save-v1'
T=datetime.datetime(2026,11,28,9,tzinfo=datetime.timezone.utc)
records=[]
def launch_chromium(pw):
    executable=next((x for x in ['/usr/bin/google-chrome','/usr/bin/chromium','/usr/bin/chromium-browser'] if pathlib.Path(x).exists()),None)
    return pw.chromium.launch(executable_path=executable,args=['--no-sandbox'])
def rec(name,status,detail=''):
    records.append(dict(name=name,status=status,detail=str(detail)[:1200]))
    print('PLAYTEST',status,name,str(detail)[:300],flush=True)
def state(p):
    return p.evaluate('(k)=>JSON.parse(localStorage.getItem(k)||"null")',KEY)
def wait_state(p, predicate, timeout=6000):
    # Read actual persisted state, not engine calls or mocked outcomes.
    return p.wait_for_function('(k)=>!!localStorage.getItem(k)',KEY,timeout=timeout) if predicate is None else wait_pred(p,predicate,timeout)
def wait_pred(p,predicate,timeout):
    import time
    end=time.monotonic()+timeout/1000
    while time.monotonic()<end:
        s=state(p)
        if s and predicate(s):return s
        p.wait_for_timeout(65)
    raise AssertionError('Persisted result not observed; UI: '+p.locator('body').inner_text()[-450:])
def nav(p,v):
    if p.locator('[data-replay-close]').count():p.locator('[data-replay-close]').click()
    p.locator('#primary-nav [data-view="'+v+'"]').click(timeout=3500)
def click(p,selector,pred=None):
    loc=p.locator(selector).filter(visible=True).first
    loc.click(timeout=3500)
    if pred:return wait_state(p,pred)
def action(p,a,pred=None,extra=''):
    return click(p,'[data-action="'+a+'"]:not([disabled])'+extra,pred)
def tab(p,attr,value):
    click(p,'['+attr+'="'+value+'"]')
def jump(p,ms):
    p.clock.fast_forward(int(ms)+1200)
def finish(p,key,check):
    q=state(p)['queues'][key]
    assert q and q['finishAt']
    jump(p,max(0,q['finishAt']-p.evaluate('Date.now()')))
    return wait_state(p,check)
def act_count(p,a):
    return state(p)['gameplay']['actions'].get(a,0)
def tracked(p,a,extra=''):
    n=act_count(p,a)
    return action(p,a,lambda s:s['gameplay']['actions'].get(a,0)>n,extra)
def case(p,name,fn):
    try:
        fn()
        rec(name,'PASS')
    except Exception as e:
        rec(name,'FAIL',e)
        try:p.screenshot(path=str(out/('fail-%03d.png'%len(records))))
        except:pass
def boot(browser,advanced=False,offline=False):
    ctx=browser.new_context(viewport={'width':1440,'height':900},accept_downloads=True,service_workers='block' if offline else 'allow')
    p=ctx.new_page()
    p.clock.install(time=T)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    if advanced:
        p.add_init_script('if(!localStorage.getItem('+json.dumps(KEY)+'))localStorage.setItem('+json.dumps(KEY)+','+json.dumps(json.dumps(advanced if isinstance(advanced,dict) else fixture))+');')
    p.goto('http://127.0.0.1:4173/'+('offline.html' if offline else ''),wait_until='domcontentloaded',timeout=90000)
    if not advanced:
        p.locator('[data-form="new-game"] button').click(timeout=15000)
    p.locator('#primary-nav [data-view="city"]').wait_for(timeout=15000)
    wait_state(p,lambda s:bool(s['profile']['name']))
    return ctx,p,errors
def city_upgrade(p):
    nav(p,'city')
    click(p,'[data-action="cityDirectory"]')
    loc=p.locator('[data-action="cityLocate"][data-building="citadel"]').first
    loc.click(timeout=3500)
    old=state(p)['levels']['citadel']
    action(p,'upgrade',lambda s:bool(s['queues']['construction']), '[data-building="citadel"]')
    finish(p,'construction',lambda s:s['levels']['citadel']>old and not s['queues']['construction'])
def train(p):
    nav(p,'army');p.locator('[data-army-tab="train"]').click();p.locator('#train-count').fill('2')
    old=state(p)['stats']['troopsTrained']
    action(p,'train',lambda s:bool(s['queues']['training']))
    finish(p,'training',lambda s:s['stats']['troopsTrained']>=old+2)
def research(p):
    nav(p,'tech')
    btn=p.locator('[data-action="research"]:not([disabled])').first
    k=btn.get_attribute('data-tech');old=state(p)['technologies'][k]
    btn.click(timeout=3500);wait_state(p,lambda s:bool(s['queues']['research']))
    finish(p,'research',lambda s:s['technologies'][k]>old)
def hero_tab(p,key):
    nav(p,'heroes')
    if p.locator('.hero-support-drawer[open]').count():click(p,'.hero-support-drawer > summary')
    tab(p,'data-live-hero-tab',key)
def equip(p):
    nav(p,'inventory');click(p,'[data-bag-item="item-01"]')
    old=state(p)['stats']['itemsEquipped']
    action(p,'equip',lambda s:s['stats']['itemsEquipped']>old)
def capture_real_battle(p,frames=8):
    folder=out/'actual-battle-frames';folder.mkdir(exist_ok=True)
    for _ in range(frames):
        n=len(list(folder.glob('frame-*.png')))
        p.screenshot(path=str(folder/('frame-%04d.png'%n)))
        p.wait_for_timeout(110)
def battle(p,mode='squad-auto'):
    nav(p,'world')
    click(p,'[data-action="selectNode"][data-node="node-001"]')
    p.locator('#combat-mode').select_option(mode)
    old=state(p)['stats']['battles']
    p.locator('#march-count').fill('18' if state(p)['army'][p.locator('#march-unit').input_value()]<1000 else '5000')
    action(p,'march',lambda s:bool(s['queues']['march']))
    q=state(p)['queues']['march'];assert q['squadMode'],q
    if mode=='squad':
        jump(p,q['finishAt']-p.evaluate('Date.now()'))
        wait_state(p,lambda s:bool((s['queues']['march'] or {}).get('arrivedAt')))
        capture_real_battle(p)
        action(p,'battleCommand',lambda s:s['stats']['battles']>old or bool((s['queues']['march'] or {}).get('battleCommands')))
        capture_real_battle(p)
        if state(p)['queues']['march']:
            action(p,'battleAuto',lambda s:s['stats']['battles']==old+1)
        capture_real_battle(p,4)
    else:finish(p,'march',lambda s:s['stats']['battles']==old+1 and not s['queues']['march'])
    assert state(p)['stats']['battles']==old+1
def replay(p):
    nav(p,'reports')
    action(p,'battleReplay')
    assert p.locator('.fidelity-arena').filter(visible=True).count()>0 or p.locator('dialog[open]').count()>0
    capture_real_battle(p,4)
    if p.locator('[data-replay-next]:not([disabled])').count():p.locator('[data-replay-next]').click()
    capture_real_battle(p,4)
    p.locator('[data-replay-speed]').click()
    p.locator('[data-replay-close]').click()
def event_tab(p,key):
    nav(p,'events');tab(p,'data-event-tab',key)
def capture_ui_reference(p):
    folder=out/'screenshots';folder.mkdir(exist_ok=True)
    for view in ['city','heroes','inventory','army','world','pve','tech','library','quests','events','market','reports','settings']:
        nav(p,view)
        p.screenshot(path=str(folder/('screen-'+view+'.png')))
    for key in ['activities','collection','offers','ranking','honors','war']:
        event_tab(p,key)
        p.screenshot(path=str(folder/('event-'+key+'.png')))
    for key in ['stats','growth','skills','formation']:
        hero_tab(p,key)
        p.screenshot(path=str(folder/('hero-'+key+'.png')))
    p.set_viewport_size({'width':844,'height':390})
    nav(p,'city');p.screenshot(path=str(folder/'mobile-city-landscape.png'))
    event_tab(p,'war');p.screenshot(path=str(folder/'mobile-war-landscape.png'))
    p.set_viewport_size({'width':1440,'height':900})
def gift(p):
    nav(p,'pve')
    tracked(p,'dailyReward')
    assert p.locator('[data-action="dailyReward"]').first.is_disabled()
def online(p):
    event_tab(p,'honors');jump(p,1000)
    # The actual foreground tick must unlock a gift; fixture is at 299 sec.
    action(p,'claimOnlineGift',lambda s:'5' in s['gameplay']['r4']['onlineClaims'],'[data-minutes="5"]')
def garrison(p):
    nav(p,'world');c=next(x for x in state(p)['cities'] if not x['isCapital'])['id']
    action(p,'mapManageSociety')
    unit=p.locator('[data-garrison-unit="'+c+'"]').input_value()
    before=state(p)['army'][unit]
    p.locator('[data-garrison-count="'+c+'"]').fill('7')
    action(p,'setGarrison',lambda s:s['gameplay']['r4']['garrisons'].get(c,{}).get(unit)==7,'[data-city="'+c+'"]')
    assert state(p)['army'][unit]==before-7
    action(p,'recallGarrison',lambda s:not s['gameplay']['r4']['garrisons'].get(c),'[data-city="'+c+'"]')
    assert state(p)['army'][unit]==before
    action(p,'mapManageClose')
def growth(p):
    hero_tab(p,'growth')
    action(p,'ascendHero',lambda s:s['heroes'][0]['ascended'])
    assert state(p)['heroes'][0]['level']==1
    action(p,'deifyHero',lambda s:s['heroes'][0]['deified'])
    old=state(p)['heroes'][0]['divineLevel']
    action(p,'trainDivine',lambda s:s['heroes'][0]['divineLevel']>old)
def skills(p):
    hero_tab(p,'skills')
    action(p,'learnCombatSkill',lambda s:len(s['heroes'][0]['combatSkills'])>0)
    action(p,'upgradeCombatSkill',lambda s:any(x['level']>1 for x in s['heroes'][0]['combatSkills'].values()))
    action(p,'advanceCombatSkill',lambda s:any(x['advanced'] for x in s['heroes'][0]['combatSkills'].values()))
def matrix(p):
    hero_tab(p,'skills')
    old=len(state(p)['heroes'][0]['matrices'])
    for d in p.locator('.live-growth details').all():
        if d.locator('[data-action="useMatrix"]:not([disabled])').count():d.locator('summary').click();break
    action(p,'useMatrix',lambda s:len(s['heroes'][0]['matrices'])>old)
    assert state(p)['heroes'][0]['activeMatrix']
def settings(p):
    nav(p,'settings')
    p.locator('#rename-city').fill('QA renamed')
    tracked(p,'rename')
    assert state(p)['profile']['name']=='QA renamed'
    p.locator('[data-setting="effects"]').uncheck()
    wait_state(p,lambda s:not s['settings']['effects'])
    with p.expect_download(timeout=5000) as d:action(p,'export')
    data=json.loads(pathlib.Path(d.value.path()).read_text())
    assert data['format']=='dacky-mobile-save' and data['save']['profile']['name']=='QA renamed'
    p.reload(wait_until='domcontentloaded')
    p.locator('#primary-nav [data-view="settings"]').wait_for()
    assert state(p)['profile']['name']=='QA renamed'
def trade(p):
    nav(p,'market')
    p.locator('#trade-from').select_option('food');p.locator('#trade-to').select_option('gold');p.locator('#trade-amount').fill('10')
    n=state(p)['stats']['tradeCount']
    click(p,'[data-form="trade"] button',lambda s:s['stats']['tradeCount']==n+1)
def claim_event(p,id):
    event_tab(p,'offers');action(p,'claimLiveEvent',lambda s:any(x.startswith(id+':') for x in s['gameplay']['liveEvents']['receipts']),'[data-event="'+id+'"]')
def pve(p,id):
    nav(p,'pve')
    p.locator('#combat-mode').select_option('squad-auto')
    p.locator('#pve-count').fill(str(min(100000,state(p)['army'][p.locator('#pve-unit').input_value()])))
    n=state(p)['stats']['battles']
    action(p,'pveMarch',lambda s:bool(s['queues']['march']),'[data-node="'+id+'"]')
    finish(p,'march',lambda s:s['stats']['battles']==n+1 and not s['queues']['march'])
def run():
 
# Compare exactly the same real battle report, same round, same viewport.
density_out=pathlib.Path('qa/density-review');density_out.mkdir(exist_ok=True)
with sync_playwright() as pw:
    browser=launch_chromium(pw)
    ctx,p,err=boot(browser,True)
    p.set_viewport_size({'width':1920,'height':1080})
    battle(p,'squad-auto')
    report=state(p)['reports'][0]
    counts=[]
    for cap in [5,32,64,96]:
        p.evaluate("(n)=>sessionStorage.setItem('dacky-density-review',String(n))",cap)
        nav(p,'reports');action(p,'battleReplay')
        p.locator('.fidelity-field').wait_for(state='visible')
        p.wait_for_timeout(450)
        p.evaluate("()=>Promise.all([...document.querySelectorAll('.fidelity-ranks img')].map(i=>i.decode().catch(()=>{})))")
        p.screenshot(path=str(density_out/('density-%02d.png'%cap)))
        counts.append({'cap':cap,'ally':p.locator('.fidelity-line.ally .fidelity-ranks i').count(),'enemy':p.locator('.fidelity-line.enemy .fidelity-ranks i').count(),'report':report['id']})
        p.locator('[data-replay-close]').click()
    (density_out/'counts.json').write_text(json.dumps(counts,indent=2))
    assert not err,err
    assert counts[-1]['ally']>counts[0]['ally'],counts
    browser.close()
