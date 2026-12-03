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
    if key=='march':
        # Resolve the outbound battle and the separately scheduled return. Do not skip either.
        for _ in range(4):
            s=wait_state(p,lambda s:not s['queues']['march'] or s['queues']['march'].get('phase') in ('RETURNING','OCCUPYING') or check(s))
            r=s['queues']['march']
            if not r:break
            if r.get('phase')=='OCCUPYING' and r.get('occupation',{}).get('status')=='SELECT_GARRISON':
                nav(p,'world');action(p,'confirmOccupation',lambda s:s['queues']['march'].get('occupation',{}).get('status')=='OCCUPYING')
                r=state(p)['queues']['march']
            if r.get('phase') not in ('RETURNING','OCCUPYING'):break
            jump(p,max(0,r['finishAt']-p.evaluate('Date.now()')))
            if r.get('phase')=='RETURNING':break
    return wait_state(p,check)
def settle_return(p,check):
    for _ in range(5):
        s=wait_state(p,lambda s:not s['queues']['march'] or s['queues']['march'].get('phase') in ('RETURNING','OCCUPYING'))
        q=s['queues']['march']
        if not q:return wait_state(p,check)
        if q.get('phase')=='OCCUPYING' and q.get('occupation',{}).get('status')=='SELECT_GARRISON':
            nav(p,'world')
            action(p,'confirmOccupation',lambda s:s['queues']['march'].get('occupation',{}).get('status')=='OCCUPYING')
            q=state(p)['queues']['march']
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
    # Fresh account cannot afford D08 citadel 3 yet; build affordable production first.
    loc=p.locator('[data-action="cityLocate"][data-building="farm"]').first
    loc.click(timeout=3500)
    old=state(p)['levels']['farm']
    click(p,'[data-action="upgradePlot"][data-building="farm"]:not([disabled]), [data-action="upgrade"][data-building="farm"]:not([disabled])',lambda s:bool(s['queues']['construction']))
    finish(p,'construction',lambda s:s['levels']['farm']==old+1 and not s['queues']['construction'])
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
    p.locator('[data-map-search]').select_option('node-001')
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
        if state(p)['stats']['battles']==old:
            action(p,'battleAuto',lambda s:s['stats']['battles']==old+1)
        capture_real_battle(p,4)
        settle_return(p,lambda s:s['stats']['battles']==old+1 and not s['queues']['march'])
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
    hero_tab(p,'matrix')
    old=len(state(p)['heroes'][0]['matrices'])
    for _ in range(20):
        if p.locator('[data-live-hero-panel="matrix"] [data-action="useMatrix"]:not([disabled])').count():break
        nxt=p.locator('[data-live-hero-panel="matrix"] [data-page-key="heroMatrixPage"]').last
        if nxt.is_disabled():break
        nxt.click()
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
    if not state(p)['levels'].get('market'):
        nav(p,'city');click(p,'[data-action="cityDirectory"]');click(p,'[data-action="cityLocate"][data-building="market"]')
        click(p,'[data-action="upgradePlot"][data-building="market"]:not([disabled]), [data-action="upgrade"][data-building="market"]:not([disabled])',lambda s:bool(s['queues']['construction']))
        finish(p,'construction',lambda s:s['levels']['market']==1 and not s['queues']['construction'])
    nav(p,'market')
    p.locator('#trade-from').select_option('food');p.locator('#trade-to').select_option('gold');p.locator('#trade-amount').fill('10')
    n=state(p)['stats']['tradeCount']
    click(p,'[data-form="trade"] button',lambda s:s['stats']['tradeCount']==n+1)
def claim_event(p,id):
    event_tab(p,'offers');action(p,'claimLiveEvent',lambda s:any(x.startswith(id+':') for x in s['gameplay']['liveEvents']['receipts']),'[data-event="'+id+'"]')
def claim_d07(p):
    nav(p,'quests');s=state(p);before=s['resources']['gold']
    action(p,'claimD07Task',lambda s:bool(s['d08Runtime'].get('questClaims',{}).get('d07-c1-q1')),'[data-quest="d07-c1-q1"]')
    assert state(p)['resources']['gold']>=before
    assert p.locator('[data-action="claimD07Task"][data-quest="d07-c1-q1"]').first.is_disabled()
    assert p.locator('[data-action="claimSourceQuest"]:not([disabled])').count()==0

