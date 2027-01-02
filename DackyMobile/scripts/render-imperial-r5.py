"""Triều Ca, Inner I only. Reuse the immutable #154 kit builder and measured optics.
blender -b -P scripts/render-imperial-r5.py -- <directory> <snapshots> [--cache | --study]
"""
from pathlib import Path
driver=Path(__file__).resolve()
base=driver.with_name('render-golden-scene.py')
__file__=str(base)
source,sep,_=base.read_text().rpartition('\nmain()')
assert sep
exec(compile(source,str(base),'exec'))
layout=layout.with_name('imperial-r5.json')
plan=json.loads(layout.read_text());lots=plan['anchors']
variants.update({'b-clinic':4,'b-caravan':5,'b-market':6,'b-watch':7})
# Preserve exact materials and sun for every kit, including the inherited 70 RGBA passes.
bronze=material('Inlaid peacock bronze',(.017,.12,.108),.42,metal=.58)
stonepath=mottled('Veined limestone',[(.225,.187,.127),(.382,.317,.205),(.519,.437,.303)],3.6)
jadegrass=mottled('Orchard moss',[(.019,.064,.048),(.056,.136,.068),(.132,.222,.084),(.265,.302,.115),(.34,.293,.116)],.51)
azurite=mottled('Deep turquoise • Long River',[(.005,.068,.102),(.009,.182,.221),(.025,.335,.327),(.123,.485,.41)],.68,.28)

def finial(B,x,y,z,s):
    for j in range(4):disc(B,gold,x,y,z+s*j*.093,s*(.21-.036*j),s*.073,14)
    B.ball(lightgold,x,y,z+s*.487,.111*s,.111*s,.216*s,12,8)
def ceremonial(B,x,y,z,w):
    for a in [-1,1]:
        u=x+a*w*.391
        B.box(bluish,u,y,z+.116,.298,.316,.232)
        B.tube(red,(u,y,z+.13),(u,y,z+1.486),.071,.06,12)
        for v in [.212,1.16,1.394]:disc(B,gold,u,y,z+v,.105,.064,12)
        lamp(B,u+a*.165,y-.027,z+1.086)
    B.box(lacquer,x,y,z+1.254,w+.115,.16,.22)
    B.box(bronze,x,y-.097,z+1.267,.52,.046,.218)
    for j in [-1,0,1]:B.box(gold,x+j*.118,y-.122,z+1.267,.074,.013,.083,pi/4)
    roofed(B,x,y,z+1.418,w+.312,.57,.267,imperial)
def imperialHall(B,k):
    # Full processional stairs, flanking gables and gold ridge beasts.
    H=MeshBatch(None);palace(H,k);add(B,H,0,.02,0,s=1.146)
    for sign in [-1,1]:
        x=sign*3.64
        pavilion(B,x,3.697,.19,1.043,.956,.83,glaze,red,True)
        if k>0:roofed(B,x,3.697,1.737,1.105,.931,.376,imperial)
        finial(B,x,3.697,1.792+.355*(k>0),.653)
        fence(B,sign*1.6,.533,sign*3.683,.533,.042)
        for j in range(2):
            u=sign*(1.64+1.634*j)
            B.box(porcelain,u,.633,.29,.384,.406,.58)
            disc(B,gold,u,.633,.59,.182,.081)
            B.ball(bronze,u,.633,.895,.172,.186,.244)
            B.ball(lightgold,u,.556,1.115,.147,.142,.14)
        for j in range(3):
            u=sign*(1.231-.139*k+.099*j)
            finial(B,u,3.17,2.754+(1.075 if k else 0)+(.916 if k==2 else 0)+.052*j,.41)
    for j in range(9):
        for sign in [-1,1]:
            B.box(porcelain,sign*(1.465+.301*j),.323,.031,.293,.51,.053)
    if k==2:ceremonial(B,0,.34,.086,2.135)

