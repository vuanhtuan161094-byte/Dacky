"""Extract only public presentation constants/asset references for original map.
Does not execute JS or access game API/player state."""
import pathlib,re,urllib.request,urllib.parse,json,hashlib
out=pathlib.Path('qa/map02-source');out.mkdir(parents=True,exist_ok=True)
origin='https://dackytruvuong.com'
modules=['/flash-ui.js','/mods/map-ng.js','/mods/map-npc.js','/mods/o-dia-do.js','/mods/tieu-do.js','/mods/tin-dia-diem.js','/mods/hanh-quan-tnl.js']
for path in modules:
    req=urllib.request.Request(origin+path,headers={'User-Agent':'Mozilla/5.0 (read-only map presentation audit)'})
    try:
        with urllib.request.urlopen(req,timeout=20) as r:
            if urllib.parse.urlparse(r.geturl()).netloc!='dackytruvuong.com':raise ValueError('external redirect')
            data=r.read(2_000_000)
        lines=data.decode('utf-8','replace').splitlines()
        # Collect bounded source presentation excerpts, excluding network commands and account data.
        pat=re.compile(r'(?i)(map-ng|tile|cellW|cellH|ô đất|Hồ nước|Rừng rậm|Mỏ Đồng|Mỏ Đá|Đất hoang|Tiên Sơn|mapSize|WORLD_SIZE|\.webp|\.png|isoX|isoY|ground|terrain|diamond|sprite|biome|snow)')
        no=re.compile(r'(?i)(fetch\(|websocket|socket\.send|token|password|authorization|accountId|playerId|api/|sendCommand)')
        matches=[{'line':i+1,'text':l[:300]} for i,l in enumerate(lines) if pat.search(l) and not no.search(l)]
        if path in ('/mods/map-ng.js','/flash-ui.js'):
            geo=re.compile(r'(?i)\b(?:TW|TH|ROW_STEP|MAP_SIZE|WORLD_SIZE|MAP_NG_V|tileWorldPx|RES_LAKE|RES_FLAT|const ten|const mua|function veO|function nap|chonCo|NG\.tam|NG\.san|const GOC)\b')
            spans= [(40,112),(128,188),(660,823)] if path=='/mods/map-ng.js' else []
            extra=[{'line':i+1,'text':l[:350]} for i,l in enumerate(lines) if (geo.search(l) or any(a<=i+1<=b for a,b in spans)) and not no.search(l)]
            print('MAP02_GEOMETRY_'+path.split('/')[-1]+'='+json.dumps(extra[:240],ensure_ascii=False),flush=True)
        report={'path':path,'sha256':hashlib.sha256(data).hexdigest(),'bytes':len(data),'matches':matches[:180]}
        (out/(path.split('/')[-1]+'.json')).write_text(json.dumps(report,ensure_ascii=False,indent=2))
        print('MAP02_SOURCE_'+path.split('/')[-1]+'='+json.dumps(report,ensure_ascii=False),flush=True)
    except Exception as e:print('MAP02_SOURCE_ERROR',path,str(e),flush=True)
