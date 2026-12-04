"""Render U16 static review SVGs, not gameplay. No network beyond local server."""
import json, os, pathlib, threading, functools, shutil
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw
root=pathlib.Path(__file__).resolve().parents[2]
folder=root/'docs/visual-u16'
catalog=json.loads((folder/'MOCKUP_CATALOGUE.json').read_text())['rows']
assert len(catalog)==80 and len({x['id'] for x in catalog})==80
out=folder/'captures'
out.mkdir(exist_ok=True)

# R2: source-backed static artwork composition. Never write runtime files or mutate catalogue/registry.
import xml.etree.ElementTree as ET
from collections import defaultdict
ET.register_namespace('', 'http://www.w3.org/2000/svg')
NS='{http://www.w3.org/2000/svg}'
registry=json.loads((folder/'MASTER_ASSET_REGISTRY.json').read_text())['rows']
by_ns=defaultdict(list)
for row in registry:
    for a in row.get('existing',[]):
        if (root/a['path']).is_file():
            by_ns[row['namespace']].append((row['name'],a['path'],row['key']))
            break
PAN='assets/city-panorama.jpg'
BATTLE='assets/visual/assets/battle/nen-thung-lung.jpg'
CAMP='assets/dacky-b14-camp.webp'
FRAME='assets/visual/assets/blr-ui/than-tuong/nen-muc.webp'
GLOW='assets/visual/assets/blr-ui/than-tuong/hao-quang.png'
def available(*paths):
    return next((p for p in paths if (root/p).is_file()),None)
def art(path,x,y,w,h,fit='meet',opacity=1):
    return ET.Element(NS+'image',{'x':str(x),'y':str(y),'width':str(w),'height':str(h),'href':'../../../../'+path,'preserveAspectRatio':'xMidYMid '+fit,'opacity':str(opacity)})
def rect(x,y,w,h,fill,opacity=1):
    return ET.Element(NS+'rect',{'x':str(x),'y':str(y),'width':str(w),'height':str(h),'fill':fill,'opacity':str(opacity)})
def label(x,y,value,size=11):
    t=ET.Element(NS+'text',{'x':str(x),'y':str(y),'font-size':str(size),'fill':'#EEEAFB','text-anchor':'middle','font-family':'Be Vietnam Pro,Arial,sans-serif'})
    t.text=value
    return t
def real(ns,n=0):
    pool=by_ns[ns]
    return pool[n%len(pool)][1] if pool else None
