import * as T from 'three';
import { fx } from '../audio/efectos';
import { tacto } from '../core/haptica';
import { CATEGORIAS, PIEZAS, type Categoria } from '../data/coleccion';
import { Actor } from './actor';
import { Halo, Teatro, V, type Guion } from './aventura';
import * as C from './clips';
import type { Toma } from './direccion';
import { Aura } from './efectos3';
import { SETS, luz, type Set3 } from './escenarios';
import { galopa } from './finales2';
import { cieloNubes, reino } from './lugares';
import { Figura, molde } from './modelo';
import { Obra, pintaPelaje } from './obra';
import { cielo } from './utileria';
import { lanza } from './vitrina';

type P3 = [number, number, number];
const LADO = Math.PI / 2;
/** Solo cielo: el armado sucede en el aire, sin nada que distraiga. */
function altura(c: [string, string, string], brillo: string, estrellas = 0): Set3 {
  const g = new T.Group(); luz({ sombra: '#5a4ac8', clara: '#fff6e8', contra: brillo, suelo: c[2], niebla: c[2], dir: [-0.4, 0.8, 0.7], d: [60, 200] });
  g.add(cielo({ c, estrellas, nubes: estrellas ? 0 : 0.8, sol: brillo, solEn: [0, 0.12], solR: 0.03, rayos: 0.4 })); return { g, polvo: ['#ffffff', brillo], piedra: [brillo, '#ffffff'], frágil: [] };
}
export type Proyecto = Extract<Categoria, 'mecha' | 'titan' | 'magico' | 'caballeros'>;
/** Qué máquina trae cada parte del Mega Robot, y desde dónde llega. */
const MAQUINAS: [string, number, number, P3, string][] = [
  ['excavadora', 0.62, 3.4, [-9, -3, -2], '#ffb52e'], ['tractocamion', 0.6, 0, [0, 8, -8], '#7ff0ff'], ['formula', 0.72, 2.2, [9, 3, 2], '#ff5a7a'], ['cohete', 0.62, 0, [0, -8, -5], '#8affc0'], ['bolido', 0.72, 4.2, [-8, 6, 3], '#ffe14a'], ['super', 0.7, 1.4, [7, 7, -6], '#d08aff'],
];

/**
 * El premio por completar un proyecto: las partes llegan volando, se
 * transforman, se acoplan una por una y el resultado posa frente a la cámara.
 */
export class Ensamble extends Teatro {
  private c!: Figura; private obra!: Obra; private halo!: Halo; private poder!: Aura; private av!: Actor; private maq: Figura[] = []; private asta: T.Object3D | null = null;
  readonly lista: Promise<void>; private piezas; private info; private corre = false; private galope = 0;
  /** `gran` es la batalla especial entre los dos gigantes. */
  constructor(readonly proyecto: Proyecto, protected avatar: string, private pelaje = 0, private gran = false) {
    super(); this.piezas = PIEZAS.filter((z) => z.categoria === proyecto); this.info = CATEGORIAS.find((c) => c.id === proyecto)!;
    this.lista = Promise.resolve().then(() => this.abre());
  }
  private async abre() {
    const [m, a] = await Promise.all([molde(this.info.arma!), molde(this.avatar)]);
    const vivo = m.cab.huesos.some((h) => h[0] === 'muslo_i'); this.c = vivo ? new Actor(m, { grueso: 0.003 }) : new Figura(m, { grueso: 0.0028 }); if (this.c instanceof Actor) this.gente.push(this.c); this.c.scale.setScalar(vivo ? 1.2 : 1.15);
    this.obra = new Obra(this.c, this.piezas.map((z) => ({ t: z.nombre, h: z.parte! }))); this.obra.fantasma.visible = false;
    this.av = new Actor(a); this.av.scale.setScalar(0.62); this.av.visible = false; this.gente.push(this.av);
    this.halo = new Halo(this.info.color, '#ffffff'); this.poder = new Aura('#7ff0ff'); this.s.add(this.c, this.av, this.halo, this.poder); this.c.visible = false;
    if (this.proyecto === 'caballeros') { this.asta = lanza(); this.asta.visible = false; this.s.add(this.asta); }
    if (this.gran) await this.cargaPelea({ robot: 0, kaiju: 16, lugar: 1, remate: 5, pelea: 1 });
    else if (this.proyecto === 'mecha') this.maq = await Promise.all(MAQUINAS.map(async ([id, e, tono]) => { const f = await this.figura(id, e); f.u.uTono.value = tono; return f; }));
  }
  empieza() { const yo = this; void this.lista.then(() => { yo.corre = true; yo.d.corre((function* () { yield* yo.gran ? yo.batalla() : { mecha: () => yo.mecha(), titan: () => yo.titan(), magico: () => yo.unicornio(), caballeros: () => yo.caballero() }[yo.proyecto](); yo.alAcabar(); })()); }); }
  protected override vive(dt: number) { super.vive(dt); if (!this.corre || !this.c) return; const u = this.c.u.uDestello; u.value = Math.max(0, u.value - dt * 3); if (this.galope > 0) galopa(this.c, this.t, this.galope); this.halo.lookAt(this.cam.c.position); }

