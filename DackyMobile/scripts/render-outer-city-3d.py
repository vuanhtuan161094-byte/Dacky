"""Dacky outer-city pilot. Original editable 3D geometry; no source image collage.
Camera projection: x=32px/unit; y=32*cos(30deg)px/unit on z=0.
All existing lot anchors stay in JS; scene objects avoid their footprints.
Run: blender -b -t 4 -P scripts/render-outer-city-3d.py -- OUTPUT
"""
import bpy, math, random, sys, json, hashlib
from pathlib import Path
from mathutils import Vector
from math import sin,cos,pi,sqrt
out=Path(sys.argv[sys.argv.index('--')+1]).resolve();out.mkdir(parents=True,exist_ok=True)
rng=random.Random(73105)
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
for c in list(bpy.data.collections):
    if c.name!='Collection' and c.users==0:bpy.data.collections.remove(c)
scene=bpy.context.scene
scene.render.engine='CYCLES';scene.cycles.device='CPU';scene.cycles.samples=32
scene.cycles.use_denoising=False;scene.cycles.max_bounces=3
scene.cycles.diffuse_bounces=1;scene.cycles.glossy_bounces=1
scene.render.image_settings.file_format='PNG';scene.render.image_settings.color_mode='RGBA'
scene.render.resolution_percentage=100
scene.view_settings.view_transform='AgX'
scene.view_settings.look='AgX - Medium High Contrast'
scene.view_settings.exposure=.21
scene.world.use_nodes=True
bg=scene.world.node_tree.nodes.get('Background');bg.inputs[0].default_value=(.50,.71,.94,1);bg.inputs[1].default_value=.57
def material(name,col,rough=.75,noise=None,metal=0):
    m=bpy.data.materials.new(name);m.diffuse_color=(*col,1);m.use_nodes=True
    n=m.node_tree.nodes;l=m.node_tree.links;p=n.get('Principled BSDF')
    p.inputs['Base Color'].default_value=(*col,1);p.inputs['Roughness'].default_value=rough;p.inputs['Metallic'].default_value=metal
    if noise:
        tex=n.new('ShaderNodeTexNoise');tex.inputs['Scale'].default_value=noise[0];tex.inputs['Detail'].default_value=3;tex.inputs['Roughness'].default_value=.72
        ramp=n.new('ShaderNodeValToRGB');ramp.color_ramp.elements[0].position=.20;ramp.color_ramp.elements[0].color=(*[v*.59 for v in col],1)
        ramp.color_ramp.elements[1].position=.80;ramp.color_ramp.elements[1].color=(*[min(1,v*1.42) for v in col],1)
        l.new(tex.outputs['Fac'],ramp.inputs[0]);l.new(ramp.outputs['Color'],p.inputs['Base Color'])
        bump=n.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.27;bump.inputs['Distance'].default_value=noise[1]
        l.new(tex.outputs['Fac'],bump.inputs['Height']);l.new(bump.outputs[0],p.inputs['Normal'])
    return m
grass=material('Meadow | variegated moss and grass',(.19,.29,.087),noise=(4,.12))
dirt=material('Compacted ochre soil',(.33,.22,.115),noise=(18,.085))
road=material('Weathered pale earth',(.42,.33,.20),noise=(22,.07))
stone=material('Blue grey granite',(.26,.30,.28),noise=(14,.11))
rock=material('Weathered mountain stone',(.20,.25,.23),noise=(5,.23))
wood=material('Dark oiled timber',(.15,.073,.031),noise=(22,.04))
wood2=material('Warm cedar',(.34,.17,.065),noise=(20,.03))
plaster=material('Warm lime plaster',(.65,.54,.35),noise=(20,.03))
roof=material('Glazed dark teal tiles',(.014,.067,.088),.38,noise=(18,.025))
tile=material('Tile edge glaze',(.055,.18,.21),.38)
gold=material('Aged brass',(.55,.30,.086),.36,metal=.65)
rice=material('Rice | emerald stems',(.29,.48,.065),.82)
ricegold=material('Rice | ripe grain',(.64,.56,.13),.8)
leaf=[material('Foliage %d'%i,c,.87) for i,c in enumerate([(.055,.14,.042),(.09,.23,.061),(.17,.32,.073),(.27,.40,.10),(.37,.42,.13)])]
water=material('Shallow jade irrigation',(.052,.22,.20),.26,noise=(9,.018))
copper=material('Copper ore',(.54,.25,.091),.43,noise=(12,.07),metal=.48)
black=material('Mine opening',(.015,.022,.021),.92)
# Mesh batches keep authored geometric detail inexpensive.
class MeshBatch:
    def __init__(self,coll):self.coll=coll;self.b={}
    def mesh(self,m,verts,faces):
        V,F=self.b.setdefault(m,([],[]));n=len(V);V.extend(verts);F.extend(tuple(n+i for i in face) for face in faces)
    def box(self,m,x,y,z,a,b,c,angle=0):
        ca,sa=cos(angle),sin(angle)
        v=[(x+u*ca-v*sa,y+u*sa+v*ca,z+w) for w in(-c/2,c/2) for u,v in [(-a/2,-b/2),(a/2,-b/2),(a/2,b/2),(-a/2,b/2)]]
        self.mesh(m,v,[(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)])
    def tube(self,m,a,b,r1,r2=None,n=7):
        a,b=Vector(a),Vector(b);d=(b-a).normalized();u=d.cross(Vector((0,0,1)))
        if u.length<.01:u=d.cross(Vector((1,0,0)))
        u.normalize();v=d.cross(u);r2=r1 if r2 is None else r2
        verts=[tuple(p+(u*cos(i*2*pi/n)+v*sin(i*2*pi/n))*r) for p,r in ((a,r1),(b,r2)) for i in range(n)]
        self.mesh(m,verts,[tuple(reversed(range(n))),tuple(range(n,2*n))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)])
    def ball(self,m,x,y,z,rx,ry,rz,n=9,k=5):
        verts=[(x+rx*sin(j*pi/k)*cos(i*2*pi/n),y+ry*sin(j*pi/k)*sin(i*2*pi/n),z+rz*cos(j*pi/k)) for j in range(k+1) for i in range(n)]
        faces=[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(k) for i in range(n)]
        self.mesh(m,verts,[tuple(reversed(f)) for f in faces])
    def finish(self):
        for m,(v,f) in self.b.items():
            data=bpy.data.meshes.new(self.coll.name+' | '+m.name);data.from_pydata(v,[],f);data.update()
            o=bpy.data.objects.new(data.name,data);self.coll.objects.link(o);data.materials.append(m)
            if m in leaf:
                for p in data.polygons:p.use_smooth=True
