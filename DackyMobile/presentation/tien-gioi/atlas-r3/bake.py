"""Original deterministic RGBA raster artwork, 2x pixels, offline Pillow only.
No SVG rasterization, no external textures. Atlas is the consumer source."""
from PIL import Image, ImageDraw, ImageFilter, ImageChops
from pathlib import Path
import math, random, json, hashlib
S=2
rng=random.Random(27361)
OUT=Path(__file__).parent
def mix(a,b,t):return tuple(round(x+(y-x)*t) for x,y in zip(a,b))
def noise(w,h,nx,ny):
    im=Image.new("L",(nx,ny)); im.putdata([rng.randrange(256) for _ in range(nx*ny)])
    return im.resize((w,h),Image.Resampling.BICUBIC).filter(ImageFilter.GaussianBlur(.6))
def jade(w,h,pale=False,alpha=255):
    w,h=w*S,h*S
    n1=noise(w,h,9,7);n2=noise(w,h,27,19);n3=noise(w,h,70,42)
    p1,p2,p3=n1.load(),n2.load(),n3.load()
    im=Image.new("RGBA",(w,h)); data=[]
    lo,hi=((69,126,120),(210,237,208)) if pale else ((13,37,52),(82,137,134))
    for y in range(h):
        v=y/max(1,h-1)
        for x in range(w):
            u=x/max(1,w-1); f=(p1[x,y]-127)/127;g=(p2[x,y]-127)/127
            # Broad subsurface mineral clouds and a few refracted veins.
            phase=2.1*u+1.25*v+.19*f+.07*g
            vein=math.exp(-((math.sin(math.pi*phase))/.15)**2)
            glow=math.exp(-((u-.24)**2/.25+(v-.05)**2/.18))
            edge=math.exp(-v*23)*.13+math.exp(-(1-v)*32)*.05
            t=max(0,min(1,.22+.33*glow+.13*f+.05*g+.027*(p3[x,y]-127)/127+.13*vein+edge))
            data.append((*mix(lo,hi,t),alpha))
    im.putdata(data);return im
def poly(w,h,inset=0,c=12):
    a=inset*S;c=c*S; W=w*S-1;H=h*S-1
    return [(a+c,a),(W-a-c,a),(W-a,a+c),(W-a,H-a-c),(W-a-c,H-a),(a+c,H-a),(a,H-a-c),(a,a+c)]
def mask(w,h,inset=0,c=12):
    im=Image.new("L",(w*S,h*S));ImageDraw.Draw(im).polygon(poly(w,h,inset,c),fill=255);return im
def line(draw,pts,color,width=1):
    draw.line([(round(x*S),round(y*S)) for x,y in pts],fill=color,width=max(1,round(width*S)),joint="curve")
def bez(points,n=28):
    a,b,c,d=points
    return [((1-t)**3*a[0]+3*t*(1-t)**2*b[0]+3*t*t*(1-t)*c[0]+t**3*d[0],(1-t)**3*a[1]+3*t*(1-t)**2*b[1]+3*t*t*(1-t)*c[1]+t**3*d[1]) for t in (k/n for k in range(n+1))]
def curve(draw,points,col,width=1):line(draw,bez(points),col,width)
def cloud(draw,x,y,s=1,flip=1):
    # Two flowing cloud curls; narrow bright crest, recessed shadow.
    arcs=[[(0,20),(10,18),(10,7),(21,9)],[(21,9),(34,12),(32,26),(22,22)],[(22,22),(15,18),(22,14),(24,18)],[(0,20),(16,30),(30,25),(42,16)],[(42,16),(51,11),(58,17),(55,24)]]
    for p in arcs:
        xy=[(x+flip*u*s,y+v*s) for u,v in p]
        curve(draw,[(u,v+.8) for u,v in xy],(9,32,40,210),1.9*s)
        curve(draw,xy,(221,207,157,240),.85*s)
        curve(draw,[(u,v-.55) for u,v in xy],(252,247,214,160),.45*s)
def flower(draw,x,y,r=8):
    for k in range(5):
        a=2*math.pi*k/5-math.pi/2
        p=[]
        for i in range(25):
            t=i/24*2*math.pi
            u=math.cos(t)*r*.37;v=(math.sin(t)+1)*r*.55
            p.append((x+math.cos(a)*v-math.sin(a)*u,y+math.sin(a)*v+math.cos(a)*u))
        draw.polygon([(round(u*S),round(v*S)) for u,v in p],fill=(210,233,210,240))
        line(draw,p+[p[0]],(193,175,125,255),.6)
    draw.ellipse(((x-2)*S,(y-2)*S,(x+2)*S,(y+2)*S),fill=(246,223,163,255))
