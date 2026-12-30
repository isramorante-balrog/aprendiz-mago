"""Nueve dinosaurios: cada uno con su postura, su tamaño y su cabeza."""
import sys
from fauna import *

U = '#fff4dc'   # uñas y cuernos
RIEL = lambda *p: tuple(p)


def pon(c, **q):
    """Cambia de lugar algunas articulaciones del esqueleto común."""
    c.huesos = [(n, p, np.array(q[n.replace('_d', '_i')], float) * ((-1, 1, 1) if n.endswith('_d') else (1, 1, 1)) if n.replace('_d', '_i') in q else v) for n, p, v in c.huesos]; return c


def narices(c, x, y, z, mira=(.3, .5, 1), r=.045): [c.calca('cabeza', (s * x, y, z), (s * mira[0], mira[1], mira[2]), ovalo(r, r * .8), '#2a1638', 1) for s in (1, -1)]
def manchas(c, h, qs, col): [c.calca(h, (s * x, y, z), (s, .5, .1), ovalo(r, r * .8), col, 1) for x, y, z, r in qs for s in (1, -1)]
def garras(c, h, xs, y, z, r=.075, l=.2, par=True): [c.pieza(h, B.cristal(r, l, 4, 3), U, t=(x, y, z), hacia=(0, -.1, 1), par=par) for x in xs]


def cuatro(cad, pec, cue, cab, man, ojo, cola, de=(.42, .8, .55), tr=(.44, .8, -.6), rod=.42):
    """Esqueleto de cuatro patas."""
    c = Cuerpo(); c.hueso('raiz', None, (0, 0, 0)).hueso('cadera', 'raiz', cad).hueso('pecho', 'cadera', pec).hueso('cuello', 'pecho', cue).hueso('cabeza', 'cuello', cab).hueso('mandibula', 'cabeza', man).hueso('ojos', 'cabeza', ojo)
    for i, q in enumerate(cola): c.hueso(f'cola{i + 1}', 'cadera' if i == 0 else f'cola{i}', q)
    for s, l in ((1, '_i'), (-1, '_d')):
        for n, q in (('del', de), ('tra', tr)): c.hueso(n + l, 'pecho' if n == 'del' else 'cadera', (s * q[0], q[1], q[2])).hueso(n + '2' + l, n + l, (s * q[0], rod, q[2]))
    c.material(grieta=0, lustre=.25, pincel=1); return c


def patas(c, A, de, tr, r=.24, rod=.42, unas=3, pie=1.0):
    for n, q in (('del', de), ('tra', tr)):
        x, y, z = q; g = r * (1.12 if n == 'tra' else 1)
        c.par('capsula', n + '_i', (x, y, z), (x + .02, rod + .06, z + .02), g * 1.18, g * .92, A, .12).par('capsula', n + '2_i', (x + .02, rod, z + .02), (x + .02, g * .8 * pie, z + .05), g * .86, g * pie, A, .06)
        for i in range(unas): a = (i - (unas - 1) / 2) * 34; c.pieza(n + '2_i', B.esfera(g * .3, 10), U, t=(x + .02 + math.sin(math.radians(a)) * g * .96 * pie, g * .26, z + .05 + math.cos(math.radians(a)) * g * .96 * pie), esc=(1, .9, .7), par=True)


def _biped(c, A, muslo=(.3, .42, .38), y=.8, z=-.02, r=.2):
    c.par('bola', 'muslo_i', (.44, y, z), muslo, A, .12).par('capsula', 'pierna_i', (.47, y - .3, z + .08), (.48, .2, -.04), r, r * .75, A, .08).par('bola', 'pie_i', (.49, .12, .14), (.24, .13, .38), A, .06); garras(c, 'pie_i', (.34, .49, .64), .09, .46)


