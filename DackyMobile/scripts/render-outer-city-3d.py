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
scene.render.engine='CYCLES';scene.cycles.device='CPU';scene.cycles.samples=48
scene.cycles.use_denoising=False;scene.cycles.max_bounces=5
scene.cycles.diffuse_bounces=2;scene.cycles.glossy_bounces=2
scene.render.image_settings.file_format='PNG';scene.render.image_settings.color_mode='RGBA'
scene.render.resolution_percentage=100
scene.view_settings.view_transform='AgX'
scene.world.use_nodes=True
bg=scene.world.node_tree.nodes.get('Background');bg.inputs[0].default_value=(.52,.66,.80,1);bg.inputs[1].default_value=.42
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
roof=material('Glazed dark teal tiles',(.041,.115,.12),.38,noise=(18,.025))
tile=material('Tile edge glaze',(.09,.22,.20),.38)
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
        self.mesh(m,verts,faces)
    def finish(self):
        for m,(v,f) in self.b.items():
            data=bpy.data.meshes.new(self.coll.name+' | '+m.name);data.from_pydata(v,[],f);data.update()
            o=bpy.data.objects.new(data.name,data);self.coll.objects.link(o);data.materials.append(m)
            if m in leaf or m==rock:
                for p in data.polygons:p.use_smooth=True
def collection(name):
    c=bpy.data.collections.new(name);scene.collection.children.link(c);return c
def tree(B,x,y,s=1,z=0):
    B.tube(wood,(x,y,z),(x+.08*s,y,z+1.2*s),.095*s,.04*s)
    for j in range(6):
        a=j*2.4;xx=x+cos(a)*.43*s;yy=y+sin(a)*.39*s;zz=z+s*(1.1+.14*j)
        B.tube(wood,(x,y,z+.55*s),(xx,yy,zz),.035*s,.013*s)
        for k in range(4):
            ax=rng.uniform(-.31,.31)*s;ay=rng.uniform(-.31,.31)*s
            B.ball(leaf[(j+k)%len(leaf)],xx+ax,yy+ay,zz+rng.uniform(-.1,.22)*s,rng.uniform(.27,.51)*s,rng.uniform(.25,.47)*s,rng.uniform(.22,.43)*s)
def conifer(B,x,y,s,z=0):
    B.tube(wood,(x,y,z),(x,y,z+2.2*s),.10*s,.03*s)
    for j in range(6):
        h=z+(.45+j*.27)*s;r=(.64-j*.082)*s
        B.tube(leaf[j%4],(x,y,h),(x,y,h+.68*s),r,.015*s,10)
def roof_form(B,x,y,z,w,d,h):
    # Concave glazed gable, raised eaves, individually modeled tile ribs.
    # Ridge runs horizontally; end ornaments turn upwards.
    nx=24;ny=12;verts=[]
    def height(u,v):return z+h*(1-abs(v)**.74)+.14*(abs(u)**5)+.10*(abs(v)**5)
    for j in range(ny+1):
        v=-1+2*j/ny
        for i in range(nx+1):
            u=-1+2*i/nx;verts.append((x+u*w/2,y+v*d/2,height(u,v)))
    faces=[(j*(nx+1)+i,j*(nx+1)+i+1,(j+1)*(nx+1)+i+1,(j+1)*(nx+1)+i) for j in range(ny) for i in range(nx)]
    B.mesh(roof,verts,faces)
    for i in range(nx+1):
        u=-1+2*i/nx
        for j in range(ny):
            v1=-1+2*j/ny;v2=-1+2*(j+1)/ny
            B.tube(tile,(x+u*w/2,y+v1*d/2,height(u,v1)+.013),(x+u*w/2,y+v2*d/2,height(u,v2)+.013),.024,.024,5)
    for v in(-1,1):
        for i in range(nx):
            a=-1+2*i/nx;b=-1+2*(i+1)/nx
            B.tube(wood2,(x+a*w/2,y+v*d/2,height(a,v)),(x+b*w/2,y+v*d/2,height(b,v)),.045,.045)
    B.tube(tile,(x-w/2,y,z+h+.11),(x+w/2,y,z+h+.11),.06)
    for side in(-1,1):
        B.tube(gold,(x+side*(w/2-.16),y,z+h+.1),(x+side*w/2,y,z+h+.34),.046,.022)
