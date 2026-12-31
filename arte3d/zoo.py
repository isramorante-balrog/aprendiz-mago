"""Los animales de las palabras: cada uno con su cuerpo, su postura y sus señas, para que no se confundan.

Solo sirven para retratarse (`node arte3d/hojas.mjs --zoo`), así que se guardan fuera de la app, en `arte3d/zoo`.
"""
import os
import sys
from fauna import *

N, B_, U = '#2a1c3a', '#fffaf0', '#fff4dc'   # negro de tinta, blanco cálido, uñas
G = dict(grieta=0, lustre=.25, pincel=1)
dormido = False


class Suave(Cuerpo):
    """Un `Cuerpo` cuyas curvas pasan redondas por sus puntos, sin codos."""
    def curva(self, hueso, pts, radios, color, k=.12, modo='une', **kw):
        if len(pts) < 3 or len(pts) > 12: return super().curva(hueso, pts, radios, color, k, modo, **kw)
        P = np.array([(*q, z) for q, z in zip(pts, radios)], float); P = np.vstack([2 * P[0] - P[1], P, 2 * P[-1] - P[-2]]); S = []
        for i in range(1, len(P) - 2):
            for t in np.linspace(0, 1, 5)[:-1]: a, b, d, e = P[i - 1:i + 3]; S.append(.5 * (2 * b + (d - a) * t + (2 * a - 5 * b + 4 * d - e) * t * t + (3 * b - a - 3 * d + e) * t ** 3))
        S.append(P[-2]); self.tramos = len(S) - 1; return super().curva(hueso, [tuple(q[:3]) for q in S], [max(.008, q[3]) for q in S], color, k, modo, **kw)

    def par(self, metodo, hueso, *a, **kw):
        if metodo != 'curva': return super().par(metodo, hueso, *a, **kw)
        n = len(self.vol); self.curva(hueso, *a, **kw); nuevos = self.vol[n:]; esp = np.array([-1, 1, 1.])
        for v in nuevos:
            g = v['f']; lo, hi = v['caja']; nom = self.huesos[v['h']][0]; h2 = self.idx(nom[:-2] + '_d') if nom.endswith('_i') else v['h']
            self.vol.append({**v, 'h': h2, 'f': (lambda p, g=g: g(p * esp)), 'caja': (np.array([-hi[0], lo[1], lo[2]]), np.array([-lo[0], hi[1], hi[2]]))})
        return self


def redondea(ps, n=4):
    """Vuelve curva la orilla de una figura plana."""
    P = np.array(ps, float); m = len(P); S = []
    for i in range(m):
        a, b, d, e = P[i - 1], P[i], P[(i + 1) % m], P[(i + 2) % m]
        for t in np.linspace(0, 1, n + 1)[:-1]: S.append(tuple(.5 * (2 * b + (d - a) * t + (2 * a - 5 * b + 4 * d - e) * t * t + (3 * b - a - 3 * d + e) * t ** 3)))
    return tuple(S)


def pluma(L, w, d=.05):
    """Pluma de punta redonda."""
    return B.pluma(((-w * .35, 0), (w * .35, 0), (w, L * .4), (w * 1.05, L * .72), (w * .72, L * .92), (0, L), (-w * .72, L * .92), (-w * 1.05, L * .72), (-w, L * .4)), d)


def cuerpo(*extra):
    c = Suave(); c.hueso('raiz', None, (0, 0, 0)).hueso('cuerpo', 'raiz', (0, .6, 0)).hueso('cabeza', 'cuerpo', (0, 1, .5)).hueso('ojos', 'cabeza', (0, 1, .8))
    for n in ('lado',) + extra: c.hueso(n + '_i', 'cuerpo', (.3, .5, 0)).hueso(n + '_d', 'cuerpo', (-.3, .5, 0))
    c.material(**G); return c


def ojos(c, x, y, z, r, iris='#5a3418', mira=(.45, .05, 1)):
    if not dormido: return ojo_vivo(c, x, y, z, r, iris, mira)
    arco = [(math.cos(a) * r * k, -math.sin(a) * r * .55 * k - (1 - k) * r * .1) for k, L in ((1.1, range(0, 11)), (.72, range(10, -1, -1))) for a in (math.pi * i / 10 for i in L)]
    for s in (1, -1): c.calca('ojos', (s * x, y - r * .1, z), (s * mira[0], mira[1], mira[2]), [(p, q) for p, q in raya(r * 1.1, r * .16)], N, 1)


def calca2(c, x, y, z, mira, forma, col, capa=1, h='cabeza'): [c.calca(h, (s * x, y, z), (s * mira[0], mira[1], mira[2]), forma, col, capa) for s in ((1, -1) if x else (1,))]
def chapas(c, x, y, z, r=.08, col='#ff9a8a', mira=(.8, 0, .8)): calca2(c, x, y, z, mira, ovalo(r, r * .6), col)
def boca(c, y, z, w=.1, h=.08, col='#8a2338'): c.calca('cabeza', (0, y, z), (0, -.25, 1), sonrisa(w, h), col, 2)
def mancha(c, h, p, r, col, k=.02): c.bola(h, p, r, col, k, modo='pinta')
def franja(c, h, p, medio, col, giro=(0, 0, 0)): c.caja(h, p, medio, col, .01, .015, giro, modo='pinta')


def mam(A, P, alto=.34, r=.4, largo=.46, pata=.16, R=.5, sube=.18, sale=.24, hocico=(.24, .18, .2), nariz=N, iris='#5a3418', pezuna=None, ancho=1.0, ojo=.24, cae=0., boca_=True, sep=.44):
    """Mamífero de cuatro patas. Regresa el cuerpo y dónde quedó la cabeza."""
    c = cuerpo(); y = alto + r * .92; hy, hz = y + r * .55 + sube + R * .35, largo + sale
    c.bola('cuerpo', (0, y, -largo * .5), (r * ancho, r, r * 1.08), A, .2).bola('cuerpo', (0, y + .01, largo * .42), (r * .96 * ancho, r * .97, r), A, .25); c.bola('cuerpo', (0, y - r * .36, 0), (r * .7 * ancho, r * .66, largo + r * .52), P, .05)
    c.capsula('cuerpo', (0, y + r * .2, largo * .62), (0, hy - R * .3, hz - R * .25), r * .62, min(R * .62, r * .6), A, .15)
    for z in (largo * .62, -largo * .72):
        x = r * .56 * ancho; c.par('capsula', 'lado_i', (x, y - r * .3, z), (x + .02, pata * .8, z + .02), pata * 1.18, pata, A, .1); c.par('bola', 'lado_i', (x + .02, pata * .62, z + .07), (pata * 1.12, pata * .66, pata * 1.35), pezuna or A, .04)
        if not pezuna: [c.calca('lado' + l, (s * (x + .02) + a * pata, pata * .5, z + .1), (a, 0, 1), ovalo(pata * .1, pata * .3), N, 1) for s, l in ((1, '_i'), (-1, '_d')) for a in (-.36, .36)]
    c.bola('cabeza', (0, hy, hz), (R * 1.04, R * .92, R * .92), A, .08)
    if hocico:
        w, h, l = hocico; m = (0, hy - R * .3 - cae, hz + R * .78 + l * .3); c.bola('cabeza', m, (w, h, l + .06), P, .06)
        if nariz: c.bola('cabeza', (0, m[1] + h * .55, m[2] + l * .84), (w * .4, h * .36, .07), nariz, .02, lustre=.9)
        if boca_: boca(c, m[1] - h * .32, m[2] + l * .6, w * .42, h * .5)
    ojos(c, R * sep, hy + R * .1, hz + R * .7, R * ojo, iris); chapas(c, R * .74, hy - R * .22, hz + R * .55, R * .13)
    c.p = dict(y=y, r=r, hy=hy, hz=hz, R=R, l=largo, an=ancho); return c


def redondas(c, A, D, x=.72, y=.7, r=.3, z=-.05): p = c.p; R = p['R']; c.par('bola', 'cabeza', (R * x, p['hy'] + R * y, p['hz'] + R * z), (R * r, R * r, R * r * .55), A, .05); c.par('bola', 'cabeza', (R * x, p['hy'] + R * y, p['hz'] + R * (z + r * .5)), (R * r * .62, R * r * .62, R * r * .3), D, .02)
def puntas(c, A, D, x=.5, alto=.62, w=.3, abre=16, y=.66):
    p = c.p; R = p['R']; f = ((-w * R, 0), (w * R, 0), (w * R * .5, alto * R * .62), (0, alto * R), (-w * R * .5, alto * R * .62)); q = (R * x, p['hy'] + R * y, p['hz'])
    c.pieza('cabeza', B.prisma(f, R * .22, .04), A, t=q, giro=(-6, 0, -abre), par=True, pincel=1); c.pieza('cabeza', B.prisma(tuple((a * .6, b * .74 + .03) for a, b in f), R * .24, .02), D, t=(q[0], q[1], q[2] + .015), giro=(-6, 0, -abre), par=True)
def cola(c, A, pts, rs, punta=None, h='cuerpo'):
    p = c.p; o = np.array((0, p['y'] + p['r'] * .25, -p['l'] - p['r'] * .55)); c.curva(h, [tuple(o + np.array(q)) for q in pts], rs, A, .08)
    if punta: c.bola(h, tuple(o + np.array(pts[-1])), punta[0], punta[1], .05)
def bigotes(c, col=N):
    p = c.p; R = p['R']
    for s in (1, -1):
        for a in (-.09, .09): c.pieza('cabeza', B.cilindro(.014, R * .75, .005, 6, 0), col, t=(s * R * .4, p['hy'] - R * .34 + a * .6, p['hz'] + R * .92), hacia=(s, a * 2.4, -.12))


# ── Felinos y parientes: cada quien con su seña bien grande ──
def gato():
    A = '#ff9a3a'; c = mam(A, '#fff0d8', alto=.3, r=.32, largo=.4, pata=.12, R=.5, sube=.2, hocico=(.19, .13, .1), nariz='#ff6a8a', iris='#3fbf5a', ojo=.29); puntas(c, A, '#ffb0c0', .54, .78, .36, 14); bigotes(c)
    cola(c, A, [(0, 0, 0), (0, .2, -.3), (.05, .62, -.36), (.12, .9, -.16)], [.1, .09, .09, .08], (.09, '#fff0d8'))
    for z in (-.36, -.12, .12): franja(c, 'cuerpo', (0, .95, z), (.4, .3, .035), '#d8661a')
    for x in (-.14, 0, .14): franja(c, 'cabeza', (x, c.p['hy'] + .42, c.p['hz'] + .3), (.03, .16, .3), '#d8661a')
    c.dona('cuerpo', (0, .86, .5), .24, .045, '#3f7fe0', .01, (40, 0, 0)); c.bola('cuerpo', (0, .7, .74), .07, '#ffd23a', .01, lustre=1); return c
def tigre():
    A = '#ff7f1a'; c = mam(A, '#fffaf0', alto=.36, r=.46, largo=.58, pata=.19, R=.58, sube=.08, hocico=(.3, .2, .16), nariz='#ff7a8a', iris='#e0a01a'); redondas(c, A, '#fffaf0', .72, .7, .27)
    cola(c, A, [(0, 0, 0), (0, -.05, -.35), (0, .22, -.68), (0, .6, -.72)], [.1, .09, .09, .09], (.1, N))
    for i, z in enumerate((-.86, -.6, -.34, -.08, .18, .42)): franja(c, 'cuerpo', (0, 1.12, z), (.7, (.42, .3)[i % 2], .045), N, (8 * (-1) ** i, 0, 0))
    p = c.p; [franja(c, 'cabeza', (0, p['hy'] + .52, p['hz'] + z), (w, .24, .035), N) for z, w in ((.42, .2), (.26, .3), (.08, .5))]; [franja(c, 'cabeza', (s * .62, p['hy'] + y, p['hz'] + .16), (.2, .035, .24), N, (0, 0, s * 12)) for s in (1, -1) for y in (.06, -.14)]
    calca2(c, .27, p['hy'] + .26, p['hz'] + .5, (.4, .5, 1), ovalo(.11, .07), '#fffaf0'); bigotes(c); return c
