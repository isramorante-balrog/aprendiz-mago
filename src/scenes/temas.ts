import { fx } from '../audio/efectos';
import { tacto } from '../core/haptica';
import type { TemaId } from '../core/tipos-estado';
import { EscenaTema, azarFijo, limita, mezcla, suave } from './base';
import { Armado } from './armado';
import { ordenDe } from './maqueta';
import { Mecha } from './batalla';
import { Arcoiris, Arrecife, Baile, Basquet, CastilloMagico, Escoba, Explorador, Futbol, Heladeria, JardinHadas, PastelGigante, Pocion, TesoroMarino } from './mundos';
import { giraTono, tenido } from './variantes';
import { estrella } from './particulas';

// ───────────── Carros: construcción ─────────────
class Construccion extends Armado {
  private x = 0;
  private giro = 0;
  private monton = 0;
  private v: number;
  constructor(total: number, variante: number) {
    // 5 máquinas × 4 colores
    const cual = ['oruga', 'cargador', 'minero', 'torre', 'tractocamion'][variante % 5];
    super(total, tenido(cual, [0, 150, -35, 200][Math.floor(variante / 5 + variante) % 4]));
    this.cual = cual;
    this.v = variante;
  }
  private cual: string;
  protected alEncajar() { fx.pieza(); tacto.medio(); this.ps.emitir(16, this.W / 2, this.piso - 60, { c: ['#ffe28a', '#ff8a2b', '#fff'], vel: 230, tam: 4 }); this.ps.emitir(6, this.W / 2, this.piso, { f: 'humo', c: '#f3e0bd', abre: 3, vel: 90, tam: 9, dx: 120 }); }
  protected alReforzar() { fx.motor(); this.ps.emitir(8, this.W / 2 - 40, this.piso - 110, { f: 'humo', c: '#6a7690', vel: 60, abre: 0.7, tam: 6 }); }
  protected alTerminar() { fx.motor(); }
  protected pinta(c: CanvasRenderingContext2D, dt: number) {
    this.avanzaArmado(dt);
    const aire = [['#ffcf8a', '#ffe7b8', '#fff3d8', '#e9b878', '#d29a5c'], ['#5bbcf0', '#b7e8f9', '#f4fde0', '#a5d3b0', '#7fb98a'], ['#2b2a68', '#8a5a9c', '#ffae8a', '#5a4a86', '#4a3a70'], ['#8fc0ec', '#dcecfa', '#ffffff', '#c4d9ee', '#a8c4e0']][this.v % 4];
    this.cielo(c, aire[0], aire[1], aire[2]);
    this.circulo(c, this.W * 0.82, this.piso * 0.34, 30, '#fff6d6');
    this.colinas(c, aire[3], this.piso, 80, 150);
    // Edificio en obra al fondo
    const bx = this.W * 0.1;
    c.strokeStyle = '#c08a55';
    c.lineWidth = 4;
    for (let i = 0; i < 4; i++) { c.strokeRect(bx, this.piso - 30 - i * 30, 74, 30); this.caja(c, bx + 6, this.piso - 24 - i * 30, 62 * limita(this.avance * 5 - i), 20, 2, '#d99a6a'); }
    this.colinas(c, aire[4], this.piso + 4, 34, 90);
    this.suelo(c, '#b97a48', '#85522f');
    for (let i = 0; i < 14; i++) this.caja(c, azarFijo(i) * this.W, this.piso + 12 + azarFijo(i + 9) * 40, 14, 3, 1.5, 'rgba(70,35,20,.28)');
    [0.05, 0.93].forEach((k) => { const x = this.W * k; c.fillStyle = '#ff7a2b'; c.beginPath(); c.moveTo(x - 9, this.piso + 14); c.lineTo(x, this.piso - 16); c.lineTo(x + 9, this.piso + 14); c.fill(); this.caja(c, x - 6, this.piso - 2, 12, 5, 1, '#fff'); this.caja(c, x - 12, this.piso + 12, 24, 4, 2, '#d9571a'); });
    const h = Math.min(165, this.W * 0.42);
    let act = this.golpe * 0.6;
    if (this.fin >= 0) {
      act = 1;
      const f = this.fin;
      if (this.cual !== 'torre') { const v = f < 1 ? 0 : f < 2.4 ? 46 : 0; this.x += v * dt; this.giro += (v * dt) / 18; }
      this.en(0.5, 'c', () => fx.claxon());
      [1.4, 2.5, 3.4].forEach((s, i) => this.en(s, `e${i}`, () => { fx.excavar(); tacto.medio(); this.monton++; this.ps.emitir(26, this.W / 2 + this.x + h * 0.7, this.piso - 20, { f: 'tierra', c: ['#8a5a3a', '#a8713f', '#6f4226'], vel: 240, abre: 1.6, tam: 6 }); }));
      this.en(3.8, 'fiesta', () => this.fiesta());
      if (Math.floor(this.t * 9) % 2 === 0) this.ps.emitir(1, this.W / 2 + this.x - h * 0.45, this.piso - h * 0.62, { f: 'humo', c: '#6a7690', vel: 50, abre: 0.6, tam: 5 });
      const mx = this.W / 2 + 60 + h * 0.75;
      c.fillStyle = '#8a5a3a';
      c.beginPath();
      c.ellipse(mx, this.piso + 6, 22 + this.monton * 12, 8 + this.monton * 11, 0, Math.PI, 0);
      c.fill();
    }
    const y = this.piso + 14 + (act > 0.5 ? Math.sin(this.t * 40) * 0.8 : 0);
    this.sombra(c, this.W / 2 + this.x, this.piso + 14, h * 0.75);
    this.modelo(c, this.que, this.W / 2 + this.x, y, h, { ...this.pose, activo: act, giro: this.giro });
  }
}

