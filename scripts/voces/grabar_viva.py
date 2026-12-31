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
if A.fonos: os.environ['VOZ_FONOS'] = A.fonos; from fonetica import claridad, lee, rivales  # noqa: E402


def despacio(y, sr, k, filtro='atempo={:.3f}'):
    """Más lento sin cambiar el tono."""
    r = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(sr), '-ac', '1', '-i', '-', '-af', filtro.format(k), '-f', 'f32le', '-'], input=y.astype('<f4').tobytes(), capture_output=True, check=True); return np.frombuffer(r.stdout, '<f4').copy()


def tono(y, sr):
    f, _ = pw.dio(y.astype('f8'), sr, f0_floor=80, f0_ceil=600); f = f[f > 0]; return float(np.median(f)) if len(f) else 0


CENTRO = tono(*librosa.load(A.ref, sr=16000))  # altura normal de la voz
VECES = {'silaba': 6, 'palabra': 4, 'frase': 4}; PASA = {'silaba': .8, 'palabra': .95, 'frase': .95}; RITMO = {'silaba': 99, 'palabra': 11, 'frase': 13.5}


def clara(y, sr, x):
    """Claridad de la sílaba; baja si la vocal se confunde con otra, porque «bo» no puede sonar a «ba»."""
    q, oyo = claridad(y, sr, x); r = rivales(lee(y, sr), x); return (q * min(1, r[1] / 1.5) if r else q), oyo


def pedazos(y, sr):
    """Separa por silencios lo que se dijo varias veces: «¡Che! ¡Che! ¡Che!»."""
    h = sr // 100; e = np.array([np.sqrt(np.mean(y[i:i + h] ** 2)) for i in range(0, len(y) - h, h)]); k = np.where(e > .05 * e.max())[0]; c = np.split(k, np.where(np.diff(k) > 6)[0] + 1)
    return [y[max(0, (p[0] - 2) * h):(p[-1] + 4) * h] for p in c if len(p) > 8]


def estira(y, sr, x):
    """Alarga la sílaba para que se alcance a oír. De tres maneras de hacerlo se queda la que suena más clara."""
    d = .62 if len(x.strip('¡!')) < 4 else .7; k = max(.62, min(1, len(y) / sr / d))
    ops = [despacio(y, sr, k) if k < 1 else y, despacio(y, sr, k, 'rubberband=tempo={:.3f}:pitchq=quality:formant=preserved') if k < 1 else y, alarga(y, sr, d)]
    return max(ops, key=lambda z: clara(z, sr, x)[0] + (.05 if len(z) / sr >= d - .05 else 0))


def forma(x, tipo, i):
    t = escrito(x); b = t.strip('¡!.')
    if tipo == 'silaba':
        fuerte = b if re.search('[áéíóú]', b) else re.sub('[aeo]|[iu](?![aeo])', lambda m: m[0].translate(str.maketrans('aeiou', 'áéíóú')), b, count=1) if not re.search('[gq]u[ei]', b) else b  # «¡Bó!»: el acento aclara la vocal
        return [f'¡{b.capitalize()}!', f'¡{fuerte.capitalize()}!', f'¡{fuerte}!', f'¡{b.capitalize()}! ¡{b.capitalize()}! ¡{b.capitalize()}!', f'{fuerte.capitalize()}.', f'¡{fuerte.capitalize()}!'][i % 6]
    if tipo == 'palabra': return t if '!' in t else [f'¡{b.capitalize()}!', f'{b.capitalize()}.'][i % 2]
    return t if t[-1] in '.!?:…' else t + '.'


# Tropiezos conocidos que el reconocedor de palabras «corrige» solo: aquí se exige el sonido
ESTRICTO = {'lee': r'l eː?( e)?( |$)(?!i)', 'taller': r't aː? ?(j|ʝ|dʒ|ʎ)', 'llama': r'(^| )(j|ʝ|dʒ|ʎ) ?a', 'millar': r'm i ?(j|ʝ|dʒ|ʎ)'}


def tropieza(y, sr, x):
    ps = [r for w, r in ESTRICTO.items() if re.search(rf'\b{w}', x.lower())]
    if not ps: return False
    oyo = claridad(y, sr, 'a')[1]; return not all(re.search(r, oyo) for r in ps)


if __name__ == '__main__':
    os.makedirs(A.salida, exist_ok=True); ini = time.time(); colas = collections.defaultdict(list); lista = set(open(A.lista).read().split('\n')) if A.lista else None; vistos = set()
    if lista: VECES.update(silaba=30, palabra=12, frase=8); PASA.update(palabra=.9, silaba=.6)  # lo dudoso merece más tomas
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
            lote, cola[:] = cola[:A.lote], cola[A.lote:]; ys, sr = viva.lote([forma(x, tipo, i) for x, i, _ in lote], 45 if tipo == 'silaba' else 50 if tipo == 'palabra' else 130)
            for (x, i, mejor), y in zip(lote, ys):
                q, oyo = -1, ''
                if len(y) > sr * .1 and np.abs(y).max() > .02:
                    y = recorta(y, sr)
                    if tipo == 'silaba' and i % 6 == 3 and A.fonos: y = max(pedazos(y, sr) or [y], key=lambda z: clara(z, sr, x)[0])
                    if tipo == 'silaba' and A.fonos: y = estira(y, sr, x)
                    t = escrito(x); n = len(t.strip('¡!¿?.')); s = len(y) / sr; q, oyo = clara(y, sr, x) if A.fonos and tipo == 'silaba' else califica(y, sr, x if tipo == 'silaba' else t, tipo == 'silaba')
                    if A.fonos and tipo == 'palabra' and (lista is not None or q <= PASA[tipo]) and ' ' not in x: q = max(q, claridad(y, sr, x)[0]) if lista is None else (q + claridad(y, sr, x)[0]) / 2  # «toro» no es «doro»: ahí el reconocedor de palabras duda
                    if s > {'silaba': 1.1, 'palabra': .6 + .14 * n, 'frase': 1.2 + .16 * n}[tipo]: q -= .5
                    if tipo != 'frase' and (f := tono(y, sr)): q -= .5 * max(0, abs(np.log2(f / CENTRO)) - .25)  # que no brinque de altura entre una y otra
                if q > 0 and A.fonos and tropieza(y, sr, x): q -= .4
                if mejor is None or q > mejor[0]: mejor = (q, y, oyo)
                if q <= PASA[tipo] and i + 1 < VECES[tipo]: cola.append((x, i + 1, mejor)); continue
                q, y, oyo = mejor; b = escrito(x).strip('¡!.'); f = tono(y, sr); r = f'{A.salida}/{nombre(x)}'
                if tipo == 'silaba' and not A.fonos: y = alarga(y, sr, .62 if len(b) < 4 else .7)
                elif tipo != 'silaba':
                    v = len(b) / (len(y) / sr)
                    if v > RITMO[tipo]: y = despacio(y, sr, max(.87, RITMO[tipo] / v))
                guarda(y, sr, r + '.ogg'); json.dump({'texto': x, 'tipo': tipo, 'nota': round(q, 3), 'oyo': oyo, 'tono': round(f), 'dura': round(len(y) / sr, 2)}, open(r + '.json', 'w'), ensure_ascii=False); hechos += 1
                if q < (.5 if tipo == 'silaba' else .9): print(f'{q:.2f} {tipo[0]} {x[:60]} → {oyo}', flush=True)
            print(f'{hechos}/{total} {time.time() - ini:.0f} s', flush=True)
