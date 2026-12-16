"""Blender 4.3: blender -b -t 4 --python studio.py"""

import bpy as b, os, math
from mathutils import Vector
from pathlib import Path

D = Path(__file__).resolve().parent
b.ops.wm.read_factory_settings(use_empty=True)
s = b.context.scene
b.ops.import_scene.gltf(filepath=str(D / "layout.glb"))
s.render.engine = "CYCLES"
s.cycles.samples = 128
s.cycles.use_denoising = False
s.cycles.max_bounces = 7
s.cycles.diffuse_bounces = 4
s.cycles.sample_clamp_indirect = 5
s.render.resolution_x = 1440
s.render.resolution_y = 810
s.render.resolution_percentage = 100
s.view_settings.view_transform = "AgX"
s.view_settings.look = "AgX - Medium High Contrast"
s.view_settings.exposure = -0.68
s.world = b.data.worlds.new("Himmel")
s.world.use_nodes = True
sky = s.world.node_tree.nodes.get("Background")
sky.inputs[0].default_value = (0.55, 0.72, 1, 1)
sky.inputs[1].default_value = 1.1
s.render.image_settings.file_format = "PNG"


def mat(name, c, r=0.52, m=0):
    a = b.data.materials.new(name)
    a.use_nodes = True
    p = a.node_tree.nodes.get("Principled BSDF")
    p.inputs["Base Color"].default_value = (*c, 1)
    p.inputs["Roughness"].default_value = r
    p.inputs["Metallic"].default_value = m
    a.diffuse_color = (*c, 1)
    return a


def obj(name, data, pos):
    o = b.data.objects.new(name, data)
    s.collection.objects.link(o)
    o.location = pos
    return o


def cube(name, pos, dims, m, bevel=0.004):
    b.ops.mesh.primitive_cube_add(size=1, location=pos)
    o = b.context.object
    o.name = name
    for v in o.data.vertices:
        v.co = Vector([x * y for x, y in zip(v.co, dims)])
    o.data.materials.append(m)
    if bevel:
        mod = o.modifiers.new("Kanten", "BEVEL")
        mod.width = bevel
        mod.segments = 3
        mod.harden_normals = True
    return o


def point(o, target):
    o.rotation_euler = (Vector(target) - o.location).to_track_quat("-Z", "Y").to_euler()


def light(name, kind, pos, target, energy, color=(1, 0.76, 0.53), size=1):
    a = b.data.lights.new(name, kind)
    a.energy = energy
    a.color = color
    o = obj(name, a, pos)
    point(o, target)
    if kind == "AREA":
        a.size = size
    if kind == "SUN":
        a.angle = 0.055
    if kind == "SPOT":
        a.spot_size = 1.25
        a.spot_blend = 0.88
        a.shadow_soft_size = 0.09
    return a


def cam(name, pos, target, lens, aperture=0):
    a = b.data.cameras.new(name)
    a.lens = lens
    a.clip_start = 0.025
    o = obj(name, a, pos)
    point(o, target)
    if aperture:
        a.dof.use_dof = True
        a.dof.focus_distance = (Vector(target) - o.location).length
        a.dof.aperture_fstop = aperture
        a.dof.aperture_blades = 9
    return o


plaster = mat("Kalkputz", (0.84, 0.77, 0.65))
iron = mat("Pulverlack", (0.027, 0.024, 0.021), 0.36, 0.45)
for z, h in [(0.35, 0.70), (3, 0.40)]:
    cube("Fenstersturz", (4.06, 0, z), (0.12, 7, h), plaster)
for y, w in [(2.22, 2.56), (-2.895, 1.21)]:
    cube("Laibung", (4.06, y, 1.75), (0.12, w, 2.1), plaster)
for m in b.data.materials:
    if not m.use_nodes:
        continue
    nt = m.node_tree
    nodes = nt.nodes
    if m.name.startswith("Oak"):
        p = nodes.get("Principled BSDF")
        bump = nodes.new("ShaderNodeBump")
        bump.inputs["Distance"].default_value = 0.0008
        bump.inputs["Strength"].default_value = 0.42
        nt.links.new(nodes.get("Image Texture").outputs[0], bump.inputs["Height"])
        nt.links.new(bump.outputs[0], p.inputs["Normal"])
        p.inputs["Coat Weight"].default_value = 0.14
        p.inputs["Coat Roughness"].default_value = 0.35
    if m.name.startswith(("Display", "Lamp")):
        e = nodes.get("Emission")
        e.inputs[1].default_value = 2.4 if m.name.startswith("Display") else 5
        lp = nodes.get("Light Path")
        for link in list(lp.outputs[0].links):
            dst = link.to_socket
            nt.links.remove(link)
            dst.default_value = 1
