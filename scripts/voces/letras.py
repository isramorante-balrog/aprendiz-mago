#!/usr/bin/env python3
"""Graba el sonido de cada letra con la voz de las frases, sin fabricar nada: todo sale de algo dicho de corrido.

Uso: python letras.py --salida letras --tomas carpeta [--solo a,m,f] [--veces 4]

Necesita las variables VOZ_BASE, VOZ_REF, VOZ_DICE y VOZ_FONOS (Fase 8 del runbook).

- Vocales: la voz dice «A. A, de avión.» y se conserva la vocal suelta, corta y clara. No se alarga más de un tercio: sostenida parece quejido.
- m, n, ñ, rr: se pide «Mmmmmmá» y se conserva la consonante que la voz sostuvo sola, con la entrada a la vocal.
- l: el final de «sol» o «papel», donde el español la sostiene sin vocal detrás.
- s, f, j: igual, pero el soplido se completa con pedacitos del mismo soplido, en desorden para que no zumbe.
- p, t, k, b, d, g, ch, y: el golpe natural, dicho dos veces, con la vocal apagándose.
- r, w, x: una palabra corta que las lleva.
"""
import argparse, glob, os, subprocess, sys
import numpy as np, soundfile as sf

a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
a.add_argument('--salida', required=True); a.add_argument('--tomas', required=True, help='aquí se guardan las grabaciones completas; si ya hay, se reutilizan')
a.add_argument('--solo', default=''); a.add_argument('--veces', type=int, default=4)
A = a.parse_args(); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fonetica import V as FONO, claridad, lee, vocal  # noqa: E402

DICE = {
    'a': ['A. A, de avión.', 'La a. A.'], 'e': ['E. E, de elefante.', 'La e. E.'], 'i': ['I. I, de iguana.', 'La i. I.'], 'o': ['O. O, de oso.', 'La o. O.'], 'u': ['U. U, de uvas.', 'La u. U.'],
    'm': ['Mmmmmmamá.', 'Mmmmmm, mamá.'], 'n': ['Nnnnnnnada.', 'Annnnnna.', 'Nnnnnnn, nada.'], 'nn': ['Ñññññññame.', 'Añññññña.'], 'l': ['Sol.', 'Azul.', 'Miel.', 'Papel.'], 'y': ['¡Ya!', '¡Ya, ya!', 'Yate.'], 'rr': ['Rrrrrrrrápido.', 'Arrrrrra.'],
    's': ['Ssssssssol.', 'Ssssssssí.'], 'f': ['Fffffffoca.', 'Affffffa.', 'Fffffff.'], 'j': ['Ajjjjjja.', 'Jjjjjjjajá.', 'Jjjjjjjjirafa.'],
    'p': ['Pa, pe, pi.'], 't': ['Ta, te, ti.'], 'k': ['Ka, ke, ki.'], 'b': ['Ba, be, bi.'], 'd': ['Da, de, di.'], 'g': ['Ga, gue, gui.'], 'ch': ['Cha, che, chi.'],
    'r': ['Ere.', '¡Éré!'], 'w': ['Ua.', '¡Uá!'], 'x': ['Eks.', '¡Éks!'],
}
SUENA = {'r': 'ere', 'w': 'ua', 'x': 'eks'}
JUNTO = {'m': 'ma', 'n': 'na', 'nn': 'ña', 'rr': 'rra'}
PASO, VENTANA = .01, .04


def tomas(q):
    fs = sorted(glob.glob(f'{A.tomas}/{q}-*.wav'))
    if not fs:
        import viva
        os.makedirs(A.tomas, exist_ok=True); ys, sr = viva.lote([t for t in DICE[q] for _ in range(A.veces)], 50)
        for i, y in enumerate(ys): sf.write(f'{A.tomas}/{q}-{i:02d}.wav', y, sr)
        fs = sorted(glob.glob(f'{A.tomas}/{q}-*.wav'))
    for f in fs:
        y, sr = sf.read(f, dtype='f4')
        if len(y) > sr * .2 and np.abs(y).max() > .02: yield f, y / np.abs(y).max(), sr


def mira(y, sr):
    """Cada 10 ms: volumen, qué tan entonado, tono, centro de brillo y cuánta energía hay donde viven las vocales abiertas."""
    h, n = int(sr * PASO), int(sr * VENTANA); r = []
    for i in range(0, max(0, len(y) - n), h):
        x = y[i:i + n] * np.hanning(n); e = 10 * np.log10((x ** 2).mean() + 1e-9); c = np.fft.irfft(np.abs(np.fft.rfft(x, 2 * n)) ** 2); lo, hi = int(sr / 480), int(sr / 150); k = lo + int(c[lo:hi].argmax())
        S = np.abs(np.fft.rfft(x)) ** 2 + 1e-12; hz = np.fft.rfftfreq(n, 1 / sr); r.append((e, c[k] / (c[0] + 1e-9), sr / k, (S * hz).sum() / S.sum(), 10 * np.log10(S[(hz > 900) & (hz < 3500)].sum() / S.sum())))
    return np.array(r).reshape(-1, 5).T


