"""Layered painted scenery, tree-canopy shadows, and low sunlight."""

from math import cos, pi, sin
from random import Random

from interiors import smooth
from rig import (Cel, aim, box, branch, camera, disc, gradient, lamp, mesh, optical_finish,
                 panel, solid, sphere, surface, volume)


def ridge(name, depth, extent, base, peaks, mat):
    coords = []
    for i in range(79):
        x = -extent + 2 * extent * i / 78
        z = base + sum(amp * sin(x * freq + phase) for amp, freq, phase in peaks)
        coords.extend(((x, depth, -1.5), (x, depth, z)))
    quads = [(i, i + 2, i + 3, i + 1) for i in range(0, len(coords) - 2, 2)]
    return mesh(name, coords, quads, mat)


def stair_wall(x0, y, mat):
    box("Weathered low retaining wall", (x0, y, .59), (6.6, .42, 1.20), mat, .04)
    for i in range(11):
        box("Cut stone coping", (x0 - 3 + .60 * i, y, 1.24), (.58, .53, .16), mat, .035)


def leaf_canopy(name, anchors, palette, seed, count):
    rng = Random(seed)
    trees = [([], []) for _ in palette]
    for i in range(count):
        cx, cy, cz, spacing = anchors[i % len(anchors)]
        lx, ly, lz = (rng.uniform(-1, 1) * spacing for _ in range(3))
        x, y, z = cx + lx, cy + ly, cz + lz * .55
        span = rng.uniform(.12, .31) * (1 + spacing * .28)
        angle = rng.uniform(0, pi * 2)
        dx, dy = cos(angle) * span, sin(angle) * span
        hx, hy = -dy * .44, dx * .44
        d = rng.randrange(len(palette))
        vertices, faces = trees[d]
        j = len(vertices)
        vertices.extend(((x - dx, y - dy, z - .039), (x + hx, y + hy, z + .04),
                         (x + dx, y + dy, z + .066), (x - hx, y - hy, z - .018)))
        faces.append((j, j + 1, j + 2, j + 3))
    return [mesh(name + " " + str(i), v, f, mat) for i, ((v, f), mat) in enumerate(zip(trees, palette))]


