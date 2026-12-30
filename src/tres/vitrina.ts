import * as T from 'three';
import { fx } from '../audio/efectos';
import { tacto } from '../core/haptica';
import { CATEGORIAS, PIEZAS, type Categoria, type Pieza } from '../data/coleccion';
import { Actor, type Clip } from './actor';
import { PAPEL, V } from './aventura';
import * as C from './clips';
import { SETS, type Set3 } from './escenarios';
import { galopa } from './finales2';
import { cieloNubes, excavacion, hangar, obra as obraLugar, reino, salon, torre } from './lugares';
import { Figura, molde } from './modelo';
import { Escena3, suelta } from './nucleo';
import { Obra } from './obra';
import { F, objeto } from './utileria';

const LUGARES: Record<Categoria, () => Set3> = { mecha: hangar, robots: SETS[1], kaijus: SETS[3], vehiculos: obraLugar, caballeros: salon, exploradores: excavacion, fantasia: cieloNubes };
/** Algunas piezas lucen más en su propio mundo. */
const PROPIO: Record<string, () => Set3> = { estacion: SETS[6], rover: SETS[6], cohete: SETS[6], alien: SETS[6], castillo: () => reino(), carroza: () => reino(), ballena: SETS[2], coral: SETS[2], caldero: torre, escoba: torre };

/** Lanza del caballero: no viene en su modelo porque descansa a un lado. */
export function lanza() {
  return objeto([
    { g: F.cil(0.045, 0.06, 2.5, 10), c: '#8a5330' }, { g: F.cil(0.075, 0.075, 0.1, 10), c: '#ffc72e', en: [0, 0.5, 0], lustre: 1 },
    { g: F.cono(0.24, 0.42, 12), c: '#e8eef8', en: [0, 1.0, 0], giro: [180, 0, 0], lustre: 1 }, { g: F.cono(0.13, 0.85, 6), c: '#bfeaff', en: [0, 2.45, 0], lustre: 1, brillo: 0.35 },
    ...[0, 72, 144, 216, 288].map((a) => ({ g: F.cono(0.1, 0.32, 4), c: '#ffd84a', en: [Math.sin((a * Math.PI) / 180) * -0.06, 2.5 + Math.cos((a * Math.PI) / 180) * 0.06, 0] as [number, number, number], giro: [0, 0, a] as [number, number, number], brillo: 0.6 })),
  ], { escala: 0.5 });
}

