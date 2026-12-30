"""Los kaijus: criaturas de piedra, tormenta, raíz o coral con proporción chibi y mirada fiera."""
import math
import sys
import numpy as np
import bloques as B
from formas import *
from sdf import Cuerpo


def bipedo(cad=.72, pec=1.12, cab=1.45, man=(1.62, .35), hom=(.62, 1.3, 0), cod=(1.0, .98, .08), mun=(1.16, .58, .22), pier=.36, cola=((.55, -.45), (.42, -.8), (.34, -1.15), (.34, -1.5))):
    """Esqueleto común: las mismas animaciones sirven para todos."""
    c = Cuerpo()
    c.hueso('raiz', None, (0, 0, 0)).hueso('cadera', 'raiz', (0, cad, 0)).hueso('lomo', 'cadera', (0, cad + .16, 0)).hueso('pecho', 'lomo', (0, pec, 0))
    c.hueso('cabeza', 'pecho', (0, cab, 0)).hueso('mandibula', 'cabeza', (0, man[0], man[1])).hueso('ojos', 'cabeza', (0, cab + .6, .5))
    for s, l in ((1, '_i'), (-1, '_d')):
        c.hueso('brazo' + l, 'pecho', (s * hom[0], hom[1], hom[2])).hueso('antebrazo' + l, 'brazo' + l, (s * cod[0], cod[1], cod[2])).hueso('mano' + l, 'antebrazo' + l, (s * mun[0], mun[1], mun[2]))
        c.hueso('muslo' + l, 'cadera', (s * pier, cad - .04, 0)).hueso('pierna' + l, 'muslo' + l, (s * pier * 1.1, cad * .52, .05)).hueso('pie' + l, 'pierna' + l, (s * pier * 1.12, .13, 0))
    for i, (y, z) in enumerate(cola):
        c.hueso(f'cola{i + 1}', 'cadera' if i == 0 else f'cola{i}', (0, y, z))
    return c


def ojos(c, x, y, z, w, h, color='#ffd23a', mira=(.25, .05, 1), pupila='#2a0f1e', caida=.6, fondo='#1a0f24', raja=True):
    """Ojos de anime de villano: cuenca oscura, iris que brilla, pupila de raja y destello."""
    c.calca('cabeza', (x, y, z), mira, ojo_malo(w * 1.28, h * 1.4, caida), fondo, 1, par=True)
    c.calca('ojos', (x, y, z), mira, ojo_malo(w, h, caida), (color, 1), 2, par=True)
    if pupila:
        c.calca('ojos', (x - w * .12, y - h * .08, z), mira, ovalo(w * (.16 if raja else .4), h * (.62 if raja else .45)), pupila, 3, par=True)
        c.calca('ojos', (x + w * .2, y + h * .12, z), mira, ovalo(w * .13, h * .16, 10), ('#ffffff', 1), 4, par=True)


def dientes(c, n, y, z, ancho, largo, color='#f7ead0', hueso='cabeza', arriba=False, curva=.25, r=.06):
    """Hilera de colmillos que sigue la curva de la boca."""
    for i in range(n):
        k = (i / (n - 1) * 2 - 1) if n > 1 else 0
        x = k * ancho; zz = z - curva * k * k
        L = largo * (1.35 if abs(abs(k) - .6) < .22 else 1)
        c.pieza(hueso, B.cristal(r, round(L, 3), 4, i), color, t=(x, y, zz), hacia=(k * .15, 1 if arriba else -1, .12), lustre=.5, pincel=.2)


def obsidron():
    """Titán de vidrio volcánico: máscara de roca y corona de astillas."""
    c = bipedo(hom=(.72, 1.35, 0), cod=(1.12, .95, .1), mun=(1.25, .55, .28))
    N, N2, M, X, X2 = '#2b2440', '#3b3158', '#6e5c94', '#5a48a0', '#7a64c8'; A = ('#ffce3a', 1)
    c.material(grieta=.95, lustre=.45, pincel=.6)
    c.bola('cadera', (0, .74, -.02), (.46, .32, .4), N, .15).bola('pecho', (0, 1.12, -.06), (.66, .42, .5), N2, .2)
    c.bola('cabeza', (0, 2.02, -.08), (.86, .72, .7), N2, .12)
    c.material(grieta=.0, lustre=.5, pincel=.9)
    c.caja('cabeza', (0, 2.12, .42), (.66, .42, .28), M, .14, .06, (6, 0, 0))
    c.par('caja', 'cabeza', (.34, 2.42, .66), (.36, .1, .14), '#8573b0', .05, .05, (14, 10, 20))
    c.caja('mandibula', (0, 1.6, .42), (.6, .17, .3), '#57477a', .09, .04, (-8, 0, 0))
    c.bola('cabeza', (0, 1.8, .62), (.5, .1, .3), ('#ff6a1a', .9), .02, modo='quita')
    dientes(c, 7, 1.86, .74, .46, .16, r=.065); dientes(c, 6, 1.7, .74, .42, .14, hueso='mandibula', arriba=True, r=.06)
    ojos(c, .3, 2.2, .7, .19, .13, '#ffce3a')
    c.calca('cabeza', (0, 2.36, .72), (0, .1, 1), estrella(.09, .4, 4), ('#ff7a1f', 1), 1)
    for i, (x, y, z, dx, dy, dz, r) in enumerate([(0, 2.6, -.1, 0, 1.0, -.25, .25), (.42, 2.5, -.08, .42, .8, -.2, .21), (-.44, 2.5, -.1, -.6, .62, -.25, .2), (.2, 2.4, -.55, .2, .7, -.65, .2), (-.24, 2.35, -.55, -.3, .5, -.7, .18), (.74, 2.25, -.1, .62, .42, -.15, .17), (-.74, 2.2, -.1, -.5, .3, -.15, .15), (0, 1.95, -.66, 0, .4, -.6, .18)]):
        c.cristal('cabeza', (x, y - .1, z), (x + dx, y + dy, z + dz), r, X2 if i % 2 else X, 5, i)
    c.par('cristal', 'mandibula', (.5, 1.55, .5), (.78, 1.36, .82), .1, X2, 4, 2)
    c.material(grieta=.95, lustre=.4, pincel=.6)
    c.par('capsula', 'brazo_i', (.72, 1.33, 0), (1.1, .98, .08), .26, .2, N2, .12)
    c.par('capsula', 'antebrazo_i', (1.12, .95, .1), (1.24, .62, .24), .22, .36, N, .08)
    c.par('bola', 'mano_i', (1.26, .46, .3), (.38, .34, .38), N2, .08)
    for a, b in ((.2, .52), (0, .64), (-.2, .54)):
        c.par('capsula', 'mano_i', (1.26 + a, .42, b - .04), (1.24 + a * 1.1, .17, b + .02), .14, .1, N, .04)
        c.pieza('mano_i', B.cristal(.075, .2, 4, 1), X2, t=(1.24 + a * 1.1, .15, b + .06), hacia=(0, -.5, 1), par=True, lustre=.9)
    c.par('cristal', 'antebrazo_i', (1.42, .72, .12), (1.86, 1.16, -.06), .16, X, 5, 4)
    c.par('cristal', 'brazo_i', (.86, 1.42, -.05), (1.2, 1.86, -.2), .15, X2, 5, 6)
    c.par('capsula', 'muslo_i', (.34, .68, 0), (.4, .38, .05), .28, .24, N2, .1).par('capsula', 'pierna_i', (.4, .38, .05), (.41, .2, 0), .24, .25, N, .08)
    c.par('caja', 'pie_i', (.41, .13, .1), (.27, .13, .33), N2, .1, .08)
    for x in (.24, .41, .58):
        c.pieza('pie_i', B.cristal(.07, .17, 4, 3), X2, t=(x, .1, .38), hacia=(0, -.1, 1), par=True)
    c.curva(['cola1', 'cola2', 'cola3', 'cola3'], [(0, .6, -.3), (0, .46, -.7), (0, .36, -1.1), (0, .4, -1.45)], [.3, .24, .16, .07], N, .12)
    for i, (y, z) in enumerate([(.72, -.55), (.58, -.9), (.48, -1.2)]):
        c.cristal(f'cola{i + 1}', (0, y - .08, z), (0, y + .34 - .07 * i, z - .25), .13 - .02 * i, X, 5, i)
    return c, dict(grieta='#ff6a1a', nombre='Obsidrón')


def basaltepec():
    """Ídolo de templo que despertó: cantera labrada, anteojeras de jade y penacho de piedra."""
    c = bipedo(hom=(.74, 1.3, 0), cod=(1.1, .95, .05), mun=(1.16, .55, .2), pier=.38)
    P, P2, P3, J, R, O = '#8d8794', '#6f6a7c', '#a9a2aa', '#1fb39a', '#c8402f', '#e8b04a'
    c.material(grieta=.35, lustre=.12, pincel=1)
    c.caja('cadera', (0, .72, 0), (.46, .22, .36), P2, .06, .04).caja('pecho', (0, 1.12, 0), (.6, .32, .42), P, .07, .05, punta=-.15)
    c.caja('cabeza', (0, 2.05, 0), (.86, .6, .56), P, .1, .05)
    c.caja('cabeza', (0, 2.62, -.02), (.92, .13, .6), P2, .05, .02)
    c.bola('cabeza', (0, 1.76, .62), (.5, .16, .3), '#2a1420', .02, modo='quita')
    c.caja('mandibula', (0, 1.52, .3), (.62, .14, .36), P2, .06, .03)
    c.caja('cabeza', (0, 2.08, .6), (.13, .26, .14), P3, .05, .04, punta=.35)
    c.pieza('cabeza', B.caja(1.12, .36, .1, .04), '#2a1420', t=(0, 1.77, .54), pincel=.3)
    # anteojeras y colmillos de guardián de la lluvia
    for r0, col, z in ((.27, J, .57), (.17, '#0f3a38', .6)):
        c.pieza('cabeza', B.cilindro(r0, .12), col, t=(.42, 2.2, z), giro=(90, 0, 0), par=True, lustre=.7, pincel=.6)
    c.pieza('cabeza', B.dona(.24, .06), J, t=(.42, 2.2, .64), giro=(90, 0, 0), par=True, lustre=.8)
    c.pieza('ojos', B.esfera(.12, 16), ('#ffe14a', 1), t=(.42, 2.2, .62), esc=(1, 1, .7), par=True)
    c.pieza('ojos', B.caja(.045, .17, .04, .01), '#1a0f24', t=(.4, 2.2, .71), par=True)
    c.pieza('cabeza', B.caja(.52, .13, .16, .03, arriba=.9), P3, t=(.4, 2.47, .6), giro=(8, 0, 16), par=True, pincel=1, lustre=.1)
    for i, x in enumerate((.12, .3, .47)):
        c.pieza('cabeza', B.caja(.12, .2 + (.14 if i == 1 else 0), .1, .03, arriba=1.3), '#f3ead6', t=(x, 1.78 - (.07 if i == 1 else 0), .56), giro=(180, 0, 0), par=True, lustre=.5, pincel=.4)
    for i in range(5):
        c.pieza('mandibula', B.caja(.13, .13, .1, .03, arriba=.7), '#f3ead6', t=(-.36 + i * .18, 1.7, .54), lustre=.5, pincel=.4)
    # penacho escalonado
    for i in range(7):
        k = i - 3; a = k * 21; L = .74 - abs(k) * .07
        c.pieza('cabeza', B.prisma(((-.13, 0), (.13, 0), (.17, L * .7), (0, L), (-.17, L * .7)), .12, .025), [R, O, J, R, J, O, R][i], t=(math.sin(math.radians(a)) * .55, 2.62 + math.cos(math.radians(a)) * .16, -.1), giro=(-8, 0, -a), lustre=.35, pincel=.9)
        c.pieza('cabeza', B.cilindro(.06, .16, lados=12), O, t=(math.sin(math.radians(a)) * (.55 + L * .62), 2.62 + math.cos(math.radians(a)) * (.16 + L * .62), -.1), giro=(82, 0, 0), lustre=.6)
    c.pieza('cabeza', B.cilindro(.27, .2, lados=20), J, t=(.94, 2.06, .02), giro=(0, 0, 90), par=True, lustre=.7, pincel=.6)
    c.pieza('cabeza', B.cilindro(.14, .26, lados=16), O, t=(.95, 2.06, .02), giro=(0, 0, 90), par=True, lustre=.6)
    # grecas del pecho
    for x, y in ((0, 0), (.14, 0), (.14, .14), (0, .14), (0, .28), (.14, .28), (.28, .28)):
        c.pieza('pecho', B.caja(.125, .125, .09, .02), R, t=(.1 + x, .92 + y, .43), par=True, pincel=.9, lustre=.2)
    c.pieza('pecho', B.cilindro(.13, .14, lados=18), (('#7dffe0'), 1), t=(0, 1.13, .44), giro=(90, 0, 0))
    c.material(grieta=.4, lustre=.12, pincel=1)
    c.par('caja', 'brazo_i', (.84, 1.24, 0), (.26, .25, .26), P3, .07, .04).par('caja', 'antebrazo_i', (1.1, .86, .08), (.2, .2, .2), P2, .05, .03)
    c.par('caja', 'mano_i', (1.16, .46, .2), (.33, .29, .33), P, .08, .03)
    for x in (-.2, 0, .2):
        c.pieza('mano_i', B.caja(.17, .24, .16, .04), P3, t=(1.16 + x, .34, .54), par=True, pincel=1, lustre=.1)
    c.pieza('antebrazo_i', B.caja(.5, .13, .5, .04), J, t=(1.12, .76, .1), giro=(12, 0, 0), par=True, lustre=.7, pincel=.6)
    c.par('caja', 'muslo_i', (.36, .5, 0), (.22, .22, .22), P2, .06, .04).par('caja', 'pie_i', (.4, .16, .1), (.3, .17, .36), P, .07, .03)
    c.pieza('pie_i', B.caja(.66, .1, .1, .03), R, t=(.4, .2, .44), par=True, pincel=.9)
    c.curva(['cola1', 'cola2', 'cola3', 'cola3'], [(0, .6, -.3), (0, .5, -.7), (0, .42, -1.1), (0, .46, -1.4)], [.2, .17, .13, .1], P2, .1)
    return c, dict(grieta='#4affd8', nombre='Basaltepec')


