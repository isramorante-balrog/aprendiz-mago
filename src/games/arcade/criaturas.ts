import { fx } from '../../audio/efectos';
import { tacto } from '../../core/haptica';
import type { Carga } from '../../core/retos';
import { limita, suave } from '../../scenes/base';
import { BICHOS, POSES_BICHO, hojaDe, imagen, pintaCuadro } from '../../ui/figuras';
import { pintaVivo } from '../../ui/vivos';
import { Juego, dist, type Fondo, type Gesto } from './base';

type Cx = CanvasRenderingContext2D;
type Modo = 'llega' | 'pasea' | 'avisa' | 'brinca' | 'cava' | 'sale' | 'presa';
interface Suelta { i: number; q: Carga; x: number; y: number; celda: number; de: [number, number]; m: Modo; k: number; espera: number; mira: number; susto: number }
const LUGARES: Fondo[] = ['bosque', 'playa', 'nieve', 'desierto', 'luna', 'volcan', 'reino'];
const POLVO: Partial<Record<Fondo, string[]>> = { bosque: ['#6fbf52', '#a8e07a'], playa: ['#f2d58a', '#fff0c0'], nieve: ['#fff', '#cfe6fb'], desierto: ['#e8b36a', '#ffdca0'], luna: ['#a79ad0', '#d8d0f5'], volcan: ['#7a4452', '#ff9a4a'], reino: ['#4a7f8a', '#8fd0c0'] };

/**
 * Atrapa criaturas: brincan de un lado a otro, se entierran y salen por otra
 * parte. El orbe vuela a donde estaba la criatura, así que hay que elegir el momento.
 */
export class Criaturas extends Juego {
  private bs: Suelta[] = [];
  private orbe = { x: 0, y: 0, z: 0, e: 'listo' as 'listo' | 'toma' | 'vuela' | 'cierra', k: 0, giro: 0 };
  private de: [number, number] = [0, 0];
  private meta2: [number, number] = [0, 0];
  private tras: Suelta | null = null;
  private presa: Suelta | null = null;
  private forma = '';
  private n = Math.abs(this.aj.semilla);
  private lugar = LUGARES[Math.abs(this.aj.semilla) % LUGARES.length];
  protected remate = 1.7;
  /** Lejos de la orilla: ahí el teléfono entiende el arrastre como gesto para salir de la app. */
  private get base(): [number, number] { return [this.W / 2, this.H - (this.H > this.W ? 150 : 64)]; }
  private get alto() { return this.H > this.W ? Math.min(104, this.W * 0.29) : Math.min(92, this.H * 0.29, this.W * 0.16); }

