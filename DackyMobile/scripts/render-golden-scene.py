"""Dacky • Triều Ca | Inner I. blender -b -P scripts/render-golden-scene.py -- OUTPUT SNAPSHOTS [--study]
A single orthographic stage. District, modules and Cycles contact receivers use the same optics.
"""
from pathlib import Path
path=Path(__file__).resolve()
shared=path.with_name('render-outer-city-3d.py')
helpers,sep,_=shared.read_text(encoding='utf8').partition('# Render once per projection.')
assert sep
exec(compile(helpers,str(shared),'exec'))
layout=path.parents[1]/'art-masters/imperial-masterplan/golden-layout.json'
plan=json.loads(layout.read_text());lots=plan['anchors']
snapshots=json.loads(Path(sys.argv[sys.argv.index('--')+2]).read_text())
study='--study' in sys.argv
scene.cycles.max_bounces=2
scene.cycles.samples=3 if study else 16
scene.cycles.use_adaptive_sampling=True
scene.cycles.adaptive_threshold=.078
scene.view_settings.exposure=.62
sun=bpy.data.objects['Warm late morning sun']
sun.location=(-11,-8,19);sun.rotation_euler=(-sun.location).to_track_quat('-Z','Y').to_euler()
sun.data.angle=.18;sun.data.energy=4.05;sun.data.color=(1,.821,.595)
bg.inputs[0].default_value=(.46,.64,.92,1);bg.inputs[1].default_value=.61
glaze=material('Midnight blue • ceramic',(.016,.055,.094),.36)
ridge=material('Glazed ridge',(.052,.139,.178),.35)
verdigris=material('Jade copper',(.014,.172,.152),.41)
mint=material('Celadon highlights',(.088,.329,.255),.38)
terra=material('Oxide ceramic',(.283,.066,.017),.52)
rust=material('Fired clay',(.493,.136,.032),.48)
imperial=material('Imperial ochre glaze',(.681,.241,.022),.32)
sunset=material('Honey glaze',(.938,.473,.062),.29)
chalk=material('Lime plaster',(.767,.664,.471),noise=(14,.06))
porcelain=material('Ivory baluster',(.729,.691,.57),noise=(22,.034))
lacquer=material('Seal lacquer',(.38,.022,.008),.45)
flax=material('Waxed linen',(.67,.48,.248),noise=(18,.047))
ink=material('Roof recesses',(.009,.021,.029))
bluish=material('Etched dark stone',(.092,.153,.151),noise=(25,.06))
moss=mottled('Garden greens',[(.022,.079,.045),(.086,.177,.072),(.184,.271,.097),(.255,.287,.112),(.351,.315,.141)],.63)
loess=mottled('Trampled clay',[(.202,.158,.091),(.373,.278,.138),(.447,.373,.193)],1.7)
pavers=colors('Reclaimed limestone',[(.43,.383,.292),(.444,.405,.31),(.485,.43,.34),(.46,.395,.31),(.492,.456,.36)])
dye=colors('Canopy',[(.072,.13,.21),(.536,.117,.026),(.212,.309,.213),(.716,.413,.081)])
def block(B,m,u,v,w,d,h,z,ang=0):
    B.box(m,*world(u,v),z-h/2,w/32,d/(32*proj),h,ang)
def add(B,child,x,y,z=0,a=0,s=1):
    c,t=cos(a)*s,sin(a)*s
    for m,(vs,fs) in child.b.items():
        B.mesh(m,[(x+c*u-t*v,y+t*u+c*v,z+w*s) for u,v,w in vs],fs)
def disc(B,m,x,y,z,r,h=.05,n=28):
    B.tube(m,(x,y,z),(x,y,z+h),r,n=n)
def trim(m):
    return {glaze:ridge,imperial:sunset,verdigris:mint,terra:rust,slate:stone}.get(m,tile)
def roofed(B,x,y,z,w,d,h,m):
    roof_form(B,x,y,z,w,d,h,m,trim(m))
    # Dark soffit and pale carved fascia under the tile line.
    B.box(bark,x,y,z+.035,w*.93,d*.94,.091)
    for s in [-1,1]:
        B.box(gold,x,y+s*d*.471,z+.045,w*.93,.032,.025)
