"""Magas, deportistas, princesas y animalitos: gente chibi de anime con un solo esqueleto."""
import math
import sys
import numpy as np
import bloques as B
from formas import *
from formato import rgb
from sdf import Cuerpo

CLARO, TRIGO, MORENO, CANELA, OSCURO = '#ffd9bd', '#f7c49c', '#e6a87c', '#cf8a5c', '#9c6242'
NEGRO, CAFE, ROJO, RUBIO = '#2a2140', '#6a3a2a', '#d0522c', '#f2b83a'
ORO = '#f5b82e'


def base(larga=False):
    c = Cuerpo()
    for n, p, q in [('raiz', None, (0, 0, 0)), ('cadera', 'raiz', (0, .78, 0)), ('pecho', 'cadera', (0, .98, 0)), ('cabeza', 'pecho', (0, 1.4, 0)), ('ojos', 'cabeza', (0, 1.95, .6)), ('boca', 'cabeza', (0, 1.66, .62)),
                    ('extra_capa', 'pecho', (0, 1.3, -.24)), ('extra_capa2', 'extra_capa', (0, .85, -.4)), ('extra_pelo', 'cabeza', (0, 2.0, -.5)), ('extra_pelo2', 'extra_pelo', (0, 1.4, -.62)),
                    ('extra_col_i', 'cabeza', (.66, 2.2, -.1)), ('extra_col_d', 'cabeza', (-.66, 2.2, -.1)), ('ala_i', 'pecho', (.12, 1.24, -.26)), ('ala_d', 'pecho', (-.12, 1.24, -.26)), ('cola1', 'cadera', (0, .7, -.26)), ('cola2', 'cola1', (0, .62, -.6))]:
        c.hueso(n, p, q)
    for s, l in ((1, '_i'), (-1, '_d')):
        c.hueso('brazo' + l, 'pecho', (s * .34, 1.24, 0)).hueso('antebrazo' + l, 'brazo' + l, (s * .56, 1.0, .02)).hueso('mano' + l, 'antebrazo' + l, (s * .68, .74, .06))
        c.hueso('muslo' + l, 'cadera', (s * .17, .7, 0)).hueso('pierna' + l, 'muslo' + l, (s * .19, .42, .02)).hueso('pie' + l, 'pierna' + l, (s * .2, .12, 0))
    c.hueso('arma', 'mano_d', (-.7, .66, .1))
    c.material(grieta=0, lustre=.25, pincel=.55)
    return c


def cara(c, piel, iris, brillo, ceja, pestana=False, y=1.95, z=.5, tam=1.0, gesto='risa', x0=.29):
    """Ojos altos de anime: pestaña gruesa, iris en dos tonos y destellos del mismo lado."""
    w, h = .165 * tam, .225 * tam
    for s in (1, -1):
        m = (s * .3, .02, 1); x = s * x0
        c.calca('ojos', (x, y + .022, z), m, ovalo(w * 1.12, h * 1.09), '#2a1638', 1)
        if pestana:
            c.calca('ojos', (x + s * w * 1.02, y + h * .62, z), m, [(s * a, b) for a, b in ((-.05, -.05), (.06, -.02), (.12, .06), (.04, .05))], '#2a1638', 1)
        c.calca('ojos', (x, y - .012, z), m, ovalo(w * .97, h * .95), '#fffdf8', 2)
        c.calca('ojos', (x - s * .018, y - .008, z), m, ovalo(w * .8, h * .87), iris, 3)
        c.calca('ojos', (x - s * .018, y - .07 * tam, z), m, ovalo(w * .62, h * .48), (brillo, .5), 4)
        c.calca('ojos', (x - s * .018, y + .02, z), m, ovalo(w * .36, h * .44), '#1e1030', 5)
        c.calca('ojos', (x - .05 * tam, y + .085 * tam, z), m, ovalo(w * .3, h * .27), ('#ffffff', 1), 6); c.calca('ojos', (x + .05 * tam, y - .1 * tam, z), m, ovalo(w * .15, h * .13), ('#ffffff', 1), 6)
        c.calca('cabeza', (x, y + h * 1.45, z), (s * .3, .35, 1), [(a * s, b + a * .16) for a, b in raya(.12, .026)], ceja, 1)
        c.calca('cabeza', (s * .46, y - .235, z - .05), (s * .5, -.1, 1), ovalo(.085, .045), '#f58a86' if piel != OSCURO else '#c0605a', 1)
    if gesto == 'risa':
        c.calca('boca', (0, y - .27, z), (0, -.1, 1), sonrisa(.13, .15), '#7a1f3a', 1); c.calca('boca', (0, y - .345, z), (0, -.1, 1), ovalo(.07, .042), '#ff7a86', 2); c.calca('boca', (0, y - .272, z), (0, -.1, 1), [(-.1, .01), (.1, .01), (.085, -.022), (-.085, -.022)], '#ffffff', 2)
    elif gesto == 'pico':
        c.calca('boca', (0, y - .29, z), (0, -.1, 1), raya(.08, .02), '#7a2a3a', 1)