# ── En dos patas ──
def rex():
    """Cabezota, colmillos enormes y bracitos."""
    c = bipedo(**DINO); A, P, R = '#58b04a', '#eaf5b0', '#2f7a45'; c.material(grieta=0, lustre=.25, pincel=1)
    c.bola('cadera', (0, 1.0, -.12), (.54, .48, .58), A, .15).bola('lomo', (0, 1.18, .04), (.52, .46, .48), A, .15).bola('pecho', (0, 1.42, .14), (.5, .44, .44), A, .15).capsula('pecho', (0, 1.5, .12), (0, 1.9, .14), .4, .42, A, .14); c.bola('lomo', (0, 1.12, .3), (.38, .52, .34), P, .06)
    c.bola('cabeza', (0, 2.5, .06), (.74, .6, .62), A, .1).caja('cabeza', (0, 2.36, .8), (.52, .32, .62), A, .2, .2); c.bola('cabeza', (0, 2.0, .92), (.56, .12, .66), '#7a1f3a', .02, modo='quita'); c.caja('mandibula', (0, 1.82, .72), (.46, .15, .62), A, .12, .08); c.caja('mandibula', (0, 1.76, .74), (.4, .12, .56), P, .1, .04); c.bola('mandibula', (0, 1.96, .74), (.32, .06, .46), '#ff7a86', .02)
    for i in range(5): z = .62 + i * .17; c.pieza('cabeza', B.cristal(.065, (.24, .17)[i % 2], 4, i), U, t=(.47 - max(0, i - 3) * .05, 2.1, z), hacia=(0, -1, .1), par=True); c.pieza('mandibula', B.cristal(.05, .15, 4, i), U, t=(.4, 1.92, z + .07), hacia=(0, 1, .1), par=True)
    for x in (.12, .34): c.pieza('cabeza', B.cristal(.065, .22, 4, 2), U, t=(x, 2.1, 1.38), hacia=(0, -1, .1), par=True); c.pieza('mandibula', B.cristal(.05, .14, 4, 2), U, t=(x * .8, 1.92, 1.28), hacia=(0, 1, .1), par=True)
    ojo_vivo(c, .5, 2.66, .52, .17, '#ffb02e'); c.par('capsula', 'cabeza', (.24, 2.92, .62), (.72, 2.88, .3), .1, .13, R, .05); narices(c, .18, 2.62, 1.34)
    c.par('capsula', 'brazo_i', (.42, 1.4, .34), (.52, 1.24, .48), .1, .09, A, .06).par('capsula', 'antebrazo_i', (.52, 1.22, .5), (.5, 1.12, .64), .08, .08, A, .04).par('bola', 'mano_i', (.5, 1.1, .68), (.09, .08, .1), A, .03); [c.pieza('mano_i', B.cristal(.035, .12, 4, 1), U, t=(.5 + q, 1.07, .74), hacia=(0, -.6, 1), par=True) for q in (-.05, .05)]
    _biped(c, A, (.34, .46, .42), r=.22); c.curva(['cola1', 'cola2', 'cola3', 'cola3'], [(0, 1.0, -.5), (0, .96, -1.0), (0, 1.02, -1.5), (0, 1.16, -2.1)], [.46, .34, .21, .05], A, .15)
    for h, y, z in (('cabeza', 3.04, -.04), ('cabeza', 2.86, -.4), ('pecho', 2.0, -.26), ('lomo', 1.64, -.4), ('cadera', 1.46, -.6), ('cola1', 1.38, -.9), ('cola2', 1.24, -1.24), ('cola3', 1.18, -1.62)): c.pieza(h, B.prisma(((-.16, 0), (.16, 0), (.05, .24), (-.05, .26)), .08, .03), '#ffab2e', t=(0, y - .06, z), giro=(0, -90, 0), pincel=1)
    for i, (h, y, z, w) in enumerate((('pecho', 1.7, -.02, .4), ('lomo', 1.4, -.2, .5), ('cadera', 1.1, -.42, .5))): [c.calca(h, (s * w, y, z), (s, .4, -.1), raya(.2, .05), R, 1) for s in (1, -1)]
    return c, dict(nombre='tiranosaurio', grieta='#ffe27a')


