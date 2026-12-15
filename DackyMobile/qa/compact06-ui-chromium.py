"""COMPACT06: audit real native workspace density on all 13 screens.
No gameplay clicks: only navigation, library search, source notes and pagination.
Full Options is an isolated test fixture, not earned progression.
"""
import json, os, shutil, traceback
from pathlib import Path
from playwright.sync_api import sync_playwright

OUT=Path('qa/compact06-evidence')
OUT.mkdir(parents=True,exist_ok=True)
VIEWS=['city','heroes','inventory','army','world','pve','tech','library','quests','events','market','reports','settings']
SCOPED={'army','pve','tech','library','quests','events','market','reports','settings'}
ANCHORS={'city':'.art01-camera','heroes':'.hero01-studio','inventory':'.r3-bag-layout','army':'.b9-body','world':'.world-map-content','pve':'.native-deck-pages','tech':'.native-research-layout','library':'.p10-record-workspace','quests':'.native-deck-pages','events':'.p09-event-workspace','market':'.native-deck-pages','reports':'.p10-record-workspace','settings':'.native-deck-pages'}
r={'head':os.environ.get('GITHUB_SHA'),'status':'FAIL','viewport':[1280,720],'views':{},'library':{},'errors':[]}
def need(ok,msg):
    if not ok:raise AssertionError(msg)
def snap(p,name):
    p.screenshot(path=str(OUT/(name+'.png')),timeout=20000,animations='allow')
def click(p,selector):
    target=p.locator(selector).first
    target.wait_for(state='visible',timeout=15000)
    target.click(timeout=15000)
def measure(p,view):
    return p.evaluate("""({view,anchor})=>{
      const scene=document.querySelector('#scene'),bounds=e=>{if(!e)return null;const b=e.getBoundingClientRect();return {x:b.x,y:b.y,w:b.width,h:b.height,right:b.right,bottom:b.bottom}};
      const s=bounds(scene),visible=e=>{if(!e||e.closest('[hidden]'))return false;const b=e.getBoundingClientRect(),style=getComputedStyle(e);return b.width>2&&b.height>2&&style.visibility!=='hidden'&&style.display!=='none'};
      const candidate=[...scene.querySelectorAll(anchor)].find(visible),content=bounds(candidate);
      const chrome=content?Math.max(0,content.y-s.y):null;
      const controls=[...scene.querySelectorAll('button,input,select,summary')].filter(visible);
      const titles=[...scene.querySelectorAll('.panel-title,h1,h2,h3')].filter(visible).map(e=>e.textContent.trim().replace(/\\s+/g,' ')).filter(x=>x&&x.length<100);
      const duplicates=[...new Set(titles.filter((x,i)=>titles.indexOf(x)!==i))].slice(0,30);
      const toolbar=[...scene.querySelectorAll('.source-library-toolbar,.native-search-form,.native-deck-tabs,.r3-bag-tabs,.p2-event-tabs,.p10-report-totals,.p08-study-header')].filter(visible).map(e=>({className:e.className,rect:bounds(e)}));
      return {view,scope:scene.classList.contains('compact06'),scene:s,workspace:content,topChromePx:chrome,topChromeFraction:content&&s.h?Math.round(1000*chrome/s.h)/1000:null,visibleControls:controls.length,enabledControls:controls.filter(e=>!e.disabled).length,duplicateVisibleTitles:duplicates,hiddenDuplicateRows:scene.querySelectorAll('.compact06-redundant-heading').length,disclosures:scene.querySelectorAll('.compact06-disclosure').length,toolbar};
    }""",{'view':view,'anchor':ANCHORS[view]})