  /** Lugares donde se puede parar una criatura; siempre sobran varios. */
  private celdas(): [number, number][] {
    const { W, H } = this;
    if (H > W) return [[0.2, 0.44], [0.52, 0.49], [0.81, 0.43], [0.19, 0.64], [0.5, 0.68], [0.81, 0.63], [0.2, 0.83], [0.8, 0.83]].map(([a, b]) => [a * W, b * H]);
    const n = Math.max(6, Math.min(8, Math.floor(W / 96)));
    // En horizontal la fila va en zigzag y deja libre el centro de abajo para el orbe
    return Array.from({ length: n }, (_, i) => { const u = (i + 0.5) / n; const orilla = Math.abs(u - 0.5) > 0.24; return [W * u, H * (orilla ? (i % 2 ? 0.7 : 0.9) : i % 2 ? 0.58 : 0.61)]; });
  }
  private libre(): number {
    const L = this.celdas();
    const ok = L.map((_, i) => i).filter((i) => !this.bs.some((b) => b.celda === i));
    return ok[Math.floor(Math.random() * ok.length)] ?? 0;
  }
  private get cuantas() { return (this.nivel < 0.25 ? 3 : this.nivel < 0.65 ? 4 : 5) - (this.H > this.W || this.W > 560 ? 0 : 1); }
  private poblar() {
    if (this.forma !== `${this.H > this.W}`) { this.forma = `${this.H > this.W}`; this.bs = []; }
    while (this.bs.length < this.cuantas && !this.acabado) {
      const falta = !this.bs.some((b) => b.m !== 'presa' && this.esBuena(b.q));
      let q = this.saca(falta);
      for (let z = 0; z < 8 && !falta && this.bs.some((b) => b.q.t === q.t && b.q.arte === q.arte); z++) q = this.saca(false);
      const celda = this.libre();
      const [x, y] = this.celdas()[celda];
      let i = this.n++ * 5 % BICHOS;
      while (this.bs.some((b) => b.i === i)) i = (i + 1) % BICHOS;
      this.bs.push({ i, q, celda, x, y, de: [x, y], m: 'llega', k: 0, espera: 1 + Math.random() * 1.4, mira: Math.random() < 0.5 ? -1 : 1, susto: 0 });
    }
    // Al cambiar la sílaba que toca, alguna criatura la trae siempre
    if (!this.acabado && !this.presa && !this.bs.some((b) => this.esBuena(b.q))) { const b = this.bs[Math.floor(Math.random() * this.bs.length)]; if (b) { b.q = this.saca(true); b.m = 'llega'; b.k = 0; } }
  }
  private alcanzable(b: Suelta) { return b.m === 'pasea' || b.m === 'avisa'; }
  gesto(): Gesto | null {
    if (this.orbe.e !== 'listo') return null;
    const b = this.bs.find((z) => z.m === 'pasea' && z.espera > 0.45 && this.esBuena(z.q));
    if (!b) return null;
    const [x, y] = this.base;
    const by = b.y - this.alto * 0.5;
    return { tipo: 'arrastre', pts: [[x, y], [x + (b.x - x) * 0.3, y + (by - y) * 0.3], [x + (b.x - x) * 0.55, y + (by - y) * 0.55]] };
  }
  abajo(x: number, y: number) {
    const o = this.orbe;
    if (o.e !== 'listo' || this.acabado) return;
    if (dist(x, y, ...this.base) < 74) { o.e = 'toma'; o.x = x; o.y = y; fx.toma(); return; }
    // También se puede tocar directamente a la criatura
    const h = this.alto;
    const b = this.bs.filter((z) => this.alcanzable(z)).map((z) => ({ z, d: dist(z.x, z.y - h * 0.7, x, y) })).sort((p, q) => p.d - q.d)[0];
    if (b && b.d < h * 0.85) { o.x = this.base[0]; o.y = this.base[1]; this.lanza(b.z); }
  }
  mueve(x: number, y: number) { const o = this.orbe; if (o.e === 'toma') { o.x = x; o.y = y; } }
  arriba(x: number, y: number) {
    const o = this.orbe;
    if (o.e !== 'toma') return;
    const [bx, by] = this.base;
    const dx = x - bx; const dy = y - by;
    if (Math.hypot(dx, dy) < 18) { o.e = 'listo'; return; }
    // Busca a la criatura más cercana a la dirección del dedo
    const ang = Math.atan2(dy, dx);
    const h = this.alto;
    const m = this.bs.filter((b) => b.m !== 'presa' && b.m !== 'cava').map((b) => { const a = Math.atan2(b.y - h * 0.5 - by, b.x - bx); return { b, d: Math.abs(Math.atan2(Math.sin(a - ang), Math.cos(a - ang))) }; }).sort((p, q) => p.d - q.d)[0];
    if (m && m.d < 0.3) this.lanza(m.b);
    else { this.de = [o.x, o.y]; this.meta2 = [bx + Math.cos(ang) * 320, by + Math.sin(ang) * 320]; this.tras = null; o.e = 'vuela'; o.k = 0; fx.fiu(); }
  }
  private lanza(b: Suelta) { const o = this.orbe; this.de = [o.x, o.y]; this.tras = b; this.meta2 = [b.x, b.y - this.alto * 0.5]; o.e = 'vuela'; o.k = 0; fx.fiu(); tacto.leve(); }
  private regresa() { const [x, y] = this.base; Object.assign(this.orbe, { e: 'listo', x, y, k: 0 }); this.tras = null; }
  private polvo(x: number, y: number, n = 10) { this.ps.emitir(n, x, y, { f: 'tierra', c: POLVO[this.lugar], vel: 130, abre: 2.4, tam: 5 }); }

