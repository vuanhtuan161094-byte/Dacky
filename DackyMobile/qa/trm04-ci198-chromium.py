"""TRM04 visual acceptance of immutable CI198 HTML. Test-only save; no purchases or use actions."""
import base64, hashlib, json, os, shutil, sys, traceback, zipfile
from pathlib import Path
from playwright.sync_api import sync_playwright

HEAD='f0ca8bb37846384470cce1845c5ffafcf7e8b642'
DIGEST='ffa5a2e7261e2334a3412f3a31bdbd499f1f03816aa1021b9e0b1a1807daa5e5'
OUT=Path('qa/trm04-evidence');OUT.mkdir(parents=True,exist_ok=True)
receipt={'sourceHead':HEAD,'sourceCI':198,'qaHead':os.environ.get('GITHUB_SHA'),'status':'FAIL','items':{},'held':{},'library':{},'market':{},'errors':[]}
def need(ok,msg):
    if not ok: raise AssertionError(msg)
def digest(data):return hashlib.sha256(data).hexdigest()
def img_hash(src):
    need(src.startswith('data:image/webp;base64,'),'Not embedded WebP: '+src[:70])
    return digest(base64.b64decode(src.split(',',1)[1],validate=True))
def snap(p,name):
    p.screenshot(path=str(OUT/(name+'.png')),timeout=20000,animations='allow')
def decoded(loc):
    loc.wait_for(state='attached',timeout=10000)
    return loc.evaluate("""async e=>{await e.decode();return {src:e.currentSrc||e.src,w:e.naturalWidth,h:e.naturalHeight,id:e.dataset.itemArtId,key:e.dataset.itemArtKey,kind:e.dataset.itemArtKind,raster:e.dataset.trm04Raster}}""")
