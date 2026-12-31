import * as T from 'three';
import { abrir, molde } from '../src/tres/modelo';
import { Actor, type Clip } from '../src/tres/actor';
import * as clips from '../src/tres/clips';
import { LUZ } from '../src/tres/material';
import { Obra, pintaPelaje } from '../src/tres/obra';
import { lanza } from '../src/tres/vitrina';
import { PIEZAS } from '../src/data/coleccion';
type THREE_O = T.Object3D;

/** Retrata a un modelo en una hoja de cuadros con fondo transparente. La usa `hojas.mjs`. */
export interface Fila { clip: string; giro?: number; alza?: number; pica?: number; mira?: [number, number]; desde?: number; hasta?: number; habla?: boolean; parpadea?: boolean; vel?: number }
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
    a.rotation.y = ((f.giro ?? -14) * Math.PI) / 180; a.rotation.x = ((f.pica ?? 0) * Math.PI) / 180; a.position.y = f.alza ?? 0; if (f.mira) a.mira = f.mira; s.add(a);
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
/** Retrata una sola parte de un modelo, para las piezas que se arman. */
async function parte(id: string, huesos: string[], celda: number, giro: number, todas: string[][]) {
  const m = await molde(id); const a = new Actor(m); a.rotation.y = (giro * Math.PI) / 180; if (huesos.length === 1 && huesos[0] === 'falda' && id === 'radiante') a.rotation.x = 0.5; s.add(a); a.updateMatrixWorld(true);
  let solo: THREE_O; if (huesos[0] === 'pelaje') { pintaPelaje(a, 7); huesos = m.cab.huesos.map((h) => h[0]).filter((h) => !['ala_i', 'ala_d', 'silla', 'tiara'].includes(h)); }
  if (huesos[0] === 'lanza') { s.remove(a); solo = lanza(); solo.rotation.z = -0.5; s.add(solo); } else { const o = new Obra(a, todas.map((h) => ({ t: '', h }))); let j = todas.indexOf(huesos); const entero = j < 0; if (entero) { j = 0; o.e.forEach((_, i) => o.pon(i)); } else o.pon(j); o.fantasma.visible = false; for (const k of [a.piel.skeleton, a.tinta.skeleton]) { const ya = k.update; const son = new Set(entero ? m.cab.huesos.flatMap((h, i) => (huesos.includes(h[0]) ? [i] : [])) : o.e[j].i); k.update = () => { ya.call(k); k.bones.forEach((_, i) => { if (!son.has(i)) k.boneMatrices!.fill(0, i * 16, i * 16 + 16); }); }; } solo = a; }
  const caja = new T.Box3(); const v = new T.Vector3();
  if (solo === a) { const g = m.geo; const p = g.attributes.position; const si = g.attributes.skinIndex; const nom = m.cab.huesos.map((h) => h[0]); a.h.raiz.updateWorldMatrix(true, true); for (let i = 0; i < p.count; i++) if (huesos.includes(nom[si.getX(i)])) caja.expandByPoint(v.fromBufferAttribute(p, i).applyMatrix4(a.matrixWorld)); } else caja.setFromObject(solo);
  const c = caja.getCenter(new T.Vector3()); const t = caja.getSize(new T.Vector3()); const lado = Math.max(t.x, t.y) * (t.z > t.x ? 1.3 : 1.16); const cam = new T.PerspectiveCamera(16, 1, 0.1, 200); const d = lado / 2 / Math.tan((8 * Math.PI) / 180); cam.position.set(c.x, c.y + d * 0.1, c.z + d); cam.lookAt(c);
  r.setPixelRatio(1); r.setSize(celda * 2, celda * 2, false); r.render(s, cam); const sal = document.createElement('canvas'); sal.width = sal.height = celda; const q = sal.getContext('2d')!; q.imageSmoothingQuality = 'high'; q.drawImage(r.domElement, 0, 0, celda, celda); s.remove(solo);
  return new Promise<string>((ok) => sal.toBlob((b) => { const l = new FileReader(); l.onload = () => ok((l.result as string).split(',')[1]); l.readAsDataURL(b!); }, 'image/webp', 0.88));
}
/** Retrata un animal de `zoo.py` encuadrado como los demás dibujos de palabras. */
async function animal(id: string, celda: number, o: { giro?: number; pica?: number; cabeza?: number; ruta?: string } = {}) {
  const m = o.ruta ? await molde(o.ruta) : abrir(await (await fetch(`/arte3d/zoo/${id}.mag`)).arrayBuffer()); const a = new Actor(m, { grueso: 0.0034 }); const g = Math.PI / 180;
  a.rotation.order = 'XYZ'; a.rotation.set((o.pica ?? 7) * g, (o.giro ?? -38) * g, 0); if (a.h.cabeza) a.h.cabeza.rotation.y = (o.cabeza ?? 14) * g; s.add(a); a.updateMatrixWorld(true);
  const p = m.geo.attributes.position; const v = new T.Vector3(); const caja = new T.Box3(); for (let i = 0; i < p.count; i++) { a.piel.applyBoneTransform(i, v.fromBufferAttribute(p, i)); caja.expandByPoint(v.applyMatrix4(a.piel.matrixWorld)); }
  const c = caja.getCenter(new T.Vector3()); const t = caja.getSize(new T.Vector3()); const lado = Math.max(t.x, t.y) / 0.86; const cam = new T.PerspectiveCamera(16, 1, 0.1, 200); cam.position.set(c.x, c.y, c.z + lado / 2 / Math.tan(8 * g)); cam.lookAt(c);
  r.setPixelRatio(1); r.setSize(celda * 3, celda * 3, false); r.render(s, cam); const sal = document.createElement('canvas'); sal.width = sal.height = celda; const q = sal.getContext('2d')!; q.imageSmoothingQuality = 'high'; q.drawImage(r.domElement, 0, 0, celda, celda); s.remove(a);
  return new Promise<string>((ok) => sal.toBlob((b) => { const l = new FileReader(); l.onload = () => ok((l.result as string).split(',')[1]); l.readAsDataURL(b!); }, 'image/webp', 0.88));
}
Object.assign(window, { hoja, animal, piezas: async () => { const f: Record<string, string> = {}; for (const z of PIEZAS) if (z.parte) f[z.id] = await parte(z.modelo, z.parte, 288, ['alas', 't-alas', 't-cola'].includes(z.id) ? 200 : z.categoria === 'magico' ? (z.id === 'm-alas' ? -20 : -58) : z.parte.length === 1 && z.parte[0] === 'arma' ? -62 : -24, PIEZAS.filter((x) => x.modelo === z.modelo && x.parte).map((x) => x.parte!)); return f; }, huesos: async (id: string) => (await molde(id)).cab.huesos.map((h) => h[0]) });
