import { fx } from '../../audio/efectos';
import { tacto } from '../../core/haptica';
import type { Carga } from '../../core/retos';
import { azarFijo, suave } from '../../scenes/base';
import { Juego, COL, dist, type Gesto } from './base';

interface Ing { q: Carga; hx: number; hy: number; x: number; y: number; r: number; /** -1 en su lugar, 0..1 cayendo a la olla */ cae: number; vuelve: number; nace: number }

/** La Olla Mágica: lo que empieza igual se cocina junto y sale la letra gigante. */
export class Olla extends Juego {
  private ings: Ing[] = [];
  private toma: Ing | null = null;
  private forma = '';
  private color = '#58c98a';
  private hervor = 0;
  private golpeO = 0;
  private cocina = -1;
  protected remate = 4.1;

  private get ox() { return this.H > this.W ? this.W / 2 : this.W * 0.72; }
  private get oy() { return this.piso + 20; }
  private get R() { return Math.min(this.W * 0.2, this.H * 0.27, 96); }
  private acomoda() {
    const v = this.H > this.W;
    if (this.forma === `${v}`) return;
    this.forma = `${v}`;
    const falta = this.reto.cuantos - this.hechos;
    if (!this.ings.length) {
      const buenas = [...this.reto.buenas].sort(() => Math.random() - 0.5).slice(0, falta);
      while (buenas.length < falta) buenas.push(this.reto.buenas[buenas.length % this.reto.buenas.length]);
      const malas = [...this.reto.malas].sort(() => Math.random() - 0.5).slice(0, Math.max(3, (v ? 9 : 8) - falta));
      this.ings = [...buenas, ...malas].sort(() => Math.random() - 0.5).map((q) => ({ q, hx: 0, hy: 0, x: 0, y: 0, r: 34, cae: -1, vuelve: 0, nace: 0 }));
    }
    const cols = v ? 3 : Math.ceil(this.ings.length / 2);
    const w = v ? this.W : this.W * 0.48;
    const f = Math.ceil(this.ings.length / cols);
    const alto = v ? Math.min(this.H * 0.46, 330) : this.H - this.techo - 12;
    this.ings.forEach((g, i) => {
      g.r = Math.min(w / cols, alto / f) * 0.42;
      g.hx = (v ? 0 : 10) + (w / cols) * ((i % cols) + 0.5);
      g.hy = this.techo + (alto / f) * (Math.floor(i / cols) + 0.5) + (v ? 6 : 0);
      g.x = g.hx; g.y = g.hy;
    });
  }
  gesto(): Gesto | null {
    const g = this.ings.find((x) => x.cae < 0 && x.vuelve <= 0 && this.esBuena(x.q));
    if (!g || this.toma) return null;
    const b: [number, number] = [this.ox, this.oy - this.R * 1.25];
    return { tipo: 'arrastre', pts: [[g.hx, g.hy], [(g.hx + b[0]) / 2, Math.min(g.hy, b[1]) - 10], b] };
  }
  abajo(x: number, y: number) {
    if (this.acabado) return;
    const g = this.ings.filter((i) => i.cae < 0).sort((a, b) => dist(a.x, a.y, x, y) - dist(b.x, b.y, x, y))[0];
    if (!g || dist(g.x, g.y, x, y) > g.r * 1.4) return;
    this.toma = g; g.vuelve = 0; fx.toma(); tacto.leve();
    this.avisos.elige?.(g.q);
  }
  mueve(x: number, y: number) { if (this.toma) { this.toma.x = x; this.toma.y = y - 8; } }
  arriba(x: number, y: number) {
    const g = this.toma;
    this.toma = null;
    if (!g) return;
    if (dist(x, y, this.ox, this.oy - this.R) < this.R * 1.5) {
      if (this.esBuena(g.q)) g.cae = 0;
      else { fx.boing(); g.vuelve = 1; this.ps.emitir(12, this.ox, this.oy - this.R * 1.1, { f: 'burbuja', c: this.color, vel: 210, abre: 1.4, tam: 7 }); this.erro(g.q); }
    } else g.vuelve = 0.4;
  }
  protected alGanar() { this.cocina = 0; }
  protected escena(c: CanvasRenderingContext2D, dt: number) {
    this.acomoda();
    this.fondo(c, 'torre');
    const { ox, oy, R } = this;
    const v = this.H > this.W;
    // Repisa de ingredientes
    {
      const x = v ? 8 : 6; const w = v ? this.W - 16 : this.W * 0.5; const al = (v ? Math.min(this.H * 0.46, 330) : this.H - this.techo - 12) + 6;
      c.globalAlpha = 0.92; this.placa(c, x, this.techo - 2, w, al, 16, '#6b4636', 4); c.globalAlpha = 1;
      const f = Math.ceil(this.ings.length / (v ? 3 : 4)) || 1; c.save(); c.beginPath(); c.roundRect(x, this.techo - 2, w, al, 16); c.clip();
      for (let i = 0; i < 9; i++) this.caja(c, x + (w * i) / 9, this.techo, 2, al, 0, 'rgba(43,25,40,.22)');
      for (let i = 0; i < f; i++) { const y = this.techo - 2 + (al * (i + 1)) / f - 9; this.caja(c, x, y, w, 9, 0, '#c98a5c'); this.caja(c, x, y, w, 3, 0, '#efb987'); this.caja(c, x, y + 9, w, 6, 0, 'rgba(30,15,40,.35)'); }
      c.restore();
    }
    // Fuego
    this.resplandor(c, ox, oy, R * 2.3, '255,150,60', 0.42 + 0.08 * Math.sin(this.t * 11));
    [-1, 1].forEach((s) => { c.save(); c.translate(ox, oy + 6); c.rotate(s * 0.22); this.placa(c, -R * 0.95, -7, R * 1.9, 14, 6, '#8a5c40', 3); c.restore(); });
    for (let i = 0; i < 7; i++) { const h = R * (0.36 + 0.16 * Math.sin(this.t * 13 + i * 2)); const x = ox + (i - 3) * R * 0.24; c.fillStyle = i % 2 ? '#ff8a2b' : '#ffc72e'; c.beginPath(); c.moveTo(x - 9, oy); c.quadraticCurveTo(x - 9, oy - h * 0.6, x, oy - h); c.quadraticCurveTo(x + 9, oy - h * 0.6, x + 9, oy); if (i % 2) this.tinta(c, 3, '#c9321a'); c.fill(); }
    // Olla
    if (this.cocina >= 0) this.cocina += dt;
    const k = this.cocina;
    const tiembla = k > 0.5 && k < 1.9 ? Math.sin(this.t * 55) * 4 * suave((k - 0.4) * 1.4) : 0;
    const by = oy - R * 0.18;
    c.save();
    c.translate(ox + tiembla, by);
    c.fillStyle = '#3a3550'; c.beginPath(); c.moveTo(-R, -R * 0.95); c.bezierCurveTo(-R * 1.25, R * 0.22, R * 1.25, R * 0.22, R, -R * 0.95); c.fill(); this.tinta(c, 4.5); c.save(); c.clip(); c.fillStyle = 'rgba(20,12,40,.35)'; c.beginPath(); c.ellipse(R * 0.25, R * 0.1, R * 1.2, R * 0.6, -0.2, 0, 6.3); c.fill(); c.restore();
    c.fillStyle = 'rgba(255,255,255,.12)'; c.beginPath(); c.ellipse(-R * 0.62, -R * 0.45, R * 0.12, R * 0.34, 0.25, 0, 6.3); c.fill();
    this.estrella(c, 0, -R * 0.36, R * 0.26, '#ffc72e'); this.tinta(c, 2.6);
    c.fillStyle = '#57507a'; c.beginPath(); c.ellipse(0, -R * 0.95, R * 1.06, R * 0.25, 0, 0, 6.3); c.fill(); this.tinta(c, 4);
    c.fillStyle = this.color; c.beginPath(); c.ellipse(0, -R * 0.95, R * 0.9, R * 0.17, 0, 0, 6.3); c.fill(); this.tinta(c, 2.6);
    for (let i = 0; i < 5; i++) { const q = (this.t * 0.9 + i * 0.2) % 1; this.circulo(c, (azarFijo(i + Math.floor(this.t * 0.9 + i * 0.2)) - 0.5) * R * 1.3, -R * 0.95 - q * 9, 3 + q * 5, 'rgba(255,255,255,.4)'); }
    if (k >= 0 && k < 2) { const baja = suave(k / 0.45); const y = -R * 0.95 - (1 - baja) * 150 - Math.abs(tiembla) * 1.5; c.fillStyle = '#4a4468'; c.beginPath(); c.ellipse(0, y, R * 1.05, R * 0.46, 0, Math.PI, 0); c.closePath(); c.fill(); this.tinta(c, 4); this.circulo(c, 0, y - R * 0.5, 9, '#ffc72e'); this.tinta(c, 3); }
    c.restore();
    // El aprendiz revuelve la poción y brinca con cada ingrediente
    { const h = v ? Math.min(150, R * 1.6) : Math.min(104, R * 1.5); const x = v ? ox - R * 1.5 : Math.min(this.W - h * 0.3, ox + R * 1.42); this.sombra(c, x, oy + 10, h * 0.32, 0.35); this.avatar(c, x, oy + 10, h, { voltear: !v, pose: this.golpeO > 0 || k > 2 ? 'brinca' : 'quieto' }); this.golpeO = Math.max(0, this.golpeO - dt); }
    this.hervor -= dt;
    if (this.hervor <= 0) { this.hervor = 0.4; this.ps.emitir(1, ox + (Math.random() - 0.5) * R, by - R, { f: 'humo', c: '#fff', vel: 40, abre: 0.6, tam: 7 }); }
    this.en2(k, 0.5, 'a', () => fx.pieza()); [0.75, 1, 1.25, 1.5, 1.75].forEach((s, i) => this.en2(k, s, `n${i}`, () => { fx.trazo(i / 5); tacto.leve(); }));
    this.en2(k, 2, 'p', () => { fx.boom(); fx.fanfarria(); tacto.fuerte(); this.sacude = 1; this.ps.emitir(60, ox, by - R, { f: 'estrella', vel: 380, abre: 2.2, tam: 9, vida: 1.5 }); });
    // Lo que sale de la olla: la letra en grande
    if (k > 2) {
      const s = suave((k - 2) / 0.6);
      const x = ox + (this.W / 2 - ox) * s;
      const y = by - R - (by - R - this.H * 0.47) * s;
      const q = Math.min(this.W, this.H) * 0.34 * s * (1 + 0.04 * Math.sin(this.t * 6));
      this.resplandor(c, x, y, q * 2.2, '255,236,140', 0.95);
      c.save(); c.translate(x, y); c.rotate(this.t * 0.4); for (let i = 0; i < 10; i++) { c.rotate(Math.PI / 5); c.fillStyle = 'rgba(255,240,170,.3)'; c.beginPath(); c.moveTo(0, 0); c.lineTo(-13, -q * 1.9); c.lineTo(13, -q * 1.9); c.fill(); } c.restore();
      this.carga(c, { t: this.reto.lema }, x, y, q, '#e6455a', '#fff');
    }
    this.ings.forEach((g, i) => {
      if (g.cae >= 1 || (k > 0.6 && g.cae < 0)) return;
      if (k < 0) g.nace = Math.min(1, g.nace + dt * (2.2 - i * 0.12));
      if (g.cae >= 0) {
        g.cae = Math.min(1, g.cae + dt * 3);
        g.x += (ox - g.x) * 0.25;
        g.y = g.y + (by - R * 0.9 - g.y) * 0.3;
        if (g.cae >= 1) { fx.gota(); fx.energia(); this.color = COL[(this.hechos * 3 + 2) % COL.length]; this.ps.emitir(22, ox, by - R, { f: 'burbuja', c: this.color, vel: 250, abre: 1.3, tam: 8 }); this.golpeO = 0.68; this.acerto(g.q, ox, by - R * 1.2); }
      } else if (g !== this.toma) {
        if (g.vuelve > 0) g.vuelve = Math.max(0, g.vuelve - dt * 1.6);
        g.x += (g.hx - g.x) * Math.min(1, dt * 9); g.y += (g.hy - g.y) * Math.min(1, dt * 9);
      }
      const salto = g.vuelve > 0 ? Math.sin(g.vuelve * Math.PI) * 30 : 0;
      const e = suave(g.nace) * (g === this.toma ? 1.2 : 1) * (g.cae >= 0 ? 1 - g.cae * 0.7 : 1);
      const fl = Math.sin(this.t * 1.8 + i) * 3;
      if (g !== this.toma && g.cae < 0) this.sombra(c, g.x, g.hy + g.r * 1.02, g.r * 0.8, 0.3);
      if (this.ayuda && this.esBuena(g.q) && g.cae < 0) this.halo(c, g.x, g.y + fl, g.r);
      if (k >= 0 && g.cae < 0) { g.nace = Math.max(0, g.nace - dt * 5); if (!g.nace) return; }
      this.ficha(c, g.q, g.x, g.y - salto + fl, g.r * 1.02 * e, g === this.toma ? '#7ff0ff' : '#ffc72e', 0.8);
    });
  }
  private hechosK = new Set<string>();
  private en2(k: number, s: number, id: string, f: () => void) { if (k >= s && !this.hechosK.has(id)) { this.hechosK.add(id); f(); } }
}
