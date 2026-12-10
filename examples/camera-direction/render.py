"""Render the 16:9 camera studies. Run with Python, Pillow, and FFmpeg."""

import argparse
from bisect import bisect_right
from dataclasses import dataclass
from functools import lru_cache
from math import atan2, cos, hypot, pi, sin
from pathlib import Path
import subprocess
from typing import NamedTuple

from PIL import Image, ImageDraw, ImageFilter, ImageFont


ROOT = Path(__file__).resolve().parent
SIZE = (1280, 720)
FPS, FRAMES = 60, 282
CUTS = (0, 62, 120, 177, 203)
Z_NEAR, Z_ART, Z_FAR = -320, 0, 840
STUDIES = (
    "shot-size", "dolly-vs-zoom", "camera-height", "multiplane-truck",
    "rack-focus", "dynamic-follow", "shot-continuity", "parallax-lighting", "whip-smear",
)
COMBINATIONS = {"parallax-lighting", "whip-smear"}


@dataclass(frozen=True)
class Theme:
    upper: tuple[int, int, int]
    lower: tuple[int, int, int]
    floor: tuple[int, int, int]
    line: tuple[int, int, int]
    bright: tuple[int, int, int]
    accent: tuple[int, int, int]
    shadow: tuple[int, int, int]


TEAL = Theme((19,31,57),(43,103,109),(30,55,83),(76,136,146),(142,228,208),(244,163,139),(17,28,49))
PEACH = Theme((252,237,208),(245,159,163),(231,148,158),(184,92,123),(255,242,218),(170,67,108),(156,72,106))
NIGHT = Theme((35,24,60),(68,53,95),(47,38,76),(104,76,134),(155,210,202),(240,133,164),(22,19,43))
BLUE = Theme((24,35,71),(58,101,142),(34,56,100),(95,130,166),(164,232,222),(220,155,216),(21,31,63))


class Camera(NamedTuple):
    x: float = 0
    y: float = 255
    z: float = -1120
    focal: float = 975
    aim_x: float = 0
    aim_y: float = 260
    aim_z: float = 0
    roll: float = 0


class Projection:
    def __init__(self, camera, size):
        self.camera = camera
        self.w, self.h = size
        dx,dy,dz = camera.aim_x-camera.x,camera.aim_y-camera.y,camera.aim_z-camera.z
        horizontal = hypot(dx,dz)
        yaw, pitch = atan2(dx,dz),atan2(dy,horizontal)
        cy,sy,cp,sp = cos(yaw),sin(yaw),cos(pitch),sin(pitch)
        self.right = (cy,0,-sy)
        self.up = (-sy*sp,cp,-cy*sp)
        self.forward = (sy*cp,sp,cy*cp)
        self.cr,self.sr = cos(camera.roll),sin(camera.roll)

    def project(self, point):
        x,y,z = point
        delta = (x-self.camera.x,y-self.camera.y,z-self.camera.z)
        across = sum(a*b for a,b in zip(delta,self.right))
        high = sum(a*b for a,b in zip(delta,self.up))
        depth = sum(a*b for a,b in zip(delta,self.forward))
        if depth <= 1:
            raise ValueError(f"Point behind the camera plane: {point}")
        s = self.camera.focal/depth
        return (self.w/2+s*(across*self.cr+high*self.sr),
                self.h/2+s*(across*self.sr-high*self.cr),s)

    def xy(self, x, y, z):
        return self.project((x,y,z))[:2]


CONTINUITY_CUTS = (0, 89, 188, 233)
# Aims are registered to the outgoing mid-body landmark at each camera cut.
CONTINUITY_VIEWS = (
    Camera(-205,262,-1220,960,-67,240),
    Camera(-60,274,-1020,1040,-71,245),
    Camera(141,278,-1090,1050,-81,237),
    Camera(224,258,-1125,1040,-95,236),
)


def smooth(t):
    t = min(1,max(0,t))
    return t*t*(3-2*t)


def cubic_out(t):
    t = min(1,max(0,t))
    return 1-(1-t)**3


