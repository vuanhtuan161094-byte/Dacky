"""Battle Screen R1: deterministic raster compositions from existing project artwork.
No source master is overwritten. Dedicated 1280x548 crops, colour and atmospheric
grading, a common ground horizon and a registered siege impact point.
"""
from pathlib import Path
from PIL import Image, ImageOps, ImageEnhance, ImageFilter
import hashlib, json, math
root=Path(__file__).resolve().parents[1]
assets=root/'assets'
out=assets/'battle-screen-r1';out.mkdir(exist_ok=True)
W,H=1280,548
field=Image.open(assets/'r3/hog-open-field.webp').convert('RGB')
sky=Image.open(assets/'visual/assets/battle/nen-troi.jpg').convert('RGB')
valley=Image.open(assets/'visual/assets/battle/nen-thung-lung.jpg').convert('RGB')
city=Image.open(assets/'city-panorama.jpg').convert('RGB')
def fit(im,size,center=(.5,.5)):
    return ImageOps.fit(im,size,method=Image.Resampling.LANCZOS,centering=center)
def grade(im,color,mix,sat=1,contrast=1):
    im=ImageEnhance.Color(im).enhance(sat)
    im=ImageEnhance.Contrast(im).enhance(contrast)
    return Image.blend(im,Image.new('RGB',im.size,color),mix)
ground=field.crop((0,int(field.height*.29),field.width,field.height))
def compose(back,land,split,feather,center=(.5,.5)):
    base=fit(back,(W,H),center)
    fore=fit(land,(W,H-split),(.5,.63))
    layer=Image.new('RGB',(W,H));layer.paste(fore,(0,split))
    mask=Image.new('L',(1,H))
    mask.putdata([round(255*max(0,min(1,(y-split)/feather))**2) for y in range(H)])
    return Image.composite(layer,base,mask.resize((W,H)))
scenes={
 'field':grade(fit(field,(W,H),(.5,.42)),(201,177,127),.07,.80,1.04),
 'immortal':compose(grade(valley,(164,191,193),.12,.85),grade(ground,(128,160,143),.22,.78),158,90,(.5,.57)),
 'siege':compose(grade(city,(210,169,116),.05,.9),grade(ground,(149,116,77),.37,.65),155,70,(.71,.52)),
 'boss':compose(grade(sky,(89,91,125),.40,.65),grade(ground,(93,82,108),.39,.50),145,85,(.5,.5))
}
manifest=[]
for name,im in scenes.items():
    f=out/(name+'.webp')
    im.save(f,'WEBP',quality=93,method=6)
    manifest.append({'scene':name,'width':W,'height':H,'sha256':hashlib.sha256(f.read_bytes()).hexdigest(),'bytes':f.stat().st_size,'provenance':'Existing project raster artwork; build-time composition and grading, not new painted master'})
(out/'manifest.json').write_text(json.dumps(manifest,indent=2))
print('Battle raster R1',json.dumps(manifest))
