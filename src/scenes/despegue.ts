import { fx } from '../audio/efectos';
import { decir } from '../audio/voz';
import { tacto } from '../core/haptica';
import { pintaArte } from '../games/arcade/base';
import { modeloDe } from '../ui/figuras';
import { pintaVivo } from '../ui/vivos';
import { azarFijo, EscenaTema, limita, mezcla, suave } from './base';
import { Particulas } from './particulas';

type Cx = CanvasRenderingContext2D;
/** Momentos de la película, en segundos. */
const CUENTA = 0.5; const PASO = 0.75; const FUEGO = CUENTA + PASO * 3; const SUBE = FUEGO + 0.7; const LLEGA = SUBE + 3.4;
export const DURA_DESPEGUE = LLEGA + 1.5;

/**
 * Despegue de las misiones de números: cuenta regresiva, motores, humo y un
 * ascenso en el que la cámara acompaña al cohete. El cohete nunca sale de la
 * pantalla: lo que se mueve es el mundo, del pasto a las estrellas.
 */
export class Despegue extends EscenaTema {
  private hecho = new Set<string>(); private cayo = 0;
  ps = new Particulas(320);
  constructor(private avatar: string) { super(1); }
  protected alAcertar() { /* sin uso */ }
  protected alTerminar() { /* sin uso */ }
  private una(s: number, id: string, f: () => void) { if (this.t >= s && !this.hecho.has(id)) { this.hecho.add(id); f(); } }

