"""Reproduce the 16:9 Miku multiplane samples as silent GIFs."""

import argparse
from bisect import bisect_right
from functools import lru_cache
from math import cos, pi, sin
from pathlib import Path
import subprocess

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

from spatial import Camera, SIZE, Scene, View, caption, card_quad, gradient


ROOT=Path(__file__).resolve().parent
CUTS=(0,62,120,177,203)
STUDIES=("layered-set","billboard-cards","fly-through","spatial-type-particles",
         "depth-focus","depth-map-relief","clean-plate","card-panel-relay","fly-lighting")
COMBOS={"card-panel-relay","fly-lighting"}

PINK=(255,166,165)
CREAM=(255,229,176)
INK=(42,29,64)
MINT=(108,226,209)
TEAL=(55,158,163)
VIOLET=(178,164,232)


def smooth(t):
    t=max(0,min(1,t))
    return t*t*(3-2*t)


def cue(frame,keys):
    for (f0,a),(f1,b) in zip(keys,keys[1:]):
        if frame<=f1:
            p=smooth((frame-f0)/(f1-f0))
            return tuple(x+(y-x)*p for x,y in zip(a,b))
    return keys[-1][1]


def pose(frame):
    return bisect_right(CUTS,frame)-1


def lift(frame):
    t=(frame-172)/(203-172)
    return 390*t*(1-t) if 0<t<1 else 0


def demarcate(scene,color,lines,near=-1750,far=5200):
    scene.polygon([(-3500,0,near),(3500,0,near),(3500,0,far),(-3500,0,far)],color,ground=True)
    for z in (-960,-650,-350,-80,140,400,720,1150,1700,2500):
        if z+2<=far:
            scene.polygon([(-1450,0,z),(1450,0,z),(1450,0,z+2),(-1450,0,z+2)],lines,ground=True)
    for x in range(-1260,1261,210):
        scene.polygon([(x,0,near),(x+2,0,near),(x+2,0,far),(x,0,far)],lines,ground=True)


def slab(scene,x,y,z,w,h,color,edge=None):
    scene.polygon(card_quad((x,y,z),w,h),color,edge,2)


def diamond(scene,x,y,z,w,h,color,edge=None):
    scene.polygon([(x,y+h,z),(x+w,y,z),(x,y-h,z),(x-w,y,z)],color,edge,2)


def disc(scene,x,y,z,rx,ry,color,edge=None):
    points=[(x+rx*cos(n*pi/28),y+ry*sin(n*pi/28),z) for n in range(56)]
    scene.polygon(points,color,edge,2)


def arch(scene,x,z,w,h,thickness,color,accent,base=125):
    for n in range(12):
        a,b=n*pi/12,(n+1)*pi/12
        rx,ry=w/2,h-base
        shape=[(x+r*cos(t),base+s*sin(t),z) for r,s,t in (
            (rx,ry,a),(rx,ry,b),(rx-thickness,ry-thickness,b),(rx-thickness,ry-thickness,a),
        )]
        scene.polygon(shape,color)
    for side in (-1,1):
        xc=x+side*(w/2-thickness/2)
        slab(scene,xc,base/2,z,thickness,base,color,accent)
        diamond(scene,xc,base+25,z-2,12,25,accent)


def star(ink,x,y,r,color):
    points=[]
    for n in range(8):
        a=-pi/2+n*pi/4
        v=r if n%2==0 else r*.21
        points.append((x+cos(a)*v,y+sin(a)*v))
    ink.polygon(points,fill=color)


@lru_cache
def sign(text,ink=INK,base=(255,234,196)):
    face=Image.new("RGBA",(420,144))
    d=ImageDraw.Draw(face)
    font=ImageFont.load_default(size=62)
    d.rounded_rectangle((3,3,416,140),radius=29,fill=base,outline=ink,width=5)
    d.rounded_rectangle((15,15,404,128),radius=19,outline=ink,width=2)
    d.text((210,68),text,font=font,anchor="mm",fill=ink)
    for x in (42,378):
        star(d,x,70,14,ink)
    return face


