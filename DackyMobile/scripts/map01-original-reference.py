"""Read-only MAP01R: inspect existing redacted client screenshots and public UI source.
No login, game commands, private APIs, or runtime mutation."""
import base64, hashlib, io, json, re, urllib.request, urllib.parse, pathlib, concurrent.futures
from html.parser import HTMLParser
from PIL import Image
ROOT=pathlib.Path(__file__).resolve().parents[1]
SRC=ROOT/'research/live-client'
OUT=ROOT/'qa/map01-reference'
OUT.mkdir(parents=True,exist_ok=True)
files=['v3/world-search-tien-son-v3.png','v3/world-search-hero-v3.png','v3/npc-boss-panel-v3.png','v3/npc-sortie-v3.png','v2/outside-city-v2.png','main-menu-city.png','army-scout.png','v3/army-menu.png']
for rel in files:
    src=SRC/'evidence'/rel
    if not src.is_file(): continue
    im=Image.open(src).convert('RGB'); im.thumbnail((1280,900))
    dest=OUT/(src.stem+'.jpg');im.save(dest,quality=82)
    b=io.BytesIO(); im.thumbnail((850,620)); im.save(b,'JPEG',quality=65)
    print('MAP01_REF_'+src.stem+'='+base64.b64encode(b.getvalue()).decode(),flush=True)
origin='https://dackytruvuong.com'
class Scripts(HTMLParser):
    def __init__(self):super().__init__();self.paths=[]
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if tag=='script' and a.get('src'):
            u=urllib.parse.urlparse(urllib.parse.urljoin(origin+'/play',a['src']))
            if u.scheme=='https' and u.netloc=='dackytruvuong.com' and u.path.endswith('.js'):self.paths.append(u.path)
def get(p):
    req=urllib.request.Request(origin+p,headers={'User-Agent':'Mozilla/5.0 (public UI reference audit)'})
    with urllib.request.urlopen(req,timeout=15) as r:
        if urllib.parse.urlparse(r.geturl()).netloc!='dackytruvuong.com':raise ValueError('external redirect')
        return r.read(8_000_000)
report={'origin':origin,'mode':'PUBLIC_UI_READ_ONLY','publicSourceAvailable':False,'modules':[],'errors':[]}
try:
    html=get('/play'); parser=Scripts();parser.feed(html.decode('utf-8','replace'))
    report['publicSourceAvailable']=True
    report['scriptPaths']=sorted(set(parser.paths))
    targets={'/mods/dak.js','/mods/tien-son.js','/mods/quan-tinh.js','/mods/tro-giup.js','/mods/subcity.js','/mods/quests.js','/mods/ngoai-thanh.js'}
    # Fetch only paths actually referenced by the page; include core scripts,
    # excluding unrelated private-account, mail, and chat UI modules.
    paths=[p for p in sorted(set(parser.paths)) if p in targets or (not p.startswith('/mods/') and not re.search(r'chat|mail|account|login|analytics|rank|vendor|jquery|pixi',p,re.I)) or re.search(r'(?:world|map|dia-do|tim-kiem|quan-co|march|ngoai-thanh)',p,re.I)]
    terms=['Địa đồ','Đất hoang','Hồ nước','Rừng rậm','Mỏ Đá','Mỏ Đồng','Thần tướng du hành','Tỷ Thí Tướng','Tiên Sơn','Xuất chinh','Quân Cơ','Tọa độ','mapTile','tileWidth','tileHeight','map-ng','mapWidth','mapHeight','worldMap','worldMapSize','mapSize','PosX','PosY']
    def inspect(p):
        try:
            b=get(p);t=b.decode('utf-8','replace');row={'path':p,'bytes':len(b),'sha256':hashlib.sha256(b).hexdigest(),'matches':{}}
            for term in terms:
                matches=list(re.finditer(re.escape(term),t,re.I))
                if matches:
                    row['matches'][term]={'count':len(matches),'lineNumbers':[t.count('\n',0,m.start())+1 for m in matches[:6]]}
            # Extract only resource paths already referenced in publicly served code, not commands or URLs.
            row['mapAssets']=sorted(set(re.findall(r"(?i)(?:assets/)?map-ng/[a-z0-9_./-]+\.(?:png|webp|jpg|json)",t)))[:180]
            # Bounded presentation constants only, no API endpoints or raw client code.
            row['geometryConstants']=[{'name':m.group(1),'value':m.group(2)} for m in re.finditer(r'\b(tileWidth|tileHeight|TILE_W|TILE_H|mapWidth|mapHeight|MAP_SIZE|WORLD_SIZE|MAP_W|MAP_H)\s*[:=]\s*(\d+)',t,re.I)][:50]
            return row
        except Exception as e:return {'path':p,'error':str(e)}
    with concurrent.futures.ThreadPoolExecutor(max_workers=4) as ex:report['modules']=list(ex.map(inspect,paths))
except Exception as e: report['errors'].append(str(e))
(OUT/'public-map-source.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
print('MAP01_PUBLIC_SOURCE='+json.dumps(report,ensure_ascii=False),flush=True)