def pve(p,id):
    nav(p,'pve')
    p.locator('#combat-mode').select_option('squad-auto')
    p.locator('#pve-count').fill(str(min(100000,state(p)['army'][p.locator('#pve-unit').input_value()])))
    n=state(p)['stats']['battles']
    action(p,'pveMarch',lambda s:bool(s['queues']['march']),'[data-node="'+id+'"]')
    finish(p,'march',lambda s:s['stats']['battles']==n+1 and not s['queues']['march'])
def run():
 with sync_playwright() as pw:
    browser=launch_chromium(pw)
    ctx,p,err=boot(browser)
    for name,fn in [
      ('new save',lambda:assert_save(p)),('daily reward',lambda:gift(p)),('city upgrade + accelerated queue',lambda:city_upgrade(p)),('training + accelerated queue',lambda:train(p)),('technology + accelerated queue',lambda:research(p)),('equip starter item',lambda:equip(p)),('hero training',lambda:(hero_tab(p,'growth'),tracked(p,'trainHero'))),('trade',lambda:trade(p)),('new game campaign battle',lambda:battle(p)),('battle replay',lambda:replay(p)),('daily spin',lambda:(event_tab(p,'activities'),action(p,'spinPrize',lambda s:s['gameplay']['liveProduct']['spins']==1))),('daily reset',lambda:(jump(p,86400000),gift(p))),('save/export/reload',lambda:settings(p))]:
        case(p,name,fn)
    rec('new save browser errors','PASS' if not err else 'FAIL',err)
    ctx.close()
    ctx,p,err=boot(browser,True)
    for name,fn in [
      ('D07 task claim and legacy archive',lambda:claim_d07(p)),
      ('advanced title claim',lambda:(event_tab(p,'honors'),tracked(p,'claimTitle','[data-title="builder"]'))),
      ('VIP daily reward',lambda:tracked(p,'claimVipGift')),
      ('foreground gift',lambda:online(p)),
      ('weekly mission',lambda:tracked(p,'claimWeekly','[data-mission="battle"]')),
      ('monthly mission',lambda:tracked(p,'claimMonthly')),
      ('collection claim',lambda:(event_tab(p,'collection'),action(p,'claimCollection',lambda s:len(s['gameplay']['liveProduct']['collectionClaims'])>0,'[data-collection="heroes"]'))),
      ('festival exchange',lambda:(event_tab(p,'activities'),action(p,'festivalExchange',lambda s:s['gameplay']['liveProduct']['tokens']<10))),
      ('travel timer',lambda:(jump(p,600000),action(p,'claimTravel',lambda s:s['gameplay']['liveProduct']['travelDue']==0))),
      ('starter event',lambda:claim_event(p,'first_topup')),
      ('Hoan Hi event',lambda:claim_event(p,'hoan_hi_set')),
      ('ascension / deification / divine growth',lambda:growth(p)),
      ('combat skill learn / upgrade / advanced',lambda:skills(p)),
      ('matrix unlock',lambda:matrix(p)),
      ('squad weighting',lambda:(hero_tab(p,'formation'),p.locator('.v5-legacy-formation summary').click(),p.locator('[data-squad-weight]').fill('72'),tracked(p,'setSquadWeight'))),
      ('replenishment toggle',lambda:tracked(p,'setReplenish')),
      ('garrison / recall',lambda:garrison(p)),
      ('guild daily',lambda:(nav(p,'world'),action(p,'mapManageSociety'),tracked(p,'claimGuildMission'),action(p,'mapManageClose'))),
      ('heal wounded',lambda:(nav(p,'army'),p.locator('[data-army-tab="queue"]').click(),tracked(p,'heal'))),
      ('official promotion',lambda:official(p)),
      ('manual squad combat + settlement',lambda:battle(p,'squad')),
      ('manual replay',lambda:replay(p)),
      ('tower duel',lambda:(nav(p,'pve'),tracked(p,'duel','[data-mode="tower"]'))),
      ('Buzhou gate 1',lambda:pve(p,'buzhou:1')),
      ('source library search',lambda:library(p)),
    ]:case(p,name,fn)
    rec('advanced browser errors','PASS' if not err else 'FAIL',err)
    ctx.close()
    ctx,p,err=boot(browser,False,True)
    ctx.set_offline(True)
    case(p,'single HTML offline real action',lambda:gift(p))
    rec('offline browser errors','PASS' if not err else 'FAIL',err)
    ctx.close();browser.close()