def sample(frame, keys, easing=smooth):
    for (f0,a),(f1,b) in zip(keys,keys[1:]):
        if frame <= f1:
            t = easing((frame-f0)/(f1-f0))
            return tuple(x+(y-x)*t for x,y in zip(a,b))
    return keys[-1][1]


def pose(frame):
    return bisect_right(CUTS,frame)-1


def jump(frame):
    off,on = CUTS[3]-5,CUTS[4]
    if not off < frame < on:
        return 0
    p = (frame-off)/(on-off)
    return 4*108*p*(1-p)


@lru_cache
def background(size, theme):
    w,h = size
    image = Image.new("RGBA",size)
    draw = ImageDraw.Draw(image)
    for y in range(h):
        p=y/(h-1)
        color=tuple(round(a+(b-a)*p) for a,b in zip(theme.upper,theme.lower))
        draw.line((0,y,w,y),fill=color)
    return image


def polygon(draw, proj, points, **options):
    draw.polygon([proj.xy(*point) for point in points],**options)


def world_line(draw, proj, points, **options):
    draw.line([proj.xy(*point) for point in points], **options)


def ground_oval(draw, proj, x, z, rx, rz, *, fill=None, outline=None, width=1):
    points = [(x+rx*cos(i*2*pi/64),0,z+rz*sin(i*2*pi/64)) for i in range(64)]
    polygon(draw,proj,points,fill=fill,outline=outline,width=width)


def backdrop(size,proj,theme):
    canvas = Image.new("RGBA",size)
    draw = ImageDraw.Draw(canvas)
    for z,rx,ry in ((1080,1110,770),(840,849,645),(530,650,507)):
        points=[(rx*cos(a*pi/68), 86+ry*sin(a*pi/68), z) for a in range(69)]
        world_line(draw,proj,[(rx,0,z),*points,(-rx,0,z)],fill=theme.line,width=2)
        if z==530:
            world_line(draw,proj,points[12:25],fill=theme.bright,width=3)
            world_line(draw,proj,points[46:57],fill=theme.accent,width=3)
    for x in range(-780,781,130):
        px,py=proj.xy(x,374-abs(x)*.085,1080)
        draw.ellipse((px-3,py-3,px+3,py+3),fill=theme.bright)
    for side in (-1,1):
        x=side*700
        world_line(draw,proj,[(x,145,745),(x,416,745),(x+side*62,478,745)],fill=theme.accent,width=3)
    return canvas


def floor(size,proj,theme):
    layer=Image.new("RGBA",size)
    draw=ImageDraw.Draw(layer)
    camera=proj.camera
    fx,fy,fz=proj.forward
    near_z=camera.z+max(145,(126+1800*abs(fx)+fx*camera.x+fy*camera.y)/fz)
    polygon(draw,proj,[(-1800,0,near_z),(1800,0,near_z),(1800,0,1800),(-1800,0,1800)],fill=theme.floor)
    for z in (-320,-170,0,190,400,650,960,1300):
        if z>near_z:
            world_line(draw,proj,[(-1650,0,z),(1650,0,z)],fill=theme.line,width=1)
    for x in range(-1200,1201,225):
        world_line(draw,proj,[(x,0,near_z),(x,0,1450)],fill=theme.line,width=1)
    ground_oval(draw,proj,0,28,484,238,fill=theme.floor,outline=theme.bright,width=2)
    ground_oval(draw,proj,0,28,425,196,outline=theme.line,width=1)
    for x in (-281,-200,-120,120,200,281):
        world_line(draw,proj,[(x,0,-23),(x+33,0,-23)],fill=theme.bright,width=2)
    return layer


