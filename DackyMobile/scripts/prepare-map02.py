"""Acquire public map terrain referenced by the source client, without executing JS.
Run only for the MAP02 review build. Owner-attested artwork permission; no login/API.
"""
from pathlib import Path
import hashlib, json, re, urllib.request, urllib.parse, io
from PIL import Image
ROOT=Path(__file__).resolve().parents[1]
ORIGIN="https://dackytruvuong.com"
def get(url, limit):
    req=urllib.request.Request(url,headers={"User-Agent":"Mozilla/5.0 (Dacky MAP02 public art review)"})
    with urllib.request.urlopen(req,timeout=15) as res:
        if urllib.parse.urlparse(res.geturl()).netloc!="dackytruvuong.com":raise ValueError("external redirect")
        data=res.read(limit+1)
        if len(data)>limit:raise ValueError("asset too large")
        return data
source=get(ORIGIN+"/mods/map-ng.js",2_000_000).decode("utf-8","replace")
# Only explicit static image references and literal directory+filename combinations.
ext=r"(?:webp|png|jpg|jpeg)"
paths=set(re.findall(r"(?:/)?assets/map-ng/[A-Za-z0-9_./-]+\."+ext,source,re.I))
dirs=set(re.findall(r"(?:/)?assets/map-ng/[A-Za-z0-9_./-]*/",source,re.I))
names=set(re.findall(r"['\"]([A-Za-z0-9_-]+\."+ext+r")['\"]",source,re.I))
for d in sorted(dirs):
    if re.search(r"thanh|city|npc|icon|hero|troop",d,re.I):continue
    for name in sorted(names):
        if len(paths)>=100:break
        paths.add(d+name)
# Ground must have a translucent diamond footprint. Reject opaque backgrounds,
# sprites with tall silhouettes, and tiny UI icons; don't pretend these are tiles.
def ground_score(im):
    w,h=im.size
    if w<48 or h<20 or not 1.55<=w/h<=2.8:return 0
    a=im.convert("RGBA").getchannel("A")
    samples=[a.getpixel((round((w-1)*x),round((h-1)*y))) for x,y in [(0.05,0.05),(.95,.05),(.05,.95),(.95,.95),(.5,.5),(.25,.5),(.75,.5)]]
    if max(samples[:4])>40 or min(samples[4:])<180:return 0
    return 1
out=ROOT/"assets/map02";out.mkdir(parents=True,exist_ok=True)
tiles=[];manifest=[]
for path in sorted(paths)[:100]:
    if re.search(r"/(?:thanh|city|npc|icon|hero|troop)/",path,re.I):continue
    url=ORIGIN+"/"+path.lstrip("/")
    try:
        raw=get(url,2_000_000)
        im=Image.open(io.BytesIO(raw));im.load()
        if not ground_score(im):continue
        sha=hashlib.sha256(raw).hexdigest();name="tile-"+sha[:12]+".webp"
        if any(t["path"].endswith(name) for t in tiles):continue
        im.convert("RGBA").save(out/name,"WEBP",lossless=True)
        season=next((s for s in ["spring","summer","autumn","winter","xuan","ha","thu","dong","snow"] if re.search(r"(?:^|[/_-])"+s+r"(?:[/_.-]|$)",path,re.I)),"default")
        tiles.append({"role":"ground","path":"./assets/map02/"+name,"season":season})
        manifest.append({"source":url,"sha256":sha,"path":"assets/map02/"+name,"size":list(im.size),"rights":"OWNER_ATTESTED"})
    except Exception as e:print("skip",url,type(e).__name__,flush=True)
    if len(tiles)>=24:break
(out/"manifest.json").write_text(json.dumps({"assets":manifest,"source_module":ORIGIN+"/mods/map-ng.js","source_sha256":hashlib.sha256(source.encode()).hexdigest()},indent=2),encoding="utf-8")
print("MAP02 candidates",len(paths),"verified diamond assets",len(tiles),flush=True)
if not tiles:raise SystemExit("MAP02: no verified diamond source tile; do not promote old background as new map")
module=ROOT/"src/map02-renderer.js"
s=module.read_text(encoding="utf-8")
s=re.sub(r"export const MAP02_TILES = .*?;",lambda _: "export const MAP02_TILES = "+json.dumps(tiles,separators=(",",":"))+";",s,count=1)
module.write_text(s,encoding="utf-8")
