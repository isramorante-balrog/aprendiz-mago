"""Piezas del Garaje: máquinas, autos, naves y dinosaurios de colección."""
import sys
from cosas import *

K, G, W, V, O, ACERO = '#2a2744', '#6a7496', '#f6f8ff', '#8ae0ff', ORO, '#b8c4dc'
LADO = (0, -90, 0)


def perfil(c, h, pts, ancho, color, x=0, y=0, b=.05, **k):
    """Silueta vista de lado: cada punto es (adelante, arriba)."""
    c.mas(h, B.prisma(tuple(pts), ancho, b), color, (x, y, 0), LADO, **k); return c


def llanta(c, h, x, z, r, w, rin=O, rayos=5, taco=0):
    if h == 'ruedas':  # cada eje es su propio hueso: si no, al girar unas llantas darían la vuelta a las otras
        n = 1 + sum(k.startswith('ruedas') and k != 'ruedas' for k in c.nom); hueso = (f'ruedas{n}', 'raiz', np.array((0, r, z), float))
        if 'ruedas' in c.nom: c.huesos[c.nom.index('ruedas')] = hueso
        else: c.huesos.append(hueso)
        c.nom = [k[0] for k in c.huesos]; h = hueso[0]
    for s in (1, -1):
        c.mas(h, B.torno(((r * .5, -w / 2), (r * .9, -w / 2), (r, -w * .3), (r, w * .3), (r * .9, w / 2), (r * .5, w / 2)), 26), K, (s * x, r, z), (0, 0, 90), lustre=.25, pincel=.8)
        c.mas(h, B.cilindro(r * .64, w * 1.03), rin, (s * x, r, z), (0, 0, 90), lustre=1)
        for i in range(rayos): c.mas(h, B.caja(w * 1.08, r * .5, r * .2, .02), ACERO, (s * x, r + C(i * 360 / rayos) * r * .3, z + S(i * 360 / rayos) * r * .3), (i * 360 / rayos, 0, 0))
        c.mas(h, B.cilindro(r * .18, w * 1.14), W, (s * x, r, z), (0, 0, 90))
        for i in range(taco): c.mas(h, B.caja(w * 1.02, r * .13, r * .2, .02), '#3d3a60', (s * x, r + C(i * 360 / taco) * r, z + S(i * 360 / taco) * r), (i * 360 / taco, 0, 0))
    return c


def foco(c, h, x, y, z, r=.13, color='#fff6b8'):
    for s in ((1, -1) if x else (1,)): c.mas(h, B.cilindro(r * 1.25, .08), G, (s * x, y, z - .02), (90, 0, 0)); c.mas(h, B.esfera(r, 14), (color, 1), (s * x, y, z + .03), esc=(1, 1, .5))
    return c


