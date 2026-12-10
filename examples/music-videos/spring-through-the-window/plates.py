from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

HERE = Path(__file__).resolve().parent
SIZE = (1280, 720)
ASSETS = HERE / 'assets'

# The three references are flat paintings. These paths seed extraction in the
# source coordinate system. Keep original canvas and feet/branch registration.
CAT = [
    (560,261),(591,253),(594,235),(599,206),(598,159),(602,131),(610,127),(644,147),(654,158),
    (694,142),(727,103),(745,96),(755,102),(771,136),(783,142),(790,157),(805,172),(803,182),
    (779,193),(780,213),(796,210),(803,213),(795,221),(809,217),(815,223),(804,229),(789,237),
    (806,243),(806,250),(780,246),(766,271),(746,284),(785,295),(824,326),(850,368),(859,383),
    (871,364),(883,334),(882,313),(873,289),(851,269),(844,252),(844,233),(852,217),(868,210),
    (894,210),(914,226),(924,250),(936,285),(937,319),(929,353),(914,377),(888,396),
    (847,404),(810,405),(758,420),(714,432),(682,432),(665,423),(666,411),(674,395),(674,379),
    (659,374),(654,356),(644,349),(642,329),(657,314),(646,303),(611,293),(590,277),(575,289),
    (565,294),(562,288),(580,274),(592,269),(581,264),(563,267),
]
MIKU = [
    (23,561),(36,501),(58,464),(83,438),(99,395),(118,361),(144,277),(171,247),(211,230),
    (210,212),(245,214),(281,185),(300,156),(327,145),(358,147),(384,156),(386,126),(434,117),
    (468,139),(506,168),(517,187),(545,201),(571,237),(605,260),(651,269),(667,303),
    (676,346),(661,382),(640,405),(612,414),(578,418),(579,445),(560,471),(546,486),
    (547,529),(563,557),(550,584),(509,584),(507,608),(505,639),(495,660),(476,673),
    (443,663),(436,689),(408,706),(380,700),(352,680),(334,658),(331,634),(302,613),
    (284,609),(270,585),(240,600),(216,614),(197,619),(180,608),(172,582),(181,561),
    (202,545),(211,527),(195,512),(188,470),(169,499),(145,538),(118,562),(93,575),(83,582),
    (90,603),(65,607),(41,593),
]
CAT_NEAR = [
    (864,235),(861,194),(847,139),(847,119),(862,113),(893,119),(939,134),
    (955,93),(988,45),(1009,22),(1025,27),(1050,53),(1102,101),(1135,127),(1157,164),
    (1170,190),(1169,214),(1183,225),(1205,218),(1204,188),(1216,172),(1249,159),(1279,161),
    (1279,532),(1249,550),(1221,554),(1181,554),(1143,544),(1103,529),(1076,512),
    (1051,482),(1034,463),(1019,440),(1015,419),(1019,407),(995,398),(978,374),
    (964,338),(941,324),(910,300),(899,283),(872,281),(867,273),(879,267),(869,261),
    (884,253),(870,247),
]


def source(name):
    return Image.open(ASSETS / name).convert('RGBA')


def trace_mask(rgb, outline, radius):
    canvas = Image.new('L', SIZE)
    ImageDraw.Draw(canvas).polygon(outline, fill=255)
    rough = np.array(canvas)
    cross = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2*radius+1, 2*radius+1))
    core = cv2.erode(rough, cross)
    reach = cv2.dilate(rough, cross)
    mark = np.full(rough.shape, cv2.GC_BGD, dtype=np.uint8)
    mark[reach > 0] = cv2.GC_PR_BGD
    mark[rough > 0] = cv2.GC_PR_FGD
    mark[core > 0] = cv2.GC_FGD
    cv2.setRNGSeed(82)
    cv2.grabCut(rgb, mark, None, np.zeros((1, 65)), np.zeros((1, 65)), 4, cv2.GC_INIT_WITH_MASK)
    return np.where((mark == cv2.GC_FGD) | (mark == cv2.GC_PR_FGD), 255, 0).astype('uint8')


def isolate(im, outline, radius):
    rgb = np.array(im.convert('RGB'))
    mask = trace_mask(rgb, outline, radius)
    alpha = Image.fromarray(mask).filter(ImageFilter.GaussianBlur(.58))
    cel = im.copy()
    cel.putalpha(alpha)
    return cel, mask


def rebuild(im, *masks):
    rgb = np.array(im.convert('RGB'))
    removal = cv2.dilate(np.maximum.reduce(masks), np.ones((5, 5), np.uint8))
    # Only a thin border can be seen around repositioned art; the opaque
    # center remains covered for the whole shot.
    reduced = cv2.resize(rgb, (640, 360), interpolation=cv2.INTER_AREA)
    matte = cv2.resize(removal, (640, 360), interpolation=cv2.INTER_AREA)
    rough = cv2.inpaint(reduced, matte, 4, cv2.INPAINT_TELEA)
    rough = cv2.resize(rough, SIZE, interpolation=cv2.INTER_CUBIC)
    clean = cv2.inpaint(rgb, removal, 4, cv2.INPAINT_TELEA)
    distance = cv2.distanceTransform(removal, cv2.DIST_L2, 3)
    a = np.clip((distance - 6) / 14, 0, 1)[..., None]
    return Image.fromarray(np.round(clean * (1-a) + rough*a).astype('uint8')).convert('RGBA')


