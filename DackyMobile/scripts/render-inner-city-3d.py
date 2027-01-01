"""Trieu Ca • stone court and lotus quarter, matching the river pilot.
blender -b -t 4 --python-exit-code 1 -P scripts/render-inner-city-3d.py -- OUT [--proof]
"""
from pathlib import Path
here=Path(__file__).resolve()
lib=here.with_name("render-outer-city-3d.py")
# Import the pinned scene vocabulary before its per-site render loop.
source=lib.read_text(encoding="utf8")
helpers,marker,_=source.partition('# Render once per projection.')
assert marker
exec(compile(helpers,str(lib),'exec'))
ui=(here.parents[1]/'src/ui.js').read_text(encoding='utf8')
proof='--proof' in sys.argv
scene.cycles.samples=2 if proof else 12
scene.render.resolution_percentage=42 if proof else 100
scene.cycles.max_bounces=2
scene.view_settings.exposure=.46
bpy.data.lights['Warm late morning sun'].angle=.19
stonework=colors('Courtyard limestone',[(.32,.326,.295),(.35,.342,.295),(.33,.33,.29),(.39,.374,.31),(.337,.331,.289)])
pave=colors('Sunlit sandstone',[(.48,.388,.257),(.49,.41,.29),(.52,.431,.305),(.50,.397,.275)])
jade=material('Jade inlay',(.029,.126,.127))
limestone=material('Carved marble',(.643,.602,.499),noise=(12,.032))
vermilion=material('Vermilion',(.35,.033,.009),noise=(7,.15))
def block(B,m,u,v,w,d,h=.1,z=0):
    x,y=world(u,v);B.box(m,x,y,z-h/2,w/32,d/(32*proj),h)
def post(B,u,v,h):
    x,y=world(u,v)
    for i,(m,w) in enumerate(((stone,10),(limestone,8),(gold,6))):block(B,m,u,v,w,w,.12,.12*(1+i))
    B.tube(red,(x,y,.3),(x,y,h),.066,.051)
    B.ball(lightgold,x,y,h,.085,.085,.148)
    B.box(wood,x,y,h-.12,.88,.07,.07)
    for a in (-.34,.34):lamp(B,x+a,y,h-.34)
def bridge(B,u,v,w,length):
    for j in range(19):
        a=(j-9)/9;py=v+a*length*.48
        z=.08+.23*(1-a*a)
        block(B,pick(pave),u,py,w,length*.049,.14,z)
        for sign in (-1,1):
            x,y=world(u+sign*(w/2-3),py)
            B.box(limestone,x,y,z+.08,.17,length/499,.16)
            if j%3==0:
                B.box(limestone,x,y,z+.26,.23,.23,.59)
                B.ball(ivory,x,y,z+.6,.118,.118,.13)
            if j<18:
                xx,yy=world(u+sign*(w/2-3),py+length*.054)
                beam(B,red,(x,y,z+.36),(xx,yy,.44+.23*(1-(a+1/9)**2)),.061)
def pond(B,u,v,w,d):
    block(B,stone,u,v,w+8,d+8,.15,.052)
    block(B,limestone,u,v,w+5,d+5,.18,.074)
    block(B,river,u,v,w,d,.12,.091)
    for i in range(int(w*d/360)):
        a=U(-1,1);b=U(-1,1)
        x,y=world(u+a*(w*.5-5),v+b*(d*.5-4))
        if max(abs(a),abs(b))>.66:
            r=U(.045,.13)
            B.tube(pick(oak[2:]),(x,y,.093),(x,y,.10+r*.09),r,n=11)
            if rng.random()<.18:
                for j in range(6):B.ball(pick(bloom[2:]),x+.04*cos(j),y+.04*sin(j),.175,.03,.032,.06,6,3)
        else:B.ball(cream,x,y,.094,U(.025,.16),.009,.003,6,3)
