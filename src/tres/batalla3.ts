import * as T from 'three';
import { fx } from '../audio/efectos';
import { tacto } from '../core/haptica';
import { Actor, type Clip } from './actor';
import * as C from './clips';
import { Aura, Estela, Rayo, Relampago } from './efectos3';
import { SETS, type Salida, type Set3 } from './escenarios';
import { epilogo, vendar } from './epilogo';
import { molde } from './modelo';
import { Escena3 } from './nucleo';

type Guion = Generator<number, void, void>;
const V = (x: number, y: number, z = 0) => new T.Vector3(x, y, z);
const FRENTE = Math.PI / 2;
export interface Duelo { robot: number; kaiju: number; lugar: number; remate: number; pelea: number }

/** Actúa sin mover al personaje de su base de reposo. */
export abstract class Pelea extends Escena3 {
  robot!: Actor; kaiju!: Actor; luzR = '#7ff0ff'; luzK = '#ff7a1f';
  protected set!: Set3;
  protected aura!: Aura; protected estela!: Estela; protected rayoR!: Rayo; protected rayoK!: Rayo; protected bolts!: Relampago[];
  /** Golpes propios de quien pelea; si no hay, usa los del robot. */
  protected golpes: Clip[] | null = null;
  private tiembla = 0;
  protected async cargaPelea(o: Duelo) {
    const [a, b] = await Promise.all([molde(`robot${o.robot}`), molde(`kaiju${o.kaiju}`)]);
    const robot = new Actor(a); const kaiju = new Actor(b, { grueso: 0.003 }); robot.scale.setScalar(1.12); kaiju.scale.setScalar(1.34); robot.visible = kaiju.visible = false; this.s.add(robot, kaiju);
    this.enfrenta(robot, kaiju, (a.cab as unknown as { luz: string }).luz, b.cab.grieta ?? '#ff7a1f');
  }
  /** Prepara un duelo entre dos personajes cualquiera, con sus colores de energía. */
  protected enfrenta(r: Actor, k: Actor, luzR: string, luzK: string) {
    this.robot = r; this.kaiju = k; this.luzR = luzR; this.luzK = luzK;
    this.aura = new Aura(this.luzR); this.estela = new Estela(this.luzR); this.rayoR = new Rayo(this.luzR); this.rayoK = new Rayo(this.luzK);
    this.bolts = Array.from({ length: 5 }, () => new Relampago(this.luzR));
    this.s.add(this.aura, this.estela, this.rayoR, this.rayoK, ...this.bolts);
  }
  /** Si alguien más ya mueve a este personaje en cada cuadro. */
  protected yaAnda(_a: Actor) { return false; }
  protected vivePelea(dt: number) {
    if (!this.robot) { if (this.kaiju) this.kaiju.u.uDestello.value = Math.max(0, this.kaiju.u.uDestello.value - dt * 7); return; }
    for (const a of [this.robot, this.kaiju]) if (a.visible && !this.yaAnda(a)) a.paso(dt);
    this.robot.updateMatrixWorld(true);
    if (this.robot.h.arma) this.estela.paso(this.robot.donde('arma', 0, 0, 0.45), this.robot.donde('arma', 0, 0, 1.75));
    this.aura.position.copy(this.robot.position); this.aura.scale.set(1.9, 4.6, 1.9);
    for (const a of [this.robot, this.kaiju]) { a.u.uDestello.value = Math.max(0, a.u.uDestello.value - dt * 7); a.temblor = Math.max(0, a.temblor - dt * 2.4); }
    this.tiembla = Math.max(0, this.tiembla - dt);
    // Los edificios empujados se ladean, caen y levantan polvo
    for (const e of this.set?.frágil ?? []) {
      const v = e.userData.v as number | undefined; if (!v) continue;
      e.rotation.x -= v * dt; e.rotation.z += v * dt * 0.7 * Math.sin(e.position.x * 9); e.position.y -= v * dt * 0.35; e.userData.v = v + dt * 3.2 * v;
      if (e.rotation.x < -0.5 || (v < 0.4 && e.rotation.x < -0.09)) { e.userData.v = 0; this.echa('humo', [e.position.x, 0.3, e.position.z + 0.8], { n: 9, vel: 4, arriba: 0.5, abre: [1, 0.3, 0.3], tam: 0.7, vida: 0.9, c: this.set.polvo }); fx.pisada(); }
    }
  }
  /** Mueve a un personaje por el piso en `d` segundos. */
  protected va(a: Actor, x: number, d: number, c: 's' | 'e' | 'd' | 'l' = 's', z = 0) { const x0 = a.position.x; const z0 = a.position.z; return this.d.pasa(d, (k) => { a.position.x = x0 + (x - x0) * k; a.position.z = z0 + (z - z0) * k; }, c); }
  /** Todo lo que pasa cuando un golpe conecta. */
  protected conecta(quien: Actor, en: T.Vector3, fuerza = 1, color = '#ffe14a') {
    fx.boom(); if (fuerza > 0.8) fx.pieza(); tacto[fuerza > 1 ? 'fuerte' : 'medio']();
    this.d.congela(0.05 + 0.05 * fuerza); this.cam.sacude = Math.min(1, 0.45 + fuerza * 0.4);
    quien.u.uDestello.value = 0.9; quien.temblor = 0.8 * fuerza;
    this.chispazo(en, 1.5 + fuerza, color);
    const lado = V(quien === this.kaiju ? 1 : -1, 0.45);
    this.echa('chispa', en, { n: 14 + 8 * fuerza, vel: 13, dir: lado, cono: 1.6, tam: 0.7, vida: 0.4, c: [color, '#ffffff'], roce: 4 });
    this.echa('humo', en, { n: 5, vel: 3, tam: 0.45, vida: 0.5, c: ['#ffffff', '#ffe9c0'] });
    if (quien === this.kaiju) this.echa('roca', en, { n: 5, vel: 6, dir: lado, tam: 0.18, vida: 1.3, g: 16, roce: 0.3, c: this.set.piedra });
    if (fuerza >= 1) { this.d.corre(this.impacto()); this.onda(en, 3.2 * fuerza, 0.4, color, this.cam.c.position.clone()); }
  }
  protected polvo(x: number, n = 12, z = 0, tam = 0.6) { this.echa('humo', [x, 0.15, z], { n, vel: 5.5, arriba: 0.22, abre: [0.5, 0.05, 0.3], tam, vida: 0.85, c: this.set.polvo, roce: 3 }); this.echa('roca', [x, 0.2, z], { n: Math.ceil(n / 3), vel: 5.5, arriba: 1, tam: 0.16, vida: 1.2, g: 15, roce: 0.2, c: this.set.piedra }); }
  protected pisa(a: Actor, k = 0.5) { fx.pisada(); this.cam.sacude = Math.max(this.cam.sacude, k); this.polvo(a.position.x, 5, 0.3, 0.35); }

  /** Los dos en cuadro. */
  protected plano(giro = 0, extra = 0): Parameters<Escena3['cam']['corta']>[0] { const m = (this.robot.position.x + this.kaiju.position.x) / 2; const w = Math.abs(this.kaiju.position.x - this.robot.position.x); return { a: [m, 1.95, 0], w: w + 5.2 + extra, h: 5.4 + extra * 0.5, giro, alto: 5 }; }

