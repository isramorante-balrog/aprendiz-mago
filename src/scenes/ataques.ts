import { fx } from '../audio/efectos';
import { azarFijo, limita, mezcla, suave } from './base';
import { estrella, type Particulas } from './particulas';

type Cx = CanvasRenderingContext2D;
/** Lo que un ataque sabe del combate. `k` va de 0 (carga) a 1 (impacto). */
export interface Tiro { k: number; t: number; px: number; py: number; kx: number; ky: number; alto: number; W: number; piso: number; ps: Particulas; color: string }
/** Movimiento del robot mientras ataca. */
export interface Paso { dx?: number; dy?: number; giro?: number }
interface Ataque { nombre: string; suena: () => void; pinta: (c: Cx, a: Tiro) => Paso | void }

const bola = (c: Cx, x: number, y: number, r: number, f: string) => { c.fillStyle = f; c.beginPath(); c.arc(x, y, Math.max(0, r), 0, 6.3); c.fill(); };
const linea = (c: Cx, pts: [number, number][], col: string, w: number) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); pts.forEach(([x, y]) => c.lineTo(x, y)); c.stroke(); };
const halo = (c: Cx, x: number, y: number, r: number, col: string) => { const g = c.createRadialGradient(x, y, 1, x, y, Math.max(2, r)); g.addColorStop(0, col); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };
/** Avance entre dos momentos del ataque. */
const de = (k: number, a: number, b: number) => limita((k - a) / (b - a));
const carga = (c: Cx, a: Tiro, col = a.color) => { const k = de(a.k, 0, 0.32); if (k <= 0 || a.k > 0.34) return; for (let i = 0; i < 9; i++) { const g = i * 0.7 + a.t * 3; const d = (1 - ((a.t * 1.6 + i * 0.11) % 1)) * 70; bola(c, a.px + Math.cos(g) * d, a.py + Math.sin(g) * d, 3.5, col); } halo(c, a.px, a.py, 46 * k, col); bola(c, a.px, a.py, 16 * k + Math.sin(a.t * 50) * 2, '#fff'); };
const chispas = (a: Tiro, x: number, y: number, col: string[], n = 2) => a.ps.emitir(n, x, y, { c: col, vel: 260, tam: 6, vida: 0.5 });
const ida = (a: Tiro, q: number): [number, number] => [mezcla(a.px, a.kx, q), mezcla(a.py, a.ky, q)];

