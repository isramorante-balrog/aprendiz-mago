import { fx } from '../audio/efectos';
import type { Categoria } from '../data/coleccion';
import { azarFijo, EscenaTema, limita, suave } from './base';
import { MODELOS } from './modelos';

const SONIDOS: Record<string, () => void> = {
  mecha: fx.superlaser, paladin: fx.forja, oruga: fx.excavar, minero: fx.motor, torre: fx.pieza, tractocamion: fx.claxon, super: fx.turbo, muscle: fx.turbo, formula: fx.turbo, todoterreno: fx.motor,
  estego: fx.pisada, raptor: fx.rugido, estacion: fx.energia, rover: fx.pitido,
};
const RUEDA = new Set(['oruga', 'minero', 'tractocamion', 'super', 'muscle', 'formula', 'todoterreno', 'rover']);
const DINO = new Set(['estego', 'raptor']);

/** Exhibidor del Garaje: el modelo se arrastra, se toca y reacciona. */
export class Exhibidor extends EscenaTema {
  private x = 0;
  private meta = 0;
  private activo = 0;
  private giro = 0;
  private salto = 0;
  private entra = 0;
  private mira = 1;
  completo = false;
  /** Pixeles que tapa la barra superior. */
  techo = 0;
  constructor(private cat: Categoria, private nombre: string, private piezas: Set<string> | null) {
    super(1);
    this.cargar(nombre);
  }
  protected alAcertar() { this.tocar(); }
  protected alTerminar() { this.fiesta(80); }
  tocar() {
    if (this.piezas && this.nombre === 'mecha' && !this.completo) fx.pieza();
    else SONIDOS[this.nombre]?.();
    this.activo = 1;
    if (!RUEDA.has(this.nombre)) this.salto = 1;
    this.ps.emitir(16, this.W / 2 + this.x, this.piso - 20, { f: 'estrella', vel: 200, tam: 6, g: 240 });
  }
  /** `k` va de -1 a 1 sobre el ancho visible. */
  arrastrar(k: number) { this.meta = limita(k, -1, 1) * this.W * 0.33; }
  festejar() { this.completo = true; this.fiesta(80); }
  protected pinta(c: CanvasRenderingContext2D, dt: number) {
    const { W, piso } = this;
    this.entra = Math.min(1, this.entra + dt * 1.8);
    this.activo = Math.max(0, this.activo - dt * 0.42);
    this.salto = Math.max(0, this.salto - dt * 1.5);
    const dx = (this.meta - this.x) * Math.min(1, dt * 7);
    this.x += dx;
    if (Math.abs(dx) > 0.35) this.mira = dx > 0 ? 1 : -1;
    this.giro += dx * 0.06 + this.activo * dt * 9;
    const tonos: Record<Categoria, string[]> = { mecha: ['#1a2350', '#3a4f9c'], vehiculos: ['#3b4a78', '#7f93c4'], caballeros: ['#5a2d52', '#b5627a'], exploradores: ['#1d4a52', '#4fa08c'] };
    this.cielo(c, ...tonos[this.cat]);
    // Pared del garaje con paneles y luces
    c.strokeStyle = 'rgba(255,255,255,.08)';
    c.lineWidth = 3;
    for (let x = W / 2 - 480; x < W + 90; x += 90) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, piso); c.stroke(); }
    for (const k of [0.22, 0.5, 0.78]) {
      const g = c.createLinearGradient(0, 0, 0, piso);
      g.addColorStop(0, 'rgba(255,245,200,.34)');
      g.addColorStop(1, 'rgba(255,245,200,0)');
      c.fillStyle = g;
      c.beginPath();
      c.moveTo(W * k - 14, 8);
      c.lineTo(W * k + 14, 8);
      c.lineTo(W * k + 90, piso + 14);
      c.lineTo(W * k - 90, piso + 14);
      c.fill();
      this.caja(c, W * k - 18, 0, 36, 10, 4, '#ffe9a8');
    }
    this.suelo(c, '#5c5f86', '#33365a');
    for (let i = 0; i < 12; i++) this.circulo(c, azarFijo(i) * W, 30 + azarFijo(i + 40) * piso * 0.8 + Math.sin(this.t + i) * 6, 1.4, 'rgba(255,245,200,.5)');
    // Plataforma
    const cx = W / 2 + this.x;
    c.fillStyle = 'rgba(20,15,50,.35)';
    c.beginPath();
    c.ellipse(W / 2, piso + 24, Math.min(W * 0.44, 230), 22, 0, 0, 6.3);
    c.fill();
    c.strokeStyle = '#ffd84a';
    c.lineWidth = 3;
    c.setLineDash([12, 9]);
    c.lineDashOffset = -this.t * 14;
    c.stroke();
    c.setLineDash([]);
    const m = MODELOS[this.nombre];
    const alto = Math.min(piso - this.techo / this.escala + 10, (W * 0.8 * m.h) / m.w, m.w > m.h ? 175 : 999);
    const sube = Math.sin(this.salto * Math.PI) * (this.nombre === 'mecha' ? 26 : 34);
    this.sombra(c, cx, piso + 20, alto * (m.w / m.h) * 0.42 * (1 - sube / 110), 0.3);
    if (this.nombre === 'mecha' && this.activo > 0.3 && this.piezas?.has('brazos')) this.rayos(c, cx, piso - alto * 0.55);
    const anda = DINO.has(this.nombre) ? Math.min(1, Math.abs(dx) * 0.8) : 0;
    this.modelo(c, this.nombre, cx, piso + 18 - sube - (this.nombre === 'estacion' ? 26 + Math.sin(this.t * 1.3) * 8 : 0), alto * (0.6 + 0.4 * suave(this.entra)), { piezas: this.piezas ?? undefined, silueta: !!this.piezas, activo: Math.max(this.activo, anda), giro: this.giro },
      { voltear: this.mira < 0 && !this.piezas, sy: 1 + Math.sin(this.t * 2.2) * 0.008 - (this.salto > 0.9 ? 0.06 : 0), giro: this.activo * Math.sin(this.t * 26) * 0.012 });
    if (this.activo > 0.2 && RUEDA.has(this.nombre) && Math.random() < 0.5) this.ps.emitir(1, cx - this.mira * alto * 0.7, piso + 10, { f: 'humo', c: '#e6e9f5', vel: 50, tam: 5, vida: 0.7 });
  }
  private rayos(c: CanvasRenderingContext2D, x: number, y: number) {
    c.save();
    c.globalCompositeOperation = 'lighter';
    for (const s of [-1, 1]) {
      c.strokeStyle = `rgba(110,235,255,${0.5 + 0.3 * Math.sin(this.t * 50)})`;
      c.lineWidth = 9 + Math.sin(this.t * 60) * 3;
      c.beginPath();
      c.moveTo(x + s * 60, y);
      c.lineTo(x + s * this.W, y - 70);
      c.stroke();
      c.strokeStyle = '#fff';
      c.lineWidth = 3;
      c.stroke();
    }
    c.restore();
  }
}
