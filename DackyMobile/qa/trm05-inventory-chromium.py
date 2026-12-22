"""TRM05: focused review of the real native inventory in the built offline game.
Use a private Full Options fixture with TRM04 items at the front, never a player save.
Existing pointer-perf audit still covers actual transactions, quotes and all equip slots.
"""
import base64, hashlib, json, os, shutil, traceback
from pathlib import Path
from playwright.sync_api import sync_playwright

OUT=Path('qa/trm05-evidence')
OUT.mkdir(parents=True,exist_ok=True)
r={'head':os.environ.get('GITHUB_SHA'),'status':'FAIL','viewport':[1280,720],'errors':[],'views':{},'tooltips':{}}
def need(ok,msg):
    if not ok:raise AssertionError(msg)
def snap(p,name):
    p.screenshot(path=str(OUT/(name+'.png')),timeout=20000,animations='allow')
def click(p,selector):
    e=p.locator(selector).first
    e.wait_for(state='visible',timeout=15000)
    e.click(timeout=15000)
def geometry(p):
    return p.locator('.inventory05-studio').evaluate("""async root=>{
      const grid=root.querySelector('.r3-bag-grid'),rect=e=>{const b=e.getBoundingClientRect();return {x:b.x,y:b.y,w:b.width,h:b.height,right:b.right,bottom:b.bottom}};
      const gr=rect(grid),tiles=[...grid.querySelectorAll('.r3-bag-tile')];
      const icons=[...root.querySelectorAll('.r3-bag-tabs [data-inv05-icon],.r3-bag-filters [data-inv05-icon]')];
      await Promise.all([...icons,...tiles.map(e=>e.querySelector('img[data-item-art-id]'))].filter(Boolean).map(e=>e.decode()));
      const within=(a,b)=>a.x>=b.x-1&&a.y>=b.y-1&&a.right<=b.right+1&&a.bottom<=b.bottom+1;
      const hit=e=>{const b=rect(e),h=document.elementFromPoint(b.x+b.w/2,b.y+b.h/2);return !!h&&(h===e||e.contains(h))};
      const rows=tiles.map(e=>{const b=rect(e),img=e.querySelector('.inv05-art-well>img'),ir=rect(img),n=e.querySelector('.inv05-item-name'),nr=rect(n);return {id:e.dataset.bagItem,inside:within(b,gr)&&within(b,{x:0,y:0,right:innerWidth,bottom:innerHeight}),imageInside:within(ir,b),nameInside:within(nr,b),imageNameSeparated:ir.bottom<=nr.y+1,artW:ir.w,artH:ir.h,hit:hit(e)}});
      return {count:tiles.length,visible:rows.filter(x=>x.inside).length,usable:rows.filter(x=>x.hit).length,artMin:Math.min(...rows.map(x=>Math.min(x.artW,x.artH))),overflow:rows.filter(x=>!x.imageInside||!x.nameInside).map(x=>x.id),imageNameOverlap:rows.filter(x=>!x.imageNameSeparated).map(x=>x.id),filterColumns:getComputedStyle(root.querySelector('.r3-bag-filters')).gridTemplateColumns.split(' ').length,columns:getComputedStyle(grid).gridTemplateColumns.split(' ').length,iconCount:icons.length,iconsDecoded:icons.filter(e=>e.naturalWidth>0&&(e.src.startsWith('data:image/webp')||e.src.endsWith('.webp'))).length,filters:[...root.querySelectorAll('[data-bag-filter]')].map(e=>{const box=rect(e),children=[...e.children].filter(x=>x.getBoundingClientRect().width>0).map(rect);const separate=children.every((c,i)=>children.every((d,j)=>i===j||c.right<=d.x+1||d.right<=c.x+1||c.bottom<=d.y+1||d.bottom<=c.y+1));return {id:e.dataset.bagFilter,hit:hit(e),box,childrenInside:children.every(c=>within(c,box)),separate};}),grid:gr,rows};
    }""")
