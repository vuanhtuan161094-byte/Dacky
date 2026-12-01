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
    errors=[];page.on("pageerror",lambda e:errors.append(str(e)))
    open_map(page,"http://127.0.0.1:4173/")
    nodes=page.locator('.map02-active [data-action="selectNode"]')
    assert nodes.count()==120
    assert page.evaluate("new Set([...document.querySelectorAll('.map-node')].map(n=>n.dataset.col+','+n.dataset.row)).size")==120
    page.screenshot(path=str(out/"01-world.png"))
    page.locator('[data-map-search]').select_option('node-002')
    ready(page)
    assert page.locator('.map-node.selected').get_attribute('data-node')=='node-002'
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
    page.locator('[data-action="mapOverview"]').click();page.wait_for_timeout(200)
    page.screenshot(path=str(out/"04-overview.png"))
    page.locator('[data-map-search]').select_option('node-014');ready(page)
    assert 'Trinh sát tiên pháp' in page.locator('.target-card').inner_text()
    page.screenshot(path=str(out/"05-tien-son.png"))
    # Real pointer interaction on an unoccupied terrain cell.
    page.locator('[data-action="mapClose"]').click()
    rect=page.locator('[data-world-map]').bounding_box()
    found=False
    for dy in (-70,0,70,105,-105):
        for dx in (-150,-90,-30,30,90,150):
            x=rect['x']+rect['width']/2+dx;y=rect['y']+rect['height']/2+dy
            if not page.evaluate("([x,y])=>{const e=document.elementFromPoint(x,y);return !!e?.closest('[data-world-map]')&&!e.closest('button,.map02-minimap,.map-side')}",[x,y]):continue
            page.mouse.click(x,y)
            if page.locator('.map02-empty-info [data-territory-id]').count() and page.locator('.map02-empty-info [data-territory-id]').get_attribute('data-territory-id').startswith('land-'):
                found=True;break
            if page.locator('[data-action="mapClose"]').is_visible():page.locator('[data-action="mapClose"]').click()
        if found:break
    assert found,'No interactive terrain cell found'
    page.screenshot(path=str(out/"07-territory.png"))
    page.locator('.map02-empty-info [data-action="territoryScout"]').click()
    assert 'Chưa trinh sát' not in page.locator('.map02-empty-info').inner_text()
    page.screenshot(path=str(out/"08-territory-scout.png"))
    page.locator('.map02-empty-info [data-action="territoryRaid"]').click()
    page.wait_for_timeout(300)
    assert page.locator('.map02-route').count()==1
    page.screenshot(path=str(out/"09-territory-march.png"))
    report={"sourceTiles":page.locator(".map02-ground defs image").count(),"cells":page.locator(".map02-ground use").count(),"nodes":nodes.count(),"errors":errors}
    (out/"audit.json").write_text(json.dumps(report,indent=2))
    assert report["sourceTiles"]>0 and report["cells"]>0 and not errors,report
    offline=browser.new_context(offline=True,viewport={'width':1280,'height':720})
    op=offline.new_page();open_map(op,Path('dist/offline.html').resolve().as_uri())
    assert op.locator('.map02-ground defs image').first.get_attribute('href').startswith('data:image/')
    op.screenshot(path=str(out/'06-offline-world.png'))
    offline.close();browser.close()
