import { revuelve } from '../scenes/base';
import * as T from 'three';
import { fx } from '../audio/efectos';
import { tacto } from '../core/haptica';
import type { Actor } from './actor';
import { PAPEL, Teatro, V, type Guion } from './aventura';
import * as C from './clips';
import { SETS, type Set3 } from './escenarios';
import { carretera } from './finales1';
import { galopa } from './finales2';
import * as L from './lugares';
import { LUZ } from './material';
import { molde, type Figura } from './modelo';
import { letra3, Portal, Tunel } from './portal';
import { suelta } from './nucleo';
import { az, cielo, F, liquido, objeto, type Pieza } from './utileria';

const LADO = Math.PI / 2;
type P3 = [number, number, number];
/** Encuadre que persigue a la escoba. */
interface Vista { w: number; h: number; giro: number; alto: number; dx: number; dy: number }
interface Mundo { tinte: [string, string]; dura: number; trae: () => Promise<void>; abre: () => Set3; guion: () => void; via: P3[]; sale?: () => void }
const VOCALES = 'aeiou';
/** Hechizos del menú: qué aparece y qué hace. */
type Truco = 'conejo' | 'dragon' | 'gato' | 'robot' | 'cohete' | 'rex' | 'unicornio' | 'pez' | 'pastel' | 'cofre' | 'letras' | 'hada' | 'bolido' | 'kaiju';
const TRUCOS: Truco[] = ['conejo', 'letras', 'dragon', 'robot', 'unicornio', 'cohete', 'gato', 'rex', 'pez', 'bolido', 'hada', 'pastel', 'cofre', 'kaiju'];

/** Libro de hechizos abierto; las tapas giran desde el lomo. */
function libro() {
  const g = new T.Group(); const hojas: T.Group[] = [];
  for (const s of [-1, 1]) {
    const o = objeto([{ g: F.caja(1.15, 0.08, 1.5), c: '#7352c9', en: [s * 0.58, 0, 0], lustre: 0.5 }, { g: F.caja(1.02, 0.12, 1.34), c: '#fff6dc', en: [s * 0.52, 0.07, 0] }, ...[0, 1, 2].map((i): Pieza => ({ g: F.caja(0.7, 0.01, 0.07), c: '#c9a86a', en: [s * 0.55, 0.2, -0.38 + i * 0.34] })), ...[-1, 1].map((z): Pieza => ({ g: F.caja(0.2, 0.1, 0.2), c: '#ffc72e', en: [s * 1.08, 0, z * 0.68], lustre: 1 }))], { escala: 0.5 });
    g.add(o); hojas.push(o);
  }
  return { g, abre: (k: number) => { hojas[0].rotation.z = -1.5 * (1 - k); hojas[1].rotation.z = 1.5 * (1 - k); } };
}

/**
 * La entrada de la app: el personaje abre su libro, monta la escoba y cruza de un
 * mundo a otro sin cortes. Al llegar, el mismo escenario queda vivo como menú.
 */
export class Portada3 extends Teatro {
  private av!: Actor; private chi!: Actor; private esc!: Figura;
  private nave = new T.Group(); private vista: Vista = { w: 7, h: 4.6, giro: -30, alto: 6, dx: 0, dy: 0 }; private sigue = false; private aletea = 0;
  private portal = new Portal('#5a3fd0', '#a06cf0'); private tunel = new Tunel(); private asp = 1;
  private reunidos = false; private truco = 0; private ocupado = false; private espera = 2.4; private orden: Truco[] = []; private vivos: ((dt: number, t: number) => void)[] = [];
  readonly lista: Promise<void>;
  /** El título ya puede salir. */
  alReunir: () => void = () => undefined;
  /** Mientras la voz habla, Chispa mueve la boca. */
  habla = false;
  constructor(protected avatar: string, private readonly corta: boolean, private readonly viaje: number) {
    super(); this.s.add(this.nave, this.portal, this.tunel); this.tunel.position.set(0, 60, 0);
    this.set = L.torre(); this.monta(this.set.g); this.cam.corta(corta ? this.marco() : { a: [0, 2.4, 0], w: 9, h: 6, giro: 22, alto: 14 });
    this.lista = this.abre();
  }
  private async abre() {
    [this.av, this.chi, this.esc] = await Promise.all([this.actor(this.avatar, 0.95), this.actor(this.avatar === 'chispa' ? 'gato' : 'chispa', 0.5), this.figura('escoba', 1), document.fonts?.load('700 100px Fredoka')].slice(0, 3) as [Promise<Actor>, Promise<Actor>, Promise<Figura>]);
    if (this.corta) { await this.elenco(); this.reune(true); return; }
    this.d.corre(this.intro());
  }
  override cuadro(r: T.WebGLRenderer, w: number, h: number, real: number) { this.asp = w / h; super.cuadro(r, w, h, real); }
  protected override vive(dt: number) { super.vive(dt); this.set?.anima?.(this.t, dt); for (const f of [...this.vivos]) f(dt, this.t); if (this.reunidos) this.menu(dt); }

  // ───────── Vuelo ─────────
  private monta2(suelo: boolean) {
    const { av, chi, esc, nave } = this;
    if (suelo) { this.s.attach(av); this.s.attach(chi); nave.visible = false; av.mira = chi.mira = [0, 0]; return; }
    nave.visible = true; nave.add(esc); esc.visible = av.visible = chi.visible = true; esc.scale.setScalar(1.25); esc.position.set(0, 0, 0); esc.rotation.set(0, LADO, 0);
    esc.add(av); av.scale.setScalar(0.72); av.position.set(0, -0.12, 0.1); av.rotation.set(0, 0, 0); av.haz(C.monta); esc.add(chi); chi.scale.setScalar(0.42); chi.position.set(0, 0.05, -0.62); chi.rotation.set(0, 0, 0); chi.haz(C.monta);
  }
  /** Mueve el encuadre sin soltar a la escoba. */
  private mueve(v: Partial<Vista>, d: number, c: 's' | 'd' | 'e' = 's') { const de = { ...this.vista }; const a = { ...de, ...v }; const n = ++this.nv; if (!d) { this.vista = a; return 0; } return this.d.pasa(d, (k) => { if (n !== this.nv) return; for (const q in a) { const x = q as keyof Vista; this.vista[x] = de[x] + (a[x] - de[x]) * k; } }, c); }
  /** Utilería de la entrada que no debe quedarse si el niño la salta. */
  private trastos: T.Object3D[] = [];
  private nv = 0; private vuela = 0;
  private persigue() {
    this.sigue = true; const ult = V(); let ya = false; let ladea = 0;
    this.siempre((dt, t) => {
      if (!this.sigue || !this.nave.visible) return; const p = this.nave.position; const v = this.vista; const f = this.asp < 1 ? 0.62 : 1;
      this.cam.corta({ a: [p.x + v.dx * f, p.y + v.dy * f, p.z], w: v.w * f, h: v.h * f, giro: v.giro, alto: v.alto });
      // Cabecea y se ladea según hacia dónde va
      if (ya && dt > 0) { const s = p.clone().sub(ult).divideScalar(dt); if (s.length() < 60) { const pi = Math.atan2(s.y, Math.max(3, Math.abs(s.x) + Math.abs(s.z) * 0.5)); this.esc.rotation.x += (-pi * 0.8 - this.esc.rotation.x) * Math.min(1, dt * 7); ladea += (T.MathUtils.clamp(s.z * 0.07, -0.6, 0.6) - ladea) * Math.min(1, dt * 6); this.esc.rotation.z = ladea + Math.sin(t * 3.1) * 0.05; this.esc.rotation.y = LADO - T.MathUtils.clamp(s.z * 0.05, -0.5, 0.5); } }
      ult.copy(p); ya = true; this.esc.position.y = Math.sin(t * 4.2) * 0.07;
      this.aletea -= dt; if (this.aletea < 0) { this.aletea = 0.035; this.echa('estrella', p.clone().add(V(-1.3, 0, 0)), { n: 1, vel: 1.6, dir: V(-1, 0), abre: [0.2, 0.15, 0.2], tam: 0.13, vida: 0.8, g: 1, roce: 0.6, c: ['#ffe27a', '#ffffff', '#ff9ae0', '#8aeaff'] }); }
    });
  }

