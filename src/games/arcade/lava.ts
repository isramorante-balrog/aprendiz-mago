import { fx } from '../../audio/efectos';
import { tacto } from '../../core/haptica';
import type { Carga } from '../../core/retos';
import { azarFijo, limita, suave } from '../../scenes/base';
import { Juego, dist, pintaArte, type Gesto } from './base';

interface Piedra { q: Carga; x: number; y: number; hunde: number }
/** ¡El piso es lava! Salta de piedra en piedra siguiendo las sílabas. */
export class Lava extends Juego {
  private filas: Piedra[][] = [];
  private en0: [number, number] = [0, 0];
  private salto: { de: [number, number]; a: Piedra; k: number; ok: boolean; vuelve: boolean } | null = null;
  private cam = 0;
  private forma = '';
  protected remate = 2.2;
  private agua = Math.abs(this.aj.semilla) % 3;
  private get v() { return this.H > this.W; }
  private get r() { return Math.min(44, this.W * 0.12, (this.H - this.techo) * 0.128); }
  private get paso() { return this.v ? 128 : Math.max(120, this.W * 0.27); }
  /** Avance principal: hacia arriba en vertical y a la derecha en horizontal. */
  private fila(i: number) {
    while (this.filas.length <= i) {
      const k = this.filas.length;
      const { reto } = this;
      const buena = reto.orden ? reto.buenas[k] : reto.buenas[Math.floor(Math.random() * reto.buenas.length)];
      const otras = [...reto.malas, ...(reto.orden ? reto.buenas.filter((b) => b.t !== buena.t) : [])].sort(() => Math.random() - 0.5);
      const qs: Carga[] = [buena];
      otras.forEach((q) => { if (qs.length < 3 && !qs.some((z) => z.t === q.t && z.arte === q.arte)) qs.push(q); });
      qs.sort(() => Math.random() - 0.5);
      const n = qs.length;
      this.filas.push(qs.map((q, j) => {
        const u = (j + 0.5) / n;
        const o = (azarFijo(k * 3 + j + this.aj.semilla) - 0.5) * 22;
        return this.v ? { q, x: this.W * u, y: this.H - 118 - (k + 1) * this.paso + o, hunde: 0 } : { q, x: 76 + (k + 1) * this.paso + o, y: this.techo + this.r * 0.7 + (this.H - this.techo - this.r * 1.3) * u, hunde: 0 };
      }));
    }
    return this.filas[i];
  }
  private pant(p: { x: number; y: number }): [number, number] { return this.v ? [p.x, p.y + this.cam] : [p.x - this.cam, p.y]; }
  gesto(): Gesto | null {
    if (this.salto || this.acabado || !this.filas.length) return null;
    const p = this.fila(this.hechos).find((z) => this.esBuena(z.q));
    return p ? { tipo: 'toque', pts: [this.pant(p)] } : null;
  }
  abajo(x: number, y: number) {
    if (this.salto || this.acabado || !this.filas.length) return;
    const p = this.fila(this.hechos).find((z) => dist(...this.pant(z), x, y) < this.r * 1.25);
    if (!p) return;
    this.salto = { de: this.en0, a: p, k: 0, ok: this.esBuena(p.q), vuelve: false };
    fx.boing(); tacto.leve();
  }
  protected escena(c: CanvasRenderingContext2D, dt: number) {
    const { W, H, v, r } = this;
    if (this.forma !== `${v}`) { this.forma = `${v}`; this.filas = []; for (let i = 0; i <= this.hechos; i++) this.fila(Math.min(i, this.reto.cuantos - 1)); this.en0 = v ? [W / 2, H - 100] : [58, (H + this.techo) / 2]; if (this.hechos) { const p = this.filas[this.hechos - 1].find((z) => z.q.t === this.reto.buenas[this.hechos - 1]?.t); if (p) this.en0 = [p.x, p.y]; } }
    const T = [['#ff5a2b', '#ff8a2b', '#ffc72e', '#5a3a4a', '#7a5262'], ['#7a3fd6', '#9b5cf0', '#e08aff', '#3a3f6a', '#56609a'], ['#e0458a', '#ff6fa8', '#ffb0d0', '#7a5a40', '#a8815c']][this.agua];
    this.cielo(c, T[0], T[0]); c.fillStyle = T[0]; c.fillRect(-20, this.piso - 5, W + 40, H);
    // Olas de lava
    for (let i = 0; i < H / 34 + 1; i++) { c.strokeStyle = i % 2 ? T[1] : T[2] + '66'; c.lineWidth = i % 2 ? 11 : 5; c.beginPath(); for (let x = -20; x <= W + 20; x += 20) c.lineTo(x, i * 34 + Math.sin(x * 0.03 + this.t * (1 + (i % 3) * 0.3) + i * 2 - this.cam * (v ? 0 : 0.03)) * 7 + (v ? (this.cam * 0.5) % 68 - 68 : 0)); c.stroke(); }
    for (let i = 0; i < 8; i++) { const k = (this.t * 0.5 + azarFijo(i)) % 1; const n = Math.floor(this.t * 0.5 + azarFijo(i)); this.circulo(c, azarFijo(i + n * 7) * W, this.techo + azarFijo(i * 3 + n) * H, k * 13, `rgba(255,240,180,${0.5 * (1 - k)})`); }
    const meta = this.hechos ? (v ? H * 0.68 - this.en0[1] : this.en0[0] - W * 0.2) : 0;
    this.cam += (Math.max(0, meta) - this.cam) * Math.min(1, dt * 3);
    const roca = (x: number, y: number, q: number, s: number) => { c.fillStyle = T[2]; c.beginPath(); c.ellipse(x, y + 9, q * 1.24, q * 0.92, 0, 0, 6.3); c.globalAlpha = 0.55 + 0.2 * Math.sin(this.t * 4 + s); c.fill(); c.globalAlpha = 1; c.fillStyle = T[3]; c.beginPath(); for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.283; const d = q * (1 + 0.12 * azarFijo(i + s * 9)); c.lineTo(x + Math.cos(a) * d * 1.12, y + 6 + Math.sin(a) * d * 0.88); } c.fill(); c.fillStyle = T[4]; c.beginPath(); for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.283; const d = q * (0.96 + 0.12 * azarFijo(i + s * 9)); c.lineTo(x + Math.cos(a) * d * 1.08, y - 2 + Math.sin(a) * d * 0.8); } c.fill(); };
    // Salida y llegada
    const [ix, iy] = this.pant(v ? { x: W / 2, y: H - 100 } : { x: 58, y: (H + this.techo) / 2 });
    roca(ix, iy, r * 1.15, 3);
    const fin = this.reto.cuantos;
    const [fx2, fy] = this.pant(v ? { x: W / 2, y: H - 118 - (fin + 1) * this.paso } : { x: 76 + (fin + 1) * this.paso, y: (H + this.techo) / 2 });
    roca(fx2, fy, r * 1.7, 5); pintaArte(c, 'cofre', fx2, fy - 26, 74);
    if (!this.acabado) this.fila(Math.min(this.hechos + 1, fin - 1));
    this.filas.forEach((f, i) => f.forEach((p) => {
      const [x, y] = this.pant(p);
      if (x < -90 || x > W + 90 || y < -90 || y > H + 90) return;
      const viejo = i < this.hechos && !this.esPaso(i, p);
      p.hunde += ((viejo ? 1 : this.salto?.a === p && !this.salto.ok ? 0.55 : 0) - p.hunde) * Math.min(1, dt * 5);
      if (p.hunde > 0.95) return;
      c.globalAlpha = (1 - p.hunde) * (i > this.hechos ? 0.45 : 1);
      const fl = Math.sin(this.t * 2 + p.x) * 2.5 + p.hunde * 24;
      if (this.ayuda && i === this.hechos && this.esBuena(p.q)) this.halo(c, x, y + fl, r * 1.1);
      roca(x, y + fl, r, p.x % 7);
      if (i >= this.hechos) { this.caja(c, x - r * 0.82, y + fl - r * 0.62, r * 1.64, r * 1.16, r * 0.3, '#fffdf5'); this.carga(c, p.q, x, y + fl - r * 0.05, r * 0.72, undefined, undefined, r * 1.5); }
      c.globalAlpha = 1;
    }));
    // Avatar
    let [x, y] = this.en0;
    let giro = 0;
    if (this.salto) {
      const s = this.salto;
      s.k += dt * (s.vuelve ? 1.7 : 2.1);
      const k = suave(limita(s.k));
      const [a, b]: [number, number][] = s.vuelve ? [[s.a.x, s.a.y], s.de] : [s.de, [s.a.x, s.a.y]];
      x = a[0] + (b[0] - a[0]) * k; y = a[1] + (b[1] - a[1]) * k - Math.sin(k * Math.PI) * 58; giro = s.vuelve ? -k * 6.283 : 0;
      if (s.k >= 1) {
        if (s.ok) { this.en0 = [s.a.x, s.a.y]; this.salto = null; fx.pisada(); const [px, py] = this.pant(s.a); this.ps.emitir(10, px, py, { f: 'humo', c: '#fff', vel: 90, tam: 6 }); this.acerto(s.a.q, px, py - 20); }
        else if (!s.vuelve) { s.vuelve = true; s.k = 0; fx.crujido(); const [px, py] = this.pant(s.a); this.ps.emitir(18, px, py, { c: [T[1], T[2]], vel: 200, abre: 1.6, tam: 6 }); this.erro(s.a.q); }
        else this.salto = null;
      }
    } else if (this.acabado) { this.fk = Math.min(1, this.fk + dt * 1.3); const k = suave(this.fk); const m = v ? [W / 2, H - 118 - (fin + 1) * this.paso + 14] : [76 + (fin + 1) * this.paso - 34, (H + this.techo) / 2]; x += (m[0] - x) * k; y += (m[1] - y) * k - Math.sin(k * Math.PI) * 60 - (k >= 1 ? Math.abs(Math.sin(this.t * 7)) * 14 : 0); if (k >= 1 && !this.abierto) { this.abierto = true; fx.cofre(); this.ps.emitir(40, fx2, fy - 40, { f: 'estrella', c: ['#ffc72e', '#fff3b0'], vel: 300, abre: 1.8, tam: 8 }); } this.cam += ((v ? H * 0.5 - (H - 118 - (fin + 1) * this.paso) : 76 + (fin + 1) * this.paso - W * 0.6) - this.cam) * dt * 2.4; }
    const [px, py] = this.pant({ x, y });
    this.avatar(c, px, py + 6, Math.min(80, r * 2), { giro });
  }
  private fk = 0;
  private abierto = false;
  private esPaso(i: number, p: Piedra) { return this.reto.orden ? p.q.t === this.reto.buenas[i].t : this.esBuena(p.q); }
}