def minero():
    c = Cosa(chasis=(0, .8, 0), ruedas=(0, .7, 0), caja_=(0, 1.5, -1.2), cabina=(0, 1.6, 1)); A, A2 = '#ffb51f', '#e8791a'
    c.mas('chasis', B.caja(1.2, .4, 3.2, .1), G, (0, .85, 0)); c.mas('chasis', B.caja(2.1, .9, .9, .12), A, (0, 1.2, 1.35)); c.mas('chasis', B.caja(2.3, .22, .4, .06), K, (0, .66, 1.75))
    for i in range(6): c.mas('chasis', B.caja(1.2, .06, .06, .02), K, (0, 1.0 + i * .1, 1.83))
    foco(c, 'chasis', .82, 1.2, 1.82, .14); llanta(c, 'ruedas', 1.05, 1.1, .7, .55, O, 6, 14); llanta(c, 'ruedas', 1.05, -1.1, .7, .7, O, 6, 14)
    perfil(c, 'caja_', ((-1.9, 1.5), (-1.7, 1.2), (.4, 1.25), (.75, 2.2), (1.75, 2.3), (1.7, 2.45), (.6, 2.42), (-1.95, 2.0)), 2.3, A, b=.06, pincel=.7)
    for z in (-1.4, -.85, -.3): c.mas('caja_', B.caja(2.42, 1.0, .12, .03), A2, (0, 1.75, z), (12, 0, 0))
    for i in range(13): c.mas('caja_', B.cristal(.3, .42, 6, i), ('#8a7a6a', '#a89484', '#6e6258')[i % 3], ((i * .37 % 1.7) - .85, 2.2 + (i % 3) * .1, -1.4 + (i * .53 % 1.7)), (i * 33 % 60 - 30, i * 50, 0))
    c.mas('caja_', B.cristal(.2, .4, 6, 3), ('#5ad0ff', .6), (.4, 2.45, -.3), (0, 0, -20), lustre=1); c.mas('caja_', B.cristal(.16, .34, 6, 5), ('#ff6ad0', .6), (-.35, 2.5, -.9), (0, 0, 16), lustre=1)
    c.mas('cabina', B.caja(.9, .75, .8, .1, arriba=.9), A, (-.55, 1.95, 1.2)); c.mas('cabina', B.caja(.72, .42, .1, .06), V, (-.55, 2.02, 1.6), (-6, 0, 0), lustre=1); c.mas('cabina', B.caja(.1, .42, .56, .06), V, (-1.0, 2.02, 1.2), (0, 0, -5), lustre=1)
    for i in range(4): c.mas('chasis', B.caja(.5, .05, .12, .02), W, (.7, .8 + i * .2, 1.92 - i * .02))
    for s in (1, .35): c.mas('cabina', B.cilindro(.035, .4, lados=8), W, (s, 1.85, 1.7))
    c.mas('cabina', B.cilindro(.035, .7, lados=8), W, (.68, 2.04, 1.7), (0, 0, 90)); return c, dict(nombre='camión minero')


def torre():
    c = Cosa(base=(0, 0, 0), mastil=(0, .4, 0), pluma=(0, 3.1, 0), cable=('pluma', (0, 3.2, 1.7))); A, R = '#ffb51f', '#e8354a'
    c.mas('base', B.caja(1.7, .3, 1.7, .08), G, (0, .16, 0), pincel=.8)
    for x in (.62, -.62):
        for z in (.62, -.62): c.mas('base', B.caja(.4, .2, .4, .05), K, (x, .38, z))
    for x in (.24, -.24):
        for z in (.24, -.24): c.mas('mastil', B.caja(.1, 2.8, .1, .02), A, (x, 1.7, z))
    for i in range(6):
        y = .55 + i * .46
        for q, g in (((0, y, .24), 0), ((0, y, -.24), 0), ((.24, y, 0), 90), ((-.24, y, 0), 90)): c.mas('mastil', B.caja(.52, .07, .07, .02), A, q, (0, g, 0)); c.mas('mastil', B.caja(.64, .06, .06, .02), '#e8921a', (q[0], q[1] + .23, q[2]), (0, g, 44 if i % 2 else -44))
    c.mas('pluma', B.cilindro(.42, .16), G, (0, 3.14, 0)); c.mas('pluma', B.caja(.56, .6, .56, .08, arriba=.9), R, (.0, 3.5, .16)); c.mas('pluma', B.caja(.44, .32, .08, .05), V, (0, 3.54, .46), lustre=1); c.mas('pluma', B.caja(.6, .3, .3, .05), V, (0, 3.54, .2), lustre=1)
    for x in (.16, -.16): c.mas('pluma', B.caja(.07, .07, 3.6, .02), A, (x, 3.24, .75))
    c.mas('pluma', B.caja(.07, .07, 3.2, .02), A, (0, 3.62, .9), (4, 0, 0))
    for i in range(8): c.mas('pluma', B.caja(.05, .46, .05, .01), '#e8921a', ((-1) ** i * .09, 3.42, .6 + i * .25), (40 if i % 2 else -40, 0, 0))
    c.mas('pluma', B.cono(.12, .7, 6), R, (0, 3.8, 0)); c.mas('pluma', B.caja(.7, .5, .5, .06), G, (0, 3.1, -.9)); c.mas('pluma', B.esfera(.09, 12), ('#ff4a4a', 1), (0, 4.5, 0))
    for z in (1.2, -.45): c.mas('pluma', B.cilindro(.02, abs(z) * 1.35, lados=6), K, (0, 3.95, z / 1.7), hacia=(0, -.55, z))
    c.mas('cable', B.cilindro(.025, 1.1, lados=6), K, (0, 2.7, 1.9)); c.mas('cable', B.caja(.24, .2, .2, .05), R, (0, 2.1, 1.9)); c.mas('cable', B.dona(.12, .04, 18, 8, 270), ACERO, (0, 1.88, 1.9), (90, 0, 0), lustre=1)
    c.mas('cable', B.caja(.6, .4, .5, .04), '#c98a4a', (0, 1.5, 1.9), pincel=1); c.mas('cable', B.caja(.64, .09, .54, .02), '#8a5a2e', (0, 1.5, 1.9)); return c, dict(nombre='grúa torre')