def assert_save(p):
    assert state(p)['profile']['name'] and len(state(p)['heroes'])==1
def official(p):
    nav(p,'city');p.locator('.city-management-drawer > summary').click()
    old=state(p)['gameplay']['official']
    action(p,'officialPromote',lambda s:s['gameplay']['official']>old)
def library(p):
    nav(p,'library');p.locator('#source-query').fill('Na Tra')
    click(p,'[data-form="source-search"] button')
    assert p.locator('.source-entry-list').inner_text().strip()

def run_p2():
    meta=json.loads((out/'p2-meta.json').read_text())
    f2=json.loads((out/'advanced-p2.json').read_text())
    with sync_playwright() as pw:
        browser=launch_chromium(pw)
        ctx,p,err=boot(browser,f2)
        seen=set()
        def scan():
            seen.update(p.locator('[data-action]').evaluate_all("(els)=>els.map(x=>x.dataset.action)"))
        def run_case(name,fn):
            case(p,'P2 '+name,fn)
            scan()
        def hero():
            return state(p)['heroes'][0]
        def bag(id):
            nav(p,'inventory');tab(p,'data-bag-tab','bag');tab(p,'data-bag-filter','all')
            click(p,'[data-bag-item="'+id+'"]')
        def buy(a):
            btn=p.locator('[data-action="'+a+'"]:not([disabled])').filter(visible=True).first
            id=btn.get_attribute('data-item');old=state(p)['items'].count(id)
            btn.click(timeout=3500);wait_state(p,lambda s:s['items'].count(id)>old)
            return id
        def recruit():
            nav(p,'heroes');click(p,'[data-open-hero-support]')
            btn=p.locator('.hero-recruit-card [data-action="recruit"]:not([disabled])').first
            id=btn.get_attribute('data-hero');gold=state(p)['resources']['gold'];jade=state(p)['resources']['jade']
            btn.click(timeout=3500);s=wait_state(p,lambda s:any(h['id']==id for h in s['heroes']))
            assert s['resources']['gold']<gold and s['resources']['jade']<jade
        def refresh():
            nav(p,'heroes')
            if not p.locator('.hero-support-drawer[open]').count():click(p,'[data-open-hero-support]')
            if p.locator('.hero-guest > summary').count() and not p.locator('.hero-guest').evaluate('(x)=>x.open'):p.locator('.hero-guest > summary').click()
            tracked(p,'refreshRecruitment')
        def potential():
            hero_tab(p,'growth')
            before=hero().get('potential',{}).get('physical',0)
            action(p,'allocatePotential',lambda s:s['heroes'][0]['potential']['physical']==before+1,'[data-stat="physical"]')
        def repair():
            hero_tab(p,'gear')
            old=state(p)['resources']['gold']
            action(p,'repairGear',lambda s:s['heroes'][0]['combatDurability'][meta['gear']]==100)
            assert state(p)['resources']['gold']<old
            assert p.locator('[data-action="repairGear"]').first.is_disabled()
        def enhance():
            hero_tab(p,'gear')
            old=state(p)['resources']['gold']
            tracked(p,'enhanceGear','[data-item="'+meta['gear']+'"]')
            assert state(p)['resources']['gold']<old
            assert meta['gear'] in hero()['gearEnhancements']
        def star():
            hero_tab(p,'gear')
            old=state(p)['items'].count('mobile-good-95601')
            action(p,'starUpGear',lambda s:s['heroes'][0]['gearEnhancements'][meta['gear']]['stars']==1,'[data-item="'+meta['gear']+'"]')
            assert state(p)['items'].count('mobile-good-95601')==old-1
        def socket():
            hero_tab(p,'gear')
            select=p.locator('[data-gem-select="'+hero()['id']+':'+meta['gear']+'"]')
            select.select_option(meta['gem'])
            old=state(p)['items'].count(meta['gem'])
            action(p,'socketGearGem',lambda s:s['items'].count(meta['gem'])<old,'[data-item="'+meta['gear']+'"]')
            # Failure consumes gem per documented rule; retry with spare gem to prove success.
            if meta['gem'] not in hero()['gearEnhancements'][meta['gear']].get('gems',[]):
                p.locator('[data-gem-select="'+hero()['id']+':'+meta['gear']+'"]').select_option(meta['gem'])
                tracked(p,'socketGearGem','[data-item="'+meta['gear']+'"]')
            assert meta['gem'] in hero()['gearEnhancements'][meta['gear']]['gems']
        def rebirth():
            hero_tab(p,'growth')
            gold=state(p)['resources']['gold'];root=hero().get('rootBonus',0)
            action(p,'rebirthHero',lambda s:s['heroes'][0].get('rebirths',0)==1)
            assert hero()['level']==1 and hero()['rootBonus']==root+1 and state(p)['resources']['gold']<gold
            assert p.locator('[data-action="rebirthHero"]').first.is_disabled()
        def forge_sell():
            nav(p,'inventory');tab(p,'data-bag-tab','forge');id=buy('forge')
            bag(id);assert state(p)['items'].count(id)>0
            # D04 only authorizes sale for exact source IDs; forged legacy item is not sellable.
            assert p.locator('[data-action="sellItem"]:not([disabled])').count()==0
            source='mobile-good-4906';bag(source);old=state(p)['items'].count(source)
            action(p,'sellItem',lambda s:s['items'].count(source)==old-1)
        def merchant():
            nav(p,'inventory');tab(p,'data-bag-tab','merchant');buy('buyItem')
        def exchange():
            id=meta['exchange'];assert id
            bag(id);old=state(p)['items'].count(id);army=sum(state(p)['army'].values())
            action(p,'exchangeItem',lambda s:s['items'].count(id)==old-1)
            assert sum(state(p)['army'].values())==army+1
        def flag():
            id=meta['flag'];assert id
            bag(id);old=state(p)['items'].count(id)
            p.locator('[data-item-flag="'+id+'"]').select_option('商')
            action(p,'useItem',lambda s:s['gameplay']['flag']=='商' and s['items'].count(id)==old-1)
        def plot():
            nav(p,'city')
            btn=p.locator('[data-action="cityPlotSelect"][data-occupied="false"][data-unlocked="true"]').filter(visible=True).first
            id=btn.get_attribute('data-plot');btn.click(timeout=3500)
            action(p,'upgradePlot',lambda s:bool(s['queues']['construction']),'[data-plot="'+id+'"]')
            finish(p,'construction',lambda s:id in s['cityPlots'])
            click(p,'[data-action="cityPlotSelect"][data-plot="'+id+'"]')
            p.once('dialog',lambda d:d.accept())
            action(p,'demolishPlot',lambda s:id not in s['cityPlots'])
        def city_admin():
            nav(p,'city')
            drawer=p.locator('.city-management-drawer')
            if not drawer.evaluate('(x)=>x.open'):drawer.locator(':scope > summary').click()
            p.locator('#tax-rate').select_option('25');action(p,'setTaxRate',lambda s:s['gameplay']['taxRate']==25)
            p.locator('#labor-rate').select_option('75');action(p,'setLaborRate',lambda s:s['gameplay']['laborRate']==75)
        def city_action(a):
            nav(p,'city')
            drawer=p.locator('.city-management-drawer')
            if not drawer.evaluate('(x)=>x.open'):drawer.locator(':scope > summary').click()
            tracked(p,a)
        def scout():
            nav(p,'world');click(p,'[data-action="selectNode"][data-node="'+meta['uncaptured']+'"]')
            n=len(state(p)['reports']);action(p,'scout',lambda s:len(s['reports'])>n)
            assert state(p)['reports'][0]['type']=='scout' or state(p)['reports'][-1]['type']=='scout'
        def diplomacy():
            nav(p,'world');click(p,'[data-action="selectNode"][data-node="'+meta['uncaptured']+'"]')
            action(p,'mapManageSociety')
            n=len(state(p)['reports']);action(p,'diplomacy',lambda s:len(s['reports'])>n)
            action(p,'mapManageClose')
        def strategic():
            nav(p,'world');action(p,'mapManageSociety');action(p,'mapManageMagic');p.locator('#spell-target').select_option(meta['uncaptured'])
            old=state(p)['items'].count('mobile-good-4912')
            action(p,'strategicCast',lambda s:s['items'].count('mobile-good-4912')<old)
            action(p,'mapManageClose')
        def city_level():
            nav(p,'city');c=meta['city'];lv=next(x['level'] for x in state(p)['cities'] if x['id']==c)
            drawer=p.locator('.city-management-drawer')
            if not drawer.evaluate('(x)=>x.open'):drawer.locator(':scope > summary').click()
            action(p,'upgradeCity',lambda s:bool(s['queues']['construction']),'[data-city="'+c+'"]')
            finish(p,'construction',lambda s:next(x['level'] for x in s['cities'] if x['id']==c)>lv)
        def import_save():
            nav(p,'settings')
            with p.expect_download() as d:action(p,'export')
            data=json.loads(pathlib.Path(d.value.path()).read_text())
            data['save']['profile']['name']='QA imported'
            p.locator('#import-file').set_input_files({'name':'qa-import.json','mimeType':'application/json','buffer':json.dumps(data).encode()})
            click(p,'[data-dialog-confirm]',lambda s:s['profile']['name']=='QA imported')
            p.reload(wait_until='domcontentloaded');p.locator('#primary-nav [data-view="city"]').wait_for()
            assert state(p)['profile']['name']=='QA imported'
        def choose_reward():
            event_tab(p,'offers');action(p,'claimStarterDay',lambda s:s['gameplay']['liveProduct']['choice']=='hero')
            n=len(state(p)['heroes'])
            action(p,'chooseEventReward',lambda s:len(s['heroes'])==n+1 and not s['gameplay']['liveProduct']['choice'])
        def select_pool():
            event_tab(p,'activities');action(p,'selectPrizePool',lambda s:s['gameplay']['liveProduct']['pool']=='jade','[data-pool="jade"]')
        def travel():
            event_tab(p,'activities');action(p,'travelDice',lambda s:s['gameplay']['liveProduct']['travelUsed']==1)
        def mountain():
            nav(p,'pve')
            btn=p.locator('[data-action="pveMarch"][data-node^="elfland:"]:not([disabled])').filter(visible=True).first
            id=btn.get_attribute('data-node');pve(p,id)
        def boss():
            nav(p,'world')
            # Select the chapter containing the final boss using the actual chapter selector.
            sel=p.locator('#world-chapter')
            if sel.count():sel.select_option(sel.locator('option').last.get_attribute('value'))
            p.locator('[data-map-search]').select_option(meta['boss'])
            old=state(p)['stats']['battles']
            p.locator('#march-count').fill(str(min(100000,int(p.locator('#march-count').get_attribute('max')))))
            action(p,'march',lambda s:bool(s['queues']['march']))
            finish(p,'march',lambda s:s['stats']['battles']==old+1)
        for name,fn in [
          ('recruit and payment',recruit),('refresh recruitment',refresh),('allocate potential',potential),
          ('repair and lock after repair',repair),('enhance equipment',enhance),('star stone consumption',star),('compatible gem socket',socket),
          ('forge then sell',forge_sell),('buy consumable',merchant),('buy artifact',lambda:(nav(p,'market'),buy('buyArtifact'))),
          ('exchange item for troop',exchange),('use flag voucher',flag),
          ('build and demolish extra plot',plot),('set tax and labor',city_admin),
          *[(a,lambda a=a:city_action(a)) for a in ['bless','sacrifice','settlePopulation','disciplineLabor','relieveLabor','collectLaborTaxes','worldChat']],
          ('scout report',scout),('NPC diplomacy',diplomacy),('strategic spell and pouch cost',strategic),
          ('guild upgrade',lambda:(nav(p,'world'),action(p,'mapManageSociety'),tracked(p,'guild'),action(p,'mapManageClose'))),('guild donate',lambda:(action(p,'mapManageSociety'),action(p,'mapManageMagic'),p.locator('#guild-donate').fill('100'),tracked(p,'guildDonate'),action(p,'mapManageClose'))),
          ('upgrade captured city',city_level),('redeem vouchers',lambda:(nav(p,'market'),tracked(p,'redeemQuestVouchers'))),
          ('tax policy',lambda:tracked(p,'setTaxPolicy','[data-policy="relief"]')),
          ('prize pool choice',select_pool),('spin milestone',lambda:action(p,'claimSpinMilestone',lambda s:5 in s['gameplay']['liveProduct']['spinClaims'],'[data-milestone="5"]')),
          ('dice travel',travel),('festival pray',lambda:action(p,'claimFestival',lambda s:'pray' in s['gameplay']['liveProduct']['festivalClaims'],'[data-festival="pray"]')),
          ('war reward',lambda:action(p,'claimWar',lambda s:s['gameplay']['liveProduct']['warClaimed'])),
          ('rank milestone',lambda:(event_tab(p,'ranking'),action(p,'claimRank',lambda s:len(s['gameplay']['liveProduct']['rankClaims'])>0))),
          ('starter reward choice',choose_reward),('rebirth, root and level reset',rebirth),
          ('import exported save',import_save),
          ('mountain battle',mountain)
        ]:run_case(name,fn)
        # Dedicated pre-unlocked QA save; the battle and timed return remain real UI actions.
        ctx.close()
        ctx,p,boss_err=boot(browser,json.loads((out/'boss-ready.json').read_text()))
        run_case('final boss battle',boss)
        rec('P2 browser errors','PASS' if not (err+boss_err) else 'FAIL',err+boss_err)
        (out/'p2-visible-actions.json').write_text(json.dumps(sorted(seen),ensure_ascii=False))
        print('P2_VISIBLE_ACTIONS='+json.dumps(sorted(seen)),flush=True)
        ctx.close();browser.close()


