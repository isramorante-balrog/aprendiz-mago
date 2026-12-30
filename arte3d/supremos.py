"""Los dos grandes proyectos del Taller que se arman por partes: el kaiju supremo y el unicornio mágico.

Cada parte se esculpe por separado y cerrada, con el mismo esqueleto, para que
pueda volar sola hasta su sitio sin dejar huecos.
"""
import math
import sys
import numpy as np
import bloques as B
from formas import *
from formato import guarda
from fauna import ojo_vivo
from kaijus import bipedo, ojos, dientes
from sdf import Cuerpo

ORO = '#ffc93a'


def junta(ruta, partes, res=100, **extra):
    """Une cuerpos cerrados que comparten esqueleto. partes: [(cuerpo, caras)]."""
    L = []
    for c, caras in partes:
        if caras:
            L.append(c._pega(c.malla(caras, res)))
        else:  # solo piezas firmes o calcas sobre la piel de otro
            nh = len(c.huesos); vacio = dict(V=np.zeros((0, 3)), F=np.zeros((0, 3), int), N=np.zeros((0, 3)), S=np.zeros((0, 3)), col=np.zeros((0, 4)), ao=np.zeros(0), mat=np.zeros((0, 3)), W=np.zeros((0, nh)))
            L.append(c._pega(vacio))
    o = 0; F = []
    for x in L:
        F.append(np.asarray(x['F']) + o); o += len(x['V'])
    m = {k: np.concatenate([x[k] for x in L]) for k in ('V', 'N', 'S', 'col', 'ao', 'mat', 'W')}
    m['F'] = np.concatenate(F)
    return guarda(ruta, m, partes[0][0].huesos, extra)


