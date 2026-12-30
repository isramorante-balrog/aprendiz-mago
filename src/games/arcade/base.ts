import { fx } from '../../audio/efectos';
import { ARTE } from '../../art/indice';
import { tacto } from '../../core/haptica';
import type { Carga, RetoArcade } from '../../core/retos';
import { EscenaTema } from '../../scenes/base';
import { sprite } from '../../scenes/maqueta';
import { estrella } from '../../scenes/particulas';

/** Lo que el juego le cuenta a la lección. */
export interface Avisos {
  bien(q: Carga, hechos: number): void;
  mal(q: Carga): void;
  fin(): void;
}
export interface Ajustes { avatar: string; caso: (s: string) => string; semilla: number }
/** Gesto que resuelve el momento actual: lo usan la manita que enseña y el robot de pruebas. */
export interface Gesto { tipo: 'toque' | 'arrastre'; pts: [number, number][]; /** Repite el toque. */ veces?: number }
export type Punto = [number, number];

export const COL = ['#ff7a9a', '#ffb02e', '#58c98a', '#47b5e6', '#a98cf0', '#ff8a5c', '#36c5b0', '#f2cf3a'];
export const dist = (a: number, b: number, x: number, y: number) => Math.hypot(a - x, b - y);

export function pintaArte(c: CanvasRenderingContext2D, id: string, x: number, y: number, alto: number, o: { giro?: number; voltear?: boolean; sx?: number; sy?: number } = {}) {
  const svg = ARTE[id];
  if (!svg) return;
  const mt = c.getTransform();
  const s = sprite(`arte/${id}`, svg, 100, 100, (Math.hypot(mt.a, mt.b) * alto) / 100);
  if (!s) return;
  const k = alto / 100;
  c.save();
  c.translate(x, y);
  if (o.giro) c.rotate(o.giro);
  c.scale(k * (o.voltear ? -1 : 1) * (o.sx ?? 1), k * (o.sy ?? 1));
  c.drawImage(s, -110, -110, 220, 220);
  c.restore();
}

/**
 * Base de los minijuegos de acción. Comparte unidades y ayudas de dibujo con las
 * escenas: siempre hay al menos 300 de alto y 340 de ancho visibles.
 *
 * Nunca se pierde: lo que se escapa regresa y lo equivocado solo rebota.
 */
export abstract class Juego extends EscenaTema {
  ayuda = false;
  tocado = false;
  acabado = false;
  /** Alto reservado para la barra superior, en unidades. */
  techo = 66;
  private cierre = -1;
  private racha = 0;
  constructor(readonly reto: RetoArcade, protected avisos: Avisos, protected aj: Ajustes) { super(reto.cuantos); }
  protected alAcertar() { /* cada juego usa `acerto` */ }
  protected alTerminar() { /* sin uso */ }
  abajo(_x: number, _y: number) { /* opcional */ }
  mueve(_x: number, _y: number) { /* opcional */ }
  arriba(_x: number, _y: number) { /* opcional */ }
  abstract gesto(): Gesto | null;
  protected abstract escena(c: CanvasRenderingContext2D, dt: number): void;
  /** Segundos que dura la celebración propia del juego. */
  protected remate = 1.1;

  get meta(): Carga { return this.reto.orden ? this.reto.buenas[Math.min(this.hechos, this.reto.buenas.length - 1)] : this.reto.buenas[0]; }
  esBuena(q: Carga) {
    const igual = (a: Carga) => (a.t ? a.t === q.t : a.arte === q.arte);
    return this.reto.orden ? igual(this.meta) : this.reto.buenas.some(igual);
  }
  /** Siguiente cosa que aparece: siempre hay una buena al alcance. */
  protected saca(faltaBuena: boolean): Carga {
    const { buenas, malas, orden } = this.reto;
    const toca = faltaBuena || this.racha >= 2 || Math.random() < 0.4;
    this.racha = toca ? 0 : this.racha + 1;
    if (toca || !malas.length) return orden ? this.meta : buenas[Math.floor(Math.random() * buenas.length)];
    const otras = orden ? [...malas, ...buenas.filter((b) => b.t !== this.meta.t)] : malas;
    return otras[Math.floor(Math.random() * otras.length)];
  }
  protected acerto(q: Carga, x: number, y: number) {
    if (this.acabado) return;
    this.hechos++;
    tacto.medio();
    fx.acierto(this.hechos);
    this.ps.emitir(16, x, y, { f: 'estrella', vel: 230, tam: 7 });
    this.avisos.bien(q, this.hechos);
    if (this.hechos >= this.reto.cuantos) { this.acabado = true; this.cierre = this.remate; this.alGanar(); }
  }
  protected alGanar() { this.fiesta(60); }
  private ultimoMal = -9;
  protected erro(q: Carga) {
    if (this.acabado || this.t - this.ultimoMal < 0.9) return;
    this.ultimoMal = this.t;
    this.avisos.mal(q);
  }
  protected pinta(c: CanvasRenderingContext2D, dt: number) {
    this.techo = 74 / this.escala;
    this.escena(c, dt);
    if (this.cierre > 0 && (this.cierre -= dt) <= 0) this.avisos.fin();
    if (!this.tocado && this.t > 1.1 && !this.acabado) this.manita(c);
  }
  aUnidades(px: number) { return px / this.escala; }

