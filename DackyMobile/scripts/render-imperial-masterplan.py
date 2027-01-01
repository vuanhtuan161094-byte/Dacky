"""Imperial city composition study. Genuine editable geometry. No image collage.
The shared R3.1 material and roof library is immutable. Preview only: no game changes.
Run Blender with -- OUTPUT SNAPSHOTS.json.
"""
from pathlib import Path
here=Path(__file__).resolve()
lib=here.with_name('render-outer-city-3d.py')
helpers,marker,_=lib.read_text(encoding='utf8').partition('# Render once per projection.')
assert marker
exec(compile(helpers,str(lib),'exec'))
source=here.parents[1]/'art-masters/imperial-masterplan/inner1-layout.json'
config=json.loads(source.read_text(encoding='utf8'));lots=config['anchors']
snapshots=json.loads(Path(sys.argv[sys.argv.index('--')+2]).read_text(encoding='utf8'))
assert len(lots)==30 and set(snapshots)=={'fresh','developed'}
scene.cycles.samples=12;scene.cycles.max_bounces=2
scene.view_settings.exposure=.37
bpy.data.lights['Warm late morning sun'].angle=.16
paving=mottled('Imperial pale sandstone',[(.46,.40,.31),(.57,.51,.40),(.40,.36,.29)],11)
garden=mottled('Garden turf',[(.14,.24,.08),(.21,.30,.12),(.27,.33,.13)],8)
darkroof=material('Civic slate glaze',(.043,.105,.109),.53)
goldroof=material('Imperial amber ceramic',(.50,.23,.057),.43)
creamwall=material('Courtyard ivory lime',(.61,.54,.42),.80)
def slab(B,m,u,v,w,d,h=.12,z=0):
    x,y=world(u,v);B.box(m,x,y,z-h/2,w/32,d/(32*proj),h)
def pave(B,u,v,w,d):
    slab(B,cliff,u,v,w+4,d+4,.13,.015)
    slab(B,paving,u,v,w,d,.11,.035)
    # Restrained stone seams rather than dense checkerboard texture.
    for k in range(1,int(d/27)+1):
        yy=v-d/2+k*27
        if yy<v+d/2:slab(B,stone,u,yy,w,1,.015,.039)
def court_edge(B,u,v,w,d):
    slab(B,stone,u,v,w+4,d+4,.13,.018)
    slab(B,garden,u,v,w,d,.10,.035)
def plaza():
    B=layer('01 • Continuous landscape and ceremonial avenue')
    slab(B,garden,720,380,1530,820,.24,0)
    pave(B,720,460,234,484)
    pave(B,720,205,284,252)
    # The four lateral streets separate compounds, not individual building boxes.
    for v in (252,412,570,733):
        for u in (305,1135):pave(B,u,v,568,32)
    for u in (55,575,865,1385):pave(B,u,445,23,580)
    for u in (310,1130):
        for v in (166,326,486,644):
            court_edge(B,u,v,500,118)
    B.finish()
    B=layer('02 • Unified enclosing wall and axial gardens')
    for u in range(40,1441,80):
        slab(B,cliff,u,33,80,28,.86,.86)
        slab(B,creamwall,u,33,78,24,.73,1.46)
        x,y=world(u,33);roof_form(B,x,y,1.48,2.53,1.30,.29,darkroof)
    for u in (25,1415):
        for v in range(90,760,65):
            slab(B,cliff,u,v,23,65,.68,.68)
            slab(B,creamwall,u,v,18,65,.69,1.21)
            slab(B,darkroof,u,v,25,65,.16,1.34)
    # Central pools and clipped vegetation are outside every plot hitbox.
    for u in (627,813):
        for v in (325,485,625):
            slab(B,stone,u,v,37,90,.13,.07);slab(B,river,u,v,30,81,.08,.085)
            for a in (-1,1):
                x,y=world(u,v+a*54)
                tree(B,x,y,.57,.04,oak)
    for u in (82,1358):
        for v in (88,271,431,590):
            x,y=world(u,v);tree(B,x,y,.86,.04,bloom if v in (88,590) else oak)
    # Flanking ornamental gate towers are fixed scenery, not playable buildings.
    for u in (93,1347):
        pagoda(B,u,74,0,.47)
    B.finish()
def kind_for(id):
    if id=='citadel':return 'imperial'
    if id=='wall':return 'gate'
    if id in ('government','embassy'):return 'administrative'
    if id in ('academy','altar','manor'):return 'ritual'
    if id in ('granary','storehouse'):return 'storage'
    if id in ('barracks','training','watch','skirmisher','stable'):return 'military'
    if id in ('foundry','workshop'):return 'industry'
    if id in ('market','caravan'):return 'trade'
    if id in ('housing','hostel','clinic'):return 'residence'
    return 'civic'