@lru_cache(maxsize=1)
def load_cels():
    directory=ROOT.parent/"camera-direction/cels"
    frames=[]
    for path in sorted(directory.glob("pose-*.png")):
        with Image.open(path) as source:
            png=source.convert("RGBA")
        x0,y0,x1,y1=png.getchannel("A").getbbox()
        frames.append((png.crop((x0,y0,x1,y1)),270-x0,520-y0))
    if len(frames)!=5:
        raise ValueError(f"Expected five existing cels in {directory}")
    return frames


def figure(scene,cel,x,y,z,scale=1,tint=None):
    texture,ax,ay=cel
    if tint:
        edited=Image.blend(texture,Image.new("RGBA",texture.size,tint),tint[3]/255)
        edited.putalpha(texture.getchannel("A"))
        texture=edited
    right=scene.view.right
    quad=[(x+u*right[0],y+v,z+u*right[2]) for u,v in (
        (-ax*scale,ay*scale),((texture.width-ax)*scale,ay*scale),
        ((texture.width-ax)*scale,(ay-texture.height)*scale),(-ax*scale,(ay-texture.height)*scale),
    )]
    scene.card(texture,quad)


def actor(scene,cel,frame,x=0,z=0,scale=.90,tint=None):
    air=lift(frame)*scale
    scene.ground_oval(x,z,79*scale-air*.21,33*scale-air*.11,(38,28,63,138))
    figure(scene,cel,x,air,z,scale,tint)


def coast(scene):
    """Painted copper skyline and turquoise water on far and middle planes."""
    disc(scene,315,540,1670,172,172,(255,224,161))
    for i in range(19):
        x=-1080+i*125
        height=104+(i*67)%192
        slab(scene,x,height/2,1320,120,height,(173,100,133))
        for side in (-1,1):
            slab(scene,x+side*29,height-36,1318,14,28,(244,171,156))
    for i in range(10):
        x=-1000+i*235
        scene.polygon([(x,80,970),(x+108,137+(i%3)*28,970),(x+236,80,970),(x+236,0,970),(x,0,970)],
                      (99,135,158))
    arch(scene,0,432,806,625,33,(244,171,161),(255,215,168))
    arch(scene,0,682,930,711,23,(162,113,149),CREAM)


def layered_set(frame,cel):
    x,=cue(frame,((0,(-198,)),(80,(-141,)),(178,(64,)),(281,(201,))))
    view=Scene(Camera(x,242,-1090,x*.34,246,100,818),gradient((252,201,173),(238,139,149)))
    demarcate(view,(180,109,139),(198,136,151))
    coast(view)
    view.ground_oval(0,160,510,275,(184,123,142),CREAM,2)
    actor(view,cel,frame,40,115,.92)
    for u,z in ((-170,-245),(428,-284)):
        slab(view,u,182,z,47,364,(65,105,116),MINT)
        diamond(view,u,411,z-5,61,58,TEAL,CREAM)
        for sign_value in (-1,1):
            diamond(view,u+sign_value*54,326,z-7,12,25,CREAM)
    return view.finish()


@lru_cache
def postcard(index,back=False):
    colors=((250,178,183),(191,221,237),(247,221,160),(224,189,232),(174,224,208))
    image=Image.new("RGBA",(280,370))
    ink=ImageDraw.Draw(image)
    color=colors[index%5]
    ink.rounded_rectangle((4,4,275,365),radius=30,fill=color,outline=INK,width=8)
    ink.rounded_rectangle((19,18,260,351),radius=21,outline=INK,width=2)
    if back:
        for y in range(82,289,28):
            for x in range(64,224,29):
                star(ink,x,y,10,(98,70,124))
        ink.line((45,316,234,316),fill=INK,width=4)
    else:
        star(ink,140,180,93,CREAM)
        star(ink,140,180,70,(184,89,133))
        for x,y in ((57,81),(233,71),(60,281),(230,275)):
            star(ink,x,y,15,INK)
    return image


