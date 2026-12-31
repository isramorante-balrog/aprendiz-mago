import * as T from 'three';
import { ARTE } from '../src/art/indice';
import { LUZ as BRILLO, SOM } from '../src/art/trazos';
import { LUZ, materiales } from '../src/tres/material';
import { COSAS } from '../src/scenes/paisaje';
import { archivo, variantes } from '../src/ui/dibujos';
import { esFigura } from '../src/ui/figuras';
import { TONOS } from '../src/ui/Arte';
import { LECCIONES } from '../src/data/curriculo';
import { CUENTOS } from '../src/data/cuentos';

/**
 * Convierte los dibujos de palabras en figuras con volumen: cada trazo se infla
 * según qué tan ancho es, se apoya sobre los de abajo y se ilumina con el mismo
 * material de los personajes. La usa `relieve.mjs`.
 */
const N = 420; const M = 8; // celdas por lado y margen, en unidades del dibujo
const LADO = 100 + M * 2; const AIRE = 1.06;
T.ColorManagement.enabled = false;
const r = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
r.outputColorSpace = T.LinearSRGBColorSpace; r.setClearColor(0, 0); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap;
const s = new T.Scene(); LUZ.uNieblaD.value.set(1000, 2000); LUZ.uT.value = 1;
const luz = new T.DirectionalLight(); luz.castShadow = true; luz.position.copy(LUZ.uDir.value).multiplyScalar(6);
Object.assign(luz.shadow.camera, { left: -1.5, right: 1.5, top: 1.5, bottom: -1.5, near: 0.5, far: 12 }); luz.shadow.mapSize.set(2048, 2048); luz.shadow.normalBias = 0.012; s.add(luz);

