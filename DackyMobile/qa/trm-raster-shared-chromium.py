"""TRM source-scope verification and genuine offline Chromium captures."""
import json,os,traceback
from pathlib import Path
from playwright.sync_api import sync_playwright
O=Path('qa/trm-raster-evidence')
F=json.loads((O/'fixture.json').read_text())
R={'head':os.environ.get('GITHUB_SHA'),'status':'FAIL','errors':[],'screens':{},'itemAudit':{}}
def need(v,m):
 if not v:raise AssertionError(m)
def click(p,sel):
 b=p.locator(sel).first;b.wait_for(state='visible',timeout=20000);b.scroll_into_view_if_needed();b.click(timeout=10000)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/google-chrome',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 ctx=b.new_context(viewport={'width':1280,'height':720},service_workers='block',record_video_dir=str(O/'raw'),record_video_size={'width':1280,'height':720})
 p=ctx.new_page();video=p.video;p.on('pageerror',lambda e:R['errors'].append(str(e)))
 p.add_init_script("if(!localStorage.getItem('dacky-mobile-save-v1'))localStorage.setItem('dacky-mobile-save-v1',"+json.dumps(json.dumps(F['save'],ensure_ascii=False))+");")
 try:
  p.goto(Path('dist/offline.html').resolve().as_uri(),wait_until='domcontentloaded',timeout=90000)
  p.locator('#primary-nav [data-view=heroes]').wait_for(timeout=60000)
  # Decode real embedded image bytes, not a generated visual receipt.
  R['embedded']=p.evaluate("""async()=>{const paths=Object.entries(globalThis.__DACKY_EMBEDDED_ASSETS__).filter(([k])=>k.startsWith('./assets/hero-raster-r1/')||k.startsWith('./assets/ui-raster-r2/'));let bad=[];for(const [k,v] of paths){try{const im=new Image();im.src=v;await im.decode();if(!im.naturalWidth||!v.startsWith('data:image/webp'))bad.push(k)}catch{bad.push(k)}}return {count:paths.length,bad,atlases:paths.filter(([k])=>k.includes('/vfx/')).length}}""")
  need(R['embedded']['count']==98 and R['embedded']['atlases']==23 and not R['embedded']['bad'],'Missing or invalid raster assets '+str(R['embedded']))
  def view(v):
   click(p,'#primary-nav [data-view="'+v+'"]')
   p.wait_for_function("v=>document.querySelector('#primary-nav').dataset.activeView===v",arg=v,timeout=20000)
   p.wait_for_timeout(180)
  view('city');old=p.evaluate("()=>[...document.querySelectorAll('#primary-nav img[data-premium-icon],#resource-strip img[data-premium-icon]')].map(x=>[x.dataset.premiumIcon,x.getAttribute('src')])")
  need(not p.locator('#scene [data-trm-raster]').count(),'CITY lock touched');p.screenshot(path=str(O/'city-locked-before.png'))
  for v in ['heroes','inventory','army','world','pve','tech','library','quests','events','market','settings']:
   view(v)
   data=p.evaluate("""()=>({nav:document.querySelectorAll('#primary-nav [data-trm-raster=icon]').length,resources:document.querySelectorAll('#resource-strip [data-trm-raster=icon]').length,scene:document.querySelectorAll('#scene [data-trm-raster]').length,broken:[...document.querySelectorAll('#primary-nav [data-trm-raster],#resource-strip [data-trm-raster],#scene [data-trm-raster]')].filter(im=>{const r=im.getBoundingClientRect();return r.width&&r.height&&im.complete&&!im.naturalWidth}).length})""")
   R['screens'][v]=data;need(data['nav']==13 and data['resources']>0 and not data['broken'],'Raster UI scope '+v+' '+str(data))
   if v=='heroes':
    need(p.locator('.hero01-studio svg').count()==0,'Active HERO01 SVG generator remains')
    need(p.locator('.hero01-studio img.h01-raster-icon').count()>0,'No R1 icons mounted')
   if v=='inventory':
    for row in F['rows']:
     id=row['sourceId'];tile=p.locator('.r3-bag-tile[data-bag-item='+json.dumps(row['id'])+']');tile.wait_for(state='attached',timeout=10000)
     im=tile.locator('img[data-item-art-id='+json.dumps(id)+']').first
     im.scroll_into_view_if_needed();p.wait_for_function("id=>{const im=document.querySelector('.r3-bag-tile img[data-item-art-id='+JSON.stringify(id)+']');return im?.complete&&im.naturalWidth>0}",arg=id,timeout=12000)
     art=im.evaluate("el=>({kind:el.dataset.itemArtKind,variant:el.dataset.trmRaster||null,key:el.dataset.trmRasterKey||null,source:el.getAttribute('src')?.slice(0,36),provenance:el.dataset.trmRasterProvenance||null})")
     need(row['name'] in tile.inner_text(),'Wrong item name '+id)
     if id not in ('4406','6397'):need(art['variant']=='item' and art['key']==id and art['provenance']=='REPRESENTATIVE_RASTER_ADAPTATION','Wrong item raster '+id+' '+str(art))
     else:need(art['variant']!='item','Held or source image replaced '+id)
     R['itemAudit'][id]=art
   p.screenshot(path=str(O/(v+'.png')),timeout=20000,animations='allow')
  view('city');after=p.evaluate("()=>[...document.querySelectorAll('#primary-nav img[data-premium-icon],#resource-strip img[data-premium-icon]')].map(x=>[x.dataset.premiumIcon,x.getAttribute('src')])")
  need(after==old and p.locator('#scene [data-trm-raster]').count()==0,'Locked CITY shell was not restored')
  p.screenshot(path=str(O/'city-locked-after.png'));R['cityShellRestored']=True
  need(p.evaluate("JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).version")==4,'Save changed')
  need(not R['errors'],'Chromium errors '+str(R['errors']))
  R['status']='PASS'
 except Exception as e:
  R['error']=str(e);R['trace']=traceback.format_exc()
  try:p.screenshot(path=str(O/'failure.png'),timeout=10000)
  except:pass
 finally:
  ctx.close();video.save_as(str(O/'trm-shared-runtime.webm'));b.close()
  (O/'receipt.json').write_text(json.dumps(R,ensure_ascii=False,indent=2));print('TRM_SHARED '+json.dumps(R,ensure_ascii=False))
if R['status']!='PASS':raise SystemExit(1)