  // ───────── La historia ─────────
  private *intro(): Guion {
    const { av, chi } = this; const lib = libro(); this.trastos.push(lib.g); lib.abre(0); this.s.add(lib.g);
    const ms = this.mundos(); const cu = [ms[0], ms[2], ms[4], ms[3], ms[1], ms[5]]; const n = this.viaje === 0 ? 4 : 3; const ini = this.viaje === 0 ? 0 : ((this.viaje - 1) * 3 + 4) % 6; const ruta = Array.from({ length: n }, (_, i) => cu[(ini + i) % 6]);
    const listos = ruta.map((m) => m.trae()); const elenco = Promise.all(listos).then(() => this.elenco());
    let llego = false; void elenco.then(() => { llego = true; }); const cargado = listos.map(() => false); listos.forEach((p, i) => void p.then(() => { cargado[i] = true; }));
    // 1. El libro baja del techo y se abre
    av.visible = chi.visible = true; av.position.set(-1.7, 0, 0.6); av.rotation.y = 0.75; av.haz(C.mira); chi.position.set(1.9, 0, 0.2); chi.rotation.y = -0.6; chi.haz(C.asombro); lib.g.position.set(0, 6, 0.6); lib.g.rotation.set(0.5, 0, 0);
    this.cam.ve({ a: [0, 1.7, 0.4], w: 6.6, h: 4.4, giro: -8, alto: 7 }, 1.6); fx.campanitas(); this.d.pasa(1.1, (k) => { lib.g.position.y = 6 - 4.3 * k; lib.g.rotation.y = -LADO + 0.3 + (1 - k) * 7; }, 'd'); this.cada(1, 0.07, (i) => this.echa('estrella', lib.g.position.clone(), { n: 2, vel: 1.6, tam: 0.12, vida: 0.8, g: 2, c: [PAPEL[i % 5], '#fff'] })); yield 0.95;
    av.haz(C.conjura, { vel: 1.5 }); this.alDecir('¡Abracadabra!'); yield 0.45; const mano = av.donde('mano_d'); this.cada(0.5, 0.04, (i) => this.echa('estrella', mano.clone().lerp(lib.g.position, i / 12), { n: 2, vel: 0.8, tam: 0.12, vida: 0.5, c: ['#ffe27a', '#fff'] })); yield 0.35;
    // 2. Se abre de golpe y salen las letras
    fx.desbloqueo(); this.d.pasa(0.4, (k) => { lib.abre(k); lib.g.rotation.y = (-LADO + 0.3) * (1 - k); }, 'r'); this.destello('#fff3c0', 0.35, 0.8); this.chispazo(lib.g.position.clone().add(V(0, 0.3, 0)), 2.4, '#ffd84a'); this.onda(lib.g.position.clone(), 5, 0.6, '#ffe27a', this.cam.c.position.clone()); this.cam.sacude = 0.6; this.lineas(0.8, 0.7); tacto.fuerte(); av.haz(C.asombro, { cruce: 0.1 });
    const letras = [...VOCALES].map((q, i) => { const s = letra3(q, PAPEL[i]); s.position.copy(lib.g.position); s.scale.setScalar(0.01); this.s.add(s); this.trastos.push(s); return s; });
    letras.forEach((s, i) => { const a0 = i * 1.257; this.d.luego(i * 0.09, () => { fx.pop(); this.d.pasa(1.75, (k) => { const r = Math.sin(Math.min(1, k * 1.5) * LADO) * 2.1 * (1 - Math.max(0, k - 0.72) / 0.28); const a = a0 + k * 5.4; s.position.set(Math.cos(a) * r, 2.3 + Math.sin(a) * r * 0.62 + k * 0.5, 0.4 + Math.sin(a) * 0.3); s.scale.setScalar(Math.max(0.01, Math.min(1, k * 4) * 1.05 * (1 - Math.max(0, k - 0.72) / 0.4))); s.visible = k < 1; }, 'l'); }); });
    this.cam.ve({ a: [0, 2.3, 0.2], w: 7, h: 4.8, giro: 6, alto: 2 }, 1.2); chi.haz(C.brinca); yield 1.45;
    // 3. Las letras se vuelven una puerta
    const { portal } = this; const m0 = ruta[0]; portal.tinte(...m0.tinte); portal.position.set(0, 2.8, -0.6); portal.rotation.set(0, 0, 0); portal.visible = true; fx.energia(); this.d.pasa(0.55, (k) => portal.scale.setScalar(Math.max(0.01, 1.95 * k)), 'b'); this.onda(portal.position.clone().add(V(0, 0, 0.2)), 3.4, 0.6, '#ffe27a', this.cam.c.position.clone()); this.d.pasa(0.4, (k) => { lib.g.scale.setScalar(Math.max(0.01, 1 - k)); }); yield 0.45; for (const s of letras) this.s.remove(s);
    // 4. Llega la escoba y despegan
    fx.fiu(); this.esc.visible = true; this.esc.rotation.set(0, 0, 0); this.esc.scale.setScalar(1.25); this.ruta(this.esc, [[-6, 4, 3], [0, 0.7, 2.6], [0.4, 1.1, 1.7]], 0.6, 'd'); this.gira(this.esc, Math.PI, 0.6); this.cam.ve({ a: [0, 1.9, 0.8], w: 6, h: 4.2, giro: -14, alto: 3 }, 0.6); yield 0.42;
    av.haz(C.mortal, { cruce: 0.08 }); fx.boing(); this.ruta(av, [[-1.7, 0, 0.6], [-0.7, 2.6, 1.6], [0.4, 1.2, 1.7]], 0.55, 's'); this.ruta(chi, [[1.9, 0, 0.2], [1.2, 1.9, 1.4], [0.4, 1.3, 2.4]], 0.5, 's'); yield 0.55;
    this.monta2(false); const nv = this.nave; nv.position.set(0.4, 1.1, 1.7); nv.rotation.y = LADO; fx.turbo(); this.lineas(1, 0.7); av.haz(C.montaFeliz, { cruce: 0.1 }); this.cam.ve({ a: [0, 2.8, -0.6], w: 1.6, h: 1.4, giro: 0, alto: 0 }, 0.75, 'e'); this.d.pasa(0.62, (k) => { nv.position.lerpVectors(V(0.4, 1.1, 1.7), V(0, 2.7, -0.5), k); nv.scale.setScalar(1 - 0.75 * k); this.esc.rotation.z = k * 6.28; }, 'e'); yield 0.64;
    nv.visible = false; yield 0.12; this.s.remove(lib.g); suelta(lib.g);
    // 5. Viaje: túnel, mundo, túnel, mundo… con la cámara siempre detrás de la escoba
    nv.rotation.y = 0; nv.scale.setScalar(0.78); this.monta2(false); nv.visible = false;
    for (const [i, m] of ruta.entries()) {
      yield* this.porTunel(m, () => cargado[i], false); this.persigue();
      m.guion(); this.av.mira = [-42, 0]; this.chi.mira = [-42, 0]; const lar = m.dura; const q = new T.CatmullRomCurve3(m.via.map((p) => V(...p))); const fin = m.via[m.via.length - 1];
      this.mueve({ giro: -74, alto: 8, w: 6.4, h: 4.2, dx: 1.2, dy: 0.8 }, 0); this.mueve({ giro: 16 - (i % 2) * 8, alto: 2, w: 10.5, h: 6.2, dx: 0.7, dy: -0.1 }, lar * 0.46);
      this.destello('#ffffff', 0.35, 1); fx.fiu(); this.lineas(0.9, 0.5); const s = ruta[i + 1]; portal.tinte(...(s?.tinte ?? ['#ff9a4a', '#ffd84a'])); portal.position.set(fin[0] + 1.6, fin[1], fin[2]); portal.rotation.set(0, -LADO + 0.25, 0); portal.visible = false;
      this.d.luego(lar * 0.45, () => { portal.visible = true; fx.energia(); this.d.pasa(0.5, (k) => portal.scale.setScalar(Math.max(0.01, 2.9 * k)), 'b'); });
      this.d.luego(lar * 0.62, () => { this.mueve({ giro: -80, alto: 5, w: 6, h: 4, dx: 1, dy: 0.7 }, lar * 0.38, 's'); });
      yield this.d.pasa(lar, (k) => { q.getPoint(k, nv.position); }, 'l'); this.lineas(1, 0.4); fx.turbo(); this.d.pasa(0.16, (k) => { nv.position.x = fin[0] + 3 * k; }, 'l'); yield 0.12; this.destello('#ffffff', 0.3, 1); m.sale?.();
    }
    yield* this.porTunel({ tinte: ['#ff9a4a', '#ffd84a'] }, () => llego, true);
    this.reune(false);
  }
  /** Tramo de remolino: esconde el cambio de decorado y espera lo que falte por cargar. */
  private *porTunel(m: { tinte: [string, string]; abre?: () => Set3 }, listo: () => boolean, ultimo: boolean): Guion {
    const { nave, tunel, portal } = this; this.limpiaEfectos(); this.pasos = []; portal.visible = false; tunel.tinte(...m.tinte); tunel.visible = true; nave.visible = true; nave.position.set(-14, 60, 0);
    LUZ.uNieblaD.value.set(60, 200); this.persigue(); this.mueve({ giro: -80, alto: 8, w: 5, h: 3.4, dx: 1.4, dy: 0.7 }, 0); this.mueve({ alto: 4, w: 6, h: 4 }, 0.5); this.lineas(0.8, 0.5); fx.propulsor(); this.av.haz(C.montaFeliz, { cruce: 0.1 });
    this.vuela++; const s = [0, 1, 2].map((i) => { const l = letra3(VOCALES[(i + this.vuela * 2) % 5], PAPEL[(i * 2) % 5]); l.scale.setScalar(1.5); this.s.add(l); return l; });
    const no = this.siempre((_, t) => { nave.position.y = 60 + Math.sin(t * 5) * 0.3; nave.position.z = Math.cos(t * 4) * 0.4; s.forEach((l, i) => { const k = (t * 1.3 + i / 3) % 1; const a = i * 2.1 + 0.6; l.position.set(nave.position.x + 14 - k * 20, 60 + Math.sin(a) * 1.7, Math.cos(a) * 1.8); l.material.rotation = Math.sin(t * 3 + i) * 0.4; }); });
    let t = 0; while (t < 0.55 || (!listo() && t < 9)) { t += 0.1; yield 0.1; }
    no(); for (const l of s) { this.s.remove(l); l.material.map?.dispose(); l.material.dispose(); }
    this.pasos = []; tunel.visible = false; this.limpiaEfectos();
    if (!ultimo) { this.set = m.abre!(); this.monta(this.set.g); }
  }