def guardhouse(B,v,k):
    # Four additional barracks plans for the eight garrisons in the actual save.
    if v==4:
        pavilion(B,-.46,1.288,0,1.174,.978,.609,slate,wood,True)
        for j in range(2):
            x=.686;y=.83+j*.863
            canvas(B,x,y,.559,.859,.76,dye[(j+2)%4])
            for a in [-1,1]:B.box(wood,x+a*.357,y,.27,.042,.055,.541)
    elif v==5:
        for a in [-1,1]:
            pavilion(B,a*.59,1.774,0,.886,.722,.529,glaze,wood,True)
            B.box(bark,a*.681,.922,.264,.617,.082,.49)
            for j in range(4):
                x=a*(.414+.164*j)
                B.tube(wood2,(x,.881,.15),(x,.881,.784),.069,.032)
        ceremonial(B,0,.644,0,1.283)
    elif v==6:
        pavilion(B,0,1.521,0,1.394,.813,.791,glaze,lacquer)
        roofed(B,0,1.521,1.471,1.271,.861,.33,terra)
        for a in [-1,1]:
            B.tube(wood,(a*.83,.69,.374),(a*.83,.292,.374),.204,n=16)
            B.tube(lightgold,(a*.83,.292,.374),(a*.83,.26,.374),.182,n=16)
    else:
        pavilion(B,.468,1.583,0,1.247,.716,.598,glaze,wood,False,3,-.13)
        for j in range(2):
            for a in [-1,1]:
                x=-.688+a*.168
                beam(B,wood,(x,.641+j*.742,0),(x-.137,.641+j*.742,.775),.038)
            for i in range(4):beam(B,iron,(-.96+i*.147,.64+j*.742,.154),(-.87+i*.147,.64+j*.742,1.155),.025)
            B.box(wood2,-.68,.641+j*.742,.445,.794,.068,.111)
        canvas(B,-.68,1.28,1.169,.927,1.653,flax)
    for i in range(3):B.box(pavers[i],0,.039+.128*i,.011,.43,.113,.042)
    flag(B,-1.017,.457,1.251+.16*k,red)
    if k:screen(B,.662,.153,.914)
    if k==2:
        flag(B,1.027,.788,1.98,dye[0]);lamp(B,.757,.224,.87)
def expanded(n,k,v):
    key=f'{n}-{k+1}-{v}'
    rng.seed(552+71*k+v)
    c=collection('Kit | '+key);B=MeshBatch(c)
    if n=='citadel':
        imperialHall(B,k);w,h,pivot=396,260,244
    else:
        guardhouse(B,v,k);w,h,pivot=178,142,128
    B.finish();groups[key]=c;c.use_fake_user=True;scene.collection.children.unlink(c)
    meta[key]={'size':[4*w,4*h],'pivot':[2*w,4*pivot],'scale':4,'collection':c.name}

def bend(u):
    return 393+13*sin(.014*u+2.88)+10*sin(.023*u-.43)+15*bell(u,356,67)-12*bell(u,1103,110)
def bank(u):
    return 24+6*sin(.038*u)+12*bell(u,552,95)+12*bell(u,860,82)+8*bell(u,162,83)
def bridge(B,u,v,length,width,royal=False):
    # Arched deck and hand-carved open railings with spandrels.
    for j in range(22):
        a=(j+.5)/22;z=.17+.354*sin(pi*a)
        y=v+length*(a-.5)
        block(B,pavers[j%5] if royal else wood2,u,y,width,length/22-.15,.199,z)
        for sign in [-1,1]:
            block(B,porcelain if royal else lacquer,u+sign*(width/2-1),y,3,length/22+.12,.30,z+.032)
    for sign in [-1,1]:
        x=u+sign*(width/2-1)
        for j in range(13):
            a=j/12;z=.166+.354*sin(pi*a)
            X,Y=world(x,v+length*(a-.5))
            B.box(porcelain if royal else red,X,Y,z+.22,.093,.092,.478)
            B.ball(gold if j%3==0 else porcelain,X,Y,z+.488,.067,.068,.069)
            if j:
                for h in [.152,.401]:beam(B,porcelain if royal else lacquer,(xx,yy,zz+h),(X,Y,z+h),.047)
            xx,yy,zz=X,Y,z
def promenade(B):
    # Three narrow, individually bridged imperial causeways and two service crossings.
    for a in [-1,1]:
        u=720+a*(409 if a<0 else 437)
        bridge(B,u,bend(u),96,38)
        for d in [-1,1]:
            x,y=world(u+d*23,bend(u)-41);lamp(B,x,y,1.067)
    for off in [0,-51,51]:bridge(B,720+off,393,116,56 if off==0 else 29,True)
