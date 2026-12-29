# Shared helpers for the life-cycle GLB models (apple, tissue block, plant cell).
# Blender is +Z up; the exported glTF is +Y up (x, y, z) -> (x, z, -y).
# Each top-level node carries extras.explode = [x, y, z] in glTF space: the offset to add to the node's rest
# position when the model is fully "apart" (position = rest + explode * t, t from 0 to 1).
import math
import os
import sys

import bmesh
import bpy
import numpy as np
from mathutils import Matrix, Vector, noise

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "blender"))
import common as C  # noqa: E402

TAU = math.tau
H = C.hex_rgb


def lerp(a, b, t):
    return tuple(x + (y - x) * t for x, y in zip(a, b))


def smooth(a, b, x):
    t = min(1.0, max(0.0, (x - a) / (b - a)))
    return t * t * (3 - 2 * t)


def fbm(p, scale, octaves=3):
    s, a, q = 0.0, 0.5, Vector(p) * scale
    for _ in range(octaves):
        s += a * noise.noise(q)
        q *= 2.03
        a *= 0.5
    return s


def mat(name, rough=0.5, alpha=1.0, coat=0.0, tex=None, double=False, spec=0.5, color=None):
    """PBR material the glTF exporter understands: base colour from vertex colours "Col" or from an image."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes.get("Principled BSDF")
    if color is not None:
        b.inputs["Base Color"].default_value = (*color, 1)
    elif tex is None:
        src = nt.nodes.new("ShaderNodeVertexColor")
        src.layer_name = "Col"
        nt.links.new(src.outputs["Color"], b.inputs["Base Color"])
    else:
        src = nt.nodes.new("ShaderNodeTexImage")
        src.image = tex
        nt.links.new(src.outputs["Color"], b.inputs["Base Color"])
    b.inputs["Roughness"].default_value = rough
    b.inputs["Specular IOR Level"].default_value = spec
    if coat:
        b.inputs["Coat Weight"].default_value = coat
        b.inputs["Coat Roughness"].default_value = 0.2
    if alpha < 1:
        b.inputs["Alpha"].default_value = alpha
        m.blend_method = "BLEND"
    m.use_backface_culling = not double
    return m


def paint(obj, fn, m=None):
    """Vertex colours from fn(position, normal) -> linear rgb, stored per face corner."""
    me = obj.data
    if m is not None:
        me.materials.clear()
        me.materials.append(m)
    at = me.color_attributes.get("Col") or me.color_attributes.new("Col", "FLOAT_COLOR", "CORNER")
    normals = [v.normal.copy() for v in me.vertices]
    cols = [fn(v.co, normals[v.index]) for v in me.vertices]
    flat = []
    for loop in me.loops:
        c = cols[loop.vertex_index]
        flat.extend((c[0], c[1], c[2], 1.0))
    at.data.foreach_set("color", flat)
    me.color_attributes.active_color = at
    return obj


def paint_faces(obj, fn):
    """Flat colour per face from fn(polygon) -> linear rgb."""
    me = obj.data
    at = me.color_attributes.get("Col") or me.color_attributes.new("Col", "FLOAT_COLOR", "CORNER")
    flat = [0.0] * (len(me.loops) * 4)
    for p in me.polygons:
        c = fn(p)
        for li in p.loop_indices:
            flat[li * 4:li * 4 + 4] = (c[0], c[1], c[2], 1.0)
    at.data.foreach_set("color", flat)
    me.color_attributes.active_color = at
    return obj


def no_colors(obj):
    at = obj.data.color_attributes
    while len(at):
        at.remove(at[0])


def whiten(obj, pick):
    """White vertex colour on picked faces (glTF multiplies a texture by the vertex colour)."""
    me = obj.data
    at = me.color_attributes.get("Col")
    for p in me.polygons:
        if pick(p):
            for li in p.loop_indices:
                at.data[li].color = (1, 1, 1, 1)


def mesh_obj(name, bm):
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    return C.link(bpy.data.objects.new(name, me))


def shade(obj, angle=38):
    """Smooth, with sharp edges where faces meet at more than `angle` degrees (keeps cut faces crisp)."""
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    lim = math.radians(angle)
    for f in bm.faces:
        f.smooth = True
    for e in bm.edges:
        e.smooth = not (len(e.link_faces) == 2 and e.calc_face_angle(0) > lim)
    bm.to_mesh(obj.data)
    bm.free()
    return obj


def tube(name, pts, radius, sides=8, caps=True):
    """Tube along a polyline; radius is a number or fn(t in 0..1)."""
    bm = bmesh.new()
    pts = [Vector(p) for p in pts]
    n = len(pts)
    prev = None
    rings = []
    for i, p in enumerate(pts):
        d = (pts[min(i + 1, n - 1)] - pts[max(i - 1, 0)]).normalized()
        if prev is None:
            a = d.orthogonal().normalized()
        else:
            a = (prev - d * prev.dot(d)).normalized()
        prev = a
        b = d.cross(a)
        r = radius(i / (n - 1)) if callable(radius) else radius
        rings.append([bm.verts.new(p + (a * math.cos(TAU * k / sides) + b * math.sin(TAU * k / sides)) * r) for k in range(sides)])
    for i in range(n - 1):
        for k in range(sides):
            bm.faces.new((rings[i][k], rings[i][(k + 1) % sides], rings[i + 1][(k + 1) % sides], rings[i + 1][k]))
    if caps:
        bm.faces.new(list(reversed(rings[0])))
        bm.faces.new(rings[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return mesh_obj(name, bm)


def blob(name, center, radii, rot=None, subdiv=2, warp=None):
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=subdiv, radius=1.0)
    for v in bm.verts:
        p = Vector((v.co.x * radii[0], v.co.y * radii[1], v.co.z * radii[2]))
        if warp:
            p = Vector(warp(p))
        if rot is not None:
            p = rot @ p
        v.co = p + Vector(center)
    return mesh_obj(name, bm)


def join(name, objs):
    """Join objects (materials and colour attributes kept) into one named `name`."""
    objs = list(objs)
    first = objs[0]
    if len(objs) > 1:
        with bpy.context.temp_override(active_object=first, selected_editable_objects=objs, selected_objects=objs):
            bpy.ops.object.join()
    first.name = name
    first.data.name = name
    return first


def node(obj, name, explode):
    """Make obj a named top-level node: origin at its bounding-box centre, explode vector (glTF space) in extras."""
    obj.name = name
    obj.data.name = name
    vs = obj.data.vertices
    lo = Vector((min(v.co.x for v in vs), min(v.co.y for v in vs), min(v.co.z for v in vs)))
    hi = Vector((max(v.co.x for v in vs), max(v.co.y for v in vs), max(v.co.z for v in vs)))
    c = (lo + hi) / 2
    obj.data.transform(Matrix.Translation(-c))
    obj.location = c
    obj["explode"] = [round(float(v), 3) for v in explode]
    return obj


def image_from_array(name, arr, tmp, quality=84):
    """arr: (h, w, 3) sRGB 0..1, row 0 = top of the image. Saved as JPEG and loaded back so glTF embeds it as JPEG."""
    h, w, _ = arr.shape
    rgba = np.ones((h, w, 4), dtype=np.float32)
    rgba[..., :3] = np.clip(arr[::-1], 0, 1)
    img = bpy.data.images.new(name, w, h, alpha=False)
    img.pixels.foreach_set(rgba.ravel())
    path = os.path.join(tmp, name + ".jpg")
    img.filepath_raw = path
    img.file_format = "JPEG"
    img.save(quality=quality)
    bpy.data.images.remove(img)
    out = bpy.data.images.load(path)
    out.name = name
    out.pack()
    return out


def export_glb(path, objs):
    for o in bpy.context.scene.objects:
        o.select_set(o in objs)
    bpy.ops.export_scene.gltf(
        filepath=path, export_format="GLB", use_selection=True, export_extras=True, export_yup=True,
        export_apply=True, export_image_format="AUTO", export_cameras=False, export_lights=False,
        export_animations=False, export_vertex_color="MATERIAL")
    size = os.path.getsize(path)
    tris = sum(len(p.vertices) - 2 for o in objs for p in o.data.polygons)
    print(f"GLB {os.path.basename(path)} {size / 1024:.0f} KB {tris} tris nodes={[o.name for o in objs]}", flush=True)


def still(path, objs, elev, azim, samples=64, lens=80, margin=1.0):
    sc = bpy.context.scene
    lo = Vector((1e9,) * 3)
    hi = Vector((-1e9,) * 3)
    bpy.context.view_layer.update()
    for o in objs:
        for v in o.data.vertices:
            p = o.matrix_world @ v.co
            lo = Vector(map(min, lo, p))
            hi = Vector(map(max, hi, p))
    c = (lo + hi) / 2
    s = (hi - lo).length / 2.6
    C.setup_render(sc, 800, 800, samples, 4, "real")
    sc.view_settings.exposure = 0.0
    C.camera_fit(objs, elev=elev, azim=azim, lens=lens, margin=margin, aspect=1.0)
    C.area("key", c + Vector((-3.2, -3.0, 4.6)) * s, 230 * s * s, 3.0 * s, (1.0, 0.95, 0.88), c)
    C.area("fill", c + Vector((3.6, -2.8, 1.4)) * s, 70 * s * s, 4.0 * s, (0.9, 0.94, 1.0), c)
    C.area("rim", c + Vector((1.5, 3.6, 3.0)) * s, 200 * s * s, 2.0 * s, (1, 1, 1), c)
    C.world_color(sc, H("#e9e6df"), 0.35)
    sc.render.image_settings.quality = 80
    sc.render.filepath = path
    bpy.ops.render.render(write_still=True)
    if path.endswith(".webp"):
        q = 76
        while os.path.getsize(path) > 79_000 and q > 30:
            sc.render.image_settings.quality = q
            bpy.data.images["Render Result"].save_render(path, scene=sc)
            q -= 8
    print(f"still {os.path.basename(path)} {os.path.getsize(path) / 1024:.0f} KB", flush=True)
