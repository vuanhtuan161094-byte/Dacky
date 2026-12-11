#!/usr/bin/env python3
"""Compile only the seven licensed SAKUGA animations into the product.
Do not redistribute original art separately. Verify every pinned Git blob.
"""
import hashlib,io,json,sys,time,urllib.request
from pathlib import Path
from PIL import Image
manifest=json.loads((Path(__file__).parent/'sakuga-vfx-source.json').read_text())
out=Path(sys.argv[1]);out.mkdir(parents=True,exist_ok=True)
base='https://raw.githubusercontent.com/'+manifest['repository']+'/'+manifest['revision']+'/'
def git_sha(b):return hashlib.sha1(b'blob '+str(len(b)).encode()+b'\0'+b).hexdigest()
def fetch(path,sha,size=None):
 last=None
 for attempt in range(3):
  try:
   req=urllib.request.Request(base+path,headers={'User-Agent':'Dacky-pinned-SAKUGA/1.0'})
   with urllib.request.urlopen(req,timeout=60) as res:data=res.read(12*1024*1024+1)
   if len(data)>12*1024*1024 or (size is not None and len(data)!=size) or git_sha(data)!=sha:raise ValueError('Pinned source mismatch '+path)
   return data
  except (OSError,ValueError) as e:
   last=e
   if attempt<2:time.sleep(attempt+1)
 raise RuntimeError('Pinned source unavailable '+path) from last
(out/'LICENSE.md').write_bytes(fetch('LICENSE.md',manifest['licenseSha']))
receipt={'revision':manifest['revision'],'credit':manifest['credit'],'licenseSha':manifest['licenseSha'],'effects':[]}
for r in manifest['effects']:
 name=r['id'];path=r['sourcePath'];meta=json.loads(fetch(path[:-4]+'.flipbook.json',r['metaSha']))
 for k in ('grid','cell','frames','fps','pivot','anchor'):
  if meta[k]!=r[k]:raise ValueError('Metadata mismatch '+name+' '+k)
 if meta['alpha']!='straight' or meta['blend']!='alpha' or meta['contact_frame']!=r['contact'] or meta['bottom_inset']!=r['bottomInset']:raise ValueError('Alpha/pivot mismatch '+name)
 src=Image.open(io.BytesIO(fetch(path,r['sha'],r['bytes'])))
 cols,rs=r['grid'];cw,ch=r['cell'];ow,oh=r['outputCell']
 if src.format!='PNG' or src.size!=(cols*cw,rs*ch) or 'A' not in src.getbands():raise ValueError('Invalid source atlas '+name)
 src=src.convert('RGBA');atlas=Image.new('RGBA',(cols*ow,rs*oh));visible=0;distinct=set()
 for i in range(r['frames']):
  x=i%cols;y=i//cols;cell=src.crop((x*cw,y*ch,(x+1)*cw,(y+1)*ch))
  if cell.getchannel('A').getbbox():
   visible+=1;distinct.add(hashlib.sha256(cell.tobytes()).hexdigest())
  if (ow,oh)!=(cw,ch):cell=cell.resize((ow,oh),Image.Resampling.LANCZOS)
  atlas.paste(cell,(x*ow,y*oh))
 if visible<3 or len(distinct)<3 or atlas.getchannel('A').getextrema()[0]!=0:raise ValueError('Invalid alpha/animation '+name)
 target=out/(name+'.webp');atlas.save(target,format='WEBP',lossless=True,method=3)
 check=Image.open(target).convert('RGBA')
 if check.size!=atlas.size or check.getchannel('A').tobytes()!=atlas.getchannel('A').tobytes():raise ValueError('Encoded alpha/size mismatch '+name)
 row={'id':name,'sourceSha':r['sha'],'metaSha':r['metaSha'],'frames':r['frames'],'visibleFrames':visible,'distinctVisibleFrames':len(distinct),'grid':r['grid'],'cell':r['outputCell'],'bytes':target.stat().st_size,'sha256':hashlib.sha256(target.read_bytes()).hexdigest()}
 receipt['effects'].append(row);print('SAKUGA_ATLAS '+json.dumps(row),flush=True)
(out/'build-receipt.json').write_text(json.dumps(receipt,indent=2))
evidence=Path('qa/premium-vfx-evidence');evidence.mkdir(parents=True,exist_ok=True)
(evidence/'sakuga-build-receipt.json').write_text(json.dumps(receipt,indent=2))
print('SAKUGA_READY '+str(len(receipt['effects'])),flush=True)
