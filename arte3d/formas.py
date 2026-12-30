"""Siluetas planas para ojos, bocas y adornos (se usan como calcas)."""
import math


def ovalo(rx, ry, n=20):
    return [(rx * math.cos(2 * math.pi * i / n), ry * math.sin(2 * math.pi * i / n)) for i in range(n)]


def ojo_malo(w, h, caida=.6, n=8):
    """Ojo enojado: orilla de arriba recta e inclinada, abajo curva. El lado interno queda en −X."""
    ab = [(w * math.cos(a), -h * abs(math.sin(a))) for a in (math.pi * i / n for i in range(n + 1))]
    return ab[::-1] + [(w * .9, h * .75), (w * .1, h * (.75 - caida * .55)), (-w * .85, h * (.45 - caida))] if caida > 0 else ovalo(w, h)


def estrella(r, k=.45, p=5, giro=90):
    return [((r if i % 2 == 0 else r * k) * math.cos(math.radians(giro) + math.pi * i / p), (r if i % 2 == 0 else r * k) * math.sin(math.radians(giro) + math.pi * i / p)) for i in range(p * 2)]


def corazon(r, n=24):
    return [(r * .95 * math.sin(t) ** 3, r * (.8125 * math.cos(t) - .3125 * math.cos(2 * t) - .125 * math.cos(3 * t) - .0625 * math.cos(4 * t)) + r * .1) for t in (2 * math.pi * i / n for i in range(n))]


def sonrisa(w, h, n=10):
    """Boca abierta en media luna."""
    return [(w * math.cos(math.pi + math.pi * i / n), h * math.sin(math.pi + math.pi * i / n)) for i in range(n + 1)] + [(w * .5, h * .12), (0, h * .16), (-w * .5, h * .12)]


def raya(w, h):
    """Trazo horizontal de puntas finas."""
    return [(-w, 0), (-w * .5, -h), (0, -h * 1.15), (w * .5, -h), (w, 0), (w * .5, h), (0, h * 1.1), (-w * .5, h)]


def gajo(w, h, n=8):
    """Gota con la punta arriba."""
    return [(w * math.cos(a), h * .4 * math.sin(a) - h * .3) for a in (math.pi + math.pi * i / n for i in range(n + 1))] + [(w * .55, h * .1), (0, h * .7), (-w * .55, h * .1)]
