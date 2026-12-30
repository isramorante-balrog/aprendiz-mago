import { fx } from '../../audio/efectos';
import { tacto } from '../../core/haptica';
import type { Carga } from '../../core/retos';
import { azarFijo } from '../../scenes/base';
import { Juego, type Gesto } from './base';

type Cx = CanvasRenderingContext2D;
interface Fruta { id: number; q: Carga; tipo: number; x: number; y: number; vx: number; vy: number; r: number; giro: number; vg: number; corte: number; ang: number; mal: number }
const FRUTAS = [
  { piel: '#2f9e4f', raya: '#1f7a3a', pulpa: '#ff5a6a', aro: '#eaf7d0', pepa: '#3a2030' }, { piel: '#ff9a2b', raya: '#e07a10', pulpa: '#ffc04a', aro: '#fff0c8', pepa: '' },
  { piel: '#e63a4a', raya: '#b8202f', pulpa: '#fff2cf', aro: '#ffe2a8', pepa: '#5a3420' }, { piel: '#8a6238', raya: '#6f4a28', pulpa: '#9ed04a', aro: '#e8f5b8', pepa: '#2b2030' },
  { piel: '#7a4ac0', raya: '#5a2f98', pulpa: '#c79af0', aro: '#efe0ff', pepa: '' }, { piel: '#ffd23f', raya: '#e0ac10', pulpa: '#fff0a0', aro: '#fff8d8', pepa: '' }, { piel: '#ff7a5c', raya: '#d9503a', pulpa: '#ffb48a', aro: '#ffe6d0', pepa: '#7a3a20' },
];
/** Corta fruta al vuelo: solo la que trae el sonido que toca. */
export class Corta extends Juego {
  private fs: Fruta[] = [];
  private filo: { x: number; y: number; t: number }[] = [];
  private espera = 0.3;
  private n = 0;
  private pulsa = false;
  private manchas: { x: number; y: number; r: number; c: string; a: number }[] = [];

