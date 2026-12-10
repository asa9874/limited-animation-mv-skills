"""Shared Blender scene construction and art-preserving cel lighting."""

from math import cos, pi, sin
from pathlib import Path

import bpy
from mathutils import Vector


def rgb(hex_color):
    color = hex_color.lstrip("#")
    srgb = (int(color[i:i + 2], 16) / 255 for i in (0, 2, 4))
    return tuple(v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4 for v in srgb)


def rgba(color):
    return (*rgb(color), 1)


def reset(engine, width, height, samples, threads):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.engine = "BLENDER_EEVEE_NEXT" if engine == "eevee" else "CYCLES"
    scene.render.resolution_x = width
    scene.render.resolution_y = height
    scene.render.resolution_percentage = 100
    scene.render.fps = 20
    scene.render.threads_mode = "FIXED"
    scene.render.threads = threads
    scene.render.compositor_device = "CPU"
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGB"
    scene.render.image_settings.color_depth = "8"
    scene.render.film_transparent = False
    scene.view_settings.view_transform = "Standard"
    scene.render.dither_intensity = 0.45
    scene.eevee.taa_render_samples = samples
    scene.eevee.volumetric_samples = 48
    scene.eevee.volumetric_tile_size = "4"
    scene.eevee.use_volumetric_shadows = True
    scene.cycles.device = "CPU"
    scene.cycles.samples = samples
    scene.cycles.use_denoising = True
    scene.cycles.volume_bounces = 0
    scene.cycles.max_bounces = 5
    scene.world = bpy.data.worlds.new("Sky ambience")
    scene.world.use_nodes = True
    world = scene.world.node_tree.nodes.get("Background")
    world.inputs["Color"].default_value = rgba("#8d9cac")
    world.inputs["Strength"].default_value = 0.32
    layer = bpy.context.view_layer
    layer.use_pass_z = True
    layer.use_pass_mist = True
    layer.use_pass_normal = True
    layer.use_pass_cryptomatte_object = True
    aov = layer.aovs.add()
    aov.name = "OpticalSources"
    aov.type = "COLOR"
    return scene


def surface(name, color, lift=0.36, texture=0.0, emission=None):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    mat.diffuse_color = rgba(color)
    tree = mat.node_tree
    bsdf = tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = rgba(color)
    bsdf.inputs["Roughness"].default_value = 0.81
    bsdf.inputs["Specular IOR Level"].default_value = 0.12
    bsdf.inputs["Emission Color"].default_value = rgba(color)
    bsdf.inputs["Emission Strength"].default_value = lift
    if texture:
        noise = tree.nodes.new("ShaderNodeTexNoise")
        noise.inputs["Scale"].default_value = 4.8
        noise.inputs["Detail"].default_value = 2.2
        coord = tree.nodes.new("ShaderNodeTexCoord")
        tree.links.new(coord.outputs["Object"], noise.inputs["Vector"])
        ramp = tree.nodes.new("ShaderNodeValToRGB")
        shade = rgb(color)
        ramp.color_ramp.elements[0].position = 0.15
        ramp.color_ramp.elements[0].color = (*(c * (1 - texture) for c in shade), 1)
        ramp.color_ramp.elements[1].position = 0.84
        ramp.color_ramp.elements[1].color = (*(c * (1 + texture) for c in shade), 1)
        tree.links.new(noise.outputs["Fac"], ramp.inputs[0])
        tree.links.new(ramp.outputs[0], bsdf.inputs["Base Color"])
        tree.links.new(ramp.outputs[0], bsdf.inputs["Emission Color"])
    if emission:
        select = tree.nodes.new("ShaderNodeOutputAOV")
        select.aov_name = "OpticalSources"
        select.inputs["Color"].default_value = (*[c * emission for c in rgb(color)], 1)
    return mat