def leon():
    A, M = '#f5b84a', '#a04a1a'; c = mam(A, '#fff0cc', alto=.36, r=.44, largo=.54, pata=.18, R=.52, sube=.14, hocico=(.27, .2, .17), nariz='#5a2a1a', iris='#8a4a10'); p = c.p
    for i in range(16): a = math.radians(i * 22.5); q = 1.0 + .12 * (i % 2); c.bola('cabeza', (math.sin(a) * .56 * q, p['hy'] - .02 + math.cos(a) * .56 * q, p['hz'] - .16), (.21, .21, .27), M if i % 2 else '#c0621f', .05, pincel=1)
    c.bola('cabeza', (0, p['hy'] - .1, p['hz'] - .36), (.66, .7, .34), M, .1); redondas(c, A, '#d98a3a', .72, .74, .24, .16); cola(c, A, [(0, 0, 0), (0, -.1, -.4), (0, .2, -.72), (0, .56, -.7)], [.08, .06, .06, .06], ((.15, .2, .15), M)); return c
def puma():
    A = '#b98a5a'; c = mam(A, '#fff6e4', alto=.42, r=.36, largo=.72, pata=.16, R=.42, sube=.06, sale=.3, hocico=(.25, .18, .17), nariz='#d8606a', iris='#6ac8e0', ojo=.25); redondas(c, A, '#5a3a24', .74, .72, .26); p = c.p
    calca2(c, .13, p['hy'] - .02, p['hz'] + .4, (.3, 0, 1), raya(.04, .11), '#5a3a24'); cola(c, A, [(0, 0, 0), (0, -.2, -.36), (0, .0, -.68), (0, .44, -.72), (0, .78, -.5)], [.1, .1, .1, .1, .1], (.12, '#5a3a24')); return c
def oso():
    A = '#8a5230'; c = mam(A, '#d8a878', alto=.24, r=.62, largo=.42, pata=.25, R=.56, sube=.0, sale=.3, hocico=(.27, .2, .24), iris='#3a2010', ojo=.19, ancho=1.05); redondas(c, A, '#d8a878', .74, .72, .28); c.bola('cuerpo', (0, .98, -.8), .13, A, .05); return c
def koala():
    A = '#a3aec4'; c = cuerpo(); c.bola('cuerpo', (0, .5, 0), (.44, .48, .4), A, .1).bola('cuerpo', (0, .46, .2), (.3, .34, .26), '#f6f6fb', .05); c.bola('cabeza', (0, 1.2, .1), (.58, .5, .48), A, .08); c.par('bola', 'cabeza', (.62, 1.46, .02), (.34, .33, .17), A, .05); c.par('bola', 'cabeza', (.64, 1.44, .12), (.24, .23, .1), '#ffe0ea', .03)
    c.bola('cabeza', (0, 1.14, .58), (.13, .2, .12), N, .02, lustre=.9); ojos(c, .26, 1.27, .5, .11, '#6a3a1a'); boca(c, .95, .52, .08, .05); chapas(c, .4, 1.08, .42, .08)
    c.capsula('raiz', (.52, 0, .34), (.56, 2.0, .3), .13, .11, '#8a5a34', .01); [c.pieza('raiz', B.pluma(((-.03, 0), (.03, 0), (.12, .24), (0, .5), (-.12, .24)), .05), '#5ab04a', t=(.56, y, .32), hacia=d, pincel=1) for y, d in ((1.9, (.8, .8, .2)), (1.7, (.9, .1, .4)), (2.0, (-.4, 1, .2)))]
    c.capsula('lado_i', (.34, .66, .12), (.56, .84, .42), .13, .12, A, .08); c.capsula('lado_d', (-.34, .66, .12), (-.1, .62, .42), .13, .12, A, .08); c.par('capsula', 'lado_i', (.28, .2, .1), (.4, .14, .4), .17, .15, A, .08); return c
def perro():
    A, M = '#f0c08a', '#7a4426'; c = mam(A, '#fffaf0', alto=.34, r=.36, largo=.46, pata=.14, R=.5, sube=.16, hocico=(.24, .18, .24), iris='#4a2a10', ojo=.25); p = c.p
    c.par('curva', 'cabeza', [(.4, p['hy'] + .34, p['hz']), (.6, p['hy'] + .16, p['hz'] + .04), (.62, p['hy'] - .3, p['hz'] + .1)], [.13, .17, .15], M, .04); mancha(c, 'cabeza', (.26, p['hy'] + .16, p['hz'] + .42), (.24, .26, .24), M); mancha(c, 'cuerpo', (0, .96, -.26), (.42, .24, .24), M)
    c.pieza('cabeza', B.prisma(tuple((x * .1, y * .17 - .05) for x, y in ((-1, 1), (1, 1), (1, -.6), (.6, -1), (-.6, -1), (-1, -.6))), .05, .02), '#ff6a86', t=(0, p['hy'] - .4, p['hz'] + .56), giro=(12, 0, 0)); c.dona('cuerpo', (0, .92, .48), .27, .055, '#e6344a', .01, (38, 0, 0)); c.bola('cuerpo', (0, .74, .76), .08, '#ffd23a', .01, lustre=1)
    cola(c, A, [(0, 0, 0), (0, .22, -.16), (.04, .46, -.12)], [.1, .09, .05]); return c
def lobo():
    A = '#66758f'; c = mam(A, '#eef2fa', alto=.44, r=.38, largo=.54, pata=.14, R=.46, sube=.1, sale=.3, hocico=(.19, .15, .34), iris='#ffd23a', ojo=.22); puntas(c, A, '#c8d2e4', .5, .8, .32, 8); p = c.p; c.par('bola', 'cabeza', (.36, p['hy'] - .16, p['hz'] + .1), (.2, .24, .24), '#eef2fa', .06)
    for i in range(7): c.pieza('cuerpo', B.cristal(.12, .32, 4, i), '#48566e', t=(0, p['y'] + p['r'] * .72 + (.16 if i == 0 else 0), .5 - i * .2), hacia=(0, .7, -1), pincel=1, lustre=.1)
    cola(c, A, [(0, 0, 0), (0, -.2, -.26), (0, -.42, -.44), (0, -.6, -.5)], [.12, .2, .19, .06], ((.09, .12, .09), '#eef2fa')); return c
def zorro():
    A = '#f5642a'; c = mam(A, '#fffaf0', alto=.36, r=.3, largo=.42, pata=.11, R=.46, sube=.18, hocico=(.15, .12, .28), iris='#7a4a10', ojo=.25); puntas(c, A, N, .54, .92, .36, 14); p = c.p; c.par('bola', 'cabeza', (.34, p['hy'] - .2, p['hz'] + .16), (.22, .22, .26), '#fffaf0', .05)
    for z in (c.p['l'] * .62, -c.p['l'] * .72): c.par('capsula', 'lado_i', (.19, .0, z), (.19, .2, z), .2, .16, N, .02, modo='pinta')
    cola(c, A, [(0, 0, 0), (0, .06, -.3), (0, .34, -.6), (0, .78, -.62)], [.1, .24, .27, .12], ((.17, .24, .17), '#fffaf0')); return c
def chango(A='#7a4a2e', P='#f2c79a', aullido=False):
    c = cuerpo(); c.bola('cuerpo', (0, .56, 0), (.32, .4, .28), A, .1).bola('cuerpo', (0, .54, .14), (.2, .28, .18), P, .04); c.bola('cabeza', (0, 1.3, .06), (.48, .45, .42), A, .08); c.par('bola', 'cabeza', (.52, 1.3, .02), (.2, .22, .09), A, .03); c.par('bola', 'cabeza', (.53, 1.3, .08), (.13, .15, .06), P, .02)
    c.par('bola', 'cabeza', (.16, 1.4, .32), (.2, .2, .16), P, .06); c.bola('cabeza', (0, 1.16, .36), (.32, .2, .2), P, .06); ojos(c, .17, 1.41, .46, .1, '#4a2a10', (.2, .05, 1)); boca(c, 1.12, .54, .16, .12); calca2(c, .05, 1.24, .56, (.2, .2, 1), ovalo(.022, .03), N); chapas(c, .3, 1.18, .42, .07, mira=(.6, 0, 1))
    c.capsula('lado_i', (.26, .78, 0), (.62, .98, .1), .1, .09, A, .06).capsula('lado_i', (.62, .98, .1), (.62, 1.36, .22), .09, .08, A, .04).bola('lado_i', (.62, 1.44, .24), .11, P, .03); c.capsula('lado_d', (-.26, .78, 0), (-.56, .52, .12), .1, .09, A, .06).capsula('lado_d', (-.56, .52, .12), (-.4, .34, .36), .09, .08, A, .04).bola('lado_d', (-.38, .32, .4), .1, P, .03)
    c.par('capsula', 'lado_i', (.18, .3, 0), (.34, .14, .12), .13, .1, A, .06).par('bola', 'lado_i', (.36, .09, .24), (.12, .08, .2), P, .03); c.curva('cuerpo', [(0, .3, -.2), (-.3, .24, -.5), (-.66, .5, -.5), (-.74, .94, -.36), (-.5, 1.06, -.3), (-.42, .86, -.3)], [.07, .06, .06, .055, .05, .04], A, .03); c.curva('cabeza', [(0, 1.66, .1), (.02, 1.84, .1), (.1, 1.9, .2)], [.14, .09, .02], A, .05); return c
def mono():
    c = chango('#c0703a', '#ffe0b4'); c.curva('lado_i', [(.5, 1.5, .34), (.62, 1.64, .36), (.66, 1.84, .32), (.58, 2.0, .28)], [.05, .085, .08, .03], '#ffd93a', .02, lustre=.5); return c
def gorila(): return chango('#4a4560', '#a89ab4')
def conejo():
    A = '#f7f2fb'; c = cuerpo(); c.bola('cuerpo', (0, .42, -.1), (.36, .4, .44), A, .1).bola('cuerpo', (0, .42, .18), (.24, .28, .2), '#ffffff', .05); c.bola('cabeza', (0, 1.02, .16), (.44, .4, .4), A, .08); c.par('curva', 'cabeza', [(.17, 1.32, .06), (.26, 1.72, .0), (.3, 2.08, -.06)], [.11, .15, .07], A, .04); c.par('curva', 'cabeza', [(.19, 1.44, .15), (.27, 1.72, .12), (.3, 1.96, .02)], [.05, .08, .03], '#ffa8c4', .02)
    c.bola('cabeza', (0, .9, .5), (.19, .13, .1), '#ffffff', .04); c.bola('cabeza', (0, .98, .59), (.06, .045, .04), '#ff7aa0', .01); [c.caja('cabeza', (x, .75, .56), (.038, .07, .02), '#ffffff', .01, .005) for x in (-.04, .04)]; ojos(c, .19, 1.08, .48, .11, '#d0407a'); chapas(c, .34, .92, .4, .07, '#ffa8c4')
    c.par('bola', 'lado_i', (.32, .26, -.1), (.2, .26, .3), A, .08).par('bola', 'lado_i', (.3, .08, .24), (.13, .08, .28), A, .04).par('capsula', 'lado_i', (.18, .5, .22), (.12, .3, .4), .09, .08, A, .05); c.bola('cuerpo', (0, .4, -.58), .16, '#ffffff', .03)
    c.pieza('cuerpo', B.torno(((0, 0), (.06, .12), (.1, .36), (.0, .42)), 12), '#ff8a2a', t=(0, .1, .52), giro=(14, 0, 24)); [c.pieza('cuerpo', B.cristal(.04, .22, 4, i), '#4ab04a', t=(-.16, .5, .6), hacia=(x, 1, .1)) for i, x in enumerate((-.7, -.3, .1))]; return c
