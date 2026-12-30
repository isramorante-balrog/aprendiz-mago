import { dibujarModelo, precargar, type Pose } from './maqueta';
import { MODELOS } from './modelos';
import { Particulas } from './particulas';

export const mezcla = (a: number, b: number, k: number) => a + (b - a) * k;
export const suave = (k: number) => { const x = Math.max(0, Math.min(1, k)); return x * x * (3 - 2 * x); };
export const limita = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
/** Ruido fijo por índice, para que los decorados no cambien entre cuadros. */
export const azarFijo = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

/**
 * Escena temática que reacciona a cada acierto.
 *
 * Trabaja en unidades propias: siempre hay al menos 300 de alto y 340 de ancho
 * visibles, sin importar la forma de la pantalla. El suelo está en `this.piso`.
 */
export abstract class EscenaTema {
  W = 480; H = 300; piso = 240;
  t = 0;
  hechos = 0;
  /** Avance suavizado de 0 a 1. */
  avance = 0;
  /** Impulso que se apaga solo tras cada acierto. */
  golpe = 0;
  /** Segundos desde que empezó el gran final; -1 si aún no. */
  fin = -1;
  sacude = 0;
  ps = new Particulas();
  protected escala = 1;
  private hitos = new Set<string>();

  constructor(readonly total: number) {}
  /** Decorado y personajes. */
  protected abstract pinta(c: CanvasRenderingContext2D, dt: number): void;
  protected abstract alAcertar(): void;
  protected abstract alTerminar(): void;

  acierto() { this.hechos = Math.min(this.total, this.hechos + 1); this.golpe = 1; this.alAcertar(); }
  terminar() { if (this.fin < 0) { this.fin = 0; this.alTerminar(); } }
  /** Ejecuta algo una sola vez al cruzar un segundo del final. */
  protected en(s: number, id: string, f: () => void) { if (this.fin >= s && !this.hitos.has(id)) { this.hitos.add(id); f(); } }

  cuadro(c: CanvasRenderingContext2D, ancho: number, alto: number, dt: number) {
    const s = Math.min(alto / 300, ancho / 340);
    this.escala = s;
    this.W = ancho / s;
    this.H = alto / s;
    this.piso = this.H - Math.max(48, this.H * 0.17);
    this.t += dt;
    if (this.fin >= 0) this.fin += dt;
    this.golpe = Math.max(0, this.golpe - dt * 0.7);
    this.sacude = Math.max(0, this.sacude - dt * 2.4);
    this.avance += (this.hechos / this.total - this.avance) * Math.min(1, dt * 3);
    this.ps.paso(dt);
    c.save();
    c.scale(s, s);
    if (this.sacude > 0) c.translate(Math.sin(this.t * 70) * 5 * this.sacude, Math.cos(this.t * 83) * 4 * this.sacude);
    this.pinta(c, dt);
    this.ps.dibujar(c);
    c.restore();
  }

  // ── Ayudas de dibujo ──
  protected cielo(c: CanvasRenderingContext2D, ...colores: string[]) {
    const g = c.createLinearGradient(0, 0, 0, this.piso);
    colores.forEach((x, i) => g.addColorStop(i / Math.max(1, colores.length - 1), x));
    c.fillStyle = g;
    c.fillRect(-20, -20, this.W + 40, this.H + 40);
  }
  protected suelo(c: CanvasRenderingContext2D, arriba: string, abajo: string, y = this.piso) {
    const g = c.createLinearGradient(0, y, 0, this.H);
    g.addColorStop(0, arriba);
    g.addColorStop(1, abajo);
    c.fillStyle = g;
    c.fillRect(-20, y, this.W + 40, this.H - y + 20);
  }
  /** Colinas onduladas con desplazamiento (parallax). */
  protected colinas(c: CanvasRenderingContext2D, color: string, base: number, alto: number, paso: number, dx = 0, pico = false) {
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(-paso * 2, this.H);
    const o = -(((dx % (paso * 4)) + paso * 4) % (paso * 4));
    for (let i = -1, x = o - paso; x < this.W + paso * 2; i++, x += paso) {
      const h = base - alto * (0.45 + 0.55 * azarFijo(((i % 4) + 4) % 4 + alto));
      if (pico) { c.lineTo(x, base); c.lineTo(x + paso / 2, h); } else c.quadraticCurveTo(x + paso / 2, h * 2 - base, x + paso, base);
    }
    c.lineTo(this.W + paso * 2, this.H);
    c.closePath();
    c.fill();
  }
  protected sombra(c: CanvasRenderingContext2D, x: number, y: number, rx: number, a = 0.2) {
    c.fillStyle = `rgba(25,15,55,${a})`;
    c.beginPath();
    c.ellipse(x, y, Math.max(1, rx), Math.max(1, rx * 0.13), 0, 0, 6.3);
    c.fill();
  }
  /** Modelo centrado en `x` con la base en `y`, de `alto` unidades. */
  protected modelo(c: CanvasRenderingContext2D, nombre: string, x: number, y: number, alto: number, pose: Pose = {}, o: { giro?: number; sx?: number; sy?: number; voltear?: boolean } = {}) {
    const m = MODELOS[nombre];
    const k = alto / m.h;
    c.save();
    c.translate(x, y);
    if (o.giro) c.rotate(o.giro);
    c.scale(k * (o.sx ?? 1) * (o.voltear ? -1 : 1), k * (o.sy ?? 1));
    c.translate(-m.w / 2, -m.h);
    dibujarModelo(c, nombre, this.t, pose);
    c.restore();
  }
  protected cargar(...nombres: string[]) { nombres.forEach((n) => precargar(n, 1.5)); }
  protected circulo(c: CanvasRenderingContext2D, x: number, y: number, r: number, color: string) {
    c.fillStyle = color;
    c.beginPath();
    c.arc(x, y, Math.max(0, r), 0, 6.3);
    c.fill();
  }
  protected caja(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number, color: string) {
    c.fillStyle = color;
    c.beginPath();
    c.roundRect(x, y, Math.max(0, w), Math.max(0, h), r);
    c.fill();
  }
  protected astros(c: CanvasRenderingContext2D, n: number, dx = 0) {
    for (let i = 0; i < n; i++) {
      const x = (((azarFijo(i) * this.W * 1.3 - dx * (0.3 + azarFijo(i + 50))) % (this.W + 20)) + this.W + 20) % (this.W + 20);
      const y = azarFijo(i + 90) * this.piso;
      c.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(this.t * (0.6 + azarFijo(i + 7)) + i));
      this.circulo(c, x, y, 0.7 + azarFijo(i + 30) * 1.5, '#fff');
    }
    c.globalAlpha = 1;
  }
  protected fiesta(n = 60) {
    for (let i = 0; i < 4; i++) this.ps.emitir(n / 4, (this.W * (i + 0.5)) / 4, this.H * 0.3, { f: 'confeti', vel: 260, abre: 2.6, g: 260, vida: 2.6, tam: 5 });
  }
}
