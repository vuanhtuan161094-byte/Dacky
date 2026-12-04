from pathlib import Path
import base64,hashlib,json,shutil
from PIL import Image
from playwright.sync_api import sync_playwright
P=Path(__file__).resolve().parent;O=P/'output';O.mkdir(exist_ok=True)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=shutil.which('google-chrome') or shutil.which('chromium'),args=['--no-sandbox'])
    page=b.new_page(viewport={'width':1600,'height':900},device_scale_factor=2);errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)));page.set_content((P/'Button_Studio.html').read_text())
    page.wait_for_function('studio.state.ready || studio.error');assert page.evaluate('studio.state.ready'),page.evaluate('studio.error')
    page.locator('#play').uncheck();page.evaluate('studio.render(2.25)')
    page.screenshot(path=str(P/'Native_Button_VFX_Review.png'),full_page=True)
    a=page.evaluate('studio.render(.3);studio.views[0].samples[1].toDataURL()');z=page.evaluate('studio.render(1.6);studio.views[0].samples[1].toDataURL()');assert a!=z
    page.locator('#fx').uncheck();a=page.evaluate('studio.render(.3);studio.views[0].samples[1].toDataURL()');z=page.evaluate('studio.render(1.6);studio.views[0].samples[1].toDataURL()');assert a==z
    page.locator('#orn').uncheck();assert z!=page.evaluate('studio.views[0].samples[1].toDataURL()')
    page.locator('#orn').check()
    btn=page.locator('.live button').first;btn.hover();assert page.evaluate('studio.views[0].mode')=='HOVER'
    page.mouse.down();assert page.evaluate('studio.views[0].mode')=='PRESSED'
    page.mouse.up();assert page.evaluate('studio.state.clicks[0]')==1
    page.locator('#disable').check();assert page.evaluate('studio.views.every(v=>v.btn.disabled&&v.mode==="DISABLED")')
    data=page.evaluate('studio.sets.map((ss,i)=>({id:studio.F[i].id,states:ss.map(s=>({state:s.state,composite:s.composite.toDataURL(),layers:s.layers.map((l,j)=>({id:studio.L[j],data:l.toDataURL()}))}))}))')
    assert not errors,errors;b.close()
def png(s,name):
    p=O/name;p.write_bytes(base64.b64decode(s.split(',')[1]));im=Image.open(p).convert('RGBA')
    assert im.size==(640,160) and im.getpixel((0,0))[3]==0
    return p,im
manifest={'stage':'ART01-B','baseline':'1969f7d1','status':'candidate_pending_owner_approval','scale':2,'logicalSize':[320,80],'fixedAspectRatio':True,'gutter':8,'liveChecks':['hover','pressed','click','disabled','vfx time variation','vfx off stability','ornament toggle'],'families':[]}
for f in data:
    atlas=Image.new('RGBA',(2048,1024));rows=[];n=0
    for s in f['states']:
        for k,v in [('COMPOSITE',s['composite'])]+[(l['id'],l['data']) for l in s['layers']]:
            name=f"BTN-{f['id']}-{s['state']}-{k}.png";p,im=png(v,name);x=8+(n%3)*648;y=8+(n//3)*168;n+=1
            atlas.paste(im,(x,y));rows.append({'id':name[:-4],'file':name,'rect':[x,y,640,160],'sha256':hashlib.sha256(p.read_bytes()).hexdigest()})
    an=f"ATLAS-BTN-{f['id']}.png";atlas.save(O/an)
    for r in rows:
        x,y,w,h=r['rect'];assert atlas.crop((x,y,x+w,y+h)).tobytes()==Image.open(O/r['file']).convert('RGBA').tobytes()
    manifest['families'].append({'id':f['id'],'atlas':an,'parts':rows})
(O/'manifest.json').write_text(json.dumps(manifest,indent=2));assert len(data)==4
print('PASS: 4 families, 16 composites, 48 independent layers, 4 atlases, native pointer states, time-based VFX, transparent corners, exact atlas crops')
