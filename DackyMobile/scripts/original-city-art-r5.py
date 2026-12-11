"""Dacky CITY ORIGINAL R5. Authored 2.5D architecture + terrain painter.

All imagery is generated from original geometry, palettes, seeded materials and
brush marks. No read/open of the old WebP masters (only their manifest IDs).
Pillow is the existing build dependency. No network, ImageGen, or extra service.
The painter outputs the actual WebP files used by both canonical game builds.
"""
from pathlib import Path
import hashlib
import json
import math
import random
import re
import sys

from PIL import Image, ImageDraw, ImageFilter, ImageOps, ImageEnhance

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "assets/city-refinement"
OUT = Path(sys.argv[1]).resolve()
assert OUT != SOURCE.resolve(), "Keep original masters"
OUT.mkdir(parents=True, exist_ok=True)
LANCZOS = Image.Resampling.LANCZOS
W,H=1440,760
IDS=("citadel wall government academy altar manor hostel embassy clinic housing "
     "market granary storehouse caravan foundry barracks training workshop watch "
     "skirmisher stable lumber quarry farm grove mine foundryfield").split()
GROUNDS=["inner-city-ground","inner-city-2-ground","outer-city-ground"]
UI=(ROOT/"src/ui.js").read_text(encoding="utf-8")
def registry(name):
    m=re.search(r"const "+name+r"=Object\.freeze\((\{.*?\})\);",UI,re.S)
    assert m,name
    return json.loads(m.group(1))
ANCHORS=[registry("P01_INNER_ANCHORS"),registry("P01_SECOND_INNER_LAYOUT"),registry("P01_OUTER_ANCHORS")]
assert [len(x) for x in ANCHORS]==[30,28,37]
assert len(set(ANCHORS[0])-{"citadel","wall"})+len(ANCHORS[1])+len(ANCHORS[2])==93
assert len(IDS)==len(set(IDS))==27

def tone(c,m=1.0,add=0):
    return tuple(max(0,min(255,round(v*m+add))) for v in c[:3])
def mix(a,b,t):
    return tuple(round(x+(y-x)*t) for x,y in zip(a[:3],b[:3]))

STONE=(160,151,124); LIGHTSTONE=(201,189,152)
WOOD=(122,65,43); VERMILION=(154,67,42)
PLASTER=(218,199,155); JADE=(50,112,105)
TEAL=(42,81,83); GOLD=(190,150,70)
CLAY=(131,77,53); DARK=(51,54,43)

