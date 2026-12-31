import * as T from 'three';
import { LUZ } from './material';
import { az, cielo, F, liquido, objeto, type Pieza } from './utileria';

export type Salida = 'mar' | 'cueva' | 'espacio' | 'volcan' | 'bosque' | 'nieve' | 'arena';
export interface Set3 { g: T.Group; salida?: Salida; /** Colores del polvo y de las piedras. */ polvo: string[]; piedra: string[]; anima?: (t: number, dt: number) => void; /** Edificios que se pueden aplastar. */ frágil: T.Object3D[] }
interface Luz { dir?: [number, number, number]; sombra: string; clara: string; contra: string; suelo: string; niebla: string; d?: [number, number] }
export function luz(o: Luz) {
  LUZ.uDir.value.set(...(o.dir ?? [-0.45, 0.85, 0.62])).normalize();
  LUZ.uSombra.value.set(o.sombra); LUZ.uClara.value.set(o.clara).multiplyScalar(1.08); LUZ.uContra.value.set(o.contra); LUZ.uSuelo.value.set(o.suelo); LUZ.uNiebla.value.set(o.niebla); LUZ.uNieblaD.value.set(...(o.d ?? [22, 90]));
}
/** Piso con manchas de pincel; se hunde un poco hacia el horizonte. */
export function piso(c: string, extra: Pieza[] = [], o: { grieta?: number; brillo?: string } = {}): T.Group {
  const g = new T.PlaneGeometry(160, 180, 24, 32).rotateX(-Math.PI / 2).translate(0, 0, 23);
  const r = objeto([{ g, c, liso: true, pincel: 1, grieta: o.grieta }], { tinta: false, sombra: false, escala: 0.09, grieta: o.brillo });
  if (extra.length) r.add(objeto(extra, { escala: 0.12 }));
  return r;
}
function edificio(i: number, w: number, h: number, d: number, c: string, v: string): Pieza[] {
  const p: Pieza[] = [{ g: F.caja(w, h, d), c, lustre: 0.2 }, { g: F.caja(w * 1.08, 0.12, d * 1.08), c, en: [0, h, 0] }];
  const nx = Math.max(2, Math.round(w / 0.42)); const ny = Math.max(2, Math.round(h / 0.5));
  for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) {
    const on = az(i * 57 + y * 13 + x * 3) > 0.35;
    p.push({ g: F.caja((w / nx) * 0.56, (h / ny) * 0.5, 0.05), c: on ? v : '#2a2550', brillo: on ? 0.9 : 0, en: [((x + 0.5) / nx - 0.5) * w * 0.92, ((y + 0.35) / ny) * h, d / 2], lustre: 0.8 });
  }
  if (az(i) > 0.5) p.push({ g: F.cil(0.03, 0.03, 0.7, 6), c: '#5a5478', en: [w * 0.2, h, 0] }, { g: F.bola(0.07, 1), c: '#ff5a5a', brillo: 1, en: [w * 0.2, h + 0.75, 0] }); else p.push({ g: F.cil(0.24, 0.24, 0.42, 10), c: '#8a5a48', en: [-w * 0.15, h + 0.1, 0] }, { g: F.cono(0.29, 0.22, 10), c: '#5a3a3a', en: [-w * 0.15, h + 0.52, 0] });
  return p;
}
function ciudad(noche: boolean): Set3 {
  const g = new T.Group(); const fr: T.Object3D[] = [];
  const pal = noche ? ['#2f3a86', '#3d3178', '#27497f', '#46307a'] : ['#e8a07a', '#d97a86', '#f2c48a', '#b58ac4', '#8fb0d8'];
  luz(noche ? { sombra: '#5a5ac8', clara: '#e6ecff', contra: '#6affff', suelo: '#7a4ae0', niebla: '#2c2f78', dir: [-0.5, 0.8, 0.55] } : { sombra: '#8a64b8', clara: '#ffeccc', contra: '#ffd08a', suelo: '#c06a7a', niebla: '#f0a08a', dir: [-0.6, 0.62, 0.6] });
  g.add(noche ? cielo({ c: ['#0d1040', '#2a2f86', '#7a52b8'], sol: '#fff0c8', solEn: [0.5, 0.34], solR: 0.1, estrellas: 1, nubes: 0.55, nube: '#5a56b8', nubeS: '#39378c' }) : cielo({ c: ['#4a3f9c', '#e0708a', '#ffc98a'], sol: '#fff0b8', solEn: [0.1, 0.12], solR: 0.15, nube: '#ffd8b0', nubeS: '#c4688e', rayos: 0.5 }));
  const calle: Pieza[] = [];
  for (let i = -9; i < 10; i++) calle.push({ g: F.caja(1.5, 0.02, 0.18), c: '#ffe9a8', en: [i * 3.2, 0.01, 1.4] });
  calle.push({ g: F.caja(90, 0.1, 0.5), c: noche ? '#5a62a8' : '#c8a8b8', en: [0, 0, -2.9] }, { g: F.caja(90, 0.1, 0.5), c: noche ? '#5a62a8' : '#c8a8b8', en: [0, 0, 4.4] });
  g.add(piso(noche ? '#353c80' : '#8a6a94', calle));
  for (let i = 0; i < 9; i++) { const o = objeto(edificio(i, 1.3 + az(i) * 0.7, 1.2 + az(i + 9) * 1.6, 1.2, pal[i % pal.length], noche ? '#8ff0ff' : '#ffe48a')); o.position.set(-13 + i * 3.2 + az(i + 4), 0, -4.1 - az(i + 2) * 0.8); g.add(o); fr.push(o); }
  const atras: Pieza[] = []; for (let i = 0; i < 30; i++) for (const p of edificio(i + 30, 2.4 + az(i) * 1.6, 3 + az(i + 70) * 7, 2, pal[(i + 1) % pal.length], noche ? '#ffd88a' : '#fff0b0').slice(0, 2)) atras.push({ ...p, en: [(p.en?.[0] ?? 0) - 42 + i * 2.9, p.en?.[1] ?? 0, -13 - (i % 3) * 6] });
  g.add(objeto(atras, { sombra: false }));
  for (const [x, z] of [[-9, 6.4], [8.4, 6.8]]) { const o = objeto([{ g: F.cil(0.05, 0.07, 2.6, 8), c: '#2a2550' }, { g: F.caja(0.5, 0.08, 0.12), c: '#2a2550', en: [0.2, 2.55, 0] }, { g: F.bola(0.14, 2), c: '#fff0a8', brillo: 1, en: [0.42, 2.48, 0] }]); o.position.set(x, 0, z); g.add(o); fr.push(o); }
  return { g, salida: 'mar', polvo: noche ? ['#8a8ae0', '#b8b8ff'] : ['#ffe2c0', '#f0b8a0'], piedra: noche ? ['#4a4fa8', '#6a6ac8'] : ['#c88a80', '#a86a80'], frágil: fr };
}
export const palmera = (x: number, z: number, h: number, i: number): Pieza[] => { const p: Pieza[] = []; for (let k = 0; k < 5; k++) p.push({ g: F.cil(0.13 - k * 0.012, 0.16 - k * 0.012, h / 5, 8), c: k % 2 ? '#a8703e' : '#8f5a30', en: [x + Math.sin(k * 0.28) * 0.5, (k * h) / 5, z] }); for (let k = 0; k < 7; k++) { const a = (k / 7) * 360 + i * 20; for (let q = 0; q < 3; q++) p.push({ g: F.cono(0.3 - q * 0.05, 1.05, 4), c: k % 2 ? '#3fae5a' : '#58c86a', en: [x + 0.47 + Math.sin((a * Math.PI) / 180) * (0.25 + q * 0.55), h + 0.05 - q * q * 0.16, z + Math.cos((a * Math.PI) / 180) * (0.25 + q * 0.55)], giro: [84 + q * 18, a, 0], esc: [1, 1, 0.3] }); } p.push({ g: F.bola(0.14, 1), c: '#6a4026', en: [x + 0.5, h - 0.1, z + 0.15] }); return p; };
function playa(): Set3 {
  const g = new T.Group();
  luz({ sombra: '#6a8ad8', clara: '#fff8dc', contra: '#ffffff', suelo: '#ffd08a', niebla: '#a8e4f4' });
  g.add(cielo({ c: ['#1f7fe0', '#5cc4f4', '#d8f6f4'], solEn: [-0.55, 0.5], solR: 0.09, nubes: 1, nubeS: '#a8d4f0' }));
  g.add(piso('#f6dc9c'));
  const mar = liquido({ hondo: '#1583c8', claro: '#2fb4e0', espuma: '#f2feff', w: 160, d: 60 }); mar.position.set(0, 0.12, -36); g.add(mar);
  const p: Pieza[] = [...palmera(-9.5, -3.4, 3.2, 0), ...palmera(-11.4, -2, 2.6, 1), ...palmera(10.2, -3, 3.4, 2)];
  for (let i = 0; i < 9; i++) p.push({ g: F.roca(i, 0.5 + az(i) * 0.8), c: i % 2 ? '#8a90b0' : '#a8a4b8', en: [-14 + i * 3.7, 0.1, -5 - az(i + 5) * 2] });
  for (let i = 0; i < 6; i++) p.push({ g: F.monte(i * 9, 4 + az(i) * 4, 4 + az(i + 3) * 7), c: '#4fae8a', en: [-40 + i * 17, -0.5, -46] });
  p.push({ g: F.cono(0.9, 0.35, 10), c: '#ff6a7a', en: [-6.4, 1.5, -2.6], giro: [0, 0, 8] }, { g: F.cil(0.04, 0.04, 1.6, 6), c: '#ffffff', en: [-6.4, 0, -2.6] });
  g.add(objeto(p)); return { g, salida: 'mar', polvo: ['#fff0c8', '#f0d490'], piedra: ['#d8b878', '#a8a4b8'], frágil: [] };
}
function volcan(): Set3 {
  const g = new T.Group();
  luz({ sombra: '#7a3a8a', clara: '#ffe0b8', contra: '#ff9a3a', suelo: '#ff5a2a', niebla: '#b8384a' });
  g.add(cielo({ c: ['#2a0f3a', '#a8283e', '#ff9a4a'], sol: '#ffd86a', solEn: [0.02, 0.2], solR: 0.05, nube: '#7a3050', nubeS: '#4a1a3c', nubes: 1 }));
  g.add(piso('#5e3a52', [], { grieta: 0.7, brillo: '#ff7a1f' }));
  const rio = liquido({ hondo: '#ff5a14', claro: '#ff9a1f', espuma: '#ffe88a', w: 90, d: 3.4, escala: 0.9, vel: 1.2 }); rio.position.set(0, 0.06, -5.6); g.add(rio);
  const p: Pieza[] = [{ g: F.cil(3.4, 13, 14, 11), c: '#4a2844', en: [2, -1, -34], grieta: 0.6 }, { g: F.cil(3.2, 3.2, 0.4, 11), c: '#ffb02e', brillo: 1, en: [2, 12.8, -34] }];
  for (const [x, w, h] of [[0.6, 0.7, 7], [3.8, 0.5, 9.4], [-1.4, 0.45, 5]]) p.push({ g: F.caja(w, h, 0.4), c: '#ff8a2b', brillo: 1, en: [2 + x, 13 - h, -30.4 + (13 - h) * -0.06], giro: [-34, 0, x * -4] });
  for (let i = 0; i < 16; i++) p.push({ g: F.monte(i, 1 + az(i) * 1.6, 1.4 + az(i + 8) * 3.4, 6), c: i % 2 ? '#543250' : '#6a3a56', en: [-24 + i * 3.2, -0.1, -8.4 - az(i + 3) * 7] });
  for (let i = 0; i < 7; i++) p.push({ g: F.roca(i + 40, 0.3 + az(i) * 0.5), c: '#6e4460', en: [-12 + i * 4.1, 0.1, -3.6 - az(i) * 0.6] });
  g.add(objeto(p, { grieta: '#ff7a1f' })); return { g, salida: 'volcan', polvo: ['#a86a7a', '#e09a80'], piedra: ['#5e3a52', '#ff8a2b', '#7a4a5e'], frágil: [] };
}
export const pino = (x: number, z: number, h: number, c: string, n?: string): Pieza[] => [{ g: F.cil(0.12, 0.16, h * 0.3, 7), c: '#7a4e34', en: [x, 0, z] }, ...[0, 1, 2].flatMap((k): Pieza[] => [{ g: F.cono(h * (0.34 - k * 0.075), h * 0.42, 8), c, en: [x, h * (0.2 + k * 0.23), z] }, ...(n ? [{ g: F.cono(h * (0.24 - k * 0.055), h * 0.26, 8), c: n, en: [x, h * (0.37 + k * 0.23), z] as [number, number, number] }] : [])])];
function nieve(): Set3 {
  const g = new T.Group();
  luz({ sombra: '#7a94e0', clara: '#ffffff', contra: '#bff4ff', suelo: '#a8c8ff', niebla: '#c8e4fa' });
  g.add(cielo({ c: ['#3f78d8', '#8fc4f4', '#eaf6ff'], solEn: [0.5, 0.3], solR: 0.08, nubes: 0.8, nubeS: '#b4cdf0' })); g.add(piso('#eef6ff'));
  const p: Pieza[] = [];
  for (let i = 0; i < 9; i++) { const h = 8 + az(i) * 8; p.push({ g: F.monte(i * 5, 6 + az(i) * 3, h), c: '#8fa8d8', en: [-38 + i * 9.6, -0.5, -32 - az(i) * 8] }, { g: F.monte(i * 5, (6 + az(i) * 3) * 0.44, h * 0.42), c: '#ffffff', en: [-38 + i * 9.6, h * 0.6 - 0.5, -32 - az(i) * 8] }); }
  for (let i = 0; i < 15; i++) p.push(...pino(-19 + i * 2.8, -5.2 - az(i) * 5, 1.8 + az(i + 3) * 1.6, '#3f8a80', '#f4fbff'));
  for (let i = 0; i < 7; i++) p.push({ g: F.bola(1, 1), c: '#ffffff', en: [-13 + i * 4.4, -0.35, -3.8 + az(i) * 0.6], esc: [1.2 + az(i), 0.7, 0.8] });
  g.add(objeto(p)); return { g, salida: 'cueva', polvo: ['#ffffff', '#d4e6ff'], piedra: ['#cfe2fa', '#9fc0ec', '#ffffff'], frágil: [] };
}
function desierto(): Set3 {
  const g = new T.Group();
  luz({ sombra: '#a0609c', clara: '#fff0c0', contra: '#ffd88a', suelo: '#ff9a4a', niebla: '#f8c890' });
  g.add(cielo({ c: ['#2f86d8', '#8ad0e8', '#ffe4a8'], solEn: [0.12, 0.42], solR: 0.1, nubes: 0.55, nubeS: '#e8c4b0' })); g.add(piso('#e8b466'));
  const p: Pieza[] = [];
  for (const [x, z, s] of [[-13, -26, 8], [7, -32, 11], [22, -24, 6]]) for (let k = 0; k < 6; k++) p.push({ g: F.caja((1 - k / 7) * s, s * 0.13, (1 - k / 7) * s), c: k % 2 ? '#d89a58' : '#e8b070', en: [x, k * s * 0.13, z], giro: [0, 30, 0] });
  for (let i = 0; i < 6; i++) { const x = -14 + i * 5.4; const h = 1.3 + az(i) * 1; p.push({ g: new T.CapsuleGeometry(0.24, h, 4, 9).translate(0, h / 2, 0), c: '#4fa86a', en: [x, 0, -4.4 - az(i) * 2], liso: true }, { g: new T.CapsuleGeometry(0.14, 0.5, 4, 8), c: '#5fb87a', en: [x + 0.46, h * 0.62, -4.4 - az(i) * 2], liso: true }, { g: F.bola(0.11, 1), c: '#ff6a9a', en: [x, h + 0.26, -4.4 - az(i) * 2] }); }
  for (let i = 0; i < 5; i++) p.push({ g: F.monte(i * 3, 2 + az(i), 3 + az(i) * 3, 7), c: '#c87a4e', en: [-24 + i * 12, -0.2, -13 - az(i) * 4] });
  g.add(objeto(p)); return { g, salida: 'arena', polvo: ['#ffe2a8', '#e8b878'], piedra: ['#c88a50', '#e8b070'], frágil: [] };
}
function luna(): Set3 {
  const g = new T.Group();
  luz({ sombra: '#5a4ac0', clara: '#fdfcff', contra: '#8affff', suelo: '#6a5ad8', niebla: '#2a2468' });
  g.add(cielo({ c: ['#05061f', '#15124a', '#3a2a86'], sol: '#6ab8ff', solEn: [0.34, 0.3], solR: 0.17, estrellas: 1.3, nubes: 0.4, nube: '#7a3aa8', nubeS: '#4a2a88' })); g.add(piso('#a8a4d0'));
  const p: Pieza[] = [];
  for (let i = 0; i < 11; i++) { const r = 0.7 + az(i) * 1.3; p.push({ g: new T.TorusGeometry(r, 0.2, 6, 18).rotateX(-Math.PI / 2), c: '#bcb8e4', en: [-18 + i * 3.6, 0.02, (i % 3 ? -5.5 : 5.2) - az(i + 2) * 4] }, { g: F.cil(r, r, 0.03, 18), c: '#7a74ac', en: [-18 + i * 3.6, 0, (i % 3 ? -5.5 : 5.2) - az(i + 2) * 4] }); }
  for (let i = 0; i < 12; i++) p.push({ g: F.monte(i * 7, 2.4 + az(i) * 2, 2.4 + az(i + 4) * 5, 7), c: i % 2 ? '#8480b8' : '#9a94cc', en: [-34 + i * 6.2, -0.3, -16 - az(i) * 9] });
  for (let i = 0; i < 9; i++) p.push({ g: B(i), c: i % 2 ? '#6ae8ff' : '#c88aff', brillo: 0.55, lustre: 1, en: [-15 + i * 3.9, 0, -4.4 - az(i + 1) * 1.4], giro: [az(i) * 20 - 10, 0, az(i + 6) * 30 - 15] });
  g.add(objeto(p)); return { g, salida: 'espacio', polvo: ['#d8d4ff', '#a8a4e0'], piedra: ['#9a94cc', '#6ae8ff'], frágil: [] };
}
const B = (i: number) => { const h = 0.6 + az(i + 20) * 1.1; return new T.ConeGeometry(0.22, h * 0.6, 5).translate(0, h * 0.7, 0).scale(1, 1, 1); };
function bosque(): Set3 {
  const g = new T.Group();
  luz({ sombra: '#4a7ab8', clara: '#fffbd0', contra: '#d8ff9a', suelo: '#6ad86a', niebla: '#a8e8c8' });
  g.add(cielo({ c: ['#2a9ad0', '#8ae0d8', '#f8fcd0'], solEn: [-0.4, 0.4], solR: 0.09, nubes: 0.9, nubeS: '#a8dcd8' })); g.add(piso('#7cc862'));
  const p: Pieza[] = [];
  for (let i = 0; i < 17; i++) p.push(...pino(-22 + i * 2.8, -5 - (i % 3) * 2.4 - az(i), 2.2 + az(i + 3) * 2.4, ['#2f9a6a', '#48b060', '#269080'][i % 3]));
  for (let i = 0; i < 8; i++) { const x = -15 + i * 4.3; const z = -3.9 - az(i) * 0.6; p.push({ g: F.cil(0.12, 0.16, 0.5, 9), c: '#fff0dc', en: [x, 0, z] }, { g: new T.SphereGeometry(0.4, 12, 7, 0, 6.3, 0, 1.6), c: i % 2 ? '#f0566a' : '#ff9a4a', en: [x, 0.42, z], liso: true }); for (let k = 0; k < 4; k++) p.push({ g: F.bola(0.075, 1), c: '#ffffff', en: [x + Math.cos(k * 1.6) * 0.26, 0.7, z + Math.sin(k * 1.6) * 0.26] }); }
  for (let i = 0; i < 7; i++) p.push({ g: F.bola(1, 2), c: i % 2 ? '#5cb86a' : '#74cc78', en: [-34 + i * 12, -3, -34], esc: [11, 9 + az(i) * 5, 6], liso: true });
  for (let i = 0; i < 26; i++) p.push({ g: F.cono(0.07, 0.36, 4), c: '#5aac4a', en: [az(i) * 30 - 15, 0, i % 2 ? 5.4 + az(i + 9) : -3.2 - az(i + 9)] });
  g.add(objeto(p)); return { g, salida: 'bosque', polvo: ['#e8f4c0', '#b8d890'], piedra: ['#8a6a4a', '#6ab05a'], frágil: [] };
}
export const SETS = [() => ciudad(false), () => ciudad(true), playa, volcan, nieve, desierto, luna, bosque];
