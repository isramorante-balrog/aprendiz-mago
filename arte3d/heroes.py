"""Superhéroes propios y los dos trajes que se arman en el Taller.

Cada héroe se esculpe en siete partes cerradas (botas, traje, guantes, máscara,
capa, cinturón y emblema) sobre el mismo esqueleto de los personajes, así que
sirven para armar en la aventura, para la colección y para actuar.
"""
import sys
from personas import *
from supremos import junta

H = ('cinto', 'cadera', (0, .88, 0)), ('emblema', 'pecho', (0, 1.13, .2))
LUJO = dict(lustre=1)


def nuevo(*mas):
    c = base()
    for n, p, q in H + mas: c.hueso(n, p, q)
    return c


def par2(c, h, q, m, col, giro=(0, 0, 0), hacia=None, **k): c.pieza(h + '_i', m, col, t=q, giro=giro, hacia=hacia, par=True, **k)


def piernas(c, pant, bota, r=1.0, vuelta=None, **k):
    c.bola('cadera', (0, .82, 0), (.28 * r, .2, .22 * r), pant, .06, **k)
    c.par('capsula', 'muslo_i', (.17, .72, 0), (.19, .44, .02), .15 * r, .13 * r, pant, .04, **k).par('capsula', 'pierna_i', (.19, .42, .02), (.2, .2, 0), .125 * r, .13 * r, bota, .02, **k)
    c.par('bola', 'pie_i', (.21, .12, .07), (.17 * r, .13, .25 * r), bota, .04, **k).par('caja', 'pie_i', (.21, .035, .08), (.15 * r, .035, .24 * r), '#2a2140', .03, .01)
    if vuelta: c.par('dona', 'pierna_i', (.19, .41, .01), .125 * r, .045, vuelta, .02)


def torso(c, ropa, r=1.0, hombro=None, **k):
    c.capsula('pecho', (0, 1.26, 0), (0, 1.44, .02), .13, .13, ropa, .06, **k); c.bola('pecho', (0, 1.12, 0), (.32 * r, .27, .24 * r), ropa, .06, **k).bola('cadera', (0, .92, 0), (.25 * r, .16, .2 * r), ropa, .1, **k)
    if hombro: c.par('bola', 'pecho', (.27 * r, 1.27, 0), (.13, .09, .15), hombro, .04, **k)


def brazos(c, manga, guante, r=1.0, puno=None, **k):
    c.par('capsula', 'brazo_i', (.33, 1.23, 0), (.56, 1.0, .02), .14 * r, .12 * r, manga, .05, **k); c.par('capsula', 'antebrazo_i', (.565, .99, .02), (.67, .77, .05), .125 * r, .14 * r, guante, .02, **k)
    c.par('bola', 'mano_i', (.7, .68, .07), (.15 * r, .16 * r, .15 * r), guante, .03, **k).par('capsula', 'mano_i', (.64, .69, .15), (.6, .64, .22), .06, .055, guante, .03, **k)
    if puno: c.par('dona', 'antebrazo_i', (.59, .94, .03), .13 * r, .035, puno, .01, (0, 0, 26))


def cintur(c, col, hebilla=ORO, r=.285):
    c.pieza('cinto', B.torno(((r - .03, -.05), (r + .02, -.045), (r + .02, .045), (r - .03, .05)), 28), col, t=(0, .87, 0), esc=(1, 1, .84), **LUJO); c.pieza('cinto', B.caja(.17, .15, .07, .03), hebilla, t=(0, .87, r * .84), **LUJO)


def insignia(c, forma, col, fondo=None, borde=ORO, z=.255, y=1.14):
    if fondo: c.pieza('emblema', B.prisma(tuple((x * 1.16, q * 1.16) for x, q in fondo[1]), .03, .01), borde, t=(0, y, z - .02), **LUJO); c.pieza('emblema', B.prisma(tuple(fondo[1]), .045, .01), fondo[0], t=(0, y, z - .01), **LUJO)
    c.pieza('emblema', B.prisma(tuple(forma), .07, .015), col, t=(0, y, z), **LUJO)


RAYO = ((.02, .16), (-.1, -.02), (-.01, -.01), (-.05, -.17), (.11, .04), (.02, .03), (.09, .16))
GOTA = tuple(gajo(.11, .3))
def rombo(r): return ((0, r), (r * .8, 0), (0, -r), (-r * .8, 0))
def ave(k=1): return tuple((x * k, y * k) for x, y in ((0, .06), (.08, .1), (.26, .12), (.17, .02), (.1, -.03), (.05, -.04), (0, -.15), (-.05, -.04), (-.1, -.03), (-.17, .02), (-.26, .12), (-.08, .1)))


def capucha(c, col, piel, alto=.36, y=1.92, **k):
    """Capucha que deja ver la cara."""
    c.bola('cabeza', (0, 2.02, -.03), (.79, .7, .68), col, .02, **k); c.bola('cabeza', (0, y, .62), (.58, alto, .4), piel, .012, modo='pinta')


def tela(c, col, pts, curva=.3, alto=1.3, grueso=.06, h='extra_capa'):
    V, F, N, S = B.mueve(B.prisma(tuple(pts), grueso, .02), (0, 0, 0)); V = V.copy(); V[:, 2] += -.27 - np.maximum(0, alto - V[:, 1]) ** 1.3 * curva + V[:, 0] ** 2 * .5; c.pieza(h, (V, F, N, S), col, pincel=.8, lustre=.2)


def partes(*mas): return {k: nuevo(*mas) for k in ('botas', 'traje', 'guantes', 'mascara', 'capa', 'cinto', 'emblema')}
def lista(p, cab=5200): return [(p['botas'], 1900), (p['traje'], 1500), (p['guantes'], 1900), (p['mascara'], cab)] + [(p[k], 0 if not p[k].vol else 900) for k in ('capa', 'cinto', 'emblema')]


def condor():
    """El fuerte que vuela."""
    p = partes(); A, N = '#1f9a94', '#ff8a2b'; piernas(p['botas'], A, N, 1.1, '#fff0d0'); torso(p['traje'], A, 1.16); brazos(p['guantes'], A, N, 1.12, '#fff0d0'); c = p['mascara']; cabeza(c, MORENO); pelo(c, 'corto', NEGRO); cara(c, MORENO, '#2f7a3a', '#a8ff9a', NEGRO); c.curva('cabeza', [(0, 2.56, .34), (-.18, 2.6, .56), (-.1, 2.38, .66), (-.02, 2.42, .68)], [.12, .1, .06, .02], NEGRO, .04, lustre=.75)
    k = p['capa']; tela(k, N, ((-.32, 1.32), (.32, 1.32), (.5, .95), (.72, .3), (.5, .36), (.4, .12), (.2, .26), (0, .04), (-.2, .26), (-.4, .12), (-.5, .36), (-.72, .3), (-.5, .95))); k.par('bola', 'extra_capa', (.2, 1.34, -.04), (.17, .08, .2), '#fff0d0', .03); cintur(p['cinto'], '#fff0d0', r=.31); insignia(p['emblema'], ave(.85), '#fff0d0', (N, ovalo(.24, .17)), z=.28)
    return lista(p), dict(nombre='Capitán Cóndor')