def raptor():
    """Bajito, estirado hacia adelante y emplumado como ave."""
    c = pon(bipedo(**DINO), cadera=(0, .92, -.1), lomo=(0, 1.0, .05), pecho=(0, 1.12, .3), cabeza=(0, 1.72, .72), mandibula=(0, 1.86, .98), ojos=(0, 2.06, 1.0), brazo_i=(.3, 1.16, .44), antebrazo_i=(.5, .98, .6), mano_i=(.56, .82, .78), cola1=(0, .98, -.5), cola2=(0, 1.04, -1.05), cola3=(0, 1.14, -1.6)); A, P, R, Y = '#3f9ad8', '#e4f8ff', '#ff6ab0', '#ffe04a'; c.material(grieta=0, lustre=.25, pincel=1)
    c.bola('cadera', (0, .98, -.14), (.36, .34, .48), A, .15).bola('lomo', (0, 1.06, .16), (.34, .32, .4), A, .15).bola('pecho', (0, 1.14, .42), (.32, .32, .34), A, .15); c.curva(['pecho', 'pecho', 'cabeza'], [(0, 1.24, .5), (0, 1.52, .72), (0, 1.86, .74)], [.26, .2, .22], A, .12); c.bola('lomo', (0, .94, .3), (.24, .24, .4), P, .06)
    c.bola('cabeza', (0, 2.06, .8), (.36, .32, .4), A, .1).capsula('cabeza', (0, 1.98, 1.1), (0, 1.94, 1.52), .22, .13, A, .12); c.bola('cabeza', (0, 1.83, 1.3), (.26, .05, .4), '#7a1f3a', .015, modo='quita'); c.capsula('mandibula', (0, 1.78, 1.0), (0, 1.77, 1.42), .13, .08, P, .05); dientes(c, 7, 1.87, 1.5, .17, .07, hueso='cabeza', curva=.42, r=.03)
    ojo_vivo(c, .28, 2.14, 1.02, .14, Y, (.9, .1, .7)); narices(c, .07, 2.03, 1.62, (.5, .6, .6), .03); [c.calca('cabeza', (s * .33, 2.02, .86), (s, 0, .3), raya(.18, .05), R, 1) for s in (1, -1)]
    for i, k in enumerate((R, Y, '#8a5ad6', R)): c.pieza('cabeza', B.pluma(((-.06, 0), (.06, 0), (.1, .34), (0, .62), (-.1, .34)), .06), k, t=(0, 2.32 - i * .1, .72 - i * .13), giro=(-30 - i * 24, 0, 0), pincel=1)
    c.par('capsula', 'brazo_i', (.28, 1.16, .44), (.5, .98, .6), .1, .08, A, .06).par('capsula', 'antebrazo_i', (.5, .98, .6), (.56, .82, .8), .07, .07, A, .04); [c.pieza('mano_i', B.cristal(.035, .16, 4, 1), U, t=(.56 + q, .79, .84), hacia=(0, -.7, 1), par=True) for q in (-.05, .05)]
    for i in range(5): c.pieza('antebrazo_i', B.pluma(((-.06, 0), (.06, 0), (.1, .3), (0, .56 - i * .05), (-.1, .3)), .04), (R, Y, '#8a5ad6', A, R)[i], t=(.5 + i * .02, .98 - i * .03, .54 + i * .05), hacia=(.75, .1 - i * .16, -.7), par=True, pincel=1)
    c.par('bola', 'muslo_i', (.34, .84, -.06), (.2, .34, .28), A, .1).par('capsula', 'pierna_i', (.4, .5, .1), (.44, .18, -.1), .1, .07, A, .05).par('capsula', 'pie_i', (.44, .1, -.06), (.46, .08, .26), .09, .08, A, .05); garras(c, 'pie_i', (.36, .54), .07, .32, .05, .18); c.pieza('pie_i', B.cristal(.05, .26, 4, 2), U, t=(.34, .14, .2), hacia=(-.2, 1, .7), par=True)
    c.curva(['cola1', 'cola2', 'cola3', 'cola3'], [(0, .98, -.5), (0, 1.04, -1.05), (0, 1.14, -1.65), (0, 1.26, -2.2)], [.27, .16, .1, .04], A, .12)
    for s in (-1, 0, 1): [c.pieza('cola3', B.pluma(((-.06, 0), (.06, 0), (.12, .4), (0, .7), (-.12, .4)), .05), (R, Y, '#8a5ad6')[s + 1], t=(0, 1.16 + q * .05, -1.75 - q * .3), hacia=(s * (.7 - q * .2), .2, -1), pincel=1) for q in (0, 1)]
    for z in (-.35, -.05, .25): [c.calca('lomo' if z > -.2 else 'cadera', (s * .22, 1.24, z), (s, 1, 0), raya(.15, .05), '#2a62a8', 1) for s in (1, -1)]
    return c, dict(nombre='velocirraptor', grieta='#ffe27a')


