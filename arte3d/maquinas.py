"""Más piezas del Taller: autos, máquinas de construcción y naves, cada una con su propia silueta."""
import sys
from coleccion import *
from coleccion import _auto

aro_z = (90, 0, 0)   # un torno acostado mira hacia adelante
aro_x = (0, 0, 90)   # un torno acostado mira hacia un lado


def cada(c, h, m, color, q, giro=(0, 0, 0), **k):
    """La misma pieza en los dos lados."""
    for s in (1, -1): c.mas(h, m, color, (s * q[0], q[1], q[2]), (giro[0], s * giro[1], s * giro[2]), **k)


def orugas(c, h, x, largo, alto=.7, ancho=.44, color='#5a6484', aro=O):
    n = int(largo / .21)
    for s in (1, -1):
        c.mas(h, B.caja(ancho, alto, largo, alto * .44, seg=5), K, (s * x, alto / 2, 0), pincel=.8, lustre=.2)
        for i in range(n):
            z = (i - (n - 1) / 2) * .2
            if abs(z) < largo / 2 - alto * .3: [c.mas(h, B.caja(ancho + .06, .07, .13, .02), '#3d3a60', (s * x, y, z)) for y in (alto + .01, .02)]
        for z in np.linspace(-largo / 2 + alto * .5, largo / 2 - alto * .5, 4): c.mas(h, B.cilindro(alto * .34, ancho + .07), color, (s * x, alto / 2, z), aro_x); c.mas(h, B.cilindro(alto * .15, ancho + .12), aro, (s * x, alto / 2, z), aro_x)


def cabina(c, h, x, y, z, w, a, f, color, techo=None):
    """Cabina de vidrio con postes."""
    c.mas(h, B.caja(w * .92, a * .94, f * .92, .06), V, (x, y + a / 2, z), lustre=1)
    for i in (1, -1):
        for j in (1, -1): c.mas(h, B.caja(.09, a, .09, .02), color, (x + i * w * .46, y + a / 2, z + j * f * .46))
    c.mas(h, B.caja(w * 1.12, .13, f * 1.14, .05), techo or color, (x, y + a + .04, z)); c.mas(h, B.caja(w * 1.02, .2, f * 1.02, .05), color, (x, y + .06, z))


# ── Autos ──
def redondo():
    """Auto redondito de los años sesenta: todo son curvas."""
    A = '#1fa895'; c = Cosa(chasis=(0, .3, 0), ruedas=(0, .4, 0), cabina=(0, .9, 0), detalles=(0, .5, 0))
    c.mas('chasis', B.esfera(1, 30), A, (0, .72, 0), esc=(.72, .56, 1.62), lustre=1); c.mas('cabina', B.esfera(1, 30), A, (0, 1.02, -.1), esc=(.66, .82, .98), lustre=1)
    c.mas('cabina', B.esfera(1, 32, .2), V, (0, 1.02, -.1), esc=(.7, .81, .72), lustre=1); c.mas('cabina', B.esfera(1, 32, .2), V, (0, 1.02, -.1), esc=(.5, .81, 1.04), lustre=1); c.mas('cabina', B.esfera(1, 32, .74), A, (0, 1.02, -.1), esc=(.72, .84, 1.05), lustre=1)
    cada(c, 'cabina', B.caja(.09, .7, .1, .03), A, (.62, 1.2, -.08), (0, 0, 20))
    for z in (1.02, -1.0): cada(c, 'chasis', B.torno(((.0, -.24), (.5, -.22), (.56, 0), (.5, .22), (0, .24)), 24), A, (.68, .46, z), aro_x, lustre=1); llanta(c, 'ruedas', .76, z, .38, .3, W, 0)
    cada(c, 'chasis', B.caja(.26, .1, 1.1, .05), K, (.74, .3, 0)); foco(c, 'detalles', .52, .84, 1.42, .16)
    for z, g in ((1.68, 1), (-1.68, -1)): c.mas('detalles', B.caja(1.5, .1, .12, .05), ACERO, (0, .42, z), lustre=1); cada(c, 'detalles', B.caja(.08, .24, .1, .03), ACERO, (.34, .48, z + g * .03), lustre=1)
    [c.mas('detalles', B.caja(.5, .03, .04, .01), K, (0, .92 + i * .07, -1.5 + i * .05)) for i in range(4)]; c.mas('detalles', B.prisma(tuple(ovalo(.26, .1)), .06, .02), W, (0, 1.24, 1.02), (-68, 0, 0)); c.mas('detalles', B.prisma(tuple(estrella(.12, .45)), .05, .01), O, (0, .98, 1.4), (-34, 0, 0), lustre=1)
    cada(c, 'detalles', B.esfera(.1, 12), ('#ff5a3a', 1), (.5, .84, -1.42)); c.mas('detalles', B.caja(.9, .05, .5, .02), ACERO, (0, 1.88, -.15), lustre=1); c.mas('detalles', B.caja(.62, .28, .42, .06), '#c98a4a', (-.08, 2.02, -.15)); [c.mas('detalles', B.caja(.07, .3, .44, .02), '#7a4a28', (x, 2.02, -.15)) for x in (-.26, .1)]
    return c, dict(nombre='auto redondo')


def combi():
    """Camioneta playera de dos colores, con tablas de surf."""
    A = '#ff8a4a'; c = Cosa(chasis=(0, .3, 0), ruedas=(0, .4, 0), cabina=(0, 1.2, 0), detalles=(0, 1.9, 0))
    perfil(c, 'chasis', ((-1.75, .3), (1.6, .3), (1.78, .5), (1.76, 1.02), (-1.78, 1.02)), 1.6, A, b=.16, lustre=1); perfil(c, 'cabina', ((-1.76, 1.0), (1.74, 1.0), (1.42, 1.86), (1.2, 1.98), (-1.62, 1.98), (-1.76, 1.8)), 1.52, W, b=.16, lustre=1)
    c.mas('cabina', B.prisma(((-.62, 1.02), (0, .6), (.62, 1.02)), .1, .03), W, (0, .02, 1.75), lustre=1); c.mas('detalles', B.torno(((.13, -.03), (.17, 0), (.13, .03)), 22), ACERO, (0, .84, 1.84), aro_z, lustre=1)
    for x in (-.33, .33): c.mas('cabina', B.caja(.58, .46, .06, .06), V, (x, 1.46, 1.63), (-20, 0, 0), lustre=1)
    for z in (1.0, .3, -.4, -1.1): cada(c, 'cabina', B.caja(.06, .4, .54, .06), V, (.76, 1.5, z), lustre=1)
    c.mas('cabina', B.caja(1.1, .42, .06, .06), V, (0, 1.5, -1.76), lustre=1); foco(c, 'detalles', .56, .72, 1.76, .15)
    llanta(c, 'ruedas', .72, 1.05, .38, .3, W, 0); llanta(c, 'ruedas', .72, -1.1, .38, .3, W, 0)
    for z in (1.86, -1.84): c.mas('detalles', B.caja(1.64, .12, .1, .05), ACERO, (0, .42, z), lustre=1)
    [c.mas('detalles', B.caja(1.3, .06, .06, .02), ACERO, (0, 2.06, z), lustre=1) for z in (.8, -.9)]
    for x, col, r in ((-.34, '#5ad0e0', '#ffe066'), (.3, '#ff6a9a', '#ffffff')): c.mas('detalles', B.prisma(tuple((a, b) for a, b in ovalo(.25, 1.35, 26)), .08, .03), col, (x, 2.14, -.05), (90, 0, 0), lustre=1); c.mas('detalles', B.prisma(tuple(ovalo(.05, 1.2, 20)), .1, .02), r, (x, 2.14, -.05), (90, 0, 0))
    cada(c, 'detalles', B.prisma(tuple(estrella(.2, .6, 6)), .05, .01), '#ffe066', (.81, .7, -.05), (0, 90, 0)); return c, dict(nombre='camioneta playera')


