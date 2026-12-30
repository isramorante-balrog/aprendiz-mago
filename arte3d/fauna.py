"""Dinosaurios (vivos y en huesos), dragón, corcel, ballena, pez, amigo espacial y Chispa."""
import math
import sys
import numpy as np
import bloques as B
from formas import *
from formato import rgb
from kaijus import bipedo, ojos, dientes
from personas import base, cara, sombrero_mago, varita
from sdf import Cuerpo

ORO = '#f5b82e'
DINO = dict(cad=.95, pec=1.32, cab=1.72, man=(1.86, .3), hom=(.42, 1.4, .3), cod=(.56, 1.16, .5), mun=(.54, 1.0, .72), pier=.42, cola=((.95, -.5), (.95, -1.0), (1.02, -1.5), (1.12, -2.0)))


def ojo_vivo(c, x, y, z, r, iris, mira=(.7, .1, 1)):
    for s in (1, -1):
        m = (s * mira[0], mira[1], mira[2]); q = s * x
        c.calca('ojos', (q, y, z), m, ovalo(r * 1.22, r * 1.28), '#2a1638', 1); c.calca('ojos', (q, y, z), m, ovalo(r, r * 1.08), '#fffdf0', 2); c.calca('ojos', (q - s * r * .1, y, z), m, ovalo(r * .72, r * .84), (iris, .3), 3); c.calca('ojos', (q - s * r * .1, y, z), m, ovalo(r * .3, r * .62), '#1e1030', 4); c.calca('ojos', (q - .3 * r, y + .36 * r, z), m, ovalo(r * .26, r * .26), ('#ffffff', 1), 5)