def espino():
    """Hocico de cocodrilo, vela enorme y brazos fuertes."""
    c = pon(bipedo(**DINO), pecho=(0, 1.26, .2), cabeza=(0, 1.66, .5), mandibula=(0, 1.78, .8), ojos=(0, 2.12, .8), brazo_i=(.4, 1.26, .42), antebrazo_i=(.62, .98, .62), mano_i=(.66, .66, .86)); A, P, R = '#e8703a', '#ffe8b8', '#a83a5a'; c.material(grieta=0, lustre=.25, pincel=1)
    c.bola('cadera', (0, 1.0, -.14), (.46, .42, .56), A, .15).bola('lomo', (0, 1.12, .1), (.44, .4, .46), A, .15).bola('pecho', (0, 1.28, .34), (.42, .4, .4), A, .15); c.curva(['pecho', 'cabeza'], [(0, 1.42, .4), (0, 1.74, .58), (0, 1.96, .6)], [.32, .28, .3], A, .12); c.bola('lomo', (0, 1.0, .28), (.32, .36, .42), P, .06)
    c.bola('cabeza', (0, 2.08, .62), (.42, .36, .42), A, .1).capsula('cabeza', (0, 2.0, .9), (0, 1.94, 1.86), .27, .17, A, .14).bola('cabeza', (0, 1.96, 1.92), (.24, .15, .16), A, .06); c.bola('cabeza', (0, 1.8, 1.4), (.34, .06, .74), '#7a1f3a', .015, modo='quita'); c.capsula('mandibula', (0, 1.7, .86), (0, 1.7, 1.84), .19, .12, A, .06); c.capsula('mandibula', (0, 1.65, .9), (0, 1.66, 1.8), .16, .1, P, .04)
    for i in range(7): z = 1.08 + i * .14; x = .24 - i * .014; c.pieza('cabeza', B.cristal(.035, .13, 4, i), U, t=(x, 1.86, z), hacia=(0, -1, 0), par=True); c.pieza('mandibula', B.cristal(.03, .1, 4, i), U, t=(x - .06, 1.76, z + .07), hacia=(0, 1, 0), par=True)
    ojo_vivo(c, .32, 2.2, .82, .14, '#7af0c0', (.8, .2, .8)); c.par('capsula', 'cabeza', (.14, 2.42, .92), (.42, 2.38, .7), .06, .08, R, .05); narices(c, .12, 2.09, 1.92, (.4, .8, .4)); c.pieza('cabeza', B.prisma(((-.3, 0), (.34, -.04), (.1, .2), (-.2, .3)), .07, .03), R, t=(0, 2.34, .86), giro=(0, -90, 0), pincel=1)
    c.par('capsula', 'brazo_i', (.38, 1.28, .42), (.62, .98, .62), .17, .14, A, .08).par('capsula', 'antebrazo_i', (.62, .98, .62), (.66, .7, .84), .13, .12, A, .05).par('bola', 'mano_i', (.66, .64, .9), (.13, .12, .15), A, .04); [c.pieza('mano_i', B.cristal(.05, .26, 4, 1), U, t=(.66 + q, .6, .98), hacia=(q, -.7, 1), par=True) for q in (-.09, 0, .09)]
    _biped(c, A, (.28, .38, .34), .8, -.04, .18); c.curva(['cola1', 'cola2', 'cola3', 'cola3'], [(0, 1.0, -.5), (0, .92, -1.0), (0, .92, -1.55), (0, 1.0, -2.2)], [.38, .28, .19, .07], A, .15)
    n = 14; v = tuple([(-.95, 0)] + [(-.95 + i * .143, .22 + 1.12 * math.sin(math.pi * (i + .5) / 14.5) - (.1 if i % 2 else 0)) for i in range(n)] + [(.95, 0)])
    c.pieza('lomo', B.prisma(v, .1, .04), R, t=(0, 1.3, -.22), giro=(-8, -90, 0), pincel=1); [c.pieza('lomo', B.torno(((.05, 0), (.035, .3 + .95 * math.sin(math.pi * (i + 1) / 8)), (0, .38 + .97 * math.sin(math.pi * (i + 1) / 8))), 6), '#ffb84a', t=(0, 1.32, .6 - i * .27)) for i in range(7)]
    c.pieza('cola2', B.prisma(((-.85, 0), (-.7, .3), (-.2, .4), (.3, .28), (.5, 0)), .08, .03), R, t=(0, 1.04, -1.5), giro=(0, -90, 0), pincel=1)
    for z in (-.3, .05, .4): [c.calca('lomo' if z > -.2 else 'cadera', (s * .42, 1.12, z), (s, .3, 0), raya(.2, .05) if 0 else ovalo(.06, .2), R, 1) for s in (1, -1)]
    return c, dict(nombre='espinosaurio', grieta='#ffe27a')


def parasauro():
    """Pico de pato y una cresta larga que suena como trompeta."""
    c = pon(bipedo(**DINO), pecho=(0, 1.3, .2), cabeza=(0, 1.86, .52), mandibula=(0, 2.0, .8), ojos=(0, 2.26, .8), brazo_i=(.34, 1.26, .36), antebrazo_i=(.46, .98, .5), mano_i=(.48, .7, .6)); A, P, R, Y = '#7ed04a', '#fbffd0', '#ff7a5a', '#ffd23a'; c.material(grieta=0, lustre=.25, pincel=1)
    c.bola('cadera', (0, 1.04, -.16), (.5, .5, .56), A, .15).bola('lomo', (0, 1.18, .1), (.46, .46, .48), A, .15).bola('pecho', (0, 1.36, .32), (.38, .38, .36), A, .15); c.curva(['pecho', 'cabeza'], [(0, 1.5, .4), (0, 1.86, .52), (0, 2.1, .56)], [.28, .22, .24], A, .12); c.bola('lomo', (0, 1.06, .3), (.34, .44, .38), P, .06)
    c.bola('cabeza', (0, 2.26, .62), (.36, .34, .4), A, .1).capsula('cabeza', (0, 2.16, .9), (0, 2.08, 1.24), .22, .2, A, .12).caja('cabeza', (0, 2.06, 1.36), (.28, .08, .2), Y, .07, .06); c.caja('mandibula', (0, 1.93, 1.24), (.23, .05, .26), Y, .05, .05); c.capsula('mandibula', (0, 1.98, .8), (0, 1.95, 1.1), .14, .12, P, .05)
    c.curva('cabeza', [(0, 2.5, .62), (0, 2.78, .2), (0, 2.92, -.3), (0, 2.88, -.72)], [.17, .17, .14, .09], R, .08, lustre=.6); [c.dona('cabeza', (0, y, z), .16, .03, Y, .01, g) for y, z, g in ((2.73, .28, (-55, 0, 0)), (2.88, -.14, (-72, 0, 0)))]
    ojo_vivo(c, .3, 2.34, .82, .17, '#8a5ad6', (.8, .1, .8)); narices(c, .1, 2.24, 1.3, (.4, 1, .5), .035); [c.calca('cabeza', (s * .3, 2.12, .84), (s, -.1, .5), ovalo(.08, .05), '#ff9a8a', 1) for s in (1, -1)]
    c.par('capsula', 'brazo_i', (.34, 1.28, .36), (.46, .98, .5), .13, .11, A, .08).par('capsula', 'antebrazo_i', (.46, .98, .5), (.48, .72, .6), .1, .09, A, .05).par('bola', 'mano_i', (.48, .66, .64), (.11, .1, .12), A, .04)
    _biped(c, A, (.32, .44, .4), .84, -.06, .2); c.curva(['cola1', 'cola2', 'cola3', 'cola3'], [(0, 1.02, -.5), (0, .98, -1.05), (0, 1.0, -1.6), (0, 1.08, -2.2)], [.42, .3, .19, .06], A, .15)
    for h, w, y, z, l in (('pecho', .36, 1.5, .24, .2), ('lomo', .44, 1.42, .0, .26), ('cadera', .48, 1.3, -.3, .28), ('cola1', .36, 1.16, -.72, .2), ('cola2', .26, 1.1, -1.14, .15)): [c.calca(h, (s * w, y, z), (s, .5, 0), ovalo(.06, l * .8), R, 1) for s in (1, -1)]
    return c, dict(nombre='parasaurolofo', grieta='#ffe27a')