def pelo(c, estilo, col, luz=None):
    P = dict(lustre=.75, pincel=.8); k = .05
    c.bola('cabeza', (0, 2.1, -.12), (.79, .64, .68), col, .03, **P)
    c.bola('cabeza', (0, 1.8, .62), (.6, .42, .5), '#000000', .02, modo='quita')if False else None
    def mechon(pts, r, hueso='cabeza', par=False):
        (lambda *a, **q: c.par('curva', *a, **q) if par else c.curva(*a, **q))(hueso, pts, r, col, k, **P)
    if estilo == 'afro':
        for i in range(26):
            a = i * 2.4; h = 1 - i / 25 * 1.25; r = math.sqrt(max(0, 1 - h * h)); x, y, z = math.cos(a) * r, h, math.sin(a) * r
            if z > .45 and y < .35: continue
            c.bola('cabeza', (x * .74, 2.24 + y * .56, z * .62 - .14), .3, col, .07, lustre=.4, pincel=1)
        return
    # flecos que caen sobre la frente
    F = dict(picos=[(-.5, .1, 1), (-.2, .24, .9), (.12, .2, 1), (.42, .1, .9)], corto=[(-.46, .06, .9), (-.12, .2, .8), (.3, .16, .95)], lado=[(-.52, .02, 1.1), (-.28, .16, 1.0), (.0, .26, .85), (.34, .22, .9)])
    for x, sube, L in F.get('picos' if estilo in ('picos', 'mago') else 'corto' if estilo in ('corto', 'chongo') else 'lado'):
        mechon([(x * .5, 2.62, .24), (x * .95, 2.48, .54), (x * 1.18, 2.3 + sube * .2, .64), (x * 1.3 + (.05 if x > 0 else -.05), 2.34 - .22 * L, .6)], [.16, .17, .12, .02])
    mechon([(.6, 2.3, .3), (.74, 2.0, .34), (.7, 1.68, .36)], [.16, .13, .02], par=True)
    if estilo in ('picos', 'mago'):
        for x, y, z, dx, dy, dz, r in ((0, 2.6, -.1, .12, .5, .02, .22), (.36, 2.5, -.1, .34, .42, 0, .2), (-.36, 2.5, -.1, -.3, .44, 0, .2), (.6, 2.2, -.2, .42, .12, -.1, .2), (-.6, 2.2, -.2, -.42, .14, -.1, .2), (.3, 2.2, -.6, .2, .2, -.36, .22), (-.3, 2.2, -.6, -.2, .16, -.36, .22), (.0, 1.86, -.62, 0, -.16, -.3, .24), (.5, 1.8, -.42, .3, -.16, -.2, .2), (-.5, 1.8, -.42, -.3, -.16, -.2, .2)):
            if estilo == 'mago' and dy > .3: continue
            mechon([(x, y, z), (x + dx * .6, y + dy * .55, z + dz * .6), (x + dx, y + dy, z + dz)], [r, r * .7, .02])
    if estilo == 'corto':
        for x in (-.4, 0, .4):
            mechon([(x, 1.9, -.6), (x * 1.1, 1.62, -.62), (x * 1.2, 1.46, -.56)], [.24, .16, .03])
        mechon([(.05, 2.6, 0), (.16, 2.82, .06), (.3, 2.86, .16)], [.16, .1, .02])
    if estilo == 'largo':
        for x, w in ((-.5, .24), (-.2, .28), (.2, .28), (.5, .24)):
            c.curva(['extra_pelo', 'extra_pelo', 'extra_pelo2', 'extra_pelo2'], [(x, 2.1, -.5), (x * 1.16, 1.6, -.6), (x * 1.24, 1.1, -.62), (x * 1.1, .7, -.52)], [w, w * 1.05, w * .85, .04], col, .08, **P)
        mechon([(.64, 2.1, .12), (.72, 1.7, .2), (.6, 1.3, .3), (.56, 1.12, .34)], [.16, .15, .1, .02], par=True)
    if estilo == 'coletas':
        c.par('curva', ['extra_col_i'] * 4, [(.66, 2.24, -.12), (1.0, 2.26, -.16), (1.14, 1.8, -.12), (1.06, 1.3, -.02), (1.2, 1.12, .02)], [.13, .25, .25, .15, .02], col, .06, **P)
        c.par('dona', 'extra_col_i', (.76, 2.26, -.13), .13, .06, luz or '#ff5a8a', .01, (0, 0, 80))
    if estilo == 'cola':
        c.curva(['extra_pelo'] * 2 + ['extra_pelo2'] * 2, [(0, 2.4, -.62), (0, 2.5, -.96), (0, 2.0, -1.14), (0, 1.5, -1.0), (0, 1.2, -1.1)], [.15, .26, .26, .16, .02], col, .06, **P); c.dona('extra_pelo', (0, 2.44, -.76), .14, .06, luz or '#ff5a8a', .01, (70, 0, 0))
    if estilo == 'chongo':
        c.bola('cabeza', (0, 2.84, -.1), .28, col, .04, **P); c.dona('cabeza', (0, 2.66, -.1), .19, .06, luz or '#ff5a9a', .01)
    if estilo == 'chongos':
        c.par('bola', 'cabeza', (.54, 2.7, -.1), .27, col, .04, **P); c.par('dona', 'cabeza', (.44, 2.56, -.1), .17, .05, luz or '#ff5a8a', .01, (0, 0, -40))
    if estilo in ('cola', 'coletas', 'chongo', 'chongos'):
        c.bola('cabeza', (0, 1.96, -.34), (.68, .5, .44), col, .06, **P)


def cabeza(c, piel):
    c.bola('cabeza', (0, 1.98, 0), (.72, .62, .6), piel, .05).bola('cabeza', (0, 1.72, .12), (.5, .34, .44), piel, .16)
    c.par('bola', 'cabeza', (.72, 1.86, -.02), (.09, .14, .1), piel, .04)


def tronco(c, piel, ropa, manga=None, pant='#3a4a86', zapato='#d0402f', corta=True, falda=None, larga=0, guante=None, botas=False):
    """Torso, brazos y piernas. `falda`: color; `larga`: 0 a 1."""
    manga = manga or ropa
    c.capsula('cabeza', (0, 1.34, 0), (0, 1.5, .02), .13, .13, piel, .03)
    c.bola('pecho', (0, 1.12, 0), (.32, .26, .24), ropa, .06).bola('cadera', (0, .82, 0), (.28, .2, .22), ropa if falda else pant, .06)
    c.par('capsula', 'brazo_i', (.33, 1.23, 0), (.56, 1.0, .02), .135, .13, manga, .05)
    c.par('capsula', 'antebrazo_i', (.565, .99, .02), (.67, .77, .05), .105 if corta else .14, .1 if corta else .16, piel if corta else manga, .02)
    c.par('bola', 'mano_i', (.7, .68, .07), (.14, .15, .14), guante or piel, .03).par('capsula', 'mano_i', (.64, .69, .15), (.6, .64, .22), .055, .05, guante or piel, .03)
    c.par('capsula', 'muslo_i', (.17, .72, 0), (.19, .44, .02), .15, .13, pant, .04).par('capsula', 'pierna_i', (.19, .42, .02), (.2, .2, 0), .125, .13, zapato if botas else pant, .02)
    if botas:
        c.par('dona', 'pierna_i', (.19, .4, .01), .12, .045, zapato, .02)
    c.par('bola', 'pie_i', (.21, .12, .07), (.17, .13, .25), zapato, .04).par('caja', 'pie_i', (.21, .035, .08), (.15, .035, .24), '#fff4e0' if not botas else '#3a2230', .03, .01)
    if falda:
        n = 9; y1 = .72 - .5 * larga; R = .4 + .24 * larga
        for i in range(n):
            a = 2 * math.pi * i / n; x, z = math.sin(a), math.cos(a)
            c.capsula('cadera', (x * .16, .92, z * .13), (x * R, y1, z * R * .88), .16, .15, falda, .07, lustre=.3)


def capa(c, col, fuera=None, largo=1.0):
    pts = ((-.3, 1.3), (.3, 1.3), (.46, .95), (.6, .28), (.36, .34), (.18, .24), (0, .33), (-.18, .24), (-.36, .34), (-.6, .28), (-.46, .95))
    pts = tuple((x, 1.3 - (1.3 - y) * largo) for x, y in pts)
    m = B.prisma(pts, .06, .02)
    V, F, N, S = B.mueve(m, (0, 0, 0)); V = V.copy(); V[:, 2] += -.27 - (1.3 - V[:, 1]) ** 1.3 * .3 + V[:, 0] ** 2 * .5
    c.pieza('extra_capa', (V, F, N, S), col, pincel=.8, lustre=.2)
    c.par('bola', 'pecho', (.2, 1.33, -.02), (.16, .08, .2), fuera or col, .03)


