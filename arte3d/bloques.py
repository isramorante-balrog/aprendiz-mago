"""Piezas de bordes firmes (metal, cristal, dientes) hechas con Blender y sus calcas."""
import functools
import math
import numpy as np
import bpy
import bmesh
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree

# Trabajamos con Y arriba, igual que la app: Blender solo ve números.


def _sale(bm, bisel=0.0, seg=2, liso=30):
    """Bisela, suaviza y devuelve vértices, caras, normales firmes y normales suaves."""
    me = bpy.data.meshes.new('t')
    if bisel > 0:
        ang = math.radians(25)
        es = [e for e in bm.edges if len(e.link_faces) == 2 and e.calc_face_angle(0) > ang]
        bmesh.ops.bevel(bm, geom=es, offset=bisel, segments=seg, profile=0.6, affect='EDGES', clamp_overlap=True)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    for f in bm.faces:
        f.smooth = True
    bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new('t', me); bpy.context.scene.collection.objects.link(ob)
    if liso:
        me.set_sharp_from_angle(angle=math.radians(liso))
    w = ob.modifiers.new('w', 'WEIGHTED_NORMAL'); w.keep_sharp = True; w.weight = 80
    ev = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()); m = ev.to_mesh()
    m.calc_loop_triangles()
    co = np.empty(len(m.vertices) * 3, np.float32); m.vertices.foreach_get('co', co); co = co.reshape(-1, 3)
    vn = np.array([v.normal for v in m.vertices], np.float32).reshape(-1, 3)
    cn = np.array([c.vector for c in m.corner_normals], np.float32).reshape(-1, 3)
    lv = np.array([l.vertex_index for l in m.loops], np.int32)
    tri = np.array([t.loops[:] for t in m.loop_triangles], np.int32).reshape(-1, 3)
    clave = np.concatenate([lv[:, None], np.round(cn * 100).astype(np.int32)], 1)
    _, uno, inv = np.unique(clave, axis=0, return_index=True, return_inverse=True)
    r = (co[lv[uno]], inv.reshape(-1)[tri], cn[uno], vn[lv[uno]])
    ev.to_mesh_clear(); bpy.data.objects.remove(ob); bpy.data.meshes.remove(me)
    return r


@functools.lru_cache(None)
def caja(w, h, d, b=0.04, arriba=1.0, frente=1.0, seg=2):
    """Bloque biselado. `arriba` y `frente` lo adelgazan hacia Y y hacia Z."""
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts:
        kx = arriba if v.co.y > 0 else 1; kz = frente if v.co.z > 0 else 1
        v.co = Vector((v.co.x * w * kx * kz, v.co.y * h * kz, v.co.z * d * kx))
    return _sale(bm, b, seg)


@functools.lru_cache(None)
def prisma(pts, d, b=0.03, afina=1.0, seg=2):
    """Figura plana (lista de puntos XY) con grosor en Z."""
    bm = bmesh.new()
    c = np.mean(pts, 0)
    at = [bm.verts.new((x, y, -d / 2)) for x, y in pts]
    ad = [bm.verts.new((c[0] + (x - c[0]) * afina, c[1] + (y - c[1]) * afina, d / 2)) for x, y in pts]
    bm.faces.new(at[::-1]); bm.faces.new(ad); n = len(pts)
    for i in range(n):
        bm.faces.new((at[i], at[(i + 1) % n], ad[(i + 1) % n], ad[i]))
    return _sale(bm, b, seg)


@functools.lru_cache(None)
def torno(perfil, lados=20, liso=35, b=0.0):
    """Gira un perfil (radio, altura) alrededor de Y."""
    bm = bmesh.new(); aros = []
    for r, y in perfil:
        aros.append([bm.verts.new((0, y, 0))] if r < 1e-5 else [bm.verts.new((r * math.sin(a * 2 * math.pi / lados), y, r * math.cos(a * 2 * math.pi / lados))) for a in range(lados)])
    for A, B in zip(aros, aros[1:]):
        for i in range(lados):
            j = (i + 1) % lados
            q = [A[i % len(A)], A[j % len(A)], B[j % len(B)], B[i % len(B)]]
            u = list(dict.fromkeys(q))
            if len(u) > 2:
                bm.faces.new(u)
    for A in (aros[0], aros[-1]):
        if len(A) > 1:
            bm.faces.new(A)
    return _sale(bm, b, 2, liso)


def cilindro(r, h, r2=None, lados=20, b=0.02):
    r2 = r if r2 is None else r2
    return torno(((r - b, -h / 2), (r, -h / 2 + b), (r2, h / 2 - b), (r2 - b, h / 2)), lados)


def cono(r, h, lados=16):
    return torno(((r * .92, 0), (r, r * .1), (0, h)), lados, 50)


