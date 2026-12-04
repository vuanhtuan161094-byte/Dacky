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


# R3: build raster artwork/material derivatives inside the review directory only.
# Original source images and all gameplay IDs remain unchanged.
import re
from PIL import ImageOps, ImageEnhance, ImageFilter, ImageChops
r3dir=folder/'r3-art'
r3dir.mkdir(exist_ok=True)
art_provenance={}
FIELD=available('assets/r3/hog-open-field.webp')
VALLEY=available('assets/visual/assets/battle/nen-thung-lung.jpg')
INK=available(FRAME)
GOLD=available('assets/visual/assets/blr-ui/nut-vang.png')
TAB=available('assets/visual/assets/blr-ui/tab-toi.png')
CAMP_ART=available('assets/dacky-b14-camp.webp')
def derived(name,im,sources):
    p=r3dir/(name+'.webp')
    im.save(p,quality=92,method=4)
    rel=p.relative_to(root).as_posix()
    art_provenance[rel]=sources
    return rel
def load(path):
    return Image.open(root/path).convert('RGBA')
def tint(im,color,amount):
    a=im.getchannel('A')
    im=Image.blend(im.convert('RGB'),Image.new('RGB',im.size,color),amount).convert('RGBA')
    im.putalpha(a);return im
def cover(path,size):
    return ImageOps.fit(load(path),size,Image.Resampling.LANCZOS)
# Ground tiles are raster artwork cropped from the actual open-field painting, not flat fills.
# The diamond is only an alpha mask defining the locked isometric cell footprint.
tile_paths=[]
if FIELD:
    src=load(FIELD)
    for j,(x,y) in enumerate([(5,270),(245,270),(490,300),(700,320),(110,405),(555,410)]):
        crop=src.crop((x,y,x+360,y+130)).resize((240,120),Image.Resampling.LANCZOS)
        crop=ImageEnhance.Color(crop).enhance(.80+j*.035)
        crop=ImageEnhance.Brightness(crop).enhance(.82+j*.045)
        mask=Image.new('L',(240,120));ImageDraw.Draw(mask).polygon([(120,0),(239,59),(120,119),(0,59)],fill=255)
        crop.putalpha(mask)
        tile_paths.append(derived('terrain-'+str(j),crop,[FIELD]))
# Artwork material tiles retain original illustrated grain; muted purple-indigo tint matches U16.
material=derived('ink-lacquer',tint(cover(INK,(1100,547)),'#30254c',.70),[INK]) if INK else None
button=derived('violet-button',tint(load(GOLD),'#55458d',.62),[GOLD]) if GOLD else None
tab=derived('indigo-tab',tint(load(TAB),'#35294f',.43),[TAB]) if TAB else None
# Crop a genuine water/rock scene from the valley illustration for the map's existing river path.
river=None
if VALLEY:
    src=load(VALLEY)
    river=derived('river-material',tint(src.crop((int(src.width*.44),int(src.height*.32),int(src.width*.62),int(src.height*.65))).resize((256,256),Image.Resampling.LANCZOS),'#326b87',.42),[VALLEY])
# Reuse the existing field artwork and shade it as a continuous city ground plane.
city_ground=derived('city-ground',tint(cover(FIELD,(1280,720)),'#52485c',.13),[FIELD]) if FIELD else None
# Soft contact shadows derived from real sprite alpha silhouettes, not substitute buildings.
shadows={}
for name,path,key in by_ns['BUILDING']+by_ns['CITY']:
    if path in shadows:continue
    try:
        im=load(path)
        alpha=im.getchannel('A')
        if alpha.getextrema()[0]==255:continue
        a=alpha.resize((240,72),Image.Resampling.LANCZOS).filter(ImageFilter.GaussianBlur(9))
        a=a.point(lambda x:int(x*.55))
        shadow=Image.new('RGBA',a.size,(11,13,24,0));shadow.putalpha(a)
        shadows[path]=derived('shadow-'+str(len(shadows)),shadow,[path])
    except (OSError,ValueError):pass
