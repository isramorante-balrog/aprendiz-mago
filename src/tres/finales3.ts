import * as T from 'three';
import { fx } from '../audio/efectos';
import { tacto } from '../core/haptica';
import type { Actor, Clip } from './actor';
import { Aventura, V, type Guion } from './aventura';
import * as C from './clips';
import { SETS, luz, type Set3 } from './escenarios';
import { carretera } from './finales1';
import { nubes } from './lugares';
import { az, cielo, F, objeto, type Pieza } from './utileria';

const LADO = Math.PI / 2;
/** Los diez héroes, con su grito, su color y el poder que dejan en el aire. */
export const HEROES: [string, string, string[]][] = [
  ['condor', '¡Capitán Cóndor al rescate!', ['#ff8a2b', '#8affe0', '#ffffff']], ['jaguar', '¡Guerrera Jaguar al rescate!', ['#ffc72e', '#4fd39a', '#ff6a5a']], ['turbo', '¡Comandante Turbo al rescate!', ['#b4f03a', '#ffd84a', '#ffffff']],
  ['centella', '¡Centella al rescate!', ['#ffe14a', '#ff5ab0', '#ffffff']], ['ajolote', '¡Súper Ajolote al rescate!', ['#ff9ac8', '#a06cff', '#ffe14a']], ['buho', '¡Búho Nocturno al rescate!', ['#ffb52e', '#2f9a9a', '#ffffff']],
  ['marea', '¡Reina Marea al rescate!', ['#5ae0ff', '#3a7af0', '#ffffff']], ['cuarzo', '¡Coloso Cuarzo al rescate!', ['#b08aff', '#8af4ff', '#ffffff']], ['quetzal', '¡Quetzal Veloz al rescate!', ['#3fd08a', '#ff5a5a', '#ffd84a']], ['gecko', '¡Gecko Trepador al rescate!', ['#7ae04a', '#ffb52e', '#ffffff']],
];
/** Los dos brazos arriba, sosteniendo algo enorme. */
const SOSTEN = { bD: [168, 14, 0] as [number, number, number], bI: [168, 14, 0] as [number, number, number], cD: [16] as [number], cI: [16] as [number], cab: [-20, 0, 0] as [number, number, number], pD: [0, 0.04, -0.12] as [number, number, number], pI: [0, 0.18, 0.06] as [number, number, number], tD: 50, tI: 40, man: 0.4 };
const sostiene: Clip = { ciclo: true, c: [[0, SOSTEN], [0.14, { ...SOSTEN, cad: [0.03, -0.04, 0], cD: [26], cI: [26] }], [0.28, SOSTEN]] };
/** Azotea con vista a la ciudad al atardecer. */
function azotea(): Set3 {
  const g = new T.Group(); luz({ sombra: '#6a4ac0', clara: '#fff0c8', contra: '#ffb86a', suelo: '#ff9a7a', niebla: '#e88aa0', dir: [0.4, 0.75, 0.6], d: [30, 110] });
  g.add(cielo({ c: ['#3a2a9a', '#e8689a', '#ffd08a'], sol: '#fff0b0', solEn: [0.05, 0.14], solR: 0.2, nube: '#ffc8b8', nubeS: '#c8609a', nubes: 0.8, estrellas: 0.4, rayos: 0.6 }));
  const p: Pieza[] = [{ g: F.caja(13, 1, 90), c: '#8a7ac0', en: [0, -1, 40] }, { g: F.caja(13.4, 0.5, 0.4), c: '#b8a8e0', en: [0, 0, -5] }, { g: F.caja(0.4, 0.5, 90), c: '#a898d8', en: [-6.6, 0, 40] }, { g: F.caja(0.4, 0.5, 90), c: '#a898d8', en: [6.6, 0, 40] }];
  for (let i = -3; i <= 3; i++) for (let j = 0; j < 20; j++) if ((i + j) % 2) p.push({ g: F.caja(1.8, 0.02, 1.75), c: '#9a8ad0', en: [i * 1.85, 0, -4 + j * 1.8] });
  p.push({ g: F.cil(1, 1, 1.7, 16), c: '#c8745a', en: [-4.7, 1.3, -3.4] }, { g: F.cono(1.2, 0.8, 16), c: '#8a4a5a', en: [-4.7, 3, -3.4] }, ...[-0.6, 0.6].flatMap((x): Pieza[] => [-0.6, 0.6].map((z) => ({ g: F.cil(0.07, 0.07, 1.4, 6), c: '#5a4a7a', en: [-4.7 + x, 0, -3.4 + z] }))), { g: F.caja(1.6, 1, 1.2), c: '#7a8ac8', en: [4.8, 0, -3.6] }, { g: F.cil(0.4, 0.4, 0.1, 18), c: '#4a5a9a', en: [4.8, 1, -3.6] });
  for (let i = 0; i < 22; i++) { const x = -26 + i * 2.5; const h = 6 + az(i) * 11; const z = -13 - az(i + 9) * 9; p.push({ g: F.caja(2.2, h + 8, 2), c: ['#5a4aa8', '#6a56b8', '#7a4a98', '#4a4298'][i % 4], en: [x, -10, z] }); for (let k = 0; k < 7; k++) if (az(i * 9 + k) > 0.35) p.push({ g: F.caja(0.34, 0.44, 0.06), c: '#ffe08a', brillo: 1, en: [x - 0.6 + (k % 3) * 0.6, h - 3 - Math.floor(k / 3) * 1.3, z + 1.03] }); }
  g.add(objeto(p, { escala: 0.13 })); return { g, polvo: ['#e8d8ff', '#ffd0b8'], piedra: ['#8a7ac0', '#c8745a'], frágil: [] };
}

