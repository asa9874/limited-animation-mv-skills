"""A pose contact drives a physical stage cue and selective bloom."""

from math import exp, pi, sin

from interiors import smooth
from rig import (Cel, aim, box, camera, disc, gradient, lamp, optical_finish, panel, solid,
                 sphere, surface, volume)


def landing_cue(scene, imgs):
    cam = camera(scene, (.41, -12.65, 4.57), (.12, 1.9, 2.29), 42)
    panel("Dim theatrical background", 0, 12, -3, 36, 21,
          gradient("Theater shadow colors", [(0, "#4a395a"), (.52, "#332a47"), (1, "#25263c")]))
    floor = surface("Painted plum stage", "#635370", .62, .115)
    floor.node_tree.nodes.get("Principled BSDF").inputs["Roughness"].default_value = .57
    box("Stage floor", (0, 1.95, -.27), (27, 19, .52), floor, .06)
    painted_rim = surface("Round stage ornament", "#917083", .51, .06)
    for j in range(15):
        box("Foot boards", ((j - 7) * .81, -1.1, -.018), (.018, 12.31, .018), painted_rim)
    disc("Apricot lacquer stage detail", .1, .35, -.007, 2.97, painted_rim, 70, floor=True)
    disc("Stage inset veneer", .1, .35, .000, 2.84, floor, 70, floor=True)

    drape = [surface("Velvet folds " + str(i), color, .41, .15)
             for i, color in enumerate(("#544262", "#715675", "#624869", "#483956"))]
    for side in (-1, 1):
        for i in range(9):
            x = side * (3.55 + i * .29)
            sphere("Scalloped curtain fold", (x, 4.0 + .09 * (i % 3), 3.96),
                   (.279 - i * .005, .20, 4.7 - i * .03), drape[i % len(drape)], 2)
    arch = surface("Stage brass", "#a27d7f", .53, .12)
    lamp_mat = surface("Warm practical", "#f8b88d", 1.66, emission=2.4)
    for side in (-1, 1):
        for i in range(4):
            x = side * (2.33 + i * .43)
            y = 4.39 - i * .58
            z = .31 + i * .05
            box("Stage lantern base", (x, y, z / 2), (.255, .27, z), arch, .03)
            sphere("Opal stage lamp", (x, y, z + .15), (.14, .144, .189), lamp_mat, 3)
        box("Arch support", (side * 2.47, 4.03, 2.71), (.075, .10, 5.43), arch)
    box("Arch top", (0, 4.03, 5.44), (5.0, .10, .075), arch)
    moon = solid("Painted disk behind the performer", "#745471")
    disc("Rear scenic disk", 0, 5.56, 3.00, 1.50, moon)
    actor = Cel(imgs, 3.83, .15, -.14, "#ffc599", (-.013, .016))
    fill = lamp("Blue violet soft fill", "AREA", (-2.8, -5.3, 5.3), (0, 0, 1.75), 435, "#d4cbeb", 6.5)
    gel = lamp("Cued amber stage key", "SPOT", (-2.29, 1.45, 6.6), (.24, -.06, 0), 2310,
               "#ffcd9f", .40, .72)
    side = lamp("Cued face bounce", "AREA", (1.9, -.98, 2.9), (.15, -.06, 1.10), 100,
                "#ffd3ac", 3.1)
    dust = volume("Thin stage air", (0, 1.32, 3.1), (10, 6.4, 6.8), "#dac6d9", .021, .32)
    glow = optical_finish(scene, .95, .16, .094, isolated=True)

    def cue(t, final):
        aim(cam, (.40 + .22 * smooth(t / 3.6), -12.65 + .16 * smooth(t / 3.6), 4.57), (.12, 1.9, 2.29))
        land = 2.00
        jump = 1.22 <= t < land
        lift = .68 * sin(pi * (t - 1.22) / (land - 1.22)) if jump else 0
        age = max(0, t - land)
        compression = .094 * exp(-7.6 * age) * (1 - 9 * age) if t >= land else .055 * smooth((t - .7) / .49) if not jump else 0
        actor.pose(3 if jump else 2 if t < land else 4, lift, 1 + compression * .55, 1 - compression)
        light = .18 + .82 * smooth((t - 1.95) / .72)
        actor.finish((.05 + light * .17) if final else 0, (.07 + light * .27) if final else 0)
        fill.data.energy = 430 if final else 520
        gel.data.energy = 2450 * light if final else 0
        side.data.energy = 118 * light if final else 0
        dust.hide_render = not final
        glow.default_value = float(final)

    return cue