def building(plot,rec):
    u,v,w,h=lots[plot];x,y=world(u,v)
    name=rec['buildingId'];lv=rec['level'];k=kind_for(name)
    B=MeshBatch(collection('Plot '+plot+' | '+name+' | Lv '+str(lv)))
    if k=='imperial':
        # Raised three-part central palace; large roof hierarchy and approach steps.
        slab(B,cliff,u,v-51,216,100,.35,.36)
        hall(B,x,y+1.53,4.5,1.85,1.22,True,red,goldroof)
        for dx in (-2.50,2.50):
            hall(B,x+dx,y+.82,1.25,.95,.70,False,red,darkroof)
        for j in range(5):B.box(stone,x,y+.24+j*.16,.07+j*.066,2.44,.25,.14)
    elif k=='gate':
        slab(B,cliff,u,v-28,168,52,.29,.29)
        hall(B,x,y+.8,3.90,1.20,.92,True,red,darkroof)
    else:
        # Each district shares the same materials but silhouettes follow real functions.
        # All model footprints fit within the smaller visual lot envelope.
        slab(B,stone,u,v-31,min(w-16,104),63,.14,.12)
        if k=='storage':
            granary(B,x-.55,y+.93,.38,.79)
            granary(B,x+.55,y+1.12,.44,.91)
        elif k=='military':
            hall(B,x,y+1.17,1.89,.81,.62,False,red,darkroof)
            flag(B,x-.94,y+.38,1.39,red)
            for a in (-1,1):B.box(wood,x+a*.67,y+.25,.25,.38,.22,.42)
        elif k=='industry':
            hall(B,x-.26,y+1.12,1.57,.79,.61,False,wood2,darkroof)
            B.tube(cliff,(x+.75,y+1.02,0),(x+.75,y+1.02,1.12),.19,.14,12)
            B.box(wood2,x+.65,y+.32,.25,.45,.53,.31)
        elif k=='ritual':
            hall(B,x,y+1.10,1.76,.94,.88,True,red,roof)
        elif k=='administrative':
            hall(B,x,y+1.08,2.11,1.02,.84,False,red,roof)
            for dx in (-.86,.86):lamp(B,x+dx,y+.33,.72)
        elif k=='trade':
            hall(B,x,y+1.22,1.90,.68,.53,False,wood2,darkroof)
            for a in (-1,1):B.box(wood2,x+a*.52,y+.27,.25,.63,.43,.26)
        else:
            hall(B,x,y+1.04,1.55,.91,.59,False,wood2,roof)
    B.finish();return B.coll
plaza()
projection=project((0,0,0),45,2880,1520)
for id,(u,v,w,h) in lots.items():
    uv=pixel((*world(u,v),0));assert max(abs(uv[0]-2*u),abs(uv[1]-2*v))<.02,(id,uv)
scene.render.film_transparent=False
render('imperial-inner1-ground')
collections=[]
for case in ('fresh','developed'):
    state=snapshots[case];assert state['saveVersion']==4
    assert set(state['plots'])==set(lots)
    rng.seed(1935)
    cols=[building(id,r) for id,r in state['plots'].items() if r and r['level']>0]
    render('imperial-inner1-'+case)
    for c in cols:c.hide_render=True;c.hide_viewport=True
    collections.append(cols)
for c in collections[-1]:c.hide_render=False;c.hide_viewport=False
scene['Dacky scope']='Preview from exact fresh and earned day197 plot records. Not integrated in Web. No gameplay change.'
for script in (lib,here):bpy.data.texts.new(script.name).write(script.read_text(encoding='utf8'))
bpy.context.preferences.filepaths.save_version=0
scene.render.filepath='//imperial-inner1-developed.png'
bpy.ops.wm.save_as_mainfile(filepath=str(out/'Dacky_Imperial_Inner1.blend'),compress=True)
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
receipt={'blender':bpy.app.version_string,'projection':projection,'anchors':lots,'snapshots':snapshots,'files':{p.name:sha(p) for p in out.iterdir() if p.suffix in ('.png','.blend')}}
(out/'manifest.json').write_text(json.dumps(receipt,ensure_ascii=False,indent=2),encoding='utf8')
print('IMPERIAL_PREVIEW',json.dumps({'plots':len(lots),'renders':list(receipt['files'])}),flush=True)
