import { fx } from '../../audio/efectos';
import { tacto } from '../../core/haptica';
import type { Carga } from '../../core/retos';
import { azarFijo, limita } from '../../scenes/base';
import { Juego, COL, dist, type Gesto } from './base';

type Cx = CanvasRenderingContext2D;
interface Pez { q: Carga; carril: number; x: number; col: number; tipo: number; huye: number; f: number }
interface Carril { y: number; dir: number; v: number }

/** Pesca: los peces nadan con las letras y el anzuelo baja a donde se toca. */
export class Pesca extends Juego {
  private ps1: Pez[] = [];
  private bote = { x: 0, meta: 0, lado: 1, gira: 1 };
  private hilo = { y: 0, meta: 0, x: 0, e: 'listo' as 'listo' | 'baja' | 'sube', tira: 0 };
  private busca: Pez | null = null;
  private lleva: Pez | null = null;
  private cubeta: Carga[] = [];
  private forma = '';
  private n = 0;
  private espuma = 0;
  protected remate = 1.8;
  private get v() { return this.H > this.W; }
  private get mar() { return this.techo + (this.v ? 92 : 58); }
  private get r() { return this.v ? Math.min(40, this.W * 0.115) : Math.min(35, (this.H - this.mar) * 0.17); }
  private carriles(): Carril[] {
    const n = this.v ? 5 : 3;
    const y0 = this.mar + this.r * 1.5; const y1 = this.H - this.r * 1.25;
    return Array.from({ length: n }, (_, i) => ({ y: y0 + ((y1 - y0) * i) / (n - 1), dir: (i + this.aj.semilla) % 2 ? 1 : -1, v: (24 + azarFijo(i + this.aj.semilla) * 12) * (1 + this.nivel * 1.25) }));
  }
  /** Peces de un carril con la misma velocidad: nunca se enciman. */
  private poblar() {
    if (this.forma !== `${this.v}`) { this.forma = `${this.v}`; this.ps1 = []; this.lleva = this.busca = null; this.hilo.e = 'listo'; this.bote.x = this.bote.meta = this.W / 2 - 40; }
    const L = this.carriles();
    const por = this.v ? 2 : Math.max(2, Math.round(this.W / 230));
    const vuelta = this.vuelta;
    if (!this.ps1.length) L.forEach((_, j) => { for (let i = 0; i < por; i++) this.ps1.push({ q: this.saca(!this.ps1.some((p) => this.esBuena(p.q))), carril: j, x: (vuelta / por) * (i + (j % 2) * 0.5) - this.r * 2, col: this.n++, tipo: j % 3, huye: 0, f: this.n * 1.7 }); });
    if (!this.acabado && !this.ps1.some((p) => p !== this.lleva && this.esBuena(p.q))) {
      // El que vuelve a entrar trae la que toca; si todos se ven, cambia el más escondido
      const p = this.ps1.filter((z) => z !== this.lleva).sort((a, b) => Math.abs(b.x - this.W / 2) - Math.abs(a.x - this.W / 2))[0];
      if (p) { p.q = this.saca(true); p.x = L[p.carril].dir > 0 ? -this.r * 1.6 : this.W + this.r * 1.6; }
    }
  }
  private get vuelta() { return this.W + this.r * 5; }
  gesto(): Gesto | null {
    if (this.hilo.e !== 'listo' || this.acabado) return null;
    const L = this.carriles();
    const p = this.ps1.filter((z) => this.esBuena(z.q) && z.huye <= 0 && z.x > this.r && z.x < this.W - this.r).sort((a, b) => Math.abs(a.x - this.bote.x) - Math.abs(b.x - this.bote.x))[0];
    return p ? { tipo: 'toque', pts: [[p.x + L[p.carril].dir * L[p.carril].v * 0.25, L[p.carril].y]] } : null;
  }
  abajo(x: number, y: number) {
    if (this.hilo.e !== 'listo' || this.acabado || y < this.mar) return;
    const L = this.carriles();
    const p = this.ps1.map((z) => ({ z, d: dist(z.x, L[z.carril].y, x, y) })).sort((a, b) => a.d - b.d)[0];
    this.busca = p && p.d < this.r * 1.7 ? p.z : null;
    this.hilo.e = 'baja'; this.hilo.meta = Math.min(this.H - 12, this.busca ? L[this.busca.carril].y : y); this.bote.lado = x < this.W * 0.42 ? -1 : 1; this.bote.meta = limita(x, 14, this.W - 14) - 40 * this.bote.lado;
    fx.fiu(); tacto.leve();
  }
  private pez(c: Cx, p: Pez, x: number, y: number, r: number, dir: number, giro = 0) {
    const col = COL[p.col % COL.length];
    const w = Math.sin(this.t * (p.huye > 0 ? 24 : 8) + p.f);
    c.save(); c.translate(x, y); c.rotate(giro); c.scale(dir, 1);
    c.fillStyle = col;
    // Cola
    c.beginPath(); c.moveTo(-r * 1.02, 0); c.quadraticCurveTo(-r * 1.5, -r * (0.95 + w * 0.12), -r * 1.95 - w * r * 0.16, -r * 0.72); c.quadraticCurveTo(-r * 1.6, 0, -r * 1.95 + w * r * 0.16, r * 0.72); c.quadraticCurveTo(-r * 1.5, r * (0.95 - w * 0.12), -r * 1.02, 0); c.fill(); this.tinta(c, 3);
    // Aletas
    c.beginPath();
    if (p.tipo === 0) { c.moveTo(-r * 0.6, -r * 0.72); c.quadraticCurveTo(-r * 0.2, -r * 1.55, r * 0.55, -r * 0.78); } else if (p.tipo === 1) { for (let i = 0; i < 4; i++) { const a = -r * 0.65 + i * r * 0.36; c.lineTo(a, -r * 0.78); c.lineTo(a + r * 0.12, -r * 1.34); } c.lineTo(r * 0.7, -r * 0.7); } else { c.moveTo(-r * 0.3, -r * 0.8); c.lineTo(-r * 0.62, -r * 1.5); c.lineTo(r * 0.45, -r * 0.8); }
    c.closePath(); c.fill(); this.tinta(c, 3);
    c.beginPath(); c.moveTo(-r * 0.3, r * 0.75); c.lineTo(-r * 0.55, r * 1.25); c.lineTo(r * 0.3, r * 0.8); c.closePath(); c.fill(); this.tinta(c, 3);
    // Cuerpo con sombra dura
    c.beginPath(); c.ellipse(0, 0, r * 1.28, r, 0, 0, 6.3); c.fillStyle = col; c.fill();
    c.save(); c.clip(); c.fillStyle = 'rgba(43,35,80,.2)'; c.beginPath(); c.ellipse(-r * 0.05, r * 0.62, r * 1.5, r * 0.68, 0, 0, 6.3); c.fill(); c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.ellipse(-r * 0.1, -r * 0.78, r * 0.8, r * 0.26, -0.06, 0, 6.3); c.fill();
    if (p.tipo === 1) { c.fillStyle = 'rgba(255,255,255,.35)'; [-1.02, 0.86].forEach((q) => c.fillRect(q * r, -r, r * 0.16, r * 2)); }
    c.restore();
    c.beginPath(); c.ellipse(0, 0, r * 1.28, r, 0, 0, 6.3); this.tinta(c, 3.4);
    // Cara
    const susto = p.huye > 0 || p === this.lleva;
    this.circulo(c, r * 0.93, -r * 0.3, r * 0.24, '#fff'); this.tinta(c, 2.2); this.circulo(c, r * 0.99, -r * 0.28, r * (susto ? 0.08 : 0.13), '#2b2350');
    c.beginPath(); if (susto) { c.arc(r * 1.12, r * 0.22, r * 0.12, 0, 6.3); c.fillStyle = '#7a2340'; c.fill(); this.tinta(c, 2); } else { c.arc(r * 0.98, r * 0.1, r * 0.2, 0.3, 1.7); this.tinta(c, 2.4); }
    c.scale(dir, 1);
    this.circulo(c, -r * 0.18 * dir, 0, r * 0.76, '#fffdf5'); this.tinta(c, 2.2);
    this.carga(c, p.q, -r * 0.18 * dir, 0, r * (p.q.arte ? 0.76 : 0.72));
    c.restore();
  }
  private barca(c: Cx, x: number, y: number) {
    const b = Math.sin(this.t * 1.6) * 0.045 + this.hilo.tira * 0.06;
    c.save(); c.translate(x, y + Math.sin(this.t * 1.9) * 2.5); c.rotate(b); c.scale(this.bote.gira || 0.01, 1);
    const h = this.v ? 74 : 54;
    this.avatar(c, -8, -3, h, { pose: this.lleva ? 'brinca' : 'quieto', cuadro: this.lleva ? 0.1 + 0.08 * Math.sin(this.t * 14) : undefined });
    // Caña
    c.beginPath(); c.moveTo(4, -h * 0.36); c.quadraticCurveTo(24, -h * 0.72, 40, -h * (0.62 - this.hilo.tira * 0.2)); this.tinta(c, 6); c.strokeStyle = '#e0a45c'; c.lineWidth = 2.6; c.stroke();
    // Cubeta con lo pescado
    this.placa(c, -50, -19, 24, 22, 4, '#47b5e6', 2.6); const u = this.cubeta.at(-1); if (u) { c.save(); c.translate(-38, -24); c.scale(this.bote.lado, 1); this.ficha(c, u, 0, 0, 11, '#ffc72e', 0.86); c.restore(); }
    c.fillStyle = '#d9573f'; c.beginPath(); c.moveTo(-62, -8); c.lineTo(62, -8); c.quadraticCurveTo(52, 20, 34, 20); c.lineTo(-36, 20); c.quadraticCurveTo(-54, 20, -62, -8); c.closePath(); c.fill();
    c.save(); c.clip(); c.fillStyle = 'rgba(43,35,80,.22)'; c.fillRect(-70, 8, 140, 20); c.fillStyle = '#fff3dd'; c.fillRect(-70, -4, 140, 5); c.restore(); this.tinta(c, 3.2);
    this.placa(c, -65, -13, 130, 7, 3.5, '#fff3dd', 2.6);
    c.restore();
  }
  protected escena(c: Cx, dt: number) {
    this.poblar();
    const { W, H, r, hilo: h, bote: b } = this;
    const mar = this.mar;
    this.fondo(c, 'mar');
    // Algas que se mecen y burbujas
    for (let i = 0; i < 9; i++) { const z = this.t * (0.12 + azarFijo(i) * 0.1) + azarFijo(i + 9); const k = z % 1; const x = azarFijo(i + Math.floor(z) * 3) * W + Math.sin(this.t * 2 + i) * 6; const y = H - k * (H - mar); const R = 3 + azarFijo(i + 20) * 5; c.beginPath(); c.arc(x, y, R, 0, 6.3); c.fillStyle = 'rgba(220,250,255,.28)'; c.fill(); c.strokeStyle = 'rgba(240,255,255,.75)'; c.lineWidth = 1.6; c.stroke(); }
    // Cielo y superficie
    const ola = (x: number) => mar + Math.sin(x * 0.045 + this.t * 1.8) * 3.4 + Math.sin(x * 0.02 - this.t) * 2.5;
    c.beginPath(); c.moveTo(-5, -5); c.lineTo(W + 5, -5); for (let x = W + 10; x >= -10; x -= 12) c.lineTo(x, ola(x)); c.closePath(); const g = c.createLinearGradient(0, 0, 0, mar); g.addColorStop(0, '#8fdcf8'); g.addColorStop(1, '#fff1d0'); c.fillStyle = g; c.fill();
    c.save(); c.clip(); this.circulo(c, W * 0.87, mar - 20, 17, '#ffe27a'); for (let i = 0; i < 4; i++) { const x = ((azarFijo(i) * W * 1.3 + this.t * 7) % (W + 120)) - 60; const y = mar - 44 + azarFijo(i + 4) * 22; [[0, 0, 9], [12, -5, 12], [26, 0, 9]].forEach(([a, d, q]) => this.circulo(c, x + a, y + d, q, '#fff')); } c.restore();
    b.x += limita(b.meta - b.x, -300 * dt, 300 * dt);
    b.gira += (b.lado - b.gira) * Math.min(1, dt * 14);
    this.barca(c, b.x, mar);
    c.beginPath(); for (let x = -10; x <= W + 10; x += 12) c.lineTo(x, ola(x)); this.tinta(c, 6); c.strokeStyle = '#e8fbff'; c.lineWidth = 3.4; c.stroke();
    // Peces
    const L = this.carriles();
    this.ps1.forEach((p) => {
      if (p === this.lleva) return;
      const l = L[p.carril];
      p.huye = Math.max(0, p.huye - dt);
      // El pez que se señaló se acerca curioso al anzuelo
      const curioso = p === this.busca && h.e === 'baja' ? 0.42 + this.nivel * 0.3 : 1;
      p.x += l.dir * l.v * dt * (p.huye > 0 ? 3.4 : curioso);
      const fuera = r * 2.5;
      if (l.dir > 0 ? p.x > W + fuera : p.x < -fuera) { p.x -= l.dir * this.vuelta; if (!this.acabado) p.q = this.saca(!this.ps1.some((z) => z !== p && z !== this.lleva && this.esBuena(z.q))); }
      const y = l.y + Math.sin(this.t * 1.7 + p.f) * 4;
      if (this.ayuda && this.esBuena(p.q)) this.halo(c, p.x - l.dir * r * 0.18, y, r);
      this.pez(c, p, p.x, y, r, l.dir, Math.sin(this.t * 1.7 + p.f) * 0.05);
    });
    // Hilo y anzuelo
    const hx = b.x + 40 * b.gira; const y0 = mar - (this.v ? 46 : 33);
    if (h.e === 'listo') h.y += (mar + 6 - h.y) * Math.min(1, dt * 6);
    h.tira += ((this.lleva ? 1 : 0) - h.tira) * Math.min(1, dt * 7);
    if (h.e === 'baja') {
      const falta = Math.abs(b.meta - b.x) > 4 ? 0.35 : 1;
      h.y = Math.min(h.meta, h.y + dt * 400 * falta);
      if (h.y >= h.meta && falta === 1 && Math.abs(b.gira - b.lado) < 0.08) {
        const tip = hx;
        const p = this.ps1.filter((z) => z.huye <= 0).map((z) => ({ z, d: Math.hypot((z.x - tip) * 0.8, L[z.carril].y - h.meta) })).sort((a, d) => a.d - d.d)[0];
        const m = this.busca && Math.abs(this.busca.x - tip) < r * 2.1 ? this.busca : p && p.d < r * 1.25 ? p.z : null;
        h.e = 'sube';
        if (m && this.esBuena(m.q)) { this.lleva = m; fx.encaja(); tacto.medio(); this.ps.emitir(14, tip, h.y, { f: 'burbuja', c: '#dff8ff', vel: 150, tam: 6, g: -120 }); } else if (m) { m.huye = 1.3; fx.boing(); this.ps.emitir(12, m.x, L[m.carril].y, { f: 'burbuja', c: '#dff8ff', vel: 150, tam: 5, g: -120 }); this.erro(m.q); } else fx.suave();
        this.busca = null;
      }
    }
    if (h.e === 'sube') {
      h.y -= dt * (this.lleva ? 250 : 420);
      if (h.y <= mar - 4) {
        h.y = mar - 4; h.e = 'listo';
        if (this.lleva) { const p = this.lleva; this.cubeta.push(p.q); this.lleva = null; this.espuma = 1; fx.cofre(); this.ps.emitir(24, hx, mar, { c: ['#fff', '#bdeeff', '#7fd4f5'], vel: 260, abre: 1.5, tam: 6 }); this.acerto(p.q, hx, mar - 16); this.ps1 = this.ps1.filter((z) => z !== p); if (!this.acabado) this.ps1.push({ ...p, q: this.saca(!this.ps1.some((z) => this.esBuena(z.q))), x: p.x, col: this.n++ }); const l = L[p.carril]; const nuevo = this.ps1.at(-1)!; if (nuevo !== p) nuevo.x = this.hueco(p.carril, l.dir); }
      }
    }
    this.espuma = Math.max(0, this.espuma - dt);
    const tip = hx;
    c.beginPath(); c.moveTo(hx, y0); c.quadraticCurveTo(hx + Math.sin(this.t * 2) * 4, (y0 + h.y) / 2, tip, h.y); c.strokeStyle = '#2b2350'; c.lineWidth = 3; c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 1.2; c.stroke();
    if (this.lleva) this.pez(c, this.lleva, tip, h.y + r * 0.95, r, 1, -1.35 + Math.sin(this.t * 22) * 0.16);
    c.beginPath(); c.moveTo(tip, h.y - 2); c.lineTo(tip, h.y + 11); c.arc(tip - 6, h.y + 11, 6, 0, 2.6); this.tinta(c, 6); c.strokeStyle = '#e8eef8'; c.lineWidth = 2.8; c.stroke(); this.circulo(c, tip, h.y - 5, 4.6, '#e6455a'); this.tinta(c, 1.8);
  }
  /** Lugar de entrada de un pez nuevo, sin encimarse con los de su carril. */
  private hueco(carril: number, dir: number) {
    const xs = this.ps1.filter((p) => p.carril === carril).slice(0, -1).map((p) => p.x);
    let x = dir > 0 ? -this.r * 2.4 : this.W + this.r * 2.4;
    while (xs.some((z) => Math.abs(z - x) < this.r * 3.6)) x -= dir * this.r;
    return x;
  }
}
