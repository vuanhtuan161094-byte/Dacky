"""Player acceptance 00.01 only: isolated single-file cold boot without networking."""
import hashlib
import json
import os
import shutil
import socket
import subprocess
import tempfile
import traceback
from pathlib import Path
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright, TimeoutError as PlaywrightTimeoutError

OUT = Path("qa/player-00-01-evidence") / os.getenv("DACKY_R5_CASE","")
OUT.mkdir(parents=True, exist_ok=True)
source = Path("dist/offline.html").resolve()
result = {"head": subprocess.check_output(["git", "rev-parse", "HEAD"], text=True).strip(),
          "status": "FAIL", "scope": "00.01", "requests": [], "errors": [],
          "networkAttempts": [], "localDependencies": [], "failedRequests": []}

def capture(page, path, **kwargs):
    # Prior accepted stages are recreated for continuity, not photographed again.
    if os.getenv("DACKY_PLAYER_SCOPE") == "city-resume" and "00.06-ux3-" not in str(path) and "failure" not in str(path):
        return
    return page.screenshot(path=path, **kwargs)

def need(condition, message):
    if not condition:
        raise AssertionError(message)

def digest(path):
    with path.open("rb") as f:
        return hashlib.file_digest(f, "sha256").hexdigest()

def safe_url(url):
    return url.split(":", 1)[0] + ":<embedded>" if url.startswith(("data:", "blob:")) else url

def save_import_resume(page, result):
    """Only missing 00.05 interactions. Fresh UI account is setup, not a repeated acceptance gate."""
    from datetime import datetime, timezone
    report = {"status":"FAIL","checks":[]}
    result["saveImportResume"] = report
    def check(ok, label):
        need(ok, label)
        report["checks"].append(label)
    def saved():
        return page.evaluate("JSON.parse(localStorage.getItem('dacky-mobile-save-v1'))")
    def assets(state):
        return {k:state.get(k) for k in ("version","resources","population","morale","fame","levels","cityPlots","heroes","army","wounded","items","queues","technologies","tutorialStep","d08Runtime")}
    def settings():
        page.locator('#primary-nav [data-view="settings"]').click()
        page.locator('.native-deck-tab[aria-label="Sao lưu và chuyển thiết bị"]').click()
    page.clock.set_fixed_time(datetime.now(timezone.utc))
    page.locator('#new-city-name').fill('Tay Ky Save QA')
    page.locator('form[data-form="new-game"] button').click()
    page.locator('.city174-stage').wait_for(timeout=60000)
    page.locator('.city174-dock [data-action="cityGuide"]').click()
    page.wait_for_function("() => !!JSON.parse(localStorage.getItem('dacky-mobile-save-v1')||'{}').d08Runtime?.questClaims?.['d07-c1-q1']",timeout=30000)
    settings()
    before=saved()
    with page.expect_download(timeout=15000) as download:
        page.locator('[data-action="export"]').click()
    envelope=json.loads(Path(download.value.path()).read_text(encoding='utf-8'))
    check(envelope['format']=='dacky-mobile-save' and envelope['save']['version']==4,'actual Save v4 export')
    check(assets(envelope['save'])==assets(before),'export preserves earned property')
    page.locator('.native-deck-tab[aria-label="Tùy chỉnh trải nghiệm"]').click()
    page.locator('#rename-city').fill('Thanh thu import')
    page.locator('[data-action="rename"]').click()
    page.wait_for_function("JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).profile.name==='Thanh thu import'",timeout=30000)
    settings()
    renamed=saved()
    page.locator('#import-file').set_input_files({'name':'broken.json','mimeType':'application/json','buffer':b'{broken'})
    page.locator('#toast-stack .toast').filter(has_text='Không thể nhập save').wait_for(timeout=10000)
    check(saved()==renamed and not page.locator('.native-modal[open]').count(),'invalid file rejected without replacing save')
    capture(page,path=str(OUT/'00.05-invalid-file.png'))
    payload=json.dumps(envelope,ensure_ascii=False).encode('utf-8')
    page.locator('#import-file').set_input_files({'name':'earned-save.json','mimeType':'application/json','buffer':payload})
    modal=page.locator('.native-modal[open]')
    modal.wait_for(timeout=10000)
    check('Tay Ky Save QA' in modal.inner_text(),'valid file identifies original account before confirmation')
    check(saved()==renamed,'valid file does not overwrite before confirm')
    capture(page,path=str(OUT/'00.05-confirm-import.png'))
    modal.locator('[data-dialog-confirm]').click()
    page.wait_for_function("JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).profile.name==='Tay Ky Save QA'",timeout=30000)
    page.locator('.city174-stage').wait_for(timeout=60000)
    after=saved()
    check(assets(after)==assets(envelope['save']),'confirmed import restores exact earned assets and progress')
    check(page.locator('#realm-title').inner_text()=='Tay Ky Save QA','original account visible')
    check(not result['errors'] and not result['networkAttempts'] and not result['localDependencies'] and not result['failedRequests'],'no browser errors or external dependencies')
    capture(page,path=str(OUT/'00.05-after-import.png'))
    report.update(status='PASS',beforeName=before['profile']['name'],afterName=after['profile']['name'],saveVersion=after['version'])

def save_reset_resume(page, result):
    """00.06 only: cancel, failed backup, archive and new campaign, recover archive."""
    from datetime import datetime, timezone
    report={"status":"FAIL","checks":[]}
    result["saveResetResume"]=report
    def check(ok,label):
        need(ok,label)
        report["checks"].append(label)
    def saved():
        return page.evaluate("JSON.parse(localStorage.getItem('dacky-mobile-save-v1'))")
    def settings():
        page.locator('#primary-nav [data-view="settings"]').click()
        page.locator('.native-deck-tab[aria-label="Sao lưu và chuyển thiết bị"]').click()
    def open_reset():
        page.locator('#new-campaign-name').fill('Co do moi QA')
        page.locator('[data-action="newCampaign"]').click()
        modal=page.locator('.native-modal[open]')
        modal.wait_for(timeout=10000)
        return modal
    page.clock.set_fixed_time(datetime.now(timezone.utc))
    page.locator('#new-city-name').fill('Co do cu QA')
    page.locator('form[data-form="new-game"] button').click()
    page.locator('.city174-stage').wait_for(timeout=60000)
    page.locator('.city174-dock [data-action="cityGuide"]').click()
    page.wait_for_function("() => !!JSON.parse(localStorage.getItem('dacky-mobile-save-v1')||'{}').d08Runtime?.questClaims?.['d07-c1-q1']",timeout=30000)
    settings()
    before=saved()
    modal=open_reset()
    check('Co do cu QA' in modal.inner_text() and 'Co do moi QA' in modal.inner_text(),'explicit old and new account confirmation')
    capture(page,path=str(OUT/'00.06-confirm.png'),animations='disabled')
    modal.locator('[data-dialog-cancel]').click()
    modal.wait_for(state='detached',timeout=10000)
    check(saved()==before,'cancel preserves entire old save')
    page.evaluate("""()=>{window.__qaArchiveAdd=IDBObjectStore.prototype.add;IDBObjectStore.prototype.add=function(...args){if(String(args[0]?.id).startsWith('campaign-archive:'))throw Error('QA archive failure');return window.__qaArchiveAdd.apply(this,args)}}""")
    try:
        open_reset().locator('[data-dialog-confirm]').click()
        page.locator('#toast-stack .toast').filter(has_text='Không thể tạo cơ đồ mới').wait_for(timeout=15000)
        check(saved()==before,'failed backup leaves active save unchanged')
        capture(page,path=str(OUT/'00.06-backup-failed.png'))
    finally:
        page.evaluate("()=>{IDBObjectStore.prototype.add=window.__qaArchiveAdd;delete window.__qaArchiveAdd}")
    open_reset().locator('[data-dialog-confirm]').click()
    page.wait_for_function("JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).profile.name==='Co do moi QA'",timeout=30000)
    page.locator('.city174-stage').wait_for(timeout=60000)
    fresh=saved()
    check(fresh['version']==4 and not fresh['d08Runtime'].get('questClaims',{}).get('d07-c1-q1'),'new campaign uses fresh G00 progress and Save v4')
    capture(page,path=str(OUT/'00.06-new-campaign.png'))
    page.reload(wait_until='domcontentloaded',timeout=90000)
    page.locator('.city174-stage').wait_for(timeout=60000)
    check(page.locator('#realm-title').inner_text()=='Co do moi QA','new campaign survives reload')
    settings()
    page.locator('[data-action="campaignArchives"]').click()
    dialog=page.locator('.native-modal[open]')
    dialog.wait_for(timeout=15000)
    backup=dialog.locator('[data-campaign-archive]')
    check(backup.count()==1 and 'Co do cu QA' in backup.inner_text(),'old campaign remains in independent archive')
    capture(page,path=str(OUT/'00.06-archive.png'),animations='disabled')
    with page.expect_download(timeout=15000) as download:
        backup.click()
    raw=Path(download.value.path()).read_bytes()
    exported=json.loads(raw)
    check(exported['format']=='dacky-mobile-save' and exported['save']==before,'downloaded archived Save v4 equals complete old campaign')
    dialog.get_by_role('button',name='Đóng',exact=True).click()
    page.locator('#import-file').set_input_files({'name':'old-campaign.json','mimeType':'application/json','buffer':raw})
    modal=page.locator('.native-modal[open]')
    modal.wait_for(timeout=10000)
    modal.locator('[data-dialog-confirm]').click()
    page.wait_for_function("JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).profile.name==='Co do cu QA'",timeout=30000)
    page.locator('.city174-stage').wait_for(timeout=60000)
    after=saved()
    check(all(after.get(k)==before.get(k) for k in ('version','profile','resources','levels','heroes','army','items','queues','d08Runtime')),'old earned property and progress recovered through normal import')
    check(not result['errors'] and not result['networkAttempts'] and not result['localDependencies'] and not result['failedRequests'],'no browser or network errors')
    capture(page,path=str(OUT/'00.06-restored.png'))
    report.update(status='PASS',saveVersion=after['version'])

def hud_resources_resume(page,result):
    """01.02 only: compare actual offline HUD and economy drawer to the engine."""
    from datetime import datetime, timezone
    report={"status":"FAIL","checks":[],"rows":{}}
    result["hudResources"]=report
    def check(ok,label):
        need(ok,label)
        report["checks"].append(label)
    page.clock.set_fixed_time(datetime.now(timezone.utc))
    page.locator('#new-city-name').fill('HUD QA')
    page.locator('form[data-form="new-game"] button').click()
    page.locator('.city174-stage').wait_for(timeout=60000)
    page.wait_for_function("localStorage.getItem('dacky-mobile-save-v1') !== null",timeout=30000)
    state=page.evaluate("JSON.parse(localStorage.getItem('dacky-mobile-save-v1'))")
    # Read-only oracle from the exact checked-out engine and the earned UI state.
    oracle="""import {readFileSync} from 'node:fs';
import {formatNumber,capitalEconomyFlow,storageCapacity} from './src/engine.js';
import {capitalPopulationCapacity} from './src/d05-runtime.js';
const s=JSON.parse(readFileSync(0,'utf8')),f=capitalEconomyFlow(s);
console.log(JSON.stringify({population:formatNumber(s.population)+' / '+formatNumber(capitalPopulationCapacity(s)),rows:Object.fromEntries(Object.keys(s.resources).map(k=>[k,{stock:formatNumber(s.resources[k]),capacity:formatNumber(storageCapacity(s,k)),gross:f.gross[k],rate:formatNumber(f.gross[k]),recurring:f.recurring[k],net:f.net[k]}]))}));"""
    expected=json.loads(subprocess.check_output(['node','--input-type=module','-e',oracle],input=json.dumps(state),text=True).strip())
    keys=['food','timber','stone','iron','gold','jade']
    check(page.locator('#resource-strip [data-resource-key]').count()==6,'five ordinary resources plus jade')
    for k in keys:
        pill=page.locator('#resource-strip [data-resource-key="'+k+'"]')
        pill.hover(timeout=10000)
        tip=page.locator('#native-tooltip:not([hidden])')
        tip.wait_for(timeout=10000)
        text=tip.inner_text()
        row=expected['rows'][k]
        check(' · '+row['stock']+' · '+row['rate']+'/giờ' in text,'exact tooltip stock and gross '+k)
        if k=='gold':capture(page,path=str(OUT/'01.02-resource-tooltip.png'))
        report['rows'][k]={'tooltip':text,'expected':row}
    page.mouse.move(1,110)
    check(page.locator('[data-city174-population]').inner_text()==expected['population'],'capital population and capacity')
    page.locator('.city-management-drawer summary').first.click()
    page.locator('#native-city-tab-production').click()
    panel=page.locator('#native-city-page-production .g04-economy')
    panel.wait_for(timeout=10000)
    for k in keys:
        row=panel.locator('[data-g04-resource="'+k+'"]')
        e=expected['rows'][k]
        check(row.locator('[data-g04-stock]').inner_text()==e['stock']+' / '+e['capacity'],'stock and capacity '+k)
        check(all(abs(float(row.locator('[data-g04-'+field+']').get_attribute('data-g04-'+field))-e[field])<1e-7 for field in ('gross','recurring','net')),'engine income expense net '+k)
    capture(page,path=str(OUT/'01.02-economy.png'))
    check(not result['errors'] and not result['networkAttempts'] and not result['localDependencies'] and not result['failedRequests'],'no browser or network errors')
    report.update(status='PASS',population=expected['population'],saveVersion=state['version'])

def hud_completion_resume(page,result):
    """01.03: actual completed construction/training notices navigate without spending."""
    from datetime import datetime, timezone
    report={"status":"FAIL","checks":[]}
    result["hudCompletion"]=report
    def check(ok,label):
        need(ok,label)
        report["checks"].append(label)
    def saved():
        return page.evaluate("JSON.parse(localStorage.getItem('dacky-mobile-save-v1'))")
    def settle(q,kind):
        page.clock.set_fixed_time(datetime.fromtimestamp((q["finishAt"]+1000)/1000,tz=timezone.utc))
        page.wait_for_function("""k=>!JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).queues[k]""",arg=kind,timeout=30000)
    page.clock.set_fixed_time(datetime.now(timezone.utc))
    page.locator('#new-city-name').fill('HUD Notice QA')
    page.locator('form[data-form="new-game"] button').click()
    page.locator('.city174-stage').wait_for(timeout=60000)
    page.locator('.city174-dock [data-action="cityGuide"]').click()
    page.wait_for_function("() => !!JSON.parse(localStorage.getItem('dacky-mobile-save-v1')||'{}').d08Runtime?.questClaims?.['d07-c1-q1']",timeout=30000)
    page.locator('.city174-dock [data-action="cityGuide"]').click()
    page.wait_for_function("() => !!JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).queues.construction",timeout=30000)
    q=saved()['queues']['construction']
    page.locator('#primary-nav [data-view="settings"]').click()
    settle(q,'construction')
    link=page.locator('[data-completion-link]').filter(has_text='cấp')
    link.wait_for(timeout=10000)
    capture(page,path=str(OUT/'01.03-construction-notice.png'),animations='disabled')
    before=saved()
    link.click()
    page.locator('.city174-stage').wait_for(timeout=10000)
    check(page.locator('.art01-inspector').is_visible(),'construction notice opens completed plot inspector')
    check(saved()==before,'construction notice is navigation only')
    page.locator('#primary-nav [data-view="army"]').click()
    page.locator('[data-army-tab="train"]').click()
    page.locator('#train-count').fill('1')
    page.locator('#train-count').dispatch_event('input')
    train=page.locator('.b9-primary[data-action="train"]')
    train.click(timeout=10000)
    page.wait_for_function("() => !!JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).queues.training",timeout=30000)
    q=saved()['queues']['training']
    page.locator('#primary-nav [data-view="settings"]').click()
    settle(q,'training')
    link=page.locator('[data-completion-link]').filter(has_text='× 1')
    link.wait_for(timeout=10000)
    check(page.locator('#toast-stack .toast:not([data-completion-notice])').count()==0,'old passive toasts cleared by completion')
    notice=link.locator('xpath=ancestor::*[@data-completion-notice]')
    check(notice.locator('[data-completion-dismiss]').is_visible(),'completion notification can be dismissed')
    capture(page,path=str(OUT/'01.03-training-notice.png'),animations='disabled')
    before=saved()
    link.focus()
    page.keyboard.press('Enter')
    check(page.locator('[data-army-tab="roster"][aria-pressed="true"]').is_visible(),'training notice opens reserve roster')
    check(saved()==before,'training notice is navigation only')
    check(page.locator('#toast-stack .toast').count()==0,'keyboard navigation clears stale overlay')
    check('quote D08' not in page.locator('#scene').inner_text(),'no development quote jargon in reserve roster')
    check(not page.locator('.build-revision').is_visible(),'build diagnostics not displayed during play')
    capture(page,path=str(OUT/'01.03-training-target.png'),animations='disabled')
    page.locator('#primary-nav [data-view="settings"]').click()
    page.locator('.native-deck-tab[aria-label="Kết nối và quyền riêng tư"]').click()
    check('SIMULATED' not in page.locator('#scene').inner_text() and 'UNKNOWN' not in page.locator('#scene').inner_text(),'settings connection view has no provenance jargon')
    capture(page,path=str(OUT/'01.06-settings.png'),animations='disabled')
    check(not result['errors'] and not result['networkAttempts'] and not result['localDependencies'] and not result['failedRequests'],'no browser or network errors')
    report.update(status='PASS',saveVersion=before['version'])