def tractocamion():
    c = Cosa(chasis=(0, .5, 0), ruedas=(0, .4, 0), cabina=(0, 1.2, 1.4), remolque=(0, 1.4, -1.1)); A, B2 = '#3f7af0', '#ff5a6a'
    c.mas('chasis', B.caja(.7, .2, 5.0, .05), K, (0, .56, -.4)); llanta(c, 'ruedas', .72, 2.1, .4, .3, ACERO, 6); [llanta(c, 'ruedas', .72, z, .4, .42, ACERO, 6) for z in (.72, -1.7, -2.6)]
    c.mas('cabina', B.caja(1.3, .72, 1.1, .16, arriba=.86), A, (0, 1.05, 2.1), lustre=1); c.mas('cabina', B.caja(1.5, 1.5, 1.05, .14, arriba=.92), A, (0, 1.5, 1.15), lustre=1); c.mas('cabina', B.caja(1.2, .5, .1, .08), V, (0, 1.82, 1.66), (-6, 0, 0), lustre=1)
    for s in (1, -1): c.mas('cabina', B.caja(.1, .46, .56, .08), V, (s * .73, 1.82, 1.2), (0, 0, s * 3), lustre=1); c.mas('cabina', B.torno(((.09, 0), (.1, 1.9), (.13, 1.95), (.08, 2.1)), 16), ACERO, (s * .72, .75, .5), lustre=1); c.mas('cabina', B.caja(.34, .16, .9, .07), B2, (s * .72, .82, 2.1), lustre=1); c.mas('cabina', B.caja(.08, .3, .2, .04), K, (s * .88, 1.9, 1.75))
    c.mas('cabina', B.caja(.8, .56, .1, .05), ACERO, (0, 1.06, 2.66), lustre=1); c.mas('cabina', B.caja(1.56, .2, .24, .07), ACERO, (0, .56, 2.66), lustre=1); [c.mas('cabina', B.caja(.72, .04, .06, .01), K, (0, .9 + i * .08, 2.72)) for i in range(5)]; foco(c, 'cabina', .56, 1.0, 2.62, .11)
    c.mas('cabina', B.caja(1.3, .3, .5, .1), B2, (0, 2.32, 1.2), (-10, 0, 0), lustre=1); [c.mas('cabina', B.esfera(.05, 10), ('#ffb02e', 1), (x, 2.5, 1.42)) for x in (-.4, -.13, .13, .4)]
    c.mas('remolque', B.caja(1.6, 1.8, 3.4, .1), W, (0, 1.7, -1.35), pincel=.5); c.mas('remolque', B.caja(1.66, .24, 3.46, .05), B2, (0, .98, -1.35)); c.mas('remolque', B.caja(1.66, .1, 3.46, .03), A, (0, 1.18, -1.35))
    for s in (1, -1): c.mas('remolque', B.prisma(tuple(estrella(.5, .5)), .08, .02), O, (s * .82, 1.85, -1.35), (0, s * 90, 0), lustre=1)
    return c, dict(nombre='tractocamión')


