"""ART01 static UI asset production. No imports from game/runtime, no mockup rendering."""
import json, hashlib, pathlib, math
from PIL import Image, ImageOps, ImageEnhance, ImageDraw, ImageFont
ROOT=pathlib.Path(__file__).resolve().parents[2]
OUT=pathlib.Path(__file__).resolve().parent/'output'
PART=OUT/'parts'; PART.mkdir(parents=True,exist_ok=True)
BASE='assets/visual/assets/blr-ui/'
REG=json.loads((ROOT/'docs/visual-u16/MASTER_ASSET_REGISTRY.json').read_text())['rows']
PALETTE={'night':'#080E20','panel':'#192547','indigo':'#252E54','active':'#7667B8','silver':'#B8AEDB','text':'#EEEAFB','gold':'#D9B974'}
assets={}; blockers=[]
def source(path):
    p=ROOT/path
    if not p.is_file():raise FileNotFoundError(path)
    return Image.open(p).convert('RGBA')
def fit(im,size):
    out=Image.new('RGBA',size)
    im=ImageOps.contain(im,size,Image.Resampling.LANCZOS)
    out.alpha_composite(im,((size[0]-im.width)//2,(size[1]-im.height)//2))
    return out
def cover(im,size):return ImageOps.fit(im,size,Image.Resampling.LANCZOS)
def color(im,low,high,mix=1):
    a=im.getchannel('A')
    c=ImageOps.colorize(ImageOps.grayscale(im),low,high).convert('RGBA')
    if mix!=1:c=Image.blend(im,c,mix)
    c.putalpha(a);return c
def add(id,category,im,paths,role,**extra):
    assert id not in assets and im.mode=='RGBA'
    p=PART/(id+'.png');im.save(p)
    assets[id]={'id':id,'category':category,'file':'parts/'+p.name,'size':list(im.size),'role':role,'sources':paths,'sha256':hashlib.sha256(p.read_bytes()).hexdigest(),**extra}
def required(path):
    try:return source(path)
    except (OSError,FileNotFoundError):blockers.append('missing source: '+path);return None
framepath=BASE+'khung.png';buttonpath=BASE+'nut-vang.png';tabpath=BASE+'tab-toi.png'
inkpath=BASE+'than-tuong/nen-muc.webp';glowpath=BASE+'than-tuong/hao-quang.png'
frame=required(framepath);button=required(buttonpath);tab=required(tabpath);ink=required(inkpath);glow=required(glowpath)
# Source frame variants. The crop is its verified outer painted border; no synthetic substitute.
if frame is not None:
    for name,low,high in [('MAIN','#080E20','#A295D1'),('SECONDARY','#080E20','#B8AEDB'),('DIALOG','#15182F','#D0C3EF'),('COMBAT','#080E20','#7667B8')]:
        f=color(frame,low,high)
        add('UI01-FRAME-'+name,'frames',f,[framepath],'window frame candidate',stretch='not validated; preserve aspect ratio')
    # Sample border and corners separately from the original raster; metadata records exact source rects.
    w,h=frame.size
    for name,rect in [('TL',(0,0,w//4,h//4)),('TR',(w*3//4,0,w,h//4)),('BL',(0,h*3//4,w//4,h)),('BR',(w*3//4,h*3//4,w,h)),('TOP',(w//4,0,w*3//4,h//4)),('BOTTOM',(w//4,h*3//4,w*3//4,h))]:
        im=color(frame.crop(rect),'#080E20','#D0C3EF')
        add('UI01-TRIM-'+name,'frames',im,[framepath],'source border crop candidate',sourceRect=list(rect),nineSliceApproved=False)
if button is not None:
    for role,low,high in [('PRIMARY','#252E54','#B8AEDB'),('SECONDARY','#101A31','#A295D1'),('COMBAT','#33274B','#D9B974')]:
        b=color(button,low,high)
        for state,factor in [('NORMAL',1),('HOVER',1.18),('PRESSED',.76),('DISABLED',.52)]:
            a=b.getchannel('A')
            p=ImageEnhance.Brightness(b).enhance(factor);p.putalpha(a)
            add('UI01-BTN-'+role+'-'+state,'controls',p,[buttonpath],'unlabeled button state',state=state)
if tab is not None:
    for name,low,high in [('NORMAL','#080E20','#7667B8'),('ACTIVE','#252E54','#B8AEDB'),('HOVER','#192547','#D0C3EF'),('DISABLED','#080E20','#514D7F')]:
        add('UI01-TAB-'+name,'controls',color(tab,low,high),[tabpath],'tab background state',state=name)
if ink is not None:
    for name,low,high in [('INK','#080E20','#252E54'),('LACQUER','#101A31','#514D7F'),('SILK','#192547','#7667B8')]:
        add('UI01-MAT-'+name,'materials',color(cover(ink,(768,432)),low,high),[inkpath],'source-derived illustrated material')
if glow is not None:
    for name,high in [('SILVER','#D0C3EF'),('VIOLET','#7667B8'),('GOLD','#D9B974')]:
        add('UI01-FX-'+name,'materials',fit(color(glow,'#080E20',high),(256,256)),[glowpath],'static UI accent; animation not approved')
# Exact existing registry links; these are category illustrations, not proof of ownership or unique icons.
def choose(ns,preferred=None):
    rows=[r for r in REG if r['namespace']==ns]
    if preferred:rows=sorted(rows,key=lambda r:0 if r['id']==preferred else 1)
    for r in rows:
        for a in r.get('existing',[]):
            if (ROOT/a['path']).is_file():return r,a['path']
    return None,None
for id,ns,pref in [('CITY','BUILDING',None),('HERO','HERO',None),('ARMY','TROOP',None),('TREASURE','ITEM',None),('WORLD','CITY',None),('BATTLE','TROOP',None),('AFFAIRS','TECH',None),('OTHER','BUILDING',None)]:
    r,p=choose(ns,pref)
    if p:
        add('UI01-NAV-'+id,'icons',fit(source(p),(128,128)),[p],'provisional category illustration',registryKey=r['key'],entityName=r['name'])
    else:blockers.append('missing nav candidate: '+id)
# Functional items must retain exact identity; don't pretend these are bespoke resource icons.
for i,r in enumerate([r for r in REG if r['namespace']=='ITEM' and r.get('existing')][:8]):
    p=next((a['path'] for a in r['existing'] if (ROOT/a['path']).is_file()),None)
    if p:
        add('UI01-ITEM-DEMO-%02d'%(i+1),'icons',fit(source(p),(128,128)),[p],'item example; not a quality frame',registryKey=r['key'],entityName=r['name'])
# Pack each category without cropping, scaling, rotation or overlaps; 8px transparent gutters.
def pack(category,rows):
    gutter=8;maxw=2048;x=y=gutter;rh=0;placed=[]
    for row in rows:
        w,h=row['size']
        if x+w+gutter>maxw:x=gutter;y+=rh+gutter;rh=0
        placed.append((row,x,y,w,h));x+=w+gutter;rh=max(rh,h)
    height=y+rh+gutter
    sheet=Image.new('RGBA',(maxw,height))
    for row,x,y,w,h in placed:
        sheet.alpha_composite(Image.open(OUT/row['file']).convert('RGBA'),(x,y))
        row.update(atlas='atlas-'+category+'.png',rect=[x,y,w,h])
    sheet.save(OUT/('atlas-'+category+'.png'))
    for row,x,y,w,h in placed:
        assert sheet.crop((x,y,x+w,y+h)).tobytes()==Image.open(OUT/row['file']).convert('RGBA').tobytes()
    return [maxw,height]
cats={c:[r for r in assets.values() if r['category']==c] for c in sorted({r['category'] for r in assets.values()})}
atlases={c:pack(c,rows) for c,rows in cats.items()}
# Four studio panels with real atlas cutouts. No game data, no simulated runtime.
def font(size,bold=False):
    for p in ['/usr/share/fonts/truetype/dejavu/DejaVuSans'+('-Bold' if bold else '')+'.ttf','/usr/share/fonts/truetype/liberation2/LiberationSans-Regular.ttf']:
        if pathlib.Path(p).exists():return ImageFont.truetype(p,size)
    return ImageFont.load_default()
def studio(c,rows):
    W,H=1280,720
    out=Image.new('RGBA',(W,H),PALETTE['night']);d=ImageDraw.Draw(out)
    d.text((32,25),'ART01 / '+c.upper(),font=font(28,True),fill=PALETTE['text'])
    d.text((32,65),'SOURCE ART CANDIDATES  •  U16 BASELINE  •  OWNER REVIEW',font=font(14),fill=PALETTE['silver'])
    cols=4 if c in ('frames','controls') else 4 if c=='icons' else 3
    nr=math.ceil(len(rows)/cols)
    cellw=(W-64)//cols;cellh=(H-112)//max(1,nr)
    for i,row in enumerate(rows):
        x=32+(i%cols)*cellw;y=96+(i//cols)*cellh
        im=Image.open(OUT/row['file']).convert('RGBA')
        im=fit(im,(cellw-18,max(20,cellh-31)))
        out.alpha_composite(im,(x+9,y))
        d.text((x+8,y+cellh-28),row['id'].replace('UI01-',''),font=font(12),fill=PALETTE['text'])
        d.text((x+8,y+cellh-14),'%d × %d'%tuple(row['size']),font=font(10),fill=PALETTE['silver'])
    out.convert('RGB').save(OUT/('studio-'+c+'.png'))
for c,rows in cats.items():studio(c,rows)
board=Image.new('RGB',(2592,1464),PALETTE['night'])
for i,c in enumerate(['frames','controls','icons','materials']):
    p=OUT/('studio-'+c+'.png')
    if p.exists():board.paste(Image.open(p),(8+(i%2)*1296,8+(i//2)*728))
board.save(OUT/'studio-board-01.png')
report={'stage':'ART01','status':'SOURCE_DERIVED_CANDIDATES_PENDING_OWNER_APPROVAL','baseline':'d0ec170e12ace435eb6d94d5d91599c9a13a2e14','count':len(assets),'atlasDimensions':atlases,'palette':PALETTE,'assets':list(assets.values()),'missingSources':blockers,'remaining':['dedicated navigation/resource icons','empty quality frame family and slot states','tooltip/pop-up and HUD component art','nine-slice validation','font file verification','owner visual approval'],'noRuntimeChange':True}
(OUT/'atlas-manifest.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
assert assets and len(atlases)==4,'Missing full candidate category'
print('ART01 candidate count:',len(assets),'atlas categories:',len(atlases),'source gaps:',len(blockers))