def collection(name):
    c=bpy.data.collections.new(name);scene.collection.children.link(c);return c
from bpy_extras.object_utils import world_to_camera_view
import re
U=rng.uniform
pick=rng.choice
proj=cos(pi/6)
def world(px,py):
    return ((px-720)/32,(380-py)/(32*proj))

# World-space layered ground pigment. Large patches, fine sward and granular relief
# use independent frequencies so the cultivable plain has no repeated UV blocks.
def mottled(name, palette, scale, rough=.85):
    m=material(name,palette[1],rough)
    n=m.node_tree.nodes;link=m.node_tree.links.new
    p=n.get('Principled BSDF');co=n.new('ShaderNodeTexCoord').outputs['Object']
    def field(f):
        a=n.new('ShaderNodeTexNoise');link(co,a.inputs['Vector']);a.inputs['Scale'].default_value=f
        a.inputs['Detail'].default_value=5;a.inputs['Roughness'].default_value=.68
        return a.outputs['Fac']
    blend=n.new('ShaderNodeMixRGB');blend.inputs[0].default_value=.33
    link(field(scale),blend.inputs[1]);link(field(scale*12),blend.inputs[2])
    cr=n.new('ShaderNodeValToRGB');r=cr.color_ramp;r.elements.remove(r.elements[1])
    for i,col in enumerate(palette):
        e=r.elements[0] if i==0 else r.elements.new(.32+.36*i/(len(palette)-1))
        if i==0:e.position=.32
        e.color=(*col,1)
    link(blend.outputs[0],cr.inputs[0]);link(cr.outputs[0],p.inputs['Base Color'])
    bump=n.new('ShaderNodeBump');bump.inputs['Distance'].default_value=.036;bump.inputs['Strength'].default_value=.48
    link(field(24),bump.inputs['Height']);link(bump.outputs[0],p.inputs['Normal'])
    return m
turf=mottled('Tea valley • mixed meadow',[(.033,.112,.054),(.077,.215,.081),(.235,.354,.099),(.39,.415,.132),(.54,.435,.178)],.58)
trail=mottled('Wheel worn loess',[(.16,.092,.036),(.42,.269,.12),(.63,.472,.25)],1.4)
shoal=mottled('Glacial shallows',[(.022,.162,.158),(.044,.39,.38),(.20,.57,.42)],1.45,.33)
river=mottled('Celadon current',[(.012,.059,.092),(.015,.195,.225),(.035,.356,.352),(.156,.49,.42)],.68,.3)
cliff=mottled('Split shale',[(.03,.054,.066),(.11,.16,.168),(.30,.324,.264)],1.3)
slate=material('Roof shadow',(.015,.023,.028))
red=material('Cinnabar lacquer',(.58,.042,.012),.44)
silk=material('Silk • persimmon',(.91,.125,.012))
ivory=material('Silk • flax',(.91,.73,.43))
cream=material('Creek flecks',(.53,.88,.77))
amber=material('Sunlit straw',(.91,.55,.065))
burnt=material('Sienna',(.32,.083,.021))
iron=material('Iron straps',(.051,.068,.069),.37,metal=.52)
lightgold=material('Gilt finials',(.96,.54,.115),.33,metal=.28)
bark=material('Umber',(.065,.026,.016))
def colors(name,cols):
    return [material(name+' '+str(i),c) for i,c in enumerate(cols)]
pine=colors('Pine',[(.014,.063,.046),(.018,.113,.077),(.041,.202,.116),(.12,.29,.117),(.22,.4,.147)])
oak=colors('Camphor',[(.024,.078,.035),(.056,.174,.045),(.127,.285,.046),(.266,.434,.071),(.46,.56,.126)])
maple=colors('Autumn',[(.16,.028,.012),(.36,.047,.008),(.69,.105,.006),(.86,.244,.012),(.96,.456,.038)])
bloom=colors('Plum blossom',[(.21,.041,.043),(.49,.085,.086),(.79,.20,.20),(.95,.46,.366),(.96,.702,.546)])
straw=colors('Millet',[(.23,.111,.014),(.44,.221,.015),(.68,.432,.029),(.98,.694,.082),(.99,.826,.275)])

def lump(B,m,x,y,z,w,d,h,n=8,rough=.24):
    pts=[];faces=[]
    for j,(rad,hz) in enumerate(((.65,0),(1,.42),(.76,.82),(.31,1))):
        for i in range(n):
            a=(i+.24*(j%2))*2*pi/n;r=rad*U(1-rough,1+rough)
            pts.append((x+w*r*cos(a),y+d*r*sin(a),z+h*(hz+U(-.10,.10))))
            if j:
                k=(j-1)*n+i;l=(j-1)*n+(i+1)%n
                faces.extend([(k,l,k+n),(k+n,l,l+n)])
    faces.append(tuple(range(3*n,4*n)));faces.append(tuple(reversed(range(n))))
    B.mesh(m,pts,faces)
