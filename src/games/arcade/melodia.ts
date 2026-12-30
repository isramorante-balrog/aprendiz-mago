import { fx, tono } from '../../audio/efectos';
import { decir } from '../../audio/voz';
import { limita, suave } from '../../scenes/base';
import { Juego, dist, type Gesto } from './base';

type Cx = CanvasRenderingContext2D;
/** Canciones tradicionales y clásicas, de dominio público, que solo usan cinco notas: do, re, mi, fa y sol. */
export const CANCIONES: number[][] = [
  [2, 2, 3, 4, 4, 3, 2, 1, 0, 0, 1, 2, 2, 1, 1], // Himno a la alegría, Beethoven, 1824
  [0, 1, 2, 0, 0, 1, 2, 0, 2, 3, 4, 2, 3, 4], // Martinillo, tradicional francesa
  [2, 1, 0, 1, 2, 2, 2, 1, 1, 1, 2, 4, 4], // Mary tenía un corderito, tradicional, hacia 1830
  [4, 2, 2, 3, 1, 1, 0, 1, 2, 3, 4, 4, 4], // Hänschen klein, tradicional alemana
];
const NOTA = [523.25, 587.33, 659.25, 698.46, 783.99];
const COLOR = [['#ff5f7e', '#c42f55'], ['#ffb02e', '#cf7a10'], ['#53cf7d', '#23934f'], ['#3fb2f2', '#1b76bd'], ['#a878ff', '#6d42c9']];

/**
 * La banda mágica: la canción crece una nota por ronda. Primero el juego pide
 * la tecla nueva por su sílaba, luego toca todo y el niño lo repite de memoria,
 * por color, por lugar y por sonido.
 */