def foreground(size,proj,theme):
    layer=Image.new("RGBA",size)
    draw=ImageDraw.Draw(layer)
    for x,y,w,h in ((-321,286,59,265),(432,355,96,208)):
        polygon(draw,proj,[(x,y+h,Z_NEAR),(x+w,y,Z_NEAR),(x,y-h,Z_NEAR),(x-w,y,Z_NEAR)],
                fill=(*theme.floor,218),outline=theme.bright,width=2)
        polygon(draw,proj,[(x,y+h*.77,Z_NEAR),(x+w*.71,y,Z_NEAR),(x,y-h*.52,Z_NEAR),(x-w*.71,y,Z_NEAR)],
                outline=(*theme.line,212))
        world_line(draw,proj,[(x,y-h,Z_NEAR),(x,y-h-164,Z_NEAR)],fill=theme.line,width=3)
        world_line(draw,proj,[(x-w*.57,y,Z_NEAR),(x+w*.57,y,Z_NEAR)],fill=theme.accent,width=4)
    return layer


def soft_layer(layer, radius):
    if radius < .4:
        return layer
    bands=layer.convert("RGBa").split()
    return Image.merge("RGBa",tuple(band.filter(ImageFilter.GaussianBlur(radius)) for band in bands)).convert("RGBA")


def blur_radius(depth,focus):
    return min(13, abs(depth-focus)*.013)


def load_cels():
    paths=sorted((ROOT/"cels").glob("pose-*.png"))
    if len(paths)!=5:
        raise ValueError("Expected five cels in examples/camera-direction/cels")
    cels=[]
    for path in paths:
        with Image.open(path) as source:
            image=source.convert("RGBA")
        bbox=image.getchannel("A").getbbox()
        cels.append((image.crop(bbox),270-bbox[0],520-bbox[1]))
    return cels


def place_actor(cel,proj,x,lift,tint=None):
    image,ax,ay=cel
    px,py,scale=proj.project((x,lift,0))
    sprite=image.resize((round(image.width*scale),round(image.height*scale)),Image.Resampling.LANCZOS)
    ax*=scale
    ay*=scale
    roll=proj.camera.roll
    if abs(roll)>.002:
        dx,dy=ax-sprite.width/2,ay-sprite.height/2
        sprite=sprite.rotate(-roll*180/pi,Image.Resampling.BICUBIC,expand=True)
        ax=sprite.width/2+dx*cos(roll)-dy*sin(roll)
        ay=sprite.height/2+dx*sin(roll)+dy*cos(roll)
    if tint is not None:
        source_alpha=sprite.getchannel("A")
        color=Image.new("RGBA",sprite.size,tint)
        sprite=Image.blend(sprite,color,tint[3]/255)
        sprite.putalpha(source_alpha)
    return sprite,(round(px-ax),round(py-ay))


def label(canvas,title):
    draw=ImageDraw.Draw(canvas)
    font=ImageFont.load_default(size=25)
    draw.rounded_rectangle((20,20,42+round(draw.textlength(title,font=font)),62),radius=10,fill=(26,29,55))
    draw.text((31,40),title,font=font,anchor="lm",fill=(255,241,219))


def scene(size,camera,theme,cel,*, x=0,lift=0,focus=None,near=True,spot=None,smear=0):
    proj=Projection(camera,size)
    image=background(size,theme).copy()
    back=backdrop(size,proj,theme)
    image.alpha_composite(soft_layer(back,blur_radius(Z_FAR,focus)) if focus is not None else back)
    image.alpha_composite(floor(size,proj,theme))
    accents=Image.new("RGBA",size)
    draw=ImageDraw.Draw(accents)
    tint=None
    if spot is not None:
        sx,amount=spot
        head=proj.xy(sx,700,12)
        foot=proj.xy(sx,0,12)
        lx,_,scale=proj.project((sx,0,12))
        cone=[head,(lx-168*scale,foot[1]),(lx+168*scale,foot[1])]
        draw.polygon(cone,fill=(244,155,180,round(29+amount*43)))
        ground_oval(draw,proj,sx,12,167,98,fill=(251,170,161,round(63+amount*98)))
        ground_oval(draw,proj,sx,12,173,102,outline=(255,205,186,round(60+amount*120)),width=2)
        draw.ellipse((head[0]-12,head[1]-3,head[0]+12,head[1]+3),fill=(255,226,178))
        shade=min(.42,abs(x-sx)*.0012+(1-amount)*.24)
        tint=(86,63,124,round(shade*255))
    shrink=1-lift/360
    ground_oval(draw,proj,x,3,82*shrink,32*shrink,fill=(*theme.shadow,round(178*shrink)))
    image.alpha_composite(accents)
    sprite,pos=place_actor(cel,proj,x,lift,tint)
    if smear:
        for span,color,opacity in ((1.9,theme.accent,.28),(1.25,theme.bright,.42),(.6,theme.bright,.60)):
            echo=Image.new("RGBA",sprite.size,color)
            echo.putalpha(sprite.getchannel("A").point([round(a*opacity) for a in range(256)]))
            image.alpha_composite(echo,(pos[0]-round(smear*span),pos[1]))
    actor=Image.new("RGBA",size)
    actor.alpha_composite(sprite,pos)
    image.alpha_composite(soft_layer(actor,blur_radius(Z_ART,focus)) if focus is not None else actor)
    if near:
        close=foreground(size,proj,theme)
        image.alpha_composite(soft_layer(close,blur_radius(Z_NEAR,focus)) if focus is not None else close)
    return image


