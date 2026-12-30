"""Dieciséis robots gigantes por piezas, con proporción chibi. Todo se arma con bloques biselados."""
import math
import sys
import numpy as np
import bloques as B
from formas import estrella, corazon
from formato import guarda, rgb

M, M2, NEGRO, HULE = '#4a5a80', '#39456a', '#1c1a2e', '#2d2a3e'
# nombre, [principal, segundo, acento, claro, luz], casco, espalda, hombros, piernas, arma, pecho
DISENOS = [
    ('Titán Cobalto', ['#2f6fd6', '#d9344e', '#ffc72e', '#eef3fb', '#7ff0ff'], 'cuernos', 'aletas', 'caja', 'botas', 'espada', 'v'),
    ('Shogun Carmesí', ['#b3203c', '#3a3266', '#ffc72e', '#f0e2c8', '#ffb04a'], 'samurai', 'capa', 'puas', 'botas', 'espada', 'reactor'),
    ('León Solar', ['#f2a01e', '#c9431a', '#fff3b0', '#fbf0d8', '#7dff9a'], 'leon', 'disco', 'bola', 'garras', 'punos', 'estrella'),
    ('Roca Verde', ['#4c9a3f', '#2f5a34', '#ffb02e', '#dfe6cf', '#ffe066'], 'ciclope', 'canones', 'caja', 'orugas', 'martillo', 'reactor'),
    ('Coneja Lunar', ['#f07fb0', '#7a5ad6', '#ffe066', '#fff0f6', '#7ff0ff'], 'conejo', 'jets', 'bola', 'botas', 'estrella', 'corazon'),
    ('Tiburón Alfa', ['#2a8fa8', '#1f4f7a', '#ff8a2b', '#e4f5f8', '#b8ff6a'], 'tiburon', 'aletas', 'puas', 'garras', 'lanza', 'v'),
    ('Rey Violeta', ['#7a3fc0', '#3a2470', '#ffc72e', '#ede4fb', '#ff9ad5'], 'corona', 'capa', 'caja', 'botas', 'hacha', 'estrella'),
    ('Dragón de Jade', ['#1f9e7a', '#0f5a4c', '#ffd84a', '#dcf7ea', '#ff7a4a'], 'cuernos', 'dragon', 'puas', 'garras', 'lanza', 'reactor'),
    ('Trueno Amarillo', ['#ffc72e', '#2d2a3e', '#ff7a2b', '#f6f8fc', '#7ff0ff'], 'casco', 'jets', 'bola', 'orugas', 'taladro', 'rayo'),
    ('Guardia Ártico', ['#8fd0f0', '#3f7fbf', '#ffffff', '#f4fbff', '#5af0ff'], 'casco', 'canones', 'caja', 'botas', 'escudo', 'v'),
    ('Fénix Escarlata', ['#ff5a3c', '#ff9a2b', '#ffe066', '#fff0e2', '#fff3a0'], 'cuernos', 'dragon', 'puas', 'botas', 'hacha', 'estrella'),
    ('Sombra Ninja', ['#3f3a5c', '#6a45b8', '#e6455a', '#c4bdd8', '#c08aff'], 'samurai', 'jets', 'puas', 'garras', 'estrella', 'rayo'),
    ('Capitán Coral', ['#ff7a6a', '#2a8fa8', '#fff3d6', '#fff0ea', '#7ff0c8'], 'ciclope', 'disco', 'bola', 'botas', 'lanza', 'corazon'),
    ('Oso Constructor', ['#b8743e', '#ffb51f', '#4a4560', '#f2e4cc', '#ffe066'], 'leon', 'canones', 'caja', 'orugas', 'taladro', 'reactor'),
    ('Princesa de Acero', ['#ff9ac8', '#b04fd0', '#ffd84a', '#fff2f9', '#8affea'], 'corona', 'aletas', 'bola', 'botas', 'escudo', 'corazon'),
    ('Martillo Galáctico', ['#2f478f', '#47b5e6', '#ff5a7a', '#d8e4f8', '#ffd84a'], 'tiburon', 'disco', 'caja', 'orugas', 'martillo', 'estrella'),
]