@functools.lru_cache(None)
def esfera(r=1.0, seg=20, corte=-1.0):
    """Esfera; `corte` (−1 a 1) quita lo que queda debajo para hacer cúpulas."""
    n = max(4, seg // 2); a0 = math.acos(-max(-1, corte))
    p = [(r * math.sin(a0 + (math.pi - a0) * i / n), -r * math.cos(a0 + (math.pi - a0) * i / n)) for i in range(n + 1)]
    return torno(tuple((0.0 if x < 1e-4 else x, y) for x, y in p), seg, 60 if corte > -1 else 180)


@functools.lru_cache(None)
def dona(R, r, lados=24, seg=10, arco=360.0):
    bm = bmesh.new(); aros = []; lleno = arco >= 359.9; n = lados + (0 if lleno else 1)
    for i in range(n):
        a = math.radians(arco) * i / lados
        aros.append([bm.verts.new(((R + r * math.cos(b)) * math.sin(a), r * math.sin(b), (R + r * math.cos(b)) * math.cos(a))) for b in (2 * math.pi * k / seg for k in range(seg))])
    for i in range(lados):
        A, B = aros[i], aros[(i + 1) % n]
        for k in range(seg):
            bm.faces.new((A[k], B[k], B[(k + 1) % seg], A[(k + 1) % seg]))
    if not lleno:
        bm.faces.new(aros[0]); bm.faces.new(aros[-1])
    return _sale(bm, 0, 2, 50)


@functools.lru_cache(None)
def cristal(r, h, lados=5, semilla=0):
    """Astilla de caras planas con la punta hacia Y."""
    g = np.random.default_rng(semilla); bm = bmesh.new()
    a = [2 * math.pi * (i + g.uniform(-.18, .18)) / lados for i in range(lados)]
    def aro(k, y): return [bm.verts.new((r * k * g.uniform(.88, 1.1) * math.cos(t), y * g.uniform(.94, 1.06), r * k * g.uniform(.88, 1.1) * math.sin(t))) for t in a]
    A, B = aro(.72, 0.0001), aro(1, h * .38); P = bm.verts.new((g.uniform(-.2, .2) * r, h, g.uniform(-.2, .2) * r))
    bm.faces.new(A)
    for i in range(lados):
        j = (i + 1) % lados
        bm.faces.new((A[i], A[j], B[j], B[i])); bm.faces.new((B[i], B[j], P))
    return _sale(bm, r * .05, 1, 12)


def pluma(pts, d, b=.02):
    """Hoja o pluma: igual que prisma pero más delgada en la orilla."""
    return prisma(pts, d, b, .8)


def mueve(m, t=(0, 0, 0), giro=(0, 0, 0), esc=(1, 1, 1), hacia=None):
    """Coloca una pieza. `hacia` orienta su eje Y a esa dirección."""
    V, F, N, S = m
    e = np.array([esc] * 3 if np.isscalar(esc) else esc, float)
    if hacia is not None:
        y = Vector(hacia).normalized(); R = np.array(y.to_track_quat('Y', 'Z').to_matrix()) @ _rot(0, giro[1], 0)
    else:
        R = _rot(*giro)
    f = lambda A: (lambda B: B / np.maximum(np.linalg.norm(B, axis=1, keepdims=True), 1e-9))((A / e) @ R.T)
    F2 = F if np.prod(e) > 0 else F[:, ::-1]
    return ((V * e) @ R.T + np.array(t), F2, f(N), f(S))


def _rot(rx, ry, rz):
    a, b, c = np.radians([rx, ry, rz])
    X = np.array([[1, 0, 0], [0, np.cos(a), -np.sin(a)], [0, np.sin(a), np.cos(a)]])
    Y = np.array([[np.cos(b), 0, np.sin(b)], [0, 1, 0], [-np.sin(b), 0, np.cos(b)]])
    Z = np.array([[np.cos(c), -np.sin(c), 0], [np.sin(c), np.cos(c), 0], [0, 0, 1]])
    return Z @ Y @ X


def espejo(m):
    V, F, N, S = m; e = np.array([-1, 1, 1.0])
    return V * e, F[:, ::-1], N * e, S * e


def oclusion(V, N, F, radio=.7, rayos=24):
    """Sombra de contacto de una malla completa, vértice por vértice."""
    arbol = BVHTree.FromPolygons([tuple(v) for v in V.tolist()], [tuple(f) for f in F.tolist()])
    g = np.random.default_rng(3); D = g.normal(size=(rayos, 3)); D /= np.linalg.norm(D, axis=1, keepdims=True)
    ao = np.ones(len(V))
    for i in range(len(V)):
        n = N[i]; d = D * np.sign(D @ n)[:, None] + n * .3; o = Vector((V[i] + n * .012).tolist()); s = 0
        for k in d:
            h = arbol.ray_cast(o, Vector(k.tolist()), radio)[3]
            if h is not None:
                s += 1 - h / radio
        ao[i] = 1 - min(1, s / rayos * 1.5)
    return ao