def raizor():
    """Bosque enojado: tronco hueco con luz adentro, astas de rama y puños de raíz."""
    c = bipedo(hom=(.6, 1.32, 0), cod=(1.05, 1.02, .05), mun=(1.28, .55, .2), pier=.36)
    M, M2, M3, V, V2 = '#6b4a35', '#4f3529', '#8a6244', '#4e9a3c', '#7cc244'; L = ('#c8ff4a', 1)
    c.material(grieta=0, lustre=.08, pincel=1)
    c.capsula('cadera', (0, .7, 0), (0, .85, 0), .4, .36, M2, .12).capsula('pecho', (0, .95, 0), (0, 1.3, 0), .4, .5, M, .15)
    c.capsula('cabeza', (0, 1.72, 0), (0, 2.35, -.04), .74, .66, M, .14)
    # corteza en cordones que suben por el tronco
    for i in range(11):
        a = math.radians(i * 33 + 8); s = math.sin(a); k = math.cos(a)
        if k > .75: continue
        c.curva('cabeza', [(s * .7, 1.45, k * .7), (s * .8, 1.9, k * .78), (s * .66, 2.45, k * .64), (s * .52, 2.8 + .16 * math.sin(i * 5), k * .5)], [.1, .13, .1, .03], M3 if i % 2 else M2, .07)
    c.bola('cabeza', (0, 2.0, .5), (.55, .5, .24), '#3a251d', .1)
    c.bola('cabeza', (0, 1.76, .72), (.42, .17, .4), ('#b8f03a', .9), .03, modo='quita')
    c.bola('mandibula', (0, 1.5, .42), (.5, .15, .32), M2, .06)
    dientes(c, 6, 1.9, .74, .36, .2, '#c9a878', r=.05); dientes(c, 5, 1.6, .72, .32, .15, '#c9a878', 'mandibula', True, r=.05)
    ojos(c, .27, 2.16, .7, .19, .15, '#c8ff4a', caida=.75, pupila=None)
    c.par('curva', 'cabeza', [(.05, 2.26, .74), (.3, 2.36, .74), (.58, 2.56, .56), (.78, 2.86, .5)], [.05, .085, .07, .02], M3, .04)
    # astas
    c.par('curva', 'cabeza', [(.4, 2.6, -.1), (.66, 3.0, -.14), (.62, 3.36, -.1), (.8, 3.72, -.05)], [.13, .1, .07, .02], M3, .08)
    c.par('curva', 'cabeza', [(.64, 2.98, -.14), (1.0, 3.14, -.2), (1.22, 3.42, -.18)], [.08, .06, .02], M3, .05)
    c.par('curva', 'cabeza', [(.63, 3.3, -.1), (.42, 3.5, 0), (.4, 3.7, .05)], [.06, .045, .02], M3, .04)
    h = ((0, 0), (.1, .1), (.12, .24), (0, .42), (-.12, .24), (-.1, .1))
    g = np.random.default_rng(5)
    for i in range(26):
        a = g.uniform(0, 2 * math.pi); q = .3 + .4 * g.uniform() ** .5
        c.pieza('cabeza', B.prisma(h, .04, .012), V2 if i % 3 == 0 else V, t=(math.sin(a) * q, 2.8 - q * .22 + g.uniform(0, .14), math.cos(a) * q * .8 - .08), giro=(g.uniform(-60, 60), math.degrees(a), g.uniform(-50, 50)), esc=g.uniform(.8, 1.25), lustre=.25, pincel=.8)
    for p in ((1.24, 3.36, -.18), (.82, 3.66, -.05), (.4, 3.66, .05)):
        c.pieza('cabeza', B.prisma(h, .04, .012), V2, t=p, giro=(20, 40, -30), esc=.8, par=True, lustre=.25)
    for d, r in (((0, 0, 0), .15), ((.06, .06, -.1), .09), ((-.03, .05, .11), .09)):
        f = lambda p: tuple(np.add(p, d))
        c.par('curva', ['brazo_i', 'antebrazo_i'], [f((.5, 1.32, 0)), f((1.05, 1.03, .05)), f((1.26, .62, .18))], [r * 1.15, r, r * 1.2], [M, M3, M2][int(r * 100) % 3], .06)
    c.par('bola', 'mano_i', (1.3, .5, .24), (.3, .27, .3), M, .1)
    for a, z in ((.24, .4), (.02, .56), (-.2, .46)):
        c.par('curva', 'mano_i', [(1.3 + a * .6, .46, z - .1), (1.32 + a * 1.2, .34, z + .06), (1.3 + a * 1.15, .1, z + .1)], [.11, .09, .035], M3, .05)
    for s in (0,):
        c.par('capsula', 'muslo_i', (.32, .66, 0), (.38, .38, .04), .24, .2, M, .1).par('capsula', 'pierna_i', (.38, .38, .04), (.4, .16, 0), .19, .24, M2, .08)
        for a in (-50, 0, 50, 130, 230):
            q = math.radians(a); c.par('curva', 'pie_i', [(.4, .16, 0), (.4 + math.sin(q) * .26, .1, math.cos(q) * .3), (.4 + math.sin(q) * .4, .04, math.cos(q) * .48)], [.16, .11, .04], M3, .06)
    c.curva(['cola1', 'cola2', 'cola3', 'cola3'], [(0, .6, -.3), (.06, .4, -.7), (-.05, .28, -1.1), (.04, .3, -1.5)], [.2, .15, .1, .03], M2, .12)
    for i in range(3):
        c.pieza('brazo_i', B.prisma(h, .04, .012), V2 if i % 2 else V, t=(.7 + i * .1, 1.42, -.05 + i * .06), giro=(30, 50 * i, -30 + 25 * i), par=True, lustre=.25)
    c.calca('pecho', (0, 1.1, .45), (0, 0, 1), gajo(.13, .3), L, 1)
    return c, dict(grieta='#c8ff4a', nombre='Raízor')


def mareon():
    """Ola que no se deshace: agua densa con cresta de espuma, corona de coral y mirada de faro."""
    c = bipedo(hom=(.66, 1.3, 0), cod=(1.08, 1.0, .1), mun=(1.26, .6, .26))
    H, A, E, K, K2 = '#14539c', '#2388cc', '#eafcff', '#ff6a7a', '#ffb04a'
    c.material(grieta=0, lustre=1, pincel=.8)
    c.bola('cadera', (0, .7, 0), (.5, .36, .42), H, .2).bola('pecho', (0, 1.12, 0), (.62, .42, .46), A, .2)
    c.bola('cabeza', (0, 2.0, 0), (.84, .66, .66), A, .14)
    # la cresta se curva hacia adelante como ola rompiendo
    c.curva('cabeza', [(0, 2.2, -.5), (0, 2.8, -.5), (0, 3.22, -.16), (0, 3.22, .3), (0, 3.0, .52)], [.6, .5, .36, .2, .05], A, .2)
    c.par('curva', 'cabeza', [(.45, 2.3, -.4), (.72, 2.8, -.34), (.84, 3.02, .02), (.74, 2.98, .28)], [.36, .27, .16, .04], H, .14)
    for x, y, z, r in ((0, 3.05, .56, .13), (.2, 3.18, .42, .14), (.4, 3.2, .16, .13), (.12, 3.36, .2, .15), (.3, 3.36, -.06, .14), (.66, 3.06, .26, .11), (.86, 3.06, .02, .12)):
        c.par('bola', 'cabeza', (x, y, z), r, E, .05, lustre=.4)
    c.bola('cabeza', (0, 1.76, .62), (.5, .15, .32), '#08254f', .03, modo='quita')
    c.bola('mandibula', (0, 1.52, .4), (.56, .16, .34), H, .08)
    dientes(c, 8, 1.88, .7, .46, .17, E, r=.055); dientes(c, 7, 1.63, .72, .4, .13, E, 'mandibula', True, r=.05)
    ojos(c, .33, 2.14, .6, .21, .16, '#b8fff0', mira=(.4, .05, 1), pupila='#0a2f5c', fondo='#08254f')
    c.par('curva', 'cabeza', [(.08, 2.24, .68), (.34, 2.38, .64), (.62, 2.5, .4)], [.05, .1, .03], H, .06)
    for i, (x, y, z, dx, dy) in enumerate(((.66, 2.36, -.1, .34, .5), (.8, 2.1, -.12, .5, .22), (.76, 1.8, -.14, .42, -.06))):
        b = (x, y, z); m = (x + dx * .6, y + dy * .6 + .04, z - .04); col = K if i % 2 == 0 else K2
        c.par('curva', 'cabeza', [b, m, (x + dx, y + dy + .14, z)], [.1, .075, .045], col, .04, lustre=.2, pincel=1)
        c.par('curva', 'cabeza', [m, (x + dx * 1.15, y + dy * .55, z + .1)], [.06, .04], col, .03, lustre=.2, pincel=1)
    c.par('capsula', 'brazo_i', (.6, 1.32, 0), (1.08, 1.02, .08), .23, .19, A, .14).par('capsula', 'antebrazo_i', (1.08, 1.02, .1), (1.26, .68, .22), .2, .3, H, .1)
    c.par('bola', 'mano_i', (1.28, .52, .28), (.34, .3, .36), A, .1)
    for a, z in ((.2, .56), (0, .66), (-.2, .56)):
        c.par('capsula', 'mano_i', (1.28 + a, .44, z - .12), (1.27 + a * 1.1, .2, z), .13, .07, A, .06); c.par('bola', 'mano_i', (1.27 + a * 1.1, .17, z + .01), .08, E, .03, lustre=.4)
    for q in range(5):
        an = math.radians(q * 72); c.par('bola', 'antebrazo_i', (1.17 + math.sin(an) * .24, .9 + .04 * (q % 2), .17 + math.cos(an) * .24), .11, E, .05, lustre=.4)
    c.par('capsula', 'muslo_i', (.32, .66, 0), (.38, .38, .04), .27, .22, A, .1).par('capsula', 'pierna_i', (.38, .38, .04), (.4, .18, 0), .22, .27, H, .1).par('bola', 'pie_i', (.41, .13, .12), (.3, .14, .4), A, .08)
    for q in range(6):
        an = math.radians(q * 36 - 90); c.par('bola', 'pie_i', (.41 + math.sin(an) * .28, .09, .16 + math.cos(an) * .36), .1, E, .05, lustre=.4)
    c.curva(['cola1', 'cola2', 'cola3', 'cola3'], [(0, .58, -.3), (0, .4, -.75), (0, .4, -1.15), (0, .72, -1.5)], [.32, .26, .18, .05], H, .14)
    for x, y, z in ((0, .75, -1.5), (.12, .62, -1.42), (-.12, .62, -1.42)):
        c.bola('cola3', (x, y, z), .11, E, .05, lustre=.4)
    for x, y, z, r in ((.3, 1.2, .4, .05), (-.22, 1.0, .44, .07), (.1, .86, .42, .045), (-.4, 1.3, .32, .04)):
        c.calca('pecho', (x, y, z), (x * .5, 0, 1), ovalo(r, r, 12), E, 1)
    return c, dict(grieta='#8ffcff', nombre='Mareón')


