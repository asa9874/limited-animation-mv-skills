"""Small perspective compositor used by the reproducible multiplane studies."""

from dataclasses import dataclass
from functools import lru_cache
from math import atan2, ceil, cos, floor, hypot, sin

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont


SIZE = (960, 540)
NEAR = 32


@dataclass(frozen=True)
class Camera:
    x: float
    y: float
    z: float
    aim_x: float = 0
    aim_y: float = 230
    aim_z: float = 0
    focal: float = 790


class View:
    def __init__(self, camera):
        self.camera = camera
        dx, dy, dz = camera.aim_x-camera.x, camera.aim_y-camera.y, camera.aim_z-camera.z
        yaw = atan2(dx,dz)
        pitch = atan2(dy,hypot(dx,dz))
        cy, sy, cp, sp = cos(yaw), sin(yaw), cos(pitch), sin(pitch)
        self.right = (cy, 0, -sy)
        self.up = (-sy*sp, cp, -cy*sp)
        self.forward = (sy*cp, sp, cy*cp)

    def point(self, world):
        delta = tuple(value-base for value,base in zip(world,(self.camera.x,self.camera.y,self.camera.z)))
        return tuple(sum(a*b for a,b in zip(axis,delta)) for axis in (self.right,self.up,self.forward))

    def project(self, point):
        x,y,z=point
        return (SIZE[0]/2+self.camera.focal*x/z, SIZE[1]/2-self.camera.focal*y/z)


def clipped_polygon(points):
    clipped=[]
    for a,b in zip(points,points[1:]+points[:1]):
        inside_a,inside_b = a[2]>=NEAR,b[2]>=NEAR
        if inside_a:
            clipped.append(a)
        if inside_a!=inside_b:
            t=(NEAR-a[2])/(b[2]-a[2])
            clipped.append(tuple(x+(y-x)*t for x,y in zip(a,b)))
    return clipped


def premult_blur(image, radius):
    if radius<.45:
        return image
    premult=image.convert("RGBa")
    bands=tuple(part.filter(ImageFilter.GaussianBlur(radius)) for part in premult.split())
    return Image.merge("RGBa",bands).convert("RGBA")


def perspective_patch(texture, quad, blur=0):
    x0=max(0,floor(min(x for x,_ in quad)))
    y0=max(0,floor(min(y for _,y in quad)))
    x1=min(SIZE[0],ceil(max(x for x,_ in quad)))
    y1=min(SIZE[1],ceil(max(y for _,y in quad)))
    if x1<=x0 or y1<=y0:
        return None
    if blur>=.45:
        pad=ceil(blur*3)
        x0,y0=max(0,x0-pad),max(0,y0-pad)
        x1,y1=min(SIZE[0],x1+pad),min(SIZE[1],y1+pad)
    target=((0,0),(texture.width,0),(texture.width,texture.height),(0,texture.height))
    equations,values=[],[]
    for (x,y),(u,v) in zip(quad,target):
        x,y=x-x0,y-y0
        equations.extend(((x,y,1,0,0,0,-u*x,-u*y),(0,0,0,x,y,1,-v*x,-v*y)))
        values.extend((u,v))
    try:
        coefficients=np.linalg.solve(np.array(equations),np.array(values))
    except np.linalg.LinAlgError:
        return None
    texture=texture.transform((x1-x0,y1-y0),Image.Transform.PERSPECTIVE,
                              coefficients.tolist(),Image.Resampling.BICUBIC)
    return premult_blur(texture,blur),(x0,y0)


def card_quad(center, width, height, yaw=0, pitch=0):
    cx,cy,cz=center
    right=(cos(yaw),0,sin(yaw))
    up=(sin(yaw)*sin(pitch),cos(pitch),-cos(yaw)*sin(pitch))
    return [tuple(q+u*r+v*t for q,r,t in zip((cx,cy,cz),right,up))
            for u,v in ((-width/2,height/2),(width/2,height/2),(width/2,-height/2),(-width/2,-height/2))]


def face_area(points):
    return sum(x*yy-y*xx for (x,y),(xx,yy) in zip(points,points[1:]+points[:1]))/2


class Scene:
    def __init__(self, camera, canvas, focus=None):
        self.view=View(camera)
        self.canvas=canvas.copy()
        self.nodes=[]
        self.focus=focus

    def polygon(self, points, fill, outline=None, width=1, ground=False):
        camera_points=[self.view.point(point) for point in points]
        clipped=clipped_polygon(camera_points)
        if len(clipped)<3:
            return
        screen=[self.view.project(p) for p in clipped]
        if ground:
            self._paint_polygon(self.canvas,screen,fill,outline,width)
        else:
            depth=sum(p[2] for p in camera_points)/len(camera_points)
            self.nodes.append((depth,"polygon",(screen,fill,outline,width)))

    @staticmethod
    def _paint_polygon(canvas, screen, fill, outline, width):
        if (fill is None or len(fill)==3 or fill[3]==255) and (outline is None or len(outline)==3 or outline[3]==255):
            ImageDraw.Draw(canvas).polygon(screen,fill=fill,outline=outline,width=width)
            return
        tile=Image.new("RGBA",SIZE)
        ImageDraw.Draw(tile).polygon(screen,fill=fill,outline=outline,width=width)
        canvas.alpha_composite(tile)

    def card(self, texture, quad, back=None):
        points=[self.view.point(point) for point in quad]
        if any(p[2]<=NEAR for p in points):
            return
        screen=[self.view.project(p) for p in points]
        area=face_area(screen)
        if abs(area)<7:
            return
        if area<0:
            if back is None:
                return
            texture=back
            screen=[screen[i] for i in (1,0,3,2)]
        depth=sum(p[2] for p in points)/4
        self.nodes.append((depth,"card",(texture,screen)))

    def ground_oval(self,x,z,rx,rz,fill,outline=None,width=1):
        points=[(x+rx*cos(i*6.283185/56),0,z+rz*sin(i*6.283185/56)) for i in range(56)]
        self.polygon(points,fill,outline,width,ground=True)

    def finish(self):
        for depth,kind,data in sorted(self.nodes,key=lambda item:item[0],reverse=True):
            blur=0 if self.focus is None else min(10,abs(depth-self.focus)*.0155)
            if kind=="card":
                result=perspective_patch(*data,blur)
                if result:
                    image,pos=result
                    self.canvas.alpha_composite(image,pos)
            elif blur>=.45:
                tile=Image.new("RGBA",SIZE)
                self._paint_polygon(tile,*data)
                self.canvas.alpha_composite(premult_blur(tile,blur))
            else:
                self._paint_polygon(self.canvas,*data)
        return self.canvas


@lru_cache
def gradient(a,b):
    image=Image.new("RGBA",SIZE)
    ink=ImageDraw.Draw(image)
    for y in range(SIZE[1]):
        p=y/(SIZE[1]-1)
        ink.line((0,y,SIZE[0],y),fill=tuple(round(x+(z-x)*p) for x,z in zip(a,b)))
    return image


def caption(canvas,text,x=18,y=16):
    ink=ImageDraw.Draw(canvas)
    font=ImageFont.load_default(size=22)
    width=round(ink.textlength(text,font=font))
    ink.rounded_rectangle((x,y,x+width+26,y+38),radius=8,fill=(36,31,56))
    ink.text((x+13,y+18),text,font=font,anchor="lm",fill=(255,245,219))
