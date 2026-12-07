"""P3 Chromium acceptance: real desktop UI, read-only disposable fixtures and offline Save v4."""
import json, os, pathlib, re, time, traceback
from fontTools.ttLib import TTFont
from playwright.sync_api import sync_playwright

ROOT=pathlib.Path.cwd()
OUT=ROOT/'qa/p3-runtime-sync'
OUT.mkdir(parents=True,exist_ok=True)
BUILDINGS={'citadel','wall','government','academy','altar','manor','hostel','embassy','clinic','housing','market','granary','storehouse','caravan','foundry','barracks','training','workshop','watch','skirmisher','stable','lumber','quarry','farm','grove','mine','foundryfield'}
VIEWS=['city','heroes','inventory','army','world','pve','tech','library','quests','events','market','reports','settings']
FAMILY='Dacky Be Vietnam Pro'
TEXT='Đắc Kỷ · Tử Vi Thành · Hồi Xuân Đường · Phong Thần Đàn · ngũ sắc · Ỹ ỵ Ệ ệ Ắ ằ Ữ ự'
evidence={'head':os.environ.get('GITHUB_SHA'),'expectedBuildings':len(BUILDINGS),'expectedViews':len(VIEWS),'fontFiles':[],'sessions':[],'failures':[],'status':'RUNNING'}
def require(ok,msg):
    if not ok: raise AssertionError(msg)
def save_evidence():
    (OUT/'acceptance.json').write_text(json.dumps(evidence,ensure_ascii=False,indent=2),encoding='utf-8')
def attempt(name,fn):
    try: return fn()
    except Exception as exc:
        evidence['failures'].append({'check':name,'error':str(exc),'trace':traceback.format_exc()})
        save_evidence()
        print('FAIL',name,str(exc),flush=True)
        return None
def open_game(page,url,name):
    page.goto(url,wait_until='domcontentloaded',timeout=90000)
    page.locator('form[data-form="new-game"]').wait_for(timeout=90000)
    page.locator('#new-city-name').fill(name)
    page.locator('form[data-form="new-game"] button').click()
    page.wait_for_function('document.body.classList.contains("native-ui") && !!document.querySelector(".city-building")',timeout=60000)
def font_check(page):
    result=page.evaluate("""async ({family,text})=>{
      const a=await document.fonts.load('400 16px "'+family+'"',text);
      const b=await document.fonts.load('700 16px "'+family+'"',text);
      await document.fonts.ready;
      const body=getComputedStyle(document.body).fontFamily;
      return {body,regular:a.map(x=>({family:x.family,status:x.status,weight:x.weight})),bold:b.map(x=>({family:x.family,status:x.status,weight:x.weight})),check400:document.fonts.check('400 16px "'+family+'"',text),check700:document.fonts.check('700 16px "'+family+'"',text)};
    }""",{'family':FAMILY,'text':TEXT})
    require(FAMILY in result['body'] and result['regular'] and result['bold'] and result['check400'] and result['check700'] and all(f['status']=='loaded' for f in result['regular']+result['bold']),'Font not loaded: '+str(result))
    return result
def read_save(page):
    return page.evaluate("""()=>new Promise(resolve=>{
      const r=indexedDB.open('dacky-mobile-local',1);r.onerror=()=>resolve(null);
      r.onsuccess=()=>{const db=r.result;if(!db.objectStoreNames.contains('saves')){db.close();resolve(null);return}
      const tx=db.transaction('saves','readonly'),g=tx.objectStore('saves').get('campaign');
      g.onerror=()=>resolve(null);g.onsuccess=()=>resolve(g.result?.payload??null);tx.oncomplete=()=>db.close()}
    })""")
def wait_save(page,name):
    for _ in range(30):
        s=read_save(page)
        if s and s.get('profile',{}).get('name')==name:
            require(s.get('version')==4,'Not Save v4: '+str(s.get('version')))
            return {'version':s['version'],'name':name}
        page.wait_for_timeout(300)
    raise AssertionError('Canonical IndexedDB Save not persisted')