def house(B,x,y,w=1.35,d=.85,h=.78):
    B.box(stone,x,y,.08,w+.18,d+.16,.16)
    B.box(plaster,x,y,h/2+.13,w,d,h)
    for xx in(-w/2,w/2):
        for yy in(-d/2,d/2):B.box(wood,x+xx,y+yy,h/2+.13,.075,.075,h+.12)
    for zz in(.20,h+.10):B.box(wood,x,y-d/2-.022,zz,w+.08,.06,.08)
    B.box(wood,x,y-d/2-.04,.43,.31,.07,.60)
    for xx in(-.40,.40):
        B.box(black,x+xx,y-d/2-.047,.56,.24,.04,.28)
        for off in(-.075,0,.075):B.box(wood2,x+xx+off,y-d/2-.073,.56,.025,.025,.28)
        B.box(wood2,x+xx,y-d/2-.076,.56,.24,.026,.026)
    B.box(wood2,x,y-d/2-.14,.08,.48,.27,.10)
    roof_form(B,x,y,h+.18,w+.50,d+.48,.42)
    for xx in(-w/2+.15,w/2-.15):
        B.box(gold,x+xx,y-d/2-.08,h-.02,.10,.10,.15)
def fence(B,x1,y1,x2,y2):
    a=Vector((x1,y1,0));b=Vector((x2,y2,0));n=max(1,round((b-a).length/.36))
    for i in range(n+1):
        p=a.lerp(b,i/n);B.box(wood,p.x,p.y,.21,.055,.055,.42)
    for z in(.14,.29):B.tube(wood2,(x1,y1,z),(x2,y2,z),.025)
def boulder(B,x,y,z,s,m=rock):
    B.ball(m,x,y,z+.23*s,.47*s,.37*s,.38*s,7,4)
    B.ball(m,x+.15*s,y-.12*s,z+.30*s,.29*s,.30*s,.32*s,6,4)
def local_site(B,m=dirt):
    # Layered footing is actual geometry, shaded by the common lighting.
    B.box(stone,0,1.19,.055,3.85,2.20,.11)
    B.box(m,0,1.19,.105,3.72,2.07,.10)
def farm(B,advanced):
    local_site(B,dirt);house(B,-1.12,1.68,1.05,.62,.57)
    for x in(-.20,.44,1.08):
        B.box(water,x,.95,.165,.57,1.52,.04)
        for j in range(8):
            yy=.29+j*.19
            for k in range(3):
                xx=x-.18+k*.18
                for n in range(3):
                    B.tube(rice,(xx,yy,.18),(xx+rng.uniform(-.05,.05),yy+rng.uniform(-.06,.06),.43+rng.uniform(0,.10)),.013,.006,4)
                B.ball(ricegold,xx,yy,.46,.035,.035,.065,5,3)
    for x in(-1.62,-.55):B.box(wood2,x,.40,.20,.55,.26,.10)
    if advanced:
        house(B,-1.12,.59,.85,.55,.54)
        for j in range(4):B.tube(wood2,(-.43,.3+j*.22,.18),(-.43,.3+j*.22,.55),.045)
    fence(B,-1.85,.12,1.84,.12)
def grove(B,advanced):
    local_site(B,grass);house(B,-1.02,.62,1.22,.72,.65)
    for x,y,s in [(.42,.55,.65),(1.24,1.30,.85),(-.08,1.70,.83),(-1.14,1.85,.65)]:
        tree(B,x,y,s,.15)
    for j in range(5 if advanced else 3):
        B.tube(wood2,(.56,.24+j*.12,.22),(1.61,.24+j*.12,.22),.08,.08,8)
    if advanced:
        B.box(wood,.75,.76,.26,.85,.52,.16)
        roof_form(B,.75,.76,.72,1.25,.84,.25)
        for xx in(.32,1.18):
            for yy in(.45,1.07):B.box(wood,xx,yy,.43,.06,.06,.58)
    fence(B,-1.86,.12,-.42,.12)