def buho():
    """Detective de la noche: orejas de búho y capa de plumas."""
    p = partes(); A, K, Y = '#2f9a9a', '#7a4a34', '#ffb52e'; piernas(p['botas'], A, K, 1.04, K); torso(p['traje'], A, 1.08); brazos(p['guantes'], A, K, 1.05); [par2(p['guantes'], 'antebrazo', (.7, .92 - i * .09, 0), B.cristal(.04, .16, 4, 1), K, hacia=(1, .6, -.4)) for i in range(3)]
    c = p['mascara']; cabeza(c, TRIGO); capucha(c, K, TRIGO, .3, 1.78); [c.bola('cabeza', (s * .3, 2.0, .42), (.34, .34, .28), '#d8a878', .02) for s in (1, -1)]; cara(c, TRIGO, Y, '#fff0a0', K, y=1.98, z=.62, tam=1.08, gesto='', x0=.3); c.calca('boca', (0, 1.6, .5), (0, -.1, 1), raya(.1, .02), '#7a2a3a', 1); c.pieza('cabeza', B.torno(((.1, 0), (.07, .1), (0, .22)), 5, 40), Y, t=(0, 1.92, .7), giro=(120, 0, 0), lustre=.7)
    for s in (1, -1): c.curva('cabeza', [(s * .42, 2.44, .1), (s * .58, 2.8, .04), (s * .74, 3.02, -.06)], [.2, .13, .02], K, .06); c.pieza('cabeza', B.pluma(((-.06, 0), (.06, 0), (.1, .24), (0, .42), (-.1, .24)), .05), '#d8a878', t=(s * .46, 2.5, .2), giro=(0, 0, -s * 24))
    k = p['capa']
    for f in range(4):
        n = 5 + f
        for i in range(n): x = (i / (n - 1) - .5) * (.56 + f * .2); y = 1.32 - f * .27; k.pieza('extra_capa', B.pluma(((-.08, 0), (.08, 0), (.12, .24), (0, .44), (-.12, .24)), .06), (K, '#a86a44')[(i + f) % 2], t=(x, y, -.28 - f * .1 + x * x * .4), giro=(168 - f * 2, 0, x * -24), pincel=1)
    k.dona('extra_capa', (0, 1.36, 0), .25, .07, K, .02); cintur(p['cinto'], Y, K); [p['cinto'].pieza('cinto', B.caja(.09, .11, .06, .02), Y, t=(math.sin(a) * .31, .87, math.cos(a) * .27), giro=(0, math.degrees(a), 0), lustre=.8) for a in (.7, 1.3, -.7, -1.3)]
    insignia(p['emblema'], tuple(ovalo(.05, .05)), K, (Y, ovalo(.17, .17)), K, .26); [p['emblema'].pieza('emblema', B.cristal(.05, .14, 4, 1), Y, t=(s * .1, 1.28, .24), hacia=(s, 1.2, 0)) for s in (1, -1)]
    return lista(p), dict(nombre='Búho Nocturno')


def centella():
    """La más rápida: visor, aletas y bufanda larguísima."""
    p = partes(); A, M, W = '#ffd21f', '#e83a9a', '#ffffff'; piernas(p['botas'], '#3a2f7a', A, 1.0, M); [par2(p['botas'], 'pierna', (.29, .34, -.06), B.prisma(((0, 0), (.1, .16), (.34, .26), (.2, .08), (.3, .06), (.08, -.06)), .05, .015), M, giro=(0, 60, 0), **LUJO)]; torso(p['traje'], A, .98, M); brazos(p['guantes'], A, M, .96, W)
    c = p['mascara']; cabeza(c, CANELA); pelo(c, 'cola', '#ff5a2a', A); cara(c, CANELA, '#e83a9a', '#ffd0f0', '#8a2a1a', pestana=True, y=1.93); V = B.torno(((.74, 0), (.8, .04), (.79, .16), (.73, .2)), 34); c.pieza('cabeza', V, M, t=(0, 2.24, .0), giro=(-10, 0, 0), esc=(1, 1, .92), **LUJO); c.pieza('cabeza', B.prisma(tuple((x * 1.3, y * 1.3) for x, y in RAYO), .08, .02), A, t=(0, 2.4, .74), giro=(-14, 0, 0), **LUJO)
    [c.pieza('cabeza', B.prisma(((0, -.08), (.12, .1), (.5, .3), (.3, .08), (.42, .02), (.12, -.1)), .06, .02), A, t=(s * .74, 2.2, .06), giro=(0, 60 if s > 0 else 120, 0), **LUJO) for s in (1, -1)]
    k = p['capa']; k.dona('extra_capa', (0, 1.38, 0), .22, .09, M, .02); k.curva(['extra_capa', 'extra_capa', 'extra_capa2', 'extra_capa2'], [(.1, 1.36, -.22), (.3, 1.46, -.6), (.2, 1.3, -1.0), (.42, 1.4, -1.4), (.3, 1.24, -1.75)], [.1, .13, .12, .09, .02], M, .03); k.curva(['extra_capa', 'extra_capa2'], [(-.1, 1.34, -.22), (-.24, 1.16, -.64), (-.1, 1.1, -1.05)], [.09, .11, .02], '#ff7ac0', .03)
    cintur(p['cinto'], M, W, .27); insignia(p['emblema'], RAYO, M, (W, ovalo(.17, .19)), M, .25); return lista(p), dict(nombre='Centella')