def showroom(view):
    disc(view,0,298,990,505,340,(93,105,157),(135,190,206))
    disc(view,0,294,970,458,305,(79,94,147))
    for x in (-780,-610,610,780):
        slab(view,x,265,770,30,530,(112,125,180),MINT)
        diamond(view,x,563,762,33,35,CREAM)
    view.ground_oval(0,115,525,298,(97,119,170),MINT,3)
    view.ground_oval(0,115,457,245,(83,109,158),(135,185,199))


def billboard_cards(frame,cel):
    phase=frame/282
    x,y=cue(frame,((0,(-94,222)),(127,(23,241)),(281,(121,209))))
    view=Scene(Camera(x,y,-1160,0,255,60,900),gradient((200,227,233),(129,140,207)))
    demarcate(view,(96,116,164),(116,140,179))
    showroom(view)
    for i,sign_value in enumerate((-1,1)):
        cx=sign_value*(386-39*sin(2*pi*phase))
        cy=288+34*cos(2*pi*phase+i)
        cz=122+sign_value*88*sin(2*pi*phase)
        angle=phase*(2.03*pi)+i*.98
        view.card(postcard(i),card_quad((cx,cy,cz),268,354,angle,.13*sin(2*pi*phase)),
                  back=postcard(i,True))
    actor(view,cel,frame,0,32,.94)
    return view.finish()


def portal_room(view,warm):
    back=(141,71,110) if warm else (42,111,130)
    mid=(107,66,112) if warm else (55,146,148)
    trim=(249,163,144) if warm else MINT
    disc(view,0,364,1650,443,298,back,trim)
    disc(view,0,359,1635,398,253,(78,58,103) if warm else (35,82,117))
    for z,w,h in ((940,901,640),(365,844,588),(-234,786,551),(-671,738,510),(-1040,716,486)):
        arch(view,0,z,w,h,31,mid,trim)
        for sign_value in (-1,1):
            diamond(view,sign_value*(w/2-36),159,z-4,12,51,trim)
    for index,z in enumerate(range(-980,1360,178)):
        for side in (-1,1):
            view.ground_oval(side*(305-12*(index%2)),z,31,25,trim)


def fly_through(frame,cel,warm=False):
    zoom,dx,eye=cue(frame,((0,(-1510,-63,222)),(92,(-1095,-33,223)),
                          (169,(-732,31,233)),(213,(-546,16,228)),(281,(-478,0,222))))
    back=(38,27,59) if warm else (21,40,69)
    floor=(67,42,83) if warm else (31,65,88)
    line=(96,60,102) if warm else (58,100,114)
    view=Scene(Camera(dx,eye,zoom,0,236,270,765),
               gradient(back,(91,60,99) if warm else (48,107,119)))
    demarcate(view,floor,line)
    portal_room(view,warm)
    view.ground_oval(0,344,359,225,floor,CREAM if warm else MINT,2)
    tint=None
    if warm:
        x,amount=cue(frame,((0,(-145,.20)),(144,(-40,.35)),(205,(0,1)),(281,(0,.90))))
        view.ground_oval(x,333,182,105,(251,176,132,round(65+amount*90)))
        view.polygon([(x,690,333),(x-167,0,333),(x+167,0,333)],(253,184,156,round(20+54*amount)))
        disc(view,x,691,332,14,9,CREAM)
        tint=(94,64,139,round((1-amount)*111))
    actor(view,cel,frame,0,331,.92,tint)
    return view.finish()