def solid(name, color, strength=1.0):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    tree = mat.node_tree
    emit = tree.nodes.new("ShaderNodeEmission")
    emit.inputs["Color"].default_value = rgba(color)
    emit.inputs["Strength"].default_value = strength
    tree.links.new(emit.outputs[0], tree.nodes.get("Material Output").inputs["Surface"])
    return mat


def gradient(name, colors):
    mat = solid(name, colors[0][1])
    tree = mat.node_tree
    coordinate = tree.nodes.new("ShaderNodeTexCoord")
    split = tree.nodes.new("ShaderNodeSeparateXYZ")
    tree.links.new(coordinate.outputs["UV"], split.inputs[0])
    ramp = tree.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.interpolation = "EASE"
    for i, (position, color) in enumerate(colors):
        el = ramp.color_ramp.elements[i] if i < 2 else ramp.color_ramp.elements.new(position)
        el.position = position
        el.color = rgba(color)
    tree.links.new(split.outputs["Y"], ramp.inputs[0])
    tree.links.new(ramp.outputs[0], tree.nodes.get("Emission").inputs["Color"])
    return mat


def mesh(name, vertices, faces, mat, uv=None):
    data = bpy.data.meshes.new(name)
    data.from_pydata(vertices, [], faces)
    data.update()
    if uv:
        layer = data.uv_layers.new()
        for loop in data.loops:
            layer.data[loop.index].uv = uv[loop.vertex_index]
    obj = bpy.data.objects.new(name, data)
    bpy.context.collection.objects.link(obj)
    if mat:
        data.materials.append(mat)
    return obj


def panel(name, x, y, bottom, w, h, mat):
    obj = mesh(name, [(-w / 2, 0, 0), (w / 2, 0, 0), (w / 2, 0, h), (-w / 2, 0, h)], [(0, 1, 2, 3)], mat,
               [(0, 0), (1, 0), (1, 1), (0, 1)])
    obj.location = (x, y, bottom)
    return obj


def box(name, xyz, dims, mat, bevel=0):
    x, y, z = (d / 2 for d in dims)
    vertices = [(-x, -y, -z), (x, -y, -z), (x, y, -z), (-x, y, -z),
                (-x, -y, z), (x, -y, z), (x, y, z), (-x, y, z)]
    obj = mesh(name, vertices, [(3, 2, 1, 0), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 6, 7)], mat)
    obj.location = xyz
    if bevel:
        mod = obj.modifiers.new("Soft construction edges", "BEVEL")
        mod.width = bevel
        mod.segments = 2
    return obj


def sphere(name, location, scale, mat, detail=1):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=detail, radius=1, location=location)
    obj = bpy.context.object
    obj.name = name
    obj.scale = scale
    obj.data.materials.append(mat)
    return obj


def branch(name, a, b, radius_a, radius_b, mat, sides=8):
    v = Vector(b) - Vector(a)
    bpy.ops.mesh.primitive_cone_add(vertices=sides, radius1=radius_a, radius2=radius_b,
                                    depth=v.length, location=(Vector(a) + Vector(b)) * 0.5)
    obj = bpy.context.object
    obj.name = name
    obj.rotation_euler = v.to_track_quat("Z", "Y").to_euler()
    obj.data.materials.append(mat)
    return obj


def camera(scene, location, target, lens=44):
    data = bpy.data.cameras.new("Photography")
    data.lens = lens
    obj = bpy.data.objects.new("Photography", data)
    bpy.context.collection.objects.link(obj)
    scene.camera = obj
    aim(obj, location, target)
    return obj


def aim(obj, at, target):
    obj.location = at
    obj.rotation_euler = (Vector(target) - Vector(at)).to_track_quat("-Z", "Y").to_euler()


def lamp(name, kind, location, target, power, color, size=1.0, angle=0.75):
    data = bpy.data.lights.new(name, kind)
    data.energy = power
    data.color = rgb(color)
    if kind == "SUN":
        data.angle = size
    elif kind == "AREA":
        data.shape = "DISK"
        data.size = size
    else:
        data.shadow_soft_size = size
    if kind == "SPOT":
        data.spot_size = angle
        data.spot_blend = 0.18
    obj = bpy.data.objects.new(name, data)
    bpy.context.collection.objects.link(obj)
    aim(obj, location, target)
    return obj