def gecko():
    """Trepa paredes: ojos enormes, cola y ventosas."""
    p = partes(); A, L, N = '#5ac83a', '#d8ff7a', '#2f7a2f'; piernas(p['botas'], A, N, 1.0); torso(p['traje'], A, 1.0); p['traje'].bola('pecho', (0, 1.06, .12), (.2, .26, .14), L, .03); brazos(p['guantes'], A, N, 1.0)
    for x, y in ((.62, .5), (.72, .48), (.82, .52)): par2(p['guantes'], 'mano', (x, y + .06, .2), B.esfera(.055, 10), L)
    for x in (.09, .21, .33): par2(p['botas'], 'pie', (x, .08, .3), B.esfera(.065, 10), L)
    c = p['mascara']; c.bola('cabeza', (0, 1.98, 0), (.78, .62, .64), A, .05).bola('cabeza', (0, 1.72, .22), (.6, .32, .44), A, .14)
    for s in (1, -1):
        c.bola('cabeza', (s * .4, 2.26, .3), (.3, .3, .3), A, .08); m = (s * .5, .25, 1); q = (s * .42, 2.24, .5); c.calca('ojos', q, m, ovalo(.26, .27), N, 1); c.calca('ojos', q, m, ovalo(.22, .23), '#fffbe0', 2); c.calca('ojos', (s * .4, 2.23, .5), m, ovalo(.14, .18), '#ff9a2b', 3); c.calca('ojos', (s * .4, 2.23, .5), m, ovalo(.045, .16), '#1e1030', 4); c.calca('ojos', (s * .4 - .05, 2.32, .5), m, ovalo(.04, .045), ('#ffffff', 1), 5); c.calca('cabeza', (s * .1, 1.94, .6), (s * .2, .2, 1), ovalo(.03, .025), N, 1)
    c.calca('boca', (0, 1.72, .6), (0, -.1, 1), sonrisa(.24, .14), '#1f4a1f', 1); c.calca('boca', (0, 1.63, .6), (0, -.1, 1), ovalo(.1, .04), '#ff7a86', 2)
    for x, y, z in ((0, 2.56, .1), (.3, 2.5, -.3), (-.3, 2.5, -.3), (0, 2.4, -.5)): c.calca('cabeza', (x, y, z), (x, 1, z), ovalo(.12, .1), N, 1)
    k = p['capa']; k.curva(['cola1', 'cola2', 'cola2', 'cola2'], [(0, .74, -.16), (0, .46, -.56), (0, .5, -1.0), (.12, .86, -1.2), (.3, .98, -1.02)], [.17, .15, .12, .09, .05], A, .06); [k.dona('cola2', (0, y, z), r, .03, L, .01, (90, 0, 0)) for y, z, r in ((.46, -.72, .13), (.48, -.92, .12))]
    cintur(p['cinto'], N, L, .27); insignia(p['emblema'], ((0, .15), (.05, .05), (.15, .08), (.07, -.01), (.13, -.12), (0, -.05), (-.13, -.12), (-.07, -.01), (-.15, .08), (-.05, .05)), N, (L, ovalo(.19, .19)), N, .27); return lista(p), dict(nombre='Gecko Trepador')


def cuarzo():
    """Gigante de cristal."""
    p = partes(); A, B2, L = '#8a5af0', '#b89aff', ('#7af0ff', .5); piernas(p['botas'], A, B2, 1.36, lustre=1, pincel=.2); torso(p['traje'], A, 1.5, lustre=1, pincel=.2); brazos(p['guantes'], A, B2, 1.6, lustre=1, pincel=.2)
    for i, (x, y, z, dx, dy, r, l) in enumerate(((.42, 1.36, 0, .7, 1, .13, .42), (.5, 1.24, -.1, 1, .5, .11, .34), (.32, 1.38, -.14, .3, 1, .12, .4))): par2(p['traje'], 'brazo', (x, y, z), B.cristal(r, l, 5, i), L if i == 1 else B2, hacia=(dx, dy, -.2), lustre=1)
    for i, (x, y, z) in enumerate(((.76, .9, .0), (.78, .8, .1), (.72, .98, -.06))): par2(p['guantes'], 'antebrazo', (x, y, z), B.cristal(.09, .28, 5, i), (B2, L, A)[i], hacia=(1, .5, -.2), lustre=1)
    for i, x in enumerate((.12, .3)): par2(p['botas'], 'pie', (x, .1, .28), B.cristal(.08, .2, 5, i), B2, hacia=(0, .3, 1), lustre=1)
    c = p['mascara']; c.caja('cabeza', (0, 1.98, 0), (.64, .52, .54), A, .2, .05, lustre=1, pincel=.2).caja('cabeza', (0, 1.68, .2), (.5, .2, .4), B2, .12, .08, lustre=1, pincel=.2); cara(c, TRIGO, '#1fb0d0', '#c0ffff', '#4a2a9c', y=1.98, z=.5, gesto=''); c.calca('boca', (0, 1.68, .6), (0, -.1, 1), sonrisa(.2, .1), '#3a1a7a', 1)
    for i, (x, y, z, dx, dz, r, l) in enumerate(((0, 2.4, .12, 0, .1, .2, .66), (.28, 2.36, .06, .5, .1, .17, .5), (-.28, 2.36, .06, -.5, .1, .17, .5), (.5, 2.22, 0, 1, 0, .14, .36), (-.5, 2.22, 0, -1, 0, .14, .36), (.14, 2.36, -.26, .2, -.6, .18, .5), (-.18, 2.36, -.3, -.3, -.7, .16, .44))): c.pieza('cabeza', B.cristal(r, l, 6, i), (L, B2, A)[i % 3], t=(x, y, z), hacia=(dx, 1, dz), lustre=1)
    for i, (x, y, l) in enumerate(((0, 1.34, .6), (.24, 1.24, .46), (-.24, 1.24, .46), (.12, 1.02, .4), (-.14, 1.0, .36))): p['capa'].pieza('extra_capa', B.cristal(.15, l, 6, i), (L, B2, A)[i % 3], t=(x, y, -.26), hacia=(x, .8, -1), lustre=1)
    cintur(p['cinto'], '#ffd84a', L, .4); p['emblema'].pieza('emblema', B.prisma(rombo(.18), .12, .05), L, t=(0, 1.14, .36), lustre=1); return lista(p, 3800), dict(nombre='Coloso Cuarzo')