def spatial_type(frame,cel):
    i=pose(frame)
    local=frame-CUTS[i]
    p=smooth(local/17)
    x,=cue(frame,((0,(-93,)),(103,(-42,)),(171,(41,)),(281,(91,))))
    view=Scene(Camera(x,240,-1150,0,248,40,825),gradient((48,38,79),(134,73,115)))
    demarcate(view,(88,59,107),(116,75,124))
    for side in (-1,1):
        arch(view,side*455,745,379,473,20,(127,89,141),VIOLET)
    disc(view,0,330,1020,403,317,(105,75,128),(162,113,163))
    words=("HELLO","HEART","TAP","RISE","SHINE")
    colors=(PINK,CREAM,(198,222,244),(234,200,247),MINT)
    side=(-1,1,-1,1,1)[i]
    title=sign(words[i],INK,colors[i])
    tile_x=side*(342-48*p)
    view.card(title,card_quad((tile_x,377+(1-p)*49,255),358,122,side*.29*(1-p),-.10*(1-p)))
    for j in range(24):
        a=.54*j+frame*.011
        radius=192+(j%6)*41
        xj=radius*cos(a)
        zj=330+radius*.97*sin(a)
        y=147+((41*j)%323)+24*sin(a*1.9)
        radius=8+(j%4)*2
        diamond(view,xj,y,zj,radius,radius*1.64,(*colors[i],165+20*(j%4)))
    actor(view,cel,frame,0,29,.93)
    return view.finish()


def depth_focus(frame,cel):
    world_z,=cue(frame,((0,(-310,)),(31,(-310,)),(75,(95,)),(130,(95,)),
                         (174,(855,)),(202,(855,)),(244,(95,)),(281,(95,))))
    camera=Camera(0,249,-1120,0,249,25,839)
    focus=View(camera).point((0,250,world_z))[2]
    view=Scene(camera,gradient((43,28,66),(109,67,121)),focus)
    demarcate(view,(73,52,97),(103,73,125))
    arch(view,0,843,860,603,32,(137,96,153),VIOLET)
    disc(view,0,340,855,216,216,(102,81,141),VIOLET)
    diamond(view,0,366,825,106,147,(195,162,223),CREAM)
    for i,side in enumerate((-1,1)):
        p=(side*375,287,-310)
        view.card(postcard(3+i),card_quad(p,190,251,side*.16))
    actor(view,cel,frame,0,95,.95)
    return view.finish()


@lru_cache
def relief_plate():
    """Construct a color plate and an authored per-pixel depth field."""
    w,h=480,270
    x,y=np.meshgrid(np.linspace(0,1,w),np.linspace(0,1,h))
    depths=np.zeros((h,w),dtype=np.float32)
    plate=[]
    bins=np.arange(1000,2600,115)
    for band,(base,phase,z,palette) in enumerate((
        (.36,.42,2310,(143,113,159)),(.47,3.04,1910,(116,112,156)),
        (.58,1.92,1530,(90,132,157)),(.69,4.2,1240,(63,136,149)),
    )):
        horizon=base+.072*np.sin(x*8.1+phase)+.027*np.sin(x*18+phase)
        region=y>horizon
        depth=z-179*(y-horizon)+92*np.sin(x*5+band)
        depths[region]=depth[region]
        lighting=np.clip((y-horizon)*2,0,.7)
        color_pass=np.array(palette)[None,None,:]*(1-lighting[:,:,None]*.28)
        source=Image.fromarray(np.uint8(color_pass)).convert("RGBA")
        # Keep each painted hill behind the next one and overlap adjacent depth bands.
        for z0,z1 in zip(bins,bins[1:]):
            alpha=Image.fromarray(np.uint8(region&(depth>=z0-36)&(depth<z1+36))*255)
            bbox=alpha.getbbox()
            if not bbox:
                continue
            color=source.copy()
            color.putalpha(alpha)
            plate.append((color.crop(bbox),bbox,(z0+z1)/2))
    depth_map=Image.fromarray(np.uint8(np.clip((2600-depths)/1580,0,1)*255))
    depth_map.paste(20,mask=Image.fromarray(np.uint8(depths==0)*255))
    return plate,depth_map


