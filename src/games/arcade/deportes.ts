import { fx } from '../../audio/efectos';
import { tacto } from '../../core/haptica';
import type { Carga } from '../../core/retos';
import { limita, revuelve, suave } from '../../scenes/base';
import { hojaDe, pintaCuadro } from '../../ui/figuras';
import { pintaVivo } from '../../ui/vivos';
import { Juego, dist, type Gesto } from './base';

type Cx = CanvasRenderingContext2D;
/** Resortera compartida: se jala hacia atrás y se suelta. */
abstract class Tiro extends Juego {
  protected jala: { x0: number; y0: number; x: number; y: number } | null = null;
  protected bola = { x: 0, y: 0, k: -1, giro: 0 };
  protected abstract get base(): [number, number];
  protected abstract dispara(dx: number, dy: number): void;
  protected get tope() { return Math.min(95, this.H * 0.26); }
  abajo(x: number, y: number) { if (this.bola.k < 0 && !this.acabado && dist(x, y, ...this.base) < 85) { this.jala = { x0: x, y0: y, x, y }; fx.toma(); } }
  mueve(x: number, y: number) { if (this.jala) { this.jala.x = x; this.jala.y = y; } }
  arriba() {
    const j = this.jala;
    this.jala = null;
    if (!j) return;
    const d = this.tiron(j);
    if (d.f < 0.12) return;
    tacto.medio();
    this.dispara(d.dx, d.dy);
  }
  /** Dirección de salida (contraria al jalón) y fuerza de 0 a 1. */
  protected tiron(j = this.jala!) {
    const dx = j.x0 - j.x;
    const dy = j.y0 - j.y;
    const l = Math.hypot(dx, dy) || 1;
    const f = Math.min(1, l / this.tope);
    return { dx: (dx / l) * f, dy: (dy / l) * f, f };
  }
  protected medidor(c: Cx, x: number, y: number, f: number, ok: boolean) {
    this.placa(c, x - 10, y - 85, 20, 90, 10, '#fffdf5', 3);
    const h = 80 * f;
    this.caja(c, x - 6, y - h, 12, h, 6, ok ? '#58e08a' : f > 0.8 ? '#ff5a4a' : '#ffc72e');
  }
}