def sombrero_mago(c, col, banda=ORO, estrella_=True):
    c.pieza('cabeza', B.torno(((.0, -.02), (.98, -.03), (1.06, .02), (.98, .07), (.66, .1), (.6, .2)), 34), col, t=(0, 2.42, -.08), giro=(-10, 0, 0), pincel=.9, lustre=.3)
    c.curva('cabeza', [(0, 2.42, -.08), (0, 2.8, -.16), (.06, 3.2, -.26), (.26, 3.46, -.32), (.5, 3.4, -.3)], [.68, .5, .3, .16, .07], col, .05, pincel=.9, lustre=.3)
    c.pieza('cabeza', B.torno(((.66, 0), (.7, .02), (.66, .15), (.6, .16)), 34), banda, t=(0, 2.5, -.09), giro=(-10, 0, 0), lustre=.8)
    if estrella_:
        c.pieza('cabeza', B.prisma(tuple(estrella(.19, .48)), .09, .03), ('#ffe27a', .7), t=(0, 2.7, .5), giro=(-18, 0, 0), lustre=.8); c.pieza('cabeza', B.esfera(.09, 12), ('#ffe27a', .7), t=(.54, 3.38, -.3))
        for x, y, z in ((.3, 2.86, .2), (-.34, 2.92, .12), (-.12, 3.1, .1)):
            c.calca('cabeza', (x, y, z), (x, .3, z + .3), estrella(.07, .5), ('#ffe27a', .7), 1)


def varita(c, punta='estrella', col=('#ffe27a', 1)):
    c.pieza('arma', B.cilindro(.035, .8, .045, 10), '#7a4a2c', t=(-.7, .7, .38), giro=(78, 0, 0), pincel=1)
    f = estrella(.2, .5) if punta == 'estrella' else corazon(.18)
    c.pieza('arma', B.prisma(tuple(f), .1, .03), col, t=(-.7, .79, .84), lustre=.9)


def corona(c, col=ORO, joya='#ff5a8a', r=.4, y=2.62):
    c.pieza('cabeza', B.torno(((r - .03, 0), (r + .02, 0), (r + .02, .1), (r - .03, .1)), 26), col, t=(0, y, .02), giro=(-6, 0, 0), lustre=1)
    for i in range(7):
        a = math.radians(i * 360 / 7); c.pieza('cabeza', B.cono(.1, .28 if i else .36, 4), col, t=(math.sin(a) * r, y + .08 + (-.04 * math.cos(a)) * -1, .02 + math.cos(a) * r), lustre=1); c.pieza('cabeza', B.esfera(.045, 10), '#fff4c0', t=(math.sin(a) * r, y + (.44 if i == 0 else .36), .02 + math.cos(a) * r), lustre=1)
    c.pieza('cabeza', B.esfera(.075, 12), (joya, .4), t=(0, y + .09, r + .06), lustre=1)


def balon(c, h, t, r=.24):
    c.pieza(h, B.esfera(r, 20), '#ffffff', t=t, lustre=.6)
    for i, (x, y, z) in enumerate([(0, 0, 1), (0, 0, -1)] + [(math.sin(a) * .9, .44 * (-1) ** q, math.cos(a) * .9) for q, a in enumerate(math.radians(36 + q * 36) for q in range(10))]):
        c.pieza(h, B.torno(((0, .0), (.085, -.003), (.08, .012), (0, .02)), 5), '#2a2350', t=tuple(np.array(t) + np.array((x, y, z)) / math.sqrt(x * x + y * y + z * z) * r * .97), hacia=(x, y, z))


def numero(c, col, r=.1):
    c.calca('pecho', (0, 1.13, .2), (0, 0, 1), estrella(r, .5), col, 1); c.calca('pecho', (0, 1.13, -.2), (0, 0, -1), estrella(r * 1.2, .5), col, 1)