// ───────────── Carros: carrera ─────────────
const AUTOS = ['super', 'muscle', 'formula', 'todoterreno'];
const PISTAS = [
  { cielo: ['#2f9fe0', '#8fdcf5', '#e8f8f0'], lejos: '#7fc2b4', cerca: '#5aa98a', pista: ['#6b7288', '#454a60'] },
  { cielo: ['#141a4a', '#3a3a8c', '#d978a0'], lejos: '#2f2f6a', cerca: '#26265a', pista: ['#4a4a78', '#2a2a50'] },
  { cielo: ['#ff9a5c', '#ffd08a', '#fff0c0'], lejos: '#e0955c', cerca: '#c97a48', pista: ['#a8785a', '#6f4a3a'] },
  { cielo: ['#7fb2ec', '#d5e8fa', '#ffffff'], lejos: '#b0cdea', cerca: '#dcebf8', pista: ['#a9c0dc', '#7690b8'] },
  { cielo: ['#3a1a6a', '#a83f9c', '#ff8ac0'], lejos: '#5a2f86', cerca: '#7a3fa0', pista: ['#5a4a8c', '#2f2558'] },
];
class Carrera extends EscenaTema {
  private d = 0;
  private vel = 90;
  private nitro = 0;
  private giro = 0;
  private p: (typeof PISTAS)[number];
  private mio: string;
  private esMio: string;
  private rivales: string[];
  constructor(total: number, v: number) {
    super(total);
    this.p = PISTAS[v % 5];
    this.esMio = AUTOS[v % 4];
    this.mio = tenido(this.esMio, [0, 120, 215, 45, 285, 170][v % 6]);
    this.rivales = AUTOS.filter((x) => x !== this.esMio).map((x, i) => tenido(x, [0, 190, 90, 260][(v + i) % 4]));
    this.cargar(this.mio, ...this.rivales);
  }
  protected alAcertar() { this.nitro = 1; fx.turbo(); tacto.medio(); }
  protected alTerminar() { this.nitro = 1.6; fx.turbo(); }
  protected pinta(c: CanvasRenderingContext2D, dt: number) {
    this.nitro = Math.max(0, this.nitro - dt * 0.6);
    const n = limita(this.nitro);
    const freno = this.fin > 3 ? Math.max(0.15, 1 - (this.fin - 3) * 0.7) : 1;
    this.vel += ((110 + this.avance * 130 + n * 560) * freno - this.vel) * Math.min(1, dt * 4);
    this.d += this.vel * dt;
    this.giro += (this.vel * dt) / 15;
    this.cielo(c, ...this.p.cielo);
    if (this.p === PISTAS[1]) this.astros(c, 40);
    this.circulo(c, this.W * 0.16, this.piso * 0.3, 24, '#fff3b0');
    this.colinas(c, this.p.lejos, this.piso - 40, 90, 170, this.d * 0.08, true);
    this.colinas(c, this.p.cerca, this.piso - 36, 40, 110, this.d * 0.2);
    // Tribuna
    const tw = 220;
    for (let x = -((this.d * 0.45) % tw); x < this.W + tw; x += tw) {
      this.caja(c, x, this.piso - 82, 150, 46, 5, '#4a5a80');
      for (let i = 0; i < 36; i++) this.circulo(c, x + 8 + (i % 12) * 12, this.piso - 70 + Math.floor(i / 12) * 12 - Math.abs(Math.sin(this.t * 7 + i)) * (2 + n * 4), 4, ['#ffc72e', '#ef5b6b', '#fff', '#58c98a', '#ff8a2b'][i % 5]);
      this.caja(c, x - 4, this.piso - 94, 158, 10, 4, '#e6344a');
    }
    this.suelo(c, this.p.pista[0], this.p.pista[1], this.piso - 36);
    const by = this.piso - 38;
    for (let x = -((this.d) % 40) - 40; x < this.W + 40; x += 20) this.caja(c, x, by, 20.5, 7, 0, Math.round((x + (this.d % 40)) / 20) % 2 ? '#fff' : '#e6344a');
    for (let x = -((this.d) % 90) - 90; x < this.W + 90; x += 90) this.caja(c, x, this.piso - 2, 46, 5, 2, 'rgba(255,255,255,.75)');
    // Meta
    if (this.fin >= 0) {
      const mx = this.W * 1.5 - this.fin * 260;
      if (mx > -80) for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) this.caja(c, mx + j * 12, by + 8 + i * 12, 12.3, 12.3, 0, (i + j) % 2 ? '#fff' : '#22243a');
      this.caja(c, mx - 10, this.piso - 175, 9, 142, 3, '#dfe6f2');
      for (let i = 0; i < 9; i++) for (let j = 0; j < 2; j++) this.caja(c, mx - 6 + i * 11, this.piso - 175 + j * 11, 11.3, 11.3, 0, (i + j) % 2 ? '#fff' : '#22243a');
      this.en(2.6, 'meta', () => { fx.claxon(); tacto.exito(); this.fiesta(90); });
    }
    const hx = this.W * (0.3 + 0.12 * Math.sin(this.t * 0.7) * (1 - n)) + n * this.W * 0.1;
    // Rivales: cada tercio de la lección se rebasa uno
    this.rivales.forEach((r, i) => {
      const dif = (i + 0.7) / this.rivales.length - this.avance - Math.max(0, this.fin) * 0.35;
      const x = hx + dif * this.W * 1.5 + 40 + Math.sin(this.t * 1.3 + i * 2) * 8;
      if (x > -130 && x < this.W + 130) { this.sombra(c, x, this.piso + 1, 60); this.modelo(c, r, x, this.piso + Math.sin(this.t * 31 + i) * 0.7, r.startsWith('todoterreno') ? 66 : 50, { giro: this.giro * 0.9 }); }
    });
    if (n > 0.1) {
      c.strokeStyle = `rgba(255,255,255,${0.5 * n})`;
      c.lineWidth = 2.5;
      for (let i = 0; i < 16; i++) { const x = this.W - ((this.t * 1500 + azarFijo(i) * 900) % (this.W + 260)); const y = 20 + azarFijo(i + 20) * (this.piso - 10); c.beginPath(); c.moveTo(x, y); c.lineTo(x + 90 * n, y); c.stroke(); }
      this.ps.emitir(2, hx - 74, this.piso + 12, { c: ['#ffc72e', '#ff7a2b', '#7ff0ff'], ang: Math.PI, abre: 0.5, vel: 340, tam: 5, vida: 0.5, g: 0 });
    }
    this.sombra(c, hx, this.piso + 27, 78);
    this.modelo(c, this.mio, hx, this.piso + 28 + Math.sin(this.t * 34) * 0.8, this.esMio === 'todoterreno' ? 96 : 74, { activo: n, giro: this.giro }, { giro: -0.05 * n });
  }
}

