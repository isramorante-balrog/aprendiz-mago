import { fx } from '../../audio/efectos';
import { tacto } from '../../core/haptica';
import type { Carga } from '../../core/retos';
import { azarFijo, suave } from '../../scenes/base';
import { Juego, type Gesto } from './base';

/** Figuras de cubos que se levantan con lo que el niño mina. */
const PALETA: Record<string, string> = { g: '#5fae4a', v: '#3f8a45', m: '#9a6a3c', o: '#ffc72e', r: '#e6455a', a: '#47b5e6', b: '#f4f7fc', n: '#3a3550', p: '#8f98ad', l: '#a98cf0', s: '#ff8fb8', c: '#7ff0ff', j: '#ff8a2b' };
const FIGURAS = [
  ['..rrrr..', '.rrrrrr.', 'rrrrrrrr', 'bbbbbbbb', 'bcbbbbcb', 'bbbmmbbb', 'bbbmmbbb'],
  ['..aaaa..', '.acaaca.', '..aaaa..', 'rrrrrrrr', 'a.rrrr.a', '..rrrr..', '..a..a..', '.pp..pp.'],
  ['p.p..p.p', 'pppppppp', 'pp.pp.pp', 'pppppppp', 'pppmmppp', 'pppmmppp'],
  ['......cc', '.....cc.', '....cc..', 'o..cc...', '.ooc....', '..mo....', '.m.o....'],
  ['...rr...', '..bbbb..', '..bccb..', '..bccb..', '.rbbbbr.', 'rrbbbbrr', '...jj...', '...oo...'],
  ['.gg.....', 'gggg....', 'gngg..g.', 'gggggggg', '.ggggggg', '..gggg..', '..g..g..', '..v..v..'],
  ['.rr..rr.', 'rsrrrrrr', 'rrrrrrrr', '.rrrrrr.', '..rrrr..', '...rr...'],
  ['..o.o.o.', '..ooooo.', '..smsms.', '..sssss.', '..lllll.', '.lllllll', '.l.lll.l'],
  ['...vv...', '..vvvv..', '.vrvvov.', 'vvvvvvvv', 'vovvvrvv', '...mm...', '...mm...'],
  ['.b....b.', '.bbbbbb.', '.bnbbnb.', '.bbssbb.', '.bbbbbb.', '..bbbb..', '..b..b..'],
];
const TIERRA = ['#a8713f', '#8f98ad', '#c79255', '#7c8aa5', '#b9825a'];
interface Cubo { q: Carga; gol: number; tono: number; sale: number; nace: number; tiembla: number }

export class Cubos extends Juego {
  private cols = 0; private lado = 60; private x0 = 0; private y0 = 0;
  private cubos: Cubo[] = [];
  private vuelan: { q: Carga; x: number; y: number; k: number }[] = [];
  private figura = FIGURAS[Math.abs(this.aj.semilla) % FIGURAS.length];
  private puestos = 0;
  private pico = { x: 0, y: 0, k: 0 };
  protected remate = 2;
  private get celdas() { const r: [number, number, string][] = []; for (let f = this.figura.length - 1; f >= 0; f--) [...this.figura[f]].forEach((z, x) => { if (z !== '.') r.push([x, f, z]); }); return r; }

