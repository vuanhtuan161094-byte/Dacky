"""Actual Chromium screenshots and animated battle evidence from real Engine receipts."""
from pathlib import Path
import json, os, time, traceback
from PIL import Image
from playwright.sync_api import sync_playwright
OUT=Path('qa/p5-premium-combat')
OUT.mkdir(parents=True,exist_ok=True)
ORIGIN='http://127.0.0.1:4173/'
meta=json.loads(Path('qa/playtest/p5-combat-meta.json').read_text())
result={'head':os.environ.get('GITHUB_SHA'),'engineReceipt':meta,'checks':{},'captures':[],'errors':[]}
def require(ok,msg):
    if not ok: raise AssertionError(msg)
def screenshot(page,name):
    p=OUT/(name+'.png')
    page.screenshot(path=str(p),animations='allow')
    result['captures'].append(p.name)
    return p
def load_fixture(browser,filename,hash=''):
    ctx=browser.new_context(viewport={'width':1280,'height':720},service_workers='block',reduced_motion='no-preference')
    page=ctx.new_page()
    page.on('pageerror',lambda e:result['errors'].append(str(e)))
    page.goto(ORIGIN,wait_until='domcontentloaded',timeout=90000)
    page.locator('form[data-form="new-game"]').wait_for(timeout=90000)
    save=json.loads(Path('qa/playtest/'+filename).read_text())
    page.evaluate('(s)=>localStorage.setItem("dacky-mobile-save-v1",JSON.stringify(s))',save)
    page.goto(ORIGIN+hash,wait_until='domcontentloaded',timeout=90000)
    page.reload(wait_until='domcontentloaded',timeout=90000)
    page.wait_for_function('(name)=>document.querySelector("#realm-title")?.textContent.trim()===name',arg=save['profile']['name'],timeout=90000)
    return ctx,page
def battle_ready(page, replay=False):
    page.locator('.p5-premium-field').wait_for(state='visible',timeout=30000)
    page.wait_for_function('document.querySelector(".r10-battle-canvas")?.dataset.ready==="1"',timeout=30000)
    page.wait_for_function('Array.from(document.querySelectorAll(".p5-premium-field .premium-icon")).every(i=>i.complete&&i.naturalWidth>0)',timeout=20000)
    require(page.locator('.r10-battle-canvas[data-formation="3x3"]').count()==1,'Missing 3x3 renderer')
    counts=page.locator('.r10-battle-canvas').evaluate('(e)=>({ally:Number(e.dataset.ally),enemy:Number(e.dataset.enemy),drawn:Number(e.dataset.drawn)})')
    require(counts['ally']<=9 and counts['enemy']<=9 and counts['drawn']<=18,'Representative formation overflow: '+str(counts))
    result['checks']['formation']=counts
    page.wait_for_function('''()=>{const a=[...document.querySelectorAll('.fidelity-roster img[data-hero-art-path]')];return a.length>=1&&a.every(i=>i.complete&&i.naturalWidth>0&&i.src.endsWith(i.dataset.heroArtPath.slice(1))&&i.dataset.heroArtVariant==="avatar")}''',timeout=30000)
    result['checks'].setdefault('heroFinalBattle',[]).append(page.locator('.fidelity-roster img[data-hero-art-path]').evaluate_all('a=>a.map(i=>({side:i.closest(".fidelity-roster").classList.contains("enemy")?"enemy":"ally",id:i.dataset.heroSourceId,key:i.dataset.heroArtKey,kind:i.dataset.heroArtKind,path:i.dataset.heroArtPath}))'))
    # A HUD avatar is not an on-field commander. Match each real approved active
    # portrait to its full-body counterpart in the arena, for live and replay.
    page.wait_for_function('''()=>{const hud=[...document.querySelectorAll('.fidelity-roster img[data-hero-art-path]')];return hud.length>=1&&hud.every(a=>{const side=a.closest('.fidelity-roster').classList.contains('enemy')?'1':'0';const f=document.querySelector('.fidelity-arena [data-field-side="'+side+'"] img[data-hero-art-path]');return f&&f.complete&&f.naturalWidth>0&&f.dataset.heroArtVariant==='full'&&f.dataset.heroSourceId===a.dataset.heroSourceId&&f.dataset.heroArtKey===a.dataset.heroArtKey&&f.src.endsWith(f.dataset.heroArtPath.slice(1))&&f.getBoundingClientRect().height>50})}''',timeout=30000)
    result['checks'].setdefault('onFieldCommanders',[]).append(page.locator('.fidelity-arena .r5-field-commander').evaluate_all('a=>a.map(e=>({side:e.dataset.fieldSide,id:e.dataset.fieldHeroId,art:e.dataset.fieldArt,key:e.querySelector("img[data-hero-art-key]")?.dataset.heroArtKey||null}))'))
    require(page.locator('.p5-vital[data-vital="hp"]').count()==2,'Missing HP panels')
    require(page.locator('.p5-vital[data-vital="mp"]').count()==2,'Missing MP panels')
    if not replay:
        require(page.locator('.p5-vital-track').count()>=2,'No actual vital bars in live battle')
    else:
        require(page.locator('.p5-vital-track,.p5-vital-unknown').count()==4,'Replay must distinguish known and unknown maxima')
