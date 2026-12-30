"""Formato propio de los modelos: cabecera JSON y arreglos compactos, listo para la GPU."""
import json
import struct
import numpy as np


def rgb(c):
    """'#rrggbb' o ('#rrggbb', brillo): el brillo hace que el color no reciba sombra."""
    h, e = (c, 0.0) if isinstance(c, str) else c
    return [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)] + [e]


def guarda(ruta, m, huesos, extra=None):
    V = m['V']; n = len(V)
    assert n < 65536, f'{ruta}: demasiados vértices'
    lo, hi = V.min(0), V.max(0); esc = np.maximum(hi - lo, 1e-6)
    pos = np.zeros((n, 4), '<u2'); pos[:, :3] = np.round((V - lo) / esc * 65535)
    w4 = np.zeros((n, 4), np.uint8); i4 = np.zeros((n, 4), np.uint8)
    W = m['W']; orden = np.argsort(-W, 1)[:, :4]; w = np.take_along_axis(W, orden, 1)
    if orden.shape[1] < 4:
        falta = 4 - orden.shape[1]; orden = np.pad(orden, ((0, 0), (0, falta))); w = np.pad(w, ((0, 0), (0, falta)))
    w = w / w.sum(1, keepdims=True); q = np.round(w * 255).astype(int); q[:, 0] += 255 - q.sum(1)
    w4[:] = q; i4[:] = orden; i4[w4 == 0] = 0
    s8 = lambda N: np.pad(np.round(np.clip(N, -1, 1) * 127).astype(np.int8), ((0, 0), (0, 1)))
    u8 = lambda A: np.round(np.clip(A, 0, 1) * 255).astype(np.uint8)
    dat = np.concatenate([u8(m['ao'])[:, None], u8(m['mat'])], 1)
    F = m['F'].astype('<u2')
    # Orden que aprovecha la memoria de la GPU y comprime mejor
    F = F[np.argsort(F.min(1), kind='stable')]
    bloques = [pos.tobytes(), s8(m['N']).tobytes(), s8(m['S']).tobytes(), u8(m['col']).tobytes(), dat.tobytes(), i4.tobytes(), w4.tobytes(), F.tobytes()]
    nombres = [h[0] for h in huesos]
    cab = dict(n=n, f=len(F), lo=[round(float(x), 5) for x in lo], esc=[round(float(x), 5) for x in esc],
               huesos=[[h[0], nombres.index(h[1]) if h[1] else -1, [round(float(x), 4) for x in h[2]]] for h in huesos], **(extra or {}))
    j = json.dumps(cab, ensure_ascii=False, separators=(',', ':')).encode()
    j += b' ' * (-len(j) % 4)
    with open(ruta, 'wb') as f:
        f.write(b'MAG1' + struct.pack('<I', len(j)) + j + b''.join(bloques))
    return n, len(F)