def raton():
    A = '#a7abc4'; c = mam(A, '#eceefa', alto=.16, r=.3, largo=.26, pata=.09, R=.4, sube=.06, sale=.2, hocico=(.15, .13, .24), nariz='#ff7a9a', iris='#2a1c3a', ojo=.24); redondas(c, A, '#ffb4c8', 1.0, .78, .62, -.1); bigotes(c); cola(c, '#ff9ab4', [(0, -.2, 0), (.1, -.36, -.4), (.3, -.1, -.7), (.24, .3, -.8), (.0, .46, -.7)], [.05, .045, .04, .03, .015])
    c.pieza('raiz', B.prisma(((-.26, 0), (.3, 0), (-.26, .34)), .24, .02), '#ffd03a', t=(.52, .0, .72), giro=(0, 20, 0)); [c.calca('raiz', (x, y, .86), (.3, 0, 1), ovalo(q, q), '#e0a01a', 1) for x, y, q in ((.42, .1, .035), (.56, .06, .025))]; return c


# ── De granja ──
def oveja():
    A, F = '#fffaf0', '#4a3a4a'; c = cuerpo(); az = np.random.default_rng(3); c.bola('cuerpo', (0, .78, -.1), (.5, .46, .62), A, .05)
    for i in range(46): a = i * 2.399; y = 1 - 2 * (i + .5) / 46; q = math.sqrt(1 - y * y); c.bola('cuerpo', (math.cos(a) * q * .5, .8 + y * .44, -.1 + math.sin(a) * q * .64), .17, A, .025)
    c.bola('cabeza', (0, 1.16, .66), (.3, .34, .3), F, .03).bola('cabeza', (0, 1.02, .88), (.2, .17, .16), F, .06); [c.bola('cabeza', (x, 1.48 + .05 * (1 - abs(x) * 4), .62), .16, A, .03) for x in (-.2, 0, .2)]; c.bola('cabeza', (0, 1.56, .5), .17, A, .03); c.par('capsula', 'cabeza', (.28, 1.26, .6), (.54, 1.14, .58), .08, .1, F, .03)
    ojos(c, .15, 1.2, .9, .1, '#8a5a2a', (.35, .05, 1)); calca2(c, .06, 1.06, 1.0, (.2, .1, 1), ovalo(.018, .03), '#1a1020'); c.calca('cabeza', (0, .97, 1.0), (0, -.2, 1), sonrisa(.07, .05), '#ff8aa0', 1); c.par('capsula', 'lado_i', (.24, .44, .28), (.24, .06, .28), .09, .1, F, .02).par('capsula', 'lado_i', (.24, .44, -.46), (.24, .06, -.46), .09, .1, F, .02); return c
def vaca():
    A = '#fffaf4'; c = mam(A, '#ffd8d8', alto=.4, r=.46, largo=.6, pata=.15, R=.46, sube=.04, sale=.34, hocico=(.32, .2, .2), nariz=None, pezuna='#4a3a4a', iris='#4a2a10', cae=.05); p = c.p
    c.bola('cabeza', (0, p['hy'] - .2, p['hz'] + .44), (.33, .2, .19), '#ffb0b8', .04); calca2(c, .13, p['hy'] - .14, p['hz'] + .62, (.2, .1, 1), ovalo(.035, .05), '#a04a5a'); c.calca('cabeza', (0, p['hy'] - .29, p['hz'] + .6), (0, -.2, 1), sonrisa(.13, .06), '#8a2338', 2)
    for h, q, r in (('cuerpo', (.34, 1.02, -.5), .3), ('cuerpo', (-.36, .9, .0), .28), ('cuerpo', (.34, .84, .22), .2), ('cuerpo', (-.3, 1.1, -.7), .24), ('cuerpo', (0, 1.3, -.1), .22), ('cabeza', (.36, p['hy'] + .2, p['hz'] + .3), .3)): mancha(c, h, q, r, N)
    ojos(c, .46 * .44, p['hy'] + .05, p['hz'] + .33, .11, '#4a2a10'); c.par('capsula', 'cabeza', (.4, p['hy'] + .16, p['hz'] - .02), (.7, p['hy'] + .1, p['hz'] - .02), .08, .13, N, .03); c.par('curva', 'cabeza', [(.2, p['hy'] + .36, p['hz']), (.36, p['hy'] + .54, p['hz']), (.3, p['hy'] + .7, p['hz'] + .04)], [.08, .06, .015], U, .02, lustre=.8)
    c.bola('cuerpo', (0, .38, -.36), (.2, .14, .2), '#ff9ab0', .04); [c.capsula('cuerpo', (x, .3, z), (x, .2, z), .04, .035, '#ff7a9a', .02) for x in (-.09, .09) for z in (-.28, -.44)]; cola(c, A, [(0, .1, 0), (0, .0, -.2), (0, -.44, -.26)], [.05, .04, .04], ((.09, .14, .09), N)); c.dona('cuerpo', (0, 1.0, .74), .3, .05, '#e6344a', .01, (50, 0, 0)); c.pieza('cuerpo', B.torno(((.05, .2), (.09, .16), (.13, 0), (0, 0)), 14), '#ffd23a', t=(0, .66, 1.0), lustre=1); return c
def toro():
    A, D = '#5a2f2a', '#8a4a3a'; c = mam(A, D, alto=.34, r=.58, largo=.56, pata=.17, R=.46, sube=-.1, sale=.5, hocico=(.3, .2, .2), nariz=None, pezuna='#2a1c2a', iris='#c0301a', cae=.05, ojo=.2); p = c.p; c.bola('cuerpo', (0, 1.16, .34), (.5, .44, .46), A, .2)
    c.bola('cabeza', (0, p['hy'] - .2, p['hz'] + .44), (.31, .19, .18), '#d89a80', .04); calca2(c, .12, p['hy'] - .16, p['hz'] + .62, (.2, .1, 1), ovalo(.04, .05), '#3a1a1a'); c.dona('cabeza', (0, p['hy'] - .3, p['hz'] + .62), .1, .025, '#ffd23a', .005, (90, 0, 0), lustre=1)
    c.par('curva', 'cabeza', [(.3, p['hy'] + .26, p['hz']), (.7, p['hy'] + .26, p['hz'] + .02), (.98, p['hy'] + .56, p['hz'] + .1), (.94, p['hy'] + .84, p['hz'] + .16)], [.13, .12, .08, .015], U, .03, lustre=.8); c.bola('cabeza', (0, p['hy'] + .36, p['hz'] + .16), (.24, .16, .22), '#3a1c1a', .05); c.par('capsula', 'cabeza', (.38, p['hy'] + .06, p['hz']), (.62, p['hy'] - .04, p['hz']), .07, .1, A, .03)
    calca2(c, .2, p['hy'] + .2, p['hz'] + .4, (.4, .1, 1), [(-.1, -.05), (.12, .05), (.12, .1), (-.1, .0)], '#2a1010'); cola(c, A, [(0, .1, 0), (0, .2, -.24), (0, -.2, -.44)], [.06, .05, .04], ((.1, .15, .1), '#2a1010')); return c
def cerdo():
    A, D = '#ff9db4', '#ff7a9a'; c = mam(A, '#ffc0d0', alto=.2, r=.5, largo=.42, pata=.14, R=.5, sube=-.04, sale=.3, hocico=None, pezuna='#c0506a', iris='#4a2030', ojo=.2); p = c.p; c.capsula('cabeza', (0, p['hy'] - .1, p['hz'] + .3), (0, p['hy'] - .1, p['hz'] + .6), .23, .21, D, .05); calca2(c, .08, p['hy'] - .1, p['hz'] + .84, (0, 0, 1), ovalo(.04, .075), '#a03a5a'); boca(c, p['hy'] - .34, p['hz'] + .44, .12, .08)
    puntas(c, D, '#ffd0dc', .58, .46, .3, 26, .62); c.curva('cuerpo', [(.1 * math.cos(a), .8 + .1 * math.sin(a), -.9 - a * .03) for a in np.linspace(0, 11, 16)], [.045] * 16, D, .01); return c


def equino(A, P, crin, cuello=.42, oreja=.24, R=.36, hocico=.34, pezuna='#4a3040', alto=.62, r=.36, largo=.52, pata=.12, iris='#4a2a10', raya_=None, cola_=True):
    """Caballos y parientes: patas largas, cuello parado y hocico alargado."""
    c = cuerpo(); y = alto + r * .85; hy, hz = y + r * .5 + cuello + .2, largo + .34
    c.bola('cuerpo', (0, y, -largo * .56), (r * .98, r, r * 1.1), A, .2).bola('cuerpo', (0, y, largo * .44), (r * .92, r * .96, r), A, .25); c.capsula('cuerpo', (0, y + r * .3, largo * .7), (0, hy - .08, hz - .1), r * .66, .22, A, .14)
    for z in (largo * .66, -largo * .8): x = r * .54; c.par('capsula', 'lado_i', (x, y - r * .3, z), (x, alto * .5, z), pata * 1.35, pata * .9, A, .1).par('capsula', 'lado_i', (x, alto * .5, z), (x, .2, z), pata * .92, pata * .84, A, .04); c.par('capsula', 'lado_i', (x, .16, z), (x, .06, z + .02), pata * 1.0, pata * 1.24, pezuna, .01)
    c.bola('cabeza', (0, hy, hz), (R * .92, R * .96, R), A, .08); c.capsula('cabeza', (0, hy - R * .3, hz + R * .5), (0, hy - R * .62, hz + R * .5 + hocico), R * .66, R * .58, A, .12); c.bola('cabeza', (0, hy - R * .62, hz + R * .5 + hocico), (R * .64, R * .56, R * .54), P, .05)
    m = (hy - R * .62, hz + R * .5 + hocico + R * .5); calca2(c, .09, m[0] + .06, m[1] - .06, (.4, .3, 1), ovalo(.03, .045), N); c.calca('cabeza', (0, m[0] - .1, m[1] - .04), (0, -.4, 1), sonrisa(.12, .05), '#8a2338', 1); ojos(c, R * .6, hy + R * .12, hz + R * .6, R * .3, iris, (.8, .05, .8)); chapas(c, R * .7, hy - R * .3, hz + R * .5, .06)
    c.par('curva', 'cabeza', [(R * .42, hy + R * .72, hz - .06), (R * .56, hy + R * .72 + oreja * .6, hz - .06), (R * .58, hy + R * .72 + oreja, hz - .02)], [.09, .09 + oreja * .08, .02], A, .03)
    c.p = dict(y=y, r=r, hy=hy, hz=hz, R=R, l=largo, an=1)
    if crin:
        for i in range(7): t = i / 6; c.bola('cabeza', (0, hy + R * .86 - t * (cuello + .42), hz - R * .5 - t * .32 + (.3 if i == 0 else .0)), (.09, .17, .17), crin, .05, pincel=1)
        c.bola('cabeza', (0, hy + R * .8, hz + R * .42), (.12, .1, .2), crin, .04)
    if cola_: c.curva('cuerpo', [(0, y + .14, -largo - r * .5), (0, y + .12, -largo - r * 1.05), (0, y - .3, -largo - r * 1.3), (0, y - .62, -largo - r * 1.1)], [.08, .13, .14, .03], crin or A, .05)
    return c
