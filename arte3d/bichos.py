"""Las doce criaturas del bosque de letras: chiquitas, tiernas y con un elemento propio cada una."""
import math
import sys
import bloques as B
from formas import *
from fauna import ojo_vivo
from kaijus import bipedo

ORO = '#ffc93a'


def cuerpo(col, panza, *, r=.44, cab=(.72, .62, .6), y=1.46, brazo=None, pie=None, cola=True, boca='#8a2a4a', iris='#5a35c0', cachete='#ff8fb0', z=.52, ojo=.18, x0=.3):
    """Cabezón de patitas cortas: la mitad de su altura es cabeza."""
    c = bipedo(cad=.46, pec=.72, cab=.98, man=(1.18, .3), hom=(.38, .82, .02), cod=(.56, .68, .08), mun=(.68, .54, .16), pier=.24, cola=((.44, -.32), (.46, -.6), (.56, -.86), (.7, -1.08)))
    c.material(grieta=0, lustre=.4, pincel=.8); brazo = brazo or col; pie = pie or col
    c.bola('cadera', (0, .5, 0), (r, r * .82, r * .9), col, .14).bola('pecho', (0, .74, 0), (r * .86, r * .74, r * .8), col, .16).bola('cadera', (0, .56, r * .42), (r * .7, r * .8, r * .66), panza, .03)
    c.bola('cabeza', (0, y, 0), cab, col, .1)
    c.par('capsula', 'brazo_i', (.36, .82, .03), (.54, .69, .1), .14, .13, brazo, .07).par('bola', 'mano_i', (.64, .58, .16), (.16, .15, .16), brazo, .07)
    c.par('capsula', 'pierna_i', (.24, .34, 0), (.25, .18, .02), .17, .16, pie, .08).par('bola', 'pie_i', (.26, .12, .1), (.2, .12, .27), pie, .05)
    ojo_vivo(c, x0, y + .02, z, ojo, iris, (.42, .04, 1)); c.calca('mandibula', (0, y - .23, z), (0, -.12, 1), sonrisa(.13, .11), boca, 1); c.calca('mandibula', (0, y - .285, z), (0, -.16, 1), ovalo(.06, .028), '#ff8aa8', 2)
    for s in (1, -1): c.calca('cabeza', (s * (x0 + .19), y - .17, z - .04), (s * .75, -.1, 1), ovalo(.085, .055), cachete, 1)
    return c


def tizon():  # brasa erizo
    c = cuerpo('#4a3a56', '#ff9a4a', iris='#ff6a1e', cachete='#ff7a3a', pie='#ff9a4a')
    for i in range(3):
        for j in range(5 - i % 2):
            a = math.radians(-64 + j * (128 / (4 - i % 2))); e = .5 + i * .42; d = (math.sin(a) * math.cos(e * .6), math.sin(e + .25), -math.cos(a) * .5 - .25)
            c.pieza('cabeza', B.torno(((.17, 0), (.15, .16), (.07, .42), (0, .62)), 7, 40), [('#ff5a2a', .7), ('#ff9a2e', .8), ('#ffd84a', .9)][i], t=(d[0] * .55, 1.5 + d[1] * .42, -.06 + d[2] * .5), hacia=d, lustre=1)
    c.curva('copete', [(0, 1.98, .2), (.1, 2.3, .16), (-.04, 2.62, .1)], [.2, .15, .02], ('#ffb02e', .9), .05) if 'copete' in [h[0] for h in c.huesos] else c.curva('cabeza', [(0, 1.98, .2), (.1, 2.3, .16), (-.06, 2.6, .1)], [.2, .15, .02], ('#ffb02e', .9), .05)
    c.curva(['cola1', 'cola2', 'cola3'], [(0, .5, -.34), (0, .56, -.6), (.04, .86, -.76), (0, 1.16, -.7)], [.14, .17, .13, .02], ('#ff8a2e', .8), .06)
    return c, 'Tizón'


