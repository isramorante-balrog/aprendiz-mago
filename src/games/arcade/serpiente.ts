import { fx } from '../../audio/efectos';
import { tacto } from '../../core/haptica';
import type { Carga } from '../../core/retos';
import { azarFijo, limita, suave } from '../../scenes/base';
import { Juego, COL, dist, type Gesto } from './base';

interface Bocado { q: Carga; x: number; y: number; nace: number; huye: number; vx: number; vy: number }
/** Serpiente que sigue el dedo, come lo correcto y crece con lo que comió escrito. */
export class Serpiente extends Juego {
  private cab = { x: -40, y: 170, a: 0 };
  private huella: [number, number][] = [];
  private comidos: Carga[] = [];
  private largo = 4;
  private bs: Bocado[] = [];
  private dedo: [number, number] | null = null;
  private boca = 0;
  private marea = 0;
  protected remate = 1.8;
  private tono = COL[Math.abs(this.aj.semilla) % COL.length];

  private get rb() { return Math.min(33, this.W * 0.09); }
  private pon(q: Carga): Bocado {
    let m: [number, number] = [this.W / 2, this.H / 2];
    let mejor = -1;
    for (let i = 0; i < 24; i++) {
      const x = 40 + Math.random() * (this.W - 80);
      const y = this.techo + 36 + Math.random() * (this.H - this.techo - 78);
      const d = Math.min(dist(x, y, this.cab.x, this.cab.y) * 0.9, ...this.bs.map((b) => dist(x, y, b.x, b.y)), 190);
      if (d > mejor) { mejor = d; m = [x, y]; }
    }
    return { q, x: m[0], y: m[1], nace: 0, huye: 0, vx: 0, vy: 0 };
  }
  private poblar() {
    const n = this.W * this.H > 210000 ? 6 : 5;
    if (!this.acabado && !this.bs.some((b) => this.esBuena(b.q))) { if (this.bs.length >= n) this.bs.splice(this.bs.length - 1, 1); this.bs.push(this.pon(this.saca(true))); }
    while (this.bs.length < n && !this.acabado) this.bs.push(this.pon(this.saca(false)));
  }
  gesto(): Gesto | null {
    const b = this.bs.filter((z) => z.nace > 0.6 && z.huye <= 0 && this.esBuena(z.q)).sort((p, q) => dist(p.x, p.y, this.cab.x, this.cab.y) - dist(q.x, q.y, this.cab.x, this.cab.y))[0];
    if (!b) return null;
    // Rodea lo equivocado que quede en el camino
    const { x, y } = this.cab;
    const est = this.bs.find((z) => !this.esBuena(z.q) && (() => { const L = dist(x, y, b.x, b.y) || 1; const k = ((z.x - x) * (b.x - x) + (z.y - y) * (b.y - y)) / (L * L); return k > 0.05 && k < 0.98 && dist(z.x, z.y, x + (b.x - x) * k, y + (b.y - y) * k) < this.rb * 2; })());
    if (!est) return { tipo: 'arrastre', pts: [[x, y], [b.x, b.y]] };
    const a = Math.atan2(b.y - y, b.x - x) + Math.PI / 2;
    const s = (est.y > (this.H + this.techo) / 2 ? -1 : 1) * (Math.sin(a) >= 0 ? 1 : -1);
    return { tipo: 'arrastre', pts: [[x, y], [est.x + Math.cos(a) * s * this.rb * 3, est.y + Math.sin(a) * s * this.rb * 3], [b.x, b.y]] };
  }
  abajo(x: number, y: number) { this.dedo = [x, y]; }
  mueve(x: number, y: number) { if (this.dedo) this.dedo = [x, y]; }
  protected alGanar() { fx.campanitas(); }
  protected escena(c: CanvasRenderingContext2D, dt: number) {
    const { W, H } = this;
    this.poblar();
    this.cielo(c, '#7ccf62', '#6cc056');
    c.fillStyle = '#6cc056'; c.fillRect(-20, this.piso - 2, W + 40, H);
    for (let i = -1; i < W / 46 + 1; i++) for (let k = 0; k < H / 46 + 1; k++) if ((i + k) % 2) this.caja(c, i * 46, k * 46, 46, 46, 0, 'rgba(255,255,255,.09)');
    // Jardín visto desde arriba: matas y flores entintadas
    for (let i = 0; i < 18; i++) {
      const x = azarFijo(i) * W; const y = this.techo * 0.6 + azarFijo(i + 20) * (H - this.techo * 0.6);
      if (i % 3 === 0) { c.fillStyle = '#4ea548'; c.beginPath(); for (let q = 0; q < 7; q++) { const a = q * 0.9; c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a - 0.25) * 13, y + Math.sin(a - 0.25) * 13, x + Math.cos(a) * 19, y + Math.sin(a) * 19); c.quadraticCurveTo(x + Math.cos(a + 0.25) * 13, y + Math.sin(a + 0.25) * 13, x, y); } c.fill(); this.tinta(c, 2, '#2f6f3a'); continue; }
      const col = ['#fff', '#ffe066', '#ffb0cc'][i % 3 + (i % 2 ? 0 : -1)] ?? '#fff';
      [0, 1, 2, 3, 4].forEach((q) => { this.circulo(c, x + Math.cos(q * 1.26 + i) * 5, y + Math.sin(q * 1.26 + i) * 5, 4, col); this.tinta(c, 1.4, '#2f6f3a'); }); this.circulo(c, x, y, 3.4, '#ffb02e'); this.tinta(c, 1.4, '#2f6f3a');
    }
    const h = this.cab;
    // Avanza hacia el dedo; si no hay, pasea sola
    const [mx, my] = this.acabado ? [W / 2 + Math.cos(this.t * 2.2) * W * 0.26, (H + this.techo) / 2 + Math.sin(this.t * 2.2) * H * 0.2] : this.dedo ?? [W * 0.3 + Math.cos(this.t * 0.7) * 50, (H + this.techo) / 2 + Math.sin(this.t * 0.7) * 40];
    const d = dist(h.x, h.y, mx, my);
    const v = Math.min(d * 5, this.marea > 0 ? 60 : this.dedo ? 215 : 80);
    this.marea = Math.max(0, this.marea - dt);
    if (d > 3) { const a = Math.atan2(my - h.y, mx - h.x); const da = Math.atan2(Math.sin(a - h.a), Math.cos(a - h.a)); h.a += da * Math.min(1, dt * 11); h.x += Math.cos(h.a) * v * dt; h.y += Math.sin(h.a) * v * dt; }
    h.x = Math.max(-40, Math.min(W - 16, h.x)); h.y = Math.max(this.techo - 6, Math.min(H - 16, h.y));
    const u = this.huella[0];
    const L = u ? dist(u[0], u[1], h.x, h.y) : 4;
    if (!u) this.huella.unshift([h.x, h.y]); else for (let q = 3; q <= L; q += 3) this.huella.unshift([u[0] + ((h.x - u[0]) * q) / L, u[1] + ((h.y - u[1]) * q) / L]);
    const R = this.rb * 0.68;
    const meta = 4 + this.comidos.length * 1.6;
    this.largo += (meta - this.largo) * Math.min(1, dt * 4);
    const paso = (R * 1.12) / 3;
    this.huella.length = Math.min(this.huella.length, Math.ceil((this.largo + 2) * paso));
    this.boca = Math.max(0, this.boca - dt * 3);
    // Bocados
    this.bs.forEach((b, i) => {
      b.nace = Math.min(1, b.nace + dt * 2.6);
      if (b.huye > 0) { b.huye -= dt; b.x = Math.max(30, Math.min(W - 30, b.x + b.vx * dt)); b.y = Math.max(this.techo + 26, Math.min(H - 30, b.y + b.vy * dt)); b.vx *= 1 - dt * 3; b.vy *= 1 - dt * 3; }
      // Los distractores se pasean cuando ya hay práctica
      if (b.huye <= 0 && !this.acabado) { const a = limita(this.nivel * 2 - 0.4) * 17 * dt; b.x = limita(b.x + Math.sin(this.t * 0.8 + i * 2.1) * a, 34, W - 34); b.y = limita(b.y + Math.cos(this.t * 0.7 + i * 1.7) * a, this.techo + 34, H - 34); }
      const r = this.rb * suave(b.nace);
      const y = b.y + Math.sin(this.t * 2.4 + i) * 2;
      this.sombra(c, b.x, b.y + r, r * 0.8);
      if (this.ayuda && this.esBuena(b.q)) this.halo(c, b.x, y, r);
            c.fillStyle = '#4f9a3a'; c.beginPath(); c.ellipse(b.x + 6, y - r - 3, 9, 4.5, -0.5, 0, 6.3); c.fill();
      this.tinta(c, 2.4); this.ficha(c, b.q, b.x, y, r, '#ff8a5c', 0.8);
    });
    const e = this.acabado ? undefined : this.bs.find((b) => b.nace > 0.6 && b.huye <= 0 && dist(b.x, b.y, h.x, h.y) < this.rb + R * 0.5);
    if (e) {
      if (this.esBuena(e.q)) { this.comidos.push(e.q); this.bs = this.bs.filter((b) => b !== e); this.boca = 1; fx.pop(); this.acerto(e.q, e.x, e.y); }
      else { const a = Math.atan2(e.y - h.y, e.x - h.x); e.huye = 0.8; e.vx = Math.cos(a) * 260; e.vy = Math.sin(a) * 260; this.marea = 0.7; fx.boing(); tacto.leve(); this.erro(e.q); }
    }
    // Cuerpo
    const N = Math.floor(this.largo);
    const seg = (i: number) => this.huella[Math.min(this.huella.length - 1, Math.round(i * paso))] ?? [h.x, h.y];
    for (let i = N; i >= 1; i--) { const [x, y] = seg(i); const r = R * (i > N - 2 ? 0.55 + (N - i) * 0.2 : 1); this.circulo(c, x, y + 5, r, 'rgba(20,50,20,.2)'); }
    for (let i = N; i >= 1; i--) {
      const [x, y] = seg(i);
      const r = R * (i > N - 2 ? 0.55 + (N - i) * 0.2 : 1) * (1 + 0.16 * Math.max(0, Math.sin((1 - this.boca) * 8 - i)) * this.boca);
      this.circulo(c, x, y, r, i % 2 ? this.tono : '#fff3b8'); this.tinta(c, 3.4);
      this.circulo(c, x, y, r * 0.82, i % 2 ? 'rgba(255,255,255,.14)' : this.tono + '55');
      const q = this.comidos[this.reto.orden ? this.comidos.length - i : i - 1];
      if (q && q.t) this.carga(c, q, x, y, r * 0.78);
    }
    c.save(); c.translate(h.x, h.y); c.rotate(h.a);
    const lengua = Math.sin(this.t * 5) > 0.6 && !this.boca;
    if (lengua) { c.strokeStyle = '#e6334a'; c.lineWidth = 3; c.beginPath(); c.moveTo(R, 0); c.lineTo(R + 15, 0); c.lineTo(R + 21, -5); c.moveTo(R + 15, 0); c.lineTo(R + 21, 5); c.stroke(); }
    c.fillStyle = this.tono; c.beginPath(); c.ellipse(4, 0, R * 1.3, R * 1.16, 0, 0, 6.3); c.fill(); this.tinta(c, 3.6); c.fillStyle = 'rgba(255,255,255,.3)'; c.beginPath(); c.ellipse(0, 0, R * 0.95, R * 0.3, 0, 0, 6.3); c.fill();
    if (this.boca > 0.2) { c.fillStyle = '#7a2340'; c.beginPath(); c.moveTo(R * 0.4, 0); c.arc(R * 0.4, 0, R * 0.9, -0.6 * this.boca, 0.6 * this.boca); c.fill(); }
    [-1, 1].forEach((s) => { this.circulo(c, R * 0.35, s * R * 0.62, R * 0.42, '#fff'); this.tinta(c, 2.4); if (this.marea > 0) { c.strokeStyle = '#2b2350'; c.lineWidth = 2.5; c.beginPath(); c.arc(R * 0.4, s * R * 0.62, R * 0.2, this.t * 9, this.t * 9 + 4.6); c.stroke(); } else this.circulo(c, R * 0.5, s * R * 0.6, R * 0.23, '#2b2350'); });
    c.restore();
    if (this.dedo && !this.acabado && d > 20) { c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 3; c.beginPath(); c.arc(mx, my, 13 + Math.sin(this.t * 6) * 2, 0, 6.3); c.stroke(); }
  }
}