def crown(B,x,y,z,s,colors,detail=1):
    # Branched, irregular leaf fans with undergrowth and brighter tips.
    lump(B,colors[1],x,y,z-.34*s,.84*s,.72*s,.66*s,7)
    for j in range(9*detail):
        a=j*2.4;t=U(.08,1);xx=x+t*cos(a)*s;yy=y+.85*t*sin(a)*s
        f=.55-.43*t+U(-.32,.14);zz=z+f*s;r=s*U(.24,.44)
        shade=max(1,min(3,round(2+2*f-.38*cos(a)+U(-.7,.5))))
        lump(B,colors[shade],xx,yy,zz-.31*r,r,r*.86,r*.93,5,.36)
        for k in range(8):
            v=k*2.4;u=xx+r*.88*cos(v);w=yy+r*.76*sin(v);q=zz+r*U(.12,.69)
            B.mesh(colors[min(4,shade+(k%3==0))],[(u-r*.57,w,q),(u,w-r*.36,q-.27*r),(u+r*.49,w,q+.16*r),(u,w+.49*r,q+.21*r)],[(0,1,2),(0,2,3)])
def tree(B,x,y,s=1,z=0,pal=oak):
    bend=U(-.27,.27)*s
    B.tube(bark,(x,y,z),(x+bend,y,z+1.17*s),.094*s,.031*s)
    for j in range(6):
        a=j*2.4;w=(.52-.067*j)*s;u=x+bend+w*cos(a);v=y+w*sin(a);h=z+s*(.82+.162*j)
        B.tube(wood,(x+bend*.58,y,z+.49*s),(u,v,h),.042*s,.016*s)
        crown(B,u,v,h,s*U(.29,.49),pal)
def tuft(B,x,y,z,s,pal=oak):
    for k in range(6):
        a=2.4*k;dx=s*cos(a);dy=s*sin(a);h=U(.45,1.35)*s
        B.mesh(pick(pal[1:]),[(x-.14*dy,y+.14*dx,z),(x+.14*dy,y-.14*dx,z),(x+dx*.62,y+dy*.62,z+h)],[(0,1,2)])
def rockery(B,x,y,z,s,m=cliff):
    lump(B,m,x,y,z-.04*s,s*.56,s*.47,s*.68,7)
    lump(B,stone,x+.39*s,y-.14*s,z-.04*s,s*.23,s*.28,s*.34,6)
def beam(B,m,a,b,r=.035):
    B.tube(m,a,b,r,r,8)
def roof_form(B,x,y,z,w,d,h,glaze=roof,trim=tile):
    # Four swept hips, inset eaves, golden chiwei and ribbed glazed tiles.
    def point(u,v,t):
        a=(1-t)*.59+t
        return (x+w*.5*u*a,y+d*.5*v*t,z+h*(1-t)**1.65+.155*abs(u)**4*(.56+t*.44)+.044*t**6)
    nx=max(12,int(w*11));ny=6
    def panel(fn,n):
        for i in range(n):
            a=i*2/n-1;b=(i+1)*2/n-1
            for j in range(ny):
                t=j/ny;f=(j+1)/ny
                p,q,r,s=fn(a,t),fn(b,t),fn(b,f),fn(a,f)
                B.mesh(glaze,[p,q,r,s],[(0,1,2),(0,2,3)])
                beam(B,trim,p,s,.015)
                if j==ny-1:
                    beam(B,wood,s,r,.044)
                    beam(B,lightgold if i in (0,n-1) else trim,(s[0],s[1],s[2]+.034),(r[0],r[1],r[2]+.034),.022)
    for v in (-1,1):
        panel(lambda u,t:point(u*v,v,t),nx)
        panel(lambda u,t:point(v,-u*v,t),max(6,int(d*9)))
        for k in (-1,1):
            for j in range(ny):beam(B,gold,point(k,v,j/ny),point(k,v,(j+1)/ny),.029)
            p=point(k,v,1)
            B.tube(lightgold,p,(p[0]+.054*k,p[1]+.04*v,p[2]+.104),.046,.009)
        for j in range(8):beam(B,trim,point(v*j/8,0,0),point(v*(j+1)/8,0,0),.065)
        a,b,c=point(v,0,0)
        B.tube(lightgold,(a-.15*v,b,c),(a+.067*v,b,c+.16),.064,.015)
def lamp(B,x,y,z):
    B.tube(gold,(x,y,z-.19),(x,y,z+.13),.016)
    B.ball(silk,x,y,z,.085,.085,.106,10,6)
    for dz in (-.094,.094):B.tube(lightgold,(x,y,z+dz-.016),(x,y,z+dz+.016),.05)
def hall(B,x,y,w,d,h,advanced=False,paint=red,glaze=roof):
    # Raised open timber arcade on individual stone plinths.
    B.box(cliff,x,y,.092,w+.18,d+.16,.18)
    B.box(stone,x,y,.181,w+.195,d+.175,.042)
    B.box(plaster,x,y,h*.5+.16,w-.14,d-.10,h)
    front=y-d/2
    for i in range(3):
        u=x+w*(i-1)/3
        B.box(bark,u,front,.18+h*.4,w*.25,.04,h*.78)
        if i!=1:
            B.box(amber,u,front-.024,.18+h*.48,w*.22,.02,h*.42)
            for k in range(-2,3):B.box(wood,u+k*w*.041,front-.047,.18+h*.48,.018,.028,h*.44)
            B.box(wood,u,front-.054,.18+h*.48,w*.24,.03,.024)
        else:
            for k in range(3):B.box(stone,u,front-.21+k*.058,.041+k*.054,w*.34,.13,.071)
    for i in range(4):
        u=x+(i/3-.5)*w
        for v in (front-.065,y+d/2):
            B.box(stone,u,v,.22,.136,.136,.15)
            B.tube(paint,(u,v,.24),(u,v,h+.19),.055,.046,10)
            for j in range(3):B.box(gold if j==1 else paint,u,v,h+.07+j*.066,.133+j*.068,.133+j*.05,.059)
    B.box(paint,x,front-.09,h+.13,w+.17,.089,.134)
    B.box(gold,x,front-.136,h+.13,.45,.035,.16)
    B.box(slate,x,front-.159,h+.13,.41,.021,.125)
    for j in (-1,1):lamp(B,x+j*w*.36,front-.18,h-.014)
    roof_form(B,x,y,h+.25,w+.47,d+.5,.37,glaze)
    if advanced:
        B.box(paint,x,y,h+.63,w*.59,d*.63,.33)
        B.box(ivory,x,y-d*.32,h+.63,w*.5,.022,.15)
        roof_form(B,x,y,h+.78,w*.91,d*.96,.27,roof)