def riverway(B):
    for j,m in enumerate([bluish,stone,shoal,azurite]):
        pairs=[]
        for u in range(12,1431,4):
            v=bend(u);w=bank(u)+[6,4,1,-3][j]
            pairs.append(((u,v-w),(u,v+w)))
        ribbon(B,m,pairs,.064+.008*j)
    for i in range(470):
        u=U(36,1404);v=bend(u)+U(-1,1)*(bank(u)-3)
        x,y=world(u,v)
        if abs(v-bend(u))>bank(u)-12:
            disc(B,pick(oak[1:4]),x,y,.108+U(0,.015),U(.05,.154),.011,10)
            if i%5==0:B.ball(bloom[3],x,y,.152,.079,.063,.089)
        else:B.ball(cream,x,y,.096,U(.042,.23),.014,.004)
    promenade(B)
def lane(B,points,r):
    # Distinct heights at each junction, including the walks from thresholds.
    lane.order+=1
    dz=.00053*lane.order
    road(B,points,r+4,loess,.007+dz);road(B,points,r,stonepath,.016+dz)
    for idx,((x,y),(u,v)) in enumerate(zip(points,points[1:])):
        n=max(1,round(math.hypot(u-x,v-y)/13))
        for j in range(n):
            t=(j+.5)/n
            block(B,pick(pavers),x+t*(u-x),y+t*(v-y),math.hypot(u-x,v-y)/n-.25,r*.77,.018,.038+dz+.00024*(idx%2),-math.atan2(v-y,u-x))