def dino(tipo):
    c = bipedo(**DINO); A, P, R, I = dict(rex=('#58b04a', '#eaf5b0', '#2f7a45', '#ffb02e'), espino=('#e8703a', '#ffe8b8', '#a83a5a', '#7af0c0'), raptor=('#3fa0c8', '#dcf6ff', '#ff7ab0', '#ffe04a'), estego=('#8a6ad8', '#f0e4ff', '#5a3aa8', '#ffd04a'))[tipo]
    c.material(grieta=0, lustre=.25, pincel=1)
    c.bola('cadera', (0, 1.0, -.12), (.52, .46, .56), A, .15).bola('lomo', (0, 1.16, .06), (.5, .44, .46), A, .15).bola('pecho', (0, 1.4, .18), (.46, .42, .42), A, .15).capsula('pecho', (0, 1.5, .16), (0, 1.86, .2), .36, .38, A, .14)
    c.bola('lomo', (0, 1.12, .3), (.36, .5, .34), P, .06)
    c.bola('cabeza', (0, 2.42, .12), (.62, .52, .58), A, .1).bola('cabeza', (0, 2.24, .68), (.48, .3, .56), A, .16); c.bola('cabeza', (0, 1.98, .82), (.5, .1, .56), '#7a1f3a', .02, modo='quita'); c.bola('mandibula', (0, 1.88, .6), (.42, .14, .56), P, .06); c.bola('mandibula', (0, 1.99, .62), (.3, .06, .4), '#ff7a86', .02)
    if tipo != 'estego': dientes(c, 9, 2.04, 1.08, .4, .13, hueso='cabeza', curva=.5, r=.05); dientes(c, 7, 1.98, 1.02, .34, .1, hueso='mandibula', arriba=True, curva=.42, r=.045)
    ojo_vivo(c, .42, 2.52, .5, .17, I); c.par('capsula', 'cabeza', (.24, 2.74, .56), (.6, 2.76, .32), .07, .09, R, .05); [c.calca('cabeza', (s * .15, 2.42, 1.2), (s * .3, .5, 1), ovalo(.045, .035), '#2a1638', 1) for s in (1, -1)]
    c.par('capsula', 'brazo_i', (.42, 1.42, .28), (.56, 1.18, .48), .13, .11, A, .08).par('capsula', 'antebrazo_i', (.56, 1.16, .5), (.54, 1.02, .7), .1, .1, A, .05).par('bola', 'mano_i', (.54, .99, .76), (.12, .11, .13), A, .04)
    for q in (-.06, .06): c.pieza('mano_i', B.cristal(.04, .13, 4, 1), '#fff4dc', t=(.54 + q, .96, .84), hacia=(0, -.6, 1), par=True)
    c.par('bola', 'muslo_i', (.44, .8, -.02), (.3, .42, .38), A, .12).par('capsula', 'pierna_i', (.47, .5, .06), (.48, .2, -.04), .2, .15, A, .08).par('bola', 'pie_i', (.49, .12, .14), (.24, .13, .38), A, .06)
    for x in (.34, .49, .64): c.pieza('pie_i', B.cristal(.075, .2, 4, 3), '#fff4dc', t=(x, .09, .46), hacia=(0, -.1, 1), par=True)
    c.curva(['cola1', 'cola2', 'cola3', 'cola3'], [(0, 1.0, -.5), (0, .96, -1.0), (0, 1.02, -1.5), (0, 1.16, -2.1)], [.42, .3, .19, .05], A, .15)
    if tipo == 'espino':
        v = tuple([(-.55, 0)] + [(-.55 + i * .11, .42 + .62 * math.sin(math.pi * (i + .5) / 10.5) - (.09 if i % 2 else 0)) for i in range(11)] + [(.55, 0)])
        c.pieza('lomo', B.prisma(v, .12, .04), R, t=(0, 1.36, -.42), giro=(0, -90, 0), pincel=1); [c.pieza('lomo', B.torno(((.05, 0), (.03, .4 + .6 * math.sin(math.pi * (i + .5) / 5)), (0, .5 + .6 * math.sin(math.pi * (i + .5) / 5))), 6), '#ffb84a', t=(0, 1.36, -.02 - i * .2), giro=(0, 0, 0)) for i in range(5)]
    elif tipo == 'raptor':
        for i, k in enumerate((R, '#ffe04a', '#8a5ad6')): c.pieza('cabeza', B.pluma(((-.08, 0), (.08, 0), (.12, .4), (0, .7), (-.12, .4)), .07), k, t=(0, 2.84 - i * .1, .1 - i * .22), giro=(-24 - i * 26, 0, 0), pincel=1)
        for s in (-1, 0, 1): c.pieza('cola3', B.pluma(((-.07, 0), (.07, 0), (.12, .5), (0, .8), (-.12, .5)), .05), (R, '#ffe04a', '#8a5ad6')[s + 1], t=(0, 1.12, -1.95), hacia=(s * .5, .25, -1), pincel=1)
    elif tipo == 'estego':
        for i, (h, y, z, r) in enumerate((('cabeza', 2.78, -.3, .26), ('pecho', 2.0, -.16, .34), ('lomo', 1.62, -.34, .46), ('cadera', 1.4, -.6, .5), ('cola1', 1.26, -.94, .38), ('cola2', 1.14, -1.28, .26))):
            for s in (1, -1): c.pieza(h, B.prisma(((-r * .3, 0), (-r * .62, r * .7), (0, r * 1.5), (r * .62, r * .7), (r * .3, 0)), .1, .04), '#ff9a4a' if i % 2 else '#ffc04a', t=(s * .12, y - .06, z), giro=(-16 - i * 9, 90, 0), hacia=None, pincel=1)
        for s in (1, -1): [c.pieza('cola3', B.cristal(.07, .5, 6, 1), '#fff4dc', t=(0, 1.1, -1.7 - q * .28), hacia=(s, .5, -.3)) for q in (0, 1)]
    else:
        for i, (h, y, z) in enumerate((('cabeza', 2.9, -.04), ('cabeza', 2.72, -.36), ('pecho', 1.98, -.2), ('lomo', 1.62, -.36), ('cadera', 1.42, -.56), ('cola1', 1.32, -.86), ('cola2', 1.2, -1.2), ('cola3', 1.16, -1.6))): c.pieza(h, B.prisma(((-.16, 0), (.16, 0), (.05, .24), (-.05, .26)), .08, .03), '#ffab2e', t=(0, y - .06, z), giro=(-20 - i * 9, 90, 0), pincel=1)
    for x, y, z, r in ((.4, 1.4, -.3, .1), (.42, 1.1, -.44, .12), (.3, 1.6, -.1, .08), (.5, 2.66, -.1, .1), (.44, 2.4, -.34, .11)):
        for s in (1, -1): c.calca('cabeza' if y > 2.2 else 'lomo', (s * x, y, z), (s * 1, .4, z), ovalo(r, r * .85), R, 1)
    return c, dict(nombre=tipo, grieta='#ffe27a')


