import argparse
import json
import math
import random
import subprocess
from functools import lru_cache
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

from plates import ASSETS, CAT, CAT_NEAR, HERE, MIKU, SIZE, isolate, rebuild, source, walk_cels, window_layers

W, H = SIZE
FPS, DURATION = 30, 30
CUTS = (8.8, 16.3, 23.8)
LYRICS = ('窓をぬけて', '春が歌う', '赤い葉のうえ', 'きみが待ってる',
          '目が合えば', 'きみの音になる', '窓にほどける', '春のうた')
CREAM, INK, ROSE, TEAL = '#ffe7d4', '#392858', '#f65592', '#57bec1'
JIZURA = 'fc16bfe43ea4a6c25a21f1caf04d17326de14f00'


def clamp(x):
    return max(0.0, min(1.0, x))


def smooth(x):
    u = clamp(x)
    return u * u * (3 - 2 * u)


def swell(age, attack, end):
    return smooth(age / attack) * (1 - smooth((age-attack)/(end-attack)))


def blank():
    return Image.new('RGBA', SIZE)


def camera(layer, x, y, width):
    height = width * 9 / 16
    box = (x-width/2, y-height/2, x+width/2, y+height/2)
    return layer.transform(SIZE, Image.Transform.EXTENT, box, Image.Resampling.BICUBIC)


def move_cel(cel, pivot, x, y, angle=0, scale=1):
    a, b = math.cos(angle)/scale, math.sin(angle)/scale
    px, py = pivot
    return cel.transform(SIZE, Image.Transform.AFFINE,
                         (a, b, px-a*(px+x)-b*(py+y), -b,a,py+b*(px+x)-a*(py+y)),
                         Image.Resampling.BICUBIC)


def attenuate(layer, alpha):
    if alpha >= 1:
        return layer
    result = layer.copy()
    result.putalpha(result.getchannel('A').point(lambda p: round(p*alpha)))
    return result


@lru_cache(maxsize=400)
def glyph(font_path, letter, size, fill, stroke, stroke_width):
    font = ImageFont.truetype(str(font_path), size)
    side = round(size*1.50) + 4
    im = Image.new('RGBA', (side,side))
    ImageDraw.Draw(im).text((side/2, side/2-.04*size),letter,font=font,fill=fill,
                            anchor='mm',stroke_width=stroke_width,stroke_fill=stroke)
    return im


class Titles:
    def __init__(self, upstream):
        head = subprocess.check_output(['git','-C',str(upstream),'rev-parse','HEAD'],text=True).strip()
        if head != JIZURA:
            raise RuntimeError(f'Use JIZURA {JIZURA}')
        lengths = list(map(str, sorted({len(text) for text in LYRICS})))
        self.entrance = json.loads(subprocess.check_output(
            ['node',str(HERE/'jizura-entrance.mjs'),str(upstream),*lengths],text=True))

    def line(self, canvas, text, x, y, t, start, end, size, fill, *,
             font='DelaGothicOne-Regular.ttf', tracking=1.06, stroke=INK,
             stroke_width=0, entrance=.58, exit_time=.29, vertical=False):
        if not start <= t < end:
            return
        alpha = smooth((end-t)/exit_time) if exit_time else 1
        play = clamp((t-start)/entrance)
        steps = self.entrance[str(len(text))][round(120*play)]
        for index,(letter,motion) in enumerate(zip(text,steps)):
            if motion and motion.get('hide'):
                continue
            art = glyph(ASSETS/font,letter,size,fill,stroke,stroke_width)
            ox = x if vertical else x+index*size*tracking
            oy = y+index*size*tracking if vertical else y
            step = round((motion or {}).get('dy',0)*size)
            if step:
                height = art.height/2
                banner = Image.new('RGBA',art.size)
                banner.alpha_composite(art,(0,step))
                lo = max(0,round(height-.66*size))
                hi = min(art.height,round(height+.66*size))
                canvas.alpha_composite(attenuate(banner.crop((0,lo,art.width,hi)),alpha),
                                       (round(ox-art.width/2),round(oy-height+lo)))
            else:
                canvas.alpha_composite(attenuate(art,alpha),
                                       (round(ox-art.width/2),round(oy-art.height/2)))