def corridas(m, minimo):
    """Tramos seguidos de Verdadero."""
    k = np.where(m)[0]
    return [(p[0], p[-1] + 1) for p in np.split(k, np.where(np.diff(k) > 1)[0] + 1) if len(p) >= minimo]


def estira(y, sr, k):
    if k <= 1.02: return y
    r = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(sr), '-ac', '1', '-i', '-', '-af', f'rubberband=tempo={1 / k:.3f}:pitchq=quality:formant=preserved', '-f', 'f32le', '-'], input=y.astype('<f4').tobytes(), capture_output=True, check=True); return np.frombuffer(r.stdout, '<f4').copy()


def orillas(y, sr, entra, sale):
    y = y.copy(); p, q = min(len(y) // 2, int(sr * entra)), min(len(y) // 2, int(sr * sale)); y[:p] *= .5 - .5 * np.cos(np.pi * np.arange(p) / p); y[-q:] *= .5 + .5 * np.cos(np.pi * np.arange(q) / q); return y


def corte(y, sr, i, j): return y[int(i * PASO * sr):int((j * PASO + VENTANA / 2) * sr)]


def una_vocal(q):
    ops = []
    for f, y, sr in tomas(q):
        e, v, t, _, _ = mira(y, sr)
        for i, j in corridas(e > e.max() - 24, 14):
            if j - i > 60: continue  # más de 0.6 s: trae pegada otra palabra
            z = corte(y, sr, max(0, i - 1), j); s = v[i:j]; tono = np.median(t[i:j]); medio = slice(i + (j - i) // 5, j - (j - i) // 4)
            if np.log2(tono / 300) > .5 or s.mean() < .6: continue
            n = s.mean() - .5 * abs(np.log2(tono / 290)) - .02 * np.abs(np.diff(e[medio])).mean() - .4 * abs((j - i) * PASO - .32) - .5 * np.std(np.log2(t[medio] / tono))
            ops.append((n, z, sr, f'{os.path.basename(f)} {i * 10}-{j * 10} ms, {tono:.0f} Hz'))
    n, z, sr, que = max(((n + .8 * vocal(lee(z, sr))[q] + .9 * claridad(z, sr, q)[0], z, sr, que) for n, z, sr, que in sorted(ops, key=lambda o: -o[0])[:6]), key=lambda o: o[0]); d = len(z) / sr; return orillas(estira(z, sr, min(1.33, max(1, .46 / d))), sr, .012, .09), sr, f'{n:.2f} {que}'


def tramos_rr(e, b):
    """El redoble trae cierres; se toma desde que arranca la voz hasta la primera vocal abierta."""
    k = np.where(e > e.max() - 22)[0]; i = k[0]; v = np.where(np.convolve(b[i:] > -5.5, np.ones(6), 'valid') == 6)[0]
    return [(i, i + v[0])] if len(v) and 14 <= v[0] <= 60 else []


def ele():
    ops = []
    for f, y, sr in tomas('l'):
        e, v, t, _, b = mira(y, sr); b = np.convolve(np.pad(b, 2, 'edge'), np.ones(5) / 5, 'valid'); k = corridas((e > e.max() - 26) & (v > .5), 12)
        if not k: continue
        i, j = k[-1]; ab = np.where(b[i:j] > -10)[0]; i = i + (ab[-1] + 3 if len(ab) else j - i)
        if j - i < 8: continue
        tono = np.median(t[i:j]); n = min(.3, (j - i) * PASO) * 3 - .04 * b[i:j].std() - .5 * abs(np.log2(tono / 270)) - .8 * np.std(np.log2(t[i:j] / tono)); ops.append((n, corte(y, sr, i, j), sr, f'{os.path.basename(f)} {i * 10}-{j * 10} ms, {tono:.0f} Hz', corte(y, sr, max(0, i - 14), j)))
    n, z, sr, que = max(((n + .8 * (' l' in (o := claridad(u, sr, 'l')[1]) or o == 'l'), z, sr, f'{que}, se oyó «{o}»') for n, z, sr, que, u in sorted(ops, key=lambda o: -o[0])[:6]), key=lambda o: o[0]); d = len(z) / sr; return orillas(estira(z, sr, min(2, max(1, .5 / d))), sr, .04, .1), sr, f'{n:.2f} {que}'


def sostenida(q):
    ops = []; techo = {'m': -17, 'n': -17, 'nn': -17, 'rr': -7}[q]
    for f, y, sr in tomas(q):
        e, v, t, _, b = mira(y, sr); b = np.convolve(np.pad(b, 2, 'edge'), np.ones(5) / 5, 'valid')
        for i, j in tramos_rr(e, b) if q == 'rr' else corridas((e > e.max() - 24) & (v > .55) & (b < techo), 9):
            sig = b[j:j + 9]
            if not len(sig) or sig.max() < techo + 5: continue  # debe desembocar en una vocal abierta
            j = min(j, len(b)); i = max(i, j - 60); z = corte(y, sr, i, j - 1); u = corte(y, sr, i, j + 16); tono = np.median(t[i:j])
            n = min(.5, (j - i) * PASO) * 2 - .03 * b[i:j].std() - .5 * abs(np.log2(tono / 290)) - .8 * np.std(np.log2(t[i:j] / tono)) * (q != 'rr')
            ops.append((n, z, sr, f'{os.path.basename(f)} {i * 10}-{j * 10} ms, {tono:.0f} Hz', u))
    n, z, sr, que = max(((n + 1.4 * (o := claridad(u, sr, JUNTO[q]))[0], z, sr, f'{que}, se oyó «{o[1]}»') for n, z, sr, que, u in sorted(ops, key=lambda o: -o[0])[:6]), key=lambda o: o[0]); d = len(z) / sr; return orillas(estira(z, sr, min(2, max(1, .6 / d))), sr, .04, .07), sr, f'{n:.2f} {que}'


def soplido(q):
    piso = {'s': 5500, 'f': 4200, 'j': 2000}[q]; mejor = None
    for f, y, sr in tomas(q):
        e, v, _, c, _ = mira(y, sr)
        for i, j in corridas((e > e.max() - 34) & (v < .45) & (c > piso) & (c < (4700 if q == 'j' else 12000)), 8):
            n = min(.4, (j - i) * PASO) * 3 - c[i:j].std() / 2500 + .02 * e[i:j].mean() + (.6 if j < len(v) - 6 and v[j + 2:j + 6].mean() > .6 else 0)
            if mejor is None or n > mejor[0]: mejor = (n, corte(y, sr, i + 1, j - 2), sr, f'{os.path.basename(f)} {i * 10}-{j * 10} ms, brillo {c[i:j].mean():.0f} Hz')
    n, z, sr, que = mejor; g = min(len(z), int(sr * .06)); azar = np.random.default_rng(7); largo = int(sr * .75); o = np.zeros(largo + g, 'f4'); w = np.sqrt(np.hanning(g + 2)[1:-1]); r = np.sqrt((z ** 2).mean())
    for k in range(0, largo, g // 4):
        i = int(azar.integers(0, max(1, len(z) - g))); p = z[i:i + g]; o[k:k + g] += p * w * (r / (np.sqrt((p ** 2).mean()) + 1e-6))
    return orillas(o[:largo], sr, .1, .2), sr, f'{n:.2f} {que}'


def golpe(q):
    ops = []
    for f, y, sr in tomas(q):
        e, v, _, _, _ = mira(y, sr); c = corridas(e > e.max() - 30, 8)
        if not c: continue
        i, j = c[0]; z = corte(y, sr, max(0, i - (4 if q in 'bdgy' else 1)), min(j, i + 26)); ops.append((claridad(z, sr, q + 'a')[0], z, sr, os.path.basename(f), v[i:j]))
    ops.sort(key=lambda o: -o[0]); (n, z, sr, f, v) = ops[0]; k = np.where(v > .7)[0]; voz = (k[0] if len(k) else 4) * PASO; d = max(.1, min(.2, voz + .085)); z = orillas(z[:int(sr * d)], sr, .004, .06)
    return np.concatenate([z, np.zeros(int(sr * .3), 'f4'), z * .95]), sr, f'{n:.2f} {f}, {d * 1000:.0f} ms'


def palabra(q):
    mejor = max(((claridad(y, sr, SUENA[q])[0] - max(0, len(y) / sr - 1.2), y, sr, os.path.basename(f)) for f, y, sr in tomas(q)), key=lambda o: o[0]); n, y, sr, f = mejor
    e = mira(y, sr)[0]; c = corridas(e > e.max() - 32, 5); return orillas(corte(y, sr, max(0, c[0][0] - 2), c[-1][1] + 2), sr, .01, .08), sr, f'{n:.2f} {f}'


FUERZA = {'s': .05, 'f': .06, 'j': .075}  # un soplido al volumen de una vocal lastima


def guarda(q, y, sr):
    e = np.sqrt(np.convolve(y ** 2, np.ones(sr // 50) / (sr // 50), 'same')); y = y * (FUERZA.get(q, .13) / np.sqrt((y[e > e.max() * .15] ** 2).mean())); y = y * min(1, .95 / np.abs(y).max()); y = np.concatenate([np.zeros(sr // 100, 'f4'), y])
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(sr), '-ac', '1', '-i', '-', '-c:a', 'libopus', '-b:a', '40k', '-ar', '48000', '-application', 'audio', f'{A.salida}/f-{q}.ogg'], input=y.astype('<f4').tobytes(), check=True)


if __name__ == '__main__':
    os.makedirs(A.salida, exist_ok=True); solo = set(filter(None, A.solo.split(',')))
    for q in DICE:
        if solo and q not in solo: continue
        y, sr, que = (una_vocal if q in 'aeiou' else ele if q == 'l' else sostenida if q in JUNTO else soplido if q in 'sfj' else palabra if q in SUENA else golpe)(*[q][q == 'l':]); guarda(q, y, sr); print(q, f'{len(y) / sr:.2f} s', que, flush=True)
