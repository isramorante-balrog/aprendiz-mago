"""Máquinas, castillos, pasteles y vehículos por piezas. Cada pieza es un hueso, así se arman una por una."""
import math
import sys
import numpy as np
import bloques as B
from formas import *
from robots import Robot
from sdf import Cuerpo

ORO = '#f5b82e'
S = lambda a: math.sin(math.radians(a))
C = lambda a: math.cos(math.radians(a))


class Cosa(Robot):
    def __init__(self, **huesos):
        self.huesos, self.p = [('raiz', None, np.zeros(3))], []
        for n, v in huesos.items():
            p, q = v if isinstance(v[0], str) else ('raiz', v)
            self.huesos.append((n, p, np.array(q, float)))
        self.nom = [h[0] for h in self.huesos]
        self.c = ORO

    def aro(self, hueso, n, r, y, m, color, z=None, gira=True, **k):
        """Repite una pieza en círculo."""
        for i in range(n):
            a = 360 * i / n
            self.mas(hueso, m, color if isinstance(color, str) or len(color) == 2 and not isinstance(color[1], str) else color[i % len(color)], (S(a) * r, y, C(a) * (z or r)), (0, a if gira else 0, 0), **k)
        return self


engrane = lambda n, r0, r1: tuple(((r1 if (i // 2) % 2 else r0) * math.cos((i + .5) * math.pi / n), (r1 if (i // 2) % 2 else r0) * math.sin((i + .5) * math.pi / n)) for i in range(2 * n))


def excavadora():
    c = Cosa(orugas=(0, .4, 0), torreta=(0, .85, 0), motor=('torreta', (0, 1.2, -.6)), cabina=('torreta', (-.35, 1.1, .2)), luces=('cabina', (-.35, 2.4, .2)), brazo=('torreta', (.35, 1.25, .5)), codo=('brazo', (.35, 2.7, 1.5)), pala=('codo', (.35, 1.5, 2.5)))
    A, A2, G, K, V = '#ffb51f', '#f08a1a', '#5a6484', '#2a2744', '#8ae0ff'
    # orugas con ruedas de acero
    for s in (1, -1):
        x = s * .72
        c.mas('orugas', B.caja(.42, .78, 2.5, .34, seg=5), K, (x, .4, 0), pincel=.8, lustre=.2)
        for i in range(-5, 6):
            for y in (.8, 0): c.mas('orugas', B.caja(.48, .07, .15, .02), '#3d3a60', (x, y + (.02 if y else .02), i * .21), lustre=.3)
        for z, r in ((-.85, .26), (.85, .26), (-.3, .17), (.3, .17)):
            c.mas('orugas', B.cilindro(r, .48), G, (x, .4 if r > .2 else .24, z), (0, 0, 90)); c.mas('orugas', B.cilindro(r * .5, .52), A, (x, .4 if r > .2 else .24, z), (0, 0, 90))
    c.mas('orugas', B.caja(1.2, .4, 1.2, .08), G, (0, .5, 0)).mas('torreta', B.cilindro(.62, .2, lados=26), G, (0, .86, 0))
    c.mas('torreta', B.caja(1.8, .4, 2.0, .12), A, (0, 1.12, -.1)); c.mas('torreta', B.caja(1.84, .1, 2.04, .03), A2, (0, 1.0, -.1))
    c.mas('motor', B.caja(1.7, .8, .8, .16, arriba=.9), A, (0, 1.66, -.72)); c.mas('motor', B.caja(1.4, .5, .1, .03), G, (0, 1.66, -1.12))
    for i in range(5): c.mas('motor', B.caja(1.3, .04, .06, .01), K, (0, 1.48 + i * .09, -1.17))
    for x in (.5, .72): c.mas('motor', B.cilindro(.08, .7), G, (x, 2.3, -.7)); c.mas('motor', B.cilindro(.1, .1), K, (x, 2.66, -.7))
    # cabina con cara
    c.mas('cabina', B.caja(.95, 1.25, 1.1, .16, arriba=.88), A, (-.4, 1.9, .25)); c.mas('cabina', B.caja(.76, .62, .1, .08), V, (-.4, 2.08, .78), (-5, 0, 0), lustre=1); c.mas('cabina', B.caja(.1, .56, .74, .08), V, (-.84, 2.08, .26), (0, 0, -4), lustre=1); c.mas('cabina', B.caja(.1, .56, .6, .08), V, (.04, 2.08, .26), (0, 0, 4), lustre=1)
    c.mas('cabina', B.caja(1.05, .14, 1.2, .06), A2, (-.4, 2.54, .25)); c.mas('cabina', B.caja(.7, .16, .1, .05), G, (-.4, 1.52, .84))
    for x in (-.66, -.14): c.mas('luces', B.cilindro(.13, .14), G, (x, 2.7, .72), (90, 0, 0)); c.mas('luces', B.esfera(.11, 14), ('#fff6b8', 1), (x, 2.7, .78), esc=(1, 1, .5))
    c.mas('luces', B.cilindro(.1, .1), K, (-.4, 2.66, .1)); c.mas('luces', B.esfera(.13, 14), ('#ff7a2b', 1), (-.4, 2.76, .1))
    # brazo hidráulico
    a, b = np.array((.35, 1.25, .5)), np.array((.35, 2.7, 1.5)); d = b - a; L = np.linalg.norm(d); g = -math.degrees(math.atan2(d[1], d[2])) + 90
    c.mas('brazo', B.caja(.32, L + .3, .42, .08, arriba=.7), A, tuple((a + b) / 2), hacia=tuple(d)); c.mas('brazo', B.cilindro(.2, .5), G, tuple(a), (0, 0, 90)); c.mas('brazo', B.cilindro(.07, 1.1), '#dfe8f8', (.35, 1.7, 1.15), hacia=(0, 1.1, .7), lustre=1); c.mas('brazo', B.cilindro(.11, .6), G, (.35, 1.5, 1.02), hacia=(0, 1.1, .7))
    e = np.array((.35, 1.5, 2.5)); d = e - b
    c.mas('codo', B.caja(.28, np.linalg.norm(d) + .2, .34, .07, arriba=.8), A2, tuple((b + e) / 2), hacia=tuple(-d)); c.mas('codo', B.cilindro(.19, .46), G, tuple(b), (0, 0, 90)); c.mas('codo', B.caja(.3, .12, .2, .02), K, tuple((b + e) / 2 + (0, .1, .16)), hacia=tuple(-d))
    pf = ((0, .15), (.55, .1), (.62, -.32), (.3, -.66), (-.1, -.5), (-.05, -.1))
    c.mas('pala', B.prisma(pf, .82, .05), G, (.35, 1.4, 2.5), (0, -90, 0), pincel=.8); c.mas('pala', B.cilindro(.13, .5), A, tuple(e), (0, 0, 90))
    for x in (.02, .24, .46, .68): c.mas('pala', B.cristal(.09, .3, 4, 1), '#f4f7ff', (x, .82, 2.7), hacia=(0, -1, .3))
    return c, dict(nombre='excavadora')


def bolido():
    c = Cosa(chasis=(0, .3, 0), ruedas_t=(0, .42, -.95), ruedas_d=(0, .36, 1.05), motor=(0, .7, -.7), aleron=(0, 1.0, -1.35), cabina=(0, .6, 0), faros=(0, .45, 1.5), asiento=(0, .55, -.1))
    A, B2, K, G, W = '#e8354a', '#ffc72e', '#2a2744', '#8a96b4', '#ffffff'
    perfil = ((-1.6, .12), (1.72, .12), (1.86, .26), (1.7, .4), (.8, .56), (.36, .72), (-.9, .78), (-1.55, .62))
    c.mas('chasis', B.prisma(perfil, 1.16, .12, seg=3), A, (0, .06, 0), (0, -90, 0), lustre=1); c.mas('chasis', B.prisma(((-1.5, .06), (1.8, .06), (1.95, .16), (1.7, .22), (-1.5, .22)), 1.7, .04), K, (0, 0, 0), (0, -90, 0))
    for x in (-.16, .16): c.mas('chasis', B.prisma(((.42, .74), (1.7, .43), (1.7, .4), (.42, .7)), .14, .01), W, (x, .075, 0), (0, -90, 0))
    for s in (1, -1): c.mas('chasis', B.prisma(((-.55, .1), (.55, .1), (.35, .5), (-.6, .62)), .3, .08), A, (s * .68, .06, 0), (0, -90, 0), lustre=1); c.mas('chasis', B.caja(.06, .26, .34, .04), K, (s * .84, .4, .3))
    for h, z, r, w, x in (('ruedas_t', -.95, .44, .44, .86), ('ruedas_d', 1.05, .36, .34, .8)):
        for s in (1, -1):
            q = f'{h}'; c.mas(q, B.torno(((r * .5, -w / 2), (r * .92, -w / 2), (r, -w * .32), (r, w * .32), (r * .92, w / 2), (r * .5, w / 2)), 26), K, (s * x, r, z), (0, 0, 90), lustre=.25, pincel=.8); c.mas(q, B.cilindro(r * .62, w * .9), B2, (s * x, r, z), (0, 0, 90), lustre=1)
            for i in range(5): c.mas(q, B.caja(w * .96, r * .5, .09, .02), G, (s * x, r + C(i * 72) * r * .3, z + S(i * 72) * r * .3), (i * 72, 0, 0))
            c.mas(q, B.cilindro(r * .18, w * 1.02), W, (s * x, r, z), (0, 0, 90))
    c.mas('motor', B.caja(.66, .4, .7, .06), G, (0, .92, -.86), lustre=1)
    for i in range(3):
        for s in (1, -1): c.mas('motor', B.cilindro(.07, .5, .09), B2 if i % 2 else W, (s * .3, 1.08, -.65 - i * .2), (0, 0, -s * 34), lustre=1)
    for s in (1, -1): c.mas('motor', B.torno(((.1, 0), (.13, .5), (.17, .54), (.11, .5)), 16), G, (s * .34, .52, -1.5), (-100, 0, 0), lustre=1); c.mas('motor', B.cilindro(.1, .04), ('#7ff0ff', 1), (s * .34, .6, -2.0), (-100, 0, 0))
    c.mas('aleron', B.prisma(((-.3, 0), (.34, .06), (.3, .14), (-.34, .12)), 1.9, .03), B2, (0, 1.42, -1.5), (0, -90, 0), lustre=1)
    for s in (1, -1): c.mas('aleron', B.caja(.08, .66, .3, .03), K, (s * .5, 1.1, -1.42), (12, 0, 0)); c.mas('aleron', B.prisma(((-.4, -.16), (.36, -.1), (.36, .2), (-.42, .26)), .07, .02), A, (s * .96, 1.46, -1.5), (0, -90, 0))
    c.mas('cabina', B.torno(((.42, 0), (.5, .05), (.46, .16), (.38, .16)), 24), K, (0, .8, -.06), esc=(1, 1, 1.25)); c.mas('cabina', B.prisma(((-.38, 0), (.38, 0), (.28, .3), (-.28, .3)), .05, .02), ('#a8ecff', .3), (0, .84, .5), (-38, 0, 0), lustre=1); c.mas('cabina', B.dona(.17, .035, 20, 8), K, (0, 1.02, .34), (62, 0, 0))
    for s in (1, -1): c.mas('faros', B.esfera(.15, 16), ('#fff6b8', 1), (s * .4, .47, 1.72), esc=(1.3, .7, .7)); c.mas('faros', B.prisma(((-.24, -.02), (.2, -.06), (.24, .1), (-.22, .04)), .1, .02), W, (s * .4, .56, 1.68), (0, 0, s * 8))
    c.mas('faros', B.caja(1.5, .06, .3, .02), B2, (0, .12, 1.86)); c.mas('faros', B.cilindro(.19, .02), W, (0, .635, 1.0), (13, 0, 0)); c.mas('faros', B.prisma(tuple(estrella(.13, .5)), .03, .01), A, (0, .65, 1.0), (-77, 0, 0))
    return c, dict(nombre='bólido')


def cohete():
    c = Cosa(tanque=(0, 1.5, 0), propulsores=(0, .7, 0), aletas=(0, .7, 0), cabina=(0, 2.6, 0), ventana=(0, 2.75, .6), punta=(0, 3.5, 0), antena=(0, 4.4, 0))
    A, W, O, K = '#e8354a', '#f6f8ff', ORO, '#4a5280'
    c.mas('tanque', B.torno(((.5, .72), (.62, .8), (.74, 1.4), (.76, 2.1), (.74, 2.2)), 30), W, lustre=.8); c.mas('tanque', B.torno(((.755, 1.0), (.79, 1.02), (.8, 1.24), (.765, 1.26)), 30), A); c.mas('tanque', B.torno(((.5, .4), (.36, .72), (.52, .74)), 24), K); c.mas('tanque', B.prisma(tuple(estrella(.24, .5)), .1, .03), O, (0, 1.66, .75), lustre=1)
    for i in range(8): c.mas('tanque', B.esfera(.035, 8), K, (S(i * 45 + 22) * .76, 1.95, C(i * 45 + 22) * .76))
    c.aro('propulsores', 3, .82, .62, B.torno(((.1, -.3), (.24, -.26), (.26, .5), (.16, .86), (0, 1.0)), 18), A, lustre=.9); c.aro('propulsores', 3, .82, .28, B.torno(((.3, -.16), (.2, .06), (.12, .08)), 18), K); c.mas('propulsores', B.torno(((.52, 0), (.36, .3), (.2, .4)), 22), O, (0, .18, 0), lustre=1)
    al = ((0, .9), (.62, .2), (.78, -.42), (.5, -.3), (0, -.12))
    for i in range(3): c.mas('aletas', B.prisma(al, .12, .04), O, (S(60 + i * 120) * .62, .95, C(60 + i * 120) * .62), (0, 60 + i * 120 - 90, 0), lustre=.9)
    c.mas('cabina', B.torno(((.74, 2.2), (.73, 2.7), (.66, 3.2), (.6, 3.36)), 30), W, lustre=.8); c.mas('cabina', B.torno(((.745, 2.2), (.785, 2.22), (.78, 2.34), (.74, 2.36)), 30), A)
    c.mas('ventana', B.dona(.32, .075, 26, 10), O, (0, 2.8, .68), (84, 0, 0), lustre=1); c.mas('ventana', B.esfera(.31, 20), ('#6ad8ff', .4), (0, 2.8, .62), esc=(1, 1, .45), lustre=1); c.mas('ventana', B.esfera(.07, 10), ('#ffffff', 1), (-.1, 2.9, .76))
    for s in (1, -1): c.mas('ventana', B.dona(.14, .045, 18, 8), O, (s * .66, 2.8, .26), (90, s * 70, 0), lustre=1); c.mas('ventana', B.esfera(.13, 14), ('#6ad8ff', .4), (s * .64, 2.8, .25), esc=.9)
    c.mas('punta', B.torno(((.6, 3.36), (.5, 3.72), (.3, 4.1), (.0, 4.4)), 30), A, lustre=1); c.mas('punta', B.torno(((.605, 3.34), (.65, 3.36), (.63, 3.46), (.59, 3.48)), 30), O, lustre=1)
    c.mas('antena', B.cilindro(.03, .5), K, (0, 4.55, 0)); c.mas('antena', B.esfera(.11, 14), ('#ffe27a', 1), (0, 4.84, 0)); c.mas('antena', B.dona(.18, .02, 18, 6), O, (0, 4.6, 0))
    return c, dict(nombre='cohete')


def castillo():
    c = Cosa(muralla=(0, .8, 0), puente=(0, .1, 1.6), puerta=(0, .6, 1.12), torre_a=(-1.5, 1.2, .2), torre_r=(1.5, 1.2, .2), torreon=(0, 1.8, -.4), jardin=(0, .1, 1.4), banderas=(0, 4, 0))
    W, W2, R, Az, O, V = '#fdeef6', '#e6cfe8', '#ff7ab0', '#6aa0ff', ORO, '#5ac07a'
    c.mas('muralla', B.caja(3.0, 1.3, 1.6, .05), W, (0, .65, 0), pincel=.9, lustre=.2)
    for x in range(-3, 4):
        for z in (.72, -.72): c.mas('muralla', B.caja(.24, .26, .2, .03), W2, (x * .42, 1.42, z), pincel=.9, lustre=.2)
    for i, (x, y) in enumerate(((-1.1, .9), (-.9, .45), (1.0, .8), (.82, .36), (-1.2, .25), (1.24, .4))): c.mas('muralla', B.caja(.26, .12, .04, .015), W2, (x, y, .81))
    for s, h, t in ((-1, 'torre_a', Az), (1, 'torre_r', R)):
        x = s * 1.55; c.mas(h, B.torno(((.52, 0), (.46, .2), (.44, 1.9), (.56, 2.1), (.56, 2.3), (.46, 2.32)), 22), W, (x, 0, .3), pincel=.9, lustre=.2); c.mas(h, B.torno(((.66, 0), (.6, .06), (.34, .7), (.1, 1.35), (0, 1.5)), 22), t, (x, 2.28, .3), lustre=.7, pincel=.8)
        c.mas(h, B.caja(.22, .42, .08, .06), '#5a3a86', (x, 1.45, .74)); c.mas(h, B.caja(.14, .32, .06, .04), ('#ffe9a0', .9), (x, 1.44, .77)); c.mas(h, B.esfera(.08, 12), O, (x, 3.82, .3), lustre=1); c.aro(h, 8, .56, 0, B.caja(.14, .16, .1, .02), W2, esc=1) if 0 else None
        for i in range(8): c.mas(h, B.caja(.15, .15, .1, .02), W2, (x + S(i * 45) * .52, 2.36, .3 + C(i * 45) * .52), (0, i * 45, 0))
    c.mas('torreon', B.torno(((.86, 0), (.8, .1), (.78, 1.4), (.94, 1.6), (.94, 1.8), (.8, 1.82)), 26), W, (0, 1.3, -.3), pincel=.9, lustre=.2); c.mas('torreon', B.torno(((1.04, 0), (.96, .06), (.52, .9), (.16, 1.7), (0, 1.86)), 26), '#a86fe0', (0, 3.1, -.3), lustre=.7, pincel=.8); c.mas('torreon', B.esfera(.12, 14), O, (0, 5.04, -.3), lustre=1)
    for x in (-.32, .32): c.mas('torreon', B.caja(.24, .5, .08, .07), '#5a3a86', (x, 2.1, .46)); c.mas('torreon', B.caja(.16, .4, .06, .05), ('#ffe9a0', .9), (x, 2.1, .49))
    c.mas('torreon', B.prisma(tuple(corazon(.24)), .1, .04), R, (0, 2.62, .52), lustre=1)
    for i in range(10): c.mas('torreon', B.caja(.2, .2, .13, .02), W2, (S(i * 36) * .88, 3.16, -.3 + C(i * 36) * .88), (0, i * 36, 0))
    arco = lambda r, h: tuple([(-r, 0), (r, 0), (r, h)] + [(C(a) * r, h + S(a) * r) for a in range(20, 180, 20)] + [(-r, h)])
    c.mas('puerta', B.prisma(arco(.46, .5), .12, .03), O, (0, 0, .82), lustre=1); c.mas('puerta', B.prisma(arco(.36, .46), .1, .02), '#8a4a3a', (0, 0, .88), pincel=1)
    for x in (-.18, 0, .18): c.mas('puerta', B.caja(.02, .8, .03, 0), '#5a2a2a', (x, .4, .94))
    for s in (1, -1): c.mas('puerta', B.dona(.06, .018, 14, 6), O, (s * .09, .42, .96), (90, 0, 0), lustre=1)
    c.mas('puente', B.caja(.9, .1, 1.5, .03), '#b0703f', (0, .1, 1.72), pincel=1)
    for i in range(6): c.mas('puente', B.caja(.96, .05, .2, .02), '#c98a50', (0, .17, 1.08 + i * .25), pincel=1)
    for s in (1, -1):
        for i in range(3): c.mas('puente', B.cilindro(.05, .5), '#8a4a3a', (s * .47, .38, 1.1 + i * .6)); c.mas('puente', B.esfera(.08, 10), O, (s * .47, .66, 1.1 + i * .6), lustre=1)
        c.mas('puente', B.cilindro(.025, 1.25), O, (s * .47, .52, 1.7), (90, 0, 0))
    for i, (x, z, r) in enumerate(((-1.0, 1.35, .32), (1.0, 1.35, .32), (-1.6, 1.2, .26), (1.6, 1.2, .26), (-2.2, .8, .34), (2.2, .8, .34))):
        c.mas('jardin', B.esfera(r, 12), V, (x, r * .7, z), pincel=1, lustre=.2)
        for q in range(5): c.mas('jardin', B.esfera(.06, 8), (R, .3) if q % 2 else ('#fff0a0', .3), (x + S(q * 72) * r * .8, r * .9 + (q % 2) * .1, z + C(q * 72) * r * .8))
    for s in (1, -1):
        for y, r in ((.5, .3), (.86, .22), (1.16, .13)): c.mas('jardin', B.esfera(r, 12), V, (s * 2.65, y, 1.0), pincel=1, lustre=.2)
        c.mas('jardin', B.cilindro(.16, .3, .2), '#e88a6a', (s * 2.65, .15, 1.0))
    for x, y, z, k in ((-1.55, 3.9, .3, R), (1.55, 3.9, .3, Az), (0, 5.12, -.3, O)): c.mas('banderas', B.cilindro(.025, .8), '#8a6a4a', (x, y + .35, z)); c.mas('banderas', B.prisma(((0, .16), (.62, .1), (.44, 0), (.62, -.12), (0, -.16)), .04, .01), k, (x, y + .56, z), pincel=1)
    return c, dict(nombre='castillo')


def pastel():
    c = Cosa(base=(0, .1, 0), capa1=(0, .5, 0), capa2=(0, 1.2, 0), capa3=(0, 1.9, 0), betun=(0, 2.4, 0), cerezas=(0, 2.4, 0), galletas=(0, 1.0, 0), velas=(0, 2.6, 0), flamas=(0, 3.03, 0))
    CH, F, V, W, R = '#7a4030', '#ff9ab4', '#ffe9b0', '#fffaf4', '#e8354a'
    c.mas('base', B.torno(((0, 0), (.4, .02), (.34, .18), (1.7, .22), (1.78, .3), (1.6, .3)), 38), '#9adcf4', lustre=1)
    for h, r, y, k in (('capa1', 1.36, .3, CH), ('capa2', 1.04, 1.0, F), ('capa3', .72, 1.7, V)):
        c.mas(h, B.torno(((r - .06, 0), (r, .06), (r, .64), (r - .06, .7)), 38), k, (0, y, 0), pincel=1, lustre=.35); c.mas(h, B.torno(((r + .005, 0), (r + .035, .02), (r + .035, .08), (r + .005, .1)), 38), W, (0, y + .3, 0), pincel=.6)
        c.aro(h, int(r * 14), r + .02, y + .06, B.esfera(.1, 10), W, pincel=.6)
    for r, y, n in ((1.36, 1.0, 11), (1.04, 1.7, 9), (.72, 2.4, 7)):
        c.mas('betun', B.torno(((0, .1), (r - .1, .1), (r + .06, .04), (r + .08, -.06), (r + .02, -.12)), 38), W, (0, y, 0), pincel=.5, lustre=.6)
        for i in range(n): L = .16 + .2 * ((i * 7) % 3) / 2; c.mas('betun', B.esfera(.13, 12), W, (S(360 * i / n) * (r + .02), y - .08 - L / 2, C(360 * i / n) * (r + .02)), esc=(1, 1 + L * 3, .6), pincel=.5, lustre=.6)
    for r, y, n in ((1.2, 1.12, 8), (.88, 1.82, 7), (.48, 2.52, 5)):
        for i in range(n): a = 360 * i / n + 20; c.mas('cerezas', B.torno(((.13, 0), (.14, .05), (.05, .16), (0, .2)), 10), W, (S(a) * r, y - .02, C(a) * r)); c.mas('cerezas', B.esfera(.12, 14), R, (S(a) * r, y + .2, C(a) * r), lustre=1); c.mas('cerezas', B.cilindro(.012, .16), '#5a8a3a', (S(a) * r + .02, y + .36, C(a) * r), (0, 0, -16))
    for i in range(10): a = 36 * i + 8; k = ('#ff8ac0', '#8adcff', '#c0a0ff', '#a0f0b0')[i % 4]; c.mas('galletas', B.torno(((0, -.09), (.17, -.08), (.2, -.03), (.17, -.02), (.17, .02), (.2, .03), (.17, .08), (0, .09)), 18), k, (S(a) * 1.44, .62, C(a) * 1.44), (90, a, 0), lustre=.5)
    for i in range(6): a = 60 * i; c.mas('galletas', B.prisma(tuple(estrella(.17, .55)), .07, .02), ORO, (S(a) * 1.1, 1.36, C(a) * 1.1), (0, a, 0), lustre=1)
    for i in range(5): a = 72 * i; k = ('#ff6a8a', '#5ac8ff', '#ffd84a', '#8adf7a', '#b48aff')[i]; x, z = S(a) * .34, C(a) * .34; c.mas('velas', B.cilindro(.055, .5), k, (x, 2.72, z)); [c.mas('velas', B.dona(.056, .014, 12, 6), W, (x, 2.56 + q * .13, z), (14, 0, 0)) for q in range(3)]; c.mas('flamas', B.torno(((0, -.05), (.07, .04), (.05, .14), (0, .28)), 10), ('#ffd23a', 1), (x, 3.03, z)); c.mas('flamas', B.torno(((0, 0), (.035, .05), (0, .15)), 8), ('#ffffff', 1), (x, 3.03, z + .03))
    return c, dict(nombre='pastel')


def coral():
    c = Cosa(concha=(0, .3, -.6), columnas=(0, .3, 0), arco=(0, 2.4, 0), algas=(0, 0, 0), medusas=(0, 3, 0), estrellas=(0, 1.2, .3), perla=(0, .9, 0))
    R, R2, P, W, L = '#ff6a7a', '#ff9a6a', '#ffc0d8', '#fff4fa', ('#9affea', .8)
    ab = tuple([(-.3, -.1), (.3, -.1)] + [(S(a) * (1.75 if q % 2 else 1.6), C(a) * (1.75 if q % 2 else 1.6)) for q, a in enumerate(range(78, -79, -13))])
    c.mas('concha', B.prisma(ab, .2, .08), P, (0, .35, -.8), (-14, 0, 0), pincel=1, lustre=.9)
    for a in range(-65, 66, 26): c.mas('concha', B.torno(((.03, 0), (.12, 1.1), (.09, 1.55), (0, 1.62)), 10), W, (0, .4, -.68), hacia=(S(a), C(a), -.25), lustre=.9)
    c.mas('concha', B.torno(((0, 0), (1.0, .06), (1.3, .3), (1.18, .3), (.9, .18), (0, .14)), 30), P, (0, 0, -.1), lustre=.9, pincel=1); c.mas('concha', B.torno(((0, .15), (.86, .2), (1.1, .3), (0, .34)), 26), '#ff9ac8', (0, 0, -.1), lustre=.8)
    for s in (1, -1):
        for y, r in ((.1, .34), (.5, .28), (.9, .25), (1.3, .23), (1.7, .25), (2.1, .3)): c.mas('columnas', B.torno(((r * .8, 0), (r, .14), (r * .82, .36)), 14), R if int(y * 10) % 8 else R2, (s * 1.9, y, .1), pincel=1)
        c.mas('columnas', B.esfera(.3, 16), W, (s * 1.9, 2.66, .1), lustre=1)
        for i, (y, L1, a) in enumerate(((.6, .6, 60), (1.2, .5, -50), (1.7, .4, 70))): c.mas('columnas', B.torno(((.1, 0), (.07, L1), (0, L1 + .06)), 8), R2, (s * 1.9, y, .1), (0, 0, -s * a), pincel=1); c.mas('columnas', B.esfera(.1, 10), W, (s * 1.9 + s * S(a) * L1, y + C(a) * L1, .1))
    for a in range(-80, 81, 16): x, y = S(a) * 1.9, 2.7 + C(a) * 1.0; c.mas('arco', B.esfera(.27 if (a // 16) % 2 else .2, 12), R if (a // 16) % 2 else R2, (x, y, .1), pincel=1); c.mas('arco', B.torno(((.07, 0), (.05, .26), (0, .34)), 8), R2, (x, y, .1), (0, 0, -a), pincel=1)
    c.mas('arco', B.prisma(tuple(estrella(.36, .52)), .16, .05), ORO, (0, 3.9, .2), lustre=1)
    for i, (x, z, h) in enumerate(((-2.7, .5, 1.6), (-2.4, 1.0, 1.0), (2.7, .5, 1.5), (2.4, 1.0, 1.1), (-3.1, .1, 2.0), (3.1, .0, 1.9), (-1.2, 1.3, .6), (1.2, 1.3, .6))):
        for q in range(5): c.mas('algas', B.caja(.2 - q * .025, h / 4.6, .06, .03), '#2fae7a' if i % 2 else '#7ad06a', (x + math.sin(q * 1.4 + i) * .1, h * (q + .5) / 5, z), (0, i * 30, math.cos(q * 1.4 + i) * 16), pincel=1)
    for i, (x, y, z) in enumerate(((-1.1, 3.3, .5), (1.2, 3.1, .6), (0, 2.9, .9))):
        k = ('#c0a0ff', '#8adcff', '#ffb0e0')[i]; c.mas('medusas', B.esfera(.26, 18, .0), (k, .6), (x, y, z), lustre=1); c.mas('medusas', B.dona(.24, .04, 18, 8), W, (x, y, z)); [c.mas('medusas', B.torno(((.03, 0), (.02, -.3), (0, -.44))[::-1], 6), (k, .6), (x + S(q * 72) * .14, y, z + C(q * 72) * .14)) for q in range(5)]
    for i, (x, y, z, r) in enumerate(((-1.0, .3, 1.1, .24), (1.05, .3, 1.1, .24), (-1.9, 1.05, .4, .2), (1.9, 1.05, .4, .2))): c.mas('estrellas', B.prisma(tuple(estrella(r, .5)), .1, .04), '#ffb02e', (x, y, z), (-50 if y < .5 else 0, 0, i * 20), pincel=1)
    c.mas('perla', B.esfera(.5, 26), ('#fff2fb', .35), (0, .84, .1), lustre=1); c.mas('perla', B.esfera(.1, 10), ('#ffffff', 1), (-.18, 1.04, .5))
    return c, dict(nombre='coral')


def caldero():
    c = Cosa(caldero=(0, .7, 0), lena=(0, 0, 0), libro=(-1.7, .5, .3), pocion=(1.5, .8, .4), polvo=(1.9, .3, 1.0), cristal=(-1.5, .3, 1.2), sello=(0, 0, 0))
    K, K2, O, G = '#3a3560', '#544c86', ORO, ('#7affb0', .9)
    c.mas('caldero', B.torno(((0, 0), (.6, .08), (.95, .5), (.98, .9), (.82, 1.2), (.94, 1.28), (.92, 1.38), (.78, 1.36), (.76, 1.2)), 34), K, (0, .34, 0), lustre=.9); c.mas('caldero', B.torno(((.93, 1.27), (.99, 1.29), (.97, 1.41), (.9, 1.41)), 34), O, (0, .34, 0), lustre=1); c.mas('caldero', B.torno(((0, .02), (.78, 0)), 30), G, (0, 1.6, 0)); c.mas('caldero', B.prisma(tuple(estrella(.26, .5)), .1, .03), O, (0, 1.06, .97), lustre=1)
    for s in (1, -1): c.mas('caldero', B.dona(.2, .05, 18, 8), O, (s * 1.04, 1.2, 0), (90, 0, 0), lustre=1)
    c.aro('caldero', 3, .56, .24, B.torno(((.1, -.24), (.13, .0), (.09, .2)), 10), K2)
    for i in range(6): c.mas('lena', B.cilindro(.13, 1.2), '#8a5236' if i % 2 else '#a8683f', (S(i * 60) * .5, .13, C(i * 60) * .5), (90, i * 60, 0), pincel=1); c.mas('lena', B.torno(((0, -.05), (.16, .1), (.12, .32), (0, .62)), 9), ('#ff8a2b', 1) if i % 2 else ('#ffd23a', 1), (S(i * 60 + 30) * .62, .16, C(i * 60 + 30) * .62))
    c.mas('libro', B.cilindro(.09, .9, .16), '#8a5236', (-1.8, .45, .3)); c.mas('libro', B.caja(.9, .1, .66, .03), '#8a5236', (-1.8, .94, .3), (22, 24, 0), pincel=1); c.mas('libro', B.caja(1.0, .08, .7, .02), '#a02f8a', (-1.79, 1.04, .32), (22, 24, 0))
    for s in (1, -1): c.mas('libro', B.caja(.46, .08, .62, .03), '#fff6e0', (-1.8 + s * .22, 1.1, .33 - s * .1), (22, 24, s * 6)); c.mas('libro', B.prisma(tuple(estrella(.11, .5)), .02, 0), ('#7a4fd0', .3), (-1.79 + s * .22, 1.155, .345 - s * .1), (-68, 0, 24))
    for i, (x, z, k, h) in enumerate(((1.6, .2, '#ff6ab0', .5), (2.05, -.05, '#5ac8ff', .62), (1.25, -.35, '#ffd84a', .42))): c.mas('pocion', B.torno(((0, 0), (.2, .02), (.26, .16), (.2, .32), (.08, .4), (.08, h), (.11, h + .02), (.1, h + .06)), 18), (k, .5), (x, .5, z), lustre=1); c.mas('pocion', B.cilindro(.075, .12), '#c08a5a', (x, .56 + h, z)); c.mas('pocion', B.esfera(.05, 8), ('#ffffff', 1), (x - .1, .74, z + .2))
    c.mas('pocion', B.caja(1.3, .1, .9, .03), '#a8683f', (1.65, .45, 0), pincel=1); [c.mas('pocion', B.cilindro(.05, .45), '#8a5236', (1.65 + x, .22, z)) for x in (-.5, .5) for z in (-.3, .3)]
    c.mas('polvo', B.torno(((0, 0), (.3, .02), (.36, .2), (.22, .4), (.16, .46), (.26, .58)), 14), '#e87a3a', (1.7, 0, 1.2), pincel=1); c.mas('polvo', B.dona(.18, .04, 14, 6), O, (1.7, .45, 1.2)); [c.mas('polvo', B.prisma(tuple(estrella(.1, .5)), .05, .01), ('#ffe27a', 1), (1.7 + S(i * 72) * .16, .62 + (i % 2) * .1, 1.2 + C(i * 72) * .16), (0, i * 40, i * 20)) for i in range(5)]
    for i, (x, h, r) in enumerate(((0, .9, .2), (.24, .56, .15), (-.22, .6, .15), (.06, .42, .13))): c.mas('cristal', B.cristal(r, h, 6, i), ('#a88aff', .5) if i % 2 == 0 else ('#7af0ff', .5), (-1.5 + x, 0, 1.3 + (i % 2) * .12), hacia=(x * .9, 1, (i % 2) * .3), lustre=1)
    c.mas('sello', B.dona(2.5, .05, 60, 6), ('#c0a0ff', .9), (0, .03, .1)); c.mas('sello', B.dona(2.2, .03, 60, 6), ('#c0a0ff', .9), (0, .03, .1))
    for i in range(10): c.mas('sello', B.prisma(tuple(estrella(.14, .5)), .04, .01), ('#ffe27a', 1), (S(i * 36) * 2.35, .04, .1 + C(i * 36) * 2.35), (-90, 0, 0))
    return c, dict(nombre='caldero')


def armadura():
    """Armadura mágica: usa el mismo esqueleto que los robots."""
    c = Robot(['#c4d0ea', '#4a6ad0', ORO, '#ffffff', '#7ad8ff']); A, Az, O, Z = c.a, c.b, c.c, c.z; K = '#6a7aa8'
    c.huesos += [('capa', 'pecho', np.array((0, 1.5, -.35))), ('escudo', 'mano_i', np.array((.95, .6, .2)))]; c.nom += ['capa', 'escudo']
    c.mas('cadera', B.torno(((.34, 0), (.46, .06), (.4, .3), (.3, .34)), 14, 20), A, (0, .72, 0)); c.mas('cadera', B.torno(((.42, 0), (.45, .02), (.44, .1), (.4, .1)), 20), O, (0, .98, 0)); c.mas('cadera', B.prisma(((-.2, 0), (.2, 0), (.16, -.4), (0, -.52), (-.16, -.4)), .06, .02), Az, (0, .96, .38), (-8, 0, 0))
    c.mas('pecho', B.torno(((.36, 0), (.56, .2), (.62, .42), (.5, .62), (.24, .68)), 18, 26), A, (0, 1.0, 0), esc=(1.08, 1, .84), lustre=1); c.mas('pecho', B.prisma(tuple(estrella(.2, .5, 4)), .1, .03), O, (0, 1.34, .5), lustre=1); c.mas('pecho', B.esfera(.09, 12), Z, (0, 1.34, .56)); c.mas('pecho', B.dona(.26, .06, 20, 8), O, (0, 1.68, 0), lustre=1)
    c.mas('cabeza', B.torno(((.56, 0), (.66, .1), (.7, .5), (.6, .86), (.3, 1.08), (0, 1.14)), 24, 26), A, (0, 1.62, 0), lustre=1); c.mas('cabeza', B.caja(.98, .2, .2, .05), '#141030', (0, 2.12, .6)); c.mas('cabeza', B.torno(((.69, 0), (.75, .02), (.73, .1), (.68, .12)), 26), O, (0, 2.28, 0), lustre=1)
    for s in (1, -1): c.mas('ojos', B.prisma(tuple((s * x, y) for x, y in ((-.13, -.05), (.13, -.04), (.15, .07), (-.12, .03))[::s]), .06, .01), Z, (s * .23, 2.12, .7)); c.mas('cabeza', B.pluma(((0, 0), (.1, .3), (.44, .56), (.4, .2), (.16, -.08)), .08), O, (s * .64, 2.36, -.05), (0, s * 20 if s > 0 else 160, 0), lustre=1)
    c.mas('cabeza', B.prisma(((-.42, -.1), (.42, -.1), (.3, -.42), (0, -.54), (-.3, -.42)), .14, .04), A, (0, 2.12, .58), lustre=1); [c.mas('cabeza', B.caja(.035, .2, .04, .01), '#141030', (x, 1.84, .66)) for x in (-.2, -.1, 0, .1, .2)]
    for i in range(6): c.mas('cabeza', B.esfera(.2 - i * .012, 12), '#e8354a', (0, 2.86 - i * i * .05, .12 - i * .2), esc=(.6, 1.2, 1), pincel=1, lustre=.2)
    c.mas('brazo_i', B.esfera(.32, 18, .0), A, (.7, 1.36, 0), (0, 0, -24), par=True, lustre=1).mas('brazo_i', B.dona(.32, .045, 20, 8), O, (.7, 1.36, 0), (0, 0, -24), par=True, lustre=1).mas('brazo_i', B.cilindro(.14, .3), K, (.8, 1.18, 0), (0, 0, 26), par=True)
    c.mas('antebrazo_i', B.torno(((.2, -.2), (.22, .14), (.28, .24), (.18, .24)), 14, 26), A, (.88, .82, .03), par=True, lustre=1); c.mas('mano_i', B.caja(.3, .28, .32, .08), K, (.9, .56, .08), par=True); c.mas('mano_i', B.dona(.17, .04, 16, 6), O, (.9, .7, .07), par=True, lustre=1)
    c.mas('muslo_i', B.cilindro(.19, .34, .22, 14), K, (.28, .6, 0), par=True).mas('pierna_i', B.torno(((.18, -.2), (.24, .1), (.18, .2)), 14, 26), A, (.32, .34, .03), par=True, lustre=1); c.mas('pierna_i', B.esfera(.13, 12), O, (.31, .48, .15), esc=(1, 1, .7), par=True, lustre=1); c.mas('pie_i', B.caja(.38, .26, .62, .1, arriba=.8), A, (.33, .13, .1), par=True, lustre=1); c.mas('pie_i', B.caja(.4, .08, .64, .03), O, (.33, .05, .1), par=True, lustre=1)
    c.mas('arma', B.prisma(((-.1, 0), (.1, 0), (.12, 1.3), (0, 1.62), (-.12, 1.3)), .08, .035), '#eef6ff', (-.9, .62, .34), (80, 0, 0), lustre=1); c.mas('arma', B.prisma(((-.025, 0), (.025, 0), (.02, 1.2), (-.02, 1.2)), .1, .01), Z, (-.9, .62, .36), (80, 0, 0)); c.mas('arma', B.caja(.56, .12, .13, .04), O, (-.9, .61, .3), (80, 0, 0), lustre=1); c.mas('arma', B.cilindro(.05, .4), Az, (-.9, .57, .08), (80, 0, 0)); c.mas('arma', B.esfera(.09, 12), Z, (-.9, .54, -.14))
    es = ((-.46, .5), (0, .6), (.46, .5), (.44, -.1), (.22, -.5), (0, -.68), (-.22, -.5), (-.44, -.1)); c.mas('escudo', B.prisma(es, .12, .05), O, (1.12, .74, .3), (0, 34, 0), lustre=1); c.mas('escudo', B.prisma(tuple((x * .82, y * .82) for x, y in es), .1, .03), Az, (1.15, .74, .34), (0, 34, 0), lustre=1); c.mas('escudo', B.prisma(tuple(estrella(.24, .5)), .08, .03), ('#ffe27a', .5), (1.19, .76, .4), (0, 34, 0), lustre=1)
    cp = ((-.5, 1.6), (.5, 1.6), (.78, .9), (.86, .16), (.5, .28), (.26, .12), (0, .26), (-.26, .12), (-.5, .28), (-.86, .16), (-.78, .9)); V, F, N, Sx = B.prisma(cp, .07, .02); V = V.copy(); V[:, 2] += -.4 - (1.6 - V[:, 1]) ** 1.3 * .22; c.p.append(((V, F, N, Sx), c.nom.index('capa'), __import__('formato').rgb('#e8354a'), (0, .2, .9)))
    return c, dict(nombre='armadura', luz='#7ad8ff', color='#c4d0ea')


def escoba():
    c = Cosa(palo=(0, 0, 0))
    c.mas('palo', B.torno(((.05, -1.2), (.06, 0), (.055, 1.1), (0, 1.16)), 10), '#a8683f', (0, 0, 0), (90, 0, 0), pincel=1)
    for i in range(16): a = i * 137.5; r = .05 + .015 * i; c.mas('palo', B.torno(((.05, 0), (.09, .4), (.05, .8), (0, .94)), 6), '#f0b84a' if i % 3 else '#d8943a', (S(a) * r * .5, C(a) * r * .5, -.78), hacia=(S(a) * r * 1.1, C(a) * r * 1.1, -1), pincel=1, lustre=.2)
    c.mas('palo', B.dona(.13, .045, 16, 8), '#e8354a', (0, 0, -.86), (90, 0, 0)); c.mas('palo', B.prisma(tuple(estrella(.16, .5)), .08, .02), ('#ffe27a', 1), (0, .12, 1.06), (0, 0, 0))
    return c, dict(nombre='escoba')


def carroza():
    c = Cosa(caja=(0, 1.3, 0), ruedas_t=(0, .6, -.8), ruedas_d=(0, .5, .95))
    O, R = ORO, '#ff8ac0'
    c.mas('caja', B.esfera(1.0, 24), R, (0, 1.6, 0), esc=(.92, .92, 1.08), lustre=.9)
    for i in range(12): c.mas('caja', B.dona(1.0, .035, 40, 6), O, (0, 1.6, 0), (90, i * 15, 0), esc=(.94, .94, 1.1), lustre=1)
    for s in (1, -1): c.mas('caja', B.caja(.12, .74, .66, .14), ('#fff2c0', .8), (s * .86, 1.7, 0)); c.mas('caja', B.caja(.08, .86, .78, .16), O, (s * .84, 1.7, 0), lustre=1)
    c.mas('caja', B.torno(((.3, 0), (.34, .06), (.2, .2), (.12, .4), (.26, .6), (0, .5)), 16), O, (0, 2.5, 0), lustre=1); c.mas('caja', B.caja(.9, .14, 2.6, .06), O, (0, .74, .1), lustre=1); c.mas('caja', B.torno(((.05, 0), (.05, 1.5)), 8), O, (0, .74, 1.3), (80, 0, 0), lustre=1); c.mas('caja', B.caja(.8, .3, .5, .1), '#a86fe0', (0, 1.0, 1.24))
    for h, z, r in (('ruedas_t', -.8, .6), ('ruedas_d', .95, .5)):
        for s in (1, -1): c.mas(h, B.dona(r, .065, 30, 8), O, (s * .82, r, z), (0, 0, 90), lustre=1); [c.mas(h, B.cilindro(.03, r * 2), '#fff4c0', (s * .82, r, z), (i * 45, 0, 0)) for i in range(4)]; c.mas(h, B.esfera(.13, 12), R, (s * .82, r, z))
    return c, dict(nombre='carroza')


def arcoiris():
    c = Cosa(**{f'c{i + 1}': (0, 0, 0) for i in range(7)})
    for i, k in enumerate(('#ff4a5a', '#ff9a2e', '#ffe14a', '#4fd06a', '#3fa8ff', '#5a62f0', '#b45af0')):
        r = 2.9 - i * .235; V, F, N, Sx = B.dona(r, .125, 64, 12)
        V, N, Sx = (np.stack([q[:, 0], q[:, 2], -q[:, 1]], 1) if np.ptp(V[:, 1]) < .5 else q for q in (V, N, Sx))
        F = F[(V[F][:, :, 1] > -.02).all(1)]; c.mas(f'c{i + 1}', (V, F, N, Sx), (k, .25), lustre=.9)
    return c, dict(nombre='arcoíris')


def cofre():
    c = Cosa(base=(0, 0, 0), tapa=(0, .62, -.42), tesoro=(0, .5, 0))
    M, O = '#a8683f', ORO; c.mas('base', B.caja(1.3, .62, .86, .08), M, (0, .33, 0), pincel=1); c.mas('tapa', B.cilindro(.44, 1.3), M, (0, .64, 0), (0, 0, 90), pincel=1)
    for x in (-.5, 0, .5): c.mas('base', B.caja(.14, .68, .92, .03), O, (x, .33, 0), lustre=1); c.mas('tapa', B.cilindro(.47, .14), O, (x, .64, 0), (0, 0, 90), lustre=1)
    c.mas('base', B.caja(.26, .3, .08, .04), O, (0, .5, .47), lustre=1); c.mas('base', B.esfera(.05, 10), '#3a2550', (0, .5, .52))
    for i in range(26): a = i * 137.5; r = .06 * i ** .72; c.mas('tesoro', B.cilindro(.11, .04) if i % 4 else B.cristal(.09, .2, 6, i), ('#ffd84a', .3) if i % 4 else (('#ff5a8a', '#5ad0ff', '#7af08a')[i % 3], .5), (S(a) * r * 1.0, .7 - r * .22, C(a) * r * .6), (i * 40 % 60 - 30, a, i * 70 % 50 - 25), lustre=1)
    return c, dict(nombre='cofre')


def copa():
    c = Cosa(copa=(0, 0, 0)); O = ORO
    c.mas('copa', B.torno(((.3, 0), (.32, .1), (.1, .2), (.08, .42), (.3, .56), (.42, .8), (.44, 1.14), (.38, 1.14), (.3, .8), (0, .7)), 24), O, lustre=1)
    for s in (1, -1): c.mas('copa', B.dona(.2, .045, 20, 8), O, (s * .46, .9, 0), (90, 0, 0), lustre=1)
    c.mas('copa', B.prisma(tuple(estrella(.2, .5)), .1, .03), ('#fff2a0', .8), (0, .86, .42)); return c, dict(nombre='copa')


COSAS = [arcoiris, cofre, copa, excavadora, bolido, cohete, castillo, pastel, coral, caldero, armadura, escoba, carroza]
if __name__ == '__main__':
    for f in COSAS:
        if len(sys.argv) > 1 and f.__name__ not in sys.argv[1:]: continue
        c, x = f(); print(f.__name__, c.guarda(f'../public/modelos/{f.__name__}.mag', **x), flush=True)