  // ── Llegadas ──
  private *llegaKaiju(o: Duelo): Guion {
    const k = this.kaiju; k.position.set(3.4, 0, 0); k.rotation.y = -FRENTE + 0.5; k.visible = true;
    const modo = o.pelea % 4;
    this.cam.corta({ a: [3.2, 1.2, 0], w: 6, h: 4.6, giro: 26, alto: -2 });
    if (modo === 0) { // brota del piso
      k.position.y = -4.6; k.haz(C.ruge);
      for (let i = 0; i < 3; i++) { fx.pisada(); this.cam.sacude = 0.5 + i * 0.12; this.echa('roca', [3.4, 0.1, 0], { n: 7, vel: 7, arriba: 1.2, abre: [1.3, 0, 0.7], tam: 0.26, vida: 1.2, g: 16, roce: 0.2, c: this.set.piedra }); this.polvo(3.4, 7); yield 0.34; }
      fx.boom(); this.cam.sacude = 1; this.polvo(3.4, 20, 0, 0.9); this.d.pasa(0.5, (x) => { k.position.y = -4.6 * (1 - x); }, 'r'); yield 0.35;
    } else if (modo === 1) { // cae como meteoro
      k.position.set(12, 13, -3); k.haz({ c: [[0, { gira: [0, 0, 0], cad: [0, -0.2, 0], inc: [50, 0, 0], bD: [90, 0, 0], cD: [120], bI: [90, 0, 0], cI: [120], pD: [0, 0.4, 0.3], pI: [0, 0.4, 0.3] }], [0.8, { gira: [-720, 0, 0], inc: [50, 0, 0], bD: [90, 0, 0], cD: [120], bI: [90, 0, 0], cI: [120], pD: [0, 0.4, 0.3], pI: [0, 0.4, 0.3] }, 'l']] });
      fx.fiu(); const f = this.d.pasa(0.75, (x) => { k.position.set(12 - 8.6 * x, 13 * (1 - x), -3 * (1 - x)); this.echa('humo', k.position.clone().add(V(0, 1.4)), { n: 2, vel: 1, tam: 0.7, vida: 0.5, c: ['#ff9a3a', '#ffd86a', '#ff5a2a'] }); }, 'e'); yield f;
      fx.boom(); this.cam.sacude = 1; this.destello('#ffffff', 0.25, 0.8); this.onda([3.4, 0.08, 0], 6, 0.6, '#ffd86a'); this.polvo(3.4, 26, 0, 1); k.haz(C.ruge); yield 0.2;
    } else if (modo === 2) { // salta desde el horizonte
      k.position.set(9, 0, -26); k.haz(C.camina(C.GK, 0.6), {}); this.cam.corta({ a: [6, 2, -10], w: 9, h: 6, giro: 8, alto: 2 });
      for (let i = 0; i < 2; i++) { this.va(k, 8, 0.45, 'l', -22 + i * 3); yield 0.45; fx.pisada(); this.cam.sacude = 0.5; }
      k.haz(C.mortal, { vel: 0.9 }); const x0 = k.position.x; const z0 = k.position.z; fx.fiu(); this.cam.ve({ a: [3.2, 1.6, 0], w: 6.4, h: 5, giro: 22, alto: 0 }, 0.7);
      yield this.d.pasa(0.78, (x) => { k.position.set(x0 + (3.4 - x0) * x, Math.sin(x * Math.PI) * 4.5, z0 * (1 - x)); }, 'l'); fx.boom(); this.cam.sacude = 1; this.polvo(3.4, 22, 0, 0.9); this.onda([3.4, 0.08, 0], 5, 0.5, '#ffffff'); yield 0.25;
    } else { // camina entre los edificios derribando lo que estorba
      k.position.x = 10; k.haz(C.camina(C.GK, 0.72), {}); this.va(k, 3.4, 1.45, 'l');
      for (let i = 0; i < 4; i++) { yield 0.36; this.pisa(k, 0.6); }
      yield 0.05;
    }
    // Rugido con el nombre en pantalla
    k.rotation.y = -FRENTE + 0.75; k.haz(C.ruge); k.u.uEnergia.value = 0.6;
    this.cam.corta({ a: [3.35, 2.55, 0.2], w: 3.6, h: 3.4, giro: -8, alto: -4 }); this.cam.ve({ a: [3.35, 2.7, 0.2], w: 3, h: 2.9, giro: -4, alto: -5, lado: -5 }, 1.6);
    const nom = (k.cab as unknown as { nombre: string }).nombre;
    yield 0.5; fx.rugido(); tacto.fuerte(); this.cam.sacude = 0.9; this.lineas(1, 1.2);
    this.alLetrero({ t: nom, clase: 'villano' }); this.alDecir(`¡Cuidado! ¡Es ${nom}!`);
    for (let i = 0; i < 3; i++) { this.onda(k.donde('mandibula', 0, 0, 0.5), 3 + i, 0.55, '#ffffff', this.cam.c.position.clone()); yield 0.24; }
    yield 0.85; this.alLetrero(null); k.haz(C.guardiaK); k.u.uEnergia.value = 0; k.rotation.y = -FRENTE + 0.35;
  }
  private *llegaRobot(o: Duelo): Guion {
    const r = this.robot; r.visible = true; r.rotation.y = FRENTE - 0.4;
    r.position.set(-3.2, 12, 0); r.haz(C.cae); fx.propulsor();
    this.cam.corta({ a: [-3.2, 5.5, 0], w: 4, h: 5, giro: -14, alto: -12 }); this.cam.ve({ a: [-3.2, 1.3, 0], w: 4.4, h: 4, giro: -20, alto: -2 }, 0.55, 'e'); this.lineas(0.8, 0.6, 'uPlanas');
    const f = this.d.pasa(0.55, (x) => { r.position.y = 12 * (1 - x); this.echa('chispa', r.position.clone().add(V(0, 3)), { n: 2, vel: 9, dir: V(0, 1), cono: 0.3, tam: 0.8, vida: 0.3, c: [this.luzR, '#ffffff'] }); }, 'e'); yield f;
    fx.boom(); fx.pieza(); tacto.fuerte(); this.cam.sacude = 1; r.haz(C.aterriza, { cruce: 0 }); this.polvo(-3.2, 24, 0, 0.8); this.onda([-3.2, 0.06, 0], 5, 0.5, this.luzR);
    yield 0.95; fx.energia(); r.u.uEnergia.value = 1.6; this.d.pasa(1.4, (x) => { r.u.uEnergia.value = 1.6 * (1 - x); });
    this.chispazo(r.donde('ojos', 0, 0, 0.12), 0.75, this.luzR, 0.35);
    const nom = (r.cab as unknown as { nombre: string }).nombre; this.alLetrero({ t: nom, clase: 'heroe' }); this.alDecir(`¡Al ataque, ${nom}!`);
    this.cam.ve({ a: [-3.1, 1.9, 0], w: 3.4, h: 3.3, giro: 18, alto: -3, lado: 4 }, 0.9); yield 1.15; this.alLetrero(null); r.haz(C.guardia); r.rotation.y = FRENTE - 0.3; void o;
  }

