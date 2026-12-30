#!/usr/bin/env python3
"""Comprueba las sílabas sueltas: cada una debe parecerse más a sí misma que a sus rivales.

Uso: python verificar.py --modelos carpeta --clips clips [--parte 0/2]

Un reconocedor de voz duda con sonidos tan cortos, por eso no se le pide que
transcriba: se comparan las probabilidades de la sílaba y de otras parecidas.
Con --rehacer graba de nuevo las que fallan y se queda con la toma más clara.
"""
import argparse, glob, json, os, sys
import soundfile as sf

a = argparse.ArgumentParser(description=__doc__)
a.add_argument('--modelos', required=True); a.add_argument('--clips', required=True); a.add_argument('--parte', default='0/1'); a.add_argument('--lista', help='archivo con las sílabas por revisar; sin él, todas'); a.add_argument('--rehacer', action='store_true'); a.add_argument('--voz', default='4')
A = a.parse_args(); i, n = map(int, A.parte.split('/'))
sys.argv = ['x', '--frases', '-', '--modelos', A.modelos, '--salida', A.clips, '--voz', A.voz]
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from grabar import alarga, califica, di, guarda, recorta, suena  # noqa: E402

LISTA = set(open(A.lista).read().split('\n')) if A.lista else set()
fichas = [(f, json.load(open(f))) for f in sorted(glob.glob(f'{A.clips}/*.json'))]
todas = sorted({d['texto'].lower() for _, d in fichas if d['tipo'] == 'silaba'})
VOC = 'aeiouáéíóú'
esqueleto = lambda s: ''.join('V' if c in VOC else 'C' for c in suena(s))
for f, d in [x for x in fichas if x[1]['tipo'] == 'silaba'][i::n]:
    t = d['texto'].lower()
    if len(t) == 1 or (A.lista and t not in LISTA): continue
    v = [c for c in suena(t) if c in 'aeiou']; r = {}
    for x in todas:  # misma vocal con otra consonante, o misma consonante con otra vocal
        k = suena(x)
        if k != suena(t) and esqueleto(x) == esqueleto(t) and ([c for c in k if c in 'aeiou'] == v or k[0] == suena(t)[0]): r.setdefault(k, x)
    rivales = list(r.values())[:14]
    if not rivales: continue

    def mide(y, sr):
        """Cuántas veces más probable es la sílaba que su mejor rival."""
        q = sorted(((califica(y, sr, x, True)[0], x) for x in rivales), reverse=True); p = califica(y, sr, t, True)[0]
        return p / max(1e-4, q[0][0]), 1 + sum(z > p for z, _ in q), q[0][1]

    y, sr = sf.read(f[:-5] + '.ogg', dtype='float32'); m, lugar, rival = mide(y, sr); antes = m
    if A.rehacer and lugar > 1:
        w = d['texto']; largo = ''.join(c * 2 if c in VOC and w[k + 1:k + 2] not in tuple(VOC) and not (w[k - 1:k] in ('u', 'i') and k > 1) else c for k, c in enumerate(w))
        for x, v in [(f'¡{largo.capitalize()}!', .85), (f'¡{w.capitalize()}!', .9), (f'{largo.capitalize()}.', .8), (f'¡{w.upper()}!', .8), (f'¡{w.capitalize()}!', 1.0), (f'{w}, sí.', .8), (f'¡{largo}!', .95), (f'¡{w.capitalize()}!', .75)]:
            if ', sí' in x: continue
            z, sr2 = di(x, v, 14); z = recorta(z, sr2)
            if len(z) / sr2 > 1.1: continue
            q, l2, riv = mide(z, sr2)
            if q > m: m, lugar, rival = q, l2, riv; guarda(alarga(z, sr2, .62), sr2, f[:-5] + '.ogg'); d['nota'] = round(q, 2); json.dump(d, open(f, 'w'), ensure_ascii=False)
            if m > 1.5: break
    print(lugar, t, f'rival {rival} · {antes:.2f} → {m:.2f}', flush=True)