try:
    manifest=json.loads(Path('assets/item-raster-r1/manifest.json').read_text())
    records={str(x['id']):x for x in manifest['assets']}
    holds={str(x['id']):x for x in manifest['held']}
    need(len(records)==69 and len(holds)==8 and not records.keys()&holds.keys(),'Manifest inventory mismatch')
    archive=Path(sys.argv[1])
    with archive.open('rb') as f: need(hashlib.file_digest(f,'sha256').hexdigest()==DIGEST,'Wrong official CI198 ZIP')
    with zipfile.ZipFile(archive) as z:
        def exact(suffix):
            matches=[x for x in z.namelist() if x.endswith(suffix)]
            need(len(matches)==1,'Missing or duplicate '+suffix);return matches[0]
        html=OUT/'ci198-offline.html'
        with z.open(exact('/dist/offline.html')) as f,html.open('wb') as dst:shutil.copyfileobj(f,dst)
        fixture=json.loads(z.read(exact('/qa/perf-evidence/full-options.json')))
    need(fixture['version']==4,'Not Save v4')
    with html.open('rb') as f:receipt['htmlSha256']=hashlib.file_digest(f,'sha256').hexdigest()
    test_ids=['mobile-good-'+i for i in [*records,*holds]]
    fixture['items']=test_ids+[i for i in fixture['items'] if i not in test_ids][:350]
    receipt['fixture']='CI198 Full Options copy with 69 candidates and 8 holds prepended; not earned progression'
    tiers={'Phàm':'1','Lục':'2','Lam':'3','Tím':'4','Cam':'5'}
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path='/usr/bin/google-chrome',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
        ctx=browser.new_context(viewport={'width':1280,'height':720},service_workers='block',record_video_dir=str(OUT/'raw'),record_video_size={'width':1280,'height':720})
        p=ctx.new_page();video=p.video
        p.on('pageerror',lambda e:receipt['errors'].append(str(e)))
        p.add_init_script("""(()=>{if(localStorage.getItem('dacky-mobile-save-v1'))return;const s="""+json.dumps(fixture,ensure_ascii=False)+""",delta=Date.now()-s.lastTickAt;function shift(v){if(Array.isArray(v))return v.map(shift);if(v&&typeof v==='object'){for(const k of Object.keys(v))v[k]=shift(v[k]);return v;}return typeof v==='number'&&v>1e12&&v<3e12?v+delta:v;}shift(s);localStorage.setItem('dacky-mobile-save-v1',JSON.stringify(s));})()""")
        try:
            p.goto(html.resolve().as_uri(),wait_until='domcontentloaded',timeout=90000)
            p.locator('#primary-nav [data-view="inventory"]').click(timeout=60000)
            p.locator('.r3-bag-tile').first.wait_for(timeout=20000)
            for page_no in range(1,16):
                snap(p,'bag-page-%02d'%page_no)
                for tid in p.locator('.r3-bag-tile').evaluate_all('els=>els.map(e=>e.dataset.bagItem)'):
                    if not tid.startswith('mobile-good-'):continue
                    id=tid.removeprefix('mobile-good-')
                    if id not in records and id not in holds:continue
                    tile=p.locator('.r3-bag-tile[data-bag-item="'+tid+'"]')
                    img=tile.locator('img[data-item-art-id]').first
                    p.mouse.move(1,1);tile.scroll_into_view_if_needed(timeout=10000)
                    info=decoded(img)
                    need(info['id']==id and info['key']==id,'Incorrect art ID '+id)
                    if id in holds:
                        need(not info.get('raster'),'Held glyph changed '+id)
                        receipt['held'][id]={'kind':info['kind'],'raster':info.get('raster')}
                        continue
                    row=records[id]
                    need(info['raster']==id and info['kind']=='APPROVED_ORIGINAL' and info['w']==128 and info['h']==128,'Incorrect runtime binding '+id)
                    need(img_hash(info['src'])==row['sha256'],'Wrong displayed sprite bytes '+id)
                    need(tile.get_attribute('aria-label')==row['name'],'Wrong accessible name '+id)
                    need(tile.get_attribute('data-tier')==tiers[row['quality']],'Wrong tile quality '+id)
                    tile.hover(timeout=15000)
                    tip=p.locator('#native-tooltip')
                    tip.wait_for(state='visible',timeout=10000)
                    name=tip.locator('.gear-tip-name').inner_text()
                    meta=tip.locator('.gear-tip-meta').inner_text()
                    icon=decoded(tip.locator('.gear-tip-icon'))
                    need(name==row['name'],'Wrong tooltip name '+id+': '+name)
                    need(meta.split(' · ')[0].strip()==row['quality'],'Wrong tooltip quality '+id+': '+meta)
                    need(tip.get_attribute('data-item-tier')==tiers[row['quality']],'Wrong tooltip tier '+id)
                    need(img_hash(icon['src'])==row['sha256'],'Wrong tooltip sprite '+id)
                    bounds=tip.evaluate('e=>{const r=e.getBoundingClientRect();return {inside:r.left>=0&&r.top>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1,w:r.width,h:r.height}}')
                    need(bounds['inside'],'Tooltip clipped '+id)
                    snap(p,'item-'+id)
                    receipt['items'][id]={'name':name,'quality':row['quality'],'sha256':row['sha256'],'size':[info['w'],info['h']],'tooltip':meta,'tier':tiers[row['quality']],'bounds':bounds,'image':'item-'+id+'.png'}
                    p.keyboard.press('Escape')
                if len(receipt['items'])==69 and len(receipt['held'])==8:break
                next_button=p.locator('[data-page-key="bagPage"]').last
                need(next_button.count() and next_button.is_enabled(),'Missing inventory IDs')
                next_button.click(timeout=10000)
            need(set(receipt['items'])==set(records),'Incomplete 69-item runtime coverage')
            need(set(receipt['held'])==set(holds),'Incomplete 8 held-glyph coverage')
            p.locator('#primary-nav [data-view="library"]').click(timeout=15000)
            p.locator('[data-source-category]').select_option('vat-pham')
            for id in ['6196','6194','4404','4823','6106']:
                row=records[id]
                p.locator('#source-query').fill(row['name'])
                p.locator('form[data-form="source-search"] button[type="submit"],form[data-form="source-search"] button').first.click(timeout=10000)
                img=p.locator('#scene img[data-item-art-id="'+id+'"][data-trm04-raster="'+id+'"]').first
                info=decoded(img)
                need(img_hash(info['src'])==row['sha256'],'Library raster mismatch '+id)
                receipt['library'][id]={'name':row['name'],'quality':row['quality'],'sha256':row['sha256']}
                snap(p,'library-'+id)
            p.locator('#primary-nav [data-view="market"]').click(timeout=15000)
            snap(p,'market-exchange')
            for label in ['Đổi vật phẩm','Thương Thành','Pháp bảo']:
                tab=p.get_by_role('button',name=label,exact=False).first
                if tab.count() and tab.is_visible():
                    tab.click(timeout=10000)
                    snap(p,'market-'+str(len(receipt['market'])))
                    entries=[]
                    for img in p.locator('#scene img[data-trm04-raster]').all():
                        if not img.is_visible():continue
                        info=decoded(img);id=info['raster']
                        need(id in records and img_hash(info['src'])==records[id]['sha256'],'Market raster mismatch '+str(id))
                        entries.append(id)
                    receipt['market'][label]=sorted(set(entries))
            # Only existing offers are checked; no purchases or changes to availability.
            p.locator('#primary-nav [data-view="city"]').click(timeout=15000)
            need(p.locator('#scene img[data-trm04-raster]').count()==0,'TRM04 raster leaked into locked city')
            snap(p,'city-unchanged')
            saved=p.evaluate("()=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1'))")
            need(saved.get('version')==4,'Save schema changed')
            need(not receipt['errors'],'Page errors: '+str(receipt['errors']))
            receipt['status']='PASS'
        finally:
            ctx.close()
            if video:
                video.save_as(str(OUT/'trm04-runtime.webm'))
            browser.close()
except Exception:
    receipt['errors'].append(traceback.format_exc())
finally:
    if (OUT/'ci198-offline.html').exists():(OUT/'ci198-offline.html').unlink()
    shutil.rmtree(OUT/'raw',ignore_errors=True)
    (OUT/'receipt.json').write_text(json.dumps(receipt,ensure_ascii=False,indent=2))
    print('TRM04_RUNTIME',json.dumps({k:receipt[k] for k in ['sourceHead','status','errors']},ensure_ascii=False),len(receipt['items']),len(receipt['held']))
    sys.exit(0 if receipt['status']=='PASS' else 1)
