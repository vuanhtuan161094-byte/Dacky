import pathlib, json, os, io, base64, time
from PIL import Image
from playwright.sync_api import sync_playwright
OUT=pathlib.Path('qa/barracks-review')
OUT.mkdir(parents=True,exist_ok=True)
KEY='dacky-mobile-save-v1'
def capture(p,name):
    p.screenshot(path=str(OUT/(name+'.png')),full_page=False)
    if name.endswith('-train'):
        im=Image.open(OUT/(name+'.png')).convert('RGB')
        im.thumbnail((800,450))
        b=io.BytesIO();im.save(b,'JPEG',quality=65)
        print('BARRACKS_REVIEW_'+name+'='+base64.b64encode(b.getvalue()).decode(),flush=True)
def state(p):
    return p.evaluate('(k)=>JSON.parse(localStorage.getItem(k)||"null")',KEY)
def wait_state(p,pred):
    end=time.monotonic()+8
    while time.monotonic()<end:
        s=state(p)
        if s and pred(s):return s
        p.wait_for_timeout(80)
    raise AssertionError('Expected persisted state not observed')
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    errors=[]
    for name,w,h in [('desktop',1280,720),('desktop-wide',1920,879),('desktop-fullhd',1920,1080)]:
        c=browser.new_context(viewport={'width':w,'height':h},service_workers='block')
        p=c.new_page();p.on('pageerror',lambda e:errors.append(str(e)))
        p.clock.install()
        p.goto('http://127.0.0.1:4173/',wait_until='domcontentloaded',timeout=60000)
        p.locator('[data-form="new-game"] button').click(timeout=20000)
        p.locator('#primary-nav [data-view="army"]').click()
        p.locator('#train-count').fill('2')
        capture(p,name+'-train')
        rect=p.locator('.b9-primary[data-action="train"]').bounding_box()
        scene=p.locator('#scene').bounding_box()
        assert rect and scene and rect['height']>0 and rect['y']+rect['height']<=min(h,scene['y']+scene['height'])+1,(name,rect,scene)
        assert p.locator('.b9-primary[data-action="train"]').is_enabled(),name
        assert p.locator('#train-unit option').count()==25,name
        assert p.locator('.b15-family-list [data-army-unit]').count()==p.locator('#train-unit optgroup').count()==3,name
        assert p.locator('.b9-stats span').count()>=5,name
        inspect=p.locator('.b9-inspect').bounding_box()
        art=p.locator('.b14-detail-art').bounding_box()
        assert art and art['height']>=110 and art['width']>=100,(name,'collapsed artwork',art)
        assert p.locator('.b14-detail-art img.b14-family-art').evaluate('(img)=>img.complete&&img.naturalWidth>0'),name
        for stat in p.locator('.b9-stats span').all():
            box=stat.bounding_box()
            assert box and box['y']+box['height']<=inspect['y']+inspect['height']+1,(name,'clipped stat',box,inspect)
        if name=='desktop':
            s=wait_state(p,lambda s:bool(s['profile']['name']))
            old=s['stats']['troopsTrained']
            p.locator('.b9-primary[data-action="train"]').click()
            after=wait_state(p,lambda s:bool(s['queues']['training']))
            p.locator('[data-army-tab="queue"]').click()
            capture(p,name+'-queue-active')
            p.clock.fast_forward(int(max(0,after['queues']['training']['finishAt']-p.evaluate('Date.now()')))+1500)
            wait_state(p,lambda s:s['stats']['troopsTrained']>=old+2)
        for tab in ['roster','queue','catalog']:
            p.locator('[data-army-tab="'+tab+'"]').click()
            capture(p,name+'-'+tab)
        c.close()
        print('BARRACKS_VIEWPORT_PASS',name,flush=True)
    browser.close()
    assert not errors,errors
manifest={'sourceCommit':os.environ.get('GITHUB_SHA'),'scope':'BARRACKS_REVIEW_ONLY','ci':os.environ.get('GITHUB_RUN_ID')}
if not pathlib.Path('dist/build.json').exists(): pathlib.Path('dist/build.json').write_text(json.dumps(manifest))
print('BARRACKS_INTERACTION_PASS',flush=True)