def select_building(page,id):
    if not page.locator('.art01-directory').is_visible():
        page.locator('.art07-command-head [data-action="cityDirectory"]').click()
    locator=page.locator('.art01-directory [data-action="cityLocate"][data-building="'+id+'"]')
    locator.click(timeout=15000)
    panel=page.locator('[data-building-function="'+id+'"]')
    panel.wait_for(state='visible',timeout=15000)
    panel.scroll_into_view_if_needed(timeout=15000)
    return panel
def inspect_buildings(page,session,stage):
    page.locator('.art07-command-head [data-action="cityDirectory"]').click()
    directory=page.locator('.art01-directory')
    directory.wait_for(state='visible')
    ids=directory.locator('[data-action="cityLocate"]').evaluate_all('(nodes)=>nodes.map(x=>x.dataset.building)')
    require(len(ids)==27 and set(ids)==BUILDINGS,'Directory IDs mismatch: '+str(ids))
    rows=session.setdefault('buildings',[])
    for id in ids:
        def check():
            p=select_building(page,id)
            data=p.evaluate("""el=>({text:el.innerText,headers:[...el.querySelectorAll('th')].map(x=>x.innerText),rows:el.querySelectorAll('tbody tr').length,width:el.clientWidth,scrollWidth:el.scrollWidth,html:el.outerHTML})""")
            require(data['rows']>0 and 'CHỨC NĂNG CÔNG TRÌNH' in data['text'] and data['width']>0 and ('TRẠNG THÁI THÀNH CHÍNH' in data['text'] or 'Chưa xây' in data['text']),'Empty inspector '+id)
            require(data['scrollWidth']<=data['width']+2,'Horizontal clipping '+id)
            require('undefined' not in data['text'] and 'NaN' not in data['text'],'Invalid value '+id)
            file=stage+'-building-'+id+'.png'
            page.screenshot(path=str(OUT/file),animations='disabled')
            (OUT/(stage+'-building-'+id+'.html')).write_text(data.pop('html'),encoding='utf-8')
            rows.append({'id':id,'stage':stage,'screenshot':file,**data})
        attempt(stage+':building:'+id,check)
        save_evidence()
    require(len([r for r in rows if r['stage']==stage])==27,'Not all 27 panels accepted '+stage)
