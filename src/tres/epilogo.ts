import * as T from 'three';
import { fx } from '../audio/efectos';
import type { Actor } from './actor';
import * as C from './clips';
import type { Salida } from './escenarios';
import type { Escena3 } from './nucleo';
import { LUZ } from './material';
import { az, cielo, F, liquido, objeto, type Pieza } from './utileria';

type Guion = Generator<number, void, void>;
/** Mide la cabeza (u otra parte) para que las vendas le queden a cualquier kaiju. */
function medida(a: Actor, hueso: string, y: number, banda: number) {
  const g = a.piel.geometry; const p = g.attributes.position; const s = g.attributes.skinIndex; const i0 = a.cab.huesos.findIndex((h) => h[0] === hueso); const o = a.h[hueso].userData.p as number[];
  const xs: number[] = []; const zs: number[] = [];
  for (let i = 0; i < p.count; i++) if (s.getX(i) === i0 && Math.abs(p.getY(i) - y) < banda) { xs.push(p.getX(i) - o[0]); zs.push(p.getZ(i) - o[2]); }
  const q = (v: number[], k: number) => { v.sort((m, n) => m - n); return v.length ? v[Math.floor((v.length - 1) * k)] : 0; };
  return { x0: q(xs, 0.04), x1: q(xs, 0.96), z0: q(zs, 0.04), z1: q(zs, 0.96), o };
}
const TELA = (o: Pieza[]) => objeto(o, { escala: 0.8, grueso: 0.0022 });
/** Vendas en la cabeza y el brazo, curita y chichón. */
export function vendar(k: Actor): T.Object3D[] {
  const r: T.Object3D[] = []; const pon = (h: string, x: T.Object3D) => { k.h[h].add(x); r.push(x); };
  const oy = (k.h.ojos.userData.p as number[])[1]; const cy = (k.h.cabeza.userData.p as number[])[1];
  const m = medida(k, 'cabeza', oy + 0.36, 0.14); const rx = Math.max(0.35, (m.x1 - m.x0) / 2) + 0.05; const rz = Math.max(0.35, (m.z1 - m.z0) / 2) + 0.05; const cx = (m.x0 + m.x1) / 2; const cz = (m.z0 + m.z1) / 2;
  const tira = (y: number, g: number, c: string): Pieza => ({ g: new T.CylinderGeometry(1, 1, 0.17, 28, 1, true), c, en: [cx, oy - cy + y, cz], giro: [g, 0, g * 0.8], esc: [rx, 1, rz], liso: true, pincel: 0.5 });
  pon('cabeza', TELA([tira(0.36, 7, '#fffaf0'), tira(0.45, -5, '#f0e6d8'), { g: new T.BoxGeometry(0.34, 0.13, 0.05), c: '#fffaf0', en: [cx + rx * 0.75, oy - cy + 0.62, cz + rz * 0.7], giro: [0, 40, 40] }, { g: new T.BoxGeometry(0.34, 0.13, 0.05), c: '#f0e6d8', en: [cx + rx * 0.75, oy - cy + 0.62, cz + rz * 0.7], giro: [0, 40, -40] }]));
  // Curita en cruz sobre la mejilla
  const c = medida(k, 'cabeza', oy - 0.25, 0.12); pon('cabeza', TELA([0, 1].flatMap((i): Pieza[] => [{ g: new T.BoxGeometry(0.42, 0.13, 0.03), c: '#ffc89a', en: [c.x0 * 0.62, oy - cy - 0.24, c.z1 + 0.05], giro: [0, -14, i ? 45 : -45] }])));
  // Chichón
  const alto = oy - cy + 0.86; pon('cabeza', TELA([{ g: new T.SphereGeometry(0.2, 14, 10), c: '#ff8a9a', en: [cx - 0.3, alto, cz + 0.12], esc: [1, 1.25, 1], liso: true, lustre: 0.8 }]));
  for (const h of ['antebrazo_i', 'pie_d']) { const y = (k.h[h].userData.p as number[])[1] - (h === 'pie_d' ? -0.1 : 0.2); const q = medida(k, h, y, 0.12); const w = Math.max(0.16, (q.x1 - q.x0) / 2) + 0.05; const d = Math.max(0.16, (q.z1 - q.z0) / 2) + 0.05; pon(h, TELA([0, 1].map((i): Pieza => ({ g: new T.CylinderGeometry(1, 1, 0.13, 20, 1, true), c: i ? '#f0e6d8' : '#fffaf0', en: [(q.x0 + q.x1) / 2, y - (k.h[h].userData.p as number[])[1] + (i - 0.5) * 0.12, (q.z0 + q.z1) / 2], giro: [i ? 8 : -8, 0, i ? -8 : 8], esc: [w, 1, d], liso: true })))); }
  return r;
}