def frame(w,h,cut=12,thick=7,pale=False,ring=False,ornament=True):
    base=jade(w,h,pale);m=mask(w,h,0,cut)
    if ring:m=ImageChops.subtract(m,mask(w,h,thick,max(2,cut-thick/2)))
    base.putalpha(m)
    d=ImageDraw.Draw(base)
    for inset,col,width in [(1,(82,67,40,255),1.8),(2,(239,226,185,255),1),(3,(146,126,83,255),.65),(4,(198,237,212,220),.6),(thick-1,(12,37,47,230),.8)]:
        p=poly(w,h,inset,max(2,cut-inset*.4));d.line(p+[p[0]],fill=col,width=max(1,round(width*S)),joint="curve")
    # restrained ornament is always confined to 9-slice corners/ends.
    if ornament:
        for x,y,flip in [(4,1,1),(w-5,1,-1)]:
            cloud(d,x,y,.38 if w<150 else .45,flip)
        if h>65:
            for x,y,flip in [(4,h-17,1),(w-5,h-17,-1)]:cloud(d,x,y,.36,flip)
    return base
def seal(w=84):
    im=Image.new("RGBA",(w*S,w*S)); d=ImageDraw.Draw(im)
    for r in range(w//2-1,0,-1):
        t=1-r/(w/2); a=int(110*(1-t)**.5+90*t)
        d.ellipse(((w/2-r)*S,(w/2-r)*S,(w/2+r)*S,(w/2+r)*S),fill=(*mix((28,76,79),(152,221,189),t),a))
    d.ellipse((8*S,8*S,(w-8)*S,(w-8)*S),outline=(239,222,171,255),width=2*S)
    d.ellipse((11*S,11*S,(w-11)*S,(w-11)*S),outline=(133,190,169,235),width=S)
    for i in range(8):
        a=i*math.pi/4; x=w/2+math.cos(a)*26;y=w/2+math.sin(a)*26
        flower(d,x,y,3.8)
    flower(d,w/2,w/2,16)
    return im
def crest():
    im=Image.new("RGBA",(192*S,48*S));d=ImageDraw.Draw(im)
    cloud(d,4,7,1.08);cloud(d,188,7,1.08,-1)
    for p in [[(43,31),(64,31),(73,12),(96,24)],[(149,31),(128,31),(119,12),(96,24)]]:
        curve(d,p,(225,210,162,245),1.1)
    flower(d,96,23,10);return im
def well():
    im=frame(88,88,13,7);d=ImageDraw.Draw(im)
    for rad,alpha in [(34,70),(27,60),(19,50)]:
        d.ellipse(((44-rad)*S,(44-rad)*S,(44+rad)*S,(44+rad)*S),outline=(179,221,190,alpha),width=S)
    return im
def vital():
    im=frame(120,14,5,4,ornament=False);return im
def material():
    im=jade(420,280,alpha=238);return im
def bake(out=OUT):
    out.mkdir(parents=True,exist_ok=True)
    sprites={
        "frame":frame(112,112,14,9,ring=True),
        "chrome":frame(320,64,14,7,ring=True),
        "button":frame(144,44,9,6),
        "button-selected":frame(144,44,9,6,pale=True),
        "tooltip":frame(112,112,14,9,ring=True),
        "modal":frame(144,144,16,10,ring=True),
        "relic":well(),
        "vital":vital(),
        "seal":seal(),
        "crest":crest(),
        "material":material(),
        "icon-crest":frame(32,32,7,4,ornament=False),
        "cast":frame(200,48,10,6),
    }
    # Fixed shelf packing, padded cells, lossless PNG, no scaling on export.
    W=1536;pad=4;x=y=pad;row=0;rect={}
    for k,im in sprites.items():
        w,h=im.size
        if x+w+pad>W:x=pad;y+=row+pad;row=0
        rect[k]={"x":x,"y":y,"w":w,"h":h,"scale":S}
        x+=w+pad;row=max(row,h)
    H=y+row+pad;atlas=Image.new("RGBA",(W,H))
    for k,im in sprites.items():
        q=rect[k];atlas.paste(im,(q["x"],q["y"]))
    path=out/"tien-gioi-r3.png";atlas.save(path,optimize=True)
    receipt={"version":"r3","size":[W,H],"scale":S,"sprites":rect,"sha256":hashlib.sha256(path.read_bytes()).hexdigest(),"bytes":path.stat().st_size,"source":"original procedural mineral shading and hand-authored cloud curves; no SVG conversion"}
    (out/"atlas.json").write_text(json.dumps(receipt,indent=2),encoding="utf-8")
    return receipt
if __name__=="__main__":print(json.dumps(bake(),ensure_ascii=False))