def caballo(): c = equino('#a85a2e', '#d89a6a', '#3a1f1a'); p = c.p; c.calca('cabeza', (0, p['hy'], p['hz'] + .5), (0, .5, 1), ovalo(.06, .16), '#fff4e0', 1); [c.par('capsula', 'lado_i', (.19, .14, z), (.19, .3, z), .16, .14, '#fff4e0', .01, modo='pinta') for z in (.343, -.416)]; return c
def burro(): c = equino('#8a8a9c', '#f4f0f0', '#4a4a5c', cuello=.18, oreja=.62, R=.4, hocico=.24, alto=.46, r=.36, largo=.44, cola_=False); p = c.p; c.curva('cuerpo', [(0, p['y'] + .1, -.62), (0, p['y'] - .1, -.8), (0, p['y'] - .36, -.82)], [.05, .04, .1], '#4a4a5c', .03); mancha(c, 'cuerpo', (0, .5, 0), (.4, .16, .8), '#d8d4dc', .06); return c
def cebra():
    c = equino('#fffdf8', '#4a4458', '#2a2436', cuello=.32); p = c.p
    for i, z in enumerate(np.arange(-.9, .62, .17)): franja(c, 'cuerpo', (0, p['y'] + .1, z), (.5, .6, .042), N, (10 * math.sin(i), 0, 0))
    for i in range(6): t = i / 5; franja(c, 'cabeza', (0, p['hy'] + .22 - t * .62, p['hz'] - .02 - t * .16), (.5, .034, .5), N, (-30, 0, 0))
    for z in (.343, -.416): [c.par('caja', 'lado_i', (.19, y, z), (.17, .03, .2), N, .01, .012, modo='pinta') for y in (.28, .42, .56)]
    ojos(c, p['R'] * .6, p['hy'] + p['R'] * .12, p['hz'] + p['R'] * .6, p['R'] * .3, '#4a2a10', (.8, .05, .8)); return c
def unicornio():
    c = equino('#fdf6ff', '#ffd8ea', None, cuello=.34, pezuna='#c78cf0', iris='#8a4fe0', cola_=False); p = c.p; K = ('#ff7ab8', '#ffb84a', '#6ae0b0', '#5ac8ff', '#a87aff')
    for i in range(8): t = i / 7; c.bola('cabeza', (.05 * (-1) ** i, p['hy'] + .34 - t * .78, p['hz'] - .12 - t * .36), (.13, .16, .17), K[i % 5], .04, lustre=.7)
    c.curva('cabeza', [(-.04, p['hy'] + .34, p['hz'] - .02), (-.2, p['hy'] + .3, p['hz'] + .2), (-.27, p['hy'] + .04, p['hz'] + .24)], [.1, .09, .02], K[0], .03)
    for i, k in enumerate(K): x = (i - 2) * .07; c.curva('cuerpo', [(x * .4, p['y'] + .14, -.68), (x, p['y'] + .2, -.98), (x * 1.8, p['y'] - .24, -1.14), (x * 2.4, p['y'] - .6, -1.0)], [.05, .08, .08, .02], k, .03, lustre=.7)
    c.pieza('cabeza', B.torno(((.1, 0), (.06, .32), (0, .64)), 10, 50), ('#ffd84a', .4), t=(0, p['hy'] + .24, p['hz'] + .26), giro=(30, 0, 0), lustre=1); return c
def jirafa():
    A, D = '#ffc94a', '#b0661f'; c = equino(A, '#ffe8b4', '#a8562a', cuello=1.15, oreja=.18, R=.32, hocico=.26, alto=.86, r=.34, largo=.38, pata=.11, pezuna='#7a4a2c', cola_=False); p = c.p; az = np.random.default_rng(5)
    for q in ((.3, 1.3, -.3), (.3, 1.05, -.05), (.32, 1.34, .1), (-.3, 1.3, -.3), (-.3, 1.05, -.05), (-.3, 1.36, .1), (0, 1.5, -.16), (.26, .98, -.46), (.24, 1.12, .36), (-.24, 1.1, .36), (.2, 1.66, .4), (-.2, 1.66, .4), (.18, 1.96, .52), (-.18, 1.92, .52), (.14, 2.22, .6), (-.14, 2.2, .6), (.2, .7, .26), (.2, .72, -.3)): mancha(c, 'cuerpo', q, .115 + az.random() * .035, D, .012)
    c.par('capsula', 'cabeza', (.12, p['hy'] + .26, p['hz']), (.14, p['hy'] + .5, p['hz']), .04, .035, A, .02); c.par('bola', 'cabeza', (.14, p['hy'] + .54, p['hz']), .07, '#6a3a1c', .01); c.curva('cuerpo', [(0, 1.3, -.56), (0, 1.0, -.74)], [.04, .03], A, .02); c.bola('cuerpo', (0, .9, -.76), (.07, .12, .07), '#6a3a1c', .03); return c
def camello():
    A = '#d8a35c'; c = equino(A, '#f0d09a', None, cuello=.36, oreja=.12, R=.32, hocico=.3, alto=.62, r=.36, largo=.54, pezuna='#8a5a34', cola_=False); p = c.p; c.bola('cuerpo', (0, p['y'] + .4, -.52), (.24, .38, .26), A, .12).bola('cuerpo', (0, p['y'] + .4, .16), (.24, .38, .26), A, .12); c.bola('cuerpo', (0, p['y'] + .74, -.52), (.13, .1, .14), '#8a5a2c', .04).bola('cuerpo', (0, p['y'] + .74, .16), (.13, .1, .14), '#8a5a2c', .04)
    c.caja('cuerpo', (0, p['y'] + .1, -.18), (.4, .3, .17), '#d83a5a', .08, .02); [c.par('bola', 'cuerpo', (.4, p['y'] - .22, z), .05, '#ffd23a', .01) for z in (-.3, -.18, -.06)]; franja(c, 'cuerpo', (0, p['y'] - .08, -.18), (.5, .035, .2), '#ffd23a'); c.curva('cuerpo', [(0, p['y'] + .1, -.86), (0, p['y'] - .3, -1.0)], [.05, .035], A, .02); c.bola('cuerpo', (0, p['y'] - .38, -1.0), .08, '#8a5a2c', .03); c.bola('cabeza', (0, p['hy'] + .28, p['hz']), (.16, .1, .16), '#8a5a2c', .04); return c
def cabra():
    A = '#f4ece0'; c = equino(A, '#e4d4bc', None, cuello=.16, oreja=.0, R=.34, hocico=.24, alto=.44, r=.34, largo=.4, pezuna='#5a4a44', cola_=False, iris='#d8a01a'); p = c.p; c.par('curva', 'cabeza', [(.12, p['hy'] + .28, p['hz'] - .02), (.18, p['hy'] + .64, p['hz'] - .12), (.24, p['hy'] + .8, p['hz'] - .42), (.28, p['hy'] + .7, p['hz'] - .66)], [.09, .08, .06, .015], '#8a745c', .02, lustre=.6)
    c.par('capsula', 'cabeza', (.28, p['hy'] + .1, p['hz'] - .02), (.56, p['hy'] - .02, p['hz'] - .04), .07, .08, A, .03); c.pieza('cabeza', B.cristal(.09, .36, 5, 2), '#d8c8ae', t=(0, p['hy'] - .34, p['hz'] + .42), hacia=(0, -1, .1), pincel=1); c.pieza('cuerpo', B.cristal(.09, .26, 5, 2), A, t=(0, p['y'] + .18, -.62), hacia=(0, .9, -.5), pincel=1); mancha(c, 'cuerpo', (0, .95, -.35), (.5, .26, .24), '#b08a64'); return c
def llama():
    A = '#fff6e8'; c = equino(A, '#e8d4bc', None, cuello=.62, oreja=.3, R=.29, hocico=.18, alto=.46, r=.36, largo=.38, pata=.11, cola_=False); p = c.p
    for i in range(40): a = i * 2.399; y = 1 - 2 * (i + .5) / 40; q = math.sqrt(1 - y * y); c.bola('cuerpo', (math.cos(a) * q * .34, .8 + y * .3, -.04 + math.sin(a) * q * .56), .13, A, .03)
    for i in range(5): c.dona('cuerpo', (0, 1.08 + i * .14, .42 + i * .045), .15, .1, A, .03, (14, 0, 0))
    c.bola('cabeza', (0, p['hy'] + .28, p['hz'] + .04), (.2, .16, .2), A, .04); c.caja('cuerpo', (0, .98, -.1), (.42, .24, .22), '#e6455a', .1, .02); [franja(c, 'cuerpo', (0, y, -.1), (.6, .03, .4), k) for y, k in ((1.02, '#ffd23a'), (.92, '#3ab0c8'), (.82, '#ffd23a'))]; [c.par('bola', 'cabeza', (.34, p['hy'] + y, p['hz'] - .04), .055, k, .01) for y, k in ((.24, '#e6455a'), (.14, '#ffd23a'))]; c.bola('cuerpo', (0, .98, -.7), .13, A, .04); return c
def venado():
    A = '#b8703a'; c = equino(A, '#fff0dc', None, cuello=.4, oreja=.0, R=.32, hocico=.2, alto=.64, r=.3, largo=.4, pata=.09, pezuna='#3a2420', cola_=False); p = c.p; K = '#8a6a4a'; y, z = p['hy'], p['hz']
    c.par('curva', 'cabeza', [(.1, y + .28, z), (.26, y + .62, z - .1), (.5, y + .9, z - .04), (.5, y + 1.2, z + .06)], [.055, .05, .045, .015], K, .02); c.par('capsula', 'cabeza', (.24, y + .6, z - .1), (.16, y + .9, z + .08), .045, .012, K, .02); c.par('capsula', 'cabeza', (.46, y + .86, z - .04), (.72, y + 1.02, z - .02), .04, .012, K, .02); c.par('capsula', 'cabeza', (.26, y + .1, z - .04), (.58, y + .2, z - .06), .07, .08, A, .03)
    c.bola('cabeza', (0, y - .16, z + .5), (.07, .055, .05), N, .01, lustre=.9); [mancha(c, 'cuerpo', q, .055, '#fff0dc', .008) for q in ((.26, 1.06, -.36), (.28, .92, -.18), (.26, 1.08, -.02), (.28, .9, -.42), (.24, 1.12, .2), (.28, .94, .1), (-.26, 1.06, -.36), (-.28, .92, -.18), (-.26, 1.08, 0))]; c.pieza('cuerpo', B.cristal(.1, .26, 5, 2), '#fffaf0', t=(0, 1.0, -.6), hacia=(0, .9, -.6), pincel=1); return c
def rinoceronte():
    A = '#8d94ac'; c = mam(A, '#b4bacc', alto=.24, r=.58, largo=.6, pata=.22, R=.46, sube=-.24, sale=.5, hocico=None, iris='#3a2a4a', ojo=.17, sep=.62); p = c.p; y, z = p['hy'], p['hz']; c.capsula('cabeza', (0, y - .1, z + .24), (0, y - .18, z + .64), .34, .3, A, .1); calca2(c, .16, y - .1, z + .92, (.4, .2, 1), ovalo(.04, .05), N); c.calca('cabeza', (0, y - .3, z + .9), (0, -.2, 1), sonrisa(.18, .07), '#5a2338', 1)
    c.curva('cabeza', [(0, y + .08, z + .74), (0, y + .42, z + .88), (0, y + .74, z + .78)], [.16, .1, .015], U, .04, lustre=.8); c.curva('cabeza', [(0, y + .18, z + .42), (0, y + .42, z + .44)], [.11, .015], U, .03, lustre=.8); puntas(c, A, '#d8b0c0', .56, .5, .26, 22, .7); [c.dona('cuerpo', (0, p['y'], q), .5, .09, A, .05, (90, 0, 0)) for q in (.5, -.14)]; cola(c, A, [(0, .1, 0), (0, -.3, -.16)], [.05, .04], (.07, N)); return c
