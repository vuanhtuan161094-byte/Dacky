"""Real offline quest button clicks: navigation must not perform a gameplay action."""
import json,os,traceback,hashlib,subprocess
from datetime import datetime,timezone
from pathlib import Path
from playwright.sync_api import sync_playwright
OUT=Path('qa/quest-navigation-evidence');OUT.mkdir(exist_ok=True,parents=True)
res={'head':os.environ.get('GITHUB_SHA'),'status':'FAIL','cases':[],'errors':[]}
scoped=os.environ.get('DACKY_PLAYER_SCOPE')=='06.02'
offline=Path('dist/offline.html').resolve()
if scoped:res.update(scope='06.02',htmlBytes=offline.stat().st_size,sha256=hashlib.sha256(offline.read_bytes()).hexdigest(),networkAttempts=[],localDependencies=[])
def check(v,m):
    if not v:raise AssertionError(m)
try:
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path='/usr/bin/google-chrome',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
        page=browser.new_page(viewport={'width':1280,'height':720},service_workers='block',offline=scoped)
        page.on('pageerror',lambda e:res['errors'].append(str(e)))
        if scoped:
            def request(req):
                url=req.url.split('#')[0]
                if url.startswith(('http:','https:','ws:','wss:')):res['networkAttempts'].append(url)
                elif url.startswith('file:') and url!=offline.as_uri():res['localDependencies'].append(url)
            page.on('request',request)
            page.on('console',lambda m:res['errors'].append(m.text[:500]) if m.type=='error' else None)
        page.goto(Path('dist/offline.html').resolve().as_uri(),wait_until='domcontentloaded',timeout=90000)
        page.locator('#new-city-name').fill('QA Điều hướng',timeout=60000)
        page.locator('form[data-form="new-game"] button').first.click()
        page.locator('.art01-guide').wait_for(timeout=60000)
        check('0/3' in page.locator('.city-queue-toggle').inner_text(),'Starter HUD missing three slots')
        def main_tasks():
            page.locator('#primary-nav [data-view="quests"]').click()
            tab=page.locator('[role="tab"][aria-label="Chính tuyến D07"]')
            if tab.count():tab.click()
            chapter=page.locator('.p09-chapter').filter(has_text='Tây Kỳ khởi nghĩa').first
            chapter.locator('summary').click() if not chapter.evaluate('el=>el.open') else None
            return chapter
        def go(focus,expected,selector):
            chapter=main_tasks()
            target=chapter.locator('[data-quest-focus="'+focus+'"]').first
            target.wait_for(state='visible',timeout=15000)
            target.click()
            page.wait_for_function("view=>location.hash==='#'+view",arg=expected,timeout=15000)
            page.locator(selector).first.wait_for(state='visible',timeout=15000)
            res['cases'].append(focus)
            page.screenshot(path=str(OUT/(focus+'.png')),timeout=20000)
        if scoped:
            chapter=main_tasks()
            page.screenshot(path=str(OUT/'06.02-main-before.png'))
            claim=chapter.locator('[data-action="claimD07Task"][data-quest="d07-c1-q1"]')
            check(claim.is_enabled(),'Starter earned claim must be available')
            claim.click()
            page.wait_for_function("Boolean(JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).d08Runtime.questClaims?.['d07-c1-q1'])")
            chapter=main_tasks()
            check(chapter.locator('[data-action="claimD07Task"][data-quest="d07-c1-q1"]').is_disabled(),'Claimed reward must not be clickable again')
            res['claimedStarter']=True
            page.screenshot(path=str(OUT/'06.03-main-claimed.png'))
            for name in ('Hằng ngày','Hằng tuần','Thành tựu','Thăng quan'):
                tab=page.get_by_role('tab',name=name,exact=True)
                tab.click()
                pane=page.locator('#'+tab.get_attribute('aria-controls'))
                check(pane.is_visible(),name+' tab hidden')
                page.screenshot(path=str(OUT/({'Hằng ngày':'06.04-daily','Hằng tuần':'06.04-weekly','Thành tựu':'06.04-milestone','Thăng quan':'06.05-rank'}[name]+'.png')))
            res['cycleAndRankTabs']='OBSERVED'
        go('building','city','.art01-inspector')
        go('train','army','#train-count')
        check(page.locator('#train-count').input_value()=='20','Training quantity not selected')
        go('recruit','heroes','.hero-recruit-view')
        go('formation','heroes','[data-live-hero-tab="formation"][aria-pressed="true"]')
        go('scout','world','.map-side')
        go('raid','world','.map-side')
        check(page.evaluate("JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).version")==4,'Save schema changed')
        if scoped:
            # Prepared fixtures only. Use canonical engine quote/IDs, no fabricated rewards
            # or mutation of the live player's save. New isolated browser contexts.
            source = """
import * as E from './src/engine.js';
import {ITEMS} from './src/catalog.js';
import {D07_CHAPTERS,recordD07} from './src/d07-runtime.js';
import {officialPromotionQuote} from './src/official-rank.js';
const now=Date.now(),fresh=name=>E.createNewGame(name,now);
const item=id=>ITEMS.find(i=>String(i.mobileSourceId)===String(id)&&i.type==='vật phẩm');
let full=fresh('QA kho đầy');for(const k of Object.keys(full.resources))full.resources[k]=Math.max(full.resources[k],E.storageCapacity(full,k));
full=E.migrateSave(full,now);
const task=D07_CHAPTERS[0].tasks[0],cap=E.storageCapacity(full,'food');
let rank=fresh('QA sắc phong');Object.assign(rank.levels,{citadel:8,storehouse:8,market:1});rank.heroes[0].highestLevel=65;rank.gameplay.official=3;rank.gameplay.questVouchers=1000;rank.fame=10000;rank.resources.gold=8000;rank.items.push(item(4702).id,item(95824).id);
rank=E.migrateSave(rank,now);
const offer=E.quoteEarnedItem(rank,'95821',now),quote=officialPromotionQuote(rank,ITEMS);
if(!offer?.available||quote.materials.find(m=>m.id==='4701')?.missing!==1)throw Error('Rank fixture invalid: '+JSON.stringify({offer,quote}));
console.log(JSON.stringify({now,full,cap,task:task.id,food:task.reward.resources.food,vouchers:task.reward.questVouchers,rank,offer:{id:'95821',price:offer.row.offer.vouchers,item:item(95821).id},rankGold:quote.gold,rankVouchers:quote.row.reward.questVouchers,rankItems:[item(4702).id,item(95824).id,item(95821).id]}));
"""
            fixture=json.loads(subprocess.check_output(['node','--input-type=module','-e',source],text=True).strip().splitlines()[-1])
            def prepared(payload):
                context=browser.new_context(viewport={'width':1280,'height':720},service_workers='block',offline=True)
                p=context.new_page()
                p.on('pageerror',lambda e:res['errors'].append(str(e)))
                p.on('request',request)
                p.on('console',lambda m:res['errors'].append(m.text[:500]) if m.type=='error' else None)
                p.clock.set_fixed_time(datetime.fromtimestamp(fixture['now']/1000,tz=timezone.utc))
                raw=json.dumps(payload,ensure_ascii=True)
                p.add_init_script("if(!localStorage.getItem('dacky-mobile-save-v1'))localStorage.setItem('dacky-mobile-save-v1',"+json.dumps(raw)+");")
                p.goto(offline.as_uri()+'#quests',wait_until='domcontentloaded',timeout=90000)
                p.locator('[role="tab"][aria-label="Chính tuyến D07"]').wait_for(timeout=60000)
                return context,p
            def saved(p):
                return p.evaluate("JSON.parse(localStorage.getItem('dacky-mobile-save-v1'))")
            def select(p,label):
                p.get_by_role('tab',name=label,exact=True).click()
            # Capacity overflow is claimed via actual UI, then a prepared copy
            # of the persisted receipt has exactly 100 free food storage.
            ctx,p=prepared(fixture['full'])
            select(p,'Chính tuyến D07')
            chapter=p.locator('.p09-chapter').filter(has_text='Tây Kỳ khởi nghĩa').first
            if not chapter.evaluate('el=>el.open'):chapter.locator('summary').click()
            claim=chapter.locator('[data-action="claimD07Task"][data-quest="'+fixture['task']+'"]')
            check(claim.is_enabled() and 'Bảo lưu' in claim.inner_text(),'Full warehouse must offer reserve')
            p.screenshot(path=str(OUT/'06.03-full-before.png'))
            claim.click()
            p.wait_for_function("id=>Boolean(JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).d08Runtime.questClaims?.[id]?.pendingResources)",arg=fixture['task'])
            held=saved(p);record=held['d08Runtime']['questClaims'][fixture['task']]
            check(record['pendingResources']['food']==fixture['food'],'Exact reserved food')
            check(held['gameplay']['questVouchers']==fixture['full']['gameplay']['questVouchers']+fixture['vouchers'],'One voucher receipt')
            check(claim.is_disabled(),'Reserved claim cannot repeat')
            select(p,'Thưởng bảo lưu')
            check(p.locator('[data-action="claimD07Pending"]').is_disabled(),'Full store cannot receive')
            p.screenshot(path=str(OUT/'06.03-pending-full.png'))
            ctx.close()
            held['resources']['food']=fixture['cap']-100
            ctx,p=prepared(held)
            select(p,'Thưởng bảo lưu')
            pending=p.locator('[data-action="claimD07Pending"]')
            check(pending.is_enabled(),'Free storage must enable partial receipt')
            pending.click()
            p.wait_for_function("arg=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).d08Runtime.questClaims[arg.id].pendingResources.food===arg.left",arg={'id':fixture['task'],'left':fixture['food']-100})
            after=saved(p)
            check(after['resources']['food']==fixture['cap'],'Partial delivery exact capacity')
            check(after['gameplay']['questVouchers']==held['gameplay']['questVouchers'],'No duplicate vouchers on delivery')
            check(pending.is_disabled(),'Full again; remaining reward retained')
            p.screenshot(path=str(OUT/'06.03-pending-partial.png'))
            res['pendingResourceTransaction']={'status':'PASS','fixture':'prepared full capacity and 100 free food','held':fixture['food'],'delivered':100,'remaining':fixture['food']-100,'vouchers':fixture['vouchers']}
            ctx.close()
            # Rank 4: buy actual alternate input from existing quote, then
            # settle original + alternate items via existing promotion control.
            ctx,p=prepared(fixture['rank'])
            select(p,'Thăng quan')
            promote=p.locator('.g06-rank-panel [data-action="officialPromote"]')
            check(promote.is_disabled(),'Missing material must block rank')
            exchange=p.locator('.g06-rank-panel [data-action="buyEarnedItem"][data-source-id="'+fixture['offer']['id']+'"]')
            check(exchange.is_enabled(),'Exact alternate offer must be available')
            exchange.scroll_into_view_if_needed()
            p.screenshot(path=str(OUT/'06.05-rank-exchange.png'))
            exchange.click()
            p.wait_for_function("id=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).items.includes(id)",arg=fixture['offer']['item'])
            bought=saved(p)
            check(bought['gameplay']['questVouchers']==1000-fixture['offer']['price'],'Exact offer debit')
            check(promote.is_enabled(),'Obtained missing material must unlock promotion')
            promote.scroll_into_view_if_needed()
            p.screenshot(path=str(OUT/'06.05-rank-ready.png'))
            promote.click()
            p.wait_for_function("Boolean(JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).d08Runtime.officialPromotionReceipts?.['official-rank-4'])")
            toast=p.locator('[data-studio-reward="promotion"]')
            toast.wait_for(state='visible',timeout=10000)
            p.screenshot(path=str(OUT/'06.05-promotion-fx.png'),animations='allow')
            p.wait_for_timeout(250)
            p.screenshot(path=str(OUT/'06.05-promotion-fx-250ms.png'),animations='allow')
            settled=saved(p);receipt=settled['d08Runtime']['officialPromotionReceipts']['official-rank-4']
            check(settled['gameplay']['official']==4 and receipt['rank']==4,'Rank settlement')
            check(bought['resources']['gold']-settled['resources']['gold']==fixture['rankGold'],'Exact rank gold debit')
            check(sorted(receipt['items'])==sorted(fixture['rankItems']),'Exact original/alternate debit')
            check(settled['gameplay']['questVouchers']==bought['gameplay']['questVouchers']+fixture['rankVouchers'],'Exact one-time rank reward')
            check(promote.is_disabled(),'Next rank blocked by higher requirements')
            check(toast.count()==1,'One successful promotion receipt effect')
            res['promotionTransaction']={'status':'PASS','fixture':'prepared rank3, missing exact alternate','exchange':fixture['offer'],'rank':4,'gold':receipt['gold'],'items':receipt['items'],'vouchers':receipt['vouchers'],'receiptFx':True}
            ctx.close()
        check(not res['errors'],'Browser runtime errors '+str(res['errors']))
        if scoped:check(not res['networkAttempts'] and not res['localDependencies'],'Standalone dependencies')
        browser.close()
        res['status']='PASS'
except Exception as e:
    res['failure']=str(e);traceback.print_exc()
finally:
    (OUT/'browser.json').write_text(json.dumps(res,ensure_ascii=False,indent=2),encoding='utf-8')
    print('QUEST NAVIGATION BROWSER '+json.dumps(res,ensure_ascii=False))
if res['status']!='PASS':raise SystemExit(1)
