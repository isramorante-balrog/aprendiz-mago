import { fx } from '../../audio/efectos';
import { tacto } from '../../core/haptica';
import { sonido, type Carga } from '../../core/retos';
import { azarFijo, limita, suave } from '../../scenes/base';
import { Juego, TINTA, dist, pintaArte, type Gesto } from './base';
import { Magma } from './magma';

interface Piedra { q: Carga; x: number; y: number; hunde: number; f: number }
type Cx = CanvasRenderingContext2D;
/** Cada tramo cambia de roca y se pone más difícil: quietas, que navegan y que se hunden. */
const TRAMOS = [
  { lado: '#4a3f56', cara: '#8b7d99', luz: '#b3a6bf', deco: '#5e5270' },
  { lado: '#2d2350', cara: '#6a55b8', luz: '#a08cf0', deco: '#7ff0ff' },
  { lado: '#7a3f1c', cara: '#e0a038', luz: '#ffd97a', deco: '#fff3b0' },
];
const NIVELES = 3;

/** ¡El piso es lava! Tres tramos de piedras hasta llegar al tesoro. */
export class Lava extends Juego {
  private filas: Piedra[][] = [];
  private en0: [number, number] = [0, 0];
  private pisa: Piedra | null = null;
  private salto: { de: [number, number]; a: Piedra; k: number; ok: boolean; vuelve: boolean } | null = null;
  private cam = 0;
  private forma = '';
  private magma = new Magma();
  private letreroK = 2.4;
  private ultimoNivel = 0;
  private brota = { x: 0, y: 0, k: 1.5 };
  protected remate = 2.6;
  private get v() { return this.H > this.W; }
  private get r() { return Math.min(44, this.W * 0.125, (this.H - this.techo) * 0.135); }
  private get paso() { return this.v ? 132 : Math.max(124, this.W * 0.24); }
  private tramo(i: number) { return Math.min(NIVELES - 1, Math.floor((i * NIVELES) / this.reto.cuantos)); }
  /** Avance principal: hacia arriba en vertical y a la derecha en horizontal. */
  private fila(i: number) {
    while (this.filas.length <= i) {
      const k = this.filas.length;
      const { reto } = this;
      const buena = reto.orden ? reto.buenas[k] : reto.buenas[Math.floor(Math.random() * reto.buenas.length)];
      const otras = [...reto.malas, ...(reto.orden ? reto.buenas.filter((b) => sonido(b.t!) !== sonido(buena.t!)) : [])].sort(() => Math.random() - 0.5);
      const qs: Carga[] = [buena];
      otras.forEach((q) => { if (qs.length < 3 && !qs.some((z) => z.t === q.t && z.arte === q.arte)) qs.push(q); });
      qs.sort(() => Math.random() - 0.5);
      const n = qs.length;
      this.filas.push(qs.map((q, j) => {
        const u = (j + 0.5) / n;
        const o = (azarFijo(k * 3 + j + this.aj.semilla) - 0.5) * 26;
        const f = azarFijo(k * 5 + j) * 6.28;
        return this.v ? { q, x: this.W * u, y: this.H - 118 - (k + 1) * this.paso + o, hunde: 0, f } : { q, x: 76 + (k + 1) * this.paso + o, y: this.techo + this.r * 0.7 + (this.H - this.techo - this.r * 1.35) * u, hunde: 0, f };
      }));
    }
    return this.filas[i];
  }
  /** Lugar actual de una piedra: en los tramos difíciles navegan. */
  private lugar(p: Piedra, i: number): { x: number; y: number; baja: number } {
    const n = this.tramo(i);
    if (i < this.hechos || n === 0) return { x: p.x, y: p.y, baja: 0 };
    const d = Math.sin(this.t * (n === 1 ? 1.1 : 0.9) + i) * (this.v ? 13 : 9);
    const x = p.x + (this.v ? d : Math.cos(this.t * 0.8 + p.f) * 9); const y = p.y + (this.v ? Math.cos(this.t * 0.8 + p.f) * 9 : d);
    return { x, y, baja: n === 2 ? limita(Math.sin(this.t * 1.3 + p.f) * 1.5 - 0.7) * 0.55 : 0 };
  }
  private pant(p: { x: number; y: number }): [number, number] { return this.v ? [p.x, p.y + this.cam] : [p.x - this.cam, p.y]; }
  gesto(): Gesto | null {
    if (this.salto || this.acabado || !this.filas.length) return null;
    const p = this.fila(this.hechos).find((z) => this.esBuena(z.q));
    return p ? { tipo: 'toque', pts: [this.pant(this.lugar(p, this.hechos))] } : null;
  }
  abajo(x: number, y: number) {
    if (this.salto || this.acabado || !this.filas.length) return;
    const i = this.hechos;
    const p = this.fila(i).map((z) => ({ z, d: dist(...this.pant(this.lugar(z, i)), x, y) })).sort((a, b) => a.d - b.d)[0];
    if (!p || p.d > this.r * 1.35) return;
    this.salto = { de: this.en0, a: p.z, k: 0, ok: this.esBuena(p.z.q), vuelve: false };
    fx.boing(); tacto.leve();
  }
  /** Roca con caras duras, contorno de tinta y brasas alrededor. */
  private roca(c: Cx, x: number, y: number, q: number, s: number, n: number) {
    const T = TRAMOS[n];
    const lados = n === 2 ? 4 : 9;
    const borde = (rx: number, ry: number, dy: number) => { c.beginPath(); for (let i = 0; i < lados; i++) { const a = (i / lados) * 6.283 + (n === 2 ? 0.785 : 0.2); const d = q * (n === 2 ? 1.24 : 0.95 + 0.17 * azarFijo(i + s * 9)); c.lineTo(x + Math.cos(a) * d * rx, y + dy + Math.sin(a) * d * ry); } c.closePath(); };
    c.globalAlpha *= 0.75 + 0.2 * Math.sin(this.t * 4 + s);
    borde(1.32, 1.08, 7); c.fillStyle = '#ffd23f'; c.fill();
    c.globalAlpha = 1;
    borde(1.14, 0.9, 9); c.fillStyle = T.lado; c.fill(); this.tinta(c, 3.4);
    borde(1.08, 0.82, -3); c.fillStyle = T.cara; c.fill(); this.tinta(c, 2.6);
    c.save(); borde(1.08, 0.82, -3); c.clip(); c.fillStyle = T.luz; c.beginPath(); c.ellipse(x - q * 0.3, y - q * 0.75, q * 1.05, q * 0.42, -0.25, 0, 6.3); c.fill();
    if (n === 1) for (let i = 0; i < 3; i++) { const a = i * 2.1 + s; const X = x + Math.cos(a) * q * 0.95; const Y = y + Math.sin(a) * q * 0.62; c.fillStyle = T.deco; c.beginPath(); c.moveTo(X, Y - 9); c.lineTo(X + 5, Y); c.lineTo(X, Y + 4); c.lineTo(X - 5, Y); c.fill(); }
    if (n === 2) { c.strokeStyle = T.lado; c.lineWidth = 2; borde(0.86, 0.64, -3); c.stroke(); }
    c.restore();
  }
  protected escena(c: Cx, dt: number) {
    const { W, H, v, r } = this;
    const fin = this.reto.cuantos;
    if (this.forma !== `${v}`) {
      this.forma = `${v}`; this.filas = []; this.pisa = null;
      for (let i = 0; i <= this.hechos; i++) this.fila(Math.min(i, fin - 1));
      this.en0 = v ? [W / 2, H - 100] : [58, (H + this.techo) / 2];
      if (this.hechos) { const p = this.filas[this.hechos - 1].find((z) => this.esPaso(this.hechos - 1, z)); if (p) this.en0 = [p.x, p.y]; }
    }
    // La cámara va a los brincos con el avatar
    const viaje = this.salto && !this.salto.vuelve ? suave(this.salto.k) : 0;
    const px0 = this.salto ? this.salto.de[0] + (this.salto.a.x - this.salto.de[0]) * viaje * (this.salto.ok ? 1 : 0.4) : this.en0[0];
    const py0 = this.salto ? this.salto.de[1] + (this.salto.a.y - this.salto.de[1]) * viaje * (this.salto.ok ? 1 : 0.4) : this.en0[1];
    if (!this.acabado) this.cam += (Math.max(0, v ? H * 0.7 - py0 : px0 - W * 0.22) - this.cam) * Math.min(1, dt * 3.4);
    this.magma.pinta(c, this.t, W, H, v ? 0 : this.cam, v ? -this.cam : 0);
    // Burbujas que revientan
    for (let i = 0; i < 7; i++) {
      const z = this.t * 0.55 + azarFijo(i); const k = z % 1; const n = Math.floor(z);
      const x = azarFijo(i + n * 7) * W; const y = this.techo * 0.5 + azarFijo(i * 3 + n) * H; const R = 6 + azarFijo(i + 40) * 9;
      if (k < 0.7) { const e = suave(k / 0.7) * R; this.circulo(c, x, y, e, '#ff9a2b'); this.tinta(c, 2, '#8e1f1c'); this.circulo(c, x - e * 0.3, y - e * 0.35, e * 0.3, '#fff2a0'); } else { c.strokeStyle = `rgba(255,240,160,${(1 - k) * 3})`; c.lineWidth = 3; c.beginPath(); c.ellipse(x, y, R * (1 + (k - 0.7) * 5), R * (0.6 + (k - 0.7) * 3), 0, 0, 6.3); c.stroke(); }
    }
    // Chispas y, cada tanto, una fuente de lava
    if (Math.random() < dt * 9) this.ps.emitir(1, Math.random() * W, H * (0.4 + Math.random() * 0.6), { c: ['#ffd23f', '#ff8a2b', '#fff2a0'], vel: 60, abre: 0.7, tam: 3.4, g: -50, vida: 1.8 });
    this.brota.k -= dt;
    if (this.brota.k <= 0) { this.brota = { x: v ? (Math.random() < 0.5 ? 8 : W - 8) : Math.random() * W, y: v ? H * (0.2 + Math.random() * 0.6) : (Math.random() < 0.5 ? this.techo : H - 6), k: 2.6 - this.nivel * 1.3 }; this.ps.emitir(22, this.brota.x, this.brota.y, { c: ['#ffd23f', '#ff7a1c', '#e0431a'], vel: 230, abre: 0.8, tam: 8, g: 420, vida: 1.1 }); fx.gota(); }
    // Salida y llegada
    const [ix, iy] = this.pant(v ? { x: W / 2, y: H - 100 } : { x: 58, y: (H + this.techo) / 2 });
    if (ix > -120 && iy < H + 120) this.roca(c, ix, iy, r * 1.2, 3, 0);
    const meta = v ? { x: W / 2, y: H - 118 - (fin + 1) * this.paso } : { x: 76 + (fin + 1) * this.paso, y: (H + this.techo) / 2 };
    const [mx, my] = this.pant(meta);
    if (mx < W + 160 && my > -160) { this.resplandor(c, mx, my - 10, r * 3.4, '255,240,150', 0.55); this.roca(c, mx, my, r * 1.85, 5, 2); pintaArte(c, 'cofre', mx + (v ? 0 : 16), my - 28, 80); }
    if (!this.acabado) this.fila(Math.min(this.hechos + 1, fin - 1));
    this.filas.forEach((f, i) => [...f].sort((a, b) => a.y - b.y).forEach((p) => {
      const L = this.lugar(p, i);
      const [x, y] = this.pant(L);
      if (x < -90 || x > W + 90 || y < -90 || y > H + 90) return;
      const viejo = i < this.hechos && p !== this.pisa;
      const cede = this.salto?.a === p && !this.salto.ok && this.salto.vuelve ? 0.7 : L.baja;
      p.hunde += ((viejo ? 1 : cede) - p.hunde) * Math.min(1, dt * (viejo ? 2.2 : 6));
      if (p.hunde > 0.95) return;
      const fl = Math.sin(this.t * 2 + p.x) * 2.2 + p.hunde * 20;
      const cerca = i <= this.hechos;
      c.save();
      if (this.ayuda && i === this.hechos && this.esBuena(p.q)) this.halo(c, x, y + fl, r * 1.2);
      c.translate(x, y + fl); const e = (1 - p.hunde * 0.35) * (cerca ? 1 : 0.86); c.scale(e, e); c.globalAlpha = Math.min(1, (1 - p.hunde) * 2.2);
      this.roca(c, 0, 0, r, (Math.floor(p.x) % 7) + 1, this.tramo(i));
      if (i >= this.hechos) { c.globalAlpha = Math.min(1, (1 - p.hunde) * 2.2) * (cerca ? 1 : 0.55); this.letrero(c, p.q, 0, -r * 0.08, r * 1.75, r * 1.2, cerca ? '#ffc72e' : '#d8cfe6'); }
      c.restore();
    }));
    this.saltaAvatar(c, dt, meta, mx, my, fin);
    // Anuncio del tramo
    const n = this.tramo(Math.min(this.hechos, fin - 1));
    if (n !== this.ultimoNivel && !this.salto) { this.ultimoNivel = n; this.letreroK = 2.2; fx.desbloqueo(); this.sacude = 0.5; }
    if (this.letreroK > 0 && !this.acabado) {
      this.letreroK -= dt;
      const k = suave(Math.min(1, (2.2 - this.letreroK) * 4, this.letreroK * 3));
      c.save(); c.translate(W / 2, v ? H * 0.3 : this.techo + 42); c.scale(k, k); c.rotate(-0.03);
      c.font = '700 34px Fredoka, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
      const tx = `Nivel ${n + 1}`; c.lineWidth = 12; c.strokeStyle = TINTA; c.strokeText(tx, 0, 0); c.fillStyle = '#ffe27a'; c.fillText(tx, 0, 0);
      c.restore();
    }
  }
  private saltaAvatar(c: Cx, dt: number, meta: { x: number; y: number }, mx: number, my: number, fin: number) {
    const { v, W, H, r } = this;
    // Si la piedra se mueve, el avatar viaja con ella
    let [x, y] = this.en0;
    let giro = 0; let aire = false; let cuadro = 0; let alto = 0;
    const h = Math.min(88, r * 2.2);
    if (this.salto) {
      const s = this.salto;
      const L = this.lugar(s.a, this.hechos);
      s.k += dt * (s.vuelve ? 1.7 : 2);
      const k = suave(limita(s.k));
      const [a, b]: [number, number][] = s.vuelve ? [[L.x, L.y], s.de] : [s.de, [L.x, L.y]];
      alto = Math.sin(k * Math.PI) * 62; aire = true; cuadro = k;
      x = a[0] + (b[0] - a[0]) * k; y = a[1] + (b[1] - a[1]) * k; giro = s.vuelve ? -k * 6.283 : 0;
      if (s.k >= 1) {
        if (s.ok) { s.a.x = L.x; s.a.y = L.y; this.en0 = [L.x, L.y]; this.pisa = s.a; this.salto = null; fx.pisada(); tacto.medio(); const [px, py] = this.pant(s.a); this.ps.emitir(12, px, py + 8, { c: ['#ffd23f', '#ff8a2b'], vel: 150, abre: 3, tam: 5 }); this.acerto(s.a.q, px, py - 20); }
        else if (!s.vuelve) { s.vuelve = true; s.k = 0; fx.crujido(); const [px, py] = this.pant(s.a); this.ps.emitir(24, px, py, { c: ['#ffd23f', '#ff7a1c', '#e0431a'], vel: 230, abre: 1.6, tam: 7 }); this.sacude = 0.4; this.erro(s.a.q); }
        else this.salto = null;
      }
    } else if (this.acabado) {
      this.fk = Math.min(1, this.fk + dt * 1.2);
      const k = suave(this.fk); const m = v ? [W / 2, meta.y + 18] : [meta.x - 38, meta.y + 6];
      aire = k < 1; cuadro = k; alto = Math.sin(k * Math.PI) * 70;
      x += (m[0] - x) * k; y += (m[1] - y) * k;
      if (k >= 1 && !this.abierto) { this.abierto = true; fx.cofre(); this.ps.emitir(50, mx, my - 40, { f: 'estrella', c: ['#ffc72e', '#fff3b0'], vel: 320, abre: 1.8, tam: 9 }); }
      this.cam += ((v ? H * 0.55 - (H - 118 - (fin + 1) * this.paso) : meta.x - W * 0.6) - this.cam) * dt * 2.6;
    }
    const [px, py] = this.pant({ x, y });
    if (aire) this.sombra(c, px, py + 4, h * 0.3, 0.4);
    this.avatar(c, px, py + 5 - alto, h, { giro, pose: aire || (this.acabado && this.fk >= 1) ? 'brinca' : 'quieto', cuadro: aire ? 0.15 + cuadro * 0.7 : undefined });
  }
  private fk = 0;
  private abierto = false;
  private esPaso(i: number, p: Piedra) { return this.reto.orden ? p.q.t === this.reto.buenas[i].t : this.esBuena(p.q); }
}