def volume(name, center, dims, color, density, anisotropy=0.18, floor_falloff=False):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    tree = mat.node_tree
    tree.nodes.remove(tree.nodes.get("Principled BSDF"))
    scatter = tree.nodes.new("ShaderNodeVolumeScatter")
    scatter.inputs["Color"].default_value = rgba(color)
    scatter.inputs["Density"].default_value = density
    scatter.inputs["Anisotropy"].default_value = anisotropy
    if floor_falloff:
        bounds = tree.nodes.new("ShaderNodeTexCoord")
        split = tree.nodes.new("ShaderNodeSeparateXYZ")
        descend = tree.nodes.new("ShaderNodeMapRange")
        descend.interpolation_type = "SMOOTHERSTEP"
        descend.inputs["From Min"].default_value = .04
        descend.inputs["From Max"].default_value = .54
        descend.inputs["To Min"].default_value = density
        descend.inputs["To Max"].default_value = 0
        tree.links.new(bounds.outputs["Generated"], split.inputs[0])
        tree.links.new(split.outputs["Z"], descend.inputs[0])
        tree.links.new(descend.outputs[0], scatter.inputs["Density"])
    tree.links.new(scatter.outputs["Volume"], tree.nodes.get("Material Output").inputs["Volume"])
    return box(name, center, dims, mat)


def cel_light_group():
    group = bpy.data.node_groups.new("Cel light | preserve ink and alpha", "ShaderNodeTree")
    for name, kind in [("Cel", "NodeSocketColor"), ("Alpha", "NodeSocketFloat"),
                       ("Shifted alpha", "NodeSocketFloat"), ("Key color", "NodeSocketColor"),
                       ("Key mask", "NodeSocketFloat"), ("Key gain", "NodeSocketFloat"), ("Rim gain", "NodeSocketFloat")]:
        group.interface.new_socket(name=name, in_out="INPUT", socket_type=kind)
    group.interface.new_socket(name="Color", in_out="OUTPUT", socket_type="NodeSocketColor")
    n, link = group.nodes.new, group.links.new
    inputs, outputs = n("NodeGroupInput"), n("NodeGroupOutput")
    luma = n("ShaderNodeRGBToBW")
    link(inputs.outputs["Cel"], luma.inputs[0])
    protect = n("ShaderNodeMapRange")
    protect.inputs["From Min"].default_value = 0.025
    protect.inputs["From Max"].default_value = 0.26
    protect.interpolation_type = "SMOOTHERSTEP"
    link(luma.outputs[0], protect.inputs[0])

    def operation(op, left, right):
        node = n("ShaderNodeMath")
        node.operation = op
        for source, port in zip((left, right), node.inputs):
            if isinstance(source, (int, float)):
                port.default_value = source
            else:
                link(source, port)
        return node.outputs[0]

    key = operation("MULTIPLY", protect.outputs[0], inputs.outputs["Key mask"])
    key = operation("MULTIPLY", key, inputs.outputs["Key gain"])
    rim = operation("SUBTRACT", inputs.outputs["Alpha"], inputs.outputs["Shifted alpha"])
    rim = operation("MAXIMUM", rim, 0)
    rim = operation("MULTIPLY", rim, inputs.outputs["Rim gain"])
    amount = operation("ADD", key, rim)
    tint = n("ShaderNodeMixRGB")
    tint.blend_type = "SCREEN"
    link(amount, tint.inputs[0])
    link(inputs.outputs["Cel"], tint.inputs[1])
    link(inputs.outputs["Key color"], tint.inputs[2])
    link(tint.outputs[0], outputs.inputs[0])
    return group