const lienzo = document.createElement('canvas'); lienzo.width = lienzo.height = N; const cx = lienzo.getContext('2d', { willReadFrequently: true })!;
const HOJAS = 'circle,ellipse,rect,path,polygon,line,text';
async function pinta(dentro: string): Promise<Uint8ClampedArray> {
  const im = new Image(); im.src = `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${N}" height="${N}" viewBox="${-M} ${-M} ${LADO} ${LADO}">${dentro}</svg>`)}`;
  await im.decode(); cx.clearRect(0, 0, N, N); cx.drawImage(im, 0, 0, N, N); return cx.getImageData(0, 0, N, N).data;
}
/** Distancia de cada celda a la orilla (Felzenszwalb). */
function orilla(m: Uint8Array): Float32Array {
  const f = new Float32Array(N * N); const INF = 1e9; for (let i = 0; i < N * N; i++) f[i] = m[i] ? INF : 0;
  const a = new Float32Array(N); const v = new Int32Array(N); const z = new Float32Array(N + 1);
  const linea = (o: number, p: number) => {
    let k = 0; v[0] = 0; z[0] = -INF; z[1] = INF; for (let q = 0; q < N; q++) a[q] = f[o + q * p];
    for (let q = 1; q < N; q++) { let x = (a[q] + q * q - a[v[k]] - v[k] * v[k]) / (2 * q - 2 * v[k]); while (x <= z[k] && k > 0) { k--; x = (a[q] + q * q - a[v[k]] - v[k] * v[k]) / (2 * q - 2 * v[k]); } if (x > z[k]) k++; v[k] = q; z[k] = x; z[k + 1] = INF; }
    k = 0; for (let q = 0; q < N; q++) { while (z[k + 1] < q) k++; f[o + q * p] = (q - v[k]) ** 2 + a[v[k]]; }
  };
  for (let x = 0; x < N; x++) linea(x, N); for (let y = 0; y < N; y++) linea(y * N, 1);
  for (let i = 0; i < N * N; i++) f[i] = Math.sqrt(f[i]); return f;
}
function suaviza(h: Float32Array, m: Uint8Array, R: number, veces = 2) {
  for (let k = 0; k < veces; k++) for (const [p, o] of [[1, N], [N, 1]]) for (let j = 0; j < N; j++) {
    const t = new Float32Array(N); let suma = 0; let n = 0;
    for (let i = -R; i < N; i++) { const e = i + R; if (e < N && m[j * o + e * p]) { suma += h[j * o + e * p]; n++; } const q = i - R - 1; if (q >= 0 && m[j * o + q * p]) { suma -= h[j * o + q * p]; n--; } if (i >= 0) t[i] = n ? suma / n : 0; }
    for (let i = 0; i < N; i++) if (m[j * o + i * p]) h[j * o + i * p] = t[i];
  }
}
const fuente = (id: string) => { const [a, v] = id.split('~'); return a.startsWith('@') ? COSAS[a.slice(1)](Number(v)) : ARTE[id]; };
/** Trazos que solo pintan: sombras, brillos, chapas y transparencias. */
const plano = (x: Element) => /rgba|transparent|#[0-9a-f]{8}\b/i.test(`${x.getAttribute('fill')}${x.getAttribute('stroke')}`) || Number(x.getAttribute('opacity') ?? 1) < 0.9;
const quita = (x: Element) => [SOM, BRILLO, 'none'].includes(x.getAttribute('fill') ?? '') && (!x.getAttribute('stroke') || x.getAttribute('stroke') === SOM) || /rgba\(255,255,255,\.[1-4]/.test(x.getAttribute('fill') ?? '') || /rgba\(30,20,70/.test(`${x.getAttribute('fill')}${x.getAttribute('stroke')}`);

async function relieve(id: string, celda: number, tinte?: string) {
  const raiz = new DOMParser().parseFromString(`<svg xmlns="http://www.w3.org/2000/svg">${fuente(id).replace(/var\(--c,([^)]*)\)/g, (_, h: string) => tinte ?? h)}</svg>`, 'image/svg+xml').documentElement;
  const H = new Float32Array(N * N); const TODO = new Uint8Array(N * N); const u = N / LADO; let color = '';
  for (const x of [...raiz.querySelectorAll(HOJAS)]) {
    if (quita(x)) continue;
    let t = new XMLSerializer().serializeToString(x); for (let p = x.parentElement; p && p !== (raiz as unknown); p = p.parentElement) if (p.getAttribute('transform') || p.getAttribute('opacity')) t = `<g transform="${p.getAttribute('transform') ?? ''}" opacity="${p.getAttribute('opacity') ?? 1}">${t}</g>`;
    color += t; if (plano(x)) continue;
    const d = await pinta(t); const m = new Uint8Array(N * N); let n = 0; for (let i = 0; i < N * N; i++) if (d[i * 4 + 3] > 127) { m[i] = 1; n++; }
    if (!n) continue;
    const D = orilla(m); let mx = 0; for (let i = 0; i < N * N; i++) if (D[i] > mx) mx = D[i];
    // Lo ancho se redondea más; un detalle delgado apenas resalta
    const R = Math.min(mx, 17 * u); const alto = R * (mx < 3.2 * u ? 0.45 : 0.62);
    // La pieza se apoya en lo que ya hay debajo, sin copiar todos sus escalones
    const base = new Float32Array(N * N); let b = 0; let bn = 0; for (let i = 0; i < N * N; i++) if (m[i]) { base[i] = H[i]; if (TODO[i]) { b += H[i]; bn++; } }
    b = bn ? b / bn : 0; const chico = mx < 6 * u; if (!chico) suaviza(base, m, Math.round(4 * u));
    for (let i = 0; i < N * N; i++) if (m[i]) { const k = Math.min(1, D[i] / R); const h = alto * Math.sqrt(1 - (1 - k) ** 2); const z = chico ? base[i] + h : (base[i] * 0.5 + b * 0.35) * Math.min(1, 0.35 + k) + h; H[i] = chico ? z : Math.max(z, TODO[i] ? H[i] * 0.72 + 0.6 * u : 0); TODO[i] = 1; }
  }
  suaviza(H, TODO, 1, 2);
  // Las manchas de transparencia sueltas (humo, alas) también cuentan como figura
  const C = await pinta(color); for (let i = 0; i < N * N; i++) if (!TODO[i] && C[i * 4 + 3] > 60) { TODO[i] = 1; H[i] = 0.8 * u; }
  const D = orilla(TODO); const E = 1.6 * u; for (let i = 0; i < N * N; i++) if (TODO[i]) H[i] *= Math.sqrt(1 - (1 - Math.min(1, D[i] / E)) ** 2);
  const hondo = H.slice(); suaviza(hondo, TODO, Math.round(3 * u), 2);
  const e = 1 / N; const idx = new Int32Array(N * N).fill(-1); let n = 0; for (let i = 0; i < N * N; i++) if (TODO[i]) idx[i] = n++;
  const pos = new Float32Array(n * 6); const nor = new Float32Array(n * 6); const col = new Float32Array(n * 8); const dat = new Float32Array(n * 8);
  const g = (i: number) => (TODO[i] ? H[i] : -1.2);
  for (let i = 0; i < N * N; i++) if (TODO[i]) {
    const x = i % N; const y = (i / N) | 0; const k = idx[i]; const v = new T.Vector3((x > 0 ? g(i - 1) : 0) - (x < N - 1 ? g(i + 1) : 0), (y < N - 1 ? g(i + N) : 0) - (y > 0 ? g(i - N) : 0), 2).normalize();
    for (const [o, q] of [[k, 1], [k + n, -0.7]]) {
      pos.set([(x - N / 2) * e, (N / 2 - y) * e, H[i] * e * q], o * 3); nor.set([v.x, v.y, v.z * Math.sign(q)], o * 3);
      col.set([C[i * 4] / 255, C[i * 4 + 1] / 255, C[i * 4 + 2] / 255, 0], o * 4);
      dat.set([Math.max(0.25, Math.min(1, 1 - Math.max(0, hondo[i] - H[i]) / (2.4 * u))), 0, 0.45, 0.75], o * 4);
    }
  }
  const f: number[] = [];
  for (let y = 0; y < N - 1; y++) for (let x = 0; x < N - 1; x++) {
    const a = y * N + x; const b = a + 1; const c = a + N; const d = c + 1;
    if (TODO[a] && TODO[b] && TODO[c] && TODO[d]) { f.push(idx[a], idx[c], idx[b], idx[b], idx[c], idx[d], idx[a] + n, idx[b] + n, idx[c] + n, idx[b] + n, idx[d] + n, idx[c] + n); } else { const L = [a, c, d, b].filter((q) => TODO[q]); if (L.length === 3) { f.push(idx[L[0]], idx[L[1]], idx[L[2]], idx[L[0]] + n, idx[L[2]] + n, idx[L[1]] + n); } }
  }
  const geo = new T.BufferGeometry(); const pon = (k: string, a: Float32Array, t: number) => geo.setAttribute(k, new T.BufferAttribute(a, t)); pon('position', pos, 3); pon('normal', nor, 3); pon('colorB', col, 4); pon('dato', dat, 4); geo.setIndex(f);
  const mat = materiales({ escala: 1.15 }); const o = new T.Group(); const piel = new T.Mesh(geo, mat.piel); piel.castShadow = piel.receiveShadow = true; o.add(piel);
  o.rotation.set(0.1, -0.3, 0); s.add(o);
  const cam = new T.PerspectiveCamera(16, 1, 0.1, 50); const lejos = (0.5 * AIRE) / Math.tan((8 * Math.PI) / 180); cam.position.set(0, 0, lejos); cam.lookAt(0, 0, 0);
  const S = celda * 3; r.setPixelRatio(1); r.setSize(S, S, false); r.render(s, cam);
  // Contorno de tinta parejo: la silueta repetida alrededor
  const som = document.createElement('canvas'); som.width = som.height = S; const w = som.getContext('2d')!; w.drawImage(r.domElement, 0, 0); w.globalCompositeOperation = 'source-in'; w.fillStyle = '#1c1233'; w.fillRect(0, 0, S, S);
  const gr = document.createElement('canvas'); gr.width = gr.height = S; const v = gr.getContext('2d')!; const G = (S * 1.5) / (LADO * AIRE); for (let a = 0; a < 32; a++) v.drawImage(som, Math.cos((a * Math.PI) / 16) * G, Math.sin((a * Math.PI) / 16) * G); v.drawImage(r.domElement, 0, 0);
  const sal = document.createElement('canvas'); sal.width = sal.height = celda; const q = sal.getContext('2d')!; q.imageSmoothingQuality = 'high'; q.drawImage(gr, 0, 0, celda, celda);
  s.remove(o); geo.dispose(); mat.piel.dispose(); mat.tinta.dispose();
  return new Promise<string>((ok) => sal.toBlob((b) => { const l = new FileReader(); l.onload = () => ok((l.result as string).split(',')[1]); l.readAsDataURL(b!); }, 'image/webp', 0.86));
}
/** Lo que hay que retratar: [archivo, id, color]. */
const lista: [string, string, string?][] = Object.keys(ARTE).filter((x) => !esFigura(x) && !/ en juego$/.test(x)).map((x) => [archivo(x), x]);
for (const k of Object.keys(COSAS)) for (let v = 0; v < variantes(`@${k}`); v++) lista.push([`camino-${k}-${v}`, `@${k}~${v}`]);
const conColor = new Set<string>(); JSON.stringify([LECCIONES, CUENTOS], (_, x) => { if (x?.arte && x.color && !esFigura(x.arte)) conColor.add(`${x.arte}|${x.color}`); return x; });
for (const x of conColor) { const [a, k] = x.split('|'); lista.push([`${archivo(a)}_${k}`, a, TONOS[k as keyof typeof TONOS]]); }
Object.assign(window, { relieve, lista });