def mine(B,advanced,is_copper=False):
    local_site(B,stone)
    house(B,-1.02,.57,1.15,.69,.65)
    ore=copper if is_copper else stone
    for x,y,s in [(0.7,1.39,1.1),(1.35,1.71,.88),(.19,1.74,.72),(.6,2.06,.8)]:
        boulder(B,x,y,.15,s,rock)
    # Timber framed adit, rails, mine cart and real ore chunks.
    B.box(black,.66,1.04,.50,.58,.12,.69)
    for x in(.28,1.04):B.box(wood,x,.96,.55,.11,.15,.81)
    B.box(wood2,.66,.94,.97,.88,.18,.11)
    for x in(.49,.83):
        B.tube(wood2,(x,.14,.21),(x,.95,.21),.026)
    for y in(.20,.39,.58,.77):B.box(wood,.66,y,.19,.56,.08,.06)
    B.box(wood,.66,.38,.34,.48,.37,.26)
    for x in(.37,.95):
        for y in(.24,.52):B.tube(stone,(x-.03,y,.24),(x+.03,y,.24),.095,.095,9)
    for j in range(7):boulder(B,.49+rng.random()*.32,.25+rng.random()*.23,.43,.22,ore)
    if advanced:
        B.box(stone,1.45,.49,.22,.57,.64,.13)
        for j in range(6):boulder(B,1.23+rng.random()*.35,.25+rng.random()*.43,.25,.34,ore)
        if is_copper:
            B.tube(stone,(1.48,.57,.22),(1.48,.57,1.05),.22,.14,12)
            B.tube(gold,(1.48,.57,1.04),(1.48,.57,1.13),.20,.20,12)
    fence(B,-1.86,.12,-.40,.12)
def ground_height(x,y):
    # Keep the inhabited plain flat. Hills occupy only the distant north.
    edge=max(0,min(1,(y-10.4)/5))
    return edge*(1.4+.8*sin(x*.37)+.60*sin(x*.71+y*.41)) + max(0,abs(x)-21)*.14
land=collection('01 | Outer city landscape')
B=MeshBatch(land)
nx,ny=150,112;verts=[]
for j in range(ny+1):
    y=-18+j*36/ny
    for i in range(nx+1):
        x=-24+i*48/nx;verts.append((x,y,ground_height(x,y)-.045))
faces=[(j*(nx+1)+i,j*(nx+1)+i+1,(j+1)*(nx+1)+i+1,(j+1)*(nx+1)+i) for j in range(ny) for i in range(nx)]
B.mesh(grass,verts,faces)
# Ground-level curves follow the actual row gaps, not the plot centers.
scale=32;proj=cos(pi/6)
def world(px,py):return ((px-720)/scale,(380-py)/(scale*proj))
def path(points,width,m=road):
    for a,b in zip(points,points[1:]):
        ax,ay=world(*a);bx,by=world(*b);dx=bx-ax;dy=by-ay;L=sqrt(dx*dx+dy*dy)
        B.box(m,(ax+bx)/2,(ay+by)/2,.012,L+.04,width,.035,math.atan2(dy,dx))
for j,py in enumerate([232,347,462,577,692]):
    path([(0,py+3),(250,py),(490,py-1),(730,py+2),(990,py),(1200,py-2),(1440,py+1)],.37)
path([(706,115),(710,145),(720,176),(714,215)],.40)
# River at the top and foothill pines; no vegetation is placed on interactive lots.
river=[(0,72),(180,94),(370,75),(550,56),(730,77),(930,53),(1130,68),(1440,40)]
path(river,1.20,water);path([(x,y+23) for x,y in river],.27,dirt)
for i in range(75):
    x=rng.uniform(-23,23);y=rng.uniform(10.8,17.5);z=ground_height(x,y)
    if i%3:conifer(B,x,y,rng.uniform(.65,1.55),z)
    else:tree(B,x,y,rng.uniform(.65,1.2),z)
for i in range(48):
    x=rng.choice([-1,1])*rng.uniform(22.1,23.7);y=rng.uniform(-13,9);tree(B,x,y,rng.uniform(.6,1.0),ground_height(x,y))
# Small natural grasses and stones in unused gaps along the paths.
for j,py in enumerate([232,347,462,577,692]):
    for i in range(65):
        x,y=world(rng.uniform(15,1425),py+rng.choice([-1,1])*rng.uniform(8,12))
        for k in range(4):
            B.tube(leaf[(i+k)%4],(x,y,.02),(x+rng.uniform(-.04,.04),y+rng.uniform(-.04,.04),rng.uniform(.08,.18)),.012,.003,4)
        if i%9==0:boulder(B,x,y,0,rng.uniform(.13,.28),stone)
