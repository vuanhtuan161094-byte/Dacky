#!/usr/bin/env python3
"""Bake pinned artist CC0 Effekseer materials into ordinary offline WebP atlases.

Only the generated sprites and provenance are bundled into Dacky. The source
checkout, tool, WASM, preview renderer and audit never ship to players.
"""
from __future__ import annotations
import base64, hashlib, io, json, os, shutil, subprocess, tempfile, threading
import urllib.request, zipfile
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from PIL import Image, ImageChops, ImageDraw

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'assets/reuse/effekseer-baked'
EVIDENCE=ROOT/'qa/effekseer-evidence'
SOURCE='https://github.com/effekseer/EffectMaterials'
COMMIT='8bf8edfedb51ac09af3d4cf788cb81746ea75a82'
RUNTIME='https://github.com/effekseer/Effekseer/releases/download/1808/EffekseerForWebGL1.80.8.zip'
RUNTIME_SHA='cf52e634f7db0c46d925561341170b0c44cfb33b3299c852ee72018e18fce57e'
NAMES=['ef_parts_hit01','ef_parts_hit02','ef_wind02','ef_wind03','ef_fire02','ef_fire03','ef_ice02','ef_lightning02','ef_holy01']
CELL,COLS,FRAMES=256,6,30
BAKE_VERSION=1
SIZE=384

def digest(path):return hashlib.sha256(path.read_bytes()).hexdigest()

def cached():
 try:
  m=json.loads((OUT/'manifest.json').read_text())
  return (m['sourceCommit']==COMMIT and m['runtimeSha256']==RUNTIME_SHA and m['bakeVersion']==BAKE_VERSION
   and [x['name'] for x in m['effects']]==NAMES and (OUT/'NOTICE.txt').is_file()
   and all(r['cell']==CELL and r['columns']==COLS and r['frames']==FRAMES and digest(OUT/(r['name']+'.webp'))==r['sha256'] for r in m['effects']))
 except (OSError,KeyError,ValueError):return False

class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass

HTML="""<!doctype html><meta charset="utf-8"><canvas id="canvas" width="384" height="384"></canvas>
<script src="/runtime/effekseer.js"></script>
<script>
const canvas=document.getElementById('canvas');
const gl=canvas.getContext('webgl2',{alpha:true,premultipliedAlpha:true,preserveDrawingBuffer:true,antialias:true});
if(!gl)throw Error('WebGL2 unavailable in bake environment');
window.ready=new Promise((resolve,reject)=>effekseer.initRuntime('/runtime/effekseer.wasm',()=>{
 try{window.ctx=effekseer.createContext();ctx.init(gl,{enablePremultipliedAlpha:true});ctx.setRestorationOfStatesFlag(true);resolve(true)}catch(e){reject(e)}
},reject));
let current=null;
window.loadEffect=async name=>{
 await window.ready;
 if(current){ctx.stopAll();ctx.update(1);ctx.releaseEffect(current);current=null;}
 await new Promise((resolve,reject)=>{
  let e=ctx.loadEffect('/materials/Effects/'+name+'.efkefc',1.0,()=>{current=e;resolve()},(message,url)=>reject(Error(message+' '+url)));
 });
 if(!current||!current.nativeptr)throw Error('Effect failed to load '+name);
 return true;
};
window.capture=({span,count,step,opaque})=>{
 ctx.stopAll();ctx.update(1);
 ctx.setProjectionOrthographic(span,span,.1,2000);
 ctx.setCameraLookAt(0,16,36,0,0,0,0,1,0);
 const handle=ctx.play(current,0,0,0);
 if(handle&&typeof handle.setRandomSeed==='function')handle.setRandomSeed(1729);
 const results=[];
 for(let n=0;n<count;n++){
  ctx.update(n===0?1:step);
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  gl.viewport(0,0,canvas.width,canvas.height);
  gl.disable(gl.SCISSOR_TEST);gl.colorMask(true,true,true,true);gl.depthMask(true);
  gl.clearColor(0,0,0,opaque?1:0);gl.clearDepth(1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  ctx.draw();
  results.push(canvas.toDataURL('image/png').split(',')[1]);
 }
 return results;
};
</script>"""

def decode(items):
 return [Image.open(io.BytesIO(base64.b64decode(s))).convert('RGBA') for s in items]