def gotin():  # ajolote gota
    c = cuerpo('#5cc8f0', '#e2faff', iris='#1f5fd0', cab=(.76, .58, .58), cachete='#ff9ac0')
    for s in (1, -1):
        for q, (dy, l) in enumerate(((.34, .5), (.04, .58), (-.22, .44))):
            h = 'cabeza'; c.curva(h, [(s * .6, 1.5 + dy * .7, -.02), (s * (.78 + l * .2), 1.54 + dy * 1.2, -.08), (s * (.7 + l * .66), 1.62 + dy * 1.7, -.1)], [.1, .075, .03], '#ff7ab0', .04)
            for k in (0, 1, 2): c.pieza(h, B.pluma(((-.05, 0), (.05, 0), (.07, .1), (0, .2), (-.07, .1)), .05), '#ffb0d0', t=(s * (.8 + l * (.12 + k * .2)), 1.56 + dy * (1.15 + k * .22), -.08), hacia=(s * .3, 1, 0), pincel=1)
    c.pieza('cabeza', B.torno(((0, -.02), (.17, .06), (.2, .2), (.1, .4), (0, .56)), 14, 50), ('#9fe8ff', .35), t=(0, 1.96, .06), giro=(-8, 0, 0), lustre=1)
    c.curva(['cola1', 'cola2', 'cola3', 'cola4'], [(0, .46, -.3), (0, .44, -.6), (0, .54, -.88), (0, .74, -1.12)], [.24, .19, .13, .05], '#5cc8f0', .1); c.pieza('cola3', B.prisma(((-.1, -.34), (.12, -.3), (.34, .1), (.14, .4), (-.12, .3)), .06, .03), '#ff9ac8', t=(0, .66, -1.0), giro=(0, 90, 0), pincel=1)
    return c, 'Gotín'


def bellotin():  # semilla con sombrero de bellota
    c = cuerpo('#d8a060', '#fff0cc', iris='#2f8a3a', cab=(.66, .62, .58), pie='#8a5a34', brazo='#8a5a34')
    c.pieza('cabeza', B.torno(((.0, -.04), (.74, -.06), (.8, .04), (.7, .28), (.44, .46), (0, .54)), 18, 40), '#8a5a34', t=(0, 1.76, -.03), giro=(-8, 0, 0), lustre=.3, pincel=1)
    for j in range(2):
        for i in range(10): a = i * math.pi / 5 + j * .31; R = .74 - j * .16; c.pieza('cabeza', B.esfera(.13, 8), '#a8713f', t=(math.sin(a) * R, 1.86 + j * .17, math.cos(a) * R - .04), pincel=1)
    c.pieza('cabeza', B.torno(((.09, 0), (.07, .2), (.1, .26), (0, .3)), 8, 30), '#6a4226', t=(0, 2.24, -.08), giro=(-14, 0, 12))
    for s, k, L in ((1, '#6cd05a', .6), (-1, '#4ab04a', .5)): c.pieza('cabeza', B.pluma(((-.06, 0), (.06, 0), (.22, L * .5), (0, L), (-.22, L * .5)), .07), k, t=(0, 2.44, -.1), hacia=(s, .55, .1), pincel=1, lustre=.6)
    for i in range(5): a = math.radians(-70 + i * 35); c.pieza('pecho', B.pluma(((-.07, 0), (.07, 0), (.2, .3), (0, .6), (-.2, .3)), .06), ['#6cd05a', '#4ab04a'][i % 2], t=(math.sin(a) * .3, .92, -math.cos(a) * .3), hacia=(math.sin(a) * .8, -1, -math.cos(a) * .8), pincel=1)
    return c, 'Bellotín'


def nubarrin():  # borreguito de tormenta
    c = cuerpo('#5a4a9c', '#b8a8f0', iris='#ffb02e', cab=(.56, .52, .52), z=.44, x0=.26, ojo=.165, pie='#3a2e70', cachete='#ff9ac0')
    N = '#eef4ff'
    for x, y, z, r in ((0, 1.98, -.04, .4), (.36, 1.84, .0, .32), (-.36, 1.84, .0, .32), (.54, 1.54, -.16, .28), (-.54, 1.54, -.16, .28), (0, 1.62, -.4, .46), (.2, 2.02, .24, .24), (-.2, 2.02, .24, .24)): c.bola('cabeza', (x, y, z), r, N, .06)
    for x, y, z, r in ((.3, .66, -.16, .3), (-.3, .66, -.16, .3), (0, .6, -.36, .36), (0, .86, -.24, .34)): c.bola('pecho', (x, y, z), r, N, .06)
    Z = ((0, 0), (.16, .02), (.13, .3), (.3, .32), (.1, .78), (.14, .46), (-.04, .44))
    c.pieza('cabeza', B.prisma(Z, .12, .03), ('#ffd84a', .8), t=(.5, 1.94, 0), giro=(0, 0, -38), par=True, lustre=1)
    c.pieza('cola2', B.prisma(Z, .12, .03), ('#ffd84a', .8), t=(0, .6, -.62), giro=(-50, 90, 0), lustre=1)
    return c, 'Nubarrín'