def turbo():
    """Armadura voladora con propulsores."""
    p = partes(); A, W, G, L = '#4a5690', '#b4f03a', '#2e3560', ('#ffd84a', 1); q = dict(lustre=1, pincel=.15); piernas(p['botas'], G, A, 1.12, W, **q); torso(p['traje'], A, 1.14, W, **q); brazos(p['guantes'], G, A, 1.16, W, **q)
    [par2(p['botas'], 'pierna', (.2, .24, -.14), B.torno(((.05, .1), (.08, .06), (.1, -.1), (.06, -.1)), 14), G, **LUJO)]; par2(p['traje'], 'brazo', (.4, 1.3, 0), B.torno(((.0, .16), (.16, .1), (.22, -.04), (.2, -.08)), 18), W, giro=(0, 0, -30), **LUJO); par2(p['guantes'], 'antebrazo', (.72, .9, .02), B.caja(.08, .24, .16, .03), W, giro=(0, 0, 26), **LUJO); par2(p['guantes'], 'mano', (.7, .62, .2), B.esfera(.06, 10), L)
    c = p['mascara']; c.bola('cabeza', (0, 2.0, 0), (.74, .64, .64), A, .05, **q).bola('cabeza', (0, 1.72, .16), (.56, .32, .5), A, .12, **q); c.bola('cabeza', (0, 1.98, .54), (.6, .3, .24), '#1c2348', .02, **q); c.calca('ojos', (0, 1.98, .7), (0, 0, 1), ((-.46, .1), (-.4, -.1), (-.1, -.05), (0, -.13), (.1, -.05), (.4, -.1), (.46, .1), (0, .05)), L, 2); c.calca('boca', (0, 1.64, .62), (0, -.1, 1), sonrisa(.13, .06), L, 1)
    c.pieza('cabeza', B.prisma(((-.5, 0), (.5, .02), (.3, .22), (-.5, .34)), .12, .04), W, t=(0, 2.5, -.04), giro=(0, -90, 0), **LUJO); [c.pieza('cabeza', B.cilindro(.16, .12), W, t=(s * .74, 1.96, 0), giro=(0, 0, 90), **LUJO) for s in (1, -1)]; [c.pieza('cabeza', B.cono(.05, .4, 8), G, t=(s * .8, 2.0, -.04), giro=(-10, 0, -s * 8), **LUJO) for s in (1, -1)]
    k = p['capa']; k.pieza('extra_capa', B.caja(.44, .5, .2, .08), G, t=(0, 1.14, -.3), **LUJO)
    for s in (1, -1): al = B.prisma(((0, .1), (.5, .5), (1.05, .62), (.9, .3), (.55, .06), (0, -.16)), .07, .02); k.pieza('ala_i' if s > 0 else 'ala_d', al if s > 0 else B.espejo(al), W, t=(s * .16, 1.2, -.38), giro=(0, s * 20, 0), **LUJO); k.pieza('extra_capa', B.torno(((.08, .2), (.14, .1), (.16, -.3), (.1, -.3)), 16), A, t=(s * .22, 1.1, -.46), **LUJO); k.pieza('extra_capa', B.torno(((0, -.46), (.08, -.16), (.11, 0), (0, 0)), 12), ('#ffb84a', 1), t=(s * .22, .8, -.46))
    cintur(p['cinto'], G, L, .3); p['emblema'].pieza('emblema', B.dona(.13, .03, 22, 8), W, t=(0, 1.14, .27), giro=(90, 0, 0), **LUJO); p['emblema'].pieza('emblema', B.esfera(.11, 16), L, t=(0, 1.14, .25), esc=(1, 1, .5)); return lista(p), dict(nombre='Comandante Turbo')


def jaguar():
    """Guerrera con escudo, lanza y penacho."""
    p = partes(('escudo', 'mano_i', (.86, .74, .16))); A, J, R, P2 = '#e8a83a', '#1fa87a', '#d8382f', '#5a3420'; piernas(p['botas'], CANELA, A, 1.0, J); torso(p['traje'], A, 1.0, J); brazos(p['guantes'], CANELA, A, 1.0, J)
    [p['traje'].calca('pecho', (x, y, .2 if z > 0 else -.2), (x, 0, z), ovalo(.035, .03), P2, 1) for x, y, z in ((.2, 1.2, 1), (-.2, 1.2, 1), (.22, 1.02, 1), (-.22, 1.02, 1), (.1, 1.2, -1), (-.12, 1.1, -1), (.05, 1.0, -1))]
    for i in range(8): a = 2 * math.pi * i / 8; p['cinto'].pieza('cinto', B.prisma(((-.1, .08), (.1, .08), (.12, -.2), (0, -.3), (-.12, -.2)), .05, .02), (R, J)[i % 2], t=(math.sin(a) * .25, .82, math.cos(a) * .22), giro=(-20, math.degrees(a), 0), pincel=1)
    cintur(p['cinto'], A, J); c = p['mascara']; cabeza(c, CANELA); pelo(c, 'largo', NEGRO); cara(c, CANELA, '#1f8a5a', '#a0ffb0', NEGRO, pestana=True); [c.calca('cabeza', (s * .5, 1.8 - q * .07, .4), (s, 0, .8), raya(.09, .018), R, 2) for s in (1, -1) for q in (0, 1)]
    c.pieza('cabeza', B.torno(((.72, 0), (.79, .02), (.77, .16), (.7, .18)), 32), A, t=(0, 2.26, 0), giro=(-10, 0, 0), esc=(1, 1, .92), **LUJO); [c.pieza('cabeza', B.torno(((.16, 0), (.12, .18), (0, .3)), 6, 40), A, t=(s * .5, 2.46, .1), giro=(0, 0, -s * 24)) for s in (1, -1)]; c.pieza('cabeza', B.esfera(.09, 12), (J, .3), t=(0, 2.4, .72), **LUJO)
    for i in range(9): a = math.radians(-72 + i * 18); c.pieza('extra_pelo', B.pluma(((-.08, 0), (.08, 0), (.13, .5), (0, .9), (-.13, .5)), .06), (J, R, '#2f8ad0')[i % 3], t=(math.sin(a) * .3, 2.5 + math.cos(a) * .1, -.2), hacia=(math.sin(a), math.cos(a), -.25), pincel=1)
    k = p['capa']; tela(k, J, ((-.28, 1.3), (.28, 1.3), (.4, .8), (.46, .4), (-.46, .4), (-.4, .8))); [k.pieza('extra_capa', B.pluma(((-.06, 0), (.06, 0), (.08, .16), (0, .3), (-.08, .16)), .05), (R, A)[i % 2], t=((i - 3) * .14, .44, -.56), giro=(170, 0, 0)) for i in range(7)]
    e = p['emblema']; insignia(e, tuple(estrella(.12, .5, 8)), R, None, A, .25); e.pieza('escudo', B.torno(((0, .1), (.3, .07), (.42, 0), (.4, -.04), (0, -.02)), 28), A, t=(.92, .8, .26), giro=(82, 24, 0), **LUJO); e.pieza('escudo', B.torno(((0, .13), (.16, .11), (.18, .06)), 20), J, t=(.92, .8, .26), giro=(82, 24, 0), **LUJO); [e.pieza('escudo', B.pluma(((-.05, 0), (.05, 0), (.07, .16), (0, .28), (-.07, .16)), .04), (R, '#2f8ad0', J)[i % 3], t=(.92 + math.sin(a) * .34, .8 + math.cos(a) * .36, .24 - math.sin(a) * .15), hacia=(math.sin(a), math.cos(a), 0)) for i, a in enumerate(np.radians(range(130, 231, 20)))]
    g = p['guantes']; g.pieza('arma', B.cilindro(.035, 1.9, lados=10), '#8a5330', t=(-.72, .95, .16), giro=(6, 0, 0)); g.pieza('arma', B.cristal(.12, .42, 4, 1), ('#7affc8', .4), t=(-.72, 1.88, .26), giro=(6, 0, 0), **LUJO); [g.pieza('arma', B.pluma(((-.04, 0), (.04, 0), (.06, .14), (0, .26), (-.06, .14)), .03), (R, J)[s > 0], t=(-.72, 1.8, .25), hacia=(s, -.6, 0)) for s in (1, -1)]
    return lista(p), dict(nombre='Guerrera Jaguar')


