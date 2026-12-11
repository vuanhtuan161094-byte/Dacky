"""R4 city production art: rebuild ground plates from approved painted materials.

All 30 output WebPs are derivative raster compositions, not new hand-painted
masters.  The source masters and their provenance stay untouched.  No internet,
new dependencies beyond Pillow, game state, or external art is required.
"""
from pathlib import Path
import hashlib
import json
import random
import re
import sys

from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageOps

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "assets/city-refinement"
OUT = Path(sys.argv[1]).resolve()
if OUT == SOURCE.resolve():
    raise RuntimeError("Never overwrite approved source art")
OUT.mkdir(parents=True, exist_ok=True)
W, H = 1440, 760
SIZE = (W, H)
RESAMPLE = Image.Resampling.LANCZOS
IDS = ("citadel wall government academy altar manor hostel embassy clinic housing "
       "market granary storehouse caravan foundry barracks training workshop watch "
       "skirmisher stable lumber quarry farm grove mine foundryfield").split()
GROUND = ("inner-city-ground", "inner-city-2-ground", "outer-city-ground")
RURAL = {"lumber","quarry","farm","grove","mine","foundryfield"}
manifest = json.loads((SOURCE / "manifest.json").read_text(encoding="utf-8"))
ui = (ROOT / "src/ui.js").read_text(encoding="utf-8")

def registry(name):
    match = re.search(r"const " + name + r"=Object\.freeze\((\{.*?\})\);", ui, re.S)
    if not match:
        raise RuntimeError("Missing exact live art anchors " + name)
    return json.loads(match.group(1))

anchors = [registry("P01_INNER_ANCHORS"),
           registry("P01_SECOND_INNER_LAYOUT"),
           registry("P01_OUTER_ANCHORS")]
assert [len(a) for a in anchors] == [30,28,37]
assert len(IDS) == len(set(IDS)) == 27
assert len(set(anchors[0]) - {"citadel","wall"}) + len(anchors[1]) + len(anchors[2]) == 93

def open_source(name):
    with Image.open(SOURCE / (name + ".webp")) as im:
        return im.copy()

def grade(im, sat=0.92, contrast=1.035, brightness=1.0):
    return ImageEnhance.Brightness(ImageEnhance.Contrast(
        ImageEnhance.Color(im.convert("RGB")).enhance(sat)).enhance(contrast)).enhance(brightness)

def mask_poly(points, blur=0):
    m = Image.new("L", SIZE, 0)
    ImageDraw.Draw(m).polygon(points, fill=255)
    return m.filter(ImageFilter.GaussianBlur(blur)) if blur else m

def mask_line(points, width, blur=0):
    m = Image.new("L", SIZE, 0)
    d = ImageDraw.Draw(m)
    d.line(points, fill=255, width=width, joint="curve")
    r = width // 2
    for x,y in points:
        d.ellipse((x-r,y-r,x+r,y+r), fill=255)
    return m.filter(ImageFilter.GaussianBlur(blur)) if blur else m