# Original architectural projection. East and south faces have different
# lighting; tile curves and ridgelines are drawn as geometry, not pasted icons.
class Painter:
    def __init__(self,seed,tier=0):
        self.rng=random.Random(seed)
        self.tier=tier
        self.im=Image.new("RGBA",(1100,860),(0,0,0,0))
        self.d=ImageDraw.Draw(self.im)
        self.scale=4.3
        self.ox=550;self.oy=475
    def p(self,x,y,z=0):
        s=self.scale
        return (round(self.ox+(x-y)*.866*s),round(self.oy+(x+y)*.48*s-z*s))
    def poly(self,points,color,outline=None):
        xy=[self.p(*v) for v in points]
        self.d.polygon(xy,fill=color)
        if outline:self.d.line(xy+[xy[0]],fill=outline,width=2,joint="curve")
    def line(self,pts,c,w=1):
        self.d.line([self.p(*p) for p in pts],fill=c,width=max(1,round(w*self.scale)),joint="curve")
    def dot(self,x,y,z,r,c):
        a,b=self.p(x,y,z);n=r*self.scale
        self.d.ellipse((a-n,b-n,a+n,b+n),fill=c)
    def oval(self,x,y,z,rx,ry,c):
        a,b=self.p(x,y,z)
        self.d.ellipse((a-rx*self.scale,b-ry*self.scale,a+rx*self.scale,b+ry*self.scale),fill=c)
    def plane(self,x,y,w,d,z,c,edge=None):
        self.poly([(x,y,z),(x+w,y,z),(x+w,y+d,z),(x,y+d,z)],c,edge)
    def block(self,x,y,w,d,z,h,c,edge=None,stone=False):
        if w<=0 or d<=0 or h<=0:return
        t=z+h;e=edge or tone(c,.58)
        self.poly([(x+w,y,z),(x+w,y+d,z),(x+w,y+d,t),(x+w,y,t)],tone(c,.70),e)
        self.poly([(x,y+d,z),(x+w,y+d,z),(x+w,y+d,t),(x,y+d,t)],tone(c,.88),e)
        self.plane(x,y,w,d,t,tone(c,1.15),e)
        if stone:
            for k in range(1,int(h/3)+1):
                zz=z+k*3
                if zz>=t:continue
                self.line([(x,y+d,zz),(x+w,y+d,zz)],tone(c,.62),.22)
                self.line([(x+w,y,zz),(x+w,y+d,zz)],tone(c,.53),.22)
                for off in range(0,int(w),7):
                    xx=x+off+(3 if k%2 else 0)
                    if x<xx<x+w:self.line([(xx,y+d,zz-3),(xx,y+d,zz)],tone(c,.67),.18)
                for off in range(0,int(d),7):
                    yy=y+off+(3 if k%2 else 0)
                    if y<yy<y+d:self.line([(x+w,yy,zz-3),(x+w,yy,zz)],tone(c,.57),.18)
    def pillar(self,x,y,z,h,r=1.7,c=VERMILION):
        self.block(x-r,y-r,r*2,r*2,z,h,c)
        self.block(x-r-0.5,y-r-0.5,r*2+1,r*2+1,z,1.0,STONE)
        self.block(x-r-0.4,y-r-0.4,r*2+.8,r*2+.8,z+h-1,1.1,GOLD)
    def stairs(self,x,y,w,n=4,z=0):
        for j in range(n):
            self.block(x,y+j*2.5,w,2.8,z,2.0*(n-j),LIGHTSTONE,stone=True)
    def roof(self,x,y,w,d,z,rise,color=JADE):
        # East Asian hipped roof with curled eaves, actual tiled strips.
        over=3.6
        x-=over;y-=over;w+=2*over;d+=2*over
        ridge=max(3,w*.57);cx=x+w/2;cy=y+d/2
        def surf(u,v,side):
            # u=0..1 along ridge, v=0 ridge .. 1 eave.
            length=ridge+(w-ridge)*v
            xx=cx+(u-.5)*length
            yy=cy+side*(d*.5*v)
            curl=(abs(u-.5)*2)**7*2.9*v**3
            zz=z+rise*(1-v)**1.75+curl
            return (xx,yy,zz)
        # Far slope, then right/near slopes. Different light per surface.
        for side in (-1,1):
            for j in range(12):
                v0=j/12;v1=(j+1)/12
                for i in range(18):
                    u0=i/18;u1=(i+1)/18
                    k=(.82 if side==1 else .64)+.23*(1-v0)+self.rng.uniform(-.047,.047)
                    c=tone(color,k)
                    self.poly([surf(u0,v0,side),surf(u1,v0,side),surf(u1,v1,side),surf(u0,v1,side)],c)
                if j%2==1:
                    self.line([surf(i/18,v1,side) for i in range(19)],tone(color,.55),.18)
            for i in range(19):
                u=i/18
                self.line([surf(u,j/12,side) for j in range(13)],tone(color,1.27),.23)
            self.line([surf(i/18,1,side) for i in range(19)],tone(GOLD,.72),.75)
            self.line([surf(i/18,.95,side) for i in range(19)],tone(color,1.48),.46)
        # Four raised corners and a sculpted ridge with gold/ceramic finials.
        self.line([(cx-ridge/2,cy,z+rise),(cx+ridge/2,cy,z+rise)],tone(GOLD,1.07),1.15)
        for sign in (-1,1):
            xx=cx+sign*ridge/2
            self.line([(xx-sign*2,cy,z+rise),(xx,cy,z+rise+1.7),(xx+sign*1.2,cy,z+rise+3.3)],GOLD,.95)
            for sy in (-1,1):
                end=surf(0 if sign<0 else 1,1,sy)
                self.line([(end[0]-sign*3,end[1]-sy*1.5,end[2]-1),end,(end[0]+sign*.8,end[1]+sy*.4,end[2]+2)],tone(GOLD,1.16),.8)
    def window(self,x,y,z,w=5,h=7,c=(64,72,63)):
        self.poly([(x,y,z),(x+w,y,z),(x+w,y,z+h),(x,y,z+h)],tone(WOOD,.75))
        self.poly([(x+.55,y+.05,z+.55),(x+w-.55,y+.05,z+.55),
                   (x+w-.55,y+.05,z+h-.55),(x+.55,y+.05,z+h-.55)],c)
        for i in (1,2):
            self.line([(x+w*i/3,y+.1,z+.5),(x+w*i/3,y+.1,z+h-.5)],tone(GOLD,.8),.23)
        self.line([(x+.5,y+.1,z+h*.55),(x+w-.5,y+.1,z+h*.55)],tone(GOLD,.8),.24)
    def house(self,x,y,w,d,z=5,h=18,roof=JADE,wall=PLASTER,stories=1,openhall=False):
        self.block(x-1,y-1,w+2,d+2,z-2,2,LIGHTSTONE,stone=True)
        self.block(x,y,w,d,z,h,wall if not openhall else tone(wall,.69))
        # Timber frame / ornate front door and lattice windows.
        front=y+d+.25
        for xx in [x+1,x+w*.27,x+w*.73,x+w-1]:
            self.pillar(xx,front,z,h,1.0,VERMILION if self.tier>=1 else WOOD)
        self.block(x,front-1,w,1.3,z+h-2,2.3,WOOD)
        self.window(x+w*.43,front+.2,z+.4,w*.14,h*.70,(49,57,53))
        for f in (.10,.72):
            self.window(x+w*f,front+.3,z+h*.31,w*.15,h*.46)
        for j in range(1,4):
            yy=y+d*j/4
            self.line([(x+w+.1,yy,z+2),(x+w+.1,yy,z+h-2)],tone(WOOD,.82),.64)
        self.stairs(x+w*.39,y+d,w*.22,3,z-3)
        self.roof(x,y,w,d,z+h+1,max(8,min(17,w*.27)),roof)
        for k in range(1,stories):
            zz=z+h+8+(k-1)*14
            shrink=.65**k
            ww=w*shrink;dd=d*shrink
            xx=x+(w-ww)/2;yy=y+(d-dd)/2
            self.block(xx,yy,ww,dd,zz,10,wall)
            self.window(xx+ww*.34,yy+dd+.15,zz+1,ww*.32,7)
            self.roof(xx,yy,ww,dd,zz+11,max(6,ww*.26),roof)
    def fence(self,x,y,w,d,z=4,h=5):
        for xx in range(math.ceil(x),math.floor(x+w)+1,7):
            self.pillar(xx,y+d,z,h,.65,WOOD)
        self.line([(x,y+d,z+h*.65),(x+w,y+d,z+h*.65)],WOOD,.7)
        for yy in range(math.ceil(y),math.floor(y+d)+1,7):
            self.pillar(x+w,yy,z,h,.65,WOOD)
        self.line([(x+w,y,z+h*.65),(x+w,y+d,z+h*.65)],WOOD,.7)
    def tree(self,x,y,z=3,height=21,flower=False):
        self.line([(x,y,z),(x-.5,y,z+height*.67)],(92,63,41),1.6)
        a,b=self.p(x,y,z+height*.75)
        rr=height*self.scale*.33
        pal=[(45,76,52),(62,96,57),(84,116,61),(126,141,71),(156,160,83)]
        if flower:pal=[(110,63,73),(151,86,106),(190,124,143),(218,164,171),(239,199,193)]
        for k in range(35):
            ang=self.rng.random()*math.tau;r=rr*math.sqrt(self.rng.random())
            dx=math.cos(ang)*r;dy=math.sin(ang)*r*.66
            size=self.rng.uniform(.18,.43)*rr
            col=pal[min(4,max(0,int(2-dy/rr*3+ self.rng.uniform(-1,1))))]
            self.d.ellipse((a+dx-size,b+dy-size*.72,a+dx+size,b+dy+size*.72),fill=col)
        for k in range(18):
            dx=self.rng.uniform(-rr*.7,rr*.7);dy=self.rng.uniform(-rr*.45,rr*.25)
            self.d.ellipse((a+dx-2,b+dy-1,a+dx+3,b+dy+2),fill=tone(pal[-1],.94))
    def stone(self,x,y,z,r=4,ore=None):
        c=ore or (129,135,121)
        self.poly([(x-r,y,z),(x+r,y,z),(x+r*.65,y+r,z+r*.25),(x,y+r,z+r*.65),(x-r*.65,y+r,z+r*.25)],tone(c,.67))
        self.poly([(x-r,y,z),(x,y-r,z+r*.85),(x+r,y,z),(x,y+r,z+r*.65)],tone(c,1.05))
        self.poly([(x,y-r,z+r*.85),(x+r,y,z),(x,y+r,z+r*.65)],tone(c,.83))
    def barrel(self,x,y,z,r=2.6,h=5,c=(156,108,60)):
        self.oval(x,y,z,r,r*.53,tone(c,.65))
        a,b=self.p(x,y,z);a2,b2=self.p(x,y,z+h)
        self.d.rectangle((a-r*self.scale,b2,a+r*self.scale,b),fill=tone(c,.82))
        self.oval(x,y,z+h,r,r*.53,tone(c,1.18))
        for zz in (z+1,z+h-1):
            self.oval(x,y,zz,r+.15,r*.18,tone(c,.55))
    def flag(self,x,y,z,h,c=VERMILION):
        self.line([(x,y,z),(x,y,z+h)],tone(GOLD,1.1),.55)
        self.poly([(x,y,z+h),(x+7,y+.8,z+h-1),(x+6,y+1.5,z+h-8),(x,y,z+h-6)],c)
        self.line([(x,y,z+h),(x+7,y+.8,z+h-1)],tone(GOLD,1.12),.35)
    def awning(self,x,y,w,d,z,c=CLAY):
        for xx,yy in ((x,y),(x+w,y),(x,y+d),(x+w,y+d)):
            self.pillar(xx,yy,4,z-4,.75,WOOD)
        for i in range(6):
            a=x+w*i/6;b=x+w*(i+1)/6
            self.poly([(a,y,z+2),(b,y,z+2),(b,y+d,z),(a,y+d,z)],tone(c,.85 if i%2 else 1.13),tone(c,.68))
        self.line([(x,y+d,z),(x+w,y+d,z)],tone(GOLD,.9),.45)
    def log(self,x,y,z,length=10,r=1.9):
        self.block(x,y,length,r*2,z,r*2,(129,90,49))
        self.oval(x+length,y+r,z+r,r*.77,r,tone((172,129,76),1.1))
        self.oval(x+length,y+r,z+r,r*.40,r*.57,(122,86,51))
    def pond(self,x,y,w,d,z=3):
        self.plane(x,y,w,d,z,(52,107,109),tone(STONE,.7))
        for i in range(7):
            xx=x+self.rng.uniform(1,w-2);yy=y+self.rng.uniform(1,d-2)
            self.line([(xx,yy,z+.2),(xx+min(4,x+w-xx),yy,z+.2)],(128,174,159),.2)
    def crop(self,x,y,w,d,z=3,green=False):
        self.plane(x,y,w,d,z,(127,96,51) if not green else (79,99,51))
        for i in range(8):
            xx=x+1+(w-2)*i/7
            self.line([(xx,y+.5,z+.2),(xx,y+d-.5,z+.2)],(68,74,37),.65)
            for k in range(7):
                yy=y+1+(d-2)*k/6
                hh=self.rng.uniform(1.6,3.8)
                col=self.rng.choice([(159,154,68),(199,172,70),(123,137,52)] if not green else [(84,122,56),(115,151,65),(153,173,77)])
                self.line([(xx,yy,z),(xx,yy,z+hh)],(76,112,43),.35)
                self.line([(xx-.7,yy,z+hh*.45),(xx,yy,z+hh),(xx+.8,yy,z+hh*.6)],col,.55)
    def furnace(self,x,y,z=4,r=5,h=11):
        self.block(x-r,y-r,r*2,r*2,z,h,(100,84,69),stone=True)
        self.oval(x,y,z+h,r+1,r*.52,(118,100,72))
        self.oval(x,y,z+h,r*.64,r*.32,(62,50,38))
        self.dot(x,y,z+h+.5,2.5,(249,139,55))
        self.dot(x,y,z+h+1.4,1.3,(255,212,89))
        self.window(x-r*.5,y+r+.1,z+1,r,4,(235,112,42))
    def lamp(self,x,y,z=4,h=8):
        self.pillar(x,y,z,h,.48,WOOD)
        self.block(x-1.2,y-1.2,2.4,2.4,z+h,2.4,(216,129,59))
        self.block(x-1.45,y-1.45,2.9,2.9,z+h+2.4,.7,JADE)

    def finish(self):
        bbox=self.im.getbbox()
        assert bbox and bbox[0]>0 and bbox[1]>0 and bbox[2]<1100 and bbox[3]<860,("clipped model",bbox)
        s=self.im.crop(bbox)
        scale=min(490/s.width,292/s.height)
        s=s.resize((max(1,round(s.width*scale)),max(1,round(s.height*scale))),LANCZOS)
        im=Image.new("RGBA",(520,320),(0,0,0,0))
        sh=Image.new("L",im.size,0)
        ImageDraw.Draw(sh).ellipse((max(26,260-s.width*.46),282,min(494,260+s.width*.46),314),fill=105)
        sh=sh.filter(ImageFilter.GaussianBlur(8))
        sl=Image.new("RGBA",im.size,(32,38,29,0));sl.putalpha(sh)
        im.alpha_composite(sl)
        im.alpha_composite(s,((520-s.width)//2,306-s.height))
        return im

RURAL={"lumber","quarry","farm","grove","mine","foundryfield"}
def building(ident,tier):
    idx=IDS.index(ident)
    a=Painter(5501+idx*41,tier)
    # Distinct silhouettes, architectural programs and props; common palette,
    # not one interchangeable house with a different color.
    roof=mix(JADE,GOLD,tier*.12) if ident in ("citadel","altar","government","embassy","manor") else mix(TEAL,JADE,tier*.19)
    stone=mix(STONE,LIGHTSTONE,tier*.12)
    if ident in RURAL:
        a.block(-35,-32,70,64,0,3,(108,119,72),stone=True)
        a.plane(-33,-30,66,60,3,(118,132,74))
    else:
        a.block(-36,-32,72,64,0,3,stone,stone=True)
        a.block(-34,-30,68,60,3,2,LIGHTSTONE,stone=True)
        # Original engraved stone joints.
        for k in range(-30,31,8):a.line([(k,-28,5.05),(k,28,5.05)],tone(stone,.91),.16)
        for k in range(-24,25,8):a.line([(-32,k,5.05),(32,k,5.05)],tone(stone,.91),.16)
    if ident=="citadel":
        a.block(-28,-27,56,45,5,6,stone,stone=True)
        a.house(-29,-22,15,23,11,17,roof,PLASTER)
        a.house(13,-22,16,23,11,17,roof,PLASTER)
        a.house(-18,-24,36,31,11,23,roof,PLASTER,2+(tier>=3))
        a.stairs(-11,9,22,5,2);a.flag(-25,15,6,22);a.flag(25,15,6,22)
        a.tree(-28,20,5,12,True);a.tree(28,20,5,12,True)
    elif ident=="wall":
        a.block(-33,-8,66,18,5,16,stone,stone=True)
        for x in (-32,-20,20,32):
            a.block(x-3,-10,6,21,21,4,stone,stone=True)
        a.block(-12,-13,24,28,5,21,stone,stone=True)
        a.poly([(-7,15.2,5),(7,15.2,5),(7,15.2,16),(4,15.2,20),(-4,15.2,20),(-7,15.2,16)],(45,53,48))
        a.house(-15,-13,30,26,26,11,roof,VERMILION,1+(tier>=3))
        a.flag(-26,2,22,15);a.flag(26,2,22,15)
    elif ident=="government":
        a.house(-26,-23,52,28,5,20,roof,PLASTER,1+(tier>=2),True)
        a.block(-9,13,18,8,5,2,stone);a.flag(-25,18,5,18);a.flag(25,18,5,18)
        a.lamp(-10,22,5);a.lamp(10,22,5)
    elif ident=="academy":
        a.house(-28,-23,56,26,5,17,roof,PLASTER,1+(tier>=3))
        a.awning(-27,8,22,12,15,JADE)
        for x in (-22,-15,-8):
            a.block(x,15,5,6,5,3,WOOD);a.block(x,16,3.5,3.2,8,.6,(226,211,157))
        a.tree(25,18,5,18)
    elif ident=="altar":
        a.block(-17,-17,34,34,5,5,stone,stone=True)
        a.house(-16,-16,32,32,10,13,roof,VERMILION,3+(tier>=4))
        a.block(-9,19,18,7,5,3,stone)
        for x in (-5,0,5):a.barrel(x,22,8,1.2,3,GOLD)
        a.flag(-26,6,5,19,JADE);a.flag(26,6,5,19,JADE)
    elif ident=="manor":
        a.house(-23,-24,46,29,5,19,roof,PLASTER,1+(tier>=2))
        a.pond(-25,10,22,14,5);a.tree(24,17,5,20,True)
        a.tree(-26,2,5,15,True);a.lamp(4,23,5)
    elif ident=="hostel":
        a.house(-26,-23,38,38,5,19,CLAY,PLASTER,2+(tier>=4))
        a.awning(13,-8,16,28,19,(173,82,48))
        for y in (0,9,18):a.barrel(22,y,5,2.8,5)
        a.lamp(10,22,5,10);a.lamp(-18,23,5,10)
    elif ident=="embassy":
        a.house(-27,-22,54,34,5,17,roof,PLASTER,1+(tier>=2))
        a.flag(-26,18,5,24,(65,103,134));a.flag(26,18,5,24,(180,97,53))
        a.block(-7,18,14,6,5,4,STONE)
    elif ident=="clinic":
        a.house(-24,-25,48,25,5,16,JADE,PLASTER)
        a.crop(-27,7,23,18,5,True);a.crop(4,7,22,18,5,True)
        a.awning(-7,3,14,10,15,(203,182,115));a.lamp(0,24,5)
    elif ident=="housing":
        a.house(-27,-27,25,25,5,13,TEAL,PLASTER)
        a.house(3,-21,26,30,5,15,CLAY,PLASTER,1+(tier>=3))
        a.house(-26,5,25,20,5,12,JADE,PLASTER)
        a.tree(25,23,5,13);a.barrel(1,23,5)
    elif ident=="market":
        a.house(-28,-26,56,18,5,13,JADE,PLASTER)
        a.awning(-29,-1,25,22,17,(170,92,54));a.awning(4,-1,25,22,17,(72,126,115))
        for x in (-23,-15,12,20):a.barrel(x,15,5,2.5,4)
        a.flag(0,22,5,17,GOLD)
    elif ident=="granary":
        a.house(-28,-22,32,31,5,14,(127,108,70),PLASTER)
        for x,y in ((18,-17),(19,5),(-12,20)):
            a.barrel(x,y,5,7,15,(184,149,83))
            a.oval(x,y,20,8,4.5,(121,99,62));a.dot(x,y,22,2,GOLD)
        a.crop(10,15,20,11,5)
    elif ident=="storehouse":
        a.house(-29,-25,58,29,5,17,(65,94,91),PLASTER,1+(tier>=3))
        for x,y in ((-24,12),(-12,10),(3,12),(17,15),(24,5)):
            a.block(x,y,8,7,5,6,WOOD);a.line([(x,y+7,5),(x+8,y+7,11)],GOLD,.4)
        a.barrel(-2,24,5,3,6)
    elif ident=="caravan":
        a.house(-28,-25,37,29,5,16,TEAL,PLASTER)
        a.awning(13,-25,17,25,15,CLAY)
        a.block(0,9,21,13,9,6,WOOD)
        for x in (1,17):
            a.dot(x,22,8,5,tone(WOOD,.6));a.dot(x,22,8,2.2,GOLD)
        a.line([(18,14,10),(30,21,9)],WOOD,1.1)
        a.barrel(-17,18,5,4,6)
    elif ident=="foundry":
        a.house(-28,-25,31,26,5,15,TEAL,PLASTER)
        a.furnace(17,-13,5,9,20);a.furnace(13,13,5,6,12)
        a.block(-22,13,12,9,5,3,STONE);a.block(-20,15,8,5,8,3,(73,82,80))
        a.barrel(26,23,5,3,5)
    elif ident=="barracks":
        a.house(-30,-25,60,28,5,16,TEAL,VERMILION,1+(tier>=3))
        for x in (-22,-4,14):
            a.awning(x,7,15,18,16,(142,67,49))
            a.flag(x+7,21,5,18)
    elif ident=="training":
        a.house(-29,-27,58,18,5,13,JADE,PLASTER)
        a.fence(-28,0,56,27,5)
        for x in (-18,0,18):
            a.pillar(x,12,5,11,.85,WOOD);a.dot(x,12,15,2.1,(204,177,107))
            a.line([(x-5,12,11),(x+5,12,11)],WOOD,1)
        a.flag(-27,4,5,18,CLAY)
    elif ident=="workshop":
        a.house(-29,-24,58,25,5,15,CLAY,PLASTER)
        for x in (-23,-4,15):
            a.block(x,9,13,11,5,4,WOOD)
            a.block(x+1,10,8,3,9,1.2,(180,139,72))
        a.log(-20,23,5,22);a.barrel(23,22,5,3,5)
    elif ident=="watch":
        a.block(-10,-10,20,20,5,7,stone,stone=True)
        for x,y in ((-8,-8),(8,-8),(-8,8),(8,8)):a.pillar(x,y,12,30+3*tier,2,WOOD)
        for z in (15,28):
            a.line([(-8,8,z),(8,8,z+9)],WOOD,1)
            a.line([(8,-8,z),(8,8,z+9)],WOOD,1)
        a.house(-13,-13,26,26,42+3*tier,10,JADE,VERMILION,1)
        a.flag(15,4,5,29,CLAY);a.tree(-24,17,5,17)
    elif ident=="skirmisher":
        a.house(-29,-24,43,23,5,16,TEAL,PLASTER)
        for y in (-11,4,19):
            a.pillar(23,y,5,8,1,WOOD)
            a.dot(23,y,15,4.7,(188,162,107));a.dot(23,y,15,3.0,(150,66,44));a.dot(23,y,15,1.25,(229,204,144))
        a.fence(-29,3,44,24,5)
    elif ident=="stable":
        a.house(-29,-26,58,20,5,13,CLAY,PLASTER)
        a.awning(-29,-2,58,21,15,(127,107,69))
        a.fence(-29,2,58,24,5)
        for x in (-18,0,18):
            a.block(x-4,9,8,12,6,6,(119,84,52))
            a.block(x-2,7,4,4,10,7,(119,84,52))
            for y in (10,18):a.pillar(x-2,y,5,4,.65,WOOD)
        a.barrel(25,23,5,3,4)
    elif ident=="lumber":
        a.tree(-22,-20,3,25);a.tree(4,-24,3,28);a.tree(25,-13,3,19)
        a.awning(-28,1,26,17,14,CLAY)
        for x,y,z in ((5,7,3),(5,12,3),(5,17,3),(5,10,7),(5,15,7)):a.log(x,y,z,20)
        a.stone(-20,23,3,4)
    elif ident=="quarry":
        for x,y,r in ((-20,-20,10),(-4,-23,8),(16,-18,12),(24,3,9),(-17,12,7)):
            a.stone(x,y,3,r)
        a.awning(-8,10,20,15,14,CLAY)
        for x in (-23,-14,15,23):a.block(x,23,7,5,3,4,(155,151,128),stone=True)
    elif ident=="farm":
        a.house(-25,-25,28,20,3,12,CLAY,PLASTER)
        a.crop(-31,1,27,26,3);a.crop(3,-26,27,23,3,True);a.crop(3,1,27,26,3)
        a.pond(-2,0,3,27,3);a.fence(-31,-27,62,54,3,3)
    elif ident=="grove":
        for x,y,h in ((-23,-22,19),(0,-23,24),(23,-20,20),(-19,0,23),(9,0,22),(23,17,19),(-21,20,17)):
            a.tree(x,y,3,h,flower=(tier>=2 and x==0))
        a.pond(-9,10,15,12,3);a.fence(-31,-28,62,56,3,3)
    elif ident=="mine":
        for x,y,r in ((-22,-15,12),(-8,-23,15),(12,-18,13),(24,-8,11)):a.stone(x,y,3,r)
        a.block(-10,-8,24,16,3,12,(94,100,83),stone=True)
        a.poly([(-6,8.2,3),(10,8.2,3),(10,8.2,12),(6,8.2,15),(-2,8.2,15),(-6,8.2,12)],(42,46,40))
        a.pillar(-7,9,3,13,1.1,WOOD);a.pillar(11,9,3,13,1.1,WOOD)
        a.block(-9,8,23,3,16,2,WOOD)
        for x in (-4,7):a.line([(x,9,3),(x,28,3)],(102,84,62),.7)
        a.block(-5,19,14,9,4,5,WOOD)
        for x in (-3,4):a.stone(x,23,9,2,(143,159,150))
    elif ident=="foundryfield":
        for x,y,r in ((-23,-17,11),(-5,-23,12),(15,-17,12),(25,3,9),(-21,13,8)):
            a.stone(x,y,3,r,(134,118,87))
            a.stone(x+2,y+2,5,r*.37,(137,151,105))
        a.awning(-7,3,21,20,15,CLAY)
        for x in (-22,-9,12,23):a.stone(x,24,3,3,(179,120,69))
    else:raise ValueError(ident)
    # Four fully rendered architectural milestones; new structures/ornaments
    # use the same projection, not legacy layers. Preserve five visual stages.
    if tier>=1:
        a.lamp(-31,26,4,7);a.lamp(31,26,4,7)
    if tier>=2:
        a.pillar(-31,-26,4,8,1.15,STONE);a.pillar(31,-26,4,8,1.15,STONE)
        a.flag(-31,-26,12,10,JADE if ident in RURAL else VERMILION)
    if tier>=3:
        a.block(-34,24,8,6,4,2,stone,stone=True);a.block(26,24,8,6,4,2,stone,stone=True)
        a.lamp(-30,27,6,11);a.lamp(30,27,6,11)
    if tier>=4:
        a.flag(-31,18,4,24,GOLD);a.flag(31,18,4,24,GOLD)
        a.block(-7,25,14,4,5,2,tone(GOLD,.83))
    return a.finish()

# Entirely new terrain pigment layers. No samples from prior paintings.
def noise_field(seed,size,grid):
    rng=random.Random(seed)
    im=Image.new("L",grid)
    im.putdata([rng.randrange(256) for _ in range(grid[0]*grid[1])])
    return im.resize(size,Image.Resampling.BICUBIC)
def material(seed,a,b,size=(W,H)):
    coarse=noise_field(seed,size,(17,10))
    medium=noise_field(seed+3,size,(83,47))
    fine=noise_field(seed+7,size,(size[0]//3,size[1]//3))
    n=Image.blend(Image.blend(coarse,medium,.46),fine,.28)
    return ImageOps.colorize(n,a,b)
def terrain(seed,index):
    rng=random.Random(seed)
    outer=index==2
    grass=material(seed,(47,80,57),(146,153,84))
    stone=material(seed+91,(113,117,104),(209,196,154))
    earth=material(seed+18,(104,91,57),(177,151,97))
    water=material(seed+88,(29,69,78),(83,137,132))
    im=grass.copy();d=ImageDraw.Draw(im)
    def area(poly,texture,blur=0):
        m=Image.new("L",(W,H),0);ImageDraw.Draw(m).polygon(poly,fill=255)
        if blur:m=m.filter(ImageFilter.GaussianBlur(blur))
        im.paste(texture,(0,0),m)
    def path(pts,width,tex,edge=(80,95,74)):
        d.line(pts,fill=edge,width=width+6,joint="curve")
        m=Image.new("L",(W,H),0)
        ImageDraw.Draw(m).line(pts,fill=255,width=width,joint="curve")
        im.paste(tex,(0,0),m.filter(ImageFilter.GaussianBlur(.8)))
    # A distant layered ridgeline at the rear of the map, with mountain
    # ink-wash ridges and light mist. Drawn from original seeded outlines.
    for j,(base,col) in enumerate([(105,(128,155,148)),(90,(104,137,126)),(74,(73,113,102))]):
        pts=[(0,0),(0,base)]
        for x in range(0,W+45,45):
            y=base-rng.randint(8,45)-16*math.sin(x*.012+j)
            pts.append((x,round(y)))
        pts.extend([(W,base),(W,0)])
        d.polygon(pts,fill=col)
    # Scenic outer ring and moat/river leave the 93 real construction anchors clear.
    if not outer:
        area([(52,95),(1388,95),(1440,720),(0,720)],stone,3)
        # Staggered pavement joints and brush-grain marks.
        for y in range(105,727,16):
            d.line((45,y,1395,y),fill=(138,137,113),width=1)
            for x in range(48+(14 if y%32 else 0),1390,35):
                d.line((x,y,x-2,y+16),fill=(142,140,117),width=1)
        if index==0:
            path([(720,96),(720,704)],90,material(seed+31,(152,142,111),(229,212,162)),(135,122,87))
            for y in (270,400,530,659):
                path([(75,y),(640,y),(720,y)],23,stone)
                path([(720,y),(800,y),(1365,y)],23,stone)
        else:
            for y in (233,377,542,717):
                path([(65,y),(720,y),(1375,y)],25,stone)
            path([(720,97),(720,718)],16,stone)
        # New painted perimeter fortification, crenellated masonry and gold trim.
        d.polygon([(0,85),(1440,85),(1440,110),(0,110)],fill=(99,106,88))
        d.rectangle((0,94,1440,118),fill=(152,146,116))
        d.line((0,118,1440,118),fill=(83,96,80),width=5)
        for x in range(0,W,23):
            d.rectangle((x,80,x+13,95),fill=(179,168,134),outline=(104,107,89))
        for x in range(0,W,36):
            d.line((x,96,x,115),fill=(110,113,97),width=1)
        # Side banks are irregular, not a repetitive fence over the build slots.
        area([(0,100),(48,104),(44,311),(63,528),(26,710),(0,760)],grass,5)
        area([(1440,100),(1392,104),(1396,311),(1377,528),(1414,710),(1440,760)],grass,5)
        area([(0,724),(665,724),(680,760),(0,760)],water,3)
        area([(775,724),(1440,724),(1440,760),(760,760)],water,3)
    else:
        # Rural valley: new winding streams at the edges, separated terraces,
        # dirt lanes and textured grass rather than the old landscape image.
        river=[(0,54),(85,104),(90,194),(45,326),(84,460),(40,610),(80,760)]
        path(river,53,water,(87,117,91))
        path([(1440,113),(1389,236),(1410,370),(1378,527),(1440,650)],50,water,(87,117,91))
        for j,y in enumerate((243,359,475,591,707)):
            path([(106,y-5),(360,y),(720,y-3),(1080,y),(1330,y-4)],21,earth,(102,106,66))
            d.line((111,y-14,1328,y-14),fill=(141,139,80),width=2)
        for x in (285,635,807,1155):
            path([(x,132),(x+3,351),(x-4,596),(x,713)],12,earth,(105,110,72))
    # Ground-contact foundations use the same bottom point as the native
    # construction button. No decorative art overlays the interactive labels.
    for ident,row in ANCHORS[index].items():
        x,y,w,h=row
        rx=w*.47;ry=h*.25
        poly=[(x-rx*.82,y-ry),(x+rx*.82,y-ry),
              (x+rx,y+ry*.64),(x+rx*.9,y+ry),(x-rx*.9,y+ry),(x-rx,y+ry*.64)]
        d.polygon([(a+3,b+4) for a,b in poly],fill=(82,89,62) if outer else (113,110,88))
        area(poly,earth if outer else stone)
        d.line(poly+[poly[0]],fill=(111,117,75) if outer else (157,146,109),width=2,joint="curve")
        d.line([(x-rx*.88,y+ry),(x+rx*.88,y+ry)],fill=(187,167,102) if outer else (211,198,156),width=2)
        # Weathered edge blocks, grass tufts, grain.
        for j in range(11):
            px=x-rx*.76+j*rx*1.52/10
            d.line((px,y+ry-2,px+1,y+ry+1),fill=(113,111,78),width=1)
    # Brush-built landscape decoration outside the build footprint.
    def shrub(x,y,r,flower=False):
        pal=[(48,83,55),(71,112,64),(96,137,75),(145,157,87)] if not flower else [(98,67,81),(154,90,112),(196,136,149),(225,178,177)]
        d.ellipse((x-r,y-r*.35,x+r,y+r*.4),fill=(66,86,59))
        d.line((x,y,x-3,y-r*.9),fill=(94,71,46),width=max(2,round(r*.12)))
        for k in range(45):
            angle=rng.random()*math.tau;rad=r*math.sqrt(rng.random())
            xx=x+math.cos(angle)*rad;yy=y-r*.65+math.sin(angle)*rad*.62
            z=rng.uniform(.15,.34)*r
            c=pal[min(3,max(0,int(1.8-(yy-y+r*.65)/r*2+rng.uniform(-1,1))))]
            d.ellipse((xx-z,yy-z*.72,xx+z,yy+z*.72),fill=c)
    for x,y,r in [(19,145,26),(36,259,23),(22,408,31),(35,571,22),(26,696,35),
                  (1418,144,28),(1406,277,26),(1425,405,28),(1407,562,28),(1418,690,31)]:
        shrub(x,y,r,rng.randrange(3)==0)
    # Rear and near-edge trees vary by district; no overlaid houses.
    for x in (115,260,415,580,860,1030,1185,1330):
        shrub(x,86,rng.randint(17,28),rng.randrange(3)==0)
    for x in (110,255,415,1025,1195,1340):
        shrub(x,751,rng.randint(17,27),rng.randrange(3)==0)
    # Discrete stone texture marks and thin water glints outside lot centers.
    for k in range(1250):
        x=rng.randrange(W);y=rng.randrange(120,H)
        if x<64 or x>1376 or y>731:
            c=im.getpixel((x,y));d.line((x,y,x+rng.randint(1,4),y),fill=tone(c,rng.uniform(.83,1.16)),width=1)
    # Original atmospheric grade; keep play surface high contrast and uncluttered.
    return im.filter(ImageFilter.UnsharpMask(radius=.7,percent=43,threshold=3))

def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
# Only metadata (no source image bytes) is loaded from previous city masters.
original=json.loads((SOURCE/"manifest.json").read_text(encoding="utf-8"))
meta={a["id"]:a for a in original["assets"]}
receipt={"mode":"R5 ORIGINAL GEOMETRY AND MATERIALS","source":"authored source script; no prior image pixels",
         "grounds":3,"buildingIdentities":27,"stages":5,"plotCount":93,"assets":[]}
generated=[];seen=set();preview={}
def output(name,im,ident,tier=None):
    p=OUT/(name+".webp")
    im.save(p,"WEBP",quality=89,method=4)
    digest=sha(p)
    assert digest not in seen,name
    seen.add(digest)
    with Image.open(p) as check:
        assert check.size==((W,H) if tier is None else (520,320))
        if tier is not None:
            assert check.mode=="RGBA" and check.getchannel("A").getbbox()
            assert check.getpixel((0,0))[3]==0
    row={"id":name,"path":"assets/city-refinement/"+name+".webp","width":im.width,"height":im.height,
         "format":"WebP","bytes":p.stat().st_size,"sha256":digest,"buildingId":ident if tier is not None else None,
         "tier":tier,"source":"scripts/original-city-art-r5.py",
         "generation":"Original authored 2.5D geometry, lighting, and procedural mineral/ink textures; no image-source pixels reused"}
    if ident in meta:row["name"]=meta[ident].get("name",ident)
    generated.append(row);receipt["assets"].append(row)
    if tier in (None,0,4):preview[name]=im.copy()
for index,name in enumerate(GROUNDS):
    output(name,terrain(8420+index*100,index),name)
for ident in IDS:
    for tier in range(5):
        output(ident+(("-r5-t"+str(tier)) if tier else ""),building(ident,tier),ident,tier)
assert len(generated)==138 and len(seen)==138
assert {r["buildingId"] for r in generated if r["tier"]==0}==set(IDS)
(OUT/"manifest.json").write_text(json.dumps({"assets":generated,"revision":"CITY ORIGINAL R5"},ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
receipt["count"]=len(generated)
receipt["bytes"]=sum(x["bytes"] for x in generated)
evidence=ROOT/"qa/perf-evidence";evidence.mkdir(parents=True,exist_ok=True)
(evidence/"city-art-r5-receipt.json").write_text(json.dumps(receipt,indent=2,ensure_ascii=False)+"\n",encoding="utf-8")
sheet=Image.new("RGB",(1440,1440),(36,53,49));d=ImageDraw.Draw(sheet)
for i,name in enumerate(GROUNDS):
    sheet.paste(preview[name].resize((464,245),LANCZOS),(12+i*476,12))
    d.text((14+i*476,261),name,fill=(232,214,168))
for i,ident in enumerate(IDS):
    x=12+(i%6)*238;y=295+(i//6)*225
    for j,n in enumerate((ident,ident+"-r5-t4")):
        p=preview[n].resize((116,72),LANCZOS)
        sheet.paste(p,(x+j*117,y+20),p)
    d.text((x,y+96),ident+"  T0 / T4",fill=(232,214,168))
sheet.save(evidence/"city-art-r5-original-sheet.jpg",quality=93)
print("CITY ORIGINAL R5: 3 original terrains, 27 independent model identities, 135 tier sprites, 138 distinct WebPs, "+str(receipt["bytes"])+" bytes; no old image pixels.")
