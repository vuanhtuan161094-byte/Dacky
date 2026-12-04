from pathlib import Path
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
import threading,functools,shutil,json,base64
P=Path(__file__).resolve().parent;O=P/'output';O.mkdir(exist_ok=True)
srv=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(SimpleHTTPRequestHandler,directory=str(P.parent)));threading.Thread(target=srv.serve_forever,daemon=True).start()
try:
 with sync_playwright() as p:
  b=p.chromium.launch(executable_path=shutil.which('google-chrome') or shutil.which('chromium'),args=['--no-sandbox'])
  page=b.new_page(viewport={'width':1600,'height':1000},device_scale_factor=2);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.goto(f'http://127.0.0.1:{srv.server_port}/hybrid-painted-city/City_Studio.html');page.wait_for_function('studio.state.ready || studio.error');assert page.evaluate('studio.state.ready'),page.evaluate('studio.error')
  page.locator('#play').uncheck();page.evaluate('studio.render(2.25)');page.screenshot(path=str(O/'City_Assembly_Review.png'),full_page=True)
  data=page.evaluate('({lots:studio.lots,assets:Object.entries(studio.assets).map(([id,a])=>({id,name:a.name,source:a.source,sourceSHA256:a.sourceSHA256})),anchors:studio.views[1].hits,environment:studio.env.toDataURL()})')
  assert len(data['assets'])==6 and len(data['anchors'])==6
  a=page.evaluate('studio.render(.3);studio.views[3].canvas.toDataURL()');z=page.evaluate('studio.render(2);studio.views[3].canvas.toDataURL()');assert a!=z
  page.locator('#fx').uncheck();a=page.evaluate('studio.render(.3);studio.views[3].canvas.toDataURL()');z=page.evaluate('studio.render(2);studio.views[3].canvas.toDataURL()');assert a==z
  assert not errors,errors
  b.close()
finally:srv.shutdown()
(O/'Master_Environment.png').write_bytes(base64.b64decode(data.pop('environment').split(',')[1]))
data.update({'stage':'ART02 R3','status':'ASSEMBLY_TECHNICAL_PILOT_NOT_ART_ACCEPTANCE','camera':{'azimuth':45,'elevation':30,'projection':'2:1'},'sourceArt':'existing legacy R2 sprite candidates only','newPaintedBuildings':0,'newPaintedEnvironment':False,'limitations':['Generated concept boards were rejected, not cropped','Legacy sprite camera and illumination not guaranteed matched','Master environment is assembled from raster source and projected structural geometry','Prototype lot coordinates only, not runtime layout','No 3D renderer or painted architecture kit yet'],'checks':['6 exact IDs','real browser screenshot','VFX time variation','VFX off stability']})
(O/'manifest.json').write_text(json.dumps(data,ensure_ascii=False,indent=2))
print('PASS technical assembly pilot, not painted artwork acceptance')
