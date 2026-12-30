#!/usr/bin/env python3
"""Crea el sonido de cada letra, alargado y con énfasis, con la misma voz de las frases.

Uso: python letras.py --modelos carpeta --salida clips [--voz 4]

- Vocales: «aaa», «eee»…, con la melodía de quien enseña.
- Consonantes que se pueden sostener (m, n, ñ, l, s, f, j, y): se toma su centro dentro de una palabra y se alarga.
- rr: el rugido se repite sin cambiar su velocidad.
- Consonantes de golpe (p, t, k, b, d, g, ch): no se pueden alargar sin deformarlas; se dicen tres veces, cortas.
"""
import argparse, os, sys
import numpy as np, pyworld as pw

a = argparse.ArgumentParser(description=__doc__)
a.add_argument('--modelos', required=True); a.add_argument('--salida', required=True); a.add_argument('--voz', default='4')
A = a.parse_args()
sys.argv = ['x', '--frases', '-', '--modelos', A.modelos, '--salida', A.salida, '--voz', A.voz]
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from grabar import alarga, califica, di, guarda, recorta  # noqa: E402

MS = .005


def analiza(y, sr):
    x = y.astype('f8'); f0, t = pw.harvest(x, sr, f0_floor=90, f0_ceil=450); f0 = pw.stonemask(x, f0, t, sr)
    return f0, pw.cheaptrick(x, f0, t, sr), pw.d4c(x, f0, t, sr)


def centro(sp):
    """Cuadro de la consonante en «aCa»: el que menos se parece a las dos vocales."""
    n = len(sp); L = np.log(sp[:, ::16] + 1e-12); L = L - L.mean(1, keepdims=True); e = np.log(sp.sum(1) + 1e-12)
    v = L[int(n * .15):int(n * .28)].mean(0); w = L[int(n * .68):int(n * .82)].mean(0)
    d = np.minimum(((L - v) ** 2).mean(1), ((L - w) ** 2).mean(1)) + .3 * np.maximum(0, np.median(e) - e)
    d = np.convolve(d, np.ones(5) / 5, 'same'); i = int(n * .25); j = int(n * .7); return i + int(d[i:j].argmax())


def curva(m, base):
    x = np.linspace(0, 1, m); r = np.convolve(np.random.default_rng(3).normal(0, 1, m + 40), np.ones(20) / 20, 'same')[20:20 + m]
    return base * (1.02 + .10 * np.sin(np.pi * np.minimum(1, x * 1.15)) - .10 * x ** 2) * (1 + .006 * np.sin(2 * np.pi * 5 * x * m * MS) * np.clip(x * 2 - .4, 0, 1) + .008 * r)


def sosten(f0, sp, ap, sr, i, j, dur, voz=True):
    """Recorre de ida y vuelta los cuadros i…j durante `dur` segundos."""
    m = int(dur / MS); tramo = max(1, j - i)
    paso = np.linspace(0, max(1, round(m / (2 * tramo) / 3)) * 2 * tramo, m)
    q = i + tramo - np.abs(paso % (2 * tramo) - tramo); b = q.astype(int); w = (q - b)[:, None]; d = np.minimum(b + 1, len(sp) - 1)
    S = np.exp((1 - w) * np.log(sp[b] + 1e-16) + w * np.log(sp[d] + 1e-16)); P = np.clip((1 - w) * ap[b] + w * ap[d], 0, 1)
    base = np.median(f0[f0 > 0]); F = curva(m, base) if voz else np.zeros(m)
    if not voz: P = np.ones_like(P)
    y = pw.synthesize(F.copy(order='C'), S.copy(order='C'), P.copy(order='C'), sr); n = len(y); k = np.arange(n)
    e = np.minimum(1, k / (sr * .04)) * np.minimum(1, (n - k) / (sr * .16)); return (y * (.5 - .5 * np.cos(np.pi * e))).astype('f4')