def gigante():
    """Camioneta sobre llantas gigantes."""
    A = '#7a4af0'; c = Cosa(chasis=(0, 1.0, 0), ruedas=(0, .9, 0), cabina=(0, 1.9, 0), detalles=(0, 1.9, 0))
    for z in (1.12, -1.12): llanta(c, 'ruedas', 1.05, z, .92, .72, '#8aff5a', 6, 16); c.mas('chasis', B.cilindro(.13, 1.6), ACERO, (0, .92, z), aro_x, lustre=1); [c.mas('chasis', B.torno(tuple((.1 if i % 2 else .15, i * .07) for i in range(10)), 12), '#ff5a5a', (s * .5, 1.0, z * .86), (0, 0, s * 8)) for s in (1, -1)]
    c.mas('chasis', B.caja(.9, .24, 2.9, .06), K, (0, 1.22, 0)); perfil(c, 'cabina', ((-1.75, 1.55), (1.72, 1.55), (1.8, 1.8), (1.7, 2.1), (.62, 2.2), (-1.78, 2.2)), 1.5, A, b=.1, lustre=1)
    perfil(c, 'cabina', ((-.62, 2.16), (.72, 2.16), (.36, 2.76), (-.5, 2.8)), 1.24, A, b=.1, lustre=1); perfil(c, 'cabina', ((-.5, 2.24), (.62, 2.24), (.32, 2.66), (-.42, 2.68)), 1.28, V, b=.03, lustre=1); c.mas('cabina', B.caja(1.2, .08, .9, .03), K, (0, 2.2, -1.2))
    for s in (1, -1):
        c.mas('detalles', B.prisma(((-1.3, 0), (.9, -.02), (1.5, .16), (.8, .1), (.95, .3), (.3, .14), (.4, .42), (-.2, .18), (-.2, .46), (-.7, .2), (-1.3, .3)), .06, .01), '#ffb02e', (s * .76, 1.68, .1), LADO); c.mas('detalles', B.cilindro(.09, .9), ACERO, (s * .5, 2.5, -.72), lustre=1); c.mas('detalles', B.cilindro(.11, .1), K, (s * .5, 2.96, -.72))
    for x in (-.45, -.15, .15, .45): c.mas('detalles', B.cilindro(.12, .1), K, (x, 2.92, .22), aro_z); c.mas('detalles', B.esfera(.1, 12), ('#fff6b8', 1), (x, 2.92, .28), esc=(1, 1, .5))
    c.mas('detalles', B.caja(1.0, .22, .08, .03), K, (0, 1.86, 1.78)); [c.mas('detalles', B.cono(.06, .16, 6), W, (x, 1.95, 1.84), (180, 0, 0)) for x in (-.36, -.18, 0, .18, .36)]
    cada(c, 'detalles', B.prisma(tuple(ojo_malo(.2, .15)), .06, .01), ('#ffe066', 1), (.5, 2.06, 1.76)); return c, dict(nombre='camioneta gigante')


def hotrod():
    """Carro clásico con el motor de fuera, chaparro adelante y alto atrás."""
    A = '#ff6a1f'; c = Cosa(chasis=(0, .3, 0), ruedas=(0, .4, 0), cabina=(0, 1.0, -.5), detalles=(0, .8, .8))
    perfil(c, 'chasis', ((-1.5, .42), (1.7, .34), (1.7, .44), (.1, .62), (-1.5, .74)), .7, K, b=.05); perfil(c, 'cabina', ((-1.55, .55), (.2, .55), (.24, 1.0), (.16, 1.12), (-1.3, 1.1), (-1.62, .9)), 1.24, A, b=.12, lustre=1)
    perfil(c, 'cabina', ((-1.05, 1.08), (.1, 1.08), (-.02, 1.58), (-.16, 1.68), (-.9, 1.68), (-1.02, 1.55)), 1.12, A, b=.1, lustre=1); perfil(c, 'cabina', ((-.9, 1.16), (.12, 1.16), (0, 1.54), (-.84, 1.54)), 1.0, V, b=.03, lustre=1); cada(c, 'cabina', B.caja(.05, .32, .6, .05), V, (.55, 1.34, -.46), lustre=1)
    c.mas('chasis', B.caja(.56, .7, .16, .06, arriba=.8), A, (0, .82, 1.5), lustre=1); [c.mas('chasis', B.caja(.045, .54, .05, .01), ACERO, (x, .82, 1.59), lustre=1) for x in (-.16, -.08, 0, .08, .16)]
    c.mas('detalles', B.caja(.5, .4, .9, .05), G, (0, .82, .86)); cada(c, 'detalles', B.caja(.2, .16, .84, .05), O, (.24, 1.04, .86), (0, 0, -34), lustre=1); c.mas('detalles', B.caja(.26, .24, .6, .06), ACERO, (0, 1.18, .86), lustre=1); [c.mas('detalles', B.cilindro(.1, .18, .13), O, (0, 1.38, z), lustre=1) for z in (.68, .9, 1.12)]
    for z in (.56, .76, .96, 1.16): cada(c, 'detalles', B.cilindro(.05, .5), ACERO, (.44, .72, z), (0, 0, 60), lustre=1)
    cada(c, 'detalles', B.cilindro(.09, 1.9), ACERO, (.66, .46, .1), aro_z, lustre=1); llanta(c, 'ruedas', .72, 1.5, .34, .2, O, 8); llanta(c, 'ruedas', .84, -1.05, .56, .48, O, 6); foco(c, 'detalles', .42, .84, 1.5, .13)
    for s in (1, -1): c.mas('detalles', B.prisma(((-.7, 0), (.6, .02), (.2, .14), (.3, .3), (-.1, .2), (-.1, .4), (-.7, .24)), .05, .01), '#ffe066', (s * .63, .66, -.5), LADO)
    return c, dict(nombre='clásico de motor')