def tormentor():
    """Nube de tormenta con puños de trueno: cuerpo de cúmulos y máscara de cobre."""
    c = bipedo(hom=(.72, 1.4, 0), cod=(1.14, 1.05, .1), mun=(1.32, .62, .26), pier=.3)
    N, N2, N3, C, R = '#3d3a78', '#5a55a4', '#8c88d4', '#d98a3f', ('#ffe84a', 1)
    c.material(grieta=0, lustre=.05, pincel=1)
    c.bola('cadera', (0, .72, 0), (.4, .32, .36), N, .15).bola('pecho', (0, 1.14, 0), (.62, .42, .48), N2, .15)
    for x, y, z, r, col in ((0, 2.1, -.1, .72, N2), (.56, 2.2, -.08, .48, N2), (-.56, 2.2, -.08, .48, N2), (.32, 2.62, -.1, .46, N3), (-.34, 2.6, -.14, .44, N3), (0, 2.86, -.12, .4, N3), (.8, 1.92, -.05, .34, N), (-.8, 1.92, -.05, .34, N), (.42, 2.3, -.56, .42, N), (-.42, 2.3, -.56, .42, N), (0, 1.66, -.3, .5, N), (.68, 2.56, -.2, .28, N3), (-.7, 2.54, -.2, .28, N3)):
        c.bola('cabeza', (x, y, z), r, col, .07)
    c.material(lustre=.8, pincel=.7)
    c.caja('cabeza', (0, 2.1, .5), (.6, .42, .16), C, .14, .03, (4, 0, 0)); c.caja('mandibula', (0, 1.6, .46), (.46, .15, .2), '#b56a2c', .08, .03)
    c.bola('cabeza', (0, 1.78, .66), (.42, .12, .24), R, .02, modo='quita')
    for i in range(7):
        c.pieza('mandibula', B.caja(.09, .2, .07, .02, arriba=.6), '#f2b45e', t=(-.3 + i * .1, 1.76, .62), lustre=.9)
    ojos(c, .27, 2.18, .64, .19, .15, '#ffe84a', caida=.9)
    c.par('caja', 'cabeza', (.3, 2.42, .62), (.32, .08, .1), '#f2a850', .04, .03, (0, 0, 24))
    c.pieza('cabeza', B.prisma(((.1, .5), (-.22, .02), (-.02, .02), (-.12, -.4), (.24, .12), (.04, .12)), .1, .02), R, t=(0, 2.62, .5), giro=(-14, 0, 0), lustre=.2, pincel=0)
    for s in (0,):
        c.pieza('cabeza', B.torno(((.13, 0), (.12, .3), (.09, .55), (0, .9)), 10, 50), C, t=(.72, 2.62, -.05), giro=(0, 0, -42), par=True, lustre=.9)
        c.pieza('cabeza', B.torno(((.1, 0), (.07, .3), (0, .6)), 10, 50), '#f2b45e', t=(1.2, 3.06, -.05), giro=(0, 0, 14), par=True, lustre=.9)
    c.material(lustre=.05, pincel=1)
    c.par('capsula', 'brazo_i', (.7, 1.4, 0), (1.12, 1.08, .08), .22, .17, N, .1)
    for x, y, z, r, col in ((.78, 1.46, 0, .3, N3), (.98, 1.34, .1, .22, N2), (1.14, 1.04, .1, .22, N2)):
        c.par('bola', 'brazo_i' if y > 1.2 else 'antebrazo_i', (x, y, z), r, col, .06)
    c.par('capsula', 'antebrazo_i', (1.14, 1.04, .1), (1.3, .72, .22), .18, .26, N, .08)
    for x, y, z, r, col in ((1.34, .54, .28, .34, N2), (1.52, .64, .2, .2, N3), (1.2, .7, .32, .2, N3), (1.4, .42, .5, .2, N2), (1.18, .42, .46, .18, N2)):
        c.par('bola', 'mano_i', (x, y, z), r, col, .06)
    z6 = ((.08, .34), (-.16, 0), (-.02, 0), (-.1, -.32), (.16, .08), (.02, .08))
    for t, g, e in (((1.7, .62, .3), (0, 0, -60), 1), ((1.42, .3, .66), (70, 0, 10), .8), ((1.58, .9, .1), (0, 0, -30), .8)):
        c.pieza('mano_i', B.prisma(z6, .07, .015), R, t=t, giro=g, esc=e, par=True, pincel=0)
    c.pieza('pecho', B.prisma(z6, .1, .02), R, t=(0, 1.12, .48), giro=(0, 0, 0), pincel=0); c.pieza('pecho', B.dona(.28, .055, 24, 8), C, t=(0, 1.12, .44), giro=(90, 0, 0), lustre=.9)
    c.par('capsula', 'muslo_i', (.28, .66, 0), (.34, .38, .04), .2, .16, N, .08).par('capsula', 'pierna_i', (.34, .38, .04), (.36, .16, 0), .16, .2, N, .08)
    for x, y, z, r, col in ((.36, .17, .06, .25, N2), (.5, .13, .22, .17, N3), (.26, .13, .28, .17, N3), (.4, .12, .36, .17, N2)):
        c.par('bola', 'pie_i', (x, y, z), r, col, .06)
    for i, (y, z, r) in enumerate(((.62, -.42, .28), (.5, -.75, .22), (.42, -1.05, .17), (.42, -1.32, .11))):
        c.bola(f'cola{min(i + 1, 3)}', (0, y, z), r, [N2, N, N2, N3][i], .06)
    c.pieza('cola3', B.prisma(z6, .06, .015), R, t=(0, .5, -1.56), giro=(0, 90, 60), pincel=0)
    return c, dict(grieta='#ffe84a', nombre='Tormentor')