def seal(B,u,v,r):
    x,y=world(u,v)
    for i,(a,m) in enumerate([(1,limestone),(.96,jade),(.9,lightgold),(.88,stone),(.71,jade),(.68,ivory),(.64,jade),(.26,gold),(.215,red)]):
        B.tube(m,(x,y,.05),(x,y,.075+i*.003),r*a,n=96)
    for j in range(16):
        a=j*pi/8
        def polar(f,b):return (x+r*f*cos(a+b),y+r*f*sin(a+b),.11)
        B.mesh(lightgold,[polar(.21,0),polar(.39,-.113),polar(.61,.09),polar(.39,.112)],[(0,1,2,3)])
        B.box(ivory,x+r*.795*cos(a),y+r*.795*sin(a),.12,r*.082,r*.085,.02,a+.785)
    B.ball(lightgold,x,y,.101,r*.085,r*.085,.035)
def plant(B,u,v,s,p):
    x,y=world(u,v)
    B.tube(stone,(x,y,0),(x,y,.088),s*.72,n=12)
    B.tube(turf,(x,y,.088),(x,y,.114),s*.65,n=12)
    tree(B,x,y,s,.1,p)
    for i in range(10):
        a=2.4*i
        tuft(B,x+.47*s*cos(a),y+.47*s*sin(a),.11,.17*s)
def quarter(page):
    start=len(lands);rng.seed(623+page)
    key=['P01_INNER_ANCHORS','P01_SECOND_INNER_LAYOUT'][page-1]
    sites=json.loads(re.search('const '+key+r'=Object.freeze\((\{.*?\})\);',ui).group(1))
    title='I • Imperial court' if page==1 else 'II • Lotus garden'
    B=layer(title+' / Jade joints and sandstone paving')
    block(B,stone,720,380,1500,800,.2,-.035)
    for j in range(52):
        for i in range(59):
            u=i*25+(j%2)*12.5-12;v=j*15
            block(B,pick(stonework),u,v,24.48,14.55,.08,U(-.007,.002))
    rows=[245,388,532,690] if page==1 else [222,372,538,753]
    for v in rows:
        for line in [-15,15]:
            block(B,jade,720,v+line,1440,3,.06,.021)
            block(B,plaster,720,v+line*.92,1440,1.25,.06,.029)
        for j in range(60):block(B,pick(pave),j*25,v,24.6,25.8,.08,.022)
    # Page II reserves the middle rank, so the imperial avenue becomes a cross-canal.
    if page==1:
        for i in range(3):
            for j in range(40):block(B,pick(pave),682+38*i,214+j*15,37.4,14.55,.07,.037)
        for a in [-1,1]:
            for off,m,w in [(59,jade,5),(60,amber,1),(65,limestone,6),(80,jade,2)]:
                block(B,m,720+a*off,463,w,522,.078,.045)
        seal(B,720,388,2.35)
        seal(B,720,532,1.32)
    B.finish()
    B=layer(title+' / City wall and watch towers')
    for i in range(18):
        u=40+80*i
        block(B,cliff,u,48,80,48,1.09,1.08)
        block(B,vermilion,u,47,80,41,1.28,1.64)
        for j in range(4):
            block(B,red,u+20*j-30,68,3,4,1.2,1.58)
            block(B,stone,u+20*j-30,70,19.5,4,.32,.27)
        x,y=world(u,47)
        roof_form(B,x,y,1.64,2.54,1.62,.45)
        lamp(B,x,y-.87,1.32)
    for u in ([103,462,978,1337] if page==1 else [140,560,880,1300]):
        pagoda(B,u,88,0,.91 if u<180 or u>1250 else .72)
    for u in [36,1404]:
        for j in range(13):
            v=112+j*54
            block(B,stone,u,v,34,54,.69,.68)
            block(B,vermilion,u,v,28,54,1.05,1.17)
            block(B,roof,u,v,36,54,.16,1.28)
            for k in range(12):block(B,tile,u,v-25+k*4.5,37,.8,.049,1.32)
            if j%3==0:post(B,u+(24 if u<720 else -24),v,1.71)
    # Vermilion processional gate. In the garden it sits on the north wall
    # rather than over the middle building plot.
    x,y=world(720,76 if page==2 else 53)
    for a in (-1,1):
        for b in (-1,1):
            B.tube(red,(x+a*1.42,y+b*.45,0),(x+a*1.42,y+b*.45,2.16),.107)
            lamp(B,x+a*1.58,y+b*.49,1.57)
    B.box(wood,x,y,1.97,4.6,.88,.29)
    B.box(gold,x,y-.477,1.92,1.4,.094,.41)
    B.box(jade,x,y-.536,1.93,1.29,.037,.32)
    roof_form(B,x,y,2.05,5,1.83,1.07,red if page==2 else roof,lightgold)
    B.finish()
    B=layer(title+' / Water gardens')
    if page==1:
        for u in [194,488,952,1246]:
            pond(B,u,532,238,43)
            bridge(B,u+(-52 if u<720 else 52),532,51,65)
        for u in [641,799]:
            for v in [312,457,596]:pond(B,u,v,26,87)
    else:
        pond(B,720,383,1264,52)
        for u in [188,463,728,990,1260]:bridge(B,u,383,75,78)
        for u in [106,1342]:pond(B,u,241,57,202)
        for u in [260,630,830,1197]:pond(B,u,558,129,35)
    B.finish()
    B=layer(title+' / Processional lanterns')
    for u in ([654,786] if page==1 else [308,1144]):
        for v in rows[:3]:
            for a in [-1,1]:post(B,u,v+a*24,1.66)
    for u in ([110,534,906,1330] if page==1 else [171,569,887,1294]):
        for v in [rows[0],rows[2]]:
            post(B,u,v+24,1.45)
    B.finish()
    B=layer(title+' / Plum and camphor groves')
    for j in range(50):
        u=U(0,1440)
        if min(abs(u-p) for p in (103,462,720,978,1337))<50:continue
        plant(B,u,U(49,105),U(.65,1.55),pick([pine,oak,bloom,bloom]))
    for a in [-1,1]:
        for j in range(17):plant(B,720+a*U(671,746),U(125,795),U(.73,1.85),pick([pine,pine,oak,bloom,maple]))
        for j in range(12):plant(B,720+a*U(89,690),U(747,805),U(.6,1.48),pick([pine,oak,bloom]))
    for v in rows[:3]:
        for u in ([109,282,457,603,837,983,1158,1331] if page==1 else [118,321,492,625,819,945,1118,1318]):
            if (page==1 and v==532) or (page==2 and v==372) or rng.random()<.19:continue
            plant(B,u+U(-12,12),v+U(13,26),U(.5,1.04),pick([oak,bloom,pine,maple]))
    for j in range(520):
        x,y=world(U(54,1386),pick(rows)+U(-22,24))
        B.ball(pick(bloom[2:]),x,y,.117,U(.02,.058),.024,.009,5,3)
    B.finish()
    for k,(u,v,w,h) in sites.items():
        uv=pixel((*world(u,v),0))
        assert max(abs(uv[0]-2*u),abs(uv[1]-2*v))<.01,(k,uv)
    return lands[start:],sites
