import { fx } from '../../audio/efectos';
import { ARTE } from '../../art/indice';
import { tacto } from '../../core/haptica';
import { sonido, type Carga, type RetoArcade } from '../../core/retos';
import { EscenaTema } from '../../scenes/base';
import { sprite } from '../../scenes/sprite';
import { estrella } from '../../scenes/particulas';
import { pintaVivo } from '../../ui/vivos';
import { CUADROS, POSES, esFigura, fotoDe, hojaDe, imagen, modeloDe, pintaCuadro, pintaFoto, type Pose } from '../../ui/figuras';

/** Lo que el juego le cuenta a la lección. */
export interface Avisos {
  bien(q: Carga, hechos: number): void;
  mal(q: Carga): void;
  fin(): void;
  /** El niño levantó o señaló un dibujo: se enseña cómo se escribe. */
  elige?(q: Carga): void;
}
export type Fondo = 'bosque' | 'cancha' | 'cielo' | 'cocina' | 'desierto' | 'duela' | 'luna' | 'mar' | 'nieve' | 'playa' | 'reino' | 'salon' | 'torre' | 'volcan';
export const TINTA = '#2b2350';
export interface Ajustes { avatar: string; caso: (s: string) => string; semilla: number }
/** Gesto que resuelve el momento actual: lo usan la manita que enseña y el robot de pruebas. */
export interface Gesto { tipo: 'toque' | 'arrastre'; pts: [number, number][]; /** Repite el toque. */ veces?: number }
export type Punto = [number, number];

export const COL = ['#ff7a9a', '#ffb02e', '#58c98a', '#47b5e6', '#a98cf0', '#ff8a5c', '#36c5b0', '#f2cf3a'];
export const dist = (a: number, b: number, x: number, y: number) => Math.hypot(a - x, b - y);