def quetzal():
    """Alas de plumas de verdad."""
    p = partes(); A, R, J = '#14a06a', '#e0353a', '#5af0a0'; piernas(p['botas'], A, '#ffc83a', 1.0, R); torso(p['traje'], A, 1.02); p['traje'].bola('pecho', (0, 1.08, .1), (.23, .26, .17), R, .04); brazos(p['guantes'], A, '#ffc83a', 1.0, R)
    c = p['mascara']; cabeza(c, MORENO); capucha(c, A, MORENO, .4, 1.9); cara(c, MORENO, '#8a4a1f', '#ffc04a', NEGRO); c.pieza('cabeza', B.torno(((.17, 0), (.13, .16), (0, .36)), 8, 40), '#ffc83a', t=(0, 2.36, .6), giro=(112, 0, 0), lustre=.7)
    for i in range(6): c.pieza('cabeza', B.pluma(((-.06, 0), (.06, 0), (.1, .3), (0, .56 - i * .04), (-.1, .3)), .05), (J, A)[i % 2], t=(0, 2.64 - i * .06, .34 - i * .18), giro=(-10 - i * 20, 0, 0), pincel=1)
    k = p['capa']; [k.curva(['extra_capa', 'extra_capa2', 'extra_capa2'], [(s * .06, .9, -.24), (s * .16, .56, -.6), (s * .26, .34, -1.05), (s * .4, .44, -1.5)], [.08, .1, .08, .01], (J, A)[s > 0], .02) for s in (1, -1)]
    for f, (n, L0, cs) in enumerate(((8, 1.25, (A, '#1fc88a')), (6, .8, (J, A)), (4, .5, ('#ffc83a', R)))):
        for i in range(n): u = i / (n - 1); a = math.radians(16 + u * 96); L = round(L0 * (1 - .4 * u), 3); k.pieza('ala_i', B.pluma(((-.08, 0), (.08, 0), (.13, L * .7), (0, L), (-.13, L * .7)), .05), cs[i % 2], t=(.16 + .24 * (1 - u), 1.28 - u * .1, -.3 + f * .045), hacia=(math.sin(a) * .9 + .1, math.cos(a), -.25), par=True, pincel=.9)
    cintur(p['cinto'], '#ffc83a', R); insignia(p['emblema'], ave(.75), '#ffc83a', None, z=.27); return lista(p), dict(nombre='Quetzal Veloz')


def marea():
    """Reina de las olas."""
    p = partes(); A, L, C2 = '#1f6ad0', '#5ae0f0', '#ff7a6a'; piernas(p['botas'], A, L, 1.0, C2); par2(p['botas'], 'pierna', (.32, .3, -.02), B.prisma(((0, .1), (.2, .2), (.14, .02), (.2, -.08), (0, -.1)), .04, .015), C2, giro=(0, 40, 0)); torso(p['traje'], A, 1.0, L); brazos(p['guantes'], CLARO, L, 1.0, C2); par2(p['guantes'], 'antebrazo', (.7, .9, 0), B.prisma(((0, .1), (.2, .2), (.14, .02), (.2, -.08), (0, -.1)), .04, .015), C2, giro=(0, 40, 0))
    c = p['mascara']; cabeza(c, CLARO); pelo(c, 'largo', '#1fb8c8'); cara(c, CLARO, '#1f5ad0', '#8af0ff', '#127a8a', pestana=True); c.pieza('cabeza', B.torno(((.6, 0), (.66, .02), (.64, .1), (.58, .1)), 30), ORO, t=(0, 2.44, .02), giro=(-12, 0, 0), **LUJO)
    for i, a in enumerate((-52, -26, 0, 26, 52)): r = math.radians(a); h = .5 - abs(i - 2) * .1; c.pieza('cabeza', B.torno(((.05, 0), (.06, h * .5), (0, h)), 6), C2 if i != 2 else ORO, t=(math.sin(r) * .62, 2.52 + .02 * abs(i - 2), .02 + math.cos(r) * .58), giro=(-8, 0, -a * .5), lustre=.8)
    c.pieza('cabeza', B.esfera(.1, 14), ('#ffffff', .4), t=(0, 2.5, .68), **LUJO); k = p['capa']; [k.curva(['extra_capa', 'extra_capa2', 'extra_capa2'], [(x * .7, 1.28, -.24), (x * 1.2, .9, -.46), (x * 1.7, .5, -.7), (x * 2.3, .3, -1.0)], [.12, .16, .15, .03], col, .04, lustre=1) for x, col in ((-.28, A), (-.1, L), (.1, A), (.28, L))]
    cintur(p['cinto'], C2, '#ffffff', .27); insignia(p['emblema'], GOTA, '#ffffff', (A, ovalo(.17, .2)), L, .25)
    g = p['guantes']; g.pieza('arma', B.cilindro(.04, 1.6, lados=10), ORO, t=(-.72, .9, .14), giro=(6, 0, 0), **LUJO); g.pieza('arma', B.dona(.2, .045, 24, 8, 300), L, t=(-.72, 1.86, .24), giro=(90, 0, 60), **LUJO); g.pieza('arma', B.esfera(.13, 16), ('#8af0ff', .7), t=(-.72, 1.86, .24), **LUJO); return lista(p), dict(nombre='Reina Marea')