# Existing map assets may vary by checkout; accept only actual terrain raster files.
terrain_dir=root/'assets/map02'
ground=sorted(p for p in terrain_dir.rglob('*') if p.is_file() and p.suffix.lower() in ('.png','.webp','.jpg') and 'ground' in p.stem.lower())
objects=[p for p in (available('assets/map02/object-'+k+'.webp') for k in ('forest','mount','hill','lake','flat')) if p]
def upgrade(row):
    source=folder/row['path']
    svg=ET.fromstring(source.read_text())
    nodes=list(svg)
    sid=row['id']; typ=row['type']; group=sid[0]
    used=[]; filled=[]; unresolved=[]
    def add_at(index,path,x,y,w,h,fit='meet',opacity=1):
        if path and (root/path).is_file():
            svg.insert(index,art(path,x,y,w,h,fit,opacity));used.append(path);return True
        return False
    # Replace R1 polygon skyline, moon and decorative dots with genuine panorama.
    bg=available(BATTLE,PAN) if group=='G' else available(CAMP,PAN) if group=='E' else available(PAN)
    start=next(i for i,n in enumerate(nodes) if n.tag==NS+'rect' and n.get('fill')=='url(#sky)')
    end=start+1
    while end<len(nodes):
        n=nodes[end]
        if n.tag==NS+'circle' or (n.tag==NS+'path' and n.get('d','').startswith('M0 720L0')):
            svg.remove(n);end+=1
        else:break
    if add_at(start+1,bg,0,0,1280,720,'slice'):
        svg.insert(start+2,rect(0,0,1280,720,'#17132e',.26 if typ in ('city','dock','camp','battle','replay') else .51))
    # City's original landmark positions remain unchanged. Remove fake isometric platforms.
    for n in list(svg):
        if n.tag==NS+'path' and n.get('d','').startswith('M72 ') and n.get('fill')=='#40505B':
            svg.remove(n)
    # Replace map flat diamonds with verified tile art, retaining cell centers and overlays.
    tiles=0
    for n in list(svg):
        if n.tag!=NS+'path' or n.get('stroke')!='#2C4146':continue
        import re
        m=re.fullmatch(r'M(-?[\d.]+) (-?[\d.]+)l29-14 29 14-29 14Z',n.get('d',''))
        if not m:continue
        x,y=map(float,m.groups())
        if ground:
            p=ground[(int(x//57)+int(y//28))%len(ground)].relative_to(root).as_posix()
            idx=list(svg).index(n);svg.remove(n);add_at(idx,p,x,y-14,58,28,'meet');tiles+=1
    # Add sparse real terrain relief, never obscure city labels or alter route overlays.
    if typ in ('map','mapInspect','route') and objects:
        first=next((n for n in svg if n.tag==NS+'image' and n.get('href','').endswith('citadel.webp')),None)
        if first is not None:
            for j,(x,y) in enumerate([(45,130),(540,100),(1050,145),(140,495),(550,535),(910,480),(1180,300)]):
                add_at(list(svg).index(first),objects[j%len(objects)],x,y,90,66,opacity=.9)
    # Actual registry records populate only blank catalogue slots. No replacement of named IDs.
    namespace=('HERO' if group=='C' else 'TROOP' if group=='E' else 'ITEM')
    pool=by_ns[namespace]
    seen={n.get('href','').split('../../../../')[-1] for n in svg if n.tag==NS+'image'}
    choices=[r for r in pool if r[1] not in seen]
    choice=0
    for n in list(svg):
        if n.tag!=NS+'text' or n.text!='ART PENDING':continue
        seq=list(svg);i=seq.index(n)
        after=seq[i+1] if i+1<len(seq) else None
        prev=seq[i-1] if i else None
        # Only the explicit generic catalogue cells are eligible for a named entity.
        if after is not None and after.tag==NS+'text' and after.text=='Ô danh mục' and choice<len(choices):
            card=next((v for v in reversed(seq[:i]) if v.tag==NS+'rect' and v.get('fill')=='#192547'),None)
            if card is not None:
                name,path,key=choices[choice];choice+=1
                x,y,w,h=[float(card.get(k)) for k in ('x','y','width','height')]
                # Remove the aura/diamond placeholder but keep the original card and footer.
                for v in seq[seq.index(card)+1:i+1]:
                    if v.tag in (NS+'circle',NS+'path') or v is n:svg.remove(v)
                add_at(list(svg).index(after),path,x+7,y+5,w-14,h-25)
                after.text=name if len(name)<=25 else name[:23]+'…'
                filled.append({'key':key,'path':path,'name':name})
                continue
        # A wide unbound encounter artwork slot may use a clearly marked scenic illustration.
        if typ=='encounter' and prev is not None and prev.tag==NS+'path':
            p=available(BATTLE,PAN)
            if p:
                x=float(n.get('x'));y=float(n.get('y'))
                svg.remove(prev)
                add_at(list(svg).index(n),p,x-165,221,330,265,'slice')
                n.text='Minh họa bối cảnh · chưa có art theo ID'
                unresolved.append('encounter-specific artwork')
                continue
        unresolved.append('unmapped artwork slot')
    # Replace generic HUD diamonds with existing asset-derived category pictograms.
    # These are navigation illustrations, not item ownership/real skill IDs.
    nav=[real('BUILDING'),real('HERO',1),real('TROOP'),real('ITEM',1),real('CITY'),real('TROOP',3),real('TECH'),real('BUILDING',3)]
    for n in list(svg):
        if n.tag!=NS+'path':continue
        import re
        m=re.fullmatch(r'M(\d+) 648l7 7-7 7-7-7Z',n.get('d',''))
        if not m:continue
        x=int(m.group(1));idx=(x-226)//118
        if 0<=idx<8 and nav[idx]:
            j=list(svg).index(n);svg.remove(n);add_at(j,nav[idx],x-14,644,28,26)
    # Apply translucent lacquer/panel materials, maintaining the locked purple-indigo palette.
    for n in list(svg):
        if n.tag==NS+'rect':
            fill=n.get('fill');w=float(n.get('width','0'));h=float(n.get('height','0'))
            if fill=='url(#panel)':
                n.set('fill-opacity','.94')
                if w>=300 and h>=180 and available(FRAME):
                    # Texture is a decorative layer below the original content.
                    add_at(list(svg).index(n)+1,FRAME,float(n.get('x','0'))+2,float(n.get('y','0'))+2,w-4,h-4,'slice',.10)
            elif fill in ('#101A31','#192547','#17233D'):
                n.set('fill-opacity','.90')
        if n.tag==NS+'text' and n.text and n.text.startswith('STATIC MOCKUP R1'):
            n.text='STATIC MOCKUP R2 · U16 · Minh họa, chưa nghiệm thu · — = runtime'
    # Report unresolved art honestly, including no terrain pack if missing.
    if typ in ('map','mapInspect','route') and not tiles:unresolved.append('ground tile artwork unavailable')
    used.extend(n.get('href','').split('../../../../')[-1] for n in svg if n.tag==NS+'image' and n.get('href','').startswith('../../../../'))
    tmp=source.with_name(source.stem+'.r2.svg')
    ET.ElementTree(svg).write(tmp,encoding='unicode')
    return tmp,{'artwork':sorted(set(used)),'registryFilled':filled,'terrainTiles':tiles,'remainingArtworkGaps':unresolved}

class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
server=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{server.server_port}/docs/visual-u16/'
results=[]
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=shutil.which('google-chrome') or shutil.which('chromium'),args=['--no-sandbox'])
    page=browser.new_page(viewport={'width':1280,'height':720},device_scale_factor=1)
    errors=[]
    page.on('requestfailed',lambda req:errors.append(req.url))
    page.on('response',lambda resp:errors.append(resp.url+' '+str(resp.status)) if resp.status>=400 else None)
    for row in catalog:
        errors.clear()
        tmp,meta=upgrade(row)
        try:
            page.goto(base+tmp.relative_to(folder).as_posix(),wait_until='networkidle',timeout=30000)
            page.screenshot(path=str(out/(row['id']+'.png')),animations='disabled')
            results.append({'id':row['id'],'assetLoadErrors':list(errors),'width':1280,'height':720,**meta})
        finally:
            tmp.unlink(missing_ok=True)
    browser.close()
for k in range(0,len(catalog),4):
    sheet=Image.new('RGB',(2592,1512),'#080e20')
    draw=ImageDraw.Draw(sheet)
    for j,row in enumerate(catalog[k:k+4]):
        im=Image.open(out/(row['id']+'.png')).convert('RGB');im=im.resize((1280,720),Image.Resampling.LANCZOS)
        x=8+(j%2)*1296;y=8+(j//2)*752
        sheet.paste(im,(x,y));draw.text((x+8,y+724),row['id'],fill='#eeeafb')
    sheet.save(out/f'board-{k//4+1:02}.png')
(out/'render-report.json').write_text(json.dumps({'scope':'STATIC_ARTWORK_R2','boards':20,'boardDimensions':[2592,1512],'count':len(results),'screens':results,'visualApproval':False,'fontVerification':False},indent=2))
server.shutdown()
assert len(list(out.glob('board-*.png')))==20
assert not any(r['assetLoadErrors'] for r in results), 'Asset load failures; inspect report'
print('STATIC MOCKUPS RENDERED',len(results),'assets errors',sum(len(x['assetLoadErrors']) for x in results))