// ───────────── Dinosaurios: huevo ─────────────
class Huevo extends EscenaTema {
  private temblor = 0;
  private nene: string;
  private mama: string;
  private mancha: string;
  private v: number;
  constructor(total: number, v: number) {
    super(total);
    this.v = v;
    const tono = [0, 70, 160, 210, 270, 320][v % 6];
    // Puede nacer un bebé, un raptor, un triceratops, un estegosaurio o un dragoncito
    this.nene = tenido(['bebe', 'raptor', 'trice', 'estego', 'dragon'][v % 5], tono);
    this.mama = tenido(['trice', 'raptor', 'trice', 'estego', 'trex'][v % 5], tono);
    this.mancha = giraTono('#7cc47a', tono);
    this.cargar(this.nene, this.mama);
  }
  protected alAcertar() { this.temblor = 1; fx.crujido(); tacto.medio(); this.ps.emitir(14, this.W / 2, this.piso - 70, { c: ['#fff3dd', '#ffcf9a', '#fff'], vel: 200, tam: 5 }); }
  protected alTerminar() { fx.crujido(); }
  protected pinta(c: CanvasRenderingContext2D, dt: number) {
    this.temblor = Math.max(0, this.temblor - dt * 1.1);
    selva(this, c, 0, this.v);
    const cx = this.W / 2;
    const y = this.piso + 16;
    const h = Math.min(170, this.piso * 0.72);
    // Mamá triceratops espera a un lado
    this.modelo(c, this.mama, this.W * 0.12, this.piso, h * 0.62, { activo: this.golpe * 0.5 });
    c.fillStyle = '#8a5a34';
    c.beginPath(); c.ellipse(cx, y, h * 0.56, 17, 0, 0, 6.3); c.fill();
    const f = this.fin;
    const nace = suave((f - 1.1) / 0.5);
    const rot = Math.sin(this.t * 46) * 0.05 * this.temblor + Math.sin(this.t * 1.8) * 0.015 + (f > 0 && f < 1.1 ? Math.sin(this.t * 60) * 0.06 : 0);
    if (nace > 0) {
      const sube = Math.sin(limita((f - 1.1) / 0.9) * Math.PI) * h * 0.5;
      const baila = f > 2.2 ? Math.abs(Math.sin(this.t * 7)) * 14 : 0;
      this.modelo(c, this.nene, cx, y - 8 - sube - baila, h * 0.78 * nace, {}, { giro: f > 2.2 ? Math.sin(this.t * 7) * 0.08 : 0, sy: 1 + (baila ? 0.04 : 0) });
    }
    this.en(1.1, 'nace', () => { fx.boom(); fx.boing(); this.sacude = 0.9; tacto.fuerte(); this.ps.emitir(50, cx, y - h * 0.5, { c: ['#fff3dd', '#ffcf9a', '#fff'], vel: 380, tam: 9, vida: 1.2 }); });
    this.en(2.2, 'ruge', () => { fx.rugido(); this.fiesta(70); });
    if (f < 1.1) {
      c.save();
      c.translate(cx, y);
      c.rotate(rot);
      this.cascaron(c, h);
      c.restore();
    } else {
      // Mitad inferior del cascarón
      c.save();
      c.translate(cx, y);
      c.beginPath();
      const w = h * 0.38;
      c.moveTo(-w * 1.2, -h * 0.24);
      for (let i = 0; i <= 8; i++) c.lineTo(-w * 1.2 + (w * 2.4 * i) / 8, -h * (i % 2 ? 0.36 : 0.22));
      c.lineTo(w * 1.2, 10); c.lineTo(-w * 1.2, 10);
      c.clip();
      this.cascaron(c, h);
      c.restore();
    }
  }
  private cascaron(c: CanvasRenderingContext2D, h: number) {
    const w = h * 0.38;
    const g = c.createLinearGradient(-w, 0, w, 0);
    g.addColorStop(0, '#fff8ea'); g.addColorStop(0.6, '#ffeccb'); g.addColorStop(1, '#e8c79a');
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(0, -h);
    c.bezierCurveTo(w * 0.8, -h, w * 1.1, -h * 0.5, w, -h * 0.3);
    c.bezierCurveTo(w * 0.9, 0, w * 0.4, 0, 0, 0);
    c.bezierCurveTo(-w * 0.4, 0, -w * 0.9, 0, -w, -h * 0.3);
    c.bezierCurveTo(-w * 1.1, -h * 0.5, -w * 0.8, -h, 0, -h);
    c.fill();
    [[-0.4, 0.62, 13], [0.45, 0.5, 10], [0.1, 0.26, 14], [-0.55, 0.32, 8], [0.25, 0.8, 8], [0.62, 0.24, 7]].forEach(([x, y, r]) => this.circulo(c, x * w, -y * h, r, this.mancha));
    // Grietas que crecen con cada acierto
    const n = this.avance * 6;
    c.strokeStyle = '#6f4a34';
    c.lineWidth = 3.2;
    c.lineJoin = 'round';
    c.lineCap = 'round';
    for (let i = 0; i < 6; i++) {
      const k = limita(n - i);
      if (k <= 0) continue;
      const s = i % 2 ? -1 : 1;
      let x = s * (4 + i * 5);
      let y = -h * (0.94 - i * 0.05);
      c.beginPath();
      c.moveTo(x, y);
      for (let q = 0; q < 6 * k; q++) { x += s * (azarFijo(i * 7 + q) * 15 - 4); y += h * 0.075; c.lineTo(x + (q % 2 ? 8 : -8), y); }
      c.stroke();
    }
    if (this.avance > 0.5) { const o = limita((this.avance - 0.5) * 4); this.circulo(c, -11, -h * 0.55, 10 * o, '#2b2350'); this.circulo(c, 15, -h * 0.55, 10 * o, '#2b2350'); this.circulo(c, -8, -h * 0.57, 4 * o, '#fff'); this.circulo(c, 18, -h * 0.57, 4 * o, '#fff'); }
  }
}
const SELVAS = [
  ['#ff9e7a', '#ffd08f', '#fff0bd', '#8fae52', '#7fa83f', '#4f7a30', '#b5616a'], ['#4fb4e8', '#b0e6f0', '#f4fbd8', '#6fbf7a', '#7cc25a', '#3f8a40', '#8a7a9c'],
  ['#231f5c', '#7a4a94', '#ff9a9a', '#4a5a7a', '#4a7a5c', '#264a3c', '#4a3560'], ['#8ac4f0', '#e0f0fb', '#ffffff', '#c0dcec', '#eef7fd', '#a8cbe4', '#a8a0bc'],
];
function selva(s: EscenaTema, c: CanvasRenderingContext2D, dx = 0, v = 0) {
  const q = SELVAS[v % 4];
  const e = s as unknown as { cielo: (c: CanvasRenderingContext2D, ...x: string[]) => void; colinas: (...a: unknown[]) => void; suelo: (...a: unknown[]) => void; circulo: (...a: unknown[]) => void };
  e.cielo(c, q[0], q[1], q[2]);
  e.circulo(c, s.W * 0.76, s.piso * 0.42, 34, '#fff3c9');
  // Volcán humeante
  const vx = (((s.W * 0.3 - dx * 0.06) % (s.W + 260)) + s.W + 260) % (s.W + 260) - 60;
  c.fillStyle = q[6];
  c.beginPath(); c.moveTo(vx - 100, s.piso); c.lineTo(vx - 22, s.piso - 128); c.lineTo(vx + 22, s.piso - 128); c.lineTo(vx + 100, s.piso); c.fill();
  c.fillStyle = '#ff7a3d';
  c.beginPath(); c.moveTo(vx - 22, s.piso - 128); c.lineTo(vx + 22, s.piso - 128); c.lineTo(vx + 30, s.piso - 108); c.lineTo(vx + 14, s.piso - 92); c.lineTo(vx, s.piso - 112); c.lineTo(vx - 14, s.piso - 84); c.lineTo(vx - 32, s.piso - 110); c.fill();
  for (let i = 0; i < 4; i++) { const k = (s.t * 0.22 + i / 4) % 1; c.globalAlpha = 0.5 * (1 - k); e.circulo(c, vx + Math.sin(i * 2 + s.t) * 12 + k * 30, s.piso - 134 - k * 80, 9 + k * 20, '#fff'); }
  c.globalAlpha = 1;
  e.colinas(c, q[3], s.piso, 74, 130, dx * 0.2);
  // Palmas
  for (let i = 0; i < 6; i++) {
    const w = s.W + 160;
    const x = (((azarFijo(i + 3) * w - dx * 0.5) % w) + w) % w - 80;
    const h = 66 + azarFijo(i) * 44;
    c.strokeStyle = '#8a5a34'; c.lineWidth = 8; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x, s.piso + 4); c.quadraticCurveTo(x + 8, s.piso - h * 0.5, x - 4, s.piso - h); c.stroke();
    c.strokeStyle = i % 2 ? '#3d8f45' : '#4ba552'; c.lineWidth = 7;
    for (let k = 0; k < 6; k++) { const a = -Math.PI * (0.02 + k * 0.19) + Math.sin(s.t * 1.2 + i) * 0.04; c.beginPath(); c.moveTo(x - 4, s.piso - h); c.quadraticCurveTo(x - 4 + Math.cos(a) * 26, s.piso - h + Math.sin(a) * 26 - 8, x - 4 + Math.cos(a) * 46, s.piso - h + Math.sin(a) * 22 + 12); c.stroke(); }
  }
  e.suelo(c, q[4], q[5]);
}