def dappled_courtyard(scene, imgs):
    cam = camera(scene, (.26, -11.45, 4.12), (.07, 1.2, 2.05), 40)
    panel("Early summer sky", 0, 34, -7, 59, 34,
          gradient("Pastel blue sky", [(0, "#d8eacb"), (.39, "#b0d1ca"), (1, "#7aa9be")]))
    for i, (depth, color) in enumerate(((23, "#99b2aa"), (18, "#829f93"), (12, "#718a7c"))):
        ridge("Painted garden ridge", depth, 30, .9 + i * .05,
              [(.63, .43, i * 1.34), (.21, .97, i)], solid(color, color))
    stone = surface("Warm granite edges", "#8a927e", .60, .20)
    paving = surface("Garden path neutral", "#a9a492", .34, .18)
    greens = [surface("Canopy pigment " + str(i), color, .54, .11)
              for i, color in enumerate(("#61775b", "#76855e", "#99a474", "#4a685b", "#6f8e71", "#8b996b"))]
    garden = surface("Garden soil", "#6c7b65", .48, .18)
    box("Garden floor", (0, 1.5, -.2), (33, 23, .38), garden)
    box("Path foundation", (0, .6, -.050), (8.66, 13, .09), paving)
    box("Lawn boundary left", (-4.35, .55, .02), (.11, 13, .13), stone)
    box("Lawn boundary right", (4.35, .55, .02), (.11, 13, .13), stone)
    for i in range(16):
        y = i * .85 - 5.4
        box("Walkway seam", (0, y, -.004), (8.6, .024, .012), stone)
        for k in (-1, 1):
            box("Stone joints", (k * (1.5 + (i % 2) * .39), y + .42, -.003), (.018, .85, .013), stone)
    stair_wall(4.9, 5.4, stone)
    stair_wall(-5.6, 6.7, stone)
    bark = surface("Mulberry branch", "#5f6752", .42, .20)
    branch("Split tree trunk", (-4.12, .15, -.05), (-3.65, .87, 4.46), .36, .115, bark, 11)
    branch("Inner split", (-3.93, .45, 2.41), (-1.25, .51, 5.78), .19, .046, bark)
    branch("Top canopy reach", (-3.66, .84, 4.44), (2.80, .68, 6.35), .12, .037, bark)
    branch("Lower canopy reach", (-3.86, .51, 2.9), (-5.92, -1.03, 4.88), .16, .047, bark)
    branch("Back tree", (4.7, 5.7, 0), (4.13, 6.4, 4.78), .23, .07, bark)
    anchors = [(-4.8, -.8, 5.20, 1.6), (-2.8, .8, 5.55, 1.4), (-1.0, .52, 6.1, 1.6),
               (.55, .92, 6.18, 1.4), (2.5, .66, 6.40, 1.6)]
    foreground = leaf_canopy("Moving canopy leaf clusters", anchors, greens, 381, 455)
    leaf_canopy("Far leaves", [(3.65, 6.03, 4.6, 1.40), (5.35, 6.4, 5.31, 1.53)], greens, 19, 235)
    rng = Random(24)
    for i in range(34):
        x = (4.6 + rng.random() * 4) * (-1 if i % 2 else 1)
        y = rng.uniform(-1.5, 9)
        z = rng.uniform(.06, .34)
        sphere("Garden border foliage", (x, y, z), (.16 + rng.random() * .44, .20, .13 + z),
               greens[i % len(greens)], 1)
    actor = Cel(imgs, 3.75, .19, 0, "#fff0ad", (.009, .014), patterned=True)
    lamp("Pale blue open sky", "AREA", (-.7, -5.5, 8.0), (0, 0, 1.7), 445, "#d1ebf3", 8.3)
    sun = lamp("Direct sun through leaves", "SUN", (-3.2, -.9, 7.0), (0, 1.1, 0), 1.7, "#ffe7b3", .019)
    sun.data.use_shadow_jitter = True
    glowing = optical_finish(scene, 1.24, .075, .065)

    def cue(t, final):
        drift = sin(t * 1.25)
        actor.pose(0 if t < 1.10 else 2 if t < 2.65 else 4)
        actor.finish(.25 if final else 0, .11 if final else 0)
        actor.pattern_shift.inputs[1].default_value = (.17 * drift, -.043 * t, 0)
        for part in foreground:
            part.location.x = drift * .14
            part.location.y = sin(t * .76) * .10
            part.rotation_euler.z = .012 * drift
        sun.data.energy = 1.6 if final else 0.32
        glowing.default_value = float(final)
        aim(cam, (.28 + .38 * smooth(t / 3.6), -11.54, 4.12), (.07, 1.2, 2.05))

    return cue


def backlit_hill(scene, imgs):
    cam = camera(scene, (.58, -11.3, 3.88), (.30, 1.2, 2.25), 43)
    sky = gradient(" apricot violet sky", [(0, "#e8af9f"), (.30, "#f3c7a0"), (.58, "#c598a8"), (1, "#7c799d")])
    panel("Sunset sky", 0, 38, -6, 69, 32, sky)
    sun_mat = surface("Late sun emitter", "#ffd8a1", 1.33, emission=3.6)
    disc("Late sun disc", -4.4, 27, 5.02, 1.37, sun_mat, 72)
    for i, (depth, color) in enumerate(((24, "#aa8ca2"), (19, "#93809b"), (13, "#79738f"), (8, "#665d80"))):
        ridge("Painted sunset hillside", depth, 31, 1.07 - i * .23,
              [(.58, .35 + i * .056, i * .56), (.28, .7 + i * .11, .43 * i), (.072, 1.9, i)], solid(color, color))
    floor = surface("Mauve grass", "#716887", .39, .19)
    box("Promontory", (0, 1.2, -.25), (23, 11.9, .48), floor)
    # Cut grass silhouettes follow the ridge rather than fill the picture.
    rng = Random(604)
    for side in (-1, 1):
        vertices, faces = [], []
        for i in range(88):
            x = side * rng.uniform(2.2, 7.35)
            y = rng.uniform(-1.9, 5.8)
            h = rng.uniform(.13, .68)
            j = len(vertices)
            vertices.extend(((x - .047, y, 0), (x + .051, y, 0), (x + .13 + sin(i) * .27, y + .09, h)))
            faces.append((j, j + 1, j + 2))
        mesh("Wind drawn across grass", vertices, faces, solid("Indigo grass silhouette", "#645878"))
    actor = Cel(imgs, 3.72, .18, 0, "#ffd69b", (-.018, .011))
    lamp("Open sky fill", "AREA", (3.7, -4.5, 5.6), (0, 0, 1.0), 440, "#dfd6f2", 6)
    key = lamp("Low warm sun", "SUN", (-4.5, 6.75, 2.89), (0, 0, .74), 1.09, "#ffd8a0", .065)
    veil = volume("Warm low haze", (-2.3, 6.35, 1.48), (16, 13.8, 3.1), "#e8b8aa", .011, .39)
    glow = optical_finish(scene, .82, .44, .145, isolated=True)

    def cue(t, final):
        p = smooth(t / 3.6)
        aim(cam, (.58 - p * .37, -11.3 + p * .18, 3.88), (.30, 1.2, 2.25))
        actor.pose(2 if t < 1.85 else 0)
        actor.finish(.075 if final else 0, .37 if final else 0)
        key.data.energy = 1.09 if final else 0
        veil.hide_render = not final
        glow.default_value = float(final)

    return cue