def convertible():
    """Convertible largo de los cincuenta, con aletas de cohete."""
    A = '#ff7ab0'; c = Cosa(chasis=(0, .3, 0), ruedas=(0, .4, 0), cabina=(0, .8, 0), detalles=(0, .5, 0))
    perfil(c, 'chasis', ((-2.2, .34), (2.1, .3), (2.2, .5), (2.05, .82), (.7, .88), (.62, .74), (-.86, .74), (-.94, .9), (-2.2, .86)), 1.66, A, b=.1, lustre=1); perfil(c, 'chasis', ((-2.1, .42), (2.1, .4), (2.1, .5), (-2.1, .56)), 1.72, W, b=.02, lustre=1)
    for s in (1, -1):
        c.mas('detalles', B.prisma(((-2.42, .8), (-.6, .84), (-1.5, 1.02), (-2.3, 1.42)), .13, .04), A, (s * .74, 0, 0), LADO, lustre=1); [c.mas('detalles', B.torno(((.0, -.1), (.08, -.06), (.07, 0), (0, .16)), 14), ('#ff3a4a', 1), (s * .74, 1.12 - i * .18, -2.28), (-90, 0, 0)) for i in (0, 1)]
        for z in (1.35, -1.35): c.mas('chasis', B.cilindro(.46, .06, lados=26), K, (s * .82, .4, z), aro_x)
    c.mas('cabina', B.caja(1.36, .44, .06, .06), V, (0, 1.12, .72), (-26, 0, 0), lustre=1); c.mas('cabina', B.caja(1.44, .06, .08, .02), ACERO, (0, 1.32, .62), (-26, 0, 0), lustre=1)
    for z in (.1, -.66): c.mas('cabina', B.caja(1.3, .2, .42, .08), W, (0, .82, z)); c.mas('cabina', B.caja(1.3, .5, .14, .07), W, (0, 1.02, z - .24), (-10, 0, 0))
    c.mas('cabina', B.dona(.18, .035, 20, 8), '#7a4a28', (-.34, 1.04, .42), (-40, 0, 0)); c.mas('detalles', B.caja(1.5, .3, .12, .06), ACERO, (0, .5, 2.14), lustre=1); [c.mas('detalles', B.caja(.06, .2, .06, .02), K, (x, .5, 2.2)) for x in (-.4, -.24, -.08, .08, .24, .4)]
    foco(c, 'detalles', .66, .7, 2.1, .12); c.mas('detalles', B.caja(1.7, .12, .16, .05), ACERO, (0, .38, -2.2), lustre=1); llanta(c, 'ruedas', .76, 1.35, .38, .26, W, 0); llanta(c, 'ruedas', .76, -1.35, .38, .26, W, 0)
    return c, dict(nombre='convertible de aletas')


def bomberos():
    A = '#e8302f'; c = Cosa(chasis=(0, .5, 0), ruedas=(0, .4, 0), cabina=(0, 1.2, 1.5), escalera=(0, 2.1, -1.5), luces=(0, 2.3, 1.4))
    c.mas('chasis', B.caja(1.5, .24, 5.0, .06), G, (0, .58, -.2)); c.mas('chasis', B.caja(1.66, 1.15, 3.1, .08), A, (0, 1.24, -1.05), lustre=1); c.mas('cabina', B.caja(1.62, 1.5, 1.6, .16, arriba=.94), A, (0, 1.4, 1.5), lustre=1)
    c.mas('chasis', B.caja(1.7, .14, 3.14, .03), W, (0, 1.0, -1.05)); c.mas('cabina', B.caja(1.66, .14, 1.64, .05), W, (0, 1.0, 1.5)); c.mas('cabina', B.caja(1.3, .56, .1, .07), V, (0, 1.72, 2.28), (-4, 0, 0), lustre=1)
    for z in (1.86, 1.16): cada(c, 'cabina', B.caja(.08, .5, .5, .06), V, (.79, 1.72, z), lustre=1)
    for z in (-.1, -.95, -1.8): cada(c, 'chasis', B.caja(.06, .52, .66, .03), ACERO, (.84, 1.46, z), lustre=1); [cada(c, 'chasis', B.caja(.08, .04, .6, .01), G, (.85, 1.3 + i * .11, z)) for i in range(4)]
    cada(c, 'chasis', B.dona(.2, .07, 20, 8), O, (.88, 1.14, .38), aro_x); llanta(c, 'ruedas', .74, 1.55, .44, .34, ACERO, 6); llanta(c, 'ruedas', .74, -1.35, .44, .44, ACERO, 6)
    cada(c, 'escalera', B.caja(.08, .14, 3.9, .03), ACERO, (.3, 2.24, -.75), (-7, 0, 0), lustre=1); [c.mas('escalera', B.cilindro(.035, .6, lados=8), W, (0, 2.24 + (z + .75) * .123, z), aro_x) for z in np.linspace(-2.5, 1.0, 11)]; c.mas('escalera', B.cilindro(.42, .3, .34), G, (0, 1.95, -2.1)); c.mas('escalera', B.caja(.76, .4, .5, .05), W, (0, 2.62, 1.32)); c.mas('escalera', B.cilindro(.07, .5), O, (0, 2.78, 1.66), (70, 0, 0), lustre=1)
    c.mas('luces', B.caja(1.2, .1, .3, .03), K, (0, 2.18, 1.9)); [c.mas('luces', B.torno(((.12, 0), (.12, .1), (0, .2)), 14), (col, 1), (x, 2.22, 1.9), lustre=1) for x, col in ((-.44, '#ff4a4a'), (0, '#ffffff'), (.44, '#4a8aff'))]
    c.mas('cabina', B.caja(1.1, .3, .08, .04), ACERO, (0, 1.12, 2.32), lustre=1); foco(c, 'cabina', .62, .86, 2.32, .12); c.mas('cabina', B.caja(1.7, .2, .2, .06), W, (0, .6, 2.36), lustre=1); return c, dict(nombre='camión de bomberos')


def patrulla():
    """Patrulla alta de persecución: blanco y negro, barra de luces y defensa."""
    c = _auto('#f4f7ff', ((-1.5, .96), (.62, .96), (.24, 1.5), (-1.3, 1.54)), ((-1.8, .36), (1.8, .36), (1.88, .6), (1.78, .92), (.72, 1.02), (-1.8, 1.04), (-1.86, .7)), ((-1.32, 1.04), (.5, 1.02), (.2, 1.42), (-1.2, 1.45)), 1.66, rin=ACERO, r=.44, w=.36)
    for z in (1.32, -1.38): perfil(c, 'detalles', ((z - .5, .4), (z + .48, .4), (z + .5, .9), (z - .46, 1.0)), 1.7, '#2a3f8a', b=.05, lustre=1)
    cada(c, 'detalles', B.prisma(tuple(estrella(.24, .55, 6)), .06, .01), O, (.85, .72, -.05), (0, 90, 0), lustre=1); c.mas('detalles', B.caja(1.2, .1, .3, .04), K, (0, 1.6, -.35))
    for x, col in ((-.4, '#ff3a4a'), (.4, '#3a7aff')): c.mas('detalles', B.caja(.5, .18, .3, .07), (col, 1), (x, 1.72, -.35), lustre=1)
    c.mas('detalles', B.caja(1.3, .1, .1, .04), K, (0, .92, 2.02)); cada(c, 'detalles', B.caja(.1, .6, .12, .04), K, (.42, .66, 2.0)); c.mas('detalles', B.caja(1.76, .16, .2, .06), K, (0, .4, 1.9)); foco(c, 'detalles', .62, .76, 1.86, .13); c.mas('detalles', B.cilindro(.015, .8, lados=6), K, (.5, 1.9, -1.2), (-14, 0, 0)); return c, dict(nombre='patrulla')