def ellipse_patch():
    # Use the actual paper/line colors and paint eyelid cels only over the eyes.
    im = blank()
    d = ImageDraw.Draw(im)
    d.polygon([(608,220),(616,209),(629,201),(644,202),(654,209),(656,229),(648,242),
               (628,245),(612,238)],fill='#ffe7d8')
    d.polygon([(682,208),(690,190),(704,183),(722,186),(735,197),(737,214),(726,224),
               (706,230),(691,226)],fill='#ffe1d5')
    for points in [[(616,226),(622,229),(629,230),(635,228),(643,223),(647,219)],
                   [(688,215),(697,219),(706,219),(715,214),(723,207),(727,200)]]:
        d.line(points,fill='#41284f',width=4,joint='curve')
    return im.filter(ImageFilter.GaussianBlur(.53))


def petal_asset():
    # Match the pink foliage in the supplied cat shot.
    art = source('16624.png').crop((53,114,151,178))
    alpha = Image.new('L',art.size)
    ImageDraw.Draw(alpha).polygon([(17,58),(20,41),(27,26),(39,14),(54,7),(67,3),
                                   (81,4),(95,7),(97,10),(88,19),(79,29),(70,40),
                                   (60,46),(46,50),(37,53),(24,56)],fill=255)
    green = np.array(art.getchannel('G'))
    refined = np.where((np.array(alpha)>0)&(green<133),255,0).astype('uint8')
    art.putalpha(Image.fromarray(refined).filter(ImageFilter.GaussianBlur(.48)))
    return art


