import { ARTE } from '../art/indice';
import { fx } from '../audio/efectos';
import { enSilencio } from '../audio/motor';
import type { TemaId } from '../core/tipos-estado';
import { pintaArte } from '../games/arcade/base';
import { azarFijo, limita, mezcla, suave, type EscenaTema } from './base';
import type { Pintable } from './EscenaCanvas';
import { estrella, Particulas } from './particulas';
import { crearEscena, temaPorId } from './temas';

/** Una toma del tráiler: qué escena, en qué segundo de su final empieza y qué letra se estampa. */
interface Toma { tema: TemaId; vuelta: number; desde: number; ruido: () => void }
const TOMAS: Toma[] = [
  { tema: 'mecha', vuelta: 2, desde: 1.6, ruido: () => fx.laser() },
  { tema: 'sirenas', vuelta: 0, desde: 0.2, ruido: () => fx.fiu() },
  { tema: 'carros', vuelta: 1, desde: 0.6, ruido: () => fx.turbo() },
  { tema: 'unicornios', vuelta: 0, desde: 0.9, ruido: () => fx.campanitas() },
  { tema: 'dinos', vuelta: 1, desde: 0.5, ruido: () => fx.rugido() },
  { tema: 'pasteles', vuelta: 0, desde: 1, ruido: () => fx.pop() },
  { tema: 'deportes', vuelta: 0, desde: 0.85, ruido: () => fx.boing() },
  { tema: 'princesas', vuelta: 0, desde: 1, ruido: () => fx.campanitas() },
  { tema: 'dragones', vuelta: 1, desde: 0.6, ruido: () => fx.aliento() },
  { tema: 'magia', vuelta: 0, desde: 1.7, ruido: () => fx.chispas() },
  { tema: 'espacio', vuelta: 0, desde: 0.9, ruido: () => fx.propulsor() },
];
export const LIBRO = 1.7;
export const POR_TOMA = 0.62;
/** Segundo en que se reúnen todos y aparece el título. */
export const REUNION = LIBRO + TOMAS.length * POR_TOMA;
const TONOS = ['#ff5a6e', '#ffa23a', '#ffd84a', '#4fc06c', '#3a9fe0', '#a06cf0'];

/** Quién aparece en la reunión: [ilustración, x, y, alto] en fracciones de la pantalla. */
type Lugar = [string, number, number, number];
const ANCHA: Lugar[] = [
  ['castillo', 0.1, 0.8, 0.4], ['volcán', 0.92, 0.8, 0.36], ['cohete', 0.045, 0.34, 0.2], ['hada', 0.95, 0.42, 0.17], ['dragón', 0.19, 0.4, 0.2], ['unicornio', 0.83, 0.36, 0.2],
  ['robot dorado', 0.055, 0.92, 0.36], ['dinosaurio', 0.945, 0.92, 0.36], ['sirena', 0.17, 0.92, 0.27], ['caballero', 0.835, 0.92, 0.28], ['princesa', 0.265, 0.95, 0.26], ['futbolista estrella', 0.735, 0.95, 0.26],
  ['excavadora', 0.115, 1.0, 0.2], ['pastel', 0.885, 1.0, 0.19], ['maga', 0.345, 0.985, 0.23], ['astronauta', 0.655, 0.985, 0.23], ['balón de futbol', 0.79, 1, 0.08],
];
const ALTA: Lugar[] = [
  ['castillo', 0.16, 0.84, 0.2], ['volcán', 0.86, 0.84, 0.17], ['cohete', 0.12, 0.6, 0.1], ['hada', 0.9, 0.6, 0.085], ['dragón', 0.34, 0.68, 0.1], ['unicornio', 0.67, 0.66, 0.11],
  ['robot dorado', 0.13, 0.905, 0.17], ['dinosaurio', 0.88, 0.905, 0.17], ['caballero', 0.36, 0.9, 0.125], ['sirena', 0.64, 0.9, 0.125],
  ['excavadora', 0.13, 0.985, 0.1], ['princesa', 0.35, 0.985, 0.12], ['futbolista estrella', 0.6, 0.985, 0.12], ['pastel', 0.89, 0.985, 0.095], ['maga', 0.76, 0.975, 0.115], ['balón de futbol', 0.48, 0.99, 0.04],
];