def fosil():
    """Las mismas articulaciones que los dinosaurios vivos, pero en huesos."""
    c = bipedo(**DINO); H, H2, K = '#fbf0d6', '#e0c89a', '#3a2550'; q = dict(lustre=.35, pincel=1)
    hu = lambda h, a, b, r, par=False, col=H: [c.pieza(h, B.torno(((r * .7, 0), (r * .55, .15 * L), (r * .55, .85 * L), (r * .7, L)), 10), col, t=a, hacia=d, par=par, **q) or c.pieza(h, B.esfera(r, 12), col, t=p, par=par, **q) for a, b in [(np.array(a, float), np.array(b, float))] for d in [b - a] for L in [float(round(np.linalg.norm(d), 3))] for p in (a, b)]
    c.bola('cadera', (0, .98, -.1), .1, H, .02)
    for i, (h, y, z) in enumerate((('cadera', 1.14, -.4), ('cadera', 1.2, -.2), ('lomo', 1.28, .0), ('lomo', 1.38, .12), ('pecho', 1.52, .16), ('pecho', 1.68, .16), ('pecho', 1.84, .16), ('cola1', 1.02, -.62), ('cola1', .98, -.82), ('cola2', .96, -1.04), ('cola2', .98, -1.24), ('cola3', 1.02, -1.46), ('cola3', 1.07, -1.66), ('cola3', 1.12, -1.86))):
        k = 1 if i < 7 else 1 - (i - 6) * .08; c.pieza(h, B.esfera(.13 * k, 12), H, t=(0, y, z), esc=(1.2, .8, .8), **q); c.pieza(h, B.cristal(.06 * k, .26 * k, 4, i), H2, t=(0, y + .06, z), hacia=(0, 1, -.4), **q)
    for i, (h, y, z, r) in enumerate((('lomo', 1.18, .0, .36), ('lomo', 1.3, .12, .4), ('pecho', 1.44, .22, .4), ('pecho', 1.58, .24, .34))): c.pieza(h, B.dona(r, .05, 22, 8), H, t=(0, y - .1, z + .16), giro=(66, 0, 0), esc=(1, 1, 1), **q)
    c.pieza('cadera', B.prisma(((-.4, .1), (.4, .1), (.34, -.2), (.12, -.08), (-.12, -.08), (-.34, -.2)), .16, .05), H, t=(0, 1.02, -.1), **q)
    hu('muslo_i', (.36, .9, -.02), (.46, .52, .06), .12, True); hu('pierna_i', (.47, .48, .06), (.48, .2, -.04), .1, True)
    for x in (.36, .49, .62): hu('pie_i', (.49, .12, .0), (x, .08, .36), .06, True); c.pieza('pie_i', B.cristal(.06, .18, 4, 3), H2, t=(x, .08, .4), hacia=(0, -.1, 1), par=True, **q)
    hu('brazo_i', (.38, 1.42, .28), (.55, 1.18, .48), .07, True); hu('antebrazo_i', (.56, 1.16, .5), (.54, 1.02, .7), .055, True)
    for x in (.49, .59): c.pieza('mano_i', B.cristal(.04, .16, 4, 1), H2, t=(x, .98, .76), hacia=(0, -.5, 1), par=True, **q)
    c.bola('cabeza', (0, 2.42, .12), (.58, .48, .54), H, .1, lustre=.35, pincel=1).bola('cabeza', (0, 2.24, .68), (.44, .26, .54), H, .16, lustre=.35, pincel=1); c.par('bola', 'cabeza', (.4, 2.5, .5), (.2, .2, .22), K, .02, modo='quita'); c.par('bola', 'cabeza', (.14, 2.4, 1.2), (.08, .07, .12), K, .02, modo='quita'); c.par('bola', 'cabeza', (.6, 2.2, .3), (.12, .16, .2), K, .02, modo='quita')
    c.par('bola', 'ojos', (.4, 2.5, .5), .06, ('#7affd8', 1), .01); c.caja('mandibula', (0, 1.88, .62), (.36, .06, .48), H, .06, .02, lustre=.35, pincel=1)
    dientes(c, 9, 2.04, 1.06, .36, .15, '#ffffff', curva=.5, r=.05); dientes(c, 7, 1.92, 1.02, .32, .13, '#ffffff', 'mandibula', True, .42, .045)
    return c, dict(nombre='fósil', grieta='#7affd8')