def escarchin():  # copo con orejas de cristal
    c = cuerpo('#f4faff', '#cfeaff', iris='#2f9ae0', cachete='#9fc8ff', pie='#9fd8ff', brazo='#cfeaff', boca='#4a5a9a')
    for a, L, r in ((14, .92, .19), (40, .62, .14)): c.par('cristal', 'cabeza', (math.sin(math.radians(a)) * .46, 1.86, -.02), (math.sin(math.radians(a)) * (.5 + L), 1.86 + math.cos(math.radians(a)) * L, -.1), r, ('#7fd8ff', .35), 5, a)
    for i in range(9): a = i * math.tau / 9; c.bola('pecho', (math.sin(a) * .36, .98, math.cos(a) * .34), (.19, .16, .19), ['#ffffff', '#dff2ff'][i % 2], .03)
    for i in range(6): c.calca('cabeza', (math.sin(i * math.tau / 6) * .1, 1.84 + math.cos(i * math.tau / 6) * .1, .5), (0, .35, 1), ovalo(.028, .028), '#5ab8ff', 2)
    c.calca('cabeza', (0, 1.84, .5), (0, .35, 1), estrella(.13, .4, 6), '#5ab8ff', 1)
    for i, (y, z, L) in enumerate(((.56, -.5, .5), (.72, -.62, .42), (.42, -.6, .4))): c.cristal('cola1', (0, y - .08, z + .18), (.0, y + .12, z - L), .13, ('#7fd8ff', .35), 5, i)
    return c, 'Escarchín'


def pedrusco():  # escarabajo con gemas
    c = cuerpo('#8a94b0', '#e8dcc0', iris='#e0482a', cab=(.62, .54, .54), pie='#5a6484', brazo='#5a6484')
    c.pieza('pecho', B.torno(((.0, -.1), (.62, -.08), (.74, .08), (.64, .4), (.36, .62), (0, .68)), 9, 34), '#5a6484', t=(0, .74, -.18), giro=(-74, 0, 0), pincel=1)
    for x, y, z, k, r, L in ((0, 1.0, -.72, '#ff5a8a', .2, .56), (.36, .86, -.6, '#4fd8c0', .16, .46), (-.36, .86, -.6, '#ffc93a', .16, .46), (.2, .5, -.68, '#8a6aff', .14, .4), (-.2, .5, -.68, '#5ab8ff', .14, .4)): c.pieza('pecho', B.cristal(r, L, 6, 2), (k, .45), t=(x, y, z), hacia=(x * .9, (y - .6) * .8, -1), lustre=1)
    c.par('caja', 'cabeza', (.34, 1.8, .24), (.3, .12, .22), '#5a6484', .06, .06, (12, 0, -10)); c.cristal('cabeza', (0, 1.88, .3), (0, 2.5, .44), .15, ('#4fd8c0', .5), 6, 1)
    c.par('curva', 'cabeza', [(.38, 1.9, .16), (.64, 2.16, .24), (.6, 2.44, .42)], [.09, .07, .05], '#5a6484', .03); c.par('bola', 'cabeza', (.6, 2.48, .44), .11, ('#ffc93a', .5), .01)
    return c, 'Pedrusco'