def rail(B,x1,y1,x2,y2,m=wood):
    a=Vector((x1,y1,0));b=Vector((x2,y2,0));n=max(1,round((b-a).length/.36))
    for i in range(n+1):
        p=a.lerp(b,i/n);B.box(m,p.x,p.y,.235,.063,.063,.47)
        B.box(wood2,p.x,p.y,.47,.084,.084,.045)
    for z in (.19,.36):beam(B,wood2,(x1,y1,z),(x2,y2,z),.027)
# All layers share a single flat, uncropped settlement coordinate system.
lands=[]
def layer(name):
    c=collection(name);lands.append(c);return MeshBatch(c)
def ribbon(B,m,points,z):
    verts=[(*world(x,y),z) for a,b in points for x,y in [a,b]]
    B.mesh(m,verts,[(i,i+1,i+3,i+2) for i in range(0,len(verts)-2,2)])
def brook(x):
    return 67+14*sin(.012*x+.3)+9*cos(.019*x)+6*sin(.033*x)
def shore(x):
    return 21+6*cos(.015*x)+4*sin(.044*x)
def ground():
    B=layer('01 • Valley floor | grass and water')
    B.box(turf,0,0,-.15,49,32,.3)
    for m,w,z in ((cliff,6,.006),(shoal,3,.015),(river,0,.024)):
        pts=[]
        for x in range(-30,1472,3):
            h=shore(x)+w+U(-1.8,1.8);y=brook(x)
            pts.append(((x,y-h),(x,y+h)))
        ribbon(B,m,pts,z)
    for i in range(650):
        u=U(-10,1450);v=brook(u)+U(-.92,.92)*shore(u)
        x,y=world(u,v)
        B.box(pick([shoal,shoal,cream]),x,y,.029,U(.035,.38),U(.009,.027),.006,.13*cos(u/48))
    B.finish()
    B=layer('02 • Cart paths | worn double tracks and crossings')
    def cart(fn,n,w):
        curve=[fn(t/n) for t in range(n+1)]
        normals=[]
        for i,(x,y) in enumerate(curve):
            a,b=curve[min(n,i+1)];c,d=curve[max(0,i-1)]
            L=math.hypot(a-c,b-d)
            normals.append(((b-d)/L,(c-a)/L))
        for m,r,delta,h in ((dirt,1.36,0,.012),(trail,1,0,.017),(dirt,.067,-.62,.019),(dirt,.061,.59,.02)):
            pts=[]
            for i,((x,y),(nx,ny)) in enumerate(zip(curve,normals)):
                rw=r*w*(1+.15*sin(i*.109)+U(-.18,.18))
                u=delta*w+.34*sin(i*.3)
                pts.append([(x+(u+k*rw)*nx,y+(u+k*rw)*ny) for k in (1,-1)])
                if r==1.36 and rng.random()<.39:
                    xx,yy=world(x+nx*rw,y+ny*rw)
                    tuft(B,xx,yy,.023,U(.046,.163))
                if r==1 and rng.random()<.45:
                    xx,yy=world(x+U(-rw,rw),y+U(-rw,rw))
                    B.box(pick((stone,dirt,trail)),xx,yy,.024,U(.04,.16),U(.03,.094),.026,U(0,3))
            ribbon(B,m,pts,h+(.012 if n==245 else 0))
    for j in range(5):
        def path(t):
            start,end=[(-20,1460),(204,1060),(-20,1460),(205,1454),(-20,1460)][j]
            x=start+t*(end-start)
            return x,233+j*115+7.5*sin(.014*x+2*j)+2.6*sin(.038*x+j*.4)+3*cos(.007*x)
        if j!=2:cart(path,380,[6.3,3.4,5.6,3,6][j])
    # Cross paths run between the staggered sites, then turn along the row gaps.
    for route in [[270,203,270,203,270],[991,1065,991,1065,991],[1355,1237,1355,1237,1355]]:
        def join(t):
            y=103+t*706;i=max(0,min(4,int((y-175)/115)))
            a=route[i];b=route[min(i+1,4)]
            u=min(1,max(0,(y-209-115*i)/55))
            x=a+(b-a)*u*u*(3-2*u)+4*sin(y*.054)
            if abs(y-466)<49:
                weight=min(1,(49-abs(y-466))/27)
                x=x*(1-weight)+weight*{270:240,991:1030,1355:1295}[route[0]]
            return x,y
        cart(join,245,5 if route[0]!=1355 else 3.5)
    B.finish()
    B=layer('03 • Mountain banks | pine forest and islands')
    for i in range(102):
        u=U(-50,1480);v=brook(u)-shore(u)-U(11,62);x,y=world(u,v)
        s=U(.38,1.55)
        if min(abs(u-t) for t in (270,991,1355))<32:s*=.28
        lump(B,cliff,x,y,-.18,s*.92,s*.75,s*U(.7,1.7),8)
        for k in range(3):
            rockery(B,x+U(-.73,.73)*s,y-.58*s,.01,U(.22,.86)*s)
        if i%2:tree(B,x,y,s*.79,.53*s,pine)
        else:crown(B,x,y-.58*s,.37*s,.58*s,pine)
    for i in range(420):
        u=U(-15,1455);side=pick([-1,1])
        v=brook(u)+side*(shore(u)+U(-2,14))
        if min(abs(u-t) for t in (270,991,1355))<25:continue
        x,y=world(u,v)
        if i%3:rockery(B,x,y,.01,U(.12,.62))
        else:crown(B,x,y,.18,U(.16,.35),pick([pine,oak,oak]))
        if i%6==1:tree(B,x,y,U(.43,1.14),0,pick([pine,pine,oak,oak,maple]))
    for side in (-1,1):
        for i in range(94):
            x,y=world(720+side*U(687,744),U(110,788))
            rockery(B,x,y,0,U(.46,1.27))
            if i%2:tree(B,x,y,U(.54,1.47),0,pick([pine,oak,oak,maple]))
    for i in range(173):
        x,y=world(U(-40,1480),U(731,810))
        rockery(B,x,y,0,U(.32,1.22))
        if i%2==0:tree(B,x,y,U(.45,1.44),0,pick([pine,oak,pine,maple]))
    B.finish()
    B=layer('04 • Arch bridges | lantern rails and riverside pavilions')
    for u in (270,991,1355):
        x,y=world(u,brook(u));l=(shore(u)+24)/(32*proj)
        def arch(t):return .105+.34*(1-t*t)
        for i in range(28):
            t=(i+.5)/14-1;z=arch(t)
            B.box(wood2 if i%4 else wood,x,y+t*l,z,.85,l/14+.01,.082)
        for side in (-1,1):
            xx=x+side*.43
            for i in range(11):
                t=i/5-1;z=arch(t)
                B.box(red,xx,y+t*l,z+.162,.07,.07,.51)
                B.box(lightgold,xx,y+t*l,z+.445,.085,.085,.075)
                if i in (0,10):
                    B.box(cliff,xx,y+t*l,.16,.17,.19,.31)
                    beam(B,wood,(xx,y+t*l,z),(xx,y+t*l,z+.89))
                    lamp(B,xx,y+t*l,z+.86)
                if i:
                    for h in (-.061,.27,.37):
                        beam(B,red if h>0 else bark,(xx,y+(t-.2)*l,arch(t-.2)+h),(xx,y+t*l,z+h),.029 if h>0 else .065)
    for u in (136,1147):
        x,y=world(u,brook(u)+shore(u)+2)
        B.box(cliff,x,y,.28,1.35,1.11,.56)
        B.box(stone,x,y,.59,1.49,1.18,.092)
        for a in (-.51,.51):
            for b in (-.36,.36):
                B.tube(red,(x+a,y+b,.63),(x+a,y+b,1.45),.057)
                lamp(B,x+a,y+b-.09,1.25)
        roof_form(B,x,y,1.46,1.84,1.34,.52)
    B.finish()
    B=layer('05 • Windbreaks | flowering hedges and wayside stones')
    for j in range(5):
        for i,u in enumerate(([92,270,450,630,810,990,1170,1350] if j%2==0 else [203,375,548,720,893,1065,1237])):
            if i in ((1,5,7) if j%2==0 else (0,5,6)):continue
            v=221+115*j-U(24,53)
            # Keep canopies in the actual negative space between neighboring sites.
            for k in range(rng.randint(3,8)):
                x,y=world(u+U(-10,10),v+U(-23,17))
                if k%3:rockery(B,x,y,0,U(.14,.52))
                crown(B,x,y,.14,U(.12,.35),pick([oak,pine,oak]))
            if (i+j)%4!=1:
                if (i+2*j)%3==0:
                    for t in (-1,1):
                        x,y=world(u+U(-6,6),v+21*t);tree(B,x,y,U(.42,.63),0,pine)
                x,y=world(u,v+9);tree(B,x,y,U(.68,1.01),0,pick([oak,oak,bloom,pine,maple]))
    for i in range(880):
        u=U(40,1400);v=U(119,717)
        if min(abs(v-(234+115*j)) for j in range(5))<14:continue
        for k in range(rng.randint(5,15)):
            x,y=world(u+U(-17,17),v+U(-9,9))
            tuft(B,x,y,.002,U(.05,.18),pick([oak,oak,oak,straw]))
            if k%6==0:
                B.ball(pick((ivory,amber,ricegold)),x,y,.115,.027,.025,.027,4,3)
    B.finish()
    # Broken embankment fences, bamboo, sunlit seed heads, and stone mileposts.
    B=layer('06 • Field margins | rice grass and lantern posts')
    for j in range(5):
        for u in ([93,449,632,812,1171] if j%2==0 else [375,548,720,894]):
            v=221+115*j
            if rng.random()<.66:
                x,y=world(u,v-14);rail(B,x-.39,y+.22,x+.38,y+.17)
                if rng.random()<.5:
                    B.box(cliff,x,y,.135,.24,.24,.27)
                    beam(B,bark,(x,y,0),(x,y,1.16),.042)
                    beam(B,wood2,(x-.16,y,1.14),(x+.32,y,1.14),.045)
                    lamp(B,x+.23,y,.935)
            for k in range(35):
                x,y=world(u+U(-23,23),v-U(12,34))
                tuft(B,x,y,.014,U(.15,.31),straw if j%2 else oak)
    for j in range(37):
        u=U(20,1420);v=pick([252,367,486,596,711])+U(-2,6)
        for k in range(39):
            x,y=world(u+U(-33,33),v+U(-3,8));tuft(B,x,y,.028,U(.08,.24),straw if j%3 else oak)
        if j%2==0:
            for k in range(4):
                x,y=world(u+U(-25,25),v+U(-5,5))
                rockery(B,x,y,0,U(.15,.47))
    B.finish()
    # A stone-lined diversion cuts through the middle verge. The towpath follows
    # the stream, crossing on small timber trestles at the actual cart routes.
    B=layer('07 • Irrigation | headrace, footbridges and reeds')
    def stream(u):return 466+4.7*sin(u*.019)+3.9*sin(u*.033+.61)
    for m,w,z in ((dirt,12,.032),(shoal,9,.043),(river,6,.049)):
        pts=[]
        for u in range(-25,1470,2):
            v=stream(u);r=w+U(-.84,.84)+1.62*sin(u*.039)
            pts.append(((u,v-r),(u,v+r)))
        ribbon(B,m,pts,z)
    for i in range(705):
        u=U(0,1440);v=stream(u)
        if i%4==0:
            x,y=world(u,v+U(-4,4));B.box(cream,x,y,.052,U(.04,.22),.012,.004,.094*sin(u*.02))
        else:
            x,y=world(u,v+pick((-1,1))*U(7,13))
            if i%3:rockery(B,x,y,.035,U(.063,.235),pick((cliff,stone)))
            else:tuft(B,x,y,.044,U(.12,.32),pick((oak,straw)))
    for u in (240,1030,1295):
        x,y=world(u,stream(u))
        for j in range(14):B.box(wood2 if j%4 else wood,x,y+(j-6.5)*.107,.17+.05*sin(pi*j/13),.724,.103,.063,.035)
        for a in (-.32,.32):
            for b in (-.62,0,.62):
                B.box(wood,x+a,y+b,.251,.081,.082,.49)
                B.box(gold,x+a,y+b,.504,.093,.095,.048)
            beam(B,red,(x+a,y-.67,.41),(x+a,y+.67,.41),.033)
    for u in (54,594,1178):
        x,y=world(u,stream(u));wheel(B,x,y,.51,.446)
        for a in (-.44,.44):
            B.box(stone,x+a,y,.136,.256,.465,.251)
            beam(B,wood,(x+a,y-.192,.21),(x,y-.192,.51),.054)
    B.finish()
