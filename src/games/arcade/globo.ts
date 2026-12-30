import { fx } from '../../audio/efectos';
import { tacto } from '../../core/haptica';
import type { Carga } from '../../core/retos';
import { limita, suave } from '../../scenes/base';
import { Juego, COL, dist, type Gesto } from './base';

interface Blanco { q: Carga; x: number; y: number; nace: number; f: number }
/** ¡Que no caiga! Se golpea el globo hacia arriba para tocar las letras correctas. */
export class Globo extends Juego {
  private g = { x: 0, y: 0, vx: 0, vy: 0, apl: 0, giro: 0 };
  private bl: Blanco[] = [];
  private inicia = false;
  private pies = 0;
  private quieto = 0;
  protected remate = 1.5;
  private color = COL[Math.abs(this.aj.semilla) % COL.length];
  private get R() { return Math.min(42, this.W * 0.11, this.H * 0.13); }
  private lugares(): [number, number][] {
    const v = this.H > this.W;
    const y = this.techo + this.R * 0.9;
    return v ? [[0.2, y], [0.8, y + 20], [0.5, y + 74], [0.18, y + 150], [0.82, y + 164]].map(([a, b]) => [a * this.W, b]) : [[0.12, y + 40], [0.31, y], [0.5, y + 16], [0.69, y], [0.88, y + 40]].map(([a, b]) => [a * this.W, b]);
  }
  private poblar() {
    const L = this.lugares();
    L.forEach((p, f) => {
      if (this.bl.some((b) => b.f === f) || this.acabado) return;
      // La estrella nueva tarda en salir y la buena aparece lejos del globo
      this.bl.push({ q: this.saca(false), x: p[0], y: p[1], nace: this.hechos ? -1.3 : 0, f });
    });
    if (!this.acabado && !this.bl.some((b) => this.esBuena(b.q))) { const L2 = this.bl.map((b) => ({ b, d: dist(L[b.f][0], L[b.f][1], this.g.x, this.g.y) + Math.random() * 60 })).sort((p, q) => q.d - p.d); const b = L2[this.inicia ? 0 : Math.floor(Math.random() * L2.length)].b; b.q = this.saca(true); b.nace = Math.min(b.nace, 0); }
    this.bl.forEach((b) => { [b.x, b.y] = L[b.f]; });
  }
  /** El dedo se pone del lado contrario al que debe ir el globo. */
  gesto(): Gesto | null {
    const b = this.bl.filter((z) => z.nace > 0.7 && this.esBuena(z.q)).sort((p, q) => dist(p.x, p.y, this.g.x, this.g.y) - dist(q.x, q.y, this.g.x, this.g.y))[0];
    if (!b || this.g.vy < -40 || this.g.vy > 90) return null;
    const a = Math.atan2(b.y - this.g.y, b.x - this.g.x);
    return { tipo: 'toque', pts: [[this.g.x - Math.cos(a) * this.R * 0.7, this.g.y - Math.sin(a) * this.R * 0.7]] };
  }
  abajo(x: number, y: number) {
    if (this.acabado) return;
    const d = dist(x, y, this.g.x, this.g.y);
    if (d > this.R * 2.1) return;
    let a = d < 6 ? -Math.PI / 2 : Math.atan2(this.g.y - y, this.g.x - x);
    // Tocarlo por arriba lo baja despacio, para alcanzar las estrellas de abajo; cerca del piso siempre sube
    const baja = Math.sin(a) > 0.35 && this.g.y < this.piso - this.R * 4.5;
    if (!baja && Math.sin(a) > -0.3) a = Math.cos(a) >= 0 ? -0.5 : Math.PI + 0.5;
    const f = baja ? 170 : 300;
    this.g.vx = Math.cos(a) * f; this.g.vy = Math.sin(a) * f; this.g.apl = 1;
    fx.boing(); tacto.medio();
    this.ps.emitir(8, x, y, { f: 'estrella', vel: 130, tam: 5 });
  }
  protected escena(c: CanvasRenderingContext2D, dt: number) {
    const { W, piso, g, R } = this;
    if (!this.inicia) { this.inicia = true; g.x = W / 2; g.y = this.H * 0.56; }
    this.poblar();
    this.fondo(c, 'salon');
    // Física de globo: cae lento, flota
    if (!this.acabado) {
      g.vy += (g.vy < 0 ? 210 : 62 + this.nivel * 40) * dt; g.vy = Math.min(g.vy, this.tocado ? 74 + this.nivel * 42 : 9); g.vx *= 1 - dt * 0.9; if (this.tocado || this.t > 0.6) { g.x += g.vx * dt; g.y += g.vy * dt; }
      if (g.x < R) { g.x = R; g.vx = Math.abs(g.vx) * 0.8; } if (g.x > W - R) { g.x = W - R; g.vx = -Math.abs(g.vx) * 0.8; }
      if (g.y < this.techo * 0.8 + R * 0.5) { g.y = this.techo * 0.8 + R * 0.5; g.vy = Math.abs(g.vy) * 0.3; }
      if (g.y > piso + 14 - R) { g.y = piso + 14 - R; g.vy = -250; g.vx += (W / 2 - g.x) * 0.4; this.pies = 1; fx.suave(); this.ps.emitir(10, g.x, piso + 14, { f: 'humo', c: '#fff', vel: 80, tam: 5 }); }
    } else { g.y += (this.H * 0.45 - g.y) * dt * 3; g.x += (W / 2 - g.x) * dt * 3; }
    this.pies = Math.max(0, this.pies - dt * 1.2);
    // El avatar corre debajo del globo, como en el juego de verdad
    this.quieto += (g.x - this.quieto) * Math.min(1, dt * 2.6);
    const ax = this.quieto || g.x;
    this.sombra(c, ax, piso + 24, 26);
    const lejos = Math.abs(g.x - ax) > 8;
    this.avatar(c, ax, piso + 24 - this.pies * 14, Math.min(104, this.H * 0.3), { pose: this.acabado || this.pies > 0.3 ? 'brinca' : lejos ? 'corre' : 'quieto', voltear: g.x < ax - 3 });
    this.bl = this.bl.filter((b) => {
      b.nace = Math.min(1, b.nace + dt * 2.4);
      const r = R * 0.92 * suave(Math.max(0, b.nace));
      if (b.nace <= 0) return true;
      const y = b.y + Math.sin(this.t * 1.7 + b.f * 2) * 5; b.x += Math.sin(this.t * 0.9 + b.f) * 26 * limita(this.nivel * 2 - 0.5);
      c.strokeStyle = '#ffe9a8'; c.lineWidth = 2; c.beginPath(); c.moveTo(b.x, -10); c.lineTo(b.x, y - r); c.stroke();
      if (this.ayuda && this.esBuena(b.q)) this.halo(c, b.x, y, r * 1.1);
      this.estrella(c, b.x, y, r * 1.45, '#ffc72e', Math.sin(this.t + b.f) * 0.1); this.tinta(c, 3.2); this.circulo(c, b.x, y, r * 0.86, '#fffdf5'); this.tinta(c, 2);
      this.carga(c, b.q, b.x, y, r * 0.8);
      if (this.acabado || b.nace < 0.7 || dist(b.x, y, g.x, g.y) > R + r * 0.85) return true;
      const a = Math.atan2(g.y - y, g.x - b.x);
      g.vx = Math.cos(a) * 130; g.vy = Math.sin(a) * 130 + 20; g.x = b.x + Math.cos(a) * (R + r * 0.9); g.y = y + Math.sin(a) * (R + r * 0.9);
      if (this.esBuena(b.q)) { this.acerto(b.q, b.x, y); return false; }
      fx.boing(); this.erro(b.q);
      // Se esconde un momento: así nunca tapa el paso a la correcta
      b.nace = -5;
      return true;
    });
    // Globo
    g.apl = Math.max(0, g.apl - dt * 3);
    g.giro += (g.vx * 0.0016 - g.giro) * Math.min(1, dt * 5);
    c.save(); c.translate(g.x, g.y); c.rotate(g.giro);
    c.strokeStyle = '#fff'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(0, R * 1.2); for (let i = 1; i < 8; i++) c.lineTo(Math.sin(this.t * 4 + i) * 4, R * 1.2 + i * 6); c.stroke();
    c.scale(1 + g.apl * 0.18 * Math.sin(this.t * 30), 1 - g.apl * 0.18 * Math.sin(this.t * 30));
    c.fillStyle = this.color; c.beginPath(); c.moveTo(0, R * 1.15); c.bezierCurveTo(-R * 0.4, R * 1.02, -R * 1.05, R * 0.4, -R, -R * 0.15); c.bezierCurveTo(-R * 0.94, -R * 1.3, R * 0.94, -R * 1.3, R, -R * 0.15); c.bezierCurveTo(R * 1.05, R * 0.4, R * 0.4, R * 1.02, 0, R * 1.15); c.fill(); this.tinta(c, 4);
    c.beginPath(); c.moveTo(-6, R * 1.24); c.lineTo(0, R * 1.08); c.lineTo(6, R * 1.24); c.closePath(); c.fill(); this.tinta(c, 3);
    c.fillStyle = 'rgba(30,20,70,.13)'; c.beginPath(); c.ellipse(R * 0.3, R * 0.2, R * 0.62, R * 0.78, 0.4, 0, 6.3); c.fill(); c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.ellipse(-R * 0.44, -R * 0.55, R * 0.14, R * 0.27, 0.5, 0, 6.3); c.fill();
    const asusta = g.vy > 55 && g.y > this.H * 0.55;
    [-1, 1].forEach((s) => { this.circulo(c, s * R * 0.32, -R * 0.08, R * (asusta ? 0.24 : 0.19), '#fff'); this.tinta(c, 2); this.circulo(c, s * R * 0.32, -R * 0.06, R * 0.11, '#2b2350'); });
    c.fillStyle = '#7a2340'; c.beginPath(); if (asusta) c.ellipse(0, R * 0.34, R * 0.12, R * 0.17, 0, 0, 6.3); else c.arc(0, R * 0.2, R * 0.22, 0, Math.PI); c.fill();
    c.restore();
  }
}