/** Superhéroes: se arma el traje, se vuela sobre la ciudad y cada vuelta trae otro rescate. */
export class Heroes extends Aventura {
  protected readonly modelo = 'heroe'; protected llega = 'estrella' as const; protected brillo = '#ffd84a'; protected fondo = '#3f7af0'; protected escala = 1.12; protected alto = 3.1;
  private n = (this.vuelta + (HEROES[this.vuelta % HEROES.length][0] === this.avatar ? 5 : 0)) % HEROES.length; private equipo: Actor[] = []; private gato: Actor | null = null; private bestia: Actor | null = null;
  protected quien() { return HEROES[this.n][0]; }
  protected lugar() { return azotea(); }
  protected async trae() {
    this.equipo = await Promise.all([3, 7].map((k) => this.actor(this.socio(k), 0.9)));
    if (this.vuelta % 3 === 1) this.gato = await this.actor(this.otro('gato'), 0.55); this.bestia = await this.actor(`kaiju${(this.vuelta * 5 + 2) % 16}`, 1.9); this.enfrenta(this.cuerpo as Actor, this.bestia, HEROES[this.n][2][0], '#ff7a1f');
  }
  /** Compañeros de equipo, sin repetir al niño ni al héroe de hoy. */
  private socio(k: number) { const N = HEROES.length; const q = HEROES[(this.n + k) % N][0]; return q === this.avatar ? HEROES[(this.n + k + 1) % N][0] : q; }
  protected presume(j: number) { const c = this.cuerpo as Actor; if (j >= 5) c.haz(j === 6 ? C.victoria : C.alza, { cruce: 0.2 }); }
  private rastro(a: Actor, c: string[], n = 2) { return this.siempre(() => { if (a.visible) this.echa('estrella', a.donde('cadera', 0, 0, -0.3), { n, vel: 0.9, abre: [0.25, 0.25, 0.25], tam: 0.2, vida: 0.75, c }); }); }