# ── En cuatro patas ──
def estego():
    de, tr = (.36, .72, .56), (.46, .92, -.5); c = cuatro((0, 1.1, -.4), (0, .95, .45), (0, .84, .9), (0, .82, 1.2), (0, .72, 1.4), (0, .94, 1.4), ((0, 1.0, -.95), (0, .84, -1.45), (0, .84, -1.9)), de, tr); A, P, D, E = '#8a6ad8', '#f0e4ff', '#ff9a4a', '#ffc04a'
    c.bola('cadera', (0, 1.14, -.34), (.62, .66, .72), A, .2).bola('pecho', (0, .92, .4), (.5, .48, .56), A, .25); c.bola('cadera', (0, .76, 0), (.44, .36, .7), P, .06); c.curva(['cuello', 'cabeza'], [(0, .86, .8), (0, .84, 1.12), (0, .86, 1.3)], [.3, .24, .24], A, .14)
    c.bola('cabeza', (0, .9, 1.42), (.32, .29, .34), A, .1).capsula('cabeza', (0, .82, 1.62), (0, .76, 1.84), .19, .15, A, .1); c.capsula('mandibula', (0, .68, 1.5), (0, .66, 1.78), .13, .1, P, .05); ojo_vivo(c, .25, .98, 1.6, .13, '#ffd04a', (.8, .1, .8)); narices(c, .07, .86, 1.94, (.4, .5, 1), .03); [c.calca('cabeza', (s * .24, .78, 1.68), (s, 0, .5), ovalo(.07, .04), '#ff9ac0', 1) for s in (1, -1)]
    patas(c, A, de, tr, .23); c.curva(['cola1', 'cola2', 'cola3'], [(0, 1.06, -.85), (0, .86, -1.4), (0, .84, -1.95), (0, .96, -2.4)], [.42, .27, .17, .09], A, .2)
    for i, (h, y, z, r, g) in enumerate((('cuello', 1.1, 1.0, .18, 14), ('pecho', 1.3, .72, .3, 16), ('pecho', 1.42, .32, .42, 10), ('cadera', 1.66, -.1, .54, 0), ('cadera', 1.68, -.58, .56, -10), ('cola1', 1.42, -1.0, .42, -22), ('cola2', 1.12, -1.38, .28, -18), ('cola2', 1.0, -1.7, .18, -8))):
        s = 1 if i % 2 else -1; c.pieza(h, B.prisma(((-r * .34, 0), (-r * .72, r * .72), (0, r * 1.6), (r * .72, r * .72), (r * .34, 0)), .11, .05), D if i % 2 else E, t=(s * .1, y - .1, z), giro=(0, -90, s * -9), pincel=1); c.pieza(h, B.prisma(((-r * .16, .1 * r), (-r * .4, r * .72), (0, r * 1.25), (r * .4, r * .72), (r * .16, .1 * r)), .15, .02), '#ff6a5a', t=(s * .1, y - .08, z), giro=(0, -90, s * -9), pincel=1)
    for q in (0, 1): c.pieza('cola3', B.cristal(.075, .55, 6, 1), U, t=(.04, .9 + q * .04, -2.02 - q * .26), hacia=(1, .55, -.35), par=True)
    manchas(c, 'cadera', ((.58, 1.3, -.2, .12), (.6, 1.05, -.6, .1), (.54, 1.42, -.6, .08)), '#5a3aa8'); manchas(c, 'pecho', ((.44, 1.06, .5, .09), (.46, .86, .26, .07)), '#5a3aa8'); return c, dict(nombre='estegosaurio', grieta='#ffe27a')


