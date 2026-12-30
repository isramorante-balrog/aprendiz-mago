import { fx } from '../../audio/efectos';
import { tacto } from '../../core/haptica';
import type { Carga } from '../../core/retos';
import { limita } from '../../scenes/base';
import { imagen } from '../../ui/figuras';
import { Juego, dist, type Fondo, type Gesto } from './base';

type Cx = CanvasRenderingContext2D;
interface Cosa { tipo: 'cactus' | 'letra'; x: number; y: number; q?: Carga; dado: boolean; forma: number }
const PAISAJES: Fondo[] = ['bosque', 'desierto', 'nieve', 'reino', 'luna'];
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
  private lugar = PAISAJES[Math.abs(this.aj.semilla) % PAISAJES.length];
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
  private get vel() { return this.tropiezo > 0 ? 70 : this.acabado ? 120 : 168 + this.nivel * 52; }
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
  /** Cactus en el desierto, hielo en la nieve, cristal en la luna y tronco en los bosques. */
  private estorbo(c: Cx, x: number, y: number, k: number) {
    const cara = (cy: number) => { [-1, 1].forEach((s) => { this.circulo(c, x + s * 5 * k, cy, 4 * k, '#fff'); this.tinta(c, 1.6); this.circulo(c, x + s * 5 * k - 1, cy + 1, 1.9 * k, '#2b2350'); }); c.beginPath(); c.arc(x - 1, cy + 6 * k, 3 * k, 0.2, 2.9); this.tinta(c, 2); };
    if (this.lugar === 'desierto') {
      c.lineCap = 'round'; c.lineJoin = 'round';
      c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 42 * k); c.moveTo(x, y - 17 * k); c.lineTo(x - 15 * k, y - 17 * k); c.lineTo(x - 15 * k, y - 29 * k); c.moveTo(x, y - 13 * k); c.lineTo(x + 15 * k, y - 13 * k); c.lineTo(x + 15 * k, y - 33 * k);
      this.tinta(c, 14 * k + 6); c.strokeStyle = '#4fb365'; c.lineWidth = 14 * k; c.stroke(); this.circulo(c, x, y - 51 * k, 6, '#ff7a9a'); this.tinta(c, 2.4); cara(y - 34 * k); return;
    }
    if (this.lugar === 'nieve' || this.lugar === 'luna') {
      const [a, b] = this.lugar === 'nieve' ? ['#9fe0fb', '#e6f9ff'] : ['#a98cf0', '#dccfff'];
      [[-13, 30, 9], [13, 34, 9], [0, 50, 12]].forEach(([dx, h, w]) => { c.fillStyle = a; c.beginPath(); c.moveTo(x + (dx - w) * k, y); c.lineTo(x + (dx - w * 0.5) * k, y - h * 0.75 * k); c.lineTo(x + dx * k, y - h * k); c.lineTo(x + (dx + w * 0.6) * k, y - h * 0.7 * k); c.lineTo(x + (dx + w) * k, y); c.closePath(); c.fill(); this.tinta(c, 3); c.fillStyle = b; c.beginPath(); c.moveTo(x + (dx - w * 0.6) * k, y - 3); c.lineTo(x + (dx - w * 0.3) * k, y - h * 0.7 * k); c.lineTo(x + dx * k, y - h * 0.85 * k); c.lineTo(x + dx * k, y - 3); c.fill(); }); cara(y - 19 * k); return;
    }
    this.placa(c, x - 15 * k, y - 38 * k, 30 * k, 39 * k, 6, '#a8713f', 3.2); this.caja(c, x + 4 * k, y - 34 * k, 8 * k, 33 * k, 3, 'rgba(43,25,40,.25)');
    c.fillStyle = '#eccb95'; c.beginPath(); c.ellipse(x, y - 38 * k, 15 * k, 5.5 * k, 0, 0, 6.3); c.fill(); this.tinta(c, 3); c.beginPath(); c.ellipse(x, y - 38 * k, 7 * k, 2.4 * k, 0, 0, 6.3); this.tinta(c, 1.6, '#a8713f'); cara(y - 22 * k);
  }
  /** El escenario se recorre en espejo para que nunca se note la unión: lejos despacio, suelo al paso. */
  private paisaje(c: Cx) {
    const { W, H } = this;
    this.cielo(c, '#9fd8f5', '#dff4f8');
    const im = imagen(`${import.meta.env.BASE_URL}fondos/${this.lugar}-h.webp`);
    if (!im) return;
    const a = im.naturalWidth; const b = im.naturalHeight;
    const corte = 0.725; const k = Math.max(H / b, W / a);
    const y0 = this.piso - 16 - b * corte * k;
    const tira = (d: number, sy: number, sh: number, y: number, h: number) => {
      const w = a * k; let n = Math.floor(d / w);
      for (let x = -(d - n * w); x < W; x += w, n++) { c.save(); if (n % 2) { c.translate(x + w, 0); c.scale(-1, 1); } else c.translate(x, 0); c.drawImage(im, 0, sy, a, sh, 0, y, w + 0.6, h); c.restore(); }
    };
    if (y0 > 0) tira(this.d * 0.22, 0, 6, -2, y0 + 4);
    tira(this.d * 0.22, 0, b * corte, y0, b * corte * k + 1);
    tira(this.d, b * corte, b * (1 - corte), this.piso - 16, Math.max(b * (1 - corte) * k, H - this.piso + 18));
  }
  protected escena(c: Cx, dt: number) {
    const { piso } = this;
    this.dt2 = dt;
    this.sembrar();
    const v = this.vel;
    this.d += v * dt;
    this.tropiezo = Math.max(0, this.tropiezo - dt);
    this.vy += Corredor.G * dt;
    this.y = Math.min(0, this.y + this.vy * dt);
    if (this.y >= 0) { if (this.saltos) fx.gota(); this.saltos = 0; this.vy = 0; }
    this.paisaje(c);
    const h = this.alto;
    const hy = piso + this.y;
    this.cosas = this.cosas.filter((z) => {
      z.x -= v * dt;
      if (z.tipo === 'cactus') {
        const k = 0.75 + z.forma * 0.13;
        this.sombra(c, z.x, piso + 5, 24 * k, 0.3);
        this.estorbo(c, z.x, piso + 3, k);
        if (!z.dado && Math.abs(z.x - this.hx) < 22 && this.y > -34 * k) { z.dado = true; this.tropiezo = 0.6; this.sacude = 0.5; fx.suave(); tacto.leve(); this.ps.emitir(10, this.hx + 14, hy - 20, { f: 'estrella', vel: 150, tam: 6 }); }
      } else {
        const r = Math.min(31, h * 0.44);
        const y = z.y + Math.sin(this.t * 3 + z.forma) * 4;
        if (z.dado) return false;
        // Pajarito que carga la letra
        const al = Math.sin(this.t * 12 + z.forma) * 0.5;
        c.fillStyle = '#ff8a5c'; [-1, 1].forEach((s) => { c.save(); c.translate(z.x + s * r * 0.8, y - 2); c.rotate(s * (0.2 + al)); c.beginPath(); c.ellipse(s * 13, 0, 17, 8, 0, 0, 6.3); c.fill(); this.tinta(c, 2.6); c.restore(); });
        if (this.ayuda && this.esBuena(z.q!)) this.halo(c, z.x, y, r);
        this.ficha(c, z.q!, z.x, y, r, '#ffc72e', 0.8);
        if (!this.acabado && dist(z.x, y, this.hx, hy - h * 0.55) < r + h * 0.36) {
          z.dado = true;
          if (this.esBuena(z.q!)) this.acerto(z.q!, z.x, y); else { this.tropiezo = 0.45; fx.boing(); this.erro(z.q!); }
        }
      }
      return z.x > -60;
    });
    this.sombra(c, this.hx, piso + 5, h * 0.4 * limita(1 + this.y / 170));
    this.avatar(c, this.hx, hy + 5, h * 1.22, { pose: this.y < -2 ? 'brinca' : this.tropiezo > 0 ? 'anda' : 'corre', cuadro: this.y < -2 ? limita(0.5 + this.vy / 900) : undefined, giro: this.tropiezo > 0 ? Math.sin(this.t * 40) * 0.14 : 0 });
    if (this.y === 0 && Math.random() < 0.12) this.ps.emitir(1, this.hx - h * 0.3, piso + 2, { f: 'humo', c: '#fff', vel: 40, tam: 4 });
  }
}