  // ── Intercambios ──
  /** El kaiju lanza un zarpazo, el robot lo esquiva y contesta con un combo. */
  protected *esquivaYCombo(n: number): Guion {
    const { robot: r, kaiju: k } = this; this.cam.corta(this.plano(-6)); this.cam.ve(this.plano(5, -1.6), 1.6);
    k.haz(C.corre(0.5)); this.va(k, 1.15, 0.45, 'e'); r.haz(C.guardia); yield 0.42; this.pisa(k);
    k.haz(C.zarpazo); fx.aletazo(); yield 0.22; r.haz(n % 2 ? C.esquiva : C.mortal, { cruce: 0.06 }); fx.fiu();
    if (n % 2 === 0) { const x0 = r.position.x; this.d.pasa(0.8, (x) => { r.position.x = x0 + (3.5 - x0) * x; }, 'l'); yield 0.45; this.lineas(0.6, 0.4); yield 0.45; r.rotation.y = -FRENTE + 0.3; k.rotation.y = FRENTE - 0.35; this.va(k, 0.9, 0.2); k.haz(C.guardiaK); yield 0.18; this.polvo(3.5, 8); } else { yield 0.42; }
    const s = Math.sign(k.position.x - r.position.x) || 1; const golpes: Clip[] = this.golpes ?? (n % 3 === 0 ? [C.directo, C.reves, C.gancho] : n % 3 === 1 ? [C.patada, C.directo, C.tajo] : [C.reves, C.directo, C.patada]);
    for (const [i, g] of golpes.entries()) {
      const u = i === golpes.length - 1; this.va(r, k.position.x - s * 2.1, 0.16, 'd'); r.haz(g, { cruce: 0.06, vel: 1.12 }); if (g === C.tajo || g === C.reves) this.estela.activa = true;
      if (u) this.cam.ve({ ...this.plano(-10 * s, -2.6), lado: 6 * s }, 0.25);
      yield (C.IMPACTO.get(g) ?? 0.3) / 1.12; this.conecta(k, k.donde(u ? 'cabeza' : 'pecho', 0, u ? 0.4 : 0.25, 0.5), u ? 1.1 : 0.6, i % 2 ? this.luzR : '#ffe14a'); k.haz(C.golpeado, { cruce: 0.03 }); this.va(k, k.position.x + s * (u ? 1.7 : 0.45), u ? 0.4 : 0.18, 'd');
      yield u ? 0.35 : 0.2; this.estela.activa = false;
    }
    this.polvo(k.position.x, 10); yield 0.35; yield* this.separa();
  }
  /** Aliento del kaiju contra la guardia del robot, que lo devuelve. */
  protected *aliento(): Guion {
    const { robot: r, kaiju: k } = this; this.cam.corta({ a: [k.position.x - 0.4, 2.7, 0], w: 4, h: 3.6, giro: -40, alto: 0 }); this.cam.ve({ a: [k.position.x - 0.5, 2.7, 0], w: 3, h: 2.9, giro: -46, alto: -2 }, 0.9);
    k.haz(C.cargaRayo); fx.energia(); this.d.pasa(0.95, (x) => { k.u.uEnergia.value = x * 1.4; });
    for (let i = 0; i < 9; i++) { const b = k.donde('mandibula', 0, 0.12, 0.5); const de = b.clone().add(V((Math.random() - 0.5) * 3, (Math.random() - 0.3) * 2.4, (Math.random() - 0.5) * 2)); this.echa('chispa', de, { n: 2, vel: 7, dir: b.sub(de).normalize(), cono: 0.1, tam: 0.6, vida: 0.32, c: [this.luzK, '#ffffff'], roce: 0 }); yield 0.105; }
    this.cam.corta(this.plano(8)); this.cam.ve(this.plano(-4, -1), 1.5); r.haz(C.cubre); fx.superlaser(); fx.aliento(); this.destello(this.luzK, 0.2, 0.5);
    this.rayoK.ancho = 0.42; this.d.pasa(0.16, (x) => { this.rayoK.k = x; }, 'd');
    const x0 = r.position.x; const fin = this.t + 1.35;
    while (this.t < fin) { const p = r.donde('pecho', 0, 0.2, 0.75); this.rayoK.pon(k.donde('mandibula', 0, 0.14, 0.32), p, this.t); r.position.x = x0 - (1.35 - (fin - this.t)) * 0.75; r.temblor = 0.5; this.cam.sacude = Math.max(this.cam.sacude, 0.42); this.echa('chispa', p, { n: 3, vel: 12, dir: V(-0.5, 0.5), cono: 2.4, tam: 0.7, vida: 0.32, c: [this.luzK, '#ffffff', '#ffe14a'] }); if (Math.random() < 0.4) this.polvo(r.position.x + 0.3, 2, 0.3, 0.35); yield 0.016; }
    // Lo abre de un tajo
    r.haz(C.reves, { cruce: 0.05 }); this.estela.activa = true; fx.fiu(); yield 0.3; fx.boom(); this.d.congela(0.1); this.d.corre(this.impacto(this.luzK)); this.rayoK.k = 0; this.rayoK.visible = false; this.lineas(0.9, 0.5); this.chispazo(r.donde('pecho', 0, 0.3, 1.2), 2.6, this.luzK); this.echa('humo', r.donde('pecho', 0, 0.3, 1.2), { n: 14, vel: 6, tam: 0.6, vida: 0.7, c: ['#ffffff', this.luzK] });
    k.u.uEnergia.value = 0; k.haz(C.guardiaK); yield 0.4; this.estela.activa = false; r.haz(C.guardia); yield 0.25;
  }
  /** Fuerza contra fuerza: chocan los puños y la onda los separa. */
  protected *choque(): Guion {
    const { robot: r, kaiju: k } = this; this.cam.corta(this.plano(0, 2)); this.cam.ve({ a: [0.1, 1.8, 0], w: 5.4, h: 4.2, giro: -12, alto: 1 }, 0.55, 'e'); this.lineas(0.9, 0.7, 'uPlanas');
    r.haz(C.corre(0.32)); k.haz(C.corre(0.42)); fx.turbo(); this.va(r, -1.1, 0.5, 'e'); this.va(k, 1.35, 0.5, 'e'); yield 0.3; r.haz(C.directo, { cruce: 0.05 }); k.haz(C.zarpazo, { cruce: 0.05, vel: 1.9 }); yield 0.26;
    const p = V(0.12, 1.75, 0.3); this.d.congela(0.16); fx.boom(); fx.forja(); tacto.fuerte(); this.d.corre(this.impacto()); this.cam.sacude = 1; this.destello('#ffffff', 0.25, 0.7);
    this.onda(p, 7, 0.6, '#ffffff', this.cam.c.position.clone()); this.onda([0, 0.06, 0], 8, 0.7, this.luzR); this.chispazo(p, 3.4, '#ffe14a', 0.4); this.polvo(0, 24, 0, 0.8); this.set.frágil.forEach((e) => { e.userData.v = 0.15; });
    for (let i = 0; i < 14; i++) { r.temblor = k.temblor = 0.7; this.cam.sacude = Math.max(this.cam.sacude, 0.4); this.echa('chispa', p, { n: 5, vel: 13, tam: 0.6, vida: 0.3, c: ['#ffe14a', this.luzR, this.luzK] }); yield 0.05; }
    fx.boom(); r.haz(C.golpeado, { cruce: 0.05 }); k.haz(C.golpeado, { cruce: 0.05 }); this.va(r, -3.4, 0.5, 'd'); this.va(k, 3.5, 0.5, 'd'); this.cam.ve(this.plano(4, 1), 0.5, 'd'); for (let i = 0; i < 5; i++) { this.polvo(r.position.x + 0.3, 2, 0.2, 0.4); this.polvo(k.position.x - 0.3, 2, 0.2, 0.4); yield 0.09; } r.haz(C.guardia); k.haz(C.guardiaK); yield 0.2;
  }
  /** El kaiju toma ventaja: coletazo, robot al suelo y despertar. */
  protected *apuros(): Guion {
    const { robot: r, kaiju: k } = this; this.cam.corta(this.plano(-4)); k.haz(C.corre(0.46)); this.va(k, r.position.x + 2.7, 0.5, 'e'); yield 0.46; k.haz(C.coletazo); fx.aletazo(); yield 0.6;
    this.conecta(r, r.donde('pecho', 0, 0.2, 0.4), 1.1, this.luzK); r.haz(C.golpeado, { cruce: 0.03 }); const x0 = r.position.x; this.d.pasa(0.5, (x) => { r.position.x = x0 - 2.2 * x; r.position.y = Math.sin(x * Math.PI) * 0.9; }, 'l'); this.cam.ve({ a: [x0 - 1.9, 1.6, 0], w: 5, h: 4, giro: 6, alto: 2 }, 0.5); yield 0.48; r.haz(C.rodilla, { cruce: 0.08 }); this.polvo(r.position.x, 14); fx.pisada(); this.cam.sacude = 0.8; yield 0.85;
    // La luz regresa a los ojos
    this.cam.corta({ a: [r.position.x + 0.1, 2.0, 0.2], w: 2.7, h: 2.5, giro: 38, alto: -4 }); this.cam.ve({ a: [r.position.x + 0.1, 2.0, 0.2], w: 2.1, h: 1.9, giro: 34, alto: -6 }, 0.8); yield 0.35; fx.energia(); r.u.uEnergia.value = 2; this.chispazo(r.donde('ojos', 0, 0, 0.2), 0.8, this.luzR, 0.4); yield 0.45;
    r.haz(C.despierta); this.cam.corta({ a: [r.position.x, 1.8, 0], w: 5, h: 5, giro: 14, alto: -7 }); this.cam.ve({ a: [r.position.x, 2.2, 0], w: 6, h: 5.6, giro: -14, alto: -8 }, 1.9); this.alDecir('¡Energía al máximo!');
    for (let i = 0; i < 7; i++) { this.echa('roca', [r.position.x, 0.1, 0], { n: 2, vel: 1.4, arriba: 1, abre: [1.6, 0, 1], tam: 0.15, vida: 1.1, g: -3, roce: 0.2, c: this.set.piedra, rebota: false }); this.cam.sacude = Math.max(this.cam.sacude, 0.35); yield 0.1; }
    fx.boom(); fx.propulsor(); this.d.corre(this.impacto(this.luzR)); this.destello(this.luzR, 0.35, 0.8); this.onda([r.position.x, 0.08, 0], 7, 0.6, this.luzR); this.polvo(r.position.x, 20, 0, 0.8); this.d.pasa(0.25, (x) => { this.aura.fuerza = x; }, 'd'); this.lineas(1, 1.1); this.cam.sacude = 1;
    for (let i = 0; i < 9; i++) { this.echa('chispa', [r.position.x, 0.4, 0], { n: 5, vel: 9, dir: V(0, 1), cono: 0.35, abre: [1.2, 0.3, 0.8], tam: 0.7, vida: 0.5, c: [this.luzR, '#ffffff'] }); yield 0.11; }
    this.va(k, 3.2, 0.01); k.haz(C.guardiaK);
  }
  protected *separa(): Guion {
    const { robot: r, kaiju: k } = this;
    if (r.position.x > k.position.x) { r.haz(C.mortal, { cruce: 0.08 }); fx.fiu(); const x0 = r.position.x; this.cam.ve({ a: [0, 1.95, 0], w: 11.6, h: 5.6, alto: 5 }, 0.8); this.d.pasa(0.82, (x) => { r.position.x = x0 + (-3.2 - x0) * x; }, 'l'); yield 0.5; r.rotation.y = FRENTE - 0.3; yield 0.35; this.polvo(-3.2, 9); }
    else { r.haz(C.guardia); this.va(r, -3.2, 0.4, 'd'); yield 0.2; }
    k.rotation.y = -FRENTE + 0.35; k.haz(C.guardiaK); this.va(k, 3.2, 0.35); yield 0.4;
  }