B.finish()
# One lighting rig shared by environment and all model passes.
def light(name,typ,energy,loc,aim,size=None):
    d=bpy.data.lights.new(name,typ);d.energy=energy
    if typ=='SUN':d.angle=math.radians(7)
    if size and typ=='AREA':d.shape='DISK';d.size=size
    o=bpy.data.objects.new(name,d);scene.collection.objects.link(o);o.location=loc;o.rotation_euler=(Vector(aim)-o.location).to_track_quat('-Z','Y').to_euler();return o
light('Warm late morning sun','SUN',2.25,(-12,-8,16),(0,0,0))
camd=bpy.data.cameras.new('Orthographic projection master');camd.type='ORTHO'
cam=bpy.data.objects.new('Orthographic projection master',camd);scene.collection.objects.link(cam);scene.camera=cam
def camera(target,width,w,h):
    p=Vector(target);cam.location=p+Vector((0,-25,25*sqrt(3)));cam.rotation_euler=(p-cam.location).to_track_quat('-Z','Y').to_euler();camd.ortho_scale=width
    scene.render.resolution_x=w;scene.render.resolution_y=h
def render(name):
    scene.render.filepath=str(out/(name+'.png'));bpy.ops.render.render(write_still=True)
models={}
for name,builder in [('farm',farm),('grove',grove),('mine',lambda B,a:mine(B,a,False)),('foundryfield',lambda B,a:mine(B,a,True))]:
    for tier in (1,2):
        c=collection(name+' | '+('early' if tier==1 else 'developed'));b=MeshBatch(c);builder(b,tier==2);b.finish();c.hide_render=True;c.hide_viewport=True;models[(name,tier)]=c
camera((0,0,0),45,2880,1520);scene.render.film_transparent=False
render('outer')
land.hide_render=True
# Transparent per-site passes. Exact common world scale: 4.59375 units=147px.
scene.render.film_transparent=True
for (name,tier),c in models.items():
    c.hide_render=False;c.hide_viewport=False
    camera((0,1.18,.35),4.59375,588,384)
    render(name+'-'+str(tier))
    c.hide_render=True;c.hide_viewport=True
# Editable populated source: collection instances, not flattened raster images.
land.hide_render=False;scene.render.film_transparent=False
camera((0,0,0),45,2880,1520)
preview=collection('03 | Sample placement — original ground anchor reference')
for i,(name,tier) in enumerate([('mine',1),('farm',1),('grove',2),('foundryfield',2)]):
    c=models[(name,tier)]
    # source collections live outside the visible scene; instances render independently
    scene.collection.children.unlink(c)
    c.hide_render=False;c.hide_viewport=False
    o=bpy.data.objects.new(name+' sample',None);o.instance_type='COLLECTION';o.instance_collection=c
    x,y=world(180+i*180,221);o.location=(x,y,0);preview.objects.link(o)
for c in models.values():
    if c.name in scene.collection.children:
        scene.collection.children.unlink(c);c.hide_render=False;c.hide_viewport=False
    c.use_fake_user=True
scene['Dacky_art_pilot']='Original mesh assets, ground pass and transparent site passes. Source collections retained.'
scene['projection']='Orthographic, 30 degrees from vertical, 32 px/unit at logical 1440x760'
scene.render.filepath=str(out/'source-preview.png')
bpy.ops.wm.save_as_mainfile(filepath=str(out/'Dacky_Outer_City_Pilot.blend'))
receipt={'blender':bpy.app.version_string,'camera':'orthographic','angle_from_vertical':30,'terrain':[2880,1520],'site':[588,384],'models':8,'mesh_vertices':sum(len(m.vertices) for m in bpy.data.meshes),'files':[]}
for p in sorted(out.glob('*.png')):
    receipt['files'].append({'file':p.name,'bytes':p.stat().st_size,'sha256':hashlib.sha256(p.read_bytes()).hexdigest()})
(out/'manifest.json').write_text(json.dumps(receipt,indent=2))
print('DACKY_3D_RENDER_RECEIPT',json.dumps(receipt),flush=True)
