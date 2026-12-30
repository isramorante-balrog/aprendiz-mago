import { fx } from '../audio/efectos';
import { tacto } from '../core/haptica';
import { pintaArte } from '../games/arcade/base';
import { EscenaTema, azarFijo, limita, mezcla, suave } from './base';
import { estrella } from './particulas';
import { arteTenido, tenido } from './variantes';

type Cx = CanvasRenderingContext2D;
const FIESTA = ['#ff7a9a', '#ffc72e', '#58c98a', '#47b5e6', '#a98cf0', '#ff8a5c'];
const corazon = (c: Cx, x: number, y: number, r: number, f: string) => { c.fillStyle = f; c.beginPath(); c.moveTo(x, y + r); c.bezierCurveTo(x - r * 1.9, y - r * 0.3, x - r * 0.9, y - r * 1.6, x, y - r * 0.5); c.bezierCurveTo(x + r * 0.9, y - r * 1.6, x + r * 1.9, y - r * 0.3, x, y + r); c.fill(); };
const nube = (c: Cx, x: number, y: number, k: number, f = '#fff') => { c.fillStyle = f; [[0, 0, 20], [24, -9, 25], [52, 0, 19], [26, 8, 22]].forEach(([a, b, r]) => { c.beginPath(); c.arc(x + a * k, y + b * k, r * k, 0, 6.3); c.fill(); }); };

