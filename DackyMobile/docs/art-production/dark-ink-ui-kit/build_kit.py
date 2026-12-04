"""Build isolated Dark Ink Studio candidates from verified native Studio source.
Never modifies original studios or game runtime. All preview PNGs are browser captures.
"""
from pathlib import Path
import re,colorsys,shutil,subprocess,sys,json,base64,hashlib,threading,functools
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from PIL import Image
from playwright.sync_api import sync_playwright
P=Path(__file__).resolve().parent; A=P.parent; O=P/'output';O.mkdir(exist_ok=True)
# Convert former blue/purple UI materials to charcoal and aged bronze, preserving semantic meter colors.
def ink(s):
    mapping={'080e20':'101318','eeeafb':'e7dfcd','b8aedb':'b7ae9e','b9a1f9':'b79a61','e4adef':'c16b60','d6c9ee':'d4bb83','e5d1f3':'e7dfcd','252e54':'20262b','192547':'20262b','514d7f':'65543d','e4bc78':'b79a61','91c9e5':'648d84'}
    def replace(m):
        k=m[1].lower();alpha=m[2] or ''
        if k in mapping:return '#'+mapping[k]+alpha
        r,g,b=[int(k[i:i+2],16)/255 for i in (0,2,4)]
        h,l,s=colorsys.rgb_to_hls(r,g,b)
        if .52<=h<=.83 and s>.10:
            if l<.24: h,s=.12,min(s,.13)
            else:h,s=.10,min(s,.26)
            q=colorsys.hls_to_rgb(h,l,s)
            return '#'+''.join(f'{round(v*255):02x}' for v in q)+alpha
        return m[0]
    return re.sub(r'#([0-9a-fA-F]{6})([0-9a-fA-F]{2})?(?![0-9a-fA-F])',replace,s)
for name,src,html in [('frame','dark-ink-frame-pilot','Frame_Studio.html'),('button','native-button-studio','Button_Studio.html'),('hud','native-hud-studio','HUD_Studio.html')]:
    d=P/name;d.mkdir(exist_ok=True)
    s=(A/src/html).read_text();e=(A/src/'export.py').read_text()
    if name=='button':
        s=ink(s).replace('Native R1 · Frame R4 locked','Dark Ink R1 · H01–H16 LOCK').replace('Vân long · bạc ngọc','Ấn chu sa · sơn mài').replace('Trúc thanh · lam bạc','Nét mực · đồng cổ').replace('Tử ngọc · cảnh báo tiết chế','Chu sa · cảnh báo')
        # Seal primary and danger use differentiated cinnabar lacquer; secondary remains quiet.
        s=re.sub(r"(id:'PRIMARY'.*?base:)'[^']+'(,mid:)'[^']+'",r"\1'#482822'\2'#814139'",s)
        s=re.sub(r"(id:'DANGER'.*?base:)'[^']+'(,mid:)'[^']+'",r"\1'#352321'\2'#A63C35'",s)
        s=s.replace('function grad(f,s){','function grad(f,s){')
        s=s.replace('<path d="M0 0L12 12M-6 6L6 18M6 -6L18 6"', '<path d="M0 1Q4 3 12 1M0 7Q5 4 12 7M0 11L12 10"')
        s=s.replace('Native Button & VFX Studio','Dark Ink Button & VFX Studio')
    elif name=='hud':
        s=ink(s).replace("../native-frame-studio/output/","../frame/output/").replace("../native-button-studio/output/","../button/output/").replace('Native R2 · Frame R4 + Button R1 LOCK','Dark Ink R1 · H01–H16 LOCK')
        # Keep meter semantics distinct; blue MP and green HP are intentional, not old UI style.
        s=re.sub(r"const M=\[.*?\];", "const M=[['HP','Sinh lực','#80bda7'],['MP','Pháp lực','#7798e1'],['MORALE','Sĩ khí','#d9b974'],['PROGRESS','Tiến trình','#B79A61'],['TROOPS','Quân số','#91c9e5']];",s)
        e=e.replace('/native-hud-studio/HUD_Studio.html','/hud/HUD_Studio.html').replace("'Frame R4','Button R1'","'Dark Ink Frame','Dark Ink Button'")
    e=e.replace("'status':'candidate_pending_owner_approval'","'direction':'DARK_INK_H01_H16_B','status':'candidate_pending_owner_approval'")
    (d/html).write_text(s);(d/'export.py').write_text(e)
    subprocess.run([sys.executable,str(d/'export.py')],check=True)
    shutil.copytree(d/'output',O/name,dirs_exist_ok=True)
    shots=list(d.glob('*Review.png'));assert len(shots)==1,shots
    shutil.copy2(shots[0],O/('Board-'+str(['frame','button','hud'].index(name)+1).zfill(2)+'-'+name+'.png'))
