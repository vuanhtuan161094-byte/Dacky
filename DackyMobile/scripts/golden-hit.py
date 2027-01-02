"""Measure rendered coverage. Never resample, crop or overwrite source passes."""
import json,re,sys
from pathlib import Path
from PIL import Image
root=Path(sys.argv[1])
receipt=json.loads((root/'golden.json').read_text())
for key,module in receipt['modules'].items():
    with Image.open(root/(key+'.png')) as im:
        assert list(im.size)==module['size']
        alpha=im.getchannel('A')
        # Reject dithered contact receiver. Preserve disconnected wings and open courtyards.
        w,h=alpha.size
        mask=alpha.point(lambda a:255 if a>=218 else 0)
        l,t,r,b=mask.getbbox()
        assert l>0 and r<w and t>0 and b<h, (key,l,t,r,b)
        runs=[]
        best=None
        step=4
        for y in range(t,b,step):
            raw=mask.crop((0,y,w,y+1)).tobytes()
            for m in re.finditer(b'\xff{6,}',raw[:w]):
                a,z=m.span()
                runs.append(f'M{a} {y}h{z-a}v{step}H{a}Z')
                weight=(z-a)-abs((b+t)/2-y)*1.6
                if not best or weight>best[0]:best=(weight,(a+z)//2,y+2)
        module.update(path=''.join(runs),hit=best[1:],bounds=[l,t,r,b])
print(json.dumps(receipt))