  // ── Piezas del oficio ──
  private escenario(s: Set3) { this.set = s; this.monta(s.g); }
  private esconde() { this.obra.e.forEach((q) => { q.k = 0; }); this.c.visible = true; }
  private brilla(k: number, d = 0.5) { const a = this.halo.visible ? 1 : 0; void a; this.d.pasa(d, (x) => { this.halo.k = k * x; }); }
  private golpe(en: T.Vector3, r: number, color: string) {
    fx.pieza(); fx.boom(); tacto.fuerte(); this.cam.sacude = 0.9; this.d.congela(0.08); this.c.u.uDestello.value = 0.9; if (this.c instanceof Actor) this.c.temblor = 0.5;
    this.chispazo(en, 1.6 + r, color); this.onda(en, r * 2.6 + 1, 0.45, color, this.cam.c.position.clone()); this.echa('chispa', en, { n: 28, vel: 11, tam: 0.6, vida: 0.45, c: [color, '#ffffff'], roce: 4 }); this.echa('humo', en, { n: 8, vel: 4.5, tam: 0.35, vida: 0.5, c: ['#ffffff', color] });
  }
  /** La parte aparece en `de`, gira y entra a su lugar de un golpe. */
  private *acopla(j: number, de: P3, color: string, toma: Toma, o: { gira?: number; espera?: number } = {}): Guion {
    const q = this.obra.e[j]; this.c.updateMatrixWorld(true); const c = this.obra.centro(q); const R = this.obra.radio(q) || 1; const eje = V(0.2, 1, 0.1).normalize(); const vueltas = (o.gira ?? 1) * Math.PI * 2;
    this.cam.corta({ ...toma, w: toma.w * 1.5, h: toma.h * 1.5, giro: (toma.giro ?? 0) - 16 }); this.cam.ve(toma, 0.75, 'd'); this.lineas(0.5, 0.7);
    const pos = V(...de); const rastro = this.siempre(() => this.echa('estrella', c.clone().add(q.off), { n: 1, vel: 1.5, abre: [0.4, 0.4, 0.4], tam: 0.16, vida: 0.6, c: [color, '#ffffff'] }));
    fx.fiu(); this.destello(color, 0.25, 0.35); yield this.d.pasa(0.42, (x) => { q.k = Math.min(1, x * 1.6); q.off.copy(pos).multiplyScalar(1 - x * 0.72); q.giro.setFromAxisAngle(eje, (1 - x) * vueltas); }, 'd');
    yield o.espera ?? 0.12; yield this.d.pasa(0.14, (x) => { q.off.copy(pos).multiplyScalar(0.28 * (1 - x)); q.giro.setFromAxisAngle(eje, 0); }, 'e');
    this.obra.pon(j); rastro(); this.golpe(c.clone().add(V(0, 0, R * 0.5)), Math.min(R, 1.6), color);
  }
  /** Pose final compartida: letrero, confeti y el personaje celebrando al lado. */
  private *remata(t: Toma, x: number, z: number, d = 1.2): Guion { const a = this.av; a.visible = true; a.position.set(x, 0, z); a.rotation.set(0, -Math.sign(x) * 0.5, 0); a.haz(C.brinca, { cruce: 0.1 }); this.cam.ve(t, d); fx.fanfarria(); tacto.exito(); for (let i = 0; i < 6; i++) { this.papel(i % 2 ? 2.4 : -2.4, 5.2, 0.5, 14); if (i % 2 === 0) this.cohete((i - 2) * 2.2, 6.4, -5); yield 0.4; } }