def dragon():
    c = bipedo(cad=.8, pec=1.2, cab=1.62, man=(1.82, .3), hom=(.6, 1.42, .06), cod=(.94, 1.1, .16), mun=(1.02, .72, .32), pier=.4)
    c.hueso('ala_i', 'pecho', (.24, 1.56, -.3)).hueso('ala_d', 'pecho', (-.24, 1.56, -.3))
    A, P, O, M = '#e0403f', '#ffe0a0', ORO, '#ff9a3a'; c.material(grieta=0, lustre=.5, pincel=1)
    c.bola('cadera', (0, .84, -.02), (.52, .42, .48), A, .15).bola('pecho', (0, 1.28, .02), (.58, .46, .46), A, .15).capsula('pecho', (0, 1.5, .06), (0, 1.84, .1), .4, .38, A, .14); c.bola('lomo', (0, 1.06, .26), (.38, .56, .32), P, .05)
    c.bola('cabeza', (0, 2.38, .08), (.68, .54, .56), A, .1).bola('cabeza', (0, 2.18, .56), (.5, .3, .5), A, .16); c.bola('cabeza', (0, 1.98, .72), (.5, .1, .5), '#7a1f3a', .02, modo='quita'); c.bola('mandibula', (0, 1.86, .48), (.46, .15, .52), P, .06)
    dientes(c, 7, 2.05, .9, .4, .13, curva=.44, r=.05); ojo_vivo(c, .4, 2.46, .44, .19, '#5ae08a', (.55, .1, 1)); c.par('capsula', 'cabeza', (.2, 2.72, .52), (.62, 2.8, .26), .07, .1, '#a82a3f', .05)
    [c.calca('cabeza', (s * .16, 2.36, 1.0), (s * .3, .6, 1), ovalo(.055, .045), '#5a1230', 1) for s in (1, -1)]
    c.par('curva', 'cabeza', [(.4, 2.76, -.1), (.66, 3.1, -.3), (.7, 3.46, -.24), (.6, 3.66, -.1)], [.17, .13, .08, .02], O, .03, lustre=.9); c.par('curva', 'cabeza', [(.64, 2.3, -.2), (.92, 2.4, -.4), (1.0, 2.6, -.46)], [.13, .09, .02], O, .03, lustre=.9)
    for y in range(4): c.calca('lomo', (0, .82 + y * .2, .5), (0, 0, 1), raya(.26, .022), '#e0a84a', 1)
    c.par('capsula', 'brazo_i', (.58, 1.42, .06), (.92, 1.12, .15), .21, .17, A, .1).par('capsula', 'antebrazo_i', (.94, 1.1, .16), (1.02, .78, .3), .16, .19, A, .06).par('bola', 'mano_i', (1.03, .68, .36), (.22, .2, .23), A, .05)
    for a in (-.12, 0, .12): c.pieza('mano_i', B.cristal(.05, .2, 4, 1), O, t=(1.03 + a, .6, .5), hacia=(0, -.6, 1), par=True, lustre=.9)
    c.par('bola', 'muslo_i', (.42, .66, .02), (.28, .34, .32), A, .1).par('capsula', 'pierna_i', (.44, .42, .05), (.45, .18, 0), .19, .18, A, .08).par('bola', 'pie_i', (.46, .13, .14), (.24, .14, .36), A, .06)
    for x in (.32, .46, .6): c.pieza('pie_i', B.cristal(.065, .18, 4, 3), O, t=(x, .1, .44), hacia=(0, -.1, 1), par=True, lustre=.9)
    c.curva(['cola1', 'cola2', 'cola3', 'cola3'], [(0, .7, -.35), (0, .52, -.8), (0, .44, -1.2), (0, .66, -1.62)], [.34, .25, .17, .07], A, .14); c.pieza('cola3', B.prisma(((0, .4), (.32, .0), (.1, .04), (0, -.16), (-.1, .04), (-.32, 0)), .12, .04), O, t=(0, .76, -1.68), giro=(-40, 0, 0), lustre=.9)
    for i, (h, y, z) in enumerate((('cabeza', 2.86, -.06), ('cabeza', 2.62, -.42), ('pecho', 1.94, -.3), ('pecho', 1.66, -.4), ('cadera', 1.14, -.46), ('cola1', .96, -.7), ('cola2', .72, -1.02), ('cola3', .6, -1.34))): c.pieza(h, B.cristal(.11, .32, 4, i), O, t=(0, y - .06, z), hacia=(0, 1, -.7), lustre=.9)
    al = ((0, .1), (.5, .92), (1.2, 1.28), (2.1, 1.1), (1.86, .74), (1.9, .34), (1.46, .4), (1.26, -.02), (.86, .16), (.56, -.26), (.24, -.06)); c.pieza('ala_i', B.prisma(al, .07, .025), M, t=(.22, 1.5, -.36), giro=(0, 22, 0), par=True, pincel=1, lustre=.2)
    for a, b in (((0, 0), (1.2, 1.28)), ((1.2, 1.28), (2.12, 1.1)), ((1.2, 1.28), (1.9, .34)), ((1.2, 1.28), (1.26, 0)), ((1.2, 1.28), (.56, -.26))):
        d = np.array((b[0] - a[0], b[1] - a[1], 0.)); L = round(float(np.linalg.norm(d)), 3); r = .085 if a == (0, 0) else .045; x = B.mueve(B.torno(((r, 0), (r * .6, L * .97), (0, L)), 8), (a[0], a[1], 0), hacia=tuple(d)); c.pieza('ala_i', x, A, t=(.22, 1.5, -.35), giro=(0, 22, 0), par=True)
    return c, dict(nombre='dragón', grieta='#ffb04a')