def foot(B):
    # A feathered patch of trampled earth receives true Cycles shadows.
    # Soft transparency at the edge replaces the previous slab.
    m=footing
    B.mesh(m,[(-2.19,-.12,.009),(2.19,-.12,.009),(2.19,2.84,.009),(-2.19,2.84,.009)],[(0,1,2,3)])
    for i in range(88):
        a=i*2.4;x=1.82*cos(a)*U(.89,1.07);y=1.2+sin(a)*U(.96,1.11)
        if abs(x)<.44 and y<.5:continue
        tuft(B,x,y,.012,U(.064,.213))
        if i%5==0:rockery(B,x,y,.025,U(.09,.29))
        if i%7==0:crown(B,x,y,.116,U(.09,.21),pick((oak,pine)))
    for i in range(4):
        B.box(stone,U(-.06,.06),.07+i*.16,.031,.4+U(0,.13),.14,.048,U(-.12,.12))

def falloff():
    m=trail.copy();m.name='Porous soil • contact shadow receiver'
    n=m.node_tree.nodes;link=m.node_tree.links.new
    pos=n.new('ShaderNodeTexCoord').outputs['Generated']
    v=n.new('ShaderNodeVectorMath');v.operation='DISTANCE';link(pos,v.inputs[0]);v.inputs[1].default_value=(.5,.476,.5)
    remap=n.new('ShaderNodeMapRange');link(v.outputs['Value'],remap.inputs[0])
    for i,val in enumerate([.32,.50,1,0]):remap.inputs[i+1].default_value=val
    link(remap.outputs[0],n.get('Principled BSDF').inputs['Alpha'])
    return m