/**
 * Entrada de la app: un libro se abre, pasan todas las aventuras y todos se reúnen
 * bajo el título. Usa el reloj real, así dura lo mismo en un teléfono lento.
 */
export class Entrada implements Pintable {
  private t = 0;
  private inicio = 0;
  private toma = -1;
  private escenas: (EscenaTema | null)[] = TOMAS.map(() => null);
  private listos = TOMAS.map(() => 0);
  private ps = new Particulas(260);
  private lienzo = document.createElement('canvas');
  private reunidos = false;
  private libro = false;

  constructor(private avatar: string, private corta: boolean, private alReunir: () => void) { this.lienzo.width = this.lienzo.height = 4; }
  saltar() { if (this.t < REUNION) this.inicio = performance.now() - REUNION * 1000; }

  /** Adelanta una escena hasta su mejor momento, por partes, sin sonido y sin mostrarla. */
  private preparar(k: number, w: number, h: number, limite: number) {
    const T = TOMAS[k]; const c = this.lienzo.getContext('2d')!;
    enSilencio(() => {
      const e = (this.escenas[k] ??= crearEscena(T.tema, 5, T.vuelta));
      while (this.listos[k] >= 0 && performance.now() < limite) {
        const n = this.listos[k]++;
        if (n % 3 === 0 && n < 15) e.acierto();
        if (n === 40) e.terminar();
        e.cuadro(c, w, h, 0.05);
        if (n >= 40 && e.fin >= T.desde) this.listos[k] = -1;
      }
    });
  }
  cuadro(c: CanvasRenderingContext2D, w: number, h: number, dt: number) {
    const ya = performance.now();
    if (!this.inicio) this.inicio = ya - (this.corta ? REUNION * 1000 : 0);
    this.t = (ya - this.inicio) / 1000;
    const t = this.t;
    if (t < REUNION) {
      const k = Math.floor((t - LIBRO) / POR_TOMA);
      if (k < 0) this.elLibro(c, w, h, t);
      else this.laToma(c, w, h, k, t - LIBRO - k * POR_TOMA, dt);
      const falta = this.listos.findIndex((x, i) => x >= 0 && i > k);
      if (falta >= 0) this.preparar(falta, w, h, performance.now() + 7);
    } else {
      if (!this.reunidos) { this.reunidos = true; this.escenas = []; if (!this.corta) { fx.boom(); fx.fanfarria(); } this.alReunir(); }
      this.reunion(c, w, h, t - REUNION);
    }
    this.ps.paso(dt);
    this.ps.dibujar(c);
  }