  private mueveCriatura(b: Suelta, dt: number) {
    b.k += dt;
    b.susto = Math.max(0, b.susto - dt);
    const L = this.celdas();
    if (b.m === 'llega') { if (b.k > 0.5) { b.m = 'pasea'; b.k = 0; } return; }
    if (b.m === 'pasea') { b.espera -= dt; if (b.espera <= 0 && this.orbe.e !== 'cierra') { b.m = 'avisa'; b.k = 0; } return; }
    // Primero se agacha: es el aviso de que va a brincar
    if (b.m === 'avisa') {
      if (b.k < 0.32) return;
      const sig = this.libre();
      b.de = [b.x, b.y]; b.celda = sig; b.mira = Math.sign(L[sig][0] - b.x) || 1; b.k = 0;
      b.m = this.nivel > 0.3 && Math.random() < 0.38 ? 'cava' : 'brinca';
      this.polvo(b.x, b.y, 8); if (b.m === 'brinca') fx.gota(); else fx.crujido();
      return;
    }
    const llega = () => { b.m = 'pasea'; b.k = 0; b.espera = (2.7 - this.nivel * 1.25) * (0.7 + Math.random() * 0.6); };
    if (b.m === 'brinca') { const k = suave(b.k / 0.55); b.x = b.de[0] + (L[b.celda][0] - b.de[0]) * k; b.y = b.de[1] + (L[b.celda][1] - b.de[1]) * k; if (b.k >= 0.55) { this.polvo(b.x, b.y, 7); llega(); } }
    if (b.m === 'cava' && b.k > 0.75) { [b.x, b.y] = L[b.celda]; b.m = 'sale'; b.k = 0; this.polvo(b.x, b.y, 14); }
    if (b.m === 'sale' && b.k > 0.35) llega();
  }
  private bicho(c: Cx, i: number, hace: keyof typeof POSES_BICHO, x: number, y: number, alto: number, o: { giro?: number; voltear?: boolean; sx?: number; sy?: number }) {
    if (pintaVivo(c, `bicho${i}`, hace, x, y, alto, o)) return;
    const [fila, dura] = POSES_BICHO[hace]; pintaCuadro(c, hojaDe(`bicho${i}`), fila, (this.t / dura) * 10 + i * 3, x, y, alto, { ...o, aire: 1.5 });
  }
  private criatura(c: Cx, b: Suelta, h: number) {
    let alto = h; let y = b.y; let sy = 1; let sx = 1; let corte = 0;
    if (b.m === 'llega') { const k = limita(b.k / 0.5); corte = 1 - suave(k); }
    if (b.m === 'avisa') { const k = Math.sin(limita(b.k / 0.32) * Math.PI * 0.5); sy = 1 - 0.2 * k; sx = 1 + 0.13 * k; }
    if (b.m === 'brinca') { const k = limita(b.k / 0.55); y -= Math.sin(k * Math.PI) * h * 0.75; sy = 1 + 0.12 * Math.sin(k * Math.PI); sx = 2 - sy; }
    if (b.m === 'cava') corte = limita(b.k / 0.3);
    if (b.m === 'sale') corte = 1 - suave(b.k / 0.35);
    const pasos = b.m === 'pasea' ? Math.sin(this.t * 6 + b.i) * 3 : 0;
    this.sombra(c, b.x, b.y + 2, h * 0.4 * (1 - corte) * (b.m === 'brinca' ? 0.7 : 1), 0.32);
    c.save();
    if (corte > 0) { c.beginPath(); c.rect(b.x - h, b.y - h * 2, h * 2, h * 2 + 3); c.clip(); y += corte * h * 1.15; }
    this.bicho(c, b.i, b.susto > 0 ? 'asusta' : b.m === 'brinca' || b.m === 'llega' ? 'brinca' : 'quieto', b.x + pasos, y, alto, { voltear: b.mira < 0, sx, sy });
    c.restore();
    if (corte > 0.02 && b.m !== 'llega') { c.fillStyle = 'rgba(25,15,45,.65)'; c.beginPath(); c.ellipse(b.x, b.y + 3, h * 0.42 * Math.min(1, corte * 2), h * 0.09, 0, 0, 6.3); c.fill(); }
    if (corte > 0.85) return;
    const r = h * 0.26;
    const w = r * (b.q.t && b.q.t.length > 2 ? 3.4 : 2.5);
    const ly = y - h * 1.03 * sy - r * 0.55;
    c.globalAlpha = 1 - corte;
    if (this.ayuda && this.esBuena(b.q)) this.halo(c, b.x, ly, r * 1.4);
    c.fillStyle = '#ffc72e'; c.beginPath(); c.moveTo(b.x - 7, ly + r - 3); c.lineTo(b.x + 7, ly + r - 3); c.lineTo(b.x, ly + r + 9); c.closePath(); c.fill(); this.tinta(c, 2.4);
    this.letrero(c, b.q, b.x, ly, w, r * 2);
    c.globalAlpha = 1;
  }
  protected escena(c: Cx, dt: number) {
    this.poblar();
    this.fondo(c, this.lugar);
    const h = this.alto;
    const o = this.orbe;
    this.bs.forEach((b) => this.mueveCriatura(b, dt));
    [...this.bs].sort((a, b) => a.y - b.y).forEach((b) => { if (b.m !== 'presa') this.criatura(c, b, h); });
    const [bx, by] = this.base;
    if (o.e === 'listo') { o.x += (bx - o.x) * Math.min(1, dt * 12); o.y += (by + Math.sin(this.t * 3) * 3 - o.y) * Math.min(1, dt * 12); }
    let esc = 1;
    if (o.e === 'vuela') {
      o.k += dt / 0.4;
      const k = limita(o.k);
      const m = this.tras;
      // Al principio el orbe ayuda y persigue; después hay que atinarle
      if (m && this.nivel < 0.3 && m.m !== 'cava') this.meta2 = [m.x, m.y - h * 0.5];
      const [tx, ty] = this.meta2;
      o.x = this.de[0] + (tx - this.de[0]) * k; o.y = this.de[1] + (ty - this.de[1]) * k - Math.sin(k * Math.PI) * 46; o.giro += dt * 18; esc = 1 - k * 0.35;
      this.ps.emitir(1, o.x, o.y, { c: ['#7ff0ff', '#fff'], vel: 30, tam: 4, g: 0, vida: 0.4 });
      if (o.k >= 1) {
        const pega = !!m && m.m !== 'cava' && dist(m.x, m.y - h * 0.5, tx, ty) < h * 0.6;
        if (!pega) { if (m) { fx.suave(); this.polvo(tx, ty + h * 0.4, 10); } this.regresa(); }
        else if (this.esBuena(m.q)) { m.m = 'presa'; this.presa = m; o.e = 'cierra'; o.k = 0; fx.energia(); this.ps.emitir(30, o.x, o.y, { c: ['#fff', '#7ff0ff', '#ffd23f'], vel: 240, tam: 6, g: 0 }); this.acerto(m.q, o.x, o.y); }
        else { fx.boing(); m.susto = 1.4; m.m = 'pasea'; m.k = 0; m.espera = Math.max(m.espera, 1.1); this.erro(m.q); this.regresa(); }
      }
    } else if (o.e === 'cierra') {
      const m = this.presa!;
      o.k += dt * 1.25;
      esc = 0.8;
      o.y += (m.y - 24 - o.y) * Math.min(1, dt * 9);
      o.giro = o.k > 0.4 && o.k < 1.3 ? Math.sin(o.k * 17) * 0.45 : 0;
      if (o.k < 0.36) {
        const k = o.k / 0.36;
        c.fillStyle = 'rgba(160,245,255,.45)'; c.beginPath(); c.moveTo(o.x, o.y); c.lineTo(m.x - h * 0.5 * (1 - k), m.y); c.lineTo(m.x + h * 0.5 * (1 - k), m.y - h * (1 - k)); c.closePath(); c.fill();
        c.globalAlpha = 1 - k; this.bicho(c, m.i, 'asusta', m.x + (o.x - m.x) * k, m.y + (o.y - m.y) * k, h * Math.max(0.05, 1 - k), { giro: k * 2 }); c.globalAlpha = 1;
      }
      if (o.k >= 1.4) { fx.campanitas(); tacto.exito(); this.ps.emitir(22, o.x, o.y, { f: 'estrella', vel: 200, tam: 8 }); this.bs = this.bs.filter((b) => b !== m); this.presa = null; this.regresa(); }
    }
    const R = 38 * esc;
    if (o.e === 'listo') { this.resplandor(c, o.x, o.y, 80, '140,240,255', 0.6); this.sombra(c, bx, by + 42, 32, 0.3); }
    c.save(); c.translate(o.x, o.y); c.rotate(o.giro);
    c.beginPath(); c.ellipse(0, 0, R * 1.32, R * 0.42, -0.5, Math.PI, 0); this.tinta(c, R * 0.24); c.strokeStyle = '#7ff0ff'; c.lineWidth = R * 0.12; c.stroke();
    this.circulo(c, 0, 0, R, '#6a45d8'); this.tinta(c, 3); this.circulo(c, -R * 0.1, -R * 0.12, R * 0.8, '#8a68f0'); this.circulo(c, -R * 0.2, -R * 0.24, R * 0.5, '#b79bff');
    this.estrella(c, 0, 0, R * 0.56, '#ffd84a'); this.tinta(c, 2.2); this.brillo(c, 0, 0, R);
    c.beginPath(); c.ellipse(0, 0, R * 1.32, R * 0.42, -0.5, 0, Math.PI); this.tinta(c, R * 0.24); c.strokeStyle = '#7ff0ff'; c.lineWidth = R * 0.12; c.stroke();
    c.restore();
  }
  /** Las hojas se cargan antes de que hagan falta. */
  protected readonly lista = Array.from({ length: BICHOS }, (_, i) => imagen(hojaDe(`bicho${i}`)));
}