# ── Kolosar, el kaiju supremo ──
def kolosar():
    def nuevo():
        c = bipedo(cad=.86, pec=1.34, cab=1.78, man=(1.98, .36), hom=(.86, 1.62, 0), cod=(1.34, 1.2, .1), mun=(1.5, .72, .34), pier=.46, cola=((.7, -.5), (.5, -1.0), (.42, -1.5), (.5, -2.0)))
        c.hueso('ala_i', 'pecho', (.34, 1.8, -.42)).hueso('ala_d', 'pecho', (-.34, 1.8, -.42)).hueso('corona', 'cabeza', (0, 2.6, 0))
        return c.material(grieta=.9, lustre=.45, pincel=.8)
    N, N2, M, V, F = '#3c2a72', '#5c3d9c', '#9068dc', '#c85af0', ('#ff5a2a', 1); mk = dict(lustre=.8, pincel=.5)
    pat = nuevo()
    pat.bola('cadera', (0, .86, -.04), (.6, .4, .5), N, .15).par('capsula', 'muslo_i', (.46, .8, 0), (.54, .46, .06), .38, .32, N2, .12).par('capsula', 'pierna_i', (.54, .44, .06), (.55, .22, .0), .32, .34, N, .1).par('bola', 'pie_i', (.56, .17, .14), (.4, .18, .5), N2, .08)
    for x in (.32, .56, .8): pat.pieza('pie_i', B.cristal(.11, .34, 4, 3), ORO, t=(x, .12, .52), hacia=(0, -.1, 1), par=True, **mk)
    for i, y in enumerate((.72, .5)): pat.pieza('muslo_i' if i == 0 else 'pierna_i', B.prisma(((-.26, .14), (.26, .14), (.2, -.14), (0, -.26), (-.2, -.14)), .14, .04), M, t=(.58, y, .34 - i * .02), giro=(8, 16, 0), par=True, **mk)
    pat.pieza('cadera', B.prisma(((-.4, .16), (.4, .16), (.26, -.18), (0, -.34), (-.26, -.18)), .16, .05), M, t=(0, .92, .42), **mk); pat.pieza('cadera', B.prisma(tuple(estrella(.14, .5, 4)), .1, .03), ORO, t=(0, .92, .53), **mk)
    pec = nuevo()
    pec.bola('lomo', (0, 1.14, -.02), (.56, .4, .46), N, .16).bola('pecho', (0, 1.52, -.04), (.84, .5, .58), N2, .2)
    for s in (1, -1): pec.pieza('pecho', B.prisma(tuple((s * x, y) for x, y in ((.05, .3), (.6, .34), (.7, .02), (.4, -.26), (.05, -.16))[::s]), .2, .05), M, t=(0, 1.56, .44), giro=(-8, s * 10, 0), **mk)
    for i, y in enumerate((1.2, 1.04)): pec.pieza('lomo', B.prisma(((-.34, .08), (.34, .08), (.24, -.08), (-.24, -.08)), .14, .03), M, t=(0, y, .4), **mk)
    pec.pieza('pecho', B.torno(((.0, -.1), (.22, 0), (.17, .1), (0, .13)), 8, 30), F, t=(0, 1.5, .56), giro=(90, 0, 0), lustre=1); pec.pieza('pecho', B.dona(.23, .05, 18, 8), ORO, t=(0, 1.5, .57), giro=(90, 0, 0), **mk)
    # volcanes en los hombros
    pec.pieza('pecho', B.torno(((.42, -.1), (.36, .14), (.26, .36), (.2, .4), (.14, .3), (0, .28)), 9, 30), N, t=(.78, 1.82, -.06), giro=(0, 0, -24), par=True, lustre=.4); pec.pieza('pecho', B.esfera(.17, 10), F, t=(.93, 2.12, -.06), par=True, lustre=1)
    for i, (y, z) in enumerate(((2.02, -.44), (1.68, -.6), (1.3, -.56))): pec.cristal('pecho' if i < 2 else 'lomo', (0, y - .1, z + .1), (0, y + .42, z - .44), .2 - i * .02, V, 5, i)
    br = nuevo()
    br.par('capsula', 'brazo_i', (.86, 1.6, 0), (1.3, 1.24, .1), .33, .27, N2, .12).par('capsula', 'antebrazo_i', (1.34, 1.2, .1), (1.48, .8, .3), .28, .4, N, .08).par('bola', 'mano_i', (1.52, .6, .38), (.42, .36, .42), N2, .08)
    for a, z in ((.26, .62), (0, .74), (-.26, .62)): br.par('capsula', 'mano_i', (1.52 + a, .5, z - .08), (1.52 + a, .3, z), .15, .11, N, .04); br.pieza('mano_i', B.cristal(.1, .4, 4, 1), ORO, t=(1.52 + a, .3, z + .02), hacia=(0, -.7, 1), par=True, **mk)
    br.pieza('antebrazo_i', B.prisma(((-.24, .3), (.24, .3), (.3, -.1), (0, -.36), (-.3, -.1)), .16, .05), M, t=(1.6, 1.0, .34), giro=(20, 40, 0), par=True, **mk); br.par('cristal', 'antebrazo_i', (1.68, .92, .12), (2.2, 1.44, -.16), .18, V, 5, 4); br.par('cristal', 'antebrazo_i', (1.6, 1.16, .0), (1.96, 1.66, -.2), .14, V, 5, 2)
    co = nuevo()
    co.curva(['cola1', 'cola2', 'cola3', 'cola4'], [(0, .74, -.36), (0, .56, -.9), (0, .44, -1.4), (0, .5, -1.9), (0, .62, -2.2)], [.42, .34, .26, .2, .2], N2, .12)
    for i, (y, z) in enumerate(((.96, -.7), (.8, -1.16), (.68, -1.6))): co.cristal(f'cola{i + 1}', (0, y - .1, z), (0, y + .36, z - .3), .17 - .02 * i, V, 5, i)
    co.pieza('cola4', B.esfera(.4, 9), M, t=(0, .68, -2.44), lustre=.6)
    for d in ((1, 0, 0), (-1, 0, 0), (0, 1, 0), (0, -.6, -.6), (.6, .5, -.8), (-.6, .5, -.8), (0, .1, -1)): n = np.array(d, float) / np.linalg.norm(d); co.pieza('cola4', B.cristal(.14, .38, 4, 2), ORO, t=tuple(np.array((0, .68, -2.44)) + n * .3), hacia=tuple(n), **mk)
    al = nuevo(); forma = ((0, .0), (.4, .9), (1.0, 1.56), (1.9, 1.9), (1.72, 1.3), (2.06, .8), (1.5, .74), (1.5, .16), (1.02, .34), (.84, -.2), (.4, .02))
    al.pieza('ala_i', B.prisma(forma, .08, .03), '#7a2a8a', t=(.3, 1.72, -.5), giro=(0, 28, 0), par=True, pincel=1, lustre=.2)
    for a, b in (((0, 0), (1.0, 1.56)), ((1.0, 1.56), (1.92, 1.92)), ((1.0, 1.56), (2.06, .8)), ((1.0, 1.56), (1.5, .16)), ((1.0, 1.56), (.84, -.2))):
        d = np.array((b[0] - a[0], b[1] - a[1], 0.)); L = round(float(np.linalg.norm(d)), 3); r = .12 if a == (0, 0) else .065
        al.pieza('ala_i', B.mueve(B.torno(((r, 0), (r * .7, L * .95), (0, L)), 7), (a[0], a[1], 0), hacia=tuple(d)), N2, t=(.3, 1.72, -.49), giro=(0, 28, 0), par=True, lustre=.6)
    al.pieza('ala_i', B.cristal(.13, .5, 5, 3), ORO, t=(1.17, 3.2, -.96), hacia=(.1, 1, 0), par=True, **mk)
    cab = nuevo()
    cab.capsula('cabeza', (0, 1.7, -.04), (0, 2.0, 0), .42, .5, N, .1).bola('cabeza', (0, 2.42, -.02), (.92, .66, .72), N2, .12).bola('cabeza', (0, 2.2, .56), (.66, .34, .42), N, .16)
    cab.bola('cabeza', (0, 1.98, .72), (.62, .13, .5), F, .02, modo='quita'); cab.bola('mandibula', (0, 1.84, .46), (.66, .2, .54), M, .06, grieta=0)
    dientes(cab, 9, 2.1, 1.0, .54, .2, r=.075); dientes(cab, 8, 1.92, .96, .5, .18, hueso='mandibula', arriba=True, r=.07)
    ojos(cab, .36, 2.56, .66, .24, .16, '#ffe04a', caida=.7); cab.calca('ojos', (0, 2.78, .62), (0, .3, 1), estrella(.11, .5, 4), ('#5affea', 1), 2)
    cab.par('caja', 'cabeza', (.42, 2.78, .6), (.42, .1, .16), M, .05, .05, (14, 12, 22), grieta=0)
    cab.pieza('cabeza', B.prisma(((-.13, -.1), (.13, -.1), (.08, .2), (0, .3), (-.08, .2)), .2, .05), M, t=(0, 2.4, .94), giro=(-20, 0, 0), **mk)
    cab.par('cristal', 'mandibula', (.6, 1.84, .4), (1.0, 1.62, .74), .14, V, 4, 2); cab.par('curva', 'cabeza', [(.8, 2.36, -.1), (1.2, 2.3, -.02), (1.44, 2.5, .24), (1.46, 2.84, .42)], [.24, .2, .13, .02], '#efe2ff', .04, grieta=0, lustre=.8)
    cor = nuevo(); cor.pieza('corona', B.torno(((.62, 0), (.68, .1), (.62, .2), (.52, .16), (.52, .04)), 14, 40), ORO, t=(0, 2.86, -.12), giro=(-8, 0, 0), **mk)
    for i in range(9):
        a = math.radians(-120 + i * 30); H = .95 if i == 4 else (.7 if i % 2 == 0 else .46); x, z = math.sin(a) * .6, math.cos(a) * .56 - .12
        cor.pieza('corona', B.cristal(.15 if i % 2 == 0 else .11, H, 5, i), F if i % 2 == 0 else ORO, t=(x, 2.94, z), hacia=(x * .5, 1, (z + .12) * .35), **mk)
    return [(pat, 3600), (pec, 2600), (br, 4200), (co, 1800), (al, 0), (cab, 4600), (cor, 0)], dict(grieta='#ff5a2a', nombre='Kolosar')