def depth_map_relief(frame,cel):
    x,=cue(frame,((0,(-73,)),(89,(-13,)),(193,(96,)),(281,(87,))))
    camera=Camera(x,249,-1050,x*.36,249,0,785)
    back=Scene(camera,gradient((62,46,87),(165,109,141)))
    disc(back,260,585,1840,207,207,(255,192,162))
    plate,depth_map=relief_plate()
    # Back-project each quantized depth band into the reference camera's space.
    for texture,(x0,y0,x1,y1),depth in plate:
        left, right=(x0-240)*2*depth/785,(x1-240)*2*depth/785
        top, bottom=249+(135-y0)*2*depth/785,249+(135-y1)*2*depth/785
        z=depth-1050
        back.card(texture,[(left,top,z),(right,top,z),(right,bottom,z),(left,bottom,z)])
    view=Scene(camera,back.finish())
    demarcate(view,(72,71,107),(103,98,137),far=245)
    view.ground_oval(0,48,387,167,(79,88,118),(155,177,185),2)
    actor(view,cel,frame,0,98,.96)
    result=view.finish()
    if frame<63:
        thumb=depth_map.resize((168,94),Image.Resampling.NEAREST).convert("RGBA")
        ImageDraw.Draw(result).rectangle((15,55,190,155),fill=(34,28,52))
        result.alpha_composite(thumb,(18,58))
        caption(result,"AUTHORED DEPTH MAP")
    return result


@lru_cache
def rose_plate():
    image=gradient((249,194,174),(213,128,153)).copy()
    ink=ImageDraw.Draw(image)
    ink.polygon(((0,328),(960,242),(960,324),(0,405)),fill=(241,164,154))
    ink.polygon(((0,404),(960,322),(960,381),(0,463)),fill=(176,112,151))
    ink.ellipse((386,125,574,313),fill=(255,217,159),outline=(169,95,128),width=3)
    for x in range(48,921,73):
        ink.line((x,478,x,504),fill=(255,212,169),width=2)
    ink.line((52,497,910,497),fill=(255,212,169),width=2)
    return image


@lru_cache
def clean_plate_inputs():
    clean=rose_plate()
    cel,ax,ay=load_cels()[0]
    texture=cel.resize((round(cel.width*.78),round(cel.height*.78)),Image.Resampling.LANCZOS)
    xy=(round(480-ax*.78),round(478-ay*.78))
    merged=clean.copy()
    merged.alpha_composite(texture,xy)
    mask=Image.new("L",SIZE)
    mask.paste(texture.getchannel("A"),xy)
    # Use the known matte, dilated across antialiasing and the repainted clean set.
    guard=mask.point([0]+[255]*255).filter(ImageFilter.MaxFilter(7))
    repaired=Image.composite(clean,merged,guard)
    return merged,guard,repaired


def clean_plate(frame,cel):
    merged,guard,repaired=clean_plate_inputs()
    if frame<40:
        canvas=merged.copy()
        caption(canvas,"FLATTENED INPUT")
        return canvas
    if frame<59:
        canvas=merged.copy()
        matte=Image.new("RGBA",SIZE,(232,61,147))
        matte.putalpha(guard.point([0]+[141]*255))
        canvas.alpha_composite(matte)
        caption(canvas,"KNOWN SUBJECT MATTE")
        return canvas
    if frame<112:
        canvas=repaired.copy()
        caption(canvas,"KNOWN MATTE + CLEAN PLATE")
        return canvas
    p=smooth((frame-112)/135)
    view=Scene(Camera(-98+214*p,243,-1170+p*122,0,251,100,805),
               gradient((247,202,174),(210,130,156)))
    view.card(repaired,card_quad((0,313,545),1720,967))
    demarcate(view,(164,105,144),(192,130,157))
    view.ground_oval(0,200,404,218,(179,117,150),CREAM,2)
    actor(view,cel,frame,0,120,.95)
    for side in (-1,1):
        diamond(view,side*385,294,-242,32,90,(133,82,128),CREAM)
    canvas=view.finish()
    if frame<156:
        caption(canvas,"SEPARATE PLANES")
    return canvas