class Cel:
    def __init__(self, images, size, x, y, color, offset, patterned=False):
        self.images = images
        self.size = size
        self.floor = -size * (24 / 544) + 0.019
        mat = bpy.data.materials.new("Registered Miku RGBA")
        mat.use_nodes = True
        mat.surface_render_method = "DITHERED"
        mat.use_transparent_shadow = True
        t = mat.node_tree
        t.nodes.clear()
        n, link = t.nodes.new, t.links.new
        coords = n("ShaderNodeTexCoord")
        tex = self.main = n("ShaderNodeTexImage")
        shifted = self.shifted = n("ShaderNodeTexImage")
        for image in (tex, shifted):
            image.extension = "CLIP"
            image.image = images[0]
        move = n("ShaderNodeVectorMath")
        move.operation = "ADD"
        move.inputs[1].default_value = (*offset, 0)
        link(coords.outputs["UV"], tex.inputs[0])
        link(coords.outputs["UV"], move.inputs[0])
        link(move.outputs[0], shifted.inputs[0])
        group = self.light = n("ShaderNodeGroup")
        group.node_tree = cel_light_group()
        group.inputs["Key color"].default_value = rgba(color)
        link(tex.outputs["Color"], group.inputs["Cel"])
        link(tex.outputs["Alpha"], group.inputs["Alpha"])
        link(shifted.outputs["Alpha"], group.inputs["Shifted alpha"])
        if patterned:
            pattern = n("ShaderNodeTexNoise")
            pattern.inputs["Scale"].default_value = 7.2
            pattern.inputs["Detail"].default_value = 2.3
            shift = self.pattern_shift = n("ShaderNodeVectorMath")
            shift.operation = "ADD"
            link(coords.outputs["UV"], shift.inputs[0])
            link(shift.outputs[0], pattern.inputs[0])
            soften = n("ShaderNodeMapRange")
            soften.inputs["From Min"].default_value = 0.43
            soften.inputs["From Max"].default_value = 0.62
            soften.interpolation_type = "SMOOTHSTEP"
            link(pattern.outputs["Fac"], soften.inputs[0])
            link(soften.outputs[0], group.inputs["Key mask"])
        else:
            separate = n("ShaderNodeSeparateXYZ")
            link(coords.outputs["UV"], separate.inputs[0])
            ramp = n("ShaderNodeMapRange")
            ramp.inputs["To Min"].default_value = 0.28 if offset[0] >= 0 else 1
            ramp.inputs["To Max"].default_value = 1 if offset[0] >= 0 else 0.28
            link(separate.outputs["X"], ramp.inputs[0])
            link(ramp.outputs[0], group.inputs["Key mask"])
        emit = n("ShaderNodeEmission")
        link(group.outputs["Color"], emit.inputs["Color"])
        clear = n("ShaderNodeBsdfTransparent")
        over = n("ShaderNodeMixShader")
        link(tex.outputs["Alpha"], over.inputs[0])
        link(clear.outputs[0], over.inputs[1])
        link(emit.outputs[0], over.inputs[2])
        link(over.outputs[0], n("ShaderNodeOutputMaterial").inputs["Surface"])
        self.obj = panel("Miku", x - (270 / 544 - 0.5) * size, y, self.floor, size, size, mat)

    def pose(self, index, lift=0, sx=1.0, sz=1.0):
        self.main.image = self.shifted.image = self.images[index]
        self.obj.scale = (sx, 1, sz)
        self.obj.location.z = self.floor * sz + lift

    def finish(self, key, rim):
        self.light.inputs["Key gain"].default_value = key
        self.light.inputs["Rim gain"].default_value = rim


def load_cels(folder):
    imgs = [bpy.data.images.load(str(file)) for file in sorted(Path(folder).glob("pose-*.png"))]
    if len(imgs) != 5:
        raise ValueError("Expected five registered cels.")
    for img in imgs:
        img.alpha_mode = "STRAIGHT"
        img.colorspace_settings.name = "sRGB"
    return imgs