  // ── Mega Robot: seis máquinas que se vuelven una ──
  private *mecha(): Guion {
    const { cam, maq, av } = this; const r = this.c as Actor; const N = ['#0e1450', '#2f49b8', '#6fd0ff'] as [string, string, string];
    this.escenario(SETS[1]()); r.visible = false; av.visible = true; av.position.set(0, 0, 0.6); av.rotation.y = 0.2; av.haz(C.saluda); cam.corta({ a: [0, 1, 0.6], w: 3, h: 2.6, giro: 18, alto: -4 }); cam.ve({ a: [0, 1.1, 0.6], w: 2.3, h: 2.1, giro: -8, alto: -8 }, 1.4); fx.energia(); this.di('¡Máquinas, a unirse!', 'heroe', 1.5); yield 1.5;
    yield* this.iris(true); av.visible = false; this.escenario(altura(N, '#8af4ff', 1)); this.d.corre(this.iris(false));
    // Cada máquina cruza la pantalla
    for (const [i, m] of maq.entries()) {
      const [, , , , color] = MAQUINAS[i]; const s = i % 2 ? -1 : 1; m.visible = true; m.rotation.set(0.12, s * LADO * 0.72, s * 0.16); cam.corta({ a: [0, 0.9, 0], w: 4.4, h: 3, giro: s * 12, alto: -6 + i * 3 }); this.lineas(1, 0.62, 'uPlanas'); this.destello(color, 0.2, 0.5); (i % 2 ? fx.turbo : fx.propulsor)();
      this.d.pasa(0.6, (x) => { const y = x < 0.3 ? 1 - x / 0.3 : x > 0.72 ? -(((x - 0.72) / 0.28) ** 2) * 1.6 : 0; m.position.set(-s * 7 * y, 0.35 + Math.sin(x * 9) * 0.06, 0); for (const k in m.h) if (/^ruedas/.test(k)) m.h[k].rotation.x += 0.5; }, 'l'); this.cada(0.55, 0.05, () => this.echa('chispa', m.position.clone().add(V(-s * 1.4, 0.5, 0)), { n: 2, vel: 8, dir: V(-s, 0.1), cono: 0.5, tam: 0.6, vida: 0.3, c: [color, '#ffffff'] })); yield 0.6; m.visible = false;
    }
    // Suben juntas en formación
    cam.corta({ a: [0, 1.5, 0], w: 10, h: 9, giro: 0, alto: -34 }); fx.superlaser(); this.lineas(1, 1.3); maq.forEach((m, i) => { m.visible = true; m.rotation.set(-1.15, 0, 0); const a = (i / 6) * Math.PI * 2; const R = 3.7; this.d.pasa(1.2, (x) => { m.position.set(Math.cos(a + x * 2.6) * R * (1 - x * 0.25), -7 + x * 9.5, Math.sin(a + x * 2.6) * R * 0.6 - 1); }, 's'); this.cada(1.15, 0.07, () => this.echa('chispa', m.position.clone(), { n: 1, vel: 4, dir: V(0, -1, 0), cono: 0.4, tam: 0.7, vida: 0.5, c: [MAQUINAS[i][4], '#ffffff'] })); }); yield 1.05; this.di(this.info.grito!, 'heroe', 1.8); yield 0.2; this.destello('#ffffff', 0.5, 1); yield 0.1;
    // Se transforman y se acoplan
    maq.forEach((m) => { m.visible = false; });
    this.esconde(); r.position.set(0, 0, 0); r.rotation.y = 0; r.haz(C.parado); r.vida = 0; this.halo.position.set(0, 2, -4); this.halo.scale.setScalar(9); this.brilla(0.55);
    const tomas: Toma[] = [{ a: [0, 0.8, 0], w: 4.4, h: 3.2, giro: -24, alto: -8 }, { a: [0, 1.7, 0], w: 4, h: 3.2, giro: 20, alto: -2 }, { a: [0, 1.5, 0], w: 5.2, h: 3.6, giro: -14, alto: 6 }, { a: [0, 2.2, 0], w: 6, h: 4.4, giro: 150, alto: 4 }, { a: [0, 2.6, 0], w: 3, h: 2.8, giro: 16, alto: -10 }, { a: [-0.6, 1.8, 0.4], w: 4.6, h: 3.8, giro: 26, alto: -4 }];
    for (const [j, m] of maq.entries()) {
      const [, , , de, color] = MAQUINAS[j]; const q = this.obra.e[j]; r.updateMatrixWorld(true); const c = this.obra.centro(q); const d = V(...de).multiplyScalar(0.3); m.visible = true; cam.corta({ ...tomas[j], w: tomas[j].w * 1.7, h: tomas[j].h * 1.7 }); fx.propulsor(); this.lineas(0.6, 0.4);
      const e = m.scale.x; yield this.d.pasa(0.34, (x) => { m.position.copy(c).add(V(...de).multiplyScalar(1 - x * 0.7)).add(V(0, -0.5, 0)); m.rotation.set(x * 3, x * 9, 0); m.scale.setScalar(e * (1 - x * 0.35)); }, 'd'); this.chispazo(m.position.clone(), 2.4, color); this.destello(color, 0.18, 0.7); fx.energia(); m.visible = false; m.scale.setScalar(e);
      yield* this.acopla(j, [d.x, d.y, d.z], color, tomas[j], { espera: 0.05 }); yield 0.2;
    }
    // Despierta
    this.obra.completa(); r.vida = 1; cam.corta({ a: r.donde('cabeza', 0, 0.4, 0).toArray() as P3, w: 2.2, h: 1.7, giro: -10, alto: 0 }); this.velo.u.uFranja.value = 1; yield 0.35; this.destello('#7ff0ff', 0.3, 0.6); fx.superlaser(); this.chispazo(r.donde('ojos', 0, 0, 0.2), 1.6, '#7ff0ff', 0.4); r.u.uEnergia.value = 2; yield 0.7;
    this.poder.position.set(0, 0, 0); this.poder.scale.set(2, 5, 2); this.d.pasa(0.4, (x) => { this.poder.fuerza = x; }); r.haz(C.despierta); cam.corta({ a: [0, 1.6, 0], w: 5, h: 4.4, giro: 10, alto: -12 }); cam.ve({ a: [0, 2, 0], w: 6.4, h: 5.6, giro: -14, alto: -6 }, 1.2); this.cam.sacude = 1; fx.turbo(); yield 0.75; for (let i = 0; i < 3; i++) { this.onda([0, 0.4 + i, 0], 6 + i * 2, 0.7, '#8af4ff'); fx.boom(); yield 0.14; } yield 0.45;
    yield* this.iris(true); this.limpiaEfectos(); this.halo.k = 0; this.poder.fuerza = 0; this.velo.u.uFranja.value = 0; this.escenario(SETS[1]()); r.position.set(0, 13, 0); r.haz(C.cae); this.d.corre(this.iris(false)); cam.corta({ a: [0, 3, 0], w: 6.6, h: 6.4, giro: 14, alto: -10 }); yield 0.3;
    yield this.d.pasa(0.45, (x) => { r.position.y = 13 * (1 - x); }, 'e'); r.haz(C.aterriza, { cruce: 0 }); fx.boom(); fx.pisada(); tacto.fuerte(); cam.sacude = 1; this.polvo(0, 26, 0, 0.9); this.onda([0, 0.07, 0], 8, 0.7, '#7ff0ff'); yield 0.9; r.haz(C.tajo); yield 0.4; fx.laser(); this.chispazo(r.donde('arma', 0, 0, 1.2), 2, '#7ff0ff'); yield 0.5; r.haz(C.victoria); this.alLetrero({ t: 'Mega Robot', clase: 'heroe' }); this.d.pasa(3, (x) => { r.u.uEnergia.value = 2 * (1 - x); });
    yield* this.remata({ a: [0.4, 2.1, 0], w: 6.2, h: 5.4, giro: -12, alto: -8 }, 2.4, 1.2);
  }