def chatarrax():
    """Montaña de fierros viejos que despertó con un imán: dientes de engrane y grúa por brazo."""
    c = bipedo(hom=(.72, 1.34, 0), cod=(1.1, .98, .08), mun=(1.2, .56, .22), pier=.36)
    O, O2, A, G, T1, T2 = '#a8583a', '#7d4030', '#e8a02c', '#6c7488', '#3a8c94', '#c8d0dc'
    c.material(grieta=.25, lustre=.45, pincel=1)
    c.caja('cadera', (0, .72, 0), (.44, .22, .34), O2, .08, .05).bola('pecho', (0, 1.14, 0), (.6, .42, .46), O, .1)
    c.caja('cabeza', (0, 2.02, 0), (.76, .58, .56), O, .16, .06, punta=.12); c.bola('cabeza', (0, 1.74, .6), (.52, .16, .3), '#1f1420', .02, modo='quita'); c.caja('mandibula', (0, 1.48, .34), (.62, .16, .36), G, .07, .03)
    k = dict(pincel=1, lustre=.55)
    # parches, remaches y placas
    for m, col, t, g in ((B.caja(.62, .4, .08, .03), T1, (-.36, 2.3, .56), (4, 0, 8)), (B.caja(.4, .3, .08, .03), A, (.46, 1.98, .56), (0, 0, -12)), (B.caja(.1, .5, .5, .03), G, (.78, 2.12, -.05), (0, 0, 6)), (B.caja(.1, .4, .6, .03), T1, (-.79, 1.9, .0), (0, 0, -6))):
        c.pieza('cabeza', m, col, t=t, giro=g, **k)
    for x, y in ((-.6, 2.44), (-.12, 2.46), (-.6, 2.14), (.3, 2.08), (.6, 1.9), (.32, 1.86)):
        c.pieza('cabeza', B.cilindro(.035, .05, lados=8), T2, t=(x, y, .62), giro=(90, 0, 0), **k)
    # ojos disparejos: un faro y un foco
    c.pieza('cabeza', B.cilindro(.29, .2, lados=22), G, t=(.32, 2.2, .58), giro=(90, 0, 0), **k); c.pieza('ojos', B.esfera(.23, 18), ('#ff4a3a', 1), t=(.32, 2.2, .66), esc=(1, 1, .5), pincel=0); c.pieza('ojos', B.cilindro(.09, .05), '#3a0a14', t=(.3, 2.2, .77), giro=(90, 0, 0))
    c.pieza('cabeza', B.cilindro(.2, .2, lados=18), T2, t=(-.34, 2.16, .6), giro=(90, 0, 0), **k); c.pieza('ojos', B.esfera(.15, 16), ('#ffd84a', 1), t=(-.34, 2.16, .68), esc=(1, 1, .5), pincel=0); c.pieza('ojos', B.cilindro(.055, .05), '#3a0a14', t=(-.32, 2.16, .76), giro=(90, 0, 0))
    c.pieza('cabeza', B.caja(.62, .12, .16, .03), G, t=(.32, 2.48, .66), giro=(0, 0, 18), **k); c.pieza('cabeza', B.caja(.5, .12, .16, .03), G, t=(-.34, 2.4, .66), giro=(0, 0, -20), **k)
    engrane = lambda n, r0, r1: tuple(((r1 if (i // 2) % 2 else r0) * math.cos((i + .5) * math.pi / n), (r1 if (i // 2) % 2 else r0) * math.sin((i + .5) * math.pi / n)) for i in range(2 * n))
    for i in range(6):
        c.pieza('cabeza', B.cono(.085, .22, 4), T2, t=(-.42 + i * .168, 1.92, .58), giro=(180, 45, 0), **k); c.pieza('mandibula', B.cono(.085, .22, 4), T2, t=(-.34 + i * .14, 1.62, .6), giro=(0, 45, 0), **k)
    # imán de herradura como corona y chimeneas
    c.pieza('cabeza', B.dona(.42, .15, 20, 8, 180), '#d8323f', t=(0, 3.0, -.05), giro=(-90, 0, 90), lustre=.8)
    for x in (-.42, .42):
        c.pieza('cabeza', B.cilindro(.16, .26, lados=14), T2, t=(x, 3.12, -.05), lustre=.9)
    for x, h in ((-.66, .62), (.66, .46)):
        c.pieza('cabeza', B.cilindro(.13, h, .11, 14), O2, t=(x, 2.62 + h / 2, -.32), giro=(-8, 0, -x * 14), **k); c.pieza('cabeza', B.cilindro(.16, .1, lados=14), G, t=(x * 1.06, 2.66 + h, -.36), giro=(-8, 0, -x * 14), **k)
    c.pieza('pecho', B.prisma(engrane(16, .26, .33), .14, .02), A, t=(0, 1.14, .46), lustre=.8); c.pieza('pecho', B.esfera(.13, 14), ('#ff4a3a', 1), t=(0, 1.14, .54), pincel=0)
    c.par('capsula', 'brazo_i', (.72, 1.34, 0), (1.08, 1.0, .06), .18, .15, G, .06).par('capsula', 'antebrazo_i', (1.1, .98, .08), (1.18, .64, .2), .15, .2, O2, .05)
    c.pieza('brazo_i', B.prisma(engrane(20, .3, .37), .22, .02), O, t=(.78, 1.4, 0), giro=(0, 72, 0), par=True, **k); c.pieza('antebrazo_i', B.caja(.4, .3, .4, .06), T1, t=(1.16, .78, .14), giro=(14, 0, 8), par=True, **k)
    c.pieza('mano_i', B.cilindro(.2, .2), G, t=(1.2, .56, .24), par=True, **k)
    for a in (0, 120, 240):
        q = math.radians(a); c.pieza('mano_i', B.prisma(((0, .06), (.26, 0), (.34, -.3), (.2, -.46), (.18, -.26), (.02, -.12)), .16, .03), A, t=(1.2 + math.sin(q) * .06, .5, .24 + math.cos(q) * .06), giro=(0, a - 90, 0), par=True, **k)
    c.par('caja', 'muslo_i', (.34, .52, 0), (.17, .24, .18), G, .05, .04).par('caja', 'pie_i', (.38, .16, .08), (.28, .16, .36), O, .07, .03); c.pieza('pie_i', B.caja(.62, .1, .8, .03), O2, t=(.38, .05, .08), par=True, **k); c.pieza('pierna_i', B.cilindro(.15, .5, lados=14), T2, t=(.36, .36, .02), giro=(0, 0, 90), par=True, **k)
    for i, (y, z, r) in enumerate(((.62, -.42, .16), (.52, -.7, .15), (.44, -.98, .13), (.42, -1.24, .12))):
        c.pieza(f'cola{min(i + 1, 3)}', B.dona(r, .05, 14, 8), G if i % 2 else O, t=(0, y, z), giro=(0, 0, 90 if i % 2 else 20), **k)
    c.pieza('cola3', B.cilindro(.22, .3, lados=16), O2, t=(0, .42, -1.52), giro=(90, 0, 0), **k); c.curva(['cola1', 'cola2', 'cola3', 'cola3'], [(0, .6, -.2), (0, .56, -.6), (0, .46, -1.0), (0, .42, -1.4)], [.12, .07, .06, .06], O2, .05)
    return c, dict(grieta='#ff8a4a', nombre='Chatarrax')


def cristalux():
    """Geoda viviente: cáscara de roca rota que deja ver cuarzos encendidos."""
    c = bipedo(hom=(.7, 1.32, 0), cod=(1.1, .98, .08), mun=(1.24, .56, .24))
    R, R2, V1, V2, V3 = '#4a3f66', '#5f527e', ('#e04ad0', .45), ('#ff8af0', .6), ('#8a4af0', .4)
    c.material(grieta=.5, lustre=.25, pincel=1)
    c.bola('cadera', (0, .72, 0), (.46, .32, .4), R, .12).bola('pecho', (0, 1.12, 0), (.62, .42, .48), R2, .14); c.bola('cabeza', (0, 2.02, -.08), (.88, .74, .74), R, .1)
    c.bola('cabeza', (0, 2.06, .66), (.62, .5, .42), ('#7a1f8a', .5), .05, modo='quita')
    c.bola('mandibula', (0, 1.5, .36), (.58, .19, .38), R2, .05)
    # cuarzos que rodean la cara hueca
    for i in range(15):
        a = math.radians(i * 24); r = .55 + .05 * (i % 2); L = .42 + .2 * ((i * 7) % 3) / 2
        if 200 < i * 24 < 340 and i % 2: continue
        x, y = math.cos(a) * r, 2.06 + math.sin(a) * r * .82
        c.cristal('cabeza', (x, y, .42), (x * .86 + math.cos(a) * .1, y + math.sin(a) * .05, .5 + L), .12, [V1, V2, V3][i % 3], 5, i)
    ojos(c, .24, 2.12, .4, .2, .17, '#fff4a8', mira=(.05, 0, 1), caida=.8, fondo='#2a0f3a', pupila='#5a1a7a')
    dientes(c, 6, 1.7, .66, .34, .22, V2, 'mandibula', True, r=.07)
    for i, (x, y, z, dx, dy, dz, r) in enumerate(((0, 2.6, -.3, .05, 1.0, -.3, .26), (.36, 2.5, -.35, .5, .74, -.2, .2), (-.4, 2.5, -.3, -.4, .9, -.2, .21), (.7, 2.2, -.3, .7, .3, -.2, .16), (-.7, 2.1, -.35, -.62, .2, -.3, .17), (0, 2.2, -.72, 0, .5, -.7, .2))):
        c.cristal('cabeza', (x, y, z), (x + dx, y + dy, z + dz), r, [V2, V1, V3][i % 3], 6, i + 20)
    c.par('capsula', 'brazo_i', (.7, 1.32, 0), (1.08, 1.0, .06), .24, .19, R2, .1).par('capsula', 'antebrazo_i', (1.1, .98, .08), (1.22, .66, .2), .2, .3, R, .08).par('bola', 'mano_i', (1.24, .5, .26), (.34, .3, .34), R2, .08)
    for i, (a, z) in enumerate(((.2, .5), (0, .6), (-.2, .5))):
        c.par('cristal', 'mano_i', (1.24 + a, .42, z - .06), (1.24 + a * 1.4, .08, z + .2), .1, V2 if i % 2 else V1, 5, i)
    for i, (y, z, d) in enumerate(((1.5, -.1, .6), (1.44, .12, .4), (1.42, -.3, .42))):
        c.par('cristal', 'brazo_i', (.8, y - .1, z), (.92 + i * .08, y + d, z * 2), .13, [V1, V3, V2][i], 5, i + 5)
    for i, (x, z) in enumerate(((1.42, .1), (1.4, .3))):
        c.par('cristal', 'antebrazo_i', (x - .1, .74, z), (x + .32, 1.02, z - .06), .1, V3 if i else V1, 5, i)
    c.cristal('pecho', (0, 1.1, .3), (.02, 1.18, .74), .17, V2, 6, 3); c.par('cristal', 'pecho', (.2, 1.06, .3), (.34, 1.04, .62), .1, V3, 5, 4)
    c.par('capsula', 'muslo_i', (.34, .66, 0), (.4, .38, .04), .27, .23, R2, .1).par('capsula', 'pierna_i', (.4, .38, .04), (.41, .18, 0), .23, .26, R, .08).par('bola', 'pie_i', (.42, .14, .1), (.29, .15, .38), R2, .08)
    for x in (.26, .42, .58):
        c.par('cristal', 'pie_i', (x, .1, .36), (x * 1.04, .06, .64), .075, V1, 4, 3)
    c.curva(['cola1', 'cola2', 'cola3', 'cola3'], [(0, .58, -.3), (0, .44, -.7), (0, .36, -1.1), (0, .4, -1.4)], [.3, .23, .16, .08], R, .12)
    for i, (y, z) in enumerate(((.66, -.55), (.54, -.9), (.46, -1.22))):
        c.cristal(f'cola{i + 1}', (0, y - .06, z), (0, y + .4 - .08 * i, z - .22), .13 - .02 * i, [V1, V2, V3][i], 5, i)
    return c, dict(grieta='#ff6af0', nombre='Cristalux')


def eclipsor():
    """Sombra con un sol negro por cabeza: corona de fuego blanco y capa de noche."""
    c = bipedo(hom=(.6, 1.3, 0), cod=(1.02, .98, .12), mun=(1.2, .56, .3), pier=.28)
    N, N2, O, F, F2 = '#1d1836', '#322a5c', '#e8b03a', ('#ffd86a', 1), ('#ff8a2a', 1)
    c.material(grieta=0, lustre=.9, pincel=.5)
    c.bola('cabeza', (0, 2.08, 0), (.8, .8, .62), N, .05)
    c.bola('mandibula', (0, 1.52, .3), (.44, .12, .28), N2, .05)
    c.bola('cabeza', (0, 1.74, .6), (.46, .11, .24), F2, .02, modo='quita')
    dientes(c, 8, 1.8, .58, .4, .15, '#fff2c8', r=.05); dientes(c, 6, 1.62, .58, .34, .12, '#fff2c8', 'mandibula', True, r=.045)
    # tercer ojo y mirada
    ojos(c, .3, 2.12, .54, .22, .15, '#ffe27a', mira=(.3, 0, 1), caida=.9, fondo='#4a1a2e', pupila='#5a1408')
    c.calca('cabeza', (0, 2.48, .5), (0, .5, 1), ovalo(.1, .17), F2, 1); c.calca('cabeza', (0, 2.48, .5), (0, .5, 1), ovalo(.035, .13), '#3a0a14', 2)
    # corona: aro dorado y llamas afiladas
    c.pieza('cabeza', B.dona(.92, .07, 40, 8), O, t=(0, 2.1, -.12), giro=(90, 0, 0), lustre=1)
    lla = ((-.13, 0), (.13, 0), (.1, .22), (.02, .4), (.09, .66), (-.08, .4), (-.12, .2))
    for i in range(14):
        a = i * 360 / 14
        if 225 < (a + 90) % 360 < 315: continue
        q = math.radians(a); L = 1.0 if i % 2 else .7
        c.pieza('cabeza', B.prisma(lla, .1, .02), F if i % 2 else F2, t=(math.sin(q) * .95, 2.1 + math.cos(q) * .95, -.12), giro=(0, 0, -a), esc=(1, L, 1), pincel=0)
    c.material(lustre=.2, pincel=1)
    c.bola('cadera', (0, .74, 0), (.36, .3, .32), N, .15).bola('pecho', (0, 1.14, 0), (.54, .4, .4), N2, .15)
    c.par('capsula', 'brazo_i', (.6, 1.3, 0), (1.0, 1.0, .1), .17, .13, N2, .1).par('capsula', 'antebrazo_i', (1.02, .98, .12), (1.18, .64, .26), .13, .2, N, .06).par('bola', 'mano_i', (1.21, .52, .32), (.25, .22, .26), N2, .06)
    for a, z in ((.17, .5), (0, .62), (-.17, .5)):
        c.par('capsula', 'mano_i', (1.21 + a, .46, z - .1), (1.21 + a * 1.3, .24, z + .02), .09, .06, N2, .04); c.pieza('mano_i', B.cristal(.055, .2, 4, 1), O, t=(1.21 + a * 1.3, .24, z + .02), hacia=(0, -.7, .7), par=True, lustre=.9)
    # hombreras de media luna y collar
    luna = tuple([(math.cos(math.radians(a)) * .4, math.sin(math.radians(a)) * .4) for a in range(-20, 201, 20)] + [(math.cos(math.radians(a)) * .27, .14 + math.sin(math.radians(a)) * .27) for a in range(190, -11, -20)])
    c.pieza('brazo_i', B.prisma(luna, .14, .02), O, t=(.76, 1.42, 0), giro=(0, 0, 145), par=True, lustre=1)
    c.par('dona', 'antebrazo_i', (1.12, .78, .2), .2, .05, O, .01, (-22, 0, 20), lustre=1)
    c.pieza('pecho', B.dona(.27, .05, 24, 8), O, t=(0, 1.14, .4), giro=(90, 0, 0), lustre=1); c.pieza('pecho', B.esfera(.18, 16), F2, t=(0, 1.14, .36), esc=(1, 1, .5), pincel=0)
    # capa de noche con estrellas
    capa = ((-.62, 1.3), (.62, 1.3), (.86, .62), (.74, .2), (.52, .42), (.3, .1), (0, .38), (-.3, .1), (-.52, .42), (-.74, .2), (-.86, .62))
    c.pieza('pecho', B.prisma(capa, .07, .02), '#3a2f7a', t=(0, .06, -.42), giro=(8, 0, 0), pincel=1)
    c.par('capsula', 'muslo_i', (.28, .68, 0), (.31, .38, .04), .2, .15, N2, .1).par('capsula', 'pierna_i', (.31, .38, .04), (.32, .18, 0), .15, .19, N, .06).par('bola', 'pie_i', (.33, .13, .12), (.23, .13, .36), N2, .06)
    for x in (.22, .34, .46):
        c.pieza('pie_i', B.cristal(.05, .18, 4, 3), O, t=(x, .1, .42), hacia=(0, -.1, 1), par=True, lustre=.9)
    c.curva(['cola1', 'cola2', 'cola3', 'cola3'], [(0, .6, -.2), (0, .46, -.7), (0, .4, -1.1), (0, .66, -1.45)], [.18, .14, .1, .05], N, .1)
    c.pieza('cola3', B.prisma(luna, .1, .02), O, t=(0, .82, -1.5), giro=(0, 90, 180), esc=.7, lustre=1)
    return c, dict(grieta='#ffb03a', nombre='Eclipsor')


def corallion():
    """Coloso de arrecife: torre de coral con un casco de concha y pinzas de roca viva."""
    c = bipedo(hom=(.72, 1.34, 0), cod=(1.12, 1.0, .1), mun=(1.28, .62, .3))
    R, R2, T, T2, Y, P = '#c93a5c', '#e8587a', '#1f8f8a', '#38c0a8', '#ffc24a', '#8a3ab0'
    c.material(grieta=0, lustre=.25, pincel=1)
    c.bola('cadera', (0, .72, 0), (.46, .32, .4), T, .12).bola('pecho', (0, 1.12, 0), (.62, .42, .46), T, .12)
    c.bola('cabeza', (0, 2.0, 0), (.82, .64, .64), R, .1); c.bola('cabeza', (0, 1.74, .62), (.5, .15, .3), '#4a0f3a', .02, modo='quita'); c.bola('mandibula', (0, 1.48, .36), (.6, .18, .36), R2, .06)
    dientes(c, 6, 1.88, .7, .44, .24, '#fff4dc', r=.085); dientes(c, 5, 1.6, .7, .36, .18, '#fff4dc', 'mandibula', True, r=.075)
    ojos(c, .32, 2.12, .58, .2, .15, '#ffe45a', mira=(.4, .05, 1), fondo='#4a0f3a', pupila='#5a1030')
    c.par('capsula', 'cabeza', (.1, 2.28, .66), (.6, 2.5, .42), .1, .13, R2, .05)
    # ramas de coral que se bifurcan
    def rama(h, p, d, L, r, col, n=3, par=False, s=1):
        p, d = np.array(p, float), np.array(d, float); d /= np.linalg.norm(d); f = p + d * L
        (lambda *a, **k: c.par('capsula', *a, **k) if par else c.capsula(*a, **k))(h, tuple(p), tuple(f), r, r * .82, col, .04)
        (lambda *a, **k: c.par('bola', *a, **k) if par else c.bola(*a, **k))(h, tuple(f), r * 1.02, '#ffe0c8', .03)
        if n > 1:
            for q in (-1, 1):
                a = math.radians(38 * q * s); e = np.array([d[0] * math.cos(a) - d[1] * math.sin(a), d[0] * math.sin(a) + d[1] * math.cos(a), d[2]])
                rama(h, p + d * L * (.55 if q > 0 else .9), e, L * .7, r * .76, col, n - 1, par, s)
    rama('cabeza', (0, 2.5, -.1), (0, 1, -.15), .56, .15, R2); rama('cabeza', (.42, 2.42, -.12), (.55, 1, -.1), .5, .13, Y, 3, True); rama('cabeza', (.74, 2.0, -.2), (1, .35, -.2), .36, .11, P, 2, True)
    rama('cabeza', (0, 2.2, -.56), (0, .7, -1), .4, .13, P, 2)
    # tubos y percebes
    for h, x, y, z, r, L, col in (('brazo_i', .74, 1.5, -.02, .13, .34, Y), ('brazo_i', .94, 1.42, -.1, .1, .26, P), ('brazo_i', .84, 1.46, .16, .09, .2, R2)):
        c.pieza(h, B.torno(((r * .8, 0), (r, L * .8), (r * 1.15, L), (r * .75, L), (r * .6, L * .6)), 14), col, t=(x, y, z), giro=(0, 0, -20), par=True, pincel=1)
    c.par('capsula', 'brazo_i', (.72, 1.34, 0), (1.1, 1.02, .08), .25, .2, T, .1).par('capsula', 'antebrazo_i', (1.12, 1.0, .1), (1.26, .72, .24), .2, .3, T2, .08)
    c.par('bola', 'mano_i', (1.3, .58, .32), (.36, .32, .34), R, .06); c.par('curva', 'mano_i', [(1.44, .54, .5), (1.6, .4, .74), (1.5, .24, .92)], [.22, .17, .05], R2, .06); c.par('curva', 'mano_i', [(1.16, .5, .5), (1.04, .34, .7), (1.16, .22, .86)], [.18, .14, .05], R2, .06)
    for x, y, z, r in ((.0, 1.18, .44, .13), (.26, 1.06, .38, .09), (-.24, 1.28, .36, .08), (-.2, .96, .4, .07)):
        c.pieza('pecho', B.torno(((r, 0), (r * .9, .05), (r * .55, .1), (r * .45, .03)), 12), '#ffe0c8', t=(x, y, z), hacia=(x * .8, 0, 1), pincel=1)
    c.par('capsula', 'muslo_i', (.34, .66, 0), (.4, .38, .04), .27, .22, T, .1).par('capsula', 'pierna_i', (.4, .38, .04), (.41, .18, 0), .22, .26, T2, .08).par('bola', 'pie_i', (.42, .14, .12), (.31, .15, .4), T, .08)
    for x in (.22, .42, .62):
        c.par('bola', 'pie_i', (x, .1, .46 - abs(x - .42) * .3), .1, Y, .04)
    c.curva(['cola1', 'cola2', 'cola3', 'cola3'], [(0, .58, -.3), (0, .44, -.7), (0, .38, -1.1), (0, .5, -1.4)], [.28, .22, .16, .1], T, .12); rama('cola3', (0, .5, -1.36), (0, .7, -1), .26, .09, R2, 2)
    return c, dict(grieta='#ffe45a', nombre='Corallion')


def magnetor():
    """Rocas de meteorito que flotan juntas alrededor de un núcleo de energía."""
    c = bipedo(hom=(.8, 1.4, 0), cod=(1.2, 1.02, .1), mun=(1.4, .56, .3), pier=.4)
    P, P2, P3, E, E2 = '#53607c', '#6d7d9e', '#3c465e', ('#4affd8', 1), ('#a8fff0', 1)
    k = dict(grieta=.75, lustre=.3, pincel=1)
    roca = lambda w, h, d, s=0: B.caja(w, h, d, .09, .78 if s % 2 else .9, .86, 1)
    # núcleos
    c.material(grieta=0, lustre=0, pincel=0)
    c.bola('pecho', (0, 1.16, 0), .3, E, .02).bola('cadera', (0, .74, 0), .17, E, .02); c.par('bola', 'brazo_i', (.8, 1.38, 0), .13, E, .02).par('bola', 'antebrazo_i', (1.2, 1.0, .1), .12, E, .02).par('bola', 'mano_i', (1.36, .74, .24), .11, E, .02).par('bola', 'pierna_i', (.43, .4, .03), .12, E, .02).par('bola', 'muslo_i', (.36, .66, 0), .11, E, .02).bola('cabeza', (0, 1.5, 0), .16, E, .02)
    # cabeza: monolito partido en tres
    for m, col, t, g in ((roca(1.3, .62, 1.0, 1), P2, (0, 2.42, -.04), (0, 0, 0)), (roca(.42, .66, .8), P, (.58, 1.98, -.04), (0, 0, -4)), (roca(.42, .66, .8), P, (-.58, 1.98, -.04), (0, 0, 4)), (roca(.86, .6, .6), P3, (0, 2.0, -.02), (0, 0, 0)), (roca(.46, .4, .6, 1), P, (.3, 2.9, -.1), (0, 10, -14)), (roca(.3, .3, .4, 1), P3, (-.3, 2.92, -.1), (0, 20, 12))):
        c.pieza('cabeza', m, col, t=t, giro=g, **k)
    c.pieza('cabeza', B.caja(1.02, .2, .34, .05), P2, t=(0, 2.26, .42), giro=(10, 0, 0), **k); c.pieza('mandibula', roca(1.08, .34, .82), P2, t=(0, 1.54, .16), **k)
    for i in range(5):
        c.pieza('mandibula', B.cristal(.09, .24, 4, i), E2, t=(-.36 + i * .18, 1.68, .46), pincel=0); 
    for s in (1, -1):
        c.pieza('ojos', B.prisma(((-.2, -.1), (.14, -.13), (.22, .15), (-.18, .02)), .1, .01), E, t=(s * .22, 2.06, .3), esc=(s * 1, 1, 1) if s > 0 else 1, pincel=0) if s > 0 else c.pieza('ojos', B.espejo(B.prisma(((-.2, -.1), (.14, -.13), (.22, .15), (-.18, .02)), .1, .01)), E, t=(-.22, 2.06, .3), pincel=0)
        c.pieza('ojos', B.cilindro(.045, .04, lados=10), '#08302e', t=(s * .2, 2.03, .36), giro=(90, 0, 0))
    # torso partido y polos magnéticos
    for m, col, t, g in ((roca(.62, .62, .7), P, (.42, 1.2, -.02), (0, 0, 8)), (roca(.62, .62, .7), P, (-.42, 1.2, -.02), (0, 0, -8)), (roca(.5, .3, .6), P3, (0, 1.42, -.1), (0, 0, 0)), (roca(.8, .3, .56, 1), P2, (0, .72, 0), (0, 0, 0)), (roca(.6, .7, .3), P3, (0, 1.14, -.38), (0, 0, 0))):
        c.pieza('cadera' if t[1] < .8 else 'pecho', m, col, t=t, giro=g, **k)
    c.pieza('brazo_i', roca(.56, .5, .62), P2, t=(.92, 1.5, 0), giro=(0, 0, -14), par=True, **k); c.pieza('brazo_i', roca(.3, .32, .32), P3, t=(1.06, 1.18, .06), giro=(0, 0, 30), par=True, **k)
    c.pieza('antebrazo_i', roca(.5, .34, .5, 1), P, t=(1.32, .88, .18), giro=(-16, 0, 14), par=True, **k); c.pieza('mano_i', roca(.66, .5, .66), P2, t=(1.42, .44, .34), giro=(-10, 0, 6), par=True, **k)
    for x in (-.2, 0, .2):
        c.pieza('mano_i', roca(.18, .3, .24), P3, t=(1.42 + x, .28, .68), giro=(-30, 0, 0), par=True, **k)
    c.pieza('brazo_i', B.dona(.4, .05, 24, 8), E, t=(.92, 1.5, 0), giro=(0, 0, 66), par=True, pincel=0)
    c.pieza('muslo_i', roca(.34, .24, .36), P, t=(.4, .56, .02), par=True, **k); c.pieza('pie_i', roca(.54, .3, .72, 1), P2, t=(.44, .16, .1), par=True, **k)
    for i, (y, z, r) in enumerate(((.66, -.5, .36), (.56, -.86, .29), (.5, -1.18, .22), (.54, -1.45, .16))):
        c.pieza(f'cola{min(i + 1, 3)}', roca(r, r, r, i), [P, P3, P2, P][i], t=(0, y, z), giro=(20 * i, 30 * i, 0), **k)
    # satélites
    for x, y, z, r in ((.95, 2.7, -.3, .2), (-1.0, 2.4, -.4, .24), (.2, 3.35, -.2, .16), (-.62, 3.2, -.1, .13), (1.1, 2.1, -.5, .14)):
        c.pieza('cabeza', roca(r, r, r), P3, t=(x, y, z), giro=(x * 40, y * 50, 20), **k)
    return c, dict(grieta='#4affd8', nombre='Magnetor')


def hongorila():
    """Guardián del bosque hondo: sombrero de hongo acorazado, musgo y esporas que brillan."""
    c = bipedo(hom=(.72, 1.28, 0), cod=(1.16, .94, .12), mun=(1.32, .5, .32), pier=.32)
    T, T2, S, S2, M, L = '#7a5a86', '#96749e', '#c8312f', '#8f1f34', '#5a8a3a', ('#b8ff5a', 1)
    c.material(grieta=0, lustre=.15, pincel=1)
    c.bola('cadera', (0, .7, 0), (.44, .32, .38), T, .12).bola('pecho', (0, 1.1, 0), (.62, .42, .48), T, .14)
    # sombrero con filo de picos
    c.material(lustre=.7, pincel=.8)
    c.bola('cabeza', (0, 2.5, -.08), (1.16, .62, 1.04), S, .02); c.bola('cabeza', (0, 2.02, -.02), (1.3, .34, 1.2), S, .01, modo='quita')
    c.material(lustre=.15)
    c.bola('cabeza', (0, 1.9, .02), (.68, .54, .56), T2, .1)
    c.bola('cabeza', (0, 1.66, .56), (.46, .13, .28), '#2a0f2e', .02, modo='quita'); c.bola('mandibula', (0, 1.44, .36), (.54, .17, .34), T, .06)
    dientes(c, 6, 1.78, .58, .38, .16, '#f0ffd0', r=.06); dientes(c, 4, 1.52, .64, .4, .34, '#f0ffd0', 'mandibula', True, r=.08)
    for i in range(16):
        a = math.radians(i * 22.5); c.pieza('cabeza', B.cristal(.12, .3, 4, i), S2, t=(math.sin(a) * 1.06, 2.36, -.08 + math.cos(a) * .95), hacia=(math.sin(a), -.45, math.cos(a)), lustre=.7)
    for x, y, z, r in ((0, 3.0, .4, .2), (.52, 2.84, .42, .15), (-.55, 2.9, .3, .18), (.3, 3.1, -.1, .13), (-.2, 3.12, -.2, .15), (.86, 2.6, .1, .15), (-.92, 2.62, -.02, .13), (.4, 2.9, -.6, .17), (-.45, 2.88, -.62, .15), (.18, 2.72, .82, .1), (-.28, 2.66, .84, .12)):
        c.calca('cabeza', (x, y, z), (x, y - 2.3, z + .08), estrella(r, .8, 7), L, 1)
    ojos(c, .28, 1.98, .56, .19, .14, '#c8ff5a', mira=(.35, .05, 1), fondo='#2a0f2e', caida=.8)
    c.material(lustre=.15, pincel=1)
    # cuatro brazos: los de atrás son raíces
    c.par('capsula', 'brazo_i', (.72, 1.3, 0), (1.14, .96, .1), .25, .2, T, .1).par('capsula', 'antebrazo_i', (1.16, .94, .12), (1.3, .6, .28), .2, .32, T2, .08).par('bola', 'mano_i', (1.33, .44, .36), (.36, .32, .36), T, .08)
    for a, z in ((.2, .62), (0, .72), (-.2, .62)):
        c.par('capsula', 'mano_i', (1.33 + a, .38, z - .1), (1.33 + a, .16, z), .13, .09, T2, .05)
    c.par('curva', 'pecho', [(.5, 1.3, -.3), (.98, 1.66, -.42), (1.3, 1.5, -.2), (1.34, 1.26, .02)], [.17, .14, .11, .04], M, .08)
    c.par('curva', 'antebrazo_i', [(1.0, .9, .3), (1.32, .82, .36), (1.46, .68, .06)], [.06, .07, .06], M, .04)
    for h, x, y, z, r in (('brazo_i', .84, 1.56, 0, .26), ('brazo_i', 1.02, 1.4, .12, .17), ('antebrazo_i', 1.44, .84, .16, .16)):
        c.pieza(h, B.torno(((.05, -.3 * r), (r * .9, 0), (r, r * .15), (r * .75, r * .55), (r * .35, r * .8), (0, r * .86)), 18), S, t=(x, y, z), giro=(0, 0, -35), par=True, lustre=.7)
    for x, y, z, r in ((0, 1.1, .46, .16), (.22, .96, .4, .08), (-.2, 1.26, .4, .08)):
        c.calca('pecho', (x, y, z), (x, 0, 1), ovalo(r, r, 14), L, 1)
    c.par('capsula', 'muslo_i', (.32, .64, 0), (.38, .38, .04), .26, .22, T, .1).par('capsula', 'pierna_i', (.38, .38, .04), (.39, .18, 0), .22, .27, T2, .08).par('bola', 'pie_i', (.4, .14, .12), (.32, .15, .38), T, .08)
    for x in (.22, .4, .58):
        c.par('bola', 'pie_i', (x, .1, .46 - abs(x - .4) * .3), .1, M, .04)
    c.curva(['cola1', 'cola2', 'cola3', 'cola3'], [(0, .56, -.3), (0, .42, -.7), (0, .4, -1.1), (.1, .7, -1.4)], [.24, .18, .12, .05], M, .1)
    c.pieza('cola3', B.torno(((.05, -.1), (.2, 0), (.21, .04), (.14, .14), (0, .19)), 16), S, t=(.1, .74, -1.4), lustre=.7)
    return c, dict(grieta='#b8ff5a', nombre='Hongorok')


def glaciar():
    """Témpano con barba de carámbanos y una luz helada atrapada en el pecho."""
    c = bipedo(hom=(.76, 1.36, 0), cod=(1.18, 1.0, .1), mun=(1.34, .56, .28), pier=.38)
    H, H2, H3, W, E = '#5ab8ec', '#8edcfa', '#2f78c4', '#f4fbff', ('#c8fbff', 1)
    c.material(grieta=.35, lustre=1, pincel=.5)
    c.caja('cadera', (0, .72, 0), (.42, .22, .34), H3, .1, .06).caja('pecho', (0, 1.14, 0), (.6, .36, .42), H, .12, .06, punta=-.1)
    c.caja('cabeza', (0, 2.04, -.04), (.8, .6, .6), H, .14, .06, punta=.16); c.bola('cabeza', (0, 1.72, .64), (.5, .14, .3), '#123a78', .02, modo='quita'); c.caja('mandibula', (0, 1.5, .34), (.6, .15, .36), H3, .08, .04)
    dientes(c, 6, 1.86, .62, .46, .22, W, r=.08)
    # barba, cejas y cresta de carámbanos
    for i in range(9):
        k = i / 4 - 1; c.pieza('mandibula', B.cristal(.1, .5 - .26 * abs(k), 5, i), H2 if i % 2 else W, t=(k * .56, 1.48, .66 - .24 * k * k), hacia=(k * .15, -1, .12), lustre=1)
    ojos(c, .31, 2.14, .6, .21, .14, '#eaffff', mira=(.2, .05, 1), fondo='#123a78', pupila='#1a4a9a', caida=.9)
    c.pieza('cabeza', B.cristal(.12, .72, 5, 2), W, t=(.06, 2.3, .66), hacia=(1, .42, -.16), par=True, lustre=.8)
    for i, (x, z, dx, dy, r) in enumerate(((0, .1, 0, 1.1, .3), (.38, .02, .22, .8, .25), (-.38, .04, -.28, .92, .25), (.7, -.1, .5, .5, .2), (-.7, -.1, -.5, .42, .2), (.2, -.4, .14, .7, .26), (-.24, -.42, -.2, .54, .24))):
        c.cristal('cabeza', (x, 2.44, z), (x + dx, 2.5 + dy, z - .1), r, [H2, H, H3][i % 3], 6, i); c.pieza('cabeza', B.cristal(r * .72, dy * .5, 6, i), W, t=(x + dx * .55, 2.47 + dy * .54, z - .054), hacia=(dx, dy, -.1), lustre=.6)
    c.par('caja', 'brazo_i', (.86, 1.3, 0), (.2, .26, .24), H, .08, .08, (0, 0, 40)).par('caja', 'antebrazo_i', (1.24, .8, .18), (.24, .28, .25), H3, .08, .06, (-16, 0, 16)).par('caja', 'mano_i', (1.36, .46, .34), (.33, .26, .32), H, .1, .05)
    for i, (x, y, z, d) in enumerate(((.8, 1.5, 0, (.35, 1, 0)), (1.0, 1.44, .1, (.8, .8, .1)), (.92, 1.46, -.18, (.6, .8, -.4)))):
        c.pieza('brazo_i', B.cristal(.17, .5 - i * .06, 5, i), W if i == 0 else H2, t=(x, y - .08, z), hacia=d, par=True, lustre=1)
    for x, z in ((.22, .58), (0, .66), (-.22, .58)):
        c.pieza('mano_i', B.cristal(.12, .36, 5, 3), H2, t=(1.36 + x, .42, z), hacia=(x * .3, -.8, .5), par=True, lustre=1)
    c.pieza('pecho', B.cristal(.24, .3, 6, 2), E, t=(0, 1.16, .38), hacia=(0, 0, 1), pincel=0); c.pieza('pecho', B.dona(.3, .06, 6, 6), W, t=(0, 1.16, .43), giro=(90, 0, 0), lustre=.8)
    c.par('caja', 'muslo_i', (.38, .54, .02), (.21, .24, .22), H3, .07, .08).par('caja', 'pie_i', (.42, .16, .1), (.3, .16, .38), H, .09, .06)
    c.material(lustre=.3)
    for h, x, y, z, r in (('pecho', .5, 1.5, .1, .2), ('pecho', .28, 1.54, .26, .18), ('pecho', 0, 1.54, .32, .17), ('pie_i', .42, .3, .1, .2)):
        c.par('bola', h, (x, y, z), (r * 1.2, r * .7, r), W, .06) if x else c.bola(h, (x, y, z), (r * 1.2, r * .7, r), W, .06)
    for i, (y, z, r, L) in enumerate(((.66, -.44, .3, .5), (.56, -.8, .24, .45), (.48, -1.12, .18, .55))):
        c.cristal(f'cola{i + 1}', (0, y, z + .16), (0, y + .02, z - L), r, [H, H3, H2][i], 6, i); c.cristal(f'cola{i + 1}', (0, y + .08, z), (0, y + .5 - .08 * i, z - .2), .12, W, 5, i)
    return c, dict(grieta='#d8fbff', nombre='Glaciarok')


def tentakor():
    """Ídolo hundido: máscara de bronce antiguo sobre un nudo de tentáculos."""
    c = bipedo(hom=(.6, 1.26, 0), cod=(1.04, 1.04, .1), mun=(1.36, .74, .3), pier=.36)
    P, P2, V, B1, B2, L = '#5a2a7a', '#7c3f9e', '#e88ac0', '#3f9a86', '#d8a83a', ('#7affc8', 1)
    c.material(grieta=0, lustre=.8, pincel=.7)
    c.bola('cadera', (0, .72, 0), (.44, .32, .38), P, .14).bola('pecho', (0, 1.12, 0), (.52, .42, .42), P, .14).bola('cabeza', (0, 2.1, -.2), (.76, .78, .62), P2, .1)
    # máscara
    m = dict(lustre=.6, pincel=1, grieta=.4)
    cara = ((-.62, .5), (-.3, .68), (0, .58), (.3, .68), (.62, .5), (.68, 0), (.5, -.5), (.24, -.7), (-.24, -.7), (-.5, -.5), (-.68, 0))
    c.pieza('cabeza', B.prisma(cara, .26, .06), B1, t=(0, 2.12, .42), **m); c.pieza('cabeza', B.prisma(((-.13, .5), (.13, .5), (.09, 0), (.2, -.24), (-.2, -.24), (-.09, 0)), .2, .05), B2, t=(0, 2.16, .6), **m)
    c.pieza('cabeza', B.prisma(((0, .1), (.42, .3), (.46, .12), (.06, -.06)), .16, .04), B2, t=(.08, 2.32, .58), par=True, **m)
    c.pieza('cabeza', B.caja(.84, .3, .08, .05), '#1a0f24', t=(0, 1.68, .54)); 
    for i in range(6):
        c.pieza('cabeza', B.caja(.1, .15, .1, .02, arriba=.5), B2, t=(-.32 + i * .128, 1.76, .58), giro=(180, 0, 0), **m); c.pieza('cabeza', B.caja(.1, .13, .1, .02, arriba=.5), B2, t=(-.32 + i * .128, 1.6, .58), **m)
    for s in (1, -1):
        for w, h, col, z, d in ((.38, .27, '#1a0f24', .545, .06), (.29, .18, L, .57, .06)):
            f = tuple((s * x * w, y * h) for x, y in ((-.5, -.25), (.35, -.5), (.55, .5), (-.45, .1))[::s]); c.pieza('ojos' if d and z > .56 else 'cabeza', B.prisma(f, d, .008), col, t=(s * .34, 2.14, z), pincel=0)
        c.pieza('ojos', B.cilindro(.045, .03, lados=12), '#0a2a24', t=(s * .33, 2.13, .605), giro=(90, 0, 0))
    c.pieza('cabeza', B.prisma(((-.1, 0), (.1, 0), (.24, .4), (0, .7), (-.24, .4)), .16, .04), B2, t=(0, 2.7, .4), giro=(-8, 0, 0), **m); c.pieza('cabeza', B.esfera(.11, 14), L, t=(0, 3.06, .44), pincel=0)
    c.pieza('cabeza', B.prisma(((0, -.1), (0, .16), (.34, .56), (.5, .42), (.3, .1)), .14, .04), B1, t=(.42, 2.6, .36), par=True, **m)
    # tentáculos que cuelgan de la mandíbula y salen de la espalda
    for x, L1, z, d in ((0, .74, .3, 0), (.26, .84, .28, .12), (.5, .66, .16, .3)):
        pts = [(x, 1.52, z), (x + d * .5, 1.3, z + .18), (x + d, 1.52 - L1, z + .24), (x + d * 1.5 + .05, 1.62 - L1, z + .44)]
        c.par('curva', 'mandibula', pts, [.16, .13, .09, .04], P2, .04) if x else c.curva('mandibula', pts, [.16, .13, .09, .04], P2, .04)
    c.par('curva', 'pecho', [(.4, 1.36, -.3), (1.0, 1.9, -.5), (1.46, 2.0, -.4), (1.5, 1.72, -.2)], [.18, .15, .11, .04], P, .08)
    c.par('curva', ['brazo_i', 'brazo_i', 'antebrazo_i', 'mano_i', 'mano_i'], [(.56, 1.26, 0), (.86, 1.02, .06), (1.1, .9, .12), (1.38, .74, .3), (1.5, .4, .5), (1.24, .3, .66)], [.24, .22, .21, .2, .16, .06], P2, .08)
    for h, x, y, z, r in (('brazo_i', .9, .86, .16, .08), ('antebrazo_i', 1.16, .74, .27, .075), ('mano_i', 1.38, .56, .5, .075), ('mano_i', 1.38, .4, .62, .06)):
        c.pieza(h, B.dona(r, .032, 12, 6), V, t=(x, y, z), hacia=(-.25, -.5, 1), par=True, lustre=.6)
    c.par('dona', 'antebrazo_i', (1.2, .85, .19), .23, .06, B2, .01, (20, 0, 60), **m)
    # patas de tentáculo
    c.par('capsula', 'muslo_i', (.34, .66, 0), (.42, .38, .05), .25, .2, P, .1).par('curva', ['pierna_i', 'pie_i', 'pie_i'], [(.42, .38, .05), (.46, .16, .06), (.5, .13, .36), (.6, .22, .56)], [.2, .19, .14, .05], P2, .08).par('curva', 'pie_i', [(.44, .14, 0), (.7, .12, .1), (.86, .2, .2)], [.16, .12, .04], P2, .08)
    c.curva(['cola1', 'cola2', 'cola3', 'cola3'], [(0, .56, -.3), (0, .3, -.7), (0, .3, -1.1), (0, .66, -1.4)], [.26, .2, .14, .05], P, .1)
    return c, dict(grieta='#7affc8', nombre='Tentakor')


def dunastor():
    """Rey de las dunas: cresta de huesos fósiles, coraza de arenisca y ojos de brasa."""
    c = bipedo(hom=(.74, 1.34, 0), cod=(1.14, .98, .1), mun=(1.28, .54, .28), man=(1.6, .4))
    A, A2, A3, H, T = '#c98a44', '#e0a85c', '#94582f', '#f4e6c4', '#2a8a9a'
    c.material(grieta=.3, lustre=.1, pincel=1)
    c.bola('cadera', (0, .72, 0), (.46, .32, .4), A3, .12).bola('pecho', (0, 1.12, 0), (.64, .42, .48), A, .12)
    c.bola('cabeza', (0, 2.0, 0), (.78, .62, .62), A, .1); c.caja('cabeza', (0, 1.92, .5), (.5, .24, .26), A2, .12, .1); c.bola('cabeza', (0, 1.66, .66), (.48, .11, .32), '#3a1420', .02, modo='quita'); c.caja('mandibula', (0, 1.46, .42), (.54, .13, .38), A3, .09, .06)
    dientes(c, 7, 1.74, .8, .44, .18, H, curva=.2, r=.065); dientes(c, 6, 1.56, .8, .42, .15, H, 'mandibula', True, .2, .06)
    ojos(c, .36, 2.24, .52, .2, .14, '#ff7a3a', mira=(.45, .15, 1), fondo='#3a1420')
    # cresta en abanico: costillas de fósil con tela de arena
    aban = []
    for i in range(9):
        a = math.radians(-76 + i * 19); r = 1.32 if i % 2 == 0 else 1.06; aban.append((math.sin(a) * r, math.cos(a) * r))
    c.pieza('cabeza', B.prisma(tuple(aban + [(.5, .0), (-.5, .0)]), .1, .03), T, t=(0, 2.06, -.3), giro=(-10, 0, 0), pincel=1); c.pieza('cabeza', B.prisma(tuple((x * .72, y * .72) for x, y in aban) + ((.4, 0), (-.4, 0)), .16, .03), '#d8503a', t=(0, 2.06, -.3), giro=(-10, 0, 0), pincel=1)
    for i in range(0, 9, 2):
        a = math.radians(-76 + i * 19); c.pieza('cabeza', B.torno(((.1, 0), (.075, .7), (.055, 1.2), (0, 1.52)), 8, 50), H, t=(0, 2.06, -.26), hacia=(math.sin(a), math.cos(a), -.17), pincel=1)
    c.pieza('cabeza', B.cristal(.13, .5, 5, 2), H, t=(0, 2.12, .72), hacia=(0, .8, .7), lustre=.4); c.par('capsula', 'cabeza', (.14, 2.3, .6), (.62, 2.48, .3), .09, .13, A2, .05)
    # coraza y joyas
    for i, (y, w) in enumerate(((1.32, .74), (1.1, .64), (.9, .5))):
        c.pieza('pecho', B.caja(w, .2, .16, .05), H if i % 2 else A2, t=(0, y, .42 - i * .01), giro=(6 - i * 8, 0, 0), pincel=1, grieta=.3)
    c.pieza('pecho', B.cristal(.12, .16, 6, 1), ('#ff7a3a', 1), t=(0, 1.33, .48), hacia=(0, 0, 1), pincel=0)
    c.par('capsula', 'brazo_i', (.74, 1.34, 0), (1.12, 1.0, .08), .26, .2, A, .1).par('capsula', 'antebrazo_i', (1.14, .98, .1), (1.26, .66, .24), .2, .3, A3, .08).par('bola', 'mano_i', (1.28, .48, .3), (.34, .3, .34), A, .08)
    for a, z in ((.2, .52), (0, .62), (-.2, .52)):
        c.par('capsula', 'mano_i', (1.28 + a, .42, z - .08), (1.28 + a, .2, z), .12, .09, A2, .05); c.pieza('mano_i', B.cristal(.075, .26, 4, 1), H, t=(1.28 + a, .2, z + .02), hacia=(0, -.6, 1), par=True, lustre=.4)
    for i, (x, y, L) in enumerate(((.72, 1.56, .5), (.94, 1.46, .42), (1.1, 1.28, .32))):
        c.pieza('brazo_i', B.cristal(.11, L, 5, i), H, t=(x, y - .08, -.04), hacia=(.3 + i * .35, 1, -.2), par=True, lustre=.4)
    c.par('dona', 'antebrazo_i', (1.2, .8, .17), .25, .06, T, .01, (-22, 0, 18), lustre=.6)
    c.par('capsula', 'muslo_i', (.34, .66, 0), (.4, .38, .04), .29, .23, A, .1).par('capsula', 'pierna_i', (.4, .38, .04), (.41, .18, 0), .23, .26, A3, .08).par('bola', 'pie_i', (.42, .14, .12), (.3, .15, .4), A, .08)
    for x in (.24, .42, .6):
        c.pieza('pie_i', B.cristal(.075, .22, 4, 3), H, t=(x, .1, .42), hacia=(0, -.1, 1), par=True, lustre=.4)
    c.curva(['cola1', 'cola2', 'cola3', 'cola3'], [(0, .58, -.3), (0, .42, -.75), (0, .34, -1.15), (0, .4, -1.45)], [.32, .24, .17, .09], A, .12)
    for i, (y, z) in enumerate(((.74, -.55), (.58, -.9), (.48, -1.2))):
        c.cristal(f'cola{i + 1}', (0, y - .08, z), (0, y + .32 - .05 * i, z - .2), .1, H, 5, i)
    c.pieza('cola3', B.prisma(((0, .3), (.34, 0), (0, -.3), (-.16, 0)), .16, .04), H, t=(0, .42, -1.56), giro=(0, 90, 0), pincel=1)
    return c, dict(grieta='#ff9a4a', nombre='Dunastor')


def nebulon():
    """Pedazo de galaxia con forma: piel de estrellas, anillo de planeta y garras de cometa."""
    c = bipedo(hom=(.66, 1.32, 0), cod=(1.1, 1.0, .1), mun=(1.28, .58, .28), pier=.34)
    N, N2, N3, S, R, G = '#2a1f7a', '#5a2fae', '#c04ad0', ('#ffffff', 1), '#f0b84a', ('#6af0ff', 1)
    c.material(grieta=0, lustre=.9, pincel=1)
    c.bola('cadera', (0, .72, 0), (.44, .32, .38), N, .3).bola('pecho', (0, 1.14, 0), (.6, .42, .46), N2, .3); c.bola('cabeza', (0, 2.08, 0), (.84, .74, .7), N, .12).bola('cabeza', (.3, 2.5, .1), (.52, .38, .5), N2, .4).bola('cabeza', (-.44, 1.94, .06), (.46, .46, .52), N3, .4)
    c.bola('cabeza', (0, 1.76, .62), (.54, .16, .32), ('#ff6ae0', .9), .02, modo='quita'); c.bola('mandibula', (0, 1.5, .36), (.58, .17, .36), N2, .06)
    dientes(c, 7, 1.9, .7, .48, .2, S, r=.065); dientes(c, 6, 1.64, .7, .42, .16, S, 'mandibula', True, r=.06)
    # tres ojos
    ojos(c, .38, 2.16, .6, .19, .15, '#6af0ff', mira=(.45, .05, 1), fondo='#120a3a', caida=.9, pupila='#1a1a7a'); c.calca('cabeza', (0, 2.44, .64), (0, .4, 1), ovalo(.17, .2), '#120a3a', 1); c.calca('ojos', (0, 2.44, .64), (0, .4, 1), ovalo(.125, .155), G, 2); c.calca('ojos', (0, 2.44, .64), (0, .4, 1), ovalo(.035, .12), '#1a1a7a', 3)
    # anillo inclinado y cuernos de cometa
    for r, w, col in ((1.22, .07, R), (1.36, .045, '#ff7a9a'), (1.08, .035, '#ffe8a8')):
        c.pieza('cabeza', B.dona(r, w, 48, 8), col, t=(0, 1.92, -.08), giro=(38, 0, -10), esc=(1, .55, 1), lustre=.7)
    c.par('curva', 'cabeza', [(.4, 2.66, 0), (.68, 3.02, -.06), (.62, 3.4, -.02), (.4, 3.6, .08)], [.2, .16, .1, .03], N3, .08)
    est = ((.5, 1.9, .5, .07), (-.66, 2.4, .3, .08), (-.2, 2.7, .35, .06), (.6, 2.6, .3, .06), (.74, 2.2, .3, .05), (-.7, 1.94, .3, .06), (.2, 2.76, -.4, .09), (-.4, 2.3, -.6, .08), (.4, 2.0, -.6, .06))
    for x, y, z, r in est:
        c.calca('cabeza', (x, y, z), (x, y - 2.08, z), estrella(r, .35, 4), S, 1)
    for x, y, z, r in ((.3, 1.3, .36, .06), (-.34, 1.24, .34, .05), (.36, .96, .34, .05), (-.2, 1.3, -.4, .08), (.2, 1.0, -.4, .06)):
        c.calca('pecho', (x, y, z), (x, 0, z), estrella(r, .35, 4), S, 1)
    # espiral de galaxia en el pecho
    for q in (0, 180):
        esp = [(math.cos(math.radians(a + q)) * (.05 + a * .0011), math.sin(math.radians(a + q)) * (.05 + a * .0011)) for a in range(0, 200, 25)]
        for i, (x, y) in enumerate(esp):
            c.pieza('pecho', B.esfera(.055 - i * .003, 8), S if i < 3 else G, t=(x, 1.12 + y, .44 - (x * x + y * y) * .8), esc=(1, 1, .6), pincel=0)
    c.par('capsula', 'brazo_i', (.68, 1.32, 0), (1.08, 1.02, .08), .23, .18, N2, .14).par('capsula', 'antebrazo_i', (1.1, 1.0, .1), (1.26, .68, .24), .18, .3, N, .12).par('bola', 'mano_i', (1.28, .52, .3), (.34, .3, .34), N3, .2)
    for a, z in ((.2, .52), (0, .62), (-.2, .52)):
        c.par('capsula', 'mano_i', (1.28 + a, .44, z - .1), (1.28 + a * 1.1, .2, z), .12, .08, N3, .05); c.pieza('mano_i', B.cristal(.08, .3, 5, 1), G, t=(1.28 + a * 1.1, .2, z), hacia=(0, -.7, .8), par=True, pincel=0)
    c.pieza('antebrazo_i', B.dona(.36, .045, 28, 8), R, t=(1.2, .82, .18), giro=(-14, 0, 30), par=True, lustre=.8)
    for x, y, z, r, col in ((.86, 1.6, -.04, .17, R), (1.06, 1.46, .1, .1, '#ff7a9a')):
        c.pieza('brazo_i', B.esfera(r, 16), col, t=(x, y, z), par=True, lustre=.6, pincel=1)
    c.par('capsula', 'muslo_i', (.34, .68, 0), (.39, .38, .04), .25, .21, N, .1).par('capsula', 'pierna_i', (.39, .38, .04), (.4, .18, 0), .21, .25, N2, .12).par('bola', 'pie_i', (.41, .14, .12), (.29, .15, .38), N3, .14)
    for x in (.25, .41, .57):
        c.pieza('pie_i', B.cristal(.065, .2, 4, 3), G, t=(x, .1, .42), hacia=(0, -.1, 1), par=True, pincel=0)
    c.curva(['cola1', 'cola2', 'cola3', 'cola3'], [(0, .6, -.3), (0, .44, -.7), (0, .4, -1.1), (0, .62, -1.42)], [.28, .22, .16, .09], N2, .14); c.pieza('cola3', B.prisma(tuple(estrella(.3, .45, 5)), .14, .03), G, t=(0, .72, -1.52), giro=(0, 90, 0), pincel=0)
    return c, dict(grieta='#6af0ff', nombre='Nebulón')


def trimascar():
    """Quimera de feria: tres máscaras de madera laqueada que discuten entre sí."""
    c = bipedo(hom=(.78, 1.32, 0), cod=(1.18, .98, .1), mun=(1.34, .54, .28), pier=.38)
    M, M2, R, V, O, K, C = '#3a2230', '#5a3444', '#d0302f', '#1f9a6a', '#f0b43a', '#1a0f18', '#f8ecd4'
    c.material(grieta=0, lustre=.3, pincel=1)
    c.bola('cadera', (0, .72, 0), (.48, .32, .4), M, .12).bola('pecho', (0, 1.12, -.02), (.7, .42, .48), M2, .12).bola('cabeza', (0, 1.98, -.16), (.94, .62, .6), M, .12)
    mk = dict(lustre=.85, pincel=.8)
    def mascara(hueso, col, col2, t, giro, e, cuernos):
        Rm = np.array(t, float); rx, ry, rz = giro; from sdf import rot
        Q = rot(rx, ry, rz)
        def pon(h, m, cc, p, g=(0, 0, 0), **k):
            m = B.mueve(m, p, g); c.pieza(h, m, cc, t=t, giro=giro, esc=e, **{**mk, **k})
        cara = ((-.5, .46), (-.26, .6), (.26, .6), (.5, .46), (.56, 0), (.4, -.42), (.18, -.56), (-.18, -.56), (-.4, -.42), (-.56, 0))
        pon(hueso, B.prisma(cara, .34, .1), col, (0, 0, 0)); pon(hueso, B.prisma(((-.08, .5), (.08, .5), (.1, .02), (.15, -.14), (-.15, -.14), (-.1, .02)), .16, .04), col2, (0, .04, .2))
        for s in (1, -1):
            pon(hueso, B.prisma(tuple((s * x, y) for x, y in ((.08, .1), (.42, .26), (.46, .42), (.1, .24))[::s]), .16, .03), col2, (0, 0, .2))
            pon(hueso, B.prisma(tuple((s * x, y) for x, y in ((.1, 0), (.38, -.04), (.42, .2), (.12, .08))[::s]), .06, .01), K, (0, 0, .17))
            pon('ojos', B.prisma(tuple((s * x, y) for x, y in ((.15, .02), (.34, .0), (.375, .15), (.16, .065))[::s]), .06, .008), ('#fff06a', 1), (0, 0, .19), pincel=0)
            pon('ojos', B.cilindro(.03, .03, lados=10), K, (s * .26, .055, .225), (90, 0, 0))
            for i in range(cuernos):
                pon(hueso, B.torno(((.1, 0), (.08, .2), (.05, .42), (0, .6)), 8, 50), O, (s * (.26 + i * .2), .5 - i * .14, -.02), (0, 0, -s * (14 + i * 34)))
        pon(hueso, B.prisma(((-.32, .06), (.32, .06), (.26, -.14), (-.26, -.14)), .06, .02), K, (0, -.3, .17))
        for i in range(5):
            pon(hueso, B.cristal(.055, .15, 4, i), C, (-.22 + i * .11, -.24, .2), (180, 0, 0)); 
            if i in (0, 4): pon(hueso, B.cristal(.07, .24, 4, i), C, (-.22 + i * .11, -.42, .22))
    mascara('cabeza', R, O, (0, 2.16, .46), (0, 0, 0), 1.12, 2); mascara('cabeza', V, C, (.8, 2.06, .12), (0, 52, -10), .84, 1); mascara('cabeza', '#e8892a', R, (-.8, 2.06, .12), (0, -52, 10), .84, 1)
    c.pieza('mandibula', B.caja(.66, .16, .3, .05), M2, t=(0, 1.44, .36), **mk)
    # melena de listones
    for i in range(11):
        a = math.radians(-100 + i * 20); L = .8 if i % 2 else 1.05
        c.pieza('cabeza', B.prisma(((-.13, 0), (.13, 0), (.19, L * .6), (.02, L), (-.15, L * .62)), .1, .03), [R, O, V, C][i % 4], t=(math.sin(a) * .62, 2.2 + math.cos(a) * .34, -.36), giro=(-14, 0, -math.degrees(a)), pincel=1)
    c.par('capsula', 'brazo_i', (.78, 1.32, 0), (1.16, 1.0, .08), .26, .2, M2, .1).par('capsula', 'antebrazo_i', (1.18, .98, .1), (1.32, .66, .24), .2, .3, M, .08).par('bola', 'mano_i', (1.34, .48, .3), (.34, .3, .34), M2, .08)
    for a, z in ((.2, .52), (0, .62), (-.2, .52)):
        c.par('capsula', 'mano_i', (1.34 + a, .42, z - .08), (1.34 + a, .2, z), .12, .09, M2, .05); c.pieza('mano_i', B.cristal(.075, .28, 4, 1), O, t=(1.34 + a, .2, z + .02), hacia=(0, -.6, 1), par=True, **mk)
    c.pieza('brazo_i', B.esfera(.38, 18, .0), R, t=(.86, 1.36, 0), giro=(0, 0, -30), par=True, **mk); c.pieza('brazo_i', B.dona(.38, .05, 20, 8), O, t=(.86, 1.36, 0), giro=(0, 0, -30), par=True, **mk)
    c.pieza('antebrazo_i', B.cilindro(.3, .26, .25, 14), V, t=(1.27, .78, .19), giro=(-24, 0, 20), par=True, **mk)
    c.pieza('pecho', B.prisma(tuple(ovalo(.3, .3, 8)), .12, .03), O, t=(0, 1.12, .44), **mk); c.pieza('pecho', B.prisma(tuple(estrella(.2, .5, 8)), .1, .02), R, t=(0, 1.12, .51), **mk)
    c.par('capsula', 'muslo_i', (.38, .66, 0), (.42, .38, .04), .27, .22, M2, .1).par('capsula', 'pierna_i', (.42, .38, .04), (.43, .18, 0), .22, .26, M, .08).par('bola', 'pie_i', (.44, .14, .12), (.31, .15, .38), M2, .08)
    for x in (.26, .44, .62):
        c.pieza('pie_i', B.cristal(.075, .22, 4, 3), O, t=(x, .1, .42), hacia=(0, -.1, 1), par=True, **mk)
    c.curva(['cola1', 'cola2', 'cola3', 'cola3'], [(0, .58, -.3), (0, .42, -.75), (0, .36, -1.15), (0, .5, -1.45)], [.28, .22, .16, .08], M, .12)
    for i, (y, z, r) in enumerate(((.5, -.56, .27), (.4, -.92, .22), (.38, -1.22, .17))):
        c.pieza(f'cola{i + 1}', B.dona(r, .045, 18, 8), [R, O, V][i], t=(0, y, z), giro=(90, 0, 0), **mk)
    return c, dict(grieta='#fff06a', nombre='Trimascar')


KAIJUS = [obsidron, basaltepec, raizor, mareon, tormentor, chatarrax, cristalux, eclipsor, corallion, magnetor, hongorila, glaciar, tentakor, dunastor, nebulon, trimascar]
if __name__ == '__main__':
    quiere = sys.argv[1:]
    for i, f in enumerate(KAIJUS):
        if quiere and str(i) not in quiere:
            continue
        c, x = f()
        print(i, x['nombre'], c.guarda(f'../public/modelos/kaiju{i}.mag', 13000, 120, **x), flush=True)