def lunilla():  # polilla nocturna
    c = cuerpo('#3a4490', '#b8c4ff', iris='#ffd84a', cachete='#ff9ae0', brazo='#5a68c0', pie='#5a68c0')
    luna = [(math.cos(a) * .22, math.sin(a) * .22) for a in [math.radians(q) for q in range(60, 301, 20)]] + [(math.cos(a) * .17 + .1, math.sin(a) * .17) for a in [math.radians(q) for q in range(290, 69, -20)]]
    c.pieza('cabeza', B.prisma(tuple(luna), .09, .02), ('#ffe58a', .8), t=(.02, 1.94, .5), giro=(-34, 0, 14), lustre=1)
    c.par('curva', 'cabeza', [(.22, 1.96, .1), (.42, 2.36, .16), (.78, 2.58, .3)], [.06, .05, .035], '#8a96f0', .03)
    for i in range(5): k = .2 + i * .19; c.pieza('cabeza', B.pluma(((-.04, 0), (.04, 0), (.05, .16), (0, .26), (-.05, .16)), .04), '#c8d0ff', t=(.24 + k * .5, 2.02 + k * .54, .1 + k * .18), hacia=(-.4, 1, .2), par=True, pincel=1)
    for (pts, k, t, g) in ((((0, 0), (.3, .62), (.94, .86), (1.04, .4), (.66, .02)), '#7a86f0', (.16, .74, -.3), (0, 24, 0)), (((0, 0), (.62, .0), (.86, -.34), (.5, -.66), (.12, -.4)), '#a87af0', (.16, .7, -.32), (0, 24, 0))):
        c.pieza('pecho', B.prisma(pts, .06, .02), k, t=t, giro=g, par=True, pincel=1)
    for x, y, r in ((.78, 1.3, .15), (.62, .46, .11)): c.pieza('pecho', B.esfera(r, 10), ('#ffe58a', .6), t=(x, y, -.54 + (x < .7) * .06), esc=(1, 1, .4), par=True, lustre=1)
    for x, y in ((.12, 1.7), (-.2, 1.76), (.44, 1.72)): c.calca('cabeza', (x, y, .5), (x, .3, 1), estrella(.04, .5, 4), '#ffffff', 1)
    return c, 'Lunilla'


def petalina():  # flor con alas de abeja
    c = cuerpo('#ffe58a', '#fff8dc', iris='#d0408a', cab=(.58, .54, .52), z=.46, x0=.26, ojo=.17, pie='#5ab85a', brazo='#5ab85a')
    for j, (n, L, w, k, z) in enumerate(((8, .66, .3, ('#ff6fa8', '#ff9ac4'), -.14), (8, .46, .22, ('#ffc4dc', '#ffe0ec'), -.04))):
        for i in range(n): a = (i + j * .5) * math.tau / n; c.pieza('cabeza', B.pluma(((-.1, 0), (.1, 0), (w, L * .55), (w * .5, L * .95), (0, L), (-w * .5, L * .95), (-w, L * .55)), .09), k[i % 2], t=(math.sin(a) * .42, 1.46 + math.cos(a) * .4, z), hacia=(math.sin(a), math.cos(a), .16 + j * .2), pincel=1, lustre=.5)
    for y, z in ((.62, -.42), (.44, -.4)): c.pieza('cadera', B.dona(.36, .05, 20, 8), '#5a3a2a', t=(0, y, .0), giro=(0, 0, 0), lustre=.5)
    c.pieza('pecho', B.prisma(((0, 0), (.24, .4), (.66, .5), (.8, .22), (.5, -.04)), .04, .015), ('#d8f4ff', .3), t=(.14, .8, -.32), giro=(0, 30, 0), par=True, lustre=1); c.pieza('pecho', B.prisma(((0, 0), (.46, .0), (.6, -.2), (.34, -.36)), .04, .015), ('#d8f4ff', .3), t=(.14, .74, -.32), giro=(0, 30, 0), par=True, lustre=1)
    c.curva('cabeza', [(0, 1.94, .1), (.06, 2.3, .14), (.2, 2.52, .24)], [.05, .04, .03], '#5ab85a', .03); c.bola('cabeza', (.22, 2.56, .26), .1, ('#ffb02e', .4), .01)
    return c, 'Petalina'


