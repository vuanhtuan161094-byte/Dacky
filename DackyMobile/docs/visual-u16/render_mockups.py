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
        page.goto(base+row['path'],wait_until='networkidle',timeout=30000)
        page.screenshot(path=str(out/(row['id']+'.png')),animations='disabled')
        results.append({'id':row['id'],'assetLoadErrors':list(errors),'width':1280,'height':720})
    browser.close()
for k in range(0,len(catalog),4):
    sheet=Image.new('RGB',(1280,776),'#080e20')
    draw=ImageDraw.Draw(sheet)
    for j,row in enumerate(catalog[k:k+4]):
        im=Image.open(out/(row['id']+'.png')).convert('RGB');im=im.resize((632,355),Image.Resampling.LANCZOS)
        x=4+(j%2)*640;y=8+(j//2)*384
        sheet.paste(im,(x,y));draw.text((x+8,y+360),row['id'],fill='#eeeafb')
    sheet.save(out/f'board-{k//4+1:02}.png')
(out/'render-report.json').write_text(json.dumps({'scope':'STATIC_LAYOUT_ONLY','count':len(results),'screens':results,'visualApproval':False,'fontVerification':False},indent=2))
server.shutdown()
print('STATIC MOCKUPS RENDERED',len(results),'assets errors',sum(len(x['assetLoadErrors']) for x in results))