class Robot:
    """Junta piezas rígidas: cada una sigue a un solo hueso."""

    def __init__(self, col):
        self.huesos, self.p = [], []
        self.a, self.b, self.c, self.w, z = col
        self.z = (z, 1)
        H = [('raiz', None, (0, 0, 0)), ('cadera', 'raiz', (0, .84, 0)), ('pecho', 'cadera', (0, 1.0, 0)), ('cabeza', 'pecho', (0, 1.52, 0)), ('ojos', 'cabeza', (0, 2.05, .5)),
             ('espalda', 'pecho', (0, 1.3, -.34)), ('ala_i', 'espalda', (.2, 1.4, -.45)), ('ala_d', 'espalda', (-.2, 1.4, -.45))]
        for s, l in ((1, '_i'), (-1, '_d')):
            H += [('brazo' + l, 'pecho', (s * .62, 1.34, 0)), ('antebrazo' + l, 'brazo' + l, (s * .86, 1.02, 0)), ('mano' + l, 'antebrazo' + l, (s * .9, .62, .06)),
                  ('muslo' + l, 'cadera', (s * .27, .74, 0)), ('pierna' + l, 'muslo' + l, (s * .32, .46, .03)), ('pie' + l, 'pierna' + l, (s * .33, .14, 0))]
        H += [('arma', 'mano_d', (-.9, .56, .12))]
        self.huesos = [(n, p, np.array(q, float)) for n, p, q in H]
        self.nom = [h[0] for h in self.huesos]

    def mas(self, hueso, m, color, t=(0, 0, 0), giro=(0, 0, 0), esc=1, hacia=None, par=False, lustre=.6, pincel=.35, grieta=0, eje=None):
        """`eje`: gira la pieza ya colocada alrededor de ese punto (para inclinar conjuntos)."""
        x = B.mueve(m, t, giro, esc, hacia)
        if eje:
            (px, py, pz), g = eje; o = np.array((px, py, pz), float)
            V, F, N, S = x; R = B._rot(*g); x = ((V - o) @ R.T + o, F, N @ R.T, S @ R.T)
        self.p.append((x, self.nom.index(hueso), rgb(color), (grieta, lustre, pincel)))
        if par:
            h = hueso[:-2] + '_d' if hueso.endswith('_i') else hueso
            self.p.append((B.espejo(x), self.nom.index(h), rgb(color), (grieta, lustre, pincel)))
        return self

    def guarda(self, ruta, **x):
        n = [len(q[0][0]) for q in self.p]; o = np.cumsum([0] + n)
        V, N, S = (np.concatenate([q[0][i] for q in self.p]) for i in (0, 2, 3))
        F = np.concatenate([q[0][1] + o[i] for i, q in enumerate(self.p)])
        W = np.zeros((len(V), len(self.huesos)))
        for i, q in enumerate(self.p):
            W[o[i]:o[i + 1], q[1]] = 1
        rep = lambda i: np.concatenate([np.tile(q[i], (k, 1)) for q, k in zip(self.p, n)])
        # La sombra de contacto solo cuenta piezas del mismo grupo de huesos o vecinas
        ao = .35 + .65 * B.oclusion(V, N, F, .45, 20)
        return guarda(ruta, dict(V=V, F=F, N=N, S=S, col=rep(2), mat=rep(3), ao=ao, W=W), self.huesos, x)


def tornillo(r, hueso, t, giro=(90, 0, 0), par=True, k=.035, col=None):
    r.mas(hueso, B.cilindro(k, .03, lados=8, b=.008), col or r.c, t, giro, par=par)


def turbina(r, hueso, t, R=.13, L=.18, giro=(0, 0, 0), par=True):
    """Tobera metálica con fuego adentro."""
    r.mas(hueso, B.torno(((R * .7, L / 2), (R * .8, 0), (R, -L / 2), (R * .8, -L / 2), (R * .55, -L * .1)), 16, 40), M, t, giro, par=par)
    r.mas(hueso, B.esfera(R * .62, 10), r.z, (t[0], t[1] - L * .16, t[2]), giro, par=par)


# ── Cascos ──
def ojos(r, x=.2, y=2.06, z=.56, w=.24, h=.15, inc=16):
    """Ojos de anime encendidos dentro del visor."""
    p = ((-w / 2, -h * .25), (w * .42, -h * .5), (w / 2, h * .5), (-w * .42, h * .12))
    r.mas('ojos', B.prisma(p, .04, .008), r.z, (x, y, z), (0, 10, inc * .3), par=True, lustre=0, pincel=0)
    r.mas('ojos', B.prisma(tuple((a * .34 - w * .06, b * .5 + h * .05) for a, b in p), .03, .004), ('#ffffff', 1), (x, y, z + .02), (0, 10, inc * .3), par=True, lustre=0, pincel=0)


def craneo(r, col, visor=True):
    r.mas('cabeza', B.cilindro(.2, .16), M, (0, 1.52, 0))
    r.mas('cabeza', B.caja(1.12, .92, .96, .2, arriba=.82, seg=3), col, (0, 2.06, -.04))
    r.mas('cabeza', B.caja(.14, .5, .5, .05), r.w, (.56, 1.98, -.02), par=True)
    r.mas('cabeza', B.cilindro(.15, .1), r.c, (.65, 1.98, 0), (0, 0, 90), par=True)
    r.mas('cabeza', B.cilindro(.08, .13), M, (.65, 1.98, 0), (0, 0, 90), par=True)
    if visor:
        r.mas('cabeza', B.caja(.92, .36, .2, .06, arriba=.95), NEGRO, (0, 2.06, .42), lustre=.9, pincel=.1)