def ajolote():
    """El más torpe y el más noble: siempre llega a ayudar."""
    p = partes(); A, R, V = '#ffb0c8', '#ff5a8a', '#7a4ad8'; piernas(p['botas'], V, '#ffd23a', 1.06, W2 := '#ffffff'); torso(p['traje'], V, 1.12); p['traje'].bola('pecho', (0, 1.0, .1), (.27, .26, .2), '#9a6af0', .05); brazos(p['guantes'], V, '#ffd23a', 1.04, W2)
    c = p['mascara']; c.bola('cabeza', (0, 1.96, 0), (.84, .58, .6), A, .05).bola('cabeza', (0, 1.74, .2), (.66, .3, .46), '#ffc8d8', .14); cara(c, A, '#5a35c0', '#c8a8ff', '#c03a6a', y=1.98, z=.5, x0=.4, gesto=''); c.bola('cabeza', (0, 2.0, .54), (.7, .28, .22), V, .02, modo='pinta'); c.calca('boca', (0, 1.72, .6), (0, -.1, 1), sonrisa(.26, .16), '#7a1f3a', 1); c.calca('boca', (0, 1.62, .6), (0, -.1, 1), ovalo(.13, .05), '#ff7a86', 2); c.calca('boca', (.09, 1.695, .6), (0, -.1, 1), ((-.04, .025), (.04, .025), (.035, -.045), (-.035, -.045)), '#ffffff', 3)
    for s, l in ((1, '_i'), (-1, '_d')):
        for i, (y, dy) in enumerate(((2.28, .34), (2.06, .1), (1.84, -.12))): c.curva('extra_col' + l, [(s * .7, y, -.1), (s * 1.0, y + dy * .7, -.18), (s * 1.24, y + dy * 1.3, -.16)], [.09, .08, .03], R, .03); [c.bola('extra_col' + l, (s * (.86 + q * .13), y + dy * (.4 + q * .32) + .09, -.16), (.06, .12, .05), '#ff8ab0', .03) for q in range(3)]
    k = p['capa']; tela(k, '#ffd23a', ((-.3, 1.3), (.3, 1.3), (.4, .9), (.42, .62), (.2, .68), (0, .58), (-.2, .68), (-.42, .62), (-.4, .9))); k.dona('extra_capa', (0, 1.36, 0), .23, .07, '#ffd23a', .02); k.curva(['cola1', 'cola2'], [(0, .74, -.18), (0, .56, -.56), (0, .7, -.92)], [.18, .14, .05], A, .06); k.pieza('cola2', B.prisma(((-.4, .02), (0, .22), (.36, .1), (.3, -.04), (0, -.14), (-.36, -.1)), .05, .02), R, t=(0, .66, -.74), giro=(-20, -90, 0))
    cintur(p['cinto'], '#ffd23a', R, .3); insignia(p['emblema'], tuple(corazon(.13)), '#ffffff', (R, ovalo(.18, .18)), '#ffd23a', .29); return lista(p), dict(nombre='Súper Ajolote')


# ── Los dos trajes del Taller ──
ROPA = [(f'{n}{l}', f'{p}{l}', (s * q[0], q[1], q[2])) for s, l in ((1, '_i'), (-1, '_d')) for n, p, q in (('bota', 'pierna', (.19, .42, .02)), ('botin', 'pie', (.2, .12, 0)), ('media', 'muslo', (.17, .7, 0)), ('guante', 'antebrazo', (.56, 1.0, .02)), ('guantin', 'mano', (.68, .74, .06)), ('manga', 'brazo', (.34, 1.24, 0)))]
ROPA += [('traje', 'pecho', (0, 1.1, 0)), ('traje2', 'cadera', (0, .84, 0)), ('falda', 'cadera', (0, .84, 0)), ('mascara', 'cabeza', (0, 2.0, .5)), ('tiara', 'cabeza', (0, 2.5, .4)), ('collar', 'pecho', (0, 1.3, .1))]


def nina(piel, iris, brillo, col, peinado, liga, ceja):
    """El personaje en ropa de ensayo, listo para vestirse."""
    c = nuevo(*ROPA); cabeza(c, piel); pelo(c, peinado, col, liga); cara(c, piel, iris, brillo, ceja, pestana=True); tronco(c, piel, '#f4f0ff', manga=piel, pant='#d8d0f0', zapato='#f4f0ff'); return c


