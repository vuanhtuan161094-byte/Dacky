import json, pathlib
from playwright.sync_api import sync_playwright
out=pathlib.Path('qa/total-finalization');out.mkdir(parents=True,exist_ok=True)
audit=[]
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    for label,w,h in [('desktop',1440,900),('mobile-landscape',844,390)]:
        page=browser.new_page(viewport={'width':w,'height':h})
        errors=[]
        page.on('pageerror',lambda error:errors.append(str(error)))
        page.goto('http://127.0.0.1:4173/',wait_until='domcontentloaded',timeout=60000)
        page.locator('[data-form="new-game"] button').click(timeout=60000)
        assert page.locator('#primary-nav .nav-illustrated').count()==13
        assert page.locator('#primary-nav .nav-art img').evaluate_all("(imgs)=>Promise.all(imgs.map(i=>i.decode().then(()=>i.naturalWidth>0,()=>false))).then(a=>a.every(Boolean))")
        assert page.locator('#primary-nav').evaluate("(nav)=>nav.scrollWidth<=nav.clientWidth+2")
        page.locator('#primary-nav [data-view="heroes"]').click()
        for key in ('stats','growth','gear','skills','matrix','formation','titles'):
            page.locator('[data-live-hero-tab="'+key+'"]').click()
            assert page.locator('[data-live-hero-panel="'+key+'"]:not([hidden])').count()>0
            assert page.locator('[data-live-hero-tab="'+key+'"]').get_attribute('aria-pressed')=='true'
            page.evaluate('document.fonts.ready')
            if key=='formation':
                assert page.locator('.v5-command-summary progress').count()>0
                assert page.locator('.v5-legacy-formation:not([open])').count()>0
            page.screenshot(path=str(out/(label+'-hero-'+key+'.png')))
        page.locator('[data-open-hero-support]').click()
        assert page.locator('.hero-recruit-window[open]').is_visible()
        assert 0 < page.locator('.hero-recruit-card').count() <= 8
        # Layout acceptance: image-led vertical cards must fill the dedicated window.
        geometry=page.evaluate("""()=>{const grid=document.querySelector('.hero-recruit-grid'),card=grid.querySelector('.hero-recruit-card'),img=card.querySelector('img'),window=document.querySelector('.hero-recruit-window');const g=grid.getBoundingClientRect(),c=card.getBoundingClientRect(),a=img.getBoundingClientRect(),w=window.getBoundingClientRect();return {gridHeight:g.height,windowHeight:w.height,cardWidth:c.width,artWidth:a.width,artHeight:a.height,cardHeight:c.height,columns:getComputedStyle(grid).gridTemplateColumns.split(' ').length}}""")
        assert geometry['columns']==4,geometry
        assert geometry['gridHeight']>geometry['windowHeight']*.45,geometry
        assert geometry['cardWidth']*.38<geometry['artWidth']<geometry['cardWidth']*.60,geometry
        assert geometry['artHeight']>=geometry['cardHeight']*.85,geometry
        assert page.locator('.hero-recruit-art').first.evaluate('(img)=>getComputedStyle(img).objectFit')=='contain'
        page.screenshot(path=str(out/(label+'-hero-recruit.png')))
        page.locator('#hero-recruit-query').fill('khong-co-ten-kiem-thu')
        page.locator('[data-hero-recruit-search]').click()
        assert page.locator('.hero-recruit-card').count()==0
        page.locator('#hero-recruit-query').fill('')
        page.locator('[data-hero-recruit-search]').click()
        assert page.locator('.hero-recruit-card').count()>0
        page.locator('.hero-support-drawer > summary').click()
        assert page.locator('.hero-bottom-tabs').is_visible()
        page.locator('#primary-nav [data-view="events"]').click()
        assert page.locator('.p2-event-card').count()>=4
        page.screenshot(path=str(out/(label+'-events-before.png')))
        page.locator('[data-action="spinPrize"]').click()
        assert '1/6' in page.locator('.p2-event-card').first.inner_text()
        page.locator('[data-event-tab="collection"]').click()
        assert page.locator('.p2-collection-row').count()==4
        page.screenshot(path=str(out/(label+'-collections.png')))
        page.locator('[data-event-tab="offers"]').click()
        page.screenshot(path=str(out/(label+'-offers.png')))
        page.locator('[data-event-tab="honors"]').click()
        assert page.locator('.r4-honor-grid article').count()==7
        assert page.locator('.v4-title-list > div').count()==55
        assert page.locator('[data-action="claimOnlineGift"]').count()==4
        page.screenshot(path=str(out/(label+'-honors.png')))
        page.locator('[data-event-tab="war"]').click()
        assert page.locator('.v4-war-grid article').count()==39
        page.screenshot(path=str(out/(label+'-war-v4.png')))
        page.locator('[data-event-tab="ranking"]').click()
        page.screenshot(path=str(out/(label+'-ranking.png')))
        for view in ('city','army','inventory','world','pve','tech','quests','market','reports','settings','library'):
            page.locator('#primary-nav [data-view="'+view+'"]').click()
            page.evaluate('document.fonts.ready')
            if view=='world':
                page.locator('.map02-ground').wait_for()
                assert page.evaluate("(async()=>{const tiles=[...document.querySelectorAll('.map02-ground defs image')];if(!tiles.length)return false;return (await Promise.all(tiles.map(t=>new Promise(resolve=>{const img=new Image();img.onload=()=>resolve(img.naturalWidth>0);img.onerror=()=>resolve(false);img.src=t.getAttribute('href')})))).every(Boolean)})()")
                page.locator('[data-map-search]').select_option('node-014')
                assert page.locator('.map-node.selected').count()==1
                if label=='mobile-landscape':
                    page.locator('[data-world-pane-choice="target"]').click()
                    assert page.locator('.map-side').is_visible()
                    page.screenshot(path=str(out/(label+'-world-target.png')))
                    page.locator('[data-world-pane-choice="map"]').click()
                    assert page.locator('.world-map').is_visible()
            if view=='inventory':
                page.locator('[data-bag-filter="all"]').click()
                if page.locator('[data-bag-item]').count():
                    page.locator('[data-bag-item]').first.click()
                    assert page.locator('.r3-bag-detail .inventory-item').count()==1
                for tab in ('merchant','forge','equipped'):
                    page.locator('[data-bag-tab="'+tab+'"]').click()
                    assert page.locator('.r3-bag-catalog').count()==1
                    page.screenshot(path=str(out/(label+'-bag-'+tab+'.png')))
                page.locator('[data-bag-tab="bag"]').click()
            page.screenshot(path=str(out/(label+'-'+view+'.png')))
        audit.append({'viewport':label,'pageErrors':errors})
        assert not errors,errors
        page.close()
    battle=browser.new_page(viewport={'width':1280,'height':720})
    battle_errors=[]
    battle.on('pageerror',lambda error:battle_errors.append(str(error)))
    battle.goto('http://127.0.0.1:4173/combat-product.html?squadSmoke=1',wait_until='domcontentloaded',timeout=90000)
    battle.wait_for_function("document.body.dataset.squadSmoke === 'PASS' || document.body.dataset.squadSmoke === 'FAIL' || document.documentElement.dataset.offlineBoot === 'failed'",timeout=60000)
    assert battle.locator('body').get_attribute('data-squad-smoke')=='PASS',battle.locator('body').get_attribute('data-squad-error')
    frames=out/'battle-frames';frames.mkdir(exist_ok=True)
    frame=0
    def capture_round(n):
        global frame
        for _ in range(n):
            battle.screenshot(path=str(frames/('frame-%04d.png'%frame)))
            frame+=1
            battle.wait_for_timeout(110)
    battle.wait_for_function("()=>document.querySelector('.r10-battle-canvas')?.dataset.ready==='1'||!!document.querySelector('.r10-battle-canvas')?.dataset.error",timeout=30000)
    capture_round(8)
    canvas=battle.locator('.r10-battle-canvas')
    assert not canvas.get_attribute('data-error')
    assert int(canvas.get_attribute('data-drawn'))==int(canvas.get_attribute('data-ally'))+int(canvas.get_attribute('data-enemy'))
    assert battle.locator('.fidelity-roster').count()==2
    battle.locator('.fidelity-arena .battle-scenery').evaluate('(img) => img.decode()')
    assert battle.locator('.fidelity-arena .battle-scenery').evaluate('(img) => img.naturalWidth')==1176
    for _ in range(8):
        command=battle.locator('[data-action="battleCommand"]')
        if not command.count() or not command.first.is_visible():break
        command.first.click()
        battle.wait_for_timeout(250)
        capture_round(8)
        if battle.locator('.fidelity-arena').count():
            battle.screenshot(path=str(out/('battle-round-%02d.png'%_)))
    if battle.locator('[data-action="battleAuto"]').count() and battle.locator('[data-action="battleAuto"]').first.is_visible():
        battle.locator('[data-action="battleAuto"]').first.click()
        battle.wait_for_timeout(400)
    battle.screenshot(path=str(out/'battle-after.png'))
    assert not battle_errors,battle_errors
    battle.close()
    browser.close()