projection=project((0,0,0),45,2880,1520)
groups=[];files=[];anchors={}
for i in (1,2):
    group,anchors[str(i)]=quarter(i)
    groups.append(group)
    name='inner'+str(i)
    render(name)
    for c in group:c.hide_render=True
    files.append(out/(name+'.png'))
for i,group in enumerate(groups):
    for c in group:c.hide_render=c.hide_viewport=bool(i)
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type=='VIEW_3D':
            area.spaces.active.region_3d.view_perspective='CAMERA'
            area.spaces.active.shading.color_type='MATERIAL'
            area.spaces.active.overlay.show_overlays=False
for script in (lib,here):bpy.data.texts.new(script.name).write(script.read_text(encoding='utf8'))
scene['Districts']='I visible. Toggle visibility of all II collections and hide I to inspect the second district. Buildings placed separately by Save v4.'
scene.render.filepath='//court.png'
if not proof:
    files.append(out/'Dacky_Citadels.blend')
    bpy.context.preferences.filepaths.save_version=0
    bpy.ops.wm.save_as_mainfile(filepath=str(files[-1]),compress=True)
    sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
    (out/'inner-manifest.json').write_text(json.dumps(dict(projection=projection,anchors=anchors,blender=bpy.app.version_string,source=sha(here),shared=sha(lib),files={p.name:sha(p) for p in files}),indent=2))