footing=falloff()
def rotate_hall(B,x,y,theta,*params):
    # Rotate around the building's own plinth before batching.
    temp=MeshBatch(None);hall(temp,0,0,*params)
    for m,(vs,fs) in temp.b.items():
        B.mesh(m,[(x+u*cos(theta)-v*sin(theta),y+u*sin(theta)+v*cos(theta),z) for u,v,z in vs],fs)
def flag(B,x,y,h,m):
    beam(B,wood,(x,y,0),(x,y,h),.029)
    B.ball(lightgold,x,y,h,.047,.047,.078)
    for j in range(7):
        def pos(k,l):return (x+.058*k,y+.058*sin(k*.96),h-.082-l+.045*cos(k*.78))
        B.mesh(m,[pos(j,0),pos(j+1,0),pos(j+1,.33),pos(j,.33)],[(0,1,2,3)])
        beam(B,lightgold,pos(j,.298),pos(j+1,.298),.015)
def wheel(B,x,y,z,r):
    def p(a,d,v):return (x+d*cos(a),y+v,z+d*sin(a))
    for side in (-.118,.118):
        for j in range(18):
            a=j*pi/9
            beam(B,wood,p(a,r,side),p(a+pi/9,r,side),.039)
            if not j%2:beam(B,wood2,p(a,0,side),p(a,r,side),.021)
            if side>0:beam(B,wood2,p(a,r,side),p(a,r,-side),.043)
    beam(B,gold,(x,y-.22,z),(x,y+.22,z),.071)
def farm(B,adv):
    foot(B)
    rotate_hall(B,-.86,1.33,.15,1.27,.78,.78,adv)
    B.box(cliff,-.96,.45,.046,1.64,.39,.09)
    B.box(shoal,-.96,.45,.106,1.57,.342,.04)
    wheel(B,-1.23,.41,.58,.48)
    tree(B,-1.59,1.55,.57,.01,bloom)
    for j in range(3 if adv else 2):
        y=.31+j*.619
        B.box(dirt,.985,y+.195,.084,1.48,.608,.13,.054)
        B.box(shoal,.985,y+.195,.151,1.39,.529,.026,.054)
        for i in range(17):
            for k in range(5):
                x=.325+i*.079+U(-.017,.017);v=y+k*.093+.063*(x-.66)
                h=U(.35,.54)
                for dx in (-.046,0,.046):
                    B.tube(rice,(x,v,.16),(x+dx,v+U(-.065,.065),h),.014,.009,4)
                B.tube(pick(straw[2:]) if adv or j==0 else ricegold,(x,v,h-.045),(x+.048,v,h+.028),.035,.021,5)
    if not adv:
        for x in (.62,1.34):
            B.tube(straw[2],(x,1.78,.014),(x,1.78,.53),.29,.22,12)
            B.tube(straw[3],(x,1.78,.51),(x,1.78,.83),.31,.04,12)
    rail(B,.36,.058,1.65,.08)