try:
    fixture=json.loads(Path('qa/perf-evidence/full-options.json').read_text())
    need(fixture['version']==4,'Not Save v4')
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path='/usr/bin/google-chrome',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
        ctx=browser.new_context(viewport={'width':1280,'height':720},service_workers='block',record_video_dir=str(OUT/'raw'),record_video_size={'width':1280,'height':720})
        p=ctx.new_page();video=p.video
        p.on('pageerror',lambda e:r['errors'].append(str(e)))
        p.add_init_script("""(()=>{if(localStorage.getItem('dacky-mobile-save-v1'))return;const s="""+json.dumps(fixture,ensure_ascii=False)+""",delta=Date.now()-s.lastTickAt;function shift(v){if(Array.isArray(v))return v.map(shift);if(v&&typeof v==='object'){for(const k of Object.keys(v))v[k]=shift(v[k]);return v;}return typeof v==='number'&&v>1e12&&v<3e12?v+delta:v;}shift(s);localStorage.setItem('dacky-mobile-save-v1',JSON.stringify(s));})()""")
        try:
            p.goto(Path('dist/offline.html').resolve().as_uri(),wait_until='domcontentloaded',timeout=90000)
            for view in VIEWS:
                click(p,'#primary-nav [data-view="'+view+'"]')
                p.locator('#scene[data-native-view="'+view+'"]').wait_for(timeout=15000)
                data=measure(p,view);r['views'][view]=data;snap(p,'view-'+view)
                need(data['scope']==(view in SCOPED),'Incorrect LOCK scope '+view)
                if view in ['quests','pve','settings']:
                    icons=p.locator('.native-deck-tabs .commercial08-tab-icon')
                    decoded=icons.evaluate_all("""async els=>Promise.all(els.map(async e=>{try{await e.decode()}catch{}const b=e.getBoundingClientRect();return {key:e.dataset.commercial08Icon,decoded:e.naturalWidth>0,raster:e.src.startsWith('data:image/webp')||e.src.endsWith('.webp'),w:b.width,h:b.height}}))""")
                    data['commercial08Tabs']=decoded
                    need(len(decoded)>=3 and all(x['decoded'] and x['raster'] for x in decoded),'COMMERCIAL08: sidebar art failed '+view)
                if view=='army':
                    troop_cards=p.locator('.b15-family-list .b9-troop')
                    if troop_cards.count():
                        rows=troop_cards.evaluate_all("""async els=>Promise.all(els.map(async e=>{const i=e.querySelector('.commercial08-troop-art img');if(i)try{await i.decode()}catch{}const rect=x=>{const b=x.getBoundingClientRect();return {x:b.x,y:b.y,w:b.width,h:b.height,right:b.right,bottom:b.bottom}},b=rect(e),g=rect(e.closest('.b9-grid')),a=rect(e.querySelector('.b9-art')),t=rect(e.querySelector('.b9-troop-text')),hit=document.elementFromPoint(b.x+b.w/2,b.y+b.h/2);return {id:e.dataset.armyUnit,art:!!i&&i.naturalWidth>0,visible:b.x>=g.x-1&&b.y>=g.y-1&&b.right<=g.right+1&&b.bottom<=g.bottom+1,separate:a.right<=t.x+1,hit:hit===e||e.contains(hit)}}))""")
                        data['commercial08Army']=rows
                        need(len(rows)==8 and len({x['id'] for x in rows})==8 and all(x['art'] and x['visible'] and x['separate'] and x['hit'] for x in rows),'COMMERCIAL08: eight distinct, visible and operable troop cards required')
                if view=='reports':
                    totals=p.locator('.commercial08-report-toolbar>.p10-report-totals .native-fact')
                    need(totals.count()==4,'COMMERCIAL08: report counters missing')
                    data['commercial08Totals']=totals.all_inner_texts()
                if view=='tech':
                    data['commercial08MaxCards']=p.locator('.p08-study-card[data-study-status="max"] .commercial08-complete').count()
                if view=='quests':
                    data['commercial08QuestList']=p.locator('.p09-guide>.panel-body>.commercial08-quest-list').count()

                if view=='events':
                    boxes=p.locator('.p2-event-tabs .compact06-disclosure>summary').evaluate_all("els=>els.map(e=>{const b=e.getBoundingClientRect();return {x:b.x,y:b.y,right:b.right,bottom:b.bottom}})")
                    data['infoControlRects']=boxes
                    need(len(boxes)==2 and boxes[0]['right']<=boxes[1]['x']+1 and boxes[1]['right']<=1280,'COMPACT07: event info controls overlap')
                if view=='pve':
                    need(p.locator('#pve-unit,#pve-count').count()==0,'WC: legacy troop-first form remains')
                    data['heroFirstButtons']=p.locator('[data-action="pveMarch"]').count()
                    need(data['heroFirstButtons']>0,'WC: missing target dispatch')
                if view=='quests':
                    note=p.locator('.compact07-quest-note')
                    if note.count():
                        note.locator('summary').first.click(timeout=10000)
                        need(note.locator('.compact06-disclosure-content').first.is_visible(),'COMPACT07: quest explanation inaccessible')
                        note.locator('summary').first.click(timeout=10000)
            click(p,'#primary-nav [data-view="library"]')
            p.locator('[data-source-category]').select_option('vat-pham')
            p.locator('#source-query').fill('Hộp Loạn Thế Thông Thiên')
            click(p,'form[data-form="source-search"] button')
            panel=p.locator('.p10-source-panel.compact06-library')
            panel.wait_for(timeout=10000)
            bar=panel.locator('.compact06-library-toolbar')
            bar.wait_for(timeout=10000)
            b=bar.bounding_box()
            need(b and b['height']<=58,'Library command row too tall: '+str(b))
            query=panel.locator('#source-query').bounding_box()
            need(query and query['width']>=b['width']*.45,'COMPACT07: search field wastes toolbar space')
            r['library']['searchWidth']=query['width']
            detail=panel.locator('.p10-record-detail')
            detail.wait_for(timeout=10000)
            art=detail.locator('img[data-item-art-id="6196"]').first
            art.wait_for(state='attached',timeout=10000)
            need(art.evaluate('async e=>{await e.decode();return e.naturalWidth>0&&e.dataset.trm04Raster==="6196"}'),'TRM04 binding regressed')
            geometry=panel.evaluate("""e=>{const rect=x=>{const b=x.getBoundingClientRect();return {x:b.x,y:b.y,w:b.width,h:b.height,right:b.right,bottom:b.bottom}};return {bar:rect(e.querySelector('.compact06-library-toolbar')),records:rect(e.querySelector('.compact06-library-records')),pager:rect(e.querySelector('.compact06-library-records>.catalog-pages')),rail:rect(e.querySelector('.p10-record-rail')),detail:rect(e.querySelector('.p10-record-detail')),panel:rect(e)}}""")
            r['library']['geometry']=geometry
            need(geometry['pager']['y']>=geometry['rail']['bottom']-2,'Pager is not below rail')
            need(geometry['records']['h']>geometry['bar']['h']*3,'Library still wastes vertical content space')
            need(panel.locator(':scope > .panel-title').count()==0,'Redundant header remains')
            snap(p,'library-item-6196')
            note=bar.locator('.compact06-disclosure')
            note.locator('summary').click(timeout=10000)
            need(note.get_attribute('open') is not None and note.locator('.compact06-disclosure-content').is_visible(),'Source provenance inaccessible')
            need('Nguồn Mobile' in note.locator('.compact06-disclosure-content').inner_text(),'Original source note missing')
            snap(p,'library-source-info')
            note.locator('summary').click(timeout=10000)
            p.locator('#source-query').fill('')
            click(p,'form[data-form="source-search"] button')
            next_page=p.locator('.compact06-library-records [data-action="catalogPage"][data-page-key="sourcePage"][data-page="1"]').first
            if next_page.count() and next_page.is_enabled():
                next_page.click(timeout=10000)
                need(p.locator('.p10-source-panel').get_attribute('data-p10-source-page')=='1','Library pagination broken')
                snap(p,'library-page-02')
                r['library']['pagination']='PASS'
            else:raise AssertionError('No real second page for item library')
            # TPE02: actual reversible journeys on all screens, not synthetic DOM clicks.
            r['interactionRoundtrip']={}
            def goto(view):
                click(p,'#primary-nav [data-view="'+view+'"]')
                p.locator('#scene[data-native-view="'+view+'"]').wait_for(timeout=15000)
            # Existing compact / pointer / quest gates exercise building, hero,
            # inventory, train, world, event, trade, research and library controls.
            # Here assert cross-screen context and the new shortcuts.
            goto('army')
            click(p,'[data-army-tab="train"]')
            selected=p.locator('[data-army-unit][aria-pressed="true"]').first
            unit=selected.get_attribute('data-army-unit') if selected.count() else None
            click(p,'[data-action="armyFormation"]')
            p.locator('#scene[data-native-view="heroes"]').wait_for(timeout=15000)
            need(p.locator('[data-hero01-view="formation"]').count()==1,'TPE formation route')
            click(p,'[data-action="armyReturn"]')
            p.locator('#scene[data-native-view="army"]').wait_for(timeout=15000)
            if unit:
                need(p.locator('[data-army-unit="'+unit+'"][aria-pressed="true"]').count()>0,'TPE lost training unit')
            r['interactionRoundtrip']['army-heroes']='PASS'
            for view in ['pve','tech','library','quests','market','settings']:
                goto(view)
                tabs=p.locator('.native-deck-tabs .native-deck-tab:visible')
                if tabs.count()<2:
                    r['interactionRoundtrip'][view]='SINGLE_WORKSPACE';continue
                tab=tabs.nth(1);key=tab.get_attribute('data-tpe-tab-key')
                need(bool(key),'Missing stable tab key '+view)
                tab.click(timeout=15000)
                need(p.locator('.native-deck-tab[aria-selected="true"]').get_attribute('data-tpe-tab-key')==key,'Selection failed '+view)
                goto('city')
                goto(view)
                need(p.locator('.native-deck-tab[aria-selected="true"]').get_attribute('data-tpe-tab-key')==key,'Context lost '+view)
                r['interactionRoundtrip'][view]='PASS'
            goto('reports')
            details=p.locator('[data-p10-report-id] .r3-report-details').first
            if details.count():
                report_id=details.locator('xpath=ancestor::article[@data-p10-report-id]').get_attribute('data-p10-report-id')
                if not details.evaluate('e=>e.open'):details.locator('summary').click(timeout=10000)
                goto('city');goto('reports')
                need(p.locator('[data-p10-report-id="'+report_id+'"] .r3-report-details').evaluate('e=>e.open'),'TPE report details lost')
                r['interactionRoundtrip']['reports']='PASS'
            else:r['interactionRoundtrip']['reports']='NO_REPORT_FIXTURE'
            goto('inventory')
            tile=p.locator('[data-bag-item]:visible').first
            if tile.count():
                tile.click(timeout=10000)
                p.locator('.gear-action-dialog[open]').wait_for(timeout=10000)
                p.keyboard.press('Escape')
                need(p.locator('.gear-action-dialog[open]').count()==0,'TPE inventory Escape')
                r['interactionRoundtrip']['inventory']='PASS'
            goto('events')
            tab=p.locator('[data-event-tab="collection"]')
            if tab.count():
                tab.click(timeout=10000);goto('city');goto('events')
                need(p.locator('[data-event-tab="collection"][aria-pressed="true"],[data-event-tab="collection"].active').count()>0,'TPE event context lost')
                r['interactionRoundtrip']['events']='PASS'
            goto('settings')
            click(p,'.native-deck-tab[aria-label="Sao lưu và chuyển thiết bị"]')
            # CI210 blocker: the raw full-options fixture is not an export file.
            # Exercise the real UI export, then import its valid envelope with
            # a distinguishable profile name, so accidental acceptance is detectable.
            before=p.evaluate("()=>{const s=JSON.parse(localStorage.getItem('dacky-mobile-save-v1'));return {createdAt:s.profile.createdAt,name:s.profile.name,version:s.version}}")
            with p.expect_download(timeout=15000) as pending_export:
                click(p,'[data-action="export"]')
            exported=json.loads(Path(pending_export.value.path()).read_text(encoding='utf-8'))
            need(exported.get('format')=='dacky-mobile-save' and exported.get('version')==1 and exported.get('save',{}).get('version')==4,'Invalid exported save envelope')
            exported['save']['profile']['name']='QA Cancel Import'
            need(before['name']!=exported['save']['profile']['name'],'Cancel fixture must differ from current profile')
            payload=json.dumps(exported,ensure_ascii=False).encode('utf-8')
            need(len(payload)<=5*1024*1024,'QA import exceeds supported limit')
            p.locator('#import-file').set_input_files({'name':'tpe-cancel-import.json','mimeType':'application/json','buffer':payload})
            modal=p.locator('.native-modal[open]')
            modal.wait_for(timeout=15000)
            need('QA Cancel Import' in modal.inner_text(),'Wrong import confirmation target')
            snap(p,'tpe-import-confirmation')
            p.keyboard.press('Escape')
            p.locator('.native-modal').wait_for(state='detached',timeout=10000)
            after=p.evaluate("()=>{const s=JSON.parse(localStorage.getItem('dacky-mobile-save-v1'));return {createdAt:s.profile.createdAt,name:s.profile.name,version:s.version}}")
            need(after==before,'TPE cancel import changed save identity or schema')
            need(p.locator('#scene[data-native-view="settings"]').count()==1,'Cancel import changed view')
            snap(p,'tpe-import-cancelled')
            r['interactionRoundtrip']['save-cancel']='PASS'
            goto('city')
            click(p,'#ops-trigger')
            p.locator('#ops-center').wait_for(state='visible',timeout=10000)
            p.keyboard.press('Escape')
            p.locator('#ops-center').wait_for(state='hidden',timeout=10000)
            r['interactionRoundtrip']['city-operations']='PASS'
            goto('world')
            r['interactionRoundtrip']['world']='NAVIGATION_PASS; focused command and shrine gates separate'
            snap(p,'tpe-world-return')
            saved=p.evaluate("()=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1'))")
            need(saved.get('version')==4,'Save schema changed')
            need(len(r['views'])==13 and not r['errors'],'Incomplete screens or page errors')
            r['status']='PASS'
        finally:
            ctx.close()
            if video:video.save_as(str(OUT/'compact06-runtime.webm'))
            browser.close()
except Exception:
    r['errors'].append(traceback.format_exc())
finally:
    shutil.rmtree(OUT/'raw',ignore_errors=True)
    (OUT/'receipt.json').write_text(json.dumps(r,ensure_ascii=False,indent=2))
    print('COMPACT06',json.dumps({'head':r['head'],'status':r['status'],'views':len(r['views']),'errors':r['errors']},ensure_ascii=False))
    raise SystemExit(0 if r['status']=='PASS' else 1)