def elefante():
    A = '#8fa0c4'; c = mam(A, '#b8c4dc', alto=.32, r=.62, largo=.44, pata=.22, R=.58, sube=.06, sale=.34, hocico=None, iris='#4a3a6a', ojo=.18, sep=.42); p = c.p; y, z = p['hy'], p['hz']; c.par('bola', 'cabeza', (.78, y + .04, z - .16), (.46, .54, .12), A, .06, (0, -24, 0)); c.par('bola', 'cabeza', (.8, y + .02, z - .06), (.34, .42, .08), '#ffb8c8', .03, (0, -24, 0))
    c.curva('cabeza', [(0, y - .1, z + .46), (0, y - .46, z + .74), (0, y - .78, z + .9), (0, y - .74, z + 1.22), (0, y - .46, z + 1.36)], [.24, .19, .15, .12, .11], A, .08); c.bola('cabeza', (0, y - .4, z + 1.4), (.07, .05, .07), '#ffb8c8', .01); c.par('curva', 'cabeza', [(.24, y - .3, z + .44), (.3, y - .5, z + .72), (.26, y - .44, z + .94)], [.075, .06, .015], U, .02, lustre=.9)
    [c.par('bola', 'lado_i', (.36 + a, .08, q + .22), (.06, .06, .05), U, .01) for q in (.27, -.32) for a in (-.12, 0, .12)]; c.curva('cuerpo', [(0, 1.0, -.86), (0, .66, -1.02)], [.05, .035], A, .02); c.bola('cuerpo', (0, .58, -1.03), .07, N, .02); return c
def erizo():
    A, P = '#7a5238', '#ffe2be'; c = cuerpo(); c.bola('cuerpo', (0, .46, -.1), (.52, .46, .6), A, .05); c.bola('cabeza', (0, .4, .4), (.36, .34, .34), P, .1).capsula('cabeza', (0, .36, .6), (0, .36, .84), .18, .1, P, .08); c.bola('cabeza', (0, .4, .94), .08, N, .01, lustre=.9)
    for i in range(110):
        a = i * 2.399; y = 1 - i / 100; q = math.sqrt(max(0, 1 - y * y)); d = np.array((math.cos(a) * q, y, math.sin(a) * q)); pt = np.array((0, .46, -.1)) + d * (.48, .42, .56)
        if pt[1] > .2 and not (pt[2] > .26 and pt[1] < .72): c.pieza('cuerpo', B.cristal(.075, .27, 4, i % 5), ('#5a3a2a', '#8a6040', '#c89a6a')[i % 3], t=tuple(pt), hacia=tuple(d + (0, .1, -.5)), pincel=1, lustre=.1)
    ojos(c, .17, .5, .66, .085, '#3a2010', (.5, .1, 1)); chapas(c, .25, .34, .62, .06); boca(c, .27, .72, .06, .05); c.par('bola', 'cabeza', (.27, .68, .36), (.1, .11, .06), P, .02); [c.par('bola', 'lado_i', (.24, .07, z), (.1, .07, .14), P, .03) for z in (.3, -.36)]; return c


# ── Aves ──
def ave(A, P, pico, r=.44, alto=.24, R=.34, sube=.42, sale=.22, patas='#f59a2a', ojo=.1, iris='#3a2010', ala=None, pliega=True):
    c = cuerpo('ala'); y = alto + r * .9; hy, hz = y + sube + R * .4, sale; c.bola('cuerpo', (0, y, -.04), (r * .88, r * .92, r * 1.12), A, .15).bola('cuerpo', (0, y - .06, .16), (r * .68, r * .74, r * .84), P, .06); c.capsula('cuerpo', (0, y + r * .4, .1), (0, hy, hz), r * .56, R * .8, A, .14); c.bola('cabeza', (0, hy, hz), (R, R * .96, R), A, .08); ojos(c, R * .52, hy + .05, hz + R * .74, ojo, iris, (.6, .05, 1))
    c.pieza('cabeza', B.torno(((R * .3, 0), (R * .2, pico[1] * .5), (0, pico[1])), 12, 50), pico[0], t=(0, hy - .06, hz + R * .86), giro=(98, 0, 0), esc=(1.1, 1, .8), lustre=.6)
    for s, l in ((1, '_i'), (-1, '_d')): x = s * r * .4; c.capsula('lado' + l, (x, alto + .08, 0), (x, .06, .02), .045, .04, patas, .01); [c.capsula('lado' + l, (x, .04, .02), (x + a, .035, .24 if a or 1 else 0), .04, .03, patas, .01) for a in (-.09, 0, .09)]
    if pliega: c.par('bola', 'ala_i', (r * .84, y + .02, -.12), (.1, r * .56, r * .82), ala or A, .03, (18, 0, -8)); [c.pieza('ala_i', pluma(.4, .09), ala or A, t=(r * .9, y - .04 - i * .1, -.3), hacia=(.1, -.15 - i * .2, -1), par=True, pincel=1) for i in range(3)]
    c.p = dict(y=y, r=r, hy=hy, hz=hz, R=R); return c
def gallo():
    c = ave('#d8562a', '#f59a3a', ('#ffd03a', .24), sube=.6, ala='#a8361f'); p = c.p; [c.bola('cabeza', (0, p['hy'] + .32 - abs(i - 1) * .06, p['hz'] + .16 - i * .15), (.05, .15, .1), '#e6233a', .03) for i in range(4)]; c.bola('cabeza', (0, p['hy'] - .3, p['hz'] + .34), (.07, .15, .07), '#e6233a', .02)
    for i, k in enumerate(('#1f6a5a', '#2a9a7a', '#24508a', '#1f6a5a', '#e8952a')): c.curva('cuerpo', [((i - 2) * .06, .72, -.44), ((i - 2) * .12, 1.2 + (i % 3) * .12, -.8), ((i - 2) * .17, 1.24 + (i % 3) * .1, -1.16), ((i - 2) * .19, .84 + (i % 2) * .1, -1.34)], [.08, .1, .09, .02], k, .02, lustre=.6)
    return c
def pollo():
    c = ave('#ffd93a', '#fff09a', ('#ff9a2a', .15), r=.4, alto=.14, R=.42, sube=.26, sale=.06, ojo=.13); p = c.p; [c.pieza('cabeza', B.cristal(.05, .22, 4, i), '#ffc21a', t=(0, p['hy'] + .36, p['hz']), hacia=(x, 1, .1), pincel=1) for i, x in enumerate((-.4, 0, .4))]
    [c.pieza('raiz', B.cristal(.13, .2, 4, i), '#fffaf0', t=(math.cos(a) * .4, .0, -.04 + math.sin(a) * .44), hacia=(math.cos(a) * .3, 1, math.sin(a) * .3)) for i, a in enumerate(np.linspace(0, 6.28, 13)[:-1])]; return c
def pato():
    A = '#ffffff'; c = ave(A, '#ffffff', ('#ff9a1a', .0001), r=.46, alto=.14, R=.32, sube=.54, sale=.24, ojo=.09); p = c.p; c.bola('cabeza', (0, p['hy'], p['hz'] - .01), (.332, .318, .33), '#2a9a5a', .01, lustre=.7); c.dona('cuerpo', (0, p['hy'] - .3, p['hz'] - .03), .2, .05, '#fffaf0', .01); ojos(c, .17, p['hy'] + .05, p['hz'] + .25, .09, '#3a2010', (.6, .05, 1)); c.bola('cabeza', (0, p['hy'] - .08, p['hz'] + .42), (.19, .06, .26), '#ff9a1a', .02, lustre=.6).bola('cabeza', (0, p['hy'] - .13, p['hz'] + .36), (.14, .04, .2), '#e07a10', .01)
    mancha(c, 'cuerpo', (0, .5, .4), (.4, .4, .3), '#8a5a3a', .04); c.pieza('cuerpo', B.cristal(.16, .4, 5, 2), A, t=(0, .62, -.4), hacia=(0, .5, -1), pincel=1); return c
def loro():
    c = ave('#e6303a', '#e6303a', ('#fff0d0', .0001), r=.36, alto=.14, R=.36, sube=.4, sale=.1, patas='#5a5a6a', ojo=.09, ala='#2f7fe0'); p = c.p; c.par('bola', 'cabeza', (.22, p['hy'] + .02, p['hz'] + .2), (.16, .18, .14), '#ffffff', .03); ojos(c, .2, p['hy'] + .05, p['hz'] + .28, .085, '#ffb01a', (.7, .05, 1)); c.curva('cabeza', [(0, p['hy'] + .06, p['hz'] + .34), (0, p['hy'] - .02, p['hz'] + .56), (0, p['hy'] - .22, p['hz'] + .56)], [.14, .11, .015], '#fff0d0', .02, lustre=.6); c.bola('cabeza', (0, p['hy'] - .16, p['hz'] + .38), (.08, .07, .1), N, .02)
    [c.pieza('ala_i', B.pluma(((-.05, 0), (.05, 0), (.09, .3), (0, .56), (-.09, .3)), .05), k, t=(.3, .5 + i * .08, -.16), hacia=(.25, -.7, -1), par=True, pincel=1) for i, k in enumerate(('#2f7fe0', '#ffd23a', '#38b45a'))]; [c.pieza('cuerpo', B.pluma(((-.05, 0), (.05, 0), (.08, .5), (0, .95), (-.08, .5)), .05), k, t=(x, .36, -.3), hacia=(x, -.35, -1), pincel=1) for x, k in ((-.12, '#2f7fe0'), (0, '#ffd23a'), (.12, '#e6303a'))]; [c.pieza('cabeza', B.cristal(.05, .26, 4, i), ('#ffd23a', '#e6303a', '#2f7fe0')[i], t=(0, p['hy'] + .3, p['hz'] + .04 - i * .1), hacia=(0, 1, -.6), pincel=1) for i in range(3)]; return c
def paloma():
    A = '#ffffff'; c = ave(A, '#f2f6ff', ('#ffa84a', .16), r=.36, alto=.14, R=.27, sube=.36, sale=.3, patas='#ff8a7a', ojo=.075, pliega=False); p = c.p
    for i in range(6): a = math.radians(20 + i * 24); L = .95 - i * .09; c.pieza('ala_i', pluma(L, .13), ('#ffffff', '#dfe8fa')[i % 2], t=(.22, .7, -.02 - i * .03), hacia=(math.cos(a) * .8, math.sin(a), -.35), par=True, pincel=1)
    [c.pieza('cuerpo', pluma(.56, .1, .04), '#ffffff', t=(0, .5, -.34), hacia=(x, .1, -1), pincel=1) for x in (-.5, -.2, .1, .4)]; c.curva('cabeza', [(.0, p['hy'] - .06, p['hz'] + .36), (.3, p['hy'] - .12, p['hz'] + .5)], [.018, .015], '#4a9a3a', .01); [c.bola('cabeza', (x, p['hy'] - .1 + d, p['hz'] + .45), (.07, .035, .035), '#5ab84a', .005, (0, 0, 40 * (1 if d > 0 else -1))) for x, d in ((.12, .06), (.22, -.06), (.32, .05))]; return c