def screens(page,session):
    rows=session.setdefault('screens',[])
    for view in VIEWS:
        def check():
            page.locator('#primary-nav [data-view="'+view+'"]').click(timeout=15000)
            page.wait_for_function('(v)=>document.querySelector("#scene")?.dataset.nativeView===v',arg=view,timeout=20000)
            page.locator('#scene').wait_for(state='visible')
            content=page.locator('#scene').inner_text()
            require(len(content.strip())>10,'Empty screen '+view)
            if view=='market':
                form=page.locator('form[data-form="trade"]')
                if not form.is_visible():
                    tab=page.locator('[role=tab]').filter(has_text=re.compile('Giao thương|Thị trường',re.I))
                    if tab.count(): tab.first.click()
                if form.is_visible():
                    form.locator('[name="from"]').select_option('food')
                    form.locator('[name="to"]').select_option('timber')
                    form.locator('[name="amount"]').fill('1')
                    require(form.locator('[data-p3-trade-quote]').inner_text().strip(),'Missing live trade preview')
            if view in ('settings','library','quests','reports'):
                evidence_style=page.locator('#scene .panel-body:visible').first
                if evidence_style.count():
                    colors=evidence_style.evaluate('(e)=>({fg:getComputedStyle(e).color,bg:getComputedStyle(e).backgroundColor})')
                    require(colors['bg']=='rgb(32, 45, 65)' and colors['fg']=='rgb(242, 234, 219)','Unexpected legacy pale-on-pale surface: '+str(colors))
            # Capture painted images, not an intermediate asynchronous decode.
            page.evaluate("""async()=>{await document.fonts.ready;const imgs=[...document.querySelectorAll('#scene img')].filter(i=>{const r=i.getBoundingClientRect();return r.width>1&&r.height>1&&r.bottom>0&&r.top<innerHeight&&r.right>0&&r.left<innerWidth&&getComputedStyle(i).visibility!=='hidden'});await Promise.all(imgs.map(i=>i.decode().catch(()=>{})));await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))}""")
            if view=='heroes':
                page.wait_for_function("document.querySelector('.hero-static-final-full img')?.complete&&document.querySelector('.hero-static-final-full img')?.naturalWidth>0",timeout=30000)
            if view=='pve':
                require(page.locator('.activity-crest .premium-icon').count()==3,'PvE badges missing')
            if view=='inventory':
                item=page.locator('.r3-bag-detail .inventory-item').first
                if item.count():
                    color=item.evaluate("(e)=>({bg:getComputedStyle(e).backgroundImage,color:getComputedStyle(e).color})")
                    require('rgb(38, 58, 80)' in color['bg'],'Inventory item pale surface not corrected: '+str(color))
            shot='screen-'+view+'.png'
            page.screenshot(path=str(OUT/shot),animations='disabled')
            rows.append({'view':view,'screenshot':shot,'contentLength':len(content)})
        attempt('screen:'+view,check)
        save_evidence()
    require(len(rows)==13,'Not all 13 screens opened')
def attach(page,session,local):
    session['pageErrors']=[];session['externalRequests']=[];session['requestFailures']=[]
    page.on('pageerror',lambda err:session['pageErrors'].append(str(err)))
    page.on('request',lambda req:session['externalRequests'].append(req.url) if req.url.startswith(('http://','https://')) and not req.url.startswith(local) else None)
    page.on('requestfailed',lambda req:session['requestFailures'].append({'url':req.url[:400],'reason':req.failure}))
def verify_session(session):
    require(not session['pageErrors'],'Runtime page errors: '+str(session['pageErrors'][:4]))
    require(not session['externalRequests'],'External requests: '+str(session['externalRequests'][:4]))
    font_errors=[x for x in session['requestFailures'] if '/fonts/' in x['url']]
    require(not font_errors,'Font request failures: '+str(font_errors))
def check_font_files():
    codepoints=set(ord(c) for c in TEXT if c!=' ')|set(range(0x1ea0,0x1efa))|{0x102,0x103,0x110,0x111,0x128,0x129,0x168,0x169,0x1a0,0x1a1,0x1af,0x1b0}
    for name in ['BeVietnamPro-Regular.ttf','BeVietnamPro-Bold.ttf']:
        path=ROOT/'dist/assets/fonts'/name
        font=TTFont(path)
        missing=sorted(codepoints-set(font.getBestCmap()))
        evidence['fontFiles'].append({'name':name,'checked':len(codepoints),'missing':[hex(x) for x in missing]})
        require(not missing,'Missing Vietnamese glyphs '+name)
    require((ROOT/'dist/assets/fonts/OFL.txt').is_file(),'OFL license missing')