def gomin():  # gomita con dulces adentro
    c = cuerpo('#ff8fc8', '#ffd0ea', r=.56, cab=(.8, .66, .66), y=1.34, iris='#7a2ad0', z=.56, x0=.32, ojo=.19)
    c.material(grieta=0, lustre=1, pincel=.2)
    for x, y, z, r, k in ((.5, 1.66, .3, .1, '#ffe04a'), (-.56, 1.5, .24, .12, '#6ad8ff'), (-.36, 1.8, .3, .09, '#9ff07a'), (.62, 1.24, .2, .08, '#6ad8ff'), (.2, .62, .5, .08, '#ffe04a'), (-.24, .5, .5, .07, '#9ff07a')): c.calca('cabeza' if y > 1 else 'cadera', (x, y, z), (x, (y - 1.3) * (y > 1), z + .1), ovalo(r, r), k, 1)
    c.curva('cabeza', [(0, 1.9, 0), (-.08, 2.2, .02), (.1, 2.4, .04)], [.18, .09, .06], '#ff8fc8', .1)
    # paleta de espiral
    for i, k in enumerate(('#ffffff', '#ff5f9e', '#ffffff', '#46b8ff')): c.pieza('cabeza', B.dona(.3 - i * .085, .06, 22, 8), k, t=(.12, 2.72, .06 + i * .006), giro=(90, 0, 0), lustre=1)
    for s in (1, -1): c.bola('cabeza', (s * .56, 1.84, -.04), (.24, .26, .2), '#ff8fc8', .1); c.bola('cabeza', (s * .57, 1.86, .1), (.13, .15, .1), '#ffd0ea', .03)
    return c, 'Gomín'


def tuerquin():  # caracol de engranes
    c = cuerpo('#5ad0b0', '#dffbe8', iris='#a0521e', cab=(.6, .54, .52), z=.45, x0=.27, ojo=.17, pie='#3fa88c')
    M, D = '#c98a3a', '#ffcf5a'
    c.pieza('pecho', B.cilindro(.62, .34, .62, 22, .05), M, t=(0, .92, -.52), giro=(90, 0, 0), lustre=.9)
    for i in range(10): a = i * math.tau / 10; c.pieza('pecho', B.caja(.2, .2, .28, .03), M, t=(math.sin(a) * .66, .92 + math.cos(a) * .66, -.52), giro=(0, 0, -math.degrees(a)), lustre=.9)
    for R, r, z in ((.46, .06, -.74), (.28, .055, -.77), (.12, .07, -.78)): c.pieza('pecho', B.dona(R, r, 22, 8), D, t=(0, .92, z), giro=(90, 0, 0), lustre=1)
    c.par('curva', 'cabeza', [(.24, 1.9, .1), (.34, 2.24, .14), (.42, 2.46, .2)], [.075, .06, .05], '#5ad0b0', .05); c.par('bola', 'cabeza', (.43, 2.52, .21), .13, ('#ffe04a', .7), .01)
    c.pieza('cabeza', B.dona(.2, .045, 18, 8), D, t=(.3, 1.49, .48), giro=(80, 18, 0), lustre=1); c.pieza('cabeza', B.cilindro(.07, .12, .07, 10, .02), M, t=(.0, 1.98, .06), lustre=1); c.pieza('cabeza', B.caja(.34, .08, .1, .03), D, t=(0, 2.1, .06), lustre=1)
    c.curva(['cola1', 'cola2', 'cola3'], [(0, .34, -.3), (0, .22, -.66), (0, .18, -1.0)], [.26, .18, .05], '#5ad0b0', .1)
    return c, 'Tuerquín'


