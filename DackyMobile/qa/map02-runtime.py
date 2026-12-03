import json, os
from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path("qa/map02-runtime");out.mkdir(parents=True,exist_ok=True)
def ready(page):
    page.locator(".map02-ground").wait_for(timeout=30000)
    page.evaluate("""async()=>{await document.fonts.ready;await Promise.all([...document.querySelectorAll('.map02-ground defs image')].map(i=>new Promise((resolve,reject)=>{const t=new Image();t.onload=resolve;t.onerror=reject;t.src=i.getAttribute('href')})));}""")
    page.wait_for_timeout(300)
def open_map(page,url):
    page.goto(url,wait_until="domcontentloaded",timeout=90000)
    page.locator('[data-form="new-game"] button').click(timeout=60000)
    page.locator('#primary-nav [data-view="world"]').click()
    ready(page)
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get("CHROME_BIN","/usr/bin/google-chrome"),args=["--no-sandbox"])
    page=browser.new_page(viewport={"width":1280,"height":720},device_scale_factor=1)
    page.clock.install()
    errors=[];page.on("pageerror",lambda e:(errors.append(str(e)),print("PAGE ERROR:",e,flush=True)))
    open_map(page,"http://127.0.0.1:4173/")
    nodes=page.locator('.map02-active [data-action="selectNode"]')
    assert nodes.count()==120
    assert page.evaluate("new Set([...document.querySelectorAll('.map-node')].map(n=>n.dataset.col+','+n.dataset.row)).size")==120
    shrine_count=page.locator('.map02-shrine').count()
    assert shrine_count>=24
    # D06 renders camera chunks of the 512x512 world, not the retired fixed 2471-cell layer.
    def verify_chunk(pg):
        l,t,r,b=map(int,pg.locator('.map02-ground').get_attribute('data-chunk').split(','))
        assert 0<=l<=r<512 and 0<=t<=b<512
        assert l%32==0 and t%32==0 and (r+1)%32==0 and (b+1)%32==0
        cells=pg.locator('[data-ground-cell]').evaluate_all("(els)=>els.map(e=>e.dataset.groundCell)")
        expected={str(x)+','+str(y) for y in range(t,b+1) for x in range(l,r+1)}
        assert len(cells)==len(expected) and set(cells)==expected
        assert len(cells)<512*512
        return (l,t,r,b)
    verify_chunk(page)
    assert page.locator('.map02-campus-cell[data-node="capital"]').count()>=1
    assert page.locator('.map02-edge-zone').count()==1
    for kind in ('flat','veld','forest','hill','mount','lake'):
        assert page.locator('.map02-cell-level[data-terrain="'+kind+'"]').count()>0
    assert page.locator(".map02-active").get_attribute("data-show-levels")=="no"
    page.screenshot(path=str(out/"01-world.png"))
    page.locator('[data-action="mapGrid"]').click()
    assert page.locator(".map02-active").get_attribute("data-show-levels")=="yes"
    page.screenshot(path=str(out/"20-grid-levels.png"))
    page.locator('[data-action="mapGrid"]').click()
    assert page.locator(".map02-active").get_attribute("data-show-levels")=="no"
    page.locator('[data-action="mapLandKind"][data-kind="mount"]').click()
    page.locator('#map-land-level').select_option('3')
    page.locator('[data-action="mapFindLand"]').click()
    assert 'Mỏ đá' in page.locator('.map02-empty-info').inner_text()
    assert 'Cấp 3' in page.locator('.map02-empty-info').inner_text()
    page.screenshot(path=str(out/"12-mine-level3.png"))
    page.locator('[data-action="mapLandKind"][data-kind="lake"]').click()
    page.locator('[data-action="mapFindLand"]').click()
    assert 'Hồ nước' in page.locator('.map02-empty-info').inner_text()
    page.screenshot(path=str(out/"13-lake.png"))
    page.locator('[data-map-search]').select_option('node-002')
    ready(page)
    assert page.locator('.map-node.selected').get_attribute('data-node')=='node-002'
    # Verify the actual structure footprint centre, not just the node coordinates.
    anchor=page.evaluate("""()=>{const n=document.querySelector('.map-node.selected'),f=n.querySelector('.map02-node-foot'),i=n.querySelector('img'),content=n.closest('.world-map-content'),cr=content.getBoundingClientRect(),fr=f.getBoundingClientRect(),ir=i.getBoundingClientRect(),z=cr.width/61500;return {dx:Math.abs((fr.left+fr.width/2-cr.left)/z-Number(n.dataset.mapX)),dy:Math.abs((fr.top+fr.height/2-cr.top)/z-Number(n.dataset.mapY)),w:fr.width/z,h:fr.height/z,base:(ir.bottom-fr.top)/z}}""")
    assert anchor["dx"]<1 and anchor["dy"]<1 and abs(anchor["w"]-120)<1 and abs(anchor["h"]-72)<1 and 36<=anchor["base"]<=60,anchor
    # Shared bronze palette is read from the live map, not a static mockup.
    assert page.locator('.map02-r4').evaluate("(el)=>getComputedStyle(el).getPropertyValue('--dk-title').trim()")=='#ffdf9c'
    assert page.locator('.map-side [data-action="march"]').is_visible()
    page.screenshot(path=str(out/"02-selected.png"))
    page.locator('[data-action="mapClose"]').click()
    page.locator('.map-node[data-node="node-002"]').click()
    assert page.locator('.map-node.selected').get_attribute('data-node')=='node-002'
    page.locator('[data-action="mapZoomIn"]').click();page.wait_for_timeout(200)
    assert page.locator('.map02-minimap [data-action="mapOverview"]').is_visible()
    page.locator('[data-action="mapManageSociety"]').click()
    assert page.locator('.map02-management').is_visible()
    page.locator('[data-action="mapManageClose"]').click()
    assert page.locator('.map02-management').count()==0
    page.screenshot(path=str(out/"03-zoom.png"))
    # Capital uses the identical diamond anchor and is clickable.
    assert page.locator('.map02-home .map02-node-foot').count()==1
    page.locator('[data-action="mapClose"]').click()
    page.locator('.world-zoom-controls [data-action="territoryHome"]').click()
    ready(page)
    page.locator('[data-action="mapClose"]').click()
    page.locator('.map02-home').click()
    assert 'Thành chính' in page.locator('.map02-empty-info').inner_text() or 'Vào nội thành' in page.locator('.map02-empty-info').inner_text()
    page.locator('[data-action="mapReset"]').click()
    capital=page.locator('.map02-home')
    assert capital.get_attribute('data-city-tier')=='capital'
    assert capital.locator('.map02-city-standard').count()==1
    assert 'city-map005.webp' in capital.locator('img').get_attribute('src')
    assert page.locator('.map02-city-site[data-city-tier="town"]').count()>0
    page.screenshot(path=str(out/"14-capital-grounded.png"))
    page.locator('[data-action="mapClose"]').click()
    # A campus cell is a diamond, not its rectangular bounding box; choose a
    # genuinely exposed point (the adjacent capital button may cover its corner).
    point=page.evaluate("""()=>{for(const el of document.querySelectorAll('.map02-campus-cell[data-node="capital"]')){const r=el.getBoundingClientRect();for(const dy of [.5,.32,.68])for(const dx of [.5,.3,.7]){const x=r.left+r.width*dx,y=r.top+r.height*dy;if(document.elementFromPoint(x,y)===el)return {x,y};}}return null}""")
    assert point,'No exposed capital campus cell'
    page.mouse.click(point['x'],point['y'])
    assert 'KINH ĐÔ' in page.locator('.map02-empty-info').inner_text()
    page.screenshot(path=str(out/"19-capital-campus.png"))
    page.locator('[data-action="mapOverview"]').click();page.wait_for_timeout(200)
    page.screenshot(path=str(out/"04-overview.png"))
    page.locator('[data-map-search]').select_option('node-014');ready(page)
    assert 'Trinh sát tiên pháp' in page.locator('.target-card').inner_text()
    page.screenshot(path=str(out/"05-tien-son.png"))
    page.locator('[data-action="mapLandKind"][data-kind="wonderland"]').click()
    page.locator('[data-action="mapFindLand"]').click()
    assert page.locator('.map02-shrine-card').is_visible()
    assert page.locator('.map02-shrine.selected').count()==1
    page.screenshot(path=str(out/"15-tien-son-source.png"))
    source_id=page.locator('.map02-shrine.selected').get_attribute('data-source-id')
    page.locator('[data-action="mapShrineOpen"]').click()
    assert page.locator('#elfland-source-select').input_value()==source_id
    page.locator('#primary-nav [data-view="world"]').click()
    ready(page)
    page.locator('[data-action="mapClose"]').click()
    page.locator('[data-action="mapOverview"]').click()
    assert page.locator('.map02-strategy-layer').is_visible()
    assert page.locator('.map02-strategy-layer ellipse').count()==144
    assert page.locator('.map02-strategy-layer text').count()==8
    assert page.locator('.map02-relief use').count()>0
    assert page.locator('.map02-mini-legend').is_visible()
    page.screenshot(path=str(out/"16-edge-overview.png"))
    page.locator('[data-action="mapManageLand"]').first.click()
    assert page.locator('.map02-land-ledger').is_visible()
    page.screenshot(path=str(out/"17-territory-ledger.png"))
    page.locator('[data-action="mapManageClose"]').click()
    page.locator('[data-map-search]').select_option('node-014')
    ready(page)
    # Real pointer interaction on a reachable early-game terrain cell.
    page.locator('.world-zoom-controls [data-action="territoryHome"]').click()
    page.locator('[data-action="mapClose"]').click()
    rect=page.locator('[data-world-map]').bounding_box()
    found=False
    for dy in (-70,0,70,105,-105):
        for dx in (-150,-90,-30,30,90,150):
            x=rect['x']+rect['width']/2+dx;y=rect['y']+rect['height']/2+dy
            if not page.evaluate("([x,y])=>{const e=document.elementFromPoint(x,y);return !!e?.closest('[data-world-map]')&&!e.closest('button,.map02-minimap,.map-side')}",[x,y]):continue
            page.mouse.click(x,y)
            if page.locator('.map02-empty-info [data-territory-id]').count() and page.locator('.map02-empty-info [data-territory-id]').get_attribute('data-territory-id').startswith('land-') and page.locator('.map02-empty-info [data-action="territoryRaid"]:not([disabled])').count():
                found=True;break
            if page.locator('[data-action="mapClose"]').is_visible():page.locator('[data-action="mapClose"]').click()
        if found:break
    assert found,'No interactive terrain cell found'
    page.screenshot(path=str(out/"07-territory.png"))
    page.locator('.map02-empty-info [data-action="territoryScout"]').click()
    assert 'Chưa trinh sát' not in page.locator('.map02-empty-info').inner_text()
    page.screenshot(path=str(out/"08-territory-scout.png"))
    raid_before=page.evaluate("JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).nextReportId")
    page.locator('.map02-empty-info [data-action="territoryRaid"]').click()
    page.wait_for_function("JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).queues.march?.territoryOrder==='raid'")
    page.locator('.map02-route').wait_for()
    march=page.evaluate("JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).queues.march")
    count=sum(march['troops'].values())
    assert count>0 and march['finishAt']>march['startAt'],march
    assert page.locator('.map02-route image').count()==3
    route_count=page.locator('.map02-route text').text_content()
    assert int(''.join(c for c in route_count if c.isdigit()))==count,(route_count,count)
    page.screenshot(path=str(out/"09-territory-march.png"))
    page.clock.fast_forward(max(1000,int(march['finishAt']-page.evaluate('Date.now()'))+1500))
    page.wait_for_function("JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).queues.march?.phase==='RETURNING' || !JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).queues.march")
    returning=page.evaluate("JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).queues.march")
    if returning:page.clock.fast_forward(max(1000,int(returning['finishAt']-page.evaluate('Date.now()'))+1500))
    page.wait_for_function("(id)=>{const s=JSON.parse(localStorage.getItem('dacky-mobile-save-v1'));return !s.queues.march&&s.nextReportId>id}",arg=raid_before,timeout=15000)
    page.locator('#primary-nav [data-view="reports"]').click()
    page.screenshot(path=str(out/"21-raid-report.png"))
    # Separate documented QA save, seeded only before play, to obtain deterministic V13 victory.
    capctx=browser.new_context(viewport={"width":1280,"height":720},device_scale_factor=1)
    cp=capctx.new_page();cp.clock.install();cp.on("pageerror",lambda e:errors.append(str(e)))
    open_map(cp,"http://127.0.0.1:4173/")
    cp.wait_for_function("localStorage.getItem('dacky-mobile-save-v1')!==null")
    fixture=json.loads(cp.evaluate("localStorage.getItem('dacky-mobile-save-v1')"))
    troop=next(iter(fixture["army"]));fixture["army"][troop]=30000
    fixture["profile"]["name"]="Nghiệm thu R5.2"
    cp.locator('#primary-nav [data-view="settings"]').click()
    cp.locator('#import-file').set_input_files({"name":"territory-qa.json","mimeType":"application/json","buffer":json.dumps({"format":"dacky-mobile-save","version":1,"save":fixture}).encode()})
    cp.locator('[data-dialog-confirm]').click()
    cp.locator('#primary-nav [data-view="world"]').click();ready(cp)
    cp.locator('.world-zoom-controls [data-action="territoryHome"]').click()
    cp.locator('[data-action="mapClose"]').click()
    box=cp.locator('[data-world-map]').bounding_box()
    found=False
    for dy in (-70,0,70,105,-105):
        for dx in (-150,-90,-30,30,90,150):
            x=box['x']+box['width']/2+dx;y=box['y']+box['height']/2+dy
            if not cp.evaluate("([x,y])=>{const e=document.elementFromPoint(x,y);return !!e?.closest('[data-world-map]')&&!e.closest('button,.map02-minimap,.map-side')}",[x,y]):continue
            cp.mouse.click(x,y)
            if cp.locator('.map02-empty-info [data-territory-id]').count() and cp.locator('.map02-empty-info [data-territory-id]').get_attribute('data-territory-id').startswith('land-') and cp.locator('.map02-empty-info [data-action="territoryCapture"]:not([disabled])').count():
                found=True;break
            if cp.locator('[data-action="mapClose"]').is_visible():cp.locator('[data-action="mapClose"]').click()
        if found:break
    assert found,'No interactive terrain for capture'
    land_id=cp.locator('.map02-empty-info [data-territory-id]').get_attribute('data-territory-id')
    capture_before=cp.evaluate("JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).nextReportId")
    cp.locator('#territory-count').fill("10000")
    cp.locator('.map02-empty-info [data-action="territoryCapture"]').click()
    cp.locator('.map02-route').wait_for()
    cq=cp.evaluate("JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).queues.march")
    cp.clock.fast_forward(max(1000,int(cq['finishAt']-cp.evaluate('Date.now()'))+1500))
    cp.wait_for_function("JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).queues.march?.phase==='OCCUPYING'",timeout=15000)
    cp.locator('[data-action="confirmOccupation"]').wait_for(timeout=15000)
    cp.locator('#occupation-count').fill('10')
    cp.locator('[data-action="confirmOccupation"]').click()
    cq=cp.evaluate("JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).queues.march")
    cp.clock.fast_forward(max(1000,int(cq['finishAt']-cp.evaluate('Date.now()'))+1500))
    cp.locator('[data-owned-cell="'+land_id+'"]').wait_for(state="attached",timeout=15000)
    cq=cp.evaluate("JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).queues.march")
    if cq:cp.clock.fast_forward(max(1000,int(cq['finishAt']-cp.evaluate('Date.now()'))+1500))
    cp.wait_for_function("(id)=>{const s=JSON.parse(localStorage.getItem('dacky-mobile-save-v1'));return !s.queues.march&&s.nextReportId>id}",arg=capture_before,timeout=15000)
    assert 'LÃNH THỔ CỦA TA' in cp.locator('.map02-empty-info').inner_text()
    panel=cp.locator('.map-side').bounding_box()
    action=cp.locator('.map02-empty-info [data-action="territoryGarrison"]').bounding_box()
    assert panel and action and action['y']+action['height']<=panel['y']+panel['height']+1,(panel,action)
    cp.screenshot(path=str(out/"10-territory-captured.png"))
    cp.locator('#territory-count').fill("10")
    cp.locator('[data-action="territoryGarrison"]').click()
    cp.wait_for_function("document.querySelector('.map02-empty-info')?.innerText.includes('Đồn trú: 10 quân')")
    assert cp.locator('[data-owned-cell="'+land_id+'"] .map02-garrison-flag').count()==1
    cp.screenshot(path=str(out/"11-territory-garrison.png"))
    cp.locator('[data-action="mapManageLand"]').first.click()
    assert cp.locator('.map02-land-row').count()==1
    assert '10 quân' in cp.locator('.map02-land-row').inner_text()
    cp.screenshot(path=str(out/"18-owned-territory-ledger.png"))
    cp.locator('.map02-land-row [data-action="mapLandFocus"]').click()
    assert cp.locator('.map02-empty-info [data-territory-id]').get_attribute('data-territory-id')==land_id
    cp.wait_for_function("(id)=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).world.territory[id]?.owned===true",arg=land_id)
    cp.reload(wait_until="domcontentloaded");cp.locator('#primary-nav [data-view="world"]').click();ready(cp)
    assert cp.locator('[data-owned-cell="'+land_id+'"]').count()==1
    capctx.close()
    page.locator('#primary-nav [data-view="world"]').click();ready(page)
    report={"sourceTiles":page.locator(".map02-ground defs image").count(),"cells":page.locator(".map02-ground use").count(),"nodes":nodes.count(),"errors":errors,"raidReport":True,"marchCount":count,"captureReport":True,"captureUI":True,"garrisonUI":True,"captureReload":True,"captureFixture":"30000 reserve troops; player issued capture via real UI","capturedCell":land_id}
    (out/"audit.json").write_text(json.dumps(report,indent=2))
    assert report["sourceTiles"]>0 and report["cells"]>0 and not errors,report
    offline=browser.new_context(offline=True,viewport={'width':1280,'height':720})
    op=offline.new_page();open_map(op,Path('dist/offline.html').resolve().as_uri())
    assert op.locator('.map02-ground defs image').first.get_attribute('href').startswith('data:image/')
    op.screenshot(path=str(out/'06-offline-world.png'))
    offline.close();browser.close()