def hallway():
    # Reconstruct the view through the panes. The camera can expose art that
    # was hidden behind the walker and the mullions in the supplied reference.
    y, x = np.mgrid[:720, :1430]
    r = 237 + 12 * np.exp(-((x-805)/480)**2) - 15 * y/720
    g = 87 + 10 * np.exp(-((x-980)/430)**2) - 10 * y/720
    b = 141 + 6 * np.exp(-((x-940)/440)**2) - 11 * y/720
    grains = np.random.default_rng(75).normal(0, .85, x.shape)
    rgb = np.stack((r+grains, g+grains, b+grains), -1).astype('uint8')
    wall = Image.fromarray(rgb).convert('RGBA')
    d = ImageDraw.Draw(wall)
    ink, mid, pink, pale = '#57335d', '#9b4878', '#ed6990', '#fee6bf'
    d.polygon([(0,225),(1430,225),(1430,244),(0,244)], fill='#ad4a78')
    d.line((0,242,1430,242), fill=ink,width=3)
    d.polygon([(0,68),(1430,68),(1430,172),(0,172)], fill='#ed5c89')
    for x in (345, 620, 895, 1170, 1445):
        d.line((x,58,x-86,175), fill=mid,width=3)
    for x in (300, 683, 1066, 1449):
        d.polygon([(x,111),(x+241,111),(x+215,136),(x-26,136)], fill=ink)
        d.polygon([(x+3,116),(x+229,116),(x+211,131),(x-13,131)], fill=pale)
        d.line((x+2,139,x+215,139), fill='#c35082',width=2)
    # Bulletin board and separated doors supply lateral registration marks.
    d.rectangle((150,262,319,501),fill='#734467',outline=ink,width=4)
    d.rectangle((161,273,307,491),outline='#ad6080',width=2)
    for u,v,angle in [(171,311,-5),(228,294,3),(190,378,5),(247,362,-4)]:
        paper = Image.new('RGBA',(52,71))
        dd = ImageDraw.Draw(paper)
        dd.rectangle((4,3,48,66),fill='#f47597',outline='#644066',width=2)
        dd.ellipse((25,7,29,11),fill=ink)
        for row,w in enumerate((24,34,26,31)):
            dd.line((11,24+7*row,11+w,24+7*row),fill='#aa4976',width=2)
        wall.alpha_composite(paper.rotate(angle, Image.Resampling.BICUBIC, expand=True),(u,v))
    for x in (354, 1095):
        d.rectangle((x,243,x+146,545),fill='#ba5681',outline=ink,width=5)
        d.rectangle((x+9,254,x+137,538),fill=pink,outline=mid,width=2)
        d.rectangle((x+40,273,x+96,408),fill='#aa4e78',outline=ink,width=3)
        d.rectangle((x+93,454,x+104,480),fill=pale,outline=ink,width=2)
        d.line((x+18,263,x+18,521),fill='#f88cad',width=3)
    for x in (574, 941, 1299):
        d.line((x,244,x,540),fill='#9f4774',width=3)
        d.line((x+4,246,x+4,540),fill='#f7759c',width=2)
    d.line((0,499,1430,499),fill='#c15d89',width=4)
    return wall


def window_layers():
    base = source('16623.png')
    alpha = Image.new('L', SIZE, 255)
    d = ImageDraw.Draw(alpha)
    for left,right in [(183,488), (544,1066), (1132,1279)]:
        for top,bottom in [(60,169),(188,526)]:
            d.rectangle((left,top,right,bottom),fill=0)
    near = base.copy()
    near.putalpha(alpha)
    # Recover the leafy silhouette where it crosses the first pane.
    arr = np.array(base)
    leaf = (arr[...,0] < 140) & (arr[...,1] < 112)
    allowed = Image.new('L', SIZE)
    ImageDraw.Draw(allowed).polygon([(0,0),(290,0),(245,75),(218,81),(234,126),
                                    (185,137),(179,174),(142,187),(123,212),(0,200)], fill=255)
    allowed = np.array(allowed)
    leaf = (leaf & (allowed > 0)) | ((allowed > 0) & (np.array(alpha) > 0) & (arr[...,1] < 120))
    leaf_layer = base.copy()
    leaf_layer.putalpha(Image.fromarray(leaf.astype('uint8')*255).filter(ImageFilter.GaussianBlur(.43)))
    glass = Image.new('RGBA', SIZE)
    shine = ImageDraw.Draw(glass)
    for x in (25, 440, 865, 1280):
        shine.polygon([(x-9,530),(x+34,530),(x+477,73),(x+451,73)], fill=(255,217,196,47))
        shine.polygon([(x+49,530),(x+58,530),(x+501,73),(x+495,73)], fill=(255,220,190,24))
    return hallway(), near, leaf_layer, glass


def walk_cels():
    atlas = Image.open(ASSETS / 'miku-walk-atlas.png').convert('RGBA')
    # Eye alignment measured on the 2172 × 724 source atlas.
    anchors = [(538,197),(536,196),(538,193)]
    result = []
    for i,(x,y) in enumerate(anchors):
        cel = atlas.crop((724*i,0,724*(i+1),724))
        result.append((cel.resize((492,492),Image.Resampling.LANCZOS), x*492/724,y*492/724))
    return result