@lru_cache
def pose_card(i):
    image=postcard(i).copy()
    texture,_,_=load_cels()[i]
    texture=texture.copy()
    texture.thumbnail((226,294),Image.Resampling.LANCZOS)
    image.alpha_composite(texture,((image.width-texture.width)//2,(image.height-texture.height)//2))
    return image


def card_relay(frame):
    i=pose(frame)
    progress=i
    for slot,cut in enumerate(CUTS[1:],start=1):
        if cut-7<=frame<=cut+8:
            progress=slot-1+smooth((frame-cut+7)/15)
            break
    view=Scene(Camera(-53+13*progress,224,-1026,0,238,45,799),gradient((255,217,189),(196,154,206)))
    demarcate(view,(171,130,184),(195,152,188))
    view.ground_oval(0,115,637,272,(183,139,189),CREAM,2)
    arch(view,0,855,1210,647,23,(215,166,195),CREAM)
    for index in range(5):
        delta=index-progress
        if abs(delta)>2.3:
            continue
        x=451*delta
        angle=max(-.69,min(.69,-delta*.38))
        center=(x,245+15*abs(delta),20+225*abs(delta))
        view.card(pose_card(index),card_quad(center,363,482,angle,.07*sin(delta)),
                  back=postcard(index,True))
    return view.finish()


def render_frame(name,frame,cels):
    cel=cels[pose(frame)]
    if name=="layered-set":
        return layered_set(frame,cel)
    if name=="billboard-cards":
        return billboard_cards(frame,cel)
    if name=="fly-through":
        return fly_through(frame,cel)
    if name=="spatial-type-particles":
        return spatial_type(frame,cel)
    if name=="depth-focus":
        return depth_focus(frame,cel)
    if name=="depth-map-relief":
        return depth_map_relief(frame,cel)
    if name=="clean-plate":
        return clean_plate(frame,cel)
    if name=="card-panel-relay":
        return card_relay(frame)
    if name=="fly-lighting":
        return fly_through(frame,cel,warm=True)
    raise ValueError(name)


def export(name,destination,cels):
    path=(destination/"combinations" if name in COMBOS else destination)/f"{name}.gif"
    path.parent.mkdir(parents=True,exist_ok=True)
    if path.exists():
        raise FileExistsError(f"Choose a fresh location for {path}")
    command=[
        "ffmpeg","-v","error","-n","-f","rawvideo","-pixel_format","rgb24","-video_size",f"{SIZE[0]}x{SIZE[1]}",
        "-framerate","20","-i","-","-filter_complex_threads","2",
        "-filter_complex","scale=384:216:flags=lanczos,split[a][b];[b]palettegen=max_colors=184:stats_mode=full[p];"
        "[a][p]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle","-loop","0",str(path),
    ]
    with subprocess.Popen(command,stdin=subprocess.PIPE) as ffmpeg:
        for frame in range(0,282,3):
            ffmpeg.stdin.write(render_frame(name,frame,cels).convert("RGB").tobytes())
        ffmpeg.stdin.close()
        if ffmpeg.wait():
            raise RuntimeError(f"Failed to render {name}")
    print(path,flush=True)


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--out",type=Path,required=True)
    parser.add_argument("--shot",action="append",choices=STUDIES,help="Repeat to select multiple shots.")
    args=parser.parse_args()
    cels=load_cels()
    for name in dict.fromkeys(args.shot or STUDIES):
        export(name,args.out.resolve(),cels)


if __name__=="__main__":
    main()