def trinin():  # polluelo musical
    c = cuerpo('#46b8ff', '#fff4d0', iris='#e0482a', cab=(.66, .58, .56), boca='#46b8ff', pie='#ffa02e', brazo='#2f86e0')
    c.pieza('cabeza', B.torno(((.17, 0), (.13, .14), (0, .32)), 8, 40), '#ffa02e', t=(0, 1.33, .52), giro=(98, 0, 0), lustre=.8)
    CR = ('#ff5f7e', '#ffb02e', '#ffe04a', '#53cf7d', '#a878ff')
    for i in range(5): a = math.radians(-52 + i * 26); c.pieza('cola1', B.pluma(((-.08, 0), (.08, 0), (.16, .5), (0, .86), (-.16, .5)), .06), CR[i], t=(math.sin(a) * .1, .56, -.36), hacia=(math.sin(a), .75 + .3 * math.cos(a), -.7), pincel=1, lustre=.6)
    for i in range(3): c.pieza('cabeza', B.pluma(((-.06, 0), (.06, 0), (.11, .3), (0, .5 + (i == 1) * .16), (-.11, .3)), .06), CR[i * 2 % 5], t=((i - 1) * .13, 1.96, .02), hacia=((i - 1) * .7, 1, -.2), pincel=1)
    # corchea en el cachete
    for s in (1, -1): c.pieza('cabeza', B.esfera(.12, 10), '#2b2350', t=(s * .66, 1.62, .0), esc=(.5, .85, 1.1)); c.pieza('cabeza', B.cilindro(.035, .44, .035, 8, .01), '#2b2350', t=(s * .7, 1.86, -.1)); c.pieza('cabeza', B.pluma(((-.05, 0), (.05, 0), (.08, .14), (0, .3), (-.04, .14)), .05), '#2b2350', t=(s * .7, 2.06, -.1), hacia=(s * .2, -.6, -1))
    for q in (-1, 0, 1): c.pieza('mano_i', B.pluma(((-.07, 0), (.07, 0), (.1, .22), (0, .38), (-.1, .22)), .06), '#2f86e0', t=(.6 + q * .05, .62, .1 + q * .06), hacia=(.5, -1, q * .5), par=True, pincel=1)
    return c, 'Trinín'


def dunito():  # zorrito de arena
    c = cuerpo('#f0b868', '#fff3dc', iris='#2a7a9a', cab=(.66, .54, .54), cachete='#ff8a7a', pie='#b8743a', brazo='#d89a4a')
    for s in (1, -1): c.bola('cabeza', (s * .22, 1.3, .3), (.32, .26, .28), '#fff3dc', .05)
    c.pieza('cabeza', B.esfera(.075, 10), '#4a2a2a', t=(0, 1.4, .58), esc=(1.2, .8, .8), lustre=1)
    c.pieza('cabeza', B.prisma(((-.24, 0), (.24, 0), (.3, .5), (.06, 1.06), (-.2, .56)), .14, .05), '#f0b868', t=(.42, 1.74, -.04), giro=(-6, 14, -24), par=True, pincel=1); c.pieza('cabeza', B.prisma(((-.15, 0), (.15, 0), (.19, .42), (.05, .82), (-.12, .46)), .08, .03), '#ff9a8a', t=(.45, 1.8, .04), giro=(-6, 14, -24), par=True, pincel=1)
    # cola de remolino de arena
    c.curva(['cola1', 'cola2', 'cola2', 'cola3', 'cola4', 'cola4'], [(0, .46, -.32), (0, .4, -.66), (.1, .64, -.98), (0, 1.04, -1.04), (-.1, 1.3, -.8), (0, 1.22, -.56)], [.14, .24, .3, .27, .18, .05], '#f0b868', .1); c.bola('cola4', (-.04, 1.28, -.68), (.17, .16, .2), '#fff3dc', .06)
    for z, y in ((-.84, .52), (-1.02, .86)): c.pieza('cola2', B.dona(.3, .035, 20, 6), '#b8743a', t=(.05, y, z), giro=(50 if y > .6 else 70, 0, 0), pincel=1)
    c.calca('cabeza', (0, 1.76, .46), (0, .35, 1), [(-.1, -.05), (0, -.12), (.1, -.05), (.05, .1), (-.05, .1)], '#b8743a', 1); [c.calca('cabeza', (s * .2, 1.74, .46), (s * .4, .35, 1), ovalo(.05, .035), '#b8743a', 1) for s in (1, -1)]
    return c, 'Dunito'


BICHOS = [tizon, gotin, bellotin, nubarrin, escarchin, pedrusco, lunilla, petalina, gomin, tuerquin, trinin, dunito]
if __name__ == '__main__':
    for i, f in enumerate(BICHOS):
        if sys.argv[1:] and str(i) not in sys.argv[1:]: continue
        c, n = f(); print(i, n, c.guarda(f'../public/modelos/bicho{i}.mag', 8000, 100, grieta='#ffffff', nombre=n), flush=True)