interface Blanco { q: Carga; x: number; y: number; r: number }
/** Tira a gol: apunta a la letra y mide tu fuerza. */
export class Goles extends Tiro {
  private bl: Blanco[] = [];
  private portero = { x: 0, meta: 0, salta: 0 };
  private va: { x: number; y: number; b: Blanco | null; f: number } | null = null;
  private red = 0;
  private gol = 0;
  private mov = 0;
  protected remate = 1.7;
  protected get base(): [number, number] { return [this.W / 2, this.H - (this.H > this.W ? 150 : 46)]; }
  private get arco() { const w = Math.min(this.W * 0.86, 400); const pie = this.H * 0.69; const h = Math.min(pie - this.techo - 2, w * 0.5); const y = pie - h; return { x: this.W / 2 - w / 2, y, w, h }; }
  /** En horizontal hay poco espacio abajo: el jalón completo es más corto. */
  protected get tope() { return this.H > this.W ? 95 : 62; }
  private repartir() {
    const a = this.arco;
    const n = 3;
    const qs: Carga[] = [this.saca(true)];
    for (let i = 0; qs.length < n && i < 40; i++) { const q = this.saca(false); if (!qs.some((z) => z.t === q.t && z.arte === q.arte)) qs.push(q); }
    qs.splice(0, qs.length, ...revuelve(qs));
    this.bl = qs.map((q, i) => ({ q, x: a.x + a.w * ((i + 0.5) / qs.length), y: a.y + a.h * (i % 2 ? 0.34 : 0.46), r: Math.min(a.h * 0.3, a.w * 0.13) }));
  }
  /** La fuerza justa llega al arco; muy poca se queda y demasiada pasa por arriba. */
  private apunta(dx: number, dy: number, f: number) {
    const [bx, by] = this.base;
    const a = this.arco;
    const alt = by - (a.y + a.h * 0.42);
    const lejos = alt * limita(f / 0.62, 0, 1.55);
    const ang = Math.atan2(dy, dx);
    const u = lejos / Math.max(0.35, -Math.sin(ang));
    return { x: bx + Math.cos(ang) * u, y: by + Math.sin(ang) * u };
  }
  private tocaBlanco(p: { x: number; y: number }) { return this.bl.map((b) => ({ b, d: dist(b.x, b.y, p.x, p.y) })).filter((z) => z.d < z.b.r * 1.55).sort((p2, q) => p2.d - q.d)[0]?.b ?? null; }
  gesto(): Gesto | null {
    const b = this.bl.find((z) => this.esBuena(z.q));
    if (!b || this.bola.k >= 0 || this.jala) return null;
    const [bx, by] = this.base;
    const a = Math.atan2(b.y - by, b.x - bx);
    const arc = this.arco;
    const alt = by - (arc.y + arc.h * 0.42);
    const f = (0.62 * (by - b.y)) / alt;
    const l = f * this.tope;
    return { tipo: 'arrastre', pts: [[bx, by], [bx - (Math.cos(a) * l) / 2, by - (Math.sin(a) * l) / 2], [bx - Math.cos(a) * l, by - Math.sin(a) * l]] };
  }
  protected dispara(dx: number, dy: number) {
    if (dy > -0.05) return;
    const f = Math.hypot(dx, dy);
    const p = this.apunta(dx / f, dy / f, f);
    const b = this.tocaBlanco(p);
    this.va = { ...(b ? { x: b.x, y: b.y } : p), b, f };
    this.bola.k = 0;
    // El portero siempre se lanza a una equivocada
    const falso = this.bl.filter((z) => z !== b && !this.esBuena(z.q))[0];
    this.portero.meta = b && !this.esBuena(b.q) ? b.x : falso?.x ?? this.arco.x;
    this.portero.salta = 1;
    fx.pisada(); fx.fiu();
  }
  protected escena(c: Cx, dt: number) {
    const a = this.arco;
    const [bx, by] = this.base;
    if (!this.bl.length || Math.abs(this.bl[0].r - Math.min(a.h * 0.3, a.w * 0.13)) > 1) { this.repartir(); this.portero.x = this.W / 2; this.portero.meta = this.W / 2; }
    this.gol = Math.max(0, this.gol - dt * 0.7);
    this.fondo(c, 'cancha', 0, 1 + this.gol * 0.02);
    // Con la práctica, los blancos se mueven
    if (this.bola.k < 0) this.mov += dt * limita(this.nivel * 2 - 0.35);
    this.bl.forEach((b, i) => { b.x = a.x + a.w * ((i + 0.5) / this.bl.length) + Math.sin(this.mov * 1.5) * a.w * 0.075; b.y = a.y + a.h * (i % 2 ? 0.34 : 0.46) + Math.sin(this.mov * 1.9 + i * 2) * a.h * 0.09; });
    const pasto = a.y + a.h;
    c.beginPath(); c.moveTo(a.x - 6, pasto); c.lineTo(a.x + a.w + 6, pasto); c.lineTo(a.x + a.w * 1.22, by + 30); c.lineTo(a.x - a.w * 0.22, by + 30); c.closePath(); c.fillStyle = 'rgba(70,190,90,.35)'; c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 4; c.stroke();
    c.beginPath(); c.ellipse(bx, by + 16, 11, 5, 0, 0, 6.3); c.fillStyle = '#fff'; c.fill();
    // Red
    this.red = Math.max(0, this.red - dt * 1.6);
    c.fillStyle = 'rgba(20,30,80,.5)'; c.fillRect(a.x, a.y, a.w, a.h);
    c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 1.4;
    const inf = (x: number, y: number) => { const p = this.va ?? { x: 0, y: 0 }; const k = this.red * 13 * Math.exp(-(((x - p.x) ** 2 + (y - p.y) ** 2) / 2600)); return y - k; };
    for (let i = 1; i < 18; i++) { const x = a.x + (a.w * i) / 18; c.beginPath(); for (let q = 0; q <= 8; q++) c.lineTo(x, inf(x, a.y + (a.h * q) / 8)); c.stroke(); }
    for (let i = 1; i < 8; i++) { const y = a.y + (a.h * i) / 8; c.beginPath(); for (let q = 0; q <= 18; q++) { const x = a.x + (a.w * q) / 18; c.lineTo(x, inf(x, y)); } c.stroke(); }
    c.beginPath(); c.moveTo(a.x, pasto + 3); c.lineTo(a.x, a.y); c.lineTo(a.x + a.w, a.y); c.lineTo(a.x + a.w, pasto + 3); this.tinta(c, 15); c.strokeStyle = '#fff'; c.lineWidth = 9; c.stroke();
    this.bl.forEach((b) => { if (this.ayuda && this.esBuena(b.q)) this.halo(c, b.x, b.y, b.r); this.ficha(c, b.q, b.x, b.y, b.r, '#e6455a', 0.76); });
    // Portero: un dinosaurio muy entusiasta
    const p = this.portero;
    p.salta = Math.max(0, p.salta - dt * 1.1);
    if (this.bola.k < 0) p.meta = this.W / 2 + Math.sin(this.t * 1.1) * a.w * 0.12;
    p.x += (p.meta - p.x) * Math.min(1, dt * (this.bola.k >= 0 ? 7 : 3));
    this.sombra(c, p.x, pasto + 9, a.h * 0.24, 0.35);
    const vuela = p.salta > 0.02;
    const yd = pasto + 9 - Math.sin(p.salta * Math.PI) * a.h * 0.22; const od = { giro: (p.meta - p.x) * 0.006, voltear: p.meta < p.x };
    if (!pintaVivo(c, 'dinosaurio', vuela ? 'brinca' : 'anda', p.x, yd, a.h * 0.62, { ...od, fija: vuela ? 0.2 + (1 - p.salta) * 0.6 : undefined })) pintaCuadro(c, hojaDe('dinosaurio'), vuela ? 3 : 1, vuela ? 2 + (1 - p.salta) * 6 : (this.t / 0.62) * 10, p.x, yd, a.h * 0.62, od);
    // Balón y puntería
    const o = this.bola;
    let x = bx; let y = by; let R = 23;
    if (this.jala) {
      const d = this.tiron();
      if (d.f > 0.1 && d.dy < 0) {
        const m = this.apunta(d.dx / d.f, d.dy / d.f, d.f);
        const ok = !!this.tocaBlanco(m);
        for (let i = 1; i <= 9; i++) this.circulo(c, bx + (m.x - bx) * (i / 9), by + (m.y - by) * (i / 9), 5.5 - i * 0.3, ok ? '#c9ffd8' : '#fff');
        c.strokeStyle = ok ? '#58e08a' : '#fff'; c.lineWidth = 4; c.beginPath(); c.arc(m.x, m.y, 15, 0, 6.3); c.stroke();
        this.medidor(c, bx + 74, by + 30, d.f, ok);
      }
      x -= d.dx * 26; y -= d.dy * 26;
    }
    if (o.k >= 0 && this.va) {
      o.k += dt * 1.9; o.giro += dt * 14;
      const q = suave(o.k); x = bx + (this.va.x - bx) * q; y = by + (this.va.y - by) * q - Math.sin(q * Math.PI) * 26; R = 23 - q * 9;
      if (o.k >= 1 && this.va) {
        const { b } = this.va;
        // Se decide antes de anotar: al anotar cambia la palabra que toca
        const acierta = !!b && this.esBuena(b.q);
        if (b && acierta) { this.red = 1; this.gol = 1; this.sacude = 0.5; fx.oro(); this.acerto(b.q, b.x, b.y); } else if (b) { fx.boing(); this.erro(b.q); } else fx.suave();
        o.k = -1;
        if (acierta && !this.acabado) this.repartir();
        if (!acierta || !this.acabado) this.va = acierta ? { ...this.va } : null;
      }
    }
    if (this.acabado && this.va) { x = this.va.x; y = pasto - 9; R = 14; }
    this.sombra(c, x, Math.max(y + R, o.k >= 0 ? pasto : y + R), R * 0.9);
    c.save(); c.translate(x, y); c.rotate(o.giro); this.circulo(c, 0, 0, R, '#fff'); this.tinta(c, 3); c.fillStyle = '#2b2350'; for (let i = 0; i < 6; i++) { const g = i * 1.257; const q = i === 5 ? 0 : R * 0.78; c.beginPath(); for (let z = 0; z < 5; z++) c.lineTo(Math.cos(g) * q + Math.cos(z * 1.257 + g) * R * 0.28, Math.sin(g) * q + Math.sin(z * 1.257 + g) * R * 0.28); c.fill(); } c.restore();
    this.sombra(c, bx - (this.H > this.W ? 84 : 96), by + 34, 28, 0.35); this.avatar(c, bx - (this.H > this.W ? 84 : 96), by + 34, Math.min(112, this.H * 0.33), { giro: o.k >= 0 && o.k < 0.3 ? 0.22 : 0, pose: this.gol > 0.1 ? 'brinca' : o.k >= 0 && o.k < 0.4 ? 'corre' : 'quieto' });
    if (this.gol > 0.25) { c.save(); c.translate(this.W / 2, a.y + a.h * 0.5); c.scale(1 + this.gol * 0.3, 1 + this.gol * 0.3); c.globalAlpha = limita(this.gol * 2); c.font = '700 58px Fredoka, sans-serif'; c.textAlign = 'center'; c.lineWidth = 12; c.lineJoin = 'round'; c.strokeStyle = '#2b2350'; c.strokeText('¡GOOOL!', 0, 0); c.fillStyle = '#ffd84a'; c.fillText('¡GOOOL!', 0, 0); c.restore(); }
  }
}