def casco_cuernos(r):
    craneo(r, r.a); ojos(r)
    r.mas('cabeza', B.prisma(((-.5, .16), (-.12, .0), (0, -.1), (.12, 0), (.5, .16), (.42, .3), (0, .24), (-.42, .3)), .2, .03), r.w, (0, 2.24, .42))
    r.mas('cabeza', B.prisma(((-.34, .16), (.34, .16), (.26, -.12), (0, -.24), (-.26, -.12)), .24, .04), r.w, (0, 1.74, .4))
    for i in (0, 1):
        r.mas('cabeza', B.caja(.22, .035, .04, .01), M, (0, 1.77 - i * .08, .53))
    # cuernos hacia atrás, en dos tramos
    for i, (x, y, z, L, R, g) in enumerate(((.46, 2.36, .1, .34, .13, (-20, 0, -52)), (.72, 2.55, .0, .46, .1, (-24, 0, -16)))):
        r.mas('cabeza', B.torno(((R, 0), (R * 1.02, L * .1), (R * (.78 if i == 0 else 0), L)), 10, 50), r.c, (x, y, z), g, par=True)
    r.mas('cabeza', B.prisma(((-.08, -.1), (.08, -.1), (.1, .2), (0, .46), (-.1, .2)), .14, .03), r.b, (0, 2.5, .3), (-24, 0, 0))
    r.mas('cabeza', B.caja(.16, .14, .9, .04, arriba=.7), r.b, (0, 2.52, -.12))


def casco_samurai(r):
    craneo(r, r.a); ojos(r, h=.11, inc=30)
    r.mas('cabeza', B.torno(((.82, 0), (.72, .1), (.62, .32), (.36, .5), (0, .56)), 20, 60), r.a, (0, 2.22, -.04), esc=(1, 1, .92))
    for i in range(3):
        r.mas('cabeza', B.dona(.76 + i * .07, .07, 20, 8, 230), (r.b, r.a, r.b)[i], (0, 2.12 - i * .16, -.06), (0, 65, 0), esc=(1, 1.3, .92))
    r.mas('cabeza', B.dona(.42, .055, 22, 8, 200), r.c, (0, 2.94, .46), (90, 0, -100), lustre=.9)
    r.mas('cabeza', B.cilindro(.13, .12), r.c, (0, 2.5, .58), (78, 0, 0), lustre=.9)
    r.mas('cabeza', B.prisma(((-.36, .1), (.36, .1), (.3, -.16), (0, -.3), (-.3, -.16)), .22, .04), r.b, (0, 1.8, .42))
    for x in (.12, .24):
        r.mas('cabeza', B.caja(.05, .16, .05, .015), r.w, (x, 1.76, .53), par=True)
    r.mas('cabeza', B.caja(1.0, .1, .16, .03), r.c, (0, 2.25, .5))


def casco_leon(r):
    for i in range(14):
        a = i * 360 / 14
        r.mas('cabeza', B.prisma(((-.17, 0), (.17, 0), (.12, .34), (0, .52), (-.12, .34)), .16, .04), r.b if i % 2 else r.a, (math.sin(math.radians(a)) * .5, 2.06 + math.cos(math.radians(a)) * .46, -.1 - .08 * (i % 2)), (0, 0, -a))
    craneo(r, r.a); ojos(r, y=2.12)
    r.mas('cabeza', B.caja(.5, .3, .26, .09), r.w, (0, 1.76, .48)); r.mas('cabeza', B.caja(.2, .11, .12, .04, arriba=1.3), NEGRO, (0, 1.88, .62), lustre=.9)
    r.mas('cabeza', B.caja(.36, .05, .06, .015), M, (0, 1.7, .6))
    for x in (.13,):
        r.mas('cabeza', B.cono(.04, .11, 8), '#ffffff', (x, 1.69, .6), (180, 0, 0), par=True)
    r.mas('cabeza', B.caja(.2, .5, .3, .06, arriba=.6), r.c, (0, 2.5, .28), (-30, 0, 0))
    r.mas('cabeza', B.esfera(.17, 14), r.a, (.42, 2.52, .02), par=True); r.mas('cabeza', B.esfera(.1, 12), r.c, (.42, 2.54, .12), par=True)


def casco_ciclope(r):
    craneo(r, r.a, False)
    r.mas('cabeza', B.cilindro(.36, .24, lados=26), M, (0, 2.08, .42), (90, 0, 0)); r.mas('cabeza', B.cilindro(.3, .26, lados=26), NEGRO, (0, 2.08, .44), (90, 0, 0), lustre=1)
    r.mas('ojos', B.esfera(.23, 20), r.z, (0, 2.08, .5), esc=(1, 1, .55), lustre=0, pincel=0); r.mas('ojos', B.esfera(.07, 10), ('#ffffff', 1), (-.07, 2.16, .62), lustre=0, pincel=0)
    r.mas('cabeza', B.prisma(((-.44, -.06), (.44, -.06), (.36, .12), (-.36, .12)), .3, .03), r.b, (0, 2.42, .4), (14, 0, 0))
    r.mas('cabeza', B.caja(.62, .2, .22, .05), r.w, (0, 1.68, .42))
    for x in (-.2, -.07, .07, .2):
        r.mas('cabeza', B.caja(.06, .12, .05, .01), M, (x, 1.68, .53))
    r.mas('cabeza', B.cilindro(.035, .5, lados=8), M, (.42, 2.7, -.14), (0, 0, -10)); r.mas('cabeza', B.esfera(.085, 12), r.z, (.47, 2.97, -.14), lustre=0)
    r.mas('cabeza', B.caja(.3, .16, .6, .04), r.c, (0, 2.54, -.1))