# ── Unicornio mágico ──
def magico():
    CR = ('#ff5f9e', '#ff9d3d', '#ffe04a', '#4fd39a', '#46b8ff', '#a06cff')
    def nuevo():
        c = Cuerpo(); c.hueso('raiz', None, (0, 0, 0)).hueso('cadera', 'raiz', (0, 1.15, -.35)).hueso('pecho', 'cadera', (0, 1.2, .4)).hueso('cuello', 'pecho', (0, 1.45, .6)).hueso('cabeza', 'cuello', (0, 2.05, .8)).hueso('ojos', 'cabeza', (0, 2.36, 1.1)).hueso('extra_crin', 'cuello', (0, 2.2, .4)).hueso('cola1', 'cadera', (0, 1.36, -.8)).hueso('cola2', 'cola1', (0, 1.1, -1.25)).hueso('cola3', 'cola2', (0, .7, -1.6))
        for s, l in ((1, '_i'), (-1, '_d')):
            for n, z in (('del', .55), ('tra', -.55)): c.hueso(n + l, 'pecho' if n == 'del' else 'cadera', (s * .26, .98, z)).hueso(n + '2' + l, n + l, (s * .27, .5, z)).hueso(n + '3' + l, n + '2' + l, (s * .27, .16, z))
            c.hueso('ala' + l, 'pecho', (s * .3, 1.55, .12))
        c.hueso('copete', 'cabeza', (0, 2.74, .86)).hueso('cuerno', 'cabeza', (0, 2.66, 1.0)).hueso('sello', 'cadera', (0, 1.2, -.4)).hueso('silla', 'pecho', (0, 1.6, .1)).hueso('tiara', 'cabeza', (0, 2.7, .7))
        return c.material(grieta=0, lustre=.4, pincel=.5)
    A, P = '#fbf6ff', '#ead8ff'; LEG = (('del', .55), ('tra', -.55))
    cu = nuevo(); cu.bola('cadera', (0, 1.2, -.4), (.46, .44, .5), A, .2).bola('pecho', (0, 1.24, .32), (.44, .44, .5), A, .2).capsula('cuello', (0, 1.42, .55), (0, 2.0, .72), .34, .28, A, .15)
    cu.bola('cabeza', (0, 2.3, .82), (.52, .46, .48), A, .1).bola('cabeza', (0, 2.12, 1.22), (.34, .28, .34), P, .14); cu.calca('cabeza', (0, 2.0, 1.45), (0, -.1, 1), sonrisa(.13, .09), '#a03a6a', 1); [cu.calca('cabeza', (s * .13, 2.2, 1.5), (s * .3, .1, 1), ovalo(.03, .04), '#a06ab0', 1) for s in (1, -1)]
    ojo_vivo(cu, .4, 2.36, 1.05, .175, '#8a5af0', (.7, .05, 1)); [cu.calca('ojos', (s * .56, 2.52, 1.0), (s, .1, 1), [(s * a, b) for a, b in ((-.08, -.04), (.06, .02), (.1, .1), (-.02, .06))], '#2a1638', 1) for s in (1, -1)]; [cu.calca('cabeza', (s * .44, 2.14, 1.0), (s, -.1, .8), ovalo(.08, .05), '#ff9ac4', 1) for s in (1, -1)]
    for s in (1, -1): cu.pieza('cabeza', B.torno(((.12, 0), (.11, .16), (0, .4)), 6, 30), A, t=(s * .34, 2.62, .72), giro=(-6, 0, -s * 22)); cu.pieza('cabeza', B.torno(((.07, 0), (.06, .12), (0, .26)), 6, 30), '#ffb0d0', t=(s * .34, 2.65, .76), giro=(-2, 0, -s * 22))
    for n, z in LEG: cu.par('capsula', n + '_i', (.26, 1.0, z), (.27, .54, z), .19, .14, A, .1).par('capsula', n + '2_i', (.27, .5, z), (.27, .1, z), .13, .125, A, .05)
    ca = nuevo()
    for n, z in LEG: ca.pieza(n + '3_i', B.torno(((.21, 0), (.2, .06), (.15, .2), (.155, .24), (.12, .25)), 12, 30), ('#7af0ff', .25), t=(.27, .0, z + .02), par=True, lustre=1); ca.pieza(n + '3_i', B.dona(.15, .045, 16, 8), ORO, t=(.27, .27, z), par=True, lustre=1); ca.pieza(n + '3_i', B.prisma(tuple(estrella(.09, .5, 5)), .05, .02), '#ffffff', t=(.27, .12, z + .2), par=True, lustre=1); [ca.pieza(n + '3_i', B.pluma(((-.05, 0), (.05, 0), (.08, .16), (0, .3), (-.08, .16)), .04), CR[(q + 2) % 6], t=(.4, .26, z + q * .1), hacia=(.8, .7, q * .3 - .2), par=True, pincel=1) for q in (-1, 0, 1)]
    cr = nuevo()
    for i, k in enumerate(CR): cr.curva('extra_crin', [(0, 2.72 - i * .21, .62 - i * .04), (.2 * (-1) ** i, 2.78 - i * .23, .24 - i * .05), (.34 * (-1) ** i, 2.46 - i * .23, -.08 - i * .02), (.3 * (-1) ** i, 2.2 - i * .2, -.2)], [.17, .23, .17, .03], k, .04, lustre=.8, pincel=.9)
    cp = nuevo(); cp.curva('copete', [(0, 2.74, .74), (.18, 2.88, 1.08), (.32, 2.62, 1.28)], [.15, .15, .02], CR[0], .04, lustre=.8, pincel=.9).curva('copete', [(0, 2.72, .74), (-.16, 2.86, 1.04), (-.3, 2.66, 1.2)], [.13, .12, .02], CR[5], .04, lustre=.8, pincel=.9)
    co = nuevo()
    for i, k in enumerate(CR): x = (i - 2.5) * .085; co.curva(['cola1', 'cola1', 'cola2', 'cola2', 'cola3', 'cola3'], [(x * .4, 1.4, -.74), (x * 1.4, 1.58, -.98), (x * 2, 1.54, -1.26), (x * 2.5, 1.24, -1.54), (x * 2.9, .88, -1.68), (x * 3.3, .52, -1.66), (x * 3.9, .26, -1.48)], [.1, .15, .18, .19, .17, .12, .02], k, .03, lustre=.8, pincel=.9)
    cn = nuevo(); cn.pieza('cuerno', B.torno(((.14, 0), (.11, .34), (.07, .7), (0, 1.1)), 10, 50), ('#ffe27a', .5), t=(0, 2.66, 1.0), giro=(26, 0, 0), lustre=1)
    for i in range(5): cn.pieza('cuerno', B.dona(.125 - i * .02, .024, 14, 6), CR[i], t=(0, 2.76 + i * .17, 1.05 + i * .083), giro=(26, 0, 14), lustre=1)
    cn.pieza('cuerno', B.dona(.17, .05, 16, 8), ORO, t=(0, 2.69, 1.01), giro=(26, 0, 0), lustre=1)
    al = nuevo()
    for f, (n, L0, cs, z) in enumerate(((8, 1.5, ('#ffffff', '#ffe0f4'), 0), (6, 1.0, ('#ffb8e0', '#d8c0ff'), .05), (4, .62, ('#9fe8ff', '#ffe9a0'), .1))):
        for i in range(n):
            k = i / (n - 1); a = math.radians(14 + k * 92); L = L0 * (1 - .42 * k); al.pieza('ala_i', B.pluma(((-.09, 0), (.09, 0), (.15, L * .7), (0, L), (-.15, L * .7)), .05), cs[i % 2], t=(.34 + .1 * (1 - k), 1.6 - k * .06, .14 - k * .34 + z * .2), hacia=(math.cos(a) * .85 + .2, math.sin(math.pi / 2 - a) * -.1 + math.cos(a * .9) * .95, -math.sin(a) * .95 + z), par=True, pincel=.8, lustre=.5)
    al.par('bola', 'ala_i', (.38, 1.58, .12), (.12, .14, .22), '#ffffff', .05); al.pieza('ala_i', B.prisma(tuple(corazon(.13)), .08, .03), ('#ff4a8a', .4), t=(.5, 1.56, .16), giro=(0, 90, 0), par=True, lustre=1)
    se = nuevo(); se.vol = cu.vol
    for s in (1, -1):
        for x, y, z, r, f, k in ((.45, 1.3, -.5, .17, 'e', '#ffb02e'), (.45, 1.06, -.28, .12, 'c', '#ff4a8a'), (.4, 1.46, -.22, .1, 'e', '#46b8ff'), (.44, 1.3, .3, .13, 'c', '#a06cff'), (.42, 1.04, .42, .11, 'e', '#ff5f9e'), (.42, 1.02, -.72, .1, 'c', '#4fd39a')):
            pts = corazon(r) if f == 'c' else estrella(r, .5, 5); se.calca('sello', (s * x, y, z), (s, .1, 0), pts, '#ffffff', 2); se.calca('sello', (s * x, y, z), (s, .1, 0), [(a * .74, b * .74) for a, b in pts], (k, .25), 3)
    si = nuevo(); si.pieza('silla', B.torno(((.0, .1), (.3, .08), (.44, -.02), (.52, -.24), (.48, -.26), (.4, -.06), (0, .02)), 18, 40), '#ff6fae', t=(0, 1.68, .08), esc=(1, 1, .95), lustre=.6, pincel=.8); si.pieza('silla', B.dona(.5, .045, 26, 8), ORO, t=(0, 1.45, .08), esc=(1, 1, .95), lustre=1); si.pieza('silla', B.caja(.5, .24, .1, .05), '#ff9ac8', t=(0, 1.86, -.2), giro=(-14, 0, 0), lustre=.6)
    for i in range(10): a = i * math.pi / 5; si.pieza('silla', B.esfera(.055, 8), ('#ffffff', .3), t=(math.sin(a) * .54, 1.38, .08 + math.cos(a) * .51), lustre=1)
    si.pieza('silla', B.dona(.34, .055, 24, 8), ORO, t=(0, 1.54, .62), giro=(24, 0, 0), lustre=1); si.pieza('silla', B.prisma(tuple(corazon(.15)), .09, .03), ('#46b8ff', .5), t=(0, 1.36, .98), lustre=1)
    si.pieza('tiara', B.dona(.36, .035, 24, 6, 180), ORO, t=(0, 2.7, .72), giro=(-14, 180, 0), lustre=1); [si.pieza('tiara', B.prisma(((-.07, 0), (.07, 0), (0, .2 - abs(i) * .05)), .04, .01), ORO, t=(math.sin(i * .5) * .36, 2.74 - abs(i) * .02, .72 + math.cos(i * .5) * .34 - .34 * 0), giro=(0, math.degrees(i * .5), 0), lustre=1) for i in (-2, -1, 1, 2)]
    return [(cu, 7000), (ca, 0), (cr, 3600), (cp, 700), (co, 5200), (cn, 0), (al, 500), (se, 0), (si, 0)], dict(nombre='unicornio mágico', grieta='#ffe27a')


if __name__ == '__main__':
    for n in sys.argv[1:] or ('kaiju16', 'magico'):
        ps, x = dict(kaiju16=kolosar, magico=magico)[n](); print(n, junta(f'../public/modelos/{n}.mag', ps, **x), flush=True)