def mist_parallax(scene, imgs):
    cam = camera(scene, (-1.94, -12.7, 3.91), (-.18, 2.4, 2.02), 36)
    panel("Misty scene sky", 0, 37, -6, 62, 34,
          gradient("A gray-lilac morning", [(0, "#bcd5cc"), (.46, "#a2bfd2"), (1, "#7b91b2")]))
    for i, (y, color) in enumerate(((23, "#637b8b"), (17, "#507d86"), (11, "#426876"), (7.5, "#435e73"))):
        ridge("Depth-separated coast silhouette", y, 32, 2 - i * .30,
              [(.65, .42 + i * .04, i), (.35, .87 + i * .033, i * 2.1), (.1, 2.17, i)], solid(color, color))
    water = surface("Water slate", "#527788", .56, .10)
    water.node_tree.nodes.get("Principled BSDF").inputs["Roughness"].default_value = .29
    box("Quiet inlet", (0, 6, -.24), (35, 28, .32), water)
    wood = surface("Footbridge slate wood", "#647b83", .38, .16)
    pale = surface("Footbridge edges", "#8b9d9c", .40, .095)
    box("Boardwalk", (0, -.42, -.05), (11, 2.75, .13), wood, .015)
    for i in range(18):
        box("Deck board join", (-5.45 + i * .64, -.42, .017), (.016, 2.74, .018), pale)
    box("Front rail sill", (0, -1.68, -.07), (11, .18, .25), pale, .02)
    reeds = solid("Near reed bed", "#384c62")
    seed = Random(808)
    for side in (-1, 1):
        verts, faces = [], []
        for i in range(73):
            x = side * seed.uniform(2.8, 6.9)
            y = seed.uniform(-2.1, -1.5)
            h = seed.uniform(.25, 1.98)
            j = len(verts)
            verts.extend(((x - .022, y, -.05), (x + .024, y, -.05), (x + side * h * .19, y + .17, h)))
            faces.append((j, j + 1, j + 2))
        mesh("Foreground reed silhouettes", verts, faces, reeds)
    water_line = solid("Water paint strokes", "#7c9ca6")
    for i in range(32):
        x = seed.uniform(-12, 12)
        y = seed.uniform(2.1, 8.1)
        width = seed.uniform(.13, 1.3)
        mesh("Water line", [(x - width, y, -.074), (x + width, y, -.074), (x + width * .6, y + .07, -.074)], [(0, 1, 2)], water_line)
    actor = Cel(imgs, 3.64, .10, -.15, "#d3eee4", (.012, .003))
    lamp("Overcast soft sky", "AREA", (-3.1, -5.6, 7.1), (0, 1, 0), 455, "#d5e8ef", 7)
    key = lamp("Pale light above the water", "SUN", (3.6, 6.2, 7), (0, 2, 0), 1.34, "#d5f0e7", .11)
    bank = volume("Marine mist", (0, 12.0, 3.11), (43, 24.5, 7.3), "#bed4dd", .061, .12, floor_falloff=True)
    glow = optical_finish(scene, 1.1, .08, .08, atmosphere=("#b0c7d4", .48, 13.0, 26.0))

    def cue(t, final):
        p = smooth(t / 3.6)
        aim(cam, (-1.95 + p * 3.35, -12.7 + .61 * p, 3.91), (-.18 + p * .56, 2.4, 2.02))
        actor.pose(0 if t < 1.42 else 1 if t < 2.76 else 4)
        actor.finish(.075 if final else 0, .15 if final else 0)
        key.data.energy = 1.34 if final else 0
        bank.hide_render = not final
        glow.default_value = float(final)

    return cue
