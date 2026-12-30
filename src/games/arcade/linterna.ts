import { fx } from '../../audio/efectos';
import type { Carga } from '../../core/retos';
import { azarFijo, limita, suave } from '../../scenes/base';
import { Juego, dist, type Fondo, type Gesto } from './base';

interface Oculto { q: Carga; x: number; y: number; r: number; ve: number; hallado: number; mal: number; bx: number; by: number; f: number }
/** Exploradores de noche: la linterna descubre lo que está escondido. */
export class Linterna extends Juego {
  private os: Oculto[] = [];
  private luz = { x: 0, y: 0, on: false };
  private forma = '';
  private dia = 0;
  private dt3 = 0;
  protected remate = 1.9;
  private lugar = (['reino', 'bosque', 'torre', 'playa', 'luna'] as Fondo[])[Math.abs(this.aj.semilla) % 5];
  private ronda = -1;
  private cambio = 0;
  /** Reparte escondites nuevos: cada ronda trae hasta cuatro correctas y más distractores al avanzar. */
  private reparte() {
    const { reto } = this;
    const falta = Math.min(reto.cuantos - this.hechos, this.H > this.W || this.W > 520 ? 4 : 3);
    const mezcla = <T,>(xs: T[]) => [...xs].sort(() => Math.random() - 0.5);
    let buenas: Carga[];
    if (reto.orden) buenas = reto.buenas.slice(this.hechos, this.hechos + falta).filter((q, i, xs) => xs.findIndex((z) => z.t === q.t) === i);
    else { const b = mezcla(reto.buenas); buenas = Array.from({ length: falta }, (_, i) => b[i % b.length]); }
    const m = mezcla(reto.malas).filter((q) => !buenas.some((b) => b.t && b.t === q.t));
    const cuantas = Math.min(m.length < 3 ? 4 : 5, 4 + Math.round(this.nivel));
    const malas = Array.from({ length: cuantas }, (_, i) => m[i % m.length]);
    this.ronda = this.hechos;
    this.os = mezcla([...buenas, ...malas]).map((q, i) => ({ q, x: 0, y: 0, r: 30, ve: 0, hallado: 0, mal: 0, bx: 0, by: 0, f: i * 1.9 }));
    this.forma = '';
  }
  private acomoda() {
    const v = this.H > this.W;
    if (this.ronda < 0) { this.luz.x = this.W / 2; this.luz.y = this.H * 0.55; this.reparte(); }
    if (!this.acabado && !this.os.some((o) => !o.hallado && this.esBuena(o.q))) { this.cambio += this.dt3; if (this.cambio > 0.95) { this.cambio = 0; this.reparte(); fx.fiu(); } }
    if (this.forma === `${v}`) return;
    this.forma = `${v}`;
    const n = this.os.length;
    const cols = v ? 3 : Math.ceil(n / 2);
    const f = Math.ceil(n / cols);
    const aw = this.W / cols;
    const ah = (this.H - this.techo - 14) / f;
    const r = Math.min(aw * 0.36, ah * 0.36, 42);
    this.os.forEach((o, i) => { o.r = r; o.x = aw * ((i % cols) + 0.5) + (azarFijo(i + 5 + this.hechos) - 0.5) * (aw - r * 2.2) * 0.8; o.y = this.techo + ah * (Math.floor(i / cols) + 0.5) + (azarFijo(i + 15 + this.hechos) - 0.5) * (ah - r * 2.2) * 0.8; o.bx = o.x; o.by = o.y; });
  }
  gesto(): Gesto | null {
    const o = this.os.find((z) => !z.hallado && this.esBuena(z.q));
    if (!o) return null;
    return { tipo: 'toque', pts: [[o.x, o.y]], veces: 1 };
  }
  abajo(x: number, y: number) { this.luz = { x, y, on: true }; this.prueba(x, y); }
  mueve(x: number, y: number) { if (this.luz.on) { this.luz.x = x; this.luz.y = y; } }
  arriba() { this.luz.on = false; }
  private prueba(x: number, y: number) {
    if (this.acabado) return;
    const o = this.os.filter((z) => !z.hallado).find((z) => dist(z.x, z.y, x, y) < z.r * 1.15);
    if (!o) return;
    if (this.esBuena(o.q)) { o.hallado = 0.01; fx.desbloqueo(); this.acerto(o.q, o.x, o.y); } else { o.mal = 1; fx.boing(); this.erro(o.q); }
  }
  protected escena(c: CanvasRenderingContext2D, dt: number) {
    this.dt3 = dt;
    this.acomoda();
    this.fondo(c, this.lugar);
    // Los escondidos se empiezan a mover en la oscuridad
    const anda = limita(this.nivel * 1.6 - 0.45) * 15;
    this.os.forEach((o) => { if (o.hallado) return; o.x = o.bx + Math.sin(this.t * 0.9 + o.f) * anda; o.y = o.by + Math.cos(this.t * 0.7 + o.f) * anda * 0.7; });
    const L = this.luz;
    const R = Math.min(112, this.W * 0.27) * (1 - this.nivel * 0.14);
    if (!this.tocado) { L.x = this.W / 2 + Math.cos(this.t * 0.9) * this.W * 0.3; L.y = this.H * 0.56 + Math.sin(this.t * 1.7) * this.H * 0.2; }
    const cara = (o: Oculto) => { const m = o.mal > 0 ? Math.sin(this.t * 45) * 4 * o.mal : 0; this.ficha(c, o.q, o.x + m, o.y, o.r, o.hallado ? '#ffc72e' : '#a98cf0', 0.8); };
    this.os.forEach((o) => { o.mal = Math.max(0, o.mal - dt * 2); if (!o.hallado) cara(o); });
    if (this.acabado) this.dia = Math.min(1, this.dia + dt * 1.2);
    // Oscuridad con un hueco de luz
    const g = c.createRadialGradient(L.x, L.y, R * 0.3, L.x, L.y, R);
    const a = 0.975 * (1 - this.dia);
    g.addColorStop(0, `rgba(255,240,170,${0.12 * (1 - this.dia)})`); g.addColorStop(0.72, `rgba(20,16,50,${0.22 * (1 - this.dia)})`); g.addColorStop(1, `rgba(10,8,32,${a})`);
    c.fillStyle = g; c.fillRect(-20, -20, this.W + 40, this.H + 40);
    c.strokeStyle = `rgba(255,244,190,${0.5 * (1 - this.dia)})`; c.lineWidth = 3; c.beginPath(); c.arc(L.x, L.y, R * 0.86, 0, 6.3); c.stroke();
    this.os.forEach((o, i) => {
      if (o.hallado) { o.hallado = Math.min(1, o.hallado + dt * 2.5); this.resplandor(c, o.x, o.y, o.r * 2.2 * suave(o.hallado), '255,232,130', 0.8); cara(o); this.estrella(c, o.x + o.r * 0.8, o.y - o.r * 0.8, 12 * suave(o.hallado), '#ffd84a', this.t); } else if (!this.acabado && dist(o.x, o.y, L.x, L.y) > R * 0.7) { // Ojitos curiosos en la oscuridad
        if (Math.sin(this.t * 0.9 + i * 1.7) > -0.2) { const p = Math.sin(this.t * 2 + i * 3) > 0.96 ? 0.15 : 1; [-7, 7].forEach((q) => { c.fillStyle = this.ayuda && this.esBuena(o.q) ? '#ffe066' : 'rgba(255,255,255,.8)'; c.beginPath(); c.ellipse(o.x + q, o.y, 4.5, 6 * p, 0, 0, 6.3); c.fill(); this.circulo(c, o.x + q + 1, o.y + 1, 2.4 * p, '#1a1238'); }); }
      }
      if (this.ayuda && this.esBuena(o.q) && !o.hallado) this.halo(c, o.x, o.y, o.r);
    });
  }
}