# Extra Studio uses actual exported frame and button PNG, not placeholders.
d=P/'extra';d.mkdir(exist_ok=True);shutil.copy2(P/'Extra_Studio.html',d/'Extra_Studio.html')
srv=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(SimpleHTTPRequestHandler,directory=str(P)))
threading.Thread(target=srv.serve_forever,daemon=True).start()
try:
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path=shutil.which('google-chrome') or shutil.which('chromium'),args=['--no-sandbox'])
        page=browser.new_page(viewport={'width':1600,'height':900},device_scale_factor=2);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
        page.goto(f'http://127.0.0.1:{srv.server_port}/extra/Extra_Studio.html')
        page.wait_for_function('studio.state.ready || studio.error');assert page.evaluate('studio.state.ready'),page.evaluate('studio.error')
        page.locator('#play').uncheck();page.evaluate('studio.render(2.25)')
        page.screenshot(path=str(O/'Board-04-extra.png'),full_page=True)
        a=page.evaluate('studio.render(.3);studio.views[3].canvas.toDataURL()');b=page.evaluate('studio.render(1.4);studio.views[3].canvas.toDataURL()');assert a!=b
        page.locator('#fx').uncheck();a=page.evaluate('studio.render(.3);studio.views[3].canvas.toDataURL()');b=page.evaluate('studio.render(1.4);studio.views[3].canvas.toDataURL()');assert a==b
        page.locator('.controls button').nth(0).click();assert page.evaluate('studio.state.tip')==1
        page.locator('.controls button').nth(1).click();assert page.evaluate('studio.state.popup')==1
        page.locator('.controls button').nth(3).click();assert page.evaluate('studio.state.quality')==3
        data=page.evaluate('Object.entries(studio.parts).map(([id,p])=>({id,w:p.w*2,h:p.h*2,data:p.canvas.toDataURL()}))')
        assert len(data)==29 and not errors,(len(data),errors);browser.close()
finally:srv.shutdown()
out=O/'extra';out.mkdir(exist_ok=True);atlas=Image.new('RGBA',(2048,1024));x=y=8;rh=0;rows=[]
for a in data:
    name=a['id']+'.png';p=out/name;p.write_bytes(base64.b64decode(a['data'].split(',')[1]));im=Image.open(p).convert('RGBA');w,h=im.size;assert (w,h)==(a['w'],a['h'])
    if x+w+8>2048:x=8;y+=rh+8;rh=0
    assert y+h+8<=1024
    atlas.paste(im,(x,y));rows.append({'id':a['id'],'file':name,'rect':[x,y,w,h],'sha256':hashlib.sha256(p.read_bytes()).hexdigest()});x+=w+8;rh=max(rh,h)
atlas.save(out/'ATLAS-INK-EXTRA.png')
for r in rows:
    x,y,w,h=r['rect'];assert atlas.crop((x,y,x+w,y+h)).tobytes()==Image.open(out/r['file']).convert('RGBA').tobytes()
(out/'manifest.json').write_text(json.dumps({'stage':'ART01-D/E','status':'candidate_pending_owner_approval','heroQualityIDs':['1','2','3','4','5'],'itemQuality':'unmapped; separate review required','parts':rows},indent=2))
# Full package manifest. Sources remain reproducible from original committed Studio and this builder.
counts={k:len(list((O/k).glob('*.png'))) for k in ['frame','button','hud','extra']}
(O/'KIT_REPORT.json').write_text(json.dumps({'direction':'DARK_INK_H01_H16_B','status':'TECHNICAL_CANDIDATE_PENDING_VISUAL_APPROVAL','pngIncludingAtlases':counts,'boards':4,'noRuntimeChange':True,'limitations':['Existing native art transformed; not bespoke painted illustration throughout','Hero quality mapped; item rarity IDs not certified','Brush display font not verified','H00 full four-domain real Studio not yet accepted']},indent=2))
assert len(list(O.glob('Board-*.png')))==4
print('PASS Dark Ink UI kit',counts)