  /** Los mundos que se cruzan: cada uno pasa algo grande mientras la escoba atraviesa. */
  private mundos(): Mundo[] {
    const yo = this; const a: Record<string, Actor> = {}; const f: Record<string, Figura> = {}; const ac = async (id: string, e: number) => { a[id] = await yo.actor(id, e); }; const fi = async (id: string, e: number) => { f[id] = await yo.figura(id, e); };
    const esconde = (...o: T.Object3D[]) => { for (const x of o) x.visible = false; };
    const pasto = (c: string, ci: [string, string, string], o: Parameters<typeof L.luz>[0], mas: Partial<Parameters<typeof cielo>[0]> = {}): Set3 => { L.luz(o); const g = new T.Group(); g.add(cielo({ c: ci, ...mas }), L.piso(c)); return { g, polvo: ['#ffffff', c], piedra: [c, '#8a6a5a'], frágil: [] }; };
    return [
      { // Robots contra kaiju, de noche en la ciudad
        tinte: ['#2f3a9a', '#4ad0f0'], dura: 2.7, via: [[-9, 3.4, 2], [-4, 4.6, 1.8], [0, 2.9, 1.7], [4, 3.8, 1.6], [9, 3.2, 1.4]],
        trae: async () => { await Promise.all([ac('robot0', 1.5), ac('kaiju4', 1.75)]); }, abre: SETS[1],
        guion() {
          const r = a.robot0; const k = a.kaiju4; r.visible = k.visible = true; r.position.set(-3.4, 0, -1.2); r.rotation.y = LADO - 0.15; k.position.set(3.2, 0, -1.4); k.rotation.y = -LADO + 0.2; r.haz(C.corre(0.44)); k.haz(C.ruge); fx.rugido();
          yo.d.pasa(0.8, (q) => { r.position.x = -3.4 + 2 * q; }, 's'); yo.d.corre((function* () { yield 0.55; k.haz(C.zarpazo, { cruce: 0.1 }); yield 0.28; r.haz(C.tajo, { cruce: 0.08 }); yield 0.38; const p = V(0.7, 2.6, -0.4); fx.pieza(); fx.boom(); tacto.fuerte(); yo.d.camaraLenta(0.3, 0.5); yo.d.corre(yo.impacto()); yo.chispazo(p, 3.2, '#8af4ff'); yo.onda(p, 4, 0.5, '#ffffff', yo.cam.c.position.clone()); yo.cam.sacude = 1; yo.echa('chispa', p, { n: 34, vel: 13, tam: 0.8, vida: 0.6, c: ['#8af4ff', '#fff', '#ffd84a'] }); yo.echa('roca', V(1, 0.3, 0.6), { n: 14, vel: 8, arriba: 1.4, tam: 0.25, vida: 1.2, g: 15, c: yo.set.piedra }); k.haz(C.golpeado); yo.d.pasa(0.5, (q) => { k.position.x = 3.2 + 1.6 * q; }, 'd'); yield 0.5; r.haz(C.victoria, { cruce: 0.15 }); })());
        }, sale: () => esconde(a.robot0, a.kaiju4) },
      { // Estampida de dinosaurios
        tinte: ['#c8542e', '#ffc04a'], dura: 2.8, via: [[-7, 4, 1.8], [-2.5, 2.2, 2.2], [0.5, 1.5, 2.2], [3.4, 3.4, 1.8], [8, 3, 1.4]],
        trae: async () => { await Promise.all([ac('rex', 1.5), ac('raptor', 0.9), fi('estego', 1.25)]); },
        abre: () => { const lejos: Pieza[] = []; for (let i = 0; i < 6; i++) lejos.push({ g: F.monte(i * 5, 3, 4 + az(i) * 5, 9), c: ['#c8694a', '#e08a5a', '#b85a48'][i % 3], en: [-11 + i * 4.4, -0.3, -17 - az(i) * 4] }, ...L.palmera(-10 + i * 4, -8, 3 + az(i), i)); const cerca: Pieza[] = []; for (let i = 0; i < 8; i++) cerca.push({ g: F.roca(i, 0.4 + az(i) * 0.5), c: ['#c8694a', '#e8a86a'][i % 2], en: [-11 + i * 3, 0.05, -4 - az(i) * 2] }, ...L.flor(-10 + i * 3, 4, '#ffd84a', 1.3)); const v = carretera(pasto('#e0a064', ['#3a78d8', '#f0a890', '#ffe0a0'], { sombra: '#a05aa8', clara: '#ffeec0', contra: '#ffd07a', suelo: '#ff8a4a', niebla: '#f8b888', d: [22, 70] }, { sol: '#fff2b0', solEn: [0.3, 0.2], solR: 0.12, nubes: 0.8, nube: '#ffe4c8', nubeS: '#d890a0', rayos: 0.35 }), lejos, cerca); v.corre(13); return { ...v, anima: (_, dt) => v.paso(dt) }; },
        guion() {
          const x = a.rex; const p = a.raptor; const e = f.estego; x.visible = p.visible = e.visible = true; x.rotation.y = p.rotation.y = e.rotation.y = LADO; x.haz(C.corre(0.62)); p.haz(C.corre(0.36)); fx.rugido();
          yo.siempre((_, t) => { x.position.set(-4.4 + t * 1.5, 0, 0.2); p.position.set(3.4 + Math.sin(t * 2) * 0.6, 0, 3.4); e.position.set(1.6 - t * 0.7, Math.abs(Math.sin(t * 9)) * 0.14, -2.4); e.rotation.x = Math.sin(t * 18) * 0.05; });
          yo.cada(2.7, 0.2, (i) => { fx.pisada(); yo.cam.sacude = 0.35; yo.echa('humo', V(-4 + i * 0.3, 0.2, 0.6), { n: 5, vel: 3, dir: V(-1, 0.4), tam: 0.55, vida: 0.7, c: yo.set.polvo }); }); yo.d.luego(1.25, () => { x.haz(C.zarpazo, { cruce: 0.1, vel: 1.2 }); fx.rugido(); yo.d.camaraLenta(0.45, 0.6); yo.lineas(0.8, 0.5); }); yo.d.luego(2.1, () => x.haz(C.corre(0.62)));
        }, sale: () => esconde(a.rex, a.raptor, f.estego) },
      { // La ballena salta sobre la escoba
        tinte: ['#0f7ac0', '#5af0e0'], dura: 2.9, via: [[-9, 2.6, 1.6], [-4, 1.4, 2], [0, 1.1, 2.1], [4, 2.4, 1.8], [9, 3, 1.4]],
        trae: async () => { await Promise.all([fi('ballena', 1.5), ac(yo.otro('sirena'), 0.9)]); },
        abre: () => { L.luz({ sombra: '#6a8ad8', clara: '#fff8dc', contra: '#ffffff', suelo: '#7ae0f0', niebla: '#a8e4f4' }); const g = new T.Group(); g.add(cielo({ c: ['#1f7fe0', '#5cc4f4', '#ffe8d0'], solEn: [0.2, 0.2], solR: 0.14, nubes: 1, nubeS: '#a8d4f0', rayos: 0.3 })); const m = liquido({ hondo: '#1583c8', claro: '#2fb4e0', espuma: '#f2feff', w: 160, d: 90 }); m.position.set(0, 0, -20); g.add(m); const p: Pieza[] = []; for (let i = 0; i < 6; i++) p.push({ g: F.monte(i * 9, 3 + az(i) * 3, 3 + az(i + 3) * 5, 9), c: '#4fae8a', en: [-32 + i * 13, -0.5, -30] }); for (let i = 0; i < 5; i++) p.push({ g: F.roca(i, 0.7 + az(i)), c: '#8a90b0', en: [-10 + i * 5, 0, -6 - az(i) * 3] }); g.add(objeto(p, { escala: 0.14 })); return { g, polvo: ['#ffffff', '#a8f0ff'], piedra: ['#8a90b0'], frágil: [] }; },
        guion() {
          const b = f.ballena; const s = a[yo.otro('sirena')]; const agua = (p: T.Vector3, n: number) => { yo.echa('gota', p, { n, vel: 9, arriba: 1.8, abre: [1, 0, 1], tam: 0.24, vida: 1.1, g: 14, c: ['#ffffff', '#8aeaff', '#2fb4e0'] }); yo.onda([p.x, 0.12, p.z], 4, 0.7, '#ffffff'); };
          yo.d.corre((function* () { yield 0.35; b.visible = true; fx.gota(); fx.boom(); agua(V(-3.6, 0.2, 0.6), 30); yo.cam.sacude = 0.6; yo.d.camaraLenta(0.7, 1.6); const yaw = b.rotation; let u = 0; yo.d.pasa(1.5, (k) => { b.position.set(-3.6 + 7.6 * k, -1.8 + Math.sin(k * Math.PI) * 5.6, 0.4); yaw.set(0, 0, 0); b.rotation.set(-Math.cos(k * Math.PI) * 1.1, LADO, 0, 'YXZ'); if (k > u) { u = k + 0.05; yo.echa('gota', b.position.clone().add(V(0, -0.8, 0)), { n: 5, vel: 2, abre: [1, 0.2, 0.4], tam: 0.16, vida: 0.9, g: 9, c: ['#fff', '#8aeaff'] }); } }, 'l'); yield 1.45; agua(V(4, 0.2, 0.4), 34); fx.boom(); yo.cam.sacude = 0.8; b.visible = false; })());
          s.visible = true; s.haz(C.saluda); s.scale.setScalar(1.15); s.rotation.y = 0.35; yo.d.pasa(2.6, (k) => { s.position.set(-0.6 + 1.6 * k, -2.4 + Math.sin(Math.min(1, k * 3) * LADO) * 1.7 + Math.sin(k * 14) * 0.1, -3.2); }, 'l'); yo.onda([0, 0.12, -3.2], 2.4, 0.8, '#ffffff');
        }, sale: () => esconde(f.ballena, a[yo.otro('sirena')]) },
      { // El dragón y el unicornio entre nubes
        tinte: ['#d9569c', '#ffc0e0'], dura: 2.8, via: [[-8, 2, 1.8], [-3, 3.6, 2], [0.5, 2.6, 2.1], [4, 3.6, 1.8], [8.6, 3.4, 1.4]],
        trae: async () => { await Promise.all([ac('dragonazo', 1.15), fi('corcel', 0.95), fi('arcoiris', 1.3)]); },
        abre: () => { L.luz({ sombra: '#8a6ae0', clara: '#fff0f4', contra: '#ffb8f0', suelo: '#ffb0d8', niebla: '#f0b8e0', d: [26, 80] }); const g = new T.Group(); g.add(cielo({ c: ['#5a4ad0', '#e88ad0', '#ffd8b0'], sol: '#fff4d0', solEn: [0.16, 0.24], solR: 0.2, estrellas: 0.7, nubes: 0.8, nube: '#ffe8f8', nubeS: '#c88ad8' })); const v = carretera({ g, polvo: ['#ffffff', '#ffd8ec'], piedra: ['#fff'], frágil: [] }, [...L.nubes(4, -12, -2, '#ffd8f0', 1.8), ...castillo(-4, -3, -15), ...castillo(8, -4, -17)], [...L.nubes(4, -3.4, -1.9, '#fff4fc', 1.3), ...L.nubes(3, 4.6, -2.4, '#ffffff', 1)]); v.corre(9); return { ...v, anima: (_, dt) => v.paso(dt) }; },
        guion() {
          const d = a.dragonazo; const c = f.corcel; const o = f.arcoiris; d.visible = c.visible = o.visible = true; d.haz(C.vueloDragon); d.rotation.set(0, LADO, 0); c.rotation.y = LADO; o.position.set(0, -1.2, -5.5); o.scale.setScalar(2.3); fx.campanitas(); yo.cada(2.6, 0.5, () => fx.aletazo());
          yo.siempre((_, t) => { const s = Math.sin(t * 7); d.h.ala_i.rotation.z += s * 0.6; d.h.ala_d.rotation.z -= s * 0.6; d.position.set(-6 + t * 3.2, 2 + Math.sin(t * 2.4) * 0.6, -2.6); d.rotation.x = -Math.cos(t * 2.4) * 0.25; galopa(c, t); c.position.set(4 - t * 1.4, 0.3 + Math.sin(t * 2) * 0.4, 0.4); yo.echa('estrella', c.position.clone().add(V(-0.8, 0.1, 0)), { n: 1, vel: 1, tam: 0.16, vida: 0.9, g: 0.5, c: PAPEL }); });
          yo.d.luego(1.2, () => { fx.aliento(); yo.cada(0.7, 0.04, () => yo.echa('humo', d.donde('mandibula', 0, 0.1, 0.4), { n: 2, vel: 11, dir: V(1, 0.25, 0.2), cono: 0.3, tam: 0.4, vida: 0.4, c: ['#fff2a0', '#ffb02e', '#ff5a8a'] })); });
        }, sale: () => esconde(a.dragonazo, f.corcel, f.arcoiris) },
      { // Carrera en la pista
        tinte: ['#e03a4a', '#ffd84a'], dura: 2.7, via: [[-7, 3.8, 1], [-2, 3, 0.6], [1, 2.5, 0.4], [4.4, 3.2, 0.8], [8.6, 3, 1.2]],
        trae: async () => { await Promise.all([fi('bolido', 0.95), fi('formula', 0.95), fi('super', 0.95)]); },
        abre: () => { const lejos: Pieza[] = []; const co = ['#ef5b6b', '#ffc72e', '#47b5e6', '#58c98a', '#ffffff']; for (let k = 0; k < 4; k++) for (let i = 0; i < 24; i++) lejos.push({ g: F.bola(0.3, 1), c: co[(i * 7 + k * 3) % 5], en: [-12 + i, 1 + k * 0.7, -9 - k * 0.7] }); lejos.push(L.caja('#8f9ad0', [0, -0.4, -8.6], 24, 1.2, 0.4), L.caja('#ef4456', [0, 4.6, -11.6], 24, 0.7, 0.4)); const cerca: Pieza[] = []; for (let i = 0; i < 24; i++) cerca.push(L.caja(i % 2 ? '#ef4456' : '#ffffff', [-11.5 + i, 0, -4.2], 1, 0.16, 0.5), L.caja(i % 2 ? '#ef4456' : '#ffffff', [-11.5 + i, 0, 4.4], 1, 0.16, 0.5)); for (let i = 0; i < 6; i++) cerca.push(L.caja('#ffffff', [-10 + i * 4, 0.01, 0.4], 1.8, 0.02, 0.2)); const v = carretera(pasto('#5f6690', ['#2a7ae0', '#7ac8f8', '#e8f8ff'], { sombra: '#6a6ad8', clara: '#fffaf0', contra: '#9af0ff', suelo: '#8a9ae0', niebla: '#a8d0f8', d: [26, 80] }, { solEn: [0.4, 0.42], solR: 0.08, nubes: 1, nubeS: '#b8cdf0' }), lejos, cerca); v.corre(26); return { ...v, anima: (_, dt) => v.paso(dt) }; },
        guion() {
          const cs = [f.bolido, f.formula, f.super]; cs.forEach((c) => { c.visible = true; c.rotation.y = LADO; }); fx.motor(); fx.turbo(); yo.cada(2.6, 0.1, (i) => { for (const c of cs) yo.echa('humo', c.position.clone().add(V(-1.4, 0.2, 0)), { n: 1, vel: 4, dir: V(-1, 0.3), tam: 0.35, vida: 0.5, c: i % 2 ? ['#ffb02e', '#ff5a3a'] : ['#ffffff', '#d8dcf4'] }); });
          yo.siempre((dt, t) => { cs[0].position.set(-5 + t * 3, 0, 2.6 - Math.sin(t * 1.6) * 0.4); cs[1].position.set(2.4 - Math.sin(t * 1.7) * 1.6, 0, -0.4); cs[2].position.set(-1 + Math.sin(t * 2.1) * 1.4, 0, -2.9); cs.forEach((c, i) => { c.rotation.z = Math.sin(t * 30 + i) * 0.01; c.rotation.y = LADO + Math.cos(t * 1.6 + i) * 0.08; for (const k in c.h) if (/^ruedas/.test(k)) c.h[k].rotation.x += dt * 26; }); }); yo.d.luego(1.1, () => { yo.lineas(1, 0.9, 'uPlanas'); fx.turbo(); });
        }, sale: () => esconde(f.bolido, f.formula, f.super) },
      { // Paseo por el espacio
        tinte: ['#1a1450', '#8a5af0'], dura: 2.9, via: [[-9, 2.6, 1.8], [-4, 3.8, 2], [0, 2.4, 2.1], [4, 3.2, 1.8], [9, 3.4, 1.4]],
        trae: async () => { await Promise.all([fi('cohete', 0.8), ac('alien', 1), ac(yo.otro('astronauta'), 1), fi('rover', 0.8)]); }, abre: SETS[6],
        guion() {
          const c = f.cohete; const al = a.alien; const as = a[yo.otro('astronauta')]; const r = f.rover; c.visible = al.visible = as.visible = r.visible = true; al.position.set(1, 0, -0.8); al.rotation.y = 0.2; al.haz(C.saluda); r.position.set(-5, 0, -1.6); r.rotation.y = LADO; as.haz(C.baila); yo.d.pasa(2.8, (k) => { r.position.x = -5 + 4 * k; }, 'l');
          yo.siempre((_, t) => { as.position.set(-2.2 + t * 0.7, 1.2 + Math.abs(Math.sin(t * 1.6)) * 1.8, -0.4); as.rotation.set(Math.sin(t) * 0.3, t * 0.8, 0.2); }); c.position.set(5, 0, -4); yo.d.corre((function* () { yield 0.4; fx.propulsor(); fx.boom(); yo.cam.sacude = 0.5; yo.cada(1.7, 0.04, () => yo.echa('humo', c.position.clone().add(V(0, 0.2, 0)), { n: 3, vel: 6, dir: V(0, -1, 0), cono: 0.7, tam: 0.6, vida: 0.7, c: ['#fff2a0', '#ffb02e', '#ff6a2a', '#ffffff'] })); yo.d.pasa(1.9, (k) => { c.position.y = 12 * k; }, 'e'); })());
        }, sale: () => esconde(f.cohete, a.alien, a[yo.otro('astronauta')], f.rover) },
    ];
  }
  // ───────── Reunión y menú ─────────
  private vertical() { return this.asp < 1; }
  /** Encuadre del menú: deja lugar arriba para el título. */
  private marco(k = 1) { const v = this.vertical(); return v ? { a: [0, 5.9, 0] as P3, w: 6.6 * k, h: 14.2 * k, giro: 0, alto: 3 } : { a: [1.5, 3.05, 0] as P3, w: 14.6 * k, h: 7.4 * k, giro: 0, alto: 3 }; }
  private amigos: { a: Actor | Figura; p: P3; r: number; e: number; clip?: () => void }[] = [];
  private async elenco() {
    const [cast, robot, rex, dragon, uni, prin, astro, hada] = await Promise.all([this.figura('castillo', 1.7), this.actor('robot0', 1.35), this.actor('rex', 1.25), this.actor('dragonazo', 0.9), this.figura('corcel', 0.78), this.actor(this.otro('princesa'), 0.72), this.actor(this.otro('astronauta'), 0.72), this.actor(this.otro('hada'), 0.6)]);
    const v = this.vertical(); const P = (x: number, z: number, vx: number, vz: number): P3 => (v ? [vx, 0, vz] : [x, 0, z]);
    this.amigos = [
      { a: cast, p: v ? [0, -0.05, -12] : [0, -0.05, -13], r: 0, e: v ? 2.4 : 2.6 },
      { a: robot, p: P(-5, -3, -2.5, -4.4), r: 0.45, e: 1.35, clip: () => robot.haz(C.guardia) }, { a: rex, p: P(4.7, -2.8, 2.6, -4.6), r: -0.5, e: 1.25, clip: () => rex.haz(C.guardiaK) },
      { a: uni, p: P(2.9, -2, 1.5, -2.8), r: -0.75, e: 0.78 }, { a: prin, p: P(4.1, 0.4, 2.35, -0.6), r: -0.5, e: 0.72, clip: () => prin.haz(C.parado) }, { a: astro, p: P(-5.6, 0.2, -2.5, -1.8), r: 0.5, e: 0.72, clip: () => astro.haz(C.parado) },
      { a: dragon, p: [0, 0, 0], r: 0, e: 0.9 }, { a: hada, p: [0, 0, 0], r: 0, e: 0.6 },
    ];
  }
  /** Nadie falta: caen, corren y aterrizan alrededor del personaje. */
  private reune(ya: boolean) {
    this.sigue = false; this.pasos = []; this.limpiaEfectos(); this.portal.visible = this.tunel.visible = false; this.velo.u.uLineas.value = 0;
    this.set = L.reino(); this.monta(this.set.g);
    const [cast, robot, rex, uni, prin, astro, dragon, hada] = this.amigos.map((x) => x.a);
    for (const m of this.amigos) { m.a.visible = true; m.a.scale.setScalar(m.e); m.a.position.set(...m.p); m.a.rotation.set(0, m.r, 0); m.clip?.(); }
    void cast; (hada as Actor).haz(C.vuelaHada); (dragon as Actor).haz(C.vueloDragon);
    this.vivos.push((dt, t) => { const q = t * 0.5; const v = this.vertical(); const R = v ? 3.4 : 8.6; dragon.position.set(Math.sin(q) * R, (v ? 7.6 : 5.1) + Math.sin(q * 3) * 0.4, -8 + Math.cos(q) * 1.6); dragon.rotation.set(-Math.sin(q * 3) * 0.1, Math.cos(q) > 0 ? LADO : -LADO, 0); const s = Math.sin(t * 6.5); (dragon as Actor).h.ala_i.rotation.z += s * 0.6; (dragon as Actor).h.ala_d.rotation.z -= s * 0.6; void dt;
      hada.position.set((v ? 1.5 : 3) + Math.sin(t * 0.9) * 0.6, 2.5 + Math.sin(t * 1.7) * 0.35, -0.6); hada.rotation.y = -0.4 + Math.sin(t * 0.9) * 0.4; if (Math.random() < 0.12) this.echa('estrella', hada.position.clone().add(V(0, 0.3, 0)), { n: 1, vel: 0.5, tam: 0.09, vida: 1, g: 1, c: ['#ffe27a', '#fff', '#ffb0e0'] }); galopa(uni as Figura, t, 0.16); });
    const { av, chi } = this; const sitio = this.sitio();
    if (ya) { av.visible = chi.visible = true; this.nave.visible = false; av.scale.setScalar(1.15); av.position.set(...sitio); av.rotation.y = 0.35; av.haz(C.saluda); this.ponChispa(); this.cam.corta(this.marco()); this.listo(); return; }
    this.cam.corta({ a: [0, 5.2, -2], w: 10, h: 6, giro: 16, alto: -6 }); this.nave.position.set(-1.6, 6.4, -4.6); this.nave.scale.setScalar(0.5); av.mira = chi.mira = [0, 0]; for (const x of [robot, rex, uni, prin, astro]) x.visible = false;
    const yo = this; this.d.corre((function* () {
      const nv = yo.nave; nv.visible = true; const llegan = [robot, rex, uni, prin, astro]; for (const x of llegan) x.visible = false; yo.destello('#ffffff', 0.5, 1); fx.boom(); fx.fanfarria();
      yo.portal.tinte('#ff9a4a', '#ffd84a'); yo.portal.position.set(-1.6, 6.4, -5); yo.portal.rotation.set(0, 0.2, 0); yo.portal.scale.setScalar(2.2); yo.portal.visible = true; const v = yo.vertical();
      // La escoba sale disparada de la puerta, da una vuelta y se acerca
      yo.cam.corta({ a: [0, 5.2, -2], w: v ? 5 : 10, h: 6, giro: 16, alto: -6 }); yo.cam.ve({ a: [0, 3.4, 0], w: v ? 6 : 11, h: 6.6, giro: -8, alto: 2 }, 1.5); av.haz(C.montaFeliz); yo.cada(1.5, 0.03, () => yo.echa('estrella', nv.position.clone(), { n: 2, vel: 1.6, abre: [0.4, 0.2, 0.2], tam: 0.17, vida: 1.2, g: 2, c: PAPEL }));
      const cur = new T.CatmullRomCurve3([[-1.6, 6.4, -4.6], [3.2, 5.6, -1.5], [3, 3, 1.6], [-2, 2.4, 2], [sitio[0], 2.4, sitio[2]]].map((p) => V(...(p as P3)))); const tg = V(); yo.d.pasa(1.5, (k) => { cur.getPoint(k, nv.position); cur.getTangent(Math.min(0.99, k), tg); nv.rotation.y = Math.atan2(tg.x, tg.z) - LADO; yo.esc.rotation.set(-tg.y * 0.7, LADO, Math.sin(k * Math.PI) * 0.5); nv.scale.setScalar(0.6 + 0.6 * k); }, 's');
      yo.lineas(0.9, 0.6); yield 0.5; yo.cae3(robot as Actor, 0, C.guardia); yield 0.22; yo.corre3(rex as Actor, 1); yield 0.2; yo.brinca3(astro as Actor); yo.brinca3(prin as Actor); yo.d.luego(0.1, () => { uni.visible = true; const p = yo.amigos[3].p; yo.d.pasa(0.9, (k) => { uni.position.set(p[0] + (1 - k) * 7, Math.sin(k * 9) ** 2 * 0.3 * (1 - k), p[2]); }, 'd'); }); yield 0.6;
      // Salta y cae de pie
      yo.monta2(true); yo.s.attach(yo.esc); yo.esc.visible = true; yo.ruta(yo.esc, [[yo.esc.position.x, yo.esc.position.y, yo.esc.position.z], [2, 5, 1], [9, 8, -4]], 0.9, 's'); yo.d.luego(1, () => { yo.esc.visible = false; }); av.haz(C.mortal, { cruce: 0.08 }); const p0 = av.position.clone(); const e0 = av.scale.x; av.rotation.set(0, 0.35, 0); yo.d.pasa(0.55, (k) => { av.position.lerpVectors(p0, V(...sitio), k); av.position.y += Math.sin(k * Math.PI) * 1.3; av.scale.setScalar(e0 + (1.15 - e0) * k); }, 'l'); yo.ponChispa(true); yo.d.pasa(0.4, (k) => yo.portal.scale.setScalar(Math.max(0.01, 2.2 * (1 - k)))); yield 0.55;
      yo.portal.visible = false; av.haz(C.aterriza, { cruce: 0.05 }); fx.pisada(); fx.oro(); tacto.fuerte(); yo.cam.sacude = 0.6; yo.onda([sitio[0], 0.08, sitio[2]], 6, 0.7, '#ffe27a'); yo.echa('estrella', V(...sitio), { n: 26, vel: 8, arriba: 1, tam: 0.2, vida: 1.2, g: 8, c: PAPEL }); yo.cam.ve(yo.marco(), 0.9); yield 0.3;
      yo.listo(); for (let i = 0; i < 5; i++) { yo.papel(-5 + i * 2.5, 6, -1, 12); if (i % 2) yo.cohete(-6 + i * 3, 6.5, -9); yield 0.1; if (i === 1) av.haz(C.victoria, { cruce: 0.2 }); } yield 0.2; yield 1.4; if (!yo.ocupado) av.haz(C.saluda, { cruce: 0.3 });
    })());
  }
  private listo() { this.reunidos = true; this.pideTruco(); this.alReunir(); }
  private sitio(): P3 { return this.vertical() ? [-0.95, 0, 1.2] : [-2.2, 0, 1.6]; }
  private ponChispa(vuela = false) { const c = this.chi; const v = this.vertical(); const p: P3 = v ? [-2.1, 0, 2.3] : [-3.85, 0, 2]; const e0 = c.scale.x; const p0 = c.position.clone(); const y0 = 0.55; if (vuela) { c.haz(C.cae); this.d.pasa(0.6, (k) => { c.position.lerpVectors(p0, V(...p), k); c.position.y += Math.sin(k * Math.PI); c.scale.setScalar(e0 + (0.62 - e0) * k); c.rotation.set(0, y0, 0); if (k >= 1) c.haz(C.mira); }, 'l'); } else { c.position.set(...p); c.scale.setScalar(0.62); c.rotation.set(0, y0, 0); c.haz(C.mira); } }
  private cae3(a: Actor, i: number, c: typeof C.guardia) { const p = this.amigos[i + 1].p; a.visible = true; a.haz(C.cae, { cruce: 0 }); this.d.pasa(0.45, (k) => { a.position.set(p[0], 9 * (1 - k), p[2]); if (k >= 1) { a.haz(C.aterriza, { cruce: 0.04 }); fx.boom(); this.cam.sacude = 0.7; this.onda([p[0], 0.08, p[2]], 5, 0.6, '#ffffff'); this.echa('humo', V(...p), { n: 14, vel: 6, arriba: 0.4, tam: 0.6, vida: 0.8, c: this.set.polvo }); this.d.luego(0.9, () => a.haz(c, { cruce: 0.3 })); } }, 'e'); }
  private corre3(a: Actor, i: number) { const p = this.amigos[i + 1].p; a.visible = true; a.haz(C.corre(0.5)); a.rotation.y = -LADO; this.d.pasa(0.9, (k) => { a.position.set(p[0] + 7 * (1 - k), 0, p[2]); if (k >= 1) { this.gira(a, this.amigos[i + 1].r, 0.2); a.haz(C.ruge, { cruce: 0.1 }); this.d.luego(0.4, () => fx.rugido()); this.d.luego(1.5, () => a.haz(C.guardiaK, { cruce: 0.3 })); } }, 'd'); }
  private brinca3(a: Actor) { const m = this.amigos.find((x) => x.a === a)!; a.visible = true; a.haz(C.mortal, { cruce: 0 }); this.d.pasa(0.6, (k) => { a.position.set(m.p[0] * (1 + 0.8 * (1 - k)), Math.sin(k * Math.PI) * 2.4, m.p[2]); if (k >= 1) { fx.pop(); a.haz(C.brinca); this.d.luego(1.6, () => a.haz(C.parado, { cruce: 0.3 })); } }, 'l'); }

