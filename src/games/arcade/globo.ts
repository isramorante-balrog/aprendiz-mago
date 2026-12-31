import { fx } from '../../audio/efectos';
import { tacto } from '../../core/haptica';
import type { Carga } from '../../core/retos';
import { limita, mezcla, revuelve, suave } from '../../scenes/base';
import { Juego, COL, dist, type Gesto, type Punto } from './base';

type Cx = CanvasRenderingContext2D;
interface Estrella { q: Carga; f: number; x: number; y: number; nace: number; mal: number; col: number; ladea: number }

/**
 * ¡Que no caiga el globo! El niño toca la estrella que eligió y el personaje
 * manda el globo directo hacia ella: el globo pasa por delante de las demás y
 * ellas se hacen a un lado, así que solo cuenta lo que el niño escogió. Entre
 * un golpe y otro el globo baja despacio; si llega abajo, el personaje lo salva
 * de cabeza, sin castigo. Tocar el globo también lo levanta, solo por gusto.
 */
export class Globo extends Juego {
  private g = { x: 0, y: 0, vx: 0, vy: 0, apl: 0, giro: 0 };
  private es: Estrella[] = []; private inicia = false; private salta = 0; private ax = 0; private n = 0; private baraja = 0;
  private va: { a: Estrella; de: Punto; k: number; dura: number; curva: number } | null = null;
  private estela: { x: number; y: number; v: number }[] = []; private ultima = -1;
  protected remate = 1.6;
  private color = COL[Math.abs(this.aj.semilla) % COL.length];
  private get v() { return this.H > this.W; }
  private get R() { return Math.min(44, this.W * 0.12, this.H * 0.125); }
  private get r() { return Math.min(50, this.W * 0.135, this.H * 0.14); }
  private lugares(): Punto[] {
    const { W, r, v } = this; const y = this.techo + r * 1.25;
    return v ? [[W * 0.26, y], [W * 0.75, y + r * 0.7], [W * 0.24, y + r * 3], [W * 0.73, y + r * 3.7]] : [[W * 0.14, y + r * 0.7], [W * 0.38, y], [W * 0.62, y], [W * 0.86, y + r * 0.7]];
  }
  /** Estrellas nuevas en cada turno; la correcta no repite lugar más de dos veces. */
  private reparte() {
    const L = this.lugares(); let f = Math.floor(Math.random() * L.length); if (f === this.ultima) f = (f + 1 + Math.floor(Math.random() * (L.length - 1))) % L.length; this.ultima = f;
    const malas: Carga[] = []; for (let z = 0; malas.length < L.length - 1 && z < 60; z++) { const q = z < 40 ? this.saca(false) : this.reto.malas[z % this.reto.malas.length]; if (!this.esBuena(q) && (z >= 40 || !malas.some((m) => m.t === q.t && m.arte === q.arte))) malas.push(q); }
    const qs = revuelve(malas); this.es = L.map(([x, y], i) => ({ q: i === f ? this.saca(true) : qs.pop() ?? this.reto.malas[0], f: i, x, y, nace: -0.12 * i, mal: 0, col: this.n++, ladea: 0 }));
  }
  gesto(): Gesto | null {
    if (this.va || this.baraja > 0) return null;
    const b = this.es.find((z) => z.nace >= 1 && z.mal <= 0 && this.esBuena(z.q)); return b ? { tipo: 'toque', pts: [[b.x, b.y]] } : null;
  }
  abajo(x: number, y: number) {
    if (this.acabado || this.va || this.baraja > 0) return; const { g, r } = this;
    const b = this.es.filter((z) => z.nace > 0.7 && z.mal <= 0 && dist(z.x, z.y, x, y) < r * 1.75).sort((p, q) => dist(p.x, p.y, x, y) - dist(q.x, q.y, x, y))[0];
    if (b) {
      const d = dist(g.x, g.y, b.x, b.y); this.va = { a: b, de: [g.x, g.y], k: 0, dura: limita(d / 420, 0.5, 0.85), curva: (b.x > g.x ? -1 : 1) * Math.min(70, d * 0.22) };
      this.salta = 1; g.apl = 1; fx.boing(); fx.fiu(); tacto.medio(); this.ps.emitir(12, g.x, g.y + this.R, { f: 'estrella', vel: 170, tam: 6, ang: Math.PI / 2, abre: 1.8 }); return;
    }
    if (dist(x, y, g.x, g.y) < this.R * 1.7) { g.vy = -150; g.vx = limita((g.x - x) * 3, -70, 70); g.apl = 1; fx.boing(); tacto.leve(); this.ps.emitir(5, x, y, { f: 'estrella', vel: 110, tam: 4 }); }
  }
  private pintaEstrella(c: Cx, b: Estrella, dt: number) {
    const { r } = this; const L = this.lugares()[b.f]; b.nace = Math.min(1, b.nace + dt * 2.6); b.mal = Math.max(0, b.mal - dt * 0.9);
    // Las que no fueron elegidas se apartan para dejar pasar al globo
    const lejos = this.va && this.va.a !== b ? dist(b.x, b.y, this.g.x, this.g.y) : 999; const quiere = lejos < r * 3 ? Math.sign(b.x - this.g.x || 1) * (1 - lejos / (r * 3)) : 0; b.ladea += (quiere - b.ladea) * Math.min(1, dt * 9);
    const k = b.nace <= 0 ? 0 : suave(b.nace); const mece = Math.sin(this.t * 1.5 + b.f * 1.9); const amplio = 5 + this.nivel * 9;
    b.x = L[0] + mece * amplio + b.ladea * r * 0.7 + (b.mal > 0 ? Math.sin(this.t * 34) * 7 * b.mal : 0); b.y = mezcla(-r * 2, L[1], k) + Math.cos(this.t * 1.2 + b.f) * 4;
    c.strokeStyle = '#ffe9a8'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(L[0], -10); c.quadraticCurveTo(L[0], b.y * 0.6, b.x, b.y - r); c.stroke();
    if (this.ayuda && this.esBuena(b.q) && k === 1) this.halo(c, b.x, b.y, r * 1.18);
    c.save(); c.translate(b.x, b.y); c.rotate(mece * 0.07 + b.ladea * 0.3); if (b.mal > 0) c.globalAlpha = 0.55;
    c.fillStyle = 'rgba(30,15,60,.25)'; c.beginPath(); c.arc(3, 6, r, 0, 6.3); c.fill(); this.estrella(c, 0, 0, r * 1.5, ['#ffc72e', '#ff9ec0', '#8fdcf5', '#b8e98a'][b.col % 4], 0); this.tinta(c, 3.4); this.circulo(c, 0, 0, r * 0.92, '#fffdf5'); this.tinta(c, 2.2); this.carga(c, b.q, 0, 0, r * 0.86); c.restore();
  }
  private pintaGlobo(c: Cx) {
    const { g, R } = this; c.save(); c.translate(g.x, g.y); c.rotate(g.giro);
    c.strokeStyle = '#fff'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(0, R * 1.2); for (let i = 1; i < 8; i++) c.lineTo(Math.sin(this.t * 4 + i) * 4, R * 1.2 + i * 6); c.stroke();
    c.scale(1 + g.apl * 0.18 * Math.sin(this.t * 30), 1 - g.apl * 0.18 * Math.sin(this.t * 30));
    c.fillStyle = this.color; c.beginPath(); c.moveTo(0, R * 1.15); c.bezierCurveTo(-R * 0.4, R * 1.02, -R * 1.05, R * 0.4, -R, -R * 0.15); c.bezierCurveTo(-R * 0.94, -R * 1.3, R * 0.94, -R * 1.3, R, -R * 0.15); c.bezierCurveTo(R * 1.05, R * 0.4, R * 0.4, R * 1.02, 0, R * 1.15); c.fill(); this.tinta(c, 4);
    c.beginPath(); c.moveTo(-6, R * 1.24); c.lineTo(0, R * 1.08); c.lineTo(6, R * 1.24); c.closePath(); c.fill(); this.tinta(c, 3);
    c.fillStyle = 'rgba(30,20,70,.13)'; c.beginPath(); c.ellipse(R * 0.3, R * 0.2, R * 0.62, R * 0.78, 0.4, 0, 6.3); c.fill(); c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.ellipse(-R * 0.44, -R * 0.55, R * 0.14, R * 0.27, 0.5, 0, 6.3); c.fill();
    const asusta = !this.va && !this.acabado && g.vy > 0 && g.y > this.piso - R * 2.6; const mira = this.va ? Math.atan2(this.va.a.y - g.y, this.va.a.x - g.x) : Math.PI / 2;
    [-1, 1].forEach((s) => { this.circulo(c, s * R * 0.32, -R * 0.08, R * (asusta ? 0.24 : 0.19), '#fff'); this.tinta(c, 2); this.circulo(c, s * R * 0.32 + Math.cos(mira) * R * 0.05, -R * 0.08 + Math.sin(mira) * R * 0.05, R * 0.11, '#2b2350'); });
    c.fillStyle = '#7a2340'; c.beginPath(); if (asusta) c.ellipse(0, R * 0.34, R * 0.12, R * 0.17, 0, 0, 6.3); else c.arc(0, R * 0.2, R * (this.va ? 0.27 : 0.22), 0, Math.PI); c.fill();
    c.restore();
  }
  protected escena(c: Cx, dt: number) {
    const { W, H, piso, g, R } = this; const al = Math.min(112, H * 0.31); const cabeza = piso + 24 - al * 0.96 - R * 1.1;
    if (!this.inicia) { this.inicia = true; g.x = this.ax = W / 2; g.y = mezcla(this.techo, piso, 0.62); this.reparte(); }
    this.fondo(c, 'salon'); const previo = g.x;
    if (this.baraja > 0 && (this.baraja -= dt) <= 0 && !this.acabado) this.reparte();
    if (this.acabado) { g.y += (H * 0.4 + Math.sin(this.t * 3) * 10 - g.y) * dt * 3; g.x += (W / 2 - g.x) * dt * 3; }
    else if (this.va) {
      const w = this.va; w.k = Math.min(1, w.k + dt / w.dura); const e = w.k ** 0.8; const { x: bx, y: by } = w.a; const [x0, y0] = w.de; const mx = (x0 + bx) / 2 + w.curva; const my = Math.max(by, (y0 + by) / 2);
      g.x = (1 - e) ** 2 * x0 + 2 * e * (1 - e) * mx + e * e * bx; g.y = (1 - e) ** 2 * y0 + 2 * e * (1 - e) * my + e * e * by; this.estela.push({ x: g.x, y: g.y, v: 1 });
      if (dist(g.x, g.y, w.a.x, w.a.y) < (R + this.r) * 0.72 || w.k >= 1) {
        const b = w.a; this.va = null; g.vx = Math.sign(W / 2 - g.x || 1) * 70; g.vy = 60; g.apl = 1;
        if (this.esBuena(b.q)) { this.es = this.es.filter((z) => z !== b); this.baraja = 0.75; this.sacude = 0.25; this.ps.emitir(26, b.x, b.y, { f: 'estrella', c: ['#ffd84a', '#ffffff', this.color], vel: 320, tam: 9, vida: 1 }); fx.pop(); this.acerto(b.q, b.x, b.y); }
        else { b.mal = 1; fx.suave(); this.erro(b.q); }
      }
    } else {
      // Cae como un globo de verdad: despacio, y un poco más rápido conforme avanza el juego
      const caida = this.tocado || this.hechos ? 26 + this.nivel * 26 : 5; g.vy += ((g.vy < 0 ? 190 : 60) * dt); g.vy = Math.min(g.vy, g.y < mezcla(this.techo, piso, 0.5) ? caida * 3 : caida); g.vx *= 1 - dt * 1.3; g.x += (g.vx + Math.sin(this.t * 1.3) * 12) * dt; g.y += g.vy * dt;
      if (g.x < R) { g.x = R; g.vx = Math.abs(g.vx); } if (g.x > W - R) { g.x = W - R; g.vx = -Math.abs(g.vx); }
      const tope = this.techo + R; if (g.y < tope) { g.y = tope; g.vy = Math.abs(g.vy) * 0.3; }
      if (g.y > cabeza) { g.y = cabeza; g.vy = -165; g.vx = (W / 2 - g.x) * 0.5; g.apl = 1; this.salta = 1; fx.boing(); this.ps.emitir(8, g.x, g.y + R, { f: 'estrella', vel: 120, tam: 5 }); }
    }
    if (this.baraja > 0) this.es.forEach((b) => { b.nace = Math.max(0.01, b.nace - dt * 4.6); });
    this.es.forEach((b) => this.pintaEstrella(c, b, dt));
    this.estela = this.estela.filter((p) => { p.v -= dt * 2.4; if (p.v <= 0) return false; c.globalAlpha = p.v * 0.5; this.circulo(c, p.x, p.y, R * 0.75 * p.v, this.color); c.globalAlpha = 1; return true; });
    g.apl = Math.max(0, g.apl - dt * 3); g.giro += (limita((g.x - previo) / Math.max(dt, 0.001) * 0.0011, -0.5, 0.5) - g.giro) * Math.min(1, dt * 7);
    // El personaje corre siempre debajo del globo y salta para golpearlo
    this.salta = Math.max(0, this.salta - dt * 1.9); const antes = this.ax; if (!this.va) this.ax += (limita(g.x, al * 0.35, W - al * 0.35) - this.ax) * Math.min(1, dt * 3); const corre = Math.abs(this.ax - antes) > 0.35;
    this.sombra(c, this.ax, piso + 24, 26); this.avatar(c, this.ax, piso + 24 - Math.sin(suave(this.salta) * Math.PI) * 26, al, { pose: this.acabado || this.salta > 0 ? 'brinca' : corre ? 'corre' : 'quieto', voltear: g.x < this.ax - 3 });
    this.pintaGlobo(c);
  }
}