def corcel():
    """Unicornio de cuatro patas para galopar."""
    c = Cuerpo(); c.hueso('raiz', None, (0, 0, 0)).hueso('cadera', 'raiz', (0, 1.15, -.35)).hueso('pecho', 'cadera', (0, 1.2, .4)).hueso('cuello', 'pecho', (0, 1.45, .6)).hueso('cabeza', 'cuello', (0, 2.05, .8)).hueso('ojos', 'cabeza', (0, 2.36, 1.1)).hueso('extra_crin', 'cuello', (0, 2.2, .4)).hueso('cola1', 'cadera', (0, 1.36, -.8)).hueso('cola2', 'cola1', (0, 1.1, -1.25))
    for s, l in ((1, '_i'), (-1, '_d')):
        for n, z in (('del', .55), ('tra', -.55)): c.hueso(n + l, 'pecho' if n == 'del' else 'cadera', (s * .26, .98, z)).hueso(n + '2' + l, n + l, (s * .27, .5, z))
    A, P, CR = '#fbf6ff', '#ead8ff', ('#ff7ab8', '#ffb84a', '#7af0c0', '#5ac8ff', '#a87aff'); c.material(grieta=0, lustre=.4, pincel=.5)
    c.bola('cadera', (0, 1.2, -.4), (.46, .44, .5), A, .2).bola('pecho', (0, 1.24, .32), (.44, .44, .5), A, .2); c.capsula('cuello', (0, 1.42, .55), (0, 2.0, .72), .34, .28, A, .15)
    c.bola('cabeza', (0, 2.3, .82), (.52, .46, .48), A, .1).bola('cabeza', (0, 2.12, 1.22), (.34, .28, .34), P, .14); c.calca('cabeza', (0, 2.0, 1.45), (0, -.1, 1), sonrisa(.13, .09), '#a03a6a', 1); [c.calca('cabeza', (s * .13, 2.2, 1.5), (s * .3, .1, 1), ovalo(.03, .04), '#a06ab0', 1) for s in (1, -1)]
    ojo_vivo(c, .4, 2.36, 1.05, .16, '#a06af0', (.7, .05, 1)); [c.calca('ojos', (s * .56, 2.5, 1.0), (s, .1, 1), [(s * a, b) for a, b in ((-.08, -.04), (.06, .02), (.1, .1), (-.02, .06))], '#2a1638', 1) for s in (1, -1)]
    c.pieza('cabeza', B.torno(((.12, 0), (.09, .3), (.06, .6), (0, .92)), 10, 50), ('#ffd84a', .5), t=(0, 2.66, 1.0), giro=(26, 0, 0), lustre=1); [c.pieza('cabeza', B.dona(.105 - i * .02, .018, 14, 6), '#f0982b', t=(0, 2.76 + i * .17, 1.05 + i * .083), giro=(26, 0, 14)) for i in range(4)]
    for s in (1, -1): c.pieza('cabeza', B.torno(((.12, 0), (.11, .16), (0, .4)), 6, 30), A, t=(s * .34, 2.62, .72), giro=(-6, 0, -s * 22))
    for i, k in enumerate(CR): c.curva('extra_crin' if i else 'cabeza', [(0, 2.78 - i * .2, .72 - i * .08), (.16 * (-1) ** i, 2.8 - i * .24, .36 - i * .08), (.24 * (-1) ** i, 2.5 - i * .24, .02 - i * .04)], [.18, .2, .03], k, .05, lustre=.8, pincel=.8)
    c.curva('cabeza', [(0, 2.74, .86), (.14, 2.8, 1.12), (.24, 2.56, 1.24)], [.13, .13, .02], CR[0], .04, lustre=.8)
    for i, k in enumerate(CR): x = (i - 2) * .08; c.curva(['cola1', 'cola2', 'cola2'], [(x * .4, 1.4, -.8), (x * 1.6, 1.44, -1.2), (x * 2.6, .98, -1.5), (x * 3.4, .5, -1.7)], [.09, .15, .13, .02], k, .04, lustre=.8, pincel=.8)
    for n, z in (('del', .55), ('tra', -.55)): c.par('capsula', n + '_i', (.26, 1.0, z), (.27, .54, z), .19, .14, A, .1).par('capsula', n + '2_i', (.27, .5, z), (.27, .2, z), .13, .13, A, .05).par('capsula', n + '2_i', (.27, .18, z), (.27, .08, z + .02), .15, .18, ORO, .02, lustre=1); c.par('dona', n + '2_i', (.27, .27, z), .1, .08, '#ffffff', .03)
    c.bola('pecho', (0, 1.6, .1), (.34, .1, .36), '#ff8ac0', .02); c.par('bola', 'pecho', (.4, 1.3, .1), (.1, .24, .3), '#ff8ac0', .02); c.dona('cuello', (0, 1.56, .6), .33, .05, ORO, .01, (20, 0, 0), lustre=1); c.pieza('cuello', B.prisma(tuple(corazon(.12)), .08, .03), ('#ff4a8a', .5), t=(0, 1.42, .96), lustre=1)
    return c, dict(nombre='corcel')