def casco_conejo(r):
    craneo(r, r.a)
    for z, col, e in ((0, r.a, 1), (.075, r.w, .66)):
        r.mas('cabeza', B.prisma(((-.13 * e, 0), (.13 * e, 0), (.2 * e, .55), (.13 * e, .95 * (.6 + .4 * e)), (-.05 * e, .95 * (.6 + .4 * e)), (-.17 * e, .5)), .13, .04), col, (.3, 2.42, -.08 + z), (-10, 0, -14), par=True)
    r.mas('ojos', B.esfera(.13, 16), r.z, (.23, 2.06, .5), esc=(.9, 1.15, .4), par=True, lustre=0, pincel=0); r.mas('ojos', B.esfera(.045, 10), ('#ffffff', 1), (.19, 2.12, .55), par=True, lustre=0)
    r.mas('cabeza', B.prisma(((-.5, .1), (-.1, .0), (0, -.08), (.1, 0), (.5, .1), (.4, .22), (-.4, .22)), .16, .03), r.w, (0, 2.28, .44))
    r.mas('cabeza', B.caja(.5, .26, .22, .09), r.w, (0, 1.74, .42)); r.mas('cabeza', B.caja(.1, .07, .06, .02), r.b, (0, 1.81, .55))
    r.mas('cabeza', B.prisma(tuple(estrella(.13)), .06, .012), r.c, (0, 2.42, .47), (-12, 0, 0))


def casco_corona(r):
    craneo(r, r.w); ojos(r, h=.14, inc=8)
    r.mas('cabeza', B.torno(((.6, 0), (.62, .14), (.54, .14), (.54, 0)), 20, 40), r.c, (0, 2.42, -.04), lustre=.9)
    for i in range(7):
        a = math.radians(i * 360 / 7); G = 1.25 if i == 0 else 1
        r.mas('cabeza', B.prisma(((-.13, 0), (.13, 0), (.09, .2), (0, .4), (-.09, .2)), .08, .02), r.c, (math.sin(a) * .56, 2.52, math.cos(a) * .56 - .04), (0, math.degrees(a), 0), esc=(G, G, 1), lustre=.9)
        r.mas('cabeza', B.esfera(.06, 10), r.b, (math.sin(a) * .56, 2.52 + .43 * G, math.cos(a) * .56 - .04), lustre=1)
    r.mas('cabeza', B.esfera(.42, 18, 0), r.a, (0, 2.46, -.04), esc=(1.15, .9, 1.1))
    r.mas('cabeza', B.prisma(((-.46, .0), (-.3, .46), (-.42, .7), (-.62, .4), (-.6, -.05)), .5, .04), r.a, (0, 1.74, .1), par=True)
    r.mas('cabeza', B.prisma(((-.2, .1), (.2, .1), (.12, -.12), (0, -.18), (-.12, -.12)), .2, .03), r.w, (0, 1.76, .4)); r.mas('cabeza', B.caja(.14, .03, .05, .008), r.b, (0, 1.77, .5))


def casco_casco(r):
    craneo(r, r.a, False)
    r.mas('cabeza', B.torno(tuple((.62 * math.cos(t), .62 * math.sin(t)) for t in (math.pi / 2 * i / 8 for i in range(8))) + ((0, .62),), 22, 60), r.a, (0, 2.06, -.04), esc=(1.02, 1, 1))
    r.mas('cabeza', B.dona(.55, .19, 18, 10, 170), NEGRO, (0, 2.08, .0), (0, -85, 0), esc=(1, 1.05, 1), lustre=1, pincel=.05)
    ojos(r, x=.23, y=2.08, z=.68, w=.26, h=.13)
    r.mas('cabeza', B.prisma(((-.5, -.1), (.1, -.1), (.42, .1), (.2, .42), (-.36, .3)), .1, .03), r.b, (0, 2.68, -.12), (0, -90, 0))
    r.mas('cabeza', B.caja(.2, .05, .9, .02), r.w, (.2, 2.62, .0), (0, 0, -18), par=True)
    r.mas('cabeza', B.caja(.66, .24, .3, .08), r.w, (0, 1.72, .4))
    for x in (.08, .22):
        r.mas('cabeza', B.caja(.07, .12, .05, .015), M, (x, 1.72, .55), (0, 0, 14), par=True)


def casco_tiburon(r):
    craneo(r, r.a, False)
    r.mas('cabeza', B.caja(1.0, .4, .9, .14, arriba=.8, frente=.72, seg=3), r.a, (0, 2.36, .3), (8, 0, 0))
    r.mas('cabeza', B.caja(.9, .28, .5, .08), NEGRO, (0, 2.03, .3), lustre=.9)
    r.mas('cabeza', B.caja(.96, .22, .62, .07, frente=.85), r.w, (0, 1.72, .3))
    for i in range(6):
        x = -.34 + i * .136
        r.mas('cabeza', B.cono(.065, .15, 4), '#ffffff', (x, 1.83, .54), lustre=.8); r.mas('cabeza', B.cono(.065, .15, 4), '#ffffff', (x + .02, 2.19, .62), (180, 0, 0), lustre=.8)
    ojos(r, x=.3, y=2.36, z=.66, w=.2, h=.13, inc=40)
    r.mas('cabeza', B.prisma(((-.3, 0), (.34, 0), (-.04, .56), (-.3, .62)), .12, .03), r.a, (0, 2.5, -.1), (0, -90, 0))
    r.mas('cabeza', B.prisma(((0, 0), (.3, .06), (.44, .34), (.02, .24)), .09, .02), r.b, (.56, 2.16, -.2), (0, 20, 10), par=True)
    for i in range(3):
        r.mas('cabeza', B.caja(.03, .2, .05, .01), NEGRO, (.545, 1.94, -.08 - i * .1), (14, 0, 0), par=True)


