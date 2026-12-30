import { fx } from '../../audio/efectos';
import { tacto } from '../../core/haptica';
import type { Carga } from '../../core/retos';
import { azarFijo, limita, suave } from '../../scenes/base';
import { Juego, dist, type Gesto } from './base';

type Cx = CanvasRenderingContext2D;
interface Bicho { nombre: string; cuerpo: string; panza: string; forma: 'gota' | 'bola' | 'larga' | 'cubo' | 'nube'; orejas: 'punta' | 'larga' | 'cuerno' | 'hoja' | 'antena' | 'aleta' | 'llama'; cola: string }
/** Criaturas originales de la app. */
export const CRIATURAS: Bicho[] = [
  { nombre: 'Chispín', cuerpo: '#36c5b0', panza: '#d3f7ea', forma: 'nube', orejas: 'larga', cola: '#ff9f43' },
  { nombre: 'Hojita', cuerpo: '#6cc56a', panza: '#d9f5c4', forma: 'gota', orejas: 'hoja', cola: '#3f8a45' },
  { nombre: 'Brasita', cuerpo: '#ff7a3d', panza: '#ffe0a8', forma: 'gota', orejas: 'llama', cola: '#ffc72e' },
  { nombre: 'Gotín', cuerpo: '#4fb8ee', panza: '#d5f2ff', forma: 'bola', orejas: 'aleta', cola: '#2f7fd6' },
  { nombre: 'Rocko', cuerpo: '#a08a78', panza: '#d8c8b4', forma: 'cubo', orejas: 'cuerno', cola: '#6f5a4a' },
  { nombre: 'Nubi', cuerpo: '#e6ecff', panza: '#fff', forma: 'nube', orejas: 'antena', cola: '#a9b8f0' },
  { nombre: 'Moradín', cuerpo: '#9b74e6', panza: '#e3d3ff', forma: 'larga', orejas: 'punta', cola: '#6a3fb0' },
  { nombre: 'Rosalú', cuerpo: '#ff8fb8', panza: '#ffe3ee', forma: 'bola', orejas: 'punta', cola: '#e0518f' },
  { nombre: 'Tornillo', cuerpo: '#8fa3c4', panza: '#dfe8f7', forma: 'cubo', orejas: 'antena', cola: '#e6455a' },
  { nombre: 'Coralí', cuerpo: '#ff6f7d', panza: '#ffd6d0', forma: 'larga', orejas: 'aleta', cola: '#ffb02e' },
  { nombre: 'Lunito', cuerpo: '#3f4f9c', panza: '#ffe28a', forma: 'gota', orejas: 'larga', cola: '#7ff0ff' },
  { nombre: 'Kiwito', cuerpo: '#a7c94a', panza: '#f1f7c0', forma: 'nube', orejas: 'cuerno', cola: '#7a5640' },
];
export function pintaCriatura(c: Cx, i: number, x: number, base: number, alto: number, t: number, o: { feliz?: boolean; mira?: number } = {}) {
  const b = CRIATURAS[i % CRIATURAS.length];
  const k = alto / 100;
  const re = Math.sin(t * 4 + i) * 0.035;
  c.save();
  c.translate(x, base);
  c.scale(k * (1 + re), k * (1 - re));
  const el = (cx: number, cy: number, rx: number, ry: number, f: string, g = 0) => { c.fillStyle = f; c.beginPath(); c.ellipse(cx, cy, rx, ry, g, 0, 6.3); c.fill(); };
  const pa = (f: string, d: string) => { c.fillStyle = f; c.fill(new Path2D(d)); };
  c.save(); c.translate(30, -24); c.rotate(Math.sin(t * 5 + i) * 0.2);
  if (b.orejas === 'llama') { pa(b.cola, 'M0 0Q26 -4 22 -34Q34 -12 30 4Q18 18 0 8Z'); pa('#ff4d3a', 'M4 4Q20 2 20 -16Q26 0 20 8Q12 14 4 8Z'); } else if (b.orejas === 'larga') pa(b.cola, 'M0 4Q14 -2 16 -12Q8 -26 22 -30Q38 -30 34 -14Q30 6 4 12Z'); else pa(b.cola, 'M0 -2Q24 -26 34 -12Q34 6 0 10Z');
  c.restore();
  // Orejas detrás
  const par = (f: () => void) => { f(); c.save(); c.scale(-1, 1); f(); c.restore(); };
  if (b.orejas === 'punta') par(() => { pa(b.cuerpo, 'M10 -76L34 -104L38 -62Z'); pa(b.cola, 'M18 -78L31 -94L33 -68Z'); });
  if (b.orejas === 'larga') par(() => { c.save(); c.rotate(Math.sin(t * 3 + i) * 0.05); pa(b.cuerpo, 'M8 -78Q26 -122 42 -112Q46 -92 28 -66Z'); pa(b.cola, 'M30 -112Q42 -116 43 -108Q44 -100 38 -92Z'); c.restore(); });
  if (b.orejas === 'cuerno') par(() => pa('#fff3d6', 'M16 -80Q18 -98 32 -102Q28 -84 30 -72Z'));
  if (b.orejas === 'aleta') par(() => pa(b.cola, 'M30 -60Q58 -84 56 -52Q58 -34 32 -42Z'));
  if (b.orejas === 'antena') par(() => { c.strokeStyle = b.cola; c.lineWidth = 4; c.beginPath(); c.moveTo(12, -78); c.quadraticCurveTo(16, -98, 26, -100); c.stroke(); el(27, -101, 6, 6, b.cola); });
  el(-17, -4, 12, 7, b.cola); el(17, -4, 12, 7, b.cola);
  c.fillStyle = b.cuerpo;
  if (b.forma === 'bola') el(0, -43, 41, 41, b.cuerpo);
  if (b.forma === 'gota') pa(b.cuerpo, 'M0 -90Q14 -74 32 -58Q50 -30 34 -10Q20 0 0 0Q-20 0 -34 -10Q-50 -30 -32 -58Q-14 -74 0 -90Z');
  if (b.forma === 'larga') { c.beginPath(); c.roundRect(-30, -86, 60, 84, 28); c.fill(); }
  if (b.forma === 'cubo') { c.beginPath(); c.roundRect(-38, -80, 76, 76, 15); c.fill(); }
  if (b.forma === 'nube') { el(-22, -30, 24, 26, b.cuerpo); el(22, -30, 24, 26, b.cuerpo); el(0, -52, 34, 32, b.cuerpo); el(0, -24, 34, 22, b.cuerpo); }
  if (b.orejas === 'hoja') { pa(b.cola, 'M0 -84Q-26 -112 -30 -92Q-26 -78 0 -82Q26 -78 30 -92Q26 -112 0 -84Z'); }
  if (b.orejas === 'llama') pa(b.cola, 'M-14 -76Q-16 -98 0 -108Q-2 -96 10 -96Q18 -88 14 -74Z');
  el(0, -24, 24, 20, b.panza);
  const m = (o.mira ?? 0) * 4;
  if (o.feliz) { c.strokeStyle = '#2b2350'; c.lineWidth = 5; c.lineCap = 'round'; [-16, 16].forEach((q) => { c.beginPath(); c.arc(q, -50, 7, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); }); } else {
    const pestaneo = Math.sin(t * 1.3 + i * 2) > 0.985 ? 0.1 : 1;
    [-16, 16].forEach((q) => { el(q, -53, 9, 11 * pestaneo, '#2b2350'); el(q + 2.5 + m * 0.4, -57, 3.6, 4 * pestaneo, '#fff'); el(q - 3, -49, 1.8, 2 * pestaneo, '#fff'); });
  }
  el(-27, -41, 6, 4, 'rgba(255,90,120,.5)'); el(27, -41, 6, 4, 'rgba(255,90,120,.5)');
  c.fillStyle = '#7a2340'; c.beginPath(); c.arc(0, -42, o.feliz ? 8 : 5, 0, Math.PI); c.fill();
  c.restore();
}