def pavilion(B,x,y,z,w,d,h,m=glaze,timber=lacquer,openwork=False,bays=3,angle=0):
    P=MeshBatch(None)
    P.box(bluish,0,0,.055,w+.21,d+.17,.11)
    P.box(pavers[3],0,0,.137,w+.23,d+.215,.068)
    f=-d/2
    if not openwork:
        P.box(chalk,0,.04,.151+h*.5,w-.11,d-.08,h)
        for i in range(bays):
            u=w*((i+.5)/bays-.5);a=w/bays
            P.box(bark,u,f,.18+h*.47,a*.86,.06,h*.9)
            if i!=bays//2:
                P.box(flax,u,f-.039,.18+h*.53,a*.77,.03,h*.51)
                for k in range(-2,3):P.box(timber,u+k*.14*a,f-.068,.18+h*.53,.019,.018,h*.56)
                P.box(wood,u,f-.079,.18+h*.53,a*.81,.014,.028)
            else:
                for k in [-1,1]:
                    P.box(timber,u+k*a*.205,f-.046,.176+h*.41,a*.361,.04,h*.768)
                    P.ball(gold,u+k*.045,f-.078,h*.44+.133,.021,.023,.022)
        for a in [-1,1]:
            for j in range(2):P.box(timber,a*w*.485,(j-.5)*d*.39,.18+h*.5,.049,.046,h)
    for i in range(bays+1):
        u=w*(i/bays-.5)
        for v in (f-.046,-f):
            P.box(stone,u,v,.22,.14,.14,.14)
            P.tube(timber,(u,v,.23),(u,v,.16+h),.052,.043,n=9)
            for j in range(3):P.box(gold if j==1 else timber,u,v,h+.036+j*.061,.14+j*.061,.142+j*.056,.054)
    P.box(timber,0,f-.064,h+.089,w+.13,.127,.126)
    P.box(gold,0,f-.14,h+.095,min(w*.47,.52),.029,.159)
    P.box(jade,0,f-.16,h+.095,min(w*.42,.48),.02,.123)
    roofed(P,0,0,h+.194,w+.43,d+.441,.275+.091*w,m)
    add(B,P,x,y,z,angle)
jade=material('Imperial jade',(.015,.129,.136),.34)
def stair(B,x,y,w,n,mat=pavers[2],dz=.067):
    for j in range(n):B.box(mat,x,y+j*.113,(j+1)*dz/2,w,.123,(j+1)*dz)
    for a in [-1,1]:
        u=x+a*w*.49
        beam(B,porcelain,(u,y-.059,.061),(u,y+n*.113,n*dz+.08),.065)
def fence(B,x1,y1,x2,y2,z=0,m=porcelain):
    n=max(1,math.ceil(math.hypot(x2-x1,y2-y1)/.44))
    for j in range(n+1):
        x=x1+(x2-x1)*j/n;y=y1+(y2-y1)*j/n
        B.box(m,x,y,z+.155,.078,.081,.31);B.ball(m,x,y,z+.346,.057,.057,.072)
    for h in (.085,.232):beam(B,m,(x1,y1,z+h),(x2,y2,z+h),.031)
def crate(B,x,y,z=0,s=.42):
    B.box(wood2,x,y,z+.42*s,s,s*.86,.84*s)
    for a in [-1,1]:
        B.box(bark,x+a*.31*s,y,z+.426*s,.046,.91*s,.896*s)
        B.box(wood,x,y+a*.42*s,z+.79*s,s,.04,.042)
def screen(B,x,y,length):
    B.box(cliff,x,y,.104,length,.16,.21)
    B.box(chalk,x,y,.39,length,.137,.428)
    B.box(glaze,x,y,.614,length+.134,.26,.095)
    for i in range(int(length*7)):
        B.box(ridge,x-length*.48+i*.142,y,.673,.044,.28,.044)
def canvas(B,x,y,z,w,d,m):
    for k in (-1,1):
        for l in (-1,1):beam(B,wood,(x+k*w*.45,y+l*d*.41,0),(x+k*w*.45,y+l*d*.41,z),.023)
    for j in range(6):
        u=x+w*(j/6-.5);v=u+w/6
        for a in (-1,1):
            mat=ivory if j%2 else m
            B.mesh(mat,[(u,y,z+.21),(v,y,z+.21),(v,y+a*d/2,z),(u,y+a*d/2,z)],[(0,1,2,3)])
            B.box(mat,(u+v)*.5,y+a*d/2,z-.049,w/6,.027,.11)
def target(B,x,y,h):
    for a in (-1,1):beam(B,wood,(x+a*.183,y,.01),(x,y,h),.028)
    for j,m in enumerate([wood2,ivory,lacquer,ivory,red]):
        B.tube(m,(x,y-.024*j,h),(x,y-.024*j-.025,h),.241-.046*j,n=20)
def shrine(B,x,y,z,s,m):
    P=MeshBatch(None)
    for i in range(8):
        a=i*pi/4
        P.tube(red,(.53*cos(a),.53*sin(a),0),(.53*cos(a),.53*sin(a),.83),.044)
    for j in range(3):
        r=.982-.118*j
        h=.792+.437*j
        for k in range(8):
            def pt(i,t):
                a=pi*i/4
                return ((r-.596*t)*cos(a),(r-.596*t)*sin(a),h+.44*t*t+.065*(1-t))
            P.mesh(m,[pt(k,0),pt(k+1,0),pt(k+1,1),pt(k,1)],[(0,1,2,3)])
            beam(P,lightgold,pt(k,0),pt(k,1),.023);beam(P,gold,pt(k,0),pt(k+1,0),.043)
        disc(P,lacquer,0,0,h+.27,.405,.25,8)
    P.tube(lightgold,(0,0,2.07),(0,0,2.88),.261,.018,12)
    add(B,P,x,y,z,0,s)
def trees(B,x,y,size,pal=pine):
    tree(B,x,y,size,.038,pal)
    for i in range(4):tuft(B,x+U(-.23,.23),y+U(-.15,.15),.023,U(.08,.18))