def check_hero_final(page,stage):
    page.locator('#primary-nav [data-view="heroes"]').click(timeout=15000)
    page.locator('.hero-premium-view').wait_for(timeout=20000)
    def visible_art(selector,minimum=1):
        page.wait_for_function('''([selector,minimum])=>{const a=[...document.querySelectorAll(selector)].filter(i=>i.getClientRects().length>0);return a.length>=minimum&&a.every(i=>i.complete&&i.naturalWidth>0&&i.dataset.heroArtPath&&(i.src===globalThis.__DACKY_EMBEDDED_ASSETS__?.[i.dataset.heroArtPath]||i.src.endsWith(i.dataset.heroArtPath.slice(1))))}''',arg=[selector,minimum],timeout=30000)
        return page.locator(selector+':visible').evaluate_all('a=>a.map(i=>({id:i.dataset.heroSourceId,key:i.dataset.heroArtKey,kind:i.dataset.heroArtKind,variant:i.dataset.heroArtVariant,path:i.dataset.heroArtPath,width:i.naturalWidth,height:i.naturalHeight}))')
    owned=visible_art('.hero-roster-choice img[data-hero-art-path]')
    full=visible_art('.hero-portrait-stage img[data-hero-art-path]')
    require(all(x['variant']=='avatar' for x in owned) and all(x['variant']=='full' for x in full),'Incorrect approved variant in owned hero UI')
    # Check actually painted pixels, not merely successful image decoding.
    # The CI #9 dossier screenshot was blank even though naturalWidth was valid.
    from PIL import Image, ImageChops
    from io import BytesIO
    pane=page.locator('.hero-static-final-full')
    image=pane.locator('img[data-hero-art-path]')
    image.scroll_into_view_if_needed()
    bounds=image.bounding_box(); parent_bounds=pane.bounding_box()
    require(bounds and parent_bounds and bounds['width']>=parent_bounds['width']*.9 and bounds['height']>=parent_bounds['height']*.9,'Full portrait outside viewport')
    painted=Image.open(BytesIO(pane.screenshot(animations='disabled'))).convert('RGB')
    try:
        image.evaluate("i=>i.style.setProperty('visibility','hidden','important')")
        hidden=Image.open(BytesIO(pane.screenshot(animations='disabled'))).convert('RGB')
    finally:
        image.evaluate("i=>i.style.removeProperty('visibility')")
    delta=ImageChops.difference(painted,hidden)
    changed=sum(max(p)>24 for p in delta.getdata())
    fraction=changed/(painted.width*painted.height)
    require(fraction>.025,'Portrait decoded but not visibly painted: '+str(fraction))
    painted.save(OUT/(stage+'-hero-painted.png'))
    page.screenshot(path=str(OUT/(stage+'-hero-final.png')),animations='disabled')
    page.locator('[data-open-hero-support]').click(timeout=15000)
    page.locator('.hero-recruit-view').wait_for(timeout=15000)
    tested=[]
    for name,source,key,kind in [('Na Tra','na-tra','na-tra','direct'),('Khương Tử Nha','khuong-tu-nha','thai-at-chan-nhan','substitute'),('Lý Thượng Tiên','ly-thuong-tien',None,'classFallback')]:
        page.locator('#hero-recruit-query').fill(name)
        page.locator('[data-hero-recruit-search]').click()
        rows=visible_art('.hero-recruit-card img[data-hero-source-id="'+source+'"]')
        require(len(rows)==1 and rows[0]['kind']==kind and rows[0]['variant']=='full' and (key is None or rows[0]['key']==key),'Wrong approved recruitment mapping '+source+' '+str(rows))
        tested.extend(rows)
        page.screenshot(path=str(OUT/(stage+'-recruit-'+source+'.png')),animations='disabled')
    page.locator('.hero-recruit-window summary').click(timeout=15000)
    return {'owned':owned,'full':full,'recruit':tested}

