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
    if key=='march':return settle_return(p,check)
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
# R10: actual game replay plus explicitly synthetic balanced visual fixtures.
density_out=pathlib.Path('qa/density-review');density_out.mkdir(exist_ok=True)
def ready(p):
    canvas=p.locator('.r10-battle-canvas')
    p.wait_for_function("()=>document.querySelector('.r10-battle-canvas')?.dataset.ready==='1'||!!document.querySelector('.r10-battle-canvas')?.dataset.error")
    assert not canvas.get_attribute('data-error'),canvas.get_attribute('data-error')
    assert int(canvas.get_attribute('data-drawn'))==int(canvas.get_attribute('data-ally'))+int(canvas.get_attribute('data-enemy'))
    return canvas
def open_fixture(p,cap,mixed=False,active=False):
    p.evaluate("""async ({cap,mixed,active})=>{
      sessionStorage.setItem('dacky-density-review',String(cap));
      const {showBattleReplay}=await import('/src/ui.js');
      const {TROOPS,HEROES}=await import('/src/catalog.js');
      const {battleTroopMaster}=await import('/src/visual-art-catalog.js');
      const roleTypes=mixed?['spear','cavalry','shield','archer','mystic','siege']:['spear','cavalry'];
      const selected=roleTypes.map(role=>TROOPS.find(t=>battleTroopMaster(t).includes('/'+role+'.'))).filter(Boolean);
      const roles=mixed?selected:[selected[1]||selected[0]];
      if(!roles.length)throw Error('No catalog troop for review');
      const coverage=roleTypes.map(role=>({role,troop:TROOPS.find(t=>battleTroopMaster(t).includes('/'+role+'.'))?.id||null}));
      window.__dackyReviewCoverage=coverage;
      if(mixed){await Promise.all(roleTypes.map(async role=>{const image=new Image();image.src='/assets/visual/assets/combat-units/'+role+'.webp';await image.decode();if(!image.naturalWidth||!image.naturalHeight)throw Error('Invalid role asset '+role);}));}
      const heroes=HEROES.filter(h=>h.mobileImage);
      const sides=['Quân ta','Quân địch'].map((heroName,i)=>({heroId:heroes[i]?.id,heroName,totalTroops:mixed?roles.length*1250:5000,stacks:roles.map((t,k)=>({id:t.id,count:mixed?1250:5000}))}));
      showBattleReplay({target:'Thử nghiệm bộ lính HD R12.3 FINAL',rounds:[{sides,wall:mixed?{hp:800,maxHp:1000}:undefined,events:active?[{type:'artifactCast',side:0,name:'Pháp bảo thử nghiệm'},{type:'wallHit',side:0,amount:200},{type:'strikeLoss',side:1,actual:24},{type:'strikeLoss',side:0,actual:17}]:[]}]},active);
    }""",{'cap':cap,'mixed':mixed,'active':active})
    return ready(p)
