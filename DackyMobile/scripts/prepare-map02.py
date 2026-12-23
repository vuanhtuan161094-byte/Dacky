"""Slice public map atlas by its published metadata. No client execution or account data."""
from pathlib import Path
import hashlib,json,urllib.request,urllib.parse,io
from PIL import Image
ROOT=Path(__file__).resolve().parents[1]
ORIGIN="https://dackytruvuong.com"
BASE=ORIGIN+"/assets/map-ng/"
def get(url,limit=20_000_000):
    req=urllib.request.Request(url,headers={"User-Agent":"Mozilla/5.0 (Dacky MAP02 public art review)"})
    with urllib.request.urlopen(req,timeout=20) as r:
        if urllib.parse.urlparse(r.geturl()).netloc!="dackytruvuong.com":raise ValueError("external redirect")
        data=r.read(limit+1)
        if len(data)>limit:raise ValueError("asset too large")
        return data
meta=None
for url in [BASE+"map-ng.json",ORIGIN+"/map-ng.json"]:
    try:
        raw=get(url,2_000_000);m=json.loads(raw)
        if all(k in m["tam"] for k in ["ground","surface","forest"]):
            meta=m;meta_url=url;meta_sha=hashlib.sha256(raw).hexdigest();break
    except Exception as e:print("metadata candidate",url,str(e),flush=True)
