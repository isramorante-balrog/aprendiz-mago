import { fx } from '../../audio/efectos';
import { tacto } from '../../core/haptica';
import type { Carga } from '../../core/retos';
import { suave } from '../../scenes/base';
import { Juego, COL, dist, pintaArte, type Gesto } from './base';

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
      this.bl.push({ q: this.saca(!this.bl.some((b) => this.esBuena(b.q))), x: p[0], y: p[1], nace: 0, f });
    });
    if (!this.acabado && !this.bl.some((b) => this.esBuena(b.q))) { this.bl[Math.floor(Math.random() * this.bl.length)].q = this.saca(true); }
    this.bl.forEach((b) => { [b.x, b.y] = L[b.f]; });
  }
  /** El dedo se pone del lado contrario al que debe ir el globo. */
  gesto(): Gesto | null {
    const b = this.bl.filter((z) => z.nace > 0.7 && this.esBuena(z.q)).sort((p, q) => dist(p.x, p.y, this.g.x, this.g.y) - dist(q.x, q.y, this.g.x, this.g.y))[0];
    if (!b || this.g.vy < -40) return null;
    const a = Math.atan2(b.y - this.g.y, b.x - this.g.x);
    return { tipo: 'toque', pts: [[this.g.x - Math.cos(a) * this.R * 0.7, this.g.y - Math.sin(a) * this.R * 0.7]] };
  }
  abajo(x: number, y: number) {
    if (this.acabado) return;
    const d = dist(x, y, this.g.x, this.g.y);
    if (d > this.R * 2.1) return;
    let a = d < 6 ? -Math.PI / 2 : Math.atan2(this.g.y - y, this.g.x - x);
    // Siempre sube, aunque se toque por arriba
    if (Math.sin(a) > -0.3) a = Math.cos(a) >= 0 ? -0.5 : Math.PI + 0.5;
    const f = 300;
    this.g.vx = Math.cos(a) * f; this.g.vy = Math.sin(a) * f; this.g.apl = 1;
    fx.boing(); tacto.medio();
    this.ps.emitir(8, x, y, { f: 'estrella', vel: 130, tam: 5 });
  }
  protected escena(c: CanvasRenderingContext2D, dt: number) {
    const { W, piso, g, R } = this;
    if (!this.inicia) { this.inicia = true; g.x = W / 2; g.y = this.H * 0.56; }
    this.poblar();
    // Sala de la casa
    this.cielo(c, '#ffe3bd', '#ffd3a8');
    for (let x = -10; x < W + 40; x += 44) this.caja(c, x, 0, 20, piso, 0, 'rgba(255,255,255,.22)');
    const v = this.H > W;
    this.caja(c, W * 0.5 - 60, piso - (v ? 300 : 170), 120, 84, 8, '#fff'); this.caja(c, W * 0.5 - 53, piso - (v ? 293 : 163), 106, 70, 4, '#9fdcf5'); this.circulo(c, W * 0.5 + 28, piso - (v ? 270 : 142), 11, '#fff3b0'); this.caja(c, W * 0.5 - 2.5, piso - (v ? 293 : 163), 5, 70, 0, '#fff');
    this.suelo(c, '#c98a5c', '#9a6038');
    c.fillStyle = '#ef6f7f'; c.beginPath(); c.ellipse(W / 2, piso + 26, W * 0.36, 17, 0, 0, 6.3); c.fill(); c.strokeStyle = '#ffd0b0'; c.lineWidth = 4; c.stroke();
    pintaArte(c, 'sofá', W * 0.14, piso - 22, 92); pintaArte(c, 'perro', W * 0.88, piso - 20 - Math.abs(Math.sin(this.t * 5)) * (g.vy < 0 ? 10 : 2), 76, { voltear: true });
    // Física de globo: cae lento, flota
    if (!this.acabado) {
      g.vy += (g.vy < 0 ? 210 : 62) * dt; g.vy = Math.min(g.vy, this.tocado ? 74 : 9); g.vx *= 1 - dt * 0.9; if (this.tocado || this.t > 0.6) { g.x += g.vx * dt; g.y += g.vy * dt; }
      if (g.x < R) { g.x = R; g.vx = Math.abs(g.vx) * 0.8; } if (g.x > W - R) { g.x = W - R; g.vx = -Math.abs(g.vx) * 0.8; }
      if (g.y < this.techo * 0.8 + R * 0.5) { g.y = this.techo * 0.8 + R * 0.5; g.vy = Math.abs(g.vy) * 0.3; }
      if (g.y > piso + 14 - R) { g.y = piso + 14 - R; g.vy = -250; g.vx += (W / 2 - g.x) * 0.4; this.pies = 1; fx.suave(); this.ps.emitir(10, g.x, piso + 14, { f: 'humo', c: '#fff', vel: 80, tam: 5 }); }
    } else { g.y += (this.H * 0.45 - g.y) * dt * 3; g.x += (W / 2 - g.x) * dt * 3; }
    this.pies = Math.max(0, this.pies - dt * 1.2);
    // El avatar corre debajo del globo, como en el juego de verdad
    this.quieto += (g.x - this.quieto) * Math.min(1, dt * 2.6);
    const ax = this.quieto || g.x;
    this.sombra(c, ax, piso + 24, 26);
    this.avatar(c, ax, piso + 24 - Math.abs(Math.sin(this.t * 8)) * 5 - this.pies * 16, Math.min(84, this.H * 0.25), { giro: (g.x - ax) * 0.002, voltear: g.x < ax });
    this.bl = this.bl.filter((b) => {
      b.nace = Math.min(1, b.nace + dt * 2.4);
      const r = R * 0.92 * suave(Math.max(0, b.nace));
      if (b.nace <= 0) return true;
      const y = b.y + Math.sin(this.t * 1.7 + b.f * 2) * 5;
      c.strokeStyle = 'rgba(120,70,40,.5)'; c.lineWidth = 2; c.beginPath(); c.moveTo(b.x, -10); c.lineTo(b.x, y - r); c.stroke();
      if (this.ayuda && this.esBuena(b.q)) this.halo(c, b.x, y, r * 1.1);
      this.estrella(c, b.x, y, r * 1.45, '#ffc72e', Math.sin(this.t + b.f) * 0.1); this.circulo(c, b.x, y, r * 0.86, '#fffdf5');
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
    c.fillStyle = this.color; c.beginPath(); c.moveTo(0, R * 1.15); c.bezierCurveTo(-R * 0.4, R * 1.02, -R * 1.05, R * 0.4, -R, -R * 0.15); c.bezierCurveTo(-R * 0.94, -R * 1.3, R * 0.94, -R * 1.3, R, -R * 0.15); c.bezierCurveTo(R * 1.05, R * 0.4, R * 0.4, R * 1.02, 0, R * 1.15); c.fill();
    c.beginPath(); c.moveTo(-6, R * 1.24); c.lineTo(0, R * 1.08); c.lineTo(6, R * 1.24); c.fill();
    c.fillStyle = 'rgba(30,20,70,.13)'; c.beginPath(); c.ellipse(R * 0.3, R * 0.2, R * 0.62, R * 0.78, 0.4, 0, 6.3); c.fill(); c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.ellipse(-R * 0.44, -R * 0.55, R * 0.14, R * 0.27, 0.5, 0, 6.3); c.fill();
    const asusta = g.vy > 55 && g.y > this.H * 0.55;
    [-1, 1].forEach((s) => { this.circulo(c, s * R * 0.32, -R * 0.08, R * (asusta ? 0.2 : 0.14), '#fff'); this.circulo(c, s * R * 0.32, -R * 0.06, R * 0.11, '#2b2350'); });
    c.fillStyle = '#7a2340'; c.beginPath(); if (asusta) c.ellipse(0, R * 0.34, R * 0.12, R * 0.17, 0, 0, 6.3); else c.arc(0, R * 0.2, R * 0.22, 0, Math.PI); c.fill();
    c.restore();
  }
}