/** Pedestal giratorio donde se presume la colección. */
export class Vitrina extends Escena3 {
  private plato = new T.Group(); private figura: Figura | null = null; private obra: Obra | null = null; private lanza: T.Object3D | null = null;
  private giro = -0.5; private meta = -0.5; private solo = true; private alto = 3; private gesto = 0; private lugar = ''; private n = 0; private ocupado = 0; private id = '';
  constructor() {
    super();
    const base = objeto([{ g: F.cil(1.72, 1.9, 0.26, 40), c: '#4a3f8a', en: [0, -0.3, 0], lustre: 0.6 }, { g: F.cil(1.78, 1.78, 0.08, 40), c: '#ffc72e', en: [0, -0.1, 0], lustre: 1 }, { g: F.cil(1.62, 1.62, 0.05, 40), c: '#7a68c8', en: [0, -0.045, 0], lustre: 0.5 },
      ...Array.from({ length: 12 }, (_, i) => ({ g: F.bola(0.075, 1), c: '#fff3b0', brillo: 1, en: [Math.sin(i * 0.5236) * 1.83, -0.2, Math.cos(i * 0.5236) * 1.83] as [number, number, number] }))], { escala: 0.6 });
    this.plato.add(base); this.s.add(this.plato); this.plato.position.y = 0.32;
  }
  /** Deja libre la parte de abajo o de arriba de la pantalla. */
  aire = { arriba: 0.16, abajo: 0.1 };
  private encuadra(d = 0) { const h = Math.max(2.5, this.alto * 1.1) / (1 - this.aire.arriba - this.aire.abajo); const t = { a: [0, this.alto * 0.5 + 0.25 + (this.aire.arriba - this.aire.abajo) * h * 0.5, 0] as [number, number, number], w: Math.max(4, this.alto * 1.2), h, giro: 0, alto: 9 }; if (d) this.cam.ve(t, d); else this.cam.corta(t); }
  private escena(cat: Categoria, id: string) {
    const f = PROPIO[id] ?? LUGARES[cat]; const k = PROPIO[id] ? id : cat; if (this.lugar === k) return;
    this.lugar = k; const s = f(); s.g.traverse((x) => { if (Math.abs(x.position.x) < 2.6 && Math.abs(x.position.z) < 2.4 && (x as T.Mesh).isMesh && x.parent === s.g && x.position.lengthSq() > 0.01) x.visible = false; }); this.monta(s.g); this.s.userData.anima = s.anima;
  }
  /** Muestra una pieza completa o, en las que se arman, lo que ya se tiene. */
  async muestra(cat: Categoria, pieza: Pieza | null, mias: string[]): Promise<void> {
    const info = CATEGORIAS.find((c) => c.id === cat)!; const mid = info.arma ?? pieza?.modelo; const n = ++this.n; if (!mid) return;
    const m = await molde(mid); if (n !== this.n) return;
    if (this.figura) { this.plato.remove(this.figura); suelta(this.figura); } if (this.lanza) { this.plato.remove(this.lanza); suelta(this.lanza); this.lanza = null; }
    const nuevo = this.id !== mid; this.id = mid; this.escena(cat, mid);
    const vivo = m.cab.huesos.some((h) => h[0] === 'muslo_i'); const f = vivo ? new Actor(m) : new Figura(m, { grueso: 0.0026 });
    m.geo.computeBoundingBox(); const bb = m.geo.boundingBox!; const lado = Math.max(bb.max.x - bb.min.x, bb.max.z - bb.min.z); const alto = bb.max.y - Math.min(0, bb.min.y);
    const e = Math.min(3 / alto, vivo ? 3 : 3.7 / lado); f.scale.setScalar(e); f.position.set(vivo ? 0 : (-(bb.max.x + bb.min.x) / 2) * e, Math.max(0, -bb.min.y) * e, vivo ? 0 : (-(bb.max.z + bb.min.z) / 2) * e);
    this.alto = Math.max(1.7, alto * e); this.figura = f; this.plato.add(f); this.obra = null;
    if (info.arma) {
      const ps = PIEZAS.filter((z) => z.categoria === cat); this.obra = new Obra(f, ps.map((z) => ({ t: z.nombre, h: z.parte! })));
      ps.forEach((z, j) => { if (mias.includes(z.id)) { if (z.id === 'lanza') this.ponLanza(); this.obra!.pon(j); } });
      if (mias.length === ps.length) this.obra.completa();
    }
    if (f instanceof Actor) f.haz(this.reposo(mid), { cruce: 0 });
    this.solo = true; this.meta = this.giro = -0.5; this.encuadra(nuevo ? 0 : 0.5);
    if (nuevo) { f.scale.setScalar(e * 0.01); this.d.pasa(0.55, (k) => f.scale.setScalar(e * Math.max(0.01, k)), 'b'); this.onda([0, 0.4, 0], 3, 0.5, '#fff3b0'); }
  }
  private ponLanza() { this.lanza = lanza(); this.lanza.position.set(1.3, 0, 0.2); this.lanza.rotation.z = -0.1; this.plato.add(this.lanza); }
  /** Una pieza recién comprada llega volando a su sitio. */
  estrena(z: Pieza) {
    fx.desbloqueo(); this.echa('confeti', V(0, 4.4, 0.5), { n: 46, vel: 2, abre: [2.4, 0.3, 0.6], tam: 0.15, vida: 2.4, g: 2.4, roce: 1, c: PAPEL });
    if (!this.obra) { this.toca(); return; }
    const j = PIEZAS.filter((x) => x.categoria === z.categoria).findIndex((x) => x.id === z.id); const q = this.obra.e[j]; if (!q) return;
    this.d.pasa(0.9, (k) => { q.k = 1; q.off.set(0, (1 - k) * 3.4, (1 - k) * 2); q.giro.setFromAxisAngle(new T.Vector3(0, 1, 0), (1 - k) * 6); if (k >= 1) { this.obra!.pon(j); fx.encaja(); tacto.fuerte(); this.cam.sacude = 0.4; this.chispazo(V(0, this.alto * 0.6, 1), 0.9, '#fff3b0'); } }, 'e');
  }
  private reposo(id: string): Clip { return /^kaiju/.test(id) ? C.guardiaK : /^robot/.test(id) ? C.guardia : id === 'alien' ? C.saluda : C.parado; }
  /** Reacción al tocar la pieza. */
  toca() {
    const f = this.figura; if (!f || this.ocupado > 0) return; tacto.medio(); const g = this.gesto++; const id = this.id;
    const arriba = V(0, this.alto * 0.7, 0.8);
    if (f instanceof Actor) {
      const robot = /^robot/.test(id); const lista = robot ? [C.tajo, C.gancho, C.despierta, C.patada, C.victoria, C.mortal] : /^kaiju/.test(id) ? [C.ruge, C.zarpazo, C.pisoton] : id === 'armadura' ? [C.tajo, C.reves, C.victoria] : id === 'alien' ? [C.baila, C.brinca] : [C.ruge, C.pisoton];
      const c = lista[g % lista.length]; const dur = c.ciclo ? 1.8 : c.c[c.c.length - 1][0]; f.haz(c); this.ocupado = dur;
      if (c === C.ruge) { fx.rugido(); this.d.luego(0.4, () => { this.cam.sacude = 0.6; for (let i = 0; i < 3; i++) this.d.luego(i * 0.2, () => this.onda(arriba, 2.4 + i, 0.5, '#ffffff', this.cam.c.position.clone())); }); } else if (c === C.pisoton) this.d.luego(0.6, () => { fx.boom(); this.cam.sacude = 0.9; this.onda([0, 0.42, 0], 4.5, 0.5, '#ffe8a8'); this.echa('humo', V(0, 0.5, 0), { n: 14, vel: 3, tam: 0.6, vida: 0.7, c: ['#fff0d8', '#d8c8e8'] }); }); else if (c === C.despierta) { fx.energia(); f.u.uEnergia.value = 1.6; this.d.pasa(1.6, (k) => { f.u.uEnergia.value = 1.6 * (1 - k); }); } else if (c === C.victoria || c.ciclo) fx.fanfarria(); else { fx.fiu(); this.d.luego(C.IMPACTO.get(c) ?? 0.3, () => { fx.encaja(); this.chispazo(V(0.6, this.alto * 0.5, 1.6), 0.8, '#fff3b0'); }); }
      this.d.luego(dur, () => { if (this.figura === f) f.haz(this.reposo(id), { cruce: 0.3 }); }); return;
    }
    // Lo que no tiene brazos brinca, gira y echa chispas
    this.ocupado = 1.1; const y = f.position.y; const e = f.scale.x; const r0 = this.meta; fx.boing();
    this.d.pasa(0.9, (k) => { if (this.figura !== f) return; f.position.y = y + Math.sin(k * Math.PI) * 0.7; const a = Math.sin(k * Math.PI * 2) * 0.08; f.scale.set(e * (1 - a), e * (1 + a), e * (1 - a)); this.giro = this.meta = r0 + k * Math.PI * 2; if (k >= 1) { this.meta = this.giro = r0; f.scale.setScalar(e); fx.pisada(); this.onda([0, 0.42, 0], 3, 0.4, '#fff3b0'); } }, 's');
    if (['minero', 'torre', 'tractocamion', 'super', 'muscle', 'formula', 'todoterreno', 'bolido', 'excavadora', 'rover', 'cohete'].includes(id)) { fx.motor(); this.echa('humo', V(0, 0.6, -0.8), { n: 14, vel: 2.4, tam: 0.5, vida: 0.9, c: ['#ffffff', '#d8dcf0'] }); } else { fx.campanitas(); this.echa('estrella', arriba, { n: 18, vel: 4, tam: 0.18, vida: 1, g: 4, c: PAPEL }); }
  }
  gira(dx: number) { this.solo = false; this.meta += dx * 6; }
  festeja() { fx.fanfarria(); tacto.exito(); this.toca(); for (let i = 0; i < 4; i++) this.d.luego(i * 0.3, () => this.echa('confeti', V((i - 1.5) * 1.6, 4.6, 0.6), { n: 26, vel: 2, abre: [0.7, 0.2, 0.4], tam: 0.16, vida: 2.6, g: 2.2, roce: 1, c: PAPEL })); }
  protected vive(dt: number) {
    this.ocupado = Math.max(0, this.ocupado - dt); if (this.solo) this.meta = -0.45 + Math.sin(this.t * 0.5) * 0.5;
    this.giro += (this.meta - this.giro) * Math.min(1, dt * 9); this.plato.rotation.y = this.giro;
    const f = this.figura; if (!f) return; const a = this.s.userData.anima as Set3['anima']; a?.(this.t, dt);
    if (f instanceof Actor) f.paso(dt); else {
      for (const k in f.h) { const b = f.h[k]; if (/^ruedas/.test(k)) b.rotation.x += dt * (this.ocupado ? 9 : 0.8); if (/^(cola|ala)/.test(k)) b.rotation.y = Math.sin(this.t * 2 + k.length) * 0.16; if (k === 'banderas' || k === 'medusas') b.position.y = f.reposo[k].y + Math.sin(this.t * 1.8) * 0.04; }
      if (this.id === 'corcel') galopa(f, this.t, this.ocupado > 0 ? 0.8 : 0.18);
      if (['ballena', 'escoba', 'estacion', 'arcoiris'].includes(this.id)) f.position.y += Math.cos(this.t * 1.5) * dt * 0.18;
    }
  }
}
