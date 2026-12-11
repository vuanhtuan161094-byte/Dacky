#!/usr/bin/env python3
"""Validate direct CC0 atlases; resize only the original oversized impact sheet."""
import hashlib,json
from pathlib import Path
from PIL import Image
root=Path(__file__).resolve().parents[1]
out=root/'assets/reuse/direct-vfx'
manifest=json.loads((out/'manifest.json').read_text())
def git_sha(p):
 b=p.read_bytes()
 return hashlib.sha1(b'blob '+str(len(b)).encode()+b'\0'+b).hexdigest()
evidence=root/'qa/direct-vfx-evidence'
evidence.mkdir(parents=True,exist_ok=True)
for row in manifest['effects']:
 name=row['id'];p=out/(name+'.png')
 source=root/row['master'] if row.get('master') else p
 if git_sha(source)!=row['sha']:raise RuntimeError('Source blob SHA mismatch '+name)
 with Image.open(source) as im:
  cw,ch=row['cell'];cols,rows=row['columns'],row['rows']
  if row.get('master'):
   sw,sh=row['sourceCell']
   if im.size!=(sw*cols,sh*rows):raise RuntimeError('Wrong master size '+name)
   atlas=Image.new('RGBA',(cw*cols,ch*rows))
   im=im.convert('RGBA')
   for i in range(row['frames']):
    x,y=i%cols,i//cols
    frame=im.crop((x*sw,y*sh,(x+1)*sw,(y+1)*sh)).resize((cw,ch),Image.Resampling.LANCZOS)
    atlas.paste(frame,(x*cw,y*ch))
   atlas.save(p,optimize=True)
 with Image.open(p) as im:
  if im.size!=(cw*cols,ch*rows) or 'A' not in im.getbands():raise RuntimeError('Invalid alpha/grid '+name)
  if im.getchannel('A').getextrema()[0]!=0:raise RuntimeError('Missing transparent background '+name)
  seen=set();preview=[]
  for i in row.get('indices',range(row['frames'])):
   x,y=i%cols,i//cols
   frame=im.crop((x*cw,y*ch,(x+1)*cw,(y+1)*ch))
   seen.add(hashlib.sha256(frame.tobytes()).hexdigest())
   # Real source pixels on a neutral matte; this is an asset preview, not gameplay.
   matte=Image.new('RGBA',frame.size,(24,28,33,255));matte.alpha_composite(frame.convert('RGBA'))
   preview.append(matte.convert('RGB'))
  if len(seen)<min(3,row['frames']):raise RuntimeError('Static animation '+name)
  preview[0].save(evidence/(name+'.gif'),save_all=True,append_images=preview[1:],duration=max(55,round(850/len(preview))),loop=0,optimize=True)
 print('DIRECT_VFX',name,im.size,row['frames'],flush=True)
print('DIRECT_VFX_READY',len(manifest['effects']),flush=True)