export const ATAQUES: Ataque[] = [
  { nombre: 'Rayo láser', suena: () => fx.superlaser(), pinta: (c, a) => {
    carga(c, a);
    const q = de(a.k, 0.34, 0.45);
    if (q <= 0) return;
    const f = ida(a, q);
    const g = 13 + Math.sin(a.t * 60) * 4;
    linea(c, [[a.px, a.py], f], a.color + '66', g * 2.6); linea(c, [[a.px, a.py], f], a.color, g * 1.5); linea(c, [[a.px, a.py], f], '#fff', g * 0.7);
    if (q >= 1) chispas(a, ...f, [a.color, '#fff', '#ffc72e'], 3);
    return { giro: -0.05 };
  } },
  { nombre: 'Puño cohete', suena: () => fx.propulsor(), pinta: (c, a) => {
    const q = de(a.k, 0.3, 1) ** 2;
    [0, 1].forEach((i) => { const z = limita(q * 1.25 - i * 0.25); if (a.k < 0.3 || z >= 1) return; const x = mezcla(a.px, a.kx, z); const y = a.py + (i ? 28 : -12) + Math.sin(z * 9 + i) * 5; a.ps.emitir(1, x - 26, y, { c: ['#ffc72e', '#ff7a2b', '#fff'], ang: Math.PI, abre: 0.6, vel: 200, tam: 7, vida: 0.4, g: 0 }); c.save(); c.translate(x, y); c.fillStyle = a.color; c.beginPath(); c.roundRect(-24, -17, 34, 34, 8); c.fill(); c.fillStyle = '#fff'; [-13, -5, 3, 11].forEach((d) => { c.beginPath(); c.roundRect(4, d - 3, 17, 7, 3.5); c.fill(); }); c.fillStyle = '#ffc72e'; c.fillRect(-26, -13, 6, 26); c.restore(); });
    return { giro: a.k < 0.3 ? 0.12 * suave(a.k / 0.3) : -0.1 };
  } },
  { nombre: 'Corte relámpago', suena: () => fx.laser(), pinta: (c, a) => {
    const q = suave(de(a.k, 0.25, 0.62));
    const s = de(a.k, 0.62, 1);
    if (s > 0) for (let i = 0; i < 3; i++) { const z = limita(s * 3 - i); if (z <= 0) continue; c.save(); c.translate(a.kx, a.ky); c.rotate([-0.8, 0.7, 0][i]); c.strokeStyle = i === 2 ? '#fff' : a.color; c.lineWidth = 15 * (1 - z * 0.6); c.lineCap = 'round'; c.beginPath(); c.moveTo(-a.alto * 0.42, 0); c.lineTo(-a.alto * 0.42 + a.alto * 0.84 * z, 0); c.stroke(); c.restore(); }
    for (let i = 1; i < 5; i++) if (q > 0 && q < 1) linea(c, [[a.px - i * 26, a.py - 30 + i * 17], [a.px - i * 26 - 60, a.py - 30 + i * 17]], 'rgba(255,255,255,.5)', 4);
    return { dx: (a.kx - a.px - a.alto * 0.5) * q * (1 - suave(de(a.k, 0.93, 1)) * 0.3), giro: s > 0 ? Math.sin(s * 18) * 0.22 : 0.08 * q };
  } },
  { nombre: 'Lluvia de misiles', suena: () => fx.propulsor(), pinta: (c, a) => {
    for (let i = 0; i < 9; i++) {
      const z = de(a.k, 0.15 + i * 0.05, 0.55 + i * 0.055);
      if (z <= 0 || z >= 1) continue;
      const x = mezcla(a.px - 20, a.kx + (azarFijo(i) - 0.5) * 60, z);
      const y = mezcla(a.py - 20, a.ky + (azarFijo(i + 5) - 0.5) * 60, z) - Math.sin(z * Math.PI) * (60 + azarFijo(i + 9) * 70);
      const g = Math.atan2(Math.cos(z * Math.PI) * -110 + (a.ky - a.py) * 0.3, (a.kx - a.px) * 0.45);
      c.save(); c.translate(x, y); c.rotate(g); c.fillStyle = '#f4f7fc'; c.beginPath(); c.roundRect(-13, -5, 22, 10, 4); c.fill(); c.fillStyle = a.color; c.beginPath(); c.moveTo(8, -5); c.lineTo(19, 0); c.lineTo(8, 5); c.fill(); c.fillStyle = '#ff7a2b'; bola(c, -16, 0, 5 + Math.sin(a.t * 50) * 2, '#ffc72e'); c.restore();
      a.ps.emitir(1, x - 12, y, { f: 'humo', c: '#fff', vel: 20, tam: 4, vida: 0.5 });
      if (z > 0.96) { fx.pop(); chispas(a, x, y, ['#ffc72e', '#ff7a2b', '#fff'], 8); }
    }
  } },
  { nombre: 'Súper esfera', suena: () => fx.energia(), pinta: (c, a) => {
    const z = de(a.k, 0.62, 1) ** 1.6;
    const r = a.alto * 0.24 * suave(de(a.k, 0, 0.6));
    const x = mezcla(a.px + 14, a.kx, z);
    const y = mezcla(a.py - a.alto * 0.34, a.ky, z);
    halo(c, x, y, r * 2.2, a.color); bola(c, x, y, r, a.color); bola(c, x, y, r * 0.72, '#fff');
    for (let i = 0; i < 5; i++) { c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.ellipse(x, y, r * 1.2, r * 0.35, a.t * 4 + i * 1.25, 0, 4); c.stroke(); }
    return { giro: z > 0 ? 0.1 : -0.08 };
  } },
  { nombre: 'Tornado', suena: () => fx.turbo(), pinta: (c, a) => {
    const z = suave(de(a.k, 0.2, 0.75));
    if (a.k < 0.12) return { giro: a.t * 0 };
    const x = mezcla(a.px + 20, a.kx, z);
    for (let i = 0; i < 11; i++) { const u = i / 10; const w = 14 + u * 62; c.strokeStyle = i % 2 ? a.color + 'cc' : 'rgba(255,255,255,.75)'; c.lineWidth = 8; c.beginPath(); c.ellipse(x + Math.sin(a.t * 9 + i * 0.6) * 9, a.piso - u * a.alto * 0.95, w, 8 + u * 5, 0, a.t * 14 + i, a.t * 14 + i + 4.4); c.stroke(); }
    if (Math.random() < 0.5) a.ps.emitir(1, x, a.piso, { f: 'tierra', c: ['#8a7a94', '#c9b8d8'], vel: 260, tam: 5 });
    return { giro: Math.sin(a.t * 26) * 0.06 };
  } },
  { nombre: 'Congelación', suena: () => fx.campanitas(), pinta: (c, a) => {
    const z = de(a.k, 0.18, 0.5);
    for (let i = 0; i < 26 * z; i++) { const q = (a.t * 1.5 + azarFijo(i)) % 1; const [x, y] = ida(a, q); const d = (azarFijo(i + 40) - 0.5) * 80 * q; c.save(); c.translate(x, y + d); c.rotate(a.t * 3 + i); c.strokeStyle = i % 2 ? '#fff' : '#a8ecff'; c.lineWidth = 2.6; for (let j = 0; j < 3; j++) { c.rotate(Math.PI / 3); c.beginPath(); c.moveTo(-8, 0); c.lineTo(8, 0); c.stroke(); } c.restore(); }
    const h = suave(de(a.k, 0.5, 0.92));
    if (h > 0) { const w = a.alto * 0.4; c.globalAlpha = 0.72; c.fillStyle = '#bff2ff'; c.beginPath(); c.moveTo(a.kx - w, a.piso + 12); c.lineTo(a.kx - w * 0.9, a.piso - a.alto * 0.8 * h); c.lineTo(a.kx - w * 0.2, a.piso - a.alto * 0.98 * h); c.lineTo(a.kx + w * 0.8, a.piso - a.alto * 0.86 * h); c.lineTo(a.kx + w, a.piso + 12); c.fill(); c.globalAlpha = 1; linea(c, [[a.kx - w * 0.5, a.piso - a.alto * 0.7 * h], [a.kx - w * 0.2, a.piso - a.alto * 0.4 * h]], '#fff', 6); }
  } },
  { nombre: 'Rayo del cielo', suena: () => fx.boom(), pinta: (c, a) => {
    const n = de(a.k, 0.05, 0.4);
    for (let i = 0; i < 6; i++) bola(c, a.kx - 80 + i * 32, 34 + Math.sin(i * 2) * 8, 28 * n, i % 2 ? '#5a5a86' : '#76769e');
    if (a.k > 0.42 && Math.floor(a.t * 16) % 3) { let x = a.kx + Math.sin(Math.floor(a.t * 16)) * 30; const pts: [number, number][] = [[x, 46]]; for (let y = 66; y < a.piso - 10; y += 24) { x += (azarFijo(y + Math.floor(a.t * 16)) - 0.5) * 44; pts.push([x, y]); } linea(c, pts, '#fff3a0', 14); linea(c, pts, '#fff', 6); chispas(a, x, a.piso - 20, ['#fff3a0', '#fff'], 2); }
    return { giro: -0.06 };
  } },
  { nombre: 'Patada voladora', suena: () => fx.aletazo(), pinta: (c, a) => {
    const q = de(a.k, 0.3, 1);
    if (q > 0) for (let i = 0; i < 6; i++) linea(c, [[a.px + (a.kx - a.px) * q * 0.6 - 60 - i * 14, a.py - 60 + i * 20], [a.px + (a.kx - a.px) * q * 0.6 - 120 - i * 14, a.py - 60 + i * 20 - 14]], i % 2 ? a.color : '#fff', 5);
    return { dx: (a.kx - a.px - a.alto * 0.36) * q ** 1.3, dy: -Math.sin(q * Math.PI * 0.86) * a.alto * 0.42 + (a.k < 0.3 ? a.k * 20 : 0), giro: q > 0 ? -0.95 * Math.sin(limita(q * 1.15) * Math.PI * 0.62) : 0.1 };
  } },
  { nombre: 'Meteorito', suena: () => fx.fiu(), pinta: (c, a) => {
    const q = de(a.k, 0.3, 1) ** 1.5;
    if (a.k < 0.3) { c.strokeStyle = a.color; c.lineWidth = 5; c.beginPath(); c.ellipse(a.kx, a.piso + 8, 60 * (1 - a.k), 10, 0, 0, 6.3); c.stroke(); return { giro: -0.1 }; }
    const x = mezcla(a.kx - a.W * 0.5, a.kx, q); const y = mezcla(-60, a.ky, q); const r = a.alto * 0.2;
    c.fillStyle = '#ff7a2b'; c.beginPath(); c.moveTo(x - r * 0.7, y + r * 0.7); c.lineTo(x - r * 3.6, y - r * 4); c.lineTo(x + r * 0.7, y - r * 0.7); c.fill(); c.fillStyle = '#ffd84a'; c.beginPath(); c.moveTo(x - r * 0.5, y + r * 0.5); c.lineTo(x - r * 2.2, y - r * 2.5); c.lineTo(x + r * 0.5, y - r * 0.5); c.fill();
    bola(c, x, y, r, '#8a6a5a'); bola(c, x - r * 0.3, y - r * 0.2, r * 0.25, '#6a4a40'); bola(c, x + r * 0.35, y + r * 0.3, r * 0.2, '#6a4a40');
  } },
  { nombre: 'Dragón de fuego', suena: () => fx.aliento(), pinta: (c, a) => {
    const q = de(a.k, 0.15, 1);
    for (let i = 15; i >= 0; i--) { const z = q * 1.25 - i * 0.028; if (z <= 0) continue; const u = Math.min(1, z); const x = mezcla(a.px, a.kx, u); const y = mezcla(a.py, a.ky, u) + Math.sin(u * 13 + 1) * 34 * (1 - u * 0.6); const r = i ? 19 - i * 0.85 : 24; bola(c, x, y, r + 4, i % 2 ? '#ff5a2b' : '#ff8a2b'); bola(c, x, y, r * 0.62, '#ffd84a'); if (!i) { bola(c, x + 6, y - 6, 5, '#2b2350'); c.fillStyle = '#ffe28a'; c.beginPath(); c.moveTo(x - 10, y - 18); c.lineTo(x - 24, y - 38); c.lineTo(x + 2, y - 23); c.fill(); chispas(a, x, y, ['#ff7a2b', '#ffc72e'], 1); } }
  } },
  { nombre: 'Ondas sónicas', suena: () => fx.rugido(), pinta: (c, a) => {
    for (let i = 0; i < 7; i++) { const q = (a.t * 0.9 + i / 7) % 1; if (a.k < 0.12) continue; const [x, y] = ida(a, q); c.strokeStyle = ['#ff7a9a', '#ffc72e', '#58e08a', '#7ff0ff', '#c08aff'][i % 5]; c.globalAlpha = 1 - q * 0.4; c.lineWidth = 9; c.beginPath(); c.arc(x - 26 - q * 20, y, 26 + q * 62, -0.8, 0.8); c.stroke(); c.globalAlpha = 1; }
    return { giro: Math.sin(a.t * 30) * 0.025 };
  } },
  { nombre: 'Estrella bumerán', suena: () => fx.fiu(), pinta: (c, a) => {
    [0, 1, 2].forEach((i) => { const q = de(a.k, 0.2 + i * 0.14, 0.72 + i * 0.14); if (q <= 0 || q >= 1) return; const x = mezcla(a.px, a.kx, q); const y = mezcla(a.py, a.ky, q) - Math.sin(q * Math.PI) * [90, -34, 40][i]; halo(c, x, y, 50, a.color); c.fillStyle = a.color; estrella(c, x, y, 32, a.t * 14); c.fillStyle = '#fff'; estrella(c, x, y, 17, a.t * 14); a.ps.emitir(1, x, y, { f: 'estrella', c: ['#fff', a.color], vel: 50, tam: 6, vida: 0.5, g: 0 }); });
    return { giro: Math.sin(a.k * 18) * 0.12 };
  } },
  { nombre: 'Agujero negro', suena: () => fx.energia(), pinta: (c, a) => {
    carga(c, a, '#c08aff');
    const q = suave(de(a.k, 0.3, 0.6)); const r = a.alto * 0.34 * q;
    if (q <= 0) return;
    const y = a.ky - a.alto * 0.1;
    for (let i = 0; i < 6; i++) { c.strokeStyle = ['#c08aff', '#7ff0ff', '#ff9ad5'][i % 3]; c.lineWidth = 7; c.beginPath(); c.ellipse(a.kx, y, r * (1.5 - i * 0.12), r * (0.62 - i * 0.05), -0.3, a.t * 7 + i, a.t * 7 + i + 2.4); c.stroke(); }
    c.globalAlpha = 0.82; bola(c, a.kx, y, r * 0.55, '#1a1238'); c.globalAlpha = 1;
    for (let i = 0; i < 12; i++) { const z = 1 - ((a.t * 1.3 + i / 12) % 1); const g = i * 1.9 + z * 5; bola(c, a.kx + Math.cos(g) * z * r * 3, y + Math.sin(g) * z * r * 1.8, 3.5, '#fff'); }
  } },
  { nombre: 'Burbuja atrapamonstruos', suena: () => fx.gota(), pinta: (c, a) => {
    const q = de(a.k, 0.2, 0.55); const z = suave(de(a.k, 0.55, 0.75));
    const [x, y] = ida(a, suave(q)); if (a.k < 0.2) return;
    const r = mezcla(14 + q * 16, a.alto * 0.56, z); const yy = y - z * a.alto * 0.1;
    c.globalAlpha = 0.34; bola(c, x, yy, r, '#8af0ff'); c.globalAlpha = 1; c.strokeStyle = '#fff'; c.lineWidth = 5; c.beginPath(); c.arc(x, yy, r, 0, 6.3); c.stroke(); c.lineWidth = 8; c.beginPath(); c.arc(x, yy, r * 0.8, 3.5, 4.3); c.stroke();
    if (Math.random() < 0.4) a.ps.emitir(1, x, yy, { f: 'burbuja', c: ['#8af0ff', '#ffb0e0'], vel: 160, tam: 6, g: -60 });
  } },
  { nombre: 'Martillazo sísmico', suena: () => fx.pisada(), pinta: (c, a) => {
    const salto = de(a.k, 0.1, 0.55); const q = de(a.k, 0.55, 1);
    if (q > 0) { for (let i = 0; i < 9; i++) { const u = i / 9; if (u > q * 1.1) break; const x = mezcla(a.px + 40, a.kx + 20, u); const h = (26 + azarFijo(i) * 46) * Math.sin(limita(q * 1.3 - u) * Math.PI); c.fillStyle = i % 2 ? '#7a6a8a' : '#93839f'; c.beginPath(); c.moveTo(x - 17, a.piso + 14); c.lineTo(x - 4, a.piso + 14 - h * 1.5); c.lineTo(x + 17, a.piso + 14); c.fill(); } if (q < 0.1) chispas(a, a.px + 30, a.piso, ['#c9b8d8', '#ffc72e'], 6); }
    return { dy: -Math.sin(salto * Math.PI) * a.alto * 0.5, giro: salto < 1 ? -0.25 * Math.sin(salto * Math.PI) : 0.12 * (1 - q) };
  } },
];
