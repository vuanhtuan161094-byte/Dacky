"""Source-based terrain compositing for the new city scene.
Preserve the R6 originals, camera grid and source assets; no external downloads.
Only the generated output in dist is changed. Ground planes are reprojected into
the city stage; source scenery, mountain silhouette and central avenue survive.
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance
import hashlib, json, sys
root=Path(__file__).resolve().parents[1]
out=Path(sys.argv[1])
out.mkdir(parents=True,exist_ok=True)
masters=root/'art-masters/city-ai-r6'
manifest=json.loads((masters/'manifest.json').read_text(encoding='utf-8'))
W,H=1440,760
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def load(p):return Image.open(p).convert('RGB')
def plane(p,box):
    # Rectify the shallow perspective ground crop to the established city plane.
    return load(p).crop(box).resize((W,H),Image.Resampling.LANCZOS)
grass=root/'assets/r3/hog-open-field.webp'
field=root/'assets/battle-screen-r2/field.webp'
paving=root/'assets/battle-screen-r2/immortal.webp'
meadow=plane(grass,(0,150,1176,550))
meadow=Image.blend(ImageEnhance.Color(meadow).enhance(1.10),Image.new('RGB',(W,H),(137,154,67)),.12)
trail=plane(field,(165,236,1115,508))
stone=plane(paving,(70,235,1210,519))
stone=ImageEnhance.Brightness(Image.blend(stone,Image.new('RGB',(W,H),(177,153,112)),.24)).enhance(1.04)
receipt={'schema':'dacky.city-scene-reset/1','sources':{str(p.relative_to(root)):sha(p) for p in (grass,field,paving)},'assets':[]}
for name in ('outer-city-ground','inner-city-ground','inner-city-2-ground'):
    master=masters/(name+'.webp')
    lock=next(a for a in manifest['assets'] if a['id']==name)
    assert sha(master)==lock['sha256'],name
    base=load(master)
    assert base.size==(W,H),name
    mask=Image.new('L',(W,H))
    d=ImageDraw.Draw(mask)
    if name=='outer-city-ground':
        d.polygon([(92,126),(1329,125),(1365,238),(1393,247),(1394,570),(1341,586),(1340,698),(104,698),(102,590),(39,577),(43,237),(96,234)],fill=255)
        land=meadow.copy()
        tm=Image.new('L',(W,H));t=ImageDraw.Draw(tm)
        for points in [[(70,239),(348,238),(615,243),(918,238),(1360,239)],[(65,473),(330,471),(710,476),(990,470),(1370,474)],[(720,135),(719,236),(720,349),(719,474),(722,590),(720,696)]]:
            t.line(points,fill=160,width=17,joint='curve')
        land.paste(trail,(0,0),tm.filter(ImageFilter.GaussianBlur(8)))
    else:
        if name=='inner-city-ground':
            d.polygon([(119,116),(609,116),(619,249),(630,550),(613,680),(120,681),(75,543),(65,272),(107,237)],fill=255)
            d.polygon([(822,116),(1312,116),(1330,248),(1374,267),(1364,542),(1319,680),(814,679),(809,548),(813,248)],fill=255)
        else:
            d.polygon([(151,96),(1302,96),(1345,241),(1380,410),(1400,690),(42,703),(42,424),(98,235)],fill=255)
        land=stone.copy()
    base.paste(land,(0,0),mask.filter(ImageFilter.GaussianBlur(7)))
    target=out/(name+'.webp')
    base.save(target,'WEBP',lossless=True,method=4)
    assert Image.open(target).size==(W,H)
    receipt['assets'].append({'id':name,'masterSha256':lock['sha256'],'sha256':sha(target),'width':W,'height':H,'bytes':target.stat().st_size})
(out/'manifest.json').write_text(json.dumps(receipt,indent=2)+'\n',encoding='utf-8')
print('CITY ART RESET: three source-composed full-size terrain layers; original R6 masters untouched.')