try:
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-dev-shm-usage'])
        ctx,page=load_fixture(browser,'p5-arrived.json')
        battle_ready(page)
        require(page.locator('.manual-battle-panel [data-battle-choice="stance"] [data-premium-icon]').count()>=5,'Stance icon missing')
        require(page.locator('.p5-premium-field[data-battle-scene="siege"]').count()==1,'Actual siege did not select siege environment')
        require(page.locator('.fidelity-wall').count()==0,'Old floating map-tile wall remains')
        page.wait_for_function("document.querySelector('.siege-panorama')?.complete&&document.querySelector('.siege-panorama')?.naturalWidth>0",timeout=20000)
        fixture=json.loads(Path('qa/playtest/p5-arrived.json').read_text())
        hp=fixture['queues']['march']['battleInput']['siege']['hp']
        require(page.locator('.siege-integrated-hud').get_attribute('data-siege-hp')==str(hp),'Siege HP not from actual frozen input')
        require(page.locator('.fidelity-active-count').count()==2,'Active troop totals missing')
        result['checks']['siegeScene']={'hp':hp,'mapTile':False,'panorama':True,'counts':page.locator('.fidelity-active-count').evaluate_all('a=>a.map(e=>Number(e.dataset.activeTroops))')}
        screenshot(page,'manual-real-start')
        screenshot(page,'siege-runtime-before-order')
        result['checks']['manual']='PASS'
        ctx.close()
        dense=json.loads(Path('qa/playtest/p7-dense-meta.json').read_text())
        result['checks']['denseCandidate']=dense['dense']
        require(dense['dense'] is not None,'No legal 9x9 real encounter found; do not fabricate soldiers')
        ctx,page=load_fixture(browser,'p7-dense.json')
        battle_ready(page)
        counts=result['checks']['formation'].copy()
        require(counts=={'ally':9,'enemy':9,'drawn':18},'Real 3x3 vs 3x3 not drawn: '+str(counts))
        result['checks']['denseFormation']=counts
        require(page.locator('.p5-premium-field[data-battle-scene="field"]').count()==1,'Field battle has wrong environment')
        require(page.locator('.siege-architecture,.siege-integrated-hud,.fidelity-wall').count()==0,'Wall leaked into field battle')
        page.wait_for_function('''()=>['ally','enemy'].every((side,i)=>{const hud=document.querySelector('.fidelity-roster.'+side),hero=document.querySelector('.r5-field-commander[data-field-side="'+i+'"] img.r5-commander-art');if(!hud||!hero)return false;const a=hud.getBoundingClientRect(),b=hero.getBoundingClientRect();return b.top>=a.bottom+4&&b.height>=100})''',timeout=20000)
        result['checks']['fullCommanderHeadroom']=page.locator('.r5-field-commander img.r5-commander-art').evaluate_all('a=>a.map((e,i)=>({side:i,top:e.getBoundingClientRect().top,height:e.getBoundingClientRect().height,hudBottom:document.querySelector(".fidelity-roster."+(i?"enemy":"ally")).getBoundingClientRect().bottom}))')
        # Actual visible pixel gate on both full-body commanders in the dense battle.
        from PIL import ImageChops
        from io import BytesIO
        field=page.locator('.fidelity-arena .r5-field-commander img[data-hero-art-path]')
        require(field.count()==2,'Missing full-body ally or enemy in the real dense encounter')
        canvas=page.locator('.r10-battle-canvas')
        canvas.evaluate("e=>e.style.setProperty('visibility','hidden','important')")
        try:
            paint_evidence=[]
            for side in range(2):
                pane=page.locator('.r5-field-commander[data-field-side="'+str(side)+'"] .r5-commander-seal')
                img=pane.locator('img[data-hero-art-path]')
                before=Image.open(BytesIO(pane.screenshot(animations='disabled'))).convert('RGB')
                try:
                    img.evaluate("i=>i.style.setProperty('visibility','hidden','important')")
                    hidden=Image.open(BytesIO(pane.screenshot(animations='disabled'))).convert('RGB')
                finally:
                    img.evaluate("i=>i.style.removeProperty('visibility')")
                delta=ImageChops.difference(before,hidden)
                fraction=sum(max(p)>24 for p in delta.getdata())/(before.width*before.height)
                require(fraction>.025,'Commander not visibly painted on side '+str(side)+': '+str(fraction))
                paint_evidence.append({'side':side,'paintedFraction':fraction,'sourceId':img.get_attribute('data-hero-source-id')})
            result['checks']['denseCommanderPixels']=paint_evidence
        finally:
            canvas.evaluate("e=>e.style.removeProperty('visibility')")
        screenshot(page,'p7-real-3x3-vs-3x3')
        ctx.close()
        ctx,page=load_fixture(browser,'p5-replay.json','#reports')
        button=page.locator('[data-action="battleReplay"][data-report="'+str(meta['reportId'])+'"]')
        button.wait_for(state='visible',timeout=30000)
        button.click()
        battle_ready(page,replay=True)
        result['checks']['replay']='PASS'
        ledger=page.locator('.combat-event-ledger summary')
        require(ledger.count()==1 and ledger.bounding_box()['width']>=100,'Ledger text squeezed into dot column')
        result['checks']['ledgerWidth']=ledger.bounding_box()['width']
        ledger.click()
        screenshot(page,'replay-ledger-open')
        ledger.click()
        require(page.locator('.siege-architecture').count()==1,'Siege replay lost architecture')
        if page.locator('.siege-integrated-hud').count():screenshot(page,'siege-replay-runtime')
        frames=[]
        found=False
        for index,round in enumerate(meta['rounds']):
            if index:
                page.locator('[data-replay-next]').click()
                page.locator('.p5-premium-field').wait_for(state='visible')
            data=page.locator('.p5-combat-number').evaluate_all('(nodes)=>nodes.map(x=>({kind:x.dataset.numberKind,text:x.innerText}))')
            fx=page.locator('.p5-fx').evaluate_all('(nodes)=>nodes.map(x=>({kind:x.dataset.effectKind,event:x.dataset.effectEvent}))')
            if any(n['hp']>0 or n['loss']>0 or n['heal']>0 or n['mp']>0 for n in round['numbers']):
                require(data,'Recorded numbers not rendered')
            if data and fx and not found:
                found=True
                result['checks']['eventNumbers']=data
                result['checks']['eventEffects']=fx
                page.wait_for_function('Array.from(document.querySelectorAll(".p5-fx-core,.p6-valley-backdrop")).every(i=>i.complete&&i.naturalWidth>0)',timeout=15000)
                # The original animation now follows recorded event order, not forced simultaneous CSS.
                page.wait_for_function('document.querySelector(".r10-battle-canvas")?.dataset.ready==="1"',timeout=30000)
                duration=int(page.locator('.p5-premium-field').get_attribute('data-playback-ms') or '900')
                for i in range(16):
                    f=screenshot(page,'replay-frame-%02d'%i)
                    frames.append(Image.open(f).convert('RGB').resize((960,540)))
                    page.wait_for_timeout(max(100,min(650,duration//16)))
            if index==0 and not found:screenshot(page,'replay-first-round')
        require(found,'No captured round with actual numeric damage and effects')
        if frames:
            frames[0].save(OUT/'real-engine-battle.gif',save_all=True,append_images=frames[1:],duration=135,loop=0,optimize=True)
            result['captures'].append('real-engine-battle.gif')
        require(not result['errors'],'Page errors '+str(result['errors']))
        page.locator('[data-replay-close]').click()
        require(page.locator('.replay-theater').count()==0,'Replay close failed')
        ctx.close();browser.close()
        result['status']='PASS'
except Exception as ex:
    result['status']='FAIL';result['errors'].append(str(ex));result['trace']=traceback.format_exc()
finally:
    (OUT/'acceptance.json').write_text(json.dumps(result,ensure_ascii=False,indent=2))
    print('P5 COMBAT '+json.dumps(result,ensure_ascii=False))
if result['status']!='PASS':raise SystemExit(1)