def capital():
    rng.seed(315);lane.order=0
    B=layer('01 | Jade banks and civic streets')
    block(B,jadegrass,720,380,1462,780,.3,-.008)
    for a in [-1,1]:
        def row(points):
            return [(720+a*u+(28 if a>0 and 390<u<420 and 300<v<510 else 0),v) for u,v in points]
        for coords,wide in [([(42,241),(217,238),(338,216),(407,210),(546,245),(677,225)],23),
                            ([(30,509),(152,551),(275,591),(391,571),(532,588),(670,551)],22),
                            ([(40,673),(121,695),(238,718),(411,701),(576,719),(660,695)],15),
                            ([(410,216),(410,310),(409,394),(410,469),(398,569)],15),
                            ([(156,238),(137,325),(120,413),(133,495),(152,551),(113,651),(121,695)],16),
                            ([(658,140),(650,265),(665,369),(650,477),(661,607),(660,695)],12)]:
            lane(B,row(coords),wide)
    for id,(x,y,w,h) in lots.items():
        if id in ('citadel','wall'):continue
        if y<229:t=239
        elif y<372:t=bend(x)-bank(x)+1
        elif y<600:t=599
        else:t=722
        for pts in ([(42,241),(217,238),(338,216),(407,210),(546,245),(677,225)] if y<229 else
                    [(30,509),(152,551),(275,591),(391,571),(532,588),(670,551)] if 400<y<600 else
                    [(40,673),(121,695),(238,718),(411,701),(576,719),(660,695)] if y>600 else [],):
            for (u,v),(U1,V1) in zip(pts,pts[1:]):
                if u<=abs(720-x)<U1:t=v+(V1-v)*(abs(720-x)-u)/(U1-u)
        t=max(t,y+7)
        lane(B,[(x,y-6),(x,t)],11)
    # Raised court, flanking galleries and contrasting perimeter stone.
    for j,(w,d,m) in enumerate([(391,198,bluish),(383,193,porcelain),(373,187,stonepath)]):
        block(B,m,720,162,w,d,.064,.041+.008*j)
    for a in [-1,1]:
        for y in (116,165,214):
            x,Y=world(720+a*178,y)
            pavilion(B,x,Y,0,1.655,.559,.512,glaze,lacquer,True,4,pi/2)
        for y in (308,528,646):
            pool(B,720+a*111,y,63,96 if y!=528 else 106)
        for v in (275,338,479,559,677):
            x,y=world(720+a*69,v)
            lamp(B,x,y,1.016)
    for lo,hi in [(245,349),(440,740)]:
        block(B,bluish,720,(lo+hi)/2,128,hi-lo,.083,.054)
        for j in range((hi-lo)//12+1):
            for i in range(6):block(B,pick(pavers),670+20*i,lo+6+j*12,19.784,11.834,.056,.071)
        for sign in [-1,1]:
            x,y=world(720+sign*62,lo);X,Y=world(720+sign*62,hi)
            fence(B,x,y,X,Y,.069)
    roundel(B,720,526)
    for a in [-1,1]:
        x,y=world(720+a*122,565)
        shrine(B,x,y,.022,.691,glaze)
    riverway(B)
    # Place each lily pad on its own thin film to prevent equal-depth surfaces.
    for mat in oak[1:]:
        if mat in B.b:
            vs,_=B.b[mat]
            for i,(x,y,z) in enumerate(vs):
                if abs(z-.133)<.00001:vs[i]=(x,y,z+.00017*(i//20%20))
    B.finish()
    perimeter()
    B=layer('04 | Scholars gardens and camphor windbreaks')
    for i in range(78):
        x,y=world(U(-20,1460),U(-25,40));rockery(B,x,y,.04,U(.46,1.24))
        if i%2:trees(B,x,y,U(.86,1.58),pick([pine,oak]))
    for a in [-1,1]:
        for i in range(40):
            x,y=world(720+a*U(675,738),U(120,742));trees(B,x,y,U(.51,1.46),pick([pine,oak]))
    for n,(u,v) in enumerate([(220,180),(389,141),(539,269),(1024,141),(1224,188),(894,269),(171,261),(421,271),(1169,269),(1291,304),
           (161,381),(461,377),(566,453),(882,437),(1277,396),(87,591),(212,483),(360,589),(447,635),(559,674),(864,620),(1002,491),(1130,581),(1230,647),(1358,599)]):
        if n<6:
            x,y=world(u,v+16);screen(B,x,y,1.515)
        for i in range(3):
            x,y=world(u+U(-14,13),v+U(-10,12))
            rockery(B,x,y,.047,U(.178,.377))
            trees(B,x,y,U(.479,.949),bloom if i==1 and n%3==0 else pick([oak,pine]))
    for i in range(169):
        u=U(54,1391)
        if abs(u-720)<139 or abs(abs(u-720)-409)<28:continue
        v=bend(u)+pick([-1,1])*(bank(u)+U(3,16))
        x,y=world(u,v)
        if i%3:rockery(B,x,y,.048,U(.12,.24))
        crown(B,x,y,.103,U(.13,.271),pick([oak,pine]))
    # Sheltered areas between the southern streets, away from entrance pads.
    for u,v in [(85,694),(252,677),(414,723),(546,507),(897,619),(1052,684),(1244,691),(1351,659)]:
        x,y=world(u,v)
        for j in range(5):
            rockery(B,x+U(-.37,.37),y+U(-.15,.13),.019,U(.114,.242))
            crown(B,x+U(-.45,.45),y+U(-.16,.19),.127,U(.156,.293),oak)
        if u in (252,1052,897):trees(B,x,y,.818,bloom if u==897 else pine)
    for i in range(190):
        u=U(48,1385);v=pick([121,254,462,607,724])+U(-13,8)
        if abs(u-720)<142:continue
        x,y=world(u,v)
        for j in range(5):tuft(B,x+U(-.29,.29),y+U(-.2,.2),.013,U(.045,.174))
    B.finish()
def foreground():
    rng.seed(1683)
    B=layer('05 | Foreground • parapet, acers and moongates')
    for a in [-1,1]:
        for i in range(19):
            u=720+a*(121+29*i)
            block(B,cliff,u,766,29,36,1.06,1.067)
            block(B,pavers[3],u,747,29,3,.21,1.131)
            for j in [-1,1]:
                block(B,bluish,u+j*7,753,8,8,.326,1.337)
        for t,v in [(192,766),(417,764),(611,763),(681,679),(687,417),(660,352)]:
            for i in range(4):
                x,y=world(720+a*(t+U(-21,19)),v+U(-12,24))
                trees(B,x,y,U(.746,1.258),bloom if t==417 and i<2 else pick([pine,oak]))
    B.finish()
    return B.coll

# Reuse the perimeter masonry as authored in the inherited editable source.
walls=source.split("    B=layer('02  Perimeter",1)[1].split("    B=layer('03  Gardens",1)[0]
exec("def perimeter():\n    B=layer('02  Perimeter"+walls)

def run():
    projection=project((0,0,0),45,2880,1520)
    assert len(lots)==30 and set(lots)==set(json.loads((layout.parent/'inner1-layout.json').read_text())['anchors'])
    for p,(u,v,w,h) in lots.items():
        q=pixel((*world(u,v),0));assert max(abs(q[0]-2*u),abs(q[1]-2*v))<.01
    for n in kinds+['works']:
        for k in range(1 if n=='works' else 3):
            for v in range(8 if n=='barracks' else 1):
                (expanded if n=='citadel' or v>=4 else master)(n,k,v)
    receiver=collection('Cycles • transparent contact shadows')
    B=MeshBatch(receiver);B.box(moss,0,0,-.076,16,18,.15);B.finish()
    for o in receiver.objects:o.is_shadow_catcher=True
    cached=[]
    if '--cache' in sys.argv:
        previous=json.loads((out/'golden.json').read_text())
        assert previous['projection']==projection
        for f in [base,shared]:assert previous['source'][f.name]==sha(f)
        for key in groups:
            if not key.startswith('citadel-') and key in previous['modules']:
                assert meta[key]==previous['modules'][key]
                name=key+'.png';assert sha(out/name)==previous['files'][name]
                cached.append(key)
        assert len(cached)==70
    if not study:
        scene.cycles.samples=9
        for key in groups:
            if key not in cached:frame(key)
    receiver.hide_viewport=True;receiver.hide_render=True
    projection=project((0,0,0),45,2880,1520)
    scene.render.film_transparent=False
    capital()
    if not study:
        scene.cycles.samples=14;render('imperial')
        for c in lands:c.hide_render=True
    apron=foreground()
    if not study:
        scene.render.film_transparent=True;scene.cycles.samples=7;render('apron')
        for c in lands:c.hide_render=False
        scene.render.film_transparent=False;scene.cycles.samples=18
    else:scene.render.resolution_percentage=55
    for name,s in snapshots.items():
        assert s['saveVersion']==4 and set(s['plots'])==set(lots)
        c=collection('Inspect | '+name)
        for p,r in s['plots'].items():
            if r and r['level']>0:instance(c,p+' | '+r['buildingId']+' '+str(r['level']),lookup(p,r),lots[p][:2])
        if study:render('study-'+name)
        c.hide_viewport=True;c.hide_render=True
    if study:return
    c.hide_render=False;c.hide_viewport=False
    scene.render.filepath='//imperial-review.png'
    scene['Guide']='One Inspect group at once. Kits in Blender File > Collections. Use the shared materials in the master or append from the material library.'
    sources=[driver,base,shared,layout,layout.with_name('golden-layout.json'),layout.with_name('inner1-layout.json')]
    for p in sources:bpy.data.texts.new(p.name).write(p.read_text())
    for screen in bpy.data.screens:
        for area in screen.areas:
            if area.type=='VIEW_3D':
                space=area.spaces.active;space.region_3d.view_perspective='CAMERA'
                space.overlay.show_overlays=False;space.shading.color_type='MATERIAL'
    bpy.context.preferences.filepaths.save_version=0
    blend=out/'Dacky_Imperial_Inner1_Gold.blend'
    library=out/'Imperial_Materials.blend'
    bpy.data.libraries.write(str(library),set(bpy.data.materials),fake_user=True,compress=True)
    bpy.ops.wm.save_as_mainfile(filepath=str(blend),compress=True)
    files=[blend,library,out/'imperial.png',out/'apron.png']+[out/(key+'.png') for key in groups]
    receipt=dict(plan=plan,projection=projection,variants=variants,modules=meta,foreground='apron.png',cached=cached,source={p.name:sha(p) for p in sources},files={p.name:sha(p) for p in files},version=bpy.app.version_string)
    (out/'golden.json').write_text(json.dumps(receipt,indent=2))
run()