def dolly_pair(frame):
    amount,=sample(frame,[(0,(0,)),(46,(0,)),(180,(1,)),(212,(1,)),(281,(0,))])
    original,close=1210,803
    distance=original+(close-original)*amount
    left=Camera(y=260,z=-distance,focal=830,aim_y=260)
    right=Camera(y=260,z=-original,focal=830*original/distance,aim_y=260)
    return left,right


def lateral_camera(frame):
    x,y,z=sample(frame,[(0,(-178,277,-1170)),(64,(-98,277,-1140)),(132,(18,267,-1101)),
                       (176,(82,270,-1050)),(197,(135,331,-1220)),(281,(172,283,-1170))])
    return Camera(x,y,z,995,0,265)


def render_frame(kind,f,cels):
    i=pose(f)
    cel,lift=cels[i],jump(f)
    if kind=="shot-size":
        cameras=(
            Camera(0,263,-1290,930,-83,244),
            Camera(-60,289,-918,1000,-88,308),
            Camera(12,335,-775,1250,84,365),
            Camera(0,275,-1240,920,22,266),
            Camera(27,285,-999,1030,35,297),
        )
        result=scene(SIZE,cameras[i],PEACH,cel,lift=lift,near=False)
        label(result,("WIDE","MEDIUM","CLOSE","WIDE","MEDIUM")[i])
        return result
    if kind=="dolly-vs-zoom":
        pair=dolly_pair(f)
        panel=(SIZE[0]//2,SIZE[1])
        result=Image.new("RGBA",SIZE)
        for index,(camera,title) in enumerate(zip(pair,("DOLLY | FIXED LENS","ZOOM | FIXED CAMERA"))):
            image=scene(panel,camera,TEAL,cel,lift=lift)
            label(image,title)
            result.alpha_composite(image,(index*panel[0],0))
        ImageDraw.Draw(result).line((panel[0],0,panel[0],panel[1]),fill=(248,206,170),width=3)
        return result
    if kind=="camera-height":
        y,aim=sample(f,[(0,(567,239)),(57,(567,239)),(126,(264,250)),(169,(264,250)),
                        (224,(116,284)),(281,(116,284))])
        return scene(SIZE,Camera(-28,y,-1115,975,0,aim),BLUE,cel,lift=lift)
    if kind=="multiplane-truck":
        return scene(SIZE,lateral_camera(f),TEAL,cel,lift=lift)
    if kind=="rack-focus":
        focus,=sample(f,[(0,(Z_NEAR,)),(31,(Z_NEAR,)),(75,(Z_ART,)),(132,(Z_ART,)),
                         (167,(Z_FAR,)),(193,(Z_FAR,)),(228,(Z_ART,))])
        return scene(SIZE,Camera(-37,268,-1080,985,0,261),BLUE,cel,lift=lift,focus=focus)
    if kind=="dynamic-follow":
        x,=sample(f,[(0,(-159,)),(111,(-128,)),(167,(-54,)),(193,(153,)),(248,(95,))])
        follow,y,z=sample(f,[(0,(-128,254,-1150)),(154,(-121,255,-1040)),(174,(-75,251,-1040)),
                            (195,(114,386,-1130)),(220,(118,280,-1090)),(281,(96,260,-1090))])
        return scene(SIZE,Camera(follow*.43,y,z,1025,follow,253+(y-254)*.53),NIGHT,cel,x=x,lift=lift)
    if kind=="shot-continuity":
        x=-215+415*f/(FRAMES-1)
        active=bisect_right(CONTINUITY_CUTS,f)-1
        return scene(SIZE,CONTINUITY_VIEWS[active],PEACH,cel,x=x,lift=lift,near=False)
    if kind=="parallax-lighting":
        spot,force=sample(f,[(0,(-98,.38)),(67,(-30,.53)),(125,(12,.61)),(169,(21,.50)),(209,(0,1)),(281,(0,.91))])
        return scene(SIZE,lateral_camera(f),NIGHT,cel,lift=lift,spot=(spot,force))
    if kind=="whip-smear":
        n=f-CUTS[3]
        aim,push=sample(n,[(-12,(-92,0)),(-6,(-119,.15)),(0,(89,1)),(7,(132,.35)),(17,(82,0))])
        subject,=sample(n,[(-10,(-83,)),(-1,(-27,)),(2,(-5,)),(14,(66,)),(90,(56,))])
        spread=-54*(1-abs((n+2)/4)) if -5<=n<=0 else 0
        camera=Camera(aim*.55,269+push*21,-1110+push*142,1020,aim,260+push*31,roll=push*.034)
        return scene(SIZE,camera,BLUE,cel,x=subject,lift=lift,smear=spread)
    raise ValueError(f"Unknown study: {kind}")


def run_ffmpeg(args):
    subprocess.run(["ffmpeg","-hide_banner","-v","error",*args],check=True)


def render(kind,destination,cels):
    output=(destination/"combinations") if kind in COMBINATIONS else destination
    output.mkdir(parents=True,exist_ok=True)
    master=output/f"{kind}.mp4"
    preview=output/f"{kind}.gif"
    if master.exists() or preview.exists():
        raise FileExistsError(f"Choose a fresh output location for {kind}")
    temp=output/f"{kind}.rendering.mp4"
    if temp.exists():
        raise FileExistsError(temp)
    command=[
        "ffmpeg","-hide_banner","-v","error","-n","-f","rawvideo","-pixel_format","rgb24",
        "-video_size",f"{SIZE[0]}x{SIZE[1]}","-framerate",str(FPS),"-i","-",
        "-vf","scale=in_range=full:out_range=tv:out_color_matrix=bt709","-c:v","libx264",
        "-threads","4","-preset","fast","-crf","17","-pix_fmt","yuv420p","-colorspace","bt709",
        "-color_trc","bt709","-color_primaries","bt709","-movflags","+faststart",
        "-metadata",f"title={kind}",str(temp),
    ]
    with subprocess.Popen(command,stdin=subprocess.PIPE) as ffmpeg:
        for f in range(FRAMES):
            ffmpeg.stdin.write(render_frame(kind,f,cels).convert("RGB").tobytes())
        ffmpeg.stdin.close()
        if ffmpeg.wait():
            raise RuntimeError(f"Failed to render {kind}")
    run_ffmpeg([
        "-n","-i",str(temp),"-filter_complex_threads","2",
        "-filter_complex","fps=20,scale=320:180:flags=lanczos,split[a][b];"
        "[b]palettegen=max_colors=176:stats_mode=full[p];"
        "[a][p]paletteuse=dither=bayer:bayer_scale=5:diff_mode=rectangle",
        "-loop","0",str(preview),
    ])
    temp.rename(master)
    print(f"{master}\n{preview}",flush=True)


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--out",type=Path,required=True,help="Directory for MP4 and GIF exports")
    parser.add_argument("--shot",action="append",choices=STUDIES,help="Repeat to select multiple studies")
    args=parser.parse_args()
    cels=load_cels()
    for shot in dict.fromkeys(args.shot or STUDIES):
        render(shot,args.out.resolve(),cels)


if __name__=="__main__":
    main()