def tricera():
    de, tr = (.44, .78, .5), (.46, .84, -.55); c = cuatro((0, 1.0, -.4), (0, 1.0, .4), (0, 1.08, .8), (0, 1.12, 1.0), (0, .9, 1.4), (0, 1.3, 1.4), ((0, .92, -1.0), (0, .74, -1.45)), de, tr); A, P, G, R = '#f0b23a', '#fff2cc', '#2fa8a0', '#ff6a5a'
    c.bola('cadera', (0, 1.04, -.36), (.62, .56, .7), A, .2).bola('pecho', (0, 1.02, .36), (.6, .54, .6), A, .25); c.bola('cadera', (0, .7, 0), (.46, .34, .8), P, .06); c.capsula('cuello', (0, 1.06, .7), (0, 1.12, 1.0), .42, .38, A, .14)
    c.bola('cabeza', (0, 1.16, 1.22), (.46, .42, .48), A, .1).capsula('cabeza', (0, 1.0, 1.5), (0, .92, 1.82), .29, .19, A, .14); c.pieza('cabeza', B.torno(((.17, 0), (.13, .16), (0, .32)), 10, 50), '#e8902a', t=(0, .96, 1.86), giro=(118, 0, 0), lustre=.6); c.capsula('mandibula', (0, .78, 1.36), (0, .76, 1.72), .18, .12, P, .06)
    gola = tuple((.98 * math.sin(math.radians(a)) * (1 + .06 * (i % 2)), .92 * math.cos(math.radians(a)) * (1 + .06 * (i % 2))) for i, a in enumerate(range(-118, 119, 14))); gi = (-22, 0, 0); q = (0, 1.44, .84)
    c.pieza('cabeza', B.prisma(gola, .13, .06), G, t=q, giro=gi, pincel=1); c.pieza('cabeza', B.prisma(tuple((x * .78, y * .78) for x, y in gola), .18, .03), '#7ae0d0', t=q, giro=gi, pincel=1)
    for i, a in enumerate(range(-112, 113, 28)): c.pieza('cabeza', B.cristal(.075, .2, 4, i), U, t=(1.0 * math.sin(math.radians(a)), 1.44 + .87 * math.cos(math.radians(a)), .84 - .36 * math.cos(math.radians(a))), hacia=(math.sin(math.radians(a)), math.cos(math.radians(a)), -.3)); 
    for a in (-66, -33, 0, 33, 66): c.pieza('cabeza', B.prisma(tuple(ovalo(.1, .15)), .05, .02), R, t=(.62 * math.sin(math.radians(a)), 1.5 + .56 * math.cos(math.radians(a)), .92 - .23 * math.cos(math.radians(a))), giro=(-22, 0, -a))
    c.par('curva', 'cabeza', [(.24, 1.46, 1.36), (.3, 1.72, 1.72), (.3, 1.8, 2.16)], [.13, .09, .02], U, .04, lustre=.8); c.pieza('cabeza', B.cristal(.12, .36, 6, 2), U, t=(0, 1.18, 1.66), hacia=(0, 1, .6)); ojo_vivo(c, .37, 1.22, 1.46, .13, '#5ad0ff', (.9, .1, .7)); narices(c, .12, 1.06, 1.9, (.6, .5, .8), .035)
    patas(c, A, de, tr, .27); c.curva(['cola1', 'cola2'], [(0, .96, -.9), (0, .74, -1.4), (0, .7, -1.85)], [.36, .2, .06], A, .2); manchas(c, 'cadera', ((.58, 1.2, -.3, .12), (.6, 1.0, -.62, .09), (.5, 1.4, -.5, .1)), '#c87a1a'); manchas(c, 'pecho', ((.55, 1.2, .3, .1), (.56, .95, .1, .08)), '#c87a1a')
    return c, dict(nombre='triceratops', grieta='#ffe27a')


def braqui():
    """Cuello altísimo."""
    de, tr = (.46, 1.1, .5), (.44, 1.0, -.55); c = cuatro((0, 1.3, -.4), (0, 1.4, .45), (0, 1.9, .85), (0, 3.5, 1.3), (0, 3.42, 1.5), (0, 3.64, 1.5), ((0, 1.2, -1.0), (0, .96, -1.6), (0, .86, -2.1)), de, tr, .56); A, P, R = '#5ab4f0', '#e8faff', '#3a78c8'
    c.bola('cadera', (0, 1.3, -.4), (.62, .58, .74), A, .2).bola('pecho', (0, 1.42, .36), (.62, .62, .64), A, .25); c.bola('cadera', (0, 1.0, 0), (.48, .4, .84), P, .06); c.curva(['pecho', 'cuello', 'cuello', 'cabeza'], [(0, 1.6, .6), (0, 2.1, .94), (0, 2.8, 1.14), (0, 3.3, 1.2), (0, 3.52, 1.26)], [.46, .34, .25, .23, .24], A, .2)
    c.bola('cabeza', (0, 3.6, 1.34), (.36, .34, .36), A, .1).capsula('cabeza', (0, 3.5, 1.56), (0, 3.44, 1.82), .23, .21, A, .1).bola('cabeza', (0, 3.92, 1.3), (.14, .12, .2), R, .08); c.capsula('mandibula', (0, 3.32, 1.5), (0, 3.3, 1.8), .15, .14, P, .05); ojo_vivo(c, .29, 3.68, 1.52, .15, '#ffb84a', (.8, .1, .8)); narices(c, .1, 3.62, 1.94, (.4, .8, .8), .035); [c.calca('cabeza', (s * .3, 3.48, 1.56), (s, 0, .4), ovalo(.08, .05), '#ff9ac0', 1) for s in (1, -1)]
    c.calca('cabeza', (0, 3.42, 2.0), (0, -.1, 1), sonrisa(.12, .06), '#2a3a7a', 1)
    patas(c, A, de, tr, .27, .56); c.curva(['cola1', 'cola2', 'cola3', 'cola3'], [(0, 1.24, -.95), (0, .98, -1.55), (0, .86, -2.1), (0, .9, -2.75)], [.42, .26, .15, .04], A, .2)
    for h, w, y, z, r in (('pecho', .58, 1.62, .4, .13), ('pecho', .56, 1.4, .1, .1), ('cadera', .6, 1.5, -.3, .13), ('cadera', .6, 1.3, -.66, .1), ('cuello', .32, 2.2, .9, .09), ('cuello', .25, 2.6, 1.06, .08), ('cuello', .24, 3.0, 1.12, .07)): manchas(c, h, ((w, y, z, r),), R)
    return c, dict(nombre='braquiosaurio', grieta='#ffe27a')


