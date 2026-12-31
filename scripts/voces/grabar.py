#!/usr/bin/env python3
"""Graba con voz neuronal todo lo que dice la app y comprueba cada clip con un reconocedor de voz.

Uso: python grabar.py --frases frases.json --modelos carpeta --salida clips [--voz 4] [--parte 0/2]

Para cada texto se graban varias tomas y se queda la que el reconocedor entiende mejor.
Las sílabas y las letras se alargan con WORLD para que el niño alcance a oírlas.
Se puede interrumpir: al volver a correrlo sigue donde iba.
"""
import argparse, hashlib, json, os, re, subprocess, unicodedata
import librosa, numpy as np, pyworld as pw
try: import sherpa_onnx as so
except ImportError: so = None  # la voz expresiva no lo usa
from faster_whisper import WhisperModel
from faster_whisper.tokenizer import Tokenizer

a = argparse.ArgumentParser(description=__doc__)
a.add_argument('--frases', required=True, help='JSON que crea frases.mjs')
a.add_argument('--modelos', required=True, help='carpeta con st/ (Supertonic 3) y small/ o el nombre de un modelo de Whisper')
a.add_argument('--salida', required=True, help='carpeta de los .ogg')
a.add_argument('--voz', type=int, default=4, help='0 a 4 son de mujer, 5 a 9 de hombre')
a.add_argument('--parte', default='0/1', help='reparte el trabajo: 0/2 y 1/2 corren a la vez')
a.add_argument('--solo', help='rehace solo los textos de este tipo o que cumplan esta expresión')
a.add_argument('--debajo', type=float, help='rehace, con más tomas, las palabras y frases con nota menor')
a.add_argument('--lista', help='archivo con textos por rehacer, uno por línea')
A = a.parse_args()
LISTA = set(open(A.lista).read().split('\n')) if A.lista else set()
m = os.path.join(A.modelos, 'st')
tts = None
def abre(): return so.OfflineTts(so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(num_threads=1, supertonic=so.OfflineTtsSupertonicModelConfig(
    duration_predictor=f'{m}/duration_predictor.onnx', text_encoder=f'{m}/text_encoder.onnx', vector_estimator=f'{m}/vector_estimator.onnx',
    vocoder=f'{m}/vocoder.onnx', tts_json=f'{m}/tts.json', unicode_indexer=f'{m}/unicode_indexer.bin', voice_style=f'{m}/voice.bin'))))
oido = WhisperModel('small', device='cpu', compute_type='int8', cpu_threads=4 if os.environ.get('VOZ_REF') else 1)
tok = Tokenizer(oido.hf_tokenizer, True, task='transcribe', language='es')


def di(x, vel=0.95, pasos=10):
    if os.environ.get('VOZ_REF'):  # voz expresiva: letras.py y verificar.py también la usan
        import viva
        ys, sr = viva.lote([x], 60); return ys[0], sr
    global tts; tts = tts or abre()
    g = so.GenerationConfig(); g.sid = A.voz; g.num_steps = pasos; g.speed = vel; g.extra = {'lang': 'es'}
    r = tts.generate(x, g); return np.array(r.samples, 'f4'), r.sample_rate


def recorta(y, sr, u=0.03):
    h = sr // 100; e = np.array([np.sqrt(np.mean(y[i:i + h] ** 2)) for i in range(0, len(y) - h, h)])
    k = np.where(e > u * e.max())[0]; return y[max(0, (k[0] - 2) * h):(k[-1] + 5) * h]