light("Abendsonne", "SUN", (6, -2.5, 2.3), (0, 0, 0), 21, (1, 0.73, 0.45))
a = light(
    "Fenster", "AREA", (3.67, -0.68, 1.78), (-2, 0.8, 1), 147, (0.66, 0.81, 1), 3.12
)
a.shape = "RECTANGLE"
a.size_y = 1.94
a = light(
    "Lamellen LED",
    "AREA",
    (-1.6, 3.21, 3.08),
    (-1.6, 3.37, 2),
    44,
    (1, 0.51, 0.22),
    4.6,
)
a.shape = "RECTANGLE"
a.size_y = 0.035
for x in [-1.95, 1.95]:
    for y in [-2, 0, 2]:
        light("Schiene", "SPOT", (x, y, 2.83), (x * 1.28, y * 1.35, 0.2), 32)
light("Softbox", "AREA", (1.25, 0.84, 1.84), (2, -0.35, 1.1), 32, (1, 0.95, 0.89), 0.75)
light("Kante", "AREA", (3, -0.87, 1.86), (2, -0.35, 1.1), 19, (0.8, 0.89, 1), 0.7)


def lettering(name, value, pos, height, material):
    font = b.data.curves.new(name, "FONT")
    font.body = value
    font.align_x = "CENTER"
    font.align_y = "CENTER"
    font.extrude = 0.008
    font.bevel_depth = 0.0012
    font.size = height
    font.space_character = 1.13
    o = obj(name, font, pos)
    o.rotation_euler.x = math.pi / 2
    font.materials.append(material)
    return o


ivory = mat("Schrift · Elfenbein", (0.91, 0.82, 0.65), 0.37)
ivory.node_tree.nodes["Principled BSDF"].inputs["Emission Color"].default_value = (
    1,
    0.72,
    0.44,
    1,
)
ivory.node_tree.nodes["Principled BSDF"].inputs[
    "Emission Strength"
].default_value = 0.65
for o in list(s.objects):
    if o.type != "MESH":
        continue
    if o.active_material and o.active_material.name == "Display":
        b.data.objects.remove(o, do_unlink=True)
lettering("Wandmarke", "STUDIO 8501", (-1.42, 3.298, 2.32), 0.262, ivory)
# Milled rubber rings, with continuous bevels at both edges.
rubber = mat("Fokusring", (0.017, 0.018, 0.021), 0.52)
for h in [1.029, 1.145]:
    verts = []
    faces = []
    N = 640
    for i in range(N):
        a = i * math.tau / N
        r = 0.1283 + (0.002 if i % 4 in [1, 2] else 0)
        for z, rad in [(-0.026, 0.1279), (-0.024, r), (0.024, r), (0.026, 0.1279)]:
            verts.append((rad * math.cos(a), rad * math.sin(a), z))
        for j in range(3):
            k = i * 4 + j
            faces.append((k, (k + 4) % (4 * N), (k + 5) % (4 * N), k + 1))
    geo = b.data.meshes.new("Rändelung")
    geo.from_pydata(verts, [], faces)
    geo.materials.append(rubber)
    obj("Fokusring", geo, (2, -0.35, h))
# A coated convex front element above the engraved barrel.
glass = mat("Vergütung", (0.009, 0.014, 0.042), 0.095, 0.4)
p = glass.node_tree.nodes["Principled BSDF"]
p.inputs["Coat Weight"].default_value = 0.75
p.inputs["Coat Roughness"].default_value = 0.06
p.inputs["Coat Tint"].default_value = (0.24, 0.51, 0.68, 1)
b.ops.mesh.primitive_uv_sphere_add(
    segments=96, ring_count=48, location=(2, -0.35, 1.217)
)
front = b.context.object
front.name = "Frontlinse"
front.scale = (0.073, 0.073, 0.018)
front.data.materials.append(glass)
for poly in front.data.polygons:
    poly.use_smooth = True