def anquilo():
    """Tanque con armadura y mazo en la cola."""
    de, tr = (.6, .56, .55), (.62, .58, -.55); c = cuatro((0, .8, -.4), (0, .8, .4), (0, .8, .9), (0, .8, 1.1), (0, .66, 1.3), (0, .9, 1.36), ((0, .72, -1.05), (0, .62, -1.6), (0, .66, -2.0)), de, tr, .32); A, P, D, U2 = '#b85a4a', '#ffe2c0', '#6a4a7a', '#ffd89a'
    c.bola('cadera', (0, .84, -.34), (.86, .46, .78), A, .2).bola('pecho', (0, .82, .4), (.8, .44, .66), A, .25); c.bola('cadera', (0, .52, 0), (.66, .24, .9), P, .06); c.capsula('cuello', (0, .82, .85), (0, .82, 1.15), .36, .34, A, .12)
    c.caja('cabeza', (0, .86, 1.36), (.42, .3, .34), A, .18, .12).bola('cabeza', (0, .76, 1.68), (.28, .2, .2), P, .1); c.bola('mandibula', (0, .58, 1.48), (.28, .1, .26), P, .05); ojo_vivo(c, .36, .92, 1.58, .13, '#7af08a', (.7, .1, .9)); narices(c, .09, .84, 1.88, (.3, .4, 1), .035); c.calca('cabeza', (0, .68, 1.88), (0, -.2, 1), sonrisa(.14, .07), '#5a1a2a', 1)
    for s, h, q, d in ((.12, 'cabeza', (.36, 1.1, 1.14), (.8, .7, -.5)), (.11, 'cabeza', (.42, .74, 1.12), (1, -.1, -.4))): c.pieza(h, B.cristal(s, .36, 5, 1), U2, t=q, hacia=d, par=True)
    c.pieza('cabeza', B.caja(.62, .12, .5, .05), D, t=(0, 1.16, 1.3), giro=(8, 0, 0))
    for i, z in enumerate((.8, .42, .02, -.38, -.78)):
        h = 'pecho' if z > .2 else 'cadera'; k = (.82, 1, 1.06, 1, .8)[i]; c.pieza(h, B.torno(((.0, .2), (.5, .16), (.78, 0), (.7, -.06)), 20), D if i % 2 else '#7a5688', t=(0, 1.06 + .06 * k, z), esc=(k, 1.2, .3), pincel=1)
        for x in (.0, .36, .66): [c.pieza(h, B.cristal(.12, .27, 5, i), U2, t=(sx * x * k, 1.34 - x * x * .5, z), hacia=(sx * x * 1.6, 1, -.2)) for sx in ((1, -1) if x else (1,))]
        c.pieza(h, B.cristal(.12, .36, 5, i + 3), U2, t=(.84 * k, .84, z), hacia=(1, .1, -.3), par=True)
    patas(c, A, de, tr, .2, .32); c.curva(['cola1', 'cola2', 'cola3'], [(0, .76, -1.0), (0, .62, -1.55), (0, .66, -2.0), (0, .7, -2.2)], [.34, .2, .15, .15], A, .2); c.par('bola', 'cola3', (.2, .72, -2.36), (.32, .24, .3), D, .08); c.bola('cola3', (0, .72, -2.44), (.26, .24, .28), D, .08); [c.pieza('cola3', B.cristal(.09, .26, 5, i), U2, t=(x, y, z), hacia=(x, y - .72, z + 2.36)) for i, (x, y, z) in enumerate(((.46, .76, -2.4), (-.46, .76, -2.4), (.2, .92, -2.4), (-.2, .92, -2.4), (0, .8, -2.68)))]
    for z in (-1.25, -1.6): c.pieza('cola1' if z > -1.4 else 'cola2', B.cristal(.1, .22, 5, 2), U2, t=(0, .92 if z > -1.4 else .8, z), hacia=(0, 1, -.4))
    return c, dict(nombre='anquilosaurio', grieta='#ffe27a')