def ballena():
    c = Cuerpo(); c.hueso('raiz', None, (0, 0, 0)).hueso('cuerpo', 'raiz', (0, 1, 0)).hueso('ojos', 'cuerpo', (0, 1.0, 1.2)).hueso('cola1', 'cuerpo', (0, 1.1, -1.5)).hueso('cola2', 'cola1', (0, 1.4, -2.6)).hueso('ala_i', 'cuerpo', (1.1, .6, .4)).hueso('ala_d', 'cuerpo', (-1.1, .6, .4))
    A, P = '#3a6fd0', '#e4f6ff'; c.material(grieta=0, lustre=.8, pincel=1)
    c.bola('cuerpo', (0, 1.1, .2), (1.45, 1.15, 1.9), A, .1).bola('cuerpo', (0, .55, .5), (1.2, .7, 1.7), P, .06); c.curva(['cola1', 'cola2', 'cola2'], [(0, 1.1, -1.3), (0, 1.2, -2.1), (0, 1.5, -2.8), (0, 1.8, -3.2)], [.9, .55, .3, .14], A, .3)
    c.par('curva', 'cola2', [(0, 1.74, -3.1), (.5, 1.9, -3.5), (1.1, 2.0, -3.8)], [.2, .26, .05], A, .1); c.par('curva', 'ala_i', [(1.1, .6, .5), (1.8, .34, .2), (2.3, .3, -.4)], [.26, .3, .06], A, .12)
    for i in range(-3, 4): c.calca('cuerpo', (i * .22, .2, 1.8), (i * .2, -.5, 1), [(a * .14, b * 4) for a, b in raya(.2, .1)] if 0 else ovalo(.025, .4), '#a8cbe8', 1)
    ojo_vivo(c, 1.1, 1.05, 1.2, .2, '#5ad0ff', (1, .1, .7)); [c.calca('cuerpo', (s * .7, .62, 1.7), (s * .5, 0, 1), sonrisa(.34, .12), '#1f3f8a', 1) for s in (1, -1)]; [c.calca('cuerpo', (s * 1.2, .8, 1.0), (s, 0, .7), ovalo(.14, .08), '#ff9ab0', 1) for s in (1, -1)]
    for x, y, z, r in ((.5, 2.1, .6, .12), (-.4, 2.15, 0, .16), (.2, 2.2, -.5, .1), (.8, 1.8, -.2, .1)): c.calca('cuerpo', (x, y, z), (x, 1, z), ovalo(r, r), '#8ab8f8', 1)
    return c, dict(nombre='ballena')


