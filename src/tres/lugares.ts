import * as T from 'three';
import { luz, palmera, pino, piso, type Set3 } from './escenarios';
import { az, cielo, F, liquido, objeto, type Pieza } from './utileria';

type V3 = [number, number, number];
const caja = (c: string, en: V3, w: number, h: number, d: number, mas: Partial<Pieza> = {}): Pieza => ({ g: F.caja(w, h, d), c, en, ...mas });
const lejos = { sombra: false };
/** Banderines colgados entre dos puntos. */
const banderines = (a: V3, b: V3, n: number, cs: string[], cae = 0.6): Pieza[] => Array.from({ length: n }, (_, i) => { const k = (i + 0.5) / n; return { g: F.cono(0.16, 0.34, 3), c: cs[i % cs.length], en: [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k - Math.sin(k * Math.PI) * cae, a[2] + (b[2] - a[2]) * k] as V3, giro: [180, 0, 0] as V3, esc: [1, 1, 0.3] as V3 }; });
const nubes = (n: number, z: number, y: number, c = '#ffffff', e = 1): Pieza[] => Array.from({ length: n }, (_, i) => { const x = (i - n / 2) * 6 + az(i) * 3; return [0, 1, 2, 3].map((k): Pieza => ({ g: F.bola(1, 2), c, en: [x + (k - 1.5) * 1.1 * e, y + az(i + 5) * 3 + (k % 2) * 0.35 * e, z - az(i + 2) * 6], esc: [(0.9 + az(i + k) * 0.5) * e, (0.6 + az(k + i * 2) * 0.35) * e, 0.7 * e], liso: true, pincel: 0.3 })); }).flat();
const arbol = (x: number, z: number, h: number, c: string): Pieza[] => [{ g: F.cil(0.12, 0.2, h * 0.5, 7), c: '#8a5a44', en: [x, 0, z] }, ...[[0, 0.72, 0.36], [-0.24, 0.6, 0.26], [0.25, 0.62, 0.27]].map(([a, b, r]): Pieza => ({ g: F.bola(h * r, 2), c, en: [x + a * h, h * b, z], liso: true }))];
const flor = (x: number, z: number, c: string, e = 1): Pieza[] => [{ g: F.cil(0.025 * e, 0.03 * e, 0.36 * e, 5), c: '#4a9a4a', en: [x, 0, z] }, ...[0, 1, 2, 3, 4].map((q): Pieza => ({ g: F.bola(0.09 * e, 1), c, en: [x + Math.cos(q * 1.257) * 0.11 * e, 0.4 * e, z + Math.sin(q * 1.257) * 0.11 * e] })), { g: F.bola(0.07 * e, 1), c: '#ffe14a', en: [x, 0.43 * e, z] }];

