import { fx } from '../../audio/efectos';
import { tacto } from '../../core/haptica';
import type { Carga } from '../../core/retos';
import { azarFijo, suave } from '../../scenes/base';
import { Juego, COL, pintaArte, type Gesto } from './base';

type Cx = CanvasRenderingContext2D;
interface Piso { q: Carga; x: number; y: number; cae: number; mal: number; col: number }
const SABOR = [['#ffb3cf', '#ff7aa8'], ['#fff0c4', '#f2c25a'], ['#c9a07a', '#8a5a38'], ['#c8f0d8', '#5fc79a'], ['#d8ccff', '#9a80e8'], ['#ffd2b0', '#ff9a5c'], ['#c4eaff', '#5fb8ec']];
/** Pastelería mágica: las capas pasan colgando y el niño suelta la correcta. */
export class Pastel extends Juego {
  private ps2: Piso[] = [];
  private torre: { q: Carga; col: number; apl: number; dx: number }[] = [];
  private prox = 0;
  private n = Math.abs(this.aj.semilla);
  private luz = 0;
  protected remate = 2.4;
  private get h() { return Math.min(54, (this.H - this.techo) * 0.17); }
  private get w() { return Math.min(this.W * 0.31, 136); }
  private get y0() { return this.techo + this.h * 0.95; }
  private get cx() { return this.W / 2; }
  private get mesa() { return this.H - (this.H > this.W ? 96 : 40); }
  private get escT() { const n = Math.max(this.reto.cuantos, 1); return Math.min(1, (this.mesa - this.y0 - this.h * 1.5) / (n * this.h + 30)); }
  gesto(): Gesto | null {
    const p = this.ps2.find((z) => z.cae < 0 && this.esBuena(z.q) && z.x > this.w * 0.5 && z.x < this.W - this.w * 0.5);
    return p && !this.ps2.some((z) => z.cae >= 0) ? { tipo: 'toque', pts: [[p.x, p.y]] } : null;
  }
  abajo(x: number, y: number) {
    if (this.acabado || this.ps2.some((z) => z.cae >= 0)) return;
    const p = this.ps2.find((z) => z.cae < 0 && z.mal <= 0 && Math.abs(z.x - x) < this.w * 0.55 && Math.abs(z.y - y) < this.h * 1.1);
    if (!p) return;
    if (this.esBuena(p.q)) { p.cae = 0; fx.fiu(); } else { p.mal = 1; fx.boing(); tacto.leve(); this.erro(p.q); }
  }
  private capa(c: Cx, q: Carga, x: number, y: number, w: number, h: number, col: number) {
    const [a, b] = SABOR[col % SABOR.length];
    this.caja(c, x - w / 2, y - h / 2, w, h, h * 0.24, b); this.caja(c, x - w / 2, y - h / 2, w, h * 0.86, h * 0.24, a);
    c.fillStyle = '#fff'; c.beginPath(); c.moveTo(x - w / 2, y - h * 0.3); c.quadraticCurveTo(x - w / 2, y - h * 0.56, x - w * 0.42, y - h * 0.56); c.lineTo(x + w * 0.42, y - h * 0.56); c.quadraticCurveTo(x + w / 2, y - h * 0.56, x + w / 2, y - h * 0.3); for (let i = 7; i >= 0; i--) { const px = x - w / 2 + (w * i) / 8; c.quadraticCurveTo(px + w / 16, y - h * (i % 2 ? 0.02 : 0.16), px, y - h * 0.3); } c.fill();
    this.caja(c, x - w * 0.27, y - h * 0.33, w * 0.54, h * 0.72, h * 0.2, '#fffdf5'); this.carga(c, q, x, y + h * 0.03, h * 0.41, undefined, undefined, w * 0.5);
  }
  protected alGanar() { this.luz = 0.01; }
  protected escena(c: Cx, dt: number) {
    const { W, h, w } = this;
    this.cielo(c, '#ffd9e8', '#ffe9d2', '#fff6e4');
    for (let i = 0; i < 30; i++) this.circulo(c, azarFijo(i) * W, azarFijo(i + 30) * this.H * 0.8, 5, 'rgba(255,140,180,.16)');
    // Ventana y repisas de la pastelería
    const v = this.H > W;
    { [v ? 0.2 : 0.1, v ? 0.8 : 0.9].forEach((k, j) => { this.caja(c, W * k - 58, (v ? this.H * 0.45 + j * 90 : this.piso - 78), 116, 9, 4, '#c98a5c'); ['helado', 'cereza', 'fresa', 'chocolate'].slice(j * 2, j * 2 + 2).forEach((a, i) => pintaArte(c, a, W * k - 26 + i * 52, (v ? this.H * 0.45 + j * 90 : this.piso - 78) - 23, 46)); }); }
    // Banda transportadora
    const y0 = this.y0;
    this.caja(c, -10, y0 - h * 0.95, W + 20, 9, 0, '#8a7ab8'); for (let x = -((this.t * 46) % 26); x < W + 20; x += 26) this.circulo(c, x, y0 - h * 0.95 + 4, 3.6, '#fff');
    this.prox -= dt;
    if (this.prox <= 0 && !this.acabado) { this.ps2.push({ q: this.saca(!this.ps2.some((p) => p.cae < 0 && p.x < W * 0.55 && this.esBuena(p.q))), x: -w * 0.6, y: y0, cae: -1, mal: 0, col: this.n++ }); this.prox = (w * 1.24) / (this.H > W ? 50 : 62); }
    const base = this.mesa;
    // Mesa y plato
    this.caja(c, -10, base + 6, W + 20, this.H, 0, '#ff9ec0'); for (let i = 0; i < W / 40 + 1; i++) this.circulo(c, i * 40, base + 8, 20, '#ffb9d2'); this.caja(c, -10, base + 2, W + 20, 9, 4, '#fff');
    this.sombra(c, this.cx, base + 9, w * 0.75); c.fillStyle = '#fff'; c.beginPath(); c.ellipse(this.cx, base + 2, w * 0.76, 11, 0, 0, 6.3); c.fill(); c.strokeStyle = '#d8c8ee'; c.lineWidth = 3; c.stroke();
    const s = this.escT;
    const baila = this.luz > 0 ? Math.sin(this.t * 7) * 0.02 : 0;
    c.save(); c.translate(this.cx, base); c.scale(s, s); c.rotate(baila);
    this.torre.forEach((p, i) => { p.apl = Math.max(0, p.apl - dt * 2.4); c.save(); c.translate(p.dx, -(i + 0.5) * h); const a = Math.sin(p.apl * 12) * p.apl * 0.24; c.scale(1 + a, 1 - a); this.capa(c, p.q, 0, 0, w * 1.12 - i * Math.min(7, 40 / this.reto.cuantos), h, p.col); c.restore(); });
    const cima = -this.torre.length * h - h * 0.05;
    if (this.luz > 0) {
      this.luz += dt; const k = suave(this.luz * 1.6);
      for (let i = 0; i < 3; i++) { const x = (i - 1) * 24; this.caja(c, x - 3.5, cima - 26 * k, 7, 26 * k, 2, COL[i * 2]); if (this.luz > 0.7) { const f = 8 + Math.sin(this.t * 20 + i) * 1.6; this.resplandor(c, x, cima - 34, 26, '255,210,90', 0.7); c.fillStyle = '#ff9a2b'; c.beginPath(); c.ellipse(x, cima - 34, 4.5, f, 0, 0, 6.3); c.fill(); c.fillStyle = '#fff3b0'; c.beginPath(); c.ellipse(x, cima - 32, 2.3, f * 0.55, 0, 0, 6.3); c.fill(); } }
      if (this.luz > 0.7 && !this.pren) { this.pren = true; fx.desbloqueo(); }
    }
    c.restore();
    // Quien espera el pastel
    this.avatar(c, this.cx - w * 1.05 - 14, base + 26 - (this.luz > 0 ? Math.abs(Math.sin(this.t * 8)) * 18 : Math.abs(Math.sin(this.t * 2)) * 3), Math.min(94, this.H * 0.28));
    this.ps2 = this.ps2.filter((p) => {
      p.mal = Math.max(0, p.mal - dt * 1.5);
      if (p.cae < 0) { p.x += (this.H > W ? 50 : 62) * dt; p.y = y0 + Math.sin(this.t * 2.4 + p.col) * 2; } else {
        p.cae = Math.min(1, p.cae + dt * 2); const k = p.cae * p.cae; const yf = base - (this.torre.length + 0.5) * h * s; p.x += (this.cx - p.x) * Math.min(1, dt * 9); p.y = y0 + (yf - y0) * k;
        if (p.cae >= 1) { this.torre.push({ q: p.q, col: p.col, apl: 1, dx: (azarFijo(p.col) - 0.5) * 7 }); fx.encaja(); this.sacude = 0.3; this.ps.emitir(16, this.cx, yf, { f: 'tierra', c: ['#fff', SABOR[p.col % 7][0]], vel: 190, tam: 5 }); this.acerto(p.q, this.cx, yf); return false; }
      }
      c.save(); c.translate(p.x, p.y); c.rotate(p.mal > 0 ? Math.sin(this.t * 32) * 0.16 * p.mal : Math.sin(this.t * 2 + p.col) * 0.035);
      if (p.cae < 0) { c.strokeStyle = '#8a7ab8'; c.lineWidth = 3.5; c.beginPath(); c.moveTo(-w * 0.3, -h * 0.55); c.lineTo(0, -h * 0.92); c.lineTo(w * 0.3, -h * 0.55); c.stroke(); }
      if (this.ayuda && this.esBuena(p.q)) { c.strokeStyle = `rgba(255,190,40,${0.6 + 0.4 * Math.sin(this.t * 6)})`; c.lineWidth = 8; c.beginPath(); c.roundRect(-w / 2 - 4, -h / 2 - 5, w + 8, h + 10, h * 0.3); c.stroke(); }
      this.capa(c, p.q, 0, 0, w, h, p.col); c.restore();
      return p.x < W + w;
    });
  }
  private pren = false;
}