def helados():
    """Camioncito de helados con un cono gigante en el techo."""
    A = '#ffd0e4'; c = Cosa(chasis=(0, .3, 0), ruedas=(0, .4, 0), cabina=(0, 1.1, 1.3), detalles=(0, 1.5, 0), cono_=(0, 2.4, -.5))
    c.mas('chasis', B.caja(1.66, 1.75, 2.7, .14), W, (0, 1.32, -.5), lustre=.8); c.mas('chasis', B.caja(1.7, .5, 2.74, .1), A, (0, .66, -.5), lustre=1); perfil(c, 'cabina', ((.7, .42), (1.95, .42), (2.0, .95), (1.5, 1.1), (1.15, 1.9), (.7, 1.95)), 1.56, A, b=.12, lustre=1); perfil(c, 'cabina', ((.78, 1.16), (1.46, 1.14), (1.14, 1.78), (.78, 1.8)), 1.6, V, b=.03, lustre=1); c.mas('cabina', B.caja(1.2, .62, .06, .05), V, (0, 1.5, 1.37), (-24, 0, 0), lustre=1)
    for s in (1, -1):
        c.mas('detalles', B.caja(.08, .66, 1.5, .04), '#ffb07a', (s * .82, 1.5, -.6)); c.mas('detalles', B.caja(.1, .52, 1.34, .03), '#7a3a5a', (s * .82, 1.52, -.6)); c.mas('detalles', B.caja(.4, .07, 1.6, .03), W, (s * .98, 1.18, -.6))
        for i in range(8): c.mas('detalles', B.caja(.62, .07, .21, .02), ('#ff6a9a', W)[i % 2], (s * 1.06, 1.88, -1.34 + i * .21), (0, 0, -s * 24))
        [c.mas('detalles', B.cono(.09, .24, 10), '#e0a050', (s * .92, 1.44, z), (180, 0, 0)) or c.mas('detalles', B.esfera(.11, 12), col, (s * .92, 1.48, z)) for z, col in ((-.95, '#8a5a3a'), (-.6, '#ff9ac0'), (-.25, '#a8f0cc'))]
    c.mas('cono_', B.torno(((.05, 0), (.34, .8), (.4, .84), (.4, .92), (.3, .92)), 20), '#e8a850', (0, 2.2, -.5)); [c.mas('cono_', B.dona(.12 + i * .1, .02, 20, 6), '#b87a30', (0, 2.44 + i * .2, -.5), (0, 0, 0)) for i in range(3)]
    for i, (r, y, col) in enumerate(((.46, 3.28, '#ff9ac8'), (.38, 3.72, '#fff3d8'), (.28, 4.06, '#8a5a3a'))): c.mas('cono_', B.esfera(r, 20), col, (0, y, -.5), esc=(1, .8, 1), lustre=1)
    c.mas('cono_', B.esfera(.12, 14), '#e8203a', (0, 4.34, -.5), lustre=1); [c.mas('cono_', B.caja(.04, .12, .04, .01), ('#5ad0ff', '#ffe066', '#8aff8a')[i % 3], (S(i * 51) * .44, 3.42 + (i % 2) * .08, -.5 + C(i * 51) * .44), (i * 40, i * 30, 40)) for i in range(7)]
    llanta(c, 'ruedas', .7, 1.35, .38, .3, W, 0); llanta(c, 'ruedas', .7, -1.2, .38, .34, W, 0); foco(c, 'cabina', .56, .76, 1.98, .14); c.mas('cabina', B.caja(1.62, .12, .12, .05), ACERO, (0, .46, 2.02), lustre=1); return c, dict(nombre='camión de helados')


# ── Construcción ──
def aplanadora():
    A = '#ffb51f'; c = Cosa(rodillo=(0, .75, 1.35), chasis=(0, .8, 0), ruedas=(0, .7, -1.2), cabina=(0, 1.5, -.3))
    c.mas('rodillo', B.torno(((.3, -.86), (.7, -.86), (.78, -.8), (.78, .8), (.7, .86), (.3, .86)), 34), ACERO, (0, .78, 1.45), aro_x, lustre=1, pincel=.6); cada(c, 'rodillo', B.cilindro(.42, .06), O, (.88, .78, 1.45), aro_x); [c.mas('rodillo', B.dona(.785, .015, 34, 6), G, (x, .78, 1.45), aro_x) for x in (-.4, 0, .4)]
    cada(c, 'chasis', B.caja(.14, .3, 1.7, .05), A, (.98, .86, .95)); c.mas('chasis', B.caja(2.1, .26, .3, .06), A, (0, 1.0, .34)); perfil(c, 'chasis', ((-1.95, .7), (.3, .7), (.3, 1.25), (-.5, 1.4), (-1.8, 1.5), (-2.0, 1.2)), 1.3, A, b=.1, pincel=.6); [c.mas('chasis', B.caja(1.0, .05, .06, .01), K, (0, .9 + i * .1, -1.98)) for i in range(5)]
    llanta(c, 'ruedas', .82, -1.2, .7, .5, O, 6, 12); cabina(c, 'cabina', 0, 1.4, -.35, 1.1, 1.05, 1.0, A, '#e8791a'); c.mas('cabina', B.torno(((.1, 0), (.1, .1), (0, .22)), 14), ('#ff7a2b', 1), (0, 2.56, -.35)); c.mas('chasis', B.cilindro(.08, .7), G, (.4, 1.8, -1.5)); foco(c, 'cabina', .4, 2.36, .26, .11); return c, dict(nombre='aplanadora')