  private noche(c: CanvasRenderingContext2D, w: number, h: number, a: string, b: string, d: string) {
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, a); g.addColorStop(0.6, b); g.addColorStop(1, d);
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.fillStyle = '#fff';
    for (let i = 0; i < 70; i++) { c.globalAlpha = 0.25 + 0.65 * Math.abs(Math.sin(this.t * (0.7 + azarFijo(i)) + i)); c.beginPath(); c.arc(azarFijo(i + 9) * w, azarFijo(i + 70) * h * 0.8, 0.8 + azarFijo(i + 30) * 1.8, 0, 6.3); c.fill(); }
    c.globalAlpha = 1;
  }
  private rayos(c: CanvasRenderingContext2D, x: number, y: number, r: number, fuerza: number) {
    c.save(); c.translate(x, y); c.rotate(this.t * 0.12);
    for (let i = 0; i < 18; i++) { c.rotate(Math.PI / 9); c.globalAlpha = 0.15 * fuerza; c.fillStyle = TONOS[i % 6]; c.beginPath(); c.moveTo(0, 0); c.lineTo(r, -r * 0.09); c.lineTo(r, r * 0.09); c.fill(); }
    c.globalAlpha = 1; c.restore();
    const g = c.createRadialGradient(x, y, 0, x, y, r * 0.5); g.addColorStop(0, `rgba(255,240,170,${0.75 * fuerza})`); g.addColorStop(1, 'rgba(255,220,120,0)');
    c.fillStyle = g; c.fillRect(0, 0, x * 2 + r, y * 2 + r);
  }
  /** Libro mágico; `abre` va de 0 (cerrado) a 1. */
  private pintaLibro(c: CanvasRenderingContext2D, x: number, y: number, s: number, abre: number, giro = 0) {
    c.save(); c.translate(x, y); c.rotate(giro); c.scale(s, s);
    const ala = mezcla(0.06, 1, abre);
    [-1, 1].forEach((d) => {
      c.save(); c.scale(d, 1);
      c.fillStyle = '#7352c9'; c.beginPath(); c.moveTo(0, -30); c.quadraticCurveTo(40 * ala, -46, 66 * ala, -34); c.lineTo(66 * ala, 34); c.quadraticCurveTo(40 * ala, 24, 0, 38); c.fill();
      c.fillStyle = d < 0 ? '#fffbf0' : '#fff1d4'; c.beginPath(); c.moveTo(0, -28); c.quadraticCurveTo(36 * ala, -42, 60 * ala, -32); c.lineTo(60 * ala, 27); c.quadraticCurveTo(36 * ala, 18, 0, 31); c.fill();
      c.strokeStyle = '#d9c6a0'; c.lineWidth = 2.6; c.lineCap = 'round';
      for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(10 * ala, -17 + i * 11); c.quadraticCurveTo(34 * ala, -27 + i * 11, 51 * ala, -21 + i * 11); c.stroke(); }
      c.restore();
    });
    if (abre < 0.5) { c.globalAlpha = 1 - abre * 2; c.fillStyle = '#7352c9'; c.beginPath(); c.roundRect(-34, -44, 68, 86, 8); c.fill(); c.strokeStyle = '#ffd84a'; c.lineWidth = 4; c.beginPath(); c.roundRect(-27, -37, 54, 72, 5); c.stroke(); c.fillStyle = '#ffd84a'; estrella(c, 0, -2, 18, 0); c.globalAlpha = 1; }
    c.restore();
  }
  private letra(c: CanvasRenderingContext2D, s: string, x: number, y: number, tam: number, color: string, giro = 0) {
    c.save(); c.translate(x, y); c.rotate(giro); c.font = `700 ${tam}px Fredoka`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    c.strokeStyle = '#35246f'; c.lineWidth = tam * 0.17; c.strokeText(s, 0, tam * 0.05); c.fillStyle = color; c.fillText(s, 0, 0); c.restore();
  }
  private elLibro(c: CanvasRenderingContext2D, w: number, h: number, t: number) {
    const m = Math.min(w, h); const x = w / 2; const y = h * 0.52;
    this.noche(c, w, h, '#1a1350', '#4a2f9c', '#8a4fc0');
    const cae = suave(t / 0.6); const abre = suave((t - 0.7) / 0.35);
    if (abre > 0) this.rayos(c, x, y, Math.max(w, h), abre);
    if (abre > 0 && !this.libro) { this.libro = true; fx.desbloqueo(); this.ps.emitir(50, x, y, { f: 'estrella', vel: m * 0.9, abre: 3, tam: 9, vida: 1.2 }); }
    [...'aeioumpslt'].forEach((q, i) => {
      const k = limita((t - 0.8 - i * 0.035) / 0.9); if (k <= 0) return;
      const a = i * 0.628 + k * 2.4; const d = k ** 1.4 * Math.max(w, h) * 0.62;
      this.letra(c, q, x + Math.cos(a) * d, y - m * 0.05 + Math.sin(a) * d, m * (0.09 + k * 0.16), TONOS[i % 6], Math.sin(a) * 0.4);
    });
    const zoom = 1 + Math.max(0, t - 1.35) ** 2 * 26;
    this.pintaLibro(c, x, mezcla(-h * 0.3, y, cae) - Math.sin(limita((t - 0.6) / 0.3) * Math.PI) * m * 0.04, (m / 210) * zoom, abre, (1 - cae) * 1.4);
    if (t > 1.5) { c.fillStyle = `rgba(255,250,235,${limita((t - 1.5) / 0.2)})`; c.fillRect(0, 0, w, h); }
  }
  private laToma(c: CanvasRenderingContext2D, w: number, h: number, k: number, s: number, dt: number) {
    if (k !== this.toma) {
      this.toma = k; this.ps = new Particulas(260); TOMAS[k].ruido();
      // Si el teléfono no alcanzó a prepararla, se termina aquí mismo
      if (this.listos[k] >= 0) this.preparar(k, w, h, performance.now() + 60);
    }
    const color = temaPorId(TOMAS[k].tema).color;
    const e = this.escenas[k];
    // Entra detrás de un corte en diagonal
    const corte = suave(s / 0.2);
    if (k > 0 && corte < 1) { this.escena(c, w, h, k - 1, dt); } else if (k === 0 && corte < 1) { c.fillStyle = '#fffaeb'; c.fillRect(0, 0, w, h); }
    if (k > 1) this.escenas[k - 2] = null;
    const lado = k % 2 ? 1 : -1; const inc = h * 0.28; const borde = mezcla(-inc, w + inc, corte);
    c.save();
    if (lado < 0) { c.translate(w, 0); c.scale(-1, 1); }
    if (corte < 1) { c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-9, 0); c.lineTo(borde + inc / 2 + 12, 0); c.lineTo(borde - inc / 2 + 12, h); c.lineTo(-9, h); c.fill(); c.beginPath(); c.moveTo(-9, 0); c.lineTo(borde + inc / 2, 0); c.lineTo(borde - inc / 2, h); c.lineTo(-9, h); c.clip(); }
    if (lado < 0) { c.scale(-1, 1); c.translate(-w, 0); }
    if (e) this.escena(c, w, h, k, dt); else { c.fillStyle = color; c.fillRect(0, 0, w, h); }
    c.restore();
    // Letra gigante del tema: cae como sello
    const L = temaPorId(TOMAS[k].tema).nombre.replace('Escuela de ', '')[0]; const m = Math.min(w, h);
    const sello = limita((s - 0.08) / 0.17); const x = lado > 0 ? w - m * 0.2 : m * 0.2; const y = h - m * 0.2;
    if (sello > 0) { c.globalAlpha = Math.min(1, sello * 2); this.letra(c, L, x, y, m * 0.34 * mezcla(2.4, 1, suave(sello)), '#ffd84a', lado * 0.12); c.globalAlpha = 1; }
  }
  private escena(c: CanvasRenderingContext2D, w: number, h: number, k: number, dt: number) {
    const e = this.escenas[k]; if (!e) return;
    const z = 1.04 + 0.05 * Math.max(0, (this.t - LIBRO - k * POR_TOMA) / POR_TOMA);
    // En vertical se acerca más, para que los personajes llenen la pantalla
    const zz = h > w ? z * 1.18 : z; const y = h > w ? h * 0.92 : h / 2;
    c.save(); c.translate(w / 2, y); c.scale(zz, zz); c.translate(-w / 2, -y); e.cuadro(c, w, h, dt); c.restore();
  }
  private reunion(c: CanvasRenderingContext2D, w: number, h: number, s: number) {
    const v = h > w; const ls = v ? ALTA : ANCHA;
    this.noche(c, w, h, '#241a6a', '#6a3fb8', '#f08aa8');
    const ox = w / 2; const oy = h * (v ? 0.62 : 0.72);
    this.rayos(c, ox, oy, Math.max(w, h) * 1.1, 0.9);
    // Arcoíris que sale del libro
    c.lineWidth = Math.min(w, h) * 0.022;
    TONOS.forEach((q, i) => { const r = (v ? w * 0.66 : w * 0.43) - i * c.lineWidth; c.strokeStyle = q; c.globalAlpha = 0.75; c.beginPath(); c.ellipse(ox, h * 0.86, r, r * (v ? 1 : 0.85), 0, Math.PI, Math.PI + Math.PI * suave((s - 0.1) / 1.1)); c.stroke(); });
    c.globalAlpha = 1;
    const cerro = (y: number, col: string, f: number) => { c.fillStyle = col; c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w + 12; x += 12) c.lineTo(x, h * y + Math.sin((x / w) * 6 + f) * h * 0.012); c.lineTo(w, h); c.fill(); };
    cerro(v ? 0.83 : 0.77, '#3f8f7a', 1); cerro(v ? 0.88 : 0.86, '#57b56a', 3); 
    ls.forEach(([id, x, y, a], i) => {
      const k = limita((s - 0.05 - i * 0.055) / 0.62); if (k <= 0 || !ARTE[id]) return;
      const vuela = y < 0.7 ? Math.sin(s * 1.6 + i) * h * 0.012 : 0;
      const brinca = y >= 0.7 && k >= 1 && !/castillo|volcán|excavadora|pastel/.test(id) ? Math.max(0, Math.sin(s * 3.4 + i * 1.9)) ** 3 * h * 0.022 : 0;
      const e = suave(k); const alto = a * h;
      const px = mezcla(ox, x * w, e); const py = mezcla(oy, y * h - alto * 0.42, e) - Math.sin(k * Math.PI) * h * 0.16 + vuela - brinca;
      if (y >= 0.7 && k > 0.9) { c.fillStyle = 'rgba(25,15,55,.2)'; c.beginPath(); c.ellipse(x * w, y * h + alto * 0.05, alto * 0.32, alto * 0.05, 0, 0, 6.3); c.fill(); }
      if (id === 'cohete' && k >= 1) this.ps.emitir(1, px - alto * 0.2, py + alto * 0.45, { f: 'chispa', vel: 40, c: ['#ffc83a', '#ff7a2a'], tam: 5, vida: 0.5 });
      pintaArte(c, id, px, py, alto * mezcla(0.2, 1, e), { giro: (1 - k) * (i % 2 ? 5 : -5) + (y < 0.7 ? Math.sin(s * 1.3 + i) * 0.08 : 0), voltear: x > 0.5 && !/hada|pastel|castillo|volcán|robot/.test(id) });
    });
    // El personaje del niño sale al último, al centro
    const kk = limita((s - 1.05) / 0.6); const A = h * (v ? 0.135 : 0.27);
    if (kk > 0) pintaArte(c, this.avatar, ox, mezcla(oy, h * (v ? 0.965 : 0.97) - A * 0.42, suave(kk)) - Math.sin(kk * Math.PI) * h * 0.2 - Math.abs(Math.sin(s * 3)) * h * 0.012, A * mezcla(0.2, 1, suave(kk)), { giro: (1 - kk) * 6 });
    if (Math.random() < 0.1) this.ps.emitir(1, Math.random() * w, h * 0.1 + Math.random() * h * 0.4, { f: 'estrella', vel: 12, g: 14, tam: 7, vida: 1.4 });
    if (s < 1.6 && Math.random() < 0.5) this.ps.emitir(3, Math.random() * w, -8, { f: 'confeti', vel: 90, ang: 1.57, abre: 1, g: 200, vida: 3, tam: 6 });
  }
}