export interface Epilogo { g: T.Group; guion: (e: Escena3, k: Actor, abre: () => Guion) => Guion }
const L = (sombra: string, clara: string, contra: string, niebla: string, suelo: string) => { LUZ.uDir.value.set(0.5, 0.6, 0.65).normalize(); LUZ.uSombra.value.set(sombra); LUZ.uClara.value.set(clara); LUZ.uContra.value.set(contra); LUZ.uNiebla.value.set(niebla); LUZ.uSuelo.value.set(suelo); LUZ.uNieblaD.value.set(24, 95); };
const suelo = (c: string, d = 40, z = 0) => objeto([{ g: new T.PlaneGeometry(120, d, 20, 10).rotateX(-Math.PI / 2).translate(0, 0, z), c, liso: true, pincel: 1 }], { tinta: false, sombra: false, escala: 0.09 });
/** Camina hacia el fondo, se detiene, refunfuña y sigue. Cada lugar lo recibe a su manera. */
function vuelta(meta: [number, number], alAcercarse: (e: Escena3, k: Actor) => Guion, d0: [number, number] = [-1.2, 3]): Epilogo['guion'] {
  return function* (e, k, abre) {
    k.position.set(d0[0], 0, d0[1]); k.rotation.set(0, Math.PI - 0.5, 0); k.haz(C.apenado, { cruce: 0 }); k.visible = true;
    e.cam.corta({ a: [0.2, 1.9, 0], w: 9, h: 6, giro: 0, alto: 7 }); e.cam.ve({ a: [0.3, 2, -2], w: 10, h: 6.4, giro: 6, alto: 9 }, 6);
    const mid: [number, number] = [(d0[0] + meta[0]) / 2, (d0[1] + meta[1]) / 2]; const anda = (a: [number, number], b: [number, number], s: number) => { k.rotation.y = Math.atan2(b[0] - a[0], b[1] - a[1]); return e.d.pasa(s, (x) => { k.position.x = a[0] + (b[0] - a[0]) * x; k.position.z = a[1] + (b[1] - a[1]) * x; }, 'l'); };
    const pasos = function* (n: number): Guion { for (let i = 0; i < n; i++) { yield 0.56; fx.pisada(); } };
    e.d.corre(pasos(3)); anda(d0, mid, 1.8); yield* abre(); yield 1.35;
    // Voltea, reclama con el puño y suspira
    const r0 = k.rotation.y; k.haz(C.parado, { cruce: 0.25 }); e.d.pasa(0.45, (x) => { k.rotation.y = r0 + (0.35 - r0) * x; }); yield 0.45; k.haz(C.refunfuna); fx.rugido(); e.alDecir('¡La próxima vez será!'); yield 1.5; fx.suave();
    e.d.pasa(0.4, (x) => { k.rotation.y = 0.35 + (r0 - 0.35) * x; }); yield 0.35; k.haz(C.apenado, { cruce: 0.2 }); e.d.corre(pasos(3)); yield anda(mid, meta, 1.7);
    yield* alAcercarse(e, k); yield 0.7; yield* irisSale(e);
  };
}
function* irisSale(e: Escena3): Guion { yield e.d.pasa(0.5, (k) => { e.velo.u.uIris.value = 1.3 * (1 - k); }, 's'); }
const hunde = (color: string[], y = -5.4, s = 1.5) => function* (e: Escena3, k: Actor): Guion { k.haz(C.camina({ inc: [6, 0, 0], bD: [170, 20, 0], cD: [20], bI: [10, 20, 0], cI: [20] }, 0.9, 0.12, 0.08), { cruce: 0.3 }); fx.gota(); const z0 = k.position.z; e.d.pasa(s, (x) => { k.position.y = y * x; k.position.z = z0 - 1.6 * x; }, 'e'); for (let i = 0; i < 7; i++) { e.echa('gota', [k.position.x, 0.2, k.position.z], { n: 6, vel: 5, arriba: 1.4, abre: [0.9, 0, 0.6], tam: 0.2, vida: 0.8, g: 11, roce: 0.3, c: color }); if (i % 2 === 0) { fx.gota(); e.onda([k.position.x, 0.16, k.position.z], 3, 0.9, color[0]); } yield s / 7; } for (let i = 0; i < 4; i++) { e.echa('gota', [k.position.x + (i % 2 ? 0.3 : -0.3), 0.15, k.position.z], { n: 2, vel: 1, arriba: 1, tam: 0.22, vida: 0.7, g: -0.6, c: color }); fx.pop(); yield 0.2; } };