def bulldozer():
    A = '#ffc21a'; c = Cosa(orugas_=(0, .4, 0), chasis=(0, .8, 0), cabina=(0, 1.5, -.6), hoja=(0, .6, 1.0), garra=(0, .8, -1.4)); orugas(c, 'orugas_', .82, 2.9, .84, .5)
    perfil(c, 'chasis', ((-1.25, .5), (1.2, .5), (1.28, .9), (1.2, 1.5), (-.2, 1.58), (-1.25, 1.5)), 1.1, A, b=.1, pincel=.6); [c.mas('chasis', B.caja(.8, .05, .06, .01), K, (0, .76 + i * .12, 1.26)) for i in range(6)]; cabina(c, 'cabina', 0, 1.5, -.62, 1.12, .95, 1.05, A, K)
    c.mas('chasis', B.cilindro(.09, .8), G, (.3, 1.9, .6)); c.mas('chasis', B.cilindro(.11, .1), K, (.3, 2.3, .6))
    n = 9; [c.mas('hoja', B.caja(2.7, .2, .09, .02), ACERO if i < n - 1 else '#8a94b4', (0, .1 + i * .15, 1.86 + .22 * ((i - 4) / 4) ** 2), ((i - 4) * -14, 0, 0), lustre=.9) for i in range(n)]; cada(c, 'hoja', B.caja(.08, 1.4, .4, .03), A, (1.34, .74, 1.86)); cada(c, 'hoja', B.caja(.16, .2, 2.0, .05), A, (1.16, .5, .9)); cada(c, 'hoja', B.cilindro(.07, 1.0), W, (.42, 1.05, 1.42), (64, 0, 0), lustre=1)
    [c.mas('hoja', B.esfera(.26, 12), ('#a8743a', '#8a5a2c')[i % 2], (-.9 + i * .45, .18 + (i % 2) * .08, 2.16), pincel=1, esc=(1, .8, .8)) for i in range(5)]
    c.mas('garra', B.caja(1.2, .2, .3, .05), G, (0, .96, -1.5)); [c.mas('garra', B.prisma(((-.1, .1), (.12, .1), (.04, -.7), (-.24, -.9), (-.1, -.55)), .12, .03), ACERO, (x, .95, -1.62), (0, 90, 0)) for x in (-.44, 0, .44)]; foco(c, 'cabina', .42, 2.4, .02, .11); return c, dict(nombre='bulldozer')


def revolvedora():
    A = '#3f8af0'; c = Cosa(chasis=(0, .5, 0), ruedas=(0, .4, 0), cabina=(0, 1.2, 1.7), tambor=(0, 1.7, -.6), canal=(0, 1.6, -2.1))
    c.mas('chasis', B.caja(.9, .24, 4.6, .06), K, (0, .66, -.1)); c.mas('cabina', B.caja(1.5, 1.5, 1.15, .14, arriba=.92), W, (0, 1.44, 1.72), lustre=1); c.mas('cabina', B.caja(1.54, .34, 1.2, .08), A, (0, .92, 1.72), lustre=1); c.mas('cabina', B.caja(1.22, .56, .08, .07), V, (0, 1.74, 2.26), (-4, 0, 0), lustre=1); cada(c, 'cabina', B.caja(.08, .5, .6, .06), V, (.71, 1.74, 1.76), lustre=1)
    P = ((.2, -1.45), (.5, -1.3), (.98, -.3), (1.0, .35), (.6, 1.05), (.25, 1.15)); c.mas('tambor', B.torno(P, 30), W, (0, 1.86, -.72), (72, 0, 0), lustre=.8)
    for k in range(3):   # la franja en espiral
        for i in range(22):
            y = -1.2 + i * .104; r = float(np.interp(y, [p[1] for p in P], [p[0] for p in P])); a = k * 120 + i * 17
            c.mas('tambor', B.caja(.3, .13, .05, .015), ('#ff5a6a', '#ffc21a', A)[k], (S(a) * r, 1.86 + y, C(a) * r - .72), (0, a, 0), eje=((0, 1.86, -.72), (72, 0, 0)))
    c.mas('canal', B.torno(((.2, 0), (.5, .45), (.44, .45), (.16, .02)), 20), G, (0, 2.2, -2.0)); cada(c, 'canal', B.caja(.1, 1.3, .12, .03), G, (.5, 1.4, -1.9)); c.mas('canal', B.caja(.44, .08, 1.1, .03), ACERO, (0, 1.3, -2.5), (40, 0, 0), lustre=1); cada(c, 'canal', B.caja(.07, .2, 1.1, .02), ACERO, (.22, 1.36, -2.48), (40, 0, 0), lustre=1)
    for z in (1.6, -.7, -1.55): llanta(c, 'ruedas', .7, z, .42, .36, ACERO, 6)
    foco(c, 'cabina', .56, .92, 2.32, .13); c.mas('cabina', B.caja(1.6, .18, .16, .06), G, (0, .6, 2.34)); return c, dict(nombre='revolvedora')


def cargador():
    A = '#ff9a1f'; c = Cosa(chasis=(0, .8, 0), ruedas=(0, .7, 0), cabina=(0, 1.5, -.4), brazo=(0, 1.3, .6), cucharon=('brazo', (0, .9, 1.9)))
    perfil(c, 'chasis', ((-2.0, .75), (-.2, .75), (-.2, 1.45), (-1.9, 1.55), (-2.1, 1.2)), 1.3, A, b=.12, pincel=.6); perfil(c, 'chasis', ((-.1, .7), (1.1, .7), (.9, 1.3), (-.1, 1.4)), .9, A, b=.1); [c.mas('chasis', B.caja(.9, .05, .06, .01), K, (0, .95 + i * .1, -2.06)) for i in range(4)]
    cabina(c, 'cabina', 0, 1.45, -.42, 1.12, 1.1, .95, A, '#c96a10'); foco(c, 'cabina', .42, 2.4, .16, .11); c.mas('cabina', B.torno(((.1, 0), (.1, .1), (0, .22)), 14), ('#ff4a2b', 1), (.3, 2.64, -.5))
    for z in (.95, -1.25): llanta(c, 'ruedas', .92, z, .72, .5, O, 6, 14)
    for s in (1, -1): c.mas('brazo', B.prisma(((-.3, 1.4), (.1, 1.5), (1.6, .8), (1.75, .5), (1.5, .5), (0, 1.1)), .16, .04), '#e8791a', (s * .5, 0, .35), LADO); c.mas('brazo', B.cilindro(.07, 1.0), W, (s * .28, 1.2, 1.2), (110, 0, 0), lustre=1)
    [c.mas('cucharon', B.prisma(((-.1, 1.1), (0, .3), (.3, .06), (1.0, .1), (1.0, .2), (.4, .24), (.16, .42), (.06, 1.1)), 2.3, .03), ACERO, (0, 0, 1.95), LADO, lustre=.8)]; cada(c, 'cucharon', B.prisma(((-.1, 1.1), (0, .3), (.3, .06), (1.0, .1)), .08, .02), ACERO, (1.14, 0, 1.95), LADO, lustre=.8)
    [c.mas('cucharon', B.cono(.09, .26, 6), W, (-.96 + i * .32, .15, 2.94), aro_z) for i in range(7)]; [c.mas('cucharon', B.cristal(.24, .34, 6, i), ('#c9a06a', '#a8743a')[i % 2], (-.8 + (i * .4 % 1.7), .32 + (i % 2) * .14, 2.3 + (i * .17 % .4)), (i * 40, i * 60, 0)) for i in range(8)]
    return c, dict(nombre='cargador frontal')


