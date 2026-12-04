from pathlib import Path
import base64,hashlib,json,shutil,threading,functools
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from PIL import Image
from playwright.sync_api import sync_playwright
P=Path(__file__).resolve().parent;O=P/'output';O.mkdir(exist_ok=True)
srv=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(SimpleHTTPRequestHandler,directory=str(P.parent)))
threading.Thread(target=srv.serve_forever,daemon=True).start()
try:
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path=shutil.which('google-chrome') or shutil.which('chromium'),args=['--no-sandbox'])
        page=b.new_page(viewport={'width':1600,'height':900},device_scale_factor=2);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
        page.goto(f'http://127.0.0.1:{srv.server_port}/native-hud-studio/HUD_Studio.html');page.wait_for_function('studio.state.ready || studio.error');assert page.evaluate('studio.state.ready'),page.evaluate('studio.error')
        page.locator('#play').uncheck();page.evaluate('studio.render(2.25)')
        page.screenshot(path=str(P/'Native_HUD_VFX_Review.png'),full_page=True)
        a=page.evaluate('studio.render(.3);studio.views[1].canvas.toDataURL()');z=page.evaluate('studio.render(1.6);studio.views[1].canvas.toDataURL()');assert a!=z
        page.locator('#fx').uncheck();a=page.evaluate('studio.render(.3);studio.views[1].canvas.toDataURL()');z=page.evaluate('studio.render(1.6);studio.views[1].canvas.toDataURL()');assert a==z
        page.locator('.actions button').nth(0).click();assert page.evaluate('studio.state.values[0]')==84120
        page.locator('.actions button').nth(3).click();page.locator('.actions button').nth(3).click();assert page.evaluate('studio.state.hp')==10
        page.locator('.actions button').nth(4).click();assert page.evaluate('studio.state.progress')==80
        page.locator('.actions button').nth(7).click();assert page.evaluate('studio.state.troops')==63
        page.locator('#fx').check();page.evaluate('studio.render(studio.state.delta.t+.5)')
        assert page.evaluate('studio.state.events')==5 and not errors,errors
        data=page.evaluate('Object.entries(studio.parts).map(([id,p])=>({id,w:p.w*2,h:p.h*2,data:p.canvas.toDataURL()}))')
        assert len(data)==21
        b.close()
finally:srv.shutdown()
atlas=Image.new('RGBA',(2048,1024));x=y=8;rh=0;rows=[]
for a in data:
    name=a['id']+'.png';p=O/name;p.write_bytes(base64.b64decode(a['data'].split(',')[1]));im=Image.open(p).convert('RGBA');w,h=im.size;assert (w,h)==(a['w'],a['h'])
    if x+w+8>2048:x=8;y+=rh+8;rh=0
    assert y+h+8<=1024
    atlas.paste(im,(x,y));rows.append({'id':a['id'],'file':name,'rect':[x,y,w,h],'sha256':hashlib.sha256(p.read_bytes()).hexdigest()});x+=w+8;rh=max(rh,h)
atlas.save(O/'ATLAS-HUD.png')
for r in rows:
    x,y,w,h=r['rect'];assert atlas.crop((x,y,x+w,y+h)).tobytes()==Image.open(O/r['file']).convert('RGBA').tobytes()
manifest={'stage':'ART01-C','status':'candidate_pending_owner_approval','baseline':'7aa4754e','scale':2,'atlasSize':[2048,1024],'gutter':8,'reused':['Frame R4','Button R1'],'demoOnly':True,'checks':['four live actions','low HP','animated VFX','VFX off stable','atlas exact pixels'],'parts':rows}
(O/'manifest.json').write_text(json.dumps(manifest,indent=2));print('PASS: 21 parts, four real browser panels, value changes and low HP, exact atlas')