  protected *final(): Guion {
    const { av, cam } = this; const h = this.cuerpo as Actor; const [, grito, c] = HEROES[this.n];
    // El héroe despierta y le presta su fuerza al niño
    h.haz(C.despierta); cam.corta({ a: [0.4, 1.6, 0], w: 5.6, h: 4.4, giro: -16, alto: -6 }); cam.ve({ a: [0, 1.7, 0], w: 4.4, h: 3.8, giro: 10, alto: -12 }, 1.2); fx.energia(); av.haz(C.asombro); yield 0.8; for (let i = 0; i < 3; i++) { this.onda([0, 0.4 + i * 0.7, 0], 5 + i * 2, 0.6, c[i % 3]); fx.boom(); yield 0.13; }
    h.haz(C.victoria, { cruce: 0.15 }); this.di(grito, 'heroe', 1.9); fx.fanfarria(); tacto.exito(); this.lineas(1, 1); yield 1.7;
    h.haz(C.alza, { cruce: 0.2 }); this.gira(h, 0.7, 0.3); cam.ve({ a: [1.2, 1.2, 0.8], w: 5, h: 3.8, giro: 12, alto: 0 }, 0.6); yield 0.6; fx.campanitas(); this.d.corre(this.regalo(h.donde('mano_d', 0, 0, 0), av.donde('pecho', 0, 0, 0), c)); yield 0.7; av.haz(C.brinca, { cruce: 0.1 }); this.chispazo(av.donde('pecho', 0, 0, 0.3), 1.6, c[0]); this.onda(av.donde('pecho', 0, 0, 0.4), 3, 0.5, c[1], cam.c.position.clone()); yield 0.8;
    // ¡A volar los dos!
    this.di('¡A volar!', 'grito', 1.2); h.haz(C.esquiva, { cruce: 0.1 }); av.haz(C.esquiva, { cruce: 0.1 }); cam.ve({ a: [0.8, 3, 0], w: 7, h: 6.4, giro: 0, alto: -18 }, 0.5); yield 0.35; fx.propulsor(); fx.boom(); cam.sacude = 0.8; this.echa('humo', [0, 0.1, 0], { n: 20, vel: 6, arriba: 0.3, tam: 0.5, vida: 0.7, c: this.set.polvo }); h.haz(C.vueloPuno, { cruce: 0.1 }); av.haz(C.vuelaHada, { cruce: 0.1 }); const x0 = av.position.clone(); this.lineas(1, 0.7); yield this.d.pasa(0.6, (k) => { h.position.y = 12 * k; av.position.y = x0.y + 12 * k; }, 'e');
    yield* this.vuelo(h, c); yield* [() => this.meteoro(h, c), () => this.rescate(h, c), () => this.gigante(h, c)][this.vuelta % 3]();
    yield* this.equipoFinal(h);
  }
  private *regalo(a: T.Vector3, b: T.Vector3, c: string[]): Guion { for (let i = 0; i < 16; i++) { const p = a.clone().lerp(b, i / 15); p.y += Math.sin((i / 15) * Math.PI) * 0.9; this.echa('estrella', p, { n: 5, vel: 1.4, tam: 0.22, vida: 0.6, c }); yield 0.04; } }