def heroina():
    M, O, L = '#d8307a', '#ffc72e', ('#8af4ff', .8); cu = nina(MORENO, '#7a3fd0', '#e0b0ff', '#3a1f5a', 'cola', O, '#2a1640')
    bo = nuevo(*ROPA); bo.par('capsula', 'bota_i', (.19, .43, .02), (.2, .2, 0), .155, .16, M, .02, lustre=.8).par('dona', 'bota_i', (.19, .42, .01), .15, .05, O, .01, lustre=1).par('bola', 'botin_i', (.21, .125, .07), (.2, .15, .285), M, .04, lustre=.8).par('caja', 'botin_i', (.21, .03, .08), (.17, .035, .27), '#4a1a4a', .03, .01); bo.pieza('bota_i', B.prisma(tuple(estrella(.09)), .05, .02), O, t=(.2, .3, .16), par=True, **LUJO); [bo.pieza('bota_i', B.pluma(((-.04, 0), (.04, 0), (.07, .16), (0, .3 - q * .05), (-.07, .16)), .04), '#ffffff', t=(.34, .36 - q * .06, -.04), hacia=(1, .7 - q * .3, -.6), par=True) for q in range(3)]
    tr = nuevo(*ROPA); tr.bola('traje', (0, 1.12, 0), (.35, .285, .265), M, .06, lustre=.6).capsula('traje', (0, 1.2, 0), (0, 1.36, .01), .17, .16, M, .05, lustre=.6).bola('traje2', (0, .84, 0), (.31, .22, .25), M, .08, lustre=.6); tr.par('capsula', 'manga_i', (.32, 1.24, 0), (.46, 1.1, .01), .175, .155, M, .06, lustre=.6).par('dona', 'manga_i', (.47, 1.09, .01), .15, .035, O, .01, (0, 0, 45), lustre=1); tr.par('capsula', 'media_i', (.17, .7, 0), (.19, .5, .02), .175, .155, '#5a2fa0', .03, lustre=.6)
    fa = nuevo(*ROPA)
    for i in range(10): a = 2 * math.pi * i / 10; fa.pieza('falda', B.prisma(((-.1, .06), (.1, .06), (.17, -.26), (0, -.34), (-.17, -.26)), .06, .02), ('#7a3fd0', '#9a5af0')[i % 2], t=(math.sin(a) * .29, .84, math.cos(a) * .25), giro=(-26, math.degrees(a), 0), pincel=1)
    fa.pieza('falda', B.torno(((.29, -.055), (.35, -.045), (.35, .045), (.29, .055)), 30), O, t=(0, .88, 0), esc=(1, 1, .85), **LUJO); fa.pieza('falda', B.prisma(tuple(corazon(.12)), .09, .03), L, t=(0, .88, .3), **LUJO)
    gu = nuevo(*ROPA); gu.par('capsula', 'guante_i', (.565, .99, .02), (.67, .77, .05), .135, .145, O, .02, lustre=.9).par('bola', 'guantin_i', (.7, .68, .07), (.165, .175, .165), O, .03, lustre=.9).par('capsula', 'guantin_i', (.64, .69, .15), (.6, .64, .23), .07, .065, O, .03, lustre=.9); gu.par('dona', 'guante_i', (.57, .97, .02), .135, .045, M, .01, (0, 0, 26)); gu.pieza('guante_i', B.prisma(tuple(corazon(.075)), .05, .015), M, t=(.66, .88, .17), par=True, **LUJO)
    ca = nuevo(*ROPA); tela(ca, '#5a2fa0', ((-.34, 1.34), (.34, 1.34), (.54, .95), (.78, .24), (.5, .3), (.26, .12), (0, .26), (-.26, .12), (-.5, .3), (-.78, .24), (-.54, .95))); tela(ca, O, ((.6, .8), (.78, .24), (.5, .3), (.26, .12), (0, .26), (-.26, .12), (-.5, .3), (-.78, .24), (-.6, .8), (-.68, .34), (-.5, .4), (-.26, .22), (0, .36), (.26, .22), (.5, .4), (.68, .34)), grueso=.075); ca.par('bola', 'extra_capa', (.25, 1.36, -.02), (.18, .1, .22), '#5a2fa0', .03); [ca.pieza('extra_capa', B.prisma(tuple(estrella(.09)), .06, .02), O, t=(s * .24, 1.34, .2), giro=(-20, 0, 0), **LUJO) for s in (1, -1)]
    ma = nuevo(*ROPA); an = tuple((x, y) for x, y in ((0, .06), (.12, .16), (.34, .22), (.62, .34), (.54, .02), (.42, -.17), (.22, -.2), (.07, -.09)))
    for s in (1, -1):
        V, F, N, S = B.mueve(B.dona(.26, .078, 28, 8), (0, 0, 0), (90, 0, 0), (1, .45, 1.04)); V = V + np.array((s * .29, 1.96, .62)); V[:, 2] -= (np.abs(V[:, 0]) ** 2) * .34; ma.pieza('mascara', (V, F, N, S), M, **LUJO); ma.pieza('mascara', B.prisma(((0, -.08), (.18, .04), (.4, .3), (.1, .16)), .06, .02) if s > 0 else B.espejo(B.prisma(((0, -.08), (.18, .04), (.4, .3), (.1, .16)), .06, .02)), O, t=(s * .5, 2.1, .52), giro=(0, s * 34, 0), **LUJO)
    ma.pieza('mascara', B.caja(.12, .09, .07, .03), O, t=(0, 1.98, .66), **LUJO); ma.pieza('tiara', B.torno(((.74, 0), (.8, .02), (.78, .1), (.72, .12)), 34), O, t=(0, 2.3, 0), giro=(-10, 0, 0), esc=(1, 1, .93), **LUJO); ma.pieza('tiara', B.prisma(((-.2, 0), (0, -.06), (.2, 0), (.08, .12), (0, .36), (-.08, .12)), .09, .03), O, t=(0, 2.44, .72), giro=(-12, 0, 0), **LUJO); ma.pieza('tiara', B.esfera(.075, 12), L, t=(0, 2.5, .78), **LUJO)
    em = nuevo(*ROPA); em.pieza('collar', B.prisma(tuple(estrella(.2, .55)), .05, .02), '#ffffff', t=(0, 1.14, .275), **LUJO); em.pieza('collar', B.prisma(tuple(estrella(.155, .55)), .09, .03), L, t=(0, 1.14, .285), **LUJO)
    ar = nuevo(*ROPA); ar.pieza('arma', B.cilindro(.04, .5, .05, 12), M, t=(-.7, .7, .22), giro=(78, 0, 0), **LUJO); ar.pieza('arma', B.dona(.09, .03, 16, 8), O, t=(-.7, .75, .48), giro=(78, 0, 0), **LUJO); ar.pieza('arma', B.prisma(((.05, 0), (-.2, .5), (-.02, .46), (-.13, .98), (.2, .36), (.02, .4), (.15, 0)), .09, .03), ('#8af4ff', 1), t=(-.72, .76, .5), giro=(74, 0, 0), **LUJO)
    return [(cu, 8600), (bo, 1500), (tr, 2200), (fa, 0), (gu, 1700), (ca, 500), (ma, 0), (em, 0), (ar, 0)], dict(nombre='superheroína', grieta='#8af4ff')


