/** Primitivas para dibujar ilustraciones SVG en un lienzo de 100 × 100. */
export const c = (x: number, y: number, r: number, f: string) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
export const e = (x: number, y: number, rx: number, ry: number, f: string, g = 0) =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}"${g ? ` transform="rotate(${g} ${x} ${y})"` : ''}/>`;
export const r = (x: number, y: number, w: number, h: number, q: number, f: string, g = 0) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${q}" fill="${f}"${g ? ` transform="rotate(${g} ${x + w / 2} ${y + h / 2})"` : ''}/>`;
export const p = (d: string, f: string) => `<path d="${d}" fill="${f}"/>`;
export const l = (d: string, s: string, w = 3) => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
export const g = (cls: string, s: string) => `<g class="${cls}">${s}</g>`;
export const m = (t: string, s: string) => `<g transform="${t}">${s}</g>`;
/** Color principal, reemplazable desde fuera con la variable CSS --c. */
export const T = (hex: string) => `var(--c,${hex})`;
export const SOM = 'rgba(30,20,70,.16)';
export const LUZ = 'rgba(255,255,255,.38)';
export const TINTA = '#2b2350';

export const ojo = (x: number, y: number, s = 3.6) =>
  g('ojo', c(x, y, s, TINTA) + c(x + s * 0.32, y - s * 0.36, s * 0.36, '#fff'));
export const ojos = (x: number, y: number, d: number, s = 3.6) => ojo(x - d, y, s) + ojo(x + d, y, s);
export const ojoB = (x: number, y: number, s = 5) =>
  g('ojo', c(x, y, s, '#fff') + c(x + s * 0.18, y + s * 0.05, s * 0.62, TINTA) + c(x + s * 0.42, y - s * 0.25, s * 0.22, '#fff'));
export const boca = (x: number, y: number, w = 6, s = TINTA) => l(`M${x - w} ${y}Q${x} ${y + w} ${x + w} ${y}`, s, 2.2);
export const risa = (x: number, y: number, w = 6) =>
  p(`M${x - w} ${y}Q${x} ${y + w * 0.4} ${x + w} ${y}Q${x + w * 0.8} ${y + w * 1.5} ${x} ${y + w * 1.5}Q${x - w * 0.8} ${y + w * 1.5} ${x - w} ${y}Z`, '#7a2340') +
  e(x, y + w * 1.12, w * 0.5, w * 0.34, '#ff7d8c');
export const chapas = (x: number, y: number, d: number, f = 'rgba(255,90,110,.42)') => e(x - d, y, 3.6, 2.4, f) + e(x + d, y, 3.6, 2.4, f);

interface Bicho {
  f: string; panza?: string; hocico?: string; nariz?: string;
  orejas?: 'redonda' | 'punta' | 'larga' | 'caida' | 'ninguna'; dentro?: string;
  detras?: string; marcas?: string; encima?: string; cola?: string;
}
/** Animal de frente, sentado, con cabeza grande. */
export function bicho(b: Bicho): string {
  const d = b.dentro ?? '#ffb3b3';
  const or = {
    redonda: c(28, 22, 9, b.f) + c(28, 22, 5, d) + c(72, 22, 9, b.f) + c(72, 22, 5, d),
    punta: p('M24 34L24 8Q26 5 30 8L46 22Z', b.f) + p('M29 26L29 14L39 22Z', d) + p('M76 34L76 8Q74 5 70 8L54 22Z', b.f) + p('M71 26L71 14L61 22Z', d),
    larga: e(38, 14, 7, 18, b.f, -10) + e(38, 15, 3.4, 13, d, -10) + e(62, 14, 7, 18, b.f, 10) + e(62, 15, 3.4, 13, d, 10),
    caida: e(23, 36, 8, 16, b.f, 14) + e(77, 36, 8, 16, b.f, -14) + e(23, 36, 8, 16, SOM, 14) + e(77, 36, 8, 16, SOM, -14),
    ninguna: '',
  }[b.orejas ?? 'redonda'];
  return (b.detras ?? '') + (b.cola ?? '') + (b.orejas === 'caida' ? '' : or) +
    e(38, 93, 9, 5.5, b.f) + e(62, 93, 9, 5.5, b.f) + e(38, 93, 9, 5.5, SOM) + e(62, 93, 9, 5.5, SOM) +
    e(50, 75, 20, 19, b.f) + e(50, 79, 12.5, 13.5, b.panza ?? LUZ) +
    e(31, 73, 6, 11, b.f, 22) + e(69, 73, 6, 11, b.f, -22) + e(31, 75, 6, 9, SOM, 22) + e(69, 75, 6, 9, SOM, -22) +
    e(50, 39, 29, 24, b.f) + p('M23 46Q50 72 77 46Q72 63 50 63Q28 63 23 46Z', SOM) + e(40, 25, 13, 5, 'rgba(255,255,255,.2)', -12) + (b.marcas ?? '') +
    (b.orejas === 'caida' ? or : '') +
    (b.hocico ? e(50, 49, 13, 9, b.hocico) : '') + ojos(50, 39, 13, 4) +
    p('M45.5 44Q50 42 54.5 44Q53 49 50 49Q47 49 45.5 44Z', b.nariz ?? TINTA) + l('M50 49V51M50 51Q46 55 43 52M50 51Q54 55 57 52', TINTA, 2) +
    chapas(50, 47, 21) + (b.encima ?? '');
}