  /** Vuelo entre rascacielos y nubes. */
  private *vuelo(h: Actor, c: string[]): Guion {
    const { av, cam } = this; const casas = (n: number, z: number, y: number, cs: string[], s: number): Pieza[] => Array.from({ length: n }, (_, i) => { const x = -11 + (i * 23) / n; const a = 5 + az(i + s) * 6; return [{ g: F.caja(1.9, a + 9, 1.8), c: cs[i % cs.length], en: [x, y - 9, z - az(i + s + 4) * 2] as [number, number, number] }, ...Array.from({ length: 9 }, (_, k): Pieza => ({ g: F.caja(0.32, 0.42, 0.06), c: az(k + i * 7) > 0.4 ? '#fff0a8' : '#9ad8ff', brillo: 0.7, en: [x - 0.55 + (k % 3) * 0.55, y + a - 1.1 - Math.floor(k / 3) * 1.1, z + 0.95 - az(i + s + 4) * 2] }))]; }).flat();
    const base = (): Set3 => { const g = new T.Group(); luz({ sombra: '#5a6ad0', clara: '#fffbe8', contra: '#ffffff', suelo: '#a8d8ff', niebla: '#c8e8ff', d: [26, 80] }); g.add(cielo({ c: ['#2a7ae0', '#7ac8f8', '#e8f8ff'], solEn: [0.4, 0.42], solR: 0.08, nubes: 1, nubeS: '#a8c8f0' })); return { g, polvo: ['#ffffff'], piedra: ['#8a9ad0'], frágil: [] }; };
    const s = carretera(base(), casas(9, -13, -3.4, ['#5a7ad8', '#7a6ad0', '#4a9ac8'], 3), [...casas(5, -5.4, -7.4, ['#e8785a', '#f0a84a', '#c85a8a', '#5ab88a'], 20), ...nubes(4, 3.6, -3.6, '#ffffff', 0.8)], 26);
    yield* this.cambia(s, () => { h.visible = av.visible = true; h.position.set(-8, 0.1, -0.5); av.position.set(-10, 0.1, 1.2); h.rotation.set(0, LADO, 0); av.rotation.set(0, LADO, 0); h.haz(C.vueloPuno, { cruce: 0 }); av.haz(C.vueloPuno, { cruce: 0 }); cam.corta({ a: [0, 1.6, 0], w: 8.6, h: 5.4, giro: 20, alto: 6 }); });
    let v = 15; const e1 = this.rastro(h, c, 3); const e2 = this.rastro(av, ['#ffffff', '#ffd84a']); this.siempre((dt, t) => { s.corre(v); s.paso(dt); h.position.y = 0.1 + Math.sin(t * 2.2) * 0.35; av.position.y = 0.1 + Math.sin(t * 2.2 - 0.7) * 0.4; h.rotation.z = Math.sin(t * 1.6) * 0.14; av.rotation.z = Math.sin(t * 1.6 - 0.6) * 0.2; }); this.ruta(new T.Object3D(), [[0, 0, 0], [1, 0, 0]], 0.01);
    fx.turbo(); this.lineas(0.6, 3.6, 'uPlanas'); yield this.d.pasa(0.9, (k) => { h.position.x = -8 + 9 * k; av.position.x = -10 + 8.6 * k; }, 'd'); cam.ve({ a: [0.2, 1.8, 0.4], w: 5.2, h: 3.9, giro: 58, alto: 2 }, 1); yield 1.3;
    // Una pirueta entre nubes
    fx.fiu(); const g1 = this.siempre((dt) => { h.rotation.x += dt * 9; av.rotation.x += dt * 9; }); cam.ve({ a: [0, 1.6, 0], w: 7.4, h: 5, giro: 8, alto: -8 }, 0.6); yield 0.7; g1(); h.rotation.x = av.rotation.x = 0; for (let i = 0; i < 3; i++) this.echa('humo', [2 - i, 1.2, 0.6], { n: 6, vel: 3, dir: V(-1, 0.2), tam: 0.6, vida: 0.8, c: ['#ffffff'] }); yield 0.6; v = 24; fx.propulsor(); yield this.d.pasa(0.45, (k) => { h.position.x = 1 + 10 * k; av.position.x = -1.4 + 11 * k; }, 'e'); e1(); e2(); h.rotation.set(0, 0, 0); av.rotation.set(0, 0, 0);
  }

