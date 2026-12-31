import { fx } from '../../audio/efectos';
import { tacto } from '../../core/haptica';
import type { Carga } from '../../core/retos';
import { azarFijo, limita, mezcla, suave } from '../../scenes/base';
import { Juego, COL, dist, type Gesto, type Punto } from './base';

type Cx = CanvasRenderingContext2D;
interface Carta { q: Carga; ranura: number; x: number; y: number; nace: number; mal: number; col: number }
interface Piso { q: Carga; dx: number; col: number; apl: number }

/**
 * Torre de cartas: hay que elegir la carta correcta, subirla con el dedo y
 * soltarla justo encima de una torre que se mece. Si queda chueca, la torre se
 * mece más; nunca se cae. El personaje trepa cada piso nuevo hasta la bandera.
 */
export class Torre extends Juego {
  private mano: Carta[] = []; private pisos: Piso[] = [];
  private toma: Carta | null = null; private n = Math.abs(this.aj.semilla);
  private camara = 0; private chueca = 0; private tiembla = 0; private trepa = 1; private pone = -1; private de: Punto = [0, 0]; private bandera = 0; private forma = '';
  protected remate = 3;
  private get v() { return this.H > this.W; }
  private get h() { return this.v ? Math.min(66, this.H * 0.095) : Math.min(50, this.H * 0.15); }
  private get w() { return this.h * 1.9; }
  private get cx() { return this.v ? this.W / 2 : this.W * 0.36; }
  /** Altura en pantalla donde se mantiene la punta de la torre. */
  private get cima() { return this.v ? this.H * 0.44 : this.H * 0.64; }
  private get suelo() { return this.v ? this.H * 0.68 : this.H * 0.9; }
  private get carta() { const s = this.v ? Math.min(this.W * 0.27, this.H * 0.17) : Math.min(this.H * 0.27, this.W * 0.15); return s; }
  private ranura(i: number): Punto { return this.v ? [this.W * (0.2 + i * 0.3), this.H - this.carta * 0.66 - 14] : [this.W * (0.72 + (i % 2) * 0.17), this.H * (0.36 + i * 0.22)]; }
  private get angulo() { const n = this.pisos.length; return Math.sin(this.t * (1.5 - n * 0.03)) * (0.012 + n * 0.0042 + this.chueca * 0.0011) + Math.sin(this.t * 19) * this.tiembla * 0.02; }
  /** Punto de la torre a cierta altura en pisos, ya mecida. */
  private punto(n: number, dx = 0): [number, number, number] {
    const y0 = this.suelo + this.camara; const a = this.angulo; const alto = n * this.h; const k = n / Math.max(4, this.pisos.length);
    return [this.cx + dx + Math.sin(a * k) * alto * 1.5, y0 - alto, a * k * 1.5];
  }
  private reparte() {
    const forma = `${this.v}`; if (forma !== this.forma) { this.forma = forma; this.mano.forEach((m) => { [m.x, m.y] = this.ranura(m.ranura); }); this.camara = 0; }
    if (this.acabado || this.pone >= 0) return;
    if (this.mano.length) return;
    // Mano nueva en cada piso: la correcta cae en cualquiera de los tres lugares
    const van = this.salio; let r = Math.floor(Math.random() * 3); if (van.length > 1 && van.at(-1) === r && van.at(-2) === r) r = (r + 1 + Math.floor(Math.random() * 2)) % 3; van.push(r);
    const mano = [this.saca(true)];
    for (let z = 0; mano.length < 3; z++) { const q = this.reto.malas[Math.floor(Math.random() * this.reto.malas.length)]; const otra = z % 2 ? q : this.saca(false); if (z > 40 || (!this.esBuena(otra) && !mano.some((m) => m.t === otra.t && m.arte === otra.arte))) mano.push(z > 40 ? q : otra); }
    mano.forEach((q, i) => { const ranura = (r + i) % 3; const [x, y] = this.ranura(ranura); this.mano.push({ q, ranura, x, y, nace: -0.18 * ranura, mal: 0, col: this.n++ }); });
  }
  private salio: number[] = [];
  private revuelve() { const rs = Math.random() < 0.5 ? [1, 2, 0] : [2, 0, 1]; this.mano.forEach((m) => { m.ranura = rs[m.ranura]; }); }
  gesto(): Gesto | null {
    const m = this.mano.find((z) => this.esBuena(z.q) && z.nace >= 1 && z.mal <= 0); if (!m || this.toma || this.pone >= 0 || this.trepa < 1) return null;
    const [x, y] = this.punto(this.pisos.length + 0.5); const a = this.ranura(m.ranura); return { tipo: 'arrastre', pts: [a, [(a[0] + x) / 2, (a[1] + y) / 2 - 10], [x, y]] };
  }
  abajo(x: number, y: number) {
    if (this.acabado || this.pone >= 0) return; const s = this.carta;
    const m = this.mano.filter((z) => z.mal <= 0 && z.nace > 0.4 && dist(z.x, z.y, x, y) < s * 0.72).sort((a, b) => dist(a.x, a.y, x, y) - dist(b.x, b.y, x, y))[0];
    if (!m) return; this.toma = m; fx.toma(); tacto.leve();
  }
  mueve(x: number, y: number) { if (this.toma) { this.toma.x = x; this.toma.y = y - 16; } }
  arriba() {
    const m = this.toma; this.toma = null; if (!m) return;
    const [x, y] = this.punto(this.pisos.length + 0.5); const [rx, ry] = this.ranura(m.ranura); const cerca = Math.abs(m.x - x) < this.w * 0.85 && Math.abs(m.y - y) < this.h * 1.7;
    if (!cerca) { if (dist(m.x, m.y, rx, ry) < 20) this.avisos.elige?.(m.q); fx.suave(); return; }
    if (!this.esBuena(m.q)) { m.mal = 1; fx.boing(); tacto.leve(); this.tiembla = 1; this.erro(m.q); this.revuelve(); return; }
    this.pone = 0; this.de = [m.x, m.y]; this.mano = [];
    this.pisos.push({ q: m.q, dx: limita((m.x - x) * 0.45, -this.w * 0.2, this.w * 0.2), col: m.col, apl: 1 }); fx.fiu();
  }
  protected alGanar() { this.trepa = 0; }