def texture(patch, seed, size=(W,H), tile=(230,150)):
    """Seam-blended deterministic material mosaic from real source pixels."""
    rng = random.Random(seed)
    tw, th = tile
    step_x, step_y = tw - 36, th - 30
    base = Image.new("RGB", size, patch.resize((1,1)).getpixel((0,0)))
    p = patch.convert("RGB")
    mask = Image.new("L", (tw,th), 255)
    d = ImageDraw.Draw(mask)
    d.rectangle((0,0,tw-1,th-1), outline=0, width=13)
    mask = mask.filter(ImageFilter.GaussianBlur(10))
    for y in range(-th//2,size[1],step_y):
        for x in range(-tw//2,size[0],step_x):
            crop = p
            if rng.randrange(2): crop = ImageOps.mirror(crop)
            if rng.randrange(2): crop = ImageOps.flip(crop)
            crop = crop.resize((tw,th),RESAMPLE)
            crop = ImageEnhance.Brightness(crop).enhance(rng.uniform(.94,1.065))
            base.paste(crop,(x,y),mask)
    return base

def overlay(base, fill, mask, opacity=1):
    if opacity < 1:
        mask = mask.point(lambda p: int(p*opacity))
    if not isinstance(fill, Image.Image):
        fill = Image.new("RGB", SIZE, fill)
    base.paste(fill,(0,0),mask)

def path_material(base, pts, width, surface, border, alpha=1.0):
    # Low relief stone/dirt road, grain from actual painted pixels.
    overlay(base,(48,46,32),mask_line([(x+2,y+4) for x,y in pts],width+5,5),.25*alpha)
    overlay(base,border,mask_line(pts,width+4,1.5),.84*alpha)
    overlay(base,surface,mask_line(pts,width,1),alpha)

def pad(base, x, y, w, h, material, border, green=False):
    # Footprint is aligned to the *same* bottom anchor used by cityDisplayLot.
    # Broad low perspective trapezoid, painted texture, no UI rectangles or labels.
    rx = max(39, w*.47)
    ry = max(14, h*.23)
    p = [(x-rx*.80,y-ry),(x+rx*.80,y-ry),
         (x+rx,y+ry*.55),(x+rx*.92,y+ry),
         (x-rx*.92,y+ry),(x-rx,y+ry*.55)]
    overlay(base,(35,43,31),mask_poly([(a+3,b+4) for a,b in p],5),.30)
    overlay(base,border,mask_poly(p,1),.92)
    q = [(x+(a-x)*.94,y+(b-y)*.83) for a,b in p]
    overlay(base,material,mask_poly(q,1),.98)
    # Small front lip: stone catches the daylight; rural beds use a soft earth edge.
    col = (156,147,101) if green else (191,177,140)
    overlay(base,col,mask_line([(x-rx*.91,y+ry),(x+rx*.91,y+ry)],2,0.7),.55)

def ground_art(index):
    source = open_source(GROUND[index]).convert("RGB")
    assert source.size == SIZE
    inner_master = open_source("inner-city-ground").convert("RGB")
    district_master = open_source("inner-city-2-ground").convert("RGB")
    outer_master = open_source("outer-city-ground").convert("RGB")
    stone = texture(grade(inner_master.crop((560,195,648,302)),.78,1.04,.98),41)
    paver = texture(grade(district_master.crop((186,136,286,193)),.80,1.035,.98),43)
    grass = texture(grade(outer_master.crop((650,195,757,260)),.82,1.02,.99),53)
    earth = texture(grade(outer_master.crop((821,469,893,512)),.76,1.02,1.02),61)
    base = grade(source,.93,1.02,.99)
    if index == 0:
        # Keep the hand-painted gate, moat, gardens and palace skyline. Replace
        # the playable ground with two paved city districts and a wide axis.
        # Soft junctions retain visible real scenery outside the new terraces.
        for poly in [
            [(94,128),(631,120),(645,636),(134,675),(85,554),(66,280)],
            [(807,120),(1340,128),(1374,280),(1355,554),(1306,675),(795,636)]
        ]:
            overlay(base,stone,mask_poly(poly,16),.94)
        for y in (268,398,528,655):
            path_material(base,[(111,y),(597,y),(660,y-4)],22,paver,(119,116,92),.91)
            path_material(base,[(780,y-4),(843,y),(1329,y)],22,paver,(119,116,92),.91)
        for x in (260,442,998,1180):
            path_material(base,[(x,188),(x,638)],15,paver,(124,119,93),.85)
        # The original royal avenue remains continuous and architectural.
        for ident,(x,y,w,h) in anchors[index].items():
            if ident in ("citadel","wall"):
                continue
            pad(base,x,y,w,h,paver,(126,124,103))
    elif index == 1:
        # Preserve the already-painted wall and sky, but reface all four rows:
        # distinct courtyard textures with continuous stone corridors.
        for j,y in enumerate((198,343,508,680)):
            path_material(base,[(max(58,142-j*25),y+34),
                                (W//2,y+34),(min(1382,1298+j*25),y+34)],
                          21,stone,(126,118,95),.89)
        for ident,(x,y,w,h) in anchors[index].items():
            pad(base,x,y,w,h,paver,(131,120,92))
    else:
        # Open valley: a rebuilt playable area with soft-edge earthen terraces,
        # a connected access-road system, and natural painted perimeter.
        # Existing river and landscape remain visible along the outer edges.
        poly=[(111,135),(347,108),(1040,110),(1320,164),(1375,568),
              (1262,701),(162,706),(65,576)]
        overlay(base,grass,mask_poly(poly,29),.91)
        for y in (237,353,469,585,700):
            path_material(base,[(112,y-2),(360,y+1),(720,y-2),
                                (1080,y+1),(1328,y-2)],18,earth,(112,112,62),.87)
        for x in (286,635,807,1154):
            path_material(base,[(x,164),(x+3,358),(x-4,592),(x,700)],
                          13,earth,(104,113,65),.76)
        for ident,(x,y,w,h) in anchors[index].items():
            pad(base,x,y,w,h,earth if ident in ("b-farm","b-mine","b-quarry","b-foundryfield") else grass,
                (105,113,63),green=True)
    # Same screen-space dimensions, with the original artwork's material grain
    # and perspective; nothing depends on browser-side SVG or CSS art filters.
    return base.filter(ImageFilter.UnsharpMask(radius=1.15,percent=55,threshold=4))

def sprite_art(ident):
    original = open_source(ident).convert("RGBA")
    # Derivative art master: remove inconsistent transparent padding, match
    # palette/ground baseline, add a feathered natural contact shadow.
    a = original.getchannel("A")
    box = a.point(lambda p: 255 if p >= 18 else 0).getbbox()
    if box is None:
        raise RuntimeError("Empty building " + ident)
    original=original.crop(box)
    alpha=original.getchannel("A")
    rgb=grade(original, .91 if ident not in RURAL else .95, 1.05, 1.01)
    rgb=rgb.filter(ImageFilter.UnsharpMask(radius=.85,percent=52,threshold=4))
    subject=rgb.convert("RGBA")
    subject.putalpha(alpha)
    max_w,max_h=492,296
    scale=min(max_w/subject.width,max_h/subject.height)
    subject=subject.resize((round(subject.width*scale),round(subject.height*scale)),RESAMPLE)
    canvas=Image.new("RGBA",(520,320),(0,0,0,0))
    x=(520-subject.width)//2
    y=305-subject.height
    shadow=Image.new("L",canvas.size,0)
    sw=max(28,int(subject.width*.45))
    ImageDraw.Draw(shadow).ellipse((260-sw,282,260+sw,313),fill=112)
    shadow=shadow.filter(ImageFilter.GaussianBlur(7))
    shadow_layer=Image.new("RGBA",canvas.size,(42,39,24,0))
    shadow_layer.putalpha(shadow)
    canvas.alpha_composite(shadow_layer)
    canvas.alpha_composite(subject,(x,y))
    return canvas

def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()

assets={}
for i,name in enumerate(GROUND):
    assets[name]=ground_art(i)
for ident in IDS:
    assets[ident]=sprite_art(ident)
assert len(assets)==30
receipt={"mode":"R4 derived raster asset rebuild; approved source masters preserved",
         "count":30,"grounds":3,"buildings":27,"plotCount":93,"assets":[]}
rows={a["id"]:a for a in manifest["assets"]}
for name,im in assets.items():
    path=OUT/(name+".webp")
    im.save(path,"WEBP",quality=92,method=4)
    source_path=SOURCE/(name+".webp")
    new_hash=sha(path); old_hash=sha(source_path)
    assert new_hash!=old_hash
    with Image.open(path) as check:
        assert check.size==((W,H) if name in GROUND else (520,320))
        if name not in GROUND:
            assert check.mode=="RGBA" and check.getchannel("A").getbbox()
    row={"id":name,"path":"assets/city-refinement/"+name+".webp",
         "sha256":new_hash,"sourceSha256":old_hash,"bytes":path.stat().st_size}
    receipt["assets"].append(row)
    rows[name].update({**row,"width":im.width,"height":im.height,
      "generation":"R4 derived raster reconstruction from approved city-refinement source master, at canonical build; not a newly hand-painted source illustration."})
(OUT/"manifest.json").write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
# Reproducible output inspection in existing CI evidence; this is an asset sheet,
# not a fake runtime screenshot. Existing real Chromium acceptance remains intact.
evidence=ROOT/"qa/perf-evidence"
evidence.mkdir(parents=True,exist_ok=True)
(evidence/"city-art-r4-receipt.json").write_text(json.dumps(receipt,indent=2)+"\n",encoding="utf-8")
sheet=Image.new("RGB",(1440,1120),(27,45,43))
draw=ImageDraw.Draw(sheet)
for i,name in enumerate(GROUND):
    preview=assets[name].resize((460,243),RESAMPLE)
    sheet.paste(preview,(15+i*475,15))
    draw.text((20+i*475,265),name,fill=(242,221,166))
for i,ident in enumerate(IDS):
    col,row=i%6,i//6
    px,py=12+col*238,300+row*162
    im=assets[ident].resize((226,139),RESAMPLE)
    sheet.paste(im,(px,py),im)
    draw.text((px+6,py+141),ident,fill=(242,221,166))
sheet.save(evidence/"city-art-r4-contact-sheet.jpg",quality=92)
print("CITY ART R4: 3 distinct grounded terrain compositions, 27 transparent sprites, 93 plots; 30 verified WebP files embedded by build.")