def _auto(color, techo, casco, vent, ancho, alto=0, rin=O, r=.38, ejes=(1.05, -1.0), w=.34, taco=0, x=.72):
    c = Cosa(chasis=(0, .3, 0), ruedas=(0, .4, 0), cabina=(0, .8, 0), detalles=(0, .5, 0))
    perfil(c, 'chasis', casco, ancho, color, y=alto, b=.12, lustre=1); perfil(c, 'chasis', ((-1.7, .14), (1.75, .14), (1.75, .26), (-1.7, .26)), ancho * 1.01, K, y=alto, b=.04)
    c.mas('cabina', B.prisma(tuple(techo), ancho * .78, .1), color, (0, alto, 0), LADO, lustre=1); perfil(c, 'cabina', vent, ancho * .8, V, y=alto, b=.03, lustre=1)
    for z in ejes:
        for s in (1, -1): c.mas('chasis', B.cilindro(r * 1.18, .1, lados=26), K, (s * (ancho / 2 - .03), r, z), (0, 0, 90))
    llanta(c, 'ruedas', x, ejes[0], r, w, rin, 5, taco); llanta(c, 'ruedas', x, ejes[1], r, w * 1.08, rin, 5, taco); return c


def super_():
    A = '#ffcf1a'; c = _auto(A, ((-.95, .7), (.7, .62), (.1, 1.08), (-.5, 1.1)), ((-1.75, .24), (1.9, .24), (1.95, .34), (1.1, .62), (.6, .7), (-1.6, .84), (-1.8, .7)), ((-.72, .76), (.56, .68), (.08, 1.0), (-.44, 1.02)), 1.62, rin=K)
    for s in (1, -1): c.mas('detalles', B.prisma(((-.5, 0), (.1, .05), (.02, .26), (-.5, .3)), .1, .02), K, (s * .8, .4, -.35), LADO); c.mas('detalles', B.prisma(((-.22, 0), (.24, -.03), (.12, .09)), .06, .01), ('#eafcff', 1), (s * .56, .5, 1.62), (-20, s * 16, s * 6)); c.mas('detalles', B.caja(.5, .06, .05, .02), ('#ff3a4a', 1), (s * .5, .68, -1.78)); c.mas('detalles', B.cilindro(.1, .16), ACERO, (s * .26, .42, -1.8), (90, 0, 0), lustre=1); c.mas('detalles', B.caja(.09, .3, .2, .02), K, (s * .62, .98, -1.5), (14, 0, 0)); c.mas('detalles', B.caja(.06, .1, .2, .03), A, (s * .74, .86, .5))
    c.mas('detalles', B.prisma(((-.26, 0), (.26, .04), (.22, .1), (-.28, .1)), 1.7, .02), A, (0, 1.12, -1.56), LADO, lustre=1); c.mas('detalles', B.caja(1.1, .12, .1, .03), K, (0, .32, 1.92)); [c.mas('detalles', B.caja(.9, .03, .1, .01), K, (0, .98 - i * .06, -.8 - i * .2), (12, 0, 0)) for i in range(4)]
    return c, dict(nombre='superdeportivo')


def muscle():
    A = '#e8354a'; c = _auto(A, ((-1.1, .82), (.62, .82), (.2, 1.3), (-.6, 1.32)), ((-1.85, .3), (1.85, .3), (1.92, .5), (1.86, .78), (.7, .88), (-1.8, .92), (-1.92, .7)), ((-.86, .9), (.5, .88), (.16, 1.22), (-.54, 1.24)), 1.66, rin=ACERO, r=.42)
    for x in (-.2, .2): perfil(c, 'detalles', ((.66, .9), (1.88, .78), (1.88, .74), (.66, .86)), .2, W, x=x, y=.03, b=.01); perfil(c, 'detalles', ((-.6, 1.33), (.2, 1.31), (.2, 1.28), (-.6, 1.3)), .2, W, x=x, y=.03, b=.01); perfil(c, 'detalles', ((-1.8, .93), (-1.1, .9), (-1.1, .86), (-1.8, .9)), .2, W, x=x, y=.03, b=.01)
    c.mas('detalles', B.caja(.56, .26, .6, .06), K, (0, .98, 1.12)); c.mas('detalles', B.caja(.62, .14, .5, .05), ACERO, (0, 1.12, 1.12), lustre=1); [c.mas('detalles', B.cilindro(.07, .16), O, (x, 1.24, z), lustre=1) for x in (-.16, .16) for z in (.98, 1.24)]
    c.mas('detalles', B.caja(1.3, .24, .1, .04), K, (0, .62, 1.9)); foco(c, 'detalles', .54, .62, 1.94, .11); c.mas('detalles', B.caja(1.7, .12, .16, .05), ACERO, (0, .38, 1.92), lustre=1); c.mas('detalles', B.caja(1.7, .12, .16, .05), ACERO, (0, .4, -1.92), lustre=1)
    for s in (1, -1): c.mas('detalles', B.caja(.44, .14, .08, .03), ('#ff5a3a', 1), (s * .5, .7, -1.92)); [c.mas('detalles', B.cilindro(.06, .5), ACERO, (s * .86, .3, -.1 + q * .16), (90, 0, 0), lustre=1) for q in (0, .6)]
    return c, dict(nombre='muscle car')