def trino(o, sr, hz=26, hondo=.82):
    """Golpes de la lengua: cierres breves y parejos, como en «rrr»."""
    k = np.arange(len(o)) / sr; f = (k * hz + .06 * np.sin(6 * np.pi * k)) % 1; return (o * (1 - hondo * np.exp(-((f - .5) / .13) ** 2))).astype('f4')


def golpe(y, sr, ms):
    y = y[:int(sr * ms / 1000)].copy(); k = int(sr * .03); y[-k:] *= np.linspace(1, 0, k) ** 1.5
    pausa = np.zeros(int(sr * .24), 'f4'); return np.concatenate([y, pausa, y * .95, pausa, y])


def dicho(x, vel=.7):
    y, sr = di(x, vel, 14); return recorta(y, sr), sr


os.makedirs(A.salida, exist_ok=True)
for q in 'aeiou':
    y, sr = dicho(f'¡{q.upper()}!'); f0, sp, ap = analiza(y, sr); n = len(sp)
    o = sosten(f0, sp, ap, sr, int(n * .3), int(n * .6), 1.15); guarda(o, sr, f'{A.salida}/f-{q}.ogg'); print(q, round(califica(o, sr, q, True)[0], 2), flush=True)
SUENA = {'m': ['ma'], 'n': ['na'], 'ñ': ['ña'], 'l': ['la'], 'y': ['ya'], 's': ['sa'], 'f': ['fa'], 'j': ['ja'], 'rr': ['rra', 'ra']}
for q, x, voz in [('m', 'Ama', 1), ('n', 'Ana', 1), ('ñ', 'Aña', 1), ('l', 'Ala', 1), ('y', 'Aya', 1), ('s', 'Asa', 0), ('f', 'Afa', 0), ('j', 'Aja', 0), ('rr', 'Arra', 1)]:
    mejor = None
    for toma in range(5):
        y, sr = dicho(f'¡{x}!'); f0, sp, ap = analiza(y, sr); c = centro(sp)
        o = sosten(f0, sp, ap, sr, c - 3, c + 3, 1.0, bool(voz))
        if q == 'rr': o = trino(o, sr)
        # Comprobación: pegado a la vocal que le seguía debe oírse la sílaba, más que sus rivales
        resto = y[int((c + 2) * MS * sr):]; k = int(sr * .02); g = o[:-int(sr * .16)] / np.abs(o).max() * np.sqrt(np.mean(y[int((c - 2) * MS * sr):int((c + 2) * MS * sr)] ** 2)) / np.sqrt(np.mean((o / np.abs(o).max()) ** 2))
        u = np.concatenate([g[:-k], g[-k:] * np.linspace(1, 0, k) + resto[:k] * np.linspace(0, 1, k), resto[k:]]); n = {z: califica(u, sr, z, True)[0] for v in SUENA.values() for z in v}
        propia = max(n[z] for z in SUENA[q]); rival = max((v, z) for z, v in n.items() if z not in SUENA[q]); m = propia / max(1e-3, rival[0])
        if mejor is None or m > mejor[0]: mejor = (m, o, sr, propia, rival[1])
    m, o, sr, propia, rival = mejor; guarda(o, sr, f"{A.salida}/f-{ {'ñ': 'nn'}.get(q, q) }.ogg"); print(q, f'{propia:.2f}, {m:.1f} veces más que {rival}', flush=True)
for q, x, ms in [('p', 'Pa', 105), ('t', 'Ta', 105), ('k', 'Ka', 120), ('b', 'Ba', 150), ('d', 'Da', 150), ('g', 'Ga', 150), ('ch', 'Cha', 170)]:
    y, sr = dicho(f'¡{x}!'); guarda(golpe(y, sr, ms), sr, f'{A.salida}/f-{q}.ogg'); print(q, flush=True)
for q, x in [('r', '¡Ere!'), ('w', '¡Ua!'), ('x', '¡Eks!')]:
    y, sr = dicho(x); guarda(alarga(y, sr, .75), sr, f'{A.salida}/f-{q}.ogg'); print(q, flush=True)
