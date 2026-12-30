import { fx } from '../../audio/efectos';
import type { Carga } from '../../core/retos';
import { azarFijo, suave } from '../../scenes/base';
import { Juego, dist, pintaArte, type Gesto } from './base';

interface Oculto { q: Carga; x: number; y: number; r: number; ve: number; hallado: number; mal: number }
/** Exploradores de noche: la linterna descubre lo que está escondido. */
export class Linterna extends Juego {
  private os: Oculto[] = [];
  private luz = { x: 0, y: 0, on: false };
  private forma = '';
  private dia = 0;
  protected remate = 1.9;
  private esc = Math.abs(this.aj.semilla) % 3;
  private acomoda() {
    const v = this.H > this.W;
    if (this.forma === `${v}`) return;
    this.forma = `${v}`;
    const falta = this.reto.cuantos - this.hechos;
    if (!this.os.length) {
      const b = [...this.reto.buenas].sort(() => Math.random() - 0.5);
      const m = [...this.reto.malas].sort(() => Math.random() - 0.5);
      const qs = [...Array.from({ length: falta }, (_, i) => b[i % b.length]), ...Array.from({ length: Math.max(3, 7 - falta) }, (_, i) => m[i % m.length])].filter(Boolean).sort(() => Math.random() - 0.5);
      this.os = qs.map((q) => ({ q, x: 0, y: 0, r: 30, ve: 0, hallado: 0, mal: 0 }));
      this.luz.x = this.W / 2; this.luz.y = this.H * 0.55;
    }
    const n = this.os.length;
    const cols = v ? 2 : Math.ceil(n / 2);
    const f = Math.ceil(n / cols);
    const aw = this.W / cols;
    const ah = (this.H - this.techo - 14) / f;
    const r = Math.min(aw * 0.36, ah * 0.36, 42);
    this.os.forEach((o, i) => { o.r = r; o.x = aw * ((i % cols) + 0.5) + (azarFijo(i + 5) - 0.5) * (aw - r * 2.2) * 0.8; o.y = this.techo + ah * (Math.floor(i / cols) + 0.5) + (azarFijo(i + 15) - 0.5) * (ah - r * 2.2) * 0.8; });
  }
  gesto(): Gesto | null {
    const o = this.os.find((z) => !z.hallado && this.esBuena(z.q));
    if (!o) return null;
    return { tipo: 'toque', pts: [[o.x, o.y]], veces: 1 };
  }
  abajo(x: number, y: number) { this.luz = { x, y, on: true }; this.prueba(x, y); }
  mueve(x: number, y: number) { if (this.luz.on) { this.luz.x = x; this.luz.y = y; } }
  arriba() { this.luz.on = false; }
  private prueba(x: number, y: number) {
    if (this.acabado) return;
    const o = this.os.filter((z) => !z.hallado).find((z) => dist(z.x, z.y, x, y) < z.r * 1.15);
    if (!o) return;
    if (this.esBuena(o.q)) { o.hallado = 0.01; fx.desbloqueo(); this.acerto(o.q, o.x, o.y); } else { o.mal = 1; fx.boing(); this.erro(o.q); }
  }
  private fondo(c: CanvasRenderingContext2D) {
    const { W, H, piso } = this;
    if (this.esc === 0) { // Campamento
      this.cielo(c, '#2c3a78', '#5a5fa8'); this.astros(c, 40); for (let i = 0; i < 9; i++) { const x = azarFijo(i) * W; const h = 120 + azarFijo(i + 4) * 90; c.fillStyle = i % 2 ? '#2f6a4a' : '#3a7a55'; for (let k = 0; k < 3; k++) { c.beginPath(); c.moveTo(x - 42 + k * 9, piso - k * h * 0.26); c.lineTo(x, piso - h * (0.5 + k * 0.25)); c.lineTo(x + 42 - k * 9, piso - k * h * 0.26); c.fill(); } }
      this.suelo(c, '#5f9a55', '#3a6a3c'); c.fillStyle = '#ff8a4a'; c.beginPath(); c.moveTo(W * 0.62, piso + 20); c.lineTo(W * 0.74, piso - 74); c.lineTo(W * 0.88, piso + 20); c.fill(); c.fillStyle = '#7a3a2a'; c.beginPath(); c.moveTo(W * 0.7, piso + 20); c.lineTo(W * 0.74, piso - 50); c.lineTo(W * 0.79, piso + 20); c.fill();
    } else if (this.esc === 1) { // Cueva de cristales
      this.cielo(c, '#4a3f78', '#7a5f9a'); for (let i = 0; i < 14; i++) { const x = (i * W) / 13; const h = 30 + azarFijo(i) * 70; c.fillStyle = '#352c5c'; c.beginPath(); c.moveTo(x - 22, -5); c.lineTo(x, h); c.lineTo(x + 22, -5); c.fill(); c.beginPath(); c.moveTo(x - 18, H + 5); c.lineTo(x + 8, H - h * 0.8); c.lineTo(x + 26, H + 5); c.fill(); }
      for (let i = 0; i < 9; i++) { const x = azarFijo(i + 60) * W; const y = this.techo + azarFijo(i + 70) * (H - this.techo); c.fillStyle = ['#7ff0ff', '#ff9ad5', '#b8ff9a'][i % 3]; c.beginPath(); c.moveTo(x, y - 20); c.lineTo(x + 9, y); c.lineTo(x, y + 9); c.lineTo(x - 9, y); c.fill(); }
    } else { // Cuarto de juegos
      this.cielo(c, '#6a86c4', '#8fa8dc'); for (let i = 0; i < 40; i++) this.estrella(c, azarFijo(i) * W, azarFijo(i + 40) * piso, 6, 'rgba(255,255,255,.16)'); this.suelo(c, '#b98a62', '#8a5f3f'); this.caja(c, W * 0.06, piso - 118, 96, 122, 6, '#a8683a'); for (let k = 0; k < 3; k++) { this.caja(c, W * 0.06 + 6, piso - 112 + k * 38, 84, 32, 3, '#7a4526'); for (let i = 0; i < 6; i++) this.caja(c, W * 0.06 + 10 + i * 13, piso - 106 + k * 38, 10, 26, 2, ['#e6455a', '#ffc72e', '#58c98a', '#47b5e6'][(i + k) % 4]); } pintaArte(c, 'cama', W * 0.78, piso - 26, 130);
    }
  }
  protected escena(c: CanvasRenderingContext2D, dt: number) {
    this.acomoda();
    this.fondo(c);
    const L = this.luz;
    const R = Math.min(105, this.W * 0.25);
    if (!this.tocado) { L.x = this.W / 2 + Math.cos(this.t * 0.9) * this.W * 0.3; L.y = this.H * 0.56 + Math.sin(this.t * 1.7) * this.H * 0.2; }
    const cara = (o: Oculto) => { const m = o.mal > 0 ? Math.sin(this.t * 45) * 4 * o.mal : 0; this.circulo(c, o.x + m, o.y, o.r, 'rgba(255,250,235,.95)'); this.carga(c, o.q, o.x + m, o.y, o.r * 0.9); };
    this.os.forEach((o) => { o.mal = Math.max(0, o.mal - dt * 2); if (!o.hallado) cara(o); });
    if (this.acabado) this.dia = Math.min(1, this.dia + dt * 1.2);
    // Oscuridad con un hueco de luz
    const g = c.createRadialGradient(L.x, L.y, R * 0.3, L.x, L.y, R);
    const a = 0.92 * (1 - this.dia);
    g.addColorStop(0, `rgba(255,240,170,${0.12 * (1 - this.dia)})`); g.addColorStop(0.72, `rgba(20,16,50,${0.22 * (1 - this.dia)})`); g.addColorStop(1, `rgba(10,8,32,${a})`);
    c.fillStyle = g; c.fillRect(-20, -20, this.W + 40, this.H + 40);
    c.strokeStyle = `rgba(255,244,190,${0.5 * (1 - this.dia)})`; c.lineWidth = 3; c.beginPath(); c.arc(L.x, L.y, R * 0.86, 0, 6.3); c.stroke();
    this.os.forEach((o, i) => {
      if (o.hallado) { o.hallado = Math.min(1, o.hallado + dt * 2.5); this.resplandor(c, o.x, o.y, o.r * 2.2 * suave(o.hallado), '255,232,130', 0.8); cara(o); this.estrella(c, o.x + o.r * 0.8, o.y - o.r * 0.8, 12 * suave(o.hallado), '#ffd84a', this.t); } else if (!this.acabado && dist(o.x, o.y, L.x, L.y) > R * 0.7) { // Ojitos curiosos en la oscuridad
        if (Math.sin(this.t * 0.9 + i * 1.7) > -0.2) { const p = Math.sin(this.t * 2 + i * 3) > 0.96 ? 0.15 : 1; [-7, 7].forEach((q) => { c.fillStyle = this.ayuda && this.esBuena(o.q) ? '#ffe066' : 'rgba(255,255,255,.8)'; c.beginPath(); c.ellipse(o.x + q, o.y, 4.5, 6 * p, 0, 0, 6.3); c.fill(); this.circulo(c, o.x + q + 1, o.y + 1, 2.4 * p, '#1a1238'); }); }
      }
      if (this.ayuda && this.esBuena(o.q) && !o.hallado) this.halo(c, o.x, o.y, o.r);
    });
  }
}