  /** Un meteoro se acerca: lo devuelven al espacio convertido en fuegos artificiales. */
  private *meteoro(h: Actor, c: string[]): Guion {
    const { av, cam } = this; const roca = objeto([{ g: F.roca(3, 1.9), c: '#7a4a68', grieta: 0.7 }, { g: F.roca(9, 1.0), c: '#9a5a78', en: [1.1, 0.6, 0.4] }, { g: F.roca(14, 0.9), c: '#5a3a58', en: [-1, -0.7, 0.8] }], { grieta: '#ff9a3a' }); this.s.add(roca);
    yield* this.cambia(SETS[0](), () => { roca.position.set(4, 13, -8); h.visible = av.visible = false; cam.corta({ a: [0, 3.4, 0], w: 10, h: 8, giro: 8, alto: -16 }); });
    this.siempre((dt) => { roca.rotation.x += dt * 1.2; roca.rotation.z += dt * 0.7; if (roca.visible) this.echa('humo', roca.position.clone().add(V(0.6, 1.2, -0.8)), { n: 1, vel: 1.6, dir: V(0.3, 1, -0.3), cono: 0.4, tam: 0.9, vida: 0.8, c: ['#ff9a3a', '#ffd84a', '#7a4a68'] }); }); this.di('¡Cuidado, un meteoro!', 'villano', 1.7); fx.propulsor(); cam.sacude = 0.4; yield this.ruta(roca, [[4, 13, -8], [2, 8.4, -3.4], [0, 5.6, -0.4]], 1.7, 'l');
    h.visible = av.visible = true; h.haz(sostiene, { cruce: 0 }); av.haz(sostiene, { cruce: 0 }); h.rotation.set(0, 0.3, 0); av.rotation.set(0, -0.3, 0); fx.turbo(); yield this.d.pasa(0.35, (k) => { h.position.set(-0.8, 3.2 * k - 2, 0.5); av.position.set(1, 3.2 * k - 0.9, 0.7); }, 'd'); fx.boom(); tacto.fuerte(); cam.sacude = 1; this.d.congela(0.1); this.destello('#ffffff', 0.3, 0.9); this.chispazo(V(0, 4, 0.8), 3, c[0]); this.onda(V(0, 4.2, 0.6), 7, 0.6, c[1], cam.c.position.clone());
    // Empujan con toda su fuerza
    cam.ve({ a: [0, 4, 0], w: 5.6, h: 5, giro: -14, alto: -14 }, 0.4); this.lineas(0.8, 1.4); this.di('¡Todos juntos!', 'heroe', 1.3); fx.energia(); this.cada(1.2, 0.08, () => { cam.sacude = 0.5; this.echa('chispa', V((Math.random() - 0.5) * 2, 4, 0.8), { n: 2, vel: 6, tam: 0.5, vida: 0.4, c }); }); const y0 = roca.position.y; yield this.d.pasa(1.3, (k) => { const b = Math.sin(k * 40) * 0.05; roca.position.y = y0 - 0.6 * Math.sin(k * Math.PI * 0.8) + b; h.position.y = 1.2 - 0.6 * Math.sin(k * Math.PI * 0.8) + b; av.position.y = 2.3 - 0.6 * Math.sin(k * Math.PI * 0.8) + b; }, 'l');
    fx.superlaser(); cam.ve({ a: [0, 6, -2], w: 13, h: 11, giro: 0, alto: -30 }, 0.4); const r0 = roca.position.clone(); h.haz(C.directo, { cruce: 0.05 }); av.haz(C.directo, { cruce: 0.05 }); yield this.d.pasa(0.7, (k) => { roca.position.lerpVectors(r0, V(1, 24, -26), k); roca.scale.setScalar(1 - k * 0.6); }, 'e'); roca.visible = false; fx.boom(); this.destello('#fff6c8', 0.5, 1); for (let i = 0; i < 6; i++) { this.cohete((i - 2.5) * 1.8, 7 + (i % 3), -7, c[i % 3]); yield 0.12; } yield 0.6; this.s.remove(roca); yield* this.duelo(h, c); this.di('¡Salvamos la ciudad!', 'heroe', 2); yield 1.6;
  }

  /** El causante del lío sale de debajo de la calle: duelo completo con el poder del héroe. */
  private *duelo(h: Actor, c: string[]): Guion {
    const { cam } = this; const k = this.bestia!; const v = this.vuelta; k.scale.setScalar(1.45); h.haz(C.guardia, { cruce: 0.2 }); h.rotation.set(0, LADO - 0.3, 0); this.av.position.set(-5.4, 0, 1.6); this.av.rotation.set(0, LADO, 0); this.av.haz(C.asombro, { cruce: 0.2 }); this.ruta(h, [[h.position.x, h.position.y, h.position.z], [-3.2, 0, 0]], 0.5, 'e');
    yield* this.surge(k, 3.3, 0, -LADO + 0.6, '¡Un gigante enojado!'); cam.corta({ a: [0, 2.4, 0], w: 11, h: 6.4, giro: 8, alto: 2 }); this.onda([-3.2, 0.07, 0], 6, 0.5, c[0]); yield 0.4;
    yield* this.combate({ actos: (['combo', 'aliento', 'choque'] as const).slice(v % 2, (v % 2) + 2), n: v, remate: [8, 2, 13, 6, 11][Math.floor(v / 3) % 5] }); this.velo.u.uFranja.value = 0; h.haz(C.victoria, { cruce: 0.2 }); this.av.haz(C.brinca, { cruce: 0.2 }); cam.ve({ a: [-3, 1.9, 0.4], w: 6, h: 4.6, giro: -10, alto: 0 }, 0.6); for (let i = 0; i < 5; i++) this.papel(-5 + i, 5, 0.6, 10);
  }