export function pintaArte(c: CanvasRenderingContext2D, id: string, x: number, y: number, alto: number, o: { giro?: number; voltear?: boolean; sx?: number; sy?: number } = {}) {
  if (esFigura(id)) return pintaFoto(c, modeloDe(id), x, y, alto * 1.06, o);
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
  constructor(readonly reto: RetoArcade, protected avisos: Avisos, protected aj: Ajustes) { super(reto.cuantos); imagen(hojaDe(modeloDe(aj.avatar))); [...reto.buenas, ...reto.malas].forEach((q) => { if (q.arte && esFigura(q.arte)) imagen(fotoDe(modeloDe(q.arte))); }); }
  protected alAcertar() { /* cada juego usa `acerto` */ }
  protected alTerminar() { /* sin uso */ }
  abajo(_x: number, _y: number) { /* opcional */ }
  mueve(_x: number, _y: number) { /* opcional */ }
  arriba(_x: number, _y: number) { /* opcional */ }
  abstract gesto(): Gesto | null;
  protected abstract escena(c: CanvasRenderingContext2D, dt: number): void;
  /** Segundos que dura la celebración propia del juego. */
  protected remate = 1.1;

  /** Dificultad de 0 a 1: sube con cada acierto. */
  get nivel() { return Math.min(1, this.hechos / Math.max(1, this.reto.cuantos - 1)); }
  get meta(): Carga { return this.reto.orden ? this.reto.buenas[Math.min(this.hechos, this.reto.buenas.length - 1)] : this.reto.buenas[0]; }
  esBuena(q: Carga) {
    const igual = (a: Carga) => (a.t ? a.t === q.t : a.arte === q.arte);
    return this.reto.orden ? igual(this.meta) : this.reto.buenas.some(igual);
  }
  /** Siguiente cosa que aparece: siempre hay una buena al alcance. */
  protected saca(faltaBuena: boolean): Carga {
    const { buenas, malas, orden } = this.reto;
    // Conforme avanza hay más distractores
    const toca = faltaBuena || this.racha >= (this.nivel > 0.4 ? 4 : 3) || Math.random() < 0.32 - this.nivel * 0.14;
    this.racha = toca ? 0 : this.racha + 1;
    if (toca || !malas.length) return orden ? this.meta : this.otraBuena();
    const otras = orden ? [...malas, ...buenas.filter((b) => sonido(b.t!) !== sonido(this.meta.t!))] : malas;
    return otras[Math.floor(Math.random() * otras.length)];
  }
  private bolsa: Carga[] = []; private ya = new Set<string>();
  /** Reparte los dibujos sin repetir: primero los que todavía no se han atrapado. */
  private otraBuena(): Carga {
    const { buenas } = this.reto; if (buenas.length === 1) return buenas[0];
    this.bolsa = this.bolsa.filter((q) => !q.arte || !this.ya.has(q.arte));
    if (!this.bolsa.length) { const f = buenas.filter((q) => !q.arte || !this.ya.has(q.arte)); this.bolsa = [...(f.length ? f : buenas)].sort(() => Math.random() - 0.5); }
    return this.bolsa.pop()!;
  }
  protected acerto(q: Carga, x: number, y: number) {
    if (this.acabado) return;
    this.hechos++; if (q.arte) this.ya.add(q.arte);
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
  /** Avatar animado con los pies en `base`. `cuadro` fija un momento de la acción, de 0 a 1. */
  protected avatar(c: CanvasRenderingContext2D, x: number, base: number, alto: number, o: { giro?: number; voltear?: boolean; sx?: number; sy?: number; pose?: Pose; cuadro?: number } = {}) {
    if (pintaVivo(c, modeloDe(this.aj.avatar), o.pose ?? 'quieto', x, base, alto, { ...o, fija: o.cuadro === undefined ? undefined : Math.min(0.999, Math.max(0, o.cuadro)) })) return;
    const [fila, dura] = POSES[o.pose ?? 'quieto'];
    const n = o.cuadro !== undefined ? Math.min(CUADROS - 1, Math.max(0, o.cuadro) * CUADROS) : (this.t / dura) * CUADROS;
    pintaCuadro(c, hojaDe(modeloDe(this.aj.avatar)), fila, n, x, base, alto, o);
  }
  /** Escenario ilustrado que cubre toda la pantalla. */
  protected fondo(c: CanvasRenderingContext2D, id: Fondo, dx = 0, zoom = 1) {
    const { W, H } = this;
    const im = imagen(`${import.meta.env.BASE_URL}fondos/${id}-${H > W ? 'v' : 'h'}.webp`);
    if (!im) { this.cielo(c, '#3a4f9c', '#6a5fa8'); return; }
    const k = Math.max(W / im.naturalWidth, H / im.naturalHeight) * zoom;
    const w = im.naturalWidth * k; const h = im.naturalHeight * k;
    c.drawImage(im, (W - w) / 2 + dx, (H - h) * 0.6, w, h);
  }
  /** Contorno de tinta del trazo actual, como en las ilustraciones. */
  protected tinta(c: CanvasRenderingContext2D, ancho = 3, color = TINTA) { c.strokeStyle = color; c.lineWidth = ancho; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(); }
  /** Ficha redonda entintada con su letra, sílaba o dibujo. */
  protected ficha(c: CanvasRenderingContext2D, q: Carga, x: number, y: number, r: number, borde = '#ffc72e', letra = 0.86) {
    if (r <= 1) return;
    this.circulo(c, x + r * 0.05, y + r * 0.12, r * 1.05, 'rgba(25,15,55,.28)');
    this.circulo(c, x, y, r, borde); this.tinta(c, Math.max(1.6, r * 0.08));
    this.circulo(c, x, y, r * 0.84, '#fffdf5');
    c.fillStyle = 'rgba(43,35,80,.09)'; c.beginPath(); c.arc(x, y, r * 0.84, 0.35, 2.3); c.arc(x - r * 0.12, y - r * 0.16, r * 0.84, 2.1, 0.55, true); c.fill();
    this.carga(c, q, x, y, r * letra);
  }
  /** Placa rectangular entintada. */
  protected placa(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number, color: string, tinta = 3) {
    c.fillStyle = color; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); this.tinta(c, tinta);
  }
  /** Placa con lo que se lee. */
  protected letrero(c: CanvasRenderingContext2D, q: Carga, x: number, y: number, w: number, h: number, borde = '#ffc72e') {
    c.fillStyle = 'rgba(25,15,55,.25)'; c.beginPath(); c.roundRect(x - w / 2 + 2, y - h / 2 + 4, w, h, h * 0.26); c.fill();
    this.placa(c, x - w / 2, y - h / 2, w, h, h * 0.26, borde, Math.max(1.6, h * 0.05));
    c.fillStyle = '#fffdf5'; c.beginPath(); c.roundRect(x - w / 2 + h * 0.09, y - h / 2 + h * 0.09, w - h * 0.18, h * 0.82, h * 0.18); c.fill();
    this.carga(c, q, x, y, h * (q.arte ? 0.48 : 0.5), undefined, undefined, w * 0.84);
  }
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