def run():
    attempt('font glyph coverage',check_font_files)
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-dev-shm-usage'])
        origin='http://127.0.0.1:4173/'
        ctx=browser.new_context(viewport={'width':1280,'height':720},service_workers='block')
        page=ctx.new_page()
        session={'kind':'web-fresh-save'}
        evidence['sessions'].append(session)
        attach(page,session,origin)
        try:
            open_game(page,origin,'QA Đồng Bộ')
            session['font']=attempt('web fonts',lambda:font_check(page))
            def icon_check():
                page.wait_for_function('Array.from(document.querySelectorAll("#primary-nav [data-premium-icon],#resource-strip [data-premium-icon]")).length>=19 && Array.from(document.querySelectorAll("#primary-nav [data-premium-icon],#resource-strip [data-premium-icon]")).every(i=>i.complete&&i.naturalWidth>0)',timeout=20000)
                return page.locator('#primary-nav [data-premium-icon],#resource-strip [data-premium-icon]').count()
            session['premiumIcons']=attempt('13 navigation and 6 resource icons',icon_check)
            session['save']=attempt('web Save v4',lambda:wait_save(page,'QA Đồng Bộ'))
            attempt('all fresh building inspectors',lambda:inspect_buildings(page,session,'fresh'))
            attempt('all 13 screens',lambda:screens(page,session))
            session['heroFinal']=attempt('web approved hero art',lambda:check_hero_final(page,'web'))
            attempt('web runtime errors',lambda:verify_session(session))
        finally:
            ctx.close();save_evidence()
        # Disposable fixture only: completed building levels are prepared in a separate browser context.
        advanced=browser.new_context(viewport={'width':1280,'height':720},service_workers='block')
        page=advanced.new_page()
        session={'kind':'web-disposable-built-fixture'}
        evidence['sessions'].append(session)
        attach(page,session,origin)
        try:
            fixture=json.loads((ROOT/'qa/p3-built-fixture.json').read_text())
            page.goto(origin,wait_until='domcontentloaded',timeout=90000)
            page.locator('form[data-form="new-game"]').wait_for(timeout=90000)
            page.evaluate('(s)=>localStorage.setItem("dacky-mobile-save-v1",JSON.stringify(s))',fixture)
            page.reload(wait_until='domcontentloaded',timeout=90000)
            page.wait_for_function('document.querySelector("#realm-title")?.textContent.trim()==="QA Công Trình" && !!document.querySelector(".city-building")',timeout=90000)
            attempt('all built building inspectors',lambda:inspect_buildings(page,session,'built'))
            attempt('built fixture runtime errors',lambda:verify_session(session))
        finally:
            advanced.close();save_evidence()
        ctx=browser.new_context(viewport={'width':1280,'height':720},offline=True,service_workers='block')
        page=ctx.new_page()
        session={'kind':'standalone-file-offline'}
        evidence['sessions'].append(session)
        attach(page,session,'file://')
        try:
            open_game(page,(ROOT/'dist/offline.html').resolve().as_uri(),'QA Offline')
            session['font']=attempt('standalone offline fonts',lambda:font_check(page))
            session['premiumIcons']=attempt('offline icons',icon_check)
            session['save']=attempt('offline Save v4',lambda:wait_save(page,'QA Offline'))
            session['heroFinal']=attempt('offline approved hero art',lambda:check_hero_final(page,'offline'))
            page.locator('#primary-nav [data-view="city"]').click(timeout=15000)
            page.screenshot(path=str(OUT/'offline-city.png'),animations='disabled')
            page.reload(wait_until='domcontentloaded',timeout=90000)
            page.wait_for_function('document.body.classList.contains("native-ui") && document.querySelector("#realm-title")?.textContent.trim()==="QA Offline" && !!document.querySelector(".city-building")',timeout=90000)
            session['reload']=True
            attempt('offline runtime errors',lambda:verify_session(session))
        finally:
            ctx.close();browser.close();save_evidence()

try:
    attempt('Chromium execution',run)
finally:
    evidence['status']='FAIL' if evidence['failures'] else 'PASS'
    save_evidence()
    print(json.dumps({'head':evidence['head'],'status':evidence['status'],'sessions':[{k:v for k,v in x.items() if k not in ('buildings','screens','requestFailures')}|{'buildingCount':len(x.get('buildings',[])),'screenCount':len(x.get('screens',[]))} for x in evidence['sessions']],'failures':evidence['failures']},ensure_ascii=False),flush=True)
if evidence['failures']:raise SystemExit(1)