# ── Personajes ──
def gente(id):
    c = base(); C = lambda p, i, b, ce=NEGRO, **k: cara(c, p, i, b, ce, **k)
    if id == 'mago':
        cabeza(c, MORENO); pelo(c, 'mago', CAFE); C(MORENO, '#2f5fd0', '#7ad0ff'); tronco(c, MORENO, '#4a56d0', pant='#2f3486', zapato='#8a4b2c', corta=False, falda='#4a56d0', larga=.35, botas=True); capa(c, '#d8453f', '#ffcf5a'); sombrero_mago(c, '#4a56d0'); varita(c)
        c.dona('cadera', (0, .9, 0), .26, .05, ORO, .01); c.calca('cadera', (.16, .62, .36), (.3, 0, 1), estrella(.08, .5), ('#ffe27a', .7), 1); c.calca('cadera', (-.2, .74, .3), (-.3, 0, 1), estrella(.06, .5), ('#ffe27a', .7), 1)
    elif id == 'maga':
        cabeza(c, CLARO); pelo(c, 'largo', ROJO); C(CLARO, '#7a3fc0', '#ff9af0', ROJO, pestana=True); tronco(c, CLARO, '#7a45d0', pant='#4a2f8c', zapato='#ff7ab0', corta=False, falda='#7a45d0', larga=.4, botas=True); sombrero_mago(c, '#7a45d0', '#ff7ab0'); varita(c, 'corazon', ('#ff8ac0', 1)); c.dona('cadera', (0, .9, 0), .26, .05, '#ff7ab0', .01)
    elif id == 'niño':
        cabeza(c, MORENO); pelo(c, 'picos', NEGRO); C(MORENO, '#8a4a1f', '#ffb04a'); tronco(c, MORENO, '#ffab2e', pant='#2f7f9c', zapato='#e0402f'); numero(c, '#fff4d0', .12)
    elif id == 'niña':
        cabeza(c, CANELA); pelo(c, 'chongos', NEGRO, '#ffcf3a'); C(CANELA, '#6a3a1f', '#ff9a5a', pestana=True); tronco(c, CANELA, '#e84a7a', pant='#f7f0ff', zapato='#ffcf3a', falda='#e84a7a'); numero(c, '#fff4d0', .1)
    elif id == 'princesa':
        cabeza(c, CANELA); pelo(c, 'largo', NEGRO); C(CANELA, '#b0307a', '#ff9ac8', pestana=True); tronco(c, CANELA, '#f06aa8', pant=CANELA, zapato='#d14a86', falda='#ff8ac0', larga=1, guante='#fff4fa'); corona(c)
        c.par('bola', 'brazo_i', (.36, 1.22, 0), .19, '#ffc0dc', .03); c.dona('cadera', (0, .9, 0), .25, .05, ORO, .01)
        for i in range(9): a = 2 * math.pi * i / 9; c.bola('cadera', (math.sin(a) * .62, .2, math.cos(a) * .55), .11, '#fff0f8', .03)
    elif id == 'superhéroe':
        cabeza(c, TRIGO); pelo(c, 'picos', NEGRO); mascara(c, '#e0402f'); C(TRIGO, '#1f5fd0', '#7ad0ff'); tronco(c, TRIGO, '#2f6fe0', pant='#2f6fe0', zapato='#e0402f', corta=False, guante='#e0402f', botas=True); capa(c, '#e0402f', '#e0402f'); c.dona('cadera', (0, .88, 0), .27, .05, ORO, .01); numero(c, ORO, .15)
    elif id == 'superheroína':
        cabeza(c, OSCURO); pelo(c, 'afro', NEGRO); mascara(c, ORO); C(OSCURO, '#7a3fc0', '#e0a0ff', pestana=True); tronco(c, OSCURO, '#a035d0', pant=ORO, zapato='#a035d0', corta=False, guante=ORO, botas=True, falda='#a035d0'); capa(c, '#ff9a2b', '#ff9a2b'); numero(c, ORO, .15)
    elif id == 'futbolista':
        cabeza(c, TRIGO); pelo(c, 'corto', CAFE); C(TRIGO, '#1f8a4a', '#8affa0', CAFE); tronco(c, TRIGO, '#1fa85a', pant='#ffffff', zapato='#ff7a2b'); numero(c, '#ffffff', .13); c.par('dona', 'pierna_i', (.19, .4, .01), .12, .035, '#1fa85a', .01); balon(c, 'mano_i', (.92, .62, .14))
    elif id == 'futbolista estrella':
        cabeza(c, OSCURO); pelo(c, 'cola', NEGRO, ORO); C(OSCURO, '#8a4a1f', '#ffc04a', pestana=True); tronco(c, OSCURO, '#e8354a', pant='#2f3b9c', zapato=ORO); numero(c, ORO, .14); c.par('dona', 'pierna_i', (.19, .4, .01), .12, .035, ORO, .01); balon(c, 'mano_i', (.92, .62, .14))
    elif id == 'basquetbolista':
        cabeza(c, CANELA); pelo(c, 'picos', NEGRO); C(CANELA, '#5a2f9c', '#c09aff'); tronco(c, CANELA, '#7a35c8', manga=CANELA, pant='#7a35c8', zapato='#ff8a2b'); numero(c, ORO, .13); c.pieza('cabeza', B.torno(((.74, 0), (.79, .03), (.76, .16), (.7, .17)), 30), ORO, t=(0, 2.3, -.02), giro=(-8, 0, 0), esc=(1, 1, .92))
        c.pieza('mano_i', B.esfera(.27, 20), '#f07a24', t=(.94, .62, .14), pincel=1)
        for g in ((0, 0, 0), (90, 0, 0), (0, 0, 90)): c.pieza('mano_i', B.dona(.268, .012, 24, 6), '#5a2414', t=(.94, .62, .14), giro=g)
    elif id == 'tenista':
        cabeza(c, CLARO); pelo(c, 'cola', RUBIO, '#ff5a8a'); C(CLARO, '#2a8ac0', '#9af0ff', '#b8802a', pestana=True); tronco(c, CLARO, '#ffffff', pant=CLARO, zapato='#ff5a8a', falda='#ff8ab0'); c.pieza('cabeza', B.torno(((.74, 0), (.8, .02), (.77, .13), (.7, .14)), 30), '#ff5a8a', t=(0, 2.32, -.02), giro=(-8, 0, 0), esc=(1, 1, .92))
        c.pieza('arma', B.cilindro(.04, .5), '#7a4a2c', t=(-.7, .7, .3), giro=(80, 0, 0)); c.pieza('arma', B.dona(.24, .035, 26, 8), '#ff4a5a', t=(-.7, .78, .78), giro=(90, 0, 0), esc=(1, 1, 1.2), lustre=.9)
        for i in range(-2, 3): c.pieza('arma', B.caja(.012, .5 - abs(i) * .05, .012, 0), '#ffffff', t=(-.7 + i * .08, .78, .78)); c.pieza('arma', B.caja(.42 - abs(i) * .05, .012, .012, 0), '#ffffff', t=(-.7, .78 + i * .09, .78))
    elif id == 'karateca':
        cabeza(c, TRIGO); pelo(c, 'picos', NEGRO); C(TRIGO, '#5a3a1f', '#ffb04a', gesto='pico'); tronco(c, TRIGO, '#fbfbff', pant='#fbfbff', zapato=TRIGO, corta=False); c.dona('cadera', (0, .9, 0), .27, .055, '#2a2340', .01); c.par('capsula', 'cadera', (.03, .88, .28), (.13, .62, .32), .045, .05, '#2a2340', .01); cinta(c, '#e8354a')
        for s in (1, -1): c.pieza('pecho', B.caja(.07, .4, .05, .02), '#c8d0e8', t=(s * .07, 1.18, .235), giro=(-6, 0, -s * 28))
    elif id == 'gimnasta':
        cabeza(c, MORENO); pelo(c, 'chongo', CAFE, ORO); C(MORENO, '#1f8a8a', '#8afff0', CAFE, pestana=True); tronco(c, MORENO, '#16b0a8', pant=MORENO, zapato=MORENO, corta=False, falda='#7af0e0'); numero(c, ORO, .12)
        c.pieza('arma', B.cilindro(.03, .5), '#ffffff', t=(-.7, .72, .3), giro=(78, 0, 0)); c.curva('arma', [(-.7, .78, .54), (-.9, 1.0, .8), (-.66, 1.24, .9), (-.9, 1.5, .86), (-.7, 1.76, .7), (-.86, 1.96, .5)], [.05, .06, .06, .06, .05, .02], '#ff4a8a', .01)
    elif id == 'ninja':
        cabeza(c, TRIGO); K = '#3a3f7a'
        c.bola('cabeza', (0, 2.0, -.03), (.79, .7, .68), K, .02); c.bola('cabeza', (0, 1.96, .62), (.6, .25, .4), TRIGO, .012, modo='pinta'); None
        C(TRIGO, '#c0302f', '#ff9a7a', tam=.86, gesto=''); tronco(c, TRIGO, K, pant='#2b2f5c', zapato='#1f2240', corta=False, botas=True, guante='#1f2240'); cinta(c, '#e8354a', .81); c.dona('cadera', (0, .88, 0), .27, .055, '#e8354a', .01)
        c.curva('extra_capa', [(0, 1.36, -.24), (.2, 1.3, -.7), (.05, 1.44, -1.1), (.25, 1.36, -1.4)], [.14, .11, .08, .02], '#e8354a', .02); c.dona('pecho', (0, 1.36, 0), .2, .1, '#e8354a', .02)
        c.pieza('arma', B.caja(.05, .06, .9, .02, frente=.4), '#e8eefc', t=(-.7, .74, .66), giro=(-10, 0, 0), lustre=1); c.pieza('arma', B.cilindro(.045, .3), '#e8354a', t=(-.7, .66, .1), giro=(80, 0, 0))
    elif id == 'sirena':
        cabeza(c, MORENO); pelo(c, 'largo', '#e0408a'); C(MORENO, '#1f8a9c', '#8afff0', '#a02a6a', pestana=True); T, T2 = '#1fb0a0', '#7af0d0'
        c.capsula('cabeza', (0, 1.34, 0), (0, 1.5, .02), .13, .13, MORENO, .03).bola('pecho', (0, 1.12, 0), (.3, .26, .22), MORENO, .06)
        c.par('capsula', 'brazo_i', (.33, 1.23, 0), (.56, 1.0, .02), .11, .1, MORENO, .05).par('capsula', 'antebrazo_i', (.565, .99, .02), (.67, .77, .05), .1, .1, MORENO, .02).par('bola', 'mano_i', (.7, .68, .07), (.13, .14, .13), MORENO, .03)
        c.par('bola', 'pecho', (.13, 1.12, .2), (.14, .12, .08), '#a86fe0', .02)
        c.curva(['cadera', 'cola1', 'cola2'], [(0, .92, 0), (0, .56, .06), (0, .3, -.24), (0, .34, -.66)], [.29, .27, .2, .09], T, .06, lustre=.9)
        c.dona('cadera', (0, .9, 0), .25, .055, T2, .02)
        c.pieza('cola2', B.prisma(((-.05, 0), (.05, 0), (.42, .34), (.5, .7), (.2, .56), (0, .4), (-.2, .56), (-.5, .7), (-.42, .34)), .09, .03), T2, t=(0, .32, -.6), giro=(-50, 0, 0), lustre=.9)
        c.pieza('cabeza', B.prisma(tuple(estrella(.2, .55)), .1, .03), '#ffab2e', t=(.48, 2.44, .42), giro=(-10, 30, 0), pincel=1)
        for i in range(5): c.calca('cadera' if i < 2 else 'cola1', ((-.1, .1, 0, -.12, .12)[i], (.78, .78, .66, .54, .54)[i], .3), (0, .1, 1), sonrisa(.075, .07), T2, 1)
    elif id == 'hada':
        cabeza(c, CLARO); pelo(c, 'cola', '#ff9a4a', '#5ad08a'); C(CLARO, '#1f9a5a', '#c0ff9a', '#c0602a', pestana=True); tronco(c, CLARO, '#4ac08a', manga=CLARO, pant=CLARO, zapato='#2f8f5b')
        for i in range(8): a = 2 * math.pi * i / 8; c.pieza('cadera', B.prisma(((-.14, .1), (.14, .1), (.18, -.2), (0, -.5), (-.18, -.2)), .05, .02), '#5ad08a' if i % 2 else '#9af0a0', t=(math.sin(a) * .24, .84, math.cos(a) * .21), giro=(-24, math.degrees(a), 0), pincel=1)
        ala = ((0, -.05), (.16, .5), (.6, .92), (.96, .8), (.92, .36), (.5, .02)); ala2 = ((0, .05), (.4, -.02), (.72, -.28), (.6, -.6), (.3, -.52))
        c.pieza('ala_i', B.prisma(ala, .05, .02), ('#b8f0ff', .55), t=(.1, 1.24, -.3), giro=(0, 24, 0), par=True, lustre=1); c.pieza('ala_i', B.prisma(ala2, .05, .02), ('#e0c8ff', .55), t=(.1, 1.2, -.3), giro=(0, 24, 0), par=True, lustre=1)
        varita(c); c.par('curva', 'cabeza', [(.14, 2.66, .2), (.2, 3.0, .3), (.34, 3.14, .42)], [.03, .025, .025], '#c0602a', .01); c.par('bola', 'cabeza', (.36, 3.15, .44), .07, ('#ffe27a', .8), .01)
    elif id == 'bailarina':
        cabeza(c, MORENO); pelo(c, 'chongo', NEGRO, '#ff5a9a'); C(MORENO, '#a0407a', '#ffb0d8', pestana=True); tronco(c, MORENO, '#ff8ac0', manga=MORENO, pant='#ffe3ef', zapato='#ff6aa8')
        for k, (R, y, col) in enumerate(((.74, .84, '#ffc4de'), (.62, .8, '#ffe0ee'))):
            c.pieza('cadera', B.prisma(tuple(((R + .05 * math.cos(a * 12)) * math.cos(a), (R + .05 * math.cos(a * 12)) * math.sin(a)) for a in (2 * math.pi * i / 48 for i in range(48))), .06, .02), col, t=(0, y, 0), giro=(90, 0, 0), pincel=1)
        c.dona('cadera', (0, .9, 0), .24, .045, '#ff5a9a', .01)
    elif id == 'chef':
        cabeza(c, TRIGO); pelo(c, 'corto', ROJO); C(TRIGO, '#2f8a3a', '#c0ff8a', ROJO); tronco(c, TRIGO, '#ffffff', pant='#5a6a9c', zapato='#2d2a4e', corta=False); c.dona('pecho', (0, 1.34, 0), .19, .07, '#e8354a', .02); c.par('bola', 'pecho', (.09, 1.26, .24), (.1, .07, .06), '#e8354a', .02)
        c.pieza('cabeza', B.torno(((.6, 0), (.64, .03), (.62, .3), (.56, .32)), 28), '#ffffff', t=(0, 2.44, -.06), giro=(-8, 0, 0))
        for i in range(7): a = 2 * math.pi * i / 7; c.bola('cabeza', (math.sin(a) * .4, 2.98, -.1 + math.cos(a) * .4), .32, '#ffffff', .06)
        c.bola('cabeza', (0, 3.14, -.1), .4, '#ffffff', .06)
        for y in (1.18, 1.02): c.par('bola', 'pecho', (.09, y, .24), .035, '#e8354a', .005)
        c.pieza('arma', B.cilindro(.04, .5), '#c08a4a', t=(-.7, .72, .32), giro=(78, 0, 0)); c.pieza('arma', B.esfera(.15, 14), '#c08a4a', t=(-.7, .78, .62), esc=(1, .5, 1.3))
    elif id == 'piloto':
        cabeza(c, MORENO); C(MORENO, '#2f5fd0', '#8ad0ff'); R = '#e8354a'
        c.bola('cabeza', (0, 2.06, -.06), (.86, .74, .74), R, .02, lustre=1); c.bola('cabeza', (0, 1.88, .76), (.66, .5, .56), MORENO, .02, modo='quita'); c.caja('cabeza', (0, 2.42, .62), (.5, .07, .12), '#2a2350', .05, .01, (-24, 0, 0)); c.capsula('cabeza', (0, 2.72, .3), (0, 2.6, -.6), .12, .12, '#ffffff', .01)
        c.vol = [v for v in c.vol]; c.bola('cabeza', (0, 1.9, .08), (.68, .56, .56), MORENO, .015); tronco(c, MORENO, R, pant=R, zapato='#2a2350', corta=False, guante='#2a2350', botas=True); numero(c, ORO, .12); c.dona('cadera', (0, .88, 0), .27, .05, '#ffffff', .01)
    elif id == 'astronauta':
        cabeza(c, CANELA); pelo(c, 'corto', NEGRO); C(CANELA, '#5a3a1f', '#ffc04a'); W, O = '#f4f7ff', '#ff8a2b'
        tronco(c, CANELA, W, pant=W, zapato=O, corta=False, guante=O, botas=True); c.dona('pecho', (0, 1.36, 0), .34, .1, '#b8c4e0', .02); c.pieza('pecho', B.caja(.36, .24, .1, .03), '#4a5a90', t=(0, 1.1, .24)); [c.pieza('pecho', B.esfera(.04, 10), (q, 1), t=(-.1 + i * .1, 1.1, .3)) for i, q in enumerate(('#ff5a5a', '#5affa0', '#ffe27a'))]
        c.pieza('cabeza', B.dona(.8, .075, 36, 10), W, t=(0, 1.98, .06), giro=(90, 0, 0), esc=(1, 1, .92), lustre=.9); c.bola('cabeza', (0, 2.0, -.2), (.94, .84, .74), W, .01); c.bola('cabeza', (0, 1.98, .62), (.8, .72, .86), CANELA, .01, modo='quita')
        c.vol.sort(key=lambda v: 0 if v['c'][0] > .9 and v['caja'][1][1] > 2.7 or v['modo'] == 'quita' else 1); c.caja('pecho', (0, 1.12, -.36), (.28, .3, .14), '#c2cde8', .08, .02); c.par('dona', 'cabeza', (.9, 1.96, -.06), .1, .05, O, .01, (0, 0, 90))
    elif id == 'caballero':
        cabeza(c, TRIGO); C(TRIGO, '#2f5fd0', '#8ad0ff'); P, P2 = '#c4d0ea', '#8a9ac4'
        c.bola('cabeza', (0, 2.08, -.08), (.86, .76, .74), P, .02, lustre=1); c.bola('cabeza', (0, 1.87, .76), (.66, .48, .56), TRIGO, .02, modo='quita'); c.bola('cabeza', (0, 1.9, .08), (.68, .56, .56), TRIGO, .015)
        c.pieza('cabeza', B.torno(((.86, 0), (.9, .02), (.88, .12), (.84, .12)), 34), ORO, t=(0, 2.24, -.04), giro=(-10, 0, 0), esc=(1, 1, .9), lustre=1); c.curva('extra_pelo', [(0, 2.7, .1), (0, 3.1, -.1), (0, 3.0, -.6), (0, 2.5, -1.0)], [.1, .2, .2, .03], '#e8354a', .03)
        tronco(c, TRIGO, P, pant=P2, zapato=P2, corta=False, guante=P2, botas=True); c.par('bola', 'brazo_i', (.38, 1.26, 0), .2, ORO, .02, lustre=1); capa(c, '#e8354a', '#e8354a'); numero(c, '#e8354a', .13)
        c.pieza('arma', B.prisma(((-.07, 0), (.07, 0), (.075, .95), (0, 1.15), (-.075, .95)), .05, .02), '#f0f6ff', t=(-.7, .74, .22), giro=(80, 0, 0), lustre=1); c.pieza('arma', B.caja(.36, .08, .09, .03), ORO, t=(-.7, .73, .2), giro=(80, 0, 0), lustre=1)
    elif id == 'pirata':
        cabeza(c, MORENO); pelo(c, 'picos' if 0 else 'corto', CAFE); C(MORENO, '#2f8a8a', '#8afff0', CAFE); tronco(c, MORENO, '#ffffff', pant='#5a3b4c', zapato='#2d2a4e', corta=False, botas=True)
        for y in (1.22, 1.06): c.dona('pecho', (0, y, 0), .24, .055, '#e8354a', .01)
        c.dona('cadera', (0, .88, 0), .26, .06, '#e8354a', .01); K = '#2f2a56'
        c.pieza('cabeza', B.prisma(((-1.0, .06), (-.66, -.14), (0, -.2), (.66, -.14), (1.0, .06), (.7, .5), (.26, .76), (-.26, .76), (-.7, .5)), .3, .1), K, t=(0, 2.6, .24), giro=(-12, 0, 0), pincel=.9); c.bola('cabeza', (0, 2.6, -.1), (.68, .4, .6), K, .02)
        c.pieza('cabeza', B.prisma(((-1.0, .1), (-.66, -.1), (0, -.16), (.66, -.1), (1.0, .1), (.66, -.0), (0, -.06), (-.66, .0)), .34, .02), ORO, t=(0, 2.6, .24), giro=(-12, 0, 0), lustre=1); c.pieza('cabeza', B.prisma(tuple(estrella(.18, .5)), .08, .02), ORO, t=(0, 2.9, .38), giro=(-12, 0, 0), lustre=1)
        c.pieza('arma', B.prisma(((-.06, 0), (.06, 0), (.14, .5), (.1, .9), (-.06, 1.06), (.0, .5)), .04, .015), '#e8f0ff', t=(-.7, .74, .2), giro=(80, 0, 0), lustre=1); c.pieza('arma', B.dona(.12, .03, 16, 6), ORO, t=(-.7, .7, .16), giro=(0, 0, 90), lustre=1)
    elif id == 'príncipe':
        cabeza(c, OSCURO); pelo(c, 'picos', NEGRO); C(OSCURO, '#2f6fd0', '#9ae0ff'); tronco(c, OSCURO, '#2f56c0', pant='#f4f0ff', zapato='#2a2350', corta=False, botas=True, guante='#ffffff'); capa(c, '#8a2f9c', ORO); corona(c, ORO, '#5ad0ff', .36, 2.66); c.dona('cadera', (0, .88, 0), .27, .05, ORO, .01); c.par('bola', 'brazo_i', (.36, 1.3, 0), (.18, .08, .17), ORO, .02); [c.par('bola', 'pecho', (.1, y, .24), .035, ORO, .005) for y in (1.24, 1.1, .98)]
    elif id == 'pastelera':
        cabeza(c, CANELA); pelo(c, 'coletas', '#7a3a2a', '#ffcf3a'); C(CANELA, '#a0502a', '#ffc07a', CAFE, pestana=True); tronco(c, CANELA, '#ff9a8a', pant='#fff0e0', zapato='#e0604a', falda='#ff9a8a', larga=.2); c.pieza('cadera', B.prisma(((-.22, .2), (.22, .2), (.3, -.26), (0, -.34), (-.3, -.26)), .05, .02), '#ffffff', t=(0, .84, .36), giro=(-16, 0, 0)); c.pieza('pecho', B.caja(.34, .3, .05, .02), '#ffffff', t=(0, 1.1, .24))
        c.pieza('cabeza', B.torno(((.5, 0), (.54, .03), (.52, .2), (.46, .22)), 28), '#ffffff', t=(0, 2.56, 0), giro=(-6, 0, 0)); [c.bola('cabeza', (math.sin(a) * .32, 2.94, math.cos(a) * .32), .27, '#ffffff', .06) for a in (2 * math.pi * i / 6 for i in range(6))]; c.bola('cabeza', (0, 3.06, 0), .32, '#ffffff', .06)
    return c