def accept_bag(p,name,columns):
    data=geometry(p);r['views'][name]=data;snap(p,name)
    need(data['count']==24 and data['visible']==24 and data['usable']==24,'24 real cards must be fully visible and usable: '+str({k:v for k,v in data.items() if k!='rows'}))
    need(data['columns']==columns and data['artMin']>=58 and not data['overflow'],'Grid art geometry: '+str({k:v for k,v in data.items() if k!='rows'}))
    need(data['iconCount']==13 and data['iconsDecoded']==13,'Four tabs and nine raster filters must decode')
    need(len(data['filters'])==9 and all(x['hit'] for x in data['filters']),'Filter hit targets')
    need(not data['imageNameOverlap'],'COMPACT07: item image covers item name: '+str(data['imageNameOverlap']))
    filters=data['filters']
    need(data['filterColumns']==1 and all(x['childrenInside'] and x['separate'] for x in filters),'COMPACT07: filter icon, label or count overlaps: '+str(filters))
    need(all(filters[i]['box']['bottom']<=filters[i+1]['box']['y']+1 for i in range(len(filters)-1)),'COMPACT07: nine filters are not separate vertical rows')
def inspect_item(p,id,row):
    tile=p.locator('.r3-bag-tile[data-bag-item="mobile-good-'+id+'"]')
    tile.wait_for(timeout=10000)
    p.mouse.move(1,1)
    info=tile.locator('img[data-item-art-id]').evaluate("""async e=>{await e.decode();return {id:e.dataset.itemArtId,raster:e.dataset.trm04Raster,src:e.currentSrc||e.src}}""")
    need(info['id']==id and info['raster']==id,'Wrong TRM04 binding '+id)
    need(info['src'].startswith('data:image/webp;base64,') and hashlib.sha256(base64.b64decode(info['src'].split(',',1)[1])).hexdigest()==row['sha256'],'Wrong exact raster bytes '+id)
    tile.hover(timeout=15000)
    tip=p.locator('#native-tooltip.gear-tooltip')
    tip.wait_for(state='visible',timeout=10000)
    name=tip.locator('.gear-tip-name').inner_text()
    meta=tip.locator('.gear-tip-meta').inner_text()
    b=tip.bounding_box()
    need(name==row['name'] and meta.split(' · ')[0].strip()==row['quality'],'Wrong tooltip name/quality '+id)
    need(b and b['x']>=0 and b['y']>=0 and b['x']+b['width']<=1281 and b['y']+b['height']<=721,'Tooltip clipped '+id)
    r['tooltips'][id]={'name':name,'quality':row['quality'],'raster':True,'bounds':b}
    snap(p,'tooltip-'+id)
    p.mouse.move(1,1)
    p.keyboard.press('Escape')
