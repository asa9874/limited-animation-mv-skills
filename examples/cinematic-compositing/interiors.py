"""Window sunlight and a rainy evening with optical depth."""

from math import sin
from random import Random

from rig import (Cel, aim, box, branch, camera, disc, gradient, lamp, optical_finish, panel,
                 solid, sphere, surface, volume)


def smooth(t):
    t = max(0, min(1, t))
    return t * t * (3 - 2 * t)


def window_shafts(scene, imgs):
    cam = camera(scene, (0.72, -11.6, 4.15), (-0.14, 1.55, 2.40), 38)
    pale = surface("Warm limewash", "#a18376", .36, .13)
    wood = surface("Cedar window mullions", "#6f514a", .32, .16)
    floor = [
        surface("Amber wood " + str(i), color, .34, .13)
        for i, color in enumerate(("#896f69", "#927569", "#896d67", "#9a7b70", "#8d7469"))
    ]
    sky = gradient("Beyond the window", [(0, "#a9b9a5"), (.42, "#e5d5ae"), (1, "#f6d9ad")])
    panel("Exterior sky", 0, 11, -3, 27, 15, sky)
    far = solid("Distant cypress", "#9caa99")
    for i in range(11):
        x = -13 + i * 2.25
        sphere("Canopy beyond the glass", (x, 9.8 + (i % 2) * .2, 1.42 + (i % 3) * .52),
               (1.78, .35, 2.0 + (i % 3) * .34), far, 2)
    # Large window on the back wall. The solid wall and sash gate the
    # illuminant in both the floor shadow and participating medium.
    box("Below the sill", (0, 4.7, -.15), (25, .24, 1.36), pale)
    box("Wall left", (-7.6, 4.7, 3.89), (8.5, .23, 6.82), pale)
    box("Wall right", (5.95, 4.7, 3.89), (9.85, .23, 6.82), pale)
    # Window aperture spans x -3.35 to 1.02 and z .53 to 4.75.
    box("Upper wall", (-1.16, 4.7, 6.02), (4.37, .25, 2.54), pale)
    box("Ceiling ledger", (0, 4.53, 5.16), (25, .32, .20), wood, .023)
    for x in (-3.35, -2.23, -1.10, .02, 1.02):
        box("Vertical sash", (x, 4.62, 2.65), (.105, .20, 4.28), wood, .014)
    for z in (.53, 1.92, 3.35, 4.75):
        box("Window rail", (-1.16, 4.62, z), (4.50, .28, .082), wood, .013)
    box("Cedar sill", (-1.16, 4.42, .54), (4.56, .53, .14), wood, .022)
    box("High right trim", (3.55, 4.48, 3.86), (5.05, .15, .12), wood)
    box("Right foot trim", (3.55, 4.47, .32), (5.05, .16, .15), wood)
    for x in (1.65, 3.58, 5.51):
        box("Wainscot divisions", (x, 4.48, .88), (.077, .11, 1.04), wood)
    box("Wainscot rail", (3.52, 4.40, 1.43), (5.10, .19, .12), wood, .013)
    for i in range(35):
        box("Laid floorboard", ((i - 17) * .58, -.4, -.16), (.57, 11.8, .30), floor[(i * 11) % len(floor)])
    # Deep molding, stool and pot break the straight architectural edges.
    box("Near cedar casing", (-4.57, 1.68, 2.72), (.28, .50, 5.44), wood, .035)
    box("Near casing lower molding", (-4.51, 1.68, .21), (.45, .66, .41), wood, .035)
    ceramic = surface("Ochre flowerpot", "#925d55", .42, .12)
    earth = surface("Wet clay", "#534d49", .32)
    green = surface("Potted olive", "#65775b", .48, .11)
    box("Plant bench", (3.26, 3.75, .95), (1.75, .82, .20), wood, .06)
    for x in (2.55, 3.94):
        box("Plant bench leg", (x, 3.75, .45), (.13, .45, .9), wood)
    sphere("Ceramic vessel", (3.37, 3.75, 1.34), (.38, .32, .40), ceramic, 3)
    sphere("Top of the pot", (3.37, 3.75, 1.58), (.32, .27, .066), earth, 2)
    for i in range(11):
        xx = 3.35 + sin(i * 5.3) * (.35 + i * .024)
        zz = 1.84 + (i % 6) * .115
        branch("Olive stem", (3.37, 3.76, 1.55), (xx, 3.74, zz), .019, .009, green, 5)
        leaf = sphere("Olive leaf", (xx, 3.74, zz), (.21, .076, .052), green, 1)
        leaf.rotation_euler[1] = sin(i * 1.3) * .88

    actor = Cel(imgs, 3.82, 1.01, .35, "#ffc795", (-.012, .005))
    diffuse = lamp("Open room fill", "AREA", (0, -4.8, 6.2), (0, 3.5, 1.7), 420, "#eddfdc", 5)
    key = lamp("Afternoon through the window", "SPOT", (-4.58, 7.25, 6.12), (.65, -1.9, .13),
               9100, "#ffe2b6", .22, 1.02)
    hazy = volume("Bounded warm dust", (-.35, 1.40, 3.05), (10.8, 6.7, 6.22), "#eddcc7", .061, .34)
    glow = optical_finish(scene, 1.05, .18, .093)

    def cue(t, final):
        p = smooth(t / 3.6)
        aim(cam, (.78 + p * .43, -11.6 + .28 * p, 4.15), (-.14, 1.55, 2.39))
        actor.pose(2 if t < 1.66 else 1)
        actor.finish(.10 if final else 0, .23 if final else 0)
        diffuse.data.energy = 400 if final else 525
        key.data.energy = (8500 + 1150 * p) if final else 0
        hazy.hide_render = not final
        glow.default_value = float(final)

    return cue