// ───────────── Dinosaurios: carrera ─────────────
class CarreraDino extends EscenaTema {
  private d = 0;
  private salto = -1;
  constructor(total: number, variante: number) { super(total); this.v = variante; this.base = ['trex', 'trice', 'raptor', 'estego'][variante % 4]; this.quien = tenido(this.base, [0, 80, 200, 300, 140][variante % 5]); this.cargar(this.quien); }
  private v: number;
  private base: string;
  private quien: string;
  private polvo = 0;
  protected alAcertar() { this.salto = 0; fx.boing(); tacto.medio(); }
  protected alTerminar() { this.salto = 0; }
  protected pinta(c: CanvasRenderingContext2D, dt: number) {
    const para = this.fin > 1.6;
    const v = para ? 0 : 130 + this.avance * 90 + this.golpe * 170;
    this.d += v * dt;
    selva(this, c, this.d, this.v);
    for (let x = -(this.d % 70); x < this.W + 70; x += 70) this.caja(c, x, this.piso + 24, 34, 5, 2.5, 'rgba(40,70,20,.25)');
    const h = Math.min(150, this.piso * 0.62) * (this.base === 'trex' ? 1 : 0.8);
    const x = this.W * 0.38;
    let y = this.piso + 18;
    let giro = 0;
    if (this.salto >= 0) {
      this.salto += dt * 1.25;
      const k = this.salto;
      y -= Math.sin(limita(k) * Math.PI) * 78;
      giro = -0.22 * Math.cos(limita(k) * Math.PI);
      // Volcancito que hay que saltar
      const vx = x + (0.5 - k) * this.W * 1.15;
      const b = this.piso + 20;
      const obs = (this.v + this.hechos) % 4;
      if (obs === 1) { this.caja(c, vx - 38, b - 26, 76, 26, 13, '#8a5a34'); this.circulo(c, vx + 27, b - 13, 13, '#e0b47c'); this.circulo(c, vx + 27, b - 13, 7, '#b9824e'); this.caja(c, vx - 24, b - 40, 9, 18, 4, '#8a5a34'); this.circulo(c, vx - 19, b - 42, 9, '#5fae4a'); }
      if (obs === 2) { this.circulo(c, vx - 14, b - 15, 20, '#8a8296'); this.circulo(c, vx + 14, b - 18, 24, '#a39bb0'); this.circulo(c, vx + 8, b - 26, 7, '#beb7ca'); }
      if (obs === 3) { c.fillStyle = '#4fb8ee'; c.beginPath(); c.ellipse(vx, b, 48, 10, 0, 0, 6.3); c.fill(); c.fillStyle = '#58b56a'; c.beginPath(); c.arc(vx, b - 14, 17, Math.PI, 0); c.fill(); this.caja(c, vx - 20, b - 16, 40, 13, 6, '#58b56a'); this.circulo(c, vx - 8, b - 27, 6, '#fff'); this.circulo(c, vx + 8, b - 27, 6, '#fff'); this.circulo(c, vx - 7, b - 27, 3, '#2b2350'); this.circulo(c, vx + 9, b - 27, 3, '#2b2350'); }
      if (obs === 0) {
      c.fillStyle = '#7a4652'; c.beginPath(); c.moveTo(vx - 38, b); c.lineTo(vx - 12, b - 44); c.lineTo(vx + 12, b - 44); c.lineTo(vx + 38, b); c.fill();
      c.fillStyle = '#ff7a2b'; c.beginPath(); c.moveTo(vx - 12, b - 44); c.lineTo(vx + 12, b - 44); c.lineTo(vx + 16, b - 30); c.lineTo(vx, b - 36); c.lineTo(vx - 15, b - 26); c.fill();
      if (Math.random() < 0.5) this.ps.emitir(1, vx, b - 48, { c: ['#ff7a2b', '#ffc72e'], vel: 150, abre: 0.9, tam: 5, vida: 0.6 });
      }
      if (k >= 1.6) this.salto = -1;
      if (k >= 1 && k - dt * 1.25 < 1) { this.sacude = 0.5; fx.pisada(); this.ps.emitir(12, x, this.piso + 18, { f: 'humo', c: '#d9c9a0', abre: 3, vel: 110, tam: 8, dx: 60 }); }
    } else if (!para) y -= Math.abs(Math.sin(this.t * 9)) * 9;
    if (!para && (this.polvo += dt) > 0.16) { this.polvo = 0; if (this.salto < 0) this.ps.emitir(1, x - h * 0.4, this.piso + 18, { f: 'humo', c: '#e4d5ac', ang: Math.PI, abre: 0.8, vel: 60, tam: 5 }); }
    const f = this.fin;
    this.en(1.9, 'r', () => { fx.rugido(); this.sacude = 1; tacto.fuerte(); });
    this.en(2.5, 'f', () => this.fiesta(80));
    const r = f > 1.9 && f < 3 ? Math.sin(((f - 1.9) / 1.1) * Math.PI) : 0;
    if (r > 0) { c.strokeStyle = `rgba(255,255,255,${r * 0.8})`; c.lineWidth = 5; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(x + h * 0.45, y - h * 0.78, 16 + ((this.t * 90 + i * 28) % 84), -0.7, 0.7); c.stroke(); } }
    this.sombra(c, x, this.piso + 18, h * 0.42 * (1 - (this.piso + 18 - y) / 220));
    this.modelo(c, this.quien, x, y, h * (1 + r * 0.12), { activo: para ? 0.5 : 1 }, { giro: giro - r * 0.12, sy: this.salto >= 0 ? 1.04 : 1 + Math.sin(this.t * 18) * 0.02 });
  }
}