try:
    manifest=json.loads(Path('assets/item-raster-r1/manifest.json').read_text())
    rows={str(x['id']):x for x in manifest['assets']}
    ids=['mobile-good-'+i for i in rows]+['mobile-good-'+str(x['id']) for x in manifest['held']]
    fixture=json.loads(Path('qa/perf-evidence/full-options.json').read_text())
    need(fixture['version']==4,'Not Save v4')
    fixture['items']=ids+[i for i in fixture['items'] if i not in ids][:350]
    r['fixture']='Full Options QA copy; TRM04 candidate IDs first; no earned progression claim'
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path='/usr/bin/google-chrome',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
        ctx=browser.new_context(viewport={'width':1280,'height':720},service_workers='block',record_video_dir=str(OUT/'raw'),record_video_size={'width':1280,'height':720})
        p=ctx.new_page();video=p.video
        p.on('pageerror',lambda e:r['errors'].append(str(e)))
        p.add_init_script("""(()=>{if(localStorage.getItem('dacky-mobile-save-v1'))return;const s="""+json.dumps(fixture,ensure_ascii=False)+""",delta=Date.now()-s.lastTickAt;function shift(v){if(Array.isArray(v))return v.map(shift);if(v&&typeof v==='object'){for(const k of Object.keys(v))v[k]=shift(v[k]);return v;}return typeof v==='number'&&v>1e12&&v<3e12?v+delta:v;}shift(s);localStorage.setItem('dacky-mobile-save-v1',JSON.stringify(s));})()""")
        try:
            p.goto(Path('dist/offline.html').resolve().as_uri(),wait_until='domcontentloaded',timeout=90000)
            click(p,'#primary-nav [data-view="inventory"]')
            p.locator('.inventory05-studio[data-inv05-tab="bag"]').wait_for(timeout=15000)
            accept_bag(p,'bag-page-01',6)
            inspect_item(p,'6196',rows['6196'])
            click(p,'.r3-bag-tile[data-bag-item="mobile-good-6196"]')
            dialog=p.locator('.gear-action-dialog[open]')
            dialog.wait_for(timeout=10000)
            need(dialog.locator('h3').inner_text()==rows['6196']['name'],'Wrong action dialog item')
            b=dialog.bounding_box()
            need(b and b['height']<=566,'Oversized action dialog')
            r['dialog']=b
            need(dialog.locator('.inv07-repeated-name').count()==1 and not dialog.locator('.inv07-repeated-name').is_visible(),'COMPACT07: duplicate consumable name visible')
            need(dialog.locator('.inv07-repeat-source').count()==1 and not dialog.locator('.inv07-repeat-source').is_visible(),'COMPACT07: duplicate exact source description visible')
            snap(p,'item-action')
            click(p,'.gear-action-dialog [data-bag-close]')
            need(p.locator('.gear-action-dialog[open]').count()==0,'Dialog close failed')
            click(p,'[data-action="catalogPage"][data-page-key="bagPage"][data-page="1"]')
            accept_bag(p,'bag-page-02',6)
            form=p.locator('form[data-form="native-bag-search"]')
            form.locator('input[name="query"]').fill('4823')
            form.locator('button[type=submit]').first.click(timeout=10000)
            inspect_item(p,'4823',rows['4823'])
            form.locator('input[name="query"]').fill('')
            form.locator('button[type=submit]').first.click(timeout=10000)
            click(p,'[data-bag-filter="chest"]')
            need(p.locator('[data-bag-filter="chest"]').get_attribute('aria-pressed')=='true','Chest filter inactive')
            snap(p,'bag-chest-filter')
            click(p,'[data-bag-filter="all"]')
            form=p.locator('form[data-form="native-bag-search"]')
            form.locator('input[name="query"]').fill('6196')
            form.locator('button[type=submit]').first.click(timeout=10000)
            need(p.locator('.r3-bag-tile[data-bag-item="mobile-good-6196"]').count()==1,'Exact source-ID search failed')
            snap(p,'bag-id-search')
            form=p.locator('form[data-form="native-bag-search"]')
            form.locator('input[name="query"]').fill('')
            form.locator('button[type=submit]').first.click(timeout=10000)
            for tab in ['merchant','forge','equipped']:
                click(p,'[data-bag-tab="'+tab+'"]')
                p.locator('.inventory05-studio[data-inv05-tab="'+tab+'"]').wait_for(timeout=10000)
                if tab=='equipped':
                    counts=p.locator('.p03-equipped-hero').evaluate_all("els=>els.map(e=>e.querySelectorAll('.p03-equipped-slot').length)")
                    need(counts and all(x==13 for x in counts),'Missing original equipped slots')
                    r['views'][tab]={'heroes':len(counts),'slotsPerHero':13}
                else:
                    cards=p.locator('.gear-shop-tile[data-shop-kind="'+tab+'"]')
                    need(cards.count()>0,'Missing real '+tab+' offers')
                    layout=cards.evaluate_all("""els=>els.map(e=>{const rect=x=>x.getBoundingClientRect(),a=rect(e),b=rect(e.querySelector('.gear-shop-preview')),q=rect(e.querySelector('.gear-shop-price')),c=rect(e.querySelector('button[data-action]'));const inside=(x,y)=>x.left>=y.left-1&&x.top>=y.top-1&&x.right<=y.right+1&&x.bottom<=y.bottom+1;return inside(b,a)&&inside(q,b)&&inside(c,a)&&b.bottom<=c.top+1})""")
                    need(all(layout),'Shop price or button overlap '+tab)
                    r['views'][tab]={'cards':cards.count(),'geometry':True}
                snap(p,tab)
            click(p,'[data-bag-tab="bag"]')
            p.set_viewport_size({'width':1600,'height':900})
            p.wait_for_timeout(300)
            accept_bag(p,'bag-wide-1600',6)
            p.set_viewport_size({'width':1280,'height':720})
            saved=p.evaluate("()=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1'))")
            need(saved.get('version')==4,'Save schema changed')
            need(not r['errors'],'Page errors: '+str(r['errors']))
            r['status']='PASS'
        finally:
            ctx.close()
            if video:video.save_as(str(OUT/'inventory-runtime.webm'))
            browser.close()
except Exception:
    r['errors'].append(traceback.format_exc())
finally:
    shutil.rmtree(OUT/'raw',ignore_errors=True)
    (OUT/'receipt.json').write_text(json.dumps(r,ensure_ascii=False,indent=2))
    print('TRM05_INVENTORY',json.dumps({k:r[k] for k in ['head','status','errors']},ensure_ascii=False))
    raise SystemExit(0 if r['status']=='PASS' else 1)