# ── Torso ──
def torso(r, pecho):
    r.mas('cadera', B.caja(.52, .24, .42, .06), M, (0, .84, 0)); r.mas('cadera', B.caja(.62, .1, .5, .03), r.c, (0, .92, 0))
    r.mas('cadera', B.prisma(((-.13, .12), (.13, .12), (.1, -.12), (0, -.2), (-.1, -.12)), .14, .025), r.b, (0, .82, .25))
    r.mas('cadera', B.caja(.2, .3, .12, .04, arriba=.8), r.a, (.26, .78, .2), (-14, 0, 10), par=True); r.mas('cadera', B.caja(.12, .3, .36, .04), r.a, (.38, .78, -.02), (0, 0, 16), par=True)
    r.mas('pecho', B.caja(.46, .3, .4, .06), M, (0, 1.06, 0))
    for y in (1.0, 1.08):
        r.mas('pecho', B.caja(.42, .035, .42, .01), r.w, (0, y, .01))
    r.mas('pecho', B.caja(1.02, .46, .66, .1, arriba=.86, seg=3), r.a, (0, 1.32, 0)); r.mas('pecho', B.caja(.9, .14, .56, .04, arriba=1.12), r.w, (0, 1.1, .02))
    r.mas('pecho', B.caja(.3, .12, .2, .04), r.w, (.3, 1.53, .16), (-12, 0, 6), par=True)
    r.mas('pecho', B.caja(.2, .06, .05, .015), M, (.36, 1.2, .335), par=True); tornillo(r, 'pecho', (.42, 1.42, .3))
    y, z = 1.32, .34
    if pecho == 'v':
        r.mas('pecho', B.prisma(((-.42, .2), (-.2, .2), (0, -.02), (.2, .2), (.42, .2), (0, -.26)), .08, .02), r.c, (0, y, z), lustre=.8); r.mas('pecho', B.cilindro(.13, .1), NEGRO, (0, y + .1, z), (90, 0, 0)); r.mas('pecho', B.esfera(.1, 14), r.z, (0, y + .1, z + .04), esc=(1, 1, .5), lustre=0)
    if pecho == 'estrella':
        r.mas('pecho', B.cilindro(.22, .07, lados=24), r.b, (0, y, z), (90, 0, 0)); r.mas('pecho', B.prisma(tuple(estrella(.19)), .08, .014), r.c, (0, y, z + .04), lustre=.9); r.mas('pecho', B.esfera(.055, 10), r.z, (0, y, z + .08), lustre=0)
    if pecho == 'corazon':
        r.mas('pecho', B.cilindro(.23, .07, lados=24), r.c, (0, y, z), (90, 0, 0)); r.mas('pecho', B.prisma(tuple(corazon(.17)), .09, .02), r.z, (0, y - .01, z + .04), lustre=.3, pincel=0)
    if pecho == 'rayo':
        r.mas('pecho', B.prisma(((-.38, .19), (.38, .19), (.26, -.2), (-.26, -.2)), .07, .02), NEGRO, (0, y, z)); r.mas('pecho', B.prisma(((.06, .2), (-.15, -.02), (-.02, -.02), (-.08, -.2), (.15, .04), (.02, .04)), .07, .01), r.z, (0, y, z + .04), lustre=0, pincel=0)
    if pecho == 'reactor':
        r.mas('pecho', B.dona(.18, .05, 24, 8), r.c, (0, y, z), (90, 0, 0), lustre=.9); r.mas('pecho', B.cilindro(.17, .08), NEGRO, (0, y, z), (90, 0, 0)); r.mas('pecho', B.esfera(.13, 16), r.z, (0, y, z + .02), esc=(1, 1, .5), lustre=0)
        for i in range(3):
            r.mas('pecho', B.caja(.05, .13, .04, .01), NEGRO, (math.sin(i * 2.094) * .12, y + math.cos(i * 2.094) * .12, z + .06), (0, 0, -i * 120))