// ───────────── Caballeros: forja ─────────────
class Forja extends Armado {
  constructor(total: number, v: number) { super(total, tenido('paladin', [0, 60, 120, 180, 230, 290][v % 6])); this.puestas.add('cuerpo'); this.orden = ordenDe(this.que); this.v = v; }
  private v: number;
  protected override alAcertar() {
    const meta = Math.round((this.hechos / this.total) * this.orden.length);
    const falta = this.orden.filter((o) => !this.puestas.has(o) && this.llega?.id !== o);
    if (this.orden.length - falta.length < meta && falta.length) { if (!this.llega) this.llega = { id: falta[0], k: 0 }; fx.forja(); } else this.alReforzar();
  }
  protected override alReforzar() { fx.forja(); this.chispas(); }
  private chispas() { this.ps.emitir(22, this.W * 0.2, this.piso - 34, { c: ['#ffe28a', '#ff8a2b', '#fff'], vel: 260, abre: 2.4, tam: 4 }); }
  protected alEncajar() { fx.forja(); tacto.medio(); this.ps.emitir(20, this.W * 0.56, this.piso - 90, { f: 'estrella', vel: 220, tam: 6 }); }
  protected alTerminar() { fx.campanitas(); }
  protected pinta(c: CanvasRenderingContext2D, dt: number) {
    this.avanzaArmado(dt);
    castillo(this, c, this.v);
    const f = this.fin;
    // Fragua y yunque
    const ax = this.W * 0.2;
    this.caja(c, ax - 62, this.piso - 92, 46, 96, 6, '#5a4a63');
    this.caja(c, ax - 54, this.piso - 52, 30, 42, 14, '#2d2238');
    const l = 0.8 + 0.2 * Math.sin(this.t * 19);
    this.circulo(c, ax - 39, this.piso - 20, 15 * l, '#ff7a2b');
    this.circulo(c, ax - 39, this.piso - 17, 9 * l, '#ffe066');
    c.fillStyle = '#6a7690';
    c.beginPath(); c.moveTo(ax - 14, this.piso - 34); c.lineTo(ax + 40, this.piso - 34); c.quadraticCurveTo(ax + 20, this.piso - 20, ax + 16, this.piso - 10); c.lineTo(ax + 24, this.piso + 6); c.lineTo(ax - 14, this.piso + 6); c.lineTo(ax - 4, this.piso - 12); c.fill();
    const m = this.golpe > 0.4 ? Math.sin(this.golpe * 24) : 0.3;
    c.save(); c.translate(ax + 40, this.piso - 62); c.rotate(-0.5 + m * 0.6); this.caja(c, -46, -4, 48, 8, 3, '#8a5330'); this.caja(c, -58, -14, 20, 28, 4, '#97a1b8'); c.restore();
    if (this.golpe > 0.5 && Math.random() < 0.4) this.ps.emitir(2, ax + 6, this.piso - 36, { c: ['#ffe28a', '#ff8a2b'], vel: 200, abre: 2, tam: 3, vida: 0.5 });
    const h = Math.min(this.piso * 0.86, 230);
    const x = this.W * (this.W < 380 ? 0.6 : 0.56);
    const brinca = f > 1 ? Math.abs(Math.sin(this.t * 6)) * 14 : 0;
    if (f > 0.6) {
      const g = c.createRadialGradient(x, this.piso - h * 0.5, 10, x, this.piso - h * 0.5, h);
      g.addColorStop(0, 'rgba(255,240,160,.75)'); g.addColorStop(1, 'rgba(255,240,160,0)');
      c.fillStyle = g; c.fillRect(0, 0, this.W, this.H);
    }
    this.en(1, 'rayo', () => { fx.laser(); fx.boom(); this.sacude = 0.8; tacto.fuerte(); });
    this.en(1.5, 'fan', () => this.fiesta(90));
    if (f > 1 && f < 1.5) { c.strokeStyle = '#fff6b8'; c.lineWidth = 7; c.lineJoin = 'miter'; c.beginPath(); let yy = -10; let xx = x + h * 0.36; c.moveTo(xx, yy); while (yy < this.piso - h * 0.9) { yy += 20; xx += (Math.random() - 0.5) * 34; c.lineTo(xx, yy); } c.stroke(); }
    this.sombra(c, x, this.piso + 12, h * 0.32);
    this.modelo(c, this.que, x, this.piso + 12 - brinca, h, { ...this.pose, piezas: new Set([...this.puestas, 'cuerpo']), activo: f >= 0 ? 1 : this.golpe * 0.5 });
  }
}
const REINOS = [
  ['#7cb8f0', '#c9e6f7', '#fdf0d0', '#a9c4dd', '#7fbf6a', '#6db35a', '#3f8a45', '#e6455a'], ['#2a2466', '#7a4a9c', '#ffa88a', '#5a4a86', '#4a7a6a', '#3f7058', '#234a3c', '#ffc72e'],
  ['#8fc4f2', '#e4f1fb', '#ffffff', '#c4d8ec', '#e6f2fb', '#f4faff', '#b4d2ea', '#3f7fdf'], ['#ff9a6a', '#ffd49a', '#fff2cc', '#e0a87a', '#d0a04a', '#c8963f', '#8a6228', '#7a5ad6'],
];
function castillo(s: EscenaTema, c: CanvasRenderingContext2D, v = 0) {
  const q = REINOS[v % 4];
  const e = s as unknown as { cielo: (c: CanvasRenderingContext2D, ...x: string[]) => void; colinas: (...a: unknown[]) => void; suelo: (...a: unknown[]) => void; caja: (...a: unknown[]) => void; circulo: (...a: unknown[]) => void };
  e.cielo(c, q[0], q[1], q[2]);
  e.colinas(c, q[3], s.piso, 100, 160, 0, true);
  const x = s.W * 0.74;
  const b = s.piso + 4;
  const torre = (tx: number, w: number, h: number) => { e.caja(c, tx - w / 2, b - h, w, h, 2, '#c4b8dc'); e.caja(c, tx, b - h, w / 2, h, 2, 'rgba(60,40,110,.13)'); c.fillStyle = q[7]; c.beginPath(); c.moveTo(tx - w * 0.7, b - h); c.lineTo(tx, b - h - w * 1.1); c.lineTo(tx + w * 0.7, b - h); c.fill(); const o = Math.sin(s.t * 3 + tx) * 3; c.fillStyle = '#ffc72e'; c.beginPath(); c.moveTo(tx, b - h - w * 1.1 - 14); c.lineTo(tx + 18, b - h - w * 1.1 - 9 + o); c.lineTo(tx, b - h - w * 1.1 - 3); c.fill(); e.caja(c, tx - 4, b - h + 16, 8, 14, 4, '#5a4a7d'); };
  torre(x - 58, 30, 104); torre(x + 58, 30, 104); torre(x, 40, 138);
  e.caja(c, x - 58, b - 66, 116, 66, 0, '#d6cbe8');
  for (let i = 0; i < 7; i++) e.caja(c, x - 58 + i * 17.5, b - 76, 11, 12, 1, '#d6cbe8');
  e.caja(c, x - 15, b - 38, 30, 40, 15, '#6f4a34');
  e.colinas(c, q[4], s.piso + 6, 34, 120);
  e.suelo(c, q[5], q[6]);
}