def radiante():
    R, R2, O, L = '#ff7ab8', '#ffd0e6', '#ffd25a', ('#fff0fa', .5); cu = nina(CANELA, '#a0407a', '#ffb0d8', '#4a2418', 'chongo', '#ffffff', '#3a1a14')
    tr = nuevo(*ROPA); tr.bola('traje', (0, 1.12, 0), (.345, .28, .26), R, .06, lustre=.9).bola('traje2', (0, .86, 0), (.3, .19, .245), R, .1, lustre=.9); tr.par('capsula', 'traje', (.15, 1.2, .1), (.18, 1.34, -.02), .055, .05, R2, .02, lustre=.9); [tr.pieza('traje', B.esfera(.035, 8), O, t=(x, y, z), **LUJO) for x, y, z in ((0, 1.26, .24), (.09, 1.24, .245), (-.09, 1.24, .245), (.17, 1.2, .23), (-.17, 1.2, .23), (0, 1.16, .27), (0, 1.06, .275))]
    tu = nuevo(*ROPA)
    for ang, lar, y, col in ((-80, .5, .93, '#ffffff'), (-66, .54, .9, '#ffc4e0'), (-52, .52, .87, R2), (-37, .46, .84, '#ffffff')):
        n = 14; fase = (ang // 2) % 2 * .5
        for j in range(n): a = 2 * math.pi * (j + fase) / n; tu.pieza('falda', B.prisma(((-.05, .02), (.05, .02), (.13, -lar * .7), (.09, -lar * .94), (0, -lar), (-.09, -lar * .94), (-.13, -lar * .7)), .05, .02), col, t=(math.sin(a) * .24, y, math.cos(a) * .22), giro=(ang, math.degrees(a), 0), pincel=1)
    [tu.pieza('falda', B.prisma(tuple(estrella(.05, .5)), .03, .01), O, t=(math.sin(a) * .56, .9, math.cos(a) * .54), giro=(-72, math.degrees(a), 0), **LUJO) for a in (2 * math.pi * i / 12 for i in range(12))]; tu.dona('falda', (0, .92, 0), .27, .05, O, .01, lustre=1); tu.pieza('falda', B.prisma(((0, 0), (.24, .14), (.28, -.1), (.06, -.04), (.16, -.4), (0, -.1), (-.16, -.4), (-.06, -.04), (-.28, -.1), (-.24, .14)), .08, .03), '#ff4a9a', t=(0, .95, -.3), **LUJO)
    za = nuevo(*ROPA); za.par('bola', 'botin_i', (.21, .125, .08), (.2, .155, .31), '#ff5aa0', .04, lustre=1).par('bola', 'botin_i', (.21, .1, .33), (.12, .09, .12), '#ff9ac8', .04, lustre=1); [za.par('dona', 'bota_i', (.195, .24 + i * .09, .01), .135, .026, '#ff5aa0', .005, (14 * (-1) ** i, 0, 0), lustre=1) for i in range(3)]; za.pieza('bota_i', B.prisma(((0, 0), (.13, .09), (.14, -.07), (0, 0), (-.14, -.07), (-.13, .09)), .05, .015) if 0 else B.prisma(tuple(corazon(.08)), .05, .02), '#ffffff', t=(.2, .36, .15), par=True, **LUJO)
    al = nuevo(*ROPA); a1 = ((0, 0), (.1, .5), (.42, 1.02), (.9, 1.28), (1.34, 1.12), (1.4, .72), (1.08, .34), (.5, .06)); a2 = ((0, .02), (.5, -.02), (1.0, -.1), (1.12, -.5), (.82, -.88), (.44, -.84), (.16, -.4)); g = (0, 24, 0); q = (.08, 1.22, -.32)
    al.pieza('ala_i', B.prisma(a1, .05, .02), '#5a2f9c', t=q, giro=g, par=True); al.pieza('ala_i', B.prisma(a2, .05, .02), '#5a2f9c', t=q, giro=g, par=True); chico = lambda f, k, c0: tuple(((x - c0[0]) * k + c0[0], (y - c0[1]) * k + c0[1]) for x, y in f)
    for f, c0, cs in ((a1, (.72, .68), (('#ff7ad0', .35), ('#ffb0e8', .45), ('#fff0b0', .6))), (a2, (.64, -.4), (('#5ac8ff', .35), ('#a8f0ff', .45), ('#fff0b0', .6)))): [al.pieza('ala_i', B.prisma(chico(f, k, c0), .07 + i * .02, .02), cs[i], t=q, giro=g, par=True, lustre=1) for i, k in enumerate((.86, .62, .3))]
    al.pieza('ala_i', B.torno(((.05, 0), (.03, 1.2), (0, 1.5)), 8), O, t=(.1, 1.22, -.3), hacia=(.72, 1, -.34), par=True, **LUJO)
    co = nuevo(*ROPA); corona2(co, O); li = nuevo(*ROPA); li.pieza('arma', B.cilindro(.03, .5), O, t=(-.7, .72, .3), giro=(78, 0, 0), **LUJO); [li.curva('arma', [(-.7, .78, .54), (-.98, 1.0, .8), (-.6, 1.3, .94), (-1.0, 1.62, .9), (-.62, 1.94, .72), (-.9, 2.2, .5)], [.05, .06, .065, .06, .05, .02], '#ff4a9a', .01, lustre=1)]; li.pieza('arma', B.prisma(tuple(estrella(.13)), .07, .02), O, t=(-.7, .8, .58), **LUJO)
    fl = nuevo(*ROPA); [(fl.pieza('mascara', B.esfera(.055, 10), O, t=(x, y, z)), [fl.pieza('mascara', B.esfera(.055, 8), col, t=(x + math.cos(w) * .085, y + math.sin(w) * .085, z + .01), esc=(1, 1, .6)) for w in (2 * math.pi * i / 5 for i in range(5))]) for x, y, z, col in ((.36, 2.7, .1, '#ffffff'), (-.36, 2.7, .1, '#ff9ac8'), (.26, 2.92, .1, '#ff9ac8'), (-.24, 2.94, .1, '#ffffff'), (0, 3.06, .16, '#c8a0ff'))]; fl.dona('collar', (0, 1.4, .02), .16, .03, O, .005, lustre=1); fl.pieza('collar', B.prisma(tuple(corazon(.08)), .06, .02), ('#ff4a8a', .5), t=(0, 1.3, .2), giro=(-24, 0, 0), **LUJO)
    [fl.pieza('guantin_i', B.dona(.12, .03, 18, 8), O, t=(.665, .79, .05), giro=(0, 0, 26), par=True, **LUJO)]
    return [(cu, 8600), (tr, 1300), (tu, 500), (za, 1200), (al, 0), (co, 0), (fl, 400), (li, 500)], dict(nombre='bailarina radiante', grieta='#ffb0e0')


def corona2(c, O):
    c.pieza('tiara', B.torno(((.6, 0), (.66, .02), (.64, .11), (.58, .12)), 34), O, t=(0, 2.44, .05), giro=(-10, 0, 0), **LUJO)
    for i, a in enumerate(range(-75, 76, 25)):
        r = math.radians(a); h = .42 - abs(i - 3) * .07; q = (math.sin(r) * .62, 2.52 + .11 * math.cos(r) - .06, .05 + math.cos(r) * .61); c.pieza('tiara', B.prisma(((-.085, 0), (.085, 0), (.045, h * .5), (0, h), (-.045, h * .5)), .05, .015), O, t=q, giro=(-8, a, 0), **LUJO); c.pieza('tiara', B.esfera(.05, 10), (('#ff8ad0', '#8af0ff')[i % 2], .6), t=(q[0], q[1] + h, q[2]), **LUJO)
    c.pieza('tiara', B.prisma(tuple(corazon(.1)), .07, .02), ('#ff4a9a', .5), t=(0, 2.58, .7), giro=(-10, 0, 0), **LUJO)


HEROES = {f.__name__: f for f in (condor, buho, centella, gecko, cuarzo, turbo, jaguar, quetzal, marea, ajolote, heroina, radiante)}
if __name__ == '__main__':
    for n in sys.argv[1:] or HEROES:
        ps, x = HEROES[n](); print(n, junta(f'../public/modelos/{n}.mag', ps, **{'grieta': '#ffe27a', **x}), flush=True)