  private lanza() {
    const vivas = this.fs.filter((f) => f.corte < 0);
    const r = Math.min(46, this.W * 0.115, this.H * 0.15);
    const g = 250;
    const sube = (this.H - this.techo) * (0.72 + Math.random() * 0.2);
    const x = r * 1.4 + Math.random() * (this.W - r * 2.8);
    const vy = -Math.sqrt(2 * g * sube);
    this.fs.push({ id: ++this.n, q: this.saca(!vivas.some((f) => this.esBuena(f.q) && f.vy < 60)), tipo: Math.floor(Math.random() * FRUTAS.length), x, y: this.H + r, vx: ((this.W / 2 - x) * 0.4 + (Math.random() - 0.5) * 50) / 2, vy, r, giro: 0, vg: (Math.random() - 0.5) * 1, corte: -1, ang: 0, mal: 0 });
  }
  gesto(): Gesto | null {
    const f = this.fs.filter((z) => z.corte < 0 && z.y < this.H - z.r * 1.2 && z.y > this.techo + z.r * 0.4 && this.esBuena(z.q)).sort((a, b) => Math.abs(a.vy) - Math.abs(b.vy))[0];
    if (!f) return null;
    return { tipo: 'arrastre', pts: [[f.x - f.r * 1.7, f.y + f.r * 0.7], [f.x, f.y], [f.x + f.r * 1.7, f.y - f.r * 0.7]] };
  }
  abajo(x: number, y: number) { this.pulsa = true; this.filo = [{ x, y, t: this.t }]; this.prueba(x, y, x, y); }
  mueve(x: number, y: number) {
    if (!this.pulsa) return;
    const u = this.filo.at(-1);
    this.filo.push({ x, y, t: this.t });
    if (u) this.prueba(u.x, u.y, x, y);
  }
  arriba() { this.pulsa = false; }
  private prueba(ax: number, ay: number, bx: number, by: number) {
    if (this.acabado) return;
    const L = Math.max(1e-6, (bx - ax) ** 2 + (by - ay) ** 2);
    for (const f of this.fs) {
      if (f.corte >= 0 || this.t - f.mal < 0.8) continue;
      const k = Math.max(0, Math.min(1, ((f.x - ax) * (bx - ax) + (f.y - ay) * (by - ay)) / L));
      if (Math.hypot(ax + (bx - ax) * k - f.x, ay + (by - ay) * k - f.y) > f.r * 0.92) continue;
      if (this.esBuena(f.q)) {
        f.corte = 0; f.ang = L > 9 ? Math.atan2(by - ay, bx - ax) : -0.5;
        fx.fiu(); fx.pop(); tacto.medio();
        const p = FRUTAS[f.tipo];
        this.ps.emitir(26, f.x, f.y, { f: 'tierra', c: [p.pulpa, p.aro], vel: 290, tam: 7 });
        this.manchas.push({ x: f.x, y: f.y, r: f.r * 1.1, c: p.pulpa, a: 0.5 }); this.manchas = this.manchas.slice(-7);
        this.acerto(f.q, f.x, f.y);
        if (this.acabado) return;
      } else { f.mal = this.t; f.vy = Math.min(f.vy, -90); f.vg = 4; fx.boing(); this.erro(f.q); }
    }
  }
  private fruta(c: Cx, f: Fruta, abierta: boolean) {
    const p = FRUTAS[f.tipo];
    const { r } = f;
    c.fillStyle = '#5fb04a'; c.beginPath(); c.ellipse(9, -r - 5, 14, 7, -0.5, 0, 6.3); c.fill(); if (!abierta) this.tinta(c, 2.6);
    this.circulo(c, 0, 0, r, p.piel); this.tinta(c, 4);
    if (abierta) { this.circulo(c, 0, 0, r * 0.9, p.aro); this.circulo(c, 0, 0, r * 0.8, p.pulpa); if (p.pepa) for (let i = 0; i < 9; i++) { const a = i * 0.7; c.fillStyle = p.pepa; c.beginPath(); c.ellipse(Math.cos(a) * r * 0.5, Math.sin(a) * r * 0.5, 3, 5, a + 1.57, 0, 6.3); c.fill(); } return; }
    this.circulo(c, r * 0.12, r * 0.14, r * 0.86, p.raya); this.circulo(c, -r * 0.04, -r * 0.06, r * 0.9, p.piel);
    if (f.tipo === 0) { c.save(); c.beginPath(); c.arc(0, 0, r, 0, 6.3); c.clip(); c.strokeStyle = p.raya; c.lineWidth = r * 0.12; for (let i = -2; i < 3; i++) { c.beginPath(); c.ellipse(0, 0, Math.abs(i) * r * 0.4 + 0.1, r, 0, i < 0 ? 1.57 : -1.57, i < 0 ? 4.71 : 1.57); c.stroke(); } c.restore(); }
    if (f.tipo === 1 || f.tipo === 5) for (let i = 0; i < 14; i++) this.circulo(c, Math.cos(i * 2.4) * r * (0.72 + (i % 3) * 0.09), Math.sin(i * 2.4) * r * (0.72 + (i % 3) * 0.09), 1.3, p.raya);
    if (f.tipo === 3) for (let i = 0; i < 22; i++) { const a = i * 0.286; c.strokeStyle = p.raya; c.lineWidth = 1.6; c.beginPath(); c.moveTo(Math.cos(a) * r * 0.88, Math.sin(a) * r * 0.88); c.lineTo(Math.cos(a) * r * 1.05, Math.sin(a) * r * 1.05); c.stroke(); }
    this.placa(c, -3, -r - 10, 6, 12, 2, '#8a5c32', 2.4);
    this.brillo(c, 0, 0, r);
  }
  protected escena(c: Cx, dt: number) {
    // Tabla de madera
    this.cielo(c, '#b9794a', '#a3653a');
    c.fillStyle = '#a3653a'; c.fillRect(-20, this.piso - 2, this.W + 40, this.H);
    for (let y = -10, i = 0; y < this.H + 40; y += 52, i++) { this.caja(c, -20, y, this.W + 40, 49, 0, i % 2 ? '#b0703f' : '#bb7a48'); c.strokeStyle = 'rgba(90,45,20,.25)'; c.lineWidth = 2; for (let q = 0; q < 3; q++) { const o = azarFijo(i * 3 + q) * 34 + 8; c.beginPath(); c.moveTo(-10, y + o); c.bezierCurveTo(this.W * 0.3, y + o + 7, this.W * 0.6, y + o - 7, this.W + 10, y + o); c.stroke(); } }
    this.manchas.forEach((m) => { m.a = Math.max(0, m.a - dt * 0.07); c.globalAlpha = m.a; for (let i = 0; i < 9; i++) { const a = i * 0.9; this.circulo(c, m.x + Math.cos(a) * m.r * azarFijo(i + 3), m.y + Math.sin(a) * m.r * azarFijo(i + 9), m.r * (0.2 + azarFijo(i) * 0.35), m.c); } c.globalAlpha = 1; });
    this.espera -= dt;
    const vivas = this.fs.filter((f) => f.corte < 0).length;
    if (this.espera <= 0 && !this.acabado && vivas < (this.W > 500 ? 5 : 4) + Math.round(this.nivel)) { this.lanza(); if (this.nivel > 0.5 && Math.random() < 0.35) this.lanza(); this.espera = (vivas < 2 ? 0.35 : 0.8) * (1 - this.nivel * 0.4); }
    this.fs = this.fs.filter((f) => {
      f.vy += 250 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.giro += f.vg * dt; f.vg *= 1 - dt * 0.6; f.giro *= 1 - dt * 0.5;
      if (f.corte < 0) {
        const m = this.t - f.mal < 0.4 ? Math.sin(this.t * 50) * 4 : 0;
        if (this.ayuda && this.esBuena(f.q)) this.halo(c, f.x, f.y, f.r);
        c.save(); c.translate(f.x + m, f.y); c.rotate(f.giro);
        this.fruta(c, f, false);
        this.circulo(c, 0, 0, f.r * 0.7, '#fffdf5'); this.tinta(c, 2.6); c.rotate(-f.giro + Math.sin(f.giro) * 0.2); this.carga(c, f.q, 0, 0, f.r * 0.64);
        c.restore();
      } else {
        f.corte += dt;
        [-1, 1].forEach((s) => { c.save(); c.translate(f.x, f.y); c.rotate(f.ang); c.translate(0, s * f.corte * 95); c.rotate(s * f.corte * 1.6); c.beginPath(); c.rect(-f.r * 1.5, s > 0 ? 0 : -f.r * 1.5, f.r * 3, f.r * 1.5); c.clip(); this.fruta(c, f, true); c.restore(); });
      }
      return f.y < this.H + f.r * 3 || f.vy < 0;
    });
    // Filo de luz
    this.filo = this.filo.filter((p) => this.t - p.t < 0.16);
    if (this.filo.length > 1) { c.lineCap = 'round'; for (let i = 1; i < this.filo.length; i++) { const a = this.filo[i - 1]; const b = this.filo[i]; const k = i / this.filo.length; c.strokeStyle = 'rgba(127,240,255,.6)'; c.lineWidth = 15 * k; c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 6 * k; c.stroke(); } }
  }
}