// ───────────── Dragón y cofre ─────────────
class Dragon extends EscenaTema {
  private bicho: string;
  private v: number;
  constructor(total: number, v: number) { super(total); this.v = v; this.bicho = tenido('dragon', [0, 110, 200, 270, 40, 320, 160][v % 7]); this.cargar(this.bicho); }
  protected alAcertar() { fx.aletazo(); fx.energia(); tacto.medio(); this.ps.emitir(16, this.W * 0.3, this.piso - 90, { c: ['#ff7a2b', '#ffc72e', '#ff4d5a'], vel: 160, tam: 6, g: -120 }); }
  protected alTerminar() { fx.aliento(); }
  protected pinta(c: CanvasRenderingContext2D) {
    castillo(this, c, this.v + 1);
    const f = this.fin;
    const h = Math.min(170, this.piso * 0.68);
    const x = this.W * 0.28;
    const y = this.piso + 14 - Math.abs(Math.sin(this.t * 2.4)) * 5 - (f > 3 ? Math.abs(Math.sin(this.t * 7)) * 18 : 0);
    const cx = this.W * 0.76;
    const cy = this.piso + 14;
    const sopla = f > 0.7 && f < 2.3;
    const hielo = 1 - suave((f - 1.1) / 1.1);
    const abre = suave((f - 2.4) / 0.5);
    // Medidor de aliento mágico
    const mw = Math.min(150, this.W * 0.34);
    if (f < 0) {
      this.caja(c, x - mw / 2, 16, mw, 17, 8.5, 'rgba(40,20,70,.35)');
      this.caja(c, x - mw / 2 + 3, 19, (mw - 6) * Math.max(0.05, this.avance), 11, 5.5, '#ff7a2b');
      this.caja(c, x - mw / 2 + 3, 19, (mw - 6) * Math.max(0.05, this.avance), 4, 2, '#ffd26a');
    }
    // Cofre
    this.sombra(c, cx, cy, 52);
    const luz = Math.max(0, abre);
    if (luz > 0) { const g = c.createRadialGradient(cx, cy - 46, 4, cx, cy - 46, 130); g.addColorStop(0, `rgba(255,236,130,${luz * 0.9})`); g.addColorStop(1, 'rgba(255,236,130,0)'); c.fillStyle = g; c.fillRect(cx - 140, cy - 190, 280, 250); }
    c.save(); c.translate(cx - 42, cy - 42 - abre * 24); c.rotate(-abre * 0.14); this.caja(c, 0, -26, 84, 28, 12, '#a8602e'); this.caja(c, 12, -26, 11, 28, 2, '#ffc72e'); this.caja(c, 61, -26, 11, 28, 2, '#ffc72e'); c.restore();
    if (abre > 0) for (let i = 0; i < 9; i++) this.circulo(c, cx - 30 + i * 7.5, cy - 44 - Math.sin(i * 1.3) * 6, 8, i % 3 ? '#ffc72e' : '#7ff0ff');
    this.caja(c, cx - 44, cy - 44, 88, 44, 6, '#c47c46'); this.caja(c, cx - 32, cy - 44, 11, 44, 0, '#ffc72e'); this.caja(c, cx + 21, cy - 44, 11, 44, 0, '#ffc72e'); this.caja(c, cx - 10, cy - 46, 20, 20, 4, '#ffe28a'); this.circulo(c, cx, cy - 37, 3.5, '#4a2c2a');
    if (hielo > 0) {
      c.globalAlpha = hielo * 0.8;
      c.fillStyle = '#c9f0ff';
      c.beginPath(); c.moveTo(cx - 62, cy + 4); c.lineTo(cx - 56, cy - 58 * hielo - 14); c.lineTo(cx - 24, cy - 84 * hielo - 8); c.lineTo(cx + 18, cy - 78 * hielo - 12); c.lineTo(cx + 54, cy - 52 * hielo - 10); c.lineTo(cx + 62, cy + 4); c.fill();
      c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.moveTo(cx - 40, cy - 40 * hielo); c.lineTo(cx - 18, cy - 66 * hielo); c.moveTo(cx + 26, cy - 24 * hielo); c.lineTo(cx + 38, cy - 44 * hielo); c.stroke();
      c.globalAlpha = 1;
    }
    this.en(2.4, 'abre', () => { fx.cofre(); tacto.exito(); this.ps.emitir(50, cx, cy - 46, { f: 'estrella', c: ['#ffc72e', '#fff3b0', '#7ff0ff'], vel: 330, abre: 1.7, tam: 7, vida: 1.5 }); });
    this.en(3, 'f', () => this.fiesta(80));
    this.sombra(c, x, this.piso + 14, h * 0.4);
    const k = sopla ? 0.06 : 0;
    if (f < 0.7 && this.avance > 0) this.circulo(c, x + h * 0.36, y - h * 0.62, 5 + this.avance * 13 + Math.sin(this.t * 16) * 2, `rgba(255,150,50,${0.25 + this.avance * 0.4})`);
    this.modelo(c, this.bicho, x, y, h * (1 + this.golpe * 0.08), {}, { giro: -k * 2, sx: 1 + k, sy: 1 - k + Math.sin(this.t * 2.4) * 0.015 });
    if (sopla) this.ps.emitir(4, x + h * 0.46, y - h * 0.6, { c: ['#ff7a2b', '#ffc72e', '#ff4d5a', '#fff3b0'], ang: 0.22, abre: 0.42, vel: 460, tam: 13, vida: 0.75, g: -30 });
  }
}