def alarga(y, sr, dur):
    """Estira solo el centro de la vocal hasta llegar a `dur` segundos; las consonantes no cambian."""
    if len(y) / sr >= dur: return y
    x = y.astype('f8'); f0, t = pw.harvest(x, sr, f0_floor=90, f0_ceil=650); f0 = pw.stonemask(x, f0, t, sr)
    sp = pw.cheaptrick(x, f0, t, sr); ap = pw.d4c(x, f0, t, sr); n = len(t)
    e = np.convolve(np.sqrt(sp.sum(1)) * (f0 > 0), np.ones(9) / 9, 'same'); c = int(e.argmax()); q = max(4, int(n * .09))
    i0, i1 = max(1, c - q), min(n - 2, c + q); falta = int(dur / .005) - n; tramo = i1 - i0
    idx = np.concatenate([np.arange(i0), np.linspace(i0, i1, tramo + falta), np.arange(i1 + 1, n)])
    b = idx.astype(int); w = (idx - b)[:, None]; d = np.minimum(b + 1, n - 1)
    S = np.exp((1 - w) * np.log(sp[b] + 1e-16) + w * np.log(sp[d] + 1e-16)); P = (1 - w) * ap[b] + w * ap[d]
    F = np.where((f0[b] > 0) & (f0[d] > 0), (1 - w[:, 0]) * f0[b] + w[:, 0] * f0[d], f0[b])
    return pw.synthesize(F.copy(order='C'), S.copy(order='C'), np.clip(P, 0, 1).copy(order='C'), sr).astype('f4')


def limpia(s): return re.sub(r'[^a-zñ0-9 ]', '', unicodedata.normalize('NFD', s.lower().replace('ñ', '\1')).encode('ascii', 'ignore').decode().replace('\1', 'ñ')).strip()


def suena(s):
    s = limpia(s)
    for x, z in [('ch', 'C'), ('ll', 'y'), ('qu', 'k'), ('gu(?=[ei])', 'G'), ('g(?=[ei])', 'j'), ('c(?=[ei])', 's'), ('c', 'k'), ('z', 's'), ('v', 'b'), ('h', ''), ('rr', 'r'), ('w', 'gu'), ('x', 'ks'), (r'(.)\1+', r'\1')]: s = re.sub(x, z, s)
    return s.replace(' ', '')


def lev(p, q):
    d = list(range(len(q) + 1))
    for i, x in enumerate(p, 1):
        o, d[0] = d[0], i
        for j, z in enumerate(q, 1): o, d[j] = d[j], min(d[j] + 1, d[j - 1] + 1, o + (x != z))
    return d[-1]


def califica(y, sr, texto, corto):
    """0 a 1: qué tan claro se oye `texto`."""
    x = librosa.resample(y, orig_sr=sr, target_sr=16000); x = np.concatenate([np.zeros(4000, 'f4'), x, np.zeros(6000, 'f4')])
    f = oido.feature_extractor(x); n = f.shape[-1]; largo = min(3000, max(600, n + 100))
    f = np.pad(f, ((0, 0), (0, max(0, largo - n))))[:, :largo]  # ventana corta: diez veces más rápido e igual de certero
    enc = oido.encode(np.ascontiguousarray(f, 'f4'))
    if corto:
        r = max(float(np.exp(np.mean(np.log(np.array(oido.model.align(enc, tok.sot_sequence, [tok.encode(v)], min(3000, n))[0].text_token_probs) + 1e-5)))) for v in (' ' + texto.capitalize(), ' ¡' + texto.capitalize() + '!', ' ' + texto))
        return r, ''
    g = oido.model.generate(enc, [list(tok.sot_sequence) + [tok.no_timestamps]], beam_size=1, max_length=200)[0]
    h = re.sub(r'\b[1-3]?\d\b', lambda z: letra(z[0]) if z[0] != '0' else 'cero', tok.decode(g.sequences_ids[0]).strip()); p, q = suena(texto), suena(h)
    return 1 - lev(p, q) / max(1, len(p)), h


CIFRAS = {'1': 'una', '2': 'dos', '3': 'tres', '4': 'cuatro', '5': 'cinco', '6': 'seis', '7': 'siete', '8': 'ocho', '9': 'nueve', '10': 'diez', '11': 'once', '12': 'doce', '13': 'trece', '14': 'catorce', '15': 'quince', '16': 'dieciséis', '17': 'diecisiete', '18': 'dieciocho', '19': 'diecinueve', '20': 'veinte', '30': 'treinta', '40': 'cuarenta'}