def hud_recall_resume(page,result):
    """01.04 missing action only: recall from global HUD on a separate late-game fixture."""
    from datetime import datetime, timezone
    fixture=json.loads(Path('qa/g03-evidence/two-armies.json').read_text())
    order=next(q for q in fixture['d08Runtime']['g03']['active'].values() if q['originCityId']=='capital')
    aid=order['armyId']
    at=max(fixture['lastTickAt'],(order['startAt']+order['finishAt'])//2)
    report={"status":"FAIL","fixture":"existing G03 two-armies, isolated; not fresh-account evidence","checks":[]}
    result["hudRecall"]=report
    def check(ok,label):
        need(ok,label)
        report["checks"].append(label)
    context=page.context.browser.new_context(viewport={"width":1280,"height":720},service_workers='block',offline=True)
    try:
        context.add_init_script("if(!localStorage.getItem('dacky-mobile-save-v1'))localStorage.setItem('dacky-mobile-save-v1',"+json.dumps(json.dumps(fixture,ensure_ascii=False))+");")
        p=context.new_page()
        p.on('pageerror',lambda e:result['errors'].append(str(e)))
        p.clock.set_fixed_time(datetime.fromtimestamp(at/1000,tz=timezone.utc))
        p.goto(page.url.split('#')[0]+'#city',wait_until='domcontentloaded',timeout=90000)
        p.locator('.city174-stage').wait_for(timeout=60000)
        p.locator('#primary-nav [data-view="settings"]').click()
        p.keyboard.press('F3')
        center=p.locator('#ops-center')
        center.wait_for(state='visible',timeout=10000)
        row=center.locator('[data-ops-army="'+aid+'"]')
        check(center.locator('[data-ops-army]').count()==2,'two army orders available from non-world screen')
        check(row.locator('.ops-time').is_visible(),'moving army displays countdown')
        capture(p,path=str(OUT/'01.04-global-recall-before.png'),animations='disabled')
        before=p.evaluate("JSON.parse(localStorage.getItem('dacky-mobile-save-v1'))")
        row.locator('[data-action="opsRecall"]').click()
        p.wait_for_function("id=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).d08Runtime.g03.active[id]?.phase==='RETURNING'",arg=aid,timeout=30000)
        after=p.evaluate("JSON.parse(localStorage.getItem('dacky-mobile-save-v1'))")
        check(after['army']==before['army'],'recall does not instantly credit reserve troops')
        check(order['battleId'] not in after['combatReceipts'],'recall creates no battle receipt')
        check(after['version']==4,'Save v4 retained')
        returning=center.locator('[data-ops-army="'+aid+'"][data-ops-phase="RETURNING"]')
        returning.wait_for(state='visible',timeout=10000)
        capture(p,path=str(OUT/'01.04-global-recall-after.png'),animations='disabled')
        p.keyboard.press('Escape')
        check(not center.is_visible(),'Escape closes operations overlay')
        check(not result['errors'],'no browser errors')
        report.update(status='PASS',armyId=aid,saveVersion=after['version'])
    finally:
        context.close()



def gs01_visual_bounds(p):
    """Measure the real reveal and fixed desktop dock in the existing capture."""
    return p.locator(".gs01-loot-feed").evaluate("""el=>{
        const rect=el.getBoundingClientRect(),dock=document.querySelector('#primary-nav').getBoundingClientRect();
        const rows=[...el.querySelectorAll('.gs01-loot-row')];
        const bottom=Math.max(rect.bottom,...rows.map(x=>x.getBoundingClientRect().bottom));
        return {anchor:el.dataset.anchor,feedTop:rect.top,feedBottom:bottom,dockTop:dock.top,
            clear:bottom<=dock.top-4&&rect.top>=0,ready:rows.every(x=>{const img=x.querySelector('img');return img?.complete&&img.naturalWidth>0;})};
    }""")


def gs01_reward_resume(page,result):
    """Isolated G01 receipt capture. Existing deterministic battle fixture; no new reward logic."""
    from datetime import datetime, timezone
    report={"status":"FAIL","checks":[]}
    result["gs01"]=report
    fixture=json.loads(subprocess.check_output(["node","--input-type=module","-e","""import assert from 'node:assert/strict';
import * as E from './src/engine.js';
import {TROOPS} from './src/catalog.js';
import {getPveEncounter} from './src/pve-campaign.js';
const start=1796608365920,target=getPveEncounter('elfland:496:3'),troop=TROOPS.find(t=>String(t.mobileSourceId)==='1000');
let s=E.createNewGame('GS01 visual QA',start);s.heroes[0].level=40;s.heroes[0].highestLevel=40;s.army[troop.id]=30000;s.levels.granary=30;s.resources.food=1000000;
s.world.pveWins={};for(let p=target.previousId;p;p=getPveEncounter(p).previousId)s.world.pveWins[p]=true;
s.items=Array(499).fill('item-01').concat('item-13');s=E.migrateSave(s,start);
const act=(type,data,id)=>s=E.doAction(s,{type,...data,commandId:id},s.lastTickAt);
act('march',{nodeId:target.id,troopId:troop.id,count:Math.min(s.army[troop.id],E.marchTroopCapacity(s,troop.id)),combatMode:'squad-auto'},'g01-march-0');
const id=s.queues.march.battleId;s=E.advance(s,Math.ceil(s.queues.march.finishAt)).state;
const receipt=s.d08Runtime.g01Loot.receipts[id];assert.equal(receipt.status,'PENDING');
if(s.queues.march?.phase==='RETURNING')s=E.advance(s,Math.ceil(s.queues.march.finishAt)).state;
act('useItem',{itemId:'item-13',heroId:'hero-01'},'gs01-free-slot');assert.equal(s.items.length,499);
s.settings.effects=true;s.settings.reducedMotion=false;s.settings.autosave=true;
console.log(JSON.stringify({save:s,receipt,now:s.lastTickAt}));"""],text=True))
    report["before"]=fixture["receipt"]
    ctx=page.context.browser.new_context(viewport={"width":1280,"height":720},service_workers="block",offline=True,record_video_dir=str(OUT/"gs01-video"),record_video_size={"width":1280,"height":720})
    ctx.add_init_script("if(!localStorage.getItem('dacky-mobile-save-v1'))localStorage.setItem('dacky-mobile-save-v1',"+json.dumps(json.dumps(fixture["save"],ensure_ascii=False))+");")
    p=ctx.new_page()
    p.on("pageerror",lambda e:result["errors"].append(str(e)))
    p.on("console",lambda m:result["errors"].append(m.text[:500]) if m.type=="error" else None)
    ctx.on("request",lambda req:result["networkAttempts"].append({"url":safe_url(req.url)}) if urlsplit(req.url).scheme in ("http","https","ws","wss","ftp") else result["localDependencies"].append({"url":safe_url(req.url)}) if urlsplit(req.url).scheme=="file" and req.url.split("#")[0]!=page.url.split("#")[0] else None)
    ctx.on("requestfailed",lambda req:result["failedRequests"].append({"url":safe_url(req.url),"failure":req.failure}))
    video=p.video
    try:
        p.clock.set_fixed_time(datetime.fromtimestamp(fixture["now"]/1000,tz=timezone.utc))
        p.goto(page.url.split("#")[0]+"#reports",wait_until="domcontentloaded",timeout=90000)
        claim=p.locator('[data-action="claimG01Reward"][data-battle-id="'+fixture["receipt"]["battleId"]+'"]').first
        claim.wait_for(state="visible",timeout=60000)
        need(claim.is_enabled(),"prepared real pending receipt claim disabled")
        capture(p,path=str(OUT/"GS01-before.png"),animations="disabled")
        need(p.locator(".gs01-loot-row").count()==0,"no replay on load")
        claim.click()
        row=p.locator(".gs01-loot-row").first
        row.wait_for(state="visible",timeout=15000)
        capture(p,path=str(OUT/"GS01-reveal.png"),animations="allow")
        report["visual"]=row.evaluate("""el=>({id:el.dataset.itemId,sourceId:el.dataset.sourceId,qty:Number(el.dataset.qty),bound:el.dataset.bound==="true",quality:el.dataset.quality,rare:el.dataset.rare,art:el.querySelector('img').dataset.itemArtKind,embedded:el.querySelector('img').src.startsWith('data:image/'),pointer:getComputedStyle(el.closest('.gs01-loot-feed')).pointerEvents})""")
        expected=fixture["receipt"]["items"][0]
        need(report["visual"]["id"]==expected["itemId"] and report["visual"]["qty"]==expected["qty"] and report["visual"]["sourceId"]==expected["sourceId"] and report["visual"]["bound"]==expected["bound"],"receipt exact ID/quantity/binding")
        need(report["visual"]["embedded"] and report["visual"]["pointer"]=="none","offline raster and click-through")
        p.wait_for_timeout(500)
        capture(p,path=str(OUT/"GS01-settle.png"),animations="allow")
        report["layout"]=gs01_visual_bounds(p)
        need(report["layout"]["clear"] and report["layout"]["ready"],"GS01 desktop dock clearance and decoded icon")
        p.wait_for_function("""id=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1'))?.d08Runtime?.g01Loot?.receipts?.[id]?.status==='DELIVERED'""",arg=fixture["receipt"]["battleId"],timeout=15000)
        after=p.evaluate("JSON.parse(localStorage.getItem('dacky-mobile-save-v1'))")
        report["after"]=after["d08Runtime"]["g01Loot"]["receipts"][fixture["receipt"]["battleId"]]
        need(report["after"]["items"]==fixture["receipt"]["items"],"no change in reward")
        p.locator(".gs01-loot-row").wait_for(state="detached",timeout=6000)
        report["checks"]=["actual G01 PENDING to DELIVERED","exact item and binding","offline raster and click-through","no replay on load","cleanup"]
        report["status"]="PASS"
    finally:
        ctx.close()
        if video:
            v=Path(video.path())
            if v.exists():
                dst=OUT/"GS01-native.webm";shutil.move(str(v),str(dst))
                report["nativeWebM"]={"bytes":dst.stat().st_size,"sha256":digest(dst)}
                ff=shutil.which("ffmpeg")
                if not ff:
                    try:
                        import imageio_ffmpeg
                        ff=imageio_ffmpeg.get_ffmpeg_exe()
                    except ImportError:
                        report["conversion"]="BLOCKED: no system or imageio ffmpeg"
                if ff:
                    for name,args in [("GS01-native.mp4",["-c:v","libx264","-pix_fmt","yuv420p","-movflags","+faststart"]),("GS01-native.gif",["-vf","fps=20,scale=960:-1:flags=lanczos","-loop","0"])]:
                        target=OUT/name
                        cp=subprocess.run([ff,"-y","-i",str(dst),*args,str(target)],capture_output=True)
                        report[name]={"status":"CREATED","bytes":target.stat().st_size,"sha256":digest(target)} if cp.returncode==0 and target.is_file() and target.stat().st_size>0 else {"status":"UNVERIFIED","error":cp.stderr.decode(errors="replace")[-1200:]}



def gs01_endgame_capture(page,result):
    """Bounded prepared-save endgame captures, actual product settlement only.
    Missing legal receipt is reported OPEN, never substituted with fake loot."""
    from datetime import datetime, timezone
    report=result["gs01"]
    report["endgame"]={}
    for variant,node in (("rare","advanced:16"),("batch","buzhou:1")):
        record={"status":"OPEN","node":node}
        report["endgame"][variant]=record
        code="""import * as E from './src/engine.js';
import {ITEMS,HEROES,TROOPS} from './src/catalog.js';
import {getPveEncounter} from './src/pve-campaign.js';
import {heroV2Active,heroV2Row} from './src/hero-v2-runtime.js';
import {migratedPotential} from './src/hero-mechanics-v2.js';
const node=getPveEncounter(process.argv[1]);
try{
 if(!node)throw Error('No canonical encounter');
 let at=1796832000000;
 if(node.id==='advanced:16'){
  const rollPair=t=>{let x=2166136261;for(const c of 'G01_LOCAL_V1|march:'+t+':1'){x^=c.charCodeAt(0);x=Math.imul(x,16777619)>>>0;}x=x||1;const rng=()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return(x>>>0)/4294967296};return[rng(),rng()]};
  while(true){const [c,q]=rollPair(at);if(c<.20&&q>=.80)break;at++;}
 }
 let s=E.createNewGame('GS01 '+node.id+' prepared fixture',at);
 Object.assign(s.levels,{citadel:30,manor:20,granary:30,storehouse:30,foundry:30});
 s.world.storyStage=24;s.world.campaignComplete=true;
 for(const id of ['hero-02','hero-04','hero-05','hero-14','hero-16'])if(id!==s.heroes[0].id&&HEROES.some(h=>h.id===id))s.heroes.push({id,level:300,highestLevel:300,xp:0,skillLevel:10,affinity:100,assigned:true,equipment:{}});
 for(const h of s.heroes){Object.assign(h,{level:300,highestLevel:300,assigned:true,ascended:true,ascensionCount:5,rebirths:5,deified:true,divineLevel:20,equipment:{},combatDurability:{},gearEnhancements:{},potential:{strategy:1000},combatMana:null,combatVitality:null});h.rootBonus=Math.max(h.rootBonus||0,2*(h.rebirths||0));if(heroV2Active(h)){const {credit,ledger}=migratedPotential(heroV2Row(h),h);h.v2MigrationCredit=credit;h.v2AllocationLedger=ledger;}}
 for(const k of ['tech-10','tech-11','tech-12','tech-13'])s.technologies[k]=50;
 Object.assign(s.resources,{food:1000000,gold:1000000});
 s.world.pveWins=Object.fromEntries(Array.from({length:25},(_,i)=>['advanced:'+(i+1),true]));
 s.world.pveLastClearDay={};
 if(node.id.startsWith('advanced:'))s.d08Runtime.g01Loot={version:'G01_LOCAL_V1',daily:{day:-1,mountain:0,boss:0,nodes:{}},first:{[node.id]:'prepared-prior-clear'},receipts:{},boundBag:{},boundEquipped:{}};
 for(let p=node.previousId;p;){s.world.pveWins[p]=true;p=getPveEncounter(p)?.previousId;}
 const t=TROOPS.find(t=>String(t.mobileSourceId)==='1050');s.army[t.id]=1800000;s=E.migrateSave(s,s.lastTickAt);
 s.settings.effects=true;s.settings.reducedMotion=false;s.settings.autosave=true;
 s=E.doAction(s,{type:'march',nodeId:node.id,troopId:t.id,count:Math.min(E.marchTroopCapacity(s,t.id),s.army[t.id]),combatMode:'squad-auto',commandId:'gs01-endgame-march'},s.lastTickAt);
 const id=s.queues.march.battleId,due=Math.ceil(s.queues.march.finishAt);
 const before=structuredClone(s),after=E.advance(s,due).state,r=after.d08Runtime?.g01Loot?.receipts?.[id];
 if(r?.status!=='DELIVERED')throw Error('Actual settlement did not deliver final reward: '+(r?.status||'no receipt'));
 if(node.id.startsWith('advanced:')&&!r.items.some(i=>['Tím','Cam','Đỏ','Kim','Thần'].includes(i.quality)))throw Error('Legal result is not rare');
 if(node.buzhouFloor&&r.items.length<2)throw Error('Legal result is not batch');
 console.log(JSON.stringify({save:before,receipt:r,now:before.lastTickAt,due}));
}catch(e){console.log(JSON.stringify({blocker:String(e.message||e)}));}"""
        try:
            fixture=json.loads(subprocess.check_output(["node","--input-type=module","-e",code,node],text=True,timeout=90))
        except Exception as exc:
            record["blocker"]="Fixture preparation: "+str(exc);continue
        if fixture.get("blocker"):
            record["blocker"]=fixture["blocker"];continue
        record["expected"]=fixture["receipt"]
        ctx=page.context.browser.new_context(viewport={"width":1280,"height":720},service_workers="block",offline=True,record_video_dir=str(OUT/"gs01-video"),record_video_size={"width":1280,"height":720})
        ctx.add_init_script("if(!localStorage.getItem('dacky-mobile-save-v1'))localStorage.setItem('dacky-mobile-save-v1',"+json.dumps(json.dumps(fixture["save"],ensure_ascii=False))+");")
        p=ctx.new_page();video=p.video
        p.on("pageerror",lambda e:result["errors"].append(str(e)))
        p.on("console",lambda m:result["errors"].append(m.text[:500]) if m.type=="error" else None)
        ctx.on("request",lambda req:result["networkAttempts"].append({"url":safe_url(req.url)}) if urlsplit(req.url).scheme in ("http","https","ws","wss","ftp") else result["localDependencies"].append({"url":safe_url(req.url)}) if urlsplit(req.url).scheme=="file" and req.url.split("#")[0]!=page.url.split("#")[0] else None)
        ctx.on("requestfailed",lambda req:result["failedRequests"].append({"url":safe_url(req.url),"failure":req.failure}))
        try:
            p.clock.set_fixed_time(datetime.fromtimestamp(fixture["now"]/1000,tz=timezone.utc))
            p.goto(page.url.split("#")[0]+"#reports",wait_until="domcontentloaded",timeout=90000)
            p.locator("#primary-nav [data-view='reports']").wait_for(state="visible",timeout=60000)
            need(p.locator(".gs01-loot-row").count()==0,"no historical replay")
            capture(p,path=str(OUT/("GS01-"+variant+"-before.png")),animations="disabled")
            p.clock.set_fixed_time(datetime.fromtimestamp(fixture["due"]/1000,tz=timezone.utc))
            p.locator(".gs01-loot-row").first.wait_for(state="visible",timeout=18000)
            p.wait_for_timeout(450)
            capture(p,path=str(OUT/("GS01-"+variant+"-reveal.png")),animations="allow")
            rows=p.locator(".gs01-loot-row").evaluate_all("""els=>els.map(el=>({sourceId:el.dataset.sourceId,itemId:el.dataset.itemId,qty:Number(el.dataset.qty),quality:el.dataset.quality,bound:el.dataset.bound==='true',embedded:el.querySelector('img').src.startsWith('data:image/')}))""")
            record["rows"]=rows
            record["layout"]=gs01_visual_bounds(p)
            need(record["layout"]["clear"] and record["layout"]["ready"],"GS01 desktop dock clearance and decoded icon")
            expected=[{k:i[k] for k in ("sourceId","itemId","qty","quality","bound")} for i in fixture["receipt"]["items"]]
            got=[{k:i[k] for k in ("sourceId","itemId","qty","quality","bound")} for i in rows]
            need(got==expected and all(i["embedded"] for i in rows),"actual delivered rows match receipt")
            p.wait_for_function("""id=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1'))?.d08Runtime?.g01Loot?.receipts?.[id]?.status==='DELIVERED'""",arg=fixture["receipt"]["battleId"],timeout=15000)
            after=p.evaluate("JSON.parse(localStorage.getItem('dacky-mobile-save-v1'))")
            record["actual"]=after["d08Runtime"]["g01Loot"]["receipts"][fixture["receipt"]["battleId"]]
            need(record["actual"]["items"]==fixture["receipt"]["items"],"runtime settlement matches prepared engine result")
            p.locator(".gs01-loot-row").first.wait_for(state="detached",timeout=7000)
            record["status"]="PASS"
        except Exception as exc:
            record["blocker"]=str(exc)
            capture(p,path=str(OUT/("GS01-"+variant+"-failure.png")),animations="disabled")
        finally:
            ctx.close()
            v=Path(video.path())
            if v.exists():
                dst=OUT/("GS01-"+variant+".webm");shutil.move(str(v),str(dst))
                record["webm"]={"bytes":dst.stat().st_size,"sha256":digest(dst)}
                ff=shutil.which("ffmpeg")
                if not ff:
                    try:
                        import imageio_ffmpeg
                        ff=imageio_ffmpeg.get_ffmpeg_exe()
                    except ImportError:pass
                if ff:
                    for suffix,args in [("mp4",["-c:v","libx264","-pix_fmt","yuv420p","-movflags","+faststart"]),("gif",["-vf","fps=20,scale=960:-1:flags=lanczos","-loop","0"])]:
                        dest=OUT/("GS01-"+variant+"."+suffix)
                        cp=subprocess.run([ff,"-y","-i",str(dst),*args,str(dest)],capture_output=True)
                        if cp.returncode==0 and dest.exists():record[suffix]={"bytes":dest.stat().st_size,"sha256":digest(dest)}


def city_management_resume(page,result,visual_only=False):
    """Only remaining 05.05 positive 4557 settlement; retain CI295/296/299/300."""
    from datetime import datetime, timezone
    report={"status":"FAIL","checks":[],"transactions":[],"retained":{"CI295":50280625537,"CI296":50304254949,"CI299":50314386510,"CI300":50316258723},"retainedChecks":{"CI299":37,"CI300":10}}
    result["cityManagement"]=report
    now=1797400000000
    def check(ok,label):
        need(ok,label)
        report["checks"].append(label)
    fixture=json.loads(subprocess.check_output(["node","--input-type=module","-e","""import assert from 'node:assert/strict';
import {createNewGame,migrateSave,doAction,heroCombatDetails,quoteSourceSpell} from './src/engine.js';
import {ITEMS,WORLD_NODES} from './src/catalog.js';
import {g02Conservation} from './src/g02-factions.js';
import {reservedQuestItemCount} from './src/gameplay-p15.js';
const t=1797400000000,H=3600000,origin='node-001',target='node-110';
const find=id=>ITEMS.find(i=>i.type==='vật phẩm'&&String(i.mobileSourceId)===String(id)&&i.fieldProvenance?.mobileSourceId?.sourceTable==='vat-pham');
const item=find(4557).id,pouch=find(4912).id;
let s=createNewGame('QA Giam Binh',t);Object.assign(s.levels,{citadel:8,government:5,embassy:1,market:5});
s.world.storyStage=21;
s.gameplay.strategic.effects.push({spellId:4551,kind:'buff',key:'production',value:.05,expiresAt:t/1000+4*3600});
let h=s.heroes[0];h.level=75;h.highestLevel=75;h.assigned=false;h.sourceSquad={};
s.world.captures.push(origin);
s.cities.push({id:origin,nodeId:origin,name:WORLD_NODES.find(n=>n.id===origin).name,level:5,population:100,morale:82,taxRate:20,laborRate:100,resources:{food:1000,timber:1000,stone:1000,iron:1000,gold:1000,jade:0},buildings:{government:1,farm:2,storehouse:2},isCapital:false});
s.d08Runtime.g03.heroStation[h.id]=origin;s=migrateSave(s,t);
h=s.heroes[0];const c=heroCombatDetails(h,s).commander;h.combatMana=c.maxMana;h.combatVitality=c.maxVitality;h.combatUpdatedAt=t;
for(let n=0;n<reservedQuestItemCount(s,item)+2;n++)s.items.push(item);
s.items.push(pouch);
const total=a=>Object.values(a||{}).reduce((n,v)=>n+v,0);
const units=x=>{const a={};for(const c of Object.values(x.world.g02.cities))for(const [k,v] of Object.entries(c.army))a[k]=(a[k]||0)+v;return Object.fromEntries(Object.entries(a).sort(([a],[b])=>a.localeCompare(b)))};
const cityTotals=x=>Object.fromEntries(Object.entries(x.world.g02.cities).map(([id,c])=>[id,{total:total(c.army),cap:c.cap,faction:c.faction}]));
const original=s.world.g02.cities[target],beforeArmy={...original.army},before=g02Conservation(s),beforeUnits=units(s),beforeTotals=cityTotals(s);
assert(before.balanced,'original G02 ledger not conserved');
const originalQuote=quoteSourceSpell(s,4557,h.id,target,t);
assert.equal(originalQuote.reason,'Không đủ quân dự bị để giảm 1%','CI300 rejected-state baseline');
const donors=Object.values(s.world.g02.cities).filter(x=>x.id!==target&&!s.world.captures.includes(x.id)&&x.faction===original.faction);
// Explicit isolated pre-launch roster exchange, not an earned capture/transfer or game feature.
// Exchange equal existing troop counts within one NPC faction; no new troops, no cap changes.
// Prefer existing target unit with a sufficient same-faction supply.
const type=Object.keys(original.army).sort((a,b)=>original.army[b]-original.army[a]).find(k=>original.army[k]<100&&total(original.army)>=100&&original.army[k]+donors.reduce((n,d)=>n+(d.army[k]||0),0)>=100);
assert(type,'no conserved same-faction unit exchange can prepare positive loss');
let missing=100-original.army[type];const exchanges=[];
function take(a,k,n){assert(n>0&&a[k]>=n);a[k]-=n;if(!a[k])delete a[k]}
function add(a,k,n){a[k]=(a[k]||0)+n}
for(const donor of donors){
 const n=Math.min(missing,donor.army[type]||0);if(!n)continue;
 take(donor.army,type,n);add(original.army,type,n);
 let remain=n;const returned={};
 for(const k of Object.keys(original.army).filter(k=>k!==type)){
  const q=Math.min(remain,original.army[k]);if(!q)continue;
  take(original.army,k,q);add(donor.army,k,q);returned[k]=q;remain-=q;if(!remain)break
 }
 assert.equal(remain,0);exchanges.push({donor:donor.id,unit:type,count:n,returned});missing-=n;if(!missing)break
}
assert.equal(missing,0);assert.equal(original.army[type],100);
assert.deepEqual(units(s),beforeUnits);assert.deepEqual(cityTotals(s),beforeTotals);assert.deepEqual(g02Conservation(s),before);
s=migrateSave(s,t);
assert.deepEqual(units(s),beforeUnits);assert.deepEqual(cityTotals(s),beforeTotals);assert.deepEqual(g02Conservation(s),before);
const q=quoteSourceSpell(s,4557,h.id,target,t);assert(q.ready,q.reason);assert.equal(q.distance,6);assert.deepEqual(q.loss,{[type]:1});
const after=doAction(s,{type:'strategicCast',spellId:4557,heroId:h.id,nodeId:target},t);
const expectedUnits={...beforeUnits,[type]:beforeUnits[type]-1},expectedConservation={...before,stationed:before.stationed-1,dead:before.dead+1};
assert.deepEqual(units(after),expectedUnits);assert.deepEqual(g02Conservation(after),expectedConservation);
const expectedArmy={...s.world.g02.cities[target].army,[type]:99};
assert.deepEqual(after.world.g02.cities[target].army,expectedArmy);
for(const [id,city] of Object.entries(s.world.g02.cities))if(id!==target)assert.deepEqual(after.world.g02.cities[id],city);
assert.deepEqual(after.world.g02.cities[target].wounded,s.world.g02.cities[target].wounded);
assert.deepEqual(after.world.g02.orders,s.world.g02.orders);
assert.deepEqual(after.gameplay.strategic.effects,s.gameplay.strategic.effects);
const expectedItems=[...s.items];expectedItems.splice(expectedItems.indexOf(item),1);assert.deepEqual(after.items,expectedItems);assert.deepEqual(after.resources,s.resources);
assert.equal(after.heroes[0].combatMana,q.mana-125);assert.equal(after.gameplay.itemCooldowns['4557'],t+2*H);
assert.throws(()=>doAction(after,{type:'strategicCast',spellId:4557,heroId:h.id,nodeId:target},t),/Hồi chiêu/);
const restored=migrateSave(JSON.parse(JSON.stringify(after)),t);assert.deepEqual(restored.world.g02,after.world.g02);assert.deepEqual(restored.gameplay.strategic,after.gameplay.strategic);assert.deepEqual(restored.items,after.items);assert.equal(restored.version,4);
console.log(JSON.stringify({save:s,hero:h.id,item,pouch,target,origin,type,beforeArmy,preparedArmy:s.world.g02.cities[target].army,exchanges,conservationBefore:before,conservationAfter:expectedConservation,loss:q.loss,expectedArmy,expectedG02:after.world.g02,expectedStrategic:after.gameplay.strategic,expectedItems,expectedMana:q.mana-125,cooldown:t+2*H,caster:{level:h.level,dao:q.dao,mana:q.mana,distance:q.distance}}));"""],text=True))
    report["fixture"]={k:v for k,v in fixture.items() if k not in ("save","expectedG02","expectedStrategic","expectedItems")}
    check(fixture["conservationBefore"]["balanced"] and fixture["conservationAfter"]["balanced"],"05.05 prepared per-unit/per-city conserved roster and engine loss")
    def saved(p):return p.evaluate("JSON.parse(localStorage.getItem('dacky-mobile-save-v1'))")
    def wait_save(p,pred):
        for _ in range(120):
            s=saved(p)
            if s and pred(s):return s
            p.wait_for_timeout(100)
        raise AssertionError("expected saved transaction not observed")
    ctx=page.context.browser.new_context(viewport={"width":1280,"height":720},service_workers="block",offline=True)
    ctx.add_init_script("if(!localStorage.getItem('dacky-mobile-save-v1'))localStorage.setItem('dacky-mobile-save-v1',"+json.dumps(json.dumps(fixture["save"],ensure_ascii=False))+");")
    p=ctx.new_page()
    p.on("pageerror",lambda e:result["errors"].append(str(e)))
    p.on("console",lambda m:result["errors"].append(m.text[:500]) if m.type=="error" else None)
    ctx.on("request",lambda req:result["networkAttempts"].append({"url":safe_url(req.url)}) if urlsplit(req.url).scheme in ("http","https","ws","wss","ftp") else result["localDependencies"].append({"url":safe_url(req.url)}) if urlsplit(req.url).scheme=="file" and req.url.split("#")[0]!=page.url.split("#")[0] else None)
    ctx.on("requestfailed",lambda req:result["failedRequests"].append({"url":safe_url(req.url),"failure":req.failure}))
    try:
        p.clock.set_fixed_time(datetime.fromtimestamp(now/1000,tz=timezone.utc))
        p.goto(page.url.split("#")[0]+"#city",wait_until="domcontentloaded",timeout=90000)
        p.locator('.city174-stage').wait_for(timeout=60000)
        p.wait_for_timeout(1800)
        # Capture previously accepted screens without replaying their transactions.
        # The initial page is the untouched empty-save startup context.
        if page.locator('.game-login-card').is_visible():
            capture(page,path=str(OUT/'00-visual-startup.png'),animations='disabled')
        for zone,filename in (("inner","02-visual-inner-I.png"),("inner2","03-visual-inner-II.png"),("outer","04-visual-outer.png")):
            tab=p.locator('.art06-zone-tabs [data-zone="'+zone+'"]')
            if tab.get_attribute("aria-pressed")!="true":tab.click()
            p.locator('.city174-stage').wait_for(state='visible',timeout=15000)
            if visual_only:p.mouse.move(5,5)
            capture(p,path=str(OUT/filename),animations='disabled')
        p.locator('.art06-zone-tabs [data-zone="inner"]').click()
        if visual_only:p.mouse.move(5,5)
        capture(p,path=str(OUT/'01-visual-shared-hud.png'),animations='disabled')
        report["earlierVisualCapture"]="Read-only prepared-save navigation; no prior transaction replay; startup is unseeded"
        # CI301 baseline logic retained. Capture the new presentation from the same real isolated save.
        d=p.locator('.city-management-drawer')
        if d.get_attribute('open') is None:d.locator('summary').first.click()
        for key in ("policy","satellites","governor","production","queue","guide"):
            p.locator('#native-city-tab-'+key).click()
            panel=p.locator('#native-city-page-'+key)
            panel.wait_for(state='visible',timeout=15000)
            if visual_only:p.mouse.move(5,5)
            capture(p,path=str(OUT/("05-ux-"+key+".png")),animations='disabled')
            if visual_only and key=="production":
                fact=panel.locator('.gvs-economy-fact').first
                if fact.count() and fact.is_visible():
                    fact.hover()
                    tip=p.locator('#native-tooltip:not([hidden])')
                    if tip.is_visible():
                        report["productionTooltip"]=tip.inner_text()
                        capture(p,path=str(OUT/'05-ux-production-tooltip.png'),animations='disabled')
                    p.mouse.move(5,5)
            if key=="policy":
                check(panel.locator('.c05-policy-card').count()==11,"05 UX all 11 governance cards")
                check(panel.locator('.c05-policy-card').last.evaluate("el=>{const b=el.getBoundingClientRect(),a=el.closest('.city-drawer-content').getBoundingClientRect();return b.bottom<=a.bottom+1&&b.top>=a.top}"),"05 UX both policy groups in viewport")
            if key=="satellites":
                detail=panel.locator('.satellite-economy').first
                if detail.count():
                    detail.locator(':scope > summary').click()
                    detail.locator('.c05-local-building').first.scroll_into_view_if_needed()
                    capture(p,path=str(OUT/'05-ux-satellite-buildings.png'),animations='disabled')
        p.locator('#primary-nav [data-view="world"]').click()
        p.locator('[data-action="mapManageSociety"]').first.click()
        p.locator('.c05-society').wait_for(state='visible',timeout=15000)
        capture(p,path=str(OUT/'05-ux-diplomacy.png'),animations='disabled')
        if visual_only:
            # One genuine existing city-guide claim, only if the prepared fixture
            # exposes a ready claim. No fabricated grant or new player-06 acceptance.
            p.locator('#primary-nav [data-view="city"]').click()
            drawer=p.locator('.city-management-drawer')
            if drawer.get_attribute('open') is not None:
                p.locator('#native-city-tab-guide').click()
                guide=p.locator('#native-city-page-guide [data-g00-action="claimD07Task"]:not([disabled])').first
            else:
                guide=p.locator('.city-r1-quest [data-g00-action="claimD07Task"]:not([disabled])').first
            report["D07Visual"]={"status":"OPEN","reason":"ready guide claim not visible"}
            if guide.count() and guide.is_visible():
                old=saved(p); oldkeys=set(old.get("d08Runtime",{}).get("questClaims",{}))
                guide.click(trial=True,timeout=5000)
                guide.click(timeout=5000)
                toast=p.locator('.gvs-reward-toast[data-studio-reward="milestone"]')
                try:
                    toast.wait_for(state='visible',timeout=5000)
                    report["D07Visual"]["flightKeys"]=p.locator('.gvs-resource-flight').evaluate_all("els=>els.map(e=>e.dataset.resourceKey)")
                    capture(p,path=str(OUT/'05-ux-d07-reward.png'),animations='allow')
                    after=wait_save(p,lambda s:bool(set(s.get("d08Runtime",{}).get("questClaims",{}))-oldkeys))
                    keys=sorted(set(after.get("d08Runtime",{}).get("questClaims",{}))-oldkeys)
                    report["D07Visual"].update({"status":"OBSERVED","claimKeys":keys,"resourcesBefore":old.get("resources"),"resourcesAfter":after.get("resources"),"receipt":{k:after["d08Runtime"]["questClaims"][k] for k in keys}})
                    report["D07Visual"].pop("reason",None)
                except Exception as exc:
                    report["D07Visual"]["reason"]=str(exc)
            report["status"]="PASS"
            report["captureOnly"]="00–05 actual desktop navigation and optional real guide-claim visual; no gameplay acceptance reopened"
            return
        from visual_audit_studio import scan_diplomacy
        report["diplomacyVisualAudit"]=scan_diplomacy(p)
        check(bool(report["diplomacyVisualAudit"]),"C05 existing Visual Audit Studio geometry captured")
        report["sharedStudioHud"]=p.evaluate("""()=>({resources:document.querySelectorAll('#resource-strip .resource-pill').length,nav:document.querySelectorAll('#primary-nav [data-view]').length,raster:getComputedStyle(document.querySelector('#resource-strip .resource-pill')).backgroundImage.includes('data:image/png')})""")
        check(report["sharedStudioHud"]=={"resources":6,"nav":13,"raster":True},"Shared Studio HUD six resources and thirteen canonical destinations")
        art=p.locator('.c05-court')
        check(art.evaluate("""el=>{const bg=e=>getComputedStyle(e).backgroundImage;return bg(el.querySelector('.c05-court-primary .button')).includes('data:image/png')&&bg(el.querySelector('.c05-studio-track')).includes('data:image/png')&&getComputedStyle(el.querySelector('.c05-diplomacy'),'::after').backgroundImage.includes('data:image/png')}"""),"C05 actual offline Studio raster consumers")
        report["diplomacyControls"]=art.evaluate("""el=>[...el.querySelectorAll('button[data-action="guild"],button[data-action="guildDonate"],button[data-action="diplomacy"],button[data-action="view-market"],button[data-action="view-quests"]')].map(e=>{const b=e.getBoundingClientRect(),a=e.closest('.map02-management-body').getBoundingClientRect();return {action:e.dataset.action,disabled:e.disabled,inside:b.top>=a.top-1&&b.bottom<=a.bottom+1&&b.left>=a.left-1&&b.right<=a.right+1}})""")
        check(len(report["diplomacyControls"])==5 and all(x["inside"] for x in report["diplomacyControls"]),"C05 five diplomacy commands inside viewport")
        p.locator('.map02-management [data-action="mapManageMagic"]').click()
        p.locator('.c05-magic').wait_for(state='visible',timeout=15000)
        check(p.locator('[data-c05-spell]').count()==19,"05 UX all spell tiles from live registry")
        p.locator('[data-c05-spell="4567"]').click()
        check(p.locator('#spell-id').input_value()=="4567" and p.locator('[data-action="strategicCast"]').is_disabled(),"05 UX held tile selection uses real quote")
        capture(p,path=str(OUT/'05-ux-spell-held.png'),animations='disabled')
        p.locator('[data-c05-spell="4557"]').click()
        check(p.locator('#spell-id').input_value()=="4557","05 UX tile uses canonical spell control")
        p.locator('#primary-nav [data-view="world"]').click()
        p.locator('[data-action="mapManageSociety"]').first.click()
        p.locator('.map02-management [data-action="mapManageMagic"]').click()
        p.locator('#spell-id').wait_for(state='visible',timeout=15000)
        p.locator('#spell-id').select_option("4557")
        p.locator('#spell-hero').select_option(fixture["hero"])
        p.locator('#spell-target').select_option(fixture["target"])
        b=p.locator('[data-action="strategicCast"]')
        check(b.is_enabled(),"05.05 4557 real UI ready")
        check(p.locator('[data-c05-spell]').last.evaluate("el=>{const r=el.getBoundingClientRect(),b=el.closest('.map02-management-body').getBoundingClientRect();return r.bottom<=b.bottom+1&&r.top>=b.top}"),"05 UX last spell tile inside viewport")
        check(b.evaluate("el=>{const r=el.getBoundingClientRect(),b=el.closest('.map02-management-body').getBoundingClientRect();return r.bottom<=b.bottom+1&&r.top>=b.top}"),"05 UX cast control inside viewport")
        capture(p,path=str(OUT/'05.05-4557-quote.png'),animations='disabled')
        report["retainedSettlement"]="CI302 exact 4557 transaction and Save v4 reload PASS; no repeat"
        p.locator('.map02-management [data-action="mapManageSociety"]').click()
        p.locator('.c05-court').wait_for(state='visible')
        relation=p.locator('.c05-court [data-action="guild"]')
        if relation.is_enabled():
            before=p.evaluate("JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).world.guildLevel||0")
            relation.click()
            p.wait_for_function("n=>(JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).world.guildLevel||0)>n",arg=before,timeout=15000)
            cue=p.locator('.c05-court-rating[data-studio-receipt="guild"]')
            cue.wait_for(state='visible',timeout=10000)
            report["diplomacyReceipt"]={"before":before,"after":p.evaluate("JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).world.guildLevel"),"cue":"real guild settlement","effects":p.evaluate("JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).settings")}
            # Capture real authored particles during the existing GVS timeline, never synthesize a cue.
            burst=cue.locator('.gvs-city-burst')
            burst.wait_for(state='attached',timeout=1500)
            report["diplomacyReceipt"]["particles"]=burst.evaluate("el=>({sparks:el.querySelectorAll('.gvs-spark').length,smoke:el.querySelectorAll('.gvs-smoke').length,tone:el.dataset.tone,embedded:[...el.querySelectorAll('img')].every(i=>i.src.startsWith('data:image/'))})")
            check(report["diplomacyReceipt"]["particles"]=={"sparks":8,"smoke":2,"tone":"jade","embedded":True},"C05 real guild receipt GVS particle consumer")
            report["diplomacyReceipt"]["hudDeltas"]=p.evaluate("""()=>Object.fromEntries([...document.querySelectorAll('#resource-strip [data-studio-delta]')].map(e=>[e.dataset.resourceKey,Number(e.dataset.studioDelta)]))""")
            check(report["diplomacyReceipt"]["hudDeltas"].get("gold")==-200 and report["diplomacyReceipt"]["hudDeltas"].get("timber")==-90,"Shared HUD receipt follows actual guild debit")
            capture(p,path=str(OUT/'05-ux-diplomacy-receipt.png'),animations='allow')
            # Observe actual animation progression, not a synthesized replay.
            motion=[]
            for idx in range(3):
                motion.append(p.evaluate("""()=>{const b=document.querySelector('.c05-court-rating .gvs-city-burst');return {t:performance.now(),active:!!b,transform:b?getComputedStyle(b.querySelector('.gvs-city-ring')).transform:null}}"""))
                capture(p,path=str(OUT/("05-motion-"+str(idx)+".png")),animations='allow')
                p.wait_for_timeout(120)
            report["diplomacyReceipt"]["motionSamples"]=motion
        else:
            report["diplomacyReceipt"]={"status":"not available in current fixture"}
    except Exception:
        try:capture(p,path=str(OUT/'05.05-4557-failure.png'),animations='disabled')
        except Exception:pass
        raise
    finally:ctx.close()
    check(not result["errors"] and not result["networkAttempts"] and not result["localDependencies"] and not result["failedRequests"],"clean offline runtime")
    report["spellStatus"]="PASS"
    report["status"]="PASS"


def outer_remaining_resume(page,result):
    """04.04–04.06 only: retain CI257 paid builds, CI277 hit/labor and CI293 identity evidence."""
    from datetime import datetime, timezone
    report={"status":"FAIL","checks":[],"boundaries":[],"transactions":[],"retained":{"CI257":49771809719,"CI277":49975924234,"CI293":50254599840}}
    result["outerRemaining"]=report
    now=1797400000000
    ids=["farm","lumber","quarry","grove","mine","foundryfield"]
    keys=["food","timber","stone","iron","gold","jade"]
    def check(ok,label):
        need(ok,label)
        report["checks"].append(label)
    def node(code,data=None):
        return json.loads(subprocess.check_output(["node","--input-type=module","-e",code],input=json.dumps(data),text=True))
    fixtures=node("""import {createNewGame,migrateSave,storageCapacity} from './src/engine.js';
import {BUILDINGS} from './src/catalog.js';
const t=1797400000000,ids=['farm','lumber','quarry','grove','mine','foundryfield'];
function prepared(target=null){let s=createNewGame('QA Outer remaining',t);for(const b of BUILDINGS)s.levels[b.id]=b.maxLevel;s.levels.citadel=30;if(target)s.levels[target]=['grove','mine','foundryfield'].includes(target)?1:0;s=migrateSave(s,t);for(const k of Object.keys(s.resources))s.resources[k]=storageCapacity(s,k);return s}
let low=prepared();low.levels.citadel=29;low=migrateSave(low,t);
let offline=prepared();for(const k of Object.keys(offline.resources))offline.resources[k]=k==='timber'?storageCapacity(offline,k)-1:Math.min(100,storageCapacity(offline,k));
console.log(JSON.stringify({low,max:prepared(),profiles:Object.fromEntries(ids.map(id=>[id,prepared(id)])),offline}));""")
    def saved(p):
        return p.evaluate("JSON.parse(localStorage.getItem('dacky-mobile-save-v1'))")
    def fixed(p,t):
        p.clock.set_fixed_time(datetime.fromtimestamp(t/1000,tz=timezone.utc))
    def wait_save(p,pred):
        for _ in range(120):
            s=saved(p)
            if s and pred(s):return s
            p.wait_for_timeout(100)
        raise AssertionError("expected persisted state missing")
    def open_fixture(s,t=now):
        ctx=page.context.browser.new_context(viewport={"width":1280,"height":720},service_workers="block",offline=True)
        ctx.add_init_script("if(!localStorage.getItem('dacky-mobile-save-v1'))localStorage.setItem('dacky-mobile-save-v1',"+json.dumps(json.dumps(s,ensure_ascii=False))+");")
        p=ctx.new_page()
        p.on("pageerror",lambda e:result["errors"].append(str(e)))
        p.on("console",lambda m:result["errors"].append(m.text[:500]) if m.type=="error" else None)
        ctx.on("request",lambda req:result["networkAttempts"].append({"url":safe_url(req.url)}) if urlsplit(req.url).scheme in ("http","https","ws","wss","ftp") else result["localDependencies"].append({"url":safe_url(req.url)}) if urlsplit(req.url).scheme=="file" and req.url.split("#")[0]!=page.url.split("#")[0] else None)
        ctx.on("requestfailed",lambda req:result["failedRequests"].append({"url":safe_url(req.url),"failure":req.failure}))
        fixed(p,t)
        p.goto(page.url.split("#")[0]+"#city",wait_until="domcontentloaded",timeout=90000)
        p.locator('.city174-stage').wait_for(timeout=60000)
        p.wait_for_timeout(1800)
        return ctx,p
    def outer(p):
        p.locator('[data-zone="outer"]').click()
        toggle=p.locator('.city-queue-toggle[data-hud-key="cityQueue"]')
        if toggle.get_attribute("aria-pressed")=="true":toggle.click()
    def select(p,site):
        close=p.locator('.art10-plot-inspector:visible [data-action="cityClose"]')
        if close.count():close.click()
        p.locator('.city-extra-plot[data-plot="'+site+'"]').click(timeout=10000)
        panel=p.locator('.art10-plot-inspector:visible')
        panel.wait_for(timeout=15000)
        return panel
    def boundary(p,lv):
        outer(p)
        rows=p.locator('.city-extra-plot').evaluate_all("els=>els.map(e=>({id:e.dataset.plot,open:e.dataset.unlocked==='true'}))")
        expected={**{"b-"+id:True for id in ids},**{"o"+str(i):i<=lv+1 for i in range(1,32)}}
        check(len(rows)==37 and {x["id"]:x["open"] for x in rows}==expected,"04.04 exact 37 plot IDs and unlocks citadel "+str(lv))
        report["boundaries"].append({"citadel":lv,"opened":sum(x["open"] for x in rows)})
        if lv<30:
            panel=select(p,"o"+str(lv+2))
            check(panel.locator('[data-action="upgradePlot"]').count()==0 and "Nâng cấp Tử Vi Thành" in panel.inner_text(),"04.04 locked lot denies build at "+str(lv))
        capture(p,path=str(OUT/("04.04-citadel-"+str(lv)+".png")),animations="disabled")
    fixed(page,now)
    page.locator('#new-city-name').fill("QA Outer fresh")
    page.locator('form[data-form="new-game"] button').click()
    page.locator('.city174-stage').wait_for(timeout=60000)
    page.wait_for_timeout(1800)
    check(saved(page)["levels"]["citadel"]==2,"04.04 actual fresh citadel level 2")
    boundary(page,2)
    for lv,s in [(29,fixtures["low"]),(30,fixtures["max"])]:
        ctx,p=open_fixture(s)
        try:boundary(p,lv)
        finally:ctx.close()
    quote_code="""import {readFileSync} from 'node:fs';import {quoteCityPlot} from './src/engine.js';const {s,site,id}=JSON.parse(readFileSync(0,'utf8'));console.log(JSON.stringify(quoteCityPlot(s,site,id)));"""
    for id in ids:
        ctx,p=open_fixture(fixtures["profiles"][id])
        try:
            outer(p)
            site="b-"+id
            first=1 if id in ("farm","lumber","quarry") else 2
            for lv in range(first,3):
                before=saved(p)
                quote=node(quote_code,{"s":before,"site":site,"id":id})
                panel=select(p,site)
                action=panel.locator('[data-action="upgradePlot"][data-building="'+id+'"]')
                check(quote and not quote["locked"] and quote["level"]==lv and action.is_enabled(),"04.05 available exact quote "+id+" "+str(lv))
                action.click()
                paid=wait_save(p,lambda s:bool(s["queues"].get("construction")))
                job=paid["queues"]["construction"]
                check(job["buildingId"]==id and job["level"]==lv and job["cost"]==quote["cost"] and all(abs(before["resources"][k]-paid["resources"][k]-v)<.001 for k,v in job["cost"].items()),"04.05 real debit "+id+" "+str(lv))
                check(job["finishAt"]-job["startAt"]==quote["seconds"]*1000,"04.05 exact duration "+id+" "+str(lv))
                fixed(p,job["finishAt"])
                done=wait_save(p,lambda s:not s["queues"].get("construction") and s["levels"][id]==lv)
                check(done["version"]==4 and done["items"]==paid["items"] and done["cityPrimarySites"][id]==site,"04.05 natural completion "+id+" "+str(lv))
                report["transactions"].append({"id":id,"level":lv,"cost":job["cost"],"durationMs":job["finishAt"]-job["startAt"]})
            panel=select(p,site)
            check(panel.locator('progress[aria-label="Cấp công trình"]').get_attribute("value")=="2","04.05 displayed built level "+id)
            capture(p,path=str(OUT/("04.05-"+id+"-level2.png")),animations="disabled")
            panel.locator('.art11-plot-actions summary').click()
            demolish=panel.locator('[data-action="demolishPlot"]')
            before=saved(p)
            check(demolish.is_enabled(),"04.05 demolition available "+id)
            p.once("dialog",lambda d:d.accept())
            demolish.click()
            after=wait_save(p,lambda s:s["levels"][id]==0)
            check(after["resources"]==before["resources"] and after["items"]==before["items"] and after["queues"]==before["queues"] and all(after["levels"][k]==v for k,v in before["levels"].items() if k!=id) and id not in after["cityPrimarySites"],"04.05 demolition no refund and other property intact "+id)
            check(p.locator('.city-extra-plot[data-plot="'+site+'"]').get_attribute("data-building-state")=="foundation","04.05 empty foundation "+id)
            capture(p,path=str(OUT/("04.05-"+id+"-demolished.png")),animations="disabled")
        except Exception:
            try:capture(p,path=str(OUT/("04.05-"+id+"-failure.png")),animations="disabled")
            except Exception:pass
            raise
        finally:ctx.close()
    # Exact engine oracle for the prepared offline save, no mutation in the browser.
    offline=fixtures["offline"]
    later=now+9*3600000
    oracle=node("""import {readFileSync} from 'node:fs';import {advance,storageCapacity,capitalEconomyFlow} from './src/engine.js';const {s,t}=JSON.parse(readFileSync(0,'utf8'));const a=advance(s,t);console.log(JSON.stringify({elapsed:a.elapsedSeconds,capped:a.offlineCapped,resources:a.state.resources,flow:capitalEconomyFlow(a.state),caps:Object.fromEntries(Object.keys(s.resources).map(k=>[k,storageCapacity(a.state,k)]))}));""",{"s":offline,"t":later})
    check(oracle["elapsed"]==28800 and oracle["capped"],"04.06 9h offline capped at 8h by engine")
    ctx,p=open_fixture(offline,later)
    try:
        after=wait_save(p,lambda s:s["lastTickAt"]==later)
        check(all(abs(after["resources"][k]-oracle["resources"][k])<.001 for k in keys),"04.06 actual offline stock equals exact engine settlement")
        check(after["resources"]["timber"]==oracle["caps"]["timber"] and all(after["resources"][k]<=oracle["caps"][k]+.001 for k in keys),"04.06 storage cap and no overflow")
        check(after["levels"]==offline["levels"] and after["cityPlots"]==offline["cityPlots"] and after["version"]==4,"04.06 offline preserves profile property")
        p.reload(wait_until="domcontentloaded",timeout=90000)
        p.locator('.city174-stage').wait_for(timeout=60000)
        p.wait_for_timeout(1800)
        check(saved(p)["resources"]==after["resources"],"04.06 same-time reload cannot credit production twice")
        p.locator('.city-management-drawer summary').first.click()
        p.locator('#native-city-tab-production').click()
        panel=p.locator('#native-city-page-production .g04-economy')
        panel.wait_for(timeout=10000)
        for k in keys:
            row=panel.locator('[data-g04-resource="'+k+'"]')
            check(all(abs(float(row.locator('[data-g04-'+field+']').get_attribute('data-g04-'+field))-oracle["flow"][field][k])<1e-7 for field in ("gross","recurring","net")),"04.06 exact actual rate "+k)
        capture(p,path=str(OUT/'04.06-offline-production.png'),animations="disabled")
        report["offline"]={"elapsedSeconds":oracle["elapsed"],"stock":after["resources"],"caps":oracle["caps"],"flow":oracle["flow"]}
    except Exception:
        try:capture(p,path=str(OUT/'04.06-failure.png'),animations="disabled")
        except Exception:pass
        raise
    finally:ctx.close()
    check(not result["errors"] and not result["networkAttempts"] and not result["localDependencies"] and not result["failedRequests"],"clean offline runtime")
    report["status"]="PASS"


def practical_layout_resume(page,result):
    from datetime import datetime, timezone
    fixture=json.loads(Path('qa/player-00-01-evidence/practical-build-fixture.json').read_text())
    report={"status":"FAIL","checks":[],"paths":[],"geometry":[],"inherited":"CI52882121115 27 routes + two paid actions; CI52882569450 fixed footer PASS; R4.2 decision presentation only"}
    result['practicalLayout']=report
    for key in ('save','guideSave'):
        ctx=page.context.browser.new_context(viewport={"width":1280,"height":720},service_workers="block",offline=True)
        try:
            ctx.add_init_script("if(!localStorage.getItem('dacky-mobile-save-v1'))localStorage.setItem('dacky-mobile-save-v1',"+json.dumps(json.dumps(fixture[key],ensure_ascii=False))+");")
            p=ctx.new_page()
            p.on("pageerror",lambda e:result["errors"].append(str(e)))
            p.on("console",lambda msg:result["errors"].append(msg.text[:500]) if msg.type=="error" else None)
            ctx.on("request",lambda req:result["networkAttempts"].append({"url":safe_url(req.url)}) if urlsplit(req.url).scheme in ("http","https","ws","wss","ftp") else result["localDependencies"].append({"url":safe_url(req.url)}) if urlsplit(req.url).scheme=="file" and req.url.split("#")[0]!=page.url.split("#")[0] else None)
            p.clock.set_fixed_time(datetime.fromtimestamp(fixture['now']/1000,tz=timezone.utc))
            p.goto(page.url.split("#")[0]+"#city",wait_until="domcontentloaded",timeout=90000)
            p.locator('.city174-stage').wait_for(timeout=60000)
            def saved():
                return p.evaluate("JSON.parse(localStorage.getItem('dacky-mobile-save-v1'))")
            def unchanged(before):
                after=saved()
                need(before['resources']==after['resources'] and before['queues']==after['queues'],'navigation changed resources or queues')
            def shot(label):
                p.wait_for_timeout(150)
                m=p.locator('.art07-map').bounding_box();d=p.locator('.city174-dock').bounding_box()
                report['geometry'].append({"label":label,"map":m,"dock":d})
                capture(p,path=str(OUT/('practical-'+label+'.png')),animations='disabled')
                need(m and m['height']>=350 and d and d['height']<=112,'map/dock bounds '+label+' '+str((m,d)))
            def open_catalog():
                p.locator('.city174-map-tools [data-action="cityDirectory"]').click()
                p.locator('.art01-directory:visible').wait_for(timeout=15000)
            def confirm(id):
                return p.locator('.art01-inspector:visible [data-action="upgradePlot"][data-building="'+id+'"],.art01-inspector:visible [data-action="upgrade"][data-building="'+id+'"]')
            def first_fold(action,label):
                box=action.bounding_box()
                rail=p.locator('.city174-context-scroll').bounding_box()
                need(box and rail and box['y']>=rail['y']-1 and box['y']+box['height']<=rail['y']+rail['height']+1,'confirmation not visible '+label+' '+str((box,rail)))
            def decision(id,label):
                action=confirm(id)
                need(action.count()==1,'single confirmation '+label)
                first_fold(action,label)
                head=p.locator('.city-build-decision[data-decision-building="'+id+'"]')
                benefit=head.locator('[data-building-benefit="'+id+'"]')
                requirements=head.locator('[data-build-requirements]')
                detail=p.locator('.art01-inspector:visible .art01-building-detail')
                footer=p.locator('.city-confirm-footer[data-confirm-building="'+id+'"]')
                cost=footer.locator('.city-confirm-cost')
                def inside(element,container,description):
                    eb=element.bounding_box();rb=container.bounding_box()
                    need(eb and rb and eb['y']>=rb['y']-1 and eb['y']+eb['height']<=rb['y']+rb['height']+1,description+' '+label+' '+str((eb,rb)))
                inside(benefit,detail,'benefit first fold')
                inside(requirements,detail,'requirements first fold')
                inside(cost,p.locator('.city174-context-scroll'),'cost first fold')
                need(cost.locator('.r3-resource-chip').count()>0,'actual resource chips '+label)
                need(footer.locator('.city-confirm-summary').is_visible() and footer.locator('.city-confirm-queue').is_visible(),'duration/readiness/queue '+label)
                report['checks'].append('first-fold decision '+label)
                report.setdefault('decisions',[]).append({'id':id,'label':label,'benefit':benefit.inner_text(),'requirements':requirements.inner_text(),'cost':cost.inner_text(),'status':footer.locator('.city-confirm-summary').inner_text(),'queue':footer.locator('.city-confirm-queue').inner_text(),'enabled':action.is_enabled()})
            if key=='save':
                before=saved()
                for id in ('housing','lumber','citadel'):
                    open_catalog()
                    p.locator('.art01-directory-item[data-building="'+id+'"]').click()
                    action=confirm(id)
                    need(action.count()==1,'single confirmation '+id)
                    decision(id,id)
                    shot('decision-'+id)
                    unchanged(before)
                p.locator('.art01-inspector:visible [data-action="cityClose"]').click()
                p.locator('.art06-zone-tabs [data-zone="inner"]').click()
                p.locator('.city-extra-plot[data-plot="i1"]').click(timeout=15000)
                picker=p.locator('.city-plot-picker:visible')
                need(picker.is_visible(),'plot picker remains accessible')
                picker.locator('[data-building="housing"]').click()
                decision('housing','plot-first')
                shot('decision-plot-first')
                unchanged(before)
            else:
                guide=p.locator('.city174-dock [data-action="cityGuide"][data-g00-action="upgrade"]')
                guide.wait_for(timeout=20000)
                before=saved();guide.click()
                target=p.locator('.art01-inspector:visible [data-building-benefit="'+fixture['guideTarget']+'"]')
                target.wait_for(timeout=15000)
                action=confirm(fixture['guideTarget'])
                need(action.count()==1,'quest exact confirmation')
                unchanged(before)
                decision(fixture['guideTarget'],'quest')
                shot('quest-confirm')
        finally:
            ctx.close()
    report['status']='PASS'

def practical_building_resume(page,result):
    from datetime import datetime, timezone
    fixture=json.loads(Path('qa/player-00-01-evidence/practical-build-fixture.json').read_text())
    report={"checks":[],"fixture":"prepared legal construction, not earned progression"}
    result['practicalBuilding']=report
    ctx=page.context.browser.new_context(viewport={"width":1280,"height":720},service_workers="block",offline=True)
    try:
        ctx.add_init_script("if(!localStorage.getItem('dacky-mobile-save-v1'))localStorage.setItem('dacky-mobile-save-v1',"+json.dumps(json.dumps(fixture['save'],ensure_ascii=False))+");")
        p=ctx.new_page()
        p.on("pageerror",lambda e:result["errors"].append(str(e)))
        p.on("console",lambda msg:result["errors"].append(msg.text[:500]) if msg.type=="error" else None)
        ctx.on("request",lambda req:result["networkAttempts"].append({"url":safe_url(req.url)}) if urlsplit(req.url).scheme in ("http","https","ws","wss","ftp") else result["localDependencies"].append({"url":safe_url(req.url)}) if urlsplit(req.url).scheme=="file" and req.url.split("#")[0]!=page.url.split("#")[0] else None)
        p.clock.set_fixed_time(datetime.fromtimestamp(fixture['now']/1000,tz=timezone.utc))
        p.goto(page.url.split("#")[0]+"#city",wait_until="domcontentloaded",timeout=90000)
        p.locator('.city174-stage').wait_for(timeout=60000)
        p.locator('[data-zone="outer"]').click()
        toggle=p.locator('.city-queue-toggle[data-hud-key="cityQueue"]')
        need(toggle.get_attribute('aria-pressed')=='false','queue defaults collapsed')
        need(not p.locator('.city-queue-body').is_visible(),'queue does not cover lumber')
        lumber=p.locator('.city-extra-plot[data-plot="'+fixture['save']['cityPrimarySites']['lumber']+'"]')
        lumber.click(timeout=20000)
        panel=p.locator('.art10-plot-inspector:visible')
        benefit=panel.locator('[data-building-benefit="lumber"]')
        need(benefit.is_visible() and 'Toàn thành dự kiến' in benefit.inner_text(),'lumber benefit and actual click')
        capture(p,path=str(OUT/'practical-wood.png'),animations='disabled')
        report['checks'].append('actual wood click without manual queue collapse; current/next output')
        p.locator('[data-action="cityClose"]').click()
        p.locator('.art06-zone-tabs [data-zone="inner"]').click()
        p.locator('.city-extra-plot[data-plot="i1"]').click(timeout=20000)
        panel=p.locator('.art10-plot-inspector:visible')
        benefit=panel.locator('[data-building-benefit="housing"]')
        need(benefit.is_visible() and all(x in benefit.inner_text() for x in ['lao động','thuế','luyện quân','Sức chứa toàn thành']),'house first-fold purpose and capacity')
        benefit.scroll_into_view_if_needed()
        capture(p,path=str(OUT/'practical-housing.png'),animations='disabled')
        report['checks'].append('house benefit before build; visible exact city capacity delta')
        before=p.evaluate("JSON.parse(localStorage.getItem('dacky-mobile-save-v1'))")
        panel.locator('[data-action="upgradePlot"][data-building="housing"]').click()
        p.wait_for_function("()=>Object.values(JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).queues.extraConstruction||{}).some(q=>q.plotId==='i1'&&q.buildingId==='housing')||JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).queues.construction?.plotId==='i1'",timeout=20000)
        after=p.evaluate("JSON.parse(localStorage.getItem('dacky-mobile-save-v1'))")
        need(after['version']==4 and after['resources']['timber']<before['resources']['timber'],'paid actual housing order')
        capture(p,path=str(OUT/'practical-housing-paid.png'),animations='disabled')
        report['checks'].append('actual paid housing order; Save v4')
        report['status']='PASS'
    finally:
        ctx.close()
    # Separate fresh save: guide navigation must not debit or submit construction.
    ctx=page.context.browser.new_context(viewport={"width":1280,"height":720},service_workers="block",offline=True)
    try:
        ctx.add_init_script("if(!localStorage.getItem('dacky-mobile-save-v1'))localStorage.setItem('dacky-mobile-save-v1',"+json.dumps(json.dumps(fixture['guideSave'],ensure_ascii=False))+");")
        p=ctx.new_page()
        p.on("pageerror",lambda e:result["errors"].append(str(e)))
        ctx.on("request",lambda req:result["networkAttempts"].append({"url":safe_url(req.url)}) if urlsplit(req.url).scheme in ("http","https","ws","wss","ftp") else None)
        p.clock.set_fixed_time(datetime.fromtimestamp(fixture['now']/1000,tz=timezone.utc))
        p.goto(page.url.split("#")[0]+"#city",wait_until="domcontentloaded",timeout=90000)
        guide=p.locator('.city174-dock [data-action="cityGuide"][data-g00-action="upgrade"]')
        guide.wait_for(timeout=20000)
        before=p.evaluate("JSON.parse(localStorage.getItem('dacky-mobile-save-v1'))")
        guide.click()
        panel=p.locator('.art01-inspector:visible')
        panel.wait_for(timeout=20000)
        after=p.evaluate("JSON.parse(localStorage.getItem('dacky-mobile-save-v1'))")
        need(before['resources']==after['resources'] and before['queues']==after['queues'],'construction guide navigation is read-only')
        need(panel.locator('[data-building-benefit="'+fixture['guideTarget']+'"]').is_visible(),'exact guide building benefits')
        action=panel.locator('[data-action="upgradePlot"][data-building="'+fixture['guideTarget']+'"],[data-action="upgrade"][data-building="'+fixture['guideTarget']+'"]')
        need(action.count()==1 and 'Xác nhận' in action.inner_text(),'explicit paid confirmation')
        capture(p,path=str(OUT/'practical-guide.png'),animations='disabled')
        report['checks'].append('fresh guide opens exact building without debit or queue')
        report['status']='PASS'
    finally:
        ctx.close()

def outer_canonical_resume(page,result):
    """Resume only remaining 04.02/04.03 after CI292; use real existing HUD toggle."""
    from datetime import datetime, timezone
    fixture=json.loads((OUT/'04-outer-canonical-fixture.json').read_text())
    report={"status":"FAIL","checks":[],"retainedEvidence":{"run":50223029540,"head":"8d1ceb1e1f9961d6430b1b530bb6b91323045780","passed":9,"scope":"fresh four families, six profiles/base rates, initial property and farm route"},"fixture":"prepared six-profile Save v4 with real paid queue; not earned progression","fixtureProduction":fixture["production"]}
    result["outerCanonical"]=report
    fixed=datetime.fromtimestamp(fixture["now"]/1000,tz=timezone.utc)
    def check(ok,label):
        need(ok,label)
        report["checks"].append(label)
    def saved(p):
        return p.evaluate("JSON.parse(localStorage.getItem('dacky-mobile-save-v1'))")
    def select(p,id):
        p.locator('[data-zone="outer"]').click()
        p.locator('.city-extra-plot[data-plot="'+id+'"]').click(timeout=10000)
        panel=p.locator('.art10-plot-inspector:visible')
        panel.wait_for(timeout=15000)
        return panel
    def groups(panel):
        return panel.locator('[data-outer-resource]').evaluate_all("els=>els.map(e=>e.dataset.outerResource)")
    ctx=page.context.browser.new_context(viewport={"width":1280,"height":720},service_workers="block",offline=True)
    try:
        ctx.add_init_script("if(!localStorage.getItem('dacky-mobile-save-v1'))localStorage.setItem('dacky-mobile-save-v1',"+json.dumps(json.dumps(fixture["save"],ensure_ascii=False))+");")
        p=ctx.new_page()
        p.on("pageerror",lambda e:result["errors"].append(str(e)))
        p.on("console",lambda msg:result["errors"].append(msg.text[:500]) if msg.type=="error" else None)
        ctx.on("request",lambda req:result["networkAttempts"].append({"url":safe_url(req.url)}) if urlsplit(req.url).scheme in ("http","https","ws","wss","ftp") else result["localDependencies"].append({"url":safe_url(req.url)}) if urlsplit(req.url).scheme=="file" and req.url.split("#")[0]!=page.url.split("#")[0] else None)
        ctx.on("requestfailed",lambda req:result["failedRequests"].append({"url":safe_url(req.url),"failure":req.failure}))
        p.clock.set_fixed_time(fixed)
        p.goto(page.url.split("#")[0]+"#city",wait_until="domcontentloaded",timeout=90000)
        p.locator('.city174-stage').wait_for(timeout=60000)
        p.wait_for_timeout(1800)
        propertyKeys=("version","levels","cityPlots","cityPrimarySites","resources","items","queues","population")
        initial=saved(p)
        check(all(initial.get(k)==fixture["save"].get(k) for k in propertyKeys),"resume precondition: exact legacy property and paid queue")
        # Recreate the prior farm selection for continuity, not a repeated gate.
        select(p,initial["cityPrimarySites"]["farm"])
        toggle=p.locator('.city-queue-toggle[data-hud-key="cityQueue"]')
        body=p.locator('.city-queue-body')
        job=body.locator('.construction-job-identity[data-plot="'+initial["cityPrimarySites"]["grove"]+'"]')
        check(toggle.get_attribute("aria-pressed")=="true" and body.is_visible() and job.is_visible(),"04.03 existing queue expanded and paid grove job visible")
        lumber=p.locator('.city-extra-plot[data-plot="'+initial["cityPrimarySites"]["lumber"]+'"]')
        hit=lumber.evaluate("""el=>{const r=el.getBoundingClientRect(),h=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return {lotHit:!!h&&(el===h||el.contains(h)),queueHit:!!h?.closest('.city-queue-hud')};}""")
        report["beforeToggleHit"]=hit
        capture(p,path=str(OUT/'04.03-hud-expanded.png'),animations='disabled')
        toggle.click()
        body.wait_for(state="hidden",timeout=10000)
        check(toggle.get_attribute("aria-pressed")=="false" and saved(p)==initial,"04.03 user collapse hides queue without changing Save")
        for row in fixture["profiles"]:
            id=row["id"]
            if id=="farm":continue
            site=initial["cityPrimarySites"][id]
            panel=select(p,site)
            control=panel.locator('[data-action="upgradePlot"][data-building="'+id+'"]')
            level=panel.locator('progress[aria-label="Cấp công trình"]')
            check(control.count()==1 and not groups(panel) and level.count()==1 and level.get_attribute("value")==str(initial["levels"][id]),"04.03 original upgrade route and level "+id)
            if id=="lumber":
                capture(p,path=str(OUT/'04.03-lumber-after-collapse.png'),animations='disabled')
        panel=select(p,'o2')
        check(groups(panel)==["food","timber","stone","iron"],"04.02 four resource families with built primary variants")
        check(panel.locator('[data-action="upgradePlot"]').evaluate_all("els=>els.map(e=>e.dataset.building)")==["farm","grove","mine","foundryfield"],"04.02 existing unique profiles not offered twice")
        capture(p,path=str(OUT/'04.03-existing-properties.png'),animations='disabled')
        panel.locator('[data-outer-resource="iron"]').scroll_into_view_if_needed()
        capture(p,path=str(OUT/'04.02-existing-iron-family.png'),animations='disabled')
        toggle.click()
        body.wait_for(state="visible",timeout=10000)
        check(toggle.get_attribute("aria-pressed")=="true" and job.is_visible() and saved(p)==initial,"04.03 user reopens original paid queue without mutation")
        job.click()
        panel=p.locator('.art10-plot-inspector:visible')
        check(panel.locator('[data-action="upgradePlot"][data-building="grove"]').count()==1 and panel.locator('[data-queue-time="'+str(initial["queues"]["construction"]["finishAt"])+'"]').count()>=1,"04.03 queue identity opens original grove and timer")
        p.reload(wait_until="domcontentloaded",timeout=90000)
        p.locator('.city174-stage').wait_for(timeout=60000)
        p.wait_for_timeout(1800)
        after=saved(p)
        changed=[k for k in sorted(set(initial)|set(after)) if initial.get(k)!=after.get(k)]
        report["reload"]={"changedKeys":changed,"before":{k:initial.get(k) for k in propertyKeys},"after":{k:after.get(k) for k in propertyKeys}}
        check(not changed and after["version"]==4,"04.03 exact entire existing state after reload; changed="+",".join(changed))
        job.wait_for(state="visible",timeout=15000)
        job.click()
        panel=p.locator('.art10-plot-inspector:visible')
        check(panel.locator('[data-action="upgradePlot"][data-building="grove"]').count()==1 and panel.locator('[data-queue-time="'+str(initial["queues"]["construction"]["finishAt"])+'"]').count()>=1 and saved(p)==after,"04.03 original grove queue and timer after reload")
        capture(p,path=str(OUT/'04.03-legacy-queue-after-reload.png'),animations='disabled')
    except Exception:
        if 'p' in locals():
            try:capture(p,path=str(OUT/'04.03-resume-failure.png'),animations='disabled')
            except Exception:pass
        raise
    finally:
        ctx.close()
    check(not result["errors"] and not result["networkAttempts"] and not result["localDependencies"] and not result["failedRequests"],"clean offline runtime")
    report["status"]="PASS"

def inner_city_two_resume(page,result):
    """03.01–03.04 only; fresh level-2 account and isolated prepared level boundaries."""
    from datetime import datetime, timezone
    oracle=json.loads((OUT/'03-inner2-fixtures.json').read_text())
    report={"status":"FAIL","checks":[],"boundaries":[],"orders":[],"fixture":"fresh account at level 2; prepared citadel levels 3/29/30 for isolated reachability, no earned progression claim"}
    result["innerCityTwo"]=report
    resume=os.getenv("DACKY_PLAYER_SCOPE")=="city-inner-two-resume"
    report["retainedEvidence"]="CI290: 21 passed assertions, exact 5e199dee; no rerun of level boundaries or cross-page queue jumps" if resume else None
    fixed=lambda ms:datetime.fromtimestamp(ms/1000,tz=timezone.utc)
    def check(ok,label):
        need(ok,label)
        report["checks"].append(label)
    def saved(p):
        return p.evaluate("JSON.parse(localStorage.getItem('dacky-mobile-save-v1'))")
    def jobs(s):
        return [q for q in [s["queues"].get("construction"),*s["queues"].get("extraConstruction",{}).values()] if q and not q.get("cityId")]
    def site(q):
        return q.get("plotId") or q.get("primarySite")
    def wait_state(p,predicate):
        for _ in range(100):
            s=saved(p)
            if s and predicate(s):return s
            p.wait_for_timeout(100)
        raise AssertionError("expected persisted construction state")
    def zone(p,z):
        p.locator('[data-action="cityZone"][data-zone="'+z+'"]').click()
        p.locator('[data-zone="'+z+'"][aria-pressed="true"]').wait_for(timeout=15000)
    def lot(p,id):
        return p.locator('.city-extra-plot[data-plot="'+id+'"]')
    def select(p,id):
        lot(p,id).click()
        panel=p.locator('.art10-plot-inspector:visible')
        panel.wait_for(timeout=15000)
        return panel
    def boundaries(p,lv):
        zone(p,'inner2')
        actual=p.locator('.city-extra-plot').evaluate_all("els=>els.map(e=>({id:e.dataset.plot,open:e.dataset.unlocked==='true'}))")
        expected={f'i{i}':i-7<=lv for i in range(10,38)}
        check(len(actual)==28 and {x["id"]:x["open"] for x in actual}==expected,"03.01 exact 28 lot unlock states at citadel "+str(lv))
        report["boundaries"].append({"citadel":lv,"opened":sum(x["open"] for x in actual),"locked":28-sum(x["open"] for x in actual)})
        if lv<30:
            id='i'+str(lv+8)
            panel=select(p,id)
            check("Tử Vi Thành cấp "+str(lv+1) in panel.inner_text() and panel.locator('[data-action="upgradePlot"]').count()==0,"03.01 locked inspector "+id)
            capture(p,path=str(OUT/('03.01-citadel-'+str(lv)+'.png')),animations='disabled')
            p.keyboard.press('Escape')
        zone(p,'inner')
        check(p.locator('.city-extra-plot[data-unlocked="true"]').count()==28,"03.01 all page-I lots remain open at "+str(lv))
    if not resume:
        page.clock.set_fixed_time(fixed(oracle["now"]))
        page.locator('#new-city-name').fill('QA Inner II')
        page.locator('form[data-form="new-game"] button').click()
        page.locator('.city174-stage').wait_for(timeout=60000)
        page.wait_for_timeout(2200)
        check(saved(page)["levels"]["citadel"]==2,"03.01 actual fresh account level 2")
        boundaries(page,2)
    for entry in oracle["fixtures"]:
        lv=entry["level"]
        if resume and lv!=30:continue
        ctx=page.context.browser.new_context(viewport={"width":1280,"height":720},service_workers="block",offline=True)
        try:
            ctx.add_init_script("if(!localStorage.getItem('dacky-mobile-save-v1'))localStorage.setItem('dacky-mobile-save-v1',"+json.dumps(json.dumps(entry["save"],ensure_ascii=False))+");")
            p=ctx.new_page()
            p.on("pageerror",lambda e:result["errors"].append(str(e)))
            p.on("console",lambda msg:result["errors"].append(msg.text[:500]) if msg.type=="error" else None)
            ctx.on("request",lambda req:result["networkAttempts"].append({"url":safe_url(req.url),"type":req.resource_type}) if urlsplit(req.url).scheme in ("http","https","ws","wss","ftp") else result["localDependencies"].append({"url":safe_url(req.url)}) if urlsplit(req.url).scheme=="file" and req.url.split("#")[0]!=page.url.split("#")[0] else None)
            ctx.on("requestfailed",lambda req:result["failedRequests"].append({"url":safe_url(req.url),"failure":req.failure}))
            p.clock.set_fixed_time(fixed(oracle["now"]))
            p.goto(page.url.split("#")[0]+"#city",wait_until="domcontentloaded",timeout=90000)
            p.locator('.city174-stage').wait_for(timeout=60000)
            p.wait_for_timeout(2200)
            check(saved(p)["levels"]["citadel"]==lv,"03.01 fixture retained citadel "+str(lv))
            if not resume:boundaries(p,lv)
            if lv!=30:continue
            initial=saved(p)
            primary=initial["cityPrimarySites"]["housing"]
            zone(p,'inner2')
            panel=select(p,'i10')
            check(panel.locator('[data-action="upgradePlot"][data-building="housing"]').is_enabled() and panel.locator('[data-action="upgradePlot"][data-building="government"]').count()==0,"03.02 repeatable housing allowed, existing unique government excluded")
            panel.locator('[data-action="upgradePlot"][data-building="housing"]').click()
            first=wait_state(p,lambda s:any(site(q)=='i10' for q in jobs(s)))
            q1=next(q for q in jobs(first) if site(q)=='i10')
            check(q1["buildingId"]=="housing" and q1["level"]==1 and first["levels"]["housing"]==initial["levels"]["housing"],"03.02 separate housing order does not alter primary")
            check(lot(p,'i10').get_attribute("data-building-state")=="building" and lot(p,'i10').locator('[data-queue-time]').count()==1,"03.03 page II timer on exact lot")
            zone(p,'inner')
            panel=select(p,primary)
            panel.locator('[data-action="upgradePlot"][data-building="housing"]').click()
            second=wait_state(p,lambda s:len(jobs(s))==2)
            q2=next(q for q in jobs(second) if site(q)==primary)
            check(q2["level"]==initial["levels"]["housing"]+1 and q2["buildingId"]=="housing","03.02 independent primary level quote")
            hud=p.locator('.city-queue-hud')
            check(hud.locator('[data-construction-job]').count()==2 and lot(p,primary).locator('[data-queue-time]').count()==1,"03.03 two jobs and page I exact timer")
            if not resume:
                capture(p,path=str(OUT/'03.03-page-I-two-orders.png'),animations='disabled')
                hud.locator('[data-construction-job] [data-action="cityPlotSelect"][data-plot="i10"]').click()
                check(p.locator('[data-zone="inner2"][aria-pressed="true"]').count()==1 and lot(p,'i10').get_attribute("aria-pressed")=="true" and hud.locator('[data-construction-job]').count()==2,"03.03 queue jumps I to II with both orders")
                capture(p,path=str(OUT/'03.03-page-II-queue-jump.png'),animations='disabled')
                hud.locator('[data-construction-job] [data-action="cityPlotSelect"][data-plot="'+primary+'"]').click()
                check(p.locator('[data-zone="inner"][aria-pressed="true"]').count()==1 and lot(p,primary).get_attribute("aria-pressed")=="true","03.03 queue jumps II to I")
            before=saved(p)
            capture(p,path=str(OUT/("03.04-pending-before-reload.png")),animations="disabled")
            p.reload(wait_until="domcontentloaded",timeout=90000)
            p.locator('.city174-stage').wait_for(timeout=60000)
            after=saved(p)
            keys=("version","levels","cityPlots","cityPrimarySites","resources","items","heroes","army","queues")
            changes=[k for k in keys if before.get(k)!=after.get(k)]
            report["reloadPending"]={"changedKeys":changes,"beforeLastTick":before.get("lastTickAt"),"afterLastTick":after.get("lastTickAt"),"clock":p.evaluate("Date.now()"),"beforeJobs":jobs(before),"afterJobs":jobs(after)}
            (OUT/'03.04-pending-reload-diff.json').write_text(json.dumps({"changedKeys":changes,"before":{k:before.get(k) for k in keys},"after":{k:after.get(k) for k in keys},"clock":p.evaluate("Date.now()")},ensure_ascii=False,indent=2),encoding="utf-8")
            capture(p,path=str(OUT/'03.04-pending-after-reload.png'),animations='disabled')
            check(not changes and after["version"]==4,"03.04 reload preserves both pending jobs and property; changed="+",".join(changes))
            check(hud.locator('[data-construction-job]').count()==2,"03.04 both pending jobs actually restored in UI")
            check(lot(p,primary).locator('[data-queue-time]').count()==1,"03.04 primary timer restored")
            zone(p,'inner2')
            check(lot(p,'i10').locator('[data-queue-time]').count()==1,"03.04 extra timer restored")
            zone(p,'inner')
            end=max(q1["finishAt"],q2["finishAt"])+2000
            p.clock.set_fixed_time(fixed(end))
            done=wait_state(p,lambda s:not jobs(s) and s["cityPlots"].get("i10",{}).get("level")==1 and s["levels"]["housing"]==q2["level"])
            check(done["cityPlots"]["i10"]["buildingId"]=="housing" and done["cityPrimarySites"]["housing"]==primary,"03.02 independent completion and unchanged primary site")
            zone(p,'inner2')
            panel=select(p,'i10')
            check("cấp 1" in panel.inner_text().lower() and panel.locator('[data-action="upgradePlot"][data-building="housing"]').count()==1,"03.02 repeatable building actual level 1")
            capture(p,path=str(OUT/'03.02-independent-housing.png'),animations='disabled')
            zone(p,'inner')
            before=saved(p)
            p.reload(wait_until="domcontentloaded",timeout=90000)
            p.locator('.city174-stage').wait_for(timeout=60000)
            after=saved(p)
            completedKeys=("version","levels","cityPlots","cityPrimarySites","queues")
            changes=[k for k in completedKeys if before.get(k)!=after.get(k)]
            report["reloadCompleted"]={"changedKeys":changes,"before":{k:before.get(k) for k in completedKeys},"after":{k:after.get(k) for k in completedKeys}}
            capture(p,path=str(OUT/"03.04-completed-after-reload.png"),animations="disabled")
            check(not changes,"03.04 completed locations/types/levels survive reload; changed="+",".join(changes))
            zone(p,"inner2")
            check(lot(p,"i10").get_attribute("data-type")=="housing" and lot(p,"i10").get_attribute("data-building-state")=="built","03.04 restored extra building on exact lot")
            report["orders"]=[{"plot":"i10","level":q1["level"],"cost":q1["cost"],"finishAt":q1["finishAt"]},{"plot":primary,"level":q2["level"],"cost":q2["cost"],"finishAt":q2["finishAt"]}]
            report["final"]={"save":after["version"],"primary":primary,"primaryLevel":after["levels"]["housing"],"extra":after["cityPlots"]["i10"]}
        except Exception:
            try:capture(p,path=str(OUT/"03.04-fixture-failure.png"),animations="disabled",timeout=5000)
            except Exception:pass
            raise
        finally:
            ctx.close()
    check((resume or len(report["boundaries"])==4) and len(report["orders"])==2,"03 scope complete")
    check(not result["errors"] and not result["networkAttempts"] and not result["localDependencies"] and not result["failedRequests"],"clean offline runtime")
    report["status"]="PASS"

def inner_city_lock_resume(page,result):
    """Only 02.04/02.05 quote controls and 02.07 destination gaps. No camera or demolition replay."""
    from datetime import datetime, timezone
    oracle=json.loads((OUT/'02.04-oracle.json').read_text())
    report={"status":"FAIL","fixture":"fresh UI start; separate prepared 27-built save for late-game route reachability, not earned progression","quotes":[],"routes":[]}
    result["innerCityLock"]=report
    routes={
        "citadel":("manage","queue"),"government":("manage","governor"),"housing":("manage","production"),
        "granary":("manage","production"),"storehouse":("manage","production"),"lumber":("manage","production"),
        "grove":("manage","production"),"farm":("manage","production"),"quarry":("manage","production"),
        "mine":("manage","production"),"foundryfield":("manage","production"),"academy":("tech",""),
        "altar":("heroes","recruit"),"hostel":("heroes","recruit"),"manor":("heroes",""),
        "barracks":("army","train"),"training":("army","train"),"clinic":("army","roster"),"stable":("army","catalog"),
        "skirmisher":("world",""),"watch":("world",""),"wall":("world",""),"embassy":("world",""),
        "market":("market",""),"caravan":("manage","satellites"),"foundry":("inventory","forge"),"workshop":("inventory","merchant")}
    fixed=datetime.fromtimestamp(oracle["now"]/1000,tz=timezone.utc)
    def open_building(p,bid):
        if p.evaluate("location.hash")!="#city":
            p.locator('#primary-nav [data-view="city"]').click()
        p.locator('.city174-stage').wait_for(timeout=30000)
        if not p.locator('.city174-building-tile:visible').count():
            p.locator('.city174-map-tools [data-action="cityDirectory"]').click()
        p.locator('.city174-building-tile[data-building="'+bid+'"]').click()
        panel=p.locator('.art01-inspector:visible')
        panel.wait_for(timeout=15000)
        need(panel.locator('[data-building-function="'+bid+'"]').count()==1,"wrong inspector "+bid)
        return panel
    def inspect_quote(p,row,phase):
        bid=row["id"]
        panel=open_building(p,bid)
        control=panel.locator('[data-action="upgradePlot"][data-building="'+bid+'"],[data-action="upgrade"][data-building="'+bid+'"]')
        need(control.count()==1,"missing upgrade button "+bid)
        expected_enabled=not row["maxed"] and not row["locked"] and row["affordable"]
        observed=control.is_enabled()
        costs=panel.locator('.r3-resource-chips .r3-resource-chip>b').all_inner_texts()
        report["quotes"].append({"phase":phase,"id":bid,"level":row["level"],"expectedCost":row["cost"],"displayedCost":costs,"duration":row["duration"],"maxed":row["maxed"],"locked":row["locked"],"affordable":row["affordable"],"enabled":observed})
        need(row["name"] in panel.inner_text(),"incorrect name "+bid)
        need(observed==expected_enabled,"quote enabled mismatch "+bid+" "+phase)
        if not row["maxed"]:
            need(costs==row["cost"],"quote cost mismatch "+bid+" "+phase)
            need(row["duration"] in panel.inner_text(),"quote duration mismatch "+bid+" "+phase)
        else:
            need(not costs,"maxed quote shows a cost "+bid)
        return panel
    page.clock.set_fixed_time(fixed)
    page.locator('#new-city-name').fill('QA Inner I')
    page.locator('form[data-form="new-game"] button').click()
    page.locator('.city174-stage').wait_for(timeout=60000)
    page.wait_for_timeout(2200)
    # Existing 27 inspector / decode audit is reused; only missing numerical checks.
    for row in oracle["fresh"]:
        inspect_quote(page,row,"fresh")
    capture(page,path=str(OUT/'02.04-fresh-quote.png'),animations='disabled')
    context=page.context.browser.new_context(viewport={"width":1280,"height":720},service_workers="block",offline=True)
    try:
        context.add_init_script("if(!localStorage.getItem('dacky-mobile-save-v1'))localStorage.setItem('dacky-mobile-save-v1',"+json.dumps(json.dumps(oracle["save"],ensure_ascii=False))+");")
        p=context.new_page()
        p.on("pageerror",lambda e:result["errors"].append(str(e)))
        p.on("console",lambda msg:result["errors"].append(msg.text[:500]) if msg.type=="error" else None)
        context.on("request",lambda req:result["networkAttempts"].append({"url":safe_url(req.url),"type":req.resource_type}) if urlsplit(req.url).scheme in ("http","https","ws","wss","ftp") else None)
        p.clock.set_fixed_time(fixed)
        p.goto(page.url.split("#")[0]+"#city",wait_until="domcontentloaded",timeout=90000)
        p.locator('.city174-stage').wait_for(timeout=60000)
        p.wait_for_timeout(2200)
        before=p.evaluate("JSON.parse(localStorage.getItem('dacky-mobile-save-v1'))")
        seen=set()
        for row in oracle["built"]:
            bid=row["id"]
            panel=inspect_quote(p,row,"built")
            view,tab=routes[bid]
            shortcut=panel.locator('[data-action="cityUseBuilding"]')
            need(shortcut.count()==1,"missing destination shortcut "+bid)
            need(shortcut.get_attribute("data-city-view")==view and (shortcut.get_attribute("data-city-tab") or "")==tab,"wrong route binding "+bid)
            shortcut.click()
            if view=="manage":
                target=p.locator("#native-city-page-"+tab)
            elif view=="army":
                target=p.locator('[data-army-tab="'+tab+'"][aria-pressed="true"]')
            elif view=="inventory":
                target=p.locator('[data-inv05-tab="'+tab+'"]')
            elif view=="heroes":
                target=p.locator('.hero-recruit-view' if tab=="recruit" else '.hero-command-view:not(.hero-recruit-view)')
            else:
                target=p.locator('#primary-nav [data-view="'+view+'"][aria-current="page"]')
            target.wait_for(state="visible",timeout=15000)
            need(p.evaluate("location.hash")==("#city" if view=="manage" else "#"+view),"wrong destination hash "+bid)
            if bid=="workshop":
                need(p.locator('form[data-form="native-bag-search"] input').first.input_value()=="4906","wrong blueprint search")
            report["routes"].append({"id":bid,"view":view,"tab":tab,"status":"PASS"})
            key=view+"-"+tab
            if key not in seen:
                capture(p,path=str(OUT/("02.07-"+key+".png")),animations="disabled")
                seen.add(key)
        after=p.evaluate("JSON.parse(localStorage.getItem('dacky-mobile-save-v1'))")
        for key in ("version","resources","items","levels","cityPlots","cityPrimarySites","heroes","army","queues"):
            need(before.get(key)==after.get(key),"navigation changed "+key)
        need(len(report["routes"])==27 and len(report["quotes"])==54,"incomplete quote or route receipt")
        need(not result["errors"] and not result["networkAttempts"] and not result["localDependencies"] and not result["failedRequests"],"runtime error or dependency")
        report.update(status="PASS",saveVersion=after["version"])
    finally:
        context.close()

def inner_city_camera_resume(page,result):
    """02.01 missing camera evidence only. Reuse 28/28 plot-hit audit; no transactions."""
    from datetime import datetime, timezone
    report={"status":"FAIL","checks":[]}
    result["cityCamera"]=report
    def check(ok,label):
        need(ok,label)
        report["checks"].append(label)
    def geometry():
        return page.locator('.art01-camera').evaluate("""e=>({left:e.scrollLeft,top:e.scrollTop,w:e.clientWidth,h:e.clientHeight,maxX:e.scrollWidth-e.clientWidth,maxY:e.scrollHeight-e.clientHeight,world:e.querySelector('.art01-world').getBoundingClientRect().width,overview:e.classList.contains('art01-overview')})""")
    page.clock.set_fixed_time(datetime.now(timezone.utc))
    page.locator('#new-city-name').fill('Noi thanh QA')
    page.locator('form[data-form="new-game"] button').click()
    page.locator('.city174-stage').wait_for(timeout=60000)
    page.wait_for_function("localStorage.getItem('dacky-mobile-save-v1')!==null",timeout=30000)
    def saved():
        return page.evaluate("JSON.parse(localStorage.getItem('dacky-mobile-save-v1'))")
    def changed_paths(a,b,prefix=""):
        if isinstance(a,dict) and isinstance(b,dict):
            return [p for k in sorted(a.keys()|b.keys()) for p in
                    ([prefix+"."+k] if k not in a or k not in b else changed_paths(a[k],b[k],prefix+"."+k))]
        if isinstance(a,list) and isinstance(b,list) and len(a)==len(b):
            return [p for i,(x,y) in enumerate(zip(a,b)) for p in changed_paths(x,y,prefix+"["+str(i)+"]")]
        return [] if a==b else [prefix or "$"]
    # Allow initial account normalization/checkpoint before the camera-only baseline.
    # Date.now remains fixed; require an idle control interval with exact equality.
    page.wait_for_timeout(2200)
    before=saved()
    page.wait_for_timeout(1200)
    settled=saved()
    report["idleSaveChangedPaths"]=changed_paths(before,settled)
    check(settled==before,'fixed-clock idle Save is stable before camera inputs')
    before=settled
    camera=page.locator('.art01-camera')
    fit=geometry()
    check(fit['overview'],'desktop default remains locked overview')
    capture(page,path=str(OUT/'02.01-overview.png'),animations='disabled')
    page.locator('[data-action="cityZoom"]:visible').first.click()
    zoom=geometry()
    check(not zoom['overview'] and zoom['world']>fit['world']*1.1 and zoom['maxX']>40,'zoom creates real horizontal pan range')
    capture(page,path=str(OUT/'02.01-zoom.png'),animations='disabled')
    box=camera.bounding_box()
    x=box['x']+box['width']*.50;y=box['y']+box['height']*.55
    dx=-min(90,zoom['maxX']*.35) if zoom['left']<zoom['maxX']*.7 else min(90,zoom['maxX']*.35)
    page.mouse.move(x,y)
    page.mouse.down()
    page.mouse.move(x+dx,y,steps=12)
    page.mouse.up()
    pan=geometry()
    check(abs(pan['left']-zoom['left'])>15,'real mouse drag displaces camera')
    capture(page,path=str(OUT/'02.01-drag.png'),animations='disabled')
    page.locator('[data-action="cityCenter"]:visible').first.click()
    center=geometry()
    check(abs(center['left']-center['maxX']/2)<=2 and abs(center['top']-center['maxY']/2)<=2,'center restores midpoint')
    page.locator('[data-action="cityZoom"]:visible').first.click()
    restored=geometry()
    check(restored['overview'] and abs(restored['world']-fit['world'])<=2,'return to unchanged overview')
    after=saved()
    report.update(fit=fit,zoom=zoom,pan=pan,center=center,restored=restored,saveVersion=before['version'],saveChangedPaths=changed_paths(before,after))
    check(after==before,'camera controls do not modify Save')
    check(not result['errors'] and not result['networkAttempts'] and not result['localDependencies'] and not result['failedRequests'],'no browser or network errors')
    capture(page,path=str(OUT/'02.01-restored.png'),animations='disabled')
    report.update(status='PASS',fit=fit,zoom=zoom,pan=pan,center=center,restored=restored,saveVersion=before['version'])

def inner_city_demolition_resume(page,result):
    """02.06 missing demolition only; CI249 already proves paid construction cancellation."""
    report={"status":"FAIL","checks":[]}
    result["innerDemolition"]=report
    def check(ok,label):
        need(ok,label)
        report["checks"].append(label)
    def saved():
        return page.evaluate("JSON.parse(localStorage.getItem('dacky-mobile-save-v1'))")
    before=saved()
    plot=before["cityPrimarySites"]["housing"]
    marker=page.locator('.city-extra-plot[data-plot="'+plot+'"]')
    check(marker.get_attribute("data-type")=="housing" and marker.get_attribute("data-building-state")=="built","existing housing plot is built")
    marker.click()
    inspector=page.locator('.art10-plot-inspector')
    inspector.locator('.art11-plot-actions summary').click()
    demolish=inspector.locator('[data-action="demolishPlot"]')
    check(demolish.is_enabled(),"idle housing demolition available")
    capture(page,path=str(OUT/'02.06-demolish-before.png'),animations='disabled')
    messages=[]
    def cancel_dialog(dialog):
        messages.append(dialog.message)
        dialog.dismiss()
    page.once("dialog",cancel_dialog)
    demolish.click()
    check(len(messages)==1 and "Không hoàn trả" in messages[0] and saved()==before,"decline destructive confirmation preserves entire Save")
    def accept_dialog(dialog):
        messages.append(dialog.message)
        dialog.accept()
    page.once("dialog",accept_dialog)
    demolish.click()
    page.wait_for_function("() => JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).levels.housing===0",timeout=30000)
    after=saved()
    check(after["resources"]==before["resources"] and after["items"]==before["items"],"demolition gives no refund and preserves items")
    check(after["heroes"]==before["heroes"] and after["army"]==before["army"] and after["queues"]==before["queues"],"unrelated heroes troops and queues preserved")
    check(all(after["levels"][k]==v for k,v in before["levels"].items() if k!="housing"),"other building levels unchanged")
    check("housing" not in after["cityPrimarySites"] and marker.get_attribute("data-occupied")=="false" and marker.get_attribute("data-building-state")=="foundation","demolished plot returns to empty foundation")
    check(after["version"]==4 and not result["errors"] and not result["networkAttempts"],"Save v4 and clean offline runtime")
    capture(page,path=str(OUT/'02.06-demolish-after.png'),animations='disabled')
    report.update(status="PASS",plot=plot,building="housing",beforeLevel=before["levels"]["housing"],afterLevel=after["levels"]["housing"],saveVersion=after["version"])

def city_and_resume(page, ctx, url, result, name):
    """Real fresh-account journey: no injected save or resources."""
    from datetime import datetime, timezone
    report={"status":"FAIL","checks":[]}
    result["cityResume"]=report
    def check(value,label):
        need(value,label)
        report["checks"].append(label)
    def saved(p):
        return p.evaluate("JSON.parse(localStorage.getItem('dacky-mobile-save-v1'))")
    def snapshot(s):
        return {k:s.get(k) for k in ["version","profile","resources","population","morale","fame","levels","cityPlots","heroes","army","wounded","items","queues","technologies","cities","claims","tutorialStep"]}
    def wait_claim(p):
        p.wait_for_function("""() => !!JSON.parse(localStorage.getItem('dacky-mobile-save-v1')||'{}').d08Runtime?.questClaims?.['d07-c1-q1']""",timeout=30000)
    # Freeze wall clock only to distinguish persistence from offline production; all mutations are actual UI actions.
    fixed=datetime.fromtimestamp(page.evaluate("Date.now()")/1000,tz=timezone.utc)
    stage=page.locator(".city-tcr01")
    capture(page,path=str(OUT/"city-01-before.png"))
    page.locator('.city174-dock [data-action="cityGuide"]').click()
    wait_claim(page)
    report["claimedQuest"]="d07-c1-q1"
    check(saved(page)["d08Runtime"]["questClaims"].get("d07-c1-q1"),"first real reward claimed")
    for zone,expected,inner in [("inner2","inner","2"),("outer","outer","1"),("inner","inner","1")]:
        page.locator('[data-action="cityZone"][data-zone="'+zone+'"]').click()
        check(stage.get_attribute("data-p01-zone")==expected,"zone "+zone)
        if zone!="outer": check(stage.get_attribute("data-inner-page")==inner,"inner page "+inner)
        check(stage.locator(".city-building").count()>0,"plots rendered "+zone)
        capture(page,path=str(OUT/("city-zone-"+zone+".png")))
    page.locator('[data-action="cityLabels"]').click()
    page.mouse.move(0,0)
    check(stage.get_attribute("data-city-labels")=="compact","name toggle hides labels on sparse city")
    check(stage.locator('.city-building[data-building-state="built"] .city-building-info').first.evaluate("(e)=>getComputedStyle(e).visibility")== "hidden","actual label hidden")
    page.locator('[data-action="cityLabels"]').click()
    check(stage.get_attribute("data-city-labels")=="all","labels restored")
    page.locator('[data-action="cityZoom"]').click()
    page.locator('[data-action="cityCenter"]').click()
    page.locator('[data-action="cityZoom"]').click()
    page.locator('.city174-map-tools [data-action="cityDirectory"]').click()
    check(stage.locator(".city174-building-tile").count()==27,"27 catalogue buildings")
    capture(page,path=str(OUT/"city-catalogue.png"))
    stage.locator('.city174-building-tile[data-building="farm"]').click()
    check(stage.locator(".art01-inspector").is_visible(),"catalogue opens farm")
    capture(page,path=str(OUT/"city-farm.png"))
    stage.locator('.art01-inspector [data-action="cityClose"]').click()
    page.locator('.city-management-drawer summary').first.click()
    for tab in ["guide","satellites","policy","queue","governor","production"]:
        page.locator("#native-city-tab-"+tab).click()
        check(page.locator("#native-city-page-"+tab).is_visible(),"management tab "+tab)
        if tab in ["queue","governor","production"]:
            capture(page,path=str(OUT/("city-manage-"+tab+".png")))
    page.locator('.city-management-drawer summary').first.click()
    # Start the next actual guide action only if it is an enabled construction order.
    guide=page.locator('.city174-dock [data-action="cityGuide"]')
    if guide.count() and guide.get_attribute("data-g00-action")=="upgrade" and guide.is_enabled():
        guide.click()
        page.wait_for_function("""() => !!JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).queues.construction""",timeout=30000)
        report["activeConstruction"]=True
    before=saved(page)
    check(before["version"]==4,"Save v4 before close")
    capture(page,path=str(OUT/"00.04-before-close.png"))
    page.close(run_before_unload=True)
    reopened=ctx.new_page()
    reopened.on("pageerror",lambda error:result["errors"].append(str(error)))
    reopened.clock.set_fixed_time(fixed)
    reopened.goto(url,wait_until="domcontentloaded",timeout=90000)
    reopened.locator(".city174-stage").wait_for(timeout=60000)
    after=saved(reopened)
    check(reopened.locator("#realm-title").inner_text()==name,"same account restored without new game")
    check(not reopened.locator('form[data-form="new-game"]').count(),"no new account screen")
    check(snapshot(before)==snapshot(after),"all persisted asset and progression fields unchanged")
    check(after["d08Runtime"]["questClaims"].get("d07-c1-q1")==before["d08Runtime"]["questClaims"].get("d07-c1-q1"),"claimed quest preserved")
    check(not result["errors"] and not result["networkAttempts"] and not result["localDependencies"],"no browser errors or external dependencies")
    capture(reopened,path=str(OUT/"00.04-after-reopen.png"))
    report.update({"status":"PASS","before":snapshot(before),"after":snapshot(after),"claim":after["d08Runtime"]["questClaims"]["d07-c1-q1"],"method":"close actual tab and reopen exact same isolated HTML, same browser profile; fixed clock, no injected save"})
    first_construction(reopened, result)
    first_hero_equipment(reopened, ctx, url, result)


def first_construction(page, result):
    """00.05: continue the same earned, reopened account; no seeded inventory."""
    from datetime import datetime, timezone
    report={"status":"FAIL","checks":[],"orders":[]}
    result["firstConstruction"]=report
    def check(ok,label):
        need(ok,label)
        report["checks"].append(label)
    def saved():
        return page.evaluate("JSON.parse(localStorage.getItem('dacky-mobile-save-v1'))")
    def wait_save(predicate):
        for _ in range(100):
            state=saved()
            if predicate(state): return state
            page.wait_for_timeout(100)
        raise AssertionError("Expected persisted construction state missing")
    def close_dialog():
        page.locator("#construction-action-dialog").get_by_role("button",name="Đóng",exact=True).click()
    def production():
        drawer=page.locator(".city-management-drawer")
        drawer.locator("summary").first.click()
        page.locator("#native-city-tab-production").click()
        row=page.locator("#native-city-page-production [data-g04-resource='timber']")
        row.wait_for()
        value={k:float(row.locator("[data-g04-"+k+"]").get_attribute("data-g04-"+k)) for k in ["gross","recurring","net"]}
        drawer.locator("summary").first.click()
        return value
    def guide():
        return page.locator('.city174-dock [data-action="cityGuide"]')
    def start(building):
        before=saved()
        check(guide().get_attribute("data-g00-action")=="upgrade" and guide().is_enabled(),"guide allows "+building)
        guide().click()
        after=wait_save(lambda s:bool(s["queues"].get("construction")))
        q=after["queues"]["construction"]
        check(q["buildingId"]==building and q["level"]==1 and after["levels"][building]==0,"correct pending "+building)
        check(all(abs(before["resources"][k]-after["resources"][k]-v)<.001 for k,v in q["cost"].items()),"exact debit "+building)
        report["orders"].append({"building":building,"cost":q["cost"],"durationMs":q["finishAt"]-q["startAt"],"before":before["resources"],"paid":after["resources"]})
        return after
    def settle(state):
        q=state["queues"]["construction"]
        building=q["buildingId"]
        page.clock.set_fixed_time(datetime.fromtimestamp(q["finishAt"]/1000,tz=timezone.utc))
        after=wait_save(lambda s:not s["queues"].get("construction") and s["levels"][building]==1)
        check(after["items"]==state["items"],"natural completion consumes no items "+building)
        check(after["version"]==4,"Save v4 "+building)
        report["orders"][-1].update({"finished":after["resources"],"level":after["levels"][building]})
        return after
    try:
        initial=saved()
        q=initial["queues"]["construction"]
        check(q["buildingId"]=="grove" and initial["levels"]["grove"]==0,"same reopened grove order")
        check(q["cost"]=={"food":150,"timber":100,"stone":250,"iron":200,"gold":0},"grove canonical cost")
        check(q["finishAt"]-q["startAt"]==55000,"grove canonical 55 seconds")
        report["initialOrder"]=q
        report["initialResources"]=initial["resources"]
        report["productionBefore"]=production()
        hud=page.locator(".city-queue-hud")
        job=hud.locator("[data-construction-job]").first
        finish=job.get_by_role("button",name="Hoàn thành ngay",exact=True)
        check(not finish.is_enabled() and "Không đủ vật phẩm" in finish.get_attribute("title"),"instant blocked without owned speedup items")
        job.get_by_role("button",name="Tăng tốc",exact=True).click()
        dialog=page.locator("#construction-action-dialog")
        dialog.wait_for()
        rows=dialog.locator(".construction-speed-row")
        check(rows.count()>0 and all(not row.get_by_role("button",name="Dùng",exact=True).is_enabled() for row in rows.all()),"speedup cannot debit missing items")
        report["speedOptions"]=[{"id":row.get_attribute("data-construction-item"),"text":row.inner_text()} for row in rows.all()]
        capture(page,path=str(OUT/"00.05-speed-unavailable.png"))
        close_dialog()
        check(saved()["items"]==initial["items"] and saved()["resources"]==initial["resources"],"opening speed dialog costs nothing")
        job.get_by_role("button",name="Hủy",exact=True).click()
        dialog.wait_for()
        refund={row.get_attribute("data-resource"):int(row.locator("b").inner_text()) for row in dialog.locator(".construction-refund-tile").all()}
        check(refund=={k:int(v*.8) for k,v in q["cost"].items()},"immediate cancellation shows 80 percent refund")
        capture(page,path=str(OUT/"00.05-cancel-preview.png"))
        dialog.get_by_role("button",name="Xác nhận hủy",exact=True).click()
        cancelled=wait_save(lambda s:not s["queues"].get("construction"))
        check(all(abs(cancelled["resources"][k]-initial["resources"][k]-v)<.001 for k,v in refund.items()),"refund matches quote")
        check(cancelled["levels"]["grove"]==0 and cancelled["items"]==initial["items"] and cancelled["resources"]["jade"]==initial["resources"]["jade"],"cancel grants no building or extra item")
        report["cancellation"]={"refund":refund,"after":cancelled["resources"]}
        capture(page,path=str(OUT/"00.05-cancelled.png"))
        completed=settle(start("grove"))
        report["productionAfter"]=production()
        check(report["productionAfter"]["net"]>report["productionBefore"]["net"],"grove increases actual timber production rate")
        check(not completed["d08Runtime"]["questClaims"].get("d07-c1-q2"),"partial production objective cannot claim reward")
        capture(page,path=str(OUT/"00.05-grove-complete.png"))
        # Finish the other two real objectives of the same starter task.
        for building in ["mine","foundryfield"]:
            completed=settle(start(building))
        check(guide().get_attribute("data-g00-action")=="claimD07Task" and guide().is_enabled(),"production task ready only after all three buildings")
        before=saved()
        capture(page,path=str(OUT/"00.05-task-ready.png"))
        guide().click()
        claimed=wait_save(lambda s:bool(s["d08Runtime"]["questClaims"].get("d07-c1-q2")))
        reward={"food":200,"timber":300,"stone":300,"iron":300,"gold":120}
        check(all(abs(claimed["resources"][k]-before["resources"][k]-v)<.001 for k,v in reward.items()),"exact D07 production reward")
        check(claimed["d08Runtime"]["questClaims"].get("d07-c1-q1"),"first claim still preserved")
        check(guide().get_attribute("data-g00-action")!="claimD07Task","guide advances after claim")
        report["reward"]={"id":"d07-c1-q2","resources":reward,"before":before["resources"],"after":claimed["resources"]}
        report["nextGuide"]=guide().get_attribute("data-g00-action")
        report["finalLevels"]={k:claimed["levels"][k] for k in ["grove","mine","foundryfield"]}
        capture(page,path=str(OUT/"00.05-task-claimed.png"))
        check(not result["errors"] and not result["networkAttempts"] and not result["localDependencies"],"no browser errors or external dependencies")
        report["status"]="PASS"
    except Exception as exc:
        report["failure"]=str(exc)
        try: capture(page,path=str(OUT/"00.05-failure.png"),timeout=5000)
        except Exception: pass
        raise


def first_hero_equipment(page, ctx, url, result):
    """00.06: actual UI on the same earned account, no injected items or stats."""
    from collections import Counter
    from datetime import datetime, timezone
    report={"status":"FAIL","checks":[],"equipmentSteps":[]}
    result["firstHeroEquipment"]=report
    def check(ok,label):
        need(ok,label)
        report["checks"].append(label)
    def saved(p=page):
        return p.evaluate("JSON.parse(localStorage.getItem('dacky-mobile-save-v1'))")
    def hero(s):
        return next(h for h in s["heroes"] if h["id"]=="hero-01")
    def occupied(s):
        return {k:v for k,v in hero(s)["equipment"].items() if v}
    def owned(s):
        return Counter(s["items"])+Counter(occupied(s).values())
    def wait_save(predicate,p=page):
        for _ in range(100):
            state=saved(p)
            if predicate(state): return state
            p.wait_for_timeout(100)
        raise AssertionError("Expected persisted equipment state missing")
    def nav(view,p=page):
        p.locator('#primary-nav [data-view="'+view+'"]').click()
    def tab(name,p=page):
        p.locator('[data-live-hero-tab="'+name+'"]').click()
    def stats(p=page):
        tab("stats",p)
        panel=p.locator('.hero-dossier[data-p02-hero="hero-01"] .native-stat-dossier')
        panel.wait_for()
        return panel.evaluate("""e=>({values:Object.fromEntries([...e.querySelectorAll('[data-h01-stat]')].map(x=>[x.dataset.h01Stat,x.querySelector('b').textContent.trim()])),vitality:e.querySelector('.native-vitality-grid').innerText})""")
    def shot(name,p=page):
        capture(p,path=str(OUT/("00.06-"+name+".png")))
    def gohero():
        nav("heroes")
        page.locator('.hero-dossier[data-p02-hero="hero-01"]').wait_for()
    def choose(slot,item):
        gohero()
        if slot.startswith("artifact"):
            tab("artifacts")
            selector='.artifact-slot-empty[data-artifact-slot="'+slot+'"]'
        else:
            tab("stats")
            selector='.hero-equipment-dock [data-hero-gear-slot="'+slot+'"]'
        page.locator(selector).click()
        tile=page.locator('[data-bag-item="'+item+'"]')
        tile.wait_for()
        name=tile.get_attribute("aria-label")
        tile.click()
        dialog=page.locator('.r3-bag-detail')
        dialog.wait_for()
        sel=dialog.locator('[data-equip-select="'+item+'"]')
        check(sel.input_value()=="hero-01","correct hero selected "+slot)
        if slot.startswith("artifact"):
            check(dialog.locator('[data-artifact-slot="'+item+'"]').input_value()==slot,"correct artifact slot "+slot)
        hint=dialog.locator("[data-p4-equip-quote]").inner_text()
        btn=dialog.locator('[data-action="equip"][data-item="'+item+'"]')
        check(btn.is_enabled() and "Có thể trang bị" in hint,"eligible "+item)
        shot("choose-"+slot)
        before=saved()
        btn.click()
        after=wait_save(lambda x:occupied(x).get(slot)==item)
        check(after["items"].count(item)==before["items"].count(item)-1,"one item removed from bag "+slot)
        check(owned(after)==owned(before) and after["resources"]==before["resources"],"item and resource conservation "+slot)
        gohero()
        values=stats()
        report["equipmentSteps"].append({"slot":slot,"item":item,"name":name,"eligibility":hint,"stats":values,"equipment":occupied(after)})
        if slot.startswith("artifact"):
            tab("artifacts")
            check(page.locator('.v4-artifact-dock [data-item-id="'+item+'"]').count()>0,"artifact rendered "+slot)
        else:
            check(page.locator('.hero-equipment-dock [data-hero-gear-slot="'+slot+'"][data-item-id="'+item+'"]').count()==1,"equipped icon rendered "+slot)
        shot("equipped-"+slot)
        return after,values
    def remove(slot,item):
        before=saved()
        gohero()
        if slot.startswith("artifact"):
            tab("artifacts")
            page.locator('.v4-artifact-dock [data-hero-gear-slot="artifact"][data-artifact-slot="'+slot+'"][data-hero-gear-state="equipped"]').click()
        else:
            tab("stats")
            page.locator('.hero-equipment-dock [data-hero-gear-slot="'+slot+'"][data-hero-gear-state="equipped"]').click()
        dialog=page.locator("#hero-gear-action-dialog")
        dialog.wait_for()
        if slot=="weapon": shot("ux-gear-menu")
        btn=dialog.get_by_role("button",name="Tháo về túi",exact=True)
        check(btn.is_enabled(),"remove available "+slot)
        btn.click()
        after=wait_save(lambda x:slot not in occupied(x))
        check(after["items"].count(item)==before["items"].count(item)+1 and owned(after)==owned(before),"exact return to bag "+slot)
        check(after["resources"]==before["resources"],"no resource charge removing "+slot)
        shot("removed-"+slot)
        return after
    try:
        initial=saved()
        check(initial["version"]==4 and initial["d08Runtime"]["questClaims"].get("d07-c1-q2"),"same 00.05 completed account")
        check(hero(initial)["level"]==3 and not occupied(initial),"level 3 hero has no equipment initially")
        # The ordered source artifact IDs 5061 and 5040 were checked by the G00 starter contract.
        kit=[("weapon","item-01"),("armor","item-04"),("artifact","item-1813"),("artifact2","item-1729")]
        check(all(initial["items"].count(item)==1 for _,item in kit),"four earned starter items in bag")
        check(page.locator('.city174-dock [data-action="cityGuide"]').get_attribute("data-g00-action")=="equip","guide points to starter equipment")
        gohero()
        baseline=stats()
        check(len(baseline["values"])>=6,"actual hero stat fields visible")
        check(page.locator('.hero-dossier .portrait img').first.evaluate("(i)=>i.complete&&i.naturalWidth>0"),"hero portrait decoded")
        report["before"]=baseline
        check(page.locator('.hero-equipment-dock [data-hero-gear-state="empty"]').count()==9,"all nine empty slots explicitly marked")
        shot("ux-empty-slots")
        for slot,item in kit:
            after,values=choose(slot,item)
        full=after
        full_stats=values
        report["fullyEquipped"]=full_stats
        check(full_stats["values"]!=baseline["values"],"equipment changes displayed combat stats")
        check(occupied(full)==dict(kit) and owned(full)==owned(initial),"four correct slots and no lost items")
        shot("hero-artifacts")
        tab("stats")
        check(page.locator('.hero-equipment-dock [data-hero-gear-state="equipped"]').count()==2,"two equipped gear slots visibly marked")
        shot("ux-equipped-slots")
        # Remove each item once and re-equip through the exact matching UI slot.
        for slot,item in reversed(kit):
            remove(slot,item)
        gohero()
        empty_stats=stats()
        check(empty_stats["values"]==baseline["values"],"stat values return to original after removing all four")
        check(not occupied(saved()) and owned(saved())==owned(initial),"all four returned without duplication")
        report["afterRemoval"]=empty_stats
        shot("hero-all-removed")
        for slot,item in kit:
            after,values=choose(slot,item)
        check(values["values"]==full_stats["values"] and occupied(after)==dict(kit),"re-equip restores same stats and slots")
        nav("city")
        check(page.locator('.city174-dock [data-action="cityGuide"]').get_attribute("data-g00-action")=="train","guide advances to first training")
        shot("next-guide")
        before=saved()
        fixed=datetime.fromtimestamp(page.evaluate("Date.now()")/1000,tz=timezone.utc)
        page.close(run_before_unload=True)
        reopened=ctx.new_page()
        reopened.on("pageerror",lambda error:result["errors"].append(str(error)))
        reopened.clock.set_fixed_time(fixed)
        try:
            reopened.goto(url,wait_until="domcontentloaded",timeout=90000)
            reopened.locator(".city174-stage").wait_for(timeout=60000)
            restored=saved(reopened)
            check(restored["version"]==4 and occupied(restored)==dict(kit),"Save v4 keeps all four equipment slots")
            check(owned(restored)==owned(initial) and restored["resources"]==before["resources"],"reopen preserves inventory and resources")
            check(restored["d08Runtime"]["questClaims"]==before["d08Runtime"]["questClaims"],"D07 claims preserved")
            nav("heroes",reopened)
            check(stats(reopened)["values"]==full_stats["values"],"reopen restores actual hero stats")
            shot("reopened",reopened)
            shortcut=reopened.locator("[data-hero-potential]")
            points=int(shortcut.get_attribute("data-potential-points"))
            check(points>0 and shortcut.is_visible(),"potential immediately visible from hero overview")
            shortcut.click()
            potential=reopened.locator('[data-p02-growth-panel="potential"]')
            check(potential.is_visible() and potential.locator("[data-potential-remaining]").get_attribute("data-potential-remaining")==str(points),"one click opens exact remaining points")
            shot("ux-potential-before",reopened)
            prev=hero(restored).get("potential",{}).get("arcane",0)
            potential.locator('[data-action="allocatePotential"][data-stat="strategy"]').first.click()
            preview=reopened.locator("#hero-potential-preview")
            check(preview.is_visible() and preview.locator("[data-preview-stat]").count()==9,"actual stat preview before confirmation")
            check(saved(reopened)==restored,"preview never mutates saved state")
            shot("ux3-preview",reopened)
            preview.get_by_role("button",name="Hủy thử",exact=True).click()
            check(saved(reopened)==restored,"cancel preserves all points")
            potential.locator('[data-action="allocatePotential"][data-stat="arcane"]').first.click()
            preview.locator("[data-confirm-potential]").click()
            allocated=wait_save(lambda x:hero(x).get("potential",{}).get("arcane",0)==prev+1,reopened)
            check(potential.locator("[data-potential-remaining]").get_attribute("data-potential-remaining")==str(points-1),"allocation debits exactly one point")
            check(owned(allocated)==owned(restored) and allocated["resources"]==restored["resources"],"allocation does not consume items or resources")
            check(potential.locator("[data-potential-item]").count()==3,"related potential items and costs visible")
            shot("ux3-potential",reopened)
            check(potential.locator(".h01-potential-effect").count()==5,"five attribute effects explained")
            # Review only the remaining hero workspaces on the genuine account.
            # Locked features are inspected, never seeded or forced open.
            functional=[]
            for growth,name in [("cultivation","cultivation"),("refinement","refinement"),("path","evolution")]:
                tab("growth",reopened)
                reopened.locator('[data-p02-growth-tab="'+growth+'"]').click()
                panel=reopened.locator('[data-p02-growth-panel="'+growth+'"]')
                check(panel.is_visible(),"usable growth navigation "+growth)
                functional.append({"view":name,"text":panel.inner_text()[:5000],"enabled":panel.locator("button:enabled").count(),"disabled":panel.locator("button:disabled").count()})
                shot("ux2-"+name,reopened)
            for name in ["gear","artifacts","skills","specialty","matrix","formation","titles"]:
                tab(name,reopened)
                panel=reopened.locator('[data-live-hero-panel="'+name+'"]')
                check(panel.is_visible(),"usable hero navigation "+name)
                functional.append({"view":name,"text":panel.inner_text()[:5000],"enabled":panel.locator("button:enabled").count(),"disabled":panel.locator("button:disabled").count()})
                shot("ux2-"+name,reopened)
            report["functionalUX"]=functional
            reopened.locator("[data-open-hero-support]").click()
            recruit=reopened.locator(".hero-recruit-window")
            check(recruit.is_visible(),"recruitment workspace opens from hero view")
            shot("ux3-recruitment",reopened)
            report["recruitmentUX"]={"text":recruit.inner_text()[:7000],"enabled":recruit.locator("button:enabled").count(),"disabled":recruit.locator("button:disabled").count()}
            report["potentialUX"]={"before":points,"after":points-1,"attribute":"arcane","allocated":prev+1}
            report["savedEquipment"]=occupied(restored)
            report["bagBefore"]=initial["items"]
            report["bagAfter"]=restored["items"]
            report["resources"]=restored["resources"]
            check(not result["errors"] and not result["networkAttempts"] and not result["localDependencies"],"no browser errors or external dependencies")
            report["status"]="PASS"
        finally:
            reopened.close()
    except Exception as exc:
        report["failure"]=str(exc)
        if not page.is_closed():
            try: shot("failure")
            except Exception: pass
        raise

def earned_release_candidate(page, result):
    """Current file:// packaging gate, actual earned checkpoint; no grants."""
    from datetime import datetime, timezone
    cp_path=Path(os.environ["DACKY_RELEASE_CHECKPOINT"])
    cp=json.loads(cp_path.read_text(encoding="utf-8"))
    state=cp["state"]
    final=os.getenv("DACKY_FINAL_PRODUCT")=="1"
    need(cp["day"]==(197 if final else 127) and state["version"]==4 and state["lastTickAt"]==cp["now"],"Wrong earned source checkpoint")
    expected=json.loads(Path(os.environ["DACKY_RELEASE_EXPECTED"]).read_text(encoding="utf-8")) if final else state
    page.clock.set_fixed_time(datetime.fromtimestamp(cp["now"]/1000,timezone.utc))
    page.locator('form[data-form="new-game"]').wait_for(state="visible",timeout=60000)
    page.wait_for_function("document.documentElement.dataset.offlineBoot === 'loaded'",timeout=30000)
    need(page.evaluate("location.protocol==='file:' && navigator.onLine===false"),"Not isolated file boot")
    capture(page,path=str(OUT/"release-startup.png"))
    legacy=json.dumps({"format":"dacky-mobile-save","version":1,"save":state},ensure_ascii=False,indent=2).encode()
    need(len(legacy)>5*1024*1024,"Expected real large legacy export")
    page.locator("#import-file").set_input_files({"name":f"earned-day{cp['day']}.json","mimeType":"application/json","buffer":legacy})
    modal=page.locator(".native-modal[open]")
    modal.wait_for(timeout=30000)
    modal.locator("[data-dialog-confirm]").click()
    page.locator(".city174-stage").wait_for(timeout=60000)
    need(page.locator("#realm-title").inner_text()==state["profile"]["name"],"Incorrect imported account")
    capture(page,path=str(OUT/"release-earned-city.png"))
    visited=[]
    if final:
        # One file:// packaging smoke on populated real save; not a replay of prior functionality.
        for view in ("city","heroes","inventory","army","world","tech","library","quests","events","market","reports","pve","settings"):
            page.locator('#primary-nav [data-view="'+view+'"]').click(timeout=20000)
            page.locator('#scene[data-native-view="'+view+'"]').wait_for(timeout=30000)
            need(page.locator("#scene").is_visible(),"Missing native view "+view)
            visited.append(view)
    page.locator('#primary-nav [data-view="pve"]').click()
    page.locator(".ch17-overview").wait_for(timeout=30000)
    capture(page,path=str(OUT/"release-earned-pve.png"))
    need(page.locator(".ending-progress [data-action='march']").count()>0,"Campaign entry missing")
    need(page.locator(".ending-progress [data-action='march']").first.is_disabled(),"Campaign lock missing")
    page.locator('#primary-nav [data-view="settings"]').click()
    page.locator('.native-deck-tab[aria-label="Sao lưu và chuyển thiết bị"]').click()
    with page.expect_download(timeout=30000) as download:
        page.locator('[data-action="export"]').click()
    raw=Path(download.value.path()).read_bytes()
    payload=json.loads(raw)["save"]
    need(len(raw)<len(legacy) and len(raw)<64*1024*1024,"Compact export not importable")
    keys=("version","profile","resources","population","levels","technologies","army","wounded","heroes","items","reports","world","d08Runtime")
    mismatches=[k for k in keys if payload.get(k)!=expected.get(k)]
    need(not mismatches,"Earned property changed on fixed-clock import/export: "+str(mismatches))
    need(not result["errors"] and not result["networkAttempts"] and not result["localDependencies"] and not result["failedRequests"],"Browser errors or external dependencies")
    result["earnedRelease"]={"status":"PASS","sourceDay":cp["day"],"visitedViews":visited,"htmlSha256":digest(source),"legacyBytes":len(legacy),"exportBytes":len(raw),"reports":len(payload["reports"]),"equalKeys":list(keys),"sourceSha256":digest(cp_path)}
    capture(page,path=str(OUT/"release-earned-save.png"))

def premium_concept_competition(page, result):
    """One real earned Save; 3 isolated UI presentations; same report/round/scrub."""
    from datetime import datetime, timezone
    data_case=os.getenv("DACKY_R5_CASE","")
    prepared=data_case in ("max","forge")
    cp_path=Path(os.environ["DACKY_R5_PREPARED"] if prepared else os.environ["DACKY_RELEASE_CHECKPOINT"])
    cp=json.loads(cp_path.read_text(encoding="utf-8")); state=cp["state"]
    need(state["version"]==4 and state["lastTickAt"]==cp["now"] and (cp.get("case")==data_case if prepared else cp["day"]==127),"Incorrect comparison source")
    page.clock.set_fixed_time(datetime.fromtimestamp(cp["now"]/1000,timezone.utc))
    page.locator('form[data-form="new-game"]').wait_for(state="visible",timeout=60000)
    page.wait_for_function("document.documentElement.dataset.offlineBoot === 'loaded'",timeout=30000)
    blob=json.dumps({"format":"dacky-mobile-save","version":1,"save":state},ensure_ascii=False).encode()
    page.locator("#import-file").set_input_files({"name":"earned-day127.json","mimeType":"application/json","buffer":blob})
    modal=page.locator(".native-modal[open]"); modal.wait_for(timeout=30000);modal.locator("[data-dialog-confirm]").click()
    page.locator(".city174-stage").wait_for(timeout=60000)
    if os.getenv("DACKY_MASTER_ART_KIT")=="1":
        # MC07. Existing fast preview replaces only the master stylesheet.
        page.evaluate("document.documentElement.dataset.masterArtKit='jade'")
        page.wait_for_timeout(300)
        preview=os.getenv("DACKY_MASTER_PREVIEW")=="1"
        preview_base=None
        if preview:
            import base64,re
            preview_base=json.loads(Path("dist/master-preview-base.json").read_text(encoding="utf-8"))
            need(preview_base["sha256"]==digest(source),"Preview base checksum mismatch")
            need(page.locator("#dacky-master-art-style").count()==1,"Preview base lacks isolated master stylesheet")
            page.screenshot(path=str(OUT/"mc07-before-city.png"),timeout=30000)
            raw=Path("commercial-ui.css").read_text(encoding="utf-8")
            marker="/* Shared native Art Kit."
            need(raw.count(marker)==1,"Master stylesheet boundary ambiguous")
            sheet=raw[raw.index(marker):]
            image_cache={}
            def inline_master(match):
                relative=match.group(1)
                need(relative.startswith(("assets/master-art-kit/","assets/fonts/")) and ".." not in Path(relative).parts,"Unexpected master asset "+relative)
                if relative not in image_cache:
                    p=Path(relative)
                    mime={".png":"image/png",".webp":"image/webp",".ttf":"font/ttf",".svg":"image/svg+xml",".jpg":"image/jpeg"}[p.suffix.lower()]
                    image_cache[relative]="url('data:"+mime+";base64,"+base64.b64encode(p.read_bytes()).decode("ascii")+"')"
                return image_cache[relative]
            sheet=re.sub(r"""url\(['"]?\./(assets/[^)'"\s]+)['"]?\)""",inline_master,sheet)
            page.locator("#dacky-master-art-style").evaluate("(el,sheet)=>el.textContent=sheet",sheet)
            page.evaluate("document.fonts.ready")
            result["previewBase"]={**preview_base,"assetReads":len(image_cache),"nativeAcceptance":False}
        else:
            need(page.locator("#dacky-master-art-style").count()==1,"Native master stylesheet missing")
        if os.getenv("DACKY_TOTAL_NATIVE_ART")=="1":
            # Consolidated native review, use existing fixtures and browser; no cached overlay.
            need(not preview and prepared,"Consolidated review requires exact native build and prepared fixture")
            baseline=page.evaluate("JSON.parse(localStorage.getItem('dacky-mobile-save-v1'))")
            keys=("version","profile","resources","population","levels","technologies","army","wounded","heroes","items","reports","world","d08Runtime")
            records=[];issues=[]
            def check(ok,label):
                if not ok:issues.append(label)
            def receipt(status="IN_PROGRESS"):
                (OUT/"concept-receipt.json").write_text(json.dumps({"status":status,"scope":"MC01-MC13 total native art","case":data_case,"sourceSha256":digest(source),"fixtureSha256":digest(cp_path),"records":records,"issues":issues,"errors":result["errors"],"networkAttempts":result["networkAttempts"],"localDependencies":result["localDependencies"],"failedRequests":result["failedRequests"]},ensure_ascii=False,indent=2),encoding="utf-8")
            def shot(name):
                page.wait_for_timeout(180)
                page.screenshot(path=str(OUT/(name+".png")),timeout=30000)
                records.append({"screen":name,"viewport":page.viewport_size,"scene":page.locator("#scene").get_attribute("data-native-view")})
                receipt()
            def go(view):
                page.locator('#primary-nav [data-view="'+view+'"]').click(timeout=10000)
            def tab(name):
                entry=page.locator('[data-hero-workspace-entry="gear"]').first
                if entry.get_attribute("aria-expanded")!="true":entry.click(timeout=10000)
                page.locator('[data-live-hero-tab="'+name+'"]:visible').first.click(timeout=10000)
            def fit_hud():
                h=page.locator("#resource-strip .resource-pill").evaluate_all("""els=>els.map(e=>{const r=e.getBoundingClientRect(),v=e.querySelector('.resource-value'),n=e.querySelector('.resource-name');return {key:e.dataset.resourceKey,text:e.innerText,inside:r.left>=0&&r.right<=innerWidth+1,fit:[v,n].every(x=>x&&x.scrollWidth<=x.clientWidth+2)}})""")
                check(len(h)==6 and all(x["inside"] and x["fit"] for x in h),"HUD fit "+str(page.viewport_size))
                records.append({"hud":h,"viewport":page.viewport_size})
            reuse=os.getenv("DACKY_TOTAL_NATIVE_REUSE")=="1"
            if reuse:need(digest(source)=="534bc68d5b77bfcc1b0d18eacbf8ba54d73be4e980d80dfbc6bb46b277784077","Exact native artifact required")
            if not reuse:shot("city")
            go("heroes")
            page.locator(".hero-dossier").first.wait_for(state="visible",timeout=15000)
            if data_case=="max":
                if page.locator(".hero-dossier").first.get_attribute("data-p02-hero")!="hero-01":
                    page.locator('[data-select-hero="hero-01"]').first.click()
                for w,h in (((1024,768),) if reuse else ((1280,720),(1024,768))):
                    page.set_viewport_size({"width":w,"height":h})
                    go("heroes")
                    entry=page.locator('[data-hero-workspace-entry="stats"]').first
                    if entry.get_attribute("aria-expanded")!="true":entry.click(timeout=10000)
                    page.locator('[data-live-hero-tab="stats"]:visible').first.click()
                    need(page.locator('.hero-dossier[data-hero01-mode="overview"]').count()==1,"Actual overview required")
                    prefix=str(w)+"x"+str(h)
                    shot(prefix+"-hero")
                    fit_hud()
                    if reuse:continue
                    if w==1280:
                        gear=page.locator(".hero-equipment-dock>.hero-equipment-slot:visible")
                        check(gear.count()==9,"Nine equipped overview slots")
                        if gear.count():
                            gear.first.hover()
                            page.wait_for_timeout(250)
                            tip=page.locator("#native-tooltip")
                            if tip.is_visible():
                                shot(prefix+"-tooltip")
                                records.append({"tip":tip.inner_text(),"box":tip.bounding_box()})
                            page.mouse.move(0,0)
                    tab("gear")
                    shot(prefix+"-gear")
                    check(page.locator(".p02-gear-grid>.p02-gear-cell:visible").count()==9,"Nine gear slots "+prefix)
                    tab("artifacts")
                    shot(prefix+"-artifact")
                    check(page.locator('.v4-artifact-dock article[data-h01-artifact-state="equipped"]').count()==4,"Four artifacts "+prefix)
                    go("inventory")
                    shot(prefix+"-bag")
                    tile=page.locator(".r3-bag-tile:visible").first
                    tile.click(timeout=10000)
                    dialog=page.locator(".r3-bag-detail:visible").first
                    dialog.wait_for(timeout=10000)
                    shot(prefix+"-popup")
                    box=dialog.bounding_box()
                    check(box is not None and box["x"]>=-1 and box["y"]>=-1 and box["x"]+box["width"]<=w+1 and box["y"]+box["height"]<=h+1,"Popup bounds "+prefix)
                    dialog.locator("[data-bag-close]").click(timeout=10000)
                after=page.evaluate("JSON.parse(localStorage.getItem('dacky-mobile-save-v1'))")
                check(all(after.get(k)==baseline.get(k) for k in keys),"Read-only save parity")
                records.append({"saveEqualKeys":list(keys)})
            else:
                hero=cp["audit"]["hero"];item=cp["audit"]["gear"]
                if page.locator(".hero-dossier").first.get_attribute("data-p02-hero")!=hero:
                    page.locator('[data-select-hero="'+hero+'"]').first.click()
                tab("gear")
                # The one equipped helmet is already the forge selection in this fixture.
                # Do not open the gear inspector. Expand the actual native enhancement disclosure.
                header=page.locator('.native-forge-item[data-item-id="'+item+'"]')
                header.wait_for(timeout=10000)
                op=page.locator('.native-forge-workshop details[data-forge-operation="enhance"]').first
                if op.get_attribute("open") is None:op.locator("summary").click(timeout=10000)
                button=page.locator('[data-action="enhanceGear"][data-item="'+item+'"]:visible').first
                button.wait_for(timeout=10000)
                check(button.is_enabled(),"Prepared +4 enhancement enabled")
                shot("forge-before")
                before=baseline["heroes"][0]["gearEnhancements"][item]["rank"]
                button.click(timeout=10000)
                cue=page.locator('.h01-forge-cue[data-action="enhanceGear"]').first
                cue.wait_for(state="attached",timeout=10000)
                records.append({"nativeCue":cue.inner_text(),"result":cue.get_attribute("data-result"),"from":cue.get_attribute("data-from"),"to":cue.get_attribute("data-to")})
                page.screenshot(path=str(OUT/"forge-real-feedback.png"),timeout=30000)
                page.wait_for_timeout(400)
                fx=page.locator('.h01-raster-fx[data-h01-fx-action="enhanceGear"]')
                if fx.count():
                    records.append({"atlasFrame":fx.first.get_attribute("data-h01-fx-frame"),"decoded":fx.first.get_attribute("data-decoded")})
                    page.screenshot(path=str(OUT/"forge-raster.png"),timeout=30000)
                page.wait_for_timeout(2400)
                after=page.evaluate("JSON.parse(localStorage.getItem('dacky-mobile-save-v1'))")
                rank=next(x for x in after["heroes"] if x["id"]==hero)["gearEnhancements"][item]["rank"]
                check(before==4 and rank==5,"Real sandbox rank +4 to +5")
                check(any(x.get("result")=="success" and x.get("from")=="4" and x.get("to")=="5" for x in records),"Actual receipt success +4 to +5")
                records.append({"beforeRank":before,"afterRank":rank,"sandboxTransaction":True})
                shot("forge-after")
            check(not result["errors"] and not result["networkAttempts"] and not result["localDependencies"] and not result["failedRequests"],"Clean offline runtime")
            receipt("FAIL" if issues else "PASS")
            need(not issues,"Native review issues: "+" | ".join(issues))
            result["conceptCompetition"]={"status":"PASS","scope":"total-native-art","case":data_case,"records":records,"sourceSha256":digest(source)}
            return
        # MC07: actual E05 prepared max fixture, no gameplay transactions and no repeat MC04-06 suite.
        need(data_case=="max","MC07 requires existing max fixture")
        baseline=page.evaluate("JSON.parse(localStorage.getItem('dacky-mobile-save-v1'))")
        keys=("version","profile","resources","population","levels","technologies","army","wounded","heroes","items","reports","world","d08Runtime")
        records=[];issues=[]
        def check(ok,label):
            if not ok:issues.append(label)
        def receipt(status="IN_PROGRESS"):
            (OUT/"concept-receipt.json").write_text(json.dumps({"status":status,"componentScope":"MC07","mode":"cached-preview" if preview else "native-build","previewBase":preview_base,"records":records,"issues":issues,"sourceSha256":digest(cp_path),"fixtureAudit":cp.get("audit"),"priorLock":{"run":51917479761,"artifact":17899632998}},ensure_ascii=False,indent=2),encoding="utf-8")
        def go(view):page.locator('#primary-nav [data-view="'+view+'"]').click(timeout=20000)
        def inspect_slots(selector,well):
            return page.locator(selector).evaluate_all("""(els,well)=>els.map(el=>{const a=el.querySelector(well),img=a?.querySelector('img'),r=el.getBoundingClientRect(),s=getComputedStyle(el),ws=a?getComputedStyle(a):null;return {id:el.dataset.itemId||null,slot:el.dataset.heroGearSlot||null,tier:el.dataset.itemTier||null,rank:el.dataset.itemRank||null,stars:el.dataset.itemStars||null,gems:el.dataset.itemGems||null,state:el.dataset.heroGearState||null,tip:el.dataset.gearTip||null,label:el.innerText,frame:ws?.backgroundImage.includes('data:image/')||false,fit:ws?.backgroundSize,iconFit:img?getComputedStyle(img).objectFit:null,iconLoaded:!!img&&img.complete&&img.naturalWidth>0,artIdentity:img?.dataset.itemArtId||null,border:s.borderColor,rankLabel:getComputedStyle(el,'::before').content,w:r.width,h:r.height}})""",well)
        def shot(name):
            page.screenshot(path=str(OUT/("mc07-"+name+".png")),timeout=30000)
        def record_slots(name,sel,well,expected=None):
            page.locator(sel).first.wait_for(state="visible",timeout=20000)
            page.wait_for_timeout(150)
            shot(name)
            a=inspect_slots(sel,well)
            check(bool(a) and (expected is None or len(a)==expected),name+" slot count "+str(len(a)))
            check(all(x["frame"] and x["fit"]=="contain" and x["iconFit"]=="contain" and x["iconLoaded"] for x in a),name+" frame/icon mapping")
            records.append({"screen":name,"slots":a})
            receipt()
            return a
        go("heroes")
        page.locator(".hero-dossier").first.wait_for(state="visible",timeout=20000)
        if page.locator(".hero-dossier").first.get_attribute("data-p02-hero")!="hero-01":
            page.locator('[data-select-hero="hero-01"]').first.click()
        hero=record_slots("hero-equipped",".hero-equipment-dock>.hero-equipment-slot:visible",".h01-slot-art",9)
        check(all(x["id"] and x["state"]=="equipped" for x in hero),"Max hero all nine equipped")
        check(any(int(x["rank"] or 0)>0 and "+" in x["rankLabel"] for x in hero),"Native enhancement rank display")
        first=page.locator(".hero-equipment-dock>.hero-equipment-slot:visible").first
        first.hover();page.wait_for_timeout(180);shot("hero-hover")
        page.mouse.move(0,0)
        entry=page.locator('[data-hero-workspace-entry="gear"]').first
        if entry.get_attribute("aria-expanded")!="true":entry.click()
        page.locator('[data-live-hero-tab="gear"]:visible').first.click()
        gear=record_slots("gear-grid",".p02-gear-grid>.p02-gear-cell:visible",".h01-loadout-art",9)
        check(all(x["id"] for x in gear),"Max gear grid populated")
        # Artifact cards use real data, not fabricated status.
        entry=page.locator('[data-hero-workspace-entry="gear"]').first
        if entry.get_attribute("aria-expanded")!="true":entry.click()
        page.locator('[data-live-hero-tab="artifacts"]:visible').first.click()
        page.locator('.v4-artifact-dock article[data-h01-artifact-state="equipped"]').first.wait_for(state="visible",timeout=20000)
        shot("artifacts")
        a=page.locator('.v4-artifact-dock article[data-h01-artifact-state="equipped"]').evaluate_all("""els=>els.map(el=>({id:el.dataset.itemId||null,tier:el.dataset.itemTier||null,text:el.innerText,art:[...el.querySelectorAll('img')].some(i=>i.complete&&i.naturalWidth>0)}))""")
        check(len(a)==4 and all(x["art"] for x in a),"Max artifacts four actual artworks")
        records.append({"screen":"artifacts","slots":a});receipt()
        go("inventory")
        tiles=".r3-bag-tile:visible"
        bag=record_slots("bag-full",tiles,".inv05-art-well")
        first=page.locator(tiles).first
        first.click();page.wait_for_timeout(200);shot("bag-selected")
        records.append({"screen":"bag-selected","id":first.get_attribute("data-bag-item")})
        receipt()
        close=page.locator(".r3-bag-detail[open] [data-bag-close]")
        if close.count():close.click(timeout=5000)
        # Non-mutating filter navigation: one populated equipment category if present.
        filters=page.locator("[data-bag-filter]:visible")
        gearfilter=filters.filter(has_text="Trang bị").first
        if gearfilter.count():
            gearfilter.click()
            if page.locator(tiles).count():record_slots("bag-equipment",tiles,".inv05-art-well")
        after=page.evaluate("JSON.parse(localStorage.getItem('dacky-mobile-save-v1'))")
        check(all(after.get(k)==baseline.get(k) for k in keys),"Item presentation changed saved property")
        check(not result["errors"] and not result["networkAttempts"] and not result["localDependencies"] and not result["failedRequests"],"Offline dependencies")
        receipt("FAIL" if issues else "PASS")
        need(not issues,"MC07 collected issues: "+" | ".join(issues))
        result["conceptCompetition"]={"status":"PASS","componentScope":"MC07","mode":"cached-preview" if preview else "native-build","previewBase":preview_base,"records":records,"equalKeys":list(keys),"sourceSha256":digest(cp_path),"fixtureAudit":cp.get("audit"),"noRollout":True,"visual":"HOLD_NATIVE_BUILD" if preview else "HOLD_RUNTIME_REVIEW"}
        (OUT/"concept-receipt.json").write_text(json.dumps(result["conceptCompetition"],ensure_ascii=False,indent=2),encoding="utf-8")
        return
    page.add_style_tag(content=Path("qa/premium-concepts.css").read_text(encoding="utf-8"))
    premium=os.getenv("DACKY_TIEN_GIOI_PREMIUM")=="1"
    layout=premium and os.getenv("DACKY_TIEN_GIOI_R4")=="1"
    layout_delta=layout and os.getenv("DACKY_TIEN_GIOI_R4_DELTA")=="1"
    full_review=layout and os.getenv("DACKY_TIEN_GIOI_R5")=="1"
    information_delta=full_review and layout_delta
    art_selected=information_delta and data_case=="max" and os.getenv("DACKY_R5_ART_SELECTED")=="1"
    art_competition=information_delta and data_case=="max" and (os.getenv("DACKY_R5_ART_COMPETITION")=="1" or art_selected)
    information=[]
    art_comparison=[]
    raster=premium and (layout or os.getenv("DACKY_TIEN_GIOI_R3")=="1")
    commercial=premium and (raster or os.getenv("DACKY_TIEN_GIOI_R2")=="1")
    if premium:
        import base64,re
        library=Path("presentation/tien-gioi")
        def asset_url(match):
            file=library/"assets"/match.group(1)
            return "data:image/svg+xml;base64,"+base64.b64encode(file.read_bytes()).decode("ascii")
        sheet=(library/"tokens.css").read_text(encoding="utf-8")+"\n"+(library/"components.css").read_text(encoding="utf-8")
        if commercial:
            import xml.etree.ElementTree as ET
            for art in (library/"assets").glob("r2-*.svg"):ET.parse(art)
            raw=sheet
            for name in ("jade-frame","command-strip","action","action-selected","relic-well","vital-track","ling-seal","cloud-crest"):
                raw=raw.replace("asset:"+name+".svg","asset:r2-"+name+".svg")
            commercial_sheet=re.sub(r"asset:([a-z0-9-]+\.svg)",asset_url,raw+"\n"+(library/"r2-art.css").read_text(encoding="utf-8"))
        sheet=re.sub(r"asset:([a-z0-9-]+\.svg)",asset_url,sheet)
        page.add_style_tag(content=sheet)
        if raster:
            import io,runpy,shutil
            from PIL import Image
            atlas_dir=library/"atlas-r3"
            receipt=runpy.run_path(str(atlas_dir/"bake.py"))["bake"](atlas_dir)
            atlas=Image.open(atlas_dir/"tien-gioi-r3.png").convert("RGBA")
            need(digest(atlas_dir/"tien-gioi-r3.png")==receipt["sha256"],"Raster checksum mismatch")
            sprites={}
            for name,q in receipt["sprites"].items():
                crop=atlas.crop((q["x"],q["y"],q["x"]+q["w"],q["y"]+q["h"]))
                need(crop.getbbox() is not None,"Empty raster sprite "+name)
                buf=io.BytesIO();crop.save(buf,format="PNG",optimize=True)
                sprites[name]="data:image/png;base64,"+base64.b64encode(buf.getvalue()).decode("ascii")
            raster_sheet=re.sub(r"raster:([a-z0-9-]+)",lambda m:sprites[m.group(1)],(library/"r3-art.css").read_text(encoding="utf-8"))
            if layout:
                raster_sheet+="\n"+re.sub(r"raster:([a-z0-9-]+)",lambda m:sprites[m.group(1)],(library/"r4-layout.css").read_text(encoding="utf-8"))
            shutil.copyfile(atlas_dir/"tien-gioi-r3.png",OUT/"r3-atlas.png")
            shutil.copyfile(atlas_dir/"atlas.json",OUT/"r3-atlas.json")
            result["rasterAtlas"]=receipt
        page.evaluate("document.documentElement.dataset.tienGioi='r1'")
        page.add_script_tag(content=(library/"components.js").read_text(encoding="utf-8"))
        page.evaluate("window.TienGioiPresentation.mount()")
    # The actual passive import notice must expire before comparing chrome.
    page.wait_for_timeout(4500)
    report=None if prepared else next(r for r in state["reports"] if r["id"]==115)
    if not prepared:need(report["targetKind"]=="Tiên Sơn" and len(report["rounds"])==48,"Recorded comparison fight mismatch")
    source_day=cp.get("day")
    report_id=None if prepared else 115
    # Same selected hero, same city/bag native data; no generated save grants.
    baseline=page.evaluate("JSON.parse(localStorage.getItem('dacky-mobile-save-v1'))")
    keys=("version","profile","resources","population","levels","technologies","army","wounded","heroes","items","reports","world","d08Runtime")
    records=[]
    event_only=os.getenv("DACKY_CONCEPT_EVENT_ONLY")=="1"
    hud_only=premium and os.getenv("DACKY_TIEN_GIOI_HUD_ONLY")=="1"
    def view(name):
        nav=page.locator('#primary-nav [data-view="'+name+'"]')
        nav.click(timeout=20000)
        page.wait_for_timeout(400)
        page.evaluate("document.fonts.ready")
    def shot(theme,scene,selector,keep_hover=False):
        page.locator(selector).first.wait_for(state="visible",timeout=25000)
        if premium and not keep_hover:page.mouse.move(2,2)
        page.wait_for_timeout(350)
        page.evaluate("document.fonts.ready")
        page.screenshot(path=str(OUT/(theme+"-"+scene+".png")),timeout=30000)
        metrics=page.locator(selector).first.evaluate("""el=>{const r=el.getBoundingClientRect(),nav=document.querySelector('#primary-nav').getBoundingClientRect(),btn=[...document.querySelectorAll('#scene button, .replay-theater button')].filter(x=>x.getClientRects().length&&!x.disabled);return {viewport:[innerWidth,innerHeight],scene:[Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height)],nav:[Math.round(nav.x),Math.round(nav.y),Math.round(nav.width),Math.round(nav.height)],visibleControls:btn.length,resourceValues:[...document.querySelectorAll('#resource-strip .resource-value')].map(n=>n.textContent),heroName:document.querySelector('.hero-name')?.textContent||null,decodedVisibleImages:[...el.querySelectorAll('img')].filter(x=>x.getClientRects().length&&x.complete&&x.naturalWidth>0).length}}""")
        records.append({"concept":theme,**metrics,"sceneBounds":metrics["scene"],"scene":scene})
        (OUT/"concept-receipt.json").write_text(json.dumps({"status":"IN_PROGRESS","sourceDay":127,"reportId":115,"records":records},ensure_ascii=False,indent=2),encoding="utf-8")
    def information_snapshot(locator, name):
        # Text is recorded together with native disabled states and actual scroll geometry.
        # Never execute a gameplay command or infer a missing quote.
        info=locator.evaluate("""el=>({text:el.innerText,buttons:[...el.querySelectorAll('button')].filter(b=>b.getClientRects().length).map(b=>({label:b.innerText||b.getAttribute('aria-label')||'',disabled:b.disabled,tip:b.getAttribute('data-native-tip')||b.title||''})),tips:[...el.querySelectorAll('[data-native-tip]')].filter(n=>n.getClientRects().length).map(n=>n.getAttribute('data-native-tip')),scroll:[el,...el.querySelectorAll('*')].filter(n=>n.clientHeight>0&&n.scrollHeight>n.clientHeight+2&&/auto|scroll/.test(getComputedStyle(n).overflowY)).map(n=>({className:String(n.className),client:n.clientHeight,height:n.scrollHeight,top:n.scrollTop}))})""")
        information.append({"name":name,**info})
        (OUT/"information-partial.json").write_text(json.dumps({"case":data_case,"audit":cp.get("audit"),"records":information},ensure_ascii=False,indent=2),encoding="utf-8")
        return info
    def information_disclosures(theme, tab, root):
        details=root.locator("details")
        # Native click only. Parents remain open while inspecting nested disclosures.
        for i in range(details.count()):
            d=details.nth(i); summary=d.locator("summary").first
            if not summary.count() or not summary.is_visible():continue
            if d.get_attribute("open") is None:summary.click(timeout=15000)
            if d.get_attribute("open") is None:
                information.append({"name":tab+"-disclosure-"+str(i),"status":"HOLD","reason":"native summary did not stay open"})
                continue
            d.evaluate("el=>el.setAttribute('data-r5-inspect-current','1')")
            info=information_snapshot(d,tab+"-disclosure-"+str(i))
            # Capture the bottom of expanded content rather than the already-captured summary.
            d.evaluate("""el=>{const last=[...el.querySelectorAll('*')].filter(n=>n.getClientRects().length&&n.textContent.trim()).pop()||el;last.scrollIntoView({block:'end',inline:'nearest'});}""")
            shot(theme,"info-"+tab+"-"+str(i),"[data-r5-inspect-current]")
            records[-1]["content"]=info["text"]
            d.evaluate("el=>el.removeAttribute('data-r5-inspect-current')")
    def information_scroll(theme,tab,root):
        panel=root.locator(".hero-card-info").first
        if not panel.count():return
        geometry=panel.evaluate("el=>({client:el.clientHeight,height:el.scrollHeight,top:el.scrollTop})")
        if geometry["height"]<=geometry["client"]+2:return
        panel.evaluate("el=>el.scrollTop=0")
        rect=panel.bounding_box()
        page.mouse.move(rect["x"]+rect["width"]/2,rect["y"]+rect["height"]/2)
        page.mouse.wheel(0,geometry["height"]+100)
        page.wait_for_timeout(250)
        after=panel.evaluate("el=>({client:el.clientHeight,height:el.scrollHeight,top:el.scrollTop})")
        information.append({"name":tab+"-scroll","before":geometry,"after":after,"status":"PASS" if after["top"]>0 else "HOLD"})
        shot(theme,"scroll-"+tab,".hero-dossier")
        panel.evaluate("el=>el.scrollTop=0")
    phases=[("celestial-r5-information","r3")] if information_delta else [("celestial-r5","r3")] if full_review else [("celestial-r4","r3")] if layout else [("celestial-r3","r3")] if raster else [("celestial-r11","r11"),("celestial-r2","r2")] if commercial else [(t,"normal") for t in (("celestial",) if premium else ("imperial","celestial","obsidian"))]
    for theme,phase in phases:
        page.evaluate("(t)=>document.documentElement.dataset.dackyConcept=t","celestial" if commercial else theme)
        if commercial:
            hud_only=phase=="r11"
            if phase in ("r2","r3"):
                page.add_style_tag(content=commercial_sheet)
                page.evaluate("document.documentElement.dataset.tienGioiArt='r2'")
                if raster:
                    page.add_style_tag(content=raster_sheet)
                    page.evaluate("document.documentElement.dataset.tienGioiArt='r3'")
                    if layout:page.evaluate("document.documentElement.dataset.tienGioiLayout='r4'")
                    if full_review:
                        page.add_style_tag(content=re.sub(r"raster:([a-z0-9-]+)",lambda m:sprites[m.group(1)],(library/"r5-beauty.css").read_text(encoding="utf-8")))
                        page.evaluate("document.documentElement.dataset.tienGioiR5='1'")
        if information_delta and data_case=="combat":
            # Existing delta already captured earned hero, city and bag information.
            # Resume only the missing replay inspector via its visible squad controls.
            pass
        elif information_delta and prepared:
            def hero_tab(group,tab):
                entry=page.locator('[data-hero-workspace-entry="'+group+'"]').first
                if entry.get_attribute("aria-expanded")!="true":entry.click(timeout=20000)
                page.locator('[data-live-hero-tab="'+tab+'"]:visible,[data-hero-v2-sub="'+tab+'"]:visible').first.click(timeout=20000)
                return page.locator(".hero-dossier").first
            def forge_review(root):
                for name in ("enhance","star","socket","repair"):
                    op=root.locator('.native-forge-actions>[data-forge-operation="'+name+'"]').first
                    if op.get_attribute("open") is None:op.locator("summary").click(timeout=15000)
                    op.locator("summary").scroll_into_view_if_needed()
                    shot(theme,data_case+"-forge-"+name,'.native-forge-actions>[data-forge-operation="'+name+'"][open]')
                    info=information_snapshot(op,data_case+"-forge-"+name)
                    records[-1]["content"]=info["text"]
                    if op.get_attribute("open") is not None:op.locator("summary").click()
            view("heroes")
            if art_competition:
                # Compare only the three selected galleries on the same deterministic Max Data.
                need(digest(cp_path)=="d2eb27bc7960c3185e88c63b3cc30036cd7423fe15881977e0cdcc232d34c01b","Competition source differs from CI51893168777")
                need(page.locator(".hero-dossier").first.get_attribute("data-p02-hero")=="hero-01","Unexpected competition hero")
                def semantics(root):
                    return root.evaluate("""el=>({text:el.textContent.replace(/\\s+/g,' ').trim(),controls:[...el.querySelectorAll('button,input,select,summary')].map(n=>({tag:n.tagName,label:n.textContent.replace(/\\s+/g,' ').trim(),action:n.dataset.action||'',disabled:!!n.disabled,aria:n.getAttribute('aria-label')||'',tip:n.getAttribute('data-native-tip')||'',shown:!!n.getClientRects().length})),tips:[...el.querySelectorAll('[data-native-tip]')].map(n=>n.dataset.nativeTip),choices:[...el.querySelectorAll('.h01-ga-choice')].map(n=>({label:n.textContent.trim(),pressed:n.getAttribute('aria-pressed')}))})""")
                for group,tab in (("stats","titles"),("skills","skills"),("skills","matrix")):
                    page.evaluate("delete document.documentElement.dataset.r5Competition")
                    root=hero_tab(group,tab)
                    gallery=root.locator('[data-h01-gallery="'+tab+'"]').first
                    gallery.wait_for(state="visible",timeout=15000)
                    first=gallery.locator(".h01-ga-choice:visible").first
                    if first.get_attribute("aria-pressed")!="true":first.click()
                    oracle=semantics(root)
                    for variant in (("selected",) if art_selected else ("a","b")):
                        page.evaluate("(v)=>document.documentElement.dataset.r5Competition=v",variant)
                        page.evaluate("""()=>document.querySelectorAll('.hero-dossier *').forEach(n=>{if(n.scrollTop)n.scrollTop=0;})""")
                        shot("r5-art-"+variant,tab,".hero-dossier")
                        current=semantics(root)
                        need(current==oracle,"Native information changed "+variant+" "+tab)
                        geometry=gallery.evaluate("""el=>{const rect=n=>{const r=n.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height}};const stage=el.querySelector('.h01-ga-stage'),rail=el.querySelector('.h01-ga-rail');return {stage:rect(stage),rail:rect(rail),columns:getComputedStyle(el).gridTemplateColumns,areas:getComputedStyle(el).gridTemplateAreas,choices:[...rail.querySelectorAll('.h01-ga-choice')].map(rect)}}""")
                        need(geometry["stage"]["w"]>0 and geometry["rail"]["w"]>0,"Gallery geometry empty")
                        if variant in ("a","selected"):need(geometry["stage"]["x"]<geometry["rail"]["x"],"A stage not left of rail")
                        else:need(geometry["stage"]["y"]>=geometry["rail"]["y"]+geometry["rail"]["h"]-2,"B stage overlaps rail")
                        records[-1]["galleryGeometry"]=geometry
                        records[-1]["nativeSemanticsEqual"]=True
                        information_snapshot(root,"competition-"+variant+"-"+tab)
                        entry_record={"variant":variant,"workspace":tab,"semanticParity":True,"geometry":geometry}
                        if art_selected:
                            # Native primary CTA and pagination first-fold reachability, not merely DOM visibility.
                            controls=gallery.locator('.h01-ga-detail-grid :is([data-action="claimHeroTitle"],[data-action="learnCombatSkill"],[data-action="upgradeCombatSkill"],[data-action="useMatrix"],[data-action="switchMatrix"]):visible')
                            need(controls.count()>0,"Missing primary native action "+tab)
                            def clip_probe(loc):
                                return loc.evaluate("""el=>{let r=el.getBoundingClientRect(),top=0,bottom=document.querySelector('#primary-nav').getBoundingClientRect().top,left=0,right=innerWidth;for(let p=el.parentElement;p;p=p.parentElement){let s=getComputedStyle(p),q=p.getBoundingClientRect();if(/auto|scroll|hidden|clip/.test(s.overflowY)){top=Math.max(top,q.top);bottom=Math.min(bottom,q.bottom)}if(/auto|scroll|hidden|clip/.test(s.overflowX)){left=Math.max(left,q.left);right=Math.min(right,q.right)}}return {y:r.y,h:r.height,top,bottom,fullyVisible:r.top>=top-2&&r.bottom<=bottom+2&&r.left>=left-2&&r.right<=right+2,label:el.innerText,disabled:el.disabled}}""")
                            cta=clip_probe(controls.first)
                            entry_record["primaryActionFirstFold"]=cta
                            pager=root.locator('.catalog-pages:visible').first
                            if pager.count():entry_record["paginationFirstFold"]=clip_probe(pager)
                            sc=root.evaluate("""el=>{const n=[...el.querySelectorAll('*')].filter(n=>n.clientHeight>10&&n.scrollHeight>n.clientHeight+2&&/auto|scroll/.test(getComputedStyle(n).overflowY)).sort((a,b)=>(b.scrollHeight-b.clientHeight)-(a.scrollHeight-a.clientHeight))[0];if(!n)return null;n.setAttribute('data-r5-wheel','1');let r=n.getBoundingClientRect();return {client:n.clientHeight,height:n.scrollHeight,top:n.scrollTop,x:r.x+r.width/2,y:r.y+r.height/2}}""")
                            if sc:
                                scroll_el=root.locator('[data-r5-wheel="1"]')
                                page.mouse.move(sc["x"],sc["y"])
                                page.mouse.wheel(0,sc["height"]+100)
                                page.wait_for_timeout(350)
                                end=scroll_el.evaluate("el=>({top:el.scrollTop,client:el.clientHeight,height:el.scrollHeight})")
                                need(end["top"]>0 and end["top"]+end["client"]>=end["height"]-5,"Native wheel cannot reach bottom "+tab)
                                entry_record["wheel"]={"before":sc,"after":end,"status":"PASS"}
                                shot("r5-selected-scroll",tab,".hero-dossier")
                                information_snapshot(root,"selected-scroll-"+tab)
                                page.mouse.wheel(0,-sc["height"]-100)
                                page.wait_for_timeout(350)
                                scroll_el.evaluate("el=>el.removeAttribute('data-r5-wheel')")
                            else:entry_record["wheel"]={"status":"FIT_NO_SCROLL"}
                            need(semantics(root)==oracle,"Selected scroll changed information "+tab)
                            # Evidence only: first-fold flags remain reviewable, do not mislabel as PASS.
                        art_comparison.append(entry_record)
                    # One native selection change, no player transaction; verify both alternatives retain access.
                    last=gallery.locator(".h01-ga-choice:visible").last
                    last.click(timeout=15000)
                    need(last.get_attribute("aria-pressed")=="true","Gallery choice did not select "+tab)
                    alternate=semantics(root)
                    need(alternate["choices"]!=oracle["choices"],"Choice content unchanged "+tab)
                    for variant in (("selected",) if art_selected else ("a","b")):
                        page.evaluate("(v)=>document.documentElement.dataset.r5Competition=v",variant)
                        need(semantics(root)==alternate,"Alternate choice information changed "+variant+" "+tab)
                    first.click(timeout=15000)
                page.evaluate("delete document.documentElement.dataset.r5Competition")
            elif data_case=="max":
                # Default dossier already selects hero-01; the roster popover is closed.
                dossier=page.locator(".hero-dossier").first
                dossier.wait_for(state="visible",timeout=15000)
                need(dossier.get_attribute("data-p02-hero")=="hero-01","Unexpected default max hero")
                information_snapshot(dossier,"max-initial-hero")
                for group,tabs in (("stats",("stats","titles")),("growth",("growth","refinement","path","potential")),("gear",("gear","artifacts")),("skills",("skills","matrix")),("formation",("formation","specialty"))):
                    for tab in tabs:
                        root=hero_tab(group,tab)
                        shot(theme,"max-"+tab,".hero-dossier")
                        information_snapshot(root,"workspace-"+tab)
                        if tab=="gear":
                            need(root.locator('.p02-gear-grid [data-hero-gear-state="equipped"]').count()==9,"Max gear display incomplete")
                            # New full-data cap visuals only; prior available forge case is accepted.
                            forge_review(root)
                        if tab=="artifacts":
                            need(root.locator('[data-h01-artifact-state="equipped"]').count()==4,"Max artifact display incomplete")
                        # Capture new max-specific expanded states without re-running transactions.
                        detail=root.locator("details:visible")
                        for k in range(detail.count()):
                            d=detail.nth(k)
                            summary=d.locator("summary").first
                            if not summary.count() or not summary.is_visible():continue
                            if d.get_attribute("open") is None:summary.click(timeout=15000)
                            if d.get_attribute("open") is not None:
                                information_snapshot(d,"max-"+tab+"-expanded-"+str(k))
                        if tab in ("path","specialty","stats","potential","skills","artifacts"):
                            shot(theme,"max-expanded-"+tab,".hero-dossier")
                        # Inspect actual scroll containers, not an assumed outer wrapper.
                        scrolls=root.evaluate("""el=>[el,...el.querySelectorAll('*')].filter(n=>n.clientHeight>0&&n.scrollHeight>n.clientHeight+2&&/auto|scroll/.test(getComputedStyle(n).overflowY)).map(n=>({className:String(n.className),client:n.clientHeight,height:n.scrollHeight}))""")
                        if scrolls:
                            moved=root.evaluate("""el=>{const nodes=[el,...el.querySelectorAll('*')].filter(n=>n.clientHeight>0&&n.scrollHeight>n.clientHeight+2&&/auto|scroll/.test(getComputedStyle(n).overflowY));return nodes.map(n=>{n.scrollTop=n.scrollHeight;return {className:String(n.className),top:n.scrollTop,client:n.clientHeight,height:n.scrollHeight}})}""")
                            shot(theme,"max-scroll-"+tab,".hero-dossier")
                            information.append({"name":tab+"-scroll","before":scrolls,"after":moved})
                    # Native tab navigation resets panel; no gameplay action.
                view("city");shot(theme,"max-city",".city174-stage")
                information_snapshot(page.locator(".city174-stage").first,"max-city")
                view("inventory");shot(theme,"max-bag",".r3-inventory")
                information_snapshot(page.locator(".r3-inventory").first,"max-bag")
                filters=page.locator("[data-bag-filter]:visible").evaluate_all("els=>els.map(e=>e.dataset.bagFilter)")
                for group in filters:
                    if group=="all":continue
                    page.locator('[data-bag-filter="'+group+'"]:visible').first.click()
                    tile=page.locator("[data-bag-item]:visible").first
                    if not tile.count():continue
                    tile.click(timeout=15000)
                    bag=page.locator(".r3-bag-detail:visible").first
                    bag.wait_for(timeout=15000)
                    shot(theme,"max-bag-"+group,".r3-bag-detail:visible")
                    information_snapshot(bag,"max-bag-"+group)
                    bag.locator("[data-bag-close]").click()
            else:
                root=hero_tab("gear","gear")
                shot(theme,"forge-selected",".hero-dossier")
                forge_review(root)
            after=page.evaluate("JSON.parse(localStorage.getItem('dacky-mobile-save-v1'))")
            need(all(after.get(k)==baseline.get(k) for k in keys),"Prepared preview changed persisted property")
            continue
        elif information_delta:
            # CI51890716937 already owns all 25 R5 overview captures.
            # This delta inspects only additional native information and altered scroll layout.
            view("city")
            page.locator('.city174-map-tools [data-action="cityDirectory"]').click()
            page.locator('.city174-building-tile[data-building="farm"]').click()
            city=page.locator(".art01-inspector:visible").first
            city.wait_for(timeout=15000)
            shot(theme,"city-inspector",".art01-inspector:visible")
            records[-1]["content"]=information_snapshot(city,"city-farm")["text"]
            information_disclosures(theme,"city",city)
            city.locator('[data-action="cityClose"]').click()
            view("heroes")
            for group,tabs in (("stats",("stats","titles")),("growth",("growth","refinement","path","potential")),("gear",("gear","artifacts")),("skills",("skills","matrix")),("formation",("formation","specialty"))):
                entry=page.locator('[data-hero-workspace-entry="'+group+'"]').first
                if entry.get_attribute("aria-expanded")!="true":entry.click(timeout=20000)
                for tab in tabs:
                    control=page.locator('[data-live-hero-tab="'+tab+'"]:visible,[data-hero-v2-sub="'+tab+'"]:visible').first
                    control.click(timeout=20000)
                    root=page.locator(".hero-dossier").first
                    root.wait_for(timeout=15000)
                    information_snapshot(root,"workspace-"+tab)
                    if tab=="titles":
                        shot(theme,"titles-compact",".hero-dossier")
                    information_disclosures(theme,tab,root)
                    information_scroll(theme,tab,root)
                    if tab=="skills":
                        skill=root.locator("[data-h01-open-skill]:visible").first
                        if skill.count():
                            skill.click(timeout=15000)
                            dialog=page.locator("dialog[open]:visible").last
                            dialog.wait_for(timeout=15000)
                            shot(theme,"skill-profile","dialog[open]:visible")
                            information_snapshot(dialog,"skill-profile")
                            page.keyboard.press("Escape")
                            dialog.wait_for(state="hidden",timeout=10000)
            view("inventory")
            for item in page.locator("[data-bag-item]:visible").all():
                item_id=item.get_attribute("data-bag-item")
                if not item_id:continue
                tile=page.locator('[data-bag-item="'+item_id+'"]:visible').first
                if not tile.count():continue
                tile.click(timeout=15000)
                bag=page.locator(".r3-bag-detail:visible").first
                bag.wait_for(timeout=15000)
                shot(theme,"bag-"+item_id,".r3-bag-detail:visible")
                records[-1]["content"]=information_snapshot(bag,"bag-"+item_id)["text"]
                information_disclosures(theme,"bag-"+item_id,bag)
                bag.locator("[data-bag-close]").click()
        elif hud_only:
            view("heroes")
            gear_group=page.locator('[data-hero-workspace-entry="gear"]').first
            if gear_group.get_attribute("aria-expanded")!="true":gear_group.click(timeout=20000)
            cell=page.locator('[data-hero-gear-slot="weapon"]:visible').first
            cell.hover(timeout=15000)
            tip=page.locator(".native-tooltip:visible,.gear-tooltip:visible").first
            tip.wait_for(timeout=15000)
            shot(theme,"07-tooltip",".native-tooltip:visible,.gear-tooltip:visible",keep_hover=True)
            cell.click(timeout=15000)
            dialog=page.locator("#hero-gear-action-dialog[open]")
            dialog.wait_for(timeout=15000)
            shot(theme,"08-modal","#hero-gear-action-dialog[open]")
            page.keyboard.press("Escape")
            dialog.wait_for(state="hidden",timeout=10000)
        elif premium or not event_only:
            if not layout_delta:view("city");shot(theme,"01-city",".city174-stage")
            view("heroes")
            stats=page.locator('[data-hero-workspace-entry="stats"]')
            if stats.count() and stats.first.get_attribute("aria-expanded")!="true":stats.first.click()
            shot(theme,"02-hero",".hero-dossier")
            gear_group=page.locator('[data-hero-workspace-entry="gear"]').first
            if gear_group.get_attribute("aria-expanded")!="true":gear_group.click(timeout=20000)
            gear=page.locator('[data-live-hero-tab="gear"]:visible')
            if gear.count() and gear.first.get_attribute("aria-pressed")!="true":gear.first.click(timeout=20000)
            shot(theme,"03-gear",".p02-gear-grid")
            if layout:
                geometry=page.locator(".p02-gear-grid").first.evaluate("""el=>({slots:el.querySelectorAll(".p02-gear-cell").length,cols:getComputedStyle(el).gridTemplateColumns,well:el.querySelector(".h01-loadout-art").getBoundingClientRect().width,operations:document.querySelectorAll(".native-forge-actions>.inv09-forge-operation").length,selectedArt:document.querySelector(".native-forge-item>img")?.getBoundingClientRect().width})""")
                need(geometry["slots"]==9 and geometry["operations"]==4 and geometry["well"]>=50 and geometry["selectedArt"]>=110,"R4 native treasury layout not applied")
                records[-1]["treasuryGeometry"]=geometry
                if layout_delta:
                    overlap=page.locator(".p02-gear-grid").first.evaluate("""el=>{const cells=[...el.querySelectorAll(".p02-gear-cell")].map(n=>n.getBoundingClientRect());return cells.slice(0,6).some((r,i)=>r.bottom>cells[i+3].top+1)}""")
                    need(not overlap,"Overlapping treasury rows")
                operation=page.locator(".native-forge-actions>[data-forge-operation=\"enhance\"]")
                operation.locator("summary").click()
                need(operation.get_attribute("open") is not None,"Native disclosure did not open")
                operation.locator("summary").click()
            if full_review:
                for name in ("enhance","star","socket","repair"):
                    op=page.locator('.native-forge-actions>[data-forge-operation="'+name+'"]').first
                    if op.get_attribute("open") is None:op.locator("summary").click()
                    op.locator("summary").scroll_into_view_if_needed()
                    shot(theme,"forge-"+name,'.native-forge-actions>[data-forge-operation="'+name+'"][open]')
                    records[-1]["content"]=op.inner_text()
                    if op.get_attribute("open") is not None:op.locator("summary").click()
                for group,tabs in (("stats",("stats","titles")),("growth",("growth","refinement","path","potential")),("gear",("artifacts",)),("skills",("skills","matrix")),("formation",("formation","specialty"))):
                    entry=page.locator('[data-hero-workspace-entry="'+group+'"]').first
                    if entry.get_attribute("aria-expanded")!="true":entry.click()
                    for tab in tabs:
                        control=page.locator('[data-live-hero-tab="'+tab+'"]:visible,[data-hero-v2-sub="'+tab+'"]:visible').first
                        control.click()
                        shot(theme,"workspace-"+tab,".hero-dossier")
                        records[-1]["content"]=page.locator(".hero-dossier").first.inner_text()
                        if tab=="stats":
                            for detail in (".hero-personal-stat-disclosure",".hero-overview-growth",".native-r7-input-details"):
                                d=page.locator(detail).first
                                if d.get_attribute("open") is None:d.locator("summary").click()
                                d.locator("summary").scroll_into_view_if_needed()
                                shot(theme,"expanded-"+detail[1:],detail)
                                records[-1]["content"]=d.inner_text()
                                if d.get_attribute("open") is not None:d.locator("summary").click()
                gear_group=page.locator('[data-hero-workspace-entry="gear"]').first
                if gear_group.get_attribute("aria-expanded")!="true":gear_group.click()
                page.locator('[data-live-hero-tab="gear"]:visible').first.click()
            if layout_delta:
                after=page.evaluate("JSON.parse(localStorage.getItem('dacky-mobile-save-v1'))")
                need(all(after.get(k)==baseline.get(k) for k in keys),"Preview changed earned property")
                continue
            if commercial:
                cell=page.locator('[data-hero-gear-slot="weapon"]:visible').first
                cell.hover(timeout=15000)
                shot(theme,"07-tooltip",".native-tooltip:visible,.gear-tooltip:visible",keep_hover=True)
                cell.click(timeout=15000)
                dialog=page.locator("#hero-gear-action-dialog[open]")
                dialog.wait_for(timeout=15000)
                shot(theme,"08-modal","#hero-gear-action-dialog[open]")
                page.keyboard.press("Escape")
                dialog.wait_for(state="hidden",timeout=10000)
            view("inventory");shot(theme,"04-bag",".r3-inventory")
        view("reports")
        button=page.locator('[data-action="battleReplay"][data-report="115"]')
        # The existing reports view may hide cards behind a filter; never change report content.
        if not button.is_visible():
            choice=page.locator('[data-p10-report-choice="115"]')
            if not choice.is_visible():
                search=page.locator('.native-r3-report-tools input[type="search"]')
                if search.count():search.fill(report["target"])
            if choice.is_visible():choice.click(timeout=20000)
        button.click(timeout=20000)
        replay=page.locator(".replay-theater");replay.wait_for(state="visible",timeout=30000)
        play=replay.locator("[data-replay-play]")
        if "Tạm dừng" in play.inner_text():play.click()
        # Select round 2, containing actual artifact events, and seek same relative time.
        while int(replay.locator("[data-replay-round]").get_attribute("data-replay-round"))<2:
            replay.locator("[data-replay-next]").click()
        if "Tạm dừng" in play.inner_text():play.click()
        scrub=replay.locator(".combat-scrub")
        if premium or event_only:
            # Exact source event #13, Ấn Liệt Ôn. Native battleTimeline:
            # initiative 340 + artifact 1250 + modifier 340 + 500ms into cast.
            cast=next(e for e in report["rounds"][1]["events"] if e.get("seq")==13)
            need(cast["type"]=="artifactCast" and str(cast["artifactId"])=="5005","Recorded cast mismatch")
            # Small UI feedback component consumes actual native timeline metadata.
            # No generated combat event; no manipulation of sprites/canvas/state.
            page.evaluate("""events=>{const theater=document.querySelector('.replay-theater'),field=theater.querySelector('.p5-premium-field'),header=theater.querySelector('.battle-header');const cue=document.createElement('div');cue.className='pc-cast-cue';cue.dataset.active='0';cue.innerHTML='<i class="pc-cast-ornament" aria-hidden="true"></i><span><small class="pc-cast-label"></small><b class="pc-cast-name"></b></span><strong class="pc-cast-mp"></strong>';header.append(cue);const bySeq=new Map(events.filter(e=>e.type==='artifactCast').map(e=>[String(e.seq),e]));let last='';function sync(){const e=bySeq.get(field.dataset.timelineSeq),valid=e&&String(e.artifactId)===field.dataset.visualArtifact,key=valid?String(e.seq):'';if(key===last)return;last=key;cue.dataset.active=key?'1':'0';if(!valid)return;cue.dataset.seq=key;cue.dataset.artifact=String(e.artifactId);cue.querySelector('.pc-cast-label').textContent=e.side===0?'QUÂN TA · PHÁP BẢO':'QUÂN ĐỊCH · PHÁP BẢO';cue.querySelector('.pc-cast-name').textContent=e.name||('#'+e.artifactId);cue.querySelector('.pc-cast-mp').textContent=Number.isFinite(e.manaCost)?'−'+e.manaCost+' MP':'';}new MutationObserver(sync).observe(field,{attributes:true,attributeFilter:['data-timeline-seq','data-visual-artifact']});sync();}""",report["rounds"][1]["events"])
            scrub.evaluate("el=>{el.value='2430';el.dispatchEvent(new Event('input',{bubbles:true}));}")
            page.wait_for_function("document.querySelector('.replay-theater .p5-premium-field')?.dataset.timelineSeq==='13'&&document.querySelector('.pc-cast-cue')?.dataset.active==='1'&&document.querySelector('.pc-cast-cue')?.dataset.artifact==='5005'",timeout=15000)
            if hud_only or commercial:
                need(replay.locator(".fidelity-roster.ally>.native-battle-vitals").is_visible() and replay.locator(".fidelity-roster.enemy>.native-battle-vitals").is_visible(),"Missing native active HP/MP")
            if information_delta:
                for side in ("ally","enemy"):
                    roster=replay.locator(".fidelity-roster."+side)
                    details=roster.locator(".r10-roster-details")
                    chip=roster.locator("[data-squad-inspect]:visible").first
                    chip.wait_for(timeout=15000)
                    chip.hover(timeout=10000)
                    tip=page.locator(".native-tooltip:visible,.gear-tooltip:visible").first
                    if tip.count():
                        shot(theme,"combat-"+side+"-tooltip",".native-tooltip:visible,.gear-tooltip:visible",keep_hover=True)
                        information_snapshot(tip,"combat-"+side+"-tooltip")
                    chip.click(timeout=15000)
                    details.wait_for(state="visible",timeout=15000)
                    need(details.get_attribute("open") is not None,"Missing roster disclosure "+side)
                    shot(theme,"combat-"+side+"-inspector",".fidelity-roster."+side+" .r10-roster-details[open]")
                    records[-1]["content"]=information_snapshot(details,"combat-"+side)["text"]
                    if details.locator("summary").is_visible():details.locator("summary").click()
            else:
                shot(theme,"09-cast-hud" if hud_only else "06-cast-event",".replay-theater")
            if hud_only or commercial:
                records[-1]["vitals"]=replay.locator(".fidelity-roster>.native-battle-vitals").all_inner_texts()
            records[-1]["cueText"]=replay.locator(".pc-cast-cue").inner_text()
            records[-1]["sampleMs"]=2430
            need("Ấn Liệt Ôn" in records[-1]["cueText"] and "57 MP" in records[-1]["cueText"],"Wrong event data")
        else:
            scrub.evaluate("el=>{el.value=String(Math.floor(Number(el.max)*.45));el.dispatchEvent(new Event('input',{bubbles:true}));}")
            shot(theme,"05-combat",".replay-theater")
        records[-1].update(replayRound=replay.locator("[data-replay-round]").get_attribute("data-replay-round"),reportId=report["id"],field=replay.locator(".p5-premium-field").evaluate("el=>({phase:el.dataset.contactPhase,artifact:el.dataset.visualArtifact,timeline:el.dataset.timelineSeq})"))
        replay.locator("[data-replay-close]").click()
        # Check exact persisted property after each concept, without advancing simulation.
        after=page.evaluate("JSON.parse(localStorage.getItem('dacky-mobile-save-v1'))")
        need(all(after.get(k)==baseline.get(k) for k in keys),"Preview changed earned property "+theme)
        (OUT/"concept-receipt.json").write_text(json.dumps({"status":"IN_PROGRESS","sourceDay":127,"reportId":115,"records":records},ensure_ascii=False,indent=2),encoding="utf-8")
    if information_delta:
        names={x["name"] for x in information}
        expected={"workspace-"+tab for tab in ("stats","titles","growth","refinement","path","potential","gear","artifacts","skills","matrix","formation","specialty")}
        if data_case=="combat":
            need({"combat-ally","combat-enemy"}.issubset(names),"Missing combat inspector")
        elif art_competition:
            if art_selected:
                need(len(art_comparison)==3 and 3<=len(records)<=6,"Incomplete selected art receipt")
                need({"competition-selected-"+t for t in ("titles","skills","matrix")}.issubset(names),"Missing selected workspace")
            else:
                need(len(art_comparison)==6 and len(records)==6,"Incomplete art competition")
                need({"competition-"+v+"-"+t for v in ("a","b") for t in ("titles","skills","matrix")}.issubset(names),"Missing competition receipt")
        elif data_case=="max":
            need(expected.issubset(names) and {"max-city","max-bag"}.issubset(names),"Missing full-data workspace")
        elif data_case=="forge":
            need({"forge-forge-"+k for k in ("enhance","star","socket","repair")}.issubset(names),"Missing forge operations")
        else:
            need(expected.issubset(names),"Missing R5 information workspace")
            need({"city-farm","combat-ally","combat-enemy"}.issubset(names),"Missing information inspector")
            need(any(x.startswith("bag-") for x in names),"Missing bag information")
    else:
        need(len(records)==(25 if full_review else 2 if layout_delta else 7 if raster else 10 if commercial else 3 if hud_only else 5 if premium else 3 if event_only else 15),"Missing comparison views")
    need(not result["errors"] and not result["networkAttempts"] and not result["localDependencies"] and not result["failedRequests"],"Browser errors or external dependencies")
    result["conceptCompetition"]={"status":"PASS","premium":premium,"commercialR2":commercial,"rasterR3":raster,"layoutR4":layout,"sourceDay":source_day,"sourceSha256":digest(cp_path),"reportId":report_id,"records":records,"equalKeys":list(keys),"designOnly":True,"case":data_case,"preparedAudit":cp.get("audit"),"provenance":cp.get("provenance","earned day127")}
    if information_delta:
        result["conceptCompetition"]["informationDelta"]={"baselineRun":51890716937,"baselineArtifact":17889846406,"deltaArtifact":17888899634,"records":information,"acceptance":"HOLD_PENDING_HUMAN_VISUAL_AND_FULL_DATA","readOnly":True}
    if art_competition:
        result["conceptCompetition"]["artComparison"]={"baselineRun":51893168777,"baselineArtifact":17889934500,"sameSourceSha256":digest(cp_path),"variants":["selected"] if art_selected else ["a","b"],"comparisons":art_comparison,"winner":{"titles":"a","skills":"a","matrix":"a"} if art_selected else None,"acceptance":"HOLD_SELECTED_RUNTIME_VISUAL_REVIEW" if art_selected else "HOLD_VISUAL_REVIEW","noRollout":True}
        if art_selected:result["conceptCompetition"]["artComparison"].update(selectionRun=51894376102,selectionArtifact=17890798431)
    (OUT/"concept-receipt.json").write_text(json.dumps(result["conceptCompetition"],ensure_ascii=False,indent=2),encoding="utf-8")


def outer_civic_release(page,result):
    from datetime import datetime, timezone
    report={"status":"FAIL","checks":[]}
    result["outerCivic"]=report
    def check(ok,label):
        need(ok,label)
        report["checks"].append(label)
    page.clock.set_fixed_time(datetime.now(timezone.utc))
    page.locator('form[data-form="new-game"]').wait_for(timeout=60000)
    page.locator('#new-city-name').fill('Ngoai thanh QA')
    page.locator('form[data-form="new-game"] button').click()
    page.locator('.city174-stage').wait_for(timeout=60000)
    def saved():
        return page.evaluate("JSON.parse(localStorage.getItem('dacky-mobile-save-v1'))")
    page.locator('.art06-zone-tabs [data-zone="outer"]').click()
    page.locator('.city-extra-plot[data-unlocked="true"][data-occupied="false"]').first.click()
    picker=page.locator('.city-plot-picker:visible')
    picker.wait_for(timeout=15000)
    cards=picker.locator('.city-plot-type')
    ids=cards.evaluate_all("(xs)=>xs.map(e=>e.dataset.building)")
    labels=cards.locator('b').all_text_contents()
    check(ids==['farm','grove','mine','foundryfield'],'exact four construction choices: '+str(ids))
    check(labels==['Ruộng lúa','Trại gỗ','Mỏ đá','Mỏ đồng'],'exact source family labels: '+str(labels))
    report["choices"]=labels
    capture(page,path=str(OUT/'outer-four-choices.png'),animations='disabled')
    picker.locator('[data-building="grove"]').click()
    confirm=page.locator('.art01-inspector:visible [data-action="upgradePlot"][data-building="grove"]')
    check(confirm.count()==1 and confirm.is_enabled(),'actual new wood construction available')
    capture(page,path=str(OUT/'outer-wood-decision.png'),animations='disabled')
    confirm.click()
    page.wait_for_function("()=>{const s=JSON.parse(localStorage.getItem('dacky-mobile-save-v1'));return [s.queues.construction,...Object.values(s.queues.extraConstruction||{})].some(q=>q?.buildingId==='grove')}",timeout=20000)
    check(saved()['version']==4,'real paid wood construction persisted')
    close=page.locator('.art01-inspector:visible [data-action="cityClose"]')
    if close.count(): close.click()
    page.locator('.city-management-drawer > summary').click()
    page.locator('#native-city-tab-governor').click(timeout=15000)
    page.locator('[data-civic-card="bless"]').wait_for(timeout=15000)
    check(page.locator('[data-civic-action="sacrifice"]').is_disabled(),'unsupported sacrifice disabled')
    check(page.locator('[data-civic-action="disciplineLabor"]').is_disabled(),'unsupported discipline disabled')
    prior=saved()
    page.locator('[data-civic-action="bless"]').click()
    page.wait_for_function("()=>Number(JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).gameplay.civicReadyAt)>Date.now()",timeout=20000)
    after=saved()
    check(after['morale']==min(100,prior['morale']+5) and after['resources']['gold']==prior['resources']['gold']-30,'actual paid blessing +5 morale')
    check(page.locator('[data-civic-action="settlePopulation"]').is_disabled() and page.locator('[data-civic-action="relieveLabor"]').is_disabled(),'shared 15-minute gate visible')
    capture(page,path=str(OUT/'civic-actions.png'),animations='disabled')
    check(not any(result[k] for k in ('errors','networkAttempts','localDependencies','failedRequests')),'isolated native runtime no errors')
    report['status']='PASS'


def governance_native_closure(page,result):
    from datetime import datetime, timezone
    report={"status":"FAIL","checks":[]}
    result["governanceNative"]=report
    def check(ok,label):
        need(ok,label)
        report["checks"].append(label)
    # Prepared legal equipment fixture, then actual browser appointment/dismissal.
    # No injected appointment, no alteration of the compiled HTML.
    now=int(datetime.now(timezone.utc).timestamp()*1000)
    fixture=json.loads(subprocess.check_output(["node","--input-type=module","-e","""import {createNewGame,migrateSave,doAction,quoteGovernorImpact} from './src/engine.js';
import {ITEMS} from './src/catalog.js';
const at=Number(process.argv[1]);let s=createNewGame('Triều Ca GOV',at),h=s.heroes[0];h.level=50;h.highestLevel=50;h.assigned=false;h.sourceSquad={};
const ids=['8771','8772'].map(n=>ITEMS.find(i=>String(i.mobileSourceId)===n&&i.fieldProvenance?.mobileSourceId?.sourceTable==='vat-pham').id);
s.items.push(...ids);s=migrateSave(s,at);
for(const itemId of ids)s=doAction(s,{type:'equip',heroId:h.id,itemId},at);
console.log(JSON.stringify({save:s,quote:quoteGovernorImpact(s,'capital',h.id)}));""",str(now)],text=True))
    page.clock.set_fixed_time(datetime.fromtimestamp(now/1000,timezone.utc))
    page.evaluate("(s)=>localStorage.setItem('dacky-mobile-save-v1',JSON.stringify(s))",fixture["save"])
    page.reload(wait_until="domcontentloaded",timeout=90000)
    page.locator('.city174-stage').wait_for(timeout=60000)
    def saved():
        return page.evaluate("JSON.parse(localStorage.getItem('dacky-mobile-save-v1'))")
    page.locator('[data-governor-quick]').click()
    card=page.locator('[data-governor-city="capital"]')
    candidate=card.locator('[data-governor-card="hero-01"]')
    candidate.wait_for(state="visible",timeout=15000)
    candidate.locator('details > summary').click()
    table=candidate.locator('[data-governor-impact]')
    check(table.is_visible() and table.locator('tbody tr').count()==11,'All 11 actual before/after metrics visible')
    check('Đề cử theo chuyên môn' in candidate.inner_text(),'Specialization recommendation visible')
    check('Nền 40' in candidate.inner_text() and '200 trang bị' in candidate.inner_text(),'Actual equipment score breakdown visible')
    wood=table.locator('[data-governor-metric="timber"] td').all_text_contents()
    check(wood[2].startswith('+'),'Signed wood impact visible')
    capture(page,path=str(OUT/'governance-before.png'),animations='disabled')
    candidate.locator('[data-governor-appoint="1"]').click()
    page.wait_for_function("()=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).d08Runtime.governors.capital==='hero-01'",timeout=20000)
    check(saved()['version']==4,'Real appointment persisted in Save v4')
    if not card.is_visible():
        page.locator('[data-governor-quick]').click()
    active=card.locator('[data-governor-active="hero-01"]')
    active.wait_for(state="visible",timeout=15000)
    check('10%' in active.inner_text() and 'Nội chính +200' in active.inner_text(),'Actual set tax and population bonus active')
    card.locator('[data-governor-active-impact] > summary').click()
    check(card.locator('[data-governor-active-impact] [data-governor-metric="timber"] td').all_text_contents()==wood,'Preview and actual local governor impact agree')
    capture(page,path=str(OUT/'governance-active.png'),animations='disabled')
    page.reload(wait_until="domcontentloaded",timeout=90000)
    page.locator('.city174-stage').wait_for(timeout=60000)
    check(saved()['d08Runtime']['governors']['capital']=='hero-01','Appointment survives reload')
    page.locator('[data-governor-quick]').click()
    card.locator('[data-governor-dismiss="1"]').click()
    page.wait_for_function("()=>!JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).d08Runtime.governors.capital",timeout=20000)
    check(not saved()['d08Runtime']['governors'].get('capital'),'Real dismissal removes appointment')
    check(not any(result[k] for k in ('errors','networkAttempts','localDependencies','failedRequests')),'No native errors or dependencies')
    report['status']='PASS'


def defense_roster_native(page,result):
    from datetime import datetime, timezone
    report={"status":"FAIL","checks":[]}
    result["defenseRosterNative"]=report
    def check(ok,label):
        need(ok,label)
        report["checks"].append(label)
    at=int(datetime.now(timezone.utc).timestamp()*1000)
    fixture=json.loads(subprocess.check_output(["node","--input-type=module","-e","""import {createNewGame,migrateSave,doAction,advance,heroCombatDetails} from './src/engine.js';
import {HEROES,ITEMS,TROOPS,WORLD_NODES} from './src/catalog.js';
import {reserveG02Threat} from './src/g02-factions.js';
import {territorySite} from './src/territory-r5.js';
const at=Number(process.argv[1]),day=86400000,town='node-001',heroId='hero-02',other='hero-01';
let s=createNewGame('GOV defense native',at-8*day),h=s.heroes[0];h.id=heroId;h.level=100;h.highestLevel=100;h.assigned=false;h.sourceSquad={};s.heroes.push({...structuredClone(h),id:other,equipment:{},sourceSquad:{},assigned:false});s.lastTickAt=at;s.d08Runtime.settledAt=at;s.levels.citadel=30;
const [spear,shield]=['1000','1001'].map(n=>TROOPS.find(t=>String(t.mobileSourceId)===n).id);
s.world.captures.push(town);s.cities.push({id:town,nodeId:town,name:WORLD_NODES.find(n=>n.id===town).name,level:5,population:200,morale:82,taxRate:20,laborRate:100,resources:{food:1000,timber:1000,stone:1000,iron:1000,gold:1000,jade:0},buildings:{government:1},army:{[shield]:100},isCapital:false});
s.d08Runtime.g03.heroStation={[heroId]:town,[other]:town};s.world.territory[town]={owned:true,scouted:true,garrison:{[spear]:1},supplyFood:1000,shortageHours:0,ownerVersion:1};s.world.territoryNextThreatAt=at+day;s=migrateSave(s,at);
const item=ITEMS.find(i=>i.type==='pháp bảo'&&String(i.mobileSourceId)==='5041');if(!s.items.includes(item.id))s.items.push(item.id);s=migrateSave(s,at);s=doAction(s,{type:'equip',heroId:other,itemId:item.id},at);
for(const h of s.heroes){const c=heroCombatDetails(h,s).commander;h.combatMana=c.maxMana;h.combatVitality=c.maxVitality;h.combatUpdatedAt=at;}
s=doAction(s,{type:'assignGovernor',cityId:town,heroId},at);
const threat={nodeId:town,startAt:at,finishAt:at+1000,seed:773};if(!reserveG02Threat(s,threat,territorySite(town,s),at).length)throw Error('NPC reserve unavailable');s.world.territoryThreat=threat;
s=doAction(s,{type:'territoryGarrison',cityId:town,nodeId:town,troopId:shield,count:100},at);const move=Object.values(s.d08Runtime.landMoves).find(q=>q.nodeId===town);s=advance(s,move.finishAt).state;
console.log(JSON.stringify({save:s,at:s.lastTickAt,end:s.world.territoryThreat.finishAt,groups:[{heroId,unitId:spear,count:1},{heroId:other,unitId:shield,count:100}]}));""",str(at)],text=True))
    page.clock.set_fixed_time(datetime.fromtimestamp(fixture["at"]/1000,timezone.utc))
    page.evaluate("(s)=>localStorage.setItem('dacky-mobile-save-v1',JSON.stringify(s))",fixture["save"])
    page.reload(wait_until="domcontentloaded",timeout=90000)
    page.locator('.city174-stage').wait_for(timeout=60000)
    def panel_open():
        drawer=page.locator('.city-management-drawer')
        if drawer.get_attribute("open") is None:
            drawer.locator(':scope > summary').click()
        page.locator('#native-city-tab-satellites').click()
        card=page.locator('[data-satellite-city="node-001"]')
        card.wait_for(state="visible",timeout=15000)
        gov=card.locator('.satellite-governor')
        if gov.get_attribute("open") is None:
            gov.locator(':scope > summary').click()
        return card.locator('[data-governor-defense="node-001"]')
    panel=panel_open()
    panel.locator('[data-defense-editor] > summary').click()
    check(panel.locator('[data-defense-slot]').count()==6,'Six legal roster slots')
    for i,g in enumerate(fixture["groups"]):
        row=panel.locator('[data-defense-slot="'+str(i)+'"]')
        row.locator('[data-defense-hero]').select_option(g["heroId"])
        row.locator('[data-defense-unit]').select_option(g["unitId"])
        row.locator('[data-defense-count]').fill(str(g["count"]))
    capture(page,path=str(OUT/'defense-roster-editor.png'),animations='disabled')
    panel.locator('[data-action="setDefenseRoster"]').click()
    page.wait_for_function("()=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).d08Runtime.governorDefense?.['node-001']?.groups?.length===2",timeout=20000)
    check(True,'Actual browser roster assignment persisted')
    panel=panel_open()
    check(panel.locator('[data-defense-active]').count()==2,'Two assigned groups displayed')
    check('201' in panel.inner_text() and '2.000' in panel.inner_text(),'Weighted garrison capacity displayed')
    capture(page,path=str(OUT/'defense-roster-active.png'),animations='disabled')
    page.reload(wait_until="domcontentloaded",timeout=90000)
    page.locator('.city174-stage').wait_for(timeout=60000)
    panel=panel_open()
    check(panel.locator('[data-defense-active]').count()==2,'Roster survives reload')
    page.clock.set_fixed_time(datetime.fromtimestamp(fixture["end"]/1000,timezone.utc))
    page.reload(wait_until="domcontentloaded",timeout=90000)
    page.wait_for_function("()=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).reports.some(r=>r.governorDefense?.groups?.length===2)",timeout=60000)
    receipt=page.evaluate("()=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).reports.find(r=>r.governorDefense?.groups?.length===2)")
    check(receipt["victory"],'Native threat settled with two real groups')
    check(sum(receipt["troopsSent"].values())==sum(receipt["dead"].values())+sum(receipt["wounded"].values())+sum(g["remaining"] for g in receipt["governorDefense"]["groups"]),'Physical casualties conserved')
    check(receipt["governorDefense"]["groups"][1]["guard"]==0,'Guard not leaked to other group')
    check(any(e["type"]=="artifactCast" and e.get("side")==0 and str(e.get("artifactId"))=="5041" for e in receipt["events"]),'Second commander paid actual artifact cast')
    page.goto(page.url.split("#")[0]+"#reports",wait_until="domcontentloaded",timeout=90000)
    card=page.locator('[data-p10-report-id="'+str(receipt["id"])+'"]')
    card.wait_for(state="visible",timeout=30000)
    context=card.locator('details').filter(has_text='Hiệu ứng và điều kiện trận đấu')
    context.locator('summary').click()
    check('Đội thủ thành: 2 đạo' in context.inner_text(),'Actual report group receipts visible')
    capture(page,path=str(OUT/'defense-roster-report.png'),animations='disabled')
    check(not any(result[k] for k in ('errors','networkAttempts','localDependencies','failedRequests')),'No offline runtime or network errors')
    report['status']='PASS'


def city_management_final_native(page,result):
    from datetime import datetime, timezone
    report={"status":"FAIL","checks":[]}
    result["cityManagementFinal"]=report
    def check(ok,label):
        need(ok,label)
        report["checks"].append(label)
    at=int(datetime.now(timezone.utc).timestamp()*1000)
    fixture=json.loads(subprocess.check_output(["node","--input-type=module","-e","""import {createNewGame,migrateSave,quoteGovernorImpact} from './src/engine.js';
const at=Number(process.argv[1]),s=createNewGame('Triều Ca nội chính',at);s.heroes[0].assigned=false;s.heroes[0].sourceSquad={};s.morale=82;s.levels.market=1;s.resources.gold=500;s.resources.food=500;const v=migrateSave(s,at);console.log(JSON.stringify({save:v,quote:quoteGovernorImpact(v,'capital',v.heroes[0].id,'trade')}));""",str(at)],text=True))
    page.clock.set_fixed_time(datetime.fromtimestamp(at/1000,timezone.utc))
    page.evaluate("(s)=>localStorage.setItem('dacky-mobile-save-v1',JSON.stringify(s))",fixture["save"])
    page.reload(wait_until="domcontentloaded",timeout=90000)
    page.locator('.city174-stage').wait_for(timeout=60000)
    def saved():
        return page.evaluate("JSON.parse(localStorage.getItem('dacky-mobile-save-v1'))")
    def open_panel():
        card=page.locator('[data-governor-city="capital"]:visible')
        if not card.count(): page.locator('[data-governor-quick]').click()
        card.wait_for(state="visible",timeout=15000)
        return card
    card=open_panel()
    candidate=card.locator('[data-governor-card="hero-01"]')
    options=candidate.locator('[data-governor-mode-options]')
    options.locator(':scope > summary').click()
    check(options.locator('[data-governor-mode]').count()==6,'Six appointment modes visible')
    choice=options.locator('[data-governor-mode="trade"]')
    choice.locator(':scope > summary').click()
    check('85%' in choice.inner_text(),'Secondary mode affinity displayed')
    preview=choice.locator('[data-governor-metric="gold"] td').all_text_contents()
    check(preview[-1].startswith('+'),'Actual signed trade preview')
    capture(page,path=str(OUT/'city-management-modes.png'),animations='disabled')
    choice.locator('[data-governor-mode-appoint="trade"]').click()
    page.wait_for_function("()=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).d08Runtime.governorModes?.capital?.mode==='trade'",timeout=20000)
    check(saved()['version']==4,'Selected mode persisted in Save v4')
    card=open_panel()
    check('Thương nghiệp' in card.locator('[data-governor-active="hero-01"]').inner_text(),'Active mode displayed correctly')
    check(card.locator('[data-governor-mode-options="hero-01"]').count()==0,'No ungated mode switching')
    page.reload(wait_until="domcontentloaded",timeout=90000)
    page.locator('.city174-stage').wait_for(timeout=60000)
    card=open_panel()
    check(saved()['d08Runtime']['governorModes']['capital']['mode']=='trade','Mode survives reload')
    card.locator('[data-governor-dismiss="1"]').click()
    page.wait_for_function("()=>!JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).d08Runtime.governorModes?.capital",timeout=20000)
    card=open_panel()
    card.locator('[data-governor-card="hero-01"] [data-governor-appoint="1"]').click()
    page.wait_for_function("()=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).d08Runtime.governors.capital==='hero-01'",timeout=20000)
    card=open_panel()
    check('Công nghiệp' in card.locator('[data-governor-active="hero-01"]').inner_text(),'Default primary restored by lawful reappointment')
    check(page.locator('[data-civic-action="sacrifice"]').is_disabled() and page.locator('[data-civic-action="disciplineLabor"]').is_disabled(),'Unproven civic actions remain disabled')
    old=saved()
    page.locator('[data-civic-action="bless"]').click()
    page.wait_for_function("()=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).gameplay.civicReadyAt>Date.now()",timeout=20000)
    s=saved()
    check(s['morale']==old['morale']+5 and s['resources']['gold']==old['resources']['gold']-30,'Civic blessing exact paid effect')
    open_panel()
    check(page.locator('[data-civic-action="settlePopulation"]').is_disabled() and page.locator('[data-civic-action="relieveLabor"]').is_disabled(),'Shared cooldown displayed')
    capture(page,path=str(OUT/'city-management-civic.png'),animations='disabled')
    page.locator('#tax-rate').select_option('35')
    page.locator('[data-action="setTaxRate"]').click()
    page.wait_for_function("()=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).gameplay.taxRate===35",timeout=20000)
    open_panel()
    page.locator('#labor-rate').select_option('75')
    page.locator('[data-action="setLaborRate"]').click()
    page.wait_for_function("()=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).gameplay.laborRate===75",timeout=20000)
    check(saved()['gameplay']['taxRate']==35 and saved()['gameplay']['laborRate']==75,'Actual tax and labor settings')
    check(not any(result[k] for k in ('errors','networkAttempts','localDependencies','failedRequests')),'No offline errors or external dependencies')
    report['status']='PASS'


def rare_training_native(page,result):
    from datetime import datetime, timezone
    report={"status":"FAIL","checks":[]}
    result["rareTrainingNative"]=report
    def check(ok,label):
        need(ok,label)
        report["checks"].append(label)
    at=int(datetime.now(timezone.utc).timestamp()*1000)
    # Prepared late-game eligibility fixture ONLY; separate from earned checkpoint.
    fixture=json.loads(subprocess.check_output(["node","--input-type=module","-e","""import {createNewGame,migrateSave,quoteTrainingOrder} from './src/engine.js';
import {TROOPS,ITEMS} from './src/catalog.js';
const at=Number(process.argv[1]),t=TROOPS.find(t=>String(t.mobileSourceId)==='1050'),material=ITEMS.find(i=>String(i.mobileSourceId)==='4713');
let s=createNewGame('Rare training UI fixture',at);Object.assign(s.levels,{citadel:30,barracks:1,storehouse:30,granary:30,housing:30});
s.cityPlots.i1={buildingId:'barracks',level:26};s.population=1000;for(const k of ['food','timber','stone','iron','gold'])s.resources[k]=10000;
s.items.push(...Array(8).fill(material.id));(s.d08Runtime.events??=[]).push({id:999,event:'buzhouFloorWon',count:1,floor:4,at});s=migrateSave(s,at);
const q=quoteTrainingOrder(s,t.id,20);if(!q.ready||q.maxCount!==40||q.siteId!=='i1')throw Error('invalid native fixture');console.log(JSON.stringify({save:s,id:t.id,material:material.id,quote:q}));""",str(at)],text=True))
    page.clock.set_fixed_time(datetime.fromtimestamp(at/1000,timezone.utc))
    page.evaluate("(s)=>localStorage.setItem('dacky-mobile-save-v1',JSON.stringify(s))",fixture["save"])
    page.reload(wait_until="domcontentloaded",timeout=90000)
    page.locator('.city174-stage').wait_for(timeout=60000)
    page.locator('#primary-nav [data-view="army"]').click()
    page.locator('[data-army-tab="train"]').click()
    form=page.locator('form[data-form="native-army-search"]')
    form.locator('input').first.fill('1050')
    form.locator('[name="availability"]').select_option('open')
    form.locator('button[type="submit"]').first.click()
    card=page.locator('[data-army-unit="'+fixture["id"]+'"]')
    card.wait_for(state="visible",timeout=20000)
    check(card.get_attribute('data-troop-locked')=='false','Minimum legal batch included in unlocked filter')
    card.click()
    count=page.locator('#train-count')
    check(count.get_attribute('step')=='20' and int(count.input_value())%20==0,'Legal batch step and initial quantity')
    page.locator('[data-army-count="max"]').click()
    check(count.input_value()=='40','Max legal amount constrained by actual material')
    page.locator('[data-army-count="minus"]').click()
    check(count.input_value()=='20','Minus removes one complete batch')
    page.locator('[data-army-count="plus"]').click()
    check(count.input_value()=='40','Plus adds one complete batch')
    check(page.locator('[data-army-count="20"]').is_enabled() and page.locator('[data-army-count="100"]').is_disabled(),'Legal presets reflect resources')
    count.fill('10')
    count.dispatch_event('input')
    train=page.locator('.b9-primary[data-action="train"]')
    check(train.is_disabled(),'Invalid partial batch denied')
    page.locator('[data-army-count="20"]').click()
    check(train.is_enabled(),'Legal batch allowed in auto-selected free barracks')
    capture(page,path=str(OUT/'rare-training-controls.png'),animations='disabled')
    train.click()
    page.wait_for_function("()=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).queues.extraTraining?.i1?.count===20",timeout=20000)
    s=page.evaluate("JSON.parse(localStorage.getItem('dacky-mobile-save-v1'))")
    q=s['queues']['extraTraining']['i1']
    check(q['rareQty']==4 and s['items'].count(fixture['material'])==4,'Native paid order consumes four exact materials')
    page.clock.set_fixed_time(datetime.fromtimestamp((q['finishAt']+1000)/1000,timezone.utc))
    page.wait_for_function("(id)=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).army[id]===20",arg=fixture['id'],timeout=30000)
    page.reload(wait_until="domcontentloaded",timeout=90000)
    page.locator('#primary-nav').wait_for(state='visible',timeout=60000)
    check(page.evaluate("(id)=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).army[id]===20",fixture['id']),'Completed troops survive native reload')
    check(True,'Native offline completion yields exactly twenty troops')
    check(not any(result[k] for k in ('errors','networkAttempts','localDependencies','failedRequests')),'No runtime or offline dependency errors')
    report['status']='PASS'


def city_map_first_native(page,result):
    from datetime import datetime, timezone
    report={"status":"FAIL","checks":[]};result["cityMapFirst"]=report
    def check(ok,label):
        need(ok,label);report["checks"].append(label)
    page.clock.set_fixed_time(datetime.now(timezone.utc))
    page.locator('form[data-form="new-game"]').wait_for(timeout=60000)
    page.locator('#new-city-name').fill('Map first QA')
    page.locator('form[data-form="new-game"] button').click()
    page.locator('.city174-stage').wait_for(timeout=60000)
    if os.getenv('DACKY_CITY_ART_R2')=='1' or os.getenv('DACKY_CITY_ART_R3')=='1':
        capture(page,path=str(OUT/'map-first-inner.png'),animations='disabled')
        page.locator('.art06-zone-tabs [data-zone="palace"]').click()
        capture(page,path=str(OUT/'map-first-palace.png'),animations='disabled')
        page.locator('.art06-zone-tabs [data-zone="inner2"]').click()
        capture(page,path=str(OUT/'map-first-inner2.png'),animations='disabled')
    page.locator('.art06-zone-tabs [data-zone="outer"]').click()
    camera=page.locator('.art01-camera')
    def bounds():
        return camera.evaluate("(e)=>{const r=e.getBoundingClientRect();return [Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height),e.scrollLeft,e.scrollTop,getComputedStyle(e).visibility]}")
    base=bounds()
    report["cityIdleBounds"]=base
    if os.getenv('DACKY_CITY_ART_R2')=='1' or os.getenv('DACKY_CITY_ART_R3')=='1':
        report['terrain']=page.locator('.art01-terrain').evaluate("(e)=>{const r=e.getBoundingClientRect();return {width:Math.round(r.width),height:Math.round(r.height),naturalWidth:e.naturalWidth,naturalHeight:e.naturalHeight}}")
        check(report['terrain']['naturalWidth']>0 and report['terrain']['width']>880,'Original terrain loaded and usable overview')
        check(page.locator('.art06-production').evaluate("(e)=>e.getBoundingClientRect().top<document.querySelector('.art01-camera').getBoundingClientRect().top+40"),'Production ribbon above building rows')
        capture(page,path=str(OUT/'map-first-outer-fresh.png'),animations='disabled')
    if os.getenv('DACKY_CITY_ART_R3')=='1':
        terrain=report['terrain']
        check(terrain['width']>=base[2]*.97 and abs(terrain['width']/terrain['height']-36/19)<.01,'Real terrain fills playable width at original aspect ratio')
        check(page.locator('.city-scenic-backdrop,.city-scenic-veil').count()==0,'No duplicated scenic filler')
        original=page.locator('.art01-camera .city-extra-plot').evaluate_all('(els)=>els.map(e=>e.dataset.plot)')
        camera.evaluate('(e)=>e.scrollTop=e.scrollHeight')
        check(camera.evaluate('(e)=>e.scrollTop>100'),'Lower plots accessible by native scrolling')
        capture(page,path=str(OUT/'map-first-outer-bottom.png'),animations='disabled')
        page.locator('.art07-toolbar [data-action="cityZoom"]').click()
        check(page.locator('.art01-camera').evaluate('(e)=>e.scrollHeight<=e.clientHeight+2'),'Overview fits entire terrain')
        check(page.locator('.art01-camera .city-extra-plot').evaluate_all('(els)=>els.map(e=>e.dataset.plot)')==original,'All plot IDs preserved in overview')
        capture(page,path=str(OUT/'map-first-outer-overview.png'),animations='disabled')
        page.locator('.art07-toolbar [data-action="cityZoom"]').click()
        base=bounds()
    governor=page.locator('.city174-dock .governor-quick>span>b')
    check(governor.evaluate('(e)=>e.scrollWidth<=e.clientWidth+1'),'Governor shortcut title fits without clipping')
    capture(page,path=str(OUT/'map-first-idle.png'),animations='disabled')
    check(base[2]>600 and base[3]>300 and base[-1]=='visible','Map is visible with usable viewport')
    occupied=page.locator('.city-extra-plot[data-occupied="true"]').first
    page.evaluate("()=>window.__cityResetCamera=document.querySelector('.art01-camera')")
    occupied.click()
    check(page.evaluate("()=>window.__cityResetCamera===document.querySelector('.art01-camera')"),'City selection preserves native camera node')
    report["cityDetailBounds"]=bounds()
    capture(page,path=str(OUT/'map-first-detail.png'),animations='disabled')
    check(bounds()[:4]==base[:4] and bounds()[-1]=='visible','Building detail leaves map geometry unchanged')
    page.locator('.city-management-drawer > summary').click()
    page.wait_for_function("()=>document.querySelector('.city174-context').hidden&&document.querySelector('.city-management-drawer').open")
    check(bounds()[:6]==base[:6],'Management opens as sole popup with same camera scroll')
    page.keyboard.press('Escape')
    check(not page.locator('.city-management-drawer').evaluate('(e)=>e.open'),'Escape closes management')
    occupied.click()
    page.keyboard.press('Escape')
    check(page.locator('.city174-context').evaluate('(e)=>e.hidden'),'Escape closes contextual window')
    page.locator('.art06-zone-tabs [data-zone="outer"]').click()
    page.locator('.city-extra-plot[data-unlocked="true"][data-occupied="false"]').first.click()
    page.locator('.city-plot-picker [data-building="grove"]').click()
    page.locator('.art01-inspector [data-action="upgradePlot"]').click()
    page.wait_for_function("()=>{const s=JSON.parse(localStorage.getItem('dacky-mobile-save-v1'));return [s.queues.construction,...Object.values(s.queues.extraConstruction||{})].some(q=>q?.buildingId==='grove')}",timeout=20000)
    if page.locator('.art01-inspector [data-action="cityClose"]:visible').count():page.locator('.art01-inspector [data-action="cityClose"]:visible').click()
    occupied.click()
    reason=page.locator('.city174-context>.city-demolition-blocked')
    check(reason.is_visible() and 'đang thi công' in reason.inner_text(),'Demolition reason visible outside scroll before opening controls')
    check(reason.evaluate("(e)=>{const r=e.getBoundingClientRect(),h=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return e===h||e.contains(h)}"),'Demolition notice is unobstructed')
    capture(page,path=str(OUT/'map-first-demolition-notice.png'),animations='disabled')
    page.locator('.art11-plot-actions summary').click()
    check(page.locator('[data-action="demolishPlot"]').is_disabled(),'Existing construction restriction retained')
    check('đang thi công' in page.locator('[data-demolition-reason]').inner_text(),'Explicit visible demolition reason')
    capture(page,path=str(OUT/'map-first-inspector.png'),animations='disabled')
    page.locator('.art01-inspector [data-action="cityClose"]').click()
    base=bounds()
    page.locator('.city-management-drawer > summary').click()
    page.locator('#native-city-tab-queue').click(timeout=15000)
    report["cityQueueBounds"]=bounds()
    capture(page,path=str(OUT/'map-first-queue.png'),animations='disabled')
    check(bounds()[:4]==base[:4] and bounds()[-1]=='visible','Management overlay preserves map viewport')
    check(page.locator('.city-queue-compact').is_visible(),'Compact queue panel visible')
    capture(page,path=str(OUT/'map-first-queue.png'),animations='disabled')
    page.locator('.city-management-drawer > summary').click()
    check(bounds()[:4]==base[:4],'Closing popup does not resize map')
    capture(page,path=str(OUT/'map-first-idle.png'),animations='disabled')
    if os.getenv('DACKY_CITY_ART_R2')=='1' or os.getenv('DACKY_CITY_ART_R3')=='1':
        page.locator('.art07-toolbar [data-action="cityDirectory"]').click()
        capture(page,path=str(OUT/'map-first-catalog.png'),animations='disabled')
        page.keyboard.press('Escape')
        page.locator('.art07-toolbar [data-action="cityZoom"]').click()
        capture(page,path=str(OUT/'map-first-outer-zoom.png'),animations='disabled')
    check(not any(result[k] for k in ('errors','networkAttempts','localDependencies','failedRequests')),'Offline runtime clean')
    report['status']='PASS'



def outer_passes(page,report):
    report['projection']=page.evaluate(r"""async()=>{
      const assets=window.__DACKY_EMBEDDED_ASSETS__, prefix='./assets/city-3d-pilot/';
      const rect=e=>{const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height].map(n=>+n.toFixed(3))};
      const registry=await Promise.all(Object.keys(assets).filter(p=>p.startsWith(prefix)).map(async p=>{
        const i=new Image();i.src=assets[p];await i.decode();return [p.slice(prefix.length),i.naturalWidth,i.naturalHeight];
      }));
      const sites=await Promise.all([...document.querySelectorAll('.city-extra-plot')].map(async b=>{
        const i=b.querySelector('.city-building-art>img'),[id,family,state]=[b.dataset.plot,b.dataset.type,b.dataset.buildingState];
        const row={id,family,state,lot:rect(b)};
        if(state==='foundation')row.marker=rect(b.querySelector('.city-building-level'));
        if(state==='building')row.queue=['.art09-build-timer','.p01-build-progress','.city-building-info b'].map(q=>rect(b.querySelector(q)));
        if(i){await i.decode();const level=Number(b.title.match(/cấp (\d+)/)?.[1]||0);
          Object.assign(row,{level,expected:prefix+family+'-'+(level>=10?2:1)+'.png',actual:Object.keys(assets).find(k=>assets[k]===i.src),
            pixels:[i.naturalWidth,i.naturalHeight],art:rect(i),holder:rect(i.parentElement)});
        }
        return row
      }));
      return {registry,sites,terrain:rect(document.querySelector('[data-city-reset-terrain]'))};
    }""")

    p=report['projection']
    import re
    source=Path('src/ui.js').read_text(encoding='utf-8')
    lots=json.loads(re.search(r'const P01_OUTER_ANCHORS=Object.freeze\((\{.*?\})\);',source).group(1))
    need(len(lots)==len(p['sites'])==37 and set(lots)=={r['id'] for r in p['sites']},'All 37 canonical outer lots')
    need(sorted(p['registry'])==sorted([['outer.png',2880,1520]]+[[f'{f}-{v}.png',588,384] for f in ('farm','grove','mine','foundryfield') for v in (1,2)]),'Decoded 3D asset registry')
    left,top,width,height=p['terrain']
    sx,sy=width/1440,height/760
    for row in p['sites']:
        x,y,w,h=lots[row['id']]
        expected=[left+(x-w/2)*sx,top+(y-h)*sy,w*sx,h*sy]
        if row["state"]=="foundation": expected=[left+x*sx-14,top+y*sy-26,28,28]
        need(max(abs(a-b) for a,b in zip(row['lot'],expected))<1.1,'Lot geometry '+row['id'])
        if row['state']=='foundation':
            mx,my,mw,mh=row['marker']
            bx,by,bw,bh=row['lot']
            need(max(abs(mx+mw/2-bx-bw/2),abs(my+mh/2-by-bh/2))<.5,'Marker centered in existing button '+row['id'])
            need('art' not in row,'Empty plot remains natural')
            continue
        need(row.get('actual') and row['actual']==row['expected'] and row['pixels']==[588,384],'Family, tier and pass for '+row['id'])
        if 'queue' in row:
            timer,bar,name=row['queue']
            need(timer[1]+timer[3]<=bar[1] and bar[1]+bar[3]<=name[1],'Timer, progress and title clear '+row['id'])
        ax,ay,aw,ah=row['art']
        projected=[ax+aw*.5,ay+ah*360/384,aw,ah]
        reference=[left+x*sx,top+y*sy,147*sx,96*sy]
        row['errorPx']=round(max(abs(a-b) for a,b in zip(projected,reference)),4)
        need(row['errorPx']<.25,'Ground pivot and isotropic scale '+row['id'])
    report['checks'].append('All 37 lot IDs and hitboxes, 9 decoded passes, exact family and tier per active site')

def verify_court(page,zone,case,report):
    number='2' if zone=='inner2' else '1'
    terrain=page.locator('[data-city-reset-terrain]')
    need(terrain.evaluate("""async(i,n)=>{await i.decode();return i.naturalWidth===2880&&i.naturalHeight===1520&&i.src===window.__DACKY_EMBEDDED_ASSETS__['./assets/city-court/inner'+n+'.png']}""",number),'Correct inner terrain '+zone)
    anchors=json.loads(Path('qa/city-3d-render/inner-manifest.json').read_text())['anchors'][number]
    rows=page.locator('.art01-camera .city-building').evaluate_all("""els=>els.map(el=>[el.dataset.plot||el.dataset.building,...['--bx','--by','--lot-w','--lot-h'].map((k,i)=>parseFloat(el.style.getPropertyValue(k))*(i%2?7.6:14.4))])""")
    need(len(rows)==len(anchors) and {r[0] for r in rows}==set(anchors),'All district ids '+zone)
    for k,*rect in rows:
        need(max(abs(v-w) for v,w in zip(rect,anchors[k]))<.01,'Court anchor '+k)
    cam=page.locator('.art01-camera')
    need(cam.evaluate('(e)=>{const r=e.getBoundingClientRect();return [Math.round(r.width),Math.round(r.height)]}')==[1270,486],'District viewport '+zone)
    report.setdefault('courts',{})[number]=len(rows)
    y=cam.evaluate('(e)=>e.scrollTop')
    cam.evaluate('(e)=>e.scrollTop=e.scrollHeight')
    page.wait_for_timeout(250)
    capture(page,path=str(OUT/('court-'+case+'-'+zone+'-bottom.png')),animations='disabled')
    cam.evaluate('(e,y)=>e.scrollTop=y',y)
    page.wait_for_timeout(220)

def city_premium_fresh_native(page,result):
    from datetime import datetime, timezone
    report={"status":"FAIL","checks":[]};result["cityMapFirst"]=report
    def check(ok,label):
        need(ok,label);report["checks"].append(label)
    page.clock.set_fixed_time(datetime.now(timezone.utc))
    page.locator('form[data-form="new-game"]').wait_for(timeout=60000)
    page.locator('#new-city-name').fill('Triều Ca R4')
    page.locator('form[data-form="new-game"] button').click()
    page.locator('.city174-stage').wait_for(timeout=60000)
    for zone in (('outer',) if os.getenv('DACKY_CITY_3D_PILOT')=='1' and not os.getenv('DACKY_COURT_REVIEW') else ('inner','inner2','palace','outer')):
        page.locator('.art06-zone-tabs [data-zone="'+zone+'"]').click()
        page.mouse.move(5,715)
        page.wait_for_timeout(500)
        if os.getenv('DACKY_COURT_REVIEW') and zone in ('inner','inner2'):
            verify_court(page,zone,'r4-fresh',report)
        capture(page,path=str(OUT/('map-first-r4-fresh-'+zone+'.png')),animations='disabled')
    cam=page.locator('.art01-camera')
    base=cam.evaluate("(e)=>{let r=e.getBoundingClientRect();return [Math.round(r.width),Math.round(r.height),e.scrollTop]}")
    report['camera']=base
    check(base[:2]==[1270,486],'Inherited full-width camera')
    if os.getenv('DACKY_CITY_ART_RESET')=='1':
        check(page.locator('[data-city-reset-terrain]').evaluate('(e)=>e.complete && e.naturalWidth===1440 && e.naturalHeight===760'),'New source-composed native terrain loaded at full resolution')
        check(page.locator('.city-developed-ground image').count()==1,'Real developed-site foundation layer')
        check(page.locator('.city-developed-ground mask rect').count()>0,'Only actual developed or pending sites have foundations')
    if os.getenv('DACKY_CITY_3D_PILOT')=='1':
        check(page.locator('[data-city-3d="1"]').count()==1,'Actual Blender pilot active')
        check(page.locator('[data-city-reset-terrain]').evaluate('(e)=>e.complete&&e.naturalWidth===2880&&e.naturalHeight===1520'),'Actual 2880x1520 Blender terrain loaded')
        check(page.locator('.city-developed-ground').count()==0,'No legacy pasted foundation layer in outer city')
        outer_passes(page,report)
        check(page.locator('.city-building[data-building-state="built"] .city-building-art>img').evaluate_all('(els)=>els.length>0&&els.every(e=>e.complete&&e.naturalWidth===588&&e.naturalHeight===384)'),'Actual matching 3D site renders on all built plots')
        page.locator('.toast').first.wait_for(state='hidden',timeout=15000)
        capture(page,path=str(OUT/'map-first-3d-fresh.png'),animations='disabled')
        cam.evaluate('(e)=>e.scrollTop=e.scrollHeight')
        capture(page,path=str(OUT/'map-first-3d-fresh-bottom.png'),animations='disabled')
        check(cam.evaluate('(e)=>e.scrollTop>0'),'Full-width camera pans to lower sites')
        cam.evaluate('(e)=>e.scrollTop=0')
        zoom=page.locator('.city174-map-tools [data-action="cityZoom"]')
        zoom.click()
        page.mouse.move(5,715)
        page.locator('.art01-camera.art01-overview').wait_for()
        page.wait_for_timeout(400)
        overview={'checks':[]}
        outer_passes(page,overview)
        check(overview['projection']['terrain'][2]<report['projection']['terrain'][2],'Overview preserves projected anchors')
        capture(page,path=str(OUT/'map-first-3d-overview.png'),animations='disabled')
        zoom.click()
        page.mouse.move(5,715)
        page.locator('.art01-camera:not(.art01-overview)').wait_for()
    locked=page.locator('.city-extra-plot[data-building-state="foundation"][data-unlocked="false"]').first
    free=page.locator('.city-extra-plot[data-building-state="foundation"][data-unlocked="true"]').first
    check(locked.locator('.city-plot-lock').count()==1 and locked.evaluate('(e)=>Number(getComputedStyle(e).opacity)>0') and free.locator('.city-building-level').inner_text()=='+','Locked and available lots have distinct actual state markers')
    free.click()
    check(cam.evaluate("(e)=>{let r=e.getBoundingClientRect();return [Math.round(r.width),Math.round(r.height),e.scrollTop]}")==base,'Actual plot selection leaves camera stable')
    if os.getenv('DACKY_CITY_3D_PILOT')=='1':
        check(page.locator('.city-plot-picker .city-plot-type img').evaluate_all('''async els=>{
          await Promise.all(els.map(i=>i.decode()));
          return els.length===4 && els.every(i=>i.src===window.__DACKY_EMBEDDED_ASSETS__['./assets/city-3d-pilot/'+i.parentElement.dataset.building+'-1.png'])
        }'''),'All four native construction choices use the production models')
        page.mouse.move(5,715)
    capture(page,path=str(OUT/'map-first-r4-fresh-picker.png'),animations='disabled')
    check(not any(result[k] for k in ('errors','networkAttempts','localDependencies','failedRequests')),'Offline clean')
    report['status']='PASS'

def golden_native(page,result):
    from datetime import datetime, timezone
    case=os.environ['DACKY_R5_CASE']
    report=result['golden']={'case':case}
    cp=json.loads(Path(os.environ['DACKY_CITY_POPULATED']).read_text())
    page.clock.set_fixed_time(datetime.fromtimestamp(cp['now']/1000,timezone.utc))
    page.locator('form[data-form="new-game"]').wait_for(timeout=60000)
    page.wait_for_function("document.documentElement.dataset.offlineBoot === 'loaded'",timeout=30000)
    if case=='fresh':
        page.locator('#new-city-name').fill('Triều Ca')
        page.locator('form[data-form="new-game"] button').click()
    else:
        need(cp['state']['version']==4,'Import Save v4')
        payload=json.dumps({"format":"dacky-mobile-save","version":1,"save":cp['state']},ensure_ascii=False).encode()
        page.locator('#import-file').set_input_files({'name':case+'.json','mimeType':'application/json','buffer':payload})
        page.locator('.native-modal[open] [data-dialog-confirm]').click(timeout=30000)
    page.locator('.city174-stage').wait_for(timeout=60000)
    page.locator('.art06-zone-tabs [data-zone="inner"]').click()
    page.locator('.gold-sites').wait_for(timeout=10000)
    page.locator('.toast').first.wait_for(state='hidden',timeout=15000)
    cam=page.locator('.art01-camera')
    def bounds():
        return cam.evaluate('e=>{let r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height].map(Math.round)}')
    def shot(label):
        page.mouse.move(5,715)
        page.evaluate("""async()=>{await document.fonts.ready;await Promise.all([...document.querySelectorAll('.gold-model,.art01-terrain,.court-front')].map(i=>i.decode()))}""")
        page.wait_for_timeout(410)
        capture(page,path=str(OUT/(label+'.png')),animations='disabled')
    base=report['camera']=bounds()
    shot(case)
    need(base[2:]==[1270,486],'Full camera')
    need(page.locator('.art01-terrain').evaluate('i=>i.naturalWidth===2880&&i.naturalHeight===1520'),'Native terrain resolution')
    need(page.locator('.city-developed-ground,.gold-name:visible').count()==0,'Clean landscape')
    need(page.locator('.court-front').evaluate('e=>e.naturalWidth===2880 && e.naturalHeight===1520 && getComputedStyle(e).pointerEvents==="none"'),'Independent foreground')
    def position():
        return cam.evaluate('e=>[e.scrollTop,e.scrollLeft,...[e.querySelector(".art01-terrain").getBoundingClientRect()].flatMap(r=>[r.x,r.y,r.width,r.height])]')
    if case=='filled':
        cam.focus()
        page.keyboard.press('End')
        need(cam.evaluate('e=>e.scrollTop>0'),'Keyboard pan')
        shot('south')
    zoom=page.locator('.city174-map-tools [data-action="cityZoom"]')
    zoom.click()
    shot(case+'-overview')
    view=report['overview']=position()
    sites=report['sites']=page.evaluate("""()=>{
      const art=globalThis.__DACKY_GOLDEN__,world=document.querySelector('.art01-terrain').getBoundingClientRect();
      return [...document.querySelectorAll('.gold-site')].map(el=>{
        const r=el.getBoundingClientRect(),id=el.dataset.site,key=el.dataset.kit,m=art.modules[key],img=el.querySelector('img');
        const [x,y]=m?m.hit.map((n,i)=>n/m.size[i]):[.5,.5],px=r.x+x*r.width,py=r.y+y*r.height;
        const [ax,ay]=art.plan.anchors[id],off=m?m.pivot.map((n,i)=>n/m.size[i]):[.5,44/54];
        return {id,key,px,py,hit:document.elementFromPoint(px,py)?.closest('.gold-site')?.dataset.site||null,
         delta:Math.max(Math.abs(r.x+r.width*off[0]-world.x-world.width*ax/1440),Math.abs(r.y+r.height*off[1]-world.y-world.height*ay/760)),
         decoded:m?img.naturalWidth===m.size[0]&&img.naturalHeight===m.size[1]:!img};
      });
    }""")
    expected=json.loads(Path('qa/golden/snapshots.json').read_text())['developed' if case=='works' else case]['plots']
    need(len(sites)==30 and {p['id'] for p in sites}==set(expected),'All plot identities')
    for p in sites:
        q=expected[p['id']]
        if case=='works' and p['id']=='wall':q={'buildingId':'wall','level':1}
        if case=='works' and p['id']=='i7':need(p['key']=='works','Active scaffolding')
        elif q and q['level']:
            tier=1+int(q['level']>=6)+int(q['level']>=16)
            need(p['key'].startswith(q['buildingId']+'-'+str(tier)+'-'),'Real plot match '+str(p))
        else:need(not p['key'],'Vacant plot '+str(p))
        need(p['decoded'] and p['delta']<1,'Render registration '+str(p))
    def confirm(id,kit,shotname):
        action=page.locator('.city-confirm-footer [data-action=upgradePlot]')
        need(action.get_attribute('data-plot')==id and action.is_enabled(),'Payable action at selected site')
        action.click(timeout=6000)
        marker=page.locator('.gold-site[data-site="'+id+'"][data-building-state=building]')
        marker.wait_for(timeout=6000)
        need(marker.get_attribute('data-kit')==kit and marker.locator('.gold-job').count()==1,'Real work order and correct construction visual')
        report[shotname]={'site':id,'retainedKit':kit,'target':page.locator('[data-queue-time]').count(),'timer':marker.locator('.gold-job').text_content()}
        need(bounds()==base and position()==view,'Commit kept viewport')
        shot(shotname)
    def choose(id):
        p=next(p for p in sites if p['id']==id)
        page.mouse.click(p['px'],p['py'])
        page.locator('.gold-site[data-site="'+id+'"][aria-pressed=true]').wait_for(timeout=4000)
        need(bounds()==base and position()==view,'Inspector preserved camera')
    if case=='fresh':
        page.locator('.court-survey').click(timeout=5000)
        need(page.locator('[data-reveal-sites=true]').count()==1,'Show vacant land')
        choose('b-altar')
        shot('construction')
        page.locator('.gold-picker-tools [data-purpose=military]').click(timeout=5000)
        need(page.locator('.city-plot-type:visible:not([data-group=military])').count()==0,'Military filter')
        page.locator('.city-plot-type[data-building=clinic]').click(timeout=5000)
        shot('quote')
        need(page.locator('.city-confirm-footer [data-action=upgradePlot]').count()==1 and bounds()==base,'Native construction control')
        confirm('b-altar','works','construction-started')
    if case=='developed':
        choose('b-government')
        shot('building')
        report['demolition']=page.locator('[data-demolition-reason]').first.text_content(timeout=4000)
        need(report['demolition'] and page.locator('.city-demolition-blocked').is_visible() and page.locator('[data-action=demolishPlot]').first.is_disabled(),'Demolition restriction explained')
        page.locator('.city174-context [data-action=cityClose]').first.click(timeout=5000)
        page.locator('.city-management-drawer > summary').click()
        page.locator('#native-city-tab-atlas').click(timeout=5000)
        shot('management')
        need(page.locator('.gold-jump').count()==30 and bounds()==base,'Management overlay')
        need(position()==view,'Drawer has not moved the terrain')
        page.locator('.court-filter[data-ward=reserve]').click(timeout=5000)
        need(page.locator('.gold-jump').last.evaluate('el=>el.getBoundingClientRect().bottom<=el.closest(".city-drawer-content").getBoundingClientRect().bottom'),'Last ward visible')
        page.locator('.gold-jump').last.click(timeout=5000)
        need(page.locator('.gold-site[data-site=b-workshop][aria-pressed=true]').count()==1 and bounds()==base,'Management to site')
        page.locator('[data-governor-quick]:visible').first.click(timeout=5000)
        page.locator('#native-city-page-governor .court-appointments').wait_for(timeout=5000)
        shot('governor')
        options=page.locator('#native-city-page-governor .court-choices').first
        need(options.evaluate("e=>[...e.querySelectorAll(':scope>details>summary')].every(s=>s.offsetWidth>110 && s.offsetHeight<35)"),'Appointment choices fit the panel')
        options.locator('.governor-mode-options>summary').click(timeout=5000)
        need(options.locator('details[data-governor-mode] > summary:visible').count()==6,'Six native specialty choices')
        shot('specialties')
        need(bounds()==base and position()==view,'Governor has not moved the terrain')
        report['governorBlocked']=page.locator('#native-city-page-governor .governor-blocked-row small').all_text_contents()[:4]
        page.locator('.city-management-drawer > summary').click()
        choose('b-government')
        confirm('b-government','government-2-0','upgrade-started')
    need(all(p['hit']==p['id'] for p in sites),'Silhouette hit test '+str([p['id'] for p in sites if p['hit']!=p['id']]))
    need(not any(result[k] for k in ('errors','networkAttempts','localDependencies','failedRequests')),'Clean offline run')
    report['status']='PASS'

def city_immersive_populated_native(page,result):
    from datetime import datetime, timezone
    report={'status':'FAIL','checks':[]};result['cityMapFirst']=report
    def check(ok,label):
        need(ok,label);report['checks'].append(label)
    cp=json.loads(Path(os.environ['DACKY_CITY_POPULATED']).read_text(encoding='utf-8'))
    check(cp['day']==197 and cp['state']['version']==4,'Exact earned populated day197 Save v4')
    page.clock.set_fixed_time(datetime.fromtimestamp(cp['now']/1000,timezone.utc))
    page.locator('form[data-form="new-game"]').wait_for(state="visible",timeout=60000)
    page.wait_for_function("document.documentElement.dataset.offlineBoot === 'loaded'",timeout=30000)
    payload=json.dumps({"format":"dacky-mobile-save","version":1,"save":cp['state']},ensure_ascii=False).encode('utf-8')
    page.locator('#import-file').set_input_files({'name':'earned-day197.json','mimeType':'application/json','buffer':payload})
    modal=page.locator('.native-modal[open]')
    modal.wait_for(timeout=30000)
    modal.locator('[data-dialog-confirm]').click()
    page.locator('#primary-nav [data-view="city"]').wait_for(timeout=60000)
    page.locator('.city174-stage').wait_for(timeout=60000)
    check(page.locator('#realm-title').inner_text()==cp['state']['profile']['name'],'Actual imported earned city identity')
    report['populated']={'name':cp['state']['profile']['name'],'citadel':cp['state']['levels']['citadel']}
    check(report['populated']['citadel']>=10,'Expected developed citadel level in source save')
    page.locator('.art06-zone-tabs [data-zone="palace"]').click()
    check(('Cấp '+str(report['populated']['citadel'])) in page.locator('.city-palace-title h2').inner_text(),'Actual rendered citadel level matches earned save')
    if os.getenv('DACKY_COMBAT_R4')=='1':
        earned_switch(page,cp,report,check)
        check(not any(result[k] for k in ('errors','networkAttempts','localDependencies','failedRequests')),'Offline runtime clean')
        report['status']='PASS'
        return
    def bounds():
        return page.locator('.art01-camera').evaluate("(e)=>{const r=e.getBoundingClientRect();return [Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height),e.scrollLeft,e.scrollTop,getComputedStyle(e).visibility]}")
    for zone in ('inner','inner2','outer','palace'):
        page.locator('.art06-zone-tabs [data-zone="'+zone+'"]').click()
        page.mouse.move(5,715)
        page.wait_for_timeout(450)
        if os.getenv('DACKY_COURT_REVIEW') and zone in ('inner','inner2'):
            verify_court(page,zone,'populated',report)
        capture(page,path=str(OUT/('map-first-populated-'+zone+'.png')),animations='disabled')
        if zone!='palace':
            report['populated'][zone]=page.locator('.art01-camera .city-building[data-building-state="built"]').count()
    check(report['populated']['inner']>=8 and report['populated']['outer']>=4,'Actual developed city populated with built infrastructure')
    if os.getenv('DACKY_CITY_ART_R4')=='1':
        governor=page.locator('.city174-dock .governor-quick>span>small')
        report['governorName']=governor.inner_text()
        check(governor.evaluate("(e)=>e.scrollWidth<=e.clientWidth+1 && e.scrollHeight<=e.clientHeight+1"),'Full governor name without ellipsis clipping')
        check(page.locator('.city-palace-art>img').evaluate("(e)=>{let r=e.getBoundingClientRect(),p=e.parentElement.getBoundingClientRect();return r.top>=p.top-1&&r.bottom<=p.bottom+1&&r.left>=p.left-1&&r.right<=p.right+1}"),'Palace artwork fits its visual region')
    page.locator('.art06-zone-tabs [data-zone="outer"]').click()
    if os.getenv('DACKY_CITY_3D_PILOT')=='1':
        page.mouse.move(5,715)
        page.wait_for_timeout(500)
        check(report['populated']['name']=='Triều Ca' and report['populated']['citadel']==12,'Triều Ca level 12 identity confirmed')
        check(page.locator('[data-city-3d="1"]').count()==1,'Developed city uses active Blender pilot')
        check(page.locator('[data-city-reset-terrain]').evaluate('(e)=>e.complete&&e.naturalWidth===2880&&e.naturalHeight===1520'),'Developed terrain loaded at full render resolution')
        outer_passes(page,report)
        check(page.locator('.city-building[data-building-state="built"] .city-building-art>img').evaluate_all('(els)=>els.length>0&&els.every(e=>e.complete&&e.naturalWidth===588&&e.naturalHeight===384)'),'All developed sites use same 3D projection')
        check(bounds()[2:4]==[1270,486],'Developed full-width viewport')
        capture(page,path=str(OUT/'map-first-3d-populated.png'),animations='disabled')
        page.locator('.art01-camera').evaluate('(e)=>e.scrollTop=e.scrollHeight')
        capture(page,path=str(OUT/'map-first-3d-populated-bottom.png'),animations='disabled')
        page.locator('.art01-camera').evaluate('(e)=>e.scrollTop=0')
    elif os.getenv('DACKY_CITY_ART_RESET')=='1':
        check(page.locator('[data-city-reset-terrain]').evaluate('(e)=>e.complete && e.naturalWidth===1440 && e.naturalHeight===760'),'Developed city uses actual new terrain')
        check(page.locator('.city-developed-ground mask rect').count()>0,'Developed city uses source foundation mask')
    popbase=bounds()
    page.locator('.art01-camera .city-extra-plot[data-occupied="true"]').first.click()
    check(bounds()[:4]==popbase[:4],'Populated inspector retains camera geometry')
    capture(page,path=str(OUT/'map-first-populated-inspector.png'),animations='disabled')
    page.keyboard.press('Escape')
    page.locator('.city-management-drawer > summary').click()
    page.locator('#native-city-tab-queue').click(timeout=15000)
    capture(page,path=str(OUT/'map-first-populated-queue.png'),animations='disabled')
    if os.getenv('DACKY_EARNED_SWITCH')=='1':earned_switch(page,cp,report,check)
    check(not any(result[k] for k in ('errors','networkAttempts','localDependencies','failedRequests')),'Offline runtime clean')
    report['status']='PASS'


def earned_switch(page,cp,report,check):
    # Only legitimate actions on an isolated copy, after all untouched city captures.
    from datetime import datetime,timezone
    scenario=json.loads(subprocess.check_output(['node','--input-type=module','-e',"""
import {doAction,advance} from './src/engine.js';
import {territoryFind,TERRITORY_HOME} from './src/territory-r5.js';
import {readFileSync} from 'node:fs';
let s=JSON.parse(readFileSync(0,'utf8'));
const at=s.lastTickAt;
for(const [heroId,troopId] of [['hero-13','troop-06'],['hero-124','troop-02']])
 s=doAction(s,{type:'setSourceTroops',heroId,troopId,count:7},at);
const n=territoryFind('forest',6,TERRITORY_HOME.x,TERRITORY_HOME.y,null,s);
const g=doAction(s,{type:'march',nodeId:n.id,territoryOrder:'raid',sourceOwned:true,commanderIds:['hero-13','hero-124'],combatMode:'squad'},at);
console.log(JSON.stringify(advance(g,g.queues.march.finishAt).state));
"""],input=json.dumps(cp['state']),text=True))
    game_url=page.url.split('#')[0]
    page.goto('about:blank')
    page.add_init_script("if(location.protocol==='file:')localStorage.setItem('dacky-mobile-save-v1',"+json.dumps(json.dumps(scenario))+")")
    page.clock.set_fixed_time(datetime.fromtimestamp((scenario['lastTickAt']+100)/1000,timezone.utc))
    page.goto(game_url+'#city',wait_until='domcontentloaded',timeout=90000)
    stage=page.locator('.manual-battle-panel')
    ready="""n=>{const s=document.querySelector('.manual-battle-panel');return s?.dataset.turnRound===String(n)&&s.dataset.orderPlaying==='0'&&s.querySelector('.r10-battle-canvas')?.dataset.ready==='1'}"""
    page.wait_for_function(ready,arg=1,timeout=30000)
    check(stage.locator('[data-plan-leader]').count()==2,'Two real commanders available')
    page.keyboard.press('4')
    stage.locator('[data-battle-choice="artifact-mode"][data-value="none"]').click(timeout=5000)
    stage.locator('[data-action="battleCommand"]').click()
    stage.locator('[data-plan-leader="1"]').click(timeout=8000)
    check(stage.get_attribute('data-order-playing')=='1','Commander drafted during real combat')
    page.mouse.move(1,1)
    page.wait_for_timeout(450)
    capture(page,path=str(OUT/'battle-switch-draft.png'))
    page.wait_for_function(ready,arg=2,timeout=30000)
    check(stage.locator('[data-plan-leader="1"]').get_attribute('aria-pressed')=='true','Swap retained in ready state')
    capture(page,path=str(OUT/'battle-switch-order.png'))
    stage.locator('[data-action="battleCommand"]').click()
    page.wait_for_function(ready,arg=3,timeout=35000)
    order=page.evaluate("Object.values(JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).d08Runtime.g03.active).find(q=>q.commanderIds?.includes('hero-124')).battleCommands")
    check(len(order)==2 and order[1]['switchTo']=='hero-124' and not order[1].get('artifactId') and not order[1].get('artifactId2'),'One commander switch, both casts clear')
    check(stage.locator('.combat-order-deck').get_attribute('data-active-commander')=='hero-124','Replacement is active next turn')
    report['earnedOrders']=order
    capture(page,path=str(OUT/'battle-switch-confirmed.png'))


def verify_field_history(fixture,result):
    # A distinct FIGHTING checkpoint. Advance the same campaign through the actual
    # engine and verify identity, immutable history and one-time settlement.
    result['takeover']=json.loads(subprocess.check_output(['node','--input-type=module','-e',"""
import {doAction,advance,inspectManualBattle} from './src/engine.js';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const save=JSON.parse(readFileSync(0,'utf8'));
let s=doAction(save,{type:'march',nodeId:process.argv[1],territoryOrder:'raid',sourceOwned:true,commanderIds:[save.heroes[0].id],combatMode:'squad-auto'},save.lastTickAt);
const step=()=>{s=advance(s,s.queues.march.finishAt).state};
step();step();
const q=s.queues.march,base=inspectManualBattle(s);
assert.equal(q.phase,'FIGHTING');
const a={type:'battleTakeControl',armyId:q.armyId,armyVersion:q.version,battleId:q.battleId,round:1};
for(const invalid of [{round:0},{armyVersion:q.version+1},{battleId:'stale'}])assert.throws(()=>doAction(s,{...a,...invalid},s.lastTickAt));
s=doAction(s,a,s.lastTickAt);
assert.deepEqual(inspectManualBattle(s).result.rounds,base.result.rounds);
assert.deepEqual(s.queues.march.battleInput,q.battleInput);
assert.throws(()=>doAction(s,a,s.lastTickAt));
const command={type:'battleCommand',armyId:q.armyId,armyVersion:s.queues.march.version,round:2,stance:'guard'};
s=doAction(s,command,s.lastTickAt);
assert.throws(()=>doAction(s,command,s.lastTickAt));
if(s.queues.march?.combatMode==='manual')s=doAction(s,{type:'battleAuto',armyId:q.armyId,armyVersion:s.queues.march.version},s.lastTickAt);
assert.equal(s.combatReceipts.length,1);
const reports=s.reports.filter(r=>r.combatBattleId===q.battleId);
assert.equal(reports.length,1);
assert.deepEqual(reports[0].rounds[0].stances,base.result.rounds[0].stances);
assert.equal(reports[0].rounds[1].stances[0],'guard');
console.log(JSON.stringify({preservedRounds:base.round,defense:reports[0].rounds[1].stances[0],receipts:s.combatReceipts.length}));
""",fixture["node"]],input=json.dumps(fixture["save"]),text=True))


def command_hud_native(page,result):
    page.locator('form[data-form="new-game"]').wait_for(timeout=60000)
    page.locator('#new-city-name').fill('Triều Ca')
    page.locator('form[data-form="new-game"] button').click()
    page.locator('.city174-stage').wait_for(timeout=60000)
    if os.getenv('DACKY_COMBAT_R4')=='1':
        world_map_first_native(page,result)
        return
    nav=page.locator('#primary-nav [data-view]')
    ids=nav.evaluate_all('els=>els.map(e=>e.dataset.view)')
    need(len(set(ids))==13,'13 native views')
    result['views']=[]
    for key in ids:
        page.locator('#primary-nav [data-view="'+key+'"]').click(timeout=9000)
        page.mouse.move(2,65)
        page.wait_for_timeout(420)
        result['views'].append(page.locator('#primary-nav [data-view].active').first.get_attribute('data-view'))
        capture(page,path=str(OUT/('view-'+key+'.png')))
    need(ids==result['views'],'Navigation state')
    page.locator('#primary-nav [data-view=city]').click()
    page.locator('.art06-zone-tabs [data-zone=outer]').click()
    page.wait_for_timeout(700)
    capture(page,path=str(OUT/'city-hud-outer.png'))
    page.locator('#primary-nav [data-view=inventory]').click()
    page.locator('#page-heading [data-r3-jump="heroes"]').click(timeout=5000)
    page.locator('#primary-nav [data-view=heroes].active').wait_for(timeout=5000)
    page.locator('#primary-nav [data-view=inventory]').click()
    page.locator('#page-heading [data-quick-views]').click(timeout=5000)
    page.locator('#quick-views input').wait_for(timeout=5000)
    capture(page,path=str(OUT/'quick.png'))
    page.locator('#quick-views input').fill('than tien')
    page.keyboard.press('Enter')
    page.locator('#primary-nav [data-view=heroes].active').wait_for(timeout=5000)
    world_map_first_native(page,result)


def control_dispatch(page,dialog,report,check,at):
    from datetime import datetime, timezone
    mode=dialog.locator('[data-wc-field=combatMode]')
    check(mode.input_value()=='squad','Manual command default')
    mode.select_option('squad-auto')
    dialog.locator('[data-wc-confirm]').click(timeout=10000)
    dialog.wait_for(state='hidden',timeout=10000)
    state="JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).d08Runtime.g03.active"
    page.wait_for_function('()=>Object.keys('+state+').length===1',timeout=9000)
    arrival=page.evaluate('Object.values('+state+')[0].finishAt')
    page.clock.set_fixed_time(datetime.fromtimestamp((arrival+100)/1000,timezone.utc))
    page.locator('[data-action="opsBattle"]:visible').first.click(timeout=12000)
    take=page.locator('[data-action="battleTakeControl"]')
    take.wait_for(timeout=10000)
    capture(page,path=str(OUT/'battle-prepare.png'))
    take.click()
    ready="document.querySelector('.manual-battle-panel .r10-battle-canvas')?.dataset.ready==='1' && document.querySelector('.manual-battle-panel')?.dataset.orderPlaying==='0'"
    page.wait_for_function('()=>'+ready,timeout=30000)
    page.keyboard.press('2')
    stance=page.locator('[data-battle-choice=stance][aria-pressed=true]')
    check(stance.get_attribute('data-value')=='assault','Keyboard stance')
    page.keyboard.press('q')
    page.keyboard.press('w')
    deck=page.locator('.combat-order-deck')
    picks=json.loads(deck.get_attribute('data-selection'))
    check(len(picks)==2,'Two real artifacts')
    capture(page,path=str(OUT/'battle-plan.png'))
    page.locator('[data-action="battleCommand"]').click()
    draft=page.locator('[data-next-stance=guard]')
    draft.click(timeout=12000)
    check(draft.get_attribute('aria-pressed')=='true','Plan during playback')
    check(deck.evaluate('(e)=>e.inert'),'Submission locked while planning')
    check(page.locator('[data-plan-slot]').count()>=2,'Equipped next-turn shortcuts')
    page.wait_for_timeout(1350)
    capture(page,path=str(OUT/'battle-live.png'))
    for marker,key in [('artifactCast','cast'),('hpDamage','clash')]:
        try:
            page.wait_for_function('kind=>{const f=document.querySelector(".manual-battle-panel .p5-premium-field");return !f||f.closest(".manual-battle-panel").dataset.orderPlaying==="0"||(kind==="artifactCast"?!!f.dataset.visualArtifact:f.dataset.contactPhase==="approach")}',arg=marker,timeout=10000,polling=30)
            if page.locator('.manual-battle-panel[data-order-playing="1"]').count():
                page.wait_for_timeout(150)
                capture(page,path=str(OUT/('battle-'+key+'.png')))
        except PlaywrightTimeoutError:
            report[key]='No sampled frame'

    page.wait_for_function('()=>'+ready,timeout=40000)
    check(stance.get_attribute('data-value')=='guard','Draft retained across animation')
    commands=page.evaluate('Object.values('+state+')[0].battleCommands')
    check(len(commands)==1 and commands[0]['stance']=='assault' and [commands[0]['artifactId'],commands[0]['artifactId2']]==picks,'Exactly one submitted turn with ordered casts')
    report['turn1']=commands
    page.mouse.move(1,1)
    page.wait_for_timeout(350)
    capture(page,path=str(OUT/'battle-next.png'))
    page.locator('[data-action="battleCommand"]').click()
    page.wait_for_function('()=>Object.values('+state+')[0]?.battleCommands?.length===2 || !!document.querySelector(".replay-theater")',timeout=18000)
    if not page.locator('.replay-theater').count():
        check(page.evaluate('Object.values('+state+')[0].battleCommands[1].stance')=='guard','Second turn persists')
        page.wait_for_function('()=>'+ready,timeout=40000)
        page.locator('[data-action="battleAuto"]').click()
    page.locator('.replay-theater').wait_for(timeout=10000)
    page.wait_for_function("()=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).combatReceipts.length===1",timeout=10000)
    capture(page,path=str(OUT/'battle-replay.png'))
    check(not page.locator('.replay-theater [data-action="battleCommand"]').count(),'No command on a settled replay')
    check(not any(result[k] for k in ('errors','networkAttempts','localDependencies','failedRequests')),'Isolated browser clean')
    report['status']='PASS'


def world_map_first_native(page,result):
    from datetime import datetime, timezone
    report={"status":"FAIL","checks":[]};result["worldMapFirst"]=report
    def check(ok,label):
        need(ok,label);report["checks"].append(label)
    at=int(datetime.now(timezone.utc).timestamp()*1000)
    fixture=json.loads(subprocess.check_output(["node","--input-type=module","-e","""import {createNewGame,doAction} from './src/engine.js';
import {TROOPS,ITEMS} from './src/catalog.js';
import {territoryFind,TERRITORY_HOME} from './src/territory-r5.js';
const at=Number(process.argv[1]),s=createNewGame('Xuất chinh QA',at),h=s.heroes[0],t=TROOPS.find(t=>String(t.mobileSourceId)==='1000');
let next=doAction(s,{type:'setSourceTroops',heroId:h.id,troopId:t.id,count:s.army[t.id]},at);
if(process.env.DACKY_PLAYER_SCOPE==='command-hud')for(const [k,n] of ['5061','5040'].entries()){
 const item=ITEMS.find(i=>String(i.mobileSourceId)===n&&i.type==='pháp bảo'&&s.items.includes(i.id));
 next=doAction(next,{type:'equip',heroId:h.id,itemId:item.id,slot:k?'artifact2':'artifact'},at);
}
const target=territoryFind('forest',3,TERRITORY_HOME.x,TERRITORY_HOME.y,null,next)||territoryFind('flat',1,TERRITORY_HOME.x,TERRITORY_HOME.y,null,next);
if(!target)throw Error('No legal test target');console.log(JSON.stringify({save:next,node:target.id,hero:h.id,col:target.mapCol,row:target.mapRow,count:s.army[t.id]}));""",str(at)],text=True))
    page.clock.set_fixed_time(datetime.fromtimestamp(at/1000,timezone.utc))
    page.evaluate("(s)=>localStorage.setItem('dacky-mobile-save-v1',JSON.stringify(s))",fixture["save"])
    page.reload(wait_until="domcontentloaded",timeout=90000)
    page.locator('#primary-nav [data-view="world"]').click()
    world=page.locator('[data-world-map]')
    world.wait_for(timeout=30000)
    def bounds():
        return world.evaluate("(e)=>{const r=e.getBoundingClientRect();return [Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height)]}")
    if page.locator('[data-action="mapClose"]:visible').count():page.locator('[data-action="mapClose"]:visible').click()
    base=bounds()
    if not page.locator('#map11-col').is_visible():page.locator('[data-action="mapToolsToggle"]').click()
    report["worldIdleBounds"]=base
    report["worldSearchBounds"]=bounds()
    capture(page,path=str(OUT/'map-first-world-search.png'),animations='disabled')
    check(bounds()==base,'Opening world search leaves viewport unchanged')
    page.locator('#map11-col').fill(str(fixture['col']))
    page.locator('#map11-row').fill(str(fixture['row']))
    page.locator('[data-action="mapGoCoordinate"]').click()
    page.locator('[data-action="territoryRaid"]:visible').wait_for(timeout=20000)
    report["worldTargetBounds"]=bounds()
    report['targetHeight']=page.locator('.map-side:visible').evaluate('(e)=>e.getBoundingClientRect().height')
    check(report['targetHeight']<base[3]*.85,'Simple land popup leaves map visible below content')
    capture(page,path=str(OUT/'map-first-world-target.png'),animations='disabled')
    check(bounds()==base,'Opening target leaves world viewport unchanged')
    capture(page,path=str(OUT/'map-first-world-target.png'),animations='disabled')
    raid=page.locator('[data-action="territoryRaid"]:visible')
    report['targetHit']=raid.evaluate("(e)=>{const r=e.getBoundingClientRect(),h=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return {rect:[r.x,r.y,r.width,r.height],hit:h?.outerHTML.slice(0,180),clickable:e===h||e.contains(h)}}")
    check(report['targetHit']['clickable'],'Target popup action is topmost and clickable')
    raid.click()
    dialog=page.locator('#wc-command-dialog')
    dialog.wait_for(timeout=15000)
    select=dialog.locator('[data-wc-field="sourceOwned"]')
    check(select.input_value()=='owned','Automatically recommends owned squads when reserve empty')
    select.select_option('reserve')
    card=dialog.locator('[data-wc-hero="'+fixture['hero']+'"]')
    check(card.is_enabled(),'Already equipped commander selectable from reserve mode')
    before=page.evaluate("localStorage.getItem('dacky-mobile-save-v1')")
    card.click()
    check(select.input_value()=='owned' and card.get_attribute('aria-pressed')=='true','Click changes source and selects commander')
    check(str(fixture['count']) in dialog.locator('.wc-owned-summary').inner_text(),'Exact previously assigned troop count')
    check(page.evaluate("localStorage.getItem('dacky-mobile-save-v1')")==before,'Selection does not spend troops or issue orders')
    dialog.locator('[data-wc-output]').wait_for(state='visible')
    page.wait_for_function("()=>document.querySelector('[data-wc-output]')?.innerText.includes('Quân số')",timeout=15000)
    report['dispatchQuote']=dialog.locator('[data-wc-output]').inner_text()
    capture(page,path=str(OUT/'map-first-dispatch.png'),animations='disabled')
    if os.getenv('DACKY_PLAYER_SCOPE')=='command-hud':
        control_dispatch(page,dialog,report,check,at)
        verify_field_history(fixture,result)
        return
    dialog.locator('[data-wc-close]').first.click()
    check(bounds()==base,'Closing dispatch preserves world viewport')
    check(not any(result[k] for k in ('errors','networkAttempts','localDependencies','failedRequests')),'Offline runtime clean')
    report['status']='PASS'

try:
    result["interfaces"] = [name for _, name in socket.if_nameindex()]
    result["routes"] = Path("/proc/net/route").read_text().splitlines()
    need(set(result["interfaces"]) == {"lo"}, "Network namespace is not isolated")
    need(len(result["routes"]) <= 1, "Network namespace has a route")
    result["htmlBytes"] = source.stat().st_size
    result["sha256"] = digest(source)
    expected = Path("dist/offline.sha256").read_text().split()[0]
    need(result["sha256"] == expected, "HTML checksum mismatch")
    with tempfile.TemporaryDirectory(prefix="dacky-0001-") as folder:
        target = Path(folder) / "offline.html"
        shutil.copyfile(source, target)
        need(list(Path(folder).iterdir()) == [target], "Unexpected sibling assets")
        need(digest(target) == expected, "Isolated file differs from build")
        url = target.as_uri()
        result["isolatedFile"] = url
        with sync_playwright() as pw:
            browser = pw.chromium.launch(executable_path="/usr/bin/google-chrome",
                headless=True, args=["--no-sandbox", "--disable-dev-shm-usage",
                "--disable-background-networking"])
            video_opts={'record_video_dir':str(OUT/'combat-r4-video'),'record_video_size':{'width':1280,'height':720}} if os.getenv('DACKY_COMBAT_R4')=='1' else {}
            ctx = browser.new_context(viewport={"width": 1280, "height": 720},
                                      service_workers="block", offline=True,**video_opts)
            def capture_request(req):
                address = req.url
                scheme = urlsplit(address).scheme
                record = {"url": safe_url(address), "type": req.resource_type}
                result["requests"].append(record)
                if scheme in ("http", "https", "ws", "wss", "ftp"):
                    result["networkAttempts"].append(record)
                elif scheme == "file" and address != url:
                    result["localDependencies"].append(record)
            def block_network(route):
                route.abort("internetdisconnected")
            ctx.route("**/*", lambda route: block_network(route)
                      if urlsplit(route.request.url).scheme in ("http", "https", "ws", "wss", "ftp")
                      else route.continue_())
            ctx.on("request", capture_request)
            ctx.on("requestfailed", lambda req: result["failedRequests"].append(
                {"url": safe_url(req.url), "failure": req.failure}))
            page = ctx.new_page()
            page.on("pageerror", lambda error: result["errors"].append(str(error)))
            page.on("console", lambda msg: result["errors"].append(msg.text[:500])
                    if msg.type == "error" else None)
            try:
                page.goto(url, wait_until="domcontentloaded", timeout=90000)
                if os.getenv('DACKY_PLAYER_SCOPE') == 'command-hud':
                    result['scope']='command-hud'
                    command_hud_native(page,result)
                    result['status']='PASS'
                elif os.getenv('DACKY_PLAYER_SCOPE') == 'imperial-gold':
                    result['scope']='imperial-gold'
                    golden_native(page,result)
                    result['status']='PASS'
                elif os.getenv('DACKY_PLAYER_SCOPE') == 'city-map-first':
                    result['scope']='city-map-first'
                    # City geometry and demolition engine already passed CI52940804175; capture compact queue and current world interaction.
                    if os.getenv('DACKY_CITY_POPULATED_ONLY')=='1':city_immersive_populated_native(page,result)
                    elif os.getenv('DACKY_CITY_ART_R4')=='1':city_premium_fresh_native(page,result)
                    else:city_map_first_native(page,result)
                    if os.getenv('DACKY_CITY_RESET')!='1':world_map_first_native(page,result)
                    result['status']='PASS'
                elif os.getenv('DACKY_PLAYER_SCOPE') == 'rare-training-native':
                    result['scope']='rare-training-native'
                    rare_training_native(page,result)
                    result['status']='PASS'
                elif os.getenv('DACKY_PLAYER_SCOPE') == 'city-management-final':
                    result['scope']='city-management-final'
                    city_management_final_native(page,result)
                    result['status']='PASS'
                elif os.getenv('DACKY_PLAYER_SCOPE') == 'defense-roster-native':
                    result['scope']='defense-roster-native'
                    defense_roster_native(page,result)
                    result['status']='PASS'
                elif os.getenv('DACKY_PLAYER_SCOPE') == 'governance-native':
                    result['scope']='governance-native'
                    governance_native_closure(page,result)
                    result['status']='PASS'
                elif os.getenv('DACKY_PLAYER_SCOPE') == 'outer-civic':
                    result['scope']='outer-civic'
                    outer_civic_release(page,result)
                    result['status']='PASS'
                elif os.getenv('DACKY_PLAYER_SCOPE') == 'concept-competition':
                    result['scope']='concept-competition'
                    premium_concept_competition(page,result)
                    result['status']='PASS'
                elif os.getenv('DACKY_PLAYER_SCOPE') == 'release-candidate':
                    result['scope']='release-candidate-earned-save'
                    earned_release_candidate(page,result)
                    result['status']='PASS'
                elif os.getenv('DACKY_PLAYER_SCOPE') == 'gs01':
                    result['scope']='GS01'
                    gs01_reward_resume(page,result)
                    gs01_endgame_capture(page,result)
                    city_management_resume(page,result,visual_only=True)
                    result['status']='PASS'
                elif os.getenv('DACKY_PLAYER_SCOPE') == 'city-management':
                    result['scope']='05-premium-ux-viewport'
                    city_management_resume(page,result)
                    result['status']='PASS'
                elif os.getenv('DACKY_PLAYER_SCOPE') == 'practical-layout':
                    result['scope']='practical-layout'
                    practical_layout_resume(page,result)
                    result['status']='PASS'
                elif os.getenv('DACKY_PLAYER_SCOPE') == 'practical-building':
                    result['scope']='practical-building'
                    practical_building_resume(page,result)
                    result['status']='PASS'
                elif os.getenv('DACKY_PLAYER_SCOPE') == 'city-outer-remaining':
                    result['scope']='04.04–04.06'
                    outer_remaining_resume(page,result)
                    result['status']='PASS'
                elif os.getenv('DACKY_PLAYER_SCOPE') == 'city-outer-canonical':
                    result['scope']='04.02/04.03-resume'
                    outer_canonical_resume(page,result)
                    result['status']='PASS'
                elif os.getenv('DACKY_PLAYER_SCOPE') in ('city-inner-two','city-inner-two-resume'):
                    result['scope']='03.02/03.04-resume' if os.getenv('DACKY_PLAYER_SCOPE')=='city-inner-two-resume' else '03.01–03.04'
                    inner_city_two_resume(page,result)
                    result['status']='PASS'
                elif os.getenv('DACKY_PLAYER_SCOPE') == 'city-inner-lock':
                    result['scope']='02.04/02.05/02.07'
                    inner_city_lock_resume(page,result)
                    result['status']='PASS'
                elif os.getenv('DACKY_PLAYER_SCOPE') == 'city-camera':
                    result['scope']='02.01/02.06'
                    inner_city_camera_resume(page,result)
                    inner_city_demolition_resume(page,result)
                    result['status']='PASS'
                elif os.getenv('DACKY_PLAYER_SCOPE') == 'hud-completion':
                    hud_completion_resume(page,result)
                    hud_recall_resume(page,result)
                    result['scope']='01.03–01.06'
                    result['status']='PASS'
                elif os.getenv('DACKY_PLAYER_SCOPE') == 'hud-resources':
                    hud_resources_resume(page,result)
                    result['scope']='01.02'
                    result['status']='PASS'
                elif os.getenv('DACKY_PLAYER_SCOPE') == 'save-reset':
                    save_reset_resume(page,result)
                    result['scope']='00.06'
                    result['status']='PASS'
                elif os.getenv('DACKY_PLAYER_SCOPE') == 'save-import':
                    save_import_resume(page,result)
                    result['scope']='00.05'
                    result['status']='PASS'
                else:
                    page.locator('form[data-form="new-game"]').wait_for(state="visible", timeout=60000)
                    page.wait_for_function("document.documentElement.dataset.offlineBoot === 'loaded'", timeout=30000)
                    page.evaluate("document.fonts.ready")
                    page.wait_for_function("""() => [...document.images].filter(i=>i.getClientRects().length)
                        .every(i=>i.complete && i.naturalWidth>0)""", timeout=15000)
                    page.evaluate("() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))")
                    result["runtime"] = page.evaluate("""() => ({
                      protocol: location.protocol, online: navigator.onLine,
                      boot: document.documentElement.dataset.offlineBoot,
                      title: document.title, heading: document.querySelector('.game-login h1')?.textContent,
                      start: document.querySelector('form[data-form="new-game"] button')?.textContent,
                      images: [...document.images].filter(i=>i.getClientRects().length)
                         .map(i=>({embedded:i.currentSrc.startsWith('data:'),width:i.naturalWidth,height:i.naturalHeight})),
                      embeddedAssets: Object.keys(globalThis.__DACKY_EMBEDDED_ASSETS__||{}).length,
                      resources: performance.getEntriesByType('resource').map(e=>({
                         url: /^(data|blob):/.test(e.name)?e.name.split(':')[0]+':<embedded>':e.name,
                         type:e.initiatorType
                      }))
                    })""")
                    capture(page,path=str(OUT / "00.01-offline-startup.png"), timeout=20000)
                    runtime = result["runtime"]
                    need(runtime["protocol"] == "file:", "Not file://")
                    need(runtime["online"] is False, "Browser reports online")
                    need(runtime["heading"] == "Đắc Kỷ Trụ Vương", "Startup heading missing")
                    need(runtime["start"].strip() == "Khai mở cơ đồ", "Startup action missing")
                    need(runtime["embeddedAssets"] > 0, "Embedded asset registry missing")
                    need(runtime["images"] and all(i["embedded"] and i["width"] > 0 for i in runtime["images"]),
                         "Visible startup image not embedded/decoded")
                    need(not result["networkAttempts"], "External request attempted")
                    need(not result["localDependencies"], "Companion file requested")
                    need(not result["failedRequests"], "Resource request failed")
                    need(not result["errors"], "Browser errors")
                    result["status"] = "PASS"
                    # 00.02: same real offline page. Do not submit new-game or import a save.
                    startup = {"status": "FAIL", "viewports": [], "fileChooser": False}
                    result["startupUI"] = startup
                    try:
                        for width, height in [(1280, 720), (1920, 1080)]:
                            page.set_viewport_size({"width": width, "height": height})
                            page.evaluate("() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))")
                            layout = page.evaluate("""() => {
                              const card = document.querySelector('.game-login-card');
                              const controls = ['#new-city-name','form[data-form="new-game"] button','#import-file'];
                              const rect = e => { const r=e.getBoundingClientRect(); return {x:r.x,y:r.y,w:r.width,h:r.height}; };
                              return {card:rect(card),text:card.innerText,background:getComputedStyle(document.querySelector('.game-login')).backgroundImage.includes('data:'),
                                controls:controls.map(s=>{const e=document.querySelector(s);if(!e)return {selector:s,missing:true};const r=e.getBoundingClientRect(),hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
                                return {selector:s,...rect(e),hit:hit===e||e.contains(hit),disabled:e.disabled};})};
                            }""")
                            startup["viewports"].append({"width": width, "height": height, **layout})
                            capture(page,path=str(OUT / f"00.02-startup-{width}x{height}.png"), timeout=20000)
                            need(layout["background"], "Startup background is not embedded")
                            need(layout["card"]["x"] >= 0 and layout["card"]["x"]+layout["card"]["w"] <= width, "Startup card clipped")
                            need(all(not c.get("missing") and c["hit"] and not c["disabled"] and c["h"]>=44 and c["x"]>=0 and c["y"]>=0 and c["x"]+c["w"]<=width and c["y"]+c["h"]<=height for c in layout["controls"]), "Startup control clipped, disabled or obstructed")
                        page.set_viewport_size({"width":1280,"height":720})
                        with page.expect_file_chooser(timeout=10000) as chooser:
                            page.locator("#import-file").click()
                        chooser.value.set_files([])
                        startup["fileChooser"] = True
                        need(page.locator('form[data-form="new-game"]').is_visible(), "Empty chooser changed game")
                        need(not result["networkAttempts"] and not result["localDependencies"] and not result["failedRequests"] and not result["errors"], "Startup interaction caused dependency/error")
                        startup["status"] = "PASS"
                        # 00.03: actual fresh-account click; no injected state or resources.
                        creation = {"status": "FAIL"}
                        result["newAccount"] = creation
                        contract = json.loads((OUT / "00.03-expected.json").read_text(encoding="utf-8"))
                        name = contract["expected"]["name"]
                        need(page.evaluate("localStorage.getItem('dacky-mobile-save-v1') === null"), "Not a fresh account")
                        page.locator("#new-city-name").fill("  " + name + "  ")
                        capture(page,path=str(OUT / "00.03-before-create.png"), timeout=20000)
                        # Freeze elapsed game time before actual new-account click; no injected state.
                        from datetime import datetime, timezone
                        page.clock.set_fixed_time(datetime.now(timezone.utc))
                        page.locator('form[data-form="new-game"] button').click()
                        page.locator('#primary-nav [data-view="city"]').wait_for(state="visible", timeout=60000)
                        page.wait_for_function("localStorage.getItem('dacky-mobile-save-v1') !== null", timeout=30000)
                        actual = page.evaluate("""() => {
                          const s=JSON.parse(localStorage.getItem('dacky-mobile-save-v1'));
                          return {version:s.version,name:s.profile.name,resources:s.resources,population:s.population,morale:s.morale,fame:s.fame,levels:s.levels,
                            heroes:s.heroes.map(h=>({id:h.id,level:h.level,xp:h.xp,assigned:h.assigned,equipment:h.equipment})),
                            army:s.army,wounded:s.wounded,cities:s.cities.map(c=>({id:c.id,name:c.name,level:c.level,population:c.population,isCapital:c.isCapital})),
                            items:[...s.items].sort(),tutorialStep:s.tutorialStep,reports:s.reports.length,
                            queues:Object.fromEntries(['construction','training','research','march'].map(k=>[k,s.queues[k]]))};
                        }""")
                        creation.update({"actual": actual, "expected": contract["expected"], "hero": contract["hero"], "troop": contract["troop"], "sourceItems": contract["sourceItems"]})
                        page.evaluate("document.fonts.ready")
                        capture(page,path=str(OUT / "00.03-after-create.png"), timeout=20000)
                        creation["realmName"] = page.locator("#realm-title").inner_text()
                        creation["cityVisible"] = page.locator(".city174-stage").is_visible()
                        need(actual == contract["expected"], "Initial save differs from locked G00 contract: " + str({k: {"actual": actual.get(k), "expected": v} for k,v in contract["expected"].items() if actual.get(k)!=v}))
                        need(creation["realmName"] == name and creation["cityVisible"], "Initial city/name not displayed")
                        need(not result["networkAttempts"] and not result["localDependencies"] and not result["failedRequests"] and not result["errors"], "Creation caused dependency/error")
                        creation["status"] = "PASS"
                        if os.getenv("DACKY_PLAYER_SCOPE") == "starter-outer":
                            page.locator('.art06-zone-tabs [data-zone="outer"]').click()
                            plots=page.locator('.city-extra-plot[data-occupied="true"]')
                            rows=plots.evaluate_all("(xs)=>xs.map(e=>({id:e.dataset.type,plot:e.dataset.plot,text:e.innerText}))")
                            need(sorted(x["id"] for x in rows)==sorted(['farm','grove','mine','foundryfield']),"Wrong starter outer plots "+str(rows))
                            creation["starterOuter"]=rows
                            capture(page,path=str(OUT/'outer-starter-four.png'),animations='disabled')
                            if os.getenv("DACKY_OUTER_FAMILY_AUDIT")=="1":
                                # Verify all public fresh-account surfaces, not just the initial map.
                                empty=page.locator('.city-extra-plot[data-unlocked="true"][data-occupied="false"]').first
                                empty.click()
                                picker=page.locator('.city-plot-picker:visible .city-plot-type')
                                need(picker.evaluate_all("(xs)=>xs.map(e=>e.dataset.building)")==['farm','grove','mine','foundryfield'],'Duplicate picker family')
                                need(picker.locator('b').all_text_contents()==['Ruộng lúa','Trại gỗ','Mỏ đá','Mỏ đồng'],'Wrong picker labels')
                                capture(page,path=str(OUT/'outer-family-picker.png'),animations='disabled')
                                page.locator('.art01-inspector:visible [data-action="cityClose"]').click()
                                page.locator('.city174-map-tools [data-action="cityDirectory"]').click()
                                directory=page.locator('.art01-directory:visible')
                                need(directory.locator('[data-building="lumber"],[data-building="quarry"]').count()==0,'Old directory profile')
                                for id in ['farm','grove','mine','foundryfield']:
                                    need(directory.locator('[data-building="'+id+'"]').count()==1,'Directory family '+id)
                                page.locator('.art01-directory:visible [data-action="cityDirectory"]').click()
                                page.locator('.city-management-drawer > summary').click()
                                page.locator('#native-city-tab-production').click()
                                budget=page.locator('[data-p01-budget-city="capital"]')
                                budget.locator(':scope > summary').click()
                                labor=budget.locator('[data-p03-labor-city="capital"]')
                                labor.locator(':scope > summary').click()
                                need(labor.locator('[data-p03-labor-family]').count()==6,'Expected six economic industries including forge and market')
                                need(labor.locator('[data-p03-labor-row="lumber"]:visible,[data-p03-labor-row="quarry"]:visible').count()==0,'Inactive legacy labor profile visible')
                                capture(page,path=str(OUT/'outer-family-labor.png'),animations='disabled')
                                page.locator('#primary-nav [data-view="library"]').click()
                                page.locator('[data-source-category]').select_option('cong-trinh')
                                page.locator('#source-query').fill('Trại gỗ')
                                page.locator('form[data-form="source-search"] button').click()
                                need(page.locator('.lib22-entry h3').all_text_contents().count('Trại gỗ')==1 and page.locator('.lib22-entry[data-p10-source-id="grove"]').count()==0,'Duplicate wood library entry')
                                page.locator('#source-query').fill('Mỏ đá')
                                page.locator('form[data-form="source-search"] button').click()
                                need(page.locator('.lib22-entry h3').all_text_contents().count('Mỏ đá')==1 and page.locator('.lib22-entry[data-p10-source-id="mine"]').count()==0,'Duplicate stone library entry')
                                capture(page,path=str(OUT/'outer-family-library.png'),animations='disabled')
                                # Restore a deliberately prepared legacy save with both paid old and standard profiles.
                                page.evaluate("""()=>{const key='dacky-mobile-save-v1',s=JSON.parse(localStorage.getItem(key));s.levels.lumber=2;s.levels.quarry=1;s.cityPrimarySites.lumber='b-lumber';s.cityPrimarySites.quarry='b-quarry';localStorage.setItem(key,JSON.stringify(s));}""")
                                page.goto(page.url.split("#")[0]+"#city",wait_until="domcontentloaded",timeout=90000)
                                page.locator('.city174-stage').wait_for(timeout=60000)
                                page.locator('.art06-zone-tabs [data-zone="outer"]').click()
                                for ids,family,label in [(['b-lumber','b-grove'],'grove','Trại gỗ'),(['b-quarry','b-mine'],'mine','Mỏ đá')]:
                                    lots=[page.locator('.city-extra-plot[data-plot="'+id+'"]') for id in ids]
                                    need(all(lot.get_attribute('data-type')==family and lot.locator('.city-building-info b').inner_text()==label for lot in lots),'Legacy visible type '+family)
                                    need(lots[0].locator('img').get_attribute('src')==lots[1].locator('img').get_attribute('src'),'Legacy art split '+family)
                                capture(page,path=str(OUT/'outer-family-legacy.png'),animations='disabled')
                                page.locator('.city-management-drawer > summary').click()
                                page.locator('#native-city-tab-production').click()
                                budget=page.locator('[data-p01-budget-city="capital"]')
                                budget.locator(':scope > summary').click()
                                labor=budget.locator('[data-p03-labor-city="capital"]')
                                labor.locator(':scope > summary').click()
                                need(labor.locator('[data-p03-labor-family]').count()==6 and labor.locator('[data-p03-labor-family="grove"]').count()==1 and labor.locator('[data-p03-labor-family="mine"]').count()==1,'Legacy labor public family count')
                                need(labor.locator('[data-p03-labor-row="lumber"]:visible,[data-p03-labor-row="quarry"]:visible').count()==0,'Legacy profiles visible outside expanded details')
                                capture(page,path=str(OUT/'outer-family-legacy-labor.png'),animations='disabled')
                                creation["outerFamilyAudit"]={'status':'PASS','picker':4,'directory':4,'laborFamilies':6,'woodLibrary':1,'stoneLibrary':1,'legacyMap':True,'legacyLaborFamilies':6}
                            need(not any(result[k] for k in ('errors','networkAttempts','localDependencies','failedRequests')),'Starter outer errors')
                        if os.getenv("DACKY_PLAYER_SCOPE") == "city-resume":
                            city_and_resume(page, ctx, url, result, name)
                    except Exception as exc:
                        if startup["status"] != "PASS":
                            startup["failure"] = str(exc)
                        elif "newAccount" in result:
                            result["newAccount"]["failure"] = str(exc)
                        raise
            except Exception:
                if not (OUT / "00.01-offline-startup.png").exists():
                    try:
                        capture(page,path=str(OUT / "00.01-failure.png"), timeout=5000)
                    except Exception:
                        pass
                raise
            finally:
                ctx.close()
                if video_opts and page.video:
                    name='earned-switch' if os.getenv('DACKY_CITY_POPULATED_ONLY')=='1' else 'manual-command'
                    src=Path(page.video.path());dst=OUT/('combat-r4-'+name+'.webm');shutil.move(str(src),str(dst))
                    result['video']={'file':dst.name,'bytes':dst.stat().st_size,'sha256':digest(dst)}
                browser.close()
except Exception as exc:
    result["failure"] = str(exc)
    traceback.print_exc()
finally:
    (OUT / "00.01-receipt.json").write_text(json.dumps(result, ensure_ascii=False, indent=2), encoding="utf-8")
    print("PLAYER 00.01 " + json.dumps(result, ensure_ascii=False))
if os.getenv('DACKY_PLAYER_SCOPE') == 'command-hud':
    if result['status']!='PASS' or result.get('worldMapFirst',{}).get('status')!='PASS':
        raise SystemExit(1)
elif os.getenv('DACKY_PLAYER_SCOPE') == 'imperial-gold':
    if result['status']!='PASS' or result.get('golden',{}).get('status')!='PASS':
        raise SystemExit(1)
elif os.getenv('DACKY_PLAYER_SCOPE') == 'city-map-first':
    if result['status']!='PASS' or result.get('cityMapFirst',{}).get('status')!='PASS' or (os.getenv('DACKY_CITY_RESET')!='1' and result.get('worldMapFirst',{}).get('status')!='PASS'):
        raise SystemExit(1)
elif os.getenv('DACKY_PLAYER_SCOPE') == 'rare-training-native':
    if result['status']!='PASS' or result.get('rareTrainingNative',{}).get('status')!='PASS':
        raise SystemExit(1)
elif os.getenv('DACKY_PLAYER_SCOPE') == 'city-management-final':
    if result['status']!='PASS' or result.get('cityManagementFinal',{}).get('status')!='PASS':
        raise SystemExit(1)
elif os.getenv('DACKY_PLAYER_SCOPE') == 'defense-roster-native':
    if result['status']!='PASS' or result.get('defenseRosterNative',{}).get('status')!='PASS':
        raise SystemExit(1)
elif os.getenv('DACKY_PLAYER_SCOPE') == 'governance-native':
    if result['status']!='PASS' or result.get('governanceNative',{}).get('status')!='PASS':
        raise SystemExit(1)
elif os.getenv('DACKY_PLAYER_SCOPE') == 'outer-civic':
    if result['status']!='PASS' or result.get('outerCivic',{}).get('status')!='PASS':
        raise SystemExit(1)
elif os.getenv('DACKY_PLAYER_SCOPE') == 'concept-competition':
    if result['status'] != 'PASS' or result.get('conceptCompetition',{}).get('status') != 'PASS':
        raise SystemExit(1)
elif os.getenv('DACKY_PLAYER_SCOPE') == 'release-candidate':
    if result['status'] != 'PASS' or result.get('earnedRelease',{}).get('status') != 'PASS':
        raise SystemExit(1)
elif os.getenv('DACKY_PLAYER_SCOPE') == 'gs01':
    if result['status'] != 'PASS' or result.get('gs01',{}).get('status') != 'PASS':
        raise SystemExit(1)
elif os.getenv('DACKY_PLAYER_SCOPE') == 'city-management':
    if result['status'] != 'PASS' or result.get('cityManagement',{}).get('status') != 'PASS':
        raise SystemExit(1)
elif os.getenv('DACKY_PLAYER_SCOPE') in ('practical-building','practical-layout'):
    key='practicalLayout' if os.getenv('DACKY_PLAYER_SCOPE')=='practical-layout' else 'practicalBuilding'
    if result['status']!='PASS' or result.get(key,{}).get('status')!='PASS' or any(result[k] for k in ('errors','networkAttempts','localDependencies','failedRequests')):
        raise SystemExit(1)
elif os.getenv('DACKY_PLAYER_SCOPE') == 'city-outer-remaining':
    if result['status'] != 'PASS' or result.get('outerRemaining',{}).get('status') != 'PASS':
        raise SystemExit(1)
elif os.getenv('DACKY_PLAYER_SCOPE') == 'city-outer-canonical':
    if result['status'] != 'PASS' or result.get('outerCanonical',{}).get('status') != 'PASS':
        raise SystemExit(1)
elif os.getenv('DACKY_PLAYER_SCOPE') in ('city-inner-two','city-inner-two-resume'):
    if result['status'] != 'PASS' or result.get('innerCityTwo',{}).get('status') != 'PASS':
        raise SystemExit(1)
elif os.getenv('DACKY_PLAYER_SCOPE') == 'city-inner-lock':
    if result['status'] != 'PASS' or result.get('innerCityLock',{}).get('status') != 'PASS':
        raise SystemExit(1)
elif os.getenv('DACKY_PLAYER_SCOPE') == 'city-camera':
    if result['status'] != 'PASS' or result.get('cityCamera',{}).get('status') != 'PASS' or result.get('innerDemolition',{}).get('status') != 'PASS':
        raise SystemExit(1)
elif os.getenv('DACKY_PLAYER_SCOPE') == 'hud-completion':
    if result['status'] != 'PASS' or result.get('hudCompletion',{}).get('status') != 'PASS' or result.get('hudRecall',{}).get('status') != 'PASS':
        raise SystemExit(1)
elif os.getenv('DACKY_PLAYER_SCOPE') == 'hud-resources':
    if result['status'] != 'PASS' or result.get('hudResources',{}).get('status') != 'PASS':
        raise SystemExit(1)
elif os.getenv('DACKY_PLAYER_SCOPE') == 'save-reset':
    if result['status'] != 'PASS' or result.get('saveResetResume',{}).get('status') != 'PASS':
        raise SystemExit(1)
elif os.getenv('DACKY_PLAYER_SCOPE') == 'save-import':
    if result['status'] != 'PASS' or result.get('saveImportResume',{}).get('status') != 'PASS':
        raise SystemExit(1)
elif result["status"] != "PASS" or result.get("startupUI", {}).get("status") != "PASS" or result.get("newAccount", {}).get("status") != "PASS" or (os.getenv("DACKY_PLAYER_SCOPE")=="city-resume" and (result.get("cityResume",{}).get("status")!="PASS" or result.get("firstConstruction",{}).get("status")!="PASS" or result.get("firstHeroEquipment",{}).get("status")!="PASS")):
    raise SystemExit(1)