// ───────────── Espacio ─────────────
class Espacio extends Armado {
  private despega = -1;
  private viaje = 0;
  private alturaVuelo = 0;
  /** Cuenta regresiva para despegar tras colocar la última pieza. */
  private cuenta = -1;
  constructor(total: number, private v: number) { super(total, tenido('cohete', [0, 130, 220, 60, 290][v % 5])); }
  protected override alAcertar() {
    const mitad = Math.ceil(this.total / 2);
    const meta = Math.min(this.orden.length, Math.ceil((this.hechos / mitad) * this.orden.length));
    const enOrden = this.orden.slice(0, meta).filter((o) => !this.puestas.has(o));
    if (enOrden.length) { enOrden.slice(0, -1).forEach((o) => this.puestas.add(o)); if (this.llega) this.puestas.add(this.llega.id); this.llega = { id: enOrden.at(-1)!, k: 0 }; }
    if (this.hechos === mitad) this.cuenta = 0.8;
    else if (this.hechos > mitad) { fx.fiu(); fx.propulsor(); }
    tacto.medio();
  }
  protected alEncajar() { fx.pieza(); this.ps.emitir(16, this.W / 2, this.piso - 100, { c: ['#7ff0ff', '#fff', '#ffc72e'], vel: 230, tam: 4 }); }
  protected alTerminar() { if (this.despega < 0) this.despega = 0; fx.propulsor(); }
  protected pinta(c: CanvasRenderingContext2D, dt: number) {
    this.avanzaArmado(dt);
    if (this.cuenta > 0 && (this.cuenta -= dt) <= 0 && this.despega < 0) { this.despega = 0; fx.propulsor(); this.sacude = 1; }
    if (this.despega >= 0) this.despega += dt;
    const sube = suave(this.despega / 1.5);
    const v = this.despega > 1 ? 60 + this.golpe * 420 : 0;
    this.viaje += v * dt;
    this.cielo(c, ...[['#0d1440', '#2a2a72', '#5b3f96'], ['#08232f', '#13506a', '#2f9a8c'], ['#2a0f3a', '#6a2468', '#d9587a'], ['#0a0f2e', '#1f3a86', '#3f8fd0']][this.v % 4]);
    this.astros(c, 70, this.viaje);
    const h = Math.min(this.piso * 0.84, 230);
    if (sube < 1) {
      // Plataforma de lanzamiento
      const o = sube * this.H;
      c.save(); c.translate(0, o);
      this.colinas(c, '#3b3478', this.piso, 60, 120);
      this.suelo(c, '#4a4290', '#2b2560');
      this.caja(c, this.W / 2 - 70, this.piso + 4, 140, 12, 4, '#97a1b8');
      c.strokeStyle = '#6a7690'; c.lineWidth = 5; c.strokeRect(this.W / 2 + 62, this.piso - h * 0.86, 24, h * 0.86);
      for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(this.W / 2 + 62, this.piso - (h * 0.86 * i) / 6); c.lineTo(this.W / 2 + 86, this.piso - (h * 0.86 * (i + 1)) / 6); c.stroke(); }
      this.circulo(c, this.W / 2 + 74, this.piso - h * 0.88, 5, Math.sin(this.t * 6) > 0 ? '#ff4d5a' : '#7a2a44');
      c.restore();
    }
    const vuela = suave((this.despega - 1) / 0.8);
    if (vuela > 0) {
      // Planetas que van pasando
      [['#e88a5a', 30, 0], ['#47b5e6', 40, 1], ['#a98cf0', 26, 2], ['#58c98a', 34, 3]].forEach(([col, r, i]) => {
        const paso = this.W + 200;
        const x = this.W + 90 - ((this.viaje * 0.5 + (i as number) * paso * 0.5) % (paso * 2)) + (0);
        const y = this.H * (0.2 + 0.18 * (i as number)) * 0.9;
        c.globalAlpha = vuela;
        this.circulo(c, x, y, r as number, col as string);
        this.circulo(c, x - 8, y - 9, (r as number) * 0.3, 'rgba(255,255,255,.28)');
        this.circulo(c, x + 9, y + 8, (r as number) * 0.2, 'rgba(20,10,60,.2)');
        if ((i as number) % 2 === 0) { c.strokeStyle = '#ffe0a0'; c.lineWidth = 5; c.beginPath(); c.ellipse(x, y, (r as number) * 1.6, 8, -0.3, 0.35, Math.PI - 0.35); c.stroke(); }
      });
      // Asteroides que esquiva
      for (let i = 0; i < 4; i++) {
        const x = this.W + 60 - ((this.viaje * 1.5 + i * 210) % (this.W + 240));
        const y = this.H * (0.18 + azarFijo(i + Math.floor((this.viaje * 1.5 + i * 210) / (this.W + 240)) * 5) * 0.62);
        c.save(); c.translate(x, y); c.rotate(this.t + i); this.circulo(c, 0, 0, 13, '#8a7a94'); this.circulo(c, 5, -3, 4, '#6a5c78'); this.circulo(c, -5, 5, 3, '#6a5c78'); c.restore();
        const cerca = Math.abs(x - this.W * 0.4) < 110 ? (y > this.H * 0.45 ? -1 : 1) : 0;
        if (cerca) this.alturaVuelo += (cerca * 34 - this.alturaVuelo) * Math.min(1, dt * 4);
      }
      this.alturaVuelo *= 1 - dt * 0.6;
      c.globalAlpha = 1;
    }
    const fuego = this.despega >= 0 ? 0.7 + this.golpe * 0.5 : 0;
    const giro = vuela * (Math.PI / 2);
    const x = mezcla(this.W / 2, this.W * 0.44, vuela);
    const yp = mezcla(this.piso + 4 - sube * h * 0.12, this.H * 0.45 + this.alturaVuelo + Math.sin(this.t * 2) * 8, vuela);
    const alto = mezcla(h, Math.min(h * 0.74, this.W * 0.42), vuela);
    if (this.despega >= 0 && this.despega < 1.4) { this.ps.emitir(4, x, this.piso + 4, { f: 'humo', c: ['#fff', '#d8d2f0'], abre: 3, vel: 200, tam: 11, dx: 60 }); this.sacude = Math.max(this.sacude, 0.4); }
    if (vuela > 0.6) this.ps.emitir(1, x - alto * 0.55, yp, { c: ['#ffc72e', '#ff7a2b', '#fff'], ang: Math.PI, abre: 0.4, vel: 240, tam: 6, vida: 0.6, g: 0 });
    c.save();
    c.translate(x, yp - (1 - vuela) * alto * 0.5);
    c.rotate(giro);
    this.modelo(c, this.que, 0, alto * 0.5, alto, { ...this.pose, silueta: this.despega < 0, activo: fuego });
    c.restore();
    const f = this.fin;
    this.en(0.8, 'v1', () => { this.golpe = 1; fx.fiu(); });
    this.en(1.9, 'v2', () => { this.golpe = 1; fx.campanitas(); this.ps.emitir(60, this.W * 0.75, this.H * 0.4, { f: 'estrella', vel: 300, tam: 9, vida: 1.6, g: 0 }); });
    this.en(2.8, 'f', () => this.fiesta(80));
    if (f > 1.6) { const r = 46 * suave((f - 1.6) / 0.8); this.circulo(c, this.W * 0.82, this.H * 0.4, r, '#ffc72e'); c.fillStyle = '#fff3b0'; estrella(c, this.W * 0.82, this.H * 0.4, r * 0.6, this.t); }
  }
}