def pavo():
    c = ave('#7a4430', '#a8603c', ('#ffc23a', .18), r=.42, alto=.2, R=.27, sube=.56, sale=.3, ojo=.08, ala='#5a3020'); p = c.p; c.bola('cabeza', (0, p['hy'], p['hz']), (.28, .27, .28), '#5ab4d8', .02); c.capsula('cuerpo', (0, p['hy'] - .2, p['hz'] - .02), (0, p['hy'] - .4, p['hz'] - .06), .17, .2, '#5ab4d8', .05); ojos(c, .15, p['hy'] + .04, p['hz'] + .2, .075, '#3a2010', (.6, .05, 1)); c.curva('cabeza', [(0, p['hy'] - .02, p['hz'] + .3), (.07, p['hy'] - .16, p['hz'] + .38), (.06, p['hy'] - .34, p['hz'] + .34)], [.05, .05, .06], '#e6233a', .02)
    for k, (L, col, col2) in enumerate(((1.15, '#c0522a', '#ffd06a'), (.86, '#e88a3a', '#7a3a2a'))):
        for i in range(11): a = math.radians(-100 + i * 20 + k * 0); c.pieza('cuerpo', pluma(L, .16, .06), col, t=(0, .62, -.34 + k * .07), hacia=(math.sin(a), math.cos(a), -.22), pincel=1); d = np.array((math.sin(a), math.cos(a), -.22)); d /= np.linalg.norm(d); c.pieza('cuerpo', B.esfera(.075, 10), col2, t=tuple(np.array((0, .62, -.3 + k * .07)) + d * L * .84), esc=(1, 1, .5))
    return c
def buho():
    A, P = '#8a6444', '#f0d8ae'; c = cuerpo('ala'); c.bola('cuerpo', (0, .62, 0), (.5, .6, .44), A, .1).bola('cuerpo', (0, .5, .2), (.36, .42, .3), P, .05); c.bola('cabeza', (0, 1.16, .06), (.54, .42, .44), A, .1); c.par('bola', 'cabeza', (.22, 1.18, .34), (.26, .26, .16), P, .04); ojos(c, .22, 1.19, .48, .19, '#ffb01a', (.15, .02, 1)); c.pieza('cabeza', B.torno(((.08, 0), (.05, .12), (0, .22)), 8, 50), '#ff9a2a', t=(0, 1.1, .5), giro=(140, 0, 0), lustre=.6)
    c.par('curva', 'cabeza', [(.3, 1.44, .1), (.46, 1.66, .08), (.54, 1.86, .06)], [.15, .11, .015], A, .05); c.par('bola', 'ala_i', (.5, .62, -.02), (.13, .44, .32), '#6a4a30', .03, (0, 0, 10)); [c.calca('cuerpo', (x, y, .5), (x, 0, 1), [(-.07, .03), (0, -.05), (.07, .03), (0, -.01)], A, 1) for y, xs in ((.72, (-.16, 0, .16)), (.56, (-.22, -.08, .08, .22)), (.4, (-.14, 0, .14))) for x in xs]; [c.par('capsula', 'lado_i', (.2 + a, .07, .14), (.2 + a, .05, .32), .06, .045, '#ff9a2a', .01) for a in (-.1, 0, .1)]; return c
def aguila():
    A = '#5a3a26'; c = cuerpo('ala'); c.bola('cuerpo', (0, .8, 0), (.34, .5, .32), A, .1); c.bola('cabeza', (0, 1.4, .1), (.32, .31, .32), '#ffffff', .1).bola('cuerpo', (0, 1.18, .06), (.28, .2, .27), '#ffffff', .08); ojos(c, .17, 1.44, .34, .08, '#ffb01a', (.6, 0, 1)); calca2(c, .17, 1.54, .34, (.5, .3, 1), [(-.1, -.05), (.1, .04), (.1, .08), (-.1, .01)], A); c.curva('cabeza', [(0, 1.38, .38), (0, 1.37, .56), (0, 1.22, .62)], [.13, .1, .015], '#ffc21a', .02, lustre=.7)
    for i in range(8): a = math.radians(62 - i * 15); L = 1.25 - i * .075; c.pieza('ala_i', pluma(L, .12, .06), (A, '#7a5236')[i % 2], t=(.2, 1.02 - i * .03, -.06 - i * .012), hacia=(math.cos(a), math.sin(a), -.12), par=True, pincel=1)
    c.par('capsula', 'ala_i', (.22, 1.04, 0), (.74, 1.46, -.04), .13, .08, A, .05); [c.pieza('cuerpo', pluma(.52, .12), '#ffffff', t=(0, .42, -.08), hacia=(x, -1, -.3), pincel=1) for x in (-.5, -.17, .17, .5)]; [c.par('capsula', 'lado_i', (.15, .38, .1), (.15 + a, .2, .24), .07, .035, '#ffc21a', .02) for a in (-.09, 0, .09)]; return c
def pinguino():
    A = '#26324f'; c = cuerpo('ala'); c.bola('cuerpo', (0, .7, 0), (.48, .66, .42), A, .1).bola('cuerpo', (0, .62, .16), (.37, .54, .32), '#ffffff', .03); c.bola('cabeza', (0, 1.36, .02), (.42, .38, .38), A, .1); c.par('bola', 'cabeza', (.16, 1.34, .24), (.2, .22, .18), '#ffffff', .05); ojos(c, .16, 1.42, .36, .1, '#3a2010', (.3, .05, 1)); c.pieza('cabeza', B.torno(((.1, 0), (.06, .14), (0, .28)), 10, 50), '#ff9a1a', t=(0, 1.27, .36), giro=(98, 0, 0), lustre=.6); chapas(c, .3, 1.24, .32, .06, mira=(.7, 0, 1))
    c.par('curva', 'ala_i', [(.42, .98, 0), (.66, .72, .02), (.8, .46, .06)], [.1, .12, .04], A, .05); c.par('bola', 'lado_i', (.2, .06, .22), (.17, .07, .24), '#ff9a1a', .02); c.dona('cuerpo', (0, 1.08, .02), .36, .1, '#e6344a', .02); c.caja('cuerpo', (.22, .84, .42), (.09, .24, .05), '#e6344a', .03, .03, (0, 0, 8)); [franja(c, 'cuerpo', (.2, y, .44), (.16, .025, .12), '#ffffff', (0, 0, 8)) for y in (.82, .7)]; return c


# ── Del agua ──
def pez(): return globals()['_pez']()[0]
def delfin():
    A, P = '#4aa4e6', '#eaf8ff'; c = cuerpo('ala'); c.curva('cuerpo', [(0, .7, -1.0), (0, 1.0, -.5), (0, 1.12, .05), (0, .98, .56)], [.12, .28, .38, .33], A, .1); c.curva('cuerpo', [(0, .86, -.4), (0, .92, .06), (0, .8, .56)], [.16, .3, .26], P, .04); c.capsula('cabeza', (0, .84, .84), (0, .72, 1.16), .15, .09, A, .1).capsula('cabeza', (0, .77, .84), (0, .67, 1.12), .11, .07, P, .02); ojos(c, .26, 1.0, .74, .085, '#2a4a8a', (1, .1, .6)); chapas(c, .28, .86, .74, .055, mira=(1, 0, .5))
    c.pieza('cuerpo', B.prisma(((-.26, 0), (.2, 0), (-.2, .44), (-.32, .46)), .09, .035), '#3a8ad0', t=(0, 1.4, .0), giro=(0, -90, 0), pincel=1); c.par('curva', 'ala_i', [(.3, .84, .34), (.54, .62, .22), (.62, .44, .04)], [.1, .1, .02], '#3a8ad0', .04); c.par('curva', 'cuerpo', [(0, .66, -1.04), (.26, .56, -1.24), (.46, .56, -1.42)], [.1, .1, .02], '#3a8ad0', .05); c.calca('cabeza', (0, .76, 1.2), (0, 0, 1), raya(.1, .012), '#1f4a7a', 1); return c
def tiburon():
    A, P = '#6a80a4', '#f4f8ff'; c = cuerpo('ala'); c.curva('cuerpo', [(0, .72, -1.24), (0, .76, -.6), (0, .8, .1), (0, .82, .7)], [.1, .3, .44, .32], A, .1).capsula('cabeza', (0, .84, .74), (0, .92, 1.12), .28, .1, A, .1); c.curva('cuerpo', [(0, .56, -.5), (0, .56, .1), (0, .6, .7)], [.16, .28, .2], P, .04); c.bola('cabeza', (0, .6, .92), (.26, .09, .22), '#7a1f3a', .02, modo='quita')
    [c.pieza('cabeza', B.cristal(.035, .1, 4, i), '#ffffff', t=(math.sin(a) * .22, .69, .74 + math.cos(a) * .24), hacia=(0, -1, 0)) for i, a in enumerate(np.linspace(-1.3, 1.3, 9))]; ojos(c, .27, .92, .78, .08, '#1a2a4a', (1, .1, .5)); [c.calca('cuerpo', (s * .42, .82, .34 - i * .1), (s, .1, 0), ovalo(.014, .1), '#3a4a6a', 1) for s in (1, -1) for i in range(3)]
    c.pieza('cuerpo', B.prisma(((-.3, 0), (.26, 0), (-.18, .56), (-.32, .6)), .1, .035), '#56698c', t=(0, 1.16, .0), giro=(0, -90, 0), pincel=1); c.par('curva', 'ala_i', [(.36, .66, .3), (.7, .44, .1), (.9, .34, -.14)], [.12, .11, .02], '#56698c', .04); c.pieza('cuerpo', B.prisma(((.06, -.06), (.1, .12), (-.34, .56), (-.3, .1), (-.26, -.3)), .08, .03), '#56698c', t=(0, .72, -1.22), giro=(0, -90, 0), pincel=1); return c
def ballena():
    A, P = '#3a70d0', '#eef8ff'; c = cuerpo('ala'); c.bola('cuerpo', (0, .74, .14), (.72, .64, .82), A, .1); c.bola('cuerpo', (0, .46, .26), (.62, .4, .76), P, .04); c.curva('cuerpo', [(0, .7, -.5), (0, .82, -.96), (0, 1.2, -1.2)], [.4, .2, .1], A, .2); c.par('curva', 'cuerpo', [(0, 1.18, -1.2), (.3, 1.4, -1.26), (.56, 1.44, -1.3)], [.11, .13, .02], A, .05)
    [c.calca('cuerpo', (x, .34, .9), (x * .8, -.35, 1), ovalo(.016, .24), '#a8c8ea', 1) for x in (-.4, -.24, -.08, .08, .24, .4)]; ojos(c, .5, .84, .72, .1, '#2a4a8a', (.9, .05, .8)); chapas(c, .56, .68, .66, .07, mira=(1, 0, .7)); c.par('curva', 'ala_i', [(.62, .5, .3), (.92, .34, .14), (1.06, .22, -.06)], [.13, .14, .03], A, .05)
    c.capsula('cuerpo', (0, 1.36, .14), (0, 1.62, .14), .05, .06, '#8adcff', .01); c.par('curva', 'cuerpo', [(0, 1.62, .14), (.2, 1.86, .14), (.42, 1.78, .14), (.46, 1.62, .14)], [.06, .07, .06, .05], '#8adcff', .02, lustre=.8); return c