def brazos(r, hombros, punos=False):
    r.mas('brazo_i', B.esfera(.15, 14), M, (.62, 1.34, 0), par=True); r.mas('brazo_i', B.caja(.2, .34, .22, .05), r.w, (.78, 1.12, 0), (0, 0, 26), par=True)
    if hombros == 'caja':
        r.mas('brazo_i', B.caja(.42, .36, .5, .08, arriba=.86), r.b, (.78, 1.42, 0), (0, 0, 8), par=True); r.mas('brazo_i', B.caja(.44, .07, .52, .02), r.c, (.8, 1.29, 0), (0, 0, 8), par=True); r.mas('brazo_i', B.caja(.2, .16, .04, .02), r.w, (.8, 1.45, .25), (0, 0, 8), par=True)
    if hombros == 'bola':
        r.mas('brazo_i', B.esfera(.31, 18, -.35), r.a, (.78, 1.4, 0), (0, 0, -14), par=True); r.mas('brazo_i', B.dona(.29, .035, 20, 8), r.c, (.755, 1.3, 0), (0, 0, -14), par=True); r.mas('brazo_i', B.cilindro(.11, .06), r.b, (.98, 1.52, .12), hacia=(.7, .5, .35), par=True)
    if hombros == 'puas':
        r.mas('brazo_i', B.caja(.4, .28, .48, .07, arriba=.8), r.b, (.78, 1.38, 0), (0, 0, 10), par=True)
        for z, k in ((-.15, .8), (0, 1.15), (.15, .8)):
            r.mas('brazo_i', B.cono(.085, .34 * k, 6), r.c, (.86, 1.49, z), hacia=(.5, 1, z), par=True, lustre=.9)
    r.mas('antebrazo_i', B.cilindro(.1, .26), M, (.86, 1.02, 0), (90, 0, 0), par=True)
    g = 1.22 if punos else 1
    r.mas('antebrazo_i', B.caja(.4 * g, .4, .42 * g, .08, arriba=.72, seg=3), r.a, (.89, .84, .02), par=True); r.mas('antebrazo_i', B.caja(.43 * g, .09, .45 * g, .025), r.c, (.89, .69, .02), par=True)
    r.mas('antebrazo_i', B.caja(.06, .24, .2, .02), r.w, (.89 + .2 * g, .86, .02), (0, 0, 6), par=True)
    r.mas('mano_i', B.caja(.28 * g, .26 * g, .3 * g, .07), M2, (.9, .5, .06), par=True)
    for i in range(3):
        r.mas('mano_i', B.caja(.085 * g, .15 * g, .13 * g, .03), r.w, (.9 + (i - 1) * .09 * g, .46, .2 * g), par=True)
    r.mas('mano_i', B.caja(.09, .15, .14, .03), r.w, (.9 - .16 * g, .52, .13), (0, -25, 0), par=True)
    if punos:
        r.mas('mano_i', B.caja(.4, .1, .12, .03), r.c, (.9, .57, .27), par=True, lustre=.9)
        for i in range(3):
            r.mas('mano_i', B.cono(.06, .15, 6), r.c, (.9 + (i - 1) * .12, .56, .32), (90, 0, 0), par=True, lustre=.9)


def piernas(r, tipo):
    r.mas('muslo_i', B.esfera(.13, 12), M, (.27, .74, 0), par=True); r.mas('muslo_i', B.caja(.24, .3, .28, .05), r.w, (.3, .6, .01), (0, 0, 6), par=True)
    if tipo == 'orugas':
        r.mas('pierna_i', B.caja(.3, .24, .34, .06), r.a, (.33, .4, .02), par=True)
        o = tuple((math.cos(a) * .15 + (.26 if math.cos(a) > 0 else -.26), math.sin(a) * .16) for a in (2 * math.pi * (i + .5) / 16 for i in range(16)))
        r.mas('pie_i', B.prisma(o, .34, .03), HULE, (.36, .17, .02), (0, 90, 0), par=True, lustre=.2); r.mas('pie_i', B.prisma(tuple((a * .82, b * .68) for a, b in o), .38, .02), r.b, (.36, .17, .02), (0, 90, 0), par=True)
        for z in (-.24, .02, .28):
            r.mas('pie_i', B.cilindro(.075, .42, lados=12), r.c, (.36, .16, z), (0, 0, 90), par=True)
        for i in range(9):
            r.mas('pie_i', B.caja(.36, .04, .05, .01), M2, (.36, .335, -.24 + i * .065), par=True)
        return
    r.mas('pierna_i', B.cilindro(.09, .26), M, (.32, .47, .03), (0, 0, 90), par=True)
    r.mas('pierna_i', B.caja(.36, .38, .4, .08, arriba=.72, seg=3), r.a, (.33, .29, .0), par=True); r.mas('pierna_i', B.prisma(((-.09, .1), (.09, .1), (.07, -.08), (0, -.14), (-.07, -.08)), .1, .02), r.c, (.32, .47, .17), par=True)
    r.mas('pierna_i', B.caja(.1, .24, .04, .015), r.w, (.33, .28, .195), (-6, 0, 0), par=True); turbina(r, 'pierna_i', (.33, .3, -.23), .07, .14, (-20, 0, 0))
    if tipo == 'botas':
        r.mas('pie_i', B.caja(.4, .16, .62, .05, arriba=.86), r.b, (.34, .1, .08), par=True); r.mas('pie_i', B.caja(.43, .06, .66, .02), M2, (.34, .03, .08), par=True); r.mas('pie_i', B.caja(.34, .1, .18, .04), r.w, (.34, .14, .34), par=True)
    else:
        r.mas('pie_i', B.caja(.34, .16, .36, .05, arriba=.86), r.b, (.34, .12, .0), par=True)
        for x in (-.14, 0, .14):
            r.mas('pie_i', B.caja(.12, .12, .22, .03), r.w, (.34 + x, .08, .24), (0, x * 90, 0), par=True); r.mas('pie_i', B.cono(.06, .22, 6), r.c, (.34 + x * 1.3, .07, .33), (96, 0, -x * 100), par=True, lustre=.9)
        r.mas('pie_i', B.cono(.06, .2, 6), r.c, (.34, .08, -.15), (-96, 0, 0), par=True, lustre=.9)