if meta is None:raise SystemExit("MAP02: atlas metadata unavailable")
out=ROOT/"assets/map02";out.mkdir(parents=True,exist_ok=True)
tiles=[];manifest=[]
for season in range(4):
    for role,indices in [("ground",range(28)),("surface",range(8)),("forest",range(12))]:
        spec=meta["tam"][role];w,h,cols=(int(spec[k]) for k in ("tw","th","cols"))
        url=BASE+f"mua{season}/{role}.webp"
        raw=get(url);im=Image.open(io.BytesIO(raw)).convert("RGBA");sha=hashlib.sha256(raw).hexdigest()
        print("atlas",season,role,im.size,(w,h,cols),flush=True)
        for i in indices:
            x,y=(i%cols)*w,(i//cols)*h
            if x+w>im.width or y+h>im.height:raise ValueError(f"atlas bounds {role}/{i}")
            tile=im.crop((x,y,x+w,y+h))
            if not tile.getbbox():continue
            name=f"s{season}-{role}-{i}.webp"
            tile.save(out/name,"WEBP",lossless=True)
            tiles.append(dict(role=role,season=str(season),index=i,path="./assets/map02/"+name,width=w,height=h))
            manifest.append(dict(source=url,source_sha256=sha,path="assets/map02/"+name,crop=[x,y,w,h],rights="OWNER_ATTESTED"))
# Original client terrain objects, read-only public static assets.
for role in ("flat","forest","hill","mount","bog","lake","wonderland"):
    url=ORIGIN+"/flash/worldmap/"+role+".png"
    try:
        raw=get(url);im=Image.open(io.BytesIO(raw)).convert("RGBA")
        if not im.getbbox() or im.width<4 or im.height<4:raise ValueError("empty sprite")
        name="object-"+role+".webp";im.save(out/name,"WEBP",lossless=True)
        tiles.append(dict(role="object-"+role,season="all",index=0,path="./assets/map02/"+name,width=im.width,height=im.height))
        manifest.append(dict(source=url,source_sha256=hashlib.sha256(raw).hexdigest(),path="assets/map02/"+name,crop=[0,0,im.width,im.height],rights="OWNER_ATTESTED"))
    except Exception as e:raise RuntimeError("Missing required original map object: "+role) from e
# Normalize real city silhouettes; alpha crop and conservative contrast correction.
from PIL import ImageEnhance, ImageFilter
for name in ("map00401","map005","map008","map00901"):
    path=ROOT/"assets/mobile-source/assets/map-ng/thanh"/(name+".webp")
    raw=path.read_bytes();im=Image.open(io.BytesIO(raw)).convert("RGBA")
    box=im.getchannel("A").point(lambda v:255 if v>16 else 0).getbbox()
    if not box:raise ValueError("empty city asset "+name)
    im=im.crop(box);alpha=im.getchannel("A")
    rgb=ImageEnhance.Color(im.convert("RGB")).enhance(1.12)
    rgb=ImageEnhance.Contrast(rgb).enhance(1.07)
    rgb=rgb.filter(ImageFilter.UnsharpMask(radius=1,percent=45,threshold=3))
    im=rgb.convert("RGBA");im.putalpha(alpha)
    name_out="city-"+name+".webp";im.save(out/name_out,"WEBP",lossless=True)
    tiles.append(dict(role="city-"+name,season="all",index=0,path="./assets/map02/"+name_out,width=im.width,height=im.height))
    manifest.append(dict(source=str(path.relative_to(ROOT)),source_sha256=hashlib.sha256(raw).hexdigest(),path="assets/map02/"+name_out,crop=list(box),rights="OWNER_ATTESTED",processing="alpha crop, restrained color/contrast and sharpening"))
# Optional source shrine variants and representative infantry marching frames.
for variant in ("linh","dai","dao","dong"):
    role="elfland-"+variant;url=ORIGIN+"/flash/worldmap/"+role+".png"
    try:
        raw=get(url);im=Image.open(io.BytesIO(raw)).convert("RGBA")
        if not im.getbbox():continue
        name="object-"+role+".webp";im.save(out/name,"WEBP",lossless=True)
        tiles.append(dict(role="object-"+role,season="all",index=0,path="./assets/map02/"+name,width=im.width,height=im.height))
        manifest.append(dict(source=url,source_sha256=hashlib.sha256(raw).hexdigest(),path="assets/map02/"+name,crop=[0,0,im.width,im.height],rights="OWNER_ATTESTED"))
    except Exception as e:print("optional shrine",role,str(e),flush=True)
path=ROOT/"assets/visual/assets/battle-ng/quan/army00-run.png"
if path.exists():
    raw=path.read_bytes();im=Image.open(io.BytesIO(raw)).convert("RGBA")
    if im.width%8==0:
        w=im.width//8
        for i in range(8):
            frame=im.crop((i*w,0,(i+1)*w,im.height));name="march-army00-"+str(i)+".webp";frame.save(out/name,"WEBP",lossless=True)
            tiles.append(dict(role="march-army00",season="all",index=i,path="./assets/map02/"+name,width=w,height=im.height))
            manifest.append(dict(source=str(path.relative_to(ROOT)),source_sha256=hashlib.sha256(raw).hexdigest(),path="assets/map02/"+name,crop=[i*w,0,w,im.height],rights="OWNER_ATTESTED"))
# Source-raster state assets. Keep the source terrain and original city/shrine master intact.
# Runtime variants are deterministic and local; no network fetch beyond the existing source atlas.
from PIL import ImageDraw
import random
def state_tile(role, im, sources):
    name="state-"+role+".webp"
    im.save(out/name,"WEBP",lossless=True)
    tiles.append(dict(role="state-"+role,season="all",index=0,path="./assets/map02/"+name,width=im.width,height=im.height))
    manifest.append(dict(path="assets/map02/"+name,source="source-raster composition: "+", ".join(str(p.relative_to(ROOT)) for p in sources),source_sha256=hashlib.sha256(b"".join(p.read_bytes() for p in sources)).hexdigest(),rights="OWNER_ATTESTED",processing="MAP11 state raster composition; alpha preserved"))
S=(360,216)
def alpha_crop(path):
    im=Image.open(path).convert("RGBA")
    box=im.getchannel("A").point(lambda a:255 if a>20 else 0).getbbox()
    return im.crop(box) if box else im
def fit(im,size,upscale=False):
    if upscale:
        scale=min(size[0]/im.width,size[1]/im.height)
        return im.resize((max(1,round(im.width*scale)),max(1,round(im.height*scale))),Image.Resampling.LANCZOS)
    im=im.copy()
    im.thumbnail(size,Image.Resampling.LANCZOS)
    return im
# An understated cloth pennant is a state sign, not terrain artwork.
def flag():
    im=Image.new("RGBA",S);d=ImageDraw.Draw(im)
    d.line((219,158,219,59),fill=(74,52,34,255),width=7)
    d.line((217,158,217,59),fill=(174,139,87,255),width=2)
    d.polygon([(222,61),(268,70),(258,83),(267,98),(222,89)],fill=(41,91,77,255),outline=(213,187,120,255),width=2)
    d.line((225,65,260,72),fill=(114,158,131,210),width=2)
    return im
owned=flag()
state_tile("owned",owned,[])
# Use the existing authored troop raster rather than a newly drawn cartoon tent.
troop=out/"march-army00-0.webp"
garrison=Image.new("RGBA",S)
if troop.exists():
    unit=fit(alpha_crop(troop),(120,126),upscale=True)
    shadow=Image.new("RGBA",S);ImageDraw.Draw(shadow).ellipse((116,150,218,175),fill=(31,40,26,100))
    garrison.alpha_composite(shadow.filter(ImageFilter.GaussianBlur(6)))
    garrison.alpha_composite(unit,(165-unit.width//2,163-unit.height))
garrison.alpha_composite(owned)
state_tile("garrison",garrison,[troop] if troop.exists() else [])
state_tile("occupying",garrison,[troop] if troop.exists() else [])
# Use authored source battle wreckage, not a generic dark terrain replacement.
# The source forest atlas contains broken stakes / debris at index 11.
ruins=out/"s0-forest-11.webp"
recovery=Image.new("RGBA",S)
if ruins.exists():
    debris=fit(alpha_crop(ruins),(220,112),upscale=True)
    recovery.alpha_composite(debris,((S[0]-debris.width)//2,S[1]-debris.height-28))
# A restrained translucent plume indicates temporary recovery, without hiding the original terrain.
smoke=Image.new("RGBA",S);sd=ImageDraw.Draw(smoke);rng=random.Random(513)
for i in range(18):
    h=rng.uniform(0,1);x=178+19*h+rng.uniform(-7,7);y=128-35*h;rad=4+7*h
    sd.ellipse((x-rad,y-rad*.65,x+rad,y+rad*.65),fill=(160,153,134,int(18*(1-h)+6)))
recovery.alpha_composite(smoke.filter(ImageFilter.GaussianBlur(5)))
state_tile("recovery",recovery,[ruins] if ruins.exists() else [])

for season in range(4):
    assert sum(t["role"]=="ground" and t["season"]==str(season) for t in tiles)>=4
(out/"manifest.json").write_text(json.dumps(dict(assets=manifest,metadata=meta_url,metadata_sha256=meta_sha),indent=2))
module=ROOT/"src/map02-renderer.js"
s=module.read_text()
import re
s,n=re.subn(r"export const MAP02_TILES = .*?;",lambda _: "export const MAP02_TILES = "+json.dumps(tiles,separators=(",",":"))+";",s,count=1)
assert n==1
module.write_text(s)
print("MAP02 atlas slices",len(tiles),flush=True)