def black_to_alpha(im):
 # Opaque black capture fallback. Recover additive emissive energy without
 # painting a black rectangle. This is not used for valid transparent renders.
 out=Image.new('RGBA',im.size);data=[]
 for r,g,b,a in im.getdata():
  v=max(r,g,b)
  if v<=3:data.append((0,0,0,0))
  else:data.append((min(255,round(r*255/v)),min(255,round(g*255/v)),min(255,round(b*255/v)),v))
 out.putdata(data)
 return out

def bbox_frames(frames):
 box=None;visible=0
 for frame in frames:
  alpha=frame.getchannel('A').point(lambda n:255 if n>16 else 0)
  r=alpha.getbbox()
  if r:
   # Ignore isolated pixel noise when choosing camera; keep it in the atlas.
   if alpha.histogram()[255]<16:continue
   visible+=1
   box=r if box is None else (min(box[0],r[0]),min(box[1],r[1]),max(box[2],r[2]),max(box[3],r[3]))
 return box,visible

def grab(page,span,count,step):
 f=decode(page.evaluate('args=>window.capture(args)',{'span':span,'count':count,'step':step,'opaque':False}))
 box,vis=bbox_frames(f)
 opaque=any(im.getchannel('A').getextrema()==(255,255) for im in f)
 if not box or opaque or vis<2:
  f=[black_to_alpha(im) for im in decode(page.evaluate('args=>window.capture(args)',{'span':span,'count':count,'step':step,'opaque':True}))]
  box,vis=bbox_frames(f)
  return f,box,vis,'black-matte'
 return f,box,vis,'transparent'

def normalized(frames,box):
 # Stable crop for the entire animation (never per-frame zoom or jitter).
 l,t,r,b=box
 side=max(24,int(max(r-l,b-t)*1.22))
 cx=(l+r)/2;cy=(t+b)/2
 crop=(round(cx-side/2),round(cy-side/2),round(cx-side/2)+side,round(cy-side/2)+side)
 return [im.crop(crop).resize((CELL,CELL),Image.Resampling.LANCZOS) for im in frames]