with sync_playwright() as pw:
    browser=launch_chromium(pw)
    ctx,p,err=boot(browser,True)
    p.set_viewport_size({'width':1920,'height':1080})
    battle(p,'squad-auto')
    nav(p,'reports');action(p,'battleReplay');ready(p)
    p.screenshot(path=str(density_out/'actual-battle.png'))
    actual_frames=density_out/'actual-frames';actual_frames.mkdir(exist_ok=True)
    for k in range(16):
        if k==8 and p.locator('[data-replay-next]:not([disabled])').count():
            p.locator('[data-replay-next]').click();ready(p)
        p.screenshot(path=str(actual_frames/('frame-%03d.png'%k)));p.wait_for_timeout(100)
    import subprocess,shutil
    if shutil.which('ffmpeg'):
        subprocess.run(['ffmpeg','-y','-framerate','10','-i',str(actual_frames/'frame-%03d.png'),'-c:v','libx264','-pix_fmt','yuv420p',str(density_out/'actual-battle.mp4')],check=True,capture_output=True)
    p.locator('[data-replay-close]').click()
    counts=[]
    for cap in [27]:
        canvas=open_fixture(p,cap)
        row={'cap':cap,'ally':int(canvas.get_attribute('data-ally')),'enemy':int(canvas.get_attribute('data-enemy')),'drawn':int(canvas.get_attribute('data-drawn'))}
        assert row['ally']==cap and row['enemy']==cap,row
        assert canvas.get_attribute('data-companies')=='9,9,9|9,9,9'
        assert int(canvas.get_attribute('data-r123'))==2*cap
        assert p.locator('.fidelity-ranks i').count()==0
        p.screenshot(path=str(density_out/('dense-%03d.png'%cap)))
        counts.append(row)
        p.locator('[data-replay-close]').click()
    mixed_canvas=open_fixture(p,27,True,True)
    assert int(mixed_canvas.get_attribute('data-r123'))==54
    assert mixed_canvas.get_attribute('data-companies')=='9,9,9|9,9,9'
    coverage=p.evaluate("window.__dackyReviewCoverage")
    (density_out/'role-coverage.json').write_text(json.dumps(coverage,indent=2))
    assert p.locator('.fidelity-wall').is_visible()
    assert p.locator('[data-effect-kind="artifact"]').count()>0
    assert p.locator('[data-effect-kind="normal"][data-effect-event="strikeLoss"]').count()>0
    assert p.locator('[data-effect-kind="critical"]').count()==0
    p.screenshot(path=str(density_out/'mixed-combat.png'))
    p.evaluate("""async ()=>{const {hdTroopFrame}=await import('/src/troop-art-r121.js');const el=document.createElement('canvas');el.width=960;el.height=540;el.id='r121-atlas-preview';el.style.cssText='position:fixed;inset:0;z-index:1000;background:#63775b';document.body.append(el);const g=el.getContext('2d');g.fillStyle='#63775b';g.fillRect(0,0,960,540);const roles=['spear','cavalry'],states=['stand','run','attack'];for(let r=0;r<2;r++)for(let k=0;k<3;k++){let f=hdTroopFrame('./assets/visual/assets/combat-units/'+roles[r]+'.webp',states[k],1),img=new Image();img.src=f.wholeImage?f.path.replace(/^\\.\\//,'/'):f.path;await img.decode();if(f.wholeImage){const ratio=Math.min(290/img.naturalWidth,242/img.naturalHeight);g.drawImage(img,k*320+(320-img.naturalWidth*ratio)/2,r*270+256-img.naturalHeight*ratio,img.naturalWidth*ratio,img.naturalHeight*ratio);}else{if(img.naturalWidth!==f.width*f.atlasFrames||img.naturalHeight!==f.height)throw Error('Bad atlas dimensions');g.drawImage(img,(f.indices[k===2?Math.floor(f.frames/2):0])*f.width,0,f.width,f.height,k*320,r*270,320,256);}}}""")
    p.locator('#r121-atlas-preview').screenshot(path=str(density_out/'r121-troop-art.png'))
    p.evaluate("()=>document.querySelector('#r121-atlas-preview').remove()")
    # Canvas captures at native 1x presentation speed, synthetic battle data.
    frames=density_out/'frames';frames.mkdir(exist_ok=True)
    for k in range(24):
        p.screenshot(path=str(frames/('frame-%03d.png'%k)))
        p.wait_for_timeout(65)
    import subprocess,shutil
    if shutil.which('ffmpeg'):
        subprocess.run(['ffmpeg','-y','-framerate','10','-i',str(frames/'frame-%03d.png'),'-c:v','libx264','-pix_fmt','yuv420p',str(density_out/'mixed-combat.mp4')],check=True,capture_output=True)
    p.locator('[data-replay-close]').click()
    # Mixed role review uses all available catalog families; role coverage is recorded separately.
    p.set_viewport_size({'width':1280,'height':720})
    open_fixture(p,27,True,False)
    p.screenshot(path=str(density_out/'mixed-1280x720.png'))
    p.locator('[data-replay-close]').click()
    (density_out/'counts.json').write_text(json.dumps(counts,indent=2))
    assert not err,err
    browser.close()
