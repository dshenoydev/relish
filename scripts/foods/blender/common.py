# Shared helpers for the food-anatomy renders (scripts/foods/blender/render.py).
# Geometry convention ("food space"): every food is built as closed, non-overlapping solids, one per part, then cut by the plane
# y = 0, keeping y > 0. The cut face therefore points -y. place_halves() turns the kept half so the cut face points up and the half
# rests on the ground, like a food cut and laid on a board. Anchors (label points) are given in food space and moved with it.
import math
import bpy
import bmesh
from mathutils import Matrix, Vector
from bpy_extras.object_utils import world_to_camera_view

TAU = math.tau


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.unit_settings.system = "METRIC"
    return sc


def link(obj):
    bpy.context.scene.collection.objects.link(obj)
    return obj


def param_mesh(name, fn, nu=96, nv=64):
    """Closed surface from fn(theta, phi) -> (x, y, z); theta 0..pi (pole to pole), phi 0..2pi. Poles are single points."""
    bm = bmesh.new()
    top = bm.verts.new(fn(0.0, 0.0))
    rings = []
    for j in range(1, nv):
        th = math.pi * j / nv
        rings.append([bm.verts.new(fn(th, TAU * i / nu)) for i in range(nu)])
    bot = bm.verts.new(fn(math.pi, 0.0))
    for i in range(nu):
        bm.faces.new((top, rings[0][(i + 1) % nu], rings[0][i]))
    for j in range(len(rings) - 1):
        a, b = rings[j], rings[j + 1]
        for i in range(nu):
            bm.faces.new((a[i], a[(i + 1) % nu], b[(i + 1) % nu], b[i]))
    last = rings[-1]
    for i in range(nu):
        bm.faces.new((bot, last[i], last[(i + 1) % nu]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    return link(bpy.data.objects.new(name, me))


def revolve(name, prof, nu=128, nv=96, axis="z"):
    """Surface of revolution. prof(t) -> (r, h) for t in 0..1 from the top pole (r = 0) to the bottom pole (r = 0)."""
    def fn(th, ph):
        r, h = prof(th / math.pi)
        a, b = r * math.cos(ph), r * math.sin(ph)
        return (a, b, h) if axis == "z" else (a, h, b) if axis == "y" else (h, a, b)
    return param_mesh(name, fn, nu, nv)


def ellipsoid(name, rx, ry, rz, center=(0, 0, 0), nu=96, nv=64, warp=None):
    cx, cy, cz = center
    def fn(th, ph):
        x, y, z = math.sin(th) * math.cos(ph), math.sin(th) * math.sin(ph), math.cos(th)
        p = Vector((x * rx, y * ry, z * rz))
        if warp:
            p = Vector(warp(p))
        return (p.x + cx, p.y + cy, p.z + cz)
    return param_mesh(name, fn, nu, nv)


def box(name, lo, hi):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts:
        v.co = Vector(((lo[0] + hi[0]) / 2 + v.co.x * (hi[0] - lo[0]), (lo[1] + hi[1]) / 2 + v.co.y * (hi[1] - lo[1]), (lo[2] + hi[2]) / 2 + v.co.z * (hi[2] - lo[2])))
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    return link(bpy.data.objects.new(name, me))


def prism(name, poly_xz, y0=-3, y1=3):
    """Convex polygon in the x-z plane, extruded along y."""
    bm = bmesh.new()
    a = [bm.verts.new((x, y0, z)) for x, z in poly_xz]
    b = [bm.verts.new((x, y1, z)) for x, z in poly_xz]
    n = len(poly_xz)
    bm.faces.new(a)
    bm.faces.new(list(reversed(b)))
    for i in range(n):
        bm.faces.new((a[i], a[(i + 1) % n], b[(i + 1) % n], b[i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    return link(bpy.data.objects.new(name, me))


def dup(obj, name, scale=None, about=(0, 0, 0)):
    o = obj.copy()
    o.data = obj.data.copy()
    o.name = name
    link(o)
    if scale is not None:
        s = scale if isinstance(scale, (tuple, list)) else (scale, scale, scale)
        c = Vector(about)
        for v in o.data.vertices:
            d = v.co - c
            v.co = c + Vector((d.x * s[0], d.y * s[1], d.z * s[2]))
    return o


def boolean(target, cutter, op="DIFFERENCE"):
    """Apply a boolean (EXACT solver) to target in place."""
    m = target.modifiers.new("b", "BOOLEAN")
    m.operation = op
    m.object = cutter
    m.solver = "EXACT"
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(target.evaluated_get(dg))
    target.modifiers.clear()
    old = target.data
    target.data = me
    bpy.data.meshes.remove(old)
    return target


def remove(obj):
    me = obj.data
    bpy.data.objects.remove(obj, do_unlink=True)
    if me and me.users == 0:
        bpy.data.meshes.remove(me)


def cut(obj):
    """Keep y > 0. Cut faces become flat-shaded with sharp borders; the rest smooth."""
    c = box("_cut", (-10, -10, -10), (10, 0, 10))
    boolean(obj, c)
    remove(c)
    finish_shading(obj)
    return obj


def finish_shading(obj, plane_eps=1e-4):
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    for f in bm.faces:
        on_plane = all(abs(v.co.y) < plane_eps for v in f.verts)
        f.smooth = not on_plane
    for e in bm.edges:
        fs = e.link_faces
        e.smooth = not (len(fs) == 2 and fs[0].smooth != fs[1].smooth)
    bm.to_mesh(obj.data)
    bm.free()


FOOD_TO_WORLD = Matrix.Rotation(math.radians(90), 4, "Z") @ Matrix.Rotation(math.radians(-90), 4, "X")


def place_halves(objs, extra=None):
    """Turn food space so the cut face (y = 0) points up (+z) and the food's z axis lies along -x. Returns the matrix used."""
    M = FOOD_TO_WORLD.copy()
    if extra is not None:
        M = extra @ M
    for o in objs:
        o.data.transform(M)
        o.data.update()
    return M


def bounds(objs):
    lo = Vector((1e9, 1e9, 1e9))
    hi = Vector((-1e9, -1e9, -1e9))
    for o in objs:
        for v in o.data.vertices:
            p = o.matrix_world @ v.co
            lo = Vector(map(min, lo, p))
            hi = Vector(map(max, hi, p))
    return lo, hi


# ---------------- materials ----------------
def _nodes(name):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    for n in list(nt.nodes):
        nt.nodes.remove(n)
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    return m, nt, out


def _inp(node, *names):
    for n in names:
        if n in node.inputs:
            return node.inputs[n]
    return None


def real_material(name, spec):
    """spec: base (rgb), rough, sss (weight), sss_radius, sss_scale, spec_ior_level, coat, noise (bump strength), noise_scale,
    speck (rgb, mix 0..1) for speckles, grad: dict(center, axes, ramp=[(pos, rgb)...]) colour by normalised ellipsoid distance."""
    m, nt, out = _nodes(name)
    b = nt.nodes.new("ShaderNodeBsdfPrincipled")
    nt.links.new(b.outputs["BSDF"], out.inputs["Surface"])
    base = spec.get("base", (0.8, 0.8, 0.8))
    tc = nt.nodes.new("ShaderNodeTexCoord")
    color_socket = None
    if "grad" in spec:
        g = spec["grad"]
        sub = nt.nodes.new("ShaderNodeVectorMath"); sub.operation = "SUBTRACT"
        nt.links.new(tc.outputs["Object"], sub.inputs[0]); sub.inputs[1].default_value = g.get("center", (0, 0, 0))
        div = nt.nodes.new("ShaderNodeVectorMath"); div.operation = "DIVIDE"
        nt.links.new(sub.outputs[0], div.inputs[0]); div.inputs[1].default_value = g["axes"]
        ln = nt.nodes.new("ShaderNodeVectorMath"); ln.operation = "LENGTH"
        nt.links.new(div.outputs[0], ln.inputs[0])
        ramp = nt.nodes.new("ShaderNodeValToRGB")
        els = ramp.color_ramp.elements
        stops = g["ramp"]
        els[0].position, els[0].color = stops[0][0], (*stops[0][1], 1)
        els[1].position, els[1].color = stops[-1][0], (*stops[-1][1], 1)
        for pos, col in stops[1:-1]:
            e = els.new(pos); e.color = (*col, 1)
        nt.links.new(ln.outputs["Value"], ramp.inputs["Fac"])
        color_socket = ramp.outputs["Color"]
    if "speck" in spec:
        col, amt, sc_ = spec["speck"]
        nz = nt.nodes.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = sc_; nz.inputs["Detail"].default_value = 2
        nt.links.new(tc.outputs["Object"], nz.inputs["Vector"])
        r = nt.nodes.new("ShaderNodeMapRange"); r.inputs["From Min"].default_value = 0.55; r.inputs["From Max"].default_value = 0.7
        nt.links.new(nz.outputs["Fac"], r.inputs["Value"])
        mix = nt.nodes.new("ShaderNodeMixRGB")
        mul = nt.nodes.new("ShaderNodeMath"); mul.operation = "MULTIPLY"; mul.inputs[1].default_value = amt
        nt.links.new(r.outputs["Result"], mul.inputs[0])
        nt.links.new(mul.outputs[0], mix.inputs["Fac"])
        if color_socket is not None:
            nt.links.new(color_socket, mix.inputs["Color1"])
        else:
            mix.inputs["Color1"].default_value = (*base, 1)
        mix.inputs["Color2"].default_value = (*col, 1)
        color_socket = mix.outputs["Color"]
    if color_socket is not None:
        nt.links.new(color_socket, b.inputs["Base Color"])
        if spec.get("sss"):
            nt.links.new(color_socket, _inp(b, "Subsurface Color", "Base Color") or b.inputs["Base Color"])
    else:
        b.inputs["Base Color"].default_value = (*base, 1)
    b.inputs["Roughness"].default_value = spec.get("rough", 0.5)
    if spec.get("sss"):
        _inp(b, "Subsurface Weight", "Subsurface").default_value = spec["sss"]
        b.inputs["Subsurface Radius"].default_value = spec.get("sss_radius", (1.0, 0.6, 0.4))
        s = _inp(b, "Subsurface Scale")
        if s is not None:
            s.default_value = spec.get("sss_scale", 0.05)
    if "spec_ior_level" in spec:
        _inp(b, "Specular IOR Level", "Specular").default_value = spec["spec_ior_level"]
    if spec.get("coat"):
        _inp(b, "Coat Weight", "Clearcoat").default_value = spec["coat"]
        cr = _inp(b, "Coat Roughness", "Clearcoat Roughness")
        if cr is not None:
            cr.default_value = spec.get("coat_rough", 0.15)
    if spec.get("noise"):
        nz = nt.nodes.new("ShaderNodeTexNoise")
        nz.inputs["Scale"].default_value = spec.get("noise_scale", 40)
        nz.inputs["Detail"].default_value = spec.get("noise_detail", 6)
        nt.links.new(tc.outputs["Object"], nz.inputs["Vector"])
        bump = nt.nodes.new("ShaderNodeBump")
        bump.inputs["Strength"].default_value = spec["noise"]
        bump.inputs["Distance"].default_value = spec.get("bump_dist", 0.02)
        nt.links.new(nz.outputs["Fac"], bump.inputs["Height"])
        nt.links.new(bump.outputs["Normal"], b.inputs["Normal"])
    if spec.get("vor"):  # juice vesicles / cells
        vs, vstr = spec["vor"]
        vo = nt.nodes.new("ShaderNodeTexVoronoi"); vo.feature = "DISTANCE_TO_EDGE"
        vo.inputs["Scale"].default_value = vs
        nt.links.new(tc.outputs["Object"], vo.inputs["Vector"])
        bump = nt.nodes.new("ShaderNodeBump")
        bump.inputs["Strength"].default_value = vstr
        bump.inputs["Distance"].default_value = 0.03
        nt.links.new(vo.outputs["Distance"], bump.inputs["Height"])
        nt.links.new(bump.outputs["Normal"], b.inputs["Normal"])
    return m


TOON_LIGHT = Vector((-0.45, -0.55, 0.75)).normalized()


def toon_material(name, base, shade=None, hi=None):
    """Cel shading that works in Cycles: dot(N, L) through a constant ramp into an emission shader."""
    m, nt, out = _nodes(name + "_toon")
    shade = shade or tuple(c * 0.72 for c in base)
    hi = hi or tuple(min(1.0, c * 1.12 + 0.04) for c in base)
    geo = nt.nodes.new("ShaderNodeNewGeometry")
    dot = nt.nodes.new("ShaderNodeVectorMath"); dot.operation = "DOT_PRODUCT"
    nt.links.new(geo.outputs["Normal"], dot.inputs[0]); dot.inputs[1].default_value = TOON_LIGHT
    ramp = nt.nodes.new("ShaderNodeValToRGB"); ramp.color_ramp.interpolation = "CONSTANT"
    e = ramp.color_ramp.elements
    e[0].position, e[0].color = 0.0, (*shade, 1)
    e[1].position, e[1].color = 0.25, (*base, 1)
    e3 = e.new(0.93); e3.color = (*hi, 1)
    nt.links.new(dot.outputs["Value"], ramp.inputs["Fac"])
    em = nt.nodes.new("ShaderNodeEmission")
    nt.links.new(ramp.outputs["Color"], em.inputs["Color"])
    nt.links.new(em.outputs["Emission"], out.inputs["Surface"])
    return m


def flat_emission(name, rgb, alpha=1.0):
    m, nt, out = _nodes(name)
    em = nt.nodes.new("ShaderNodeEmission"); em.inputs["Color"].default_value = (*rgb, 1)
    if alpha < 1:
        tr = nt.nodes.new("ShaderNodeBsdfTransparent")
        mix = nt.nodes.new("ShaderNodeMixShader"); mix.inputs["Fac"].default_value = alpha
        nt.links.new(tr.outputs[0], mix.inputs[1]); nt.links.new(em.outputs[0], mix.inputs[2])
        nt.links.new(mix.outputs[0], out.inputs["Surface"])
    else:
        nt.links.new(em.outputs[0], out.inputs["Surface"])
    return m


def assign(obj, mat):
    obj.data.materials.clear()
    obj.data.materials.append(mat)


def hex_rgb(h):
    """sRGB hex -> linear rgb tuple (Blender colour sockets are linear)."""
    h = h.lstrip("#")
    def lin(c):
        c = int(c, 16) / 255
        return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
    return (lin(h[0:2]), lin(h[2:4]), lin(h[4:6]))


# ---------------- scene ----------------
def ground(z, catcher=True):
    me = bpy.data.meshes.new("ground")
    bm = bmesh.new()
    bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=30)
    bm.to_mesh(me); bm.free()
    g = link(bpy.data.objects.new("ground", me))
    g.location.z = z
    if catcher:
        g.is_shadow_catcher = True
    return g


def area(name, loc, power, size, color=(1, 1, 1), target=(0, 0, 0)):
    ld = bpy.data.lights.new(name, "AREA")
    ld.energy = power; ld.size = size; ld.color = color
    o = link(bpy.data.objects.new(name, ld))
    o.location = loc
    d = Vector(target) - Vector(loc)
    o.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
    return o


def camera_fit(objs, elev=52, azim=0, lens=70, margin=1.12, aspect=4 / 3, look_shift=(0, 0, 0)):
    lo, hi = bounds(objs)
    c = (lo + hi) / 2 + Vector(look_shift)
    cd = bpy.data.cameras.new("cam"); cd.lens = lens; cd.sensor_width = 36
    cam = link(bpy.data.objects.new("cam", cd))
    bpy.context.scene.camera = cam
    el, az = math.radians(elev), math.radians(azim)
    d = Vector((math.sin(az) * math.cos(el), -math.cos(az) * math.cos(el), math.sin(el)))
    # fit: project the 8 bbox corners for a trial distance, then scale the distance so the widest extent fills the frame
    corners = []
    for o in objs:
        vs = o.data.vertices
        step = max(1, len(vs) // 4000)
        corners += [o.matrix_world @ vs[i].co for i in range(0, len(vs), step)]
    dist = 10.0
    for _ in range(4):
        cam.location = c + d * dist
        cam.rotation_euler = (-d).to_track_quat("-Z", "Y").to_euler()
        bpy.context.view_layer.update()
        sc = bpy.context.scene
        us = [world_to_camera_view(sc, cam, p) for p in corners]
        ext_x = max(abs(u.x - 0.5) for u in us) * 2
        ext_y = max(abs(u.y - 0.5) for u in us) * 2
        # re-centre on the projected silhouette (shift the aim point by the offset, in world units at this distance)
        cx = (max(u.x for u in us) + min(u.x for u in us)) / 2 - 0.5
        cy = (max(u.y for u in us) + min(u.y for u in us)) / 2 - 0.5
        right = Vector((math.cos(az), math.sin(az), 0))
        up = d.cross(right).normalized()
        vw = dist * cd.sensor_width / cd.lens
        c = c + right * cx * vw + up * cy * vw / aspect
        span_x = max(u.x for u in us) - min(u.x for u in us)
        span_y = max(u.y for u in us) - min(u.y for u in us)
        dist *= max(span_x / 0.84, span_y / 0.84) * margin
    cam.location = c + d * dist
    bpy.context.view_layer.update()
    return cam


def setup_render(sc, w=1200, h=900, samples=96, threads=8, look="real"):
    sc.render.engine = "CYCLES"
    sc.cycles.device = "CPU"
    sc.cycles.samples = samples
    sc.cycles.use_adaptive_sampling = True
    sc.cycles.use_denoising = True
    try:
        sc.cycles.denoiser = "OPENIMAGEDENOISE"
    except Exception:
        pass
    sc.render.threads_mode = "FIXED"
    sc.render.threads = threads
    sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = w, h, 100
    sc.render.film_transparent = True
    sc.render.image_settings.file_format = "WEBP"
    sc.render.image_settings.color_mode = "RGBA"
    sc.render.image_settings.quality = 82
    vs = sc.view_settings
    if look == "real":
        # Standard keeps food colours saturated (AgX washed them out in tests); highlights are kept below clipping by the light levels
        vs.view_transform = "Standard"
        vs.look = "None"
        vs.exposure = 0.15
    else:
        vs.view_transform = "Standard"
        vs.look = "None"
        vs.exposure = 0.0
    if not sc.world:
        sc.world = bpy.data.worlds.new("world")


def world_color(sc, rgb, strength):
    if not sc.world:
        sc.world = bpy.data.worlds.new("world")
    sc.world.use_nodes = True
    bg = sc.world.node_tree.nodes.get("Background")
    bg.inputs["Color"].default_value = (*rgb, 1)
    bg.inputs["Strength"].default_value = strength


def freestyle(sc, color=(0.23, 0.16, 0.14), thickness=2.6):
    sc.render.use_freestyle = True
    sc.render.line_thickness_mode = "ABSOLUTE"
    vl = sc.view_layers[0]
    vl.use_freestyle = True
    fs = vl.freestyle_settings
    ls = fs.linesets[0] if len(fs.linesets) else fs.linesets.new("lines")
    ls.select_by_visibility = True
    ls.visibility = "VISIBLE"
    ls.select_by_edge_types = True
    ls.select_silhouette = True
    ls.select_border = True
    ls.select_material_boundary = True
    ls.select_crease = False
    ls.select_by_collection = False
    ls.select_by_face_marks = False
    if ls.linestyle is None:
        ls.linestyle = bpy.data.linestyles.new("ink")
    st = ls.linestyle
    st.color = color
    st.thickness = thickness
    st.caps = "ROUND"
    return ls


def project(sc, cam, pts):
    """3D world points -> image fractions (x right, y down)."""
    out = []
    for p in pts:
        u = world_to_camera_view(sc, cam, Vector(p))
        out.append((round(u.x, 4), round(1 - u.y, 4)))
    return out
