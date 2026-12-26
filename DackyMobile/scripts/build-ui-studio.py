#!/usr/bin/env python3
import base64,gzip,hashlib,json,os,re
from pathlib import Path
root=Path(__file__).resolve().parents[1]
studio=root/"tools/ui-studio/hybrid-native"
dist=root/"dist"
native=(dist/"offline.html").read_bytes()
assert b'id="dacky-master-art-style"' in native
fixture=json.loads((root/"qa/release-source/r5-max.json").read_text())
assert fixture["state"]["version"]==4 and fixture["case"]=="max" and len(fixture["audit"]["heroes"])==6
def uri(p):
    mime={".ttf":"font/ttf",".webp":"image/webp",".png":"image/png",".svg":"image/svg+xml",".jpg":"image/jpeg"}[p.suffix.lower()]
    return "data:"+mime+";base64,"+base64.b64encode(p.read_bytes()).decode()
assets=[{"path":str(p.relative_to(root)).replace(os.sep,"/"),"uri":uri(p)} for p in sorted((root/"assets/master-art-kit").rglob("*")) if p.suffix.lower() in (".png",".webp",".svg",".jpg")]
fonts='@font-face{font-family:Viaoda;src:url("'+uri(root/"assets/fonts/ViaodaLibre-Regular.ttf")+'")}@font-face{font-family:BeVietnam;src:url("'+uri(root/"assets/fonts/BeVietnamPro-SemiBold.ttf")+'");font-weight:400 700}'
up=(studio/"upstream/professional.css").read_text()
up=re.sub(r"@font-face\s*\{[^}]*\}","",up)
up=re.sub(r"url\([^)]*\)","none",up)
src=(studio/"upstream/professional.js").read_text()
names=re.search(r"const names=(\[[^\n]+\]);",src).group(1)
tone=src[src.index("function tone(k)"):src.index("\nlet opener;")]
script=(studio/"studio.js").read_text().replace("/*__NAMES__*/",names).replace("/*__TONE__*/",tone)
packed=gzip.compress(native,compresslevel=1,mtime=0)
data={"head":os.getenv("GITHUB_SHA","local"),"nativeSha256":hashlib.sha256(native).hexdigest(),"fixture":fixture,"assets":assets,"nativeChunks":[base64.b64encode(packed[i:i+196608]).decode() for i in range(0,len(packed),196608)]}
html=(studio/"index.html").read_text().replace("/*__CSS__*/",fonts+up+(studio/"studio.css").read_text()).replace("/*__JS__*/",script).replace("/*__DATA__*/",json.dumps(data,ensure_ascii=False,separators=(",",":")).replace("<","\\u003c"))
out=dist/"Dacky-UI-Studio.html"
out.write_text(html,encoding="utf-8")
print("Studio packaged",out.stat().st_size,"native",data["nativeSha256"],"assets",len(assets))
