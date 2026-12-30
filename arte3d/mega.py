"""La Mega Excavadora del Taller: se arma en ocho partes y cada una tiene su propio movimiento."""
import sys
from maquinas import *


def mega():
    A, A2, N, R = '#ffb51f', '#e8791a', '#4a5478', '#e8354a'
    c = Cosa(orugas=(0, .4, 0), torreta=(0, 1.0, 0), motor=('torreta', (0, 1.6, -1.0)), cabina=('torreta', (-.62, 1.7, .4)), brazo=('torreta', (.3, 1.7, .5)), codo=('brazo', (.3, 3.3, 1.7)), pala=('codo', (.3, 1.9, 3.1)), rueda=('torreta', (0, 2.4, -2.3)), luces=('torreta', (0, 2.7, .3)))
    # Cuatro orugas, dos de cada lado
    for x, w in ((.74, .42), (1.26, .42)):
        orugas(c, 'orugas', x, 3.2, .86, w, N, A)
    cada(c, 'orugas', B.caja(1.02, .16, 2.3, .05), A2, (1.0, .94, 0)); c.mas('orugas', B.caja(1.5, .4, 1.7, .08), N, (0, .7, 0)); cada(c, 'orugas', B.caja(.9, .3, .1, .03), A, (1.0, .45, 1.62)); [cada(c, 'orugas', B.caja(.16, .32, .12, .02), K, (x, .45, 1.63), (0, 0, 24)) for x in (.76, 1.0, 1.24)]
    c.mas('torreta', B.cilindro(.86, .24, lados=30), N, (0, 1.06, 0)); c.mas('torreta', B.caja(2.3, .5, 2.7, .14), A, (0, 1.4, -.1), pincel=.6); c.mas('torreta', B.caja(2.36, .12, 2.76, .04), A2, (0, 1.22, -.1)); [cada(c, 'torreta', B.cilindro(.03, .5, lados=8), W, (1.08, 1.86, z)) for z in (.9, .3)]; cada(c, 'torreta', B.caja(.05, .05, .8, .02), W, (1.08, 2.1, .6))
    # Motor con turbinas
    c.mas('motor', B.caja(2.1, 1.0, 1.0, .18, arriba=.88), A, (0, 2.08, -.96), pincel=.6); c.mas('motor', B.caja(1.7, .62, .1, .03), N, (0, 2.06, -1.46)); [c.mas('motor', B.caja(1.6, .05, .08, .01), K, (0, 1.84 + i * .11, -1.52)) for i in range(5)]
    for x in (.36, .66, .96): c.mas('motor', B.torno(((.1, 0), (.1, .8), (.14, .84), (.14, .98), (.08, .98)), 16), ACERO, (x, 2.5, -1.0 - (x - .36) * .3), lustre=1); c.mas('motor', B.torno(((0, .9), (.08, .92), (.05, 1.14), (0, 1.3)), 10), ('#ff8a2b', 1), (x, 2.5, -1.0 - (x - .36) * .3))
    cada(c, 'motor', B.cilindro(.3, .2, lados=22), ACERO, (1.0, 2.1, -.9), aro_x, lustre=1); cada(c, 'motor', B.dona(.3, .05, 22, 8), R, (1.1, 2.1, -.9), aro_x, lustre=1); [cada(c, 'motor', B.caja(.05, .5, .08, .01), K, (1.12, 2.1, -.9), (a, 0, 0)) for a in (0, 60, 120)]
    # Cabina con ojos de faro
    c.mas('cabina', B.caja(1.02, 1.4, 1.25, .18, arriba=.86), A, (-.6, 2.36, .56), pincel=.5); c.mas('cabina', B.caja(.82, .7, .1, .08), V, (-.6, 2.56, 1.16), (-6, 0, 0), lustre=1); c.mas('cabina', B.caja(.1, .64, .84, .08), V, (-1.09, 2.54, .58), (0, 0, -4), lustre=1); c.mas('cabina', B.caja(1.12, .16, 1.36, .06), A2, (-.6, 3.08, .54)); c.mas('cabina', B.caja(.74, .2, .1, .05), N, (-.6, 1.92, 1.2)); [c.mas('cabina', B.caja(.08, .22, .12, .02), W, (-.6 + x, 1.92, 1.22)) for x in (-.24, -.08, .08, .24)]
    # Brazo de dos tramos con pistones
    a, b, e = np.array((.3, 1.7, .5)), np.array((.3, 3.4, 1.7)), np.array((.3, 1.95, 3.1))
    for h, p, q, w, col in (('brazo', a, b, .46, A), ('codo', b, e, .38, A)):
        d = q - p; L = float(round(np.linalg.norm(d), 3)); c.mas(h, B.caja(w, L + .36, w * 1.3, .09, arriba=.74), col, tuple((p + q) / 2), hacia=tuple(d), pincel=.6); c.mas(h, B.cilindro(w * .62, w * 1.24), N, tuple(p), aro_x); c.mas(h, B.cilindro(w * .3, w * 1.4), R, tuple(p), aro_x, lustre=1); [c.mas(h, B.caja(w * 1.04, .2, w * 1.36, .02), K, tuple(p + d * k), hacia=tuple(d)) for k in (.42, .56)]
    c.mas('brazo', B.cilindro(.11, 1.2), N, (.3, 1.98, 1.2), hacia=(0, 1.1, .5)); c.mas('brazo', B.cilindro(.07, 1.2), W, (.3, 2.6, 1.5), hacia=(0, 1.1, .5), lustre=1); c.mas('codo', B.cilindro(.09, .9), N, (.3, 3.62, 2.1), hacia=(0, -.6, 1)); c.mas('codo', B.cilindro(.055, .9), W, (.3, 3.2, 2.7), hacia=(0, -.7, 1), lustre=1)
    # Cucharón gigante con dientes
    c.mas('pala', B.cilindro(.24, .6), N, tuple(e), aro_x); cu = ((-.1, .1), (.34, .1), (.86, -.3), (.9, -.8), (.5, -1.2), (-.1, -1.2), (-.02, -1.08), (.46, -1.06), (.74, -.76), (.7, -.36), (.28, -.06), (-.1, -.06)); c.mas('pala', B.prisma(cu, 1.7, .04), ACERO, tuple(e), LADO, lustre=.9); cada2 = [c.mas('pala', B.prisma(((-.1, .1), (.34, .1), (.86, -.3), (.9, -.8), (.5, -1.2), (-.1, -1.2)), .09, .02), A2, (.3 + s * .86, e[1], e[2]), LADO) for s in (1, -1)]
    [c.mas('pala', B.cono(.13, .4, 6), W, (.3 + x, e[1] - 1.14, e[2] - .06), (-100, 0, 0), lustre=.8) for x in (-.7, -.35, 0, .35, .7)]
    # Rueda de cangilones atrás
    c.mas('rueda', B.caja(.3, .3, 1.5, .06), A2, (0, 2.1, -1.9)); c.mas('rueda', B.dona(.78, .12, 34, 8), N, (0, 2.4, -2.5), aro_x, lustre=.8); c.mas('rueda', B.cilindro(.26, .5), R, (0, 2.4, -2.5), aro_x, lustre=1)
    for i in range(10): t = i * 36; c.mas('rueda', B.caja(.4, .3, .28, .05), (ACERO, A)[i % 2], (0, 2.4 + C(t) * .92, -2.5 + S(t) * .92), (t, 0, 0), lustre=.8)
    for i in range(5): c.mas('rueda', B.caja(.1, .72, .1, .02), ACERO, (0, 2.4 + C(i * 72) * .4, -2.5 + S(i * 72) * .4), (i * 72, 0, 0))
    # Torre de luces
    c.mas('luces', B.caja(1.3, .14, .16, .04), N, (-.6, 3.24, 1.02)); [(c.mas('luces', B.cilindro(.17, .16), N, (x, 3.4, 1.06), aro_z), c.mas('luces', B.esfera(.15, 14), ('#fff6b8', 1), (x, 3.4, 1.14), esc=(1, 1, .5))) for x in (-1.06, -.75, -.45, -.14)]; c.mas('luces', B.cilindro(.14, .1), K, (-.6, 3.2, .3)); c.mas('luces', B.torno(((.13, 0), (.13, .16), (0, .3)), 16), (R, 1), (-.6, 3.24, .3), lustre=1); c.mas('luces', B.cilindro(.02, 1.0, lados=6), K, (-1.0, 3.6, .1)); c.mas('luces', B.prisma(((0, 0), (0, .3), (-.5, .15)), .04, .01), R, (-1.0, 3.8, .1)); c.mas('luces', B.prisma(tuple(estrella(.08)), .06, .01), O, (-1.14, 3.95, .1), lustre=1)
    return c, dict(nombre='mega excavadora')


if __name__ == '__main__':
    c, x = mega(); print('mega', c.guarda('../public/modelos/mega.mag', **x), flush=True)