def montacargas():
    A = '#5ac85a'; c = Cosa(chasis=(0, .5, 0), ruedas=(0, .3, 0), techo=(0, 1.8, -.3), mastil=(0, .6, 1.0), horquilla=('mastil', (0, 1.0, 1.2)))
    perfil(c, 'chasis', ((-1.4, .3), (.8, .3), (.86, .74), (.3, .8), (.2, .62), (-.3, .62), (-.4, 1.05), (-1.3, 1.1), (-1.48, .8)), 1.3, A, b=.12, lustre=.8); c.mas('chasis', B.caja(.7, .16, .6, .07), K, (0, 1.16, -.62)); c.mas('chasis', B.caja(.7, .66, .16, .07), K, (0, 1.5, -.92), (-10, 0, 0)); c.mas('chasis', B.cilindro(.03, .7, lados=8), G, (0, 1.05, .42), (-30, 0, 0)); c.mas('chasis', B.dona(.2, .035, 20, 8), K, (0, 1.36, .26), (-30, 0, 0))
    for z in (.62, -1.05): cada(c, 'techo', B.caja(.08, 1.9, .08, .02), K, (.58, 1.5, z), (-4 if z > 0 else 6, 0, 0))
    [c.mas('techo', B.caja(1.3, .06, .1, .02), K, (0, 2.46, -1.0 + i * .26)) for i in range(7)]; cada(c, 'techo', B.caja(.1, .1, 1.8, .03), A, (.62, 2.46, -.22)); c.mas('techo', B.torno(((.1, 0), (.1, .1), (0, .22)), 14), ('#ff7a2b', 1), (0, 2.52, -.9))
    cada(c, 'mastil', B.caja(.14, 2.9, .16, .03), G, (.42, 1.6, 1.06)); [c.mas('mastil', B.caja(.9, .1, .1, .03), G, (0, y, 1.06)) for y in (.3, 1.5, 3.0)]; c.mas('mastil', B.cilindro(.07, 2.4), W, (0, 1.6, 1.0), lustre=1)
    c.mas('horquilla', B.caja(1.1, .5, .08, .03), O, (0, 1.05, 1.22)); cada(c, 'horquilla', B.caja(.18, .08, 1.3, .02), ACERO, (.3, .8, 1.88), lustre=1); c.mas('horquilla', B.caja(1.2, .1, 1.1, .02), '#c98a4a', (0, .9, 1.86)); c.mas('horquilla', B.caja(.86, .7, .8, .04), '#d9a05f', (0, 1.32, 1.82), pincel=1); c.mas('horquilla', B.caja(.9, .1, .84, .02), '#ff6a7a', (0, 1.4, 1.82)); c.mas('horquilla', B.caja(.1, .74, .84, .02), '#ff6a7a', (0, 1.32, 1.82)); c.mas('horquilla', B.caja(.46, .4, .46, .03), '#7ab8ff', (.08, 1.9, 1.8), (0, 20, 0))
    llanta(c, 'ruedas', .56, .62, .34, .3, O, 5, 10); llanta(c, 'ruedas', .56, -.95, .3, .28, O, 5, 10); return c, dict(nombre='montacargas')


def topo():
    """Perforadora: un taladro gigante sobre orugas."""
    A = '#e8573a'; c = Cosa(orugas_=(0, .4, 0), cuerpo=(0, 1.2, 0), broca=(0, 1.3, 1.3), detalles=(0, 1.6, 0)); orugas(c, 'orugas_', .84, 3.0, .74, .46)
    c.mas('cuerpo', B.torno(((.3, -1.7), (.7, -1.6), (.95, -1.1), (1.0, .7), (.9, 1.0), (.6, 1.05)), 32), A, (0, 1.3, -.2), aro_z, lustre=1); [c.mas('cuerpo', B.dona(1.0, .06, 32, 8), O, (0, 1.3, z), aro_z, lustre=1) for z in (-1.1, -.2, .45)]
    n = 26; c.mas('broca', B.torno(((.3, 0), (.96, .02), (.98, .16), (.0, 2.1)), 28), ACERO, (0, 1.3, .82), aro_z, lustre=1)
    for k in (0, 180):
        for i in range(n): t = i / n; r = .98 * (1 - t) + .02; a = k + t * 760; c.mas('broca', B.caja(.3 * (1 - t * .6), .1, .16, .02), G if k else '#ffb51f', (S(a) * r, 1.3 + C(a) * r, 1.0 + t * 1.86), (0, 0, -a), lustre=.8)
    c.mas('detalles', B.esfera(.5, 24), V, (0, 2.12, .1), esc=(1, .8, 1.2), lustre=1); c.mas('detalles', B.dona(.5, .07, 26, 8), G, (0, 2.1, .1)); foco(c, 'detalles', .62, 2.04, .72, .16); cada(c, 'detalles', B.cilindro(.13, .9), G, (.62, 1.7, -1.6), (-60, 0, 0)); [c.mas('detalles', B.esfera(.06, 8), ACERO, (S(i * 30) * 1.0, 1.3 + C(i * 30) * 1.0, .1), lustre=1) for i in range(12)]
    return c, dict(nombre='perforadora')


# ── Naves ──
def transbordador():
    c = Cosa(cuerpo=(0, 1, 0), alas=(0, .8, -1), cola=(0, 1.6, -1.6), motores=(0, 1, -2.2)); N = '#2a2f4a'
    c.mas('cuerpo', B.torno(((.4, -2.0), (.62, -1.9), (.64, 1.0), (.56, 1.5), (.36, 1.95), (.1, 2.15), (0, 2.18)), 30), W, (0, 1.2, 0), aro_z, lustre=.8); perfil(c, 'cuerpo', ((-2.0, .62), (1.5, .62), (2.0, .92), (2.1, 1.06), (1.4, .86), (-2.0, .84)), 1.0, N, b=.1)
    c.mas('cuerpo', B.caja(.86, .3, .3, .08), N, (0, 1.62, 1.36), (-34, 0, 0)); [c.mas('cuerpo', B.caja(.24, .2, .06, .03), V, (x, 1.7, 1.47), (-36, 0, 0), lustre=1) for x in (-.27, 0, .27)]; [c.mas('cuerpo', B.caja(.62, .04, .05, .01), '#c0c8dc', (0, 1.84, z)) for z in (.6, -.3, -1.2)]; cada(c, 'cuerpo', B.prisma(tuple(estrella(.2)), .05, .01), '#ff5a5a', (.64, 1.34, .4), (0, 90, 0))
    for s in (1, -1): A = B.prisma(((0, 1.4), (.5, .6), (1.6, -.9), (1.6, -1.3), (0, -1.4)), .13, .05); c.mas('alas', A if s > 0 else B.espejo(A), W, (s * .4, .84, -.6), (90, 0, 0), lustre=.8); c.mas('alas', B.caja(.09, .15, 1.95, .03), N, (s * 1.44, .84, -.5), (0, -s * 36, 0)); c.mas('alas', B.caja(1.3, .15, .16, .03), '#ff7a3a', (s * 1.2, .84, -1.94))
    c.mas('cola', B.prisma(((-2.2, 1.6), (-.9, 1.7), (-1.9, 2.9), (-2.4, 2.9)), .14, .05), W, (0, 0, 0), LADO, lustre=.8); c.mas('cola', B.prisma(((-2.4, 2.6), (-1.66, 2.6), (-1.9, 2.92), (-2.42, 2.92)), .16, .03), '#ff7a3a', (0, 0, 0), LADO)
    for x, y in ((0, 1.56), (.3, 1.05), (-.3, 1.05)): c.mas('motores', B.torno(((.12, .1), (.16, 0), (.28, -.4), (.24, -.4), (.1, -.05)), 20), G, (x, y, -2.0), aro_z, lustre=1); c.mas('motores', B.torno(((.0, -.95), (.12, -.6), (.2, -.3), (0, -.3)), 14), ('#ffb02e', 1), (x, y, -2.05), aro_z)
    return c, dict(nombre='transbordador')


