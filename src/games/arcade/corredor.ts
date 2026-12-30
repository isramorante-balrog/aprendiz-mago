import { fx } from '../../audio/efectos';
import { tacto } from '../../core/haptica';
import type { Carga } from '../../core/retos';
import { azarFijo, limita } from '../../scenes/base';
import { Juego, dist, type Gesto } from './base';

type Cx = CanvasRenderingContext2D;
interface Cosa { tipo: 'cactus' | 'letra'; x: number; y: number; q?: Carga; dado: boolean; forma: number }
const PAISAJES = [
  { cielo: ['#ffb36b', '#ffd9a0', '#fff2cf'], lejos: '#e79a6a', cerca: '#d98552', suelo: ['#e8b36a', '#c98a45'] },
  { cielo: ['#1b2560', '#54428f', '#d978a0'], lejos: '#4a3f86', cerca: '#3a3270', suelo: ['#6b5a9c', '#3f3568'] },
  { cielo: ['#5bbcf0', '#b7e8f9', '#f4fde0'], lejos: '#9fd3b0', cerca: '#6fb98a', suelo: ['#8fce6a', '#4f9a45'] },
  { cielo: ['#7fb2ec', '#cfe6fb', '#ffffff'], lejos: '#b9d4ee', cerca: '#9cc0e4', suelo: ['#f4faff', '#bcd9f0'] },
];
/** Corre y salta cactus para alcanzar las letras que flotan. */
export class Corredor extends Juego {
  private d = 0;
  private y = 0;
  private vy = 0;
  private saltos = 0;
  private cosas: Cosa[] = [];
  private prox = 260;
  private tropiezo = 0;
  private turno = 0;
  private p = PAISAJES[Math.abs(this.aj.semilla) % PAISAJES.length];
  protected remate = 1.6;
  private get hx() { return this.W * (this.H > this.W ? 0.2 : 0.18); }
  private get alto() { return Math.min(74, this.H * 0.23); }
  /** Altura de las letras: se alcanzan con un salto. */
  private get aire() { return this.piso - this.alto * 0.5 - 82; }
  private static G = 900;
  private static V = 420;