export class Melodia extends Juego {
  private cancion = CANCIONES[Math.abs(this.aj.semilla) % CANCIONES.length];
  private luz = [0, 0, 0, 0, 0];
  private fase: 'muestra' | 'turno' | 'fiesta' = 'muestra';
  private k = -1; private reloj = 1.5; private van = 0; private fallos = 0; private salta = 0; private final = 0;
  private notas: { x: number; y: number; vx: number; col: number; t: number }[] = [];
  /** El cierre lo marca la canción completa. */
  protected remate = -1;
  /** Notas de esta ronda: de 2 a 7. */
  private get largo() { return this.hechos + 2; }
  private get teclas() {
    const { W, H } = this; const v = H > W; const n = 5; const m = v ? 8 : 24; const w = (W - m * 2) / n; const alto = v ? Math.min(H * 0.34, w * 2.7) : H * 0.4;
    return Array.from({ length: n }, (_, i) => ({ x: m + w * i + w / 2, y: H - alto - (v ? 22 : 14) + (4 - i) * (v ? 7 : 5), w: w * 0.92, h: alto - (4 - i) * (v ? 7 : 5) }));
  }
  gesto(): Gesto | null { if (this.fase !== 'turno') return null; const z = this.teclas[this.cancion[this.van]]; return { tipo: 'toque', pts: [[z.x, z.y + z.h * 0.62]] }; }
  private suena(i: number, habla: boolean) {
    tono(NOTA[i]); this.luz[i] = 1; this.salta = 1; const z = this.teclas[i]; this.notas.push({ x: z.x, y: z.y, vx: (Math.random() - 0.5) * 50, col: i, t: 0 });
    if (habla) void decir(/^[aeiou]$/.test(this.reto.buenas[i].t!) ? [{ fon: this.reto.buenas[i].t! }] : this.reto.buenas[i].t!);
  }
  abajo(x: number, y: number) {
    if (this.fase !== 'turno' || this.acabado) return;
    const i = this.teclas.map((z, j) => ({ j, d: Math.abs(z.x - x) < z.w * 0.56 && y > z.y - 24 ? 0 : dist(z.x, z.y, x, y) })).sort((a, b) => a.d - b.d)[0]; if (i.d > 0) return;
    if (i.j !== this.cancion[this.van]) {
      fx.suave(); this.luz[i.j] = 0.5; this.fallos++; this.erro(this.reto.buenas[i.j]); this.van = 0; this.fase = 'muestra'; this.k = -1; this.reloj = 1.9; return;
    }
    this.suena(i.j, true); this.van++; this.reloj = 0;
    if (this.van < this.largo) return;
    this.van = 0; this.fallos = 0; this.fase = 'muestra'; this.k = -1; this.reloj = 1.5; this.acerto(this.reto.buenas[i.j], this.teclas[i.j].x, this.teclas[i.j].y);
  }
  /** Al completar todas las rondas se oye la canción entera con luces. */
  protected alGanar() { this.fase = 'fiesta'; this.k = -1; this.reloj = 0.9; }
  protected escena(c: Cx, dt: number) {
    const { W, H } = this; const v = H > W; const T = this.teclas;
    this.reloj -= dt; this.salta = Math.max(0, this.salta - dt * 2.6);
    if (this.fase !== 'turno' && this.reloj <= 0) {
      const n = this.fase === 'fiesta' ? this.cancion.length : this.largo; this.k++;
      if (this.k < n) { const ult = this.fase === 'muestra' && this.k === n - 1; this.suena(this.cancion[this.k], ult); this.reloj = this.fase === 'fiesta' ? 0.3 : Math.max(0.46, 0.68 - this.hechos * 0.03); if (this.fase === 'fiesta') this.ps.emitir(6, T[this.cancion[this.k]].x, T[0].y, { f: 'estrella', c: [COLOR[this.cancion[this.k]][0], '#fff'], vel: 240, tam: 8 }); } else if (this.fase === 'muestra') { this.fase = 'turno'; this.van = 0; } else { this.final += dt; if (this.final > 0.7 && !this.dado) { this.dado = true; this.avisos.fin(); } }
    }
    // Escenario de concierto
    this.cielo(c, '#2a1a6a', '#5b2f9c', '#c24a9a');
    const piso = T[0].y + 8; const xs = v ? [0.12, 0.88, 0.5] : [0.1, 0.9, 0.5];
    c.save(); c.globalCompositeOperation = 'lighter';
    xs.forEach((u, i) => { const col = COLOR[(i * 2 + this.hechos) % 5][0]; const a = Math.sin(this.t * (0.8 + i * 0.2) + i * 2) * 0.35; const g = c.createLinearGradient(0, -10, 0, piso); g.addColorStop(0, col + 'aa'); g.addColorStop(1, col + '00'); c.fillStyle = g; c.save(); c.translate(W * u, -10); c.rotate(a); c.beginPath(); c.moveTo(-9, 0); c.lineTo(9, 0); c.lineTo(W * 0.2, piso * 1.15); c.lineTo(-W * 0.2, piso * 1.15); c.fill(); c.restore(); });
    c.restore();
    for (let i = 0; i < 26; i++) { const x = ((i * 97.3) % 100) / 100 * W; const y = ((i * 53.7) % 60) / 100 * piso; this.estrella(c, x, y, 1.6 + (Math.sin(this.t * 3 + i) + 1) * 1.1, 'rgba(255,255,255,.7)'); }
    // Tarima y personaje que baila al compás
    const al = v ? Math.min(H * 0.27, W * 0.5) : Math.min(H * 0.42, 150); const cx = W / 2; const base = piso - 6;
    c.fillStyle = '#3b1f74'; c.beginPath(); c.ellipse(cx, base + 4, al * 0.95, al * 0.17, 0, 0, 6.3); c.fill(); this.tinta(c, 3); c.fillStyle = '#8a5ae0'; c.beginPath(); c.ellipse(cx, base - 3, al * 0.9, al * 0.14, 0, 0, 6.3); c.fill(); this.tinta(c, 3);
    for (let i = 0; i < 9; i++) { const a = Math.PI * (0.06 + i * 0.11); const on = (Math.floor(this.t * 4) + i) % 3 === 0; this.circulo(c, cx + Math.cos(a) * al * 0.86, base + 3 + Math.sin(a) * al * 0.13, 3.4, on ? '#fff3b0' : '#ffb02e'); }
    this.avatar(c, cx, base, al, { pose: this.fase === 'fiesta' || this.salta > 0.55 ? 'brinca' : 'quieto', giro: Math.sin(this.t * 4) * 0.03 });
    // Bocinas que laten
    [-1, 1].forEach((s) => { const x = cx + s * (v ? W * 0.36 : al * 1.9); const h = al * 0.62; const w = h * 0.62; const q = 1 + this.salta * 0.12; this.placa(c, x - w / 2, base - h, w, h, 8, '#2b2350'); this.circulo(c, x, base - h * 0.32, w * 0.34 * q, '#8f86c8'); this.tinta(c, 3); this.circulo(c, x, base - h * 0.32, w * 0.15 * q, '#ffd84a'); this.circulo(c, x, base - h * 0.75, w * 0.2 * q, '#8f86c8'); this.tinta(c, 3); });
    // Teclas
    T.forEach((z, i) => {
      this.luz[i] = Math.max(0, this.luz[i] - dt * 2.1); const L = this.luz[i]; const baja = L * 7; const [a, b] = COLOR[i]; const y = z.y + baja; const pista = this.fase === 'turno' && this.fallos >= 2 && this.cancion[this.van] === i;
      if (L > 0) this.resplandor(c, z.x, y + z.h * 0.3, z.w * 1.5, '255,255,220', L * 0.8);
      this.placa(c, z.x - z.w / 2, y + 8, z.w, z.h - baja, 14, b, 4); this.placa(c, z.x - z.w / 2, y, z.w, z.h - 14 - baja, 14, L > 0.15 ? '#fffbe6' : a, 4);
      c.fillStyle = `rgba(255,255,255,${0.3 + L * 0.4})`; c.beginPath(); c.roundRect(z.x - z.w * 0.36, y + 8, z.w * 0.14, z.h * 0.5, 6); c.fill();
      if (pista) { c.strokeStyle = `rgba(255,240,120,${0.6 + 0.4 * Math.sin(this.t * 7)})`; c.lineWidth = 7; c.beginPath(); c.roundRect(z.x - z.w / 2 - 3, y - 3, z.w + 6, z.h - 8, 16); c.stroke(); }
      const r = z.w * 0.4; this.circulo(c, z.x, y + z.h * 0.56, r, '#fffdf5'); this.tinta(c, 2.6); this.carga(c, this.reto.buenas[i], z.x, y + z.h * 0.56, r * 0.86);
    });
    if (this.fase === 'muestra') { c.fillStyle = 'rgba(20,10,60,.22)'; c.fillRect(0, T[4].y - 60, W, H); T.forEach((z, i) => { if (this.luz[i] > 0.3) this.resplandor(c, z.x, z.y + z.h * 0.4, z.w, '255,255,200', 0.5); }); }
    // Las notas suben volando
    this.notas = this.notas.filter((n) => { n.t += dt; const k = limita(n.t / 1.3); const x = n.x + n.vx * n.t + Math.sin(n.t * 5) * 8; const y = n.y - 30 - suave(k) * H * 0.3; c.globalAlpha = 1 - k; c.fillStyle = COLOR[n.col][0]; c.beginPath(); c.ellipse(x, y, 9, 7, -0.4, 0, 6.3); c.fill(); this.tinta(c, 2.4); c.beginPath(); c.moveTo(x + 8, y - 2); c.lineTo(x + 8, y - 28); c.quadraticCurveTo(x + 20, y - 22, x + 17, y - 12); this.tinta(c, 3.4); c.globalAlpha = 1; return k < 1; });
    // Collar de la ronda: cuántas notas van
    const n = this.largo; if (this.fase !== 'fiesta') for (let i = 0; i < n; i++) { const x = (v ? cx : W * 0.24) + (i - (n - 1) / 2) * 24; const y = this.techo + 14; const lleno = this.fase === 'turno' ? i < this.van : i <= this.k; this.circulo(c, x, y, 8.5, lleno ? COLOR[this.cancion[i]][0] : 'rgba(255,255,255,.3)'); this.tinta(c, 2); }
  }
  private dado = false;
}