class Film:
    def __init__(self, upstream, clean):
        self.title = Titles(upstream)
        self.clean = clean
        self.hall,self.mullions,self.leaves,self.glass = window_layers()
        self.walk = walk_cels()
        self.branch = source('16624.png')
        self.overhead = source('16625.png')
        self.kitten, kitten_mask = isolate(self.branch,CAT,6)
        self.branch_clean = rebuild(self.branch,kitten_mask)
        self.blink = self.kitten.copy()
        self.blink.alpha_composite(ellipse_patch())
        self.blink.putalpha(self.kitten.getchannel('A'))
        self.miku, miku_mask = isolate(self.overhead,MIKU,6)
        self.cat_near, near_mask = isolate(self.overhead,CAT_NEAR,6)
        self.overhead_clean = rebuild(self.overhead,miku_mask,near_mask)
        self.petal = petal_asset()
        rng = random.Random(9154)
        self.drift = [(rng.uniform(0,1),rng.uniform(0,1),rng.uniform(18,45),rng.uniform(27,60),rng.uniform(0,6.28))
                      for _ in range(11)]
        self.paper = self.fade_plate()

    @staticmethod
    def fade_plate():
        x,y = np.meshgrid(np.arange(W),np.arange(H))
        alpha = 234 - 60*np.exp(-((x-780)**2/390**2+(y-240)**2/300**2))
        rng = np.random.default_rng(997)
        grain = rng.normal(0,1.15,size=(H,W))
        return Image.fromarray(np.stack([np.clip(c+grain,0,255) for c in (255,228,211)]
                                        + [alpha],axis=-1).astype('uint8'))

    def petals(self, canvas, t, group, count):
        for i,(x,y,scale,speed,phase) in enumerate(self.drift[:count]):
            u = t + phase
            xx = (x*1440+u*speed*.77+14*math.sin(u*.9))%1440-90
            yy = (y*820+u*speed*.62)%820-50
            if group==1 and 510 < xx < 935 and 130 < yy < 425:
                continue
            if group==2 and (155 < xx < 630 and 140 < yy < 550):
                continue
            ww = round(scale*(.72+.22*math.cos(phase+u*1.2)))
            hh = round(scale*.68)
            petal = self.petal.resize((max(8,ww),max(8,hh)),Image.Resampling.LANCZOS)
            petal = petal.rotate(16+phase*27+u*(31 if i%2 else -22),Image.Resampling.BICUBIC,expand=True)
            canvas.alpha_composite(attenuate(petal,.81 if i%3 else .56),
                                   (round(xx-petal.width/2),round(yy-petal.height/2)))

    def window(self,t):
        l = t/CUTS[0]
        tracking = 110*l + 29*smooth(l)
        eye_x = 438 + 68*t
        # A one-second four-exposure gait. Pelvis travels continuously while
        # the shoulder changes direction on the compressed drawings.
        cycle = (t*1.13)%1
        key = 0 if cycle<.24 else 1 if cycle<.47 else 2 if cycle<.76 else 1
        cel,ax,ay = self.walk[key]
        eye_y = 322 - 10*(math.sin(cycle*math.tau)**2) + 2*math.sin(t*2.8)
        world = self.hall.crop((round(8+22*l),0,round(8+22*l)+W,H))
        typ = blank()
        if not self.clean:
            self.title.line(typ,LYRICS[0],577,235,t,.72,4.12,54,CREAM,stroke_width=1)
            self.title.line(typ,LYRICS[1],828,409,t,4.32,8.43,56,CREAM,stroke_width=1)
        world.alpha_composite(typ)
        world.alpha_composite(cel,(round(eye_x-ax),round(eye_y-ay)))
        if 5.02 < t < 6.43:
            a = swell(t-5.02,.22,1.41)
            if a>0:
                spark = blank()
                d = ImageDraw.Draw(spark)
                x,y = eye_x+54, eye_y-59-12*smooth((t-5.02)/1.4)
                d.ellipse((x-18,y-18,x+18,y+18),fill=CREAM,outline=INK,width=2)
                d.polygon([(x-7,y+13),(x-16,y+24),(x+1,y+16)],fill=CREAM,outline=INK)
                d.line((x+6,y-8,x+6,y+5),fill=INK,width=3)
                d.line((x+6,y-8,x-4,y-5,x-4,y+10),fill=INK,width=3)
                d.ellipse((x,y+2,x+8,y+7),fill=INK)
                d.ellipse((x-10,y+7,x-2,y+12),fill=INK)
                world.alpha_composite(attenuate(spark,a))
        world.alpha_composite(self.glass)
        world.alpha_composite(self.mullions)
        world.alpha_composite(self.leaves,(round(-1-3*smooth(l)),round(1.5*math.sin(t*.9))))
        return camera(world,566+tracking,351,1112)

    def cat(self,t):
        lt = t-CUTS[0]
        u = smooth(lt/(CUTS[1]-CUTS[0]))
        world = self.branch_clean.copy()
        typ = blank()
        if not self.clean:
            self.title.line(typ,LYRICS[2],181+104*u,219,t,9.33,15.78,52,CREAM,stroke=INK,stroke_width=1)
            self.title.line(typ,LYRICS[3],178+106*u,285,t,11.39,15.9,43,INK,
                            font='ZenOldMincho-Regular.ttf',tracking=1.07,stroke=CREAM,stroke_width=1)
        world.alpha_composite(typ)
        blink = 3.05 < lt < 3.17 or 6.06 < lt < 6.16
        breathe = 1+.0035*math.sin(lt*3.7)
        perk = swell(lt-1.68,.20,1.22)
        world.alpha_composite(move_cel(self.blink if blink else self.kitten,(735,422),
                                       1.45*math.sin(lt*2.1),-2.75*perk,.029*perk,breathe))
        out = camera(world,653+95*u,343-8*u,1160-116*u)
        self.petals(out,lt,1,7)
        return out

    def meeting(self,t):
        lt = t-CUTS[1]
        u = smooth(lt/(CUTS[2]-CUTS[1]))
        world = self.overhead_clean.copy()
        rise = swell(lt-.58,.48,2.12)
        type_art = blank()
        if not self.clean:
            self.title.line(type_art,LYRICS[4],680,358,t,16.95,20.12,54,INK,
                            stroke=CREAM,stroke_width=3,vertical=True,tracking=1.04)
            self.title.line(type_art,LYRICS[5],600,552,t,20.25,23.65,47,INK,
                            stroke=CREAM,stroke_width=4,tracking=1.05)
        world.alpha_composite(type_art)
        world.alpha_composite(move_cel(self.miku,(397,679),-1.6*rise,-3.35*rise,-.008*rise,1+.006*rise))
        world.alpha_composite(move_cel(self.cat_near,(1194,478),1.4*math.sin(lt*1.46),
                                       -1.35*rise,.005*math.sin(lt*1.3),1))
        out = camera(world,620+62*u,350-15*u,1160-66*u)
        self.petals(out,lt+.81,2,6)
        return out

    def ending(self,t):
        lt = t-CUTS[2]
        u = smooth(lt/(DURATION-CUTS[2]))
        out = camera(self.overhead,561-27*u,360-18*u,1055-82*u)
        out.alpha_composite(attenuate(self.paper,.87*smooth(lt/.78)))
        if not self.clean:
            typ = blank()
            d = ImageDraw.Draw(typ)
            a = clamp((lt-.39)/.6)
            if a>0:
                x = 316
                d.line((x,284,x+round(650*a),284),fill=(93,62,103,round(165*a)),width=2)
                d.line((x,490,x+round(650*a),490),fill=(93,62,103,round(165*a)),width=2)
                for sx in (x, x+round(650*a)):
                    d.polygon([(sx,279),(sx+5,284),(sx,289),(sx-5,284)],fill=(187,77,124,round(200*a)))
            self.title.line(typ,LYRICS[6],463,252,t,24.32,30,48,INK,
                            font='ZenOldMincho-Regular.ttf',tracking=1.31,exit_time=0)
            self.title.line(typ,LYRICS[7],476,385,t,24.62,30,104,INK,tracking=1.03,exit_time=0)
            out.alpha_composite(typ)
        self.petals(out,lt+3,0,5)
        if t>29.67:
            out = Image.blend(out,Image.new('RGBA',SIZE,CREAM),.7*smooth((t-29.67)/.33))
        return out

    def render(self,t):
        shot = self.window if t<CUTS[0] else self.cat if t<CUTS[1] else self.meeting if t<CUTS[2] else self.ending
        out = shot(t)
        # Match the pink leaf across the first two cuts. It lives nearest
        # camera and briefly bridges the edit without hiding the whole frame.
        for cut, sign in [(CUTS[0],1),(CUTS[1],-1)]:
            proximity = t-cut
            if -.30 < proximity < .26:
                v = (proximity+.30)/.56
                leaf = self.petal.resize((400,290),Image.Resampling.LANCZOS)
                leaf = leaf.rotate(sign*(72-76*v),Image.Resampling.BICUBIC,expand=True)
                x = (-250+1730*v) if sign>0 else (1530-1750*v)
                y = 605-570*v
                out.alpha_composite(leaf.filter(ImageFilter.GaussianBlur(1.1)),
                                    (round(x-leaf.width/2),round(y-leaf.height/2)))
        return out.convert('RGB')