def platillo():
    A = '#9a7af0'; c = Cosa(disco=(0, 1.2, 0), cupula=(0, 1.6, 0), luces=(0, 1.2, 0), patas=(0, .6, 0), piloto=(0, 1.7, 0))
    c.mas('disco', B.torno(((.3, -.45), (.9, -.36), (1.9, -.04), (2.0, .06), (1.9, .14), (1.0, .4), (.7, .46)), 40), ACERO, (0, 1.4, 0), lustre=1); c.mas('disco', B.torno(((1.55, .26), (1.72, .24), (1.98, .06), (1.72, -.12), (1.6, -.1)), 40), A, (0, 1.42, 0), lustre=1); c.mas('disco', B.dona(.84, .09, 34, 8), O, (0, 1.86, 0), (0, 0, 0), lustre=1)
    c.mas('piloto', B.esfera(.34, 20), '#8aea6a', (0, 2.24, 0), esc=(1.1, 1, 1)); cada(c, 'piloto', B.esfera(.12, 14), K, (.15, 2.28, .29), (0, 20, -20), esc=(.8, 1.2, .5), lustre=1); cada(c, 'piloto', B.cilindro(.02, .3, lados=6), '#8aea6a', (.14, 2.64, 0), (0, 0, -20)); cada(c, 'piloto', B.esfera(.06, 10), ('#ffe066', 1), (.2, 2.8, 0)); c.mas('piloto', B.prisma(tuple(sonrisa(.1, .07)), .04, .01), K, (0, 2.12, .34))
    c.mas('cupula', B.dona(.8, .035, 30, 6, 180), V, (0, 1.92, 0), (0, 0, 90), lustre=1); c.mas('cupula', B.dona(.8, .035, 30, 6, 180), V, (0, 1.92, 0), (90, 0, 90), lustre=1); c.mas('cupula', B.dona(.62, .03, 30, 6), V, (0, 2.42, 0), (0, 0, 0), lustre=1)
    for i in range(12): c.mas('luces', B.esfera(.12, 12), (('#ff5a8a', '#ffe066', '#5affc0')[i % 3], 1), (S(i * 30) * 1.86, 1.47, C(i * 30) * 1.86), esc=(1, .8, 1))
    c.mas('luces', B.torno(((.3, 0), (.5, -.06), (.44, -.16), (.1, -.2)), 24), ('#8affea', 1), (0, .98, 0))
    for i in range(3): a = i * 120; c.mas('patas', B.cilindro(.06, 1.0), ACERO, (S(a) * 1.0, .7, C(a) * 1.0), hacia=(-S(a) * .35, 1, -C(a) * .35), lustre=1); c.mas('patas', B.torno(((.24, 0), (.2, .08), (.05, .14)), 16), G, (S(a) * 1.17, 0, C(a) * 1.17))
    return c, dict(nombre='platillo volador')


def alunizador():
    """Módulo lunar: patas de araña y papel dorado."""
    c = Cosa(base=(0, 1, 0), patas=(0, .8, 0), cabina=(0, 1.9, 0), antena=(0, 2.8, 0)); D = '#ffc23a'
    oct8 = lambda r: tuple((r * S(i * 45 + 22.5), r * C(i * 45 + 22.5)) for i in range(8)); c.mas('base', B.prisma(oct8(1.05), .7, .06), D, (0, 1.12, 0), (90, 0, 0), lustre=1, pincel=1)
    for i in range(8): c.mas('base', B.caja(.6, .5, .05, .02), ('#e89a1a', '#ffe08a')[i % 2], (S(i * 45) * .98, 1.12, C(i * 45) * .98), (0, i * 45, 0), lustre=1)
    c.mas('base', B.torno(((.2, 0), (.42, -.4), (.36, -.4), (.14, 0)), 20), G, (0, .78, 0))
    for i in range(4):
        a = i * 90 + 45; d = (S(a), C(a)); c.mas('patas', B.cilindro(.07, 1.5), D, (d[0] * 1.35, .78, d[1] * 1.35), hacia=(-d[0] * .7, 1, -d[1] * .7), lustre=1); c.mas('patas', B.cilindro(.04, 1.0), ACERO, (d[0] * 1.2, .62, d[1] * 1.2), hacia=(-d[0], .3, -d[1]), lustre=1); c.mas('patas', B.torno(((.02, .12), (.3, .06), (.34, 0), (0, 0)), 18), D, (d[0] * 1.8, .02, d[1] * 1.8), lustre=1)
    c.mas('cabina', B.caja(1.3, 1.05, 1.1, .24), W, (0, 2.05, 0), lustre=.7); c.mas('cabina', B.torno(((.5, 0), (.56, .1), (.56, .4), (.4, .5)), 20), '#d6dcec', (0, 2.0, .3), aro_z); cada(c, 'cabina', B.prisma(((-.2, .16), (.2, .16), (.06, -.2)), .06, .02), ('#8ae0ff', .6), (.34, 2.3, .8), (-10, 0, 0), lustre=1); c.mas('cabina', B.caja(.44, .5, .08, .04), G, (0, 1.86, .84)); c.mas('cabina', B.caja(.9, .6, .4, .08), D, (0, 2.0, -.62), lustre=1); cada(c, 'cabina', B.esfera(.3, 16), '#e8ecf8', (.78, 1.96, -.1), lustre=.8)
    for s in (1, -1): [c.mas('cabina', B.torno(((.03, .1), (.1, -.08), (.07, -.08)), 12), G, (s * .74, 2.46, .3), g) for g in ((0, 0, s * 90), (90, 0, 0))]
    [c.mas('patas', B.caja(.5, .05, .06, .01), ACERO, (0, .2 + i * .18, 1.42 - i * .08)) for i in range(5)]; c.mas('antena', B.torno(((.03, 0), (.24, .1), (.34, .26), (.3, .26), (.04, .05)), 20), W, (.36, 2.86, 0), (40, 30, 0)); c.mas('antena', B.cilindro(.03, .4), ACERO, (.36, 2.7, 0)); c.mas('antena', B.cilindro(.015, .9, lados=6), ACERO, (-.4, 3.0, -.2)); c.mas('antena', B.esfera(.06, 10), ('#ff5a5a', 1), (-.4, 3.46, -.2)); c.mas('antena', B.caja(.04, 1.0, .04, .01), ACERO, (1.25, 1.95, .5)); c.mas('antena', B.caja(.6, .38, .03, .01), '#ff6a7a', (1.55, 2.24, .5)); c.mas('antena', B.prisma(tuple(estrella(.13)), .05, .01), O, (1.55, 2.24, .5))
    return c, dict(nombre='módulo lunar')