  /** Un gatito quedó en lo más alto y el edificio se tambalea. */
  private *rescate(h: Actor, c: string[]): Guion {
    const { av, cam } = this; const gato = this.gato!; const ventanas = Array.from({ length: 27 }, (_, k): Pieza => ({ g: F.caja(0.4, 0.55, 0.06), c: k % 4 ? '#ffe9a0' : '#8ad8ff', brillo: 0.6, en: [-0.8 + (k % 3) * 0.8, 0.7 + Math.floor(k / 3) * 1.05, 1.27] }));
    const torre = objeto([{ g: F.caja(2.9, 10, 2.5), c: '#e8785a' }, { g: F.caja(3.2, 0.3, 2.8), c: '#ffd08a', en: [0, 10, 0] }, { g: F.cil(0.06, 0.09, 2, 8), c: '#5a5a8a', en: [0.9, 10.2, -0.5] }, { g: F.bola(0.16, 1), c: '#ff4a5a', brillo: 1, en: [0.9, 12.2, -0.5] }, ...ventanas], { escala: 0.5 }); this.s.add(torre);
    yield* this.cambia(SETS[1](), () => { torre.position.set(0.6, -5.4, -1.2); h.visible = av.visible = false; gato.visible = true; gato.position.set(0.4, 4.92, -0.6); gato.rotation.set(0, -0.2, 0); gato.haz(C.asombro); cam.corta({ a: [0.4, 5.6, -0.6], w: 3.4, h: 2.8, giro: 14, alto: 6 }); });
    this.di('¡Un gatito en apuros!', 'villano', 1.8); yield 1; cam.ve({ a: [0.4, 3.6, -0.6], w: 9, h: 7, giro: -10, alto: -10 }, 0.9); yield 0.8; fx.crujido(); cam.sacude = 0.7; const mueve = this.siempre((_, t) => { torre.rotation.z = Math.sin(t * 5) * 0.045; gato.position.x = 0.4 - Math.sin(t * 5) * 0.45; }); yield 0.7;
    // El niño sostiene la torre y el héroe atrapa al gato
    av.visible = true; av.haz(C.empuja, { cruce: 0 }); av.rotation.set(0, LADO, 0); fx.turbo(); yield this.ruta(av, [[-9, 2, 1], [-4, 2.4, 0.2], [-1.55, 2.2, -0.8]], 0.7, 'd'); fx.boom(); tacto.fuerte(); cam.sacude = 0.6; mueve(); torre.rotation.z = 0; this.chispazo(V(-1.2, 3, -0.2), 2, c[0]); this.di('¡Tú puedes!', 'heroe', 1.1); yield 0.5;
    fx.fiu(); gato.haz(C.cae, { cruce: 0.1 }); this.d.camaraLenta(0.5, 1.2); this.ruta(gato, [[0.4, 4.92, -0.6], [1.6, 5.7, 0.6], [2.6, 2.4, 1.4]], 0.9, 's'); h.visible = true; h.rotation.set(0, -LADO, 0); h.haz(C.vueloPuno, { cruce: 0 }); const e = this.rastro(h, c, 3); cam.ve({ a: [1.8, 2.8, 0.8], w: 6, h: 4.6, giro: 6, alto: -4 }, 0.4); yield this.ruta(h, [[10, -0.4, 1.4], [6, -0.2, 1.4], [2.8, 0.1, 1.4]], 0.85, 'l');
    e(); fx.desbloqueo(); fx.campanitas(); h.rotation.set(0, 0, 0); h.haz(C.montaFeliz, { cruce: 0.1 }); h.haz(C.alza, { cruce: 0.15 }); gato.haz(C.brinca, { cruce: 0.1 }); this.chispazo(gato.position.clone(), 2, '#ffd84a'); this.echa('estrella', gato.position.clone(), { n: 30, vel: 6, tam: 0.2, vida: 1.2, g: 2, c }); const g0 = gato.position.clone(); const h0 = h.position.clone(); const a0 = av.position.clone(); av.haz(C.vuelaHada, { cruce: 0.2 }); yield 0.5;
    cam.ve({ a: [1, 1.3, 1.6], w: 5.4, h: 4, giro: -6, alto: 0 }, 0.9); yield this.d.pasa(0.9, (k) => { gato.position.lerpVectors(g0, V(1.2, 0, 2.2), k); h.position.lerpVectors(h0, V(2.6, 0, 1.4), k); av.position.lerpVectors(a0, V(-0.3, 0, 2), k); }, 's'); fx.pisada(); av.rotation.y = 0.5; h.haz(C.saluda, { cruce: 0.2 }); av.haz(C.brinca, { cruce: 0.1 }); gato.haz(C.baila, { cruce: 0.2 }); this.di('¡Gatito a salvo!', 'heroe', 2); fx.fanfarria(); for (let i = 0; i < 4; i++) { this.papel(-1 + i, 4.6, 1.4, 10); yield 0.4; } gato.visible = false; this.s.remove(torre); yield* this.duelo(h, c); this.di('¡Salvamos la ciudad!', 'heroe', 2); yield 1.6;
  }