def formula():
    A, N = '#2f6af0', '#ff8a1f'; c = Cosa(chasis=(0, .3, 0), ruedas=(0, .4, 0), alas=(0, .5, 0), detalles=(0, .8, 0))
    perfil(c, 'chasis', ((-1.6, .2), (2.2, .2), (2.35, .3), (2.2, .4), (.7, .66), (.1, .7), (-.3, 1.06), (-.6, 1.08), (-1.6, .56)), .56, A, b=.1, lustre=1); c.mas('chasis', B.caja(1.5, .08, 2.6, .03), K, (0, .17, -.2))
    for s in (1, -1): perfil(c, 'chasis', ((-1.1, .22), (.35, .22), (.4, .5), (.2, .62), (-1.1, .42)), .42, N, x=s * .5, b=.1, lustre=1); c.mas('chasis', B.caja(.3, .26, .08, .04), K, (s * .5, .44, .4))
    llanta(c, 'ruedas', .92, 1.35, .4, .4, N, 7); llanta(c, 'ruedas', .92, -1.35, .44, .5, N, 7)
    for s in (1, -1):
        for z in (1.35, -1.35): c.mas('chasis', B.cilindro(.035, .7, lados=8), ACERO, (s * .5, .46, z), (0, 0, 90)); c.mas('chasis', B.cilindro(.03, .74, lados=8), ACERO, (s * .5, .36, z - .14), (0, 16 * s, 90))
        c.mas('alas', B.caja(.06, .36, .5, .03), N, (s * .92, .3, 2.2)); c.mas('alas', B.caja(.06, .7, .56, .04), A, (s * .72, 1.04, -1.75))
    c.mas('alas', B.prisma(((-.22, 0), (.24, -.04), (.2, .05)), 1.8, .02), N, (0, .2, 2.24), LADO, lustre=1); c.mas('alas', B.prisma(((-.2, 0), (.12, -.02), (.1, .05)), 1.6, .02), W, (0, .34, 2.14), LADO); c.mas('alas', B.prisma(((-.26, 0), (.26, .04), (.24, .12), (-.28, .14)), 1.4, .02), N, (0, 1.26, -1.75), LADO, lustre=1); c.mas('alas', B.caja(.1, .6, .24, .03), K, (0, .86, -1.6))
    c.mas('detalles', B.torno(((.3, 0), (.36, .05), (.32, .14), (.24, .14)), 22), K, (0, .66, .18), esc=(.86, 1, 1.3)); c.mas('detalles', B.esfera(.24, 18), W, (0, .88, .08), lustre=1); c.mas('detalles', B.esfera(.245, 18), ('#8ae0ff', .3), (0, .88, .12), esc=(.9, .5, .95), lustre=1); c.mas('detalles', B.dona(.36, .04, 24, 8, 180), K, (0, .9, .16), (0, 0, 0)); c.mas('detalles', B.cilindro(.16, .02), W, (0, .56, 1.3), (12, 0, 0)); c.mas('detalles', B.prisma(tuple(estrella(.11, .5)), .03, .01), N, (0, .575, 1.3), (-78, 0, 0))
    return c, dict(nombre='fórmula 1')