def antifaz(lado):
    """Medio antifaz delgado, pegado a la cara y con la punta hacia la sien. Los ojos quedan encima."""
    t = Cuerpo(); t.hueso('cabeza', None, (0, 0, 0)); t.material(grieta=0, lustre=0, pincel=0); cabeza(t, '#ffffff'); campo = lambda p: t._campo(p.astype(np.float32))
    n = 72; T = np.linspace(0, 2 * math.pi, n, endpoint=False); g = lambda c, w: np.exp(-(((np.degrees(T) - c + 180) % 360 - 180) / w) ** 2)
    ojo = 1 / np.sqrt((np.cos(T) / .185) ** 2 + (np.sin(T) / .245) ** 2); fuera = ojo + .06 + .25 * g(30, 17) + .05 * g(0, 40) + .1 * g(180, 38) + .03 * g(235, 30)
    V, N = [], []
    for r, h in zip([ojo * .84, ojo * .97, ojo + .03, fuera - .012, fuera], [-.02, .001, .014, .016, -.014]):
        x = np.maximum(.29 + r * np.cos(T), 0); y = 1.95 + r * np.sin(T); a, b = np.zeros(n), np.full(n, .95)
        for _ in range(22): z = (a + b) / 2; d = campo(np.stack([x, y, z], 1)); a = np.where(d < 0, z, a); b = np.where(d < 0, b, z)
        q = np.stack([x, y, a], 1); e = .02; G = np.stack([campo(q + np.eye(3)[i] * e) - campo(q - np.eye(3)[i] * e) for i in range(3)], 1); G /= np.linalg.norm(G, axis=1, keepdims=True); V.append(q + G * h); N.append(G)
    V, N = np.concatenate(V), np.concatenate(N); F = [t_ for a in range(4) for i in range(n) for q in ((i + 1) % n,) for t_ in ((a * n + i, (a + 1) * n + i, (a + 1) * n + q), (a * n + i, (a + 1) * n + q, a * n + q))]
    m = (V, np.array(F, np.int32), N, N); return m if lado > 0 else B.espejo(m)