/** Base con ayudas compartidas por los mundos nuevos. */
abstract class Mundo extends EscenaTema {
  constructor(total: number, protected v: number) { super(total); }
  protected brilla(c: Cx, x: number, y: number, r: number, rgb = '255,240,170', a = 0.8) { const g = c.createRadialGradient(x, y, 2, x, y, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
  /** Personaje de pie con la base en `y`. */
  protected gente(c: Cx, id: string, x: number, y: number, alto: number, o: { giro?: number; voltear?: boolean; sx?: number; sy?: number } = {}) { pintaArte(c, id, x, y - alto / 2, alto, o); }
  protected publico(c: Cx, y0: number, y1: number, k = 0) {
    this.caja(c, -10, y0, this.W + 20, y1 - y0, 0, '#37427a');
    const f = Math.max(1, Math.round((y1 - y0) / 20));
    for (let j = 0; j < f; j++) for (let i = 0; i < this.W / 20 + 1; i++) { const h = azarFijo(i * 7 + j * 31 + this.v); const y = y0 + 13 + j * 20 - Math.abs(Math.sin(this.t * 6 + h * 9)) * (1 + k * 7); this.circulo(c, i * 20 + (j % 2) * 10, y + 9, 8.5, FIESTA[Math.floor(h * 6)]); this.circulo(c, i * 20 + (j % 2) * 10, y - 2, 5.2, h > 0.5 ? '#d59a6c' : '#8d5a3b'); }
  }
  protected cartel(c: Cx, s: string, x: number, y: number, k: number, color = '#ffd84a') { if (k <= 0) return; c.save(); c.translate(x, y); c.scale(k, k); c.rotate(Math.sin(this.t * 5) * 0.04); c.font = `700 ${Math.min(50, this.W / (s.length * 0.62))}px Fredoka, sans-serif`; c.textAlign = 'center'; c.lineJoin = 'round'; c.lineWidth = 11; c.strokeStyle = '#2b2350'; c.strokeText(s, 0, 0); c.fillStyle = color; c.fillText(s, 0, 0); c.restore(); }
  protected cohetes(c: Cx) { for (let i = 0; i < 5; i++) { const q = (this.t * 0.55 + i * 0.21) % 1; const n = Math.floor(this.t * 0.55 + i * 0.21) + i * 9; const x = this.W * (0.12 + 0.76 * azarFijo(n)); const y = this.piso * (0.14 + 0.36 * azarFijo(n + 5)); if (q < 0.3) { this.circulo(c, x, mezcla(this.piso, y, q / 0.3), 3, '#fff'); continue; } const k = (q - 0.3) / 0.7; c.globalAlpha = 1 - k; for (let a = 0; a < 14; a++) this.circulo(c, x + Math.cos(a * 0.449) * k * 58, y + Math.sin(a * 0.449) * k * 58 + k * k * 18, 4 * (1 - k * 0.5), FIESTA[(n + (a % 2) * 2) % 6]); c.globalAlpha = 1; } }
}

// ───────────── Deportes: futbol ─────────────
/** Cada acierto es una finta a un rival; al final, gol con cuatro remates distintos. */
export class Futbol extends Mundo {
  private d = 0;
  private finta = -1;
  private quien = ['futbolista en juego', 'futbolista estrella en juego'][this.v % 2];
  private estadio = [['#2f7fe0', '#a5d8f7', '#58b555', '#4ea84c'], ['#0d1440', '#2f3f8c', '#3f9a50', '#378a47'], ['#ff8a5c', '#ffd49a', '#7fae4a', '#73a242'], ['#6a8fc4', '#cfe0f2', '#dfeef7', '#cfe2f0']][this.v % 4];
  protected alAcertar() { this.finta = 0; fx.fiu(); tacto.medio(); }
  protected alTerminar() { fx.fanfarria(); }
  protected pinta(c: Cx, dt: number) {
    const f = this.fin;
    const vel = f > 0.9 ? 0 : 110 + this.avance * 60 + this.golpe * 120;
    this.d += vel * dt;
    const { W, piso } = this;
    this.cielo(c, this.estadio[0], this.estadio[1]);
    if (this.v % 4 === 1) this.astros(c, 26);
    [0.1, 0.9].forEach((k) => { this.caja(c, W * k - 3, piso * 0.2, 6, piso, 0, '#6a7690'); this.caja(c, W * k - 24, piso * 0.12, 48, 24, 4, '#4a5a80'); for (let i = 0; i < 6; i++) this.circulo(c, W * k - 16 + (i % 3) * 16, piso * 0.12 + 7 + Math.floor(i / 3) * 11, 4, '#fff8d0'); });
    this.publico(c, piso * 0.46, piso - 18, Math.max(this.golpe, f > 1.8 ? 1 : 0));
    const anuncio = -(this.d * 0.8) % 130; for (let i = -1; i < W / 130 + 2; i++) { this.caja(c, anuncio + i * 130, piso - 26, 126, 20, 3, FIESTA[((i + Math.floor((this.d * 0.8) / 130)) % 6 + 6) % 6]); c.fillStyle = '#fff'; estrella(c, anuncio + i * 130 + 63, piso - 16, 7); }
    this.suelo(c, this.estadio[2], this.estadio[2], piso - 8);
    const fr = -(this.d % 120); for (let i = -1; i < W / 60 + 3; i += 2) { c.fillStyle = this.estadio[3]; c.beginPath(); c.moveTo(fr + i * 60, piso - 8); c.lineTo(fr + i * 60 + 60, piso - 8); c.lineTo(fr + i * 60 + 30, this.H + 5); c.lineTo(fr + i * 60 - 40, this.H + 5); c.fill(); }
    const h = Math.min(130, piso * 0.56);
    const x = W * 0.36;
    const y = piso + 26;
    let bx = x + h * 0.42; let by = y - 10 - Math.abs(Math.sin(this.t * 7)) * 5; let salto = 0; let giro = Math.sin(this.t * 14) * 0.05;
    if (this.finta >= 0) {
      this.finta += dt * 1.1; const k = this.finta;
      const rx = x + (0.62 - k) * W * 1.1;
      this.gente(c, this.v % 2 ? 'oso' : 'zorro', rx, y - 4, h * 0.82, { voltear: true, giro: k > 0.6 ? 0.25 : 0 });
      const tipo = (this.v + this.hechos) % 3;
      if (tipo === 0) { by -= Math.sin(limita(k * 1.1) * Math.PI) * h * 1.05; bx += Math.sin(limita(k * 1.1) * Math.PI) * 30; } else if (tipo === 1) { salto = Math.sin(limita(k) * Math.PI) * 52; by -= salto; giro = -0.15; } else giro = suave(k * 1.3) * 6.283;
      if (k > 1.35) this.finta = -1;
    }
    // Remate final
    const r = this.v % 4;
    const gol = suave((f - 1.3) / 0.6);
    if (f > 0.4) {
      const ax = mezcla(W + 90, W * 0.86, suave((f - 0.4) / 0.7)); const ah = Math.min(130, piso * 0.6);
      c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 1.5; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(ax - 44 + i * 12, y - ah); c.lineTo(ax - 30 + i * 12 + gol * 5, y); c.stroke(); c.beginPath(); c.moveTo(ax - 44, y - ah + i * ah / 8); c.lineTo(ax + 62, y - ah + i * ah / 8); c.stroke(); }
      c.strokeStyle = '#fff'; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(ax - 44, y + 3); c.lineTo(ax - 44, y - ah); c.lineTo(ax + 62, y - ah); c.lineTo(ax + 62, y + 3); c.stroke();
      if (f > 1.1) { bx = mezcla(bx, ax + 6, gol); by = mezcla(y - (r === 1 ? h * 1.1 : 12), y - ah * [0.72, 0.3, 0.55, 0.8][r], gol) - Math.sin(gol * Math.PI) * [20, 0, 74, 34][r]; }
      if (f > 0.9 && f < 1.9) { if (r === 1) { salto = Math.sin(limita((f - 0.9) / 0.9) * Math.PI) * h * 0.62; giro = -suave((f - 0.9) / 0.9) * 6.283; } else if (r === 2) giro = -0.4 * Math.sin(((f - 0.9) / 1) * Math.PI); else salto = Math.sin((f - 0.9) * Math.PI) * 26; }
      this.en(1.3, 't', () => { fx.pisada(); fx.fiu(); }); this.en(1.9, 'g', () => { fx.boom(); this.sacude = 0.7; tacto.exito(); this.fiesta(110); });
      if (f > 2.1) { salto = Math.abs(Math.sin(this.t * 6)) * 34; giro = r === 3 ? this.t * 5 : Math.sin(this.t * 6) * 0.14; }
    }
    this.sombra(c, x, y, h * 0.3 * (1 - salto / 200)); this.gente(c, this.quien, x, y - salto, h, { giro });
    pintaArte(c, 'balón de futbol', bx, by, 26, { giro: this.t * 9 });
    this.cartel(c, '¡GOOOL!', W / 2, piso * 0.42, suave((f - 1.95) / 0.35));
  }
}
/** Cada acierto encesta; la clavada final cambia. */
export class Basquet extends Mundo {
  private tiro = -1;
  private malla = 0;
  protected alAcertar() { this.tiro = 0; fx.fiu(); tacto.medio(); }
  protected alTerminar() { fx.turbo(); }
  protected pinta(c: Cx, dt: number) {
    const { W, piso } = this; const f = this.fin;
    const p = [['#28305e', '#4a5596', '#d99a5c', '#a8683a', '#7a3fc0'], ['#ff9a6a', '#ffd8a0', '#5a6a9c', '#3a4470', '#e6455a'], ['#1a1238', '#6a2f8c', '#4a3f8c', '#2a2458', '#ff5aa8'], ['#4fb4e8', '#c4ecf7', '#e08a5c', '#b0603a', '#2f7fd6']][this.v % 4];
    this.cielo(c, p[0], p[1]);
    if (this.v % 2) { for (let i = 0; i < 9; i++) this.caja(c, (i * W) / 8 - 24, piso - 60 - azarFijo(i + this.v) * 90, 46, 200, 3, this.v % 4 === 1 ? '#d97a5a' : 'rgba(255,255,255,.12)'); } else [0.25, 0.75].forEach((k) => { const g = c.createLinearGradient(0, 0, 0, piso); g.addColorStop(0, 'rgba(255,250,210,.3)'); g.addColorStop(1, 'rgba(255,250,210,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(W * k - 12, 0); c.lineTo(W * k + 12, 0); c.lineTo(W * k + 110, piso); c.lineTo(W * k - 110, piso); c.fill(); });
    this.publico(c, piso - 74, piso - 14, Math.max(this.golpe, f > 1.7 ? 1 : 0));
    this.suelo(c, p[2], p[3], piso - 14); c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 4; c.beginPath(); c.ellipse(W / 2, piso + 20, W * 0.32, 16, 0, 0, 6.3); c.stroke();
    const h = Math.min(138, piso * 0.56); const y = piso + 26;
    const ax = W * 0.8; const ay = piso * 0.45; const x0 = W * 0.26;
    this.caja(c, ax + 26, ay - 30, 9, piso - ay + 40, 2, '#4a5a80'); this.caja(c, ax + 8, ay - 62, 10, 66, 3, '#fffdf5'); this.caja(c, ax + 6, ay - 34, 4, 24, 1, p[4]);
    // Marcador
    this.caja(c, W / 2 - 46, 14, 92, 34, 8, '#1a1238'); c.font = '700 23px Fredoka, sans-serif'; c.textAlign = 'center'; c.fillStyle = '#ffc72e'; c.fillText(`${this.hechos * 2 + (f > 1.8 ? 3 : 0)}`, W / 2, 39);
    const aro = (a: number, b: number) => { c.strokeStyle = '#ff6a2b'; c.lineWidth = 5; c.beginPath(); c.ellipse(ax - 19, ay, 27, 7, 0, a, b); c.stroke(); };
    aro(Math.PI, 6.283);
    let x = x0; let salto = 0; let giro = 0; let b: [number, number] = [x0 + h * 0.36, y - h * 0.3 - Math.abs(Math.sin(this.t * 6)) * h * 0.2 + h * 0.15];
    if (this.tiro >= 0 && f < 0) {
      this.tiro += dt * 1.05; const k = this.tiro; salto = Math.sin(limita(k * 1.8) * Math.PI) * 26;
      const q = limita((k - 0.15) / 0.65); b = [mezcla(x0 + h * 0.3, ax - 19, q), mezcla(y - h * 0.9, ay, q) - Math.sin(q * Math.PI) * [80, 120, 54][this.hechos % 3]];
      if (q >= 1) { b[1] = ay + (k - 0.8) * 260; if (this.malla <= 0 && k < 0.86) { this.malla = 1; fx.encaja(); this.ps.emitir(16, ax - 19, ay + 16, { f: 'estrella', vel: 190, tam: 7 }); } }
      if (k > 1.15) this.tiro = -1;
    }
    if (f >= 0) {
      const k = suave((f - 0.4) / 1.3); x = mezcla(x0, ax - 58, k); salto = Math.sin(limita((f - 0.6) / 1.7) * Math.PI) * (piso * 0.46); const m = this.v % 3;
      if (f > 0.6 && f < 1.7) giro = m === 1 ? -((f - 0.6) / 1.1) * 6.283 : m === 2 ? ((f - 0.6) / 1.1) * 12.566 : 0.1;
      b = f < 1.75 ? [x + h * 0.3, y - salto - h * 0.86] : [ax - 19, Math.min(y - 12, ay + (f - 1.75) * 300)];
      this.en(1.75, 'c', () => { fx.boom(); this.malla = 1.6; this.sacude = 1; tacto.exito(); this.fiesta(110); });
      if (f > 2.4) { salto = Math.abs(Math.sin(this.t * 6)) * 24; giro = Math.sin(this.t * 6) * 0.1; }
      if (f > 0.6 && f < 1.7) this.ps.emitir(1, x, y - salto - 30, { f: 'estrella', vel: 60, tam: 7, g: 0 });
    }
    this.malla = Math.max(0, this.malla - dt * 2);
    this.sombra(c, x, y, h * 0.3); this.gente(c, 'basquetbolista en juego', x, y - salto, h, { giro });
    this.circulo(c, b[0], b[1], 14, '#f0802b'); c.strokeStyle = '#4a2413'; c.lineWidth = 2; c.beginPath(); c.moveTo(b[0] - 14, b[1]); c.lineTo(b[0] + 14, b[1]); c.moveTo(b[0], b[1] - 14); c.lineTo(b[0], b[1] + 14); c.stroke();
    c.strokeStyle = '#fff'; c.lineWidth = 2; for (let i = 0; i <= 6; i++) { const k = i / 6 - 0.5; c.beginPath(); c.moveTo(ax - 19 + k * 52, ay + 4); c.lineTo(ax - 19 + k * (28 + this.malla * 9) + (i % 2 ? 4 : -4), ay + 32 + this.malla * 7 * Math.sin(this.t * 30)); c.stroke(); } aro(0, Math.PI);
    this.cartel(c, ['¡CANASTA!', '¡CLAVADA!', '¡CAMPEÓN!'][this.v % 3], W / 2, piso * 0.4, suave((f - 1.9) / 0.35));
  }
}

// ───────────── Magia: poción ─────────────
/** Un laboratorio donde cada acierto echa un ingrediente; al final sale algo distinto cada vez. */
export class Pocion extends Mundo {
  private echa: { id: string; k: number }[] = [];
  private color = FIESTA[this.v % 6];
  private premio = ['dragón', 'unicornio', 'búho', 'globo', 'mariposa', 'conejo', 'cohete', 'pastel', 'pingüino', 'ballena', 'gema', 'dinosaurio', 'pulpo', 'elefante', 'robot'][(this.v * 4) % 15];
  protected alAcertar() { this.echa.push({ id: ['estrella', 'gota', 'pluma', 'gema', 'hoja', 'luna', 'llave', 'flor', 'araña', 'cereza'][(this.hechos + this.v * 3) % 10], k: 0 }); fx.energia(); tacto.medio(); }
  protected alTerminar() { fx.energia(); }
  protected pinta(c: Cx, dt: number) {
    const { W, piso } = this; const f = this.fin;
    const p = [['#2a1f5a', '#4a3486', '#6a4a3a', '#432c26'], ['#123a44', '#1f6a68', '#4a5a4a', '#2a3a30'], ['#4a1a3a', '#8a3458', '#5a3a4a', '#36202c'], ['#1a2a5a', '#3f5fae', '#5a5a86', '#333358']][this.v % 4];
    this.cielo(c, p[0], p[1]);
    // Ventana con noche estrellada y repisa de frascos
    const vx = W * 0.2; c.fillStyle = '#0f1638'; c.beginPath(); c.moveTo(vx - 34, piso - 60); c.lineTo(vx - 34, piso * 0.32); c.arc(vx, piso * 0.32, 34, Math.PI, 0); c.lineTo(vx + 34, piso - 60); c.fill(); for (let i = 0; i < 9; i++) this.circulo(c, vx - 26 + azarFijo(i) * 52, piso * 0.24 + azarFijo(i + 9) * piso * 0.4, 1.6, '#fff'); this.circulo(c, vx + 10, piso * 0.34, 11, '#fff3c9'); c.strokeStyle = '#8a6a4a'; c.lineWidth = 5; c.beginPath(); c.moveTo(vx, piso * 0.32 - 34); c.lineTo(vx, piso - 60); c.moveTo(vx - 34, piso * 0.5); c.lineTo(vx + 34, piso * 0.5); c.stroke();
    [0, 1].forEach((j) => { const y = piso * (0.36 + j * 0.27); this.caja(c, W * 0.7, y, W * 0.27, 7, 2, '#8a5a34'); for (let i = 0; i < 4; i++) { const x = W * 0.735 + i * W * 0.066; const q = FIESTA[(i + j * 2 + this.v) % 6]; this.caja(c, x - 3.5, y - 27, 7, 11, 2, 'rgba(255,255,255,.65)'); this.circulo(c, x, y - 11, 10.5, 'rgba(255,255,255,.35)'); this.circulo(c, x, y - 9, 8, q); } });
    for (let i = 0; i < 3; i++) { const y = piso * 0.22 + Math.sin(this.t * 1.4 + i * 2) * 7; const x = W * (0.36 + i * 0.13); this.brilla(c, x, y - 16, 28, '255,220,130', 0.6); this.caja(c, x - 4, y - 8, 8, 24, 2, '#fff7ea'); c.fillStyle = '#ffb02e'; c.beginPath(); c.ellipse(x, y - 14, 3.5, 7 + Math.sin(this.t * 17 + i), 0, 0, 6.3); c.fill(); }
    this.suelo(c, p[2], p[3]);
    const cx = W * 0.52; const y = piso + 22; const R = Math.min(62, piso * 0.27);
    this.brilla(c, cx, y - R, R * 2.6, '255,240,180', 0.25 + this.golpe * 0.4);
    for (let i = 0; i < 5; i++) { const h = R * (0.4 + 0.15 * Math.sin(this.t * 13 + i * 2)); const x = cx + (i - 2) * R * 0.3; c.fillStyle = i % 2 ? '#58e08a' : '#8affc0'; c.beginPath(); c.moveTo(x - 9, y); c.quadraticCurveTo(x - 9, y - h * 0.6, x, y - h); c.quadraticCurveTo(x + 9, y - h * 0.6, x + 9, y); c.fill(); }
    const tb = f > 0 && f < 1.4 ? Math.sin(this.t * 55) * 4 * f : 0;
    c.save(); c.translate(cx + tb, y - R * 0.2); c.fillStyle = '#2f2a48'; c.beginPath(); c.moveTo(-R, -R); c.bezierCurveTo(-R * 1.25, R * 0.2, R * 1.25, R * 0.2, R, -R); c.fill(); c.fillStyle = '#ffc72e'; estrella(c, 0, -R * 0.42, R * 0.25); c.fillStyle = '#4d4670'; c.beginPath(); c.ellipse(0, -R, R * 1.07, R * 0.25, 0, 0, 6.3); c.fill(); c.fillStyle = this.color; c.beginPath(); c.ellipse(0, -R, R * 0.9, R * 0.17, 0, 0, 6.3); c.fill(); for (let i = 0; i < 6; i++) { const q = (this.t + i / 6) % 1; this.circulo(c, (azarFijo(i * 3) - 0.5) * R * 1.4, -R - q * 30, 3 + 5 * q, `rgba(255,255,255,${0.6 * (1 - q)})`); } c.restore();
    this.echa = this.echa.filter((e) => { e.k += dt * 1.3; const k = limita(e.k); const x = mezcla(W * 0.24, cx, k); const yy = mezcla(y - 100, y - R * 1.2, k) - Math.sin(k * Math.PI) * 80; if (k < 1) pintaArte(c, e.id, x, yy, 42 * (1 - k * 0.4), { giro: k * 7 }); else { fx.gota(); this.color = FIESTA[(this.hechos * 2 + this.v) % 6]; this.ps.emitir(26, cx, y - R * 1.2, { f: 'burbuja', c: [this.color, '#fff'], vel: 260, abre: 1.4, tam: 8 }); } return e.k < 1; });
    const h = Math.min(140, piso * 0.6); this.sombra(c, W * 0.2, y, h * 0.3); this.gente(c, this.v % 2 ? 'mago' : 'maga', W * 0.2, y - (f > 1.6 ? Math.abs(Math.sin(this.t * 6)) * 16 : 0), h, { giro: this.golpe > 0.5 ? Math.sin(this.golpe * 20) * 0.06 : 0 });
    this.en(1.4, 'p', () => { fx.boom(); this.sacude = 1; tacto.fuerte(); this.ps.emitir(70, cx, y - R, { f: 'estrella', vel: 400, abre: 2.4, tam: 10, vida: 1.6 }); this.ps.emitir(20, cx, y - R, { f: 'humo', c: [this.color, '#fff'], vel: 160, tam: 18 }); });
    this.en(2, 'q', () => { fx.campanitas(); this.fiesta(80); });
    const s = suave((f - 1.4) / 0.6); if (s > 0) { const yy = mezcla(y - R, piso * 0.4, s) + Math.sin(this.t * 3) * 6; this.brilla(c, cx, yy, 130 * s, '255,240,160', 0.95); pintaArte(c, this.premio, cx, yy, Math.min(138, piso * 0.56) * s, { giro: Math.sin(this.t * 3) * 0.09 }); }
  }
}
/** Vuelo en escoba entre las torres de la escuela recogiendo estrellas. */
export class Escoba extends Mundo {
  private d = 0; private giro = -1; private y = 0;
  protected alAcertar() { this.giro = 0; fx.fiu(); fx.campanitas(); tacto.medio(); this.ps.emitir(24, this.W * 0.36, this.H * 0.45, { f: 'estrella', c: ['#ffd84a', '#fff', '#c08aff'], vel: 230, tam: 8 }); }
  protected alTerminar() { fx.propulsor(); }
  protected pinta(c: Cx, dt: number) {
    const { W, H } = this; const f = this.fin; this.d += (120 + this.golpe * 260 + this.avance * 60) * dt;
    const p = [['#141a4a', '#4a3a8c', '#c86fa0', '#2a2460', '#1f1a4a'], ['#ff8a5c', '#ffc58a', '#fff0c4', '#c9688a', '#9a4a7a'], ['#0f3a4a', '#2f8a8c', '#b5f0c8', '#1a5a5c', '#124448'], ['#4a8ae0', '#b0dcf7', '#ffe9f2', '#7f9fd0', '#5f80b8']][this.v % 4];
    this.cielo(c, p[0], p[1], p[2]); if (this.v % 2 === 0) this.astros(c, 50, this.d * 0.1); this.circulo(c, W * 0.8, H * 0.24, 34, '#fff3c9'); this.circulo(c, W * 0.8 + 11, H * 0.22, 6, '#ecdca8');
    const torres = (col: string, dx: number, k: number, n: number) => { for (let i = 0; i < n; i++) { const paso = 150 * k; const tot = paso * n; const x = (((i * paso - dx) % tot) + tot) % tot - 70; const a = (90 + azarFijo(i + n) * 110) * k; const w = 34 * k; this.caja(c, x, H - a, w, a + 20, 0, col); c.fillStyle = col; c.beginPath(); c.moveTo(x - 8 * k, H - a); c.lineTo(x + w / 2, H - a - 46 * k); c.lineTo(x + w + 8 * k, H - a); c.fill(); [0, 1].forEach((q) => this.caja(c, x + w / 2 - 4 * k, H - a + 16 * k + q * 34 * k, 8 * k, 14 * k, 4 * k, '#ffe28a')); } this.caja(c, -20, H - 26 * k, W + 40, 50, 0, col); };
    torres(p[3], this.d * 0.25, 0.85, 9); for (let i = 0; i < 4; i++) nube(c, W + 60 - ((this.d * 0.5 + i * 190) % (W + 200)), H * (0.2 + 0.16 * i), 0.8, 'rgba(255,255,255,.35)'); torres(p[4], this.d * 0.6, 1.15, 7);
    this.y += ((Math.sin(this.t * 1.3) * 22 - this.golpe * 34) - this.y) * Math.min(1, dt * 3);
    let x = W * 0.38; let y = H * 0.48 + this.y; let g = Math.sin(this.t * 1.3 + 1.4) * 0.1;
    if (this.giro >= 0) { this.giro += dt * 1.1; const a = suave(this.giro) * 6.283; const m = this.hechos % 3; if (m === 0) { x += Math.sin(a) * 54; y -= (1 - Math.cos(a)) * 40; g = -a; } else if (m === 1) g = a; else { x += Math.sin(a / 2) * W * 0.24; } if (this.giro > 1) this.giro = -1; }
    if (f >= 0) { const a = f * 4.4; const k = suave(f / 0.6) * (1 - suave((f - 2.4) / 0.6)); x += Math.cos(a) * W * 0.22 * k; y += Math.sin(a) * H * 0.2 * k; this.ps.emitir(2, x - 40, y, { f: 'estrella', vel: 40, tam: 8, vida: 1.6, g: 0 }); this.en(1.4, 'z', () => { fx.boom(); this.fiesta(60); }); this.en(2.4, 'y', () => { fx.fanfarria(); this.fiesta(90); }); if (f > 1.2) this.cohetes(c); }
    for (let i = 0; i < 4; i++) { const sx = W + 60 - ((this.d * 1.2 + i * 170) % (W + 180)); c.fillStyle = '#ffe28a'; estrella(c, sx, H * (0.3 + azarFijo(i + 3) * 0.4), 9, this.t * 2); }
    if (Math.random() < 0.6) this.ps.emitir(1, x - 62, y + 26, { f: 'estrella', c: ['#ffd84a', '#ff9ad5', '#7ff0ff'], vel: 40, tam: 5, vida: 1, g: 30 });
    const h = Math.min(120, H * 0.38); c.save(); c.translate(x, y); c.rotate(g); this.caja(c, -h * 0.62, h * 0.3, h * 1.3, 6, 3, '#8a5a34'); c.fillStyle = '#e0a84a'; c.beginPath(); c.moveTo(-h * 0.55, h * 0.31); c.lineTo(-h * 1.02, h * 0.14); c.quadraticCurveTo(-h * 0.94, h * 0.34, -h * 1.05, h * 0.54); c.lineTo(-h * 0.55, h * 0.37); c.fill(); this.caja(c, -h * 0.62, h * 0.27, 7, 14, 2, '#e6455a'); pintaArte(c, ['maga', 'mago', 'gato', 'búho'][this.v % 4], 0, -h * 0.08, h); c.restore();
  }
}

// ───────────── Princesas ─────────────
const TONOS_CASTILLO = [['#ffd0e4', '#ff9ac8', '#a86fe0'], ['#e0d6ff', '#b39af0', '#ff8ab8'], ['#fff0c8', '#ffd07a', '#ff8a6a'], ['#c9f2ee', '#86d9d0', '#4f8fe0'], ['#ffffff', '#d5e4f7', '#47b5e6']];
/** El castillo crece torre por torre; al final hay fuegos artificiales. */
export class CastilloMagico extends Mundo {
  private crece = 0;
  protected alAcertar() { fx.pieza(); fx.campanitas(); tacto.medio(); this.ps.emitir(22, this.W * 0.55, this.piso - 60, { f: 'estrella', c: ['#ffd84a', '#fff', '#ff9ac8'], vel: 250, tam: 7 }); }
  protected alTerminar() { fx.fanfarria(); }
  protected pinta(c: Cx, dt: number) {
    const { W, piso } = this; const f = this.fin; const col = TONOS_CASTILLO[this.v % 5];
    const ci = f > 0.4 || this.v % 3 === 1 ? ['#1f1c56', '#5a3f94', '#d980b0'] : this.v % 3 ? ['#ffb0a0', '#ffd9b8', '#fff3d8'] : ['#7cc4f7', '#cdeafb', '#fff0f6'];
    this.cielo(c, ...ci); if (ci[0] === '#1f1c56') this.astros(c, 50); else this.circulo(c, W * 0.14, piso * 0.24, 25, '#fff6c8');
    if (f > 1) this.cohetes(c);
    for (let i = 0; i < 3; i++) nube(c, ((i * 190 + this.t * 7) % (W + 160)) - 110, piso * (0.16 + i * 0.13), 0.75, 'rgba(255,255,255,.65)');
    this.colinas(c, ci[0] === '#1f1c56' ? '#4a5a86' : '#a8dcae', piso, 60, 130); this.suelo(c, '#8ed47a', '#4f9f55');
    c.fillStyle = '#ffe9c4'; c.beginPath(); c.moveTo(W * 0.5, piso); c.lineTo(W * 0.62, piso); c.quadraticCurveTo(W * 0.56, piso + 30, W * 0.72, this.H + 5); c.lineTo(W * 0.3, this.H + 5); c.quadraticCurveTo(W * 0.48, piso + 30, W * 0.5, piso); c.fill();
    this.crece += (this.hechos / this.total - this.crece) * Math.min(1, dt * 2.5);
    // Siete partes que van subiendo del suelo
    const u = Math.min(1.25, piso / 240, W / 330); const x0 = W * 0.56; const n = this.crece * 7;
    const torre = (i: number, dx: number, w: number, h: number) => { const k = suave(n - i); if (k <= 0) return; const x = x0 + dx * u; const a = h * u * k; const ww = w * u; this.caja(c, x - ww / 2, piso + 5 - a, ww, a, 3, col[0]); this.caja(c, x, piso + 5 - a, ww / 2, a, 3, 'rgba(90,40,120,.1)'); this.caja(c, x - ww * 0.6, piso + 5 - a - 6 * u, ww * 1.2, 10 * u, 3, col[1]); c.fillStyle = col[2]; c.beginPath(); c.moveTo(x - ww * 0.68, piso + 1 - a - 4 * u); c.quadraticCurveTo(x - ww * 0.1, piso - a - ww * 0.7, x, piso - a - ww * 1.5); c.quadraticCurveTo(x + ww * 0.1, piso - a - ww * 0.7, x + ww * 0.68, piso + 1 - a - 4 * u); c.fill(); const o = Math.sin(this.t * 4 + i) * 3; c.fillStyle = '#ffd84a'; c.beginPath(); c.moveTo(x, piso - a - ww * 1.5 - 16 * u); c.lineTo(x + 18 * u, piso - a - ww * 1.5 - 10 * u + o); c.lineTo(x, piso - a - ww * 1.5 - 3 * u); c.fill(); this.caja(c, x - 1, piso - a - ww * 1.5 - 16 * u, 2.4, 22 * u, 0, '#8a6a4a'); if (k > 0.8) { this.caja(c, x - 5 * u, piso - a + 20 * u, 10 * u, 17 * u, 5 * u, f > 0.4 ? '#ffe98a' : '#7a5a9c'); } };
    torre(3, -44, 26, 150); torre(4, 44, 26, 150); torre(6, 0, 34, 188); torre(1, -84, 30, 104); torre(2, 84, 30, 104); torre(5, -20, 18, 126);
    const k0 = suave(n); this.caja(c, x0 - 84 * u, piso + 5 - 76 * u * k0, 168 * u, 76 * u * k0, 2, col[0]); for (let i = 0; i < 9; i++) this.caja(c, x0 - 84 * u + i * 19.5 * u, piso - 6 * u - 76 * u * k0, 12 * u, 13 * u, 2, col[1]); if (k0 > 0.9) { this.caja(c, x0 - 19 * u, piso + 5 - 46 * u, 38 * u, 46 * u, 19 * u, '#8a4f3a'); this.circulo(c, x0 + 9 * u, piso - 14 * u, 2.6, '#ffd84a'); [-1, 1].forEach((s) => corazon(c, x0 + s * 48 * u, piso - 40 * u, 8 * u, col[2])); }
    const h = Math.min(118, piso * 0.5); const s = f > 0.8 ? Math.abs(Math.sin(this.t * 5)) * 12 : 0;
    this.sombra(c, W * 0.17, piso + 28, h * 0.3); this.gente(c, 'princesa', W * 0.17, piso + 28 - s, h, { giro: f > 0.8 ? Math.sin(this.t * 5) * 0.09 : 0 });
    this.en(0.9, 'a', () => { fx.boom(); this.fiesta(70); }); this.en(2, 'b', () => { fx.campanitas(); this.fiesta(70); });
  }
}
/** Salón de baile: el vestido cambia y llegan invitados con cada acierto. */
export class Baile extends Mundo {
  private vuelta = 0;
  protected alAcertar() { this.vuelta = 1; fx.campanitas(); tacto.medio(); this.ps.emitir(30, this.W / 2, this.piso - 60, { f: 'estrella', c: ['#ffd84a', '#fff', FIESTA[this.hechos % 6]], vel: 260, tam: 8 }); }
  protected alTerminar() { fx.fanfarria(); }
  protected pinta(c: Cx, dt: number) {
    const { W, piso } = this; const f = this.fin; this.vuelta = Math.max(0, this.vuelta - dt * 0.9);
    const p = [['#5a2f7a', '#a85aa0', '#e8b0c8', '#c98ab0'], ['#1f3a6a', '#4f7fc0', '#bcd4f2', '#8fb0dc'], ['#6a2436', '#c05a5a', '#f2c8a0', '#d9a07a'], ['#1f5a54', '#4fa890', '#c4efd8', '#90d0b4']][this.v % 4];
    this.cielo(c, p[0], p[1]);
    for (let i = 0; i < 6; i++) { const x = (W * (i + 0.5)) / 6; c.fillStyle = 'rgba(255,240,200,.2)'; c.beginPath(); c.moveTo(x - 22, piso); c.lineTo(x - 22, piso * 0.42); c.arc(x, piso * 0.42, 22, Math.PI, 0); c.lineTo(x + 22, piso); c.fill(); this.caja(c, (W * i) / 6 - 6, 0, 12, piso, 0, 'rgba(255,255,255,.22)'); }
    // Candelabro
    c.strokeStyle = '#ffd84a'; c.lineWidth = 4; c.beginPath(); c.moveTo(W / 2, 0); c.lineTo(W / 2, 40); c.moveTo(W / 2 - 60, 34); c.quadraticCurveTo(W / 2, 74, W / 2 + 60, 34); c.stroke(); for (let i = -2; i < 3; i++) { const x = W / 2 + i * 30; const y = 52 - Math.abs(i) * 9; this.brilla(c, x, y - 12, 26, '255,230,150', 0.75); this.circulo(c, x, y - 10, 4.5, '#fff6d0'); }
    this.suelo(c, p[2], p[3]); for (let i = -5; i < 6; i++) { c.fillStyle = 'rgba(255,255,255,.22)'; if (i % 2) { c.beginPath(); c.moveTo(W / 2 + i * 36, piso); c.lineTo(W / 2 + (i + 1) * 36, piso); c.lineTo(W / 2 + (i + 1) * 74, this.H + 4); c.lineTo(W / 2 + i * 74, this.H + 4); c.fill(); } }
    const inv = ['caballero', 'reina', 'hada', 'mago', 'gato', 'conejo', 'unicornio', 'bailarina', 'dragón']; const h = Math.min(98, piso * 0.42);
    for (let i = 0; i < Math.min(this.hechos, 7); i++) { const s = i % 2 ? 1 : -1; const x = W / 2 + s * (W * 0.17 + Math.floor(i / 2) * W * 0.105); const y = piso + 8 + (i % 3) * 8; this.gente(c, inv[(i + this.v * 2) % 9], x, y - Math.abs(Math.sin(this.t * (f > 0 ? 6 : 3) + i)) * (f > 0 ? 14 : 4), h, { voltear: s > 0 }); }
    const H = Math.min(158, piso * 0.68); const g = this.vuelta > 0 ? Math.cos(this.vuelta * 12.566) : f > 0 ? Math.cos(this.t * 4) : 1; const y = piso + 30; const s = f > 0 ? Math.abs(Math.sin(this.t * 4)) * 12 : 0;
    this.brilla(c, W / 2, y - H * 0.5, H * 0.9, '255,240,190', 0.4 + this.golpe * 0.4); this.sombra(c, W / 2, y, H * 0.32);
    this.gente(c, 'princesa', W / 2, y - s, H, { sx: Math.abs(g) < 0.15 ? 0.15 : g });
    // Falda que cambia de color
    const col = FIESTA[(this.hechos + this.v) % 6]; c.save(); c.translate(W / 2, y - s); c.scale(Math.max(0.2, Math.abs(g)), 1); c.fillStyle = col; c.beginPath(); c.moveTo(-H * 0.09, -H * 0.4); c.quadraticCurveTo(-H * 0.36, -H * 0.2, -H * 0.36, -H * 0.05); for (let i = 0; i < 6; i++) c.quadraticCurveTo(-H * 0.36 + H * 0.12 * (i + 0.5), H * 0.03, -H * 0.36 + H * 0.12 * (i + 1), -H * 0.05); c.quadraticCurveTo(H * 0.36, -H * 0.2, H * 0.09, -H * 0.4); c.fill(); c.fillStyle = 'rgba(255,255,255,.4)'; for (let i = 0; i < 5; i++) estrella(c, (i - 2) * H * 0.115, -H * (0.12 + (i % 2) * 0.09), 5, this.t); c.restore();
    this.en(0.8, 'a', () => this.fiesta(80)); this.en(2.2, 'b', () => { fx.campanitas(); this.fiesta(80); }); if (f > 0.5) for (let i = 0; i < 3; i++) { const q = (this.t * 0.4 + i / 3) % 1; c.globalAlpha = 1 - q; corazon(c, W / 2 + Math.sin(i * 2.4 + this.t) * 80, piso * 0.7 - q * 120, 9, '#ff7ab0'); c.globalAlpha = 1; }
  }
}

// ───────────── Pasteles ─────────────
const MASA = [['#ffb3cf', '#ff7aa8', '#fff'], ['#c9a07a', '#8a5a38', '#fff0dc'], ['#fff0c4', '#f2c25a', '#ff8ab0'], ['#c8f0d8', '#5fc79a', '#fff'], ['#d8ccff', '#9a80e8', '#ffe6f4'], ['#c4eaff', '#5fb8ec', '#fff']];
/** Pastel altísimo con capas, betún y adornos que cambian en cada lección. */
export class PastelGigante extends Mundo {
  private capas: { c: string[]; k: number; a: string }[] = [];
  protected alAcertar() { this.capas.push({ c: MASA[(this.hechos + this.v * 2) % 6], k: 0, a: ['fresa', 'cereza', 'chocolate', 'estrella', 'uva', 'flor'][(this.hechos * 5 + this.v) % 6] }); fx.fiu(); tacto.medio(); }
  protected alTerminar() { fx.campanitas(); }
  protected pinta(c: Cx, dt: number) {
    const { W, piso } = this; const f = this.fin; const p = [['#ffd9e8', '#ffeeda', '#ff9ec0', '#ffb9d2'], ['#cdeefb', '#fff3e0', '#7fc8e8', '#a8dcf2'], ['#e6dcff', '#fff0f6', '#b39af0', '#cbb8f7'], ['#ffe6b8', '#fff6e4', '#f0a05c', '#f7be86']][this.v % 4];
    this.cielo(c, p[0], p[1]); for (let i = 0; i < W / 34; i++) this.caja(c, i * 34, 0, 17, piso, 0, 'rgba(255,255,255,.28)');
    for (let i = 0; i < 9; i++) { const x = (W * i) / 8; c.fillStyle = FIESTA[(i + this.v) % 6]; c.beginPath(); c.moveTo(x - 13, 10 + Math.sin(i * 0.8) * 6); c.lineTo(x + 13, 10 + Math.sin((i + 1) * 0.8) * 6); c.lineTo(x, 36 + Math.sin(this.t * 2 + i) * 2); c.fill(); }
    [0.13, 0.87].forEach((k, j) => { this.caja(c, W * k - 40, piso * 0.58, 80, 8, 3, '#c98a5c'); ['helado', 'pan', 'dulce', 'pizza'].slice(j * 2, j * 2 + 2).forEach((a, i) => pintaArte(c, a, W * k - 19 + i * 38, piso * 0.58 - 19, 37)); });
    this.suelo(c, p[2], p[2]); for (let i = 0; i < W / 36 + 1; i++) this.circulo(c, i * 36, piso + 2, 18, p[3]); this.caja(c, -10, piso - 6, W + 20, 9, 0, '#fff');
    const x = W / 2; const n = this.total; const alto = Math.min(34, (piso * 0.66) / n); const w0 = Math.min(200, W * 0.46); const base = piso + 12; const b = f > 0 ? Math.sin(this.t * 7) * 0.015 : 0;
    this.sombra(c, x, base + 4, w0 * 0.62); c.fillStyle = '#fff'; c.beginPath(); c.ellipse(x, base, w0 * 0.63, 10, 0, 0, 6.3); c.fill();
    c.save(); c.translate(x, base); c.rotate(b);
    this.capas.forEach((q, i) => { q.k = Math.min(1, q.k + dt * 2.2); if (q.k >= 1 && q.k - dt * 2.2 < 1) { fx.encaja(); this.sacude = 0.35; this.ps.emitir(12, x, base - i * alto, { f: 'estrella', c: [q.c[0], '#fff', '#ffc72e'], vel: 210, tam: 6, vida: 0.7 }); } const w = w0 * (1 - (i / n) * 0.55); const y = -(i + 1) * alto - (1 - suave(q.k)) * 170; const s = 1 + Math.sin(q.k * 9) * 0.08 * (1 - q.k); c.save(); c.translate(0, y); c.scale(s, 2 - s); this.caja(c, -w / 2, 0, w, alto, 7, q.c[1]); this.caja(c, -w / 2, 0, w, alto * 0.84, 7, q.c[0]); c.fillStyle = q.c[2]; c.beginPath(); c.moveTo(-w / 2 - 2, 4); c.quadraticCurveTo(-w / 2 - 2, -4, -w / 2 + 6, -4); c.lineTo(w / 2 - 6, -4); c.quadraticCurveTo(w / 2 + 2, -4, w / 2 + 2, 4); for (let k = 9; k >= 0; k--) c.quadraticCurveTo(-w / 2 + (w * (k + 0.5)) / 10, alto * (k % 2 ? 0.8 : 0.5), -w / 2 + (w * k) / 10, 4); c.fill(); if (i % 2) for (let k = 0; k < 5; k++) pintaArte(c, q.a, -w * 0.38 + k * w * 0.19, alto * 0.62, alto * 0.62); c.restore(); });
    const cima = -this.capas.length * alto; const vela = suave((f - 0.3) / 0.5);
    if (vela > 0) for (let i = -2; i < 3; i++) { this.caja(c, i * 13 - 3, cima - 28 * vela, 6, 28 * vela, 2, FIESTA[i + 2]); if (f > 1) { this.brilla(c, i * 13, cima - 36, 22, '255,210,90', 0.8); c.fillStyle = '#ff9a2b'; c.beginPath(); c.ellipse(i * 13, cima - 36, 4.3, 8 + Math.sin(this.t * 19 + i) * 1.5, 0, 0, 6.3); c.fill(); } }
    c.restore();
    const h = Math.min(108, piso * 0.46); this.gente(c, 'chef', W * 0.15, piso + 28 - (f > 1 ? Math.abs(Math.sin(this.t * 6)) * 16 : 0), h, { giro: this.golpe > 0.5 ? Math.sin(this.t * 16) * 0.06 : 0 }); this.gente(c, ['oso', 'conejo', 'ratón', 'mono'][this.v % 4], W * 0.86, piso + 28 - (f > 1 ? Math.abs(Math.cos(this.t * 6)) * 16 : 0), h * 0.9, { voltear: true });
    this.en(1, 'v', () => { fx.desbloqueo(); this.fiesta(80); }); this.en(2.2, 'w', () => { fx.fanfarria(); this.fiesta(70); });
  }
}
/** Cono de helado que crece hasta tocar el cielo. */
export class Heladeria extends Mundo {
  private bolas: { col: string; k: number; dx: number }[] = [];
  private cam = 0;
  protected alAcertar() { this.bolas.push({ col: ['#ff9ac0', '#8a5a3c', '#fff0c0', '#8fe0c0', '#b39af0', '#ffb06a', '#7fd0f2'][(this.hechos + this.v) % 7], k: 0, dx: (azarFijo(this.hechos + this.v) - 0.5) * 14 }); fx.pop(); tacto.medio(); }
  protected alTerminar() { fx.boing(); }
  protected pinta(c: Cx, dt: number) {
    const { W, piso } = this; const f = this.fin; const p = [['#5fc4f2', '#d5f2fb', '#ffd98a', '#f2b85c'], ['#ff9ab8', '#ffe0d0', '#c9f0b0', '#8fd07a'], ['#2f2a6a', '#a86fb8', '#6a5a9c', '#453a70'], ['#8ae0d0', '#f4fbe0', '#ffc0d8', '#ff94bc']][this.v % 4];
    const r = Math.min(34, piso * 0.135, W * 0.1); const alto = this.bolas.length * r * 1.22; this.cam += (Math.max(0, alto + 130 - piso * 0.86) - this.cam) * Math.min(1, dt * 2.5);
    this.cielo(c, p[0], p[1]); if (this.v % 4 === 2) this.astros(c, 40);
    c.save(); c.translate(0, this.cam); for (let i = 0; i < 9; i++) nube(c, ((azarFijo(i) * (W + 120) + this.t * 6 * (1 + (i % 3))) % (W + 160)) - 100, piso * 0.4 - i * 56, 0.8, 'rgba(255,255,255,.75)');
    this.colinas(c, p[3], piso, 46, 120); this.suelo(c, p[2], p[3]);
    // Carrito
    const kx = W * 0.8; this.caja(c, kx - 44, piso - 52, 88, 58, 8, '#ff7a9a'); this.caja(c, kx - 44, piso - 30, 88, 8, 0, '#fff'); this.circulo(c, kx - 26, piso + 12, 13, '#2d2a3e'); this.circulo(c, kx + 26, piso + 12, 13, '#2d2a3e'); this.circulo(c, kx - 26, piso + 12, 6, '#fff'); this.circulo(c, kx + 26, piso + 12, 6, '#fff'); this.caja(c, kx - 2, piso - 118, 5, 68, 0, '#8a6a4a'); for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#fff' : '#ff7a9a'; c.beginPath(); c.moveTo(kx, piso - 132); c.lineTo(kx - 60 + i * 20, piso - 98); c.lineTo(kx - 40 + i * 20, piso - 98); c.fill(); }
    const x = W * 0.44; const by = piso - 30; const bal = f > 0 ? Math.sin(this.t * 5) * 0.04 : Math.sin(this.t * 1.6) * 0.012 * this.bolas.length;
    const h = Math.min(120, piso * 0.5); this.sombra(c, x - 40, piso + 28, h * 0.3); this.gente(c, ['niña', 'niño', 'gato', 'oso'][this.v % 4], x - 44, piso + 28 - (f > 1 ? Math.abs(Math.sin(this.t * 6)) * 12 : 0), h);
    c.save(); c.translate(x, by); c.fillStyle = '#e0a05c'; c.beginPath(); c.moveTo(-r * 0.95, -4); c.lineTo(r * 0.95, -4); c.lineTo(0, 62); c.fill(); c.strokeStyle = '#b9743a'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(-r * 0.6, 14); c.lineTo(r * 0.5, -4); c.moveTo(-r * 0.3, 34); c.lineTo(r * 0.8, 0); c.moveTo(r * 0.6, 14); c.lineTo(-r * 0.5, -4); c.moveTo(r * 0.3, 34); c.lineTo(-r * 0.8, 0); c.stroke();
    this.bolas.forEach((b, i) => { b.k = Math.min(1, b.k + dt * 2.4); const q = suave(b.k); c.save(); c.rotate(bal * (i + 1) * 0.4); c.translate(b.dx * 0.5, -r * 0.7 - i * r * 1.22 - (1 - q) * 160); const s = 1 + Math.sin(b.k * 10) * 0.12 * (1 - b.k); c.scale(s, 2 - s); this.circulo(c, 0, 0, r, b.col); for (let k = -2; k < 3; k++) this.circulo(c, k * r * 0.42, r * 0.62, r * 0.27, b.col); this.circulo(c, -r * 0.34, -r * 0.36, r * 0.24, 'rgba(255,255,255,.5)'); for (let k = 0; k < 6; k++) this.caja(c, (azarFijo(k + i * 7) - 0.5) * r * 1.3, (azarFijo(k + i * 7 + 3) - 0.6) * r * 1.1, 7, 2.6, 1.3, FIESTA[(k + i) % 6]); c.restore(); });
    const g = suave((f - 0.5) / 0.5); if (g > 0) { c.rotate(bal * this.bolas.length * 0.4); const y = -r * 0.7 - (this.bolas.length - 1) * r * 1.22 - r - 8 - (1 - g) * 150; pintaArte(c, 'cereza', 0, y - 10, r * 1.6); }
    c.restore(); c.restore();
    this.en(1, 'a', () => { fx.boing(); this.fiesta(80); this.sacude = 0.4; }); this.en(2, 'b', () => { fx.campanitas(); this.fiesta(70); });
  }
}

// ───────────── Sirenas ─────────────
abstract class Marino extends Mundo {
  protected agua(c: Cx, p: string[]) {
    const { W, H, piso } = this; this.cielo(c, ...p);
    for (let i = 0; i < 6; i++) { const x = W * (i / 5) + Math.sin(this.t * 0.4 + i) * 20; const g = c.createLinearGradient(0, 0, 0, H * 0.8); g.addColorStop(0, 'rgba(255,255,255,.2)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(x - 12, -5); c.lineTo(x + 16, -5); c.lineTo(x + 70, H * 0.85); c.lineTo(x - 30, H * 0.85); c.fill(); }
    this.colinas(c, 'rgba(10,50,90,.3)', piso + 4, 70, 120); this.suelo(c, '#f2dca0', '#cfa865');
    for (let i = 0; i < 12; i++) { const q = (this.t * 0.16 + azarFijo(i)) % 1; this.circulo(c, azarFijo(i + 7) * W + Math.sin(this.t + i) * 6, H - q * H * 1.1, 2 + azarFijo(i + 3) * 5, 'rgba(255,255,255,.3)'); }
  }
  protected alga(c: Cx, x: number, h: number, col: string) { c.strokeStyle = col; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, this.piso + 12); for (let k = 1; k <= 5; k++) c.lineTo(x + Math.sin(this.t * 1.5 + k * 0.9 + x) * 3 * k, this.piso + 12 - (h * k) / 5); c.stroke(); }
}
const PECES = ['pez', 'tortuga', 'delfín', 'pulpo', 'foca', 'ballena', 'pez'];
/** Cada acierto le devuelve el color a un coral y llega un amigo del mar. */
export class Arrecife extends Marino {
  protected alAcertar() { fx.gota(); fx.campanitas(); tacto.medio(); this.ps.emitir(26, this.W * ((this.hechos - 0.5) / this.total), this.piso - 30, { f: 'burbuja', c: [FIESTA[this.hechos % 6], '#fff'], vel: 220, tam: 8, g: -120 }); }
  protected alTerminar() { fx.campanitas(); }
  protected pinta(c: Cx) {
    const { W, H, piso } = this; const f = this.fin; this.agua(c, [['#1f9fd0', '#1470a8', '#0f4a7c'], ['#36c5b0', '#1f8f9c', '#145a7a'], ['#5a6ae0', '#3a3fa8', '#28286a'], ['#ff9ab0', '#a868b8', '#4a4a9c']][this.v % 4]);
    for (let i = 0; i < 7; i++) this.alga(c, W * azarFijo(i + 20 + this.v), 50 + azarFijo(i) * 60, i % 2 ? '#2f9a6a' : '#4fc07a');
    for (let i = 0; i < this.total; i++) { const vivo = i < this.hechos; const col = vivo ? FIESTA[(i + this.v) % 6] : '#a8b8c4'; const x = W * ((i + 0.5) / this.total); const k = vivo ? 1 + (i === this.hechos - 1 ? Math.sin(this.golpe * 12) * 0.12 * this.golpe : 0) : 0.72; const y = piso + 14; const t = (i + this.v) % 4; c.save(); c.translate(x, y); c.scale(k, k); c.strokeStyle = col; c.fillStyle = col; c.lineCap = 'round'; c.lineWidth = 9;
      if (t === 0) { c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -46); c.moveTo(0, -16); c.lineTo(-18, -34); c.lineTo(-18, -48); c.moveTo(0, -22); c.lineTo(17, -38); c.lineTo(17, -56); c.stroke(); } else if (t === 1) { [-15, 0, 15].forEach((d, j) => { this.caja(c, d - 7, -34 - j * 9, 14, 36 + j * 9, 6, col); c.fillStyle = 'rgba(20,20,70,.35)'; c.beginPath(); c.ellipse(d, -33 - j * 9, 5, 2.6, 0, 0, 6.3); c.fill(); }); } else if (t === 2) { c.beginPath(); c.arc(0, -8, 27, Math.PI, 0); c.fill(); c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 3; for (let j = 0; j < 3; j++) { c.beginPath(); c.arc(0, -8, 8 + j * 7, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); } } else { for (let j = -3; j < 4; j++) { c.lineWidth = 6; c.beginPath(); c.moveTo(j * 3, 0); c.quadraticCurveTo(j * 8, -22, j * 9 + Math.sin(this.t * 2 + j) * 5, -42); c.stroke(); this.circulo(c, j * 9 + Math.sin(this.t * 2 + j) * 5, -44, 5, vivo ? '#fff3d0' : col); } }
      c.restore(); }
    for (let i = 0; i < this.hechos; i++) { const a = this.t * (0.35 + i * 0.05) + i * 1.8; const s = i === 5 ? 78 : 42; const dir = Math.cos(a) > 0; pintaArte(c, PECES[(i + this.v) % 7], W / 2 + Math.sin(a) * W * 0.44, H * (0.18 + 0.075 * i) + Math.sin(this.t * 2 + i) * 6, s, { voltear: !dir }); }
    const h = Math.min(140, piso * 0.56); const a = f > 0 ? f * 3 : 0; const x = W / 2 + Math.sin(this.t * 0.6) * W * 0.12 + Math.sin(a) * W * 0.2; const y = H * 0.42 + Math.sin(this.t * 1.3) * 10 - (1 - Math.cos(a)) * H * 0.08; this.brilla(c, x, y, h * 0.75, '255,255,255', 0.25 + this.golpe * 0.4); pintaArte(c, arteTenido('sirena', [0, 80, 200, 290][this.v % 4]), x, y, h, { giro: Math.sin(this.t * 1.3 + 1) * 0.13 + (f > 0 && f < 2.1 ? a : 0) });
    if (f > 0) { if (Math.random() < 0.7) this.ps.emitir(1, x, y + 30, { f: 'burbuja', c: ['#fff', '#8af0ff', '#ffb0e0'], vel: 70, tam: 7, g: -90 }); this.en(1, 'a', () => { fx.gota(); this.fiesta(70); }); this.en(2.2, 'b', () => { fx.fanfarria(); this.fiesta(80); }); }
  }
}
const TESOROS = ['gema', 'moneda', 'estrella', 'anillo', 'llave', 'copa'];
/** Sirena que baja a lo profundo juntando perlas para abrir un cofre distinto. */
export class TesoroMarino extends Marino {
  private perla = -1;
  protected alAcertar() { this.perla = 0; fx.gota(); fx.energia(); tacto.medio(); }
  protected alTerminar() { fx.cofre(); }
  protected pinta(c: Cx, dt: number) {
    const { W, piso } = this; const f = this.fin; this.agua(c, [['#1470a8', '#123f7a', '#0c2350'], ['#1f7a8c', '#14506a', '#0d2c48'], ['#5a3fa8', '#3a2a78', '#1f1748']][this.v % 3]);
    // Barco hundido
    c.save(); c.translate(W * 0.17, piso + 6); c.rotate(-0.13); c.fillStyle = '#5a4238'; c.beginPath(); c.moveTo(-70, -44); c.lineTo(76, -36); c.quadraticCurveTo(66, 12, 22, 14); c.lineTo(-40, 14); c.quadraticCurveTo(-66, 0, -70, -44); c.fill(); this.caja(c, -4, -122, 8, 84, 2, '#7a5a48'); c.fillStyle = 'rgba(240,230,210,.55)'; c.beginPath(); c.moveTo(6, -118); c.quadraticCurveTo(50, -92, 46, -58); c.lineTo(6, -54); c.fill(); [-36, -6, 24].forEach((x) => { this.circulo(c, x, -16, 8, '#2f2430'); this.circulo(c, x, -16, 5, '#ffe28a'); }); c.restore();
    for (let i = 0; i < 6; i++) this.alga(c, W * (0.32 + azarFijo(i + this.v) * 0.66), 40 + azarFijo(i + 4) * 60, i % 2 ? '#1f7a6a' : '#2f9a7a');
    for (let i = 0; i < 5; i++) { const x = ((this.t * (14 + i * 5) + i * 130) % (W + 90)) - 45; pintaArte(c, i % 2 ? 'pez' : 'pulpo', x, piso * (0.15 + 0.13 * i), 34); }
    const cx = W * 0.76; const cy = piso + 18; const ab = suave((f - 0.8) / 0.5); const n = this.total;
    // Collar de perlas
    for (let i = 0; i < n; i++) { const a = Math.PI * (1.06 + (0.88 * i) / Math.max(1, n - 1)); const x = cx + Math.cos(a) * 74; const y = cy - 58 + Math.sin(a) * 58; const si = i < this.hechos - (this.perla >= 0 ? 1 : 0) || f >= 0; this.circulo(c, x, y, 10, 'rgba(255,255,255,.16)'); if (si) { this.circulo(c, x, y, 9.5, ['#fff', '#ffd9ec', '#d9f0ff'][i % 3]); this.circulo(c, x - 3, y - 3, 3, '#fff'); } }
    if (ab > 0) { this.brilla(c, cx, cy - 46, 150, '255,236,130', 0.95 * ab); }
    c.save(); c.translate(cx, cy - 40 - ab * 22); c.rotate(-ab * 0.12); this.caja(c, -42, -25, 84, 28, 12, '#2f8a8c'); this.caja(c, -30, -25, 10, 28, 0, '#ffc72e'); this.caja(c, 20, -25, 10, 28, 0, '#ffc72e'); c.restore();
    if (ab > 0) { const s = suave((f - 1.2) / 0.6); for (let i = 0; i < 8; i++) this.circulo(c, cx - 28 + i * 8, cy - 42 - Math.sin(i * 1.3) * 6, 8, i % 2 ? '#ffc72e' : '#ff9ad5'); if (s > 0) pintaArte(c, TESOROS[(this.v * 5) % 6], cx, cy - 60 - s * 62 + Math.sin(this.t * 3) * 5, 84 * s, { giro: Math.sin(this.t * 2.4) * 0.14 }); }
    this.caja(c, cx - 44, cy - 42, 88, 42, 6, '#3fa8a0'); this.caja(c, cx - 32, cy - 42, 10, 42, 0, '#ffc72e'); this.caja(c, cx + 22, cy - 42, 10, 42, 0, '#ffc72e'); this.caja(c, cx - 10, cy - 46, 20, 20, 9, '#ffe28a');
    const h = Math.min(132, piso * 0.54); let x = W * 0.42 + Math.sin(this.t * 0.8) * 18; let y = piso * 0.52 + Math.sin(this.t * 1.5) * 10; if (this.perla >= 0) { this.perla += dt * 1.2; const k = limita(this.perla); const i = this.hechos - 1; const a = Math.PI * (1.06 + (0.88 * i) / Math.max(1, n - 1)); this.circulo(c, mezcla(x + 30, cx + Math.cos(a) * 74, suave(k)), mezcla(y, cy - 58 + Math.sin(a) * 58, suave(k)) - Math.sin(k * Math.PI) * 40, 10, '#fff'); if (k >= 1) { this.perla = -1; fx.encaja(); } }
    if (f > 1.4) { x += Math.sin(f * 4) * 20; y -= Math.abs(Math.sin(f * 3)) * 18; } pintaArte(c, arteTenido('sirena', [0, 80, 200, 290][this.v % 4]), x, y, h, { giro: Math.sin(this.t * 1.5) * 0.12 + (this.golpe > 0.4 ? (1 - this.golpe) * 10.47 : 0) });
    this.en(1, 'a', () => { fx.boom(); this.ps.emitir(50, cx, cy - 50, { f: 'estrella', c: ['#ffc72e', '#fff', '#ff9ad5'], vel: 330, abre: 2, tam: 9, vida: 1.5 }); }); this.en(2, 'b', () => { fx.campanitas(); this.fiesta(80); });
  }
}

// ───────────── Unicornios y hadas ─────────────
const ARCO = ['#ff5a7a', '#ff9a3c', '#ffd84a', '#58d08a', '#47b5e6', '#a07af0'];
/** El arcoíris se pinta franja por franja y el unicornio galopa sobre él. */
export class Arcoiris extends Mundo {
  private galope = 0;
  protected alAcertar() { fx.campanitas(); fx.fiu(); tacto.medio(); this.ps.emitir(30, this.W * 0.5, this.piso * 0.4, { f: 'estrella', vel: 270, tam: 8 }); }
  protected alTerminar() { fx.fanfarria(); }
  protected pinta(c: Cx, dt: number) {
    const { W, H, piso } = this; const f = this.fin; this.galope += dt * (4 + this.golpe * 7);
    const p = [['#8a9cf2', '#e0c4f7', '#ffe3f0'], ['#ff9ab8', '#ffd0c0', '#fff3d0'], ['#2a2a72', '#7a4fae', '#f09ac8'], ['#5fc8e8', '#c4f0f0', '#fdfbe0']][this.v % 4]; this.cielo(c, ...p); if (this.v % 4 === 2) this.astros(c, 50);
    const h = Math.min(116, piso * 0.44); const r0 = Math.min(W * 0.44, piso + 10 - h); const cx = W / 2; const cy = piso + 16;
    ARCO.forEach((col, i) => { const k = suave(this.avance * ARCO.length * 1.02 - i + (f > 0 ? 9 : 0)); c.lineCap = 'butt'; c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = 13; c.beginPath(); c.arc(cx, cy, r0 - i * 13, Math.PI, 0); c.stroke(); if (k > 0) { c.strokeStyle = col; c.lineWidth = 13.6; c.beginPath(); c.arc(cx, cy, r0 - i * 13, Math.PI, Math.PI * (1 + k)); c.stroke(); } });
    for (let i = 0; i < 5; i++) nube(c, ((i * 160 + this.t * 8) % (W + 180)) - 120, H * (0.1 + 0.1 * (i % 3)), 0.7, 'rgba(255,255,255,.7)');
    this.suelo(c, '#fff', '#e8dcfa', piso + 8); for (let i = 0; i < W / 50 + 2; i++) nube(c, i * 50 - 40, piso + 22 + (i % 2) * 7, 0.95, i % 2 ? '#fff' : '#f7eeff');
    const a = Math.PI * (1 + limita(f > 0 ? mezcla(this.avance, 0.5, suave(f / 1.2)) : this.avance * 0.94 + 0.03)); const s = f > 1.2 ? Math.abs(Math.sin(this.t * 5)) * 20 : 0; const x = cx + Math.cos(a) * (r0 + 6); const y = cy + Math.sin(a) * (r0 + 6) - s; const g = f > 1.2 ? 0 : a - Math.PI * 1.5;
    const kk = h; const uni = arteTenido('unicornio', [0, 60, 200, 130, 280][this.v % 5]);
    this.brilla(c, x, y - kk * 0.4, kk, '255,255,255', 0.5); c.save(); c.translate(x, y); c.rotate(g * 0.6 + Math.sin(this.galope * 2) * 0.06); if (this.v % 2) { c.fillStyle = 'rgba(255,255,255,.95)'; const al = Math.sin(this.t * 7) * 0.4; [0, 1].forEach((q) => { c.save(); c.translate(-kk * 0.02, -kk * 0.5); c.rotate(-0.7 + al - q * 0.35); c.beginPath(); c.ellipse(-kk * 0.26, -kk * 0.06, kk * 0.34, kk * 0.12, 0, 0, 6.3); c.fill(); c.restore(); }); } this.gente(c, uni, 0, 0, kk); c.restore();
    if (Math.random() < 0.5) this.ps.emitir(1, x - 26, y - 12, { f: 'estrella', c: ARCO, vel: 60, tam: 6, vida: 1, g: 20 });
    this.en(1.2, 'a', () => { fx.boom(); this.fiesta(80); }); this.en(2.3, 'b', () => { fx.campanitas(); this.fiesta(80); }); if (f > 1.2) for (let i = 0; i < 6; i++) { const q = (this.t * 0.4 + i / 6) % 1; c.globalAlpha = 1 - q; corazon(c, W * (0.1 + 0.16 * i), piso * 0.9 - q * piso * 0.7, 10, ARCO[i]); c.globalAlpha = 1; }
  }
}
/** Cada acierto hace florecer el jardín; al final salen mariposas y hadas. */
export class JardinHadas extends Mundo {
  protected alAcertar() { fx.campanitas(); tacto.medio(); this.ps.emitir(26, this.W * ((this.hechos - 0.5) / this.total), this.piso - 50, { f: 'estrella', c: [FIESTA[this.hechos % 6], '#fff'], vel: 220, tam: 7 }); }
  protected alTerminar() { fx.aletazo(); }
  protected pinta(c: Cx) {
    const { W, H, piso } = this; const f = this.fin; const p = [['#8fdcf2', '#e4f7e0', '#fffbe0', '#8ed47a', '#4f9f55'], ['#2f2a6a', '#6a4fa8', '#e89ac0', '#4f8a7a', '#2a5a54'], ['#ffc0a0', '#ffe3c0', '#fff8e0', '#a8cf6a', '#6f9f45']][this.v % 3]; this.cielo(c, p[0], p[1], p[2]); if (this.v % 3 === 1) this.astros(c, 40); this.circulo(c, W * 0.84, piso * 0.24, 26, '#fff6cc'); this.colinas(c, p[3], piso, 66, 130); this.suelo(c, p[3], p[4]);
    // Casitas de hongo
    [[0.12, 0.9], [0.9, 0.72]].forEach(([k, q], i) => { const x = W * k; this.caja(c, x - 24 * q, piso - 46 * q, 48 * q, 56 * q, 14 * q, '#fff3dc'); c.fillStyle = FIESTA[(i * 2 + this.v) % 6]; c.beginPath(); c.moveTo(x - 50 * q, piso - 38 * q); c.quadraticCurveTo(x - 46 * q, piso - 100 * q, x, piso - 100 * q); c.quadraticCurveTo(x + 46 * q, piso - 100 * q, x + 50 * q, piso - 38 * q); c.fill(); [[-22, -62, 8], [6, -78, 10], [26, -56, 6]].forEach(([a, b, r]) => this.circulo(c, x + a * q, piso + b * q, r * q, '#fff')); this.caja(c, x - 9 * q, piso - 22 * q, 18 * q, 32 * q, 9 * q, '#8a5a38'); this.circulo(c, x + 15 * q, piso - 18 * q, 6 * q, '#ffe28a'); });
    for (let i = 0; i < this.total; i++) { const x = W * ((i + 0.5) / this.total); const k = i < this.hechos ? (i === this.hechos - 1 ? suave((1 - this.golpe) * 2.4) : 1) : 0; const a = (52 + azarFijo(i + this.v) * 56) * (0.35 + 0.65 * k); const m = Math.sin(this.t * 1.4 + i) * 0.05; const col = FIESTA[(i * 2 + this.v) % 6]; const y = piso + 20 + (i % 2) * 9; c.save(); c.translate(x, y); c.rotate(m); c.strokeStyle = '#3f8f45'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -a); c.stroke(); c.fillStyle = '#4faf55'; [-1, 1].forEach((s) => { c.beginPath(); c.ellipse(s * 11, -a * 0.4, 12, 5, s * -0.5, 0, 6.3); c.fill(); }); c.translate(0, -a); if (k > 0) { const n = 5 + ((i + this.v) % 4); for (let j = 0; j < n; j++) { c.save(); c.rotate((j * 6.283) / n + this.t * 0.2); c.fillStyle = col; c.beginPath(); c.ellipse(0, -15 * k, 8.5 * k, 14 * k, 0, 0, 6.3); c.fill(); c.restore(); } this.circulo(c, 0, 0, 9 * k, '#ffd84a'); this.circulo(c, -3, -1, 1.4, '#2b2350'); this.circulo(c, 3, -1, 1.4, '#2b2350'); } else { c.fillStyle = col; c.beginPath(); c.ellipse(0, -3, 6, 9, 0, 0, 6.3); c.fill(); } c.restore(); }
    const h = Math.min(112, piso * 0.46); const n = f > 0 ? 3 : 1; for (let i = 0; i < n; i++) { const a = this.t * 0.9 + i * 2.1; const k = f > 0 ? suave(f / 1) : 1; const x = W / 2 + Math.sin(a) * W * 0.3; const y = piso * 0.36 + Math.sin(a * 2) * piso * 0.12; pintaArte(c, i ? 'mariposa' : 'hada', x, y, (i ? 62 : h) * (i ? k : 1), { voltear: Math.cos(a) < 0, giro: Math.cos(a) * 0.12 }); if (Math.random() < 0.4) this.ps.emitir(1, x, y + 24, { f: 'estrella', c: ['#ffd84a', '#fff', '#ff9ad5'], vel: 30, tam: 5, vida: 1.2, g: 50 }); }
    if (this.v % 2) this.gente(c, 'unicornio', W * 0.62, piso + 26 - (f > 0 ? Math.abs(Math.sin(this.t * 5)) * 18 : 0), h * 0.95);
    if (f > 0) { for (let i = 0; i < 16; i++) { const q = limita(f * 0.5 - azarFijo(i + 3) * 0.5); const x = W * ((i + 0.5) / 16) + Math.sin(this.t * 3 + i) * 16; const y = piso - q * H * 0.8; const al = Math.abs(Math.sin(this.t * 12 + i)); if (q > 0) { c.fillStyle = FIESTA[i % 6]; [-1, 1].forEach((s) => { c.beginPath(); c.ellipse(x + s * 6 * al, y, 7 * al + 1, 9, s * 0.4, 0, 6.3); c.fill(); }); this.caja(c, x - 1.2, y - 6, 2.4, 13, 1, '#2b2350'); } } this.en(0.8, 'a', () => { fx.campanitas(); this.fiesta(70); }); this.en(2, 'b', () => { fx.fanfarria(); this.fiesta(70); }); }
  }
}

// ───────────── Espacio: explorador ─────────────
/** El vehículo recorre un planeta y despierta a sus habitantes. */
export class Explorador extends Mundo {
  private d = 0; private giro = 0; private nuevo = -1;
  private rover = tenido('rover', [0, 120, 210, 290][this.v % 4]);
  protected alAcertar() { this.nuevo = 0; fx.pop(); fx.energia(); tacto.medio(); }
  protected alTerminar() { fx.campanitas(); }
  protected pinta(c: Cx, dt: number) {
    const { W, piso } = this; const f = this.fin; const vel = f > 0.6 ? 0 : 60 + this.golpe * 130; this.d += vel * dt; this.giro += (vel * dt) / 20;
    const p = [['#2a1238', '#8a3a4a', '#e88a5a', '#c9603f', '#8a3a2f'], ['#0a1a3a', '#1f5a7a', '#5fd0b8', '#3f9f94', '#1f5a5c'], ['#1a1048', '#5a3a9c', '#d99af0', '#a07ad0', '#5f4490'], ['#0f1430', '#3a3f6a', '#c9c4a0', '#b5ab80', '#75704f']][this.v % 4]; this.cielo(c, p[0], p[1], p[2]); this.astros(c, 60, this.d * 0.05);
    this.circulo(c, W * 0.78, piso * 0.28, 38, p[3]); c.strokeStyle = '#ffe0a0'; c.lineWidth = 6; c.beginPath(); c.ellipse(W * 0.78, piso * 0.28, 62, 13, -0.3, 0.3, Math.PI - 0.3); c.stroke(); this.circulo(c, W * 0.2, piso * 0.18, 13, '#fff3d0');
    this.colinas(c, p[3], piso, 84, 120, this.d * 0.2, this.v % 2 === 0); this.suelo(c, p[3], p[4]);
    for (let i = 0; i < 6; i++) { const x = W + 60 - ((this.d + i * 131) % (W + 120)); c.fillStyle = 'rgba(30,10,50,.25)'; c.beginPath(); c.ellipse(x, piso + 14 + azarFijo(i) * 28, 26, 6, 0, 0, 6.3); c.fill(); if (i % 2) { c.fillStyle = FIESTA[(i + this.v) % 6]; c.beginPath(); c.moveTo(x - 14, piso + 4); c.lineTo(x - 6, piso - 34); c.lineTo(x + 2, piso + 4); c.moveTo(x - 2, piso + 4); c.lineTo(x + 8, piso - 22); c.lineTo(x + 16, piso + 4); c.fill(); } }
    const alien = (x: number, y: number, h: number, i: number) => { const col = FIESTA[(i + this.v) % 6]; const b = Math.sin(this.t * 6 + i) * 2; c.save(); c.translate(x, y); c.scale(h / 60, h / 60); this.sombra(c, 0, 1, 17); c.fillStyle = col; c.beginPath(); c.moveTo(-20, 0); c.quadraticCurveTo(-24, -44 + b, 0, -46 + b); c.quadraticCurveTo(24, -44 + b, 20, 0); c.fill(); c.strokeStyle = col; c.lineWidth = 4; c.beginPath(); c.moveTo(-7, -42 + b); c.lineTo(-11, -56 + b); c.moveTo(7, -42 + b); c.lineTo(11, -56 + b); c.moveTo(-20, -18); c.lineTo(-29, -28 + b * 2); c.moveTo(20, -18); c.lineTo(29, -28 - b * 2); c.stroke(); this.circulo(c, -11, -57 + b, 4, '#fff3a0'); this.circulo(c, 11, -57 + b, 4, '#fff3a0'); const n = 1 + ((i + this.v) % 3); for (let q = 0; q < n; q++) { const ex = (q - (n - 1) / 2) * 13; this.circulo(c, ex, -29 + b, n === 1 ? 11 : 7, '#fff'); this.circulo(c, ex + 1, -28 + b, n === 1 ? 5.5 : 3.6, '#2b2350'); } c.strokeStyle = '#2b2350'; c.lineWidth = 2.4; c.beginPath(); c.arc(0, -17 + b, 6, 0.2, 2.9); c.stroke(); c.restore(); };
    const h = Math.min(104, piso * 0.46); const rx = W * 0.4;
    if (this.nuevo >= 0) this.nuevo = Math.min(1, this.nuevo + dt * 1.4);
    for (let i = 0; i < this.hechos; i++) { const k = i === this.hechos - 1 ? suave(this.nuevo) : 1; const x = f > 0 ? W * ((i + 0.5) / this.hechos) : rx - h * 0.95 - i * 31; const s = Math.abs(Math.sin(this.t * (f > 0 ? 6 : 7) + i)) * (f > 0 ? 24 : 6); alien(Math.max(18 + (i % 2) * 10, x), piso + 34 - s + (1 - k) * 60 - (i % 2) * 10, 46 + (i % 3) * 8, i); }
    this.sombra(c, rx, piso + 20, h * 0.75); this.modelo(c, this.rover, rx, piso + 22 + Math.sin(this.t * 13) * (vel > 0 ? 1.4 : 0), h, { giro: this.giro, activo: this.golpe });
    if (f > 0.8) this.cohetes(c); this.en(0.9, 'a', () => { fx.fanfarria(); this.fiesta(80); });
  }
}
