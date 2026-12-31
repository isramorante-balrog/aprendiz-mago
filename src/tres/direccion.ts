import * as T from 'three';
import { CURVA } from './actor';

type Hilo = { g: Generator<number, void, void>; espera: number };
/** Guion: hilos que esperan segundos, transiciones, cámara lenta y congelados. */
export class Direccion {
  private hilos: Hilo[] = [];
  private trans: { t: number; d: number; f: (k: number) => void; c: keyof typeof CURVA }[] = [];
  ritmo = 1;
  private hielo = 0;
  private lentoHasta = 0; private lento = 1;
  corre(g: Generator<number, void, void>) { this.hilos.push({ g, espera: 0 }); }
  /** Lleva algo de 0 a 1 en `d` segundos. Devuelve `d` para poder esperarlo. */
  pasa(d: number, f: (k: number) => void, c: keyof typeof CURVA = 's'): number { this.trans.push({ t: 0, d, f, c }); return d; }
  luego(s: number, f: () => void) { this.corre((function* () { yield s; f(); })()); }
  /** Detiene la imagen un instante en el impacto. */
  congela(s: number) { this.hielo = Math.max(this.hielo, s); }
  camaraLenta(factor: number, s: number) { this.lento = factor; this.lentoHasta = s; }
  limpia() { this.hilos = []; this.trans = []; this.hielo = 0; this.lentoHasta = 0; }
  /** Avanza el guion y devuelve el tiempo que vivieron los actores. */
  paso(real: number): number {
    if (this.hielo > 0) { this.hielo -= real; return 0; }
    let dt = real * this.ritmo;
    if (this.lentoHasta > 0) { this.lentoHasta -= real; dt *= this.lento; }
    for (const x of [...this.trans]) { x.t += dt; const k = Math.min(1, x.t / x.d); x.f(CURVA[x.c](k)); if (k >= 1) this.trans.splice(this.trans.indexOf(x), 1); }
    for (const h of [...this.hilos]) {
      h.espera -= dt;
      let n = 0;
      while (h.espera <= 0 && n++ < 50) { const r = h.g.next(); if (r.done) { this.hilos.splice(this.hilos.indexOf(h), 1); break; } h.espera += r.value; }
    }
    return dt;
  }
}

export interface Toma { a: [number, number, number]; /** Ancho y alto que deben caber. */ w: number; h: number; giro?: number; alto?: number; lado?: number; fov?: number }
/** Cámara que encuadra por lo que debe verse, sin importar la forma de la pantalla. */
export class Camara {
  readonly c = new T.PerspectiveCamera(34, 1, 0.1, 260);
  private ahora: Required<Toma> = { a: [0, 1.5, 0], w: 8, h: 4, giro: 0, alto: 8, lado: 0, fov: 34 };
  sacude = 0;
  deriva = 1;
  private t = 0;
  private v = 0;
  constructor(private d: Direccion) {}
  corta(t: Toma) { this.v++; this.ahora = { giro: 0, alto: 8, lado: 0, fov: 34, ...t }; }
  ve(t: Toma, dur: number, c: keyof typeof CURVA = 's'): number {
    const de = { ...this.ahora, a: [...this.ahora.a] as [number, number, number] }; const a = { giro: de.giro, alto: de.alto, lado: 0, fov: de.fov, ...t }; const v = ++this.v;
    return this.d.pasa(dur, (k) => {
      if (v !== this.v) return;
      const m = (x: number, y: number) => x + (y - x) * k;
      this.ahora = { a: [m(de.a[0], a.a[0]), m(de.a[1], a.a[1]), m(de.a[2], a.a[2])], w: m(de.w, a.w), h: m(de.h, a.h), giro: m(de.giro, a.giro), alto: m(de.alto, a.alto), lado: m(de.lado, a.lado), fov: m(de.fov, a.fov) };
    }, c);
  }
  paso(dt: number, aspecto: number) {
    this.t += dt; this.sacude = Math.max(0, this.sacude - dt * 2.6);
    const n = this.ahora; const c = this.c;
    c.aspect = aspecto; c.fov = n.fov;
    const th = Math.tan((n.fov * Math.PI) / 360);
    // En vertical, una toma ancha dejaría a todos chiquitos: se recorta el aire de los lados.
    const w = n.w * (aspecto < 0.8 && n.w > 6 ? 0.86 : 1); const d = Math.max(n.h / (2 * th), w / (2 * th * aspecto));
    const g = ((n.giro + Math.sin(this.t * 0.35) * 1.4 * this.deriva) * Math.PI) / 180; const e = ((n.alto + Math.sin(this.t * 0.27) * 0.6 * this.deriva) * Math.PI) / 180;
    c.position.set(n.a[0] + Math.sin(g) * Math.cos(e) * d, Math.max(0.12, n.a[1] + Math.sin(e) * d), n.a[2] + Math.cos(g) * Math.cos(e) * d);
    c.up.set(Math.sin((n.lado * Math.PI) / 180), Math.cos((n.lado * Math.PI) / 180), 0);
    c.lookAt(n.a[0], n.a[1], n.a[2]);
    if (this.sacude > 0) { const s = this.sacude * this.sacude * d * 0.02; c.position.x += Math.sin(this.t * 91) * s; c.position.y += Math.cos(this.t * 77) * s; c.rotation.z += Math.sin(this.t * 63) * this.sacude * 0.012; }
    c.updateProjectionMatrix();
  }
}