# A low walnut shelf, practical strip light and storage boxes.
walnut = mat("Nussbaum", (0.14, 0.059, 0.023))
cube("Wandboard", (-1.57, 3.18, 1.863), (3.38, 0.29, 0.041), walnut, 0.007)
for i in [-1, 1]:
    cube("Träger", (-1.57 + i * 1.35, 3.27, 1.77), (0.031, 0.14, 0.164), iron)
for i in range(4):
    x = -2.95 + i * 0.121
    cube("Archiv", (x, 3.21, 2.015), (0.112, 0.198, 0.26), iron, 0.009)
    cube("Rückenetikett", (x, 3.109, 2.07), (0.078, 0.003, 0.021), ivory, 0.001)
for i in range(3):
    cube(
        "Musterbuch",
        (-0.43, 3.19, 1.904 + i * 0.041),
        (0.32, 0.204, 0.039),
        [iron, ivory, walnut][i],
        0.004,
    )
a = light(
    "Arbeitslicht",
    "AREA",
    (-1.57, 3.10, 1.824),
    (-1.57, 2.97, 0.81),
    14,
    (1, 0.62, 0.34),
    3.12,
)
a.shape = "RECTANGLE"
a.size_y = 0.026


def cylinder(name, pos, r, h, m):
    b.ops.mesh.primitive_cylinder_add(vertices=64, radius=r, depth=h, location=pos)
    o = b.context.object
    o.name = name
    o.data.materials.append(m)
    mod = o.modifiers.new("Kanten", "BEVEL")
    mod.width = min(0.003, h * 0.2)
    mod.segments = 3
    return o


def cord(name, points, r, m):
    c = b.data.curves.new(name, "CURVE")
    c.dimensions = "3D"
    c.bevel_depth = r
    c.bevel_resolution = 3
    sp = c.splines.new("BEZIER")
    sp.bezier_points.add(len(points) - 1)
    for pt, xyz in zip(sp.bezier_points, points):
        pt.co = xyz
        pt.handle_left_type = pt.handle_right_type = "AUTO"
    c.materials.append(m)
    return obj(name, c, (0, 0, 0))


brass = mat("Messing", (0.54, 0.305, 0.123), 0.28, 0.84)
linen = mat("Leinen", (0.56, 0.46, 0.32), 0.93)
paper = mat("Papier", (0.78, 0.73, 0.60))
teal = mat("Petrol", (0.02, 0.12, 0.128))
# Low coffee table with tripod feet and linen-bound portfolios
x, y = -2.03, -0.74
cylinder("Couchtisch", (x, y, 0.383), 0.428, 0.042, walnut)
cylinder("Messingkante", (x, y, 0.37), 0.429, 0.005, brass)
for j in range(3):
    a = j * math.tau / 3
    cord(
        "Stahlfuß",
        [
            (x + math.cos(a) * r, y + math.sin(a) * r, z)
            for r, z in [(0.20, 0.37), (0.29, 0.012)]
        ],
        0.016,
        iron,
    )
for i, m in enumerate([teal, linen]):
    for z, h, ma in [(0.407, 0.005, m), (0.425, 0.031, paper), (0.443, 0.005, m)]:
        o = cube("Fotoband", (x - 0.075, y, z + i * 0.041), (0.32, 0.23, h), ma, 0.002)
        o.rotation_euler.z = 0.12 - i * 0.37
cylinder("Teeglas", (x + 0.204, y + 0.022, 0.463), 0.041, 0.118, teal)
cylinder("Tee", (x + 0.204, y + 0.022, 0.523), 0.037, 0.002, walnut)
# Freestanding globe lamp next to lounge
x, y = -3.68, 1.98
cylinder("Sockel", (x, y, 0.02), 0.185, 0.04, iron)
cylinder("Stehlampe", (x, y, 0.817), 0.013, 1.60, brass)
cylinder("Fassung", (x, y, 1.579), 0.062, 0.07, brass)
opal = mat("Opalglas", (0.96, 0.75, 0.49))
p = opal.node_tree.nodes["Principled BSDF"]
p.inputs["Emission Color"].default_value = (1, 0.56, 0.25, 1)
p.inputs["Emission Strength"].default_value = 6
b.ops.mesh.primitive_uv_sphere_add(
    segments=48, ring_count=32, radius=0.175, location=(x, y, 1.76)
)
globe = b.context.object
globe.name = "Opalglas"
globe.data.materials.append(opal)
for poly in globe.data.polygons:
    poly.use_smooth = True
