import json, os
from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path("qa/map02-runtime");out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get("CHROME_BIN","/usr/bin/google-chrome"),args=["--no-sandbox"])
    page=browser.new_page(viewport={"width":1280,"height":720},device_scale_factor=1)
    errors=[]
    page.on("pageerror",lambda e:errors.append(str(e)))
    page.goto("http://127.0.0.1:4173/",wait_until="domcontentloaded",timeout=60000)
    page.locator('[data-form="new-game"] button').click(timeout=60000)
    page.locator('[data-view="world"]').click()
    page.locator(".map02-ground").wait_for(timeout=30000)
    page.evaluate("""async()=>{await document.fonts.ready;await Promise.all([...document.images].map(i=>{i.loading='eager';return i.decode().catch(()=>{})}));await Promise.all([...document.querySelectorAll('.map02-ground defs image')].map(i=>new Promise((resolve,reject)=>{const t=new Image();t.onload=resolve;t.onerror=reject;t.src=i.getAttribute('href')})));}""")
    page.screenshot(path=str(out/"01-world.png"))
    nodes=page.locator('.map02-active [data-action="selectNode"]')
    assert nodes.count()>0
    nodes.first.click()
    page.locator(".map-node.selected").wait_for()
    page.screenshot(path=str(out/"02-selected.png"))
    page.locator('[data-action="mapZoomIn"]').click()
    page.wait_for_timeout(250)
    page.screenshot(path=str(out/"03-zoom.png"))
    report={"sourceTiles":page.locator(".map02-ground defs image").count(),"cells":page.locator(".map02-ground use").count(),"nodes":nodes.count(),"errors":errors}
    (out/"audit.json").write_text(json.dumps(report,indent=2))
    assert report["sourceTiles"]>0 and report["cells"]>0 and not errors, report
    browser.close()