  private llama(c: Cx, x: number, y: number, r: number, k: number) {
    const l = r * (1.5 + Math.sin(this.t * 41) * 0.22 + Math.sin(this.t * 67) * 0.14) * k;
    for (const [ancho, largo, color] of [[0.62, 1, '#ff5a2e'], [0.46, 0.8, '#ff9d2e'], [0.28, 0.58, '#ffe066'], [0.13, 0.36, '#ffffff']] as const) {
      const a = ancho * r * (0.75 + 0.25 * k); c.fillStyle = color; c.beginPath(); c.moveTo(x - a, y); c.bezierCurveTo(x - a * 1.35, y + l * largo * 0.45, x - a * 0.3, y + l * largo * 0.8, x + Math.sin(this.t * 33) * r * 0.05, y + l * largo); c.bezierCurveTo(x + a * 0.3, y + l * largo * 0.8, x + a * 1.35, y + l * largo * 0.45, x + a, y); c.closePath(); c.fill();
    }
  }
  protected pinta(c: Cx, dt: number) {
    const { W, H, t } = this; const alto = Math.min(H * 0.42, W * 0.62, 190); const cx = W / 2; const suelo = H * 0.84;
    ['tres', 'dos', 'uno'].forEach((n, i) => this.una(CUENTA + PASO * i, n, () => { fx.pitido(); tacto.leve(); void decir(n, i === 0); }));
    this.una(FUEGO, 'fuego', () => { fx.propulsor(); tacto.fuerte(); void decir('¡Despegue!'); });
    this.una(SUBE, 'sube', () => { fx.turbo(); tacto.fuerte(); }); this.una(SUBE + 1.3, 'sigue', () => fx.propulsor());
    this.una(LLEGA, 'llega', () => { fx.fanfarria(); this.ps.emitir(46, cx, H * 0.42, { f: 'estrella', vel: 330, tam: 8, vida: 1.5, g: 40, c: ['#ffd84a', '#ffffff', '#8ff0ff', '#ff8fb0'] }); });
    const arde = limita((t - FUEGO) / 0.45); const s = Math.max(0, t - SUBE); const via = limita(s / (LLEGA - SUBE));
    // El mundo baja cada vez más rápido; el cohete solo se acomoda al centro
    this.cayo = s ** 2.1 * H * 0.42; const viaje = suave(via);
    const tono = (a: string, b: string, k: number) => { const f = (x: string, i: number) => parseInt(x.slice(1 + i * 2, 3 + i * 2), 16); return `rgb(${[0, 1, 2].map((i) => Math.round(mezcla(f(a, i), f(b, i), k))).join(',')})`; };
    const k = suave(via * 1.25); const g = c.createLinearGradient(0, 0, 0, H); [['#3f9ff0', '#0d0a34'], ['#8fd4fb', '#2a1f78'], ['#e8f8ff', '#6a3fb0']].forEach(([a, b], i) => g.addColorStop(i / 2, tono(a, b, k))); c.fillStyle = g; c.fillRect(-20, -20, W + 40, H + 40);
    // Estrellas: aparecen al salir de las nubes y se vuelven rayas con la velocidad
    const vel = s > 0 && t < LLEGA ? Math.min(1, s / 1.6) * (1 - suave((t - LLEGA + 0.8) / 0.8)) : 0;
    for (let i = 0; i < 70; i++) { const hondo = 0.35 + azarFijo(i) * 0.65; const y = (azarFijo(i + 90) * H + this.cayo * 0.32 * hondo + t * 6) % (H + 30) - 15; c.globalAlpha = limita(k * 1.6 - 0.4) * (0.6 + 0.4 * Math.sin(t * 3 + i)); c.fillStyle = i % 5 ? '#fff' : '#ffe9a0'; const r = 0.8 + hondo * 1.5; c.beginPath(); c.roundRect(azarFijo(i + 40) * W - r, y - r - vel * hondo * 34, r * 2, r * 2 + vel * hondo * 34, r); c.fill(); } c.globalAlpha = 1;
    // Luna y planeta que salen a recibirlo
    const luna = suave((via - 0.45) / 0.55); if (luna > 0) { const x = W * 0.82; const y = mezcla(-90, H * 0.2, luna); this.circulo(c, x, y, 46, 'rgba(255,245,200,.16)'); this.circulo(c, x, y, 33, '#fff3c8'); [[-10, -8, 7], [9, 5, 9], [-7, 13, 5]].forEach(([a, b, r]) => this.circulo(c, x + a, y + b, r, '#ead9a0')); const px = W * 0.16; const py = mezcla(-140, H * 0.3, luna); this.circulo(c, px, py, 21, '#ff8fb0'); c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(px - 6, py - 7, 8, 5, -0.5, 0, 6.3); c.fill(); c.strokeStyle = '#ffd84a'; c.lineWidth = 5; c.beginPath(); c.ellipse(px, py + 1, 35, 9, -0.3, -0.35, Math.PI + 0.35); c.stroke(); }
    // Nubes: pasan de largo durante la subida
    for (let i = 0; i < 9; i++) { const y = H * 0.24 - i * H * 0.34 + this.cayo * (0.8 + (i % 3) * 0.12); if (y < -60 || y > H + 60) continue; const x = (i % 2 ? 0.16 : 0.82) * W + (azarFijo(i) - 0.5) * W * 0.3; const r = 19 + azarFijo(i + 5) * 13; c.fillStyle = `rgba(255,255,255,${0.95 - k * 0.45})`; c.beginPath(); c.arc(x, y, r, 0, 6.3); c.arc(x + r * 1.05, y + 5, r * 0.78, 0, 6.3); c.arc(x - r * 1.05, y + 6, r * 0.72, 0, 6.3); c.fill(); }
    // Base de lanzamiento
    const y0 = suelo + this.cayo; const pie = suelo;
    if (y0 < H + 330) {
      c.fillStyle = '#6fbf5a'; c.beginPath(); c.moveTo(-10, y0 - 12); c.quadraticCurveTo(W * 0.25, y0 - 52, W * 0.5, y0 - 16); c.quadraticCurveTo(W * 0.78, y0 - 60, W + 10, y0 - 10); c.lineTo(W + 10, y0 + 500); c.lineTo(-10, y0 + 500); c.fill();
      this.caja(c, -10, y0 + 6, W + 20, H + 500, 0, '#4c9c4a');
      const tx = cx + alto * 0.5; c.strokeStyle = '#c9434f'; c.lineWidth = 5; c.lineCap = 'round'; for (const a of [0, 20]) { c.beginPath(); c.moveTo(tx + a, y0 + 4); c.lineTo(tx + a, y0 - alto * 1.12); c.stroke(); } c.lineWidth = 3; for (let q = 0; q < 6; q++) { const a = y0 - (alto * 1.12 * q) / 6; const b = y0 - (alto * 1.12 * (q + 1)) / 6; c.beginPath(); c.moveTo(tx, a); c.lineTo(tx + 20, b); c.lineTo(tx, b); c.stroke(); }
      const brazo = 1 - suave((t - FUEGO + 0.5) / 0.5); c.lineWidth = 7; c.beginPath(); c.moveTo(tx, y0 - alto * 0.7); c.lineTo(tx - alto * 0.24 * brazo, y0 - alto * 0.7); c.stroke();
      this.caja(c, cx - alto * 0.52, y0 - 4, alto * 1.04, 16, 6, '#8d93ad'); this.caja(c, cx - alto * 0.42, y0 + 12, alto * 0.84, 13, 4, '#666c88');
      // El personaje mira desde un lugar seguro
      const al = Math.min(92, H * 0.24); const ax = Math.max(al * 0.42, cx - alto * 1.02); if (y0 < H + al) pintaVivo(c, modeloDe(this.avatar), t > FUEGO ? 'brinca' : 'quieto', ax, y0 + 24, al, {});
    }
    // Humo que se abre al encender y estela al subir
    if (arde > 0 && y0 < H + 40) for (const u of [-1, 1]) this.ps.emitir(2, cx + u * alto * 0.12, Math.min(y0, H) - 4, { f: 'humo', c: ['#ffffff', '#e9e4f7', '#ffe0b8'], ang: u < 0 ? Math.PI + 0.12 : -0.12, abre: 0.7, vel: 230, tam: 11, vida: 1.5, g: -14 });
    const tiembla = arde * (s > 0 ? 1 - via * 0.75 : 1) * 2.4; const flota = Math.sin(t * 2.2) * 5 * viaje;
    const x = cx + Math.sin(t * 57) * tiembla; const y = mezcla(pie - alto * 0.5, H * 0.45, viaje) + Math.cos(t * 71) * tiembla * 0.6 + flota;
    if (s > 0.25 && Math.random() < 0.8) this.ps.emitir(1, x, y + alto * 0.78, { f: via > 0.6 ? 'chispa' : 'humo', c: via > 0.6 ? ['#ffe066', '#ff9d2e', '#8ff0ff'] : ['#fff', '#ffe9d0'], ang: Math.PI / 2, abre: 0.5, vel: 260, tam: via > 0.6 ? 4 : 9, vida: 0.9, g: 60 });
    if (arde > 0) { const r = c.createRadialGradient(x, y + alto * 0.55, 4, x, y + alto * 0.55, alto * 0.75); r.addColorStop(0, `rgba(255,190,80,${0.6 * arde})`); r.addColorStop(1, 'rgba(255,150,60,0)'); c.fillStyle = r; c.fillRect(x - alto, y - alto * 0.3, alto * 2, alto * 1.7); this.llama(c, x, y + alto * 0.3, alto * 0.42, arde * (t > LLEGA ? mezcla(1, 0.45, limita(t - LLEGA)) : 1)); }
    pintaArte(c, 'cohete', x, y, alto, { giro: Math.sin(t * 1.7) * 0.035 * viaje });
    if (arde > 0 && s === 0) this.sacude = 0.55;
    // Cuenta regresiva
    const n = Math.floor((t - CUENTA) / PASO); if (t >= CUENTA && n < 3) { const q = ((t - CUENTA) % PASO) / PASO; const e = q < 0.25 ? 1.5 - suave(q / 0.25) * 0.5 : 1; c.save(); c.translate(cx - (W > H ? alto * 1.5 : 0), W > H ? H * 0.42 : H * 0.2); c.scale(e, e); c.globalAlpha = q > 0.8 ? (1 - q) * 5 : 1; c.font = `700 ${Math.min(110, H * 0.26)}px Andika, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 16; c.strokeStyle = '#3a2a7a'; c.strokeText(String(3 - n), 0, 0); c.fillStyle = '#ffd84a'; c.fillText(String(3 - n), 0, 0); c.restore(); }
    void dt;
  }
}
