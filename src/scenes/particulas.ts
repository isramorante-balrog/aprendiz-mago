export type Forma = 'chispa' | 'humo' | 'estrella' | 'confeti' | 'tierra' | 'burbuja' | 'nieve';
interface P { x: number; y: number; vx: number; vy: number; v: number; vida: number; t: number; c: string; f: Forma; r: number; g: number }
export const COLORES = ['#ffc72e', '#ef5b6b', '#47b5e6', '#58c98a', '#a98cf0', '#ff8a2b'];

/** Sistema de partículas con tope fijo para sostener 60 cuadros por segundo. */
export class Particulas {
  private ps: P[] = [];
  constructor(private tope = 220) {}
  get vivas() { return this.ps.length; }
  emitir(n: number, x: number, y: number, o: { f?: Forma; c?: string | string[]; vel?: number; ang?: number; abre?: number; tam?: number; vida?: number; g?: number; dx?: number } = {}) {
    const { f = 'chispa', c = COLORES, vel = 160, ang = -Math.PI / 2, abre = Math.PI * 2, tam = 5, vida = 0.9, g = f === 'humo' ? -40 : 320, dx = 0 } = o;
    for (let i = 0; i < n && this.ps.length < this.tope; i++) {
      const a = ang + (Math.random() - 0.5) * abre;
      const s = vel * (0.35 + Math.random() * 0.75);
      this.ps.push({
        x: x + (Math.random() - 0.5) * dx, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, v: vida * (0.6 + Math.random() * 0.6), vida: vida * (0.6 + Math.random() * 0.6),
        t: tam * (0.6 + Math.random() * 0.8), c: Array.isArray(c) ? c[Math.floor(Math.random() * c.length)] : c, f, r: Math.random() * 6.3, g,
      });
      const q = this.ps[this.ps.length - 1];
      q.vida = q.v;
    }
  }
  paso(dt: number) {
    for (const p of this.ps) {
      p.vy += p.g * dt;
      if (p.f === 'confeti') { p.vx *= 1 - 1.6 * dt; p.vy *= 1 - 1.6 * dt; }
      if (p.f === 'humo') { p.vx *= 1 - 2 * dt; p.t += dt * 14; }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.r += dt * 5;
      p.v -= dt;
    }
    this.ps = this.ps.filter((p) => p.v > 0);
  }
  dibujar(c: CanvasRenderingContext2D) {
    for (const p of this.ps) {
      const k = Math.max(0, p.v / p.vida);
      c.globalAlpha = p.f === 'humo' ? k * 0.45 : Math.min(1, k * 2);
      c.fillStyle = p.c;
      if (p.f === 'confeti') {
        c.save();
        c.translate(p.x, p.y);
        c.rotate(p.r);
        c.scale(1, Math.cos(p.r * 1.7));
        c.fillRect(-p.t, -p.t * 0.55, p.t * 2, p.t * 1.1);
        c.restore();
      } else if (p.f === 'estrella') {
        estrella(c, p.x, p.y, p.t * (0.4 + k * 0.6), p.r * 0.3);
      } else {
        c.beginPath();
        c.arc(p.x, p.y, Math.max(0.2, p.f === 'chispa' ? p.t * k : p.t), 0, 6.3);
        c.fill();
        if (p.f === 'burbuja') { c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.arc(p.x - p.t * 0.3, p.y - p.t * 0.3, p.t * 0.25, 0, 6.3); c.fill(); }
      }
    }
    c.globalAlpha = 1;
  }
}
export function estrella(c: CanvasRenderingContext2D, x: number, y: number, r: number, giro = 0) {
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = giro - Math.PI / 2 + (i * Math.PI) / 5;
    const q = i % 2 ? r * 0.45 : r;
    c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q);
  }
  c.closePath();
  c.fill();
}