  // ── Kaiju Supremo: nace del volcán ──
  private *titan(): Guion {
    const { cam } = this; const k = this.c as Actor; const F = '#ff7a2a'; this.escenario(SETS[3]()); this.c.visible = false;
    cam.corta({ a: [0, 1.4, -2], w: 9, h: 5, giro: -20, alto: 8 }); cam.ve({ a: [0, 1.2, 0], w: 6, h: 4, giro: 8, alto: 3 }, 2.2); for (let i = 0; i < 4; i++) { fx.pisada(); cam.sacude = 0.35 + i * 0.2; this.echa('roca', [(i % 2 ? 1 : -1) * 0.8, 0.1, 0.4], { n: 8, vel: 6, arriba: 1.4, abre: [1.2, 0, 0.6], tam: 0.22, vida: 1.1, g: 15, c: this.set.piedra }); this.polvo(0, 8); if (i === 1) this.di('¡Algo enorme despierta!', 'villano', 1.5); yield 0.5; }
    fx.boom(); this.destello(F, 0.5, 0.9); cam.sacude = 1; this.echa('chispa', [0, 0.2, 0], { n: 60, vel: 16, dir: V(0, 1, 0), cono: 0.8, tam: 1, vida: 1, g: 8, c: [F, '#ffd84a', '#ff3a2a'] }); this.cada(9, 0.12, () => this.echa('chispa', [(Math.random() - 0.5) * 7, 0.1, -1.5 - Math.random() * 2], { n: 1, vel: 5, dir: V(0, 1, 0), cono: 0.4, tam: 0.6, vida: 1.2, c: [F, '#ffd84a'] })); yield 0.35;
    this.esconde(); k.position.set(0, 0, 0); k.rotation.y = 0; k.haz(C.parado); k.vida = 0; this.halo.position.set(0, 2.4, -4); this.halo.scale.setScalar(8); this.brilla(0.45);
    const L: [P3, Toma, string][] = [[[0, -4, 0], { a: [0, 0.8, 0], w: 4.8, h: 3.4, giro: -22, alto: 2 }, '#ffb04a'], [[0, -5, 1], { a: [0, 1.7, 0], w: 5, h: 3.8, giro: 18, alto: -4 }, F], [[0, 6, 2], { a: [0, 1.4, 0], w: 6.4, h: 4.2, giro: -12, alto: 8 }, '#ffd84a'], [[0, 0, -7], { a: [0, 1.2, -1.4], w: 5.6, h: 3.8, giro: 118, alto: 6 }, '#d08aff'], [[0, 7, -3], { a: [0, 2.6, 0], w: 7.4, h: 5.2, giro: 160, alto: 0 }, '#a07aff'], [[0, 6, 4], { a: [0, 2.7, 0], w: 4.4, h: 3.6, giro: 14, alto: -8 }, '#ff5a7a'], [[0, 6, 0], { a: [0, 3.2, 0], w: 4, h: 3.4, giro: -10, alto: 4 }, '#ffe14a']];
    for (const [j, [de, toma, color]] of L.entries()) { if (j % 2) fx.crujido(); else fx.aliento(); yield* this.acopla(j, de, color, toma, { gira: j === 0 ? 0 : 1 }); yield 0.26; }
    this.obra.completa(); k.vida = 1; this.velo.u.uFranja.value = 1; cam.corta({ a: k.donde('ojos', 0, 0, 0).toArray() as P3, w: 2.6, h: 1.8, giro: 12, alto: 0 }); yield 0.45; k.u.uEnergia.value = 1.6; fx.energia(); this.chispazo(k.donde('ojos', 0, 0, 0.3), 1.8, '#ffe04a', 0.4); yield 0.7;
    this.velo.u.uFranja.value = 0; this.alLetrero({ t: 'Kolosar', clase: 'villano' }); this.alDecir(this.info.grito!); k.haz(C.ruge); cam.corta({ a: [0, 2.4, 0], w: 5, h: 4.6, giro: -14, alto: -14 }); cam.ve({ a: [0, 2.2, 0], w: 7, h: 6.2, giro: 10, alto: -8 }, 1.6); yield 0.5; fx.rugido(); tacto.fuerte(); this.lineas(1, 1.4); for (let i = 0; i < 5; i++) { cam.sacude = 1; this.onda(k.donde('mandibula', 0, 0, 0.6), 3 + i * 1.4, 0.6, i % 2 ? F : '#ffffff', cam.c.position.clone()); if (i % 2 === 0) { fx.boom(); this.echa('chispa', [(i - 2) * 1.6, 0.2, -2], { n: 24, vel: 14, dir: V(0, 1, 0), cono: 0.5, tam: 0.9, vida: 0.9, g: 8, c: [F, '#ffd84a'] }); } yield 0.24; }
    k.haz(C.pisoton); yield 0.6; fx.boom(); fx.pisada(); cam.sacude = 1; this.onda([0, 0.07, 0], 9, 0.7, F); this.polvo(0, 24, 0, 0.9); yield 0.7;
    // Resulta que es de los nuestros
    k.haz(C.baila, { cruce: 0.3 }); this.alLetrero(null); this.di('¡Y es tu amigo!', 'heroe', 2.4); yield* this.remata({ a: [0.6, 2.1, 0], w: 7.4, h: 5.8, giro: -8, alto: 0 }, 3, 1.6); k.haz(C.guardiaK, { cruce: 0.3 });
  }