def letra(n):
    n = int(n)
    if str(n) in CIFRAS: return CIFRAS[str(n)]
    d = {2: 'veinti', 3: 'treinta y '}[n // 10]; r = (d + CIFRAS[str(n % 10)]); return {'veintidos': 'veintidós', 'veintitres': 'veintitrés', 'veintiseis': 'veintiséis'}.get(r, r)


def escrito(x):
    """Cómo se escribe para que la voz lo lea bien."""
    x = x.replace('4x4', 'cuatro por cuatro').replace('Fórmula 1', 'Fórmula uno').replace('Muscle Car', 'Másel Car').replace('¿R o L?', '¿Erre o ele?').replace('Kaiju', 'Káiyu')
    x = re.sub(r'\b([Tt])aller\b', r'\1ayer', x); x = re.sub(r'\b([Ll])ee\b', r'\1ée', x)
    return re.sub(r'\d+', lambda q: letra(q[0]), x)


def guarda(y, sr, ruta):
    h = sr // 100; e = np.array([np.sqrt(np.mean(y[i:i + h] ** 2)) for i in range(0, max(1, len(y) - h), h)]); r = np.sqrt(np.mean(e[e > e.max() * .15] ** 2))
    y = y * (0.13 / r); y = np.tanh(y * 1.05) if np.abs(y).max() > .9 else y
    k = int(sr * .008); y = y.copy(); y[:k] *= np.linspace(0, 1, k); y[-k * 4:] *= np.linspace(1, 0, k * 4)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(sr), '-ac', '1', '-i', '-', '-c:a', 'libopus', '-b:a', '32k', '-ar', '48000', '-application', 'audio', ruta], input=y.astype('<f4').tobytes(), check=True)


def clave(x):  # igual que en src/audio/voz.ts
    return re.sub(r'[.:,;]+$', '', re.sub(r'\s+', ' ', x.strip().lower()))


def nombre(x): return hashlib.sha1(clave(x).encode()).hexdigest()[:12]


if __name__ == '__main__':
    os.makedirs(A.salida, exist_ok=True); i, n = map(int, A.parte.split('/'))
    pend = {}
    for x, tipo in json.load(open(A.frases))['voz'].items(): pend.setdefault(clave(x), (x, tipo))
    for x, tipo in list(pend.values())[i::n]:
        r = os.path.join(A.salida, nombre(x)); ojo = A.solo and (A.solo == tipo or re.search(A.solo, x)) or x in LISTA
        if os.path.exists(r + '.json'):
            vieja = json.load(open(r + '.json'))['nota']; ojo = ojo or (A.debajo and tipo != 'silaba' and vieja < A.debajo)
            if not ojo: continue
        elif A.debajo: continue
        if (A.solo or A.lista) and not ojo: continue
        t = escrito(x); corto = tipo == 'silaba'; base = t.strip('¡!.')
        if corto: tomas = [(f'¡{base.capitalize()}!', .8), (f'{base.capitalize()}.', .72), (f'¡{base.capitalize()}!', .7), (f'¡{base}!', .8), (f'{base}.', .8)]
        elif tipo == 'palabra': tomas = [(t if '!' in t else f'{base.capitalize()}.', .85), (f'¡{base.capitalize()}!', .82), (f'{base}.', .8)]
        else: tomas = [(t if t[-1] in '.!?:' else t + '.', .82)] * 2 + [(t, .78)]
        if A.debajo or A.lista: tomas += [(f, v * k) for k in (.92, 1.1, .84, 1.2) for f, v in tomas[:2]]
        mejor = None
        for f, v in tomas:
            y, sr = di(f, v, 12); y = recorta(y, sr); q, oyo = califica(y, sr, x if corto else t, corto)
            if tipo == 'palabra' and len(y) / sr > .55 + .13 * len(base): q -= .5  # la dijo dos veces
            if mejor is None or q > mejor[0] + (.03 if not corto else 0): mejor = (q, y, sr, oyo)
            if q > (.95 if not corto else .85): break
        q, y, sr, oyo = mejor
        if corto: y = alarga(y, sr, .62 if len(base) < 4 else .7)
        guarda(y, sr, r + '.ogg'); json.dump({'texto': x, 'tipo': tipo, 'nota': round(q, 3), 'oyo': oyo, 'dura': round(len(y) / sr, 2)}, open(r + '.json', 'w'), ensure_ascii=False)
        print(f'{q:.2f} {tipo[0]} {x[:60]} {"→ " + oyo if q < .9 and oyo else ""}', flush=True)
