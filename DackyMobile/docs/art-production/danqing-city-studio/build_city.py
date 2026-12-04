"""ART02 candidate artwork, derived only from exact source IDs. No runtime edits."""
from pathlib import Path
from PIL import Image,ImageOps,ImageEnhance,ImageFilter,ImageDraw
import json,hashlib,random,math,threading,functools,shutil
from collections import Counter
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
P=Path(__file__).resolve().parent;A=P.parent;ROOT=P.parents[2];O=P/'output';L=O/'layers';S=O/'sprites'
for d in (L,S):d.mkdir(parents=True,exist_ok=True)
REG=json.loads((ROOT/'docs/visual-u16/MASTER_ASSET_REGISTRY.json').read_text())['rows']
rows=[r for r in REG if r['namespace']=='BUILDING'];assert len(rows)==27 and len({r['id'] for r in rows})==27
OUTER={'lumber','quarry','farm','grove','mine','foundryfield'}
counts=Counter(r['existing'][0]['sha256'] for r in rows)
def digest(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def ink(im,dark='#493d33',light='#f4e5c8',mix=.24):
    im=im.convert('RGBA');a=im.getchannel('A')
    rgb=im.convert('RGB');gray=ImageOps.grayscale(rgb)
    pigment=ImageEnhance.Color(rgb).enhance(1.05)
    pigment=ImageEnhance.Brightness(pigment).enhance(1.12)
    wash=ImageOps.colorize(gray,dark,light)
    out=Image.blend(pigment,wash,.16)
    out=out.convert('RGBA');out.putalpha(a)
    return out
def save(im,p):
    im.save(p,optimize=True);return p.relative_to(O).as_posix()
def art(path):return Image.open(ROOT/path).convert('RGBA')
# Source paths read from CITY_INNER/OUTER layout in src/ui.js (not guessed substitutions).
LEGACY={'citadel':'assets/mobile-source/assets/map-ng/thanh/map005.webp'}
for k,v in {'wall':'DAK','government':'GOVERNMENT','academy':'SCHOOL','altar':'CALLHERO','manor':'DAK','hostel':'HOSTEL','embassy':'HONGLUTEMPLE','clinic':'HOSPITAL','housing':'HOUSE','market':'FSMARKET','granary':'FSMARKET','storehouse':'HOUSE','caravan':'HORSESTALL','foundry':'IRONSMITH','barracks':'BARBACK','training':'GYMKHANA','workshop':'ARTISANWORKSHOP','watch':'WARFLAMESTAGE','skirmisher':'SkirmisherBarrack','stable':'HORSESTALL','lumber':'LUMBERYARD','quarry':'QUARRY','farm':'CROPLAND','grove':'LUMBERYARD','mine':'IRONOREFIELD','foundryfield':'IRONSMITH'}.items():
    LEGACY[k]='assets/mobile-source/flash/city/RES_'+v+'_IMAGE.png'
assert len(LEGACY)==27

manifest=[]
for r in rows:
    s=r['existing'][0];p=ROOT/s['path'];assert p.is_file(),s['path']
    actual=digest(p);assert actual==s['sha256'],(r['id'],'source hash differs')
    source=LEGACY[r['id']];fallback=not (ROOT/source).is_file()
    if fallback:source=s['path']
    im=art(source);alpha=im.getchannel('A');bb=alpha.point(lambda q:255 if q>=48 else 0).getbbox();assert bb
    im.putalpha(alpha.point(lambda q:0 if q<24 else q));im=im.crop(bb);alpha=im.getchannel('A')
    # Keep full source aspect and transparency. Scale 2x only; not a new HD painting.
    im=ink(im).resize((im.width*2,im.height*2),Image.Resampling.LANCZOS)
    shadow=Image.new('RGBA',(im.width,max(24,im.height//3)),(10,13,14,0))
    a=im.getchannel('A').resize(shadow.size,Image.Resampling.LANCZOS).filter(ImageFilter.GaussianBlur(max(3,im.width//55))).point(lambda q:int(q*.59))
    shadow.putalpha(a)
    sp=S/(r['id']+'.png');sh=S/(r['id']+'-shadow.png')
    manifest.append({'id':r['id'],'name':r['name'],'key':r['key'],'source':source,'sourceSHA256':digest(ROOT/source),'baselineSourceSHA256':actual,'legacyFallback':fallback,'sourceSize':[im.width//2,im.height//2],'sprite':save(im,sp),'shadow':save(shadow,sh),'spriteSHA256':digest(sp),'shadowSHA256':digest(sh),'foot':s['foot'],'display':s['display'],'outer':r['id'] in OUTER,'shared':counts[actual]>1,'nativeIsometricArtwork':not fallback,'alphaExtrema':list(alpha.getextrema())})
# Full source panorama and open-field art, transformed as independent scenic layers.
pan='assets/visual/assets/battle/nen-thung-lung.jpg';field='assets/r3/hog-open-field.webp'
save(ink(art(pan),'#486960','#e9e4c5',.18),L/'PANORAMA.png')
f=art(field)
save(ink(f,'#68724b','#f2dfac',.27),L/'FIELD.png')
# Sample only source ground surface, never a composite concept board. Add soft brush washes.
crop=f.crop((0,int(f.height*.45),f.width,f.height))
ground=ink(ImageOps.fit(crop,(1536,768)),'#758650','#e5d9aa',.12)
rng=random.Random(481)
wash=Image.new('RGBA',ground.size);d=ImageDraw.Draw(wash)
for i in range(100):
    x,y=rng.randrange(1536),rng.randrange(768);rx=rng.randrange(30,190);ry=rng.randrange(8,55)
    d.ellipse((x-rx,y-ry,x+rx,y+ry),fill=rng.choice([(68,100,58,18),(243,222,165,36),(101,146,104,27)]))
ground=Image.alpha_composite(ground,wash.filter(ImageFilter.GaussianBlur(11)))
save(ground,L/'GROUND.png')
stone=ImageOps.colorize(ImageOps.grayscale(ground),'#8f8168','#f2e4c8').convert('RGBA')
save(stone.resize((512,256)),L/'STONE.png')
# Independent native brush tree: overlapping irregular brush dabs, fine branches and tonal wash.
tree=Image.new('RGBA',(256,256));d=ImageDraw.Draw(tree);rng=random.Random(117)
d.line([(126,244),(131,151),(112,107),(119,68)],fill='#292c29',width=9)
for x,y in [(42,107),(88,63),(174,69),(214,120),(62,154),(176,151)]:
    d.line([(130,191),(122,140),(x,y)],fill='#373b34',width=4)
for cx,cy in [(48,98),(90,60),(148,46),(189,86),(209,126),(75,146),(143,125)]:
    for _ in range(80):
        x=cx+rng.gauss(0,17);y=cy+rng.gauss(0,12);r=rng.uniform(3,12)
        d.ellipse((x-r,y-r*.5,x+r,y+r*.5),fill=rng.choice([(49,89,65,200),(77,121,76,190),(117,147,82,175),(175,166,98,130)]))
save(tree,L/'TREE.png')
report={'stage':'ART02','direction':'DANQING_CITY_BRIGHT_PILOT','baseline':'97cb5360','status':'CANDIDATE_PENDING_VISUAL_APPROVAL','buildings':manifest,'sourceLayers':[pan,field],'paletteApproval':'CITY_ONLY_PENDING_OWNER_REVIEW','sharedSourceGroups':[ [r['id'] for r in manifest if r['baselineSourceSHA256']==sha] for sha,n in counts.items() if n>1],'limitations':['Legacy isometric source candidates; not newly painted architecture','Duplicate source groups still require dedicated artwork','Outer six sites arranged in a separate review grid, not a new runtime layout','Source resolution not enhanced by new illustration; 2x export only','H00 full real four-domain acceptance remains pending']}
(O/'manifest.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
# Browser screenshot of actual layered studio, four 1280x720 logical views.
srv=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(SimpleHTTPRequestHandler,directory=str(A)))
threading.Thread(target=srv.serve_forever,daemon=True).start()
try:
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path=shutil.which('google-chrome') or shutil.which('chromium'),args=['--no-sandbox'])
        page=b.new_page(viewport={'width':1600,'height':900},device_scale_factor=2);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
        page.goto(f'http://127.0.0.1:{srv.server_port}/danqing-city-studio/City_Studio.html')
        page.wait_for_function('studio.state.ready || studio.error');assert page.evaluate('studio.state.ready'),page.evaluate('studio.error')
        page.locator('#play').uncheck();page.evaluate('studio.render(2.25)')
        page.screenshot(path=str(O/'Board-01-City.png'),full_page=True)
        assert page.evaluate('studio.views[0].hits.length')==21 and page.evaluate('studio.views[1].hits.length')==6
        a=page.evaluate('studio.render(.3);studio.views[3].canvas.toDataURL()');z=page.evaluate('studio.render(2);studio.views[3].canvas.toDataURL()');assert a!=z
        page.locator('#fx').uncheck();a=page.evaluate('studio.render(.3);studio.views[3].canvas.toDataURL()');z=page.evaluate('studio.render(2);studio.views[3].canvas.toDataURL()');assert a==z
        page.locator('#shadow').uncheck();assert z!=page.evaluate('studio.views[3].canvas.toDataURL()')
        page.locator('#shadow').check();page.locator('#fx').check()
        h=page.evaluate('studio.views[1].hits[0]');c=page.locator('canvas').nth(1);box=c.bounding_box()
        c.click(position={'x':(h['x']+h['w']/2)*box['width']/1280,'y':(h['y']+h['h']/2)*box['height']/720})
        assert page.evaluate('studio.state.selected')==h['id'] and page.evaluate('studio.state.hits')==1 and not errors,errors
        # Actual browser catalogue board: four groups, every exact ID independently reviewable.
        page.evaluate("""async () => {
          document.querySelector('#board').innerHTML='';
          const m=await(await fetch('output/manifest.json')).json();
          const list=[m.buildings.slice(0,7),m.buildings.slice(7,14),m.buildings.slice(14,21),m.buildings.slice(21)];
          for(let i=0;i<4;i++){
            let el=document.createElement('section');el.className='panel';let h=document.createElement('div');h.className='heading';h.textContent='Nhóm '+(i+1)+' · '+list[i].length+' công trình';el.append(h);
            let grid=document.createElement('div');grid.style.cssText='display:grid;grid-template-columns:repeat(4,1fr);gap:8px;min-height:360px';
            for(let r of list[i]){let box=document.createElement('div');box.style.cssText='background:#151918;border:1px solid #554a38;padding:6px;text-align:center;min-width:0';let im=new Image();im.src='output/'+r.sprite;await im.decode();im.style.cssText='width:100%;height:116px;object-fit:contain';let n=document.createElement('div');n.textContent=r.name;let k=document.createElement('small');k.textContent=r.id+(r.shared?' · trùng nguồn':'');box.append(im,n,k);grid.append(box)}el.append(grid);document.querySelector('#board').append(el)}
        }""")
        page.screenshot(path=str(O/'Board-02-Building-Catalogue.png'),full_page=True)
        b.close()
finally:srv.shutdown()
report['checks']={'exactSourceHashes':27,'inner':21,'outer':6,'vfxTimeVariation':True,'vfxDisabledStable':True,'shadowToggle':True,'selection':True,'boards':2}
(O/'manifest.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
print('PASS: 27 exact source IDs, 54 building layers, 5 scenic layers, two real browser boards, VFX on/off and selection')