def mascara(c, col): [c.pieza('cabeza', antifaz(s), col, lustre=.5) for s in (1, -1)]


def cinta(c, col, r=.79):
    c.pieza('cabeza', B.torno(((r - .06, 0), (r, .02), (r - .02, .14), (r - .07, .15)), 32), col, t=(0, 2.26, -.02), giro=(-8, 0, 0), esc=(1, 1, .93))
    c.curva('extra_pelo', [(0, 2.24, -.7), (.16, 2.2, -1.0), (.1, 2.0, -1.25)], [.07, .09, .03], col, .01); c.curva('extra_pelo', [(0, 2.24, -.7), (-.16, 2.3, -.95), (-.24, 2.16, -1.22)], [.07, .08, .03], col, .01)


def bicho(id):
    """Animales de pie, con la misma cabeza grande y ojos de anime."""
    c = base(); I = dict(gato=('#ff9a3a', '#fff0d8', '#2a9a5a', '#c0ff7a'), tigre=('#ff7a14', '#fff4e4', '#c07a14', '#ffe27a'), conejo=('#f4eefc', '#ffffff', '#d0407a', '#ffa0c8'), dinosaurio=('#4ab04a', '#e4f7b0', '#c05a14', '#ffd05a'), dragón=('#e0403f', '#ffe0a0', '#1f8a5a', '#a0ff8a'), unicornio=('#fbf6ff', '#ffffff', '#7a4fd0', '#d0b0ff'))[id]
    A, P, ir, br = I
    c.bola('cabeza', (0, 1.98, 0), (.74, .62, .62), A, .05); c.bola('cabeza', (0, 1.74, .4), (.4, .26, .3), P, .1)
    c.bola('pecho', (0, 1.1, 0), (.34, .3, .28), A, .08).bola('cadera', (0, .82, 0), (.34, .26, .29), A, .1).bola('cadera', (0, .94, .16), (.24, .3, .18), P, .03)
    c.par('capsula', 'brazo_i', (.32, 1.22, 0), (.55, 1.0, .02), .14, .13, A, .06).par('capsula', 'antebrazo_i', (.56, .99, .02), (.67, .77, .05), .13, .14, A, .05).par('bola', 'mano_i', (.7, .69, .07), (.16, .16, .16), P if id in ('gato', 'tigre', 'conejo') else A, .04)
    c.par('capsula', 'muslo_i', (.18, .72, 0), (.2, .44, .02), .18, .15, A, .06).par('capsula', 'pierna_i', (.2, .42, .02), (.21, .2, 0), .15, .15, A, .04).par('bola', 'pie_i', (.22, .12, .08), (.19, .13, .27), P if id in ('gato', 'tigre', 'conejo') else A, .05)
    cara(c, A, ir, br, '#5a2a3a', pestana=id in ('unicornio', 'conejo'), z=.52)
    c.calca('cabeza', (0, 1.8, .66), (0, .2, 1), ovalo(.07, .05), '#ff7a8a' if id not in ('dinosaurio', 'dragón', 'unicornio') else '#5a2a3a', 1) if id not in ('dinosaurio', 'dragón', 'unicornio') else [c.calca('cabeza', (s * .1, 1.82, .66), (s * .1, .2, 1), ovalo(.025, .035), '#5a2a3a', 1) for s in (1, -1)]
    if id in ('gato', 'tigre'):
        for s in (1, -1):
            c.pieza('cabeza', B.torno(((.27, 0), (.2, .24), (.05, .5), (0, .52)), 5, 30), A, t=(s * .46, 2.38, .0), giro=(0, 0, -s * 20), pincel=.8); c.pieza('cabeza', B.torno(((.16, 0), (.1, .2), (0, .36)), 5, 30), '#ff9aa8', t=(s * .45, 2.42, .1), giro=(6, 0, -s * 20))
            for q in (0, 1): c.pieza('cabeza', B.caja(.36, .02, .02, .005), '#5a2a3a', t=(s * .68, 1.78 - q * .09, .5), giro=(0, s * 34, s * (6 - q * 14)))
        c.curva(['cola1', 'cola2', 'cola2'], [(0, .74, -.24), (0, .62, -.6), (0, .9, -.86), (.06, 1.26, -.8)], [.11, .11, .11, .1], A, .05)
        ray = '#d8651a' if id == 'gato' else '#3a2240'
        for x, y, z, w in ((0, 2.5, .42, .05), (.17, 2.46, .42, .045), (-.17, 2.46, .42, .045)): c.calca('cabeza', (x, y, z), (x, .8, z + .2), [(a * .5, b) for a, b in gajo(w * 2.2, .16)], ray, 1)
        for s in (1, -1):
            for y in (1.98, 1.8): c.calca('cabeza', (s * .7, y, .1), (s, 0, .4), raya(.13, .03), ray, 1)
        if id == 'tigre':
            for q in (1, -1):
                for y, z in ((2.2, .3), (2.02, .24), (1.84, .22)): c.calca('cabeza', (q * .66, y, z), (q, .1, .5), [(a * -q, b) for a, b in ((-.2, 0), (.1, .06), (.1, -.05))], ray, 1)
                c.calca('cabeza', (q * .24, 2.44, .4), (q * .3, .8, .6), [(a, b) for a, b in gajo(.12, .2)], ray, 1); c.bola('cabeza', (q * .6, 1.66, .16), (.18, .2, .16), P, .05)
                for h, a in (('brazo_i', (.46, 1.1, .1)), ('antebrazo_i', (.62, .88, .12)), ('muslo_i', (.24, .56, .14))): c.calca(h if q > 0 else h[:-1] + 'd', (a[0] * q, a[1], a[2]), (q * .6, .2, 1), raya(.12, .03), ray, 1)
            for y in (1.24, 1.06, .88): c.calca('pecho' if y > 1 else 'cadera', (0, y, -.26), (0, 0, -1), raya(.18, .035), ray, 1)
        c.bola('cola2', (.07, 1.3, -.78), .12, P if id == 'gato' else ray, .03)
        c.dona('pecho', (0, 1.36, 0), .22, .05, '#3a6fe0' if id == 'gato' else '#e8354a', .01); c.pieza('pecho', B.esfera(.08, 12), ORO, t=(0, 1.3, .28), lustre=1)
    elif id == 'conejo':
        for s in (1, -1): c.curva('cabeza' if s < 0 else 'extra_col_i', [(s * .26, 2.4, -.05), (s * .34, 2.9, -.1), (s * .4 + (.2 if s > 0 else 0), 3.3, -.04 + (.1 if s > 0 else 0))], [.17, .19, .09], A, .06); c.calca('cabeza' if s < 0 else 'extra_col_i', (s * .33, 2.84, .06), (s * .1, .1, 1), ovalo(.08, .3), '#ffa8c0', 1)
        c.bola('cola1', (0, .74, -.36), .17, '#ffffff', .03); c.dona('pecho', (0, 1.36, 0), .21, .06, '#ff7ab0', .01); c.par('bola', 'pecho', (.13, 1.32, .25), (.13, .09, .06), '#ff7ab0', .02)
        for s in (1, -1): c.pieza('cabeza', B.caja(.07, .1, .04, .01), '#ffffff', t=(s * .038, 1.6, .64))
    elif id == 'dinosaurio':
        for i, (y, z, r, h) in enumerate(((2.56, .1, .15, 'cabeza'), (2.5, -.24, .18, 'cabeza'), (2.18, -.56, .18, 'cabeza'), (1.2, -.3, .15, 'pecho'), (.86, -.36, .15, 'cadera'))): c.pieza(h, B.prisma(((-r, 0), (r, 0), (0, r * 2)), .09, .03), '#ff9a2b', t=(0, y, z), giro=(-20 - i * 28, 0, 0) if i < 3 else (-90, 0, 0), pincel=1)
        c.curva(['cola1', 'cola2', 'cola2'], [(0, .74, -.2), (0, .5, -.56), (0, .4, -.9), (0, .52, -1.2)], [.26, .19, .12, .04], A, .08)
        for s in (1, -1): c.pieza('cabeza', B.cristal(.05, .1, 4, 1), '#ffffff', t=(s * .16, 1.63, .62), giro=(180, 0, 0))
        for x, y, z in ((.5, 2.36, .2), (-.54, 2.3, .1), (.62, 2.1, -.3)): c.calca('cabeza', (x, y, z), (x, .5, z), ovalo(.09, .08), '#2f8a3f', 1)
    elif id == 'dragón':
        c.par('curva', 'cabeza', [(.34, 2.44, -.1), (.52, 2.76, -.24), (.5, 3.08, -.2)], [.14, .1, .02], ORO, .03, lustre=.8); c.curva(['cola1', 'cola2', 'cola2'], [(0, .74, -.2), (0, .5, -.56), (0, .44, -.9), (0, .7, -1.16)], [.24, .17, .11, .05], A, .08); c.pieza('cola2', B.prisma(((0, .22), (.2, 0), (0, -.1), (-.2, 0)), .09, .03), ORO, t=(0, .78, -1.2), giro=(-30, 0, 0))
        ala = ((0, 0), (.14, .52), (.6, .8), (1.02, .66), (.84, .4), (.8, .1), (.56, .16), (.42, -.12), (.24, .02)); c.pieza('ala_i', B.prisma(ala, .07, .025), '#ff9a3a', t=(.1, 1.2, -.3), giro=(0, 26, 0), par=True, pincel=1); c.pieza('ala_i', B.torno(((.05, 0), (.04, .8), (0, .98)), 8), A, t=(.1, 1.2, -.28), giro=(0, 0, -52), par=True)
        for i, (y, z) in enumerate(((2.58, .06), (2.46, -.3), (2.14, -.56))): c.pieza('cabeza', B.cristal(.09, .24, 4, i), ORO, t=(0, y, z), hacia=(0, .9 - i * .4, -.3 - i * .3))
        for s in (1, -1): c.pieza('cabeza', B.cristal(.045, .1, 4, 1), '#ffffff', t=(s * .14, 1.63, .63), giro=(180, 0, 0))
    else:
        c.pieza('cabeza', B.torno(((.12, 0), (.095, .2), (.07, .4), (0, .66)), 10, 50), ('#ffd84a', .35), t=(0, 2.5, .34), giro=(24, 0, 0), lustre=1)
        for i in range(3): c.pieza('cabeza', B.dona(.1 - i * .024, .018, 14, 6), '#f0982b', t=(0, 2.6 + i * .15, .385 + i * .067), giro=(24, 0, 12))
        for s in (1, -1): c.pieza('cabeza', B.torno(((.13, 0), (.12, .16), (0, .4)), 6, 30), A, t=(s * .48, 2.42, .0), giro=(0, 0, -s * 24))
        cr = ('#ff7ab8', '#a87aff', '#5ac8ff', '#7af0c0')
        for i, (a, b, d) in enumerate((((0, 2.62, .24), (.16, 2.72, .5), (.3, 2.46, .62)), ((0, 2.64, .0), (-.24, 2.8, .02), (-.5, 2.5, .3)), ((0, 2.5, -.4), (.2, 2.2, -.76), (.1, 1.76, -.8)), ((0, 2.3, -.5), (-.24, 1.96, -.8), (-.16, 1.44, -.78)))):
            c.curva('cabeza' if i < 2 else 'extra_pelo', [a, b, d], [.18, .17, .03], cr[i], .04, lustre=.8, pincel=.8)
        for i in range(3): c.curva(['cola1', 'cola2'], [((i - 1) * .06, .74, -.24), ((i - 1) * .2, .7, -.66), ((i - 1) * .3, .3, -.9)], [.1, .15, .02], cr[i], .04, lustre=.8, pincel=.8)
        c.par('bola', 'pie_i', (.22, .1, .09), (.2, .11, .28), '#c8a0ff', .02); c.par('bola', 'mano_i', (.7, .64, .08), (.16, .12, .16), '#c8a0ff', .02)
    return c


GENTE = ['mago', 'maga', 'niña', 'niño', 'princesa', 'superhéroe', 'superheroína', 'futbolista', 'futbolista estrella', 'basquetbolista', 'sirena', 'hada', 'bailarina', 'gimnasta', 'tenista', 'karateca', 'ninja', 'piloto', 'astronauta', 'caballero', 'pirata', 'chef', 'príncipe', 'pastelera']
BICHOS = ['dinosaurio', 'dragón', 'unicornio', 'gato', 'tigre', 'conejo']


def ruta(id):
    t = str.maketrans('áéíóúñ ', 'aeioun-')
    return f'../public/modelos/{id.translate(t)}.mag'


if __name__ == '__main__':
    for id in sys.argv[1:] or GENTE + BICHOS:
        c = gente(id) if id in GENTE else bicho(id)
        lisas = [np.array(rgb(x)) for x in (CLARO, TRIGO, MORENO, CANELA, OSCURO)]
        for v in c.vol:  # la piel va limpia, sin pincelada
            if any(np.allclose(v['c'], q) for q in lisas):
                v['m'] = {**v['m'], 'pincel': .12, 'lustre': .12}
        print(id, c.guarda(ruta(id), 9000, 110, nombre=id), flush=True)