export function hangar(): Set3 {
  const g = new T.Group(); luz({ sombra: '#5a5ad0', clara: '#eef4ff', contra: '#6affff', suelo: '#5a6af0', niebla: '#2a3080', dir: [-0.35, 0.8, 0.7] });
  g.add(cielo({ c: ['#141a52', '#242c7c', '#3f4aa8'], nubes: 0, sol: '#5a7aff', solEn: [0, 0.2], solR: 0.02, rayos: 0.25 }), piso('#3c4688'));
  const p: Pieza[] = [];
  for (let i = -7; i <= 7; i++) { p.push(caja(i % 2 ? '#4a58a8' : '#3f4c98', [i * 2.3, 0, -9.4], 2.2, 11, 0.5), caja('#5c6cc0', [i * 2.3, 0, -9.05], 0.3, 11, 0.5), caja(i % 3 ? '#7af0ff' : '#ff9a4a', [i * 2.3 + 1.15, 2.4 + az(i + 20) * 4, -8.96], 0.12, 1.6, 0.1, { brillo: 1 })); }
  for (const s of [-1, 1]) {
    p.push(caja('#ffb52e', [s * 5.2, 0, -4], 0.9, 7.6, 0.9, { lustre: 0.5 }), caja('#e8922a', [s * 4.2, 5.4, -3.8], 3, 0.5, 0.5, { lustre: 0.5 }), { g: F.cil(0.36, 0.36, 0.7, 12), c: '#5a6480', en: [s * 5.2, 5.3, -3.4], giro: [90, 0, 0] }, caja('#5a6480', [s * 2.9, 5.0, -3.8], 0.4, 0.7, 0.6));
    for (let k = 0; k < 7; k++) p.push(caja(k % 2 ? '#2a2550' : '#ffd84a', [s * 5.2, k * 0.5, -3.53], 0.92, 0.25, 0.05));
    p.push(caja('#6a78c8', [s * 9, 3.6, -5], 5, 0.25, 2.6), ...[0, 1, 2, 3, 4].map((k): Pieza => ({ g: F.cil(0.04, 0.04, 0.9, 6), c: '#ffd84a', en: [s * (7 + k), 3.8, -3.8] })), caja('#ffd84a', [s * 9, 4.66, -3.8], 5, 0.08, 0.08));
    for (let k = 0; k < 4; k++) p.push(caja(['#ef5b6b', '#47b5e6', '#58c98a', '#ffb52e'][k], [s * (6.8 + (k % 2) * 1.5), k > 1 ? 1.1 : 0, -2.6 - k * 0.2], 1.3, 1.05, 1.1, { giro: [0, s * 8 * k, 0] }));
    p.push(caja('#1c2258', [s * 3.4, 6.6, -8.8], 3.4, 2, 0.2), caja('#5affd0', [s * 3.4, 6.75, -8.68], 3.1, 1.7, 0.06, { brillo: 0.8 }), ...[0, 1, 2, 3, 4].map((k): Pieza => caja('#12604e', [s * 3.4 - 1.2 + k * 0.6, 6.9, -8.62], 0.34, 0.3 + az(k + s) * 1.1, 0.05, { brillo: 0.4 })));
  }
  p.push({ g: F.cil(3.3, 3.6, 0.18, 32), c: '#5a68b8', en: [0, -0.1, 0], lustre: 0.6 }, { g: new T.TorusGeometry(3.05, 0.07, 6, 48).rotateX(Math.PI / 2), c: '#6affff', brillo: 1, en: [0, 0.1, 0] }, { g: new T.TorusGeometry(2.1, 0.03, 6, 40).rotateX(Math.PI / 2), c: '#ffd84a', brillo: 0.8, en: [0, 0.1, 0] });
  for (let i = -5; i <= 5; i++) p.push(caja('#fdfcff', [i * 3, 10.2, -5], 1.8, 0.16, 0.5, { brillo: 1 }));
  g.add(objeto(p, { escala: 0.14 })); return { g, polvo: ['#b8c4ff', '#8a9af0'], piedra: ['#5a68b8', '#ffd84a'], frágil: [] };
}
export function obra(): Set3 {
  const g = new T.Group(); luz({ sombra: '#9a6ab8', clara: '#fff2cc', contra: '#ffe08a', suelo: '#ff9a5a', niebla: '#f6cfa0' });
  g.add(cielo({ c: ['#2f8ee0', '#8fd4f0', '#ffe8b8'], solEn: [-0.4, 0.4], solR: 0.08, nubes: 0.9, nubeS: '#d8c0d0' }), piso('#d99a5c'));
  const p: Pieza[] = [];
  for (let i = 0; i < 9; i++) p.push({ g: F.monte(i * 3, 3 + az(i) * 3, 2.4 + az(i + 3) * 4, 8), c: i % 2 ? '#c27a48' : '#d08a54', en: [-24 + i * 6, -0.2, -13 - az(i) * 6] });
  for (let y = 0; y < 5; y++) { p.push(caja('#e8d0a8', [-7, y * 1.5, -7], 5.4, 0.2, 2.6)); for (const x of [-9.4, -7, -4.6]) p.push(caja('#c8a878', [x, y * 1.5, -6], 0.24, 1.5, 0.24), caja('#c8a878', [x, y * 1.5, -8], 0.24, 1.5, 0.24)); if (y < 3) p.push(caja('#d9745a', [-8.2, y * 1.5 + 0.2, -7.6], 2, 1.2, 0.2)); }
  for (let k = 0; k < 13; k++) p.push(caja('#ffc22e', [7.4, k * 0.8, -7], 0.12, 0.8, 0.12), caja('#ffc22e', [8.2, k * 0.8, -7], 0.12, 0.8, 0.12), caja('#e8a01e', [7.8, k * 0.8 + 0.2, -7], 0.9, 0.09, 0.09, { giro: [0, 0, k % 2 ? 40 : -40] }), caja('#ffc22e', [0.4 + k * 0.8, 10.4, -7], 0.8, 0.12, 0.12), caja('#ffc22e', [0.4 + k * 0.8, 11, -7], 0.8, 0.12, 0.12), caja('#e8a01e', [0.4 + k * 0.8, 10.4, -7], 0.09, 0.8, 0.09, { giro: [0, 0, k % 2 ? 40 : -40] }));
  p.push(caja('#e85a4a', [7.8, 9.4, -6.8], 1.2, 1.1, 1.1), { g: F.cil(0.03, 0.03, 4, 5), c: '#3a2f58', en: [1.6, 6.5, -7] }, caja('#8a90b0', [1.6, 6, -7], 1.6, 0.5, 0.8));
  for (let i = 0; i < 7; i++) { const x = -9 + i * 3.1; p.push({ g: F.cono(0.24, 0.62, 12), c: '#ff7a2e', en: [x, 0.04, -3.3 - (i % 2)], liso: true }, { g: F.cil(0.15, 0.18, 0.13, 12), c: '#ffffff', en: [x, 0.24, -3.3 - (i % 2)] }, caja('#e8641e', [x, 0, -3.3 - (i % 2)], 0.6, 0.06, 0.6)); }
  for (let i = 0; i < 3; i++) p.push({ g: F.monte(i + 60, 1.6, 1.3, 9), c: '#b8733f', en: [4.4 + i * 2.1, -0.1, -4.6 - i * 0.4] }, { g: new T.TorusGeometry(0.62, 0.17, 8, 18), c: '#a8b0c8', en: [-3.6 + i * 1.25, 0.6, -4.8] });
  g.add(objeto(p, { escala: 0.14 })); return { g, polvo: ['#ffe2b8', '#e8b47a'], piedra: ['#b8733f', '#d08a54', '#a88a78'], frágil: [] };
}
export function taller(): Set3 {
  const g = new T.Group(); luz({ sombra: '#6a6ad8', clara: '#fffaf0', contra: '#9af0ff', suelo: '#8a9ae0', niebla: '#a8d0f8' });
  g.add(cielo({ c: ['#2a7ae0', '#7ac8f8', '#e8f8ff'], solEn: [0.4, 0.42], solR: 0.08, nubes: 1, nubeS: '#b8cdf0' }), piso('#6a7298'));
  const p: Pieza[] = [];
  for (let k = 0; k < 6; k++) for (let i = 0; i < 26; i++) { p.push(caja(['#ef5b6b', '#ffc72e', '#47b5e6', '#58c98a', '#ffffff', '#a98cf0'][(i * 7 + k * 3) % 6], [-19 + i * 1.5 + (k % 2) * 0.6, 1.5 + k * 0.75, -11 - k * 0.8], 0.5, 0.6 + az(i + k) * 0.2, 0.4), { g: F.bola(0.24, 1), c: ['#f6c49a', '#d8945e', '#8a5a40'][(i + k) % 3], en: [-19 + i * 1.5 + (k % 2) * 0.6, 2.4 + k * 0.75, -11 - k * 0.8] }); if (i === 0) p.push(caja('#8f9ad0', [0, 0, -11.2 - k * 0.8], 42, 1.5 + k * 0.75, 0.8)); }
  p.push(caja('#ef4456', [0, 1.05, -8.2], 40, 0.5, 0.4), caja('#ffffff', [0, 0.5, -8.2], 40, 0.55, 0.3));
  for (let i = 0; i < 40; i++) p.push(caja(i % 2 ? '#ef4456' : '#ffffff', [-20 + i, 0, -3.4], 1, 0.13, 0.4));
  for (const s of [-1, 1]) { for (let k = 0; k < 9; k++) p.push({ g: new T.TorusGeometry(0.42, 0.2, 8, 16).rotateX(Math.PI / 2), c: k % 3 === 1 ? '#ffffff' : '#3a3560', en: [s * (5.6 + (k % 3) * 1.2), 0.24 + Math.floor(k / 3) * 0.4, -2.8] }); p.push({ g: F.cil(0.09, 0.1, 6, 8), c: '#e8ecff', en: [s * 5, 0, -5] }); }
  p.push(caja('#3a3f88', [0, 5.6, -5], 10.4, 1.5, 0.3)); for (let i = 0; i < 26; i++) for (let k = 0; k < 3; k++) p.push(caja((i + k) % 2 ? '#ffffff' : '#241f4a', [-5 + i * 0.4, 5.75 + k * 0.4, -4.82], 0.4, 0.4, 0.06));
  p.push(...banderines([-13, 7, -6], [-5, 6.2, -5], 12, ['#ef5b6b', '#ffc72e', '#47b5e6']), ...banderines([5, 6.2, -5], [13, 7, -6], 12, ['#58c98a', '#ffc72e', '#a98cf0']));
  g.add(objeto(p, { escala: 0.14 })); return { g, polvo: ['#ffffff', '#d8dcf4'], piedra: ['#6a7298', '#3a3560'], frágil: [] };
}
export function excavacion(): Set3 {
  const g = new T.Group(); luz({ sombra: '#a05aa8', clara: '#ffeec0', contra: '#ffd07a', suelo: '#ff8a4a', niebla: '#f8b888' });
  g.add(cielo({ c: ['#3a78d8', '#f0a890', '#ffe0a0'], sol: '#fff2b0', solEn: [0.3, 0.2], solR: 0.12, nubes: 0.8, nube: '#ffe4c8', nubeS: '#d890a0', rayos: 0.35 }), piso('#e0a064'));
  const p: Pieza[] = []; const ca = ['#c8694a', '#e08a5a', '#d87850', '#f0a86a', '#b85a48'];
  for (const [x, z, w, h] of [[-15, -14, 9, 8], [-5, -20, 7, 6], [6, -18, 8, 9], [16, -13, 9, 7]] as const) for (let k = 0; k < 8; k++) p.push({ g: F.cil(w * (0.5 - k * 0.018 + az(k + x) * 0.05), w * (0.54 - k * 0.015), h / 8, 9), c: ca[k % 5], en: [x, (k * h) / 8, z] });
  for (let i = 0; i < 9; i++) { p.push({ g: F.cil(0.04, 0.05, 0.9, 6), c: '#a86a3a', en: [-6.6 + i * 1.65, 0, -2.7] }); if (i < 8) p.push(caja('#fff2d8', [-5.8 + i * 1.65, 0.7, -2.7], 1.65, 0.04, 0.04)); }
  p.push({ g: F.cono(2, 2.4, 4), c: '#4fb0a8', en: [-7.4, 0, -5.4], giro: [0, 45, 0] }, { g: F.cono(0.8, 1.6, 3), c: '#2a4a68', en: [-7.4, 0, -4.1], esc: [1, 1, 0.2] }, { g: F.cono(1.6, 2, 4), c: '#f0c04a', en: [7.8, 0, -5], giro: [0, 30, 0] });
  for (let i = 0; i < 4; i++) p.push(...palmera(-12 + i * 8 + az(i) * 2, -7.4 - az(i), 2.6 + az(i + 1), i)); for (let i = 0; i < 8; i++) p.push({ g: F.roca(i, 0.35 + az(i) * 0.5), c: ca[i % 5], en: [-9 + i * 2.6, 0.05, -3.6 - az(i) * 1.2] });
  p.push(caja('#a86a3a', [4.6, 0, -3], 1.1, 0.7, 0.8), caja('#c88a4a', [5.5, 0, -3.2], 0.8, 0.5, 0.7, { giro: [0, 20, 0] }));
  g.add(objeto(p, { escala: 0.14 })); return { g, polvo: ['#ffe2b0', '#e8b078'], piedra: ca, frágil: [] };
}
export function salon(): Set3 {
  const g = new T.Group(); luz({ sombra: '#6a4ab0', clara: '#fff0cc', contra: '#ffb85a', suelo: '#c86a5a', niebla: '#4a3478', dir: [0.4, 0.75, 0.65] });
  g.add(cielo({ c: ['#2a1f58', '#4a3480', '#7a4a90'], nubes: 0, solR: 0.01, solEn: [0, 0.1], rayos: 0.2 }), piso('#7a6aa0'));
  const p: Pieza[] = [];
  for (let y = 0; y < 12; y++) for (let x = 0; x < 14; x++) p.push(caja(['#6a5a98', '#7464a4', '#5f508c'][(x * 5 + y * 3) % 3], [-14.6 + x * 2.2 + (y % 2) * 1.1, y * 0.95, -9], 2.14, 0.9, 0.5));
  for (const x of [-9, -4.6, 4.6, 9]) p.push(caja('#8f80bc', [x, 0, -7.6], 1.6, 0.5, 1.6), { g: F.cil(0.52, 0.6, 9, 14), c: '#a093cc', en: [x, 0.5, -7.6] }, { g: new T.TorusGeometry(0.62, 0.14, 8, 18).rotateX(Math.PI / 2), c: '#f5b82e', en: [x, 1, -7.6], lustre: 1 }, caja('#6e3f2e', [x, 3.1, -6.9], 0.16, 0.8, 0.16), { g: F.cono(0.26, 0.75, 7), c: '#ff9a2e', brillo: 1, en: [x, 3.8, -6.9] }, { g: F.cono(0.14, 0.45, 7), c: '#fff2a0', brillo: 1, en: [x, 3.82, -6.72] });
  for (const x of [-6.8, 0, 6.8]) { p.push(caja('#ffe9a8', [x, 4.2, -8.7], 1.8, 3.2, 0.1, { brillo: 0.9 }), { g: F.cil(0.9, 0.9, 0.1, 20), c: '#ffe9a8', brillo: 0.9, en: [x, 7.4, -8.65], giro: [90, 0, 0] }, caja('#4a3478', [x, 4.2, -8.6], 0.12, 4.1, 0.1), caja('#4a3478', [x, 5.8, -8.6], 1.8, 0.12, 0.1)); }
  for (const x of [-2.6, 2.6]) p.push(caja('#c8324a', [x, 3.4, -8.55], 1.5, 5, 0.1), { g: F.cono(0.75, 0.9, 4), c: '#c8324a', en: [x, 3.4, -8.55], giro: [180, 0, 0], esc: [1, 1, 0.08] }, { g: F.bola(0.42, 1), c: '#ffd84a', en: [x, 6, -8.46], esc: [1, 1, 0.2], lustre: 1 });
  p.push(caja('#d83a50', [0, 0, 0], 4.6, 0.06, 18), caja('#ffd06a', [-2.2, 0.02, 0], 0.18, 0.06, 18), caja('#ffd06a', [2.2, 0.02, 0], 0.18, 0.06, 18), { g: F.cil(2.1, 2.3, 0.2, 28), c: '#9a8cc8', en: [0, 0, 0] }, { g: new T.TorusGeometry(2.05, 0.06, 6, 40).rotateX(Math.PI / 2), c: '#ffd84a', brillo: 0.6, en: [0, 0.22, 0] });
  g.add(objeto(p, { escala: 0.14 })); return { g, polvo: ['#e8dcff', '#b8a8e0'], piedra: ['#8f80bc', '#6a5a98'], frágil: [] };
}
export function plataforma(): Set3 {
  const g = new T.Group(); luz({ sombra: '#5a5ac8', clara: '#ffe8d0', contra: '#ff9ab8', suelo: '#7a6ae0', niebla: '#7a62b8', dir: [-0.55, 0.6, 0.6] });
  g.add(cielo({ c: ['#141448', '#5a4ab0', '#ffa88a'], sol: '#fff0d0', solEn: [0.42, 0.34], solR: 0.09, estrellas: 0.9, nubes: 0.6, nube: '#ffb8a8', nubeS: '#8a5ab0' }), piso('#6a5f98'));
  const p: Pieza[] = [{ g: F.cil(3.4, 3.9, 0.3, 28), c: '#8a84b8', en: [0, -0.16, 0] }, { g: new T.TorusGeometry(3.1, 0.08, 6, 44).rotateX(Math.PI / 2), c: '#ffd84a', brillo: 0.7, en: [0, 0.18, 0] }];
  for (let k = 0; k < 9; k++) { for (const x of [-3.9, -3]) p.push(caja('#e85a4a', [x, k, -1.6], 0.16, 1, 0.16)); p.push(caja('#e85a4a', [-3.45, k, -1.6], 1, 0.12, 0.12), caja('#c8443a', [-3.45, k, -1.6], 0.1, 1.2, 0.1, { giro: [0, 0, k % 2 ? 42 : -42] })); if (k % 3 === 2) p.push(caja('#ffb52e', [-2.5, k, -1.4], 1.5, 0.2, 0.5), { g: F.bola(0.12, 1), c: '#ff5a5a', brillo: 1, en: [-3.9, k + 0.5, -1.4] }); }
  for (const [x, z, r] of [[7, -8, 2.2], [11, -10, 3], [-10, -9, 2.6]]) p.push({ g: new T.SphereGeometry(r, 20, 12, 0, 6.3, 0, 1.6), c: '#d8dcf8', en: [x, 0, z], liso: true, lustre: 0.8 }, caja('#ffe48a', [x, 0.2, z + r * 0.95], 0.9, 1.1, 0.2, { brillo: 0.9 }));
  p.push({ g: F.cil(0.1, 0.2, 2.4, 8), c: '#a8a4d0', en: [5.6, 0, -4.6] }, { g: new T.SphereGeometry(1.1, 18, 8, 0, 6.3, 0, 1.1), c: '#f4f4ff', en: [5.6, 3.6, -4.4], giro: [130, 20, 0], liso: true }, { g: F.cil(0.03, 0.03, 0.9, 5), c: '#ff5a7a', en: [5.7, 2.9, -4.2], giro: [55, 0, 0] });
  for (let i = 0; i < 10; i++) p.push({ g: F.monte(i * 7, 3 + az(i) * 2, 2 + az(i + 4) * 4, 7), c: i % 2 ? '#5a4a90' : '#6a58a0', en: [-28 + i * 6.4, -0.3, -19 - az(i) * 6] });
  for (let i = 0; i < 8; i++) p.push({ g: F.cil(0.14, 0.14, 0.12, 10), c: '#8affff', brillo: 1, en: [-8 + i * 2.3, 0, 3.6] });
  g.add(objeto(p, { escala: 0.14 })); return { g, polvo: ['#ffffff', '#ffd8c8', '#c8b8f0'], piedra: ['#6a5f98', '#8a84b8'], frágil: [] };
}
export function estadio(cancha: 'fut' | 'basquet' = 'fut'): Set3 {
  const g = new T.Group(); const f = cancha === 'fut'; luz(f ? { sombra: '#5a7ad0', clara: '#fffde8', contra: '#ffffff', suelo: '#6ae07a', niebla: '#a8e0f0' } : { sombra: '#7a5ac0', clara: '#fff4d8', contra: '#ffc88a', suelo: '#ffa86a', niebla: '#5a48a0' });
  g.add(f ? cielo({ c: ['#2a86e8', '#7accf8', '#e4f8ff'], solEn: [-0.45, 0.46], solR: 0.08, nubes: 1, nubeS: '#b8d4f4' }) : cielo({ c: ['#1c1a58', '#3a3290', '#6a4ab0'], nubes: 0, solR: 0.01, solEn: [0, 0.2], rayos: 0.4 }), piso(f ? '#4fb85a' : '#e89a58'));
  const p: Pieza[] = []; const b = '#fdfdf4';
  if (f) { for (let i = -6; i <= 6; i += 2) p.push(caja('#5fc868', [i * 2, 0, 0], 2, 0.02, 13)); p.push({ g: new T.TorusGeometry(2.4, 0.06, 4, 40).rotateX(Math.PI / 2), c: b, en: [0, 0.03, 0] }, caja(b, [0, 0.02, 0], 0.12, 0.03, 13)); }
  else { for (let i = -20; i <= 20; i++) p.push(caja(i % 2 ? '#f0a864' : '#e8a05c', [i * 0.9, 0, 0], 0.88, 0.02, 13)); p.push({ g: new T.TorusGeometry(2.4, 0.07, 4, 40).rotateX(Math.PI / 2), c: b, en: [0, 0.03, 0] }, { g: F.cil(2.3, 2.3, 0.02, 36), c: '#d8504a', en: [0, 0.01, 0] }); }
  p.push(caja(b, [0, 0.02, -5.4], 34, 0.03, 0.12), caja(b, [0, 0.02, 5.4], 34, 0.03, 0.12));
  for (let k = 0; k < 7; k++) { p.push(caja(k % 2 ? '#6a7ac0' : '#5a6ab4', [0, 0, -8 - k], 46, 1.2 + k * 0.72, 1)); for (let i = 0; i < 30; i++) { const x = -21 + i * 1.45 + (k % 2) * 0.7; p.push(caja(['#ef5b6b', '#ffc72e', '#47b5e6', '#ffffff', '#58c98a', '#a98cf0'][(i * 5 + k * 7) % 6], [x, 1.2 + k * 0.72, -7.9 - k], 0.5, 0.56, 0.4), { g: F.bola(0.24, 1), c: ['#f6c49a', '#d8945e', '#8a5a40'][(i + k) % 3], en: [x, 2 + k * 0.72, -7.9 - k] }); } }
  for (let i = 0; i < 9; i++) p.push(caja(['#ef5b6b', '#ffc72e', '#47b5e6', '#58c98a'][i % 4], [-16 + i * 4, 0, -6.6], 3.9, 0.9, 0.16));
  for (const s of [-1, 1]) { p.push({ g: F.cil(0.16, 0.22, 11, 8), c: '#e8ecff', en: [s * 13, 0, -10] }, caja('#e8ecff', [s * 13, 10.6, -9.8], 3.6, 1.9, 0.3)); for (let i = 0; i < 8; i++) p.push({ g: F.bola(0.32, 1), c: '#fffbd0', brillo: 1, en: [s * 13 - 1.35 + (i % 4) * 0.9, 11 + Math.floor(i / 4) * 0.9, -9.6] }); }
  p.push(...banderines([-13, 9, -9], [0, 8, -9], 16, ['#ef5b6b', '#ffc72e', '#47b5e6'], 1.2), ...banderines([0, 8, -9], [13, 9, -9], 16, ['#58c98a', '#ffc72e', '#a98cf0'], 1.2));
  g.add(objeto(p, { escala: 0.12 })); return { g, polvo: f ? ['#d8f8c0', '#a8e09a'] : ['#ffe4c0', '#ffc88a'], piedra: f ? ['#5fc868', '#8a6a4a'] : ['#e89a58'], frágil: [] };
}
export function torre(): Set3 {
  const g = new T.Group(); luz({ sombra: '#5a48c0', clara: '#fff2d8', contra: '#c88aff', suelo: '#8a5ae0', niebla: '#3a2a78', dir: [0.45, 0.75, 0.65] });
  g.add(cielo({ c: ['#1a1450', '#33247a', '#5a38a0'], nubes: 0, solR: 0.01, solEn: [0, 0.1], estrellas: 0.5 }), piso('#6a4a8a'));
  const p: Pieza[] = []; const li = ['#ef5b6b', '#ffc72e', '#47b5e6', '#58c98a', '#a98cf0', '#ff9a4a'];
  p.push(caja('#4a3488', [0, 0, -8.4], 32, 11, 0.6));
  for (const x of [-10.4, -6, 6, 10.4]) { p.push(caja('#8a5636', [x, 0, -7.8], 4, 8.4, 0.5)); for (let y = 0; y < 5; y++) { p.push(caja('#a86c44', [x, y * 1.6, -7.3], 3.9, 0.16, 0.9)); let q = -1.7; for (let i = 0; q < 1.6; i++) { const w = 0.2 + az(i * 7 + y + x) * 0.18; const h = 0.8 + az(i * 3 + y * 5 + x) * 0.45; if (az(i + y * 11 + x) > 0.14) p.push(caja(li[Math.floor(az(i * 13 + y + x) * 6)], [x + q + w / 2, y * 1.6 + 0.16, -7.2], w * 0.92, h, 0.6, { giro: [0, 0, az(i + x) > 0.9 ? 10 : 0] })); q += w; } } }
  p.push(caja('#241a5e', [0, 2.6, -8.05], 4.4, 5, 0.1), { g: F.cil(2.2, 2.2, 0.1, 26), c: '#241a5e', en: [0, 7.6, -8], giro: [90, 0, 0] }, { g: F.bola(1.05, 2), c: '#fff2c0', brillo: 0.9, en: [0.5, 6.4, -8], esc: [1, 1, 0.1], liso: true }, caja('#c8944a', [0, 2.6, -7.9], 0.18, 7.1, 0.14), caja('#c8944a', [0, 5, -7.9], 4.4, 0.18, 0.14), { g: new T.TorusGeometry(2.25, 0.16, 6, 28, Math.PI), c: '#c8944a', en: [0, 7.6, -7.9] });
  for (let i = 0; i < 12; i++) p.push({ g: F.bola(0.05 + az(i) * 0.05, 1), c: '#ffffff', brillo: 1, en: [-2 + az(i + 3) * 4, 3 + az(i + 9) * 5.6, -7.96] });
  for (let i = 0; i < 9; i++) { const x = -9 + i * 2.25; const y = 5.6 + az(i) * 2.2; const z = -4 + az(i + 4) * 2; p.push({ g: F.cil(0.09, 0.1, 0.5, 8), c: '#fff6e0', en: [x, y, z] }, { g: F.cono(0.08, 0.26, 6), c: '#ffb02e', brillo: 1, en: [x, y + 0.52, z] }); }
  p.push({ g: F.cil(3.9, 3.9, 0.06, 36), c: '#4a5ad0', en: [0, 0, 0] }, { g: new T.TorusGeometry(3.6, 0.09, 6, 44).rotateX(Math.PI / 2), c: '#ffd84a', en: [0, 0.08, 0], lustre: 1 });
  for (let i = 0; i < 12; i++) p.push({ g: F.bola(0.12, 0), c: '#ffe27a', brillo: 0.6, en: [Math.cos(i * 0.52) * 3.2, 0.08, Math.sin(i * 0.52) * 3.2] });
  p.push({ g: F.cil(0.5, 0.36, 0.2, 14), c: '#c8944a', en: [-4.6, 1.2, -4] }, { g: F.cil(0.1, 0.3, 1.2, 8), c: '#8a5636', en: [-4.6, 0, -4] }, { g: F.bola(0.52, 2), c: '#c8a8ff', brillo: 0.5, lustre: 1, en: [-4.6, 1.8, -4], liso: true });
  g.add(objeto(p, { escala: 0.14 })); return { g, polvo: ['#d8b8ff', '#ffe2a8'], piedra: ['#a98cf0', '#ffd84a'], frágil: [] };
}
export function reino(noche = false): Set3 {
  const g = new T.Group(); luz(noche ? { sombra: '#5a58d0', clara: '#f4e8ff', contra: '#ffb8f0', suelo: '#8a6ae0', niebla: '#3a3490' } : { sombra: '#8a7ae0', clara: '#fffae4', contra: '#ffc8e4', suelo: '#a8e88a', niebla: '#d8dcff' });
  g.add(noche ? cielo({ c: ['#14104a', '#3a2c90', '#a85ab8'], sol: '#fff4d0', solEn: [-0.4, 0.4], solR: 0.1, estrellas: 1.2, nubes: 0.5, nube: '#8a62c8', nubeS: '#5a48a8' }) : cielo({ c: ['#5a8af0', '#b8c8ff', '#ffe4f0'], solEn: [0.45, 0.4], solR: 0.09, nubes: 1, nube: '#ffffff', nubeS: '#e0c8f0' }), piso(noche ? '#4a7a88' : '#8ed87a'));
  const p: Pieza[] = [];
  for (let i = 0; i < 9; i++) p.push({ g: F.bola(1, 2), c: noche ? ['#3a6480', '#456f8c'][i % 2] : ['#7acc70', '#a0e08a'][i % 2], en: [-34 + i * 8.6, -3, -24 - az(i) * 6], esc: [8, 6 + az(i) * 3.5, 5], liso: true });
  for (let i = 0; i < 11; i++) if (Math.abs(i - 5) > 0) p.push(...arbol(-15 + i * 3, -7.4 - az(i) * 3, 2.6 + az(i + 2) * 1.4, noche ? ['#a86ac0', '#7a62c0'][i % 2] : ['#ff9ac8', '#ffb8dc', '#f886b8'][i % 3]));
  for (let i = 0; i < 30; i++) p.push(...flor(-13 + az(i) * 26, i % 3 ? -3.4 - az(i + 8) * 2.4 : 5 + az(i + 8), ['#ffffff', '#ffd84a', '#ff8ac0', '#a98cf0', '#7ad0ff'][i % 5], 0.9));
  for (let i = 0; i < 7; i++) p.push({ g: F.cil(0.6 - (i % 2) * 0.1, 0.62, 0.06, 9), c: '#f4e4d4', en: [(i % 2) * 0.5 - 0.25, 0, 5.6 - i * 0.5 + 0.4] });
  g.add(objeto(p, { escala: 0.14 })); return { g, polvo: ['#ffffff', '#ffd8ec'], piedra: ['#ffb8dc', '#ffffff'], frágil: [] };
}
export function cocina(): Set3 {
  const g = new T.Group(); luz({ sombra: '#a07ac8', clara: '#fff8e4', contra: '#ffe0a8', suelo: '#ffb88a', niebla: '#ffe0c8' });
  g.add(cielo({ c: ['#ffd8b0', '#ffe4c8', '#fff0dc'], nubes: 0, solR: 0.01, solEn: [0, 0.2] }), piso('#f4c79a'));
  const p: Pieza[] = [];
  for (let y = 0; y < 10; y++) for (let x = 0; x < 22; x++) p.push(caja((x + y) % 2 ? '#fdf4ec' : '#ffd9dc', [-15.7 + x * 1.5, y * 1.12, -8.6], 1.46, 1.08, 0.2, { lustre: 0.7 }));
  p.push(caja('#6fc3c0', [-8.6, 0, -6.6], 10, 2.5, 2.4), caja('#fff6ea', [-8.6, 2.5, -6.5], 10.4, 0.28, 2.8), caja('#6fc3c0', [9.6, 0, -6.6], 8, 2.5, 2.4), caja('#fff6ea', [9.6, 2.5, -6.5], 8.4, 0.28, 2.8));
  for (const x of [-12, -9.2, -6.4, 8, 11]) p.push(caja('#8ad8d4', [x, 0.4, -5.36], 2.3, 1.8, 0.1), { g: F.bola(0.12, 1), c: '#ffd84a', en: [x + 0.8, 1.4, -5.26], lustre: 1 });
  p.push(caja('#ef7a6a', [3.8, 0, -6.4], 3.6, 5, 2.6, { lustre: 0.6 }), caja('#3a2550', [3.8, 1.1, -5.06], 2.7, 1.9, 0.1), caja('#ffae3a', [3.8, 1.2, -5], 2.4, 1.6, 0.06, { brillo: 0.9 }), caja('#ffffff', [3.8, 3.2, -4.98], 2.7, 0.16, 0.2), ...[0, 1, 2, 3].map((k): Pieza => ({ g: F.cil(0.2, 0.2, 0.16, 12), c: '#fff6ea', en: [2.7 + k * 0.72, 4, -5], giro: [90, 0, 0] })));
  p.push(caja('#9adcf8', [-3.2, 4.4, -8.4], 4.2, 3.6, 0.1, { brillo: 0.7 }), caja('#ffffff', [-3.2, 4.4, -8.3], 0.16, 3.6, 0.12), caja('#ffffff', [-3.2, 6.1, -8.3], 4.2, 0.16, 0.12), caja('#c88a5a', [-3.2, 4.1, -8.1], 5, 0.3, 0.6));
  for (let i = 0; i < 9; i++) { const x = -12.6 + i * 1.1; p.push({ g: F.cil(0.34, 0.34, 0.9, 12), c: ['#ff9ab8', '#ffe08a', '#b8e8a0', '#c8a8f0'][i % 4], en: [x, 5.6, -8], lustre: 1 }, { g: F.cil(0.37, 0.37, 0.2, 12), c: '#c88a5a', en: [x, 6.5, -8] }); if (i < 1) p.push(caja('#c88a5a', [-8.2, 5.4, -8], 10.4, 0.2, 1)); }
  p.push({ g: F.cil(2.7, 2.7, 0.16, 32), c: '#fff6ea', en: [0, -0.06, 0], lustre: 0.8 }, { g: F.cil(3.4, 3.4, 0.05, 36), c: '#ff9ab8', en: [0, -0.02, 0] }, { g: F.cil(0.5, 0.42, 0.9, 14), c: '#d8dcf0', en: [-5.6, 2.8, -6], lustre: 1 }, caja('#fff6ea', [-10.6, 2.8, -6], 1.2, 1.3, 0.9), { g: F.cil(0.09, 0.12, 1.2, 8), c: '#c88a5a', en: [-5.4, 3.3, -6], giro: [0, 0, -20] });
  g.add(objeto(p, { escala: 0.14 })); return { g, polvo: ['#ffffff', '#fff0dc'], piedra: ['#c8743a', '#ffd9dc'], frágil: [] };
}
export function fondoMarino(): Set3 {
  const g = new T.Group(); luz({ sombra: '#3a6ad0', clara: '#e8fff8', contra: '#8affff', suelo: '#3aa8d8', niebla: '#1f7ac0', d: [12, 48] });
  g.add(cielo({ c: ['#5ad8f0', '#2f9cd8', '#1a68b8'], sol: '#e8fffa', solEn: [0.1, 0.8], solR: 0.16, nubes: 0, rayos: 0.6 }), piso('#e8d09a'));
  const p: Pieza[] = []; const cs = ['#ff7a9a', '#ffa04a', '#c87af0', '#ff5a7a', '#ffd05a'];
  for (let i = 0; i < 15; i++) { const x = -15 + i * 2.2; const z = -4.6 - az(i) * 5; const c = cs[i % 5]; if (i % 3 === 0) for (let k = 0; k < 6; k++) p.push({ g: F.cil(0.09, 0.2, 1.2 + az(i + k) * 1.4, 7), c, en: [x + (k - 2.5) * 0.22, 0, z], giro: [az(k + i) * 20 - 10, 0, (k - 2.5) * -13] }); else if (i % 3 === 1) p.push({ g: F.bola(0.9, 2), c, en: [x, 0.2, z], esc: [1.2, 0.8, 1] }, { g: F.bola(0.5, 2), c, en: [x + 0.9, 0.1, z + 0.4] }); else p.push({ g: F.cil(0.3, 0.42, 1.3, 9), c, en: [x, 0, z] }, { g: F.cil(0.2, 0.32, 0.8, 9), c, en: [x + 0.6, 0, z + 0.2] }); }
  for (let i = 0; i < 9; i++) p.push({ g: F.monte(i * 3, 2.4 + az(i) * 2, 3 + az(i + 6) * 6, 7), c: i % 2 ? '#2f6aa8' : '#3a78b4', en: [-26 + i * 6.6, -0.4, -16 - az(i) * 5] });
  for (let i = 0; i < 16; i++) { const x = -14 + i * 1.9; const h = 2 + az(i) * 3.4; if (Math.abs(x) > 3) for (let k = 0; k < 6; k++) p.push({ g: F.bola(0.22, 1), c: i % 2 ? '#2fae7a' : '#4ac88a', en: [x + Math.sin(k * 1.1 + i) * 0.24, (k * h) / 6 + 0.2, -3.8 - az(i + 2) * 1.6], esc: [0.8, 1.8, 0.35] }); }
  for (let i = 0; i < 9; i++) p.push({ g: F.roca(i + 9, 0.3 + az(i) * 0.4), c: '#6a88b8', en: [-10 + i * 2.6, 0.05, i % 2 ? 4.8 : -3.2] });
  g.add(objeto(p, { escala: 0.14 })); return { g, polvo: ['#fff0c8', '#c8f4ff'], piedra: ['#e8d09a', '#ff7a9a'], frágil: [] };
}
export function cieloNubes(): Set3 {
  const g = new T.Group(); luz({ sombra: '#9a8af0', clara: '#fffaf4', contra: '#ffc8f0', suelo: '#c8a8ff', niebla: '#f0d8ff', d: [26, 90] });
  g.add(cielo({ c: ['#7a7af0', '#d0a8f8', '#ffe0ec'], sol: '#fff8d8', solEn: [-0.4, 0.36], solR: 0.1, estrellas: 0.6, nubes: 0.7, nubeS: '#e4b8f0', rayos: 0.35 }), piso('#fdf4ff'));
  g.add(objeto([...nubes(14, -4.6, 0, '#ffffff', 1), ...nubes(8, -14, 0.4, '#ffe4f6', 1.9)], { ...lejos, tinta: false }));
  const p: Pieza[] = [];
  for (const [x, y, z, s] of [[-9, 4.4, -10, 1], [9.4, 5.4, -11, 1.2], [15, 3, -14, 0.9], [-16, 6.4, -15, 1.1]]) { p.push({ g: F.cono(1.7 * s, 2.4 * s, 8), c: '#a888d8', en: [x, y, z], giro: [180, 0, 0] }, { g: F.cil(1.8 * s, 1.7 * s, 0.4 * s, 10), c: '#8ee08a', en: [x, y - 0.1, z] }, ...arbol(x - 0.5 * s, z, 1.9 * s, '#ff9ad0').map((q) => ({ ...q, en: [q.en![0], q.en![1] + y + 0.2 * s, q.en![2]] as V3 })), { g: F.cil(0.4 * s, 0.4 * s, 1.1 * s, 9), c: '#fff4fa', en: [x + 0.7 * s, y + 0.2 * s, z] }, { g: F.cono(0.56 * s, 0.9 * s, 9), c: '#a86fe0', en: [x + 0.7 * s, y + 1.3 * s, z] }); }
  for (let i = 0; i < 14; i++) p.push({ g: F.bola(0.12, 0), c: ['#ffe27a', '#ffb8e4', '#a8f0ff'][i % 3], brillo: 1, en: [-14 + az(i) * 28, 3 + az(i + 4) * 7, -7 - az(i + 8) * 5] });
  g.add(objeto(p, { escala: 0.14 })); return { g, polvo: ['#ffffff', '#ffe0f8'], piedra: ['#ffe27a', '#ffb8e4', '#a8f0ff'], frágil: [] };
}
/** Decorado que corre hacia atrás sin fin: tramos iguales que se turnan. */
/** Foro de ballet: telón, reflectores y palcos dorados. */
export function foro(): Set3 {
  const g = new T.Group(); luz({ sombra: '#7a4ab8', clara: '#fff0e0', contra: '#ffb0e0', suelo: '#ffa88a', niebla: '#5a2a68', dir: [-0.3, 0.85, 0.7] });
  g.add(cielo({ c: ['#2a1248', '#5a2468', '#a84a88'], nubes: 0, solR: 0.01, solEn: [0, 0.2], rayos: 0.3 }), piso('#c98a5a'));
  const p: Pieza[] = []; const O = '#ffc72e';
  for (let i = -14; i <= 14; i++) p.push(caja(i % 2 ? '#d89a64' : '#cc8c58', [i * 1.3, 0, 0], 1.26, 0.03, 14));
  // Cielo pintado con luna y estrellas al fondo
  p.push(caja('#5a4ac0', [0, 0, -9.4], 17, 11, 0.2), { g: F.cil(2.1, 2.1, 0.12, 32), c: '#fff0b8', brillo: 0.7, en: [0, 5.2, -9.2], giro: [90, 0, 0] });
  for (let i = 0; i < 22; i++) p.push({ g: F.cono(0.16, 0.3, 4), c: '#fff6c8', brillo: 1, en: [-8 + az(i) * 16, 2 + az(i + 40) * 8, -9.2], giro: [0, 0, i * 20] });
  for (let i = 0; i < 9; i++) p.push({ g: F.bola(1.3, 2), c: i % 2 ? '#f8d8ff' : '#ffffff', en: [-8 + i * 2, 0.3 + az(i) * 0.4, -8.6], esc: [1.1, 0.8, 0.4], liso: true });
  // Telón recogido en pliegues
  for (const s of [-1, 1]) for (let i = 0; i < 8; i++) { const x = 5.2 + i * 0.72; const ancho = 0.52; p.push({ g: F.cil(ancho * 0.86, ancho * (1.05 + (i < 2 ? 0.1 : 0)), 11, 12), c: i % 2 ? '#d8326a' : '#b8225a', en: [s * x, 0, -6.6 + (i % 2) * 0.3], pincel: 0.4 }, { g: F.cil(ancho * 1.12, ancho * 1.12, 0.3, 12), c: O, en: [s * x, 0.05, -6.6 + (i % 2) * 0.3] }); }
  for (let i = -8; i <= 8; i++) p.push({ g: F.bola(1.0, 2), c: i % 2 ? '#d8326a' : '#b8225a', en: [i * 1.3, 9.6, -6.2], esc: [0.8, 1.2, 0.5], liso: true }, { g: F.bola(0.2, 1), c: O, en: [i * 1.3, 8.35, -6.0], lustre: 1 });
  // Candilejas y reflectores
  for (let i = -7; i <= 7; i++) p.push({ g: F.bola(0.2, 1), c: '#fff3b0', brillo: 1, en: [i * 1.5, 0.2, 4.6] }, caja(O, [i * 1.5, 0, 4.8], 0.7, 0.34, 0.16, { lustre: 0.8 }));
  for (const s of [-1, 1]) p.push({ g: F.cil(0.14, 0.18, 8, 8), c: '#4a3068', en: [s * 11.6, 0, -4] }, { g: F.cil(0.5, 0.75, 1.1, 14), c: '#4a3068', en: [s * 11.4, 7.6, -3.6], giro: [60, s * -40, 0] }, { g: F.bola(0.55, 2), c: '#fffbd8', brillo: 1, en: [s * 11.0, 7.4, -3.1] });
  for (const x of [-4.2, -3.2, 3.2, 4.2]) p.push(...flor(x, -4.8, ['#ff7ab0', '#ffffff', '#ffd84a', '#c08aff'][Math.abs(Math.round(x)) % 4], 1.6));
  g.add(objeto(p, { escala: 0.14 })); return { g, polvo: ['#ffd8f0', '#ffe9b8'], piedra: ['#d89a64', '#ffc72e'], frágil: [] };
}
export class Cinta extends T.Group {
  vel = 0; x = 0;
  constructor(ps: Pieza[], private largo: number, n = 3, o: Parameters<typeof objeto>[1] = {}) {
    super(); const m = objeto(ps, { escala: 0.14, ...o });
    for (let i = 0; i < n; i++) { const c = i ? m.clone() : m; this.add(c); c.userData.i = i - (n - 1) / 2; }
    this.paso(0);
  }
  paso(dt: number) { this.x = (this.x + this.vel * dt) % this.largo; for (const c of this.children) c.position.x = (c.userData.i as number) * this.largo - this.x; }
}
export { arbol, banderines, caja, flor, nubes, pino, palmera, liquido, piso, luz };
