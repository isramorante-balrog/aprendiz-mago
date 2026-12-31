#!/usr/bin/env python3
"""Graba lo que dice la app con una voz expresiva (Qwen3-TTS, licencia Apache 2.0) y comprueba cada clip.

Uso: python grabar_viva.py --frases frases.json --modelos carpeta --salida clips --base Qwen3-TTS-0.6B-Base --ref ref.wav --dice "texto de ref.wav"

La voz de referencia se diseña con disenar.py: no imita a ninguna persona. De ella se toman el timbre y el ánimo.
Se puede interrumpir: al volver a correrlo sigue donde iba.
"""
import argparse, collections, json, os, re, subprocess, sys, time
import librosa, numpy as np, pyworld as pw

a = argparse.ArgumentParser(description=__doc__)
for x in ('frases', 'modelos', 'salida', 'base', 'ref', 'dice'): a.add_argument('--' + x, required=True)
a.add_argument('--lote', type=int, default=12); a.add_argument('--fonos', help='carpeta del oído fonético; revisa mejor las sílabas'); a.add_argument('--tipo'); a.add_argument('--lista'); a.add_argument('--tope', type=float, default=1e9, help='segundos antes de parar')
A = a.parse_args()
sys.argv = ['x', '--frases', A.frases, '--modelos', A.modelos, '--salida', A.salida]; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
os.environ.update(VOZ_BASE=A.base, VOZ_REF=A.ref, VOZ_DICE=A.dice)
from grabar import alarga, califica, clave, escrito, guarda, nombre, recorta  # noqa: E402
import viva  # noqa: E402
if A.fonos: os.environ['VOZ_FONOS'] = A.fonos; from fonetica import claridad  # noqa: E402


def despacio(y, sr, k):
    """Más lento sin cambiar el tono."""
    r = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(sr), '-ac', '1', '-i', '-', '-af', f'atempo={k:.3f}', '-f', 'f32le', '-'], input=y.astype('<f4').tobytes(), capture_output=True, check=True); return np.frombuffer(r.stdout, '<f4').copy()


def tono(y, sr):
    f, _ = pw.dio(y.astype('f8'), sr, f0_floor=80, f0_ceil=600); f = f[f > 0]; return float(np.median(f)) if len(f) else 0


CENTRO = tono(*librosa.load(A.ref, sr=16000))  # altura normal de la voz
VECES = {'silaba': 6, 'palabra': 4, 'frase': 4}; PASA = {'silaba': .8, 'palabra': .95, 'frase': .95}; RITMO = {'silaba': 99, 'palabra': 11, 'frase': 13.5}


def forma(x, tipo, i):
    t = escrito(x); b = t.strip('¡!.')
    if tipo == 'silaba': return [f'¡{b.capitalize()}!', f'{b.capitalize()}.', f'¡{b}!'][i % 3]
    if tipo == 'palabra': return t if '!' in t else [f'¡{b.capitalize()}!', f'{b.capitalize()}.'][i % 2]
    return t if t[-1] in '.!?:…' else t + '.'


if __name__ == '__main__':
    os.makedirs(A.salida, exist_ok=True); ini = time.time(); colas = collections.defaultdict(list); lista = set(open(A.lista).read().split('\n')) if A.lista else None; vistos = set()
    for x, tipo in json.load(open(A.frases))['voz'].items():
        k = clave(x)
        if k in vistos or A.tipo and tipo != A.tipo or lista is not None and x not in lista: continue
        vistos.add(k)
        if lista is None and os.path.exists(f'{A.salida}/{nombre(x)}.json'): continue
        colas[tipo].append((x, 0, None))
    total = sum(map(len, colas.values())); hechos = 0; print(total, 'por grabar', flush=True)
    for tipo, cola in colas.items():
        cola.sort(key=lambda q: -len(q[0]))  # parejos en largo: el lote no espera al más tardado
        while cola and time.time() - ini < A.tope:
            lote, cola[:] = cola[:A.lote], cola[A.lote:]; ys, sr = viva.lote([forma(x, tipo, i) for x, i, _ in lote], 40 if tipo == 'silaba' else 50 if tipo == 'palabra' else 130)
            for (x, i, mejor), y in zip(lote, ys):
                q, oyo = -1, ''
                if len(y) > sr * .1 and np.abs(y).max() > .02:
                    y = recorta(y, sr); t = escrito(x); n = len(t.strip('¡!¿?.')); s = len(y) / sr; q, oyo = claridad(y, sr, x) if A.fonos and tipo == 'silaba' else califica(y, sr, x if tipo == 'silaba' else t, tipo == 'silaba')
                    if s > {'silaba': .9, 'palabra': .6 + .14 * n, 'frase': 1.2 + .16 * n}[tipo]: q -= .5
                    if tipo != 'frase' and (f := tono(y, sr)): q -= .5 * max(0, abs(np.log2(f / CENTRO)) - .25)  # que no brinque de altura entre una y otra
                if mejor is None or q > mejor[0]: mejor = (q, y, oyo)
                if q <= PASA[tipo] and i + 1 < VECES[tipo]: cola.append((x, i + 1, mejor)); continue
                q, y, oyo = mejor; b = escrito(x).strip('¡!.'); f = tono(y, sr); r = f'{A.salida}/{nombre(x)}'
                if tipo == 'silaba': y = alarga(y, sr, .62 if len(b) < 4 else .7)
                else:
                    v = len(b) / (len(y) / sr)
                    if v > RITMO[tipo]: y = despacio(y, sr, max(.87, RITMO[tipo] / v))
                guarda(y, sr, r + '.ogg'); json.dump({'texto': x, 'tipo': tipo, 'nota': round(q, 3), 'oyo': oyo, 'tono': round(f), 'dura': round(len(y) / sr, 2)}, open(r + '.json', 'w'), ensure_ascii=False); hechos += 1
                if q < (.5 if tipo == 'silaba' else .9): print(f'{q:.2f} {tipo[0]} {x[:60]} → {oyo}', flush=True)
            print(f'{hechos}/{total} {time.time() - ini:.0f} s', flush=True)