def todoterreno():
    A = '#3fae5a'; c = _auto(A, ((-1.35, 1.16), (.55, 1.16), (.36, 1.78), (-1.3, 1.8)), ((-1.6, .62), (1.6, .62), (1.62, 1.14), (.6, 1.24), (-1.6, 1.24)), ((-1.2, 1.24), (.42, 1.22), (.3, 1.68), (-1.18, 1.7)), 1.6, rin=ACERO, r=.52, w=.46, taco=14, x=.8, ejes=(1.02, -1.02))
    c.mas('detalles', B.caja(1.7, .22, .24, .06), K, (0, .7, 1.68)); c.mas('detalles', B.caja(1.7, .2, .2, .06), K, (0, .7, -1.68)); foco(c, 'detalles', .56, 1.0, 1.62, .16); [c.mas('detalles', B.caja(.07, .3, .06, .02), K, (x, .98, 1.63)) for x in (-.27, -.09, .09, .27)]
    for s in (1, -1): perfil(c, 'detalles', ((-.6, 0), (.6, 0), (.42, .16), (-.42, .16)), .3, K, x=s * .84, b=.05); c.mas('detalles', B.prisma(((-.62, 0), (.62, 0), (.4, .16), (-.4, .16)), .34, .05), K, (s * .84, 1.02, 1.02), LADO); c.mas('detalles', B.prisma(((-.62, 0), (.62, 0), (.4, .16), (-.4, .16)), .34, .05), K, (s * .84, 1.02, -1.02), LADO); c.mas('detalles', B.caja(.05, .05, 1.7, .02), G, (s * .6, 1.92, -.45))
    [c.mas('detalles', B.caja(1.3, .05, .06, .02), G, (0, 1.92, z)) for z in (.3, -.2, -.7, -1.2)]; c.mas('detalles', B.caja(.6, .26, .5, .06), '#e8573a', (-.25, 2.08, -.9)); c.mas('detalles', B.caja(.4, .2, .5, .06), O, (.36, 2.05, -.85)); [c.mas('detalles', B.esfera(.09, 12), ('#fff6b8', 1), (x, 2.0, .36), esc=(1, 1, .6)) for x in (-.45, -.15, .15, .45)]
    c.mas('detalles', B.torno(((.2, -.12), (.4, -.12), (.46, 0), (.4, .12), (.2, .12)), 24), K, (0, 1.2, -1.76), (90, 0, 0)); c.mas('detalles', B.cilindro(.24, .22), ACERO, (0, 1.2, -1.76), (90, 0, 0), lustre=1); return c, dict(nombre='todoterreno')


def estacion():
    c = Cosa(centro=(0, 1.6, 0), paneles=(0, 1.6, 0), modulos=(0, 1.6, 0), antena=(0, 2.4, 0)); A = '#4a7af0'
    c.mas('centro', B.torno(((.3, -1.0), (.5, -.8), (.52, .7), (.36, .92), (.2, .95)), 28), W, (0, 1.6, 0), (90, 0, 0), lustre=.6); [c.mas('centro', B.dona(.52, .05, 28, 8), O if i % 2 else '#e8573a', (0, 1.6, -.6 + i * .42), (90, 0, 0)) for i in range(4)]
    c.mas('centro', B.esfera(.4, 20), ('#8ae0ff', .5), (0, 1.6, .86), esc=(1, 1, .6), lustre=1); [c.mas('centro', B.esfera(.1, 12), ('#8ae0ff', .8), (s * .5, 1.7, z)) for s in (1, -1) for z in (-.3, .2)]
    c.mas('modulos', B.torno(((.2, -.9), (.34, -.8), (.34, .8), (.2, .9)), 22), '#dfe6f6', (0, 1.6, -.2), (0, 0, 0), lustre=.6); [c.mas('modulos', B.esfera(.32, 18), O, (0, 1.6 + s * .95, -.2), lustre=1) for s in (1, -1)]; [c.mas('modulos', B.cilindro(.35, .1), A, (0, 1.6 + y, -.2)) for y in (-.62, .62)]
    c.mas('paneles', B.cilindro(.07, 4.4), ACERO, (0, 1.6, -.2), (0, 0, 90), lustre=1)
    for s in (1, -1):
        for z in (.42, -.82):
            c.mas('paneles', B.caja(1.3, .05, .74, .02), W, (s * 1.55, 1.6, z)); [c.mas('paneles', B.caja(.36, .07, .28, .01), ('#2f56d0', .15), (s * 1.55 + x, 1.61, z + q), lustre=1) for x in (-.41, 0, .41) for q in (-.17, .17)]
        c.mas('paneles', B.esfera(.1, 12), ('#ff5a5a' if s > 0 else '#5aff8a', 1), (s * 2.25, 1.6, -.2))
    c.mas('antena', B.torno(((.05, 0), (.3, .12), (.42, .3), (.38, .3), (.05, .06)), 24), W, (0, 2.75, -.2), (30, 0, 0)); c.mas('antena', B.cilindro(.03, .5, lados=8), ACERO, (0, 3.0, -.06), (30, 0, 0)); c.mas('antena', B.esfera(.07, 10), ('#ff5a5a', 1), (0, 3.2, .06)); return c, dict(nombre='estación espacial')


