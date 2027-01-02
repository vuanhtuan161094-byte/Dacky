"""Triều Ca / Ngự thủy. Inner I art review only.
blender -b -t 8 -P scripts/render-inner1-r6.py -- OUTPUT snapshots.json [--draft|--kits]
"""
from pathlib import Path
entry=Path(__file__).resolve()
r5=entry.with_name('render-imperial-r5.py')
# Inherit mesh builders without entering any older render job.
__file__=str(r5)
helpers5,end,_=r5.read_text().rpartition('\nrun()')
assert end
exec(compile(helpers5,str(r5),'exec'))
layout=layout.with_name('inner1-r6.json')
cfg=json.loads(layout.read_text())
anchors=cfg['anchors']
assert set(anchors)==set(lots)==set(sum(cfg['zones'].values(),[]))
assert all(s['saveVersion']==4 and set(s['plots'])==set(anchors) for s in snapshots.values())
theta=math.radians(cfg['angleFromVertical'])
proj=cos(theta)
def world(u,v):return ((u-800)/32,(450-v)/(32*proj))
def lens(u,v,width,pixels,height):
    point=Vector((*world(u,v),0))
    cam.location=point+Vector((0,-62*sin(theta),62*proj))
    cam.rotation_euler=(point-cam.location).to_track_quat('-Z','Y').to_euler()
    camd.ortho_scale=width/32
    scene.render.resolution_x=pixels;scene.render.resolution_y=height
    bpy.context.view_layer.update()
sun.location=(-14,-13,24);sun.rotation_euler=(-sun.location).to_track_quat('-Z','Y').to_euler()
sun.data.energy=3.65;sun.data.angle=.255;sun.data.color=(1,.812,.553)
bg.inputs[0].default_value=(.45,.625,.88,1);bg.inputs[1].default_value=.75
scene.view_settings.exposure=.48
draft='--draft' in sys.argv
scene.cycles.samples=3 if draft else 14
scene.cycles.use_denoising=False
scene.cycles.max_bounces=3
scene.cycles.diffuse_bounces=2
scene.render.film_transparent=False
pearl=material('Sunlit parchment',(.91,.736,.432),noise=(16,.016))
ash=material('Fired ink tile',(.044,.073,.082),.52,noise=(22,.014))
indigo=material('Indigo hemp',(.016,.074,.149),.83,noise=(12,.015))
tea=material('Baked chestnut',(.201,.071,.027),.55,noise=(20,.036))
verm=material('Imperial vermilion',(.513,.043,.012),.38,noise=(22,.015))
ochre=material('Saffron tile',(.688,.201,.012),.31,noise=(16,.018))
saffron=material('Clay silk',(.91,.356,.043),.64)
lake=material('Blue kingfisher glaze',(.014,.184,.169),.34,noise=(21,.018))
almond=material('Fine limewashed masonry',(.572,.492,.351),noise=(18,.029))
basalt=material('Paving joints',(.156,.142,.114),noise=(19,.028))
def crown(B,x,y,z,s,colors,detail=1):
    lump(B,colors[1],x,y,z-.34*s,.84*s,.72*s,.66*s,8)
    for j in range(10*detail):
        a=j*2.4;t=U(.08,1);xx=x+t*cos(a)*s;yy=y+.85*t*sin(a)*s
        f=.55-.43*t+U(-.28,.18);zz=z+f*s;r=s*U(.27,.466)
        c=max(1,min(3,round(2+2*f-.38*cos(a)+U(-.7,.5))))
        lump(B,colors[c],xx,yy,zz-.24*r,r,r*.86,r*.982,7,.32)
        for k in range(12):
            v=k*2.4;u=xx+r*.81*cos(v);w=yy+r*.77*sin(v);q=zz+r*U(.07,.64)
            a=r*.34;b=r*.18
            B.mesh(colors[c+(k%3==0)],[(u+a*cos(v),w+a*sin(v),q+.19*r),(u-b*sin(v),w+b*cos(v),q),(u-a*cos(v),w-a*sin(v),q-.24*r),(u+b*sin(v),w-b*cos(v),q),(u,w,q+.12*r)],[(4,l,(l+1)%4) for l in range(4)])
def strand(B,m,pts,r):
    for a,b in zip(pts,pts[1:]):beam(B,m,a,b,r)
