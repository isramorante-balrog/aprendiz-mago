import * as T from 'three';
import { molde } from '../src/tres/modelo';
import { Actor, type Clip } from '../src/tres/actor';
import * as clips from '../src/tres/clips';
import { LUZ } from '../src/tres/material';

/** Retrata a un modelo en una hoja de cuadros con fondo transparente. La usa `hojas.mjs`. */
export interface Fila { clip: string; giro?: number; alza?: number; mira?: [number, number]; desde?: number; hasta?: number; habla?: boolean; parpadea?: boolean; vel?: number }
T.ColorManagement.enabled = false;
const r = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
r.outputColorSpace = T.LinearSRGBColorSpace; r.setClearColor(0, 0);
r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap;
const s = new T.Scene(); LUZ.uNieblaD.value.set(100, 200); LUZ.uT.value = 1;
const luz = new T.DirectionalLight(); luz.castShadow = true; luz.position.copy(LUZ.uDir.value).multiplyScalar(20);
Object.assign(luz.shadow.camera, { left: -4, right: 4, top: 5, bottom: -3, near: 1, far: 50 }); luz.shadow.mapSize.set(2048, 2048); luz.shadow.normalBias = 0.03; s.add(luz);
const todos = clips as unknown as Record<string, Clip>;
async function hoja(id: string, filas: Fila[], cols: number, celda: number, o: { aire?: number; pie?: number; grueso?: number; alto?: number; w?: number } = {}) {
  const m = await molde(id); m.geo.computeBoundingBox(); const bb = m.geo.boundingBox!;
  const alto = o.alto ?? bb.max.y; const cosa = o.w === 0; const ancho = cosa ? Math.max(bb.max.x, -bb.min.x) * 2 * Math.cos(0.66) + Math.max(bb.max.z, -bb.min.z) * 2 * Math.sin(0.66) : Math.max(bb.max.x, -bb.min.x) * 2;
  const lado = Math.max(alto * (o.aire ?? 1.2), ancho * 1.06); const pie = cosa ? (lado - (bb.max.y - Math.min(0, bb.min.y))) / 2 - Math.min(0, bb.min.y) : lado * (o.pie ?? 0.05);
  const S = 2; r.setPixelRatio(1); r.setSize(celda * S, celda * S, false);
  const cam = new T.PerspectiveCamera(16, 1, 0.1, 200); const d = lado / 2 / Math.tan((8 * Math.PI) / 180); const al = 0.1;
  cam.position.set(0, lado / 2 - pie + d * Math.sin(al), d * Math.cos(al)); cam.lookAt(0, lado / 2 - pie, 0);
  const sal = document.createElement('canvas'); sal.width = cols * celda; sal.height = filas.length * celda; const c = sal.getContext('2d')!; c.imageSmoothingQuality = 'high';
  for (const [j, f] of filas.entries()) {
    const a = new Actor(m, { grueso: o.grueso }); (a as unknown as { parpadeo: number }).parpadeo = 999; (a as unknown as { t: number }).t = 0;
    a.rotation.y = ((f.giro ?? -14) * Math.PI) / 180; a.position.y = f.alza ?? 0; if (f.mira) a.mira = f.mira; s.add(a);
    const cl = !f.clip ? null : f.clip.endsWith('()') ? (todos[f.clip.slice(0, -2)] as unknown as () => Clip)() : todos[f.clip]; const fin = cl ? cl.c[cl.c.length - 1][0] / (f.vel ?? 1) : 1; const de = f.desde ?? 0; const hasta = f.hasta ?? fin;
    if (cl) a.haz(cl, { cruce: 0, vel: f.vel });
    const ciclo = cl?.ciclo; const pre = ciclo ? hasta * 2 : de; for (let t = 0; t < pre - 1e-6; t += 1 / 120) a.paso(1 / 120);
    const n = Math.max(1, ciclo ? cols : cols - 1); const dt = (hasta - (ciclo ? 0 : de)) / n; if (!pre && cl) a.paso(1e-4);
    for (let i = 0; i < cols; i++) {
      if (f.habla && a.h.mandibula) a.h.mandibula.rotation.x += (0.24 * (1 - Math.cos((i / cols) * Math.PI * 6))) / 2; if (f.habla && a.h.boca) { const q = 1 - Math.cos((i / cols) * Math.PI * 6); a.h.boca.scale.set(1, 0.6 + 0.8 * q, 1 + 0.2 * q); a.h.cabeza.rotation.x -= 0.05 * q; }
      if (f.parpadea && i === cols - 2 && a.h.ojos) a.h.ojos.scale.y = 0.08;
      r.render(s, cam); c.drawImage(r.domElement, i * celda, j * celda, celda, celda);
      const k = Math.max(1, Math.round(dt * 120)); if (cl) for (let q = 0; q < k; q++) a.paso(dt / k);
    }
    s.remove(a);
  }
  return new Promise<string>((ok) => sal.toBlob((b) => { const l = new FileReader(); l.onload = () => ok((l.result as string).split(',')[1]); l.readAsDataURL(b!); }, 'image/webp', 0.86));
}
Object.assign(window, { hoja, huesos: async (id: string) => (await molde(id)).cab.huesos.map((h) => h[0]) });