  // ── Unicornio: una transformación de luz y listones ──
  private *unicornio(): Guion {
    const { cam, av } = this; const u = this.c; const c = ['#ff5f9e', '#ff9d3d', '#ffe04a', '#4fd39a', '#46b8ff', '#a06cff']; this.escenario(altura(['#5a4ac8', '#d88af0', '#ffe0f4'], '#ffffff')); this.esconde(); u.position.set(0, 0, 0); u.rotation.y = 0.6; this.halo.position.set(0, 1.6, -4); this.halo.scale.setScalar(8); this.brilla(0.7, 1);
    const cinta = this.siempre((_, t) => { for (let i = 0; i < 2; i++) { const a = t * 5 + i * Math.PI; const y = 1.4 + Math.sin(t * 1.7 + i) * 1.3; this.echa('estrella', V(Math.cos(a) * 2, y, Math.sin(a) * 2), { n: 1, vel: 0.4, tam: 0.16, vida: 0.9, g: 0.6, c: [c[Math.floor(t * 6 + i * 3) % 6], '#ffffff'] }); } });
    cam.corta({ a: [0, 1.5, 0], w: 7, h: 5, giro: -30, alto: 14 }); cam.ve({ a: [0, 1.4, 0], w: 5, h: 4, giro: 10, alto: 4 }, 2); fx.campanitas(); this.di('¡Magia, magia, aparece!', 'heroe', 1.8); yield 0.8; fx.campanitas(); yield 1.1;
    const g = (h: number) => h; const L: [P3, Toma, string][] = [
      [[0, 0, -0.1], { a: [0, 1.4, 0], w: 4.8, h: 3.9, giro: g(-10), alto: 4 }, '#ffffff'], [[0, 3, 0], { a: [0, 2.3, 0.3], w: 3.6, h: 3, giro: -36, alto: 6 }, c[0]], [[0, 0, -4], { a: [-0.5, 1.2, -0.8], w: 4, h: 3.2, giro: -70, alto: 6 }, c[4]], [[0, 4, 1], { a: [0.4, 2.9, 0.8], w: 3, h: 2.7, giro: 22, alto: -4 }, c[2]], [[0, 5, 0], { a: [0, 1.9, 0], w: 5.6, h: 4.2, giro: -14, alto: 12 }, '#ffd0f0'],
      [[0, -3, 0], { a: [0, 0.5, 0], w: 4, h: 2.7, giro: 34, alto: 0 }, c[4]], [[2, 0, 2], { a: [0, 1.4, 0], w: 3.4, h: 2.7, giro: 82, alto: 2 }, c[1]], [[0, 0, 0], { a: [0, 1.5, 0], w: 5, h: 4, giro: 20, alto: 4 }, c[5]], [[0, 5, 0], { a: [0, 2, 0], w: 4.4, h: 3.4, giro: -20, alto: 10 }, '#ffd84a'],
    ];
    for (const [j, [de, toma, color]] of L.entries()) {
      if (j === 7) { // el pelaje se pinta como una ola de color
        cam.corta({ ...toma, giro: -20 }); cam.ve(toma, 1.5); this.obra.pon(j); fx.campanitas(); const n = this.pelaje; for (const [i, k] of c.entries()) { u.u.uPelo.value.set(k).lerp(new T.Color('#ffffff'), 0.45); u.u.uPeloK.value = 1; u.u.uDestello.value = 0.35; this.onda([0, 0.3 + i * 0.4, 0], 3.4, 0.4, k); fx.gota(); yield 0.2; } this.pinta(n); this.golpe(V(0, 1.4, 0.8), 1.2, color); yield 0.3; continue;
      }
      if (j % 2) fx.campanitas(); else fx.aletazo(); yield* this.acopla(j, de, color, toma, { gira: j === 0 ? 0 : 1 }); this.echa('estrella', this.obra.centro(this.obra.e[j]), { n: 26, vel: 6, tam: 0.2, vida: 1, g: 2, c }); yield 0.24;
    }
    this.obra.completa(); cinta(); yield* this.iris(true); this.limpiaEfectos(); this.halo.k = 0; this.escenario(cieloNubes());
    // Galopa por el cielo dejando un arcoíris, con el niño en la silla
    av.visible = true; av.rotation.set(0, 0, 0); av.scale.setScalar(0.66); u.add(av); av.position.set(0, 1.78, -0.36); av.haz(C.montaFeliz); this.galope = 1; fx.fanfarria(); this.di(this.info.grito!, 'heroe', 2.2);
    const alas = this.siempre((_, t) => { const a = Math.sin(t * 9) * 0.5; u.h.ala_i.rotation.z = a; u.h.ala_d.rotation.z = -a; c.forEach((k, i) => this.echa('humo', u.localToWorld(V((i - 2.5) * 0.12, 0.7 + i * 0.12, -1.5)), { n: 1, vel: 0.2, tam: 0.2, vida: 1.1, c: [k] })); });
    this.ruta(u, [[-9, -1, -5], [-3, 1.6, -1], [3, 2.6, 0], [8, 5, -7], [0, 6, -13], [-8, 3.4, -7], [-3, 0.6, -1], [0, 0, 0]], 6, 'l', true); this.d.corre(this.iris(false)); const sigue = this.siempre(() => { cam.corta({ a: [u.position.x * 0.86, u.position.y + 1.6, u.position.z * 0.8], w: 8, h: 6, giro: 6, alto: 2 }); }); this.cada(5.6, 0.7, () => fx.campanitas()); yield 6; sigue(); alas(); this.d.pasa(0.4, (x) => { this.galope = 1 - x * 0.86; }); const y0 = u.rotation.y; const x0 = u.rotation.x; this.d.pasa(0.5, (x) => { u.rotation.y = y0 + (0.7 - y0) * x; u.rotation.x = x0 * (1 - x); });
    fx.fanfarria(); tacto.exito(); this.alLetrero({ t: 'Unicornio Mágico', clase: 'heroe' }); cam.ve({ a: [0, 1.7, 0], w: 5.4, h: 4.8, giro: -8, alto: 0 }, 0.9); for (let i = 0; i < 6; i++) { this.papel(i % 2 ? 2 : -2, 4.8, 0.4, 14); this.chispazo(V((i % 2 ? 1 : -1) * 1.8, 3 + (i % 3) * 0.4, -1), 1.2, c[i], 0.35); yield 0.4; }
  }
  /** Pinta el pelaje elegido. */
  private pinta(n: number) { pintaPelaje(this.c, n); }