def eaves(B,x,y,z,w,d,h,m):
    # Curved hips, deeply folded eaves, separate tile rolls, verge caps and reverse-curved tails.
    hot=m in (ochre,imperial)
    edge=lightgold if hot else (mint if m==lake else (rust if m==terra else ridge))
    def p(a,b,t):
        return (x+.5*w*a*(.57+.43*t),y+d*.5*b*t,z+h*((1-t)**1.95+.095*t**7+.285*abs(a)**5*(.4+.6*t)))
    B.box(bark,x,y,z+.022,w*.84,d*.84,.12)
    for s in [-1,1]:
        for side,n in [(0,round(w*10)),(1,round(d*10))]:
            def loc(u,t):return p(s,-s*u,t) if side else p(s*u,s,t)
            for i in range(n):
                a=2*i/n-1;b=a+2/n
                for j in range(7):
                    t=j/7;q=(j+1)/7
                    B.mesh(m,[loc(a,t),loc(b,t),loc(b,q),loc(a,q)],[(0,1,2),(0,2,3)])
                    beam(B,edge if i%6==0 else m,loc(a,t),loc(a,q),.017)
                E,F=loc(a,1),loc(b,1)
                for dz,col,rad in [(0,edge,.029),(-.057,tea,.039),(-.094,gold if hot else bark,.018)]:
                    beam(B,col,(*E[:2],E[2]+dz),(*F[:2],F[2]+dz),rad)
                B.ball(gold if i%3==0 else edge,*E,.023,.023,.023,6,4)
        for a in [-1,1]:
            strand(B,lightgold if hot else edge,[p(a,s,t/10) for t in range(11)],.045)
            u,v,l=p(a,s,1)
            strand(B,lightgold if hot else edge,[(u+.135*a*t,v+.1*s*t,l+.21*t**2) for t in [0,.45,.78,1]],.029)
            if hot:
                for t in [.81,.88,.95]:
                    u,v,l=p(a,s,t);B.ball(gold,u,v,l+.074,.048,.042,.07)
        strand(B,edge,[p(s*j/12,0,0) for j in range(13)],.061)
        u,v,l=p(s,0,0)
        strand(B,gold if hot else edge,[(u+s*a,v,l+b) for a,b in [(-.23,.014),(-.03,.1),(.084,.24),(.04,.307),(-.051,.262)]],.048)
        if hot:finial(B,x+s*w*.164,y,z+h,.49)