  // ── Dibujo compartido ──
  /** Letra, sílaba o dibujo centrado; `r` es el radio disponible. */
  protected carga(c: CanvasRenderingContext2D, q: Carga, x: number, y: number, r: number, color = '#2b2350', borde?: string, ancho = r * 1.75) {
    if (q.arte) return pintaArte(c, q.arte, x, y, r * 1.8);
    const t = this.aj.caso(q.t!);
    const px = Math.min(r * 1.45, ancho / (t.length * 0.64));
    c.font = `700 ${px}px Andika, sans-serif`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    if (borde) { c.lineJoin = 'round'; c.lineWidth = px * 0.22; c.strokeStyle = borde; c.strokeText(t, x, y + px * 0.05); }
    c.fillStyle = color;
    c.fillText(t, x, y + px * 0.05);
  }
  /** Halo que late cuando ya hacen falta pistas. */
  protected halo(c: CanvasRenderingContext2D, x: number, y: number, r: number) {
    const k = 0.5 + 0.5 * Math.sin(this.t * 6);
    c.strokeStyle = `rgba(255,224,90,${0.5 + k * 0.5})`;
    c.lineWidth = 4 + k * 3;
    c.beginPath(); c.arc(x, y, r + 3 + k * 4, 0, 6.3); c.stroke();
  }
  protected avatar(c: CanvasRenderingContext2D, x: number, base: number, alto: number, o: { giro?: number; voltear?: boolean; sx?: number; sy?: number } = {}) { pintaArte(c, this.aj.avatar, x, base - alto / 2, alto, o); }
  protected brillo(c: CanvasRenderingContext2D, x: number, y: number, r: number) { c.fillStyle = 'rgba(255,255,255,.45)'; c.beginPath(); c.ellipse(x - r * 0.35, y - r * 0.42, r * 0.28, r * 0.16, -0.6, 0, 6.3); c.fill(); }
  protected resplandor(c: CanvasRenderingContext2D, x: number, y: number, r: number, rgb: string, a = 0.7) {
    const g = c.createRadialGradient(x, y, 2, x, y, r);
    g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`);
    c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
  }
  protected estrella(c: CanvasRenderingContext2D, x: number, y: number, r: number, color: string, giro = 0) { c.fillStyle = color; estrella(c, x, y, r, giro); }
  /** Manita que enseña el gesto hasta que el niño toca por primera vez. */
  private manita(c: CanvasRenderingContext2D) {
    const g = this.gesto();
    if (!g?.pts.length) return;
    const ciclo = g.tipo === 'toque' ? 1.1 : 1.7;
    const k = ((this.t - 1.1) % ciclo) / ciclo;
    let [x, y] = g.pts[0];
    if (g.tipo === 'arrastre') {
      const u = Math.min(1, k * 1.35) * (g.pts.length - 1);
      const i = Math.min(g.pts.length - 2, Math.floor(u));
      if (i >= 0) { x = g.pts[i][0] + (g.pts[i + 1][0] - g.pts[i][0]) * (u - i); y = g.pts[i][1] + (g.pts[i + 1][1] - g.pts[i][1]) * (u - i); }
    }
    const pisa = g.tipo === 'toque' ? Math.max(0, Math.sin(k * Math.PI * 2)) : 1;
    if (pisa > 0.5) { c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 3; c.beginPath(); c.arc(x, y, 10 + pisa * 9, 0, 6.3); c.stroke(); }
    c.save(); c.translate(x + 4, y + 6 + (1 - pisa) * 12); c.rotate(-0.35);
    c.fillStyle = '#fff'; c.strokeStyle = '#2b2350'; c.lineWidth = 2.5; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(-5, 4); c.quadraticCurveTo(-5, -4, 0, -4); c.quadraticCurveTo(5, -4, 5, 4); c.lineTo(5, 18); c.quadraticCurveTo(12, 15, 13, 21); c.quadraticCurveTo(20, 19, 21, 25); c.quadraticCurveTo(27, 25, 26, 32); c.quadraticCurveTo(26, 46, 14, 50); c.lineTo(2, 50); c.quadraticCurveTo(-8, 44, -13, 32); c.quadraticCurveTo(-13, 25, -5, 28); c.closePath(); c.fill(); c.stroke();
    c.restore();
  }
}