interface Cuad {
  f: string; cuello?: number; crin?: string; cola?: string; hocico?: string; pezuna?: string;
  marcas?: string; encima?: string; oreja?: 'corta' | 'larga'; cola2?: string;
}
/** Animal de lado mirando a la derecha. `cuello` alarga el cuello hacia arriba. */
export function cuadrupedo(b: Cuad): string {
  const k = b.cuello ?? 0;
  const y = 34 - k;
  const pata = (x: number, s: string, f: string) => g(s, r(x, 62, 8, 29, 4, f) + r(x, 85, 8, 7, 2.5, b.pezuna ?? '#4a3a4f'));
  const osc = p('M0 0', 'none');
  return osc + (b.cola2 ?? l('M20 50Q8 54 11 72', b.cola ?? b.f, 5)) +
    g('pataB', r(30, 62, 8, 28, 4, b.f) + r(30, 62, 8, 28, 4, SOM)) + g('pataA', r(63, 62, 8, 28, 4, b.f) + r(63, 62, 8, 28, 4, SOM)) +
    p(`M58 66L${66 - k * 0.1} ${y}Q${74} ${y - 8} ${82} ${y + 2}L78 62Q74 72 58 66Z`, b.f) +
    r(17, 43, 58, 30, 15, b.f) + p('M18 62Q46 78 75 60Q72 73 60 73H32Q20 73 18 62Z', SOM) +
    (b.crin ? l(`M${64 - k * 0.1} ${y - 4}Q${58} ${y + 14} 55 46`, b.crin, 8) : '') +
    pata(21, 'pataA', b.f) + pata(54, 'pataB', b.f) +
    (b.oreja === 'larga' ? e(66, y - 13, 4, 12, b.f, -14) + e(74, y - 13, 4, 12, b.f, 6) + e(74, y - 12, 2, 8, '#f3b7b0', 6) : p(`M64 ${y - 6}L64 ${y - 18}L73 ${y - 8}Z`, b.f) + p(`M73 ${y - 8}L77 ${y - 18}L80 ${y - 5}Z`, b.f)) +
    e(75, y, 13, 11.5, b.f) + e(86, y + 5, 9.5, 8, b.hocico ?? b.f) + c(90, y + 3, 1.3, TINTA) + l(`M84 ${y + 9}Q88 ${y + 11} 91 ${y + 8}`, TINTA, 1.8) +
    ojo(76, y - 2, 3.4) + e(72, y + 5, 3, 2, 'rgba(255,90,110,.4)') + (b.marcas ?? '') + (b.encima ?? '');
}

interface Persona {
  piel?: string; pelo?: string; ropa: string; pantalon?: string; zapato?: string; vestido?: boolean;
  atras?: string; peinado?: string; sombrero?: string; encima?: string; cara?: string; manga?: string;
}
export const MORENO = '#d59a6c';
export const CLARO = '#edbb92';
export function persona(b: Persona): string {
  const s = b.piel ?? MORENO;
  const mg = b.manga ?? b.ropa;
  return (b.atras ?? '') +
    g('pataA', r(39, 76, 9, 16, 4, b.pantalon ?? '#3a4a8c') + e(42.5, 93, 7.5, 4.5, b.zapato ?? '#4a3040')) +
    g('pataB', r(52, 76, 9, 16, 4, b.pantalon ?? '#3a4a8c') + e(57.5, 93, 7.5, 4.5, b.zapato ?? '#4a3040')) +
    g('brazoA', r(26, 57, 8.5, 22, 4.2, mg, 22) + c(25.5, 78, 4.6, s)) + g('brazoB', r(65.5, 57, 8.5, 22, 4.2, mg, -22) + c(74.5, 78, 4.6, s)) +
    (b.vestido ? p('M40 55H60L70 84Q50 90 30 84Z', b.ropa) + p('M31 80L30 84Q50 90 70 84L69 80Q50 86 31 80Z', SOM) : r(35, 54, 30, 28, 10, b.ropa) + p('M35 70Q50 78 65 70V74Q65 82 57 82H43Q35 82 35 74Z', SOM)) +
    r(45, 50, 10, 8, 3, s) + r(45, 53, 10, 4, 2, SOM) +
    c(28.5, 36, 4.5, s) + c(71.5, 36, 4.5, s) + e(50, 34, 22, 21, s) + (b.peinado ?? p('M27 34Q25 10 50 10Q75 10 73 34Q68 24 58 22Q44 28 34 23Q29 27 27 34Z', b.pelo ?? '#3b2735')) +
    (b.cara ?? ojos(50, 36, 9, 3.5) + chapas(50, 43, 14) + risa(50, 43, 5)) + (b.sombrero ?? '') + (b.encima ?? '');
}
export const estrella5 = (x: number, y: number, R: number, f: string, k = 0.48, giro = -90) => {
  let d = '';
  for (let i = 0; i < 10; i++) {
    const a = ((giro + i * 36) * Math.PI) / 180;
    const q = i % 2 ? R * k : R;
    d += `${i ? 'L' : 'M'}${(x + q * Math.cos(a)).toFixed(1)} ${(y + q * Math.sin(a)).toFixed(1)}`;
  }
  return `<path d="${d}Z" fill="${f}" stroke="${f}" stroke-width="${(R * 0.14).toFixed(1)}" stroke-linejoin="round"/>`;
};
export const llanta = (x: number, y: number, q: number, rin = '#dfe6f2') =>
  g('rueda', c(x, y, q, '#2d2a3e') + c(x, y, q * 0.58, rin) + c(x, y, q * 0.2, '#6b7490') +
    [0, 72, 144, 216, 288].map((a) => m(`rotate(${a} ${x} ${y})`, r(x - q * 0.07, y - q * 0.54, q * 0.14, q * 0.4, 0, '#97a1b8'))).join(''));