def hall6(B,x,y,z,w,d,h,m,bays=3,pillars=verm,opened=False):
    # Open veranda with corbel clusters and individual lattice doors.
    f=y-d/2
    B.box(bluish,x,y,z+.063,w+.22,d+.21,.125)
    B.box(pavers[2],x,y,z+.15,w+.28,d+.28,.06)
    if not opened:
        B.box(almond,x,y+.097,z+.16+h/2,w-.075,d-.233,h)
        for j in range(bays):
            a=w/bays;u=x-w/2+(j+.5)*a
            B.box(bark,u,f+.197,z+.17+h*.46,a*.92,.049,h*.91)
            for t in [-1,1]:
                c=u+t*a*.208
                B.box(pillars,c,f+.154,z+.18+h*.422,a*.39,.052,h*.81)
                B.box(pearl if j!=bays//2 else ink,c,f+.121,z+.18+h*.55,a*.31,.021,.436*h)
                for i in range(-1,2):
                    B.box(tea,c+a*.089*i,f+.1,z+.18+h*.55,.014,.015,h*.442)
                    B.box(tea,c,f+.09,z+.18+h*(.55+.13*i),a*.35,.024,.015)
                B.ball(gold,u+t*.043,f+.085,z+.18+h*.304,.019,.016,.019)
    for j in range(bays+1):
        a=x+(j/bays-.5)*w
        for b in [f,y+d/2]:
            disc(B,stone,a,b,z+.172,.088,.125,12)
            B.tube(pillars,(a,b,z+.24),(a,b,z+.16+h),.066,.052,12)
            for i,(l,col) in enumerate([(.147,tea),(.277,bronze),(.21,gold),(.393,pillars)]):
                B.box(col,a,b,z+h-.043+.065*i,l,.137+.064*i,.057)
            for t in [-1,1]:beam(B,pillars,(a,b,z+h-.112),(a+t*.204,b,z+h+.099),.028)
    B.box(pillars,x,f,z+h+.152,w+.23,.159,.166)
    B.box(bronze,x,f-.086,z+h+.139,w+.09,.036,.091)
    for i in range(2*bays):
        B.box(gold,x+w*((i+.5)/(2*bays)-.5),f-.11,z+h+.14,.042,.021,.044,pi/4)
    if pillars==verm:
        B.box(lightgold,x,f-.156,z+h+.048,.618,.053,.222)
        B.box(jade,x,f-.189,z+h+.048,.568,.026,.184)
        for t in [-1,1]:lamp(B,x+t*w*.412,f-.122,z+h-.183)
    eaves(B,x,y,z+h+.258,w+.652,d+.667,.328+w*.091,m)
def wall6(B,x,y,u,v,h=.42):
    l=math.hypot(u-x,v-y);a=math.atan2(v-y,u-x)
    for z,r,col in [(h/2,.102,almond),(.067,.133,bluish),(h,.161,ash),(h+.048,.064,ridge)]:
        B.box(col,(x+u)/2,(y+v)/2,z,l,r,h if col==almond else .082,a)
def court(B,w,d,y=.09):
    for a in [-1,1]:
        wall6(B,a*w/2,y,a*w/2,d)
        wall6(B,a*w/2,y,a*.45,y)
        B.box(bluish,a*.45,y,.295,.143,.141,.59)
        disc(B,porcelain,a*.45,y,.59,.101,.085,8)
def sovereign(B,t,v):
    # The north hall grows outwards in galleries before its cap rises.
    W=5.7+t*.765
    for j in range(3):
        B.box(bluish,0,3.52,.143+.297*j,W+.39-.26*j,3.82-.27*j,.293)
        B.box(porcelain,0,3.52,.285+.297*j,W+.49-.26*j,3.89-.27*j,.066)
    stair(B,0,.23,2.382,15,porcelain,.061)
    for j in range(15):B.box(verm,0,.23+.113*j,(j+1)*.061+.008,1.095,.114,.021)
    for a in [-1,1]:
        fence(B,1.25*a,1.966,(W/2-.094)*a,1.966,.925)
        fence(B,1.23*a,.533,(W/2-.06)*a,.533,.03)
        for j in range(2):
            x=a*(1.58+j*(W/2-1.86))
            B.box(porcelain,x,.846,.241,.463,.455,.482)
            disc(B,gold,x,.846,.49,.198,.063)
            B.ball(bronze,x,.846,.782,.184,.196,.301,12,8)
            B.ball(gold,x,.732,1.033,.15,.164,.156,12,8)
            for k in [-1,1]:B.ball(bronze,x+k*.116,.744,1.148,.049,.083,.092)
        if t>=1:
            x=(W/2-.613)*a
            hall6(B,x,2.795,.93,1.312,1.41,.91,ochre,3,verm,True)
            if t>=3:
                hall6(B,x,2.89,2.297,.925,.803,.675,ochre,2)
                finial(B,x,2.89,3.69,.898)
        if t>=2:
            for j in range(2):
                x=a*(W/2-.31-j*.49)
                B.tube(verm,(x,1.465,0),(x,1.465,2.37),.056,.048,12)
                B.box(verm,x,1.46,1.46,.353,.055,1.366)
                B.box(lightgold,x,1.416,1.55,.211,.036,.211,pi/4)
                finial(B,x,1.465,2.415,.36)
    width=4.038+.243*t
    hall6(B,0,3.522,.931,width,1.887,1.37,ochre,7)
    if t>=2:hall6(B,0,3.565,2.941,width-.73,1.325,.751,ochre,5)
    if t==4:hall6(B,0,3.59,4.487,2.356,.896,.78,ochre,3)
    if t>=3:
        for a in [-1,1]:
            x=a*2.021;disc(B,bronze,x,1.195,.048,.142,1.34,12)
            finial(B,x,1.195,1.381,1.048)
def magistrate(B,t,v):
    w=2.02+t*.26
    hall6(B,0,2.222,.235,w,1.11,.997,lake,5)
    stair(B,0,1.067,1.44,5,stone,.082)
    if t>=1:
        court(B,3.75,2.587)
        for a in [-1,1]:
            x=1.36*a
            B.tube(verm,(x,.452,0),(x,.452,1.23),.045)
            B.tube(tea,(x,.366,.839),(x,.517,.839),.261,n=20)
            B.tube(saffron,(x,.338,.839),(x,.379,.839),.232,n=20)
            disc(B,gold,x,.452,1.19,.068,.077)
    if t>=2:hall6(B,0,.318,.02,1.326,.538,.709,ash,3,verm,True)
    if t>=3:hall6(B,0,2.22,1.987,w-.93,.857,.686,lake)
    if t>=4:
        for a in [-1,1]:hall6(B,1.452*a,.996,0,.774,.912,.59,ash,2,tea)
def quarter(B,t,v):
    # Garrison. Spear racks, command drum, banner tower and shield wall.
    if t<2 and v not in [0,3]:
        # Shared army livery, different operations around the parade yard.
        if v==1:
            for i in [-1,1]:
                hall6(B,i*.617,1.59,0,.73,1.245,.493,ash,2,tea,True)
                for j in range(3):
                    B.tube(tea,(i*.617+.192*(j-1),.522,.226),(i*.617+.192*(j-1),1.752,.226),.091)
        elif v==2:
            hall6(B,.201,1.74,0,1.906,.896,.725,indigo,3,tea)
            for j in range(3):
                u=.08+j*.373
                B.tube(verm,(u,.52,.267),(u,.26,.267),.181,n=14)
                B.tube(saffron,(u,.26,.267),(u,.22,.267),.15,n=14)
        elif v==4:
            canvas(B,-.23,1.416,.925,1.59,1.3,flax)
            for j in range(7):
                B.tube(iron,(.209*j-.969,.48,.035),(.209*j-.798,.48,1.009),.032,.009)
            wheel(B,.831,.744,.43,.403)
        elif v==5:
            for j in range(2):canvas(B,.79-j*1.319,1.533-j*.52,.83,.911,1.437,indigo if j else tea)
            for j in range(3):crate(B,.234+j*.323,.339,0,.305)
        elif v==6:
            hall6(B,-.336,1.583,0,1.362,.69,.613,ash,3,tea,True)
            for j in range(5):disc(B,wood2,.752,.62+.296*j,.031,.141,.676)
            for j in range(5):B.box(wood,-.44,.298+.121*j,.046,.75,.109,.082)
        else:
            hall6(B,.249,1.761,0,1.704,.86,.637,tea,3,tea,True)
            for j in [-1,1]:
                B.box(tea,j*.595,.574,.31,.83,.091,.14)
                for k in range(4):beam(B,iron,(j*.591+.18*k-.349,.558,0),(j*.595+.18*k-.195,.558,1.073),.028)
        flag(B,-1.071,.606,1.675,verm)
        if t:screen(B,.17,.133,1.348)
        return
    sg=1 if v%2 else -1
    x=sg*.79
    # A tensioned pavilion with an open split flap and a scalloped valance.
    X=-x*.25;Y=1.997;w=1.101+.086*t;d=.705
    for i in range(24):
        def tent(k,q):
            a=k*pi/12
            return (X+w*cos(a)*(1-.984*q),Y+d*sin(a)*(1-.984*q),.967+(.85+.121*t)*q**1.39)
        m=indigo if i%6!=0 else flax
        for j in range(5):
            a,b,c,e=tent(i,j/5),tent(i+1,j/5),tent(i+1,(j+1)/5),tent(i,(j+1)/5)
            B.mesh(m,[a,b,c,e],[(0,1,2),(0,2,3)])
            if i%3==0:beam(B,flax,a,e,.019)
        a,b=tent(i,0),tent(i+1,0)
        if i not in (17,18):
            B.mesh(flax,[a,b,(*b[:2],.06),(*a[:2],.06)],[(0,1,2,3)])
        B.mesh(verm,[a,b,((a[0]+b[0])/2,(a[1]+b[1])/2,.738)],[(0,1,2)])
        if i%3==0:beam(B,tea,a,(*a[:2],0),.039)
    flag(B,X,Y,2.497+.121*t,verm)
    for a in [-1,1]:
        u=X+a*.391
        beam(B,tea,(u,1.213,0),(u,1.213,1.026),.032)
        lamp(B,u,1.179,.788)
    for j in range(6):
        u=-x+(.103*j-.25)
        B.tube(wood,(u,.588,.024),(u+.126,.588,.96),.019)
        B.tube(iron,(u+.126,.588,.954),(u+.147,.588,1.156),.049,.003)
    B.box(tea,-x,.578,.375,1.061,.077,.095)
    for a in [-1,1]:B.box(tea,-x+.394*a,.578,.26,.054,.151,.52)
    flag(B,x,.537,1.66,verm)
    if v%3==1:canvas(B,-x,.867,.972,1.063,.913,flax)
    if v%3==2:flag(B,-x*1.52,1.593,1.81,indigo)
    if t>=1:
        for a in [-1,1]:
            for j in range(15):
                xx=1.71*a;y=.214+j*.146;h=.509+U(-.03,.033)
                B.tube(wood,(xx,y,0),(xx,y,h),.074)
                B.tube(wood2,(xx,y,h),(xx,y,h+.178),.074,.005)
    if t>=2:
        for a in [-1,1]:
            for j in range(6):
                xx=a*(.616+j*.19)
                B.tube(verm,(xx,.195,.247),(xx,.116,.247),.172,n=12)
                B.tube(gold,(xx,.121,.247),(xx,.069,.247),.067,n=8)
        hall6(B,0,.202,0,.977,.411,.94,ash,2,tea,True)
    if t>=3:
        for a in ([-1,1] if t==4 else [sg]):
            xx=a*1.315
            for i in [-1,1]:
                for j in [-1,1]:beam(B,wood,(xx+.293*i,1.06+.27*j,.02),(xx+.262*i,1.06+.23*j,1.38),.064)
            hall6(B,xx,1.06,1.215,.634,.573,.562,indigo,2,tea,True)
            flag(B,xx,1.06,2.939,verm)
def shops(B,t,v):
    hall6(B,0,2.367,0,2.119+.296*t,.98,.837,terra,5,tea,True)
    if t>=2:hall6(B,0,2.39,1.518,1.657+.19*t,.772,.678,terra,3,tea)
    for j in range(2+(t>0)+(t>2)):
        x=(j-(1+(t>0)+(t>2))/2)*.927;y=1.21-.34*(j%2)
        for a in [-1,1]:beam(B,wood,(x+.415*a,y,0),(x+.415*a,y,.93),.029)
        canvas(B,x,y,.892,.892,.884,[verm,lake,saffron,indigo][j])
        for i in range(3):
            u=x+.274*(i-1)
            crate(B,u,y-.256,.026,.262)
            for q in range(6):B.ball([maple[3],ricegold,leaf[3]][i],u+.068*cos(q),y-.219+.072*sin(q),.332,.052,.053,.063)
    if t>=3:
        for a in [-1,1]:
            for j in range(3):lamp(B,a*1.582,1.539,1.82-j*.268)
    if t==4:ceremonial(B,0,.193,.016,1.65)
def garden(B,t,v):
    a=1 if v else -1
    hall6(B,-.27*a,1.82,0,1.651+.151*t,1.139,.768,ash,3,tea)
    if t>=1:
        court(B,3.591,2.273)
        trees(B,-1.216*a,.687,.68,bloom)
    if t>=2:
        wing=MeshBatch(None);hall6(wing,0,0,0,1.442,.629,.566,ash,3,tea)
        add(B,wing,1.205*a,1.148,0,a*pi/2)
    if t>=3:hall6(B,-.26*a,1.82,1.417,1.652,.82,.617,ash,3,tea)
    if t==4:hall6(B,0,.196,0,1.117,.404,.539,ash,2,tea,True)
    disc(B,stone,.449*a,.751,.008,.21,.231,14)
    disc(B,water,.449*a,.751,.241,.158,.015,14)
    for j in range(4):B.box(pavers[j],0,.146+j*.211,.021,.392,.184,.041)
design={'citadel':sovereign,'government':magistrate,'barracks':quarter,'housing':garden,'market':shops}
def kit(n,t,v=0):
    key=f'R6.{n}.{t+1}.{v}'
    if key in groups:return key
    rng.seed(311+v+sum(map(ord,n)))
    c=collection('R6 | '+key);B=MeshBatch(c)
    design[n](B,t,v);B.finish()
    groups[key]=c;c.use_fake_user=True;scene.collection.children.unlink(c)
    return key
def plant(c,key,u,v,yaw=0,s=1,name=''):
    ob=instance(c,name or key,key,[u,v]);ob.location.z=.056
    ob.rotation_euler.z=math.radians(yaw);ob.scale=(s,)*3
    return ob
def stage():
    rng.seed(627)
    B=layer('Study | Garden of the five seals')
    block(B,jadegrass,800,450,1750,1050,.4,0)
    for u,v,w in [(800,395,379),(539,555,165),(1061,555,165),(636,708,173),(964,708,173)]:
        for j in range(4):
            x,y=world(u+(-1)**j*(w*.5+U(2,19)),v-U(12,106))
            tree(B,x,y,U(.56,.96),0,pick([pine,oak,bloom]))
    for x in (460,1140):
        for y in range(159,842,31):tree(B,*world(x+U(-27,27),y),U(.97,1.64),0,pick([pine,oak]))
    for i in range(21):tree(B,*world(499+i*31,U(155,217)),U(.886,1.726),0,pick([pine,oak,bloom]))
    lane.order=0
    for x in [610,990]:pool(B,x,350,54,178)
    lane(B,[(465,554),(640,561),(800,558),(983,561),(1150,543)],31)
    for x in [682,918]:pool(B,x,477,102,106)
    lane(B,[(800,333),(800,874)],93)
    for x in (736,864):
        for v in range(411,795,63):
            u,y=world(x,v);disc(B,bronze,u,y,.024,.047,.911);lamp(B,u,y,.957)
    for u,v,x,y in [(455,556,642,556),(952,556,1150,542),(455,702,742,702),(860,702,1145,716)]:
        lane(B,[(u,v),(x,y)],24)
    for a in [-1,1]:
        x,y=world(800+a*193,304);willow(B,800+a*184,300,.938)
        for j in range(4):rockery(B,x+U(-.31,.31),y+U(-.46,.46),0,U(.29,.77))
    roundel(B,800,559)
    for a in [-1,1]:
        for v in (445,716):
            x,y=world(800+a*93,v)
            trees(B,x,y,.861,bloom)
    B.finish()
    c=collection('Review | Five prototypes')
    for n,t,u,v,r in [('citadel',4,800,396,0),('government',3,540,535,7),('barracks',4,1065,531,-6),('market',3,626,683,7),('housing',3,969,693,-5)]:
        plant(c,kit(n,t),u,v,r,1 if n=='citadel' else 1.19)
    lens(800,427,854,1100 if draft else 1980,890 if draft else 1602)
    scene.cycles.samples=3 if draft else 36
    for screen6 in bpy.data.screens:
        for area6 in screen6.areas:
            if area6.type=='VIEW_3D':
                area6.spaces.active.region_3d.view_perspective='CAMERA'
                area6.spaces.active.overlay.show_overlays=False
                area6.spaces.active.shading.color_type='MATERIAL'
    render('Five-Seals')
    if not draft:
        scene.render.filepath='//Five-Seals.png'
        bpy.context.preferences.filepaths.save_version=0
        bpy.ops.wm.save_as_mainfile(filepath=str(out/'Five-Seals.blend'),compress=True)
if '--kits' in sys.argv:stage()

# Continuous garden and canal. No land-use rules or progression are stored here.
def bends(x):
    return 420-39*math.cos((x-98)/203)+23*sin(x/109)+4*bell(x,814,202)+62*bell(x,1229,166)
def width(x):return 34+13*sin(x/117)**2+23*bell(x,942,113)+21*bell(x,62,99)
def route(B,points,r=20,m=stonepath):
    route.i+=1
    z=.011+.00034*route.i
    road(B,points,r+5,loess,z)
    road(B,points,r,m,z+.0001)
    for side in [-1,1]:
        for (u,v),(x,y) in zip(points,points[1:]):
            L=math.hypot(x-u,y-v)
            dx=side*(v-y)*r*.44/L;dy=side*(x-u)*r*.44/L
            p=world(u+dx,v+dy);q=world(x+dx,y+dy)
            beam(B,basalt,(*p,z+.001),(*q,z+.001),.028)
def gardenfield(B,u,v,w,h,m,z):
    pts=[]
    for i in range(36):
        a=i*pi/18
        def f(v):return math.copysign(abs(v)**.53,v)
        pts.append((*world(u+w*f(cos(a))*U(.948,1.032),v+h*f(sin(a))*U(.97,1.025)),z))
    B.mesh(m,pts,[tuple(reversed(range(36)))])
def environment():
    rng.seed(341)
    B=layer('I | Districts and courts')
    route.i=0
    block(B,jadegrass,800,450,1770,1030,.52,0)
    dry=mottled('Sun baked parade ground',[(.163,.121,.074),(.34,.248,.143),(.44,.334,.211),(.543,.398,.236)],.97)
    courtstone=mottled('Granite fines',[(.179,.184,.138),(.251,.244,.188),(.32,.305,.244),(.369,.348,.273)],1.09)
    for j,(u,v,w,h,m) in enumerate([
        (260,205,186,136,courtstone),(421,202,122,94,courtstone),
        (1202,210,196,118,loess),(1412,208,121,127,courtstone),
        (392,633,258,102,dry),(306,734,225,107,dry),(520,782,173,66,loess),
        (1210,633,204,100,courtstone),(1410,642,132,171,dry),(1112,774,161,84,loess)]):
        gardenfield(B,u,v,w,h,m,.002+.0005*j)
    # These streets bind shared yards, rather than ending at each individual plot.
    for xy,w in [
        ([(44,235),(200,215),(291,242),(412,271),(579,243),(632,236)],26),
        ([(278,80),(290,242),(249,331),(295,406),(293,484),(297,626),(312,750),(269,878)],19),
        ([(103,333),(240,335),(396,362),(556,358),(600,342),(726,329)],15),
        ([(993,255),(1122,241),(1251,258),(1412,207),(1603,238)],25),
        ([(1235,86),(1232,255),(1186,347),(1197,450),(1215,646),(1233,774),(1261,883)],18),
        ([(880,329),(972,342),(1080,371),(1193,350),(1285,351),(1516,312)],16),
        ([(67,618),(311,645),(517,658),(647,681),(808,680)],27),
        ([(74,756),(282,758),(472,744),(623,748),(680,816)],14),
        ([(465,540),(469,667),(474,749),(457,872)],15),
        ([(809,682),(1007,681),(1134,658),(1272,659),(1405,612),(1578,599)],31),
        ([(1325,535),(1327,647),(1389,752),(1451,868)],17),
        ([(1124,666),(1099,727),(1003,702),(959,819),(1010,849)],13),
        ([(1008,849),(1142,855),(1354,746),(1520,769)],16)]:
        route(B,xy,w)
    # Inner precinct on a stepped granite plinth. Side cloisters frame the axis.
    for j,m in enumerate([bluish,pavers[1],stonepath]):
        block(B,m,800,211,431-j*8,246-j*7,.09,.026+.009*j)
    for a in [-1,1]:
        u=800+198*a
        for j in range(3):pavilion(B,*world(u,146+64*j),.04,2.526,.536,.613,ash,verm,True,4,pi/2)
        for v in (123,269):hall6(B,*world(u,v),.044,1.343,1.069,1.267,glaze,3,verm,True)
        for v in [365,607,775]:
            pool(B,800+a*105,v,58,44 if v<500 else 76)
        for v in (333,411,568,652,743,809):
            x,y=world(800+a*56,v)
            disc(B,bronze,x,y,.062,.104,1.026,12);finial(B,x,y,1.066,.603)
        for v in (161,230,287):trees(B,*world(800+a*161,v),.794,bloom if v==230 else pine)
    for lo,hi in [(298,450),(503,936)]:
        block(B,bluish,800,(lo+hi)/2,104,hi-lo,.061,.051)
        for j in range((hi-lo)//12):
            for i in range(6):block(B,pick(pavers),760+16*i,lo+j*12+6,15.91,11.92,.047,.067)
        for a in [-1,1]:
            x,y=world(800+a*51,lo);u,v=world(800+a*51,hi)
            fence(B,x,y,u,v,.063)
    roundel(B,800,680)

    for u,v in [(290,220),(455,284),(1090,258),(1230,278),(232,627),(1253,692),(1332,736)]:
        x,y=world(u,v)
        disc(B,tea,x,y,0,.052,1.19)
        B.box(tea,x,y,1.191,.774,.094,.076);eaves(B,x,y,1.249,1.014,.423,.148,ash)
        for a in [-1,1]:lamp(B,x+.297*a,y,1.046)
    B.finish()
    B=layer('II | Silk water • quays, bridges and moored boats')
    deep=mottled('Jade depths',[(.009,.064,.09),(.008,.14,.167),(.013,.211,.226),(.036,.282,.277)],.91,.27)
    for j,m in enumerate([bluish,stone,shoal,azurite,deep]):
        pairs=[]
        for x in range(-24,1632,4):
            y=bends(x);w=width(x)+[8,6,2,-2,-9][j]
            pairs.append(((x,y-w),(x,y+w)))
        ribbon(B,m,pairs,.079+j*.007)
    for i in range(645):
        u=U(0,1600);v=bends(u)+U(-1,1)*(width(u)-3)
        x,y=world(u,v)
        if abs(v-bends(u))>width(u)-14:
            disc(B,pick(oak[1:4]),x,y,.117+U(0,.01),U(.06,.174),.009,10)
            if i%3==0:B.ball(bloom[3],x,y,.164,.084,.075,.087)
        else:B.ball(cream,x,y,.107,U(.043,.263),.012,.003)
    for u in [295,1200]:
        bridge(B,u,bends(u),2*width(u)+40,42)
    for off in [0,-47,47]:bridge(B,800+off,bends(800),2*width(800)+52,53 if not off else 27,True)
    for u in [1260,1352,1456]:
        v=bends(u)+width(u)+4
        for i in range(17):block(B,wood2,u,v+i*3.4-24,52,3.24,.154,.203)
        for a in [-1,1]:
            for b in [-1,1]:disc(B,bark,*world(u+a*23,v+21*b),.037,.084,.452)
        for i in range(4):crate(B,*world(u-15+10*i,v+14),.211,.302)
    for u,a in [(173,-.11),(515,-.425),(1036,.23),(1420,-.27)]:sampan(B,u,bends(u),a,1.17)

    for u,v in [(290,220),(455,284),(1090,258),(1230,278),(232,627),(1253,692),(1332,736)]:
        x,y=world(u,v)
        disc(B,tea,x,y,0,.052,1.19)
        B.box(tea,x,y,1.191,.774,.094,.076);eaves(B,x,y,1.249,1.014,.423,.148,ash)
        for a in [-1,1]:lamp(B,x+.297*a,y,1.046)
    B.finish()
    B=layer('III | Enclosure • battlements and sentries')
    for v in [74,922]:
        for i in range(55):
            u=17+i*29
            if v>800 and abs(u-800)<87:continue
            block(B,cliff,u,v,29.04,30,1.194,1.19)
            for k in [-1,1]:block(B,bluish,u+k*7.25,v-10,9,7,.34,1.504)
            block(B,stone,u,v+13,29,4,.165,1.256)
    for u in [34,1566]:
        for j in range(28):
            v=99+j*29
            if abs(v-bends(u))<width(u)+16:continue
            block(B,cliff,u,v,27,29.04,1.133,1.115)
            for k in [-1,1]:block(B,bluish,u-8,v+7*k,7,9,.33,1.439)
    for u in [65,339,1254,1535]:
        hall6(B,*world(u,85),.966,1.452,1.04,.81,glaze,3,tea,True)

    B.finish()
    B=layer('IV | Windbreaks, flowering apricots and willows')
    for i in range(74):
        x,y=world(U(-30,1630),U(-5,57))
        rockery(B,x,y,.056,U(.41,1.342));trees(B,x,y,U(.825,1.752),pick([oak,pine,pine]))
    for a in [-1,1]:
        for j in range(32):
            u=800+a*U(739,823);v=U(68,938)
            if abs(v-bends(u))>width(u)+2:trees(B,*world(u,v),U(.756,1.786),pick([pine,oak]))
    for i in range(287):
        u=U(23,1576)
        if min(abs(u-k) for k in [295,1200,1086,1352,1456])<31 or abs(u-800)<68:continue
        v=bends(u)+pick([-1,1])*(width(u)+U(5,18))
        x,y=world(u,v)
        rockery(B,x,y,.072,U(.142,.374))
        crown(B,x,y,.164,U(.165,.328),pick([pine,oak]))
    for u,v in [(111,370),(353,369),(663,401),(987,398),(1492,342),(357,469),(673,553),(938,563),(1492,497)]:willow(B,u,v,U(.941,1.316))
    for j,(u,v) in enumerate([(113,145),(271,147),(488,244),(553,135),(87,272),(322,322),(442,361),(659,351),(931,385),
        (1032,175),(1264,124),(1520,193),(1398,285),(1125,333),(606,553),(89,532),(242,544),(475,572),(282,857),(677,855),
        (966,677),(1139,737),(1265,570),(1350,844),(367,457),(202,503),(453,491),(72,661),(196,695),(458,795),(622,696),(977,614),(1281,601),(1360,133),(1300,827),(380,881),(1323,381),(257,286),(1128,340),(1509,535),(924,750),(704,806)]):
        for i in range(3):
            x,y=world(u+U(-24,24),v+U(-15,15))
            rockery(B,x,y,.02,U(.171,.449))
            trees(B,x,y,U(.52,1.255),bloom if i==1 and j%2==0 else pick([oak,pine]))
    for u,v in [(89,504),(172,664),(81,775),(223,838),(342,545),(450,806),(550,511),(471,636),(649,705),(600,880),(977,824),(1450,657),(1164,745),(1180,127),(1432,255),(292,340),(1277,580),(357,188)]:
        x,y=world(u,v)
        for i in range(6):
            xx=x+U(-.64,.64);yy=y+U(-.32,.32)
            rockery(B,xx,yy,.053,U(.15,.342));crown(B,xx,yy,.203,U(.19,.413),pine if i%2 else oak)
    for j in range(181):
        x,y=world(U(36,1560),U(84,880))
        for k in range(5):tuft(B,x+U(-.28,.28),y+U(-.19,.19),.007,U(.043,.149))
    B.finish()
    B=layer('V | Foreground garden')
    for u in [38,197,527,684,931,1219,1367,1515,1589]:
        for i in range(4):trees(B,*world(u+U(-41,41),U(900,957)),U(.78,1.541),pick([oak,pine,bloom]))
    B.finish()

def show(c,visible):
    c.hide_render=c.hide_viewport=not visible
def build():
    environment()
    lens(800,450,1600,1600,900)
    inspect={}
    for name in ['filled','developed','fresh']:
        c=collection('Inspect | '+name);inspect[name]=c
        for p,r in snapshots[name]['plots'].items():
            if not r or not r['level']:continue
            u,v,a=anchors[p]
            n=r['buildingId']
            if n in design:
                t=sum(r['level']>=i for i in cfg['studyLevels'])-1
                key=kit(n,t,variants[p] if n=='barracks' else int(p=='i6'))
            else:
                key=lookup(p,r);_,t,b=key.split('-')
                master(n,int(t)-1,int(b))
            scale={'citadel':1.162,'b-government':1.31,'b-barracks':1.161,'b-skirmisher':1.318,'b-housing':1.202,'i6':1.08,'wall':1.31}.get(p,1.17 if n!='barracks' else .98)
            obj=plant(c,key,u,v,a,scale,p+' | '+n+' '+str(r['level']))
            obj['site']=p;obj['level']=r['level']
        show(c,False)
    show(inspect['filled'],True)
    if draft:
        render('Layout')
        return
    for n in design:
        for t in range(5):kit(n,t)
    files=[entry,r5,base,shared,layout,layout.with_name('golden-layout.json'),layout.with_name('imperial-r5.json'),Path(sys.argv[sys.argv.index('--')+2])]
    for f in files:bpy.data.texts.new(f.name).write(f.read_text())
    scene['Guide']='Show one Inspect state at a time. R6 collections hold five prototypes × five stages. R5 context only. No save writes.'
    scene['Optics']='Inner I study only. 44 degrees from vertical, 50 world units, 16:9 orthographic.'
    bpy.context.preferences.filepaths.save_version=0
    for scr in bpy.data.screens:
        for ar in scr.areas:
            if ar.type=='VIEW_3D':
                ar.spaces.active.region_3d.view_perspective='CAMERA'
                ar.spaces.active.overlay.show_overlays=False
                ar.spaces.active.shading.color_type='MATERIAL'
    gallery=collection('Study | Progression • I to V')
    G=MeshBatch(gallery)
    block(G,stonepath,800,450,1800,1160,.42,.043)
    for idx,n in enumerate(['citadel','government','barracks','market','housing']):
        v=[286,457,620,789,956][idx]
        for t in range(5):
            x=800+(t-2)*290
            plant(gallery,kit(n,t),x,v,0,.831 if idx==0 else 1.245)
        block(G,bronze,800,v+11,1600,1.48,.009,.05)
    G.finish()
    show(gallery,False)
    scene.render.filepath='//Inner-I.png'
    lens(800,450,1600,3200,1800)
    for name,c in inspect.items():
        assert len(c.objects)==sum(1 for r in snapshots[name]['plots'].values() if r and r['level'])
        for obj in c.objects:
            x,y,_=anchors[obj['site']]
            u,v=pixel((*world(x,y),0))
            assert abs(u-2*x)+abs(v-2*y)<.01
    assert len(set(anchors))==30
    scene.cycles.samples=32
    bpy.data.libraries.write(str(out/'Trieu-Ca-materials.blend'),set(bpy.data.materials),fake_user=True,compress=True)
    bpy.ops.wm.save_as_mainfile(filepath=str(out/'Trieu-Ca-R6.blend'),compress=True)
    for name,c in inspect.items():
        show(c,True)
        sz=2560 if name=='filled' else 1600
        lens(800,450,1600,sz,sz*9//16)
        scene.cycles.samples=24 if name=='filled' else 16
        render(name)
        show(c,False)
    for b in lands:show(b,False)
    show(gallery,True)
    lens(800,510,1490,2384,1568)
    scene.cycles.samples=20
    render('Progression')
if '--kits' not in sys.argv:build()