  abajo() {
    if (this.acabado || this.saltos >= 2) return;
    this.saltos++;
    this.vy = -Corredor.V * (this.saltos > 1 ? 0.82 : 1);
    fx.boing(); tacto.leve();
    this.ps.emitir(7, this.hx, this.piso, { f: 'humo', c: '#fff', vel: 70, tam: 5 });
  }
  gesto(): Gesto | null {
    if (this.saltos || this.acabado) return null;
    const v = this.vel;
    const s = this.cosas.find((z) => !z.dado && z.x > this.hx - 6);
    if (!s) return null;
    const falta = (s.x - this.hx) / v;
    const quiere = s.tipo === 'cactus' || this.esBuena(s.q!);
    if (!quiere || falta > (s.tipo === 'cactus' ? 0.42 : 0.4) || falta < 0.12) return null;
    return { tipo: 'toque', pts: [[this.W * 0.5, this.H * 0.6]] };
  }
  private get vel() { return this.tropiezo > 0 ? 70 : this.acabado ? 120 : 168; }
  private sembrar() {
    if (this.acabado) return;
    this.prox -= this.vel * this.dt2;
    if (this.prox > 0) return;
    const x = this.W + 60;
    this.turno++;
    if (this.turno % 3 === 0) { this.cosas.push({ tipo: 'cactus', x, y: this.piso, dado: false, forma: Math.floor(Math.random() * 3) }); this.prox = 185; } else {
      const hay = this.cosas.some((z) => z.q && !z.dado && z.x > this.hx && this.esBuena(z.q));
      this.cosas.push({ tipo: 'letra', x, y: this.aire, q: this.saca(!hay && this.turno % 3 === 2), dado: false, forma: this.turno }); this.prox = 165;
    }
  }
  private dt2 = 0;
  protected escena(c: Cx, dt: number) {
    const { W, piso } = this;
    this.dt2 = dt;
    this.sembrar();
    const v = this.vel;
    this.d += v * dt;
    this.tropiezo = Math.max(0, this.tropiezo - dt);
    this.vy += Corredor.G * dt;
    this.y = Math.min(0, this.y + this.vy * dt);
    if (this.y >= 0) { if (this.saltos) fx.gota(); this.saltos = 0; this.vy = 0; }
    this.cielo(c, ...this.p.cielo);
    if (this.p === PAISAJES[1]) this.astros(c, 40, this.d * 0.05);
    this.circulo(c, W * 0.78, piso * 0.42, 28, '#fff6d0');
    for (let i = 0; i < 4; i++) { const x = W + 80 - ((this.d * 0.12 + i * 190) % (W + 200)); const y = this.techo + i * 21; c.globalAlpha = 0.75; [[0, 0, 15], [17, -7, 19], [38, 0, 14]].forEach(([a, b, r]) => this.circulo(c, x + a, y + b, r, '#fff')); c.globalAlpha = 1; }
    this.colinas(c, this.p.lejos, piso, 105, 150, this.d * 0.18, true);
    this.colinas(c, this.p.cerca, piso + 2, 42, 100, this.d * 0.45);
    this.suelo(c, this.p.suelo[0], this.p.suelo[1]);
    this.caja(c, -10, piso, W + 20, 4, 0, 'rgba(60,30,40,.25)');
    for (let i = 0; i < 20; i++) { const x = W + 20 - ((this.d + azarFijo(i) * 900) % (W + 60)); this.caja(c, x, piso + 12 + azarFijo(i + 30) * 40, 8 + azarFijo(i + 9) * 16, 3, 1.5, 'rgba(60,30,40,.2)'); }
    const h = this.alto;
    const hy = piso + this.y;
    this.cosas = this.cosas.filter((z) => {
      z.x -= v * dt;
      if (z.tipo === 'cactus') {
        const k = 0.75 + z.forma * 0.13;
        c.strokeStyle = this.p === PAISAJES[3] ? '#5aa9d6' : '#3f9a55'; c.lineCap = 'round'; c.lineWidth = 13 * k;
        c.beginPath(); c.moveTo(z.x, piso + 2); c.lineTo(z.x, piso - 40 * k); c.moveTo(z.x, piso - 15 * k); c.lineTo(z.x - 15 * k, piso - 15 * k); c.lineTo(z.x - 15 * k, piso - 27 * k); c.moveTo(z.x, piso - 11 * k); c.lineTo(z.x + 15 * k, piso - 11 * k); c.lineTo(z.x + 15 * k, piso - 31 * k); c.stroke();
        this.circulo(c, z.x, piso - 48 * k, 5, '#ff7a9a'); this.circulo(c, z.x - 4, piso - 30 * k, 2, '#2b2350'); this.circulo(c, z.x + 4, piso - 30 * k, 2, '#2b2350');
        if (!z.dado && Math.abs(z.x - this.hx) < 22 && this.y > -34 * k) { z.dado = true; this.tropiezo = 0.6; this.sacude = 0.5; fx.suave(); tacto.leve(); this.ps.emitir(10, this.hx + 14, hy - 20, { f: 'estrella', vel: 150, tam: 6 }); }
      } else {
        const r = Math.min(31, h * 0.44);
        const y = z.y + Math.sin(this.t * 3 + z.forma) * 4;
        if (z.dado) return false;
        // Pajarito que carga la letra
        const al = Math.sin(this.t * 12 + z.forma) * 0.5;
        c.fillStyle = '#ff8a5c'; [-1, 1].forEach((s) => { c.save(); c.translate(z.x + s * r * 0.8, y - 2); c.rotate(s * (0.2 + al)); c.beginPath(); c.ellipse(s * 13, 0, 15, 7, 0, 0, 6.3); c.fill(); c.restore(); });
        if (this.ayuda && this.esBuena(z.q!)) this.halo(c, z.x, y, r);
        this.circulo(c, z.x, y, r, '#fffdf5'); c.lineWidth = 3.5; c.strokeStyle = '#ffc72e'; c.stroke();
        this.carga(c, z.q!, z.x, y, r * 0.86);
        if (!this.acabado && dist(z.x, y, this.hx, hy - h * 0.55) < r + h * 0.36) {
          z.dado = true;
          if (this.esBuena(z.q!)) this.acerto(z.q!, z.x, y); else { this.tropiezo = 0.45; fx.boing(); this.erro(z.q!); }
        }
      }
      return z.x > -60;
    });
    this.sombra(c, this.hx, piso + 5, h * 0.4 * limita(1 + this.y / 170));
    const corre = this.y < 0 ? 0 : Math.sin(this.t * (v / 9));

    this.avatar(c, this.hx, hy + 4 - Math.abs(corre) * 7, h, { giro: (this.y < 0 ? this.vy / 2200 : corre * 0.09) + (this.tropiezo > 0 ? Math.sin(this.t * 40) * 0.14 : 0), sy: 1 + (this.y < -4 ? 0.06 : 0) });
    if (this.y === 0 && Math.random() < 0.12) this.ps.emitir(1, this.hx - h * 0.3, piso + 2, { f: 'humo', c: '#fff', vel: 40, tam: 4 });
  }
}