  // ── Gran Caballero: la armadura lo busca en la torre, con relámpagos ──
  private *caballero(): Guion {
    const { cam } = this; const k = this.c as Actor; const O = '#ffd84a'; this.escenario(altura(['#1a1444', '#6a3a8a', '#ff9a6a'], O, 1)); k.visible = false; cam.corta({ a: [0, 1.4, 0], w: 7, h: 5, giro: 24, alto: -10 }); cam.ve({ a: [0, 1.4, 0], w: 5, h: 4, giro: 0, alto: 0 }, 1.6); this.halo.position.set(0, 1.8, -4); this.halo.scale.setScalar(8); this.brilla(0.5, 1.2); this.di('¡Que venga la armadura!', 'heroe', 1.6); for (let i = 0; i < 3; i++) { fx.boom(); this.destello('#fff6c8', 0.25, 0.6); cam.sacude = 0.5; yield 0.45; }
    this.esconde(); k.position.set(0, 0, 0); k.rotation.y = 0; k.haz(C.parado); k.vida = 0;
    const L: [P3, Toma, string][] = [[[0, 0, 5], { a: [0, 1.2, 0], w: 4.6, h: 3.8, giro: -18, alto: -6 }, '#ff7a5a'], [[6, 0, 1], { a: [0.4, 1.3, 0], w: 4, h: 3.2, giro: 30, alto: 0 }, O], [[-4, 5, 0], { a: [-0.4, 1.4, 0.2], w: 4.4, h: 3.6, giro: -30, alto: -4 }, '#8af4ff'], [[0, 0, 0], { a: [0.6, 1.6, 0], w: 5, h: 4, giro: 10, alto: 0 }, '#d0a0ff'], [[0, 6, 0], { a: [0, 2.2, 0], w: 3.4, h: 3, giro: 12, alto: -8 }, O]];
    for (const [j, [de, toma, color]] of L.entries()) {
      fx.forja(); if (j === 3) { const a = this.asta!; a.visible = true; cam.corta(toma); this.lineas(0.8, 0.5, 'uPlanas'); yield this.d.pasa(0.45, (x) => { a.position.set(1.7, 7 * (1 - x), 0.2); a.rotation.y = (1 - x) * 12; }, 'e'); this.obra.pon(j); this.golpe(V(1.7, 0.6, 0.4), 0.8, color); this.echa('roca', [1.7, 0.1, 0.2], { n: 10, vel: 5, tam: 0.14, vida: 0.8, g: 14, c: this.set.piedra }); yield 0.3; continue; }
      yield* this.acopla(j, de, color, toma); yield 0.26;
    }
    this.obra.completa(); k.vida = 1; k.haz(C.alza); this.alDecir(this.info.grito!); cam.corta({ a: [0, 1.8, 0], w: 4.4, h: 4, giro: -12, alto: -14 }); cam.ve({ a: [0, 2.2, 0], w: 5.4, h: 5, giro: 14, alto: -10 }, 1.4); yield 0.45; for (let i = 0; i < 3; i++) { const p = k.donde('arma', 0, 0, 1.2); this.chispazo(p, 2 + i, '#8af4ff', 0.35); this.destello('#e8f8ff', 0.2, 0.7); fx.laser(); cam.sacude = 0.8; yield 0.3; } yield 0.3;
    yield* this.iris(true); this.limpiaEfectos(); this.halo.k = 0; this.escenario(reino()); k.haz(C.guardia); this.asta!.position.set(-1.9, 0, -0.3); this.d.corre(this.iris(false)); cam.corta({ a: [0, 1.6, 0], w: 6, h: 4.8, giro: 20, alto: 0 }); yield 0.5; k.haz(C.tajo); yield 0.4; fx.fiu(); this.chispazo(V(0.8, 1.6, 1.4), 1.4, O); yield 0.4; k.haz(C.reves); yield 0.4; fx.fiu(); yield 0.5; k.haz(C.victoria); this.alLetrero({ t: 'Gran Caballero', clase: 'heroe' }); yield* this.remata({ a: [0.4, 1.8, 0], w: 6, h: 5, giro: -10, alto: -4 }, 2.2, 1.1); k.haz(C.parado, { cruce: 0.3 });
  }
  private *batalla(): Guion { this.c.visible = false; this.halo.k = 0; yield* this.pelea({ robot: 0, kaiju: 16, lugar: 1, remate: 5, pelea: 1 });
    // Después de pelear, tan amigos: los dos posan juntos
this.limpiaEfectos(); this.velo.u.uFranja.value = 0; this.escenario(SETS[1]()); const r = this.robot; const k = this.kaiju; r.visible = k.visible = true; r.position.set(-1.9, 0, 0); k.position.set(1.9, 0, 0); r.rotation.set(0, 0.25, 0); k.rotation.set(0, -0.25, 0); r.haz(C.victoria); k.haz(C.baila); this.halo.visible = false;
    this.cam.corta({ a: [0, 2, 0], w: 8.6, h: 6.6, giro: -14, alto: -4 }); this.d.corre(this.iris(false)); this.di('¡Y ahora son amigos!', 'heroe', 2.6); yield* this.remata({ a: [0, 1.9, 0], w: 7.8, h: 6, giro: 0, alto: -4 }, 0.1, 2.2);
  }
}
