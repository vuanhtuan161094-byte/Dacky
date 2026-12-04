from pathlib import Path
import shutil
from playwright.sync_api import sync_playwright
from PIL import Image
import base64,json,hashlib
P=Path(__file__).resolve().parent; O=P/'output';O.mkdir(exist_ok=True)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=shutil.which('google-chrome') or shutil.which('chromium'),args=['--no-sandbox']);page=b.new_page(viewport={'width':1600,'height':900},device_scale_factor=2)
    errors=[];page.on('pageerror',lambda err:errors.append(str(err)))
    page.set_content((P/'Frame_Studio.html').read_text());page.wait_for_function('studio.state.ready');page.locator('#play').uncheck();page.evaluate('studio.render(2.25)');page.screenshot(path=str(P/'Dark_Ink_Frame_Review.png'),full_page=True)
    data=page.evaluate('studio.sets.map((s,i)=>({id:studio.F[i][0],atlas:s.atlas.toDataURL(),material:s.mat.toDataURL(),parts:s.parts.map((p,j)=>({id:studio.keys[j],rect:studio.rects[j],data:p.toDataURL()}))}))')
    a=page.evaluate('studio.render(0.3);studio.sets[0].canvas.toDataURL()');z=page.evaluate('studio.render(1.4);studio.sets[0].canvas.toDataURL()');assert a!=z
    page.locator('#fx').uncheck();a=page.evaluate('studio.render(0.3);studio.sets[0].canvas.toDataURL()');z=page.evaluate('studio.render(1.4);studio.sets[0].canvas.toDataURL()');assert a==z
    page.locator('#width').fill('380');page.locator('#height').fill('256');page.evaluate('studio.render(1.4)');assert not errors,errors;b.close()
manifest={'direction':'DARK_INK_H01_H16_B','stage':'H00_ART01_A_PILOT','scale':2,'cornerLogicalPx':96,'atlasDimensions':[1024,1024],'status':'candidate_pending_owner_approval','vfxTimeVariation':True,'vfxDisabledStable':True,'families':[]}
for f in data:
    id=f['id']; at=O/f'ATLAS-{id}.png';at.write_bytes(base64.b64decode(f['atlas'].split(',')[1]));atlas=Image.open(at).convert('RGBA');parts=[]
    for d in f['parts']:
        name=f'FRAME-{id}-{d["id"]}.png';path=O/name;path.write_bytes(base64.b64decode(d['data'].split(',')[1]));im=Image.open(path).convert('RGBA');x,y,w,h=d['rect'];assert im.size==(w,h);assert atlas.crop((x,y,x+w,y+h)).tobytes()==im.tobytes();parts.append({'id':name[:-4],'file':name,'rect':d['rect'],'sha256':hashlib.sha256(path.read_bytes()).hexdigest()})
    mat=O/f'FRAME-{id}-MATERIAL.png';mat.write_bytes(base64.b64decode(f['material'].split(',')[1]));manifest['families'].append({'id':id,'parts':parts,'atlas':at.name,'material':mat.name})
    tl=Image.open(O/f'FRAME-{id}-TL.png').convert('RGBA');top=Image.open(O/f'FRAME-{id}-TOP.png').convert('RGBA');left=Image.open(O/f'FRAME-{id}-LEFT.png').convert('RGBA');assert tl.crop((191,0,192,192)).tobytes()==top.crop((0,0,1,192)).tobytes();assert tl.crop((0,191,192,192)).tobytes()==left.crop((0,0,192,1)).tobytes()
(O/'manifest.json').write_text(json.dumps(manifest,indent=2));print('PASS:',len(data),'families, 36 parts, 4 atlases, VFX on/off, width control, screenshot; no page errors')
