"""Escultor de personajes: une volúmenes suaves, los malla y los guarda con esqueleto.

Cada volumen pertenece a un hueso. Los pesos de la piel, el color, la oclusión y
la normal se calculan con la misma fórmula del volumen, así que no hay que pintar
ni ajustar nada a mano. Ejes: X a la izquierda del personaje, Y arriba, Z al frente.
"""
import numpy as np
from skimage.measure import marching_cubes
import fast_simplification
import bloques as B
from formato import guarda, rgb


def rot(rx=0, ry=0, rz=0):
    a, b, c = np.radians([rx, ry, rz])
    X = np.array([[1, 0, 0], [0, np.cos(a), -np.sin(a)], [0, np.sin(a), np.cos(a)]])
    Y = np.array([[np.cos(b), 0, np.sin(b)], [0, 1, 0], [-np.sin(b), 0, np.cos(b)]])
    Z = np.array([[np.cos(c), -np.sin(c), 0], [np.sin(c), np.cos(c), 0], [0, 0, 1]])
    return Z @ Y @ X


def _largo(v):
    return np.sqrt(np.einsum('ij,ij->i', v, v))


class Cuerpo:
    def __init__(self):
        self.huesos, self.vol, self.duras, self.calcas = [], [], [], []
        self._mat = dict(grieta=0.0, lustre=0.2, pincel=0.6)

    # ── Esqueleto ──
    def hueso(self, nombre, padre, pos):
        self.huesos.append((nombre, padre, np.array(pos, float)))
        return self

    def idx(self, nombre):
        for i, h in enumerate(self.huesos):
            if h[0] == nombre:
                return i
        raise KeyError(nombre)

    def material(self, **kw):
        """Material de los volúmenes que siguen: grieta, lustre y pincel van de 0 a 1."""
        self._mat = {**self._mat, **kw}
        return self

    # ── Volúmenes ──
    def _pon(self, f, hueso, color, k, modo, caja, **kw):
        self.vol.append(dict(f=f, h=self.idx(hueso), c=np.array(rgb(color)), k=k, modo=modo, caja=caja, m={**self._mat, **kw}))
        return self

    def bola(self, hueso, c, r, color, k=0.12, giro=(0, 0, 0), modo='une', **kw):
        c = np.array(c, float); r = np.array([r] * 3 if np.isscalar(r) else r, float); R = rot(*giro)

        def f(p):
            q = (p - c) @ R
            a = _largo(q / r); b = _largo(q / (r * r))
            return a * (a - 1) / np.maximum(b, 1e-6)
        m = r.max()
        return self._pon(f, hueso, color, k, modo, (c - m, c + m), **kw)

    def capsula(self, hueso, a, b, ra, rb, color, k=0.12, modo='une', **kw):
        a, b = np.array(a, float), np.array(b, float); d = b - a; dd = max(d @ d, 1e-9)

        def f(p):
            t = np.clip(((p - a) @ d) / dd, 0, 1)
            return _largo(p - a - t[:, None] * d) - (ra + (rb - ra) * t)
        m = max(ra, rb)
        return self._pon(f, hueso, color, k, modo, (np.minimum(a, b) - m, np.maximum(a, b) + m), **kw)

    def curva(self, hueso, pts, radios, color, k=0.12, modo='une', **kw):
        """Tubo que pasa por varios puntos. `hueso` puede ser uno solo o uno por tramo."""
        hs = [hueso] * (len(pts) - 1) if isinstance(hueso, str) else hueso
        for i in range(len(pts) - 1):
            self.capsula(hs[i], pts[i], pts[i + 1], radios[i], radios[i + 1], color, k if i == 0 else min(k, 0.05), modo, **kw)
        return self

    def caja(self, hueso, c, medio, color, r=0.05, k=0.08, giro=(0, 0, 0), punta=0.0, modo='une', **kw):
        """Bloque de esquinas redondas; `punta` lo afila hacia arriba (0 a 1)."""
        c = np.array(c, float); h = np.array(medio, float); R = rot(*giro)

        def f(p):
            q = (p - c) @ R
            if punta:
                s = np.clip(1 - punta * (q[:, 1] / h[1] + 1) / 2, 0.02, 1)
                q = np.stack([q[:, 0] / s, q[:, 1], q[:, 2] / s], 1)
            a = np.abs(q) - (h - r)
            d = _largo(np.maximum(a, 0)) + np.minimum(a.max(1), 0) - r
            return d * (np.clip(1 - punta * 0.45, 0.4, 1) if punta else 1)
        m = np.linalg.norm(h)
        return self._pon(f, hueso, color, k, modo, (c - m, c + m), **kw)

    def cristal(self, hueso, base, punta, r, color, lados=5, semilla=0, **kw):
        """Astilla de caras planas que sale de `base` hacia `punta`."""
        a, b = np.array(base, float), np.array(punta, float)
        return self.pieza(hueso, B.cristal(round(r, 3), round(float(np.linalg.norm(b - a)), 3), lados, semilla), color, t=a, hacia=b - a, **{'lustre': .9, 'grieta': 0, 'pincel': .3, **kw})

    def pieza(self, hueso, m, color, t=(0, 0, 0), giro=(0, 0, 0), esc=1, hacia=None, par=False, **kw):
        """Agrega una pieza de bordes firmes (de `bloques`) pegada a un hueso."""
        x = B.mueve(m, t, giro, esc, hacia)
        self.duras.append((x, self.idx(hueso), rgb(color), {**self._mat, 'grieta': 0, **kw}))
        if par:
            self.duras.append((B.espejo(x), self.idx(hueso[:-2] + '_d' if hueso.endswith('_i') else hueso), rgb(color), {**self._mat, 'grieta': 0, **kw}))
        return self

    def calca(self, hueso, c, mira, forma, color, capa=1, par=False, anillos=4, **kw):
        """Dibujo de orilla nítida pegado sobre la piel. `forma`: puntos (x, y) en estrella
        alrededor de `c`; `mira`: hacia dónde ve la superficie."""
        self.calcas.append((hueso, np.array(c, float), np.array(mira, float), np.array(forma, float), rgb(color), capa, anillos, {'lustre': 0, 'grieta': 0, 'pincel': 0, **kw}))
        if par:
            e = np.array([-1, 1, 1.0]); h2 = hueso[:-2] + '_d' if hueso.endswith('_i') else hueso
            f = np.array(forma, float) * [-1, 1]
            self.calcas.append((h2, np.array(c, float) * e, np.array(mira, float) * e, f[::-1], rgb(color), capa, anillos, {'lustre': 0, 'grieta': 0, 'pincel': 0, **kw}))
        return self

    def _pega(self, m):
        """Une la piel con sus piezas firmes y sus calcas."""
        L = [m]; nh = len(self.huesos); K = ('grieta', 'lustre', 'pincel')
        for (V, F, N, S), h, col, mt in self.duras:
            W = np.zeros((len(V), nh)); W[:, h] = 1
            ao = np.ones(len(V))
            for i, d in enumerate([.08, .2, .45]):
                ao -= np.clip(d - self._campo(V + N * d), 0, d * 1.2) / d * [.35, .3, .2][i]
            L.append(dict(V=V, F=F, N=N, S=S, col=np.tile(col, (len(V), 1)), ao=np.clip(ao, .15, 1), mat=np.tile([mt[k] for k in K], (len(V), 1)), W=W))
        for hueso, c, mira, forma, col, capa, an, mt in self.calcas:
            z = mira / np.linalg.norm(mira); x = np.cross([0, 0, -1] if abs(z[1]) > .999 else [0, 1, 0], z); x /= np.linalg.norm(x); y = np.cross(z, x)
            n = len(forma)
            if (forma[:, 0] * np.roll(forma[:, 1], -1) - forma[:, 1] * np.roll(forma[:, 0], -1)).sum() < 0:
                forma = forma[::-1]
            u = np.concatenate([[[0, 0]]] + [forma * (i / an) for i in range(1, an + 1)])
            P = c + u[:, :1] * x + u[:, 1:] * y + z * .6
            for _ in range(40):
                P = P - z * np.clip(self._campo(P), -.05, .3)[:, None] * .8
            N = self._normal(P); V = P + N * .007 * capa
            F = [(0, 1 + i, 1 + (i + 1) % n) for i in range(n)]
            for r in range(an - 1):
                a, b = 1 + r * n, 1 + (r + 1) * n
                for i in range(n):
                    j = (i + 1) % n
                    F += [(a + i, b + i, b + j), (a + i, b + j, a + j)]
            W = np.zeros((len(V), nh)); W[:, self.idx(hueso)] = 1
            L.append(dict(V=V, F=np.array(F), N=N, S=-N, col=np.tile(col, (len(V), 1)), ao=np.ones(len(V)), mat=np.tile([mt[k] for k in K], (len(V), 1)), W=W))
        o = 0; Fs = []
        for x in L:
            Fs.append(np.asarray(x['F']) + o); o += len(x['V'])
        r = {k: np.concatenate([np.asarray(x[k], float) for x in L]) for k in ('V', 'N', 'S', 'col', 'ao', 'mat', 'W')}
        r['F'] = np.concatenate(Fs)
        return r

    def dona(self, hueso, c, R0, r, color, k=0.05, giro=(0, 0, 0), modo='une', **kw):
        c = np.array(c, float); R = rot(*giro)

        def f(p):
            q = (p - c) @ R
            return np.hypot(np.hypot(q[:, 0], q[:, 2]) - R0, q[:, 1]) - r
        return self._pon(f, hueso, color, k, modo, (c - R0 - r, c + R0 + r), **kw)

    def par(self, metodo, hueso, *a, **kw):
        """Repite un volumen en los dos lados. El hueso termina en `_i` (X positiva) o es central."""
        if metodo == 'cristal':
            return self.cristal(hueso, *a, par=True, **kw)
        getattr(self, metodo)(hueso, *a, **kw)
        n = len(hueso) if metodo == 'curva' and not isinstance(hueso, str) else (len(a[0]) - 1 if metodo == 'curva' else 1)
        for v in self.vol[-n:]:
            g = v['f']; esp = np.array([-1, 1, 1.0])
            lo, hi = v['caja']
            nom = self.huesos[v['h']][0]
            h2 = self.idx(nom[:-2] + '_d') if nom.endswith('_i') else v['h']
            self.vol.append({**v, 'h': h2, 'f': (lambda p, g=g: g(p * esp)), 'caja': (np.array([-hi[0], lo[1], lo[2]]), np.array([-lo[0], hi[1], hi[2]]))})
        return self

    # ── Evaluación ──
    def _campo(self, p, todo=False):
        n = len(p)
        d = np.full(n, 9.0, np.float32)
        if todo:
            col = np.zeros((n, 4)); mat = np.zeros((n, 3)); cerca = np.full((n, len(self.huesos)), 9.0)
        for v in self.vol:
            e = v['f'](p); k = max(v['k'], 1e-3)
            if v['modo'] == 'quita':
                h = np.clip(0.5 - 0.5 * (d + e) / k, 0, 1)
                nd = d + (-e - d) * h + k * h * (1 - h)
                if todo:
                    w = np.clip((h - 0.35) / 0.3, 0, 1)[:, None]; col = col * (1 - w) + v['c'] * w
                    mat = mat * (1 - w) + np.array([v['m'][x] for x in ('grieta', 'lustre', 'pincel')]) * w
                d = nd; continue
            if v['modo'] == 'pinta':
                if todo:
                    w = np.clip(0.5 - e / k, 0, 1)[:, None]; col = col * (1 - w) + v['c'] * w
                    mat = mat * (1 - w) + np.array([v['m'][x] for x in ('grieta', 'lustre', 'pincel')]) * w
                continue
            h = np.clip(0.5 + 0.5 * (d - e) / k, 0, 1)
            d = d + (e - d) * h - k * h * (1 - h)
            if todo:
                w = np.clip((h - 0.5) / 0.16 + 0.5, 0, 1)[:, None]
                col = col * (1 - w) + v['c'] * w
                mat = mat * (1 - w) + np.array([v['m'][x] for x in ('grieta', 'lustre', 'pincel')]) * w
                cerca[:, v['h']] = np.minimum(cerca[:, v['h']], e)
        return (d, col, mat, cerca) if todo else d

    def malla(self, caras=12000, res=110):
        """Malla el volumen y calcula todos los atributos en cada vértice."""
        une = [v for v in self.vol if v['modo'] == 'une']
        lo = np.min([v['caja'][0] for v in une], 0) - 0.08; hi = np.max([v['caja'][1] for v in une], 0) + 0.08
        paso = (hi - lo).max() / res
        ejes = [np.arange(lo[i], hi[i] + paso, paso) for i in range(3)]
        dim = [len(e) for e in ejes]
        G = np.stack(np.meshgrid(*ejes, indexing='ij'), -1).reshape(-1, 3).astype(np.float32)
        D = np.concatenate([self._campo(G[i:i + 400000]) for i in range(0, len(G), 400000)]).reshape(dim)
        V, F, _, _ = marching_cubes(D, 0, spacing=(paso,) * 3)
        V = (V + lo).astype(np.float32)
        if len(F) > caras:
            V, F = fast_simplification.simplify(V, F.astype(np.int32), target_count=caras, agg=4)
        for _ in range(3):  # regresa los vértices a la superficie exacta
            V = V - self._normal(V) * np.clip(self._campo(V), -paso, paso)[:, None] * 0.8
        # marching_cubes puede entregar las caras al revés
        N = self._normal(V)
        a, b, c = V[F[:, 0]], V[F[:, 1]], V[F[:, 2]]
        if (np.einsum('ij,ij->i', np.cross(b - a, c - a), N[F[:, 0]]) > 0).mean() < 0.5:
            F = F[:, ::-1]
        _, col, mat, cerca = self._campo(V, True)
        ao = np.zeros(len(V))
        for i, h in enumerate([0.06, 0.14, 0.28, 0.5]):
            ao += np.clip(h - self._campo(V + N * h), 0, h) / h * [0.35, 0.3, 0.22, 0.18][i]
        ao = np.clip(1 - ao, 0, 1)
        s = 0.07
        W = np.exp(-(cerca - cerca.min(1, keepdims=True)) / s)
        W[W < 0.03] = 0
        return dict(V=V, F=F, N=N, S=N, col=col, ao=ao, mat=mat, W=W)

    def _normal(self, p, e=0.012):
        g = np.stack([self._campo(p + d) - self._campo(p - d) for d in np.eye(3, dtype=np.float32) * e], 1)
        return g / np.maximum(_largo(g), 1e-9)[:, None]

    def guarda(self, ruta, caras=12000, res=110, **extra):
        m = self._pega(self.malla(caras, res))
        return guarda(ruta, m, self.huesos, extra)