interface Suelta { i: number; q: Carga; x: number; y: number; f: number; v: number; nace: number; huye: number; presa: boolean }
/** Atrapa criaturas: lanza el orbe mágico a la que trae la letra correcta. */
export class Criaturas extends Juego {
  private bs: Suelta[] = [];
  private orbe = { x: 0, y: 0, vx: 0, vy: 0, z: 0, e: 'listo' as 'listo' | 'toma' | 'vuela' | 'cierra', k: 0, giro: 0 };
  private rastro: [number, number, number][] = [];
  private presa: Suelta | null = null;
  protected remate = 1.4;
  private n = Math.abs(this.aj.semilla);
  private get base(): [number, number] { return [this.W / 2, this.H - 44]; }

  private poblar() {
    const v = this.H > this.W;
    while (this.bs.length < 3 && !this.acabado) {
      const usados = this.bs.map((b) => b.f);
      const carril = [0, 1, 2].find((q) => !usados.includes(q))!;
      const falta = !this.bs.some((b) => !b.presa && this.esBuena(b.q));
      let q = this.saca(falta);
      for (let z = 0; z < 6 && !falta && this.bs.some((b) => b.q.t === q.t && b.q.arte === q.arte); z++) q = this.saca(false);
      this.bs.push({ i: this.n++, q, f: carril, x: this.W * (0.2 + 0.3 * carril), y: v ? this.piso * (0.5 + 0.16 * ((carril * 2) % 3)) : this.piso - 6 - (carril % 2) * 20, v: (Math.random() < 0.5 ? -1 : 1) * 16, nace: 0, huye: 0, presa: false });
    }
  }
  private alto() { return Math.min(96, this.H * 0.27, this.W * 0.25); }
  gesto(): Gesto | null {
    if (this.orbe.e !== 'listo') return null;
    const b = this.bs.find((z) => z.nace >= 1 && !z.presa && this.esBuena(z.q));
    if (!b) return null;
    const [x, y] = this.base;
    const by = b.y - this.alto() * 0.5;
    return { tipo: 'arrastre', pts: [[x, y], [x + (b.x - x) * 0.3, y + (by - y) * 0.3], [x + (b.x - x) * 0.55, y + (by - y) * 0.55]] };
  }
  abajo(x: number, y: number) { const o = this.orbe; if (o.e !== 'listo' || this.acabado || dist(x, y, ...this.base) > 74) return; o.e = 'toma'; o.x = x; o.y = y; this.rastro = [[x, y, this.t]]; fx.toma(); }
  mueve(x: number, y: number) { const o = this.orbe; if (o.e !== 'toma') return; o.x = x; o.y = y; this.rastro.push([x, y, this.t]); this.rastro = this.rastro.slice(-8); }
  arriba(x: number, y: number) {
    const o = this.orbe;
    if (o.e !== 'toma') return;
    const [bx, by] = this.base;
    const dx = x - bx;
    const dy = y - by;
    if (dy > -16) { o.e = 'listo'; return; }
    // El lanzamiento busca a la criatura más cercana a la dirección del dedo
    const ang = Math.atan2(dy, dx);
    const h = this.alto();
    const m = this.bs.filter((b) => !b.presa).map((b) => { const a = Math.atan2(b.y - h * 0.5 - by, b.x - bx); return { b, d: Math.abs(a - ang) }; }).sort((p, q) => p.d - q.d)[0];
    o.e = 'vuela'; o.k = 0; o.vx = x; o.vy = y;
    this.presa = m && m.d < 0.3 ? m.b : null;
    this.meta2 = this.presa ? null : [bx + Math.cos(ang) * 300, by + Math.sin(ang) * 300];
    fx.fiu();
  }
  private meta2: [number, number] | null = null;
  private regresa() { const [x, y] = this.base; Object.assign(this.orbe, { e: 'listo', x, y, k: 0 }); }
  protected escena(c: Cx, dt: number) {
    this.poblar();
    const { W, piso } = this;
    this.cielo(c, '#64c7f5', '#b8ecf7', '#f2fbd9');
    this.circulo(c, W * 0.84, this.techo + 20, 24, '#fff3b0');
    this.colinas(c, '#a5d9b5', piso * 0.86, 70, 130, this.t * 2);
    this.suelo(c, '#8ed06a', '#4f9a45', this.H > W ? this.H * 0.3 : piso * 0.72);
    for (let i = 0; i < 26; i++) { const x = azarFijo(i) * W; const y = (this.H > W ? this.H * 0.32 : piso * 0.76) + azarFijo(i + 50) * this.H * 0.6; c.strokeStyle = 'rgba(40,110,50,.35)'; c.lineWidth = 2.4; for (let q = -1; q < 2; q++) { c.beginPath(); c.moveTo(x + q * 3, y); c.lineTo(x + q * 6 + Math.sin(this.t * 2 + i) * 2, y - 9); c.stroke(); } if (i % 4 === 0) this.circulo(c, x + 14, y - 4, 3, ['#fff', '#ffd23f', '#ff8fb8'][i % 3]); }
    const h = this.alto();
    const o = this.orbe;
    [...this.bs].sort((a, b) => a.y - b.y).forEach((b) => {
      b.nace = Math.min(1, b.nace + dt * 1.8);
      if (b.presa) return;
      b.huye = Math.max(0, b.huye - dt);
      const paso = Math.abs(Math.sin(this.t * 5 + b.i)) * 12;
      const cx = W * (0.2 + 0.3 * b.f);
      b.x += b.v * dt * (b.huye > 0 ? 4 : 1);
      if (Math.abs(b.x - cx) > W * 0.085) { b.v = Math.abs(b.v) * Math.sign(cx - b.x); }
      this.sombra(c, b.x, b.y + 2, h * 0.36 * (1 - paso / 60));
      pintaCriatura(c, b.i, b.x, b.y - paso + (1 - suave(b.nace)) * 50, h * suave(b.nace), this.t, { mira: Math.sign(b.v), feliz: b.huye > 0 });
      // Letrero que carga
      const r = h * 0.29;
      const y = b.y - h * 1.2 - paso - r * 0.2;
      if (this.ayuda && this.esBuena(b.q)) this.halo(c, b.x, y, r * 1.2);
      this.caja(c, b.x - r * 1.35, y - r, r * 2.7, r * 2, r * 0.6, '#fffdf5');
      c.fillStyle = '#fffdf5'; c.beginPath(); c.moveTo(b.x - 7, y + r - 1); c.lineTo(b.x + 7, y + r - 1); c.lineTo(b.x, y + r + 9); c.fill();
      this.carga(c, b.q, b.x, y, r * 0.92, undefined, undefined, r * 2.45);
    });
    // Orbe
    const [bx, by] = this.base;
    if (o.e === 'listo') { o.x = bx; o.y = by + Math.sin(this.t * 3) * 3; }
    let esc = 1;
    if (o.e === 'vuela') {
      o.k += dt * 2;
      const k = limita(o.k);
      const m = this.presa;
      const [tx, ty] = m ? [m.x, m.y - h * 0.5] : this.meta2!;
      o.x = o.vx + (tx - o.vx) * k; o.y = o.vy + (ty - o.vy) * k - Math.sin(k * Math.PI) * 50; o.giro += dt * 18; esc = 1 - k * 0.4;
      if (o.k >= 1) {
        if (!m) this.regresa();
        else if (this.esBuena(m.q)) { m.presa = true; o.e = 'cierra'; o.k = 0; fx.energia(); this.ps.emitir(26, o.x, o.y, { c: ['#fff', '#7ff0ff', '#ffd23f'], vel: 220, tam: 6, g: 0 }); this.acerto(m.q, o.x, o.y); }
        else { fx.boing(); m.huye = 1.4; this.erro(m.q); this.regresa(); }
      }
    } else if (o.e === 'cierra') {
      const m = this.presa!;
      o.k += dt * 1.15;
      esc = 0.72;
      o.y += (m.y - 14 - o.y) * Math.min(1, dt * 9);
      o.giro = o.k > 0.4 && o.k < 1.5 ? Math.sin(o.k * 17) * 0.45 : 0;
      if (o.k < 0.35) { c.globalAlpha = 1 - o.k * 2.6; pintaCriatura(c, m.i, m.x, m.y, h * Math.max(0.05, 1 - o.k * 2.8), this.t, { feliz: true }); c.globalAlpha = 1; }
      if (o.k >= 1.6) { fx.campanitas(); tacto.exito(); this.ps.emitir(20, o.x, o.y, { f: 'estrella', vel: 190, tam: 8 }); this.bs = this.bs.filter((b) => b !== m); this.presa = null; this.regresa(); }
    }
    const R = 27 * esc;
    if (o.e === 'listo') this.resplandor(c, o.x, o.y, 62, '140,240,255', 0.55);
    c.save(); c.translate(o.x, o.y); c.rotate(o.giro);
    this.circulo(c, 0, 0, R, '#6a45d8'); this.circulo(c, R * 0.12, R * 0.14, R * 0.8, '#8a68f0'); this.circulo(c, R * 0.2, R * 0.24, R * 0.55, '#b79bff');
    c.strokeStyle = '#7ff0ff'; c.lineWidth = R * 0.1; c.beginPath(); c.ellipse(0, 0, R * 1.18, R * 0.36, -0.5, 0, 6.3); c.stroke(); this.estrella(c, 0, 0, R * 0.56, '#ffd84a'); this.brillo(c, 0, 0, R);
    c.restore();
  }
}
