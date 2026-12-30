import { fx } from '../../audio/efectos';
import { tacto } from '../../core/haptica';
import type { Carga } from '../../core/retos';
import { limita, suave } from '../../scenes/base';
import { Juego, COL, dist, pintaArte, type Gesto } from './base';

interface Capsula { q: Carga; x: number; y: number; r: number; nace: number; col: number; tiembla: number }
/** Máquina de garra: se coloca encima de la cápsula correcta y se suelta. */
export class Garra extends Juego {
  private cs: Capsula[] = [];
  private g = { x: 60, meta: 60, y: 0, e: 'pasea' as 'pasea' | 'baja' | 'sube' | 'lleva', abre: 1, k: 0 };
  private lleva: Capsula | null = null;
  private forma = '';
  private n = 0;
  protected remate = 1.3;
  private get caja0() { const w = Math.min(this.W - 20, 520); const h = Math.min(this.H - this.techo - 12, w * 1.12); return { x: (this.W - w) / 2, y: this.H - 14 - h, w, h }; }
  private lugares() {
    const b = this.caja0;
    const r = Math.min(b.w * 0.105, b.h * 0.135, 46);
    const fondo = b.y + b.h - 26;
    const w = b.w - r * 3.4;
    const L: [number, number][] = [];
    [4, 3].forEach((n, f) => { for (let i = 0; i < n; i++) L.push([b.x + r * 3 + (w - r * 0.4) * ((i + 0.5 + f * 0.0) / n), fondo - r - f * r * 1.72]); });
    return { L, r };
  }
  private poblar() {
    const { L, r } = this.lugares();
    if (this.forma !== `${this.H > this.W}`) { this.forma = `${this.H > this.W}`; this.cs = []; this.g.x = this.g.meta = this.W / 2; }
    while (this.cs.length < L.length && !this.acabado) this.cs.push({ q: this.saca(!this.cs.some((z) => this.esBuena(z.q))), x: 0, y: -60, r, nace: 0, col: this.n++, tiembla: 0 });
    if (!this.acabado && !this.lleva && !this.cs.some((z) => this.esBuena(z.q))) this.cs[this.cs.length - 1].q = this.saca(true);
    this.cs.forEach((z, i) => { if (z === this.lleva || !L[i]) return; z.r = r; const [x, y] = L[i]; if (!z.nace) { z.x = x; z.nace = 0.01; } z.nace = Math.min(1, z.nace + 0.03); z.x += (x - z.x) * 0.12; z.y += (y - z.y) * 0.12; });
  }
  gesto(): Gesto | null {
    if (this.g.e !== 'pasea') return null;
    const z = this.cs.find((q) => this.esBuena(q.q) && Math.abs(q.y - this.lugares().L[this.cs.indexOf(q)]?.[1]) < 6);
    return z ? { tipo: 'toque', pts: [[z.x, z.y]] } : null;
  }
  abajo(x: number, y: number) {
    if (this.g.e !== 'pasea' || this.acabado) return;
    const z = [...this.cs].sort((a, b) => dist(a.x, a.y, x, y) - dist(b.x, b.y, x, y))[0];
    if (!z || dist(z.x, z.y, x, y) > z.r * 1.8) return;
    this.lleva = z; this.g.meta = z.x; this.g.e = 'baja'; this.g.k = 0; fx.motor();
  }
  protected escena(c: CanvasRenderingContext2D, dt: number) {
    this.poblar();
    const { g } = this;
    const b = this.caja0;
    this.cielo(c, '#4a2f8a', '#8a4fb0'); c.fillStyle = '#8a4fb0'; c.fillRect(-20, this.piso - 4, this.W + 40, this.H);
    for (let i = 0; i < 26; i++) this.estrella(c, (i * 97) % this.W, (i * 61) % this.H, 5 + (i % 3) * 2, 'rgba(255,255,255,.12)', this.t * 0.3 + i);
    this.caja(c, b.x - 9, b.y - 9, b.w + 18, b.h + 18, 22, '#ff5a7a'); this.caja(c, b.x, b.y, b.w, b.h, 14, '#bfeaff'); this.caja(c, b.x, b.y + b.h * 0.45, b.w, b.h * 0.55, 14, '#a8ddf8');
    for (let i = 0; i < 14; i++) { const on = Math.floor(this.t * 4 + i) % 3 === 0; const x = b.x + (b.w * (i + 0.5)) / 14; this.circulo(c, x, b.y - 4.5, 3, on ? '#fff3b0' : '#ffc72e'); this.circulo(c, x, b.y + b.h + 4.5, 3, on ? '#ffc72e' : '#fff3b0'); }
    if (b.y > this.techo + 70) { this.sombra(c, this.W * 0.5, b.y - 9, 34); this.avatar(c, this.W * 0.5, b.y - 9 - Math.abs(Math.sin(this.t * 3)) * 6, 96); [0.22, 0.78].forEach((q, i) => pintaArte(c, 'moneda', this.W * q, b.y - 44 - Math.sin(this.t * 2.4 + i * 2) * 8, 48, { giro: Math.sin(this.t + i) * 0.3 })); }
    const r = this.cs[0]?.r ?? 34;
    // Salida de premios
    this.caja(c, b.x, b.y + b.h - r * 2.9, r * 2.7, r * 2.9, 10, '#6a45b8'); this.caja(c, b.x + 8, b.y + b.h - r * 2.6, r * 2.7 - 16, r * 2.4, 8, '#3a2470'); this.estrella(c, b.x + r * 1.35, b.y + b.h - r * 1.35, r * 0.5, '#ffc72e', Math.sin(this.t * 2) * 0.2);
    this.caja(c, b.x + r * 2.7, b.y + b.h - 26, b.w - r * 2.7, 26, 0, '#ff8fb0');
    const pasoX = (v: number) => { const d = g.meta - g.x; g.x += limita(d, -v * dt, v * dt); return Math.abs(d) < 3; };
    const alta = b.y + 40;
    if (!g.y) g.y = alta;
    if (g.e === 'pasea') { g.abre += (1 - g.abre) * dt * 6; if (!this.lleva) { g.meta = this.W / 2 + Math.sin(this.t * 0.8) * b.w * 0.24; pasoX(110); } g.y += (alta - g.y) * dt * 5; }
    if (g.e === 'baja') { if (pasoX(330)) { const z = this.lleva!; g.y += dt * 290; if (g.y >= z.y - z.r * 0.72) { g.e = 'sube'; g.abre = 0; tacto.medio(); if (this.esBuena(z.q)) fx.encaja(); else { this.erro(z.q); z.tiembla = 1; } } } }
    if (g.e === 'sube') {
      const z = this.lleva!;
      g.y -= dt * 260;
      if (this.esBuena(z.q)) { z.x = g.x; z.y = g.y + z.r * 0.72; } else if (g.y < z.y - z.r * 0.72 - 26) { fx.boing(); this.lleva = null; g.abre = 0.6; g.e = 'pasea'; }
      if (g.y <= alta) { g.y = alta; if (this.lleva) { g.e = 'lleva'; g.meta = b.x + r * 1.35; } }
    }
    if (g.e === 'lleva') { const z = this.lleva!; if (g.abre < 0.5) { z.x = g.x; z.y = g.y + z.r * 0.72; if (pasoX(330)) { g.abre = 1; g.k = 0; } } else { g.k += dt; z.y += g.k * 1300 * dt; if (z.y > b.y + b.h - r * 1.4) { this.cs = this.cs.filter((q) => q !== z); this.lleva = null; g.e = 'pasea'; fx.cofre(); this.acerto(z.q, b.x + r * 1.35, b.y + b.h - r * 1.5); } } }
    // Cápsulas
    c.save(); c.beginPath(); c.roundRect(b.x, b.y, b.w, b.h, 14); c.clip();
    this.cs.forEach((z) => {
      z.tiembla = Math.max(0, z.tiembla - dt * 2);
      const x = z.x + Math.sin(this.t * 45) * 4 * z.tiembla;
      if (this.ayuda && this.esBuena(z.q)) this.halo(c, x, z.y, z.r);
      const col = COL[z.col % COL.length];
      this.circulo(c, x, z.y, z.r, '#fffdf5'); c.fillStyle = col; c.beginPath(); c.arc(x, z.y, z.r, 0.55, Math.PI - 0.55); c.fill(); c.strokeStyle = col; c.lineWidth = 4; c.beginPath(); c.arc(x, z.y, z.r - 2, 0, 6.3); c.stroke();
      this.carga(c, z.q, x, z.y - z.r * 0.1, z.r * 0.74); this.brillo(c, x, z.y, z.r);
    });
    // Garra
    this.caja(c, b.x, b.y, b.w, 13, 0, '#6a7690'); this.caja(c, g.x - 26, b.y + 3, 52, 17, 6, '#ffc72e');
    c.strokeStyle = '#4a5a80'; c.lineWidth = 6; c.beginPath(); c.moveTo(g.x, b.y + 16); c.lineTo(g.x, g.y - 18); c.stroke();
    this.circulo(c, g.x, g.y - 14, 13, '#e6455a'); this.circulo(c, g.x - 4, g.y - 17, 3, '#fff'); this.circulo(c, g.x + 5, g.y - 17, 3, '#fff');
    c.strokeStyle = '#6a7690'; c.lineWidth = 7; c.lineCap = 'round'; c.lineJoin = 'round';
    const a = 0.35 + suave(g.abre) * 0.5;
    [-1, 1].forEach((s) => { c.beginPath(); c.moveTo(g.x + s * 6, g.y - 8); c.lineTo(g.x + s * r * (0.72 + a * 0.35), g.y + r * 0.35); c.lineTo(g.x + s * r * (0.35 + a * 0.62), g.y + r * 0.98); c.stroke(); });
    c.restore();
    c.fillStyle = 'rgba(255,255,255,.2)'; c.beginPath(); c.moveTo(b.x + b.w * 0.7, b.y); c.lineTo(b.x + b.w * 0.8, b.y); c.lineTo(b.x + b.w * 0.62, b.y + b.h); c.lineTo(b.x + b.w * 0.5, b.y + b.h); c.fill();
    if (this.H <= this.W && b.x > 90) { pintaArte(c, 'moneda', b.x * 0.45, this.H * 0.6, 60, { giro: Math.sin(this.t) * 0.2 }); this.avatar(c, b.x * 0.45, this.H - 14, 88); }
  }
}