  /** El niño tocó durante la entrada: directo a la reunión. */
  salta() { if (this.reunidos || !this.av) return; this.d.limpia(); this.limpiaEfectos(); this.pasos = []; this.vivos = []; this.velo.u.uDestello.value = this.velo.u.uPlanas.value = this.velo.u.uLineas.value = 0; this.velo.u.uIris.value = 2; this.cam.sacude = 0; void Promise.resolve(this.amigos.length ? undefined : this.elenco()).then(() => { if (this.reunidos) return; const queda = new Set<T.Object3D>([...this.amigos.map((m) => m.a), this.av, this.chi, this.esc]); for (const o of this.trastos) this.s.remove(o); this.s.attach(this.av); this.s.attach(this.chi); for (const o of this.s.children) if (((o as Actor).h) && !queda.has(o)) o.visible = false; else if ((o as T.Sprite).isSprite) o.visible = false; this.reune(true); }); }

  /** Entre hechizo y hechizo el personaje piensa, saluda y vuelve a empezar. */
  private menu(dt: number) { if (this.ocupado) return; this.espera -= dt; if (this.espera <= 0) this.d.corre(this.hechizo()); }
  private proximo: Truco = 'conejo';
  private pideTruco() { if (!this.orden.length) this.orden = revuelve(TRUCOS).filter((x) => x !== this.avatar); this.proximo = this.truco++ === 0 ? 'letras' : this.orden.pop()!; void Promise.all(({ letras: [], cofre: ['cofre'], robot: ['robot6'], rex: ['raptor'], kaiju: ['kaiju2'], unicornio: ['unicornio'], dragon: ['dragon'], hada: ['pastelera'] } as Partial<Record<Truco, string[]>>)[this.proximo]?.map((m) => molde(m)) ?? [molde(this.proximo)]); }
  private *hechizo(): Guion {
    this.ocupado = true; const t = this.proximo; const { av } = this; const v = this.vertical(); const P = v ? V(1.05, 1.1, 2.3) : V(0.9, 1.2, 1.4); const col = PAPEL[this.truco % 5];
    // Carga: gira la mano, junta estrellas y dispara
    av.haz(C.trompoBrazo, { cruce: 0.2 }); this.gira(av, 0.75, 0.3); fx.energia(); for (let i = 0; i < 12; i++) { const h = av.donde('mano_d', 0, 0.2, 0.2); const g = i * 0.9; this.echa('estrella', h.clone().add(V(Math.cos(g) * 0.7, Math.sin(g) * 0.7, 0.2)), { n: 2, vel: 0.6, tam: 0.12, vida: 0.5, c: [col, '#fff'] }); yield 0.06; }
    av.haz(C.conjura, { cruce: 0.12, vel: 1.4 }); yield 0.42; const m = av.donde('mano_d', 0, 0.2, 0.3); fx.fiu(); const cur = new T.QuadraticBezierCurve3(m, m.clone().lerp(P, 0.5).add(V(0, 1.4, 0)), P); let u = 0; yield this.d.pasa(0.42, (k) => { while (u <= k) { this.echa('estrella', cur.getPoint(u), { n: 3, vel: 0.9, tam: 0.15, vida: 0.7, g: 1, c: [col, '#ffffff', '#ffe27a'] }); u += 0.07; } }, 's');
    fx.pop(); fx.campanitas(); this.chispazo(P.clone(), 1.7, col, 0.3); this.onda(P.clone(), 2.2, 0.5, col, this.cam.c.position.clone()); this.echa('humo', P, { n: 16, vel: 3.4, arriba: 0.6, tam: 0.5, vida: 0.7, c: ['#ffffff', col, '#fff3c0'] }); this.echa('estrella', P, { n: 14, vel: 6, tam: 0.16, vida: 1, g: 6, c: PAPEL }); this.gira(av, 0.35, 0.4); av.haz(C.brinca, { cruce: 0.2 }); this.chi.haz(C.brinca, { cruce: 0.2 });
    yield* this.actua(t, P, col); this.chi.haz(C.mira, { cruce: 0.3 }); av.haz(this.truco % 2 ? C.saluda : C.mira, { cruce: 0.3 }); this.espera = 1.6 + Math.random() * 1.4; this.ocupado = false; this.pideTruco();
  }
  private *sale(o: T.Object3D, e: number): Guion { yield this.d.pasa(0.25, (k) => o.scale.setScalar(Math.max(0.01, e * (1 - k))), 'e'); const p = o.position.clone().add(V(0, 0.5, 0)); fx.pop(); this.echa('humo', p, { n: 9, vel: 2.4, tam: 0.4, vida: 0.6, c: ['#ffffff', '#fff3c0'] }); this.echa('estrella', p, { n: 8, vel: 4, tam: 0.13, vida: 0.8, g: 4, c: PAPEL }); this.s.remove(o); this.gente = this.gente.filter((x) => x !== o); suelta2(o); }
  private *actua(t: Truco, P: T.Vector3, col: string): Guion {
    const suelo: P3 = [P.x, 0, P.z]; const v = this.vertical(); const lejos = v ? 4.6 : 8.5;
    const trae = function* (yo: Portada3, id: string, e: number, vivo: boolean): Generator<number, Actor | Figura, void> { let o: Actor | Figura | null = null; void (vivo ? yo.actor(id, e) : yo.figura(id, e)).then((x) => { o = x; }); for (let i = 0; i < 60 && !o; i++) yield 0.03; const r = o! as Actor | Figura; r.visible = true; r.position.set(...suelo); r.scale.setScalar(0.01); yo.d.pasa(0.45, (k) => r.scale.setScalar(Math.max(0.01, e * k)), 'b'); return r; };
    if (t === 'letras') {
      const ls = [...VOCALES].map((q, i) => { const s = letra3(q, PAPEL[i]); s.position.copy(P); this.s.add(s); return s; }); const R = v ? 1.15 : 1.9; let a = 0;
      yield this.d.pasa(3.4, (k) => { a = k * 7; ls.forEach((s, i) => { const g = a + i * 1.257; const r = R * Math.min(1, k * 5) * (1 - Math.max(0, k - 0.86) / 0.14); s.position.set(P.x + Math.cos(g) * r, P.y + 0.75 + Math.sin(g) * r * 0.55, P.z + Math.sin(g) * 0.3); const l = Math.max(0, Math.sin(k * 20 - i * 1.1)); s.scale.setScalar(Math.max(0.01, 1.15 * Math.min(1, k * 6) * (1 + 0.3 * l ** 4) * (1 - Math.max(0, k - 0.9) / 0.1))); }); }, 'l');
      this.echa('estrella', P.clone().add(V(0, 0.7, 0)), { n: 24, vel: 7, tam: 0.17, vida: 1, g: 5, c: PAPEL }); fx.campanitas(); for (const s of ls) { this.s.remove(s); s.material.map?.dispose(); s.material.dispose(); } return;
    }
    if (t === 'cohete' || t === 'pastel' || t === 'cofre' || t === 'pez' || t === 'bolido') {
      const e = { cohete: 0.42, pastel: 0.5, cofre: 0.75, pez: 0.7, bolido: 0.55 }[t]; const o = (yield* trae(this, t, e, false)) as Figura; yield 0.5;
      if (t === 'cohete') { fx.propulsor(); this.cada(1.5, 0.04, () => this.echa('humo', o.position.clone(), { n: 2, vel: 4, dir: V(0, -1, 0), cono: 0.6, tam: 0.28, vida: 0.5, c: ['#fff2a0', '#ffb02e', '#ffffff'] })); this.d.pasa(0.6, (k) => { o.position.x = suelo[0] + Math.sin(k * 40) * 0.03; }); yield 0.6; fx.fiu(); yield this.d.pasa(1.1, (k) => { o.position.y = 11 * k; o.rotation.y = k * 5; }, 'e'); this.s.remove(o); suelta2(o); return; }
      if (t === 'bolido') { fx.motor(); yield 0.4; const c = new T.CatmullRomCurve3([V(...suelo), V(suelo[0] + 1.5, 0, suelo[2] + 0.6), V(suelo[0], 0, suelo[2] + 1.6), V(suelo[0] - 1.6, 0, suelo[2] + 0.8), V(...suelo)], false); const tg = V(); for (const q of [0, 1]) { fx.turbo(); yield this.d.pasa(1.1, (k) => { c.getPoint(k, o.position); c.getTangent(k, tg); o.rotation.y = Math.atan2(tg.x, tg.z); for (const h in o.h) if (/^ruedas/.test(h)) o.h[h].rotation.x += 0.4; if (Math.random() < 0.4) this.echa('humo', o.position.clone().add(V(0, 0.15, 0)), { n: 1, vel: 1, tam: 0.24, vida: 0.5, c: ['#fff', '#e0e4f8'] }); }, 'l'); void q; } yield* this.sale(o, e); return; }
      if (t === 'pez') { for (let i = 0; i < 3; i++) { fx.gota(); this.echa('gota', V(...suelo), { n: 12, vel: 4, arriba: 1.8, tam: 0.12, vida: 0.7, g: 10, c: ['#8aeaff', '#ffffff'] }); this.onda([o.position.x, 0.08, suelo[2]], 1.4, 0.5, '#8aeaff'); const x0 = suelo[0] + (i % 2 ? 1 : -0.2); const d = i % 2 ? -1 : 1; yield this.d.pasa(0.8, (k) => { o.position.set(x0 + d * 1.2 * k, Math.sin(k * Math.PI) * 1.9, suelo[2]); o.rotation.set(-Math.cos(k * Math.PI) * 1.1, d * LADO, 0, 'YXZ'); }, 'l'); } yield* this.sale(o, e); return; }
      if (t === 'cofre') { fx.oro(); this.cada(1.6, 0.08, () => this.echa('estrella', P.clone().add(V(0, -0.4, 0)), { n: 3, vel: 6, dir: V(0, 1, 0.2), cono: 0.7, tam: 0.17, vida: 1.1, g: 9, c: ['#ffd84a', '#ffb02e', '#fff3a8'] })); this.d.pasa(1.6, (k) => { o.rotation.z = Math.sin(k * 40) * 0.05; o.position.y = Math.abs(Math.sin(k * 14)) * 0.12; }, 'l'); yield 2; } else { this.d.pasa(2, (k) => { o.rotation.y = k * 7; o.position.y = Math.abs(Math.sin(k * 12)) * 0.25; }, 'l'); this.cada(1.8, 0.3, () => { fx.pop(); this.papel(P.x, 3, P.z, 10); }); yield 2.2; } yield* this.sale(o, e); return;
    }
    const id = { conejo: 'conejo', dragon: 'dragon', gato: 'gato', robot: 'robot6', rex: 'raptor', unicornio: 'unicornio', hada: 'pastelera', kaiju: 'kaiju2' }[t]; const e = { conejo: 0.85, dragon: 0.8, gato: 0.8, robot: 0.62, rex: 0.6, unicornio: 0.8, hada: 0.85, kaiju: 0.62 }[t]; const vivo = !!(yield* esVivo(id)); const a = (yield* trae(this, id, e, vivo)) as Actor; const hazlo = (c: Parameters<Actor['haz']>[0], o?: Parameters<Actor['haz']>[1]) => (vivo ? a.haz(c, o) : 0); a.rotation.y = -0.3;
    if (t === 'robot') { hazlo(C.despierta); fx.energia(); yield 1; hazlo(C.tajo); yield 0.4; fx.pieza(); this.chispazo(P.clone().add(V(0.3, 0.2, 0.8)), 1, '#8af4ff'); yield 0.5; hazlo(C.mortal, { vel: 0.8 }); yield 0.9; hazlo(C.victoria); fx.fanfarria(); yield 1.5; } else if (t === 'kaiju' || t === 'rex') { hazlo(C.ruge); yield 0.45; fx.rugido(); this.cam.sacude = 0.4; this.onda(P.clone().add(V(0, 0.3, 0.4)), 2.4, 0.5, '#ffffff', this.cam.c.position.clone()); this.av.haz(C.asombro, { cruce: 0.1 }); yield 1.1; hazlo(C.baila, { cruce: 0.2 }); this.av.haz(C.baila, { cruce: 0.2 }); fx.fanfarria(); yield 2; } else if (t === 'dragon') { hazlo(C.brinca); yield 0.7; if (vivo) { hazlo(C.sopla); yield 0.6; fx.aliento(); const b = a.donde('cabeza', 0, 0.2, 0.5); this.cada(0.7, 0.04, () => this.echa('humo', b, { n: 2, vel: 6, dir: V(0.7, 0.3, 0.8), cono: 0.35, tam: 0.24, vida: 0.4, c: ['#fff2a0', '#ffb02e', '#ff6a2a'] })); yield 0.9; } hazlo(C.saluda, { cruce: 0.2 }); yield 1.2; } else { hazlo(C.brinca); yield 0.9; hazlo(C.baila, { cruce: 0.2 }); fx.campanitas(); this.cada(1.6, 0.25, (i) => this.echa('estrella', P.clone().add(V((i % 3) - 1, 0.6, 0)), { n: 2, vel: 1.5, tam: 0.14, vida: 0.9, g: -0.6, c: [col, '#fff'] })); yield 1.9; }
    if (t === 'conejo' || t === 'gato' || t === 'unicornio') { a.rotation.y = LADO; hazlo(C.corre(0.36), { cruce: 0.1 }); fx.fiu(); yield this.d.pasa(0.9, (k) => { a.position.x = suelo[0] + lejos * k; }, 'e'); this.s.remove(a); this.gente = this.gente.filter((x) => x !== a); suelta2(a); } else yield* this.sale(a, e);
  }
  /** Tocar la pantalla del menú: el personaje conjura de inmediato y los demás reaccionan. */
  toca(x: number, y: number) {
    if (!this.reunidos) return this.salta(); const r = new T.Raycaster(); r.setFromCamera(new T.Vector2(x * 2 - 1, 1 - y * 2), this.cam.c); const p = V(); let mejor: Actor | Figura | null = null; let d = 1.1;
    for (const a of [this.av, this.chi, ...this.amigos.slice(1).map((m) => m.a)]) { p.copy(a.position).add(V(0, a.scale.x * 1.1, 0)); const q = r.ray.distanceToPoint(p) / Math.max(0.7, a.scale.x); if (q < d) { d = q; mejor = a; } }
    if (!mejor || mejor === this.av) { if (!this.ocupado) this.espera = 0; return; }
    const a = mejor; tacto.medio(); this.echa('estrella', a.position.clone().add(V(0, a.scale.x * 2, 0.5)), { n: 9, vel: 3.4, tam: 0.14, vida: 0.8, g: 4, c: PAPEL });
    const m = this.amigos.find((q) => q.a === a); if (a === this.amigos[1].a) { (a as Actor).haz(C.gancho); fx.pieza(); this.d.luego(0.9, () => m?.clip?.()); } else if (a === this.amigos[2].a) { (a as Actor).haz(C.ruge); this.d.luego(0.4, () => fx.rugido()); this.d.luego(1.5, () => m?.clip?.()); } else if (m && !m.clip) { fx.campanitas(); } else { (a as Actor).haz(C.brinca); fx.boing(); this.d.luego(1.4, () => (m ? m.clip?.() : (a as Actor).haz(C.mira, { cruce: 0.2 }))); }
  }
  /** Al tocar Jugar todos festejan y la cámara se lanza hacia el personaje. */
  juega() { const { av } = this; this.ocupado = true; this.reunidos = false; av.haz(C.victoria, { cruce: 0.15 }); for (const m of this.amigos.slice(1)) if (m.clip) (m.a as Actor).haz(C.brinca, { cruce: 0.2 }); fx.fanfarria(); this.echa('estrella', av.position.clone().add(V(0, 1.4, 0.4)), { n: 30, vel: 8, tam: 0.18, vida: 1.2, g: 6, c: PAPEL }); for (let i = 0; i < 4; i++) this.d.luego(i * 0.25, () => { this.papel(-4 + i * 2.6, 6, 0, 14); }); this.d.luego(1.2, () => av.haz(C.saluda, { cruce: 0.2 })); this.cam.ve({ a: [av.position.x + (this.vertical() ? 0.4 : 0), 2, 1.2], w: this.vertical() ? 3.6 : 5.6, h: 4.2, giro: 10, alto: 2 }, 2.4); }
  parla(si: boolean) { if (si === this.habla || !this.reunidos) return; this.habla = si; this.chi.haz(si ? C.saluda : C.mira, { cruce: 0.25 }); }
}
function* esVivo(id: string): Generator<number, boolean, void> { let r: boolean | null = null; void molde(id).then((m) => { r = m.cab.huesos.some((h) => h[0] === 'muslo_i'); }); for (let i = 0; i < 100 && r === null; i++) yield 0.03; return !!r; }
/** Suelta materiales y esqueleto, pero no la malla: el molde se vuelve a usar. */
function suelta2(o: T.Object3D) { const f = o as Figura; f.fuera?.(); }
function castillo(x: number, y: number, z: number): Pieza[] { return [L.caja('#f0d8f0', [x, y, z], 3, 2.6, 1.6), ...[-1.7, 0, 1.7].flatMap((q, i): Pieza[] => [{ g: F.cil(0.5, 0.56, 3.6 + (i === 1 ? 1.4 : 0), 10), c: '#ffe8f8', en: [x + q, y, z] }, { g: F.cono(0.76, 1.5, 10), c: i === 1 ? '#8a5ae0' : '#ff7ab8', en: [x + q, y + 3.6 + (i === 1 ? 1.4 : 0), z] }])]; }