  /** Un gigante hace berrinche: lo marean a vueltas y descubren que solo tenía sueño. */
  private *gigante(h: Actor, c: string[]): Guion {
    const { av, cam } = this; const k = this.bestia!;
    yield* this.cambia(SETS[0](), () => { h.visible = av.visible = false; k.visible = true; k.position.set(0, 0, -2.4); k.rotation.set(0, 0, 0); k.haz(C.camina(C.GK), { cruce: 0 }); cam.corta({ a: [0, 3, -2], w: 10, h: 8.4, giro: -14, alto: -14 }); });
    this.di('¡Un gigante enojado!', 'villano', 1.8); for (let i = 0; i < 3; i++) { fx.pisada(); cam.sacude = 0.7; this.polvo(i % 2 ? 1 : -1, 10, -1.4); yield 0.45; } k.haz(C.ruge, { cruce: 0.1 }); yield 0.55; fx.rugido(); cam.sacude = 1; this.lineas(1, 0.8); yield 1;
    // Primero un duelo en plena ciudad, con el poder del héroe
    this.velo.u.uFranja.value = 0; k.scale.setScalar(1.45); h.visible = true; h.position.set(-3.2, 9, 0); h.haz(C.cae, { cruce: 0 }); cam.corta({ a: [-0.4, 2.4, 0], w: 11, h: 6.4, giro: 8, alto: 0 }); k.position.set(3.3, 0, 0); k.rotation.y = -LADO + 0.4; fx.fiu(); yield this.d.pasa(0.4, (q) => { h.position.y = 9 * (1 - q); }, 'e'); h.haz(C.aterriza, { cruce: 0 }); fx.boom(); cam.sacude = 0.9; this.onda([-3.2, 0.07, 0], 6, 0.5, c[0]); this.polvo(-3.2, 18); yield 0.6;
    const v = this.vuelta; yield* this.combate({ actos: (['combo', 'choque', 'aliento'] as const).slice(v % 2, (v % 2) + 2), n: v, remate: [2, 11, 8, 6, 13][Math.floor(v / 3) % 5], cae: false }); k.scale.setScalar(1.9); yield* this.iris(true); this.limpiaEfectos(); k.position.set(0, 0, -2.4); k.rotation.set(0, 0, 0); k.haz(C.ruge, { cruce: 0 }); h.visible = false; cam.corta({ a: [0, 3, -2], w: 10, h: 8.4, giro: -14, alto: -14 }); this.d.corre(this.iris(false)); yield 0.5; fx.rugido(); cam.sacude = 0.8; yield 0.5;
    // Dan vueltas a su alrededor dejando un lazo de luz
    k.haz(C.guardiaK, { cruce: 0.3 }); h.visible = av.visible = true; h.haz(C.vueloPuno, { cruce: 0 }); av.haz(C.vueloPuno, { cruce: 0 }); fx.turbo(); this.di('¡A darle vueltas!', 'heroe', 1.4); cam.ve({ a: [0, 3, -2], w: 10.5, h: 8.4, giro: 12, alto: 6 }, 0.6);
    const orbita = (a: Actor, f: number, y: number) => this.siempre((_, t) => { const w = Math.min(9, 4 + t * 2.4); const g = f + t * w * 0.62; const R = 3.1; a.position.set(Math.cos(g) * R, y + Math.sin(t * 2) * 0.9, -2.4 + Math.sin(g) * R); a.rotation.set(0, -g + Math.PI, 0); }); const o1 = orbita(h, 0, 1.6); const o2 = orbita(av, Math.PI, 1.2); const e1 = this.rastro(h, c, 4); const e2 = this.rastro(av, ['#ffd84a', '#ffffff'], 4); this.cada(3, 0.4, () => fx.fiu());
    yield 1.3; this.siempreHasta(1.6, (dt) => { k.rotation.y += dt * 7; }); yield 1.7; o1(); o2(); e1(); e2(); k.rotation.y = 0; k.haz(C.mareado, { cruce: 0.2 }); fx.boing(); fx.boom(); cam.sacude = 0.8; this.polvo(0, 24, -1.6, 0.9); this.onda([0, 0.07, -2.4], 8, 0.7, c[0]);
    h.position.set(-3, 0, 0.6); av.position.set(2.6, 0, 1); h.rotation.set(0, 0.6, 0); av.rotation.set(0, -0.6, 0); h.haz(C.victoria, { cruce: 0.1 }); av.haz(C.brinca, { cruce: 0.1 }); for (let i = 0; i < 6; i++) this.echa('estrella', V(Math.cos(i) * 1, 5.2, -2.4 + Math.sin(i)), { n: 3, vel: 1, tam: 0.3, vida: 1.6, c: ['#ffe14a', '#ffffff'] }); yield 1.1; this.di('¡Solo tenía sueño!', 'heroe', 2.2); fx.campanitas(); cam.ve({ a: [0, 2.2, -1], w: 8.6, h: 6.4, giro: -6, alto: -4 }, 1); yield 2.1; k.visible = false;
  }
  private siempreHasta(d: number, f: (dt: number) => void) { const q = this.siempre(f); this.d.luego(d, q); }