def rover():
    c = Cosa(chasis=(0, .7, 0), ruedas=(0, .3, 0), cuello=(0, 1.2, .4), brazo=(0, .8, .9)); A = '#ff9a3a'
    c.mas('chasis', B.caja(1.2, .44, 1.6, .1), W, (0, .92, -.1), lustre=.6); c.mas('chasis', B.caja(1.24, .1, 1.64, .03), A, (0, .8, -.1)); c.mas('chasis', B.caja(1.5, .05, 1.0, .02), W, (0, 1.2, -.42), (-6, 0, 0)); [c.mas('chasis', B.caja(.32, .06, .26, .01), ('#2f56d0', .15), (x, 1.225, -.42 + z), (-6, 0, 0), lustre=1) for x in (-.52, -.17, .17, .52) for z in (-.3, 0, .3)]
    for z in (.85, 0, -.85):
        llanta(c, 'ruedas', .82, z, .32, .3, A, 5, 12); [c.mas('chasis', B.cilindro(.05, .5, lados=8), ACERO, (s * .7, .52, z * .8), hacia=(-s * .3, .6, -z * .5)) for s in (1, -1)]
    c.mas('cuello', B.cilindro(.08, .9), ACERO, (.0, 1.5, .5), lustre=1); c.mas('cuello', B.caja(.92, .46, .4, .14), W, (0, 2.06, .54), lustre=.8); c.mas('cuello', B.caja(.96, .1, .44, .04), A, (0, 2.28, .54))
    for s in (1, -1): c.mas('cuello', B.cilindro(.18, .12), K, (s * .22, 2.06, .74), (90, 0, 0)); c.mas('cuello', B.esfera(.15, 16), ('#5ad8ff', .9), (s * .22, 2.06, .8), esc=(1, 1, .4), lustre=1); c.mas('cuello', B.esfera(.05, 10), ('#ffffff', 1), (s * .22 + .05, 2.12, .86))
    c.mas('cuello', B.cilindro(.02, .5, lados=6), ACERO, (.34, 2.5, .4)); c.mas('cuello', B.esfera(.07, 10), ('#ff5a5a', 1), (.34, 2.78, .4))
    c.mas('brazo', B.cilindro(.06, .7), ACERO, (.42, .95, 1.05), hacia=(0, .3, 1)); c.mas('brazo', B.esfera(.1, 12), A, (.42, 1.06, 1.38)); c.mas('brazo', B.cilindro(.05, .5), ACERO, (.42, .86, 1.52), hacia=(0, -1, .5)); [c.mas('brazo', B.cristal(.05, .2, 4, 1), G, (.42 + x, .6, 1.64), hacia=(x, -1, .2)) for x in (-.08, .08)]
    return c, dict(nombre='rover')


COLECCION = dict(minero=minero, torre=torre, tractocamion=tractocamion, super=super_, muscle=muscle, formula=formula, todoterreno=todoterreno, estacion=estacion, rover=rover)
if __name__ == '__main__':
    for n in sys.argv[1:] or COLECCION:
        c, x = COLECCION[n](); print(n, c.guarda(f'../public/modelos/{n}.mag', **x), flush=True)