def palace(B,k):
    # Broad marble dais, bronze lion finials, layered main hall and flanking galleries.
    for i in range(3):
        B.box(bluish,0,2.56,.098+.183*i,6.22-.31*i,2.77-i*.14,.18)
        B.box(porcelain,0,2.56,.183+i*.183,6.26-i*.31,2.83-i*.14,.062)
    stair(B,0,.17,2.2,11,porcelain,.053)
    for i in range(11):B.box(red,0,.17+i*.113,.065+i*.053,1.03,.125,.023)
    pavilion(B,0,2.73,.58,3.6,1.53,1.04,imperial,lacquer,False,5)
    if k>0:pavilion(B,0,2.76,2.06,2.69,1.06,.49,imperial,lacquer)
    if k==2:roofed(B,0,2.76,3.24,2.26,1.36,.48,imperial)
    for a in (-1,1):
        pavilion(B,a*2.57,1.77,.5,.96,1.02,.62,glaze if k==0 else imperial,angle=-a*.136)
        if k>0:pavilion(B,a*2.44,3.45,.56,.95,.968,.56,glaze)
        fence(B,a*1.12,1.23,a*2.996,1.23,.55)
        for j in range(3):
            B.box(porcelain,a*1.156,.24+.394*j,.155+.17*j,.18,.188,.38)
            B.ball(gold,a*1.156,.24+.394*j,.379+.17*j,.123,.125,.146)
        if k==2:flag(B,a*3.04,1.48,2.23,silk)
        trees(B,a*3.36,2.94,.8,pine)
        lamp(B,a*1.42,1.71,1.43)
def gate(B,k):
    for a in [-1,1]:
        B.box(cliff,a*1.65,1.18,.595,1.966,1.398,1.19)
        for i in range(5):
            for j in range(3):
                B.box(pick([stone,bluish,rock]),a*(.768+.38*i),.474,.245+j*.346,.357,.069,.315)
        for j in range(5):B.box(stone,a*(.84+.39*j),.49,1.28,.21,.2,.26)
        if k>0:pavilion(B,a*2.039,1.19,1.2,.88,.82,.44,glaze)
        if k==2:flag(B,a*1.65,.466,2.232,lacquer)
        lamp(B,a*.728,.334,1.209)
    B.box(wood,0,1.13,1.29,3.16,1.4,.253)
    pavilion(B,0,1.21,1.41,2.21,1.14,.732,vermilionRoof if k==2 else glaze)
    if k==2:roofed(B,0,1.23,2.907,1.831,1.008,.418,imperial)