def grove(B,adv):
    foot(B)
    for x,y,s,c in [(-1.31,1.64,.72,pine),(-.44,1.77,.82,oak),(.43,1.75,.86,pine),(1.25,1.45,.78,maple),(1.59,.82,.53,oak)]:
        tree(B,x,y,s,.015,c)
    rotate_hall(B,-.87,.84,-.25,1.14,.67,.88,adv,wood)
    for k in range(3 if adv else 1):
        for j in range(5-k):
            x=.46+.219*j+.109*k;y=.186+.036*j;z=.155+k*.181
            B.tube(wood,(x,y,z),(x-.141,y+.782,z),.112,.108,10)
            B.tube(wood2,(x+.009,y-.029,z),(x,y,z),.088,.088,10)
    for x in (.32,1.48):B.box(wood,x,.26,.29,.067,.067,.56)
    if adv:
        for x in (.22,1.28):
            beam(B,wood,(x,.79,.014),(x,.79,1.02),.061)
        beam(B,gold,(.19,.79,.98),(1.33,.79,.98),.064)
        roof_form(B,.75,.79,1.06,1.52,.72,.31)
    flag(B,-1.56,.32,1.32,red)
    rail(B,-1.58,.08,-.45,.13)
def mine(B,adv,cu=False):
    foot(B)
    ore=copper if cu else stone
    for i in range(12):
        a=pi*i/11;x=.57+cos(a)*1.04;y=1.09+.58*sin(a)
        h=U(.58,1.31)+sin(a)*.54
        lump(B,burnt if cu else cliff,x,y,.01,U(.31,.51),.48,h,7)
        for j in range(3):
            xx=x+U(-.18,.18)
            B.tube(ore,(xx,y,h*.62),(xx+U(-.13,.13),y-.09,h*U(.81,1.07)),.127,.038,5)
    if cu:
        rotate_hall(B,-1.04,1.12,.26,1.02,.73,.77,False,red,burnt)
        for x,y,h,r in [(.76,.79,1.46,.461)]+([(-.11,1.39,1.91,.3)] if adv else []):
            B.tube(bark,(x,y,.03),(x,y,h),r,r*.51,12)
            for k in range(7):
                z=.08+k*h*.135;d=r*(1-k*.076)
                B.tube(copper if k%3 else iron,(x,y,z),(x,y,z+.131*h),d,d-.023,12)
            for v in (0,.82,.94):
                d=r*(1-v*.49)
                B.tube(gold,(x,y,h*v),(x,y,h*v+.069),d+.04,d+.04,12)
            B.tube(black,(x,y,h),(x,y,h+.04),r*.49)
            B.tube(fire,(x,y,h+.043),(x,y,h+.045),r*.35)
            B.box(iron,x,y-r+.009,.316,.368,.082,.48)
            B.box(fire,x,y-r-.045,.274,.241,.031,.326)
            for dx in (-.09,-.03,.03,.09):B.box(iron,x+dx,y-r-.071,.26,.021,.021,.35)
            for k in range(12):
                a=k*pi/6
                B.box(copper,x+cos(a)*r*.453,y+sin(a)*r*.453,h+.048,r*.159,r*.204,.074,a)
        for k in range(10):
            B.box(copper,-1.37+(k%4)*.246,.17+k//4*.17,.128,.218,.144,.177,.072)
        flag(B,1.44,.42,1.64,silk)
    else:
        rotate_hall(B,-1.04,.84,-.22,1.09,.64,.71,False,wood)
        B.box(black,.54,.96,.505,.809,.3,.939)
        for x in (.095,1.001):B.box(wood,x,.769,.55,.128,.16,1.09)
        B.box(wood2,.54,.75,1.069,1.284,.21,.141)
        for k in range(2):
            beam(B,wood2,(.095+k*.906,.655,.65),(.35+k*.396,.655,1),.051)
        for k in range(5):B.box(iron,.14+k*.2,.623,1.07,.049,.052,.061)
        for x in (.11,.99):lamp(B,x,.6,.79)
        for y in (.09,.29,.49,.69):B.box(wood,.54,y,.08,.746,.089,.065)
        for x in (.33,.75):beam(B,iron,(x,0,.14),(x,.92,.14),.034)
        B.box(wood2,.54,.33,.352,.611,.434,.238)
        for i in range(8):lump(B,stone,U(.31,.785),U(.19,.452),.443,.126,.111,.181,6)
        for x in (.21,.87):wheel(B,x,.21,.24,.123)
        if adv:
            beam(B,wood2,(-.48,1.12,.03),(-.48,1.12,1.97),.081)
            beam(B,wood,(-.77,1.12,1.564),(.63,1.12,1.821),.069)
            beam(B,wood2,(-.48,1.12,.758),(.438,1.12,1.79),.055)
            beam(B,bark,(.529,1.12,1.81),(.529,1.12,1.289),.017)
            wheel(B,-.49,1.016,1.68,.296)
        else:flag(B,-1.52,1.29,1.89,red)
        rail(B,-1.53,.107,-.409,.107)
    for j in range(9):rockery(B,U(1.23,1.63),U(.22,.79),.02,U(.17,.44),ore)
fire=material('Furnace • hot core',(.96,.135,.002))
em=fire.node_tree.nodes.get('Principled BSDF')
em.inputs['Emission Color'].default_value=(1,.086,.001,1);em.inputs['Emission Strength'].default_value=4
def light(name,typ,energy,loc,aim,size=None):
    d=bpy.data.lights.new(name,typ);d.energy=energy
    if typ=='SUN':d.angle=math.radians(10)
    if size and typ=='AREA':d.shape='DISK';d.size=size
    o=bpy.data.objects.new(name,d);scene.collection.objects.link(o);o.location=loc;o.rotation_euler=(Vector(aim)-o.location).to_track_quat('-Z','Y').to_euler();return o
light('Warm late morning sun','SUN',3.2,(-10,-7,17),(0,0,0))
camd=bpy.data.cameras.new('Orthographic projection master');camd.type='ORTHO'
cam=bpy.data.objects.new('Orthographic projection master',camd);scene.collection.objects.link(cam);scene.camera=cam
def camera(target,width,w,h):
    p=Vector(target);cam.location=p+Vector((0,-25,25*sqrt(3)));cam.rotation_euler=(p-cam.location).to_track_quat('-Z','Y').to_euler();camd.ortho_scale=width
    scene.render.resolution_x=w;scene.render.resolution_y=h
def render(name):
    scene.render.filepath=str(out/(name+'.png'));bpy.ops.render.render(write_still=True)
bpy.data.lights['Warm late morning sun'].color=(1,.852,.651)
def pixel(pt):
    uv=world_to_camera_view(scene,cam,Vector(pt))
    return [round(uv.x*scene.render.resolution_x,3),round((1-uv.y)*scene.render.resolution_y,3)]
def project(target,w,x,y):
    camera(target,w,x,y);bpy.context.view_layer.update()
    return { 'target':list(target),'worldWidth':w,'size':[x,y], 'pivot':pixel((0,0,0)), 'unit':pixel((1,1,1)) }
# Render once per projection. An isolated draft uses 2 samples for composition.
draft='--draft' in sys.argv
if draft:scene.cycles.samples=2
models={}
for name,builder in [('farm',farm),('grove',grove),('mine',mine),('foundryfield',lambda B,a:mine(B,a,True))]:
    for tier in (1,2):
        rng.seed(73105+100*len(models))
        c=collection(name+' | '+('early' if tier==1 else 'developed'))
        b=MeshBatch(c);builder(b,tier==2);b.finish();c.hide_render=True;c.hide_viewport=True;models[(name,tier)]=c
scene.render.film_transparent=True
site=project((0,42/(32*proj),0),4.59375,588,384)
print('SITE',site,flush=True)
for (name,tier),c in models.items():
    c.hide_render=False;c.hide_viewport=False
    render(name+'-'+str(tier))
    c.hide_render=True;c.hide_viewport=True

rng.seed(73105)
ground()
scene.render.film_transparent=False
terrain=project((0,0,0),45,2880,1520)
if draft:scene.render.resolution_percentage=50
render('outer')
if draft:scene.render.resolution_percentage=100
# Ground-only environment plus all eight editable master collections in the
# Outliner. The preview instances use exactly the four fresh outer sites.
src=Path(__file__).resolve()
anchor_text=(src.parents[1]/'src/ui.js').read_text(encoding='utf-8')
anchors=json.loads(re.search(r'const P01_OUTER_ANCHORS=Object.freeze\((\{.*?\})\);',anchor_text).group(1))
preview=collection('08 • Fresh allocation | hide to export empty terrain')
for (name,tier),c in models.items():
    scene.collection.children.unlink(c)
    c.hide_render=False;c.hide_viewport=False;c.use_fake_user=True
    c['anchor_pixels']=site['pivot']
    if tier==1:
        k='b-'+name
        o=bpy.data.objects.new(k,None);o.instance_type='COLLECTION';o.instance_collection=c
        o.location=(*world(*anchors[k][:2]),0);preview.objects.link(o)
for k,(x,y,w,h) in anchors.items():
    uv=pixel((*world(x,y),0))
    assert max(abs(uv[0]-2*x),abs(uv[1]-2*y))<.01, (k,uv)
assert abs(site['pivot'][0]-294)<.01 and abs(site['pivot'][1]-360)<.01
assert max(abs((a-b)/2-(c-d)/4) for a,b,c,d in zip(terrain['unit'],terrain['pivot'],site['unit'],site['pivot']))<.01
scene['projection']='Orthographic 30 degrees from vertical | 32 logical px/unit | world Z points up'
scene['placement']='8 independent collections. Select an empty in 08 and change its Instance Collection to swap stage. Camera and lighting shared.'
scene.render.filepath='//source-preview.png'
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type=='VIEW_3D':
            area.spaces.active.region_3d.view_perspective='CAMERA'
            area.spaces.active.shading.color_type='MATERIAL'
            area.spaces.active.overlay.show_overlays=False
if draft:
    scene.render.resolution_percentage=50
    scene.cycles.samples=6
    render('inspection')
    sys.exit(0)
bpy.data.texts.new('Authoring source • render-outer-city-3d.py').write(src.read_text(encoding='utf-8'))
blend=out/'Dacky_Outer_City_Pilot.blend'
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(blend),compress=True)
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
receipt={'schema':'dacky.outer.2','blender':bpy.app.version_string,'camera':'orthographic','angle_from_vertical':30,
         'terrain':terrain,'site':site,'logical':[1440,760],'logicalSite':[147,96],'logicalPivot':[73.5,90],
         'placement':'center horizontally on lot x, sprite top at lot y - 90. Use a common scale for 136/147. Depth = original lot y. Foundation with feathered contact shadow baked per RGBA pass. No foreground occluders over playable lots.',
         'anchors':anchors,'models':len(models),'mesh_vertices':sum(len(m.vertices) for m in bpy.data.meshes if m.users),
         'samples':scene.cycles.samples,'scriptSHA256':sha(src),'files':[]}
for p in [blend,out/'outer.png']+[out/f'{f}-{t}.png' for f,t in models]:
    item={'file':p.name,'bytes':p.stat().st_size,'sha256':sha(p)}
    if p.suffix=='.png' and p.stem!='outer':
        im=bpy.data.images.load(str(p));assert tuple(im.size)==(588,384)
        data=im.pixels[:][3::4];bpy.data.images.remove(im)
        pts=[(i%588,383-i//588) for i,a in enumerate(data) if a>.005]
        xs,ys=zip(*pts);box=[min(xs),min(ys),max(xs)+1,max(ys)+1]
        assert min(box[0],box[1],588-box[2],384-box[3])>=4,(p,box)
        item.update(alphaBounds=box,pivot=site['pivot'],family=p.stem[:-2],tier=int(p.stem[-1]))
    receipt['files'].append(item)
(out/'manifest.json').write_text(json.dumps(receipt,indent=2))
print('DACKY_3D_RENDER_RECEIPT',json.dumps(receipt),flush=True)
