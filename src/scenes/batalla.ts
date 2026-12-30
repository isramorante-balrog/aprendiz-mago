import { fx } from '../audio/efectos';
import { tacto } from '../core/haptica';
import { Armado } from './armado';
import { ATAQUES } from './ataques';
import { azarFijo, limita, mezcla, suave } from './base';
import { DISENOS } from './mechas';
import { estrella } from './particulas';
import { turno } from './variantes';

type Cx = CanvasRenderingContext2D;
const HANGARES = [['#101a3e', '#1d2f63', '#2b4587', '#32457d', '#1a2650'], ['#2a1238', '#4a1f5a', '#7a3a78', '#5a2f68', '#331a40'], ['#0c2f33', '#15504f', '#237a70', '#2a6a64', '#123a3a'], ['#3a1a14', '#6a2f1e', '#a8552e', '#7a4430', '#40221a']];
export const ESCENARIOS = ['ciudad', 'noche', 'playa', 'volcán', 'nieve', 'desierto', 'luna', 'bosque'] as const;

/** Robot contra kaiju: 16 robots, 16 kaijus, 16 ataques y 8 escenarios que se barajan sin repetirse. */
export class Mecha extends Armado {
  private kaiju: string;
  private ataque: number;
  private lugar: number;
  private hangarN: number;
  private luz: string;
  private remate: number;
  constructor(total: number, vuelta: number) {
    const m = turno(16, vuelta, 5, 0);
    super(total, `mecha${m}`);
    // Cada 16 lecciones cambian las parejas: el mismo robot enfrenta a otro kaiju
    const era = Math.floor(vuelta / 16);
    this.kaiju = `kaiju${turno(16, vuelta, 7, 3 + era)}`;
    this.ataque = turno(16, vuelta, 3, 1 + era * 5);
    this.lugar = turno(8, vuelta, 3, era);
    this.hangarN = turno(4, vuelta, 1, 0);
    this.remate = turno(4, vuelta, 3, era);
    this.luz = DISENOS[m].col[4];
    this.cargar(this.kaiju);
  }
  protected alEncajar() { fx.pieza(); tacto.fuerte(); this.ps.emitir(22, this.W / 2, this.piso - 110, { c: [this.luz, '#fff', '#ffc72e'], vel: 280, tam: 4 }); }
  protected alTerminar() { fx.energia(); }
  protected pinta(c: Cx, dt: number) {
    this.avanzaArmado(dt);
    const alto = Math.min(this.piso * 0.86, this.W * 0.6, 290);
    if (this.fin < 0) return this.hangar(c, alto);
    this.batalla(c, alto * 0.78);
  }
  private hangar(c: Cx, alto: number) {
    const H = HANGARES[this.hangarN];
    this.cielo(c, H[0], H[1], H[2]);
    const cx = this.W / 2;
    c.strokeStyle = 'rgba(170,200,255,.18)';
    c.lineWidth = 3;
    if (this.hangarN % 2) for (let i = 1; i < 7; i++) { c.beginPath(); c.arc(cx, this.piso, i * 62, Math.PI, 0); c.stroke(); } else { for (let i = 0; i < 9; i++) { const x = (this.W * i) / 8; c.beginPath(); c.moveTo(x, 0); c.lineTo(x, this.piso); c.stroke(); } for (let y = 30; y < this.piso; y += 52) { c.beginPath(); c.moveTo(0, y); c.lineTo(this.W, y); c.stroke(); } }
    for (let i = 0; i < 6; i++) this.caja(c, 14, this.piso - 24 - i * 24, 12, 15, 4, i / 6 < this.avance ? this.luz : 'rgba(255,255,255,.14)');
    for (let i = 0; i < 6; i++) this.caja(c, this.W - 26, this.piso - 24 - i * 24, 12, 15, 4, i / 6 < this.avance ? '#ffc72e' : 'rgba(255,255,255,.14)');
    const g = c.createRadialGradient(cx, this.piso - alto * 0.5, 10, cx, this.piso - alto * 0.5, alto * 0.9);
    g.addColorStop(0, `rgba(200,240,255,${0.24 + this.golpe * 0.4})`);
    g.addColorStop(1, 'rgba(200,240,255,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, this.W, this.H);
    this.suelo(c, H[3], H[4]);
    for (let i = 0; i < 8; i++) this.caja(c, cx - 104 + i * 26, this.piso + 12, 20, 6, 1, i % 2 ? '#ffc72e' : '#22243a');
    [-1, 1].forEach((s) => {
      const k = this.llega ? Math.sin(this.llega.k * Math.PI) : 0;
      const x = cx + s * (alto * 0.62 - k * alto * 0.16);
      const y = this.piso - alto * (0.55 + Math.sin(this.t * 1.1 + s) * 0.03);
      c.strokeStyle = '#6a7fb5';
      c.lineWidth = 11;
      c.lineJoin = 'round';
      c.beginPath(); c.moveTo(cx + s * this.W * 0.5, y - 60); c.lineTo(cx + s * alto * 0.8, y - 70); c.lineTo(x, y); c.stroke();
      this.circulo(c, cx + s * alto * 0.8, y - 70, 8, '#ffc72e');
      this.circulo(c, x, y, 8, '#e6455a');
      if (k > 0.4) this.ps.emitir(1, x, y, { c: ['#fff', '#ffc72e'], vel: 140, tam: 3, vida: 0.4 });
    });
    this.sombra(c, cx, this.piso + 8, alto * 0.36, 0.4);
    this.modelo(c, this.que, cx, this.piso + 8, alto, { ...this.pose, activo: this.golpe * 0.5 });
  }
  private paisaje(c: Cx) {
    const { W, piso } = this;
    const l = ESCENARIOS[this.lugar];
    const edificios = (a: string, b: string, v: string) => { for (let i = 0; i < 16; i++) { const h = 34 + azarFijo(i) * 88; const x = (i * W) / 14 - 16; this.caja(c, x, piso - h, W / 15, h + 10, 3, i % 2 ? a : b); for (let k = 0; k < h / 16 - 1; k++) if (azarFijo(i * 9 + k) > 0.4) this.caja(c, x + 6 + (k % 2) * 9, piso - h + 8 + k * 14, 6, 7, 1, v); } };
    if (l === 'ciudad') { this.cielo(c, '#3a2a78', '#c0588f', '#ffb27a'); this.circulo(c, W * 0.5, piso * 0.6, 46, 'rgba(255,232,170,.85)'); edificios('#4b3a86', '#5b4798', '#ffe28a'); this.suelo(c, '#5a4a78', '#35294f'); }
    if (l === 'noche') { this.cielo(c, '#0c1238', '#1f2b66', '#3f4f9c'); this.astros(c, 60); this.circulo(c, W * 0.5, piso * 0.36, 38, '#fff3d0'); this.circulo(c, W * 0.5 + 12, piso * 0.33, 7, '#e8d8a8'); edificios('#1a2250', '#242e66', '#7ff0ff'); this.suelo(c, '#2f3a70', '#171d42'); }
    if (l === 'playa') { this.cielo(c, '#36a8ea', '#a5e4f7', '#fff3d0'); this.circulo(c, W * 0.5, piso * 0.3, 30, '#fff6c8'); this.caja(c, -10, piso - 60, W + 20, 70, 0, '#2a8fd0'); for (let i = 0; i < 9; i++) this.caja(c, ((i * 97 + this.t * 14) % (W + 90)) - 50, piso - 52 + (i % 4) * 14, 52, 4, 2, 'rgba(255,255,255,.5)'); this.colinas(c, '#5fae6a', piso - 58, 26, 120); this.suelo(c, '#ffe0a0', '#e8b86a'); }
    if (l === 'volcán') { this.cielo(c, '#3a1230', '#a8303a', '#ff8a4a'); const v = W * 0.5; c.fillStyle = '#4a2436'; c.beginPath(); c.moveTo(v - 170, piso); c.lineTo(v - 34, piso - 150); c.lineTo(v + 34, piso - 150); c.lineTo(v + 170, piso); c.fill(); c.fillStyle = '#ffb02e'; c.beginPath(); c.moveTo(v - 34, piso - 150); c.lineTo(v + 34, piso - 150); c.lineTo(v + 44, piso - 110); c.lineTo(v + 16, piso - 128); c.lineTo(v - 6, piso - 84); c.lineTo(v - 20, piso - 126); c.lineTo(v - 48, piso - 104); c.fill(); if (Math.random() < 0.3) this.ps.emitir(1, v, piso - 154, { c: ['#ff7a2b', '#ffc72e'], vel: 220, abre: 1.3, tam: 6 }); this.suelo(c, '#6a3040', '#381a2a'); }
    if (l === 'nieve') { this.cielo(c, '#6fa8e8', '#c4e2f8', '#ffffff'); this.colinas(c, '#a9c8ea', piso, 130, 150, 0, true); this.colinas(c, '#dcecfa', piso + 4, 50, 110); this.suelo(c, '#ffffff', '#bcd9f0'); for (let i = 0; i < 34; i++) this.circulo(c, (azarFijo(i) * W + this.t * 16 + i) % W, (azarFijo(i + 40) * this.H + this.t * 38) % this.H, 2.6, '#fff'); }
    if (l === 'desierto') { this.cielo(c, '#4a9ae0', '#ffe0a8', '#ffc98a'); this.circulo(c, W * 0.5, piso * 0.4, 36, '#fff6d6'); [[0.4, 90], [0.58, 126]].forEach(([k, h]) => { c.fillStyle = '#e0a05c'; c.beginPath(); c.moveTo(W * k - h, piso); c.lineTo(W * k, piso - h); c.lineTo(W * k + h, piso); c.fill(); c.fillStyle = 'rgba(120,60,30,.2)'; c.beginPath(); c.moveTo(W * k, piso - h); c.lineTo(W * k + h, piso); c.lineTo(W * k + h * 0.2, piso); c.fill(); }); this.colinas(c, '#e8b36a', piso + 4, 26, 130); this.suelo(c, '#f0c078', '#c98a45'); }
    if (l === 'luna') { this.cielo(c, '#070a24', '#141a4a', '#2a2a6a'); this.astros(c, 90); this.circulo(c, W * 0.5, piso * 0.4, 42, '#3f8fe0'); this.circulo(c, W * 0.5 - 14, piso * 0.36, 15, '#58c98a'); this.circulo(c, W * 0.5 + 16, piso * 0.5, 10, '#58c98a'); this.colinas(c, '#6a6a96', piso, 44, 140); this.suelo(c, '#a8a8cc', '#5c5c86'); for (let i = 0; i < 7; i++) { c.fillStyle = 'rgba(50,50,100,.3)'; c.beginPath(); c.ellipse(azarFijo(i + 2) * W, piso + 14 + azarFijo(i) * 30, 22, 5, 0, 0, 6.3); c.fill(); } }
    if (l === 'bosque') { this.cielo(c, '#58b8a8', '#c0ecc0', '#fff6cc'); for (let i = 0; i < 15; i++) { const x = (i * W) / 13 - 10; const h = 80 + azarFijo(i + 7) * 80; for (let k = 0; k < 3; k++) { c.fillStyle = i % 2 ? '#2f8a5a' : '#3f9f66'; c.beginPath(); c.moveTo(x - 32 + k * 7, piso - k * h * 0.27); c.lineTo(x, piso - h * (0.48 + k * 0.26)); c.lineTo(x + 32 - k * 7, piso - k * h * 0.27); c.fill(); } } this.suelo(c, '#7fbf5a', '#3f7f3f'); }
  }
  private batalla(c: Cx, alto: number) {
    const f = this.fin;
    this.paisaje(c);
    const at = ATAQUES[this.ataque];
    const k = limita((f - 1.3) / 2.05);
    const pega = f > 1.9 && f < 3.4;
    const cae = suave((f - 3.2) / 0.7);
    const rx = mezcla(-alto * 0.5, this.W * 0.24, suave(f / 0.9));
    const kx0 = mezcla(this.W + alto, this.W * 0.78, suave((f - 0.3) / 1));
    const kh = alto * 0.88;
    const y = this.piso + 10;
    this.en(0.35, 'p1', () => { fx.pisada(); this.sacude = 0.8; });
    this.en(0.8, 'p2', () => { fx.pisada(); this.sacude = 0.8; });
    this.en(1.15, 'r', () => { fx.rugido(); tacto.fuerte(); });
    this.en(1.35, 's', () => at.suena());
    this.en(3.35, 'b', () => { fx.boom(); this.sacude = 1; tacto.fuerte(); this.ps.emitir(60, kx0, y - alto * 0.5, { f: 'estrella', vel: 340, tam: 9, vida: 1.4 }); });
    this.en(3.8, 'x', () => { fx.boing(); this.fiesta(90); });
    this.sombra(c, kx0, y, alto * 0.4, 0.35);
    // Cuatro formas de perder: mareado, sale volando, se encoge o se hace amigo
    let kx = kx0 + (pega && k > 0.5 ? Math.sin(this.t * 60) * 4 : 0);
    let ky = y; let giro = cae * 0.16; let sx = 1 + cae * 0.08; let sy = 1 - cae * 0.16;
    if (this.remate === 1) { const v = Math.max(0, f - 3.35); kx += v * 190; ky -= v * 210; giro = v * 7; sx = sy = Math.max(0.05, 1 - v * 0.42); }
    if (this.remate === 2) { giro = 0; sx = sy = 1 - cae * 0.62; ky -= cae * Math.abs(Math.sin(this.t * 7)) * 18; }
    if (this.remate === 3) { giro = cae * Math.sin(this.t * 6) * 0.1; sx = 1; sy = 1; ky -= cae * Math.abs(Math.sin(this.t * 6)) * 12; }
    if (sx > 0.06) this.modelo(c, this.kaiju, kx, ky, kh, { activo: f < 2 || (this.remate > 1 && cae > 0.5) ? 1 : 0.3 }, { giro, sx, sy });
    if (cae > 0.5 && this.remate === 0) for (let i = 0; i < 4; i++) { const a = this.t * 3 + (i * Math.PI) / 2; c.fillStyle = '#ffe066'; estrella(c, kx + Math.cos(a) * kh * 0.32, this.piso - kh * 0.82 + Math.sin(a) * 9, 8, a); }
    if (cae > 0.5 && this.remate === 3) for (let i = 0; i < 4; i++) { const q = (this.t * 0.5 + i / 4) % 1; const x = kx + Math.sin(i * 3 + this.t) * 34; const yy = y - kh - q * 50; c.globalAlpha = 1 - q; c.fillStyle = '#ff5a8a'; c.beginPath(); c.moveTo(x, yy + 9); c.bezierCurveTo(x - 18, yy - 3, x - 8, yy - 15, x, yy - 5); c.bezierCurveTo(x + 8, yy - 15, x + 18, yy - 3, x, yy + 9); c.fill(); c.globalAlpha = 1; }
    const tiro = { k, t: this.t, px: rx + alto * 0.12, py: y - alto * 0.6, kx: kx0 - kh * 0.08, ky: y - kh * 0.5, alto, W: this.W, piso: this.piso, ps: this.ps, color: this.luz };
    // El robot se mueve según el ataque y regresa al terminar
    let m: { dx?: number; dy?: number; giro?: number } = {};
    if (f > 1.3) { const vuelve = 1 - suave((f - 3.45) / 0.5); if (f < 3.35) m = at.pinta(c, tiro) ?? {}; else if (vuelve > 0) { m = this.ultimo; m = { dx: (m.dx ?? 0) * vuelve, dy: (m.dy ?? 0) * vuelve, giro: (m.giro ?? 0) * vuelve }; } if (f < 3.35) this.ultimo = m; }
    this.sombra(c, rx + (m.dx ?? 0), y, alto * 0.36, 0.35);
    this.modelo(c, this.que, rx + (m.dx ?? 0), y + (m.dy ?? 0) - Math.abs(Math.sin(this.t * 9)) * (f > 3.9 ? 16 : 0), alto, { activo: pega ? 1 : 0.4 }, { giro: m.giro ?? 0 });
  }
  private ultimo: { dx?: number; dy?: number; giro?: number } = {};
}