interface Aro { q: Carga; x: number; y: number; ox: number; oy: number; red: number }
/** Encesta: la parábola depende de la dirección y de la fuerza del jalón. */
export class Canastas extends Tiro {
  private aros: Aro[] = [];
  private v = { x: 0, y: 0 };
  private vivo = 0;
  private forma = '';
  private fiestaK = 0;
  private mov = 0;
  protected remate = 1.6;
  private static G = 620;
  protected get base(): [number, number] { return this.H > this.W ? [this.W * 0.5, this.H - 158] : [this.W * 0.17, this.piso - 48]; }
  private get R() { return 19; }
  private repartir() {
    const v = this.H > this.W;
    const qs: Carga[] = [this.saca(true)];
    for (let i = 0; qs.length < 3 && i < 40; i++) { const q = this.saca(false); if (!qs.some((z) => z.t === q.t && z.arte === q.arte)) qs.push(q); }
    qs.splice(0, qs.length, ...revuelve(qs));
    const t = this.techo;
    const P: [number, number][] = v ? [[0.2, t + 112], [0.5, t + 70 + 130], [0.8, t + 112]] : [[0.46, t + 92], [0.68, t + 76], [0.89, t + 92]];
    this.aros = qs.map((q, i) => ({ q, x: P[i][0] * this.W, y: P[i][1], ox: P[i][0] * this.W, oy: P[i][1], red: 0 }));
    this.forma = `${v}`;
  }
  /** La fuerza máxima alcanza siempre el aro más lejano con un poco de sobra. */
  private vel(dx: number, dy: number) { const k = 1.13 * Math.max(...this.aros.map((a) => { const s = this.solucion(a); return Math.hypot(s.x, s.y); })); return { x: dx * k, y: dy * k }; }
  /** Tiro que entra bajando al aro. */
  private solucion(a: Aro) {
    const [bx, by] = this.base;
    const h = by - a.y + 58;
    const vy = -Math.sqrt(2 * Canastas.G * h);
    const t = -vy / Canastas.G + Math.sqrt((2 * 58) / Canastas.G);
    return { x: (a.x - bx) / t, y: vy };
  }
  gesto(): Gesto | null {
    const a = this.aros.find((z) => this.esBuena(z.q));
    if (!a || this.bola.k >= 0 || this.jala) return null;
    const s = this.solucion(a);
    const u = this.vel(1, 0).x;
    const [bx, by] = this.base;
    const dx = (s.x / u) * this.tope;
    const dy = (s.y / u) * this.tope;
    return { tipo: 'arrastre', pts: [[bx, by], [bx - dx / 2, by - dy / 2], [bx - dx, by - dy]] };
  }
  protected dispara(dx: number, dy: number) {
    let v = this.vel(dx, dy);
    // Ayuda discreta: un tiro casi bueno entra
    const m = this.aros.map((a) => ({ s: this.solucion(a) })).map(({ s }) => ({ s, d: Math.hypot(s.x - v.x, s.y - v.y) })).sort((p, q) => p.d - q.d)[0];
    if (m && m.d < 95) v = m.s;
    this.v = v; const [bx, by] = this.base; this.bola = { x: bx, y: by, k: 0, giro: 0 }; this.vivo = 0; fx.fiu();
  }
  protected escena(c: Cx, dt: number) {
    if (this.forma !== `${this.H > this.W}`) this.repartir();
    const { W, piso, R } = this;
    this.fiestaK = Math.max(0, this.fiestaK - dt * 0.7);
    this.fondo(c, 'duela', 0, 1 + this.fiestaK * 0.02);
    // Con la práctica, los aros se pasean mientras no hay tiro
    if (this.bola.k < 0 && !this.jala) this.mov += dt * limita(this.nivel * 2 - 0.35);
    this.aros.forEach((a, i) => { a.x = a.ox + Math.sin(this.mov * 1.3) * W * 0.045; a.y = a.oy + Math.sin(this.mov * 1.7 + i * 2) * 9; });
    const [bx, by] = this.base;
    const o = this.bola;
    const atras = (a: Aro) => {
      const w = Math.min(84, W * 0.25); const h = 62;
      this.sombra(c, a.x, piso + 4, 22, 0.35); this.placa(c, a.x - 4.5, a.y - 16, 9, piso - a.y + 20, 2, '#5a6796', 3);
      if (this.ayuda && this.esBuena(a.q)) { c.strokeStyle = `rgba(255,224,90,${0.6 + 0.4 * Math.sin(this.t * 6)})`; c.lineWidth = 9; c.strokeRect(a.x - w / 2, a.y - h - 9, w, h); }
      this.placa(c, a.x - w / 2, a.y - h - 9, w, h, 7, '#e6455a', 3.4); this.caja(c, a.x - w / 2 + 5, a.y - h - 4, w - 10, h - 10, 4, '#fffdf5');
      this.carga(c, a.q, a.x, a.y - h / 2 - 10, 27, undefined, undefined, w * 0.82);
      c.beginPath(); c.ellipse(a.x, a.y, 28, 7, 0, Math.PI, 0); this.tinta(c, 9); c.strokeStyle = '#c24a1a'; c.lineWidth = 5; c.stroke();
    };
    const frente = (a: Aro) => {
      a.red = Math.max(0, a.red - dt * 2);
      c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 2; const e = a.red * 9;
      for (let i = 0; i <= 6; i++) { const k = i / 6 - 0.5; c.beginPath(); c.moveTo(a.x + k * 54, a.y + 5); c.lineTo(a.x + k * (30 + e) + (i % 2 ? 4 : -4), a.y + 34 + e * Math.sin(this.t * 30)); c.stroke(); }
      [16, 27].forEach((q) => { c.beginPath(); c.moveTo(a.x - 27 + q * 0.4, a.y + q); c.quadraticCurveTo(a.x, a.y + q + 5, a.x + 27 - q * 0.4, a.y + q); c.stroke(); });
      c.beginPath(); c.ellipse(a.x, a.y, 28, 7, 0, 0, Math.PI); this.tinta(c, 10); c.strokeStyle = '#ff6a2b'; c.lineWidth = 5.5; c.stroke();
    };
    this.aros.forEach(atras);
    this.sombra(c, bx - 36, piso + 14, 30);
    const h = Math.min(100, this.H * 0.3);
    const salto = o.k >= 0 ? Math.max(0, Math.sin(this.vivo * 5)) * 16 * (this.vivo < 0.62 ? 1 : 0) : 0;
    this.avatar(c, bx - 38, piso + 14 - salto - (this.H > W ? 52 : 0), h * 1.12, { giro: this.jala ? -0.08 : 0, pose: this.fiestaK > 0.1 || (o.k >= 0 && this.vivo < 0.6) ? 'brinca' : 'quieto', cuadro: o.k >= 0 && this.vivo < 0.6 ? 0.2 + this.vivo : undefined });
    let x = bx; let y = by + (this.jala || o.k >= 0 ? 0 : Math.sin(this.t * 4) * 3);
    if (this.jala) {
      const d = this.tiron();
      const v = this.vel(d.dx, d.dy);
      if (d.f > 0.12 && d.dy < 0) { for (let i = 1; i <= 15; i++) { const q = i * 0.055; c.globalAlpha = 1 - i / 18; this.circulo(c, bx + v.x * q, by + v.y * q + (Canastas.G * q * q) / 2, 5, '#fff'); } c.globalAlpha = 1; const cerca = this.aros.some((a) => { const s = this.solucion(a); return Math.hypot(s.x - v.x, s.y - v.y) < 95; }); this.medidor(c, bx - 84 < 14 ? 16 : bx - 84, by + 40, d.f, cerca); }
      x -= d.dx * 24; y -= d.dy * 24;
    }
    if (o.k >= 0) {
      this.vivo += dt;
      const ay = o.y;
      this.v.y += Canastas.G * dt; o.x += this.v.x * dt; o.y += this.v.y * dt; o.giro += dt * 9; x = o.x; y = o.y;
      const a = this.v.y > 0 ? this.aros.find((z) => ay <= z.y && o.y >= z.y && Math.abs(o.x - z.x) < 24) : undefined;
      if (a && !this.acabado) {
        a.red = 1; this.v.x *= 0.1; o.x = a.x;
        if (this.esBuena(a.q)) { this.fiestaK = 1; fx.encaja(); this.acerto(a.q, a.x, a.y); this.cambia = 0.75; } else { fx.boing(); this.erro(a.q); }
      }
      if (o.x < R || o.x > W - R) this.v.x *= -0.7;
      if (o.y > piso + 10) { fx.pisada(); if (this.v.y > 160 && this.vivo < 3) { this.v.y *= -0.5; o.y = piso + 10; } else o.k = -1; }
    }
    if (this.cambia > 0 && (this.cambia -= dt) <= 0 && !this.acabado) this.repartir();
    c.save(); c.translate(x, y); c.rotate(o.giro); this.circulo(c, 0, 0, R, '#f0802b'); this.tinta(c, 3.4); c.strokeStyle = '#4a2413'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(-R, 0); c.lineTo(R, 0); c.moveTo(0, -R); c.lineTo(0, R); c.stroke(); c.beginPath(); c.arc(-R * 1.1, 0, R * 0.9, -0.95, 0.95); c.stroke(); c.beginPath(); c.arc(R * 1.1, 0, R * 0.9, 2.2, 4.1); c.stroke(); c.restore();
    this.aros.forEach(frente);
  }
  private cambia = 0;
}