  private dibujaPiso(c: Cx, p: Piso, x: number, y: number, giro: number, k = 1) {
    const { w, h } = this; const col = COL[p.col % COL.length]; c.save(); c.translate(x, y); c.rotate(giro); const s = Math.sin(p.apl * 14) * p.apl * 0.16; c.scale(k * (1 + s), k * (1 - s));
    // Dos cartas dobladas hacen las paredes; la carta elegida es la fachada
    [-1, 1].forEach((u) => { c.fillStyle = u < 0 ? '#ffe9b8' : '#e8c987'; c.beginPath(); c.moveTo(u * w * 0.5, h * 0.42); c.lineTo(u * w * 0.38, -h * 0.38); c.lineTo(u * w * 0.24, -h * 0.38); c.lineTo(u * w * 0.3, h * 0.42); c.closePath(); c.fill(); this.tinta(c, 3); });
    this.placa(c, -w * 0.34, -h * 0.36, w * 0.68, h * 0.78, 6, col, 3); this.placa(c, -w * 0.29, -h * 0.29, w * 0.58, h * 0.64, 5, '#fffdf5', 2); this.carga(c, p.q, 0, h * 0.03, h * 0.34, undefined, undefined, w * 0.5);
    this.placa(c, -w * 0.56, -h * 0.5, w * 1.12, h * 0.15, 4, '#ff8a5c', 3); c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(-w * 0.52, -h * 0.47, w * 1.04, h * 0.035);
    c.restore();
  }
  protected escena(c: Cx, dt: number) {
    const { W, H, h, w } = this; this.reparte(); const n = this.pisos.length; const sube = limita(n / this.reto.cuantos);
    this.tiembla = Math.max(0, this.tiembla - dt * 1.4); this.trepa = Math.min(1, this.trepa + dt * 1.5);
    const quiere = Math.max(0, this.cima - (this.suelo - n * h)); this.camara += (quiere - this.camara) * Math.min(1, dt * 2.6);
    // El cielo cambia con la altura: día, atardecer y estrellas
    const paso = (a: string[], b: string[], k: number) => a.map((x, i) => mezclaColor(x, b[i], k)); const dia = ['#54b8f2', '#a6e2fb', '#e6f8ff']; const tarde = ['#5a4ac8', '#ff8fa8', '#ffd9a0']; const noche = ['#140f42', '#34288a', '#7a4ac0'];
    this.cielo(c, ...(sube < 0.55 ? paso(dia, tarde, suave(sube / 0.55)) : paso(tarde, noche, suave((sube - 0.55) / 0.45))));
    if (sube > 0.4) for (let i = 0; i < 40; i++) { c.globalAlpha = limita((sube - 0.4) * 2) * (0.5 + 0.5 * Math.sin(this.t * 2 + i)); this.estrella(c, azarFijo(i) * W, azarFijo(i + 50) * H * 0.7, 1.5 + azarFijo(i + 9) * 2.4, '#fff'); } c.globalAlpha = 1;
    const cam = this.camara; this.circulo(c, W * 0.84, H * 0.16 + cam * 0.12, 26, sube > 0.6 ? '#fff3c8' : '#ffe066'); this.tinta(c, 3);
    for (let i = 0; i < 9; i++) { const x = ((azarFijo(i * 3) * (W + 160) + this.t * (6 + i % 3 * 4)) % (W + 160)) - 80; const y = H * 0.5 - i * h * 1.7 + cam * 0.7; if (y < -40 || y > H) continue; const r = 15 + azarFijo(i) * 11; c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.arc(x, y, r, 0, 6.3); c.arc(x + r, y + 4, r * 0.8, 0, 6.3); c.arc(x - r, y + 5, r * 0.7, 0, 6.3); c.fill(); }
    // Ciudad de papel y suelo
    const y0 = this.suelo + cam; if (y0 - 170 < H) { for (let i = 0; i < 9; i++) { const bw = W / 8; const bh = 50 + azarFijo(i + 4) * 95; const x = i * bw - bw * 0.4; this.placa(c, x, y0 - bh * 0.8, bw * 0.86, bh, 4, ['#7f9be8', '#9a8af0', '#6fc0d8'][i % 3], 3); c.fillStyle = 'rgba(255,245,190,.8)'; for (let a = 0; a < 2; a++) for (let b = 0; b < 3; b++) c.fillRect(x + bw * (0.18 + a * 0.32), y0 - bh * 0.7 + b * 20, bw * 0.16, 9); } this.placa(c, -10, y0, W + 20, H + 400, 0, '#58b85a', 4); this.placa(c, this.cx - w * 0.85, y0 - 5, w * 1.7, 16, 6, '#c98a4a', 3); }
    this.chueca = this.pisos.reduce((a, p) => a + Math.abs(p.dx), 0);
    this.pisos.forEach((p, i) => { p.apl = Math.max(0, p.apl - dt * 2); if (i === n - 1 && this.pone >= 0) return; const [x, y, a] = this.punto(i + 0.5, p.dx); if (y < H + h) this.dibujaPiso(c, p, x, y, a); });
    if (this.pone >= 0) {
      this.pone += dt * 3.6; const p = this.pisos[n - 1]; const [x, y, a] = this.punto(n - 0.5, p.dx); const k = suave(this.pone); this.dibujaPiso(c, p, mezcla(this.de[0], x, k), mezcla(this.de[1], y, k), a * k);
      if (this.pone >= 1) { this.pone = -1; p.apl = 1; this.trepa = 0; this.tiembla = 0.35 + Math.abs(p.dx) / w; fx.encaja(); tacto.medio(); this.ps.emitir(12, x, y + h * 0.4, { f: 'tierra', c: ['#fff', '#ffe9b8'], vel: 150, tam: 4 }); this.acerto(p.q, x, y); }
    }
    // Sitio donde va la siguiente
    const cimaN = this.pone >= 0 ? n - 1 : n; if (!this.acabado && this.pone < 0) { const [x, y, a] = this.punto(n + 0.5); c.save(); c.translate(x, y); c.rotate(a); c.setLineDash([8, 7]); c.lineDashOffset = -this.t * 22; c.strokeStyle = this.toma ? '#ffe066' : 'rgba(255,255,255,.75)'; c.lineWidth = this.toma ? 5 : 3; c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, 8); c.stroke(); if (this.toma) { c.fillStyle = 'rgba(255,224,102,.25)'; c.fill(); } c.restore(); }
    // Trepa de un brinco al piso nuevo; mientras se elige, espera al lado de la carta que viene
    { const al = h * 1.35; const k = suave(this.trepa); const [ax, ay] = this.punto(Math.max(0, cimaN - 1)); const [bx, by, g] = this.punto(cimaN); const lado = this.acabado ? 0 : -w * 0.36; const x = mezcla(ax, bx, k) + lado; const y = mezcla(ay, by, k) - Math.sin(k * Math.PI) * h * 0.9; this.avatar(c, x, y, al, { pose: k < 1 || this.acabado ? 'brinca' : 'quieto', giro: g + (this.tiembla > 0.3 ? Math.sin(this.t * 20) * 0.1 : 0) }); }
    if (this.acabado) { this.bandera = Math.min(1, this.bandera + dt * 1.6); const [x, y] = this.punto(n); const px = x + w * 0.34; const alto = h * 1.9 * suave(this.bandera); c.beginPath(); c.moveTo(px, y); c.lineTo(px, y - alto); this.tinta(c, 7); c.strokeStyle = '#fff'; c.lineWidth = 3.4; c.stroke(); c.fillStyle = '#ff5f7e'; c.beginPath(); c.moveTo(px, y - alto); for (let i = 0; i <= 6; i++) c.lineTo(px + i * h * 0.17, y - alto + Math.sin(this.t * 8 - i) * 3); for (let i = 6; i >= 0; i--) c.lineTo(px + i * h * 0.17, y - alto + h * 0.62 + Math.sin(this.t * 8 - i) * 3); c.closePath(); c.fill(); this.tinta(c, 3); this.estrella(c, px + h * 0.5, y - alto + h * 0.3, h * 0.19, '#ffe066'); }
    // La mano de cartas
    if (this.acabado) return;
    if (this.v) { const y = H - this.carta * 1.36 - 14; c.fillStyle = 'rgba(30,20,70,.45)'; c.beginPath(); c.roundRect(8, y, W - 16, H - y - 6, 22); c.fill(); } else { c.fillStyle = 'rgba(30,20,70,.4)'; c.beginPath(); c.roundRect(W * 0.63, this.techo, W * 0.355, H - this.techo - 10, 22); c.fill(); }
    [...this.mano].sort((a, b) => Number(a === this.toma) - Number(b === this.toma)).forEach((m) => {
      m.nace = Math.min(1, m.nace + dt * 3.4); m.mal = Math.max(0, m.mal - dt * 1.3); const [rx, ry] = this.ranura(m.ranura); const s = this.carta;
      if (m !== this.toma) { m.x += (rx - m.x) * Math.min(1, dt * 11); m.y += (ry - m.y) * Math.min(1, dt * 11); }
      c.save(); c.translate(m.x, m.y); c.rotate(m.mal > 0 ? Math.sin(this.t * 30) * 0.14 * m.mal : m === this.toma ? this.angulo : (m.ranura - 1) * (this.v ? 0.05 : 0.02)); const k = suave(m.nace) * (m === this.toma ? 1.08 : 1); c.scale(k, k); if (m.mal > 0) c.globalAlpha = 0.6;
      const cw = s * 0.98; const ch = s * 1.16; c.fillStyle = 'rgba(20,10,50,.3)'; c.beginPath(); c.roundRect(-cw / 2 + 3, -ch / 2 + 6, cw, ch, 12); c.fill(); this.placa(c, -cw / 2, -ch / 2, cw, ch, 12, COL[m.col % COL.length], 4); this.placa(c, -cw * 0.42, -ch * 0.42, cw * 0.84, ch * 0.84, 8, '#fffdf5', 2.4);
      if (this.ayuda && this.esBuena(m.q)) { c.strokeStyle = `rgba(255,224,90,${0.6 + 0.4 * Math.sin(this.t * 6)})`; c.lineWidth = 8; c.beginPath(); c.roundRect(-cw / 2 - 4, -ch / 2 - 4, cw + 8, ch + 8, 15); c.stroke(); }
      this.carga(c, m.q, 0, 0, s * 0.42, undefined, undefined, cw * 0.76); c.restore();
    });
  }
}
/** Mezcla dos colores #rrggbb. */
function mezclaColor(a: string, b: string, k: number) { const f = (x: string, i: number) => parseInt(x.slice(1 + i * 2, 3 + i * 2), 16); return `rgb(${[0, 1, 2].map((i) => Math.round(f(a, i) + (f(b, i) - f(a, i)) * k)).join(',')})`; }