def rainy_bokeh(scene, imgs):
    cam = camera(scene, (0.23, -10.9, 3.12), (0.02, 1.2, 2.16), 42)
    ground = surface("Blue wet paving", "#3e465e", .41, .10)
    ground.node_tree.nodes.get("Principled BSDF").inputs["Roughness"].default_value = .32
    panel("Night air", 0, 17, -5, 40, 24,
          gradient("Night behind rain", [(0, "#50627d"), (.35, "#343851"), (1, "#20283f")]))
    box("Paving", (0, 2.3, -.16), (27, 23, .31), ground, .035)
    line_mat = surface("Quiet paving seam", "#35405a", .62)
    for i in range(13):
        box("Paving joint", ((i - 6) * 1.22, 1.5, .008), (.018, 18, .014), line_mat)
    for i in range(11):
        box("Paving cross joint", (0, -.984 + i * 1.67, .009), (18, .014, .013), line_mat)
    frames = [
        surface("Rainy facade " + str(i), color, .52, .04)
        for i, color in enumerate(("#33394f", "#57516b", "#3d4b62", "#494867"))
    ]
    for j in range(12):
        x = -13 + j * 2.52
        height = 3.0 + (j * 7 % 8) * .49
        y = 8.8 + (j % 4) * .96
        box("Stepped arcade front", (x, y, height / 2), (2.52, .42, height), frames[j % len(frames)], .06)
        box("Shop canopy", (x, y - .49, 2.2), (2.46, 1.0, .12), frames[(j + 1) % len(frames)], .04)
    hues = ("#f7b48c", "#eb85a4", "#8fdbd5", "#f7d0aa", "#b3a4db")
    glints = [
        surface("Lantern bloom source " + str(i), color, 1.75, emission=2.8)
        for i, color in enumerate(hues)
    ]
    rng = Random(965)
    for i in range(53):
        x = rng.uniform(-14, 14)
        y = rng.uniform(6.5, 8.4)
        z = rng.uniform(1.08, 5.49)
        radius = rng.uniform(.045, .15)
        lamp_obj = sphere("Bright distant lantern", (x, y, z), (radius * 1.35, radius * .5, radius),
                          glints[i % len(glints)], 2)
        lamp_obj.rotation_euler[1] = i * .13
    trim = surface("Awning foreground", "#3b344a", .41, .10)
    drop = solid("Rain catching signs", "#b2bad2")
    rain = []
    for i in range(22):
        x = rng.uniform(-6.3, 6.3)
        y = rng.uniform(-2.8, 8)
        z = rng.uniform(.7, 8)
        obj = branch("Sparse slanting rain", (x, y, z), (x - .063, y, z + .25 + i % 5 * .02), .009, .004, drop, 5)
        rain.append((obj, obj.location.z, .49 + (i % 7) * .063))
    box("Left awning post", (-4.4, -1.3, 3.18), (.35, .37, 6.36), trim, .023)
    box("Near awning edge", (0, -1.2, 5.49), (10.2, .27, .24), trim)
    actor = Cel(imgs, 3.70, .26, -.25, "#eeb4c6", (.018, -.010))
    lamp("Cool evening fill", "AREA", (-1.8, -4, 6.9), (0, 2, 0), 430, "#b7cedc", 5)
    key = lamp("Shopfront reflecting onto ground", "AREA", (3.0, 1.7, 3.8), (0, -.6, .10), 330, "#f2b5bc", 3.3)
    glow = optical_finish(scene, .72, .32, .11, isolated=True)
    focus_at = (cam.location - actor.obj.location).length
    cam.data.dof.aperture_fstop = .20
    cam.data.dof.aperture_blades = 7
    cam.data.dof.focus_distance = focus_at - .3

    def cue(t, final):
        aim(cam, (.24 + .17 * smooth(t / 3.6), -10.90, 3.10), (.02, 1.22, 2.16))
        actor.pose(0 if t < 1.55 else 2)
        actor.finish(.11 if final else 0, .22 if final else 0)
        key.data.energy = 350 if final else 0
        glow.default_value = float(final)
        cam.data.dof.use_dof = final
        cam.data.dof.focus_distance = 10.65 + .31 * smooth(t / 3.6)
        for obj, z, speed in rain:
            obj.location.z = .45 + (z - t * speed) % 7.1

    return cue