def ptero():
    """Pteranodonte: cresta larga y alas enormes de piel."""
    c = Cuerpo(); c.hueso('raiz', None, (0, 0, 0)).hueso('cadera', 'raiz', (0, 1.5, 0)).hueso('cuello', 'cadera', (0, 1.66, .4)).hueso('cabeza', 'cuello', (0, 1.96, .66)).hueso('mandibula', 'cabeza', (0, 1.86, .9)).hueso('ojos', 'cabeza', (0, 2.1, .9)).hueso('ala_i', 'cadera', (.24, 1.6, .2)).hueso('ala_d', 'cadera', (-.24, 1.6, .2)).hueso('tra_i', 'cadera', (.16, 1.36, -.4)).hueso('tra_d', 'cadera', (-.16, 1.36, -.4)); c.material(grieta=0, lustre=.25, pincel=1)
    A, P, M, Y = '#e8528a', '#ffe6ee', '#ff9ab8', '#ffd23a'; c.bola('cadera', (0, 1.5, .04), (.34, .32, .56), A, .15); c.bola('cadera', (0, 1.38, .1), (.26, .24, .44), P, .05); c.curva(['cuello', 'cabeza'], [(0, 1.62, .44), (0, 1.84, .64), (0, 2.0, .7)], [.22, .18, .2], A, .1)
    c.bola('cabeza', (0, 2.06, .76), (.32, .3, .34), A, .1); c.pieza('cabeza', B.torno(((.2, 0), (.15, .4), (.07, .9), (0, 1.1)), 12, 50), Y, t=(0, 2.0, .94), giro=(98, 0, 0), esc=(.9, 1, .8), lustre=.6); c.pieza('mandibula', B.torno(((.15, 0), (.1, .4), (0, .86)), 10, 50), '#f0a82a', t=(0, 1.84, .88), giro=(100, 0, 0), esc=(1, 1, .6), lustre=.6)
    c.pieza('cabeza', B.prisma(((.1, 0), (-.25, .28), (-.8, .56), (-1.2, .62), (-.7, .24), (-.25, -.06)), .12, .05), '#7a4ae0', t=(0, 2.24, .66), giro=(0, -90, 0), pincel=1); c.pieza('cabeza', B.prisma(((0, .06), (-.3, .26), (-.86, .5), (-.6, .28), (-.25, .06)), .16, .02), Y, t=(0, 2.24, .66), giro=(0, -90, 0), pincel=1); ojo_vivo(c, .26, 2.14, .92, .13, '#5ae0c8', (.9, .1, .6))
    ala = ((0, .1), (.6, .5), (1.3, .7), (2.7, .1), (2.2, -.12), (1.7, -.34), (1.35, -.3), (.9, -.62), (.6, -.52), (.1, -.7)); c.pieza('ala_i', B.prisma(ala, .06, .02), M, t=(.2, 1.6, .1), giro=(90, 0, 8), par=True, pincel=1)
    q = lambda x, z: (.2 + x * math.cos(math.radians(8)), 1.6 + x * math.sin(math.radians(8)), .1 + z); c.par('curva', 'ala_i', [q(0, .1), q(.6, .5), q(1.3, .7), q(2.1, .4), q(2.72, .1)], [.13, .1, .09, .06, .02], A, .05); [c.pieza('ala_i', B.cristal(.04, .18, 4, i), U, t=q(1.3 + i * .08, .72), hacia=(.2 * i, .2, 1), par=True) for i in (0, 1)]
    for a, b in (((1.3, .7), (1.35, -.3)), ((1.3, .7), (1.7, -.3))): p0, p1 = np.array(q(*a)), np.array(q(*b)); c.pieza('ala_i', B.torno(((.04, 0), (.02, round(float(np.linalg.norm(p1 - p0)), 3))), 6), A, t=tuple(p0), hacia=tuple(p1 - p0), par=True)
    c.par('capsula', 'tra_i', (.16, 1.36, -.4), (.2, 1.2, -.86), .12, .06, A, .08); [c.pieza('tra_i', B.cristal(.035, .16, 4, 1), U, t=(.2 + k, 1.18, -.88), hacia=(k * 3, -.4, -1), par=True) for k in (-.04, .04)]; c.capsula('cadera', (0, 1.5, -.46), (0, 1.52, -.8), .12, .03, A, .08)
    manchas(c, 'cadera', ((.24, 1.72, .1, .07), (.26, 1.68, -.16, .06)), '#a82a62'); return c, dict(nombre='pteranodonte', grieta='#ffe27a')


DINOS = {f.__name__: f for f in (rex, raptor, espino, parasauro, estego, tricera, braqui, anquilo, ptero)}
if __name__ == '__main__':
    for n in sys.argv[1:] or DINOS:
        c, x = DINOS[n](); print(n, c.guarda(f'../public/modelos/{n}.mag', 10000, 115, **x), flush=True)