export interface InfoTema { id: TemaId; nombre: string; icono: string; color: string; pincel: 'llanta' | 'laser' | 'huellas' | 'fuego' | 'estrellas'; grito: string[] }
export const TEMAS: InfoTema[] = [
  { id: 'carros', nombre: 'Carros y Máquinas', icono: 'excavadora', color: '#ef8a22', pincel: 'llanta', grito: ['¡Motores listos!', '¡Turbo!', '¡A toda velocidad!'] },
  { id: 'mecha', nombre: 'Robots Gigantes', icono: 'robot', color: '#3f6fd6', pincel: 'laser', grito: ['¡Energía al máximo!', '¡Pieza lista!', '¡Robot en línea!'] },
  { id: 'dinos', nombre: 'Dinosaurios', icono: 'tiranosaurio', color: '#4c9a3f', pincel: 'huellas', grito: ['¡Raaar!', '¡Qué salto!', '¡Dino poderoso!'] },
  { id: 'dragones', nombre: 'Caballeros y Dragones', icono: 'dragón', color: '#d1384f', pincel: 'fuego', grito: ['¡Por el castillo!', '¡Fuego mágico!', '¡Qué valiente!'] },
  { id: 'espacio', nombre: 'Universo y Planetas', icono: 'cohete', color: '#6a45b8', pincel: 'estrellas', grito: ['¡Despegamos!', '¡Hasta las estrellas!', '¡Propulsores listos!'] },
  { id: 'deportes', nombre: 'Deportes', icono: 'futbolista', color: '#1f9e5a', pincel: 'huellas', grito: ['¡Golazo!', '¡Qué tiro!', '¡Eres campeón!'] },
  { id: 'magia', nombre: 'Escuela de Magia', icono: 'maga', color: '#5a3fc0', pincel: 'estrellas', grito: ['¡Abracadabra!', '¡Qué hechizo!', '¡Magia pura!'] },
  { id: 'princesas', nombre: 'Princesas y Castillos', icono: 'princesa', color: '#d9569c', pincel: 'estrellas', grito: ['¡Qué elegante!', '¡El reino celebra!', '¡Digno de la corona!'] },
  { id: 'pasteles', nombre: 'Pasteles y Dulces', icono: 'pastel', color: '#e0704a', pincel: 'estrellas', grito: ['¡Qué delicia!', '¡Otra capa!', '¡Recién horneado!'] },
  { id: 'sirenas', nombre: 'Sirenas y Océano', icono: 'sirena', color: '#1f8fb5', pincel: 'estrellas', grito: ['¡Splash!', '¡Qué ola!', '¡Tesoro marino!'] },
  { id: 'unicornios', nombre: 'Unicornios y Hadas', icono: 'unicornio', color: '#a86fd6', pincel: 'estrellas', grito: ['¡Arcoíris!', '¡Polvo de hadas!', '¡A volar!'] },
];
export const temaPorId = (id: TemaId) => TEMAS.find((t) => t.id === id) ?? TEMAS[0];

export function crearEscena(tema: TemaId, total: number, vuelta: number): EscenaTema {
  switch (tema) {
    case 'carros': return vuelta % 2 ? new Carrera(total, vuelta >> 1) : new Construccion(total, vuelta >> 1);
    case 'mecha': return new Mecha(total, vuelta);
    case 'dinos': return vuelta % 2 ? new CarreraDino(total, vuelta >> 1) : new Huevo(total, vuelta >> 1);
    case 'dragones': return vuelta % 2 ? new Dragon(total, vuelta >> 1) : new Forja(total, vuelta >> 1);
    case 'espacio': return vuelta % 2 ? new Explorador(total, vuelta >> 1) : new Espacio(total, vuelta >> 1);
    case 'deportes': return vuelta % 2 ? new Basquet(total, vuelta >> 1) : new Futbol(total, vuelta >> 1);
    case 'magia': return vuelta % 2 ? new Escoba(total, vuelta >> 1) : new Pocion(total, vuelta >> 1);
    case 'princesas': return vuelta % 2 ? new Baile(total, vuelta >> 1) : new CastilloMagico(total, vuelta >> 1);
    case 'pasteles': return vuelta % 2 ? new Heladeria(total, vuelta >> 1) : new PastelGigante(total, vuelta >> 1);
    case 'sirenas': return vuelta % 2 ? new TesoroMarino(total, vuelta >> 1) : new Arrecife(total, vuelta >> 1);
    case 'unicornios': return vuelta % 2 ? new JardinHadas(total, vuelta >> 1) : new Arcoiris(total, vuelta >> 1);
  }
}