def build_one(page,name):
 page.evaluate('name=>window.loadEffect(name)',name)
 # Adaptive framing: smallest camera that contains the complete effect with
 # margin. Never accept a blank, clipped or static file as an artist animation.
 trials=[]
 for span in (8,16,32,64,128,256,512):
  f,box,vis,mode=grab(page,span,10,10)
  if not box or vis<3:continue
  l,t,r,b=box
  if l>=10 and t>=10 and r<=SIZE-10 and b<=SIZE-10 and max(r-l,b-t)>=24:
   trials.append((span,box,vis,mode));break
 if not trials:raise RuntimeError('No unclipped artist render for '+name)
 span=trials[0][0]
 f,box,vis,mode=grab(page,span,FRAMES,4)
 if not box or vis<3:raise RuntimeError('Blank artist render '+name)
 # The complete sequence may have larger peaks than the sparse camera probe.
 if min(box[0],box[1],SIZE-box[2],SIZE-box[3])<6:
  span*=2;f,box,vis,mode=grab(page,span,FRAMES,4)
 if not box or vis<3 or min(box[0],box[1],SIZE-box[2],SIZE-box[3])<3:
  raise RuntimeError('Effect clipped after framing '+name)
 frames=normalized(f,box)
 fingerprints={hashlib.sha256(im.tobytes()).hexdigest() for im in frames}
 if len(fingerprints)<5:raise RuntimeError('Insufficient animation frames '+name)
 atlas=Image.new('RGBA',(CELL*COLS,CELL*((FRAMES+COLS-1)//COLS)))
 for i,im in enumerate(frames):atlas.paste(im,((i%COLS)*CELL,(i//COLS)*CELL))
 path=OUT/(name+'.webp');atlas.save(path,format='WEBP',quality=92,method=4,exact=True)
 # Genuine source preview; clearly distinct from the battlefield screenshots.
 preview=Image.new('RGB',(CELL*6,CELL+24),(20,24,28))
 peaks=sorted(range(FRAMES),key=lambda i:sum(frames[i].getchannel('A').histogram()[32:]),reverse=True)
 peak=peaks[0];indices=sorted(set([0,5,10,15,20,peak]))
 for j,i in enumerate(indices):
  preview.paste(frames[i],(j*CELL,0),frames[i]);ImageDraw.Draw(preview).text((j*CELL+4,CELL+4),f'{name} #{i}',fill='white')
 preview.save(EVIDENCE/(name+'.png'))
 review=[Image.new('RGBA',(CELL,CELL),(20,24,28,255)) for _ in frames]
 for dst,im in zip(review,frames):dst.alpha_composite(im)
 review[0].save(EVIDENCE/(name+'.gif'),save_all=True,append_images=review[1:],duration=67,loop=0,optimize=True)
 row={'name':name,'cell':CELL,'columns':COLS,'frames':FRAMES,'cameraSpan':span,'visibleFrames':vis,'uniqueFrames':len(fingerprints),'mode':mode,'peakFrame':peak,'sha256':digest(path),'bytes':path.stat().st_size}
 print('EFFEKSEER_BAKED '+json.dumps(row),flush=True)
 return row

def main():
 if cached():print('Effekseer baked assets verified',flush=True);return
 from playwright.sync_api import sync_playwright
 OUT.mkdir(parents=True,exist_ok=True);EVIDENCE.mkdir(parents=True,exist_ok=True)
 with tempfile.TemporaryDirectory(prefix='dacky-effekseer-') as tmp:
  w=Path(tmp);archive=w/'runtime.zip'
  with urllib.request.urlopen(RUNTIME,timeout=120) as response:archive.write_bytes(response.read())
  if digest(archive)!=RUNTIME_SHA:raise RuntimeError('Effekseer runtime archive SHA256 mismatch')
  with zipfile.ZipFile(archive) as z:z.extractall(w/'release')
  runtime=w/'runtime';runtime.mkdir()
  wasm=next((w/'release').rglob('effekseer.wasm'),None)
  if not wasm:raise RuntimeError('Pinned release WASM not found')
  js=next((x for x in [wasm.with_name('effekseer.js'),wasm.with_name('effekseer.min.js')] if x.is_file()),None)
  if not js:raise RuntimeError('Pinned release JS not found')
  shutil.copyfile(wasm,runtime/'effekseer.wasm');shutil.copyfile(js,runtime/'effekseer.js')
  src=w/'materials';src.mkdir()
  subprocess.run(['git','init','-q',str(src)],check=True)
  subprocess.run(['git','-C',str(src),'fetch','--depth=1',SOURCE+'.git',COMMIT],check=True)
  subprocess.run(['git','-C',str(src),'checkout','--detach','FETCH_HEAD'],check=True)
  if subprocess.check_output(['git','-C',str(src),'rev-parse','HEAD'],text=True).strip()!=COMMIT:raise RuntimeError('Wrong source commit')
  readme=(src/'README.md').read_text()
  if 'All data are under CC0.' not in readme:raise RuntimeError('Source license receipt changed')
  (w/'index.html').write_text(HTML)
  server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(w)))
  threading.Thread(target=server.serve_forever,daemon=True).start()
  try:
   with sync_playwright() as pw:
    chrome=shutil.which('google-chrome') or shutil.which('chromium') or shutil.which('chromium-browser')
    if not chrome:raise RuntimeError('Chrome/Chromium executable unavailable for bake')
    browser=pw.chromium.launch(executable_path=chrome,headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    page=browser.new_page(viewport={'width':400,'height':400})
    page.set_default_timeout(90000)
    page.on('pageerror',lambda e:print('EFFEKSEER_PAGE_ERROR '+str(e),flush=True))
    page.goto(f'http://127.0.0.1:{server.server_port}/')
    page.evaluate('()=>window.ready')
    rows=[build_one(page,n) for n in NAMES]
    browser.close()
  finally:server.shutdown();server.server_close()
  if sum(r['bytes'] for r in rows)>16*1024*1024:raise RuntimeError('Baked animation budget exceeded 16 MiB')
  (OUT/'NOTICE.txt').write_text(f'Effekseer EffectMaterials - CC0 1.0\n{SOURCE}\nCommit: {COMMIT}\nAuthors: Effekseer and KTK_kumamoto\nSource license and credits:\n{readme}\nArtist source baked to WebP via Effekseer 1.80.8 at build time; no runtime WASM shipped.\n')
  manifest={'source':SOURCE,'sourceCommit':COMMIT,'license':'CC0-1.0','runtimeSha256':RUNTIME_SHA,'bakeVersion':BAKE_VERSION,'effects':rows}
  (OUT/'manifest.json').write_text(json.dumps(manifest,indent=2)+'\n')
  (EVIDENCE/'manifest.json').write_text(json.dumps(manifest,indent=2)+'\n')
  print('EFFEKSEER_BAKE_PASS '+json.dumps({'effects':len(rows),'bytes':sum(r['bytes'] for r in rows)}),flush=True)

if __name__=='__main__':main()