(out/'p1-audit.json').write_text(json.dumps(audit,ensure_ascii=False,indent=2))

# Visual evidence small enough for text-only CI inspection (actual runtime, not a mockup).
from PIL import Image, ImageOps, ImageDraw
import base64, io
names=['desktop-honors.png','desktop-war-v4.png','desktop-hero-formation.png','desktop-hero-stats.png','desktop-inventory.png','mobile-landscape-hero-formation.png','battle.png','battle-round-00.png','desktop-city.png','desktop-world.png','mobile-landscape-inventory.png','mobile-landscape-city.png']
sheet=Image.new('RGB',(1000,((len(names)+1)//2)*300),'#1c2622');draw=ImageDraw.Draw(sheet)
for i,name in enumerate(names):
    file=out/name
    if not file.exists():continue
    im=Image.open(file).convert('RGB');im.thumbnail((490,275))
    x=(i%2)*500;y=(i//2)*300
    sheet.paste(im,(x+(500-im.width)//2,y+20));draw.text((x+8,y+4),name,fill='white')
sheet.save(out/'review-sheet.jpg',quality=75)
# Smaller preview for inline inspection from workflow logs.
thumb=sheet.copy();thumb.thumbnail((760,920));buf=io.BytesIO();thumb.save(buf,format='JPEG',quality=40)
print('DACKY_REVIEW_JPEG_BASE64='+base64.b64encode(buf.getvalue()).decode())

# Dedicated hero sheet, with actual full-size screenshots retained in the artifact.
hero_names=['desktop-hero-'+key+'.png' for key in ('stats','growth','gear','skills','matrix','formation','titles','recruit')]
hero_sheet=Image.new('RGB',(1440,4*465),'#211c18')
hero_draw=ImageDraw.Draw(hero_sheet)
for i,name in enumerate(hero_names):
    im=Image.open(out/name).convert('RGB');im.thumbnail((710,440))
    x=(i%2)*720;y=(i//2)*465
    hero_sheet.paste(im,(x+(720-im.width)//2,y+20))
    hero_draw.text((x+8,y+4),name,fill='white')
hero_sheet.save(out/'hero-review-sheet.jpg',quality=88)
for key in ('stats','recruit','formation'):
    im=Image.open(out/('desktop-hero-'+key+'.png')).convert('RGB');im.thumbnail((960,600))
    buf=io.BytesIO();im.save(buf,format='JPEG',quality=65)
    print('HERO_REVIEW_'+key+'='+base64.b64encode(buf.getvalue()).decode())
