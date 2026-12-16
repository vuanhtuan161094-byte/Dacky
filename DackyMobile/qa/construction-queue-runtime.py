import json
from pathlib import Path
from playwright.sync_api import sync_playwright
OUT=Path("qa/construction-evidence")
fixture=json.loads((OUT/"fixture.json").read_text())
receipt={"status":"FAIL","scope":"construction","checks":[]}
def check(condition,label):
    assert condition,label
    receipt["checks"].append(label)
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path="/usr/bin/google-chrome",headless=True,args=["--no-sandbox","--disable-dev-shm-usage"])
    context=browser.new_context(viewport={"width":1280,"height":720},offline=True)
    page=context.new_page()
    errors=[]
    page.on("pageerror",lambda e:errors.append(str(e)))
    try:
        page.goto(Path("dist/offline.html").resolve().as_uri(),wait_until="domcontentloaded",timeout=90000)
        page.locator('form[data-form="new-game"]').wait_for(timeout=60000)
        page.evaluate("(s)=>localStorage.setItem('dacky-mobile-save-v1',JSON.stringify(s))",fixture["s"])
        page.reload(wait_until="domcontentloaded",timeout=90000)
        hud=page.locator(".city-queue-hud")
        hud.wait_for(timeout=60000)
        jobs=hud.locator("[data-construction-job]")
        check(jobs.count()==2,"two real capital queue rows")
        page.screenshot(path=str(OUT/"01-construction-open.png"))
        hud.locator('[data-hud-key="cityQueue"]').click()
        check(not hud.locator(".city-queue-body").is_visible(),"queue independently hidden")
        right=page.locator('.city174-stage [data-hud-key="cityCommands"]')
        if not right.count(): right=page.locator('[data-hud-key="cityCommands"]').filter(visible=True)
        right.first.click()
        check(page.locator("body").evaluate("(b)=>b.classList.contains('hud-hide-cityCommands')"),"right panel hidden")
        hud.locator('[data-hud-key="cityQueue"]').click()
        check(hud.locator(".city-queue-body").is_visible(),"queue shown while right hidden")
        page.screenshot(path=str(OUT/"02-right-hidden.png"))
        right.first.click()
        second=jobs.nth(1)
        second.locator("[data-construction-item]").select_option(fixture["itemId"])
        second.get_by_role("button",name="Tăng tốc",exact=True).click()
        page.wait_for_timeout(400)
        check(jobs.count()==2,"partial speed-up leaves both jobs active")
        page.screenshot(path=str(OUT/"03-speedup.png"))
        page.once("dialog",lambda d:d.accept())
        jobs.nth(1).get_by_role("button",name="Hủy",exact=True).click()
        page.wait_for_function("document.querySelectorAll('.city-queue-hud [data-construction-job]').length===1")
        check(jobs.count()==1,"cancel removes chosen job only")
        check(jobs.first.get_by_role("button",name="Hoàn thành ngay",exact=True).is_disabled(),"instant price unverified; no charge")
        page.screenshot(path=str(OUT/"04-cancel.png"))
        check(not errors,"no browser exceptions")
        receipt["status"]="PASS"
    finally:
        (OUT/"receipt.json").write_text(json.dumps(receipt,ensure_ascii=False,indent=2))
        context.close()
        browser.close()