def pez():
    c = Cuerpo(); c.hueso('raiz', None, (0, 0, 0)).hueso('cuerpo', 'raiz', (0, .4, 0)).hueso('ojos', 'cuerpo', (0, .48, .3)).hueso('cola1', 'cuerpo', (0, .4, -.35)); A, W = '#ff8a2b', '#ffffff'; c.material(grieta=0, lustre=.8, pincel=.8)
    c.bola('cuerpo', (0, .4, 0), (.28, .36, .5), A, .05); c.bola('cuerpo', (0, .4, .06), (.4, .5, .09), W, .02, modo='pinta'); c.bola('cola1', (0, .4, -.42), (.12, .16, .16), A, .06)
    c.pieza('cola1', B.prisma(((0, .1), (.3, .32), (.24, 0), (.3, -.32), (0, -.1)), .06, .02), A, t=(0, .4, -.5), giro=(0, 90, 0), pincel=1); c.pieza('cuerpo', B.prisma(((-.2, 0), (.24, 0), (.0, .26), (-.18, .2)), .06, .02), A, t=(0, .7, -.06), giro=(0, 90, 0), pincel=1); c.pieza('cuerpo', B.prisma(((0, 0), (.24, .1), (.26, -.1)), .05, .02), A, t=(.22, .34, .06), giro=(0, 50, -20), par=True, pincel=1)
    ojo_vivo(c, .2, .5, .32, .1, '#3a8ad0', (.9, .1, .8)); c.calca('cuerpo', (0, .3, .46), (0, 0, 1), sonrisa(.08, .06), '#a03a2a', 1)
    return c, dict(nombre='pez')


def alien():
    c = base(); A, P = '#7ae05a', '#d8ffb0'
    c.bola('cabeza', (0, 1.95, 0), (.76, .6, .58), A, .05); c.bola('pecho', (0, 1.1, 0), (.28, .28, .24), A, .08).bola('cadera', (0, .84, 0), (.32, .24, .28), A, .1).bola('cadera', (0, .94, .14), (.22, .26, .18), P, .03)
    c.par('capsula', 'brazo_i', (.28, 1.22, 0), (.55, 1.0, .02), .1, .09, A, .06).par('capsula', 'antebrazo_i', (.56, .99, .02), (.67, .77, .05), .09, .11, A, .05).par('bola', 'mano_i', (.7, .69, .07), (.15, .15, .15), P, .04); c.par('capsula', 'muslo_i', (.18, .72, 0), (.2, .44, .02), .14, .11, A, .06).par('capsula', 'pierna_i', (.2, .42, .02), (.21, .2, 0), .11, .12, A, .04).par('bola', 'pie_i', (.22, .12, .08), (.2, .12, .27), P, .05)
    for x, y, r in ((0, 2.08, .24), (.42, 1.92, .17), (-.42, 1.92, .17)):
        m = (x * .9, .05, 1); c.calca('ojos', (x, y, .5), m, ovalo(r * 1.14, r * 1.14), '#1f4a2a', 1); c.calca('ojos', (x, y, .5), m, ovalo(r, r), '#ffffff', 2); c.calca('ojos', (x, y - .01, .5), m, ovalo(r * .6, r * .66), '#7a3fd0', 3); c.calca('ojos', (x, y - .01, .5), m, ovalo(r * .3, r * .36), '#1e1030', 4); c.calca('ojos', (x - r * .25, y + r * .3, .5), m, ovalo(r * .24, r * .24), ('#ffffff', 1), 5)
    c.calca('boca', (0, 1.66, .5), (0, -.1, 1), sonrisa(.18, .15), '#1f5a2a', 1); c.calca('boca', (0, 1.58, .5), (0, -.1, 1), ovalo(.09, .04), '#ff8aa8', 2)
    for s, l in ((1, '_i'), (-1, '_d')): c.curva('extra_col' + l, [(s * .4, 2.38, 0), (s * .52, 2.8, .02), (s * .72, 3.0, .1)], [.06, .045, .04], A, .03); c.bola('extra_col' + l, (s * .74, 3.02, .1), .11, ('#ff8af0', .8), .01)
    for x, y, z, r in ((.4, 2.4, .26, .08), (-.5, 2.3, .24, .06), (.6, 2.2, .1, .07), (-.24, 2.48, .2, .05)): c.calca('cabeza', (x, y, z), (x, .6, z), ovalo(r, r), '#4ab03a', 1)
    return c, dict(nombre='amigo espacial')