export function epilogo(s: Salida): Epilogo {
  const g = new T.Group();
  if (s === 'mar') {
    L('#8a64c8', '#ffe4b8', '#ffd08a', '#ffb08a', '#ff9a6a'); g.add(cielo({ c: ['#5a4ac0', '#f07a8a', '#ffd48a'], sol: '#fff0b0', solEn: [0.12, 0.13], solR: 0.2, nube: '#ffd0b0', nubeS: '#d8709a', nubes: 0.9, rayos: 0.5 }));
    const m = liquido({ hondo: '#1f4fa8', claro: '#3f8fd0', espuma: '#ffe9c8', w: 160, d: 90 }); m.position.set(0, 0.1, -46.5); g.add(m, suelo('#f0c08a', 20, 8));
    g.add(objeto([-12, -9, 11, 14].map((x, i): Pieza => ({ g: F.roca(i, 1.3 + az(i)), c: '#7a5a8a', en: [x, 0, -5 - i * 2] })))); return { g, guion: vuelta([0.9, -3.4], hunde(['#fff0c0', '#ff9aa0', '#ffffff'])) };
  }
  if (s === 'volcan') {
    L('#7a3a8a', '#ffd8a8', '#ff8a3a', '#a83048', '#ff5a2a'); g.add(cielo({ c: ['#1c0a30', '#7a1f48', '#ff8a4a'], sol: '#ffd86a', solEn: [0, 0.14], solR: 0.04, nube: '#6a2a50', nubeS: '#3a1438' })); g.add(suelo('#5a3450', 22, 7.4));
    const m = liquido({ hondo: '#ff4a10', claro: '#ff9a1f', espuma: '#ffee9a', w: 60, d: 14, escala: 0.8, vel: 1.1 }); m.position.set(0, 0.06, -9.6); g.add(m); const p: Pieza[] = []; for (let i = 0; i < 16; i++) p.push({ g: F.monte(i, 2 + az(i) * 2, 3 + az(i + 5) * 5, 7), c: i % 2 ? '#4a2844' : '#5e3450', en: [-24 + i * 3.2, -0.4, -17 - az(i) * 5] }); g.add(objeto(p)); return { g, guion: vuelta([0.6, -2.8], hunde(['#ffd86a', '#ff8a2b', '#ff5a1f'])) };
  }
  if (s === 'cueva') {
    L('#7a8ae0', '#ffffff', '#bff4ff', '#c4d8f8', '#a8c0ff'); g.add(cielo({ c: ['#2a2f8a', '#8a70d0', '#ffc0c8'], sol: '#fff4d8', solEn: [0.5, 0.2], solR: 0.1, nube: '#ffe0ec', nubeS: '#a890e0' })); g.add(suelo('#eef4ff', 60, -10));
    const p: Pieza[] = [{ g: F.monte(3, 9, 12, 11), c: '#8a94d0', en: [1.6, -0.5, -12] }, { g: F.monte(3, 4.4, 5.4, 11), c: '#ffffff', en: [1.6, 6.8, -12] }]; for (let i = 0; i < 8; i++) p.push({ g: F.monte(i + 8, 4, 5 + az(i) * 5, 7), c: i % 2 ? '#a8b0e4' : '#98a4dc', en: [-24 + i * 7, -0.4, -22] }); g.add(objeto(p));
    g.add(objeto([{ g: new T.CircleGeometry(2.3, 22), c: '#1a1440', en: [1.6, 1.8, -5.1], liso: true, pincel: 0 }, { g: new T.TorusGeometry(2.4, 0.42, 7, 22), c: '#c8d4f8', en: [1.6, 1.8, -5.1] }], { sombra: false }));
    return { g, guion: vuelta([1.6, -4.3], function* (e, k) { const z = k.position.z; e.d.pasa(0.7, (x) => { k.position.z = z - 2.4 * x; k.scale.setScalar(1.34 * (1 - x * 0.85)); }, 'l'); yield 0.7; k.visible = false; for (let i = 0; i < 2; i++) { const o = new T.Group(); for (const q of [-0.3, 0.3]) { const m = new T.Mesh(new T.CircleGeometry(0.15, 14), new T.MeshBasicMaterial({ color: '#ffe14a' })); m.position.set(1.6 + q, 1.5, -5); o.add(m); } e.s.add(o); fx.pop(); yield 0.5; e.s.remove(o); yield 0.14; } }) };
  }
  if (s === 'espacio') {
    L('#5a4ac8', '#fdfcff', '#8affff', '#241f60', '#6a5ad8'); g.add(cielo({ c: ['#05061f', '#1a1658', '#5a3aa8'], sol: '#ffb0d8', solEn: [-0.4, 0.36], solR: 0.12, estrellas: 1.5, nubes: 0.6, nube: '#8a4ac0', nubeS: '#4a2a90' })); g.add(suelo('#a8a4d4', 60, -12)); const nave = objeto([{ g: F.roca(9, 1.7), c: '#7a6aa8', esc: [1.3, 0.5, 1], en: [0, -0.5, 0], grieta: 0.8 }], { grieta: '#8affff' }); nave.position.set(0.8, 0.1, -3.2); g.add(nave);
    return { g, guion: vuelta([0.8, -3.0], function* (e, k) { k.rotation.y = 0.4; k.haz(C.mareado, { cruce: 0.2 }); k.position.y = 0.35; fx.propulsor(); e.cam.sacude = 0.5; e.d.pasa(1.9, (x) => { const y = 0.2 + 13 * x * x; nave.position.y = y; k.position.y = y + 0.35; nave.position.z = -3.2 - 8 * x; k.position.z = -3 - 8 * x; }, 'l'); for (let i = 0; i < 15; i++) { e.echa('humo', nave.position.clone().add(new T.Vector3(0, -0.5, 0)), { n: 3, vel: 3, dir: new T.Vector3(0, -1, 0), cono: 0.6, tam: 0.5, vida: 0.7, c: ['#8affff', '#ffffff', '#c88aff'] }); yield 0.125; } e.chispazo(nave.position.clone(), 1.6, '#8affff', 0.4); fx.campanitas(); }) };
  }
  if (s === 'arena') {
    L('#a0609c', '#ffe8b8', '#ffc88a', '#f0a880', '#ff9a4a'); g.add(cielo({ c: ['#4a4ac0', '#f08a7a', '#ffe0a0'], solEn: [0.2, 0.14], solR: 0.16, nube: '#ffd8b8', nubeS: '#d88a9a', nubes: 0.6, rayos: 0.4 })); g.add(suelo('#e8b06a', 60, -12)); const p: Pieza[] = []; for (let i = 0; i < 7; i++) p.push({ g: F.bola(1, 2), c: i % 2 ? '#e0a45c' : '#eebc78', en: [-18 + i * 6.4, -0.7, -9 - az(i) * 5], esc: [5, 1.7 + az(i), 3], liso: true }); g.add(objeto(p, { tinta: false })); return { g, guion: vuelta([0.6, -3], hunde(['#ffe2a8', '#e8b878', '#fff0c8'])) };
  }
  // Bosque: se acuesta a dormir y le crece el jardín encima
  L('#4a6ab8', '#fff6d0', '#ffe08a', '#a0d8b8', '#6ad86a'); g.add(cielo({ c: ['#3a5ac0', '#f0a08a', '#ffe8a8'], solEn: [0.4, 0.18], solR: 0.13, nube: '#fff0d8', nubeS: '#e0a0a8' })); g.add(suelo('#7ac468', 60, -12)); const p: Pieza[] = []; for (let i = 0; i < 16; i++) { const x = -18 + i * 2.5; const h = 2.6 + az(i) * 2.6; p.push({ g: F.cil(0.16, 0.22, h * 0.5, 7), c: '#7a4e34', en: [x, 0, -7 - az(i + 1) * 5] }, { g: F.bola(h * 0.36, 2), c: i % 2 ? '#3f9f66' : '#58b85a', en: [x, h * 0.72, -7 - az(i + 1) * 5], liso: true }); } g.add(objeto(p));
  return { g, guion: vuelta([0.7, -2.6], function* (e, k) { k.rotation.y = 0.5; k.haz(C.mareado, { cruce: 0.3 }); fx.pisada(); e.cam.sacude = 0.4; e.echa('humo', [0.7, 0.2, -2.6], { n: 10, vel: 4, arriba: 0.3, tam: 0.5, vida: 0.7, c: ['#e8f4c0', '#b8d890'] }); yield 0.4; for (let i = 0; i < 9; i++) { const f = objeto([{ g: F.cil(0.025, 0.03, 0.4, 5), c: '#3f8a40' }, ...[0, 1, 2, 3, 4].map((q): Pieza => ({ g: F.bola(0.09, 1), c: ['#ff8ab8', '#ffe14a', '#ffffff', '#c88aff'][i % 4], en: [Math.cos(q * 1.257) * 0.11, 0.42, Math.sin(q * 1.257) * 0.11] })), { g: F.bola(0.07, 1), c: '#ffb02e', en: [0, 0.45, 0] }]); f.position.set(0.7 + Math.cos(i * 0.7) * 1.5, 0, -2.2 + Math.sin(i * 0.7) * 0.9); g.add(f); e.d.pasa(0.35, (x) => f.scale.setScalar(Math.max(0.01, x)), 'r'); fx.pop(); yield 0.13; } }) };
}