def upgrade_r3(row):
    tmp,meta=upgrade(row)
    svg=ET.parse(tmp).getroot()
    sid=row['id'];typ=row['type'];group=sid[0]
    used=[];roles=[];gaps=[];filled=[]
    def put(idx,p,x,y,w,h,fit='meet',opacity=1):
        if p and (root/p).is_file():
            n=art(p,x,y,w,h,fit,opacity)
            svg.insert(idx,n);used.append(p);return n
    def uri(n):return n.get('href','').removeprefix('../../../../')
    def box(n):return [float(n.get(k,'0')) for k in ('x','y','width','height')]
    # Scene surfaces: use actual field art behind all structures and open battle.
    sky=next((n for n in svg if n.tag==NS+'rect' and n.get('fill')=='url(#sky)'),None)
    if sky is not None:
        scene_index=list(svg).index(sky)+1
        scene=list(svg)[scene_index] if scene_index<len(svg) else None
        if typ in ('city','dock','camp') and city_ground:
            if scene is not None and scene.tag==NS+'image':
                scene.set('href','../../../../'+(CAMP_ART if typ=='camp' and CAMP_ART else city_ground))
                scene.set('preserveAspectRatio','xMidYMid slice')
                used.append(uri(scene))
            roles.append('grounded city scene artwork')
        if typ in ('battle','replay') and FIELD:
            if scene is not None and scene.tag==NS+'image':scene.set('href','../../../../'+FIELD)
            for n in list(svg):
                if n.tag==NS+'path' and n.get('fill')=='#41494E':svg.remove(n)
            roles.append('open battlefield artwork')
    # Map: preserve R1 grid centers/river/territory selection; replace flat terrain art with cropped raster tiles.
    if typ in ('map','mapInspect','route'):
        count=0
        for n in list(svg):
            if n.tag!=NS+'path' or n.get('stroke')!='#2C4146':continue
            m=re.fullmatch(r'M(-?[\d.]+) (-?[\d.]+)l29-14 29 14-29 14Z',n.get('d',''))
            if not m or not tile_paths:continue
            x,y=map(float,m.groups());idx=list(svg).index(n)
            p=tile_paths[(int(x//57)+3*int(y//28))%len(tile_paths)]
            svg.remove(n);put(idx,p,x,y-14,58,28);count+=1
        meta['terrainTiles']+=count
        if count:
            roles.append('raster isometric ground texture')
        else:
            gaps.append('no actual raster ground')
        defs=svg.find(NS+'defs')
        if river and defs is not None:
            pattern=ET.SubElement(defs,NS+'pattern',{'id':'r3water','width':'96','height':'96','patternUnits':'userSpaceOnUse'})
            pattern.append(art(river,0,0,96,96,'slice'))
            used.append(river)
            for n in svg:
                if n.tag==NS+'path' and n.get('stroke')=='#314B70':
                    n.set('stroke','url(#r3water)');n.set('stroke-linecap','round')
        # Additional geographical illustrations are still not confirmed as source relief sprites.
        if not objects:gaps.append('dedicated mountain/forest relief sprites require artwork')
    # Ground shadows keep original city and world landmark positions.
    if typ in ('city','dock','camp','map','mapInspect','route'):
        for n in list(svg):
            if n.tag!=NS+'image' or uri(n) not in shadows:continue
            x,y,w,h=box(n)
            if w<85:continue
            put(list(svg).index(n),shadows[uri(n)],x+w*.08,y+h*.82,w*.84,h*.24,'meet',.85)
    # All panels retain the locked sizes/coordinates; apply illustrated material and actual button artwork.
    for n in list(svg):
        if n.tag==NS+'rect':
            x,y,w,h=box(n);fill=n.get('fill')
            if fill=='url(#panel)' and material and w>=300 and h>=180:
                put(list(svg).index(n)+1,material,x+4,y+4,w-8,h-8,'slice',.36)
            elif fill in ('#3F407F','#30365F','#17233D') and tab and 30<=h<=55 and w>=75:
                put(list(svg).index(n)+1,tab,x+1,y+1,w-2,h-2,'slice',.47)
        if n.tag==NS+'path' and n.get('fill')=='url(#button)' and button:
            m=re.fullmatch(r'M([\d.]+) ([\d.]+)H([\d.]+)l12 18-12 18H[\d.]+l-12-18Z',n.get('d',''))
            if m:
                x,y,x2=map(float,m.groups());idx=list(svg).index(n)
                put(idx+1,button,x-12,y,x2-x+24,36,'meet',.85)
    roles.append('source-derived UI materials')
    # Replace generic decorative gaps with subject-appropriate imagery; real ID slots use registry records.
    # Do not fill deliberately empty equipment/skill slots with fake ownership.
    scene_choices={
        'A07':INK,'B10':available('assets/art09-buildings/workshop.webp',PAN),
        'B11':available('assets/art09-buildings/government.webp',PAN),
        'B12':available('assets/art09-buildings/market.webp',PAN),
        'G01':VALLEY,'G04':available('assets/art09-buildings/altar.webp',VALLEY),
        'H01':INK,'H05':INK,'H06':INK,'G09':available('assets/art09-buildings/altar.webp',INK)
    }
    generic_pools={}
    for ns in ('HERO','ITEM','TROOP'):
        seen={uri(n) for n in svg if n.tag==NS+'image'}
        generic_pools[ns]=[r for r in by_ns[ns] if r[1] not in seen]
    pos=defaultdict(int)
    for n in list(svg):
        if n.tag!=NS+'text' or n.text!='ART PENDING':continue
        seq=list(svg);i=seq.index(n)
        prev=seq[i-1] if i else None
        auras=[]
        for v in reversed(seq[:i]):
            if v.tag==NS+'circle' and v.get('fill')=='url(#aura)':auras.append(v)
            elif v.tag==NS+'path' and v.get('fill')=='#B8AEDB':continue
            else:break
        if not auras: gaps.append('unmapped visual slot');continue
        a=auras[0];cx=float(a.get('cx'));cy=float(a.get('cy'));rad=float(a.get('r'))
        ns='HERO' if typ in ('formation','matrix') else 'ITEM' if typ=='compare' else None
        p=None;name=None;key=None
        if ns:
            pool=generic_pools[ns];j=pos[ns];pos[ns]+=1
            if j<len(pool):name,p,key=pool[j]
        else:p=scene_choices.get(sid)
        if not p:
            gaps.append('unmapped artwork slot');continue
        for v in auras:svg.remove(v)
        if prev is not None and prev.tag==NS+'path':svg.remove(prev)
        w=min(300,max(36,rad*2.65));h=min(270,max(36,rad*2.35))
        put(list(svg).index(n),p,cx-w/2,cy-h/2,w,h,'meet')
        if key:
            n.text=(name if len(name)<=22 else name[:20]+'…')+' · mẫu'
            n.set('font-size','9')
            filled.append({'key':key,'path':p,'name':name,'status':'illustrative, not owned'})
        else:
            n.text='Minh họa bối cảnh';n.set('font-size','10')
    # R2 encounter backdrops were generic. Distinguish scene illustration from dedicated named location art.
    for n in list(svg):
        if n.tag==NS+'text' and n.text and 'chưa có art theo ID' in n.text:
            gaps.append('dedicated encounter-specific artwork')
        if n.tag==NS+'text' and n.text and n.text.startswith('STATIC MOCKUP R2'):
            n.text='STATIC MOCKUP R3 · U16 · Dữ liệu minh họa · Chưa nghiệm thu'
        if n.tag==NS+'text' and n.text=='Artwork':n.text='Minh họa'
    # Log provenance of every raster derivative; don't claim native HD art where source is low resolution.
    meta.update({'artwork':sorted(set(meta['artwork']+used+[uri(n) for n in svg if n.tag==NS+'image'])),
                 'registryFilled':meta['registryFilled']+filled,'remainingArtworkGaps':gaps,
                 'r3Composition':roles,'derivedArtwork':sorted(set(used)&set(art_provenance))})
    ET.ElementTree(svg).write(tmp,encoding='unicode')
    return tmp,meta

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
        tmp,meta=upgrade_r3(row)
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
(out/'render-report.json').write_text(json.dumps({'scope':'STATIC_ARTWORK_R3','artworkProvenance':art_provenance,'boards':20,'boardDimensions':[2592,1512],'count':len(results),'screens':results,'visualApproval':False,'fontVerification':False},indent=2))
shutil.copytree(r3dir,out/'r3-art',dirs_exist_ok=True)
server.shutdown()
assert len(list(out.glob('board-*.png')))==20
assert not any(r['assetLoadErrors'] for r in results), 'Asset load failures; inspect report'
print('STATIC MOCKUPS RENDERED',len(results),'assets errors',sum(len(x['assetLoadErrors']) for x in results))