def encode(film, path):
    command = ['ffmpeg','-hide_banner','-loglevel','error','-y',
               '-f','rawvideo','-pix_fmt','rgb24','-s','1280x720','-r',str(FPS),'-i','-','-an',
               '-vf','scale=1920:1080:flags=lanczos:out_color_matrix=bt709,format=yuv420p','-c:v','libx264',
               '-preset','fast','-crf','17','-movflags','+faststart',
               '-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709',str(path)]
    with subprocess.Popen(command, stdin=subprocess.PIPE) as ffmpeg:
        try:
            for index in range(FPS*DURATION):
                ffmpeg.stdin.write(film.render(index/FPS).tobytes())
                if index%150==0:
                    print(f'{index}/{FPS*DURATION}',flush=True)
        finally:
            ffmpeg.stdin.close()
        if ffmpeg.wait():
            raise RuntimeError('FFmpeg error')


def main():
    args = argparse.ArgumentParser()
    args.add_argument('--jizura',type=Path,required=True)
    args.add_argument('--out',type=Path,required=True)
    args.add_argument('--stills',action='store_true')
    args.add_argument('--clean',action='store_true')
    options = args.parse_args()
    cv2.setNumThreads(2)
    film = Film(options.jizura,options.clean)
    if options.stills:
        options.out.mkdir(parents=True,exist_ok=True)
        for t in (0.4,2.55,4.64,6.25,8.67,9.7,12.4,14.86,16.25,16.7,18.5,21.8,23.7,26.1,29.6):
            film.render(t).save(options.out/f'{t:05.2f}.png')
    else:
        options.out.parent.mkdir(parents=True,exist_ok=True)
        encode(film,options.out)


if __name__ == '__main__':
    main()