# ── Espalda ──
def espalda(r, tipo):
    r.mas('espalda', B.caja(.56, .46, .24, .06), M, (0, 1.32, -.42))
    if tipo == 'aletas':
        for k, (L, g, col) in enumerate(((1.15, -38, r.b), (.92, -68, r.w), (.68, -98, r.b))):
            r.mas('ala_i', B.prisma(((-.1, 0), (.1, 0), (.17, L * .3), (.03, L), (-.1, L * .75)), .07, .02), col, (.22, 1.42, -.5 - k * .05), (-12, 0, g), par=True)
            r.mas('ala_i', B.caja(.05, .22, .09, .015), r.c, (.22 - math.sin(math.radians(g)) * L * .45, 1.42 + math.cos(math.radians(g)) * L * .45, -.5 - k * .05 - L * .09), (-12, 0, g), par=True)
        turbina(r, 'espalda', (.16, 1.12, -.56), .12, .2)
    if tipo == 'jets':
        r.mas('ala_i', B.torno(((.13, -.42), (.18, -.3), (.2, .1), (.17, .34), (.08, .5), (0, .54)), 18, 50), r.a, (.36, 1.52, -.62), par=True); r.mas('ala_i', B.torno(((.2, 0), (.215, .03), (.215, .09), (.2, .12)), 18), r.c, (.36, 1.46, -.62), par=True)
        turbina(r, 'ala_i', (.36, 1.04, -.62), .16, .22)
        r.mas('ala_i', B.prisma(((0, .16), (.36, -.1), (.36, -.24), (0, -.14)), .05, .015), r.b, (.52, 1.4, -.62), par=True); r.mas('ala_i', B.cono(.12, .24), r.b, (.36, 1.95, -.62), par=True)
    if tipo == 'capa':
        r.mas('espalda', B.caja(.9, .12, .16, .04), r.c, (0, 1.54, -.4), lustre=.9); r.mas('espalda', B.cilindro(.1, .08), r.c, (.4, 1.54, -.28), (90, 0, 0), par=True, lustre=.9)
        for i in range(5):
            x = (i - 2) * .23
            r.mas('ala_i' if x > 0 else 'ala_d' if x < 0 else 'espalda', B.prisma(((-.115, 0), (.115, 0), (.17, -.9), (.0, -1.08 - .06 * (i % 2)), (-.17, -.9)), .07, .02), r.b if i % 2 else r.a, (x, 1.5, -.48 - .03 * (i % 2)), (14, 0, x * 26), pincel=.8, lustre=.2)
    if tipo == 'disco':
        r.mas('espalda', B.dona(.68, .07, 36, 10), r.c, (0, 1.7, -.58), (90, 0, 0), lustre=.9); r.mas('espalda', B.dona(.5, .03, 30, 8), r.z, (0, 1.7, -.58), (90, 0, 0), lustre=0)
        for i in range(10):
            a = math.radians(i * 36); r.mas('espalda', B.prisma(((-.08, 0), (.08, 0), (0, .3 if i % 2 else .42)), .06, .015), r.c if i % 2 else r.b, (math.sin(a) * .74, 1.7 + math.cos(a) * .74, -.58), (0, 0, -i * 36), lustre=.8)
    if tipo == 'dragon':
        # alas de murciélago articuladas
        r.mas('ala_i', B.caja(.1, .72, .1, .03), r.w, (.46, 1.72, -.56), (0, 0, -48), par=True)
        for k, (g, L) in enumerate(((-62, 1.0), (-88, .92), (-116, .8))):
            r.mas('ala_i', B.cono(.05, L, 8), r.w, (.72, 1.95, -.56), (0, 0, g), par=True)
        r.mas('ala_i', B.prisma(((0, 0), (.9, .46), (.78, .1), (.92, .02), (.7, -.2), (.72, -.38), (.36, -.32), (-.42, -.5), (-.46, -.42)), .035, .008), r.b, (.72, 1.95, -.58), par=True, pincel=.8, lustre=.2)
        r.mas('ala_i', B.cono(.07, .22, 6), r.c, (.72, 1.95, -.56), (0, 0, -20), par=True, lustre=.9)
    if tipo == 'canones':
        r.mas('ala_i', B.caja(.3, .32, .4, .06), r.a, (.36, 1.7, -.48), par=True); r.mas('ala_i', B.caja(.32, .08, .42, .02), r.c, (.36, 1.6, -.48), par=True)
        r.mas('ala_i', B.torno(((.1, 0), (.1, .5), (.13, .52), (.13, .7), (.08, .7), (.08, .4)), 16, 40), M, (.36, 1.78, -.3), (82, 0, 0), par=True); r.mas('ala_i', B.esfera(.075, 10), r.z, (.36, 1.83, .3), par=True, lustre=0)
        turbina(r, 'espalda', (.16, 1.1, -.52), .12, .2)