  private acomoda() {
    const v = this.H > this.W;
    const n = v ? 3 : 4;
    const m = v ? 3 : 2;
    if (this.cols !== n) { this.cols = n; this.cubos = []; }
    const aw = v ? this.W - 28 : this.W * 0.56 - 20;
    const ah = v ? this.H * 0.44 : this.piso + 28 - this.techo;
    this.lado = Math.min(aw / n, ah / m, 112);
    this.x0 = v ? (this.W - this.lado * n) / 2 : 18 + (aw - this.lado * n) / 2;
    this.y0 = v ? this.H - 18 - this.lado * m : this.piso + 26 - this.lado * m;
    while (this.cubos.length < n * m) this.cubos.push(this.nuevo());
    this.asegura();
  }
  private nuevo(): Cubo { return { q: this.saca(false), gol: 0, tono: Math.floor(Math.random() * 5), sale: -1, nace: 0, tiembla: 0 }; }
  /** Siempre hay al menos un cubo útil a la vista. */
  private asegura() {
    if (this.acabado || this.cubos.some((x) => x.sale < 0 && this.esBuena(x.q))) return;
    const l = this.cubos.filter((x) => x.sale < 0);
    const z = l[Math.floor(Math.random() * l.length)];
    if (z) { z.q = this.saca(true); z.nace = 0; z.gol = 0; }
  }
  private pos(i: number): [number, number] { return [this.x0 + (i % this.cols) * this.lado, this.y0 + Math.floor(i / this.cols) * this.lado]; }
  gesto(): Gesto | null {
    const i = this.cubos.findIndex((x) => x.sale < 0 && x.nace > 0.9 && this.esBuena(x.q));
    if (i < 0) return null;
    const [x, y] = this.pos(i);
    return { tipo: 'toque', pts: [[x + this.lado / 2, y + this.lado / 2]], veces: 2 };
  }
  abajo(x: number, y: number) {
    if (this.acabado) return;
    const i = this.cubos.findIndex((_, k) => { const [a, b] = this.pos(k); return x >= a && x <= a + this.lado && y >= b && y <= b + this.lado; });
    const z = this.cubos[i];
    if (!z || z.sale >= 0) return;
    const [a, b] = this.pos(i);
    const cx = a + this.lado / 2;
    const cy = b + this.lado / 2;
    this.pico = { x: cx, y: cy, k: 1 };
    z.tiembla = 1;
    this.ps.emitir(8, cx, cy, { f: 'tierra', c: [TIERRA[z.tono], '#fff'], vel: 170, tam: 4 });
    if (!this.esBuena(z.q)) { fx.toque(); z.gol = 0; this.erro(z.q); return; }
    z.gol++;
    tacto.leve();
    fx.crujido();
    if (z.gol < 2) return;
    fx.pieza();
    z.sale = 0;
    this.sacude = 0.4;
    this.ps.emitir(26, cx, cy, { f: 'tierra', c: [TIERRA[z.tono], '#fff', '#ffe28a'], vel: 280, tam: 6 });
    this.vuelan.push({ q: z.q, x: cx, y: cy, k: 0 });
    this.acerto(z.q, cx, cy);
    // Cada vez se reacomodan más bloques: hay que volver a buscar
    for (let k = 0; k < Math.round(this.nivel * 3); k++) { const w = this.cubos[Math.floor(Math.random() * this.cubos.length)]; if (w.sale < 0) Object.assign(w, this.nuevo()); }
    this.asegura();
  }
  private cubo(c: CanvasRenderingContext2D, x: number, y: number, l: number, color: string, vetas = 0) {
    const d = l * 0.14;
    this.caja(c, x, y, l, l, l * 0.05, color);
    c.fillStyle = 'rgba(255,255,255,.28)'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + l, y); c.lineTo(x + l - d, y + d); c.lineTo(x + d, y + d); c.fill();
    c.fillStyle = 'rgba(20,10,50,.24)'; c.beginPath(); c.moveTo(x + l, y); c.lineTo(x + l, y + l); c.lineTo(x + l - d, y + l - d); c.lineTo(x + l - d, y + d); c.fill();
    c.fillStyle = 'rgba(20,10,50,.34)'; c.beginPath(); c.moveTo(x, y + l); c.lineTo(x + l, y + l); c.lineTo(x + l - d, y + l - d); c.lineTo(x + d, y + l - d); c.fill();
    if (l > 30) { c.beginPath(); c.roundRect(x, y, l, l, l * 0.05); this.tinta(c, 3.2); }
    for (let i = 0; i < vetas; i++) { const p = l / 8; this.caja(c, x + d + Math.floor(azarFijo(i * 3 + vetas) * 5) * p, y + d + Math.floor(azarFijo(i * 7 + vetas) * 5) * p, p, p, 0, i % 2 ? 'rgba(255,255,255,.17)' : 'rgba(20,10,50,.14)'); }
  }
  protected escena(c: CanvasRenderingContext2D, dt: number) {
    this.acomoda();
    this.cielo(c, '#5fb7f2', '#a9e0fb', '#e4f7ff');
    this.caja(c, this.W - 66, this.techo * 0.7, 42, 42, 2, '#fff3a8'); this.caja(c, this.W - 60, this.techo * 0.7 + 6, 30, 30, 1, '#ffe066');
    for (let i = 0; i < 4; i++) { const x = ((azarFijo(i) * this.W * 1.4 + this.t * 6 * (1 + i * 0.3)) % (this.W + 160)) - 90; const y = 14 + i * 34; this.caja(c, x, y + 10, 84, 14, 0, 'rgba(255,255,255,.85)'); this.caja(c, x + 14, y, 44, 14, 0, 'rgba(255,255,255,.85)'); }
    // Montañas y pasto de cubos
    const g = 28;
    for (let i = -1; i < this.W / g + 1; i++) { const h = Math.floor(2 + azarFijo(i + 40) * 3); for (let k = 0; k < h; k++) this.caja(c, i * g, this.piso - (k + 1) * g, g + 0.5, g + 0.5, 0, k === h - 1 ? '#8ccf7a' : '#7db8a0'); }
    for (let i = -1; i < this.W / g + 1; i++) for (let k = 0; k * g < this.H - this.piso + g; k++) this.cubo(c, i * g, this.piso + k * g, g + 0.4, k ? (azarFijo(i * 5 + k) > 0.5 ? '#9a6a3c' : '#8a5c32') : '#5fae4a');
    // Construcción
    const v = this.H > this.W;
    const cs = this.celdas;
    const nf = this.figura.length;
    const zona = v ? this.y0 - 16 - this.techo : this.piso - this.techo;
    const u = Math.min(zona / (nf + 0.6), (v ? this.W * 0.8 : this.W * 0.37) / 8);
    const bx = v ? this.W / 2 - u * 4 : this.W * 0.79 - u * 4;
    const by = v ? this.y0 - 14 : this.piso + 2;
    const metaN = Math.round((this.hechos - this.vuelan.length) / this.reto.cuantos * cs.length);
    if (this.puestos < metaN) this.puestos = Math.min(metaN, this.puestos + dt * 22);
    const gana = this.acabado && this.puestos >= cs.length;
    const brinca = gana ? Math.abs(Math.sin(this.t * 7)) * 10 : 0;
    if (v) this.caja(c, bx - 14, by, u * 8 + 28, 10, 2, 'rgba(40,25,20,.35)');
    cs.forEach(([x, f, z], i) => {
      const px = bx + x * u;
      const py = by - (nf - f) * u - brinca;
      if (i < Math.floor(this.puestos)) this.cubo(c, px, py, u + 0.3, PALETA[z]);
      else { c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 1; c.strokeRect(px + 1, py + 1, u - 2, u - 2); }
    });
    if (gana) { this.resplandor(c, bx + u * 4, by - nf * u * 0.5, u * 6, '255,240,160', 0.5); if (Math.random() < 0.3) this.ps.emitir(1, bx + Math.random() * u * 8, by - Math.random() * nf * u, { f: 'estrella', vel: 50, tam: 6 }); }
    // Pared para minar
    this.cubos.forEach((z, i) => {
      const [x, y] = this.pos(i);
      if (z.sale >= 0) { z.sale += dt; if (z.sale > 0.55) this.cubos[i] = this.nuevo(); return; }
      z.nace = Math.min(1, z.nace + dt * 3);
      z.tiembla = Math.max(0, z.tiembla - dt * 5);
      const l = this.lado * 0.96;
      c.save();
      c.translate(x + this.lado / 2 + Math.sin(this.t * 60) * 3 * z.tiembla, y + this.lado / 2 - (1 - suave(z.nace)) * 60);
      c.globalAlpha = z.nace;
      this.cubo(c, -l / 2, -l / 2, l, TIERRA[z.tono], 7);
      this.placa(c, -l * 0.34, -l * 0.31, l * 0.68, l * 0.62, l * 0.08, '#fffdf5', 2.6);
      this.carga(c, z.q, 0, 0, l * 0.3, undefined, undefined, l * 0.62);
      if (z.gol) { c.strokeStyle = '#2b2350'; c.lineWidth = 3; c.lineCap = 'round'; for (let q = 0; q < z.gol * 4; q++) { const a = q * 2.1 + i; c.beginPath(); c.moveTo(Math.cos(a) * l * 0.12, Math.sin(a) * l * 0.12); c.lineTo(Math.cos(a + 0.3) * l * 0.3, Math.sin(a + 0.3) * l * 0.3); c.lineTo(Math.cos(a - 0.1) * l * 0.46, Math.sin(a - 0.1) * l * 0.46); c.stroke(); } }
      c.restore();
      if (this.ayuda && this.esBuena(z.q)) this.halo(c, x + this.lado / 2, y + this.lado / 2, l * 0.5);
    });
    this.vuelan = this.vuelan.filter((f) => {
      f.k += dt * 1.9;
      const k = suave(f.k);
      const x = f.x + (bx + u * 4 - f.x) * k;
      const y = f.y + (by - nf * u * 0.5 - f.y) * k - Math.sin(k * Math.PI) * 60;
      this.cubo(c, x - 18, y - 18, 36, '#ffc72e'); this.carga(c, f.q, x, y, 15);
      return f.k < 1;
    });
    this.pico.k = Math.max(0, this.pico.k - dt * 4.5);
    if (this.pico.k > 0) {
      c.save(); c.translate(this.pico.x + 34, this.pico.y + 24); c.rotate(-0.9 + this.pico.k * 1.4); c.lineCap = 'round';
      c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -52); this.tinta(c, 14); c.strokeStyle = '#b9824e'; c.lineWidth = 8; c.stroke();
      c.beginPath(); c.moveTo(-28, -42); c.quadraticCurveTo(0, -66, 28, -42); this.tinta(c, 17); c.strokeStyle = '#7ff0ff'; c.lineWidth = 10; c.stroke(); c.restore();
    }
  }
}