# Closed-back headphones on a stand by the monitor
x, y = -0.33, 2.64
cylinder("Kopfhörerständer", (x, y, 0.792), 0.093, 0.022, iron)
cylinder("Säule", (x, y, 0.958), 0.008, 0.324, brass)
cube("Auflage", (x, y, 1.119), (0.073, 0.064, 0.019), iron, 0.009)
cord(
    "Kopfbügel",
    [
        (
            x + 0.113 * math.cos(j * math.pi / 12),
            y,
            0.967 + 0.168 * math.sin(j * math.pi / 12),
        )
        for j in range(13)
    ],
    0.012,
    iron,
)
for sign in [-1, 1]:
    for dx, r, depth, m in [
        (0.107, 0.063, 0.029, iron),
        (0.126, 0.047, 0.01, brass),
        (0.135, 0.044, 0.012, iron),
    ]:
        pad = cylinder("Muschel", (x + sign * dx, y, 0.948), r, depth, m)
        pad.rotation_euler.y = math.pi / 2
    b.ops.mesh.primitive_torus_add(
        major_radius=0.044,
        minor_radius=0.017,
        location=(x + sign * 0.083, y, 0.948),
        rotation=(0, math.pi / 2, 0),
    )
    b.context.object.data.materials.append(iron)
cord(
    "Klinkenkabel",
    [
        (x + 0.107, y, 0.902),
        (x + 0.155, y - 0.14, 0.8),
        (x + 0.141, y - 0.27, 0.739),
        (x - 0.02, y - 0.29, 0.38),
        (x - 0.157, y - 0.16, 0.48),
        (x - 0.123, y, 0.79),
    ],
    0.003,
    iron,
)

views = [
    cam("01 Eingang", (0.18, -3.39, 1.46), (-0.49, 1.86, 1.32), 16),
    cam("02 Schnitt", (-0.30, -0.37, 1.43), (-1.51, 2.85, 1.37), 25, 4),
    cam("03 Optik", (2.27, -1.23, 1.48), (2, -0.35, 1.073), 45, 4),
]
views.append(cam("04 Lounge", (-0.15, 0.79, 1.31), (-3.01, -0.62, 1.03), 25, 5.6))
b.context.view_layer.update()
zones = {}
for o in list(s.objects):
    x, y, z = o.matrix_world.translation
    if o.type == "CAMERA":
        key = "01 Kameras"
    elif o.type == "LIGHT":
        key = "02 Beleuchtung"
    elif max(o.dimensions) > 3 or z > 2.8:
        key = "03 Raum"
    elif x < -0.05 and y > 1.4:
        key = "04 Postproduktion"
    elif x < -0.7:
        key = "05 Lounge"
    elif x > 1 and y < -1.99:
        key = "06 Ofen"
    elif x > 0.95 and abs(x - 2) < 0.18 and abs(y + 0.35) < 0.2 and z > 0.92:
        key = "07 Objektiv"
    elif x > 0.8:
        key = "08 Set"
    else:
        key = "09 Ausstattung"
    if key not in zones:
        zones[key] = b.data.collections.new(key)
        s.collection.children.link(zones[key])
    for old in list(o.users_collection):
        old.objects.unlink(o)
    zones[key].objects.link(o)
for area in b.context.screen.areas:
    if area.type == "VIEW_3D":
        area.spaces.active.region_3d.view_perspective = "CAMERA"
        area.spaces.active.overlay.show_overlays = False
        area.spaces.active.shading.color_type = "MATERIAL"
b.ops.object.select_all(action="DESELECT")

s.camera = views[0]
if not os.getenv("TEST"):
    b.ops.file.pack_all()
    b.ops.wm.save_as_mainfile(filepath=str(D / "Studio8501.blend"), compress=True)
s.render.resolution_percentage = int(os.getenv("PCT", 40))
s.cycles.samples = int(os.getenv("SPP", 4))
for i in os.getenv("VIEWS", "0"):
    s.camera = views[int(i)]
    s.render.filepath = str(D / ("View" + i + ".png"))
    if os.getenv("OIDN"):
        import sys

        sys.path.insert(0, str(D))
        import finish

        finish.render(s, os.environ["OIDN"])
    else:
        b.ops.render.render(write_still=True)
