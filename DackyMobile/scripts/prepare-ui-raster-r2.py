#!/usr/bin/env python3
"""TRM03/04: extract validated raster master cells at build time. Never draw vector art."""
from pathlib import Path
from PIL import Image
import hashlib,json,sys
root=Path(__file__).resolve().parent.parent
dest=Path(sys.argv[1]);manifest=json.loads((root/'assets/ui-raster-r2/manifest.json').read_text())
receipt={'schema':manifest['schema'],'assets':[]}
for row in manifest['masters']:
 p=root/row['path']
 if hashlib.sha256(p.read_bytes()).hexdigest()!=row['sha256']:raise ValueError('Master SHA mismatch '+str(p))
 im=Image.open(p).convert('RGBA');g=row['grid'];c=row['cell']
 if g not in (4,5,6) or im.size!=(g*c,g*c):raise ValueError('Bad atlas dimensions '+str(p))
 seen=set()
 for a in row['cells']:
  x,y=a['column']-1,a['row']-1
  if (x,y) in seen or not (0<=x<g and 0<=y<g):raise ValueError('Bad atlas cell')
  seen.add((x,y));rel=a['path']
  if not rel.startswith('assets/ui-raster-r2/') or '..' in rel.split('/'):raise ValueError('Unsafe asset path')
  tile=im.crop((x*c,y*c,(x+1)*c,(y+1)*c));alpha=tile.getchannel('A')
  if alpha.getextrema()[0]!=0 or alpha.getextrema()[1]<180:raise ValueError('Invalid alpha '+rel)
  target=dest/rel;target.parent.mkdir(parents=True,exist_ok=True)
  tile.save(target,'WEBP',lossless=True,method=3)
  actual=Image.open(target).convert('RGBA')
  if actual.size!=(c,c) or actual.getchannel('A').tobytes()!=alpha.tobytes():raise ValueError('Decoded cell mismatch '+rel)
  data=target.read_bytes();receipt['assets'].append({'path':'./'+rel,'size':len(data),'sha256':hashlib.sha256(data).hexdigest(),'id':a['id'],'master':row['path'],'row':y+1,'column':x+1})
out=dest/'assets/ui-raster-r2/build-receipt.json';out.parent.mkdir(parents=True,exist_ok=True);out.write_text(json.dumps(receipt,indent=2))
print('TRM_RASTER_CELLS '+json.dumps({'count':len(receipt['assets']),'bytes':sum(r['size'] for r in receipt['assets'])}))