def foca():
    A, P = '#7f90b4', '#d4def0'; c = cuerpo('ala'); c.curva('cuerpo', [(0, .2, -1.0), (0, .3, -.4), (0, .46, .14), (0, .92, .36)], [.12, .32, .38, .28], A, .12); c.bola('cuerpo', (0, .5, .36), (.26, .34, .2), P, .05); c.bola('cabeza', (0, 1.2, .42), (.36, .33, .35), A, .1); c.par('bola', 'cabeza', (.1, 1.08, .72), (.13, .1, .1), P, .03); c.bola('cabeza', (0, 1.18, .78), (.075, .055, .05), N, .01, lustre=.9); ojos(c, .18, 1.28, .68, .095, '#1a1428', (.45, .05, 1))
    [c.pieza('cabeza', B.cilindro(.011, .3, .004, 6, 0), N, t=(s * .14, 1.08 + q * .025, .8), hacia=(s, q * .25, -.05)) for s in (1, -1) for q in (-1, 0, 1)]; c.par('curva', 'ala_i', [(.3, .36, .24), (.56, .14, .3), (.7, .05, .16)], [.1, .11, .03], A, .05); c.par('curva', 'cuerpo', [(0, .2, -1.0), (.2, .22, -1.24), (.34, .34, -1.34)], [.1, .1, .02], A, .05)
    c.bola('cabeza', (0, 1.8, .62), .27, '#ff5a6a', .005, lustre=.8); franja(c, 'cabeza', (0, 1.8, .62), (.06, .4, .4), '#ffffff'); franja(c, 'cabeza', (0, 1.8, .62), (.4, .4, .06), '#ffd23a'); return c
def pulpo():
    A, D = '#b45ae0', '#ffb8f0'; c = cuerpo(); c.bola('cabeza', (0, 1.16, 0), (.56, .62, .54), A, .1); ojos(c, .22, 1.08, .48, .15, '#4a1a6a', (.3, .02, 1)); boca(c, .84, .52, .11, .08); chapas(c, .4, .92, .42, .08, '#ff8ac8')
    for i in range(8): a = math.radians(22.5 + i * 45); s, k = math.sin(a), math.cos(a); c.curva('cuerpo', [(s * .3, .68, k * .3), (s * .56, .34, k * .56), (s * .84, .12, k * .82), (s * 1.02, .22, k * .98), (s * .98, .42, k * .92)], [.19, .16, .12, .08, .04], A, .05); [c.bola('cuerpo', (s * q, h, k * q), .05, D, .01) for q, h in ((.7, .32), (.86, .24), (.96, .3))]
    [mancha(c, 'cabeza', q, .1, '#d48af0', .02) for q in ((.36, 1.52, .2), (-.2, 1.68, .22), (-.44, 1.36, .1), (.1, 1.76, -.1))]; return c
def tortuga():
    A, S = '#8ad05a', '#2f8a56'; c = cuerpo(); c.bola('cuerpo', (0, .46, -.1), (.62, .5, .68), S, .02); c.bola('cuerpo', (0, .0, -.1), (.9, .28, .9), S, .02, modo='quita'); c.bola('cuerpo', (0, .3, -.1), (.7, .1, .76), '#f0d48a', .03)
    for x, z in ((0, -.1), (.34, .1), (-.34, .1), (.34, -.34), (-.34, -.34), (0, .32), (0, -.52)): c.calca('cuerpo', (x, .9, z), (x * 1.5, 1, (z + .1) * 1.3), [(math.cos(q) * .17, math.sin(q) * .17) for q in np.linspace(0, 6.283, 7)[:-1]], '#5ac078', 1)
    c.capsula('cabeza', (0, .36, .5), (0, .62, .78), .17, .17, A, .06).bola('cabeza', (0, .78, .92), (.31, .29, .31), A, .08); ojos(c, .17, .86, 1.12, .09, '#3a2010', (.5, .05, 1)); boca(c, .66, 1.18, .1, .07); chapas(c, .25, .7, 1.08, .055); [c.par('capsula', 'lado_i', (.44, .26, z), (.58, .08, z + .06 * (1 if z > 0 else -1)), .15, .14, A, .05) for z in (.36, -.52)]; c.capsula('cuerpo', (0, .2, -.76), (0, .16, -.98), .08, .02, A, .04); return c
def rana(A='#5ac83a', P='#f0ffc0', sapo_=False):
    c = cuerpo(); w = 1.16 if sapo_ else 1; c.bola('cuerpo', (0, .42, 0), (.46 * w, .4, .42), A, .1).bola('cuerpo', (0, .36, .2), (.34 * w, .32, .28), P, .05); c.bola('cabeza', (0, .84, .12), (.54 * w, .34, .42), A, .1); c.bola('cabeza', (0, .72, .26), (.44 * w, .18, .32), P, .06); c.par('bola', 'cabeza', (.28 * w, 1.14, .2), .2, A, .05); ojos(c, .28 * w, 1.17, .36, .115, '#ffb01a' if sapo_ else '#2a2a3a', (.25, .1, 1))
    c.calca('cabeza', (0, .8, .54), (0, 0, 1), [(-.34 * w, .05), (-.2, -.05), (0, -.085), (.2, -.05), (.34 * w, .05), (.2, -.015), (0, -.045), (-.2, -.015)], '#1f5a1a' if not sapo_ else '#4a3a1a', 2); calca2(c, .05, .94, .54, (.1, .3, 1), ovalo(.018, .022), N); chapas(c, .4 * w, .78, .42, .07)
    c.par('bola', 'lado_i', (.44 * w, .3, -.12), (.2, .28, .32), A, .06).par('bola', 'lado_i', (.5 * w, .07, .16), (.2, .06, .26), A, .04); c.par('capsula', 'lado_i', (.28 * w, .42, .28), (.26 * w, .1, .46), .1, .08, A, .05); [c.par('bola', 'lado_i', (.26 * w + a, .05, .56), .055, A if sapo_ else '#ffb01a', .02) for a in (-.1, 0, .1)]; [c.par('bola', 'lado_i', (.5 * w + a, .05, .4), .06, A if sapo_ else '#ffb01a', .02) for a in (-.12, 0, .12)]; return c
def sapo():
    c = rana('#8f7a3a', '#f0e4b0', True); [c.bola('cuerpo' if y < .7 else 'cabeza', (x, y, z), r, '#b8a050', .02) for x, y, z, r in ((.5, .96, .1, .06), (-.46, 1.0, .06, .07), (.12, 1.16, .1, .05), (-.08, 1.18, .0, .06), (.5, .6, -.1, .08), (-.52, .56, -.06, .08), (.3, .74, -.3, .07), (-.24, .78, -.3, .08), (.58, .4, .02, .06), (-.6, .4, .06, .06), (.56, .82, .22, .05), (-.56, .8, .24, .05))]; return c


# ── Reptiles, insectos y otros ──
def iguana():
    A, P = '#5ab84a', '#d8f0a0'; c = cuerpo(); c.curva('cuerpo', [(0, .34, -.5), (0, .4, 0), (0, .44, .42)], [.24, .3, .22], A, .08); c.bola('cuerpo', (0, .28, .02), (.22, .18, .5), P, .05); c.curva('cuerpo', [(0, .34, -.6), (.1, .26, -1.0), (.34, .2, -1.34), (.62, .24, -1.42), (.74, .44, -1.3)], [.2, .14, .1, .07, .02], A, .06); [c.bola('cuerpo', q, .16, '#2f7a3a', .01, modo='pinta') for q in ((.12, .24, -1.04), (.42, .2, -1.38))]
    c.bola('cabeza', (0, .68, .72), (.27, .24, .28), A, .1).capsula('cabeza', (0, .62, .9), (0, .58, 1.1), .19, .15, A, .08); ojos(c, .2, .76, .84, .1, '#ff8a1a', (.9, .1, .6)); calca2(c, .07, .66, 1.24, (.3, .3, 1), ovalo(.02, .025), N); c.calca('cabeza', (0, .53, 1.2), (0, -.1, 1), raya(.13, .02), '#1f4a1a', 1); c.pieza('cabeza', B.prisma(((-.1, 0), (.14, 0), (.04, -.24), (-.04, -.22)), .07, .03), '#ffb04a', t=(0, .5, .84), giro=(0, -90, 0), pincel=1)
    for i in range(12): t = i / 11; z = .7 - t * 1.6; y = .9 - t * .5 if i < 3 else .74 - (t - .2) * .36; c.pieza('cabeza' if i < 2 else 'cuerpo', B.cristal(.05, .26 - t * .12, 4, i), '#ffa02a', t=(0, y - .04, z), hacia=(0, 1, -.4), pincel=1)
    for z in (.3, -.38): c.par('capsula', 'lado_i', (.2, .32, z), (.44, .3, z + .08), .1, .08, A, .05).par('capsula', 'lado_i', (.44, .3, z + .08), (.46, .06, z + .14), .08, .06, A, .03); [c.par('capsula', 'lado_i', (.46, .04, z + .14), (.46 + a, .03, z + .32), .04, .02, A, .01) for a in (-.1, 0, .1)]
    return c
def serpiente():
    A, P = '#5ac84a', '#ffe04a'; c = cuerpo(); pts = [(math.cos(a) * (.62 - a * .012), .16 + a * .034, math.sin(a) * (.62 - a * .012)) for a in np.linspace(0, 11.4, 30)]; c.curva('cuerpo', [(1.02, .1, -.3)] + pts, [.03] + [min(.17, .08 + i * .02) for i in range(30)], A, .02); q = pts[-1]
    c.curva('cabeza', [q, (.1, .86, -.1), (0, 1.26, .1), (0, 1.5, .24)], [.17, .17, .16, .18], A, .05); c.bola('cabeza', (0, 1.6, .36), (.3, .23, .34), A, .08); ojos(c, .18, 1.7, .56, .1, '#ff8a1a', (.6, .1, 1)); c.calca('cabeza', (0, 1.5, .7), (0, -.1, 1), sonrisa(.13, .05), '#8a2338', 1); c.capsula('cabeza', (0, 1.49, .66), (0, 1.44, .9), .022, .02, '#ff3a5a', .003); c.par('capsula', 'cabeza', (0, 1.44, .9), (.07, 1.42, 1.02), .018, .012, '#ff3a5a', .003)
    [c.bola('cuerpo', (p[0] * 1.03, p[1] + .1, p[2] * 1.03), .1, P, .01, modo='pinta') for p in pts[1::2]]; [c.bola('cabeza', (0, y, z), .1, P, .01, modo='pinta') for y, z in ((.9, -.24), (1.2, -.06), (1.48, .06))]; return c
def abeja():
    A = '#ffc92a'; c = cuerpo('ala'); c.bola('cuerpo', (0, .8, -.12), (.42, .4, .54), A, .05); [franja(c, 'cuerpo', (0, .8, z), (.6, .6, .075), N) for z in (-.46, -.16)]; c.pieza('cuerpo', B.cristal(.07, .24, 6, 1), N, t=(0, .78, -.62), hacia=(0, -.1, -1)); c.bola('cabeza', (0, .94, .5), (.38, .35, .32), A, .04); ojos(c, .18, .98, .76, .12, '#3a2010', (.35, .05, 1)); boca(c, .78, .78, .09, .07); chapas(c, .29, .84, .7, .06)
    c.par('curva', 'cabeza', [(.12, 1.24, .54), (.2, 1.48, .62), (.32, 1.56, .72)], [.03, .028, .025], N, .01); c.par('bola', 'cabeza', (.33, 1.57, .74), .065, N, .01); [c.par('bola', 'ala_i', q, r, '#d8f2ff', .02, g, lustre=.9) for q, r, g in (((.42, 1.34, -.12), (.3, .42, .05), (20, 20, -34)), ((.4, 1.12, -.4), (.2, .3, .045), (30, 20, -50)))]; [c.par('capsula', 'lado_i', (.22, .5, z), (.28, .32, z + .06), .035, .03, N, .01) for z in (.16, -.08, -.32)]; return c
def arana():
    A = '#6a4a9e'; c = cuerpo(); c.bola('cuerpo', (0, .72, -.34), (.5, .46, .5), A, .05); c.bola('cabeza', (0, .62, .26), (.38, .34, .34), A, .05); ojos(c, .15, .68, .54, .13, '#4a1a6a', (.25, .05, 1)); boca(c, .44, .56, .09, .06); c.calca('cuerpo', (0, 1.0, -.4), (0, 1, -.2), estrella(.16), '#ffb8f0', 1)
    for i, z in enumerate((.42, .16, -.1, -.34)): d = (.34, .12, -.14, -.42)[i]; c.par('curva', 'lado_i', [(.24, .6, z), (.62, .98, z + d * .6), (.96, .5, z + d * 1.3), (1.08, .03, z + d * 1.6)], [.075, .07, .055, .025], '#4f3580', .02); c.par('bola', 'lado_i', (.62, .98, z + d * .6), .085, '#ff8ac8', .01)
    return c