def caza():
    """Nave veloz de alas en flecha."""
    A = '#2f5af0'; c = Cosa(cuerpo=(0, 1, 0), alas=(0, 1, -.6), motores=(0, 1, -1.6), cabina=(0, 1.3, .3))
    c.mas('cuerpo', B.torno(((.2, -1.6), (.42, -1.4), (.46, -.2), (.3, 1.4), (.08, 2.6), (0, 2.66)), 26), W, (0, 1.1, 0), aro_z, esc=(1, 1, .8), lustre=1); c.mas('cuerpo', B.torno(((.27, 1.55), (.3, 1.5), (.08, 2.62), (0, 2.7)), 26), '#ff4a5a', (0, 1.1, 0), aro_z, esc=(1.02, 1, .84), lustre=1)
    c.mas('cabina', B.esfera(.34, 24), ('#ffb84a', .3), (0, 1.42, .3), esc=(.8, .8, 1.9), lustre=1); c.mas('cabina', B.caja(.62, .06, .08, .02), G, (0, 1.6, .3)); perfil(c, 'cuerpo', ((-1.5, 1.3), (-.3, 1.42), (-1.2, 2.0), (-1.7, 2.1)), .1, A, b=.03, lustre=1)
    for s in (1, -1):
        m = B.prisma(((.2, .9), (.6, .5), (2.1, 1.1), (2.0, .3), (1.0, -1.1), (.2, -1.2)), .12, .04); c.mas('alas', m if s > 0 else B.espejo(m), A, (0, 1.06, -.5), (90, 0, s * 7), lustre=1); c.mas('alas', B.caja(.5, .14, .14, .03), '#ffe066', (s * 1.3, 1.22, -.62), (0, s * 40, s * 7)); c.mas('alas', B.cilindro(.09, 1.6), ACERO, (s * 2.05, 1.3, .4), aro_z, lustre=1); c.mas('alas', B.esfera(.12, 12), ('#5affea', 1), (s * 2.05, 1.3, 1.22))
        c.mas('motores', B.torno(((.2, .7), (.32, .5), (.34, -.5), (.28, -.66), (.2, -.6)), 22), G, (s * .56, 1.1, -1.1), aro_z, lustre=1); c.mas('motores', B.dona(.33, .04, 22, 8), O, (s * .56, 1.1, -.8), aro_z, lustre=1); c.mas('motores', B.torno(((0, -1.1), (.14, -.6), (.24, 0), (0, 0)), 16), ('#5ad8ff', 1), (s * .56, 1.1, -1.72), aro_z)
    return c, dict(nombre='nave veloz')


def telescopio():
    c = Cosa(tubo=(0, 1.8, 0), paneles=(0, 1.7, 0), tapa=(0, 2.6, 1.6), antena=(0, 1.4, 0))
    c.mas('tubo', B.torno(((.3, -1.6), (.78, -1.5), (.8, -.4), (.62, -.3), (.62, 1.6), (.54, 1.6), (.54, 1.2), (0, 1.1)), 32), ACERO, (0, 1.8, 0), (62, 0, 0), lustre=1); from bloques import _rot; R = _rot(62, 0, 0); q = lambda x, y, z: tuple(np.array((0, 1.8, 0)) + R @ np.array((x, y, z)))
    [c.mas('tubo', B.dona(r, .035, 32, 6), O, q(0, y, 0), (62, 0, 0), lustre=1) for r, y in ((.8, -1.2), (.81, -.6), (.63, .2), (.63, 1.0), (.62, 1.6))]; c.mas('tubo', B.torno(((0, 0), (.5, .04), (.5, .08), (0, .06)), 28), ('#4a5aff', .7), q(0, 1.14, 0), (62, 0, 0), lustre=1); [c.mas('tubo', B.prisma(tuple(estrella(r, .3, 4)), .03, .01), ('#ffffff', 1), q(x, 1.26, z), (-28, 0, 0)) for r, x, z in ((.16, .12, .1), (.1, -.22, -.12), (.07, .1, -.28))]
    c.mas('tapa', B.cilindro(.64, .07, lados=30), W, q(0, 2.12, -.6), hacia=tuple(R @ np.array((0, 0, -1))), lustre=1); c.mas('tapa', B.caja(.3, .16, .16, .03), G, q(0, 1.55, -.62), (62, 0, 0))
    for s in (1, -1):
        c.mas('paneles', B.cilindro(.05, 1.0), G, (s * .95, 1.75, -.05), aro_x); c.mas('paneles', B.caja(1.0, .06, 2.5, .02), W, (s * 1.75, 1.75, -.05), (28, 0, 0))
        [c.mas('paneles', B.caja(.4, .08, .36, .01), ('#ff9a2a', .2), (s * 1.75 + x, 1.76 - z * S(28), -.05 + z * C(28)), (28, 0, 0), lustre=1) for x in (-.23, .23) for z in (-.96, -.48, 0, .48, .96)]
    c.mas('antena', B.cilindro(.03, .9), ACERO, (0, .75, .1)); c.mas('antena', B.torno(((.03, 0), (.22, .1), (.32, .24), (.28, .24), (.03, .05)), 20), W, (0, .34, .1), (180, 0, 0)); c.mas('antena', B.esfera(.07, 10), ('#ff5a5a', 1), (0, .04, .1)); return c, dict(nombre='telescopio espacial')


MAQUINAS = {f.__name__: f for f in (redondo, combi, gigante, hotrod, convertible, bomberos, patrulla, helados, aplanadora, bulldozer, revolvedora, cargador, montacargas, topo, transbordador, platillo, alunizador, caza, telescopio)}
if __name__ == '__main__':
    for n in sys.argv[1:] or MAQUINAS:
        c, x = MAQUINAS[n](); print(n, c.guarda(f'../public/modelos/{n}.mag', **x), flush=True)