# ── Armas (mano derecha). El mango cruza la mano; la punta va hacia +Z ──
def arma(r, tipo):
    x, y, z = -.9, .5, .1
    fr = lambda m, col, dz, giro=(90, 0, 0), dx=0, dy=0, **k: r.mas('arma', m, col, (x + dx, y + dy, z + dz), giro, **k)
    if tipo in ('espada', 'martillo', 'lanza', 'hacha'):
        L = dict(espada=.46, martillo=1.2, lanza=1.9, hacha=1.3)[tipo]
        fr(B.cilindro(.045, L, lados=10), '#7a5640' if tipo == 'martillo' else M, dict(espada=0, martillo=.35, lanza=.3, hacha=.35)[tipo]); fr(B.esfera(.08, 10), r.c, dict(espada=-.26, martillo=-.28, lanza=-.68, hacha=-.33)[tipo], lustre=.9)
    if tipo == 'espada':
        fr(B.prisma(((-.26, .05), (0, .1), (.26, .05), (.2, -.05), (-.2, -.05)), .12, .025), r.c, .26, lustre=.9)
        h = ((-.11, 0), (.11, 0), (.13, 1.25), (0, 1.62), (-.13, 1.25)); fr(B.prisma(h, .05, .015), r.z, .3, lustre=.6, pincel=0); fr(B.prisma(tuple((a * .4, b * .9 + .03) for a, b in h), .08, .01), ('#ffffff', .9), .3, pincel=0)
    if tipo == 'martillo':
        fr(B.caja(.46, .46, .8, .08), r.w, 1.0, (0, 90, 0)); fr(B.caja(.52, .52, .16, .05), r.a, 1.0, (0, 90, 0), dx=.36); fr(B.caja(.52, .52, .16, .05), r.a, 1.0, (0, 90, 0), dx=-.36); fr(B.caja(.5, .5, .2, .03), r.c, 1.0, (0, 90, 0)); fr(B.esfera(.12, 12), r.z, 1.24, lustre=0)
    if tipo == 'lanza':
        fr(B.prisma(((-.05, 0), (.05, 0), (.2, .24), (0, .78), (-.2, .24)), .09, .03), r.z, 1.2, lustre=.7, pincel=0); fr(B.prisma(((-.3, .16), (-.1, -.06), (.1, -.06), (.3, .16), (.08, .08), (-.08, .08)), .1, .02), r.c, 1.18, lustre=.9)
        for k in range(4):
            fr(B.cono(.06, .3, 6), r.b, 1.1, (-90 + 20 * (k % 2), k * 90, 0), dx=(k - 1.5) * .04)
    if tipo == 'hacha':
        fr(B.prisma(((.04, -.1), (.3, -.36), (.56, -.2), (.62, .06), (.54, .3), (.3, .44), (.04, .16)), .1, .035), r.w, .82, lustre=.9); fr(B.prisma(((.5, -.24), (.6, -.16), (.68, .06), (.6, .27), (.48, .35), (.55, .06)), .07, .012), r.z, .82, lustre=0); fr(B.prisma(((-.04, -.06), (-.34, .04), (-.04, .14)), .1, .02), r.c, .82, lustre=.9); fr(B.cilindro(.12, .16), r.c, .86, (0, 0, 0), lustre=.9)
    if tipo == 'escudo':
        o = ((-.4, .46), (0, .56), (.4, .46), (.4, -.05), (.24, -.4), (0, -.62), (-.24, -.4), (-.4, -.05))
        r.mas('arma', B.prisma(o, .1, .03), r.c, (x, y + .1, z + .3), lustre=.9); r.mas('arma', B.prisma(tuple((a * .84, b * .86) for a, b in o), .16, .03), r.a, (x, y + .1, z + .3)); r.mas('arma', B.prisma(tuple(estrella(.24)), .08, .02), r.w, (x, y + .16, z + .4)); r.mas('arma', B.esfera(.09, 12), r.z, (x, y + .16, z + .45), lustre=0)
    if tipo == 'taladro':
        r.mas('arma', B.cilindro(.24, .2), r.c, (x, y, z + .18), (90, 0, 0)); r.mas('arma', B.torno(((.23, 0), (.21, .1), (.24, .12), (.17, .3), (.2, .32), (.12, .5), (.15, .52), (.06, .7), (.09, .72), (0, .98)), 14, 20), r.w, (x, y, z + .28), (90, 0, 0), lustre=1)
    if tipo == 'estrella':
        for k in range(4):
            r.mas('arma', B.prisma(((-.13, .1), (.13, .1), (.05, .62), (.0, .66), (-.16, .3)), .06, .016), r.c if k % 2 else r.z, (x, y, z + .16), (0, 0, k * 90), lustre=.8, pincel=.1)
        r.mas('arma', B.dona(.12, .05, 18, 8), r.b, (x, y, z + .16), (90, 0, 0))


def robot(i):
    nombre, col, casco, esp, hom, pie, ar, pe = DISENOS[i]
    r = Robot(col)
    globals()['casco_' + casco](r); torso(r, pe); brazos(r, hom, ar == 'punos'); piernas(r, pie); espalda(r, esp); arma(r, ar)
    return r, dict(nombre=nombre, arma=ar, espalda=esp, luz=col[4], color=col[0])


if __name__ == '__main__':
    for i in [int(x) for x in sys.argv[1:]] or range(len(DISENOS)):
        r, x = robot(i)
        print(i, x['nombre'], r.guarda(f'../public/modelos/robot{i}.mag', **x), flush=True)