vermilionRoof=terra
def module(name,k,v):
    B=MeshBatch(None);T=k>0;high=k==2
    # All gates face the local street. Add bays, gallery floors or productive equipment, never scale a completed sprite.
    if name=='citadel':palace(B,k);return B
    if name=='wall':gate(B,k);return B
    if name=='works':
        for a in (-1,1):
            for b in (.45,1.77):
                B.tube(wood,(a*.876,b,0),(a*.876,b,1.08),.049)
                B.box(wood,a*.864,1.11,.76,.088,1.51,.084)
                beam(B,wood,(a*.876,b,.23),(-a*.876,b,.94),.028)
        for j in range(7):B.box(wood2,(j-3)*.287,1.11,.19,.254,1.427,.087)
        for i in range(3):B.box(wood2,.712,.294,.056+i*.089,.743,.079,.073)
        canvas(B,-.517,1.486,1.152,1.136,1.006,dye[1]);return B
    if name=='government':
        pavilion(B,0,1.43,0,2.21,1,.852,glaze,bays=5)
        if T:pavilion(B,0,1.45,1.318,1.61,.72,.401,glaze)
        for a in (-1,1):
            B.tube(lacquer,(a*.853,.393,0),(a*.853,.393,1.01),.063)
            lamp(B,a*.853,.393,1.01)
            if high:screen(B,a*.926,.264,.64)
        stair(B,0,.33,.96,5)
    elif name=='academy':
        pavilion(B,0,1.677,0,1.827,.746,.817,verdigris,wood)
        for a in (-1,1):
            pavilion(B,a*.856,.927,0,.639,.411,.526,glaze,wood,True,2,pi/2)
        if T:pavilion(B,0,1.687,1.251,1.13,.478,.529,verdigris)
        if high:flag(B,-1.063,.282,1.32,dye[0])
        B.box(porcelain,0,.811,.295,.297,.144,.59);B.box(bluish,0,.73,.34,.186,.019,.299)
    elif name=='altar':
        for i in range(3):disc(B,porcelain if i!=1 else gold,0,1.146,.11*i,1.08-i*.13,.112,12)
        shrine(B,0,1.146,.33,.81+k*.116,glaze if not high else verdigris)
        for a in [-1,1]:
            disc(B,gold,a*.807,.471,0,.083,1.021)
            B.ball(fire,a*.807,.471,1.104,.077,.077,.163)
    elif name=='embassy':
        pavilion(B,0,1.31,0,1.657,.826,.718,terra,wood)
        if T:roofed(B,0,1.31,1.399,1.528,1.026,.35,terra)
        for a in (-1,1):
            flag(B,a*.979,.393,1.31+.18*k,red if a==1 else jade)
            if high:fence(B,a*.966,.351,a*.966,1.63)
            else:disc(B,stone,a*.979,.393,0,.134,.146,8)
    elif name=='manor':
        pavilion(B,-.342,1.473,0,1.22,.923,.848,verdigris)
        pavilion(B,.738,.917,0,.68,.678,.61,glaze,bays=2,angle=-.272)
        if T:roofed(B,-.34,1.47,1.46,1.31,.956,.389,verdigris)
        if high:screen(B,-.508,.305,1.038)
        trees(B,-.954,.747,.541,bloom)
    elif name=='hostel':
        pavilion(B,0,1.397,0,1.674,.922,.671,terra,wood)
        pavilion(B,-.163,1.406,1.014,1.118+.152*k,.668,.505,glaze,wood)
        canvas(B,.158,.646,.552,1.594,.573,lacquer)
        for i in range(2+k):lamp(B,-.634+.422*i,.322,.55)
    elif name=='market':
        pavilion(B,0,1.677,0,1.926,.558,.74,terra,wood,True,4)
        for a in [-1,1]:
            canvas(B,a*.574,.76,.67,.977,.683,dye[(k+(a+1)//2)%4])
            for i in range(3):
                B.box(wood,a*.574+.275*(i-1),.527,.197,.261,.33,.39)
                B.ball(pick([ricegold,silk,leaf[-1]]),a*.574+.275*(i-1),.527,.426,.108,.121,.084)
        if T:crate(B,-1.035,1.02,0,.305)
        if high:flag(B,1.021,.342,1.321,amber)
    elif name=='granary':
        for a in [-1,1]:granary(B,a*.583,1.361+.24*a,.412,.722+.182*k)
        for j in range(3+k):B.ball(flax,.149*j-.385,.451,.141,.167,.22,.131)
        if high:canvas(B,.516,.44,.636,.954,.48,dye[3])
    elif name=='storehouse':
        for i in range(2):
            pavilion(B,.539*(2*i-1),1.302+.086*i,0,1.168,.611,.649+.127*k,slate,wood,False,2,pi/2)
        for i in range(2+k):crate(B,-.763+.43*i,.37,0,.372)
        if T:crate(B,-.494,.37,.321,.313)
    elif name=='housing':
        pavilion(B,-.414,1.511,0,1.246,.757,.518,slate,wood,angle=.16)
        pavilion(B,.631,.869,0,.755,.577,.51,terra,wood,angle=-.26)
        if T:screen(B,-.598,.369,.89)
        if high:pavilion(B,-.418,1.52,.872,.795,.456,.377,slate,wood)
        for x in [-.92,.11]:B.tube(wood,(x,.593,0),(x,.593,.588),.024)
        for j in range(4):B.box(dye[j],-.835+.233*j,.593,.439,.188,.035,.31)
    elif name=='clinic':
        pavilion(B,-.257,1.478,0,1.518,.811,.688,verdigris,wood)
        for j in range(3):
            x=-.771+.392*j
            B.box(wood,x,.613,.06,.34,.592,.099)
            for i in range(7):tuft(B,x+U(-.11,.11),.444+.066*i,.116,.112,pine if j==1 else oak)
        trees(B,.858,1.197,.74,bloom)
        for j in range(k+1):disc(B,ivory,.663+j*.131,.413,.02,.084,.21)
        if high:roofed(B,-.257,1.478,1.361,1.27,.821,.29,verdigris)
    elif name=='foundry':
        pavilion(B,-.549,1.43,0,.89,.74,.718,slate,wood,True,2)
        for i in range(1+int(T)):
            x=.449+i*.446;y=1.16+i*.573;h=1.21+.188*k-.288*i
            B.tube(cliff,(x,y,0),(x,y,h),.544-i*.196,.226-i*.062,14)
            for j in range(4):
                r=(.551-i*.188)*(1-j*.22)+(.233-i*.061)*j*.22
                disc(B,iron,x,y,.22*j*h,r,.058)
            disc(B,fire,x,y,h,.204-i*.063,.012)
            B.box(fire,x,y-.469,.214,.276,.081,.285)
        for j in range(3+2*k):B.box(copper,-.938+.317*(j%3),.534,.094+.116*(j//3),.293,.25,.105)
    elif name=='caravan':
        pavilion(B,-.475,1.619,0,1.161,.681,.677,terra,wood,True)
        for i in range(1+int(T)):
            x=.46-i*1.05;y=.996-i*.35
            B.box(wood2,x,y,.333,.891,.589,.127)
            for j in range(10):
                a=j*pi/10;b=(j+1)*pi/10
                def pt(t,d):return (x+.453*cos(t),y+d,.422+.427*sin(t))
                B.mesh(ivory if j%3 else dye[3],[pt(a,-.32),pt(b,-.32),pt(b,.32),pt(a,.32)],[(0,1,2,3)])
            for a in [-1,1]:wheel(B,x+a*.281,y-.253,.236,.211)
        if high:flag(B,.968,.58,1.386,terra)
    elif name=='workshop':
        pavilion(B,-.41,1.369,0,1.117,.863,.68,slate,wood,True)
        wheel(B,.491,.798,.569,.545)
        for i in range(2+k):B.tube(wood2,(-1.076,.385,.089+i*.121),(-.18,.385,.089+i*.121),.065)
        if T:derrick(B,.531,1.591,1.387+.15*k,.583)
    elif name=='watch':
        for a in [-1,1]:
            for b in [-1,1]:
                beam(B,wood,(a*.5,1.16+b*.5,0),(a*.374,1.16+b*.372,1.82),.071)
                beam(B,wood2,(a*.44,1.16+b*.44,.43),(-a*.397,1.16+b*.397,1.59),.046)
        pavilion(B,0,1.16,1.527,1.062,.9,.636,glaze,lacquer,True)
        if T:flag(B,.629,1.079,2.62,red)
        if high:roofed(B,0,1.16,2.823,1.184,.996,.312,glaze)
    elif name=='barracks':
        # Rotated drill court, paired dormitories, command post or longhouse.
        if v==0:pavilion(B,0,1.62,0,1.898,.676,.61,glaze,wood,bays=4)
        elif v==1:
            for a in [-1,1]:pavilion(B,a*.581,1.278,0,1.013,.561,.579,glaze,wood,False,2,pi*.5+a*.108)
        elif v==2:
            pavilion(B,-.38,1.26,0,1.462,.788,.75,glaze,wood,angle=.12)
            canvas(B,.697,.881,.635,.758,.787,dye[0])
        else:
            pavilion(B,.425,1.452,0,1.28,.74,.586,glaze,wood,angle=-.22)
            pavilion(B,-.768,.961,0,.772,.412,.57,slate,wood,True,2,pi*.52)
        if T:screen(B,.635,.285,.814)
        if high:flag(B,.935,.457,1.62,lacquer)
        flag(B,-.918,.485,1.29+.13*k,red)
        for i in range(4):
            x=-.59+.158*i
            beam(B,bark,(x,.373,0),(x+.087,.373,.724),.015)
            B.tube(iron,(x+.082,.373,.721),(x+.129,.373,.931),.047,.002,6)
        B.box(wood2,-.371,.367,.32,.663,.082,.097)
    elif name=='training':
        disc(B,loess,0,1.136,0,1.025,.052,20)
        for i in range(3):
            a=i*2*pi/3
            x=.596*cos(a);y=1.147+.584*sin(a)
            disc(B,wood,x,y,.05,.076,.921,9);B.box(wood2,x,y,.667,.616,.093,.081,a)
            disc(B,lacquer,x,y,.878,.106,.105)
        for a in [-1,1]:flag(B,a*.945,1.339,1.372+k*.181,dye[1])
        if T:fence(B,-.761,1.912,.761,1.912,0,wood)
        if high:canvas(B,0,1.888,1.01,1.9,.39,dye[1])
    elif name=='skirmisher':
        for i in range(3):
            target(B,(i-1)*.742,1.583,.667+.16*(i%2))
            for j in range(3):B.box(pavers[3],(i-1)*.742,.335+.313*j,.033,.38,.148,.046)
        if T:roofed(B,0,1.711,1.233,2.27,.65,.246,glaze)
        for a in [-1,1]:flag(B,a*1.056,.532,1.18,red if high else flax)
    elif name=='stable':
        pavilion(B,0,1.56,0,1.842,.761,.667,terra,wood,True,4)
        for a in [-1,1]:fence(B,a*.975,.27,a*.975,1.264,0,wood)
        fence(B,-.975,.27,.975,.27,0,wood)
        for j in range(1+k):
            x=-.579+j*.557
            B.ball(wood2 if j!=1 else chalk,x,.942,.473,.136,.31,.146)
            B.tube(wood,(x,.849,.49),(x,.617,.706),.096,.076)
            B.ball(wood,x,.561,.727,.083,.151,.071)
            for a in [-1,1]:
                for b in [-1,1]:beam(B,bark,(x+a*.074,.943+b*.199,.401),(x+.091*a,.961+b*.237,.019),.026)
    else:raise ValueError(name)
    # Small individual footings and shared doorway cadence instead of a base slab.
    for i in range(2):B.box(pick(pavers),0,.033+.131*i,.019,.47,.121,.039)
    for i in range(11):
        a=i*2.4;tuft(B,(1.036+U(-.1,.1))*cos(a),1.17+.762*sin(a),0,U(.045,.145))
    if T and name in ('housing','manor','government','clinic','academy','embassy'):
        B.box(gold,.756,.241,.12,.243,.22,.234)
        B.ball(leaf[2],.756,.241,.344,.179,.175,.177)
    return B
def pool(B,u,v,w,d):
    # Chamfered lotus courts, with stepped stone coping and islands.
    for i,(m,z) in enumerate([(bluish,.052),(pavers[2],.109),(river,.119)]):
        a=w*.5-i*2.8;b=d*.5-i*2.8;t=12-i
        pts=[(a,b-t),(a-t,b),(-a+t,b),(-a,b-t),(-a,-b+t),(-a+t,-b),(a-t,-b),(a,-b+t)]
        B.mesh(m,[(*world(u+x,v+y),z) for x,y in pts],[tuple(reversed(range(8)))])
    for j in range(int(w*d/257)):
        x,y=world(u+U(-a+7,a-7),v+U(-b+6,b-6))
        if abs((y-world(u,v)[1])*27.71)>.28*d:
            disc(B,pick(oak[1:]),x,y,.119,U(.06,.169),.014,10)
            if j%5==0:B.ball(bloom[3],x,y,.169,.062,.067,.068)
        else:B.ball(cream,x,y,.123,U(.04,.11),.011,.004,5,3)
def roundel(B,u,v):
    x,y=world(u,v)
    for j,(r,m) in enumerate([(2.092,bluish),(2.02,pavers[3]),(1.897,jade),(1.86,pavers[2]),(1.62,gold),(1.56,bluish),(.681,pavers[3]),(.58,gold),(.51,terra)]):
        disc(B,m,x,y,.067+.012*j,r,.022,80)
    for j in range(12):
        a=j*pi/6
        def p(r,d):return (x+r*cos(a+d),y+r*sin(a+d),.16)
        B.mesh(pavers[4],[p(.638,0),p(.966,.206),p(1.521,-.085),p(1.15,-.048),p(1.281,-.246)],[(0,1,2,3,4)])
        B.box(jade,x+1.76*cos(a),y+1.76*sin(a),.141,.115,.115,.029,a+pi/4)
def road(B,xy,width,m,z):
    pts=[]
    for i,(x,y) in enumerate(xy):
        p,q=xy[max(0,i-1)],xy[min(len(xy)-1,i+1)]
        dx,dy=q[0]-p[0],q[1]-p[1];s=width*.5/max(1,math.hypot(dx,dy))
        pts.append(((x+dy*s,y-dx*s),(x-dy*s,y+dx*s)))
    ribbon(B,m,pts,z)
def estate():
    rng.seed(546)
    B=layer('01  Garden • procession and service alleys')
    block(B,moss,720,380,1466,790,.28,-.008)
    for a in [-1,1]:
        # Embedded stone street, one seam per course. Lines stagger at the two green belts.
        for j,v in enumerate((244,389,554,706)):
            path=[(720+a*(46+q*10),v+8*sin(q*.142+2*j+a)+6*sin(q*.193+j)) for q in range(64)]
            road(B,path,31,bluish,.008+.0002*j);road(B,path,28,loess,.011+.0002*j)
            for i in range(62):
                x,y=path[i];X,Y=path[i+1]
                block(B,pick(pavers),x,y,9.77,22.86,.017,.019+j*.001,-math.atan((Y-y)/(X-x)))
        for i,x in enumerate((139,402,672)):
            path=[(720+a*(x+9*sin(q*.157+i)),77+q*10) for q in range(66)]
            # The two service lanes terminate at the cross streets, clear of the archery yard.
            if i==1:path=path[17:49]
            road(B,path,21,loess,.026+i*.0005)
            road(B,path,14,pavers[0],.03+i*.0005)
    for key,(u,v,w,h) in lots.items():
        if key in ('citadel','wall'):continue
        near=min((244,389,554,706),key=lambda a:abs(a-v))
        road(B,[(u,v-7),(u,v+1),(u-1,near)],16,loess,.036)
        for j in range(max(1,int((near-v)/8))):
            block(B,pick(pavers),u+U(-2,2),v+j*8,13,6.6,.027,.04,U(-.11,.11))
    # Broad negative space, framed by running water. No coplanar intersections.
    block(B,bluish,720,401,109,718,.081,.048)
    for j in range(54):
        for i in range(5):block(B,pick(pavers),680+20*i,66+13*j,19.673,12.689,.037,.056)
    for a in [-1,1]:
        for t,w,m in [(51,2,porcelain),(55,4,bluish),(59,3,pavers[3])]:
            block(B,m,720+a*t,396,w,712,.028,.061)
        for v,d in [(312,116),(472,110),(628,94)]:
            pool(B,720+a*96,v,56,d)
            x,y=world(720+a*64,v)
            fence(B,x,y-d/57,x,y+d/57,.05)
        for v in [251,379,554,683]:
            x,y=world(720+a*61,v)
            for i in range(3):B.box(porcelain,x,y,.129*i+.109,.49-.086*i,.49-.086*i,.178)
            B.tube(lacquer,(x,y,.381),(x,y,1.071),.079)
            B.box(ivory,x,y,1.29,.277,.277,.438)
            B.tube(glaze,(x,y,1.514),(x,y,1.739),.37,.042,4)
        for v in [207,394,549,705]:
            for j in range(3):
                x,y=world(720+a*(95+U(-13,14)),v+U(-8,12))
                rockery(B,x,y,.026,U(.28,.57))
            trees(B,x,y,.831,pine if v!=394 else bloom)
    roundel(B,720,391)
    B.finish()
    B=layer('02  Perimeter • slate cloisters and the north stream')
    path=[(i*8,37+12*sin(i*.112)+7*sin(i*.21)) for i in range(181)]
    road(B,path,104,shoal,.023);road(B,path,84,river,.038)
    for a in [-1,1]:
        for j in range(25):
            u=720+a*(14+28*j)
            block(B,cliff,u,81,28,21,.611,.612)
            block(B,chalk,u,81,28,16,.708,1.294)
            block(B,wood,u+13,71,2,3,.751,1.297)
            for t in [-1,1]:B.mesh(glaze,[(*world(u+dx,81+t*dv),h) for dx,dv,h in [(-14,0,1.64),(14,0,1.64),(14,13,1.281),(-14,13,1.281)]],[(0,1,2,3)])
            block(B,ridge,u,81,28,2,.073,1.692)
            for j in range(6):
                x,y=world(u-13+j*4.7,81)
                for w in [-1,1]:beam(B,ridge,(x,y,1.659),(x,y+.467*w,1.294),.029)
        for j in range(24):
            u=720+a*698;v=92+28*j
            block(B,cliff,u,v,22,28,.671,.67)
            block(B,chalk,u,v,16,28,.672,1.334)
            block(B,glaze,u,v,25,28,.181,1.458)
            block(B,ridge,u,v,3,28,.081,1.551)
            for k in range(6):block(B,ridge,u,v-13+k*4.666,26,1.13,.058,1.492)
        for i in range(11):
            u=720+a*(126+56*i)
            block(B,cliff,u,755,56,37,.78,.782)
            block(B,stone,u,755,56,37,.119,.886)
            for j in range(4):block(B,bluish,u-21+j*14,740,8,6,.236,1.116)
        for u,v in [(720+a*662,99),(720+a*665,761)]:
            x,y=world(u,v)
            pavilion(B,x,y,0,1.837,1.183,.792,glaze)
            roofed(B,x,y,1.606,1.62,1.125,.404,glaze)
    B.finish()
    B=layer('03  Gardens • layered willow, camphor, shale and flowering plum')
    for i in range(72):
        x,y=world(U(-24,1462),U(-18,46))
        rockery(B,x,y,.06,U(.51,1.29))
        if i%2:trees(B,x,y,U(.83,1.86),pick([pine,oak,pine]))
    for s in [-1,1]:
        for u,v,n in [(209,139,5),(310,113,3),(554,102,5),(640,210,3),(404,285,3),(135,289,2),(655,407,5),(410,417,3),(135,436,2),(651,596,6),(435,600,4),(137,591,2),(240,736,5),(544,735,3)]:
            for j in range(n):
                span=U(-26,26);offset=U(-18,15)
                if u==435:
                    x,y=world((211 if s<0 else 1210)+.76*span,612+offset)
                elif u==310:
                    x,y=world(720+s*(315+.63*span),122+offset)
                else:x,y=world(720+s*(u+span),v+offset)
                if j<2:rockery(B,x,y,.033,U(.312,.6))
                trees(B,x,y,U(.55,1.27) if n>=4 else U(.38,.762),bloom if j==0 and n>=3 and v%3 else pick([oak,pine]))
        for j in range(39):
            x,y=world(720+s*U(681,743),U(110,744));trees(B,x,y,U(.66,1.53),pick([pine,oak,pine]))
        for j in range(46):
            u=U(165,636);v=pick([98,263,411,575,719])+U(-7,12)
            x,y=world(720+s*u,v);r=U(.15,.298)
            crown(B,x,y,.098,r,oak)
            for i in range(8):tuft(B,x+U(-.456,.456),y+U(-.336,.336),.023,U(.074,.187),oak)
    # Shaded civic courts and short screens break the repeated street frontage.
    # The gardens occupy gaps between lots, including in the 30-site state.
    for u,v,length,tree_size,pal in [(224,193,1.39,.79,oak),(408,153,1.72,.94,bloom),
                                    (1034,190,1.36,.91,pine),(1215,147,1.55,.82,bloom),
                                    (234,624,1.28,.59,oak),(1208,657,1.52,.76,oak)]:
        x,y=world(u,v)
        screen(B,x,y,length)
        trees(B,x-.17,y+.36,tree_size,pal)
        for j in range(9):
            crown(B,x+U(-length*.54,length*.54),y-U(.08,.24),.09,U(.12,.218),oak)
    for u,v in [(171,316),(459,329),(1148,313),(180,467),(1037,437),(1268,496),(796,228),(645,224),(412,640),(1035,653)]:
        x,y=world(u,v)
        for j in range(3):
            rockery(B,x+U(-.215,.23),y+U(-.21,.22),.02,U(.115,.28))
        trees(B,x,y,U(.447,.644),pine if u%2 else oak)
    B.finish()
kinds=['citadel','wall']+[p[2:] for p in lots if p.startswith('b-')]
assert len(kinds)==21 and len(lots)==30
variants={'b-embassy':2,'b-market':1,'b-clinic':3,'b-foundry':1,'b-caravan':2,'b-workshop':0,'b-watch':3,'b-barracks':0}
variants={p:variants.get(p,(j*3+j//4)%4) for j,p in enumerate(lots)}
def lookup(p,r):
    n=r['buildingId'];k=sum(r['level']>=v for v in plan['levels'])
    return f'{n}-{k}-{variants[p] if n=="barracks" else 0}'
groups={};meta={}
def master(n,k,v):
    key=f'{n}-{k+1}-{v}' if n!='works' else 'works'
    if key in groups:return
    rng.seed(1009+sum(map(ord,n))+v)
    c=collection('Kit | '+key)
    M=module(n,k,v);B=MeshBatch(c)
    angle={'barracks':[.14,-.168,.023,-.064][v],'government':.03,'embassy':.08,'academy':.097,'hostel':-.173,'clinic':-.084,'storehouse':.117,'foundry':-.152,'caravan':-.176,'watch':.22,'stable':.086,'granary':.19,'training':.01,'skirmisher':-.132,'manor':-.14}.get(n,0)
    add(B,M,1.1*sin(angle),1.1*(1-cos(angle)),0,angle)
    B.finish()
    for o in c.objects:
        if any(o.data.materials[0] in pal for pal in [oak,pine,bloom]):
            for f in o.data.polygons:f.use_smooth=True
    groups[key]=c
    c.use_fake_user=True
    scene.collection.children.unlink(c)
    # One world unit always subtends 128 pixels on every RGBA pass.
    w,h,pivot=(336,232,218) if n=='citadel' else (250,161,148) if n=='wall' else (178,142,128)
    meta[key]={'size':[4*w,4*h],'pivot':[2*w,4*pivot],'scale':4,'collection':c.name}
def instance(c,tag,key,uv):
    e=bpy.data.objects.new(tag,None);e.instance_type='COLLECTION';e.instance_collection=groups[key]
    e.location=(*world(*uv),0);e.empty_display_size=.26;c.objects.link(e)
    e['pass']=key;return e
def frame(key):
    m=meta[key];w,h=m['size'];cx,cy=m['pivot']
    c=collection('Single pass')
    instance(c,key,key,[720,380])
    mat=project((0,(cy-h/2)/(128*proj),0),w/128,w,h)
    assert max(abs(x-y) for x,y in zip(m['pivot'],mat['pivot']))<.015
    scene.render.film_transparent=True
    render(key)
    bpy.data.collections.remove(c)
def sha(f):return hashlib.sha256(f.read_bytes()).hexdigest()
def main():
    projection=project((0,0,0),45,2880,1520)
    for p,(u,v,w,h) in lots.items():
        q=pixel((*world(u,v),0));assert max(abs(q[0]-2*u),abs(q[1]-2*v))<.01
    for n in kinds+['works']:
        for k in range(1 if n=='works' else 3):
            for v in range(4 if n=='barracks' else 1):master(n,k,v)
    receiver=collection('Cycles • transparent contact shadows')
    B=MeshBatch(receiver);B.box(moss,0,0,-.076,16,18,.15);B.finish()
    for o in receiver.objects:o.is_shadow_catcher=True
    if '--unit' in sys.argv:
        for key in sys.argv[sys.argv.index('--unit')+1:]:frame(key)
        return
    if '--reuse-kits' in sys.argv:
        previous=json.loads((out/'golden.json').read_text())
        assert meta==previous['modules'] and previous['plan']==plan and variants==previous['variants']
        assert previous['source'][shared.name]==sha(shared) and projection==previous['projection']
        for key in groups:
            name=key+'.png'
            assert sha(out/name)==previous['files'][name],name
    elif not study:
        scene.cycles.samples=9
        for key in groups:frame(key)
    receiver.hide_viewport=True;receiver.hide_render=True
    scene.render.film_transparent=False
    projection=project((0,0,0),45,2880,1520)
    estate()
    if study:scene.render.resolution_percentage=55
    else:
        scene.cycles.samples=18
        render('imperial')
    previews=[]
    for name,s in snapshots.items():
        assert s['saveVersion']==4 and set(s['plots'])==set(lots)
        c=collection('Inspect | '+name);previews.append(c)
        for p,r in s['plots'].items():
            if r and r['level']>0:instance(c,p+' | '+r['buildingId']+' '+str(r['level']),lookup(p,r),lots[p][:2])
        if study:render('study-'+name)
        c.hide_viewport=True;c.hide_render=True
    if study:return
    previews[-1].hide_render=False;previews[-1].hide_viewport=False
    scene.render.filepath='//imperial-review.png'
    scene['Guide']='One Inspect collection at a time. Kit collections are instanced, including four barracks configurations. Hide Inspect to inspect the unoccupied landscape.'
    for p in [path,shared,layout]:bpy.data.texts.new(p.name).write(p.read_text())
    for screen in bpy.data.screens:
        for area in screen.areas:
            if area.type=='VIEW_3D':
                space=area.spaces.active;space.region_3d.view_perspective='CAMERA'
                space.overlay.show_overlays=False;space.shading.color_type='MATERIAL'
    bpy.context.preferences.filepaths.save_version=0
    blend=out/'Dacky_Imperial_Inner1_Gold.blend'
    bpy.ops.wm.save_as_mainfile(filepath=str(blend),compress=True)
    files=[blend,out/'imperial.png']+[out/(key+'.png') for key in groups]
    receipt=dict(plan=plan,projection=projection,variants=variants,modules=meta,source={p.name:sha(p) for p in [path,shared,layout]},files={p.name:sha(p) for p in files},version=bpy.app.version_string)
    (out/'golden.json').write_text(json.dumps(receipt,indent=2))
main()