def optical_finish(scene, threshold, strength, size, isolated=False, atmosphere=None):
    """Reuse Blender's HDR Fog Glow and route it through a bypassable finish."""
    scene.use_nodes = True
    tree = scene.node_tree
    tree.nodes.clear()
    n, link = tree.nodes.new, tree.links.new
    render, grade, bypass, output = n("CompositorNodeRLayers"), n("CompositorNodeGroup"), n("CompositorNodeMixRGB"), n("CompositorNodeComposite")
    beauty = render.outputs["Image"]
    if atmosphere:
        color, weight, near, depth = atmosphere
        mist = scene.world.mist_settings
        mist.start, mist.depth, mist.falloff = near, depth, "LINEAR"
        mix_depth = n("CompositorNodeMixRGB")
        mix_depth.label = "Distance veil with a protected foreground"
        mix_depth.location = (-310, 100)
        amount = n("CompositorNodeMath")
        amount.operation = "MULTIPLY"
        amount.inputs[1].default_value = weight
        amount.location = (-520, -150)
        mix_depth.inputs[2].default_value = rgba(color)
        link(render.outputs["Mist"], amount.inputs[0])
        link(amount.outputs[0], mix_depth.inputs[0])
        link(beauty, mix_depth.inputs[1])
        beauty = mix_depth.outputs[0]
    group = bpy.data.node_groups.new("Photography | selective HDR halo", "CompositorNodeTree")
    for name, kind, default in [
        ("Beauty", "NodeSocketColor", None), ("Source", "NodeSocketColor", None),
        ("Threshold", "NodeSocketFloat", threshold), ("Strength", "NodeSocketFloat", strength),
        ("Halo size", "NodeSocketFloat", size),
    ]:
        socket = group.interface.new_socket(name=name, in_out="INPUT", socket_type=kind)
        if default is not None:
            socket.default_value = default
    group.interface.new_socket(name="Image", in_out="OUTPUT", socket_type="NodeSocketColor")
    gn, gl = group.nodes.new, group.links.new
    entry, out = gn("NodeGroupInput"), gn("NodeGroupOutput")
    glow, mix = gn("CompositorNodeGlare"), gn("CompositorNodeMixRGB")
    grade.node_tree = group
    render.location = (-510, 70)
    grade.location = (-190, -80)
    bypass.location = (200, 80)
    output.location = (430, 80)
    glow.label = "Scene-linear highlight halo"
    glow.glare_type = "FOG_GLOW"
    glow.quality = "HIGH"
    for name, port in (("Threshold", "Threshold"), ("Strength", "Strength"), ("Halo size", "Size")):
        gl(entry.outputs[name], glow.inputs[port])
    gl(entry.outputs["Source"], glow.inputs["Image"])
    mix.blend_type = "ADD"
    mix.inputs[0].default_value = 1.0
    gl(entry.outputs["Beauty"], mix.inputs[1])
    gl(glow.outputs["Glare"], mix.inputs[2])
    gl(mix.outputs[0], out.inputs["Image"])
    link(render.outputs["OpticalSources"] if isolated else beauty, grade.inputs["Source"])
    link(beauty, grade.inputs["Beauty"])
    bypass.label = "Photography A/B"
    link(render.outputs["Image"], bypass.inputs[1])
    link(grade.outputs["Image"], bypass.inputs[2])
    link(bypass.outputs[0], output.inputs["Image"])
    return bypass.inputs[0]


def disc(name, x, y, z, radius, mat, sides=48, floor=False):
    points = [(x, y, z)]
    for i in range(sides):
        a = 2 * pi * i / sides
        points.append((x + radius * cos(a), y + radius * sin(a), z) if floor
                      else (x + radius * cos(a), y, z + radius * sin(a)))
    return mesh(name, points, [(0, i + 1, (i + 1) % sides + 1) for i in range(sides)], mat)