def gusano():
    A, D = '#9ade4a', '#6abf3a'; c = cuerpo(); P = [(0, .2, -1.1), (0, .28, -.8), (0, .5, -.48), (0, .56, -.12), (0, .32, .2), (0, .3, .5)]; [c.bola('cuerpo', q, (.17, .24, .26, .27, .28, .28)[i], (A, D)[i % 2], .02) for i, q in enumerate(P)]; c.bola('cabeza', (0, .72, .74), (.38, .36, .35), A, .04); ojos(c, .17, .78, 1.02, .12, '#3a2010', (.35, .05, 1)); boca(c, .56, 1.06, .1, .08); chapas(c, .29, .64, .98, .06); return c
def oruga(): 
    c = gusano(); [c.par('bola', 'lado_i', (.15, .06 if i != 2 and i != 3 else .26, z), (.07, .08, .08), '#ff8a3a', .01) for i, z in enumerate((-1.1, -.8, -.48, -.12, .2, .5))]; c.par('curva', 'cabeza', [(.12, 1.02, .74), (.2, 1.26, .78), (.3, 1.34, .84)], [.03, .028, .025], N, .01); c.par('bola', 'cabeza', (.31, 1.36, .86), .075, '#ff5a8a', .01); [c.par('bola', 'cuerpo', (.24, y, z), .07, '#ffe04a', .01) for y, z in ((.36, -.8), (.6, -.48), (.66, -.12), (.4, .2))]; return c
def ciempies():
    A, D = '#ff7a3a', '#ffb04a'; c = cuerpo(); P = [(math.sin(i * .8) * .3, .3, -1.3 + i * .24) for i in range(8)]; [c.bola('cuerpo', q, .25, (A, D)[i % 2], .02) for i, q in enumerate(P)]
    for x, y, z in P: [c.capsula('lado' + l, (x + s * .18, .24, z), (x + s * .42, .03, z + .04), .045, .035, N, .01) for s, l in ((1, '_i'), (-1, '_d'))]; [c.bola('lado' + l, (x + s * .44, .05, z + .07), (.07, .05, .09), '#4a8ae0', .01) for s, l in ((1, '_i'), (-1, '_d'))]
    x = P[-1][0]; c.bola('cabeza', (x, .62, .56), (.35, .33, .32), A, .04)
    for s in (1, -1): r = .115; [c.calca('ojos', (x + s * .15, .68, .82), (s * .35, .05, 1), ovalo(r * a, r * b), k, n) for n, (a, b, k) in enumerate(((1.22, 1.28, N), (1, 1.08, '#fffdf0'), (.6, .72, '#4a2a10')), 1)]; c.calca('ojos', (x + s * .15 - .03, .73, .82), (s * .35, .05, 1), ovalo(.03, .03), ('#ffffff', 1), 4); c.curva('cabeza', [(x + s * .1, .9, .56), (x + s * .24, 1.16, .64)], [.03, .025], N, .01); c.bola('cabeza', (x + s * .25, 1.19, .65), .06, '#ffe04a', .01)
    c.calca('cabeza', (x, .5, .86), (0, -.2, 1), sonrisa(.1, .08), '#8a2338', 1); return c
def insecto():
    A = '#e6303a'; c = cuerpo(); c.bola('cuerpo', (0, .5, -.12), (.6, .48, .64), A, .03); c.bola('cuerpo', (0, .1, -.12), (.9, .26, .9), A, .02, modo='quita'); c.bola('cuerpo', (0, .3, -.1), (.5, .12, .54), N, .02); c.bola('cabeza', (0, .56, .54), (.38, .34, .28), N, .03); franja(c, 'cuerpo', (0, .8, -.2), (.022, .4, .7), N); [mancha(c, 'cuerpo', (s * x, y, z), r, N, .01) for s in (1, -1) for x, y, z, r in ((.26, .9, .14, .12), (.44, .7, -.2, .13), (.24, .84, -.46, .12))]
    ojos(c, .18, .62, .76, .13, '#3a2010', (.4, .05, 1)); c.calca('cabeza', (0, .42, .8), (0, -.1, 1), sonrisa(.1, .07), '#ff6a7a', 1); c.par('curva', 'cabeza', [(.12, .84, .56), (.22, 1.08, .66), (.34, 1.14, .76)], [.03, .028, .025], N, .01); c.par('bola', 'cabeza', (.35, 1.15, .78), .06, N, .01); [c.par('curva', 'lado_i', [(.4, .3, z), (.68, .28, z * 1.2), (.78, .04, z * 1.35)], [.055, .05, .035], N, .01) for z in (.3, -.1, -.5)]; return c
def mariposa():
    c = cuerpo('ala'); c.curva('cuerpo', [(0, .34, 0), (0, .7, .02), (0, 1.0, .04)], [.08, .13, .12], '#5a3a7a', .04); c.bola('cabeza', (0, 1.24, .08), (.25, .24, .23), '#7a52a0', .04); ojos(c, .11, 1.27, .28, .08, '#3a1a5a', (.3, .05, 1)); boca(c, 1.13, .3, .06, .05); c.par('curva', 'cabeza', [(.08, 1.44, .08), (.18, 1.68, .1), (.32, 1.76, .12)], [.025, .022, .02], N, .01); c.par('bola', 'cabeza', (.33, 1.77, .12), .05, '#ffd23a', .01)
    arr = ((0, 0), (.3, .56), (.72, .8), (1.02, .66), (1.02, .3), (.74, .02), (.3, -.08)); aba = ((0, 0), (.4, -.02), (.72, -.2), (.7, -.52), (.42, -.74), (.18, -.5))
    for f, y, A, D, P2 in ((arr, .84, '#ff6ab8', '#ffd23a', ((.66, .44, .15), (.88, .5, .07))), (aba, .74, '#8a6af0', '#6ae0ff', ((.46, -.36, .13),))):
        c.pieza('ala_i', B.prisma(redondea(f), .06, .025), A, t=(.06, y, 0), giro=(0, 10, 0), par=True, pincel=1, lustre=.4)
        for x, q, r in P2: c.pieza('ala_i', B.esfera(r, 14), D, t=(.06 + x * .985, y + q, -x * .17 + .03), esc=(1, 1, .3), par=True)
    return c
def murcielago():
    A, M = '#5a4a8a', '#8a6ac0'; c = cuerpo('ala'); c.bola('cuerpo', (0, .66, 0), (.32, .38, .28), A, .08).bola('cuerpo', (0, .62, .14), (.22, .26, .18), '#b8a4e0', .04); c.bola('cabeza', (0, 1.16, .06), (.42, .38, .36), A, .08); c.p = dict(hy=1.16, hz=.06, R=.42); puntas(c, A, '#ffb0d0', .58, 1.0, .4, 18, .6); ojos(c, .18, 1.2, .38, .12, '#ffb01a', (.35, .05, 1)); boca(c, 1.02, .42, .11, .07); [c.pieza('cabeza', B.cristal(.028, .09, 4, 1), '#ffffff', t=(x, 1.0, .43), hacia=(0, -1, 0)) for x in (-.06, .06)]; c.bola('cabeza', (0, 1.1, .43), (.05, .035, .03), '#ff8ab0', .01)
    ala = ((0, .1), (.44, .56), (.96, .7), (1.26, .3), (1.16, -.24), (.96, -.02), (.74, -.3), (.54, -.06), (.3, -.34), (.06, -.2)); c.pieza('ala_i', B.prisma(ala, .05, .02), M, t=(.2, .78, -.04), giro=(0, 8, 0), par=True, pincel=1); [c.par('capsula', 'ala_i', (.2 + a[0], .78 + a[1], -.02), (.2 + b[0], .78 + b[1], -.06), .045, .025, A, .01) for a, b in (((0, .1), (.44, .56)), ((.44, .56), (.96, .7)), ((.44, .56), (.96, 0)), ((.44, .56), (.54, -.04)))]; c.par('capsula', 'lado_i', (.13, .32, .04), (.13, .18, .1), .05, .04, A, .02); return c
def caracol():
    A, S = '#f4c98a', '#e0703a'; c = cuerpo(); c.curva('cuerpo', [(0, .08, -.9), (0, .16, -.3), (0, .18, .3), (0, .34, .62), (0, .72, .74)], [.06, .19, .22, .22, .2], A, .06); c.bola('cabeza', (0, .84, .8), (.27, .25, .25), A, .06); boca(c, .74, 1.0, .09, .07); chapas(c, .2, .8, .96, .05); c.par('capsula', 'cabeza', (.11, 1.0, .82), (.2, 1.34, .88), .05, .045, A, .03); c.par('bola', 'cabeza', (.21, 1.42, .89), .12, '#fffdf0', .01); [c.calca('ojos', (s * .21, 1.42, .98), (s * .1, 0, 1), ovalo(.07, .08), '#3a2010', 1) for s in (1, -1)]
    for i, a in enumerate(np.linspace(0, 12.6, 34)): r = .5 * (1 - i / 38); c.bola('cuerpo', (0, .74 + math.sin(-a + 3.6) * r, -.16 + math.cos(-a + 3.6) * r), (.2 + i * .0075, .25 - i * .0045, .25 - i * .0045), (S, '#ffb46a')[(i // 3) % 2], .015)
    return c


from fauna import pez as _pez
ZOO = {'oveja': oveja, 'erizo': erizo, 'oso': oso, 'gato': gato, 'puma': puma, 'tigre': tigre, 'leon': leon, 'perro': perro, 'lobo': lobo, 'zorro': zorro, 'conejo': conejo, 'raton': raton, 'mono': mono, 'chango': chango, 'koala': koala, 'vaca': vaca, 'toro': toro, 'cerdo': cerdo, 'caballo': caballo, 'burro': burro, 'cebra': cebra, 'unicornio': unicornio, 'jirafa': jirafa, 'camello': camello, 'cabra': cabra, 'llama': llama, 'venado': venado, 'rinoceronte': rinoceronte, 'elefante': elefante, 'rana': rana, 'sapo': sapo, 'pato': pato, 'pollo': pollo, 'gallo': gallo, 'loro': loro, 'paloma': paloma, 'pavo': pavo, 'buho': buho, 'aguila': aguila, 'pinguino': pinguino, 'foca': foca, 'delfin': delfin, 'ballena': ballena, 'tiburon': tiburon, 'pulpo': pulpo, 'caracol': caracol, 'tortuga': tortuga, 'iguana': iguana, 'serpiente': serpiente, 'abeja': abeja, 'arana': arana, 'gusano': gusano, 'oruga': oruga, 'ciempies': ciempies, 'insecto': insecto, 'mariposa': mariposa, 'murcielago': murcielago, 'pez': lambda: _pez()[0]}
if __name__ == '__main__':
    os.makedirs('zoo', exist_ok=True); mal = 0
    for n in sys.argv[1:] or [*ZOO, 'oso_duerme', 'gato_duerme', 'tigre_duerme']:
        try: dormido = n.endswith('_duerme'); c = ZOO[n.replace('_duerme', '')](); c.guarda(f'zoo/{n}.mag', 30000, 150, nombre=n); print(n, flush=True)
        except Exception as e: mal += 1; print('FALLÓ', n, repr(e), flush=True)
    sys.exit(mal > 0)