def chispa():
    """El búho mago que acompaña al niño."""
    c = base(); A, A2, P = '#2fb0a4', '#1f8f8a', '#d6f7e4'; c.material(grieta=0, lustre=.25, pincel=1)
    c.bola('cadera', (0, .84, 0), (.52, .48, .46), A, .15).bola('pecho', (0, 1.16, 0), (.5, .44, .44), A, .15).bola('cabeza', (0, 1.84, 0), (.78, .62, .62), A, .1); c.bola('cadera', (0, .86, .2), (.38, .44, .32), P, .04)
    for y, n in ((1.06, 3), (.88, 4), (.7, 3)): [c.calca('cadera', ((i - (n - 1) / 2) * .17, y, .5), ((i - (n - 1) / 2) * .3, 0, 1), sonrisa(.07, .06), '#7ad8b8', 1) for i in range(n)]
    for s in (1, -1): c.bola('cabeza', (s * .3, 1.92, .4), (.34, .36, .28), '#f4fff8', .03)
    cara(c, P, '#5a35c0', '#b890ff', A2, y=1.92, z=.66, tam=1.12, gesto='', x0=.28)
    c.pieza('cabeza', B.torno(((.16, 0), (.12, .14), (0, .3)), 6, 40), '#ffa02e', t=(0, 1.78, .64), giro=(112, 0, 0), lustre=.7); c.pieza('boca', B.torno(((.12, 0), (.08, .1), (0, .18)), 6, 40), '#e8801e', t=(0, 1.69, .62), giro=(120, 0, 0), lustre=.7)
    c.par('curva', ['brazo_i', 'antebrazo_i', 'mano_i'], [(.4, 1.24, 0), (.6, 1.0, .02), (.7, .76, .06), (.72, .54, .1)], [.2, .22, .18, .06], A2, .08); [c.pieza('mano_i', B.pluma(((-.07, 0), (.07, 0), (.08, .2), (0, .32), (-.08, .2)), .06), A2, t=(.7 + q * .08, .74, .06), hacia=(q * .3, -1, .2), par=True, pincel=1) for q in (-1, 0, 1)]
    c.par('bola', 'pie_i', (.2, .3, .06), (.12, .2, .12), '#ffa02e', .04); [c.par('capsula', 'pie_i', (.2, .1, .06), (.2 + q * .12, .07, .3), .09, .07, '#ffa02e', .03) for q in (-1, 0, 1)]
    c.curva(['cola1', 'cola2'], [(0, .66, -.34), (0, .46, -.6), (0, .36, -.86)], [.2, .2, .08], A2, .1); sombrero_mago(c, '#4a3cc0'); varita(c)
    for s in (1, -1): c.pieza('cabeza', B.pluma(((-.08, 0), (.1, 0), (.12, .3), (0, .46), (-.1, .24)), .08), A2, t=(s * .64, 2.2, .12), giro=(0, 0, -s * 42), pincel=1)
    return c, dict(nombre='Chispa')


FAUNA = dict(rex=lambda: dino('rex'), espino=lambda: dino('espino'), raptor=lambda: dino('raptor'), estego=lambda: dino('estego'), fosil=fosil, dragonazo=dragon, corcel=corcel, ballena=ballena, pez=pez, alien=alien, chispa=chispa)
if __name__ == '__main__':
    for n in sys.argv[1:] or FAUNA:
        c, x = FAUNA[n](); print(n, c.guarda(f'../public/modelos/{n}.mag', 4000 if n == 'pez' else 10000, 60 if n == 'pez' else 115, **x), flush=True)