def run_v4():
    with sync_playwright() as pw:
        browser=launch_chromium(pw)
        ctx,p,err=boot(browser,True)
        case(p,'V4 complete primary, event and hero UI capture',lambda:capture_ui_reference(p))
        def hero():return state(p)['heroes'][0]
        def source_unit():return next(k for k,v in state(p)['army'].items() if v>30)
        def assign(n):
            hero_tab(p,'formation');id=hero()['id'];unit=source_unit()
            p.locator('[data-source-troop="'+id+':'+unit+'"]').fill(str(n))
            action(p,'setSourceTroops',lambda s:s['heroes'][0].get('sourceSquad',{}).get(unit,0)==n,'[data-troop="'+unit+'"][data-hero="'+id+'"]')
        def owned_march():
            hero_tab(p,'formation')
            if not hero()['assigned']:action(p,'assignHero',lambda s:s['heroes'][0]['assigned'])
            n=state(p)['stats']['battles']
            nav(p,'world');p.locator('[data-map-search]').select_option('node-001')
            action(p,'marchOwned',lambda s:bool(s['queues']['march']) and s['queues']['march'].get('sourceOwned'))
            finish(p,'march',lambda s:s['stats']['battles']==n+1 and not s['queues']['march'])
        def title():
            event_tab(p,'honors')
            assert p.locator('.v4-title-list>div').count()==55
            action(p,'claimHeroTitle',lambda s:bool(s['heroes'][0].get('sourceTitle')))
        def war():
            event_tab(p,'war');assert p.locator('.v4-war-grid').count()==2
            assert p.locator('.v4-war-grid article').count()==39
            action(p,'selectWarGate',lambda s:s['gameplay']['v4']['war']['gate']==0,'[data-gate="0"]')
            action(p,'registerStronghold',lambda s:s['gameplay']['v4']['stronghold']['registered'])
            p.screenshot(path=str(out/'war-gate-selected.png'))
        def war_matrix_battles():
            if not hero().get('sourceSquad') or not any(hero()['sourceSquad'].values()):assign(18)
            if not hero()['assigned']:action(p,'assignHero',lambda s:s['heroes'][0]['assigned'])
            for index,expected_active in [(0,False),(1,True)]:
                event_tab(p,'war')
                before=len(state(p)['reports'])
                selector='[data-action="marchSourceEvent"][data-event-kind="war"][data-event-index="'+str(index)+'"]:not([disabled])'
                p.locator(selector).wait_for(timeout=5000)
                p.screenshot(path=str(out/('war-matrix-before-%d.png'%index)))
                p.locator(selector).click(timeout=5000)
                wait_state(p,lambda s:bool(s['queues']['march']))
                q=state(p)['queues']['march'];assert q.get('sourceEvent',{}).get('kind')=='war',q
                if index==0:p.screenshot(path=str(out/'war-matrix-march.png'))
                jump(p,max(0,q['finishAt']-p.evaluate('Date.now()')))
                result=wait_pred(p,lambda s:len(s['reports'])>before and s['reports'][0].get('eventEffects',{}).get('kind')=='war',9000)['reports'][0]
                assert bool(result['eventEffects']['matrix']['active']) is expected_active,result['eventEffects']
                assert result['eventEffects']['matrix']['troopAttackRatio']==(.2 if expected_active else 0)
                settle_return(p,lambda s:not s['queues']['march'])
                nav(p,'events');tab(p,'data-event-tab','war')
                p.screenshot(path=str(out/('war-matrix-after-%d.png'%index)))
                nav(p,'reports')
                assert p.locator('.report-event-effect').count()>0
                p.screenshot(path=str(out/('war-matrix-report-%d.png'%index)))
                if index==1:
                    action(p,'battleReplay')
                    p.locator('.fidelity-arena').filter(visible=True).wait_for(timeout=5000)
                    p.screenshot(path=str(out/'war-matrix-replay.png'))
                    capture_real_battle(p,16)
                    if p.locator('[data-replay-next]:not([disabled])').count():p.locator('[data-replay-next]').click()
                    capture_real_battle(p,16)
                    if p.locator('[data-replay-speed]').count():p.locator('[data-replay-speed]').click()
                    capture_real_battle(p,8)
                    p.locator('[data-replay-close]').click()
        def route():
            nav(p,'pve');action(p,'selectBuzhouRoute',lambda s:s['gameplay']['v4']['buzhou']['route']=='Chiêu hiền','[data-route="Chiêu hiền"]')
        for name,fn in [
            ('four artifact slots',lambda:(hero_tab(p,'stats'),assert_slots(p))),
            ('eight inventory categories',lambda:(nav(p,'inventory'),assert_bag(p))),
            ('assign actual reserve',lambda:assign(8)),('return actual reserve',lambda:assign(0)),
            ('assign for march',lambda:assign(18)),('owned squad combat settlement',owned_march),
            ('hero title timed claim',title),('war atlas registration',war),('Buzhou route',route),
            ('Loạn Chiến Matrix NPC battle and replay',war_matrix_battles)
        ]:case(p,'V4 '+name,fn)
        rec('V4 browser errors','PASS' if not err else 'FAIL',err)
        ctx.close();browser.close()
def assert_slots(p):
    assert p.locator('.v4-artifact-dock article').count()==4
def assert_bag(p):
    assert p.locator('[data-bag-filter]').count()==9

try:run();run_p2();run_v4()
except Exception as e:rec('test harness','FAIL',traceback.format_exc())
(out/'results.json').write_text(json.dumps(records,ensure_ascii=False,indent=2))
print('PLAYTEST_RESULT='+json.dumps(records,ensure_ascii=False),flush=True)
print('PLAYTEST_SUMMARY='+json.dumps({k:sum(r['status']==k for r in records) for k in ['PASS','FAIL']}),flush=True)