  /** El equipo completo posa en la azotea. */
  private *equipoFinal(h: Actor): Guion {
    const { av, cam } = this; const [a, b] = this.equipo;
    yield* this.cambia(azotea(), () => { h.visible = av.visible = true; h.position.set(-1.1, 0, -0.4); h.rotation.set(0, 0.2, 0); av.position.set(0.6, 0, 1); av.rotation.set(0, -0.1, 0); av.scale.setScalar(0.72); h.haz(C.guardia); av.haz(C.saluda); cam.corta({ a: [0, 2.2, 0], w: 8, h: 6, giro: 16, alto: -10 }); }); cam.ve({ a: [0, 1.7, 0], w: 7, h: 5.4, giro: -6, alto: -6 }, 2.6);
    for (const [i, q] of [a, b].entries()) { q.visible = true; q.rotation.set(0, i ? -0.35 : 0.35, 0); q.haz(C.cae); const x = i ? 2.9 : -3.1; fx.fiu(); yield this.d.pasa(0.35, (k) => q.position.set(x, 9 * (1 - k), -0.9), 'e'); q.haz(C.aterriza, { cruce: 0 }); fx.pisada(); cam.sacude = 0.5; this.onda([x, 0.07, -0.9], 4, 0.5, HEROES[(this.n + (i ? 7 : 3)) % HEROES.length][2][0]); this.polvo(x, 8, -0.9); yield 0.3; }
    yield 0.4; for (const q of [h, a, b]) q.haz(C.victoria, { cruce: 0.1 }); this.d.luego(1.3, () => { for (const q of [h, a, b]) q.haz(C.saluda, { cruce: 0.3 }); }); yield* this.celebra('¡Qué gran equipo!', 0.2, 0, 6.6);
  }
}