  // ── Remates ──
  protected *carga(texto: string): Guion {
    const r = this.robot; const k = this.kaiju; r.position.set(-3.6, 0, 0); r.rotation.y = FRENTE - 0.3; k.position.set(3.3, 0, 0); k.rotation.y = -FRENTE + 0.35; k.haz(C.guardiaK);
    this.alLetrero({ t: texto, clase: 'ataque' }); this.alDecir(texto); this.lineas(0.9, 1);
  }
  protected remates(): [string, () => Guion][] {
    const r = this.robot; const k = this.kaiju; const yo = this; // eslint-disable-line @typescript-eslint/no-this-alias
    const rayo = function* (w: number): Guion {
      r.haz(C.canon); fx.energia(); yo.cam.corta({ a: [-3.4, 1.7, 0], w: 4.4, h: 4, giro: 30, alto: -2 }); yo.cam.ve({ a: [-3.3, 1.7, 0], w: 3.6, h: 3.3, giro: 38, alto: -3 }, 0.95);
      for (let i = 0; i < 9; i++) { const c = r.donde('mano_i', 0, 0, 0.1); const a = Math.random() * 6.3; const de = c.clone().add(V(Math.cos(a) * 1.7, Math.sin(a) * 1.7, Math.random() - 0.5)); yo.echa('chispa', de, { n: 2, vel: 6, dir: c.sub(de).normalize(), cono: 0.1, tam: 0.6, vida: 0.3, c: [yo.luzR, '#ffffff'], roce: 0 }); yield 0.108; }
      yo.cam.corta({ a: [0, 2, 0], w: 12, h: 5.4, giro: -10, alto: 4 }); yo.cam.ve({ a: [0.6, 2, 0], w: 10.6, h: 5, giro: 6, alto: 2 }, 1.4); fx.superlaser(); yo.destello('#ffffff', 0.25, 0.8); yo.rayoR.ancho = w; yo.d.pasa(0.12, (x) => { yo.rayoR.k = x; }, 'd'); const fin = yo.t + 1.3; k.haz(C.golpeado);
      while (yo.t < fin) { const a = r.donde('mano_i', 0, 0, 0.35).lerp(r.donde('mano_d', 0, 0, 0.35), 0.5); const b = k.donde('pecho', 0, 0.4, 0.4); yo.rayoR.pon(a, b, yo.t); yo.cam.sacude = Math.max(yo.cam.sacude, 0.6); k.temblor = 1; k.u.uDestello.value = 0.35; k.position.x = 3.3 + (1.3 - (fin - yo.t)) * 0.9; yo.echa('chispa', b, { n: 4, vel: 15, dir: V(0.6, 0.4), cono: 2.4, tam: 0.8, vida: 0.35, c: [yo.luzR, '#ffffff'] }); if (Math.random() < 0.35) yo.polvo(k.position.x - 0.4, 2, 0.3, 0.4); yield 0.016; }
      yo.d.pasa(0.12, (x) => { yo.rayoR.k = 1 - x; }); yield 0.1; yo.rayoR.k = 0; yo.rayoR.visible = false;
    };
    const cruza = function* (golpe: Clip, clip: Clip): Guion { // atraviesa al rival a toda velocidad
      r.haz(clip); yo.cam.corta({ a: [-2, 1.8, 0], w: 6, h: 4.4, giro: 20, alto: 0 }); yield 0.35; fx.turbo(); yo.lineas(1, 0.6, 'uPlanas'); yo.cam.ve({ a: [1.4, 1.9, 0], w: 9, h: 5, giro: -8, alto: 2 }, 0.45); yo.estela.activa = true; yo.va(r, 1.2, 0.34, 'e'); yield 0.22; r.haz(golpe, { cruce: 0.05 }); yield 0.18; yo.conecta(k, k.donde('pecho', 0, 0.4, 0.3), 1.6, yo.luzR); yo.va(r, 6.6, 0.4, 'd'); k.haz(C.golpeado); yield 0.35; yo.estela.activa = false; yo.d.camaraLenta(0.35, 0.8);
    };
    const cielo = function* (hace: () => Guion): Guion { r.haz(C.mortal, { vel: 0.9 }); fx.propulsor(); yo.cam.ve({ a: [-1.4, 4.6, 0], w: 8, h: 6, giro: -6, alto: -10 }, 0.5); yo.d.pasa(0.5, (x) => { r.position.y = 5.6 * x; r.position.x = -3.6 + 1.6 * x; }, 'd'); yield 0.5; yield* hace(); };
    const proyectil = function* (hacer: (o: T.Object3D) => void, dur: number, alto = 0): Guion { const o = new T.Group(); hacer(o); yo.s.add(o); const a = r.donde('mano_d', 0, 0, 0.6); const b = k.donde('pecho', 0, 0.35, 0); yo.cam.ve({ a: [1.2, 2, 0], w: 9, h: 5, giro: -6, alto: 3 }, dur); yield yo.d.pasa(dur, (x) => { o.position.lerpVectors(a, b, x); o.position.y += Math.sin(x * Math.PI) * alto; o.rotation.z -= 0.6; yo.echa('chispa', o.position.clone(), { n: 2, vel: 4, dir: V(-1, 0), cono: 0.5, tam: 0.7, vida: 0.35, c: [yo.luzR, '#ffffff'] }); }, 'e'); yo.s.remove(o); };
    const bola = (rad: number) => (o: T.Object3D) => { o.add(new T.Mesh(new T.IcosahedronGeometry(rad, 3), new T.MeshBasicMaterial({ color: '#ffffff' }))); const h = new T.Mesh(new T.IcosahedronGeometry(rad * 1.28, 3), new T.MeshBasicMaterial({ color: yo.luzR, side: T.BackSide })); o.add(h); };
    return [
      ['¡Súper rayo!', () => rayo(0.62)],
      ['¡Corte del trueno!', function* () { r.haz(C.alza); fx.energia(); yo.cam.corta({ a: [-3.5, 2.8, 0], w: 5, h: 5, giro: 18, alto: -8 }); yield 0.45; for (let i = 0; i < 8; i++) { const a = r.donde('arma', 0, 0, 1.2); yo.bolts.forEach((b, j) => { b.visible = true; b.pon(a.clone().add(V((j - 2) * 1.6, 7, -1)), a, yo.cam.c, 9, 0.7); }); if (i % 3 === 0) { yo.destello(yo.luzR, 0.12, 0.45); fx.laser(); } yo.cam.sacude = 0.5; yield 0.09; } yo.bolts.forEach((b) => { b.visible = false; }); yield* cruza(C.partir, C.corre(0.3)); }],
      ['¡Puño cometa!', function* () { r.haz(C.despierta, { vel: 1.3 }); yield 0.7; fx.propulsor(); r.haz(C.vueloPuno, { cruce: 0.12 }); yo.cam.corta({ a: [-1, 2, 0], w: 7, h: 4.6, giro: 24, alto: 2 }); yo.lineas(1, 0.8, 'uPlanas'); yo.cam.ve({ a: [1.6, 2, 0], w: 8, h: 4.8, giro: -4, alto: 3 }, 0.55); yo.va(r, 1.0, 0.5, 'e'); for (let i = 0; i < 8; i++) { yo.echa('humo', r.donde('pie_i'), { n: 2, vel: 2, dir: V(-1, 0), tam: 0.4, vida: 0.5, c: ['#ffffff', yo.luzR] }); yield 0.06; } yo.conecta(k, k.donde('pecho', 0, 0.4, 0.4), 1.7, yo.luzR); k.haz(C.golpeado); yo.d.camaraLenta(0.3, 0.7); yo.va(r, 2.0, 0.3, 'd'); yo.va(k, 4.8, 0.4, 'd'); yield 0.35; r.haz(C.guardia); }],
      ['¡Lluvia de misiles!', function* () { r.haz(C.despierta, { vel: 1.2 }); yo.cam.corta({ a: [-3.4, 2.4, 0], w: 5, h: 5, giro: 22, alto: -4 }); yield 0.62; for (let i = 0; i < 12; i++) { const o = new T.Group(); bola(0.17)(o); yo.s.add(o); const a = r.donde('espalda', i % 2 ? 0.4 : -0.4, 0.5, 0); const b = k.donde(i % 3 ? 'pecho' : 'cabeza', (Math.random() - 0.5) * 0.9, Math.random() * 0.6, 0.3); const alt = 3 + Math.random() * 2; fx.fiu(); yo.d.corre((function* () { yield yo.d.pasa(0.75, (x) => { o.position.lerpVectors(a, b, x); o.position.y += Math.sin(x * Math.PI) * alt; o.position.z += Math.sin(x * Math.PI) * (i % 2 ? 1.6 : -1.6); yo.echa('humo', o.position.clone(), { n: 1, vel: 0.4, tam: 0.24, vida: 0.45, c: ['#ffffff', '#ffe2b0'] }); }, 's'); yo.s.remove(o); yo.chispazo(b, 1.6, '#ffb02e'); fx.boom(); yo.cam.sacude = 0.7; k.u.uDestello.value = 0.8; k.haz(C.golpeado, { cruce: 0.04 }); yo.echa('humo', b, { n: 5, vel: 4, tam: 0.6, vida: 0.6, c: ['#ffb02e', '#ff7a2b', '#5a3a4a'] }); })()); if (i === 3) yo.cam.ve({ a: [0.4, 2.8, 0], w: 11, h: 6.4, giro: -8, alto: 2 }, 0.6); yield 0.1; } yield 0.75; yo.conecta(k, k.donde('pecho', 0, 0.4, 0.3), 1.6, '#ffb02e'); }],
      ['¡Tornado galáctico!', function* () { r.haz(C.trompo, { cruce: 0.2 }); fx.turbo(); yo.estela.activa = true; yo.cam.corta(yo.plano(10)); yo.d.pasa(1.5, (x) => { r.position.x = -3.6 + 5.2 * x; }, 'e'); for (let i = 0; i < 18; i++) { yo.echa('humo', [r.position.x, 0.2 + (i % 4) * 0.8, 0], { n: 3, vel: 6, arriba: 0.3, tam: 0.34 + (i % 4) * 0.08, vida: 0.4, c: ['#ffffff', yo.luzR, ...yo.set.polvo] }); yo.cam.sacude = 0.4; yield 0.075; } for (let i = 0; i < 4; i++) { yo.conecta(k, k.donde('pecho', 0, 0.2 * i, 0.4), i === 3 ? 1.6 : 0.5, yo.luzR); k.haz(C.golpeado, { cruce: 0.03 }); yield 0.14; } yo.estela.activa = false; r.haz(C.guardia); }],
      ['¡Mil relámpagos!', function* () { r.haz(C.alza); yo.cam.corta({ a: [-3.4, 2.6, 0], w: 5, h: 5, giro: 16, alto: -8 }); yield 0.5; yo.cam.ve(yo.plano(-6, 1), 0.4); for (let i = 0; i < 16; i++) { yo.bolts.forEach((b, j) => { b.visible = (i + j) % 3 !== 0; const p = k.donde(j % 2 ? 'cabeza' : 'pecho', (j - 2) * 0.35, 0.3, 0); b.pon(p.clone().add(V((j - 2) * 1.5, 8, -2)), p, yo.cam.c, 9, 0.8); }); if (i % 3 === 0) { fx.laser(); yo.destello('#ffffff', 0.1, 0.5); k.haz(C.golpeado, { cruce: 0.03 }); yo.echa('chispa', k.donde('cabeza', 0, 0.4, 0.3), { n: 10, vel: 12, tam: 0.7, vida: 0.35, c: [yo.luzR, '#fff'] }); } k.temblor = 1; k.u.uDestello.value = i % 2 ? 0.8 : 0; yo.cam.sacude = 0.75; yield 0.08; } yo.bolts.forEach((b) => { b.visible = false; }); yo.conecta(k, k.donde('pecho', 0, 0.5, 0.3), 1.7, yo.luzR); }],
      ['¡Estrella fugaz!', function* () { r.haz(C.lanzar); yo.cam.corta({ a: [-3, 2, 0], w: 5, h: 4.4, giro: 24, alto: 0 }); yield 0.55; fx.fiu(); for (let i = 0; i < 3; i++) { yo.d.corre(proyectil((o) => { const s = new T.Shape(); for (let q = 0; q < 10; q++) { const rr = q % 2 ? 0.3 : 0.75; const a = (q * Math.PI) / 5; s[q ? 'lineTo' : 'moveTo'](Math.cos(a) * rr, Math.sin(a) * rr); } o.add(new T.Mesh(new T.ShapeGeometry(s), new T.MeshBasicMaterial({ color: i % 2 ? '#ffffff' : yo.luzR, side: T.DoubleSide }))); }, 0.42, i * 0.8)); yield 0.18; } yield 0.2; for (let i = 0; i < 3; i++) { yo.conecta(k, k.donde('pecho', 0, 0.25 * i, 0.4), i === 2 ? 1.6 : 0.6, yo.luzR); k.haz(C.golpeado, { cruce: 0.03 }); yield 0.17; } }],
      ['¡Lanza del sol!', function* () { r.haz(C.lanzar); fx.energia(); yo.cam.corta({ a: [-3.2, 2.2, 0], w: 4.6, h: 4.4, giro: 28, alto: -3 }); yield 0.55; fx.turbo(); yo.lineas(1, 0.5, 'uPlanas'); yield* proyectil((o) => { const m = new T.Mesh(new T.ConeGeometry(0.26, 2.6, 8), new T.MeshBasicMaterial({ color: '#ffffff' })); m.rotation.z = -Math.PI / 2; const n = new T.Mesh(new T.ConeGeometry(0.42, 3, 8), new T.MeshBasicMaterial({ color: yo.luzR, side: T.BackSide })); n.rotation.z = -Math.PI / 2; const g = new T.Group(); g.add(m, n); o.add(g); o.onBeforeRender = () => undefined; g.userData.fijo = true; o.rotation.reorder('XYZ'); }, 0.34); yo.conecta(k, k.donde('pecho', 0, 0.4, 0.4), 1.8, yo.luzR); k.haz(C.golpeado); yo.d.camaraLenta(0.3, 0.6); yield 0.25; }],
      ['¡Patada meteoro!', () => cielo(function* () { r.haz(C.patada, { cruce: 0.08, vel: 0.5 }); fx.fiu(); yo.lineas(1, 0.6); yo.cam.ve({ a: [2, 2.4, 0], w: 8, h: 5.4, giro: -10, alto: 2 }, 0.4); yo.d.pasa(0.42, (x) => { r.position.set(-2 + 3.4 * x, 5.6 - 4.4 * x, 0); yo.echa('humo', r.position.clone().add(V(-0.5, 1.6)), { n: 2, vel: 1.4, tam: 0.45, vida: 0.4, c: ['#ffd86a', '#ff7a2b', yo.luzR] }); }, 'e'); yield 0.42; yo.conecta(k, k.donde('cabeza', 0, 0.3, 0.4), 1.8, '#ffb02e'); k.haz(C.golpeado); yo.d.pasa(0.4, (x) => { r.position.y = 1.2 * (1 - x) + Math.sin(x * 3.14) * 1.2; r.position.x = 1.4 - 1.4 * x; }, 'l'); yield 0.4; r.haz(C.guardia); yo.polvo(0, 8); })],
      ['¡Dragón de luz!', function* () { r.haz(C.canon); fx.energia(); yo.cam.corta({ a: [-3.4, 1.8, 0], w: 4.4, h: 4, giro: 28, alto: -2 }); yield 0.95; fx.rugido(); yo.cam.corta(yo.plano(-6, 1.5)); const cu: T.Group[] = []; for (let i = 0; i < 13; i++) { const o = new T.Group(); bola(0.5 - i * 0.03)(o); if (i === 0) for (const z of [-0.24, 0.24]) { const e = new T.Mesh(new T.IcosahedronGeometry(0.13, 1), new T.MeshBasicMaterial({ color: '#2a0f3a' })); e.position.set(0.42, 0.16, z); const c = new T.Mesh(new T.ConeGeometry(0.13, 0.7, 6), new T.MeshBasicMaterial({ color: yo.luzR })); c.position.set(-0.3, 0.55, z); c.rotation.z = 0.8; o.add(e, c); } yo.s.add(o); cu.push(o); } const camino = (q: number) => { const x = Math.max(0, q); const g = x > 1 ? (x - 1) * 9 : 0; return x <= 1 ? V(-2.6 + 5.6 * x, 2 + Math.sin(x * 9) * 0.9, Math.cos(x * 7) * 1.1) : V(k.position.x + Math.cos(g) * 1.9, 0.6 + (x - 1) * 3.4, Math.sin(g) * 1.9); }; const d0 = yo.t; while (yo.t - d0 < 1.9) { const q = (yo.t - d0) * 1.02; cu.forEach((o, i) => o.position.copy(camino(q - i * 0.055))); yo.echa('chispa', cu[0].position.clone(), { n: 2, vel: 5, tam: 0.6, vida: 0.35, c: [yo.luzR, '#fff'] }); if (q > 1) { k.temblor = 0.8; k.haz(C.golpeado, { cruce: 0.1 }); yo.cam.sacude = 0.5; } yield 0.016; } cu.forEach((o) => yo.s.remove(o)); yo.conecta(k, k.donde('pecho', 0, 0.4, 0.3), 1.8, yo.luzR); }],
      ['¡Hielo eterno!', function* () { r.haz(C.canon); yo.cam.corta({ a: [-3.2, 1.8, 0], w: 4.6, h: 4, giro: 26, alto: -2 }); yield 1; fx.aliento(); yo.cam.corta(yo.plano(-4)); for (let i = 0; i < 9; i++) { yo.echa('humo', r.donde('mano_i', 0, 0, 0.4), { n: 4, vel: 15, dir: V(1, 0.1), cono: 0.25, tam: 0.5, vida: 0.5, c: ['#ffffff', '#bff4ff', '#8adcff'], roce: 1 }); yield 0.07; } const g = new T.Mesh(new T.IcosahedronGeometry(1.75, 1).scale(1.1, 1.35, 1) as T.BufferGeometry, new T.MeshBasicMaterial({ color: '#aef0ff', transparent: true, opacity: 0.55 })); const h = new T.Mesh(g.geometry, new T.MeshBasicMaterial({ color: '#ffffff', wireframe: true, transparent: true, opacity: 0.6 })); g.add(h); g.position.set(k.position.x, 1.9, 0); g.scale.setScalar(0.01); yo.s.add(g); fx.campanitas(); k.vida = 0; k.haz({ c: [[0, C.GK]] }); k.u.uDestelloC.value.set('#8adcff'); yield yo.d.pasa(0.3, (x) => { g.scale.setScalar(x); k.u.uDestello.value = 0.45; }, 'r'); yield 0.3; r.haz(C.corre(0.3)); yo.va(r, 0.9, 0.35, 'e'); yield 0.22; r.haz(C.directo); yield 0.25; yo.s.remove(g); k.vida = 1; k.u.uDestelloC.value.set('#ffffff'); fx.crujido(); yo.conecta(k, k.donde('pecho', 0, 0.4, 0.4), 1.8, '#bff4ff'); yo.echa('roca', k.donde('pecho'), { n: 34, vel: 10, tam: 0.32, vida: 1.4, g: 14, roce: 0.3, c: ['#ffffff', '#bff4ff', '#8adcff'] }); k.haz(C.golpeado); yield 0.25; }],
      ['¡Ataque sombra!', function* () { fx.fiu(); const golpes = [C.directo, C.reves, C.patada, C.tajo, C.gancho]; yo.cam.corta(yo.plano(-8, -1)); for (let i = 0; i < 5; i++) { yo.echa('humo', [r.position.x, 1.4, 0], { n: 9, vel: 3, tam: 0.5, vida: 0.35, c: ['#3a2a6a', yo.luzR] }); r.visible = false; yield 0.09; const s = i % 2 ? 1 : -1; r.visible = true; r.position.x = k.position.x + s * 2.1; r.rotation.y = s < 0 ? FRENTE - 0.3 : -FRENTE + 0.3; r.haz(golpes[i], { cruce: 0.01, vel: 1.4 }); yo.estela.activa = true; fx.laser(); yield (C.IMPACTO.get(golpes[i]) ?? 0.3) / 1.4; yo.conecta(k, k.donde(i % 2 ? 'pecho' : 'cabeza', 0, 0.3, 0.3), i === 4 ? 1.6 : 0.7, yo.luzR); k.haz(C.golpeado, { cruce: 0.03 }); yield 0.12; yo.estela.activa = false; } r.position.x = 0.9; r.rotation.y = FRENTE - 0.3; }],
      ['¡Terremoto!', () => cielo(function* () { r.haz(C.partir, { cruce: 0.1, vel: 0.35 }); fx.fiu(); yield 0.15; yo.cam.ve({ a: [0.4, 1.8, 0], w: 11, h: 5.6, giro: -6, alto: 8 }, 0.35); yo.d.pasa(0.3, (x) => { r.position.set(-2 + 0.6 * x, 5.6 * (1 - x), 0); }, 'e'); yield 0.3; fx.boom(); fx.boom(); r.haz(C.partir, { cruce: 0 }); yo.cam.sacude = 1; yo.d.corre(yo.impacto()); yo.onda([-0.4, 0.06, 0], 9, 0.8, '#ffe14a'); for (let i = 0; i < 9; i++) { const x = -0.2 + i * 0.44; yo.echa('roca', [x, 0.1, 0], { n: 6, vel: 8, arriba: 1.6, abre: [0.2, 0, 0.6], tam: 0.3, vida: 1.1, g: 17, roce: 0.2, c: yo.set.piedra }); yo.echa('humo', [x, 0.2, 0], { n: 3, vel: 5, arriba: 1, tam: 0.6, vida: 0.6, c: yo.set.polvo }); yo.cam.sacude = 0.9; yield 0.055; } yo.conecta(k, k.donde('pecho', 0, 0, 0.3), 1.8, '#ffe14a'); k.haz(C.golpeado); })],
      ['¡Giro taladro!', function* () { r.haz(C.vueloPuno); fx.turbo(); yo.cam.corta({ a: [-2, 2, 0], w: 6, h: 4.4, giro: 26, alto: 0 }); yo.pasos.push(gira); yo.lineas(1, 1, 'uPlanas'); yo.cam.ve({ a: [1.4, 2, 0], w: 8, h: 4.8, giro: -4, alto: 2 }, 0.7); yo.va(r, 1.1, 0.7, 'e'); yield 0.7; for (let i = 0; i < 12; i++) { const p = k.donde('pecho', 0, 0.35, 0.5); yo.echa('chispa', p, { n: 7, vel: 14, dir: V(-0.6, 0.3), cono: 2.4, tam: 0.7, vida: 0.32, c: ['#ffe14a', '#fff', yo.luzR] }); if (i % 3 === 0) { fx.crujido(); k.haz(C.golpeado, { cruce: 0.04 }); } k.temblor = 1; yo.cam.sacude = 0.6; k.position.x += 0.06; yield 0.06; } yo.pasos.splice(yo.pasos.indexOf(gira), 1); r.rotation.z = 0; yo.conecta(k, k.donde('pecho', 0, 0.35, 0.5), 1.8, yo.luzR); r.haz(C.mortal); yo.va(r, -0.8, 0.8); yield 0.2; function gira(dt: number) { r.h.raiz.rotateY(yo.t * 22); void dt; } }],
      ['¡Escudo espejo!', function* () { k.haz(C.cargaRayo); r.haz(C.guardia); yo.cam.corta(yo.plano(6)); fx.energia(); yield 0.95; r.haz(C.cubre, { cruce: 0.08 }); fx.superlaser(); yo.rayoK.k = 1; yo.rayoK.ancho = 0.42; const e = new T.Mesh(new T.CircleGeometry(1.5, 6), new T.MeshBasicMaterial({ color: yo.luzR, transparent: true, opacity: 0.6, side: T.DoubleSide })); e.rotation.y = FRENTE - 0.2; yo.s.add(e); const fin = yo.t + 0.9; while (yo.t < fin) { const p = V(r.position.x + 1.4, 1.9, 0); e.position.copy(p); e.scale.setScalar(1 + Math.sin(yo.t * 40) * 0.05); yo.rayoK.pon(k.donde('mandibula', 0, 0.14, 0.32), p, yo.t); yo.cam.sacude = 0.5; yo.echa('chispa', p, { n: 3, vel: 12, cono: 2, tam: 0.7, vida: 0.3, c: [yo.luzR, yo.luzK, '#fff'] }); yield 0.016; } yo.rayoK.k = 0; yo.rayoK.visible = false; fx.boom(); yo.destello(yo.luzR, 0.2, 0.7); yo.rayoR.ancho = 0.7; yo.rayoR.k = 1; r.haz(C.canon, { cruce: 0.1 }); const f2 = yo.t + 0.8; k.haz(C.golpeado); while (yo.t < f2) { yo.rayoR.pon(V(r.position.x + 1.4, 1.9, 0), k.donde('pecho', 0, 0.4, 0.3), yo.t); k.temblor = 1; k.u.uDestello.value = 0.4; yo.cam.sacude = 0.7; k.position.x += 0.016; yield 0.016; } yo.s.remove(e); yo.rayoR.k = 0; yo.rayoR.visible = false; }],
      ['¡Bola de sol!', function* () { r.haz(C.alza); yo.cam.corta({ a: [-3.2, 3.4, 0], w: 6, h: 7, giro: 10, alto: -10 }); fx.energia(); const o = new T.Group(); bola(1)(o); yo.s.add(o); yo.d.pasa(1.5, (x) => { o.position.set(-3.4, 5.4, 0); o.scale.setScalar(0.1 + x * 1.5); }); for (let i = 0; i < 14; i++) { const a = Math.random() * 6.3; const de = V(-3.4 + Math.cos(a) * 4, 5.2 + Math.sin(a) * 3.4, 0); yo.echa('chispa', de, { n: 2, vel: 8, dir: V(-3.4, 5.2).sub(de).normalize(), cono: 0.1, tam: 0.8, vida: 0.4, c: [yo.luzR, '#fff'], roce: 0 }); yield 0.105; } r.haz(C.lanzar, { cruce: 0.1 }); yield 0.5; fx.fiu(); yo.cam.ve(yo.plano(-6, 2), 0.5); yield yo.d.pasa(0.55, (x) => { o.position.set(-3.4 + (k.position.x + 3.4) * x, 5.4 - 3.6 * x, 0); }, 'e'); yo.s.remove(o); yo.destello('#ffffff', 0.5, 1); yo.conecta(k, k.donde('pecho', 0, 0.4, 0.3), 2, yo.luzR); yo.echa('humo', k.donde('pecho'), { n: 30, vel: 9, tam: 0.9, vida: 0.9, c: ['#fff', yo.luzR, '#ffe14a'] }); }],
    ];
  }
  // ── Derrota ──
  protected *cae(): Guion {
    const { robot: r, kaiju: k } = this; this.alLetrero(null); k.rotation.y = -FRENTE + 0.55;
    k.haz(C.derrota, { cruce: 0.05 }); fx.rugido(); this.cam.corta({ a: [k.position.x + 1.3, 2.2, 0], w: 7, h: 5.4, giro: -14, alto: 0 }); this.cam.ve({ a: [k.position.x + 2.1, 1.5, 0], w: 6, h: 4.4, giro: -20, alto: 3 }, 1.3); this.d.camaraLenta(0.42, 1.1); const x0 = k.position.x; this.d.pasa(0.95, (x) => { k.position.x = x0 + 1.7 * x; }, 'l');
    yield 0.95; fx.boom(); fx.pisada(); tacto.fuerte(); this.cam.sacude = 1; this.polvo(k.position.x + 1, 30, 0, 1); this.onda([k.position.x + 0.8, 0.07, 0], 7, 0.7, '#ffffff'); this.set.frágil.forEach((e) => { if (Math.abs(e.position.x - k.position.x) < 3.4) e.userData.v = 0.9; });
    yield 0.4; this.polvo(k.position.x + 1, 10); yield 0.9; this.d.pasa(0.4, (x) => { this.aura.fuerza = 1 - x; }); this.d.pasa(0.6, (x) => { r.u.uEnergia.value = 2 * (1 - x); });
    // Se sienta, viendo estrellitas
    k.haz(C.mareado, { cruce: 0.35 }); fx.boing(); this.cam.ve({ a: [k.position.x + 0.2, 1.7, 0], w: 4.2, h: 3.8, giro: -16, alto: 4 }, 0.6); const es = vueltas('#ffe14a'); this.s.add(es); const g = (dt: number) => { es.position.copy(k.donde('cabeza', 0, 1.25, 0)); es.rotation.y += dt * 3.4; }; this.pasos.push(g); fx.campanitas(); yield 1.7; this.pasos.splice(this.pasos.indexOf(g), 1); this.s.remove(es);
  }
  private *festeja(): Guion {
    const r = this.robot; r.position.set(-0.6, 0, 0); r.rotation.set(0, 0.25, 0); r.haz(C.victoria); this.kaiju.visible = false; this.cam.corta({ a: [-0.6, 1.3, 0], w: 5.4, h: 4.8, giro: -20, alto: -5 }); this.cam.ve({ a: [-0.6, 2.1, 0], w: 4.8, h: 4.8, giro: 14, alto: -7 }, 2.6); fx.fanfarria(); tacto.exito(); this.alLetrero({ t: '¡Victoria!', clase: 'heroe' }); this.alDecir('¡Ganamos! ¡Eso es ser valiente!');
    yield 0.45; for (let i = 0; i < 6; i++) { this.echa('confeti', [-0.6 + (i % 2 ? 2 : -2), 4.6, 0], { n: 14, vel: 5, abre: [2.4, 0.4, 1], tam: 0.24, vida: 2.6, g: 3.2, roce: 1.4, c: ['#ffc72e', '#ef5b6b', '#47b5e6', '#58c98a', '#a98cf0'] }); if (i === 1) { this.chispazo(r.donde('arma', 0, 0, 1.4), 1.6, this.luzR, 0.4); fx.campanitas(); } yield 0.32; } yield 0.6; this.alLetrero(null);
  }
  /**
   * Un combate completo entre los dos que se enfrentan, en el lugar donde ya están:
   * varios intercambios, un momento de apuro, el remate con su nombre y la caída.
   */
  protected *combate(o: { actos: ('combo' | 'aliento' | 'choque')[]; n?: number; apuro?: boolean; remate: number | [string, () => Guion]; cae?: boolean }): Guion {
    const { robot: r, kaiju: k } = this; r.position.set(-3.2, 0, 0); k.position.set(3.3, 0, 0); r.rotation.set(0, FRENTE - 0.3, 0); k.rotation.set(0, -FRENTE + 0.35, 0); r.haz(C.guardia, { cruce: 0.2 }); k.haz(C.guardiaK, { cruce: 0.2 });
    for (const a of o.actos) yield* a === 'combo' ? this.esquivaYCombo(o.n ?? 0) : a === 'aliento' ? this.aliento() : this.choque();
    if (o.apuro !== false) yield* this.apuros();
    const [nom, hace] = typeof o.remate === 'number' ? this.remates()[o.remate % 16] : o.remate; this.d.pasa(0.3, (x) => { this.velo.u.uFranja.value = x; }); yield* this.carga(nom); yield* hace(); this.apagaPelea();
    if (o.cae !== false) yield* this.cae(); this.d.pasa(0.3, (x) => { this.velo.u.uFranja.value = 1 - x; }); this.aura.fuerza = 0; r.u.uEnergia.value = k.u.uEnergia.value = 0; r.position.y = 0;
  }
  /** Un gigante sale del piso o de donde se escondía, ruge y dice su nombre. */
  protected *surge(k: Actor, x: number, z: number, giro: number, nombre: string, hondo = 4.6): Guion {
    k.visible = true; k.position.set(x, -hondo, z); k.rotation.set(0, giro, 0); k.haz(C.ruge, { cruce: 0 }); this.cam.ve({ a: [x - 0.4, 1.6, z], w: 7.4, h: 5.2, giro: 18, alto: -4 }, 0.5);
    for (let i = 0; i < 3; i++) { fx.pisada(); this.cam.sacude = 0.5 + i * 0.15; this.echa('roca', [x, 0.1, z], { n: 8, vel: 7, arriba: 1.3, abre: [1.3, 0, 0.7], tam: 0.26, vida: 1.2, g: 16, roce: 0.2, c: this.set.piedra }); this.polvo(x, 8, z); yield 0.3; }
    fx.boom(); this.cam.sacude = 1; this.polvo(x, 22, z, 0.9); this.onda([x, 0.08, z], 6, 0.6, '#ffffff'); yield this.d.pasa(0.45, (q) => { k.position.y = -hondo * (1 - q); }, 'r');
    k.haz(C.ruge, { cruce: 0.1 }); this.cam.corta({ a: [x, 2.7, z + 0.2], w: 4.4, h: 3.8, giro: -10, alto: -5 }); this.cam.ve({ a: [x, 2.8, z + 0.2], w: 3.6, h: 3.2, giro: -4, alto: -6, lado: -4 }, 1.5); yield 0.45; fx.rugido(); tacto.fuerte(); this.cam.sacude = 0.9; this.lineas(1, 1); this.alLetrero({ t: nombre, clase: 'villano' }); this.alDecir(nombre);
    for (let i = 0; i < 3; i++) { this.onda(k.donde('mandibula', 0, 0, 0.5), 3 + i, 0.55, '#ffffff', this.cam.c.position.clone()); yield 0.24; } yield 0.7; this.alLetrero(null); k.haz(C.guardiaK, { cruce: 0.3 });
  }
  protected apagaPelea() { this.bolts.forEach((b) => { b.visible = false; }); this.estela.activa = false; this.rayoK.visible = this.rayoR.visible = false; this.alLetrero(null); }
  protected *pelea(o: Duelo): Guion {
    this.set = SETS[o.lugar % SETS.length](); this.monta(this.set.g); this.velo.u.uFranja.value = 1;
    yield* this.llegaKaiju(o); yield* this.llegaRobot(o);
    this.robot.position.x = -3.2; this.kaiju.position.x = 3.3; this.d.pasa(0.4, (x) => { this.velo.u.uFranja.value = 1 - x; });
    const orden = [[0, 1, 2], [2, 0, 1], [1, 2, 0]][o.pelea % 3]; const actos = [() => this.esquivaYCombo(o.pelea), () => this.aliento(), () => this.choque()];
    for (const i of orden.slice(0, 2)) yield* actos[i]();
    yield* this.apuros();
    const [nom, hace] = this.remates()[o.remate % 16]; this.d.pasa(0.3, (x) => { this.velo.u.uFranja.value = x; }); yield* this.carga(nom); yield* hace(); this.apagaPelea();
    yield* this.cae(); this.velo.u.uFranja.value = 0; yield* this.festeja();
    yield* this.despide(this.set.salida ?? 'mar');
  }
  private *despide(s: Salida): Guion { yield* this.iris(true); this.limpiaEfectos(); this.robot.visible = false; const v = vendar(this.kaiju); const e = epilogo(s); this.monta(e.g); this.kaiju.visible = true; this.kaiju.u.uEnergia.value = 0; yield* e.guion(this, this.kaiju, () => this.iris(false)); void v; }
  *iris(cierra: boolean): Guion { const u = this.velo.u.uIris; yield this.d.pasa(0.45, (k) => { u.value = cierra ? 1.3 * (1 - k) : 1.3 * k; }, 's'); if (!cierra) u.value = 2; }
}
/** Estrellitas que giran sobre la cabeza. */
function vueltas(color: string): T.Group { const g = new T.Group(); const s = new T.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.1 : 0.22; const a = (i * Math.PI) / 5 + Math.PI / 2; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } const geo = new T.ExtrudeGeometry(s, { depth: 0.06, bevelEnabled: false }); for (let i = 0; i < 5; i++) { const m = new T.Mesh(geo, new T.MeshBasicMaterial({ color })); const n = new T.Mesh(geo, new T.MeshBasicMaterial({ color: '#2a0f3a', side: T.BackSide })); n.scale.setScalar(1.25); m.add(n); const a = (i / 5) * Math.PI * 2; m.position.set(Math.cos(a) * 1.15, Math.sin(a * 2) * 0.1, Math.sin(a) * 1.15); m.rotation.y = -a + Math.PI / 2; g.add(m); } return g; }
