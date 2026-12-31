import * as T from 'three';
import { fx } from '../audio/efectos';
import { tacto } from '../core/haptica';
import { Actor, type Clip } from './actor';
import { Pelea } from './batalla3';
import * as C from './clips';
import type { Toma } from './direccion';
import type { Set3 } from './escenarios';
import { LUZ } from './material';
import { Figura, molde } from './modelo';
import { Obra } from './obra';
import { ganaste, PARTES, tambien } from './partes';
import { F, objeto } from './utileria';

export type Guion = Generator<number, void, void>;
export const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
export const PAPEL = ['#ffc72e', '#ef5b6b', '#47b5e6', '#58c98a', '#a98cf0', '#ffffff'];
export type Llegada = 'propulsor' | 'grua' | 'tierra' | 'magia' | 'burbuja' | 'estrella';
type P3 = [number, number, number];

/** Rayos de luz que giran detrás de lo que se presume. */
export class Halo extends T.Mesh<T.PlaneGeometry, T.ShaderMaterial> {
  constructor(a: string, b: string) {
    super(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'varying vec2 v; void main(){ v=uv*2.0-1.0; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);} ',
      fragmentShader: 'varying vec2 v; uniform float uT,uK; uniform vec3 A,B; void main(){ float r=length(v); float a=atan(v.y,v.x); float s=step(0.5,fract(a*1.9099+uT*0.12)); float o=smoothstep(1.0,0.25,r)*mix(0.35,0.95,s)*uK; vec3 c=mix(A,B,s); c=mix(c,vec3(1.0),1.0-smoothstep(0.2,0.36,r)); if(r>1.0) discard; gl_FragColor=vec4(c,max(o,(1.0-smoothstep(0.2,0.36,r))*0.8*uK)); }',
      uniforms: { uK: { value: 0 }, A: { value: new T.Color(a) }, B: { value: new T.Color(b) } } }));
    this.material.uniforms.uT = LUZ.uT; this.visible = false;
  }
  set k(x: number) { this.material.uniforms.uK.value = x; this.visible = x > 0.01; }
}

/** Ayudas de dirección que comparten las aventuras y la portada: rutas, cortinas, papelitos y cohetes. */
export abstract class Teatro extends Pelea {
  protected abstract avatar: string;
  /** Un acompañante que no sea el mismo personaje del niño. */
  protected otro(id: string) { return id !== this.avatar ? id : ({ princesa: 'maga', principe: 'mago', hada: 'chispa', sirena: 'princesa' } as Record<string, string>)[id] ?? 'tigre'; }
  protected vive(dt: number) { this.vivePelea(dt); for (const g of this.gente) if (g.visible && g instanceof Actor) g.paso(dt); }
  protected gente: Figura[] = [];
  protected async actor(id: string, escala = 1): Promise<Actor> { const a = new Actor(await molde(id)); a.scale.setScalar(escala); a.visible = false; this.gente.push(a); this.s.add(a); return a; }
  protected async figura(id: string, escala = 1): Promise<Figura> { const a = new Figura(await molde(id)); a.scale.setScalar(escala); a.visible = false; this.s.add(a); return a; }
  protected di(t: string, clase = 'heroe', s = 1.6) { this.alLetrero({ t, clase }); this.alDecir(t); this.d.luego(s, () => this.alLetrero(null)); }
  /** Cambia de lugar cerrando y abriendo un círculo. */
  protected *cambia(set: Set3, prepara: () => void): Guion { yield* this.iris(true); this.limpiaEfectos(); this.pasos = []; this.lineas(0, 0.01); this.set = set; this.monta(set.g); prepara(); this.d.corre(this.iris(false)); }
  protected ruta(o: T.Object3D, ps: P3[], d: number, c: 's' | 'e' | 'd' | 'l' = 's', mira = false) { const q = new T.CatmullRomCurve3(ps.map((p) => V(...p)), false, 'catmullrom', 0.5); const t = V(); return this.d.pasa(d, (x) => { q.getPoint(Math.min(1, x), o.position); if (mira && x < 0.995) { q.getTangent(Math.max(0.001, x), t); o.rotation.set(-Math.asin(T.MathUtils.clamp(t.y, -1, 1)), Math.atan2(t.x, t.z), 0, 'YXZ'); } }, c); }
  protected gira(o: T.Object3D, y: number, d: number) { const y0 = o.rotation.y; return this.d.pasa(d, (x) => { o.rotation.y = y0 + (y - y0) * x; }); }
  protected cada(dur: number, paso: number, f: (i: number) => void) { const yo = this; this.d.corre((function* () { for (let i = 0; i * paso < dur; i++) { f(i); yield paso; } })()); void yo; }
  protected siempre(f: (dt: number, t: number) => void) { let t = 0; const g = (dt: number) => { t += dt; f(dt, t); }; this.pasos.push(g); return () => { this.pasos = this.pasos.filter((x) => x !== g); }; }
  protected papel(x: number, y: number, z = 0, n = 16) { this.echa('confeti', [x, y, z], { n, vel: 5, abre: [2.6, 0.4, 1], tam: 0.24, vida: 2.8, g: 3, roce: 1.4, c: PAPEL }); }
  protected cohete(x: number, y: number, z: number, c = PAPEL[Math.floor(Math.random() * 5)]) { const o = V(x, 0.4, z); fx.fiu(); const yo = this; this.d.corre((function* () { yo.cada(0.5, 0.05, () => yo.echa('chispa', o.clone(), { n: 2, vel: 3, dir: V(0, -1, 0), tam: 0.3, vida: 0.3, c: ['#fff2a0'] })); yield yo.d.pasa(0.55, (k) => { o.y = 0.4 + (y - 0.4) * k; }, 'd'); fx.boom(); yo.chispazo(o.clone(), 2.6, c, 0.3); yo.echa('chispa', o.clone(), { n: 34, vel: 11, arriba: 1, tam: 0.8, vida: 1, g: 5, roce: 2.4, c: [c, '#ffffff'] }); yo.echa('estrella', o.clone(), { n: 10, vel: 6, arriba: 1, tam: 0.16, vida: 1.2, g: 3, c: [c, '#fff2a0'] }); })()); }
  protected anda(a: Actor, a0: P3, b: P3, d: number, clip: Clip = C.paseo) { a.visible = true; a.haz(clip, { cruce: 0.15 }); a.rotation.set(0, Math.atan2(b[0] - a0[0], b[2] - a0[2]), 0); a.position.set(...a0); return this.ruta(a, [a0, b], d, 'l'); }
}

/**
 * Una aventura por lección: cada reto entrega piezas de verdad y, al completar
 * el modelo, empieza un final animado con el personaje del niño.
 */
export abstract class Aventura extends Teatro {
  obra!: Obra; cuerpo!: Figura; av!: Actor;
  protected escala = 1; protected llega: Llegada = 'propulsor'; protected brillo = '#ffd84a'; protected fondo = '#5a7aff';
  /** Dónde espera el personaje y de qué tamaño se ve junto a lo que arma. */
  protected junto: P3 = [2.5, 0, 1.5]; protected avE = 0.62; protected alto = 3.2; protected ancho = 6.2;
  private halo!: Halo; private hechas = 0; private corte = 0; ocupada = false; private alListo: (() => void) | null = null;
  readonly lista: Promise<void>;
  constructor(readonly total: number, readonly vuelta: number, protected avatar: string) {
    super();
    this.lista = Promise.resolve().then(() => this.abre(avatar));
  }
  protected abstract readonly modelo: string;
  protected abstract lugar(): Set3;
  protected abstract final(): Guion;
  /** Lo que haga falta para el final se pide mientras el niño juega. */
  protected async trae(): Promise<void> { /* cada tema */ }
  protected quien(): string { return this.modelo; }
  /** Gesto del modelo cuando recibe una pieza. */
  protected presume(_j: number) { /* cada tema */ }

  private async abre(avatar: string) {
    const [m, a] = await Promise.all([molde(this.quien()), molde(avatar)]);
    const vivo = m.cab.huesos.some((h) => h[0] === 'muslo_i');
    this.cuerpo = vivo ? new Actor(m) : new Figura(m, { grueso: 0.0028 }); this.cuerpo.scale.setScalar(this.escala);
    this.obra = new Obra(this.cuerpo, PARTES[this.modelo]);
    this.av = new Actor(a); this.gente.push(this.av); this.av.scale.setScalar(this.avE);
    this.set = this.lugar(); this.monta(this.set.g); this.halo = new Halo(this.fondo, this.brillo);
    this.s.add(this.cuerpo, this.av, this.halo); this.quieto(0);
    this.extra = this.trae();
  }
  private extra: Promise<void> = Promise.resolve();
  protected override vive(dt: number) { super.vive(dt); if (this.cuerpo instanceof Actor && this.cuerpo.visible && !this.gente.includes(this.cuerpo)) this.cuerpo.paso(dt); if (this.cuerpo) { const u = this.cuerpo.u.uDestello; u.value = Math.max(0, u.value - dt * 4); } }
  protected override yaAnda(a: Actor) { return this.gente.includes(a) || a === (this.cuerpo as unknown); }
  protected toma(giro = 0, k = 1): Toma { const h = this.alto * 1.32 * k; return { a: [this.junto[0] * 0.2, this.alto * 0.5 - h * 0.05, 0], w: this.ancho * k, h, giro, alto: 7 }; }
  /** Entre retos: la obra a medio armar y el personaje mirándola. */
  protected quieto(d = 0.8) { this.av.visible = true; this.av.position.set(...this.junto); this.av.rotation.set(0, -0.75, 0); this.av.haz(C.mira, { cruce: 0.3 }); if (this.cuerpo instanceof Actor) this.cuerpo.haz(C.parado, { cruce: 0.3 }); if (d) this.cam.ve(this.toma(-6), d); else this.cam.corta(this.toma(-6)); }

  // ── Una pieza ganada ──
  gana(reto: number, alListo: () => void) {
    const n = this.obra?.e.length ?? 7; const a = Math.floor((reto * n) / this.total); const b = Math.max(a + (reto === this.total - 1 ? 1 : 0), Math.floor(((reto + 1) * n) / this.total));
    this.ocupada = true; this.alListo = alListo; this.hechas = Math.min(n, b); const c = ++this.corte;
    const yo = this; void this.lista.then(() => { if (c === yo.corte && yo.ocupada) yo.d.corre(yo.entrega(a, Math.min(n, b))); });
  }
  /** El niño tocó la pantalla: se termina de armar de golpe. */
  salta() {
    if (!this.ocupada || !this.obra) return;
    this.d.limpia(); this.limpiaEfectos(); this.pasos = []; for (let j = 0; j < this.hechas; j++) this.obra.pon(j);
    this.halo.k = 0; this.grua(null); this.burbuja(null); this.cuerpo.u.uEnergia.value = 0; this.velo.u.uDestello.value = this.velo.u.uLineas.value = this.velo.u.uPlanas.value = 0; this.cam.sacude = 0; this.quieto(0); this.acaba();
  }
  private acaba() { this.ocupada = false; this.alLetrero(null); const f = this.alListo; this.alListo = null; f?.(); }
  private *entrega(a: number, b: number): Guion {
    for (let j = a; j < b; j++) yield* this.pieza(j, j > a, b - a > 1);
    yield* this.luce(b - 1); this.quieto(); this.acaba();
  }
  private gancho: T.Group | null = null; private pompa: T.Mesh | null = null;
  private grua(en: T.Vector3 | null, r = 1) {
    if (!en) { if (this.gancho) this.gancho.visible = false; return; }
    this.gancho ??= (() => { const g = objeto([{ g: F.cil(0.035, 0.035, 14, 6), c: '#4a4668', en: [0, 0.3, 0] }, { g: F.caja(0.5, 0.36, 0.3), c: '#ffc22e', en: [0, 0.1, 0] }, { g: new T.TorusGeometry(0.17, 0.05, 8, 16, 4.6), c: '#8a90b0', en: [0, -0.12, 0], giro: [0, 0, 130] }], { sombra: false }); this.s.add(g); return g; })();
    this.gancho.visible = true; this.gancho.position.set(en.x, en.y + r * 0.8, en.z);
  }
  private burbuja(en: T.Vector3 | null, r = 1) {
    if (!en) { if (this.pompa) this.pompa.visible = false; return; }
    this.pompa ??= (() => { const m = new T.Mesh(new T.SphereGeometry(1, 24, 16), new T.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'varying vec3 n,v; void main(){ vec4 w=modelMatrix*vec4(position,1.0); n=normalize(mat3(modelMatrix)*normal); v=normalize(cameraPosition-w.xyz); gl_Position=projectionMatrix*viewMatrix*w;} ', fragmentShader: 'varying vec3 n,v; void main(){ float r=1.0-max(0.0,dot(normalize(n),normalize(v))); vec3 c=mix(vec3(0.75,0.95,1.0),vec3(1.0,0.75,0.95),0.5+0.5*sin(r*7.0+n.y*3.0)); float b=step(0.978,dot(normalize(n),normalize(vec3(-0.5,0.7,0.6)))); gl_FragColor=vec4(mix(c,vec3(1.0),b),max(pow(r,1.6)*0.85+0.08,b*0.95)); }' })); this.s.add(m); return m; })();
    this.pompa.visible = true; this.pompa.position.copy(en); this.pompa.scale.setScalar(r);
  }
  /** Presenta la pieza de cerca, la hace volar a su lugar y la encaja con todo el peso. */
  private *pieza(j: number, otra: boolean, corta: boolean): Guion {
    const { obra, cam, d } = this; const q = obra.e[j]; const c = obra.centro(q); const R = obra.radio(q); const k = T.MathUtils.clamp(0.95 / R, 0.32, 3.2);
    const lugar = V(0, this.alto * 0.52, this.alto * 0.5 + 3.2); const L = this.llega; const eje = V(0.12, 1, 0).normalize(); const pos = V();
    const pon = (p: T.Vector3, e: number, g: number) => { pos.copy(p); q.k = e; q.off.copy(p).sub(c); q.giro.setFromAxisAngle(eje, g); };
    this.cuerpo.updateWorldMatrix(true, false); if (this.cuerpo instanceof Actor) this.cuerpo.haz(C.parado, { cruce: 0.3 }); this.av.haz(C.asombro, { cruce: 0.2 });
    // Llega desde fuera de cuadro
    cam.corta({ a: [0, lugar.y - 0.35, lugar.z], w: 5.6, h: 4.6, giro: otra ? 10 : -10, alto: -3 }); cam.ve({ a: [0, lugar.y - 0.3, lugar.z], w: 4.6, h: 3.9, giro: 0, alto: 2 }, 0.7, 'd');
    this.halo.position.set(0, lugar.y, lugar.z - 1.3); this.halo.scale.setScalar(3.4); d.pasa(0.5, (x) => { this.halo.k = x; });
    const de = { propulsor: V(-5, 6, 1), grua: V(0, 7, 0), tierra: V(0.6, -3.6, 0), magia: V(3, 1, -1), burbuja: V(-0.8, -4, 0), estrella: V(6, 6, -2) }[L].add(lugar);
    ({ propulsor: fx.propulsor, grua: fx.motor, tierra: fx.crujido, magia: fx.campanitas, burbuja: fx.gota, estrella: fx.fiu })[L]();
    if (L === 'tierra') { this.echa('roca', [lugar.x, lugar.y - 1.9, lugar.z], { n: 16, vel: 6, arriba: 1.5, abre: [1, 0, 0.3], tam: 0.17, vida: 0.9, g: 13, c: this.set.piedra }); cam.sacude = 0.6; }
    const rastro = (t: number) => { let u = 0; const f = (dt: number) => { t -= dt; u -= dt; if (t < 0) { this.pasos.splice(this.pasos.indexOf(f), 1); return; } if (u > 0) return; u = 0.045; if (L === 'propulsor') this.echa('humo', pos.clone().add(V(0, -0.6, 0)), { n: 2, vel: 2.4, dir: V(0, -1, 0), tam: 0.2, vida: 0.45, c: ['#ffffff', this.brillo, '#ffd8a0'] }); else if (L === 'burbuja') this.echa('gota', pos.clone(), { n: 1, vel: 0.8, abre: [0.8, 0.8, 0.3], tam: 0.1, vida: 0.8, g: -2, c: ['#e8ffff', '#a8f0ff'] }); else if (L === 'tierra') this.echa('humo', pos.clone(), { n: 1, vel: 1, abre: [0.5, 0.3, 0.2], tam: 0.22, vida: 0.5, c: this.set.polvo }); else if (L !== 'grua') this.echa('estrella', pos.clone(), { n: 2, vel: 1.6, abre: [0.5, 0.5, 0.3], tam: 0.1, vida: 0.7, g: 1.6, c: [this.brillo, '#ffffff', '#ffb8f0'] }); }; this.pasos.push(f); };
    const sigue = () => { if (L === 'grua') this.grua(pos, q.k * R); if (L === 'burbuja') this.burbuja(pos, q.k * R * 1.2); };
    rastro(0.6);
    yield d.pasa(0.55, (x) => { const p = de.clone().lerp(lugar, x); if (L === 'magia') { const a = (1 - x) * 7; p.set(lugar.x + Math.cos(a) * 2.2 * (1 - x), lugar.y + Math.sin(a) * 2.2 * (1 - x), lugar.z); } pon(p, k * (L === 'magia' ? x : 1), (1 - x) * -5); sigue(); }, L === 'grua' ? 'b' : 'r');
    // Se presume: gira despacio mientras se nombra
    const frase = otra ? tambien(q.t) : ganaste(q.t); this.alLetrero({ t: frase, clase: 'pieza' }); this.alDecir(frase); if (otra) fx.pop(); else fx.desbloqueo(); tacto.medio();
    this.echa('estrella', lugar, { n: 16, vel: 5, tam: 0.13, vida: 0.9, g: 3, c: [this.brillo, '#ffffff', this.fondo] }); this.chispazo(lugar.clone().add(V(0, 0, -0.6)), 2.4, this.brillo, 0.35); cam.ve({ a: [0, lugar.y - 0.22, lugar.z], w: 3.9, h: 3.4, giro: 6, alto: 3 }, 1.6);
    const espera = corta ? 1.45 : 2.05; yield d.pasa(espera, (x) => { pon(V(lugar.x, lugar.y + Math.sin(x * Math.PI * 2) * 0.07, lugar.z), k * (1 + Math.sin(Math.min(1, x * 5) * Math.PI) * 0.12), x * Math.PI * 2); sigue(); }, 's');
    // Vuela a su lugar
    fx.fiu(); d.pasa(0.3, (x) => { this.halo.k = 1 - x; }); this.lineas(0.7, 0.5); const alza = Math.max(c.y + R + 1.3, lugar.y); const r2 = Math.max(R * 3.3, this.alto * 0.62);
    cam.ve({ a: [c.x * 0.7, Math.max(c.y, r2 * 0.36), 0], w: r2 * 1.25, h: r2, giro: j % 2 ? 26 : -26, alto: 6 }, 0.62); rastro(0.75);
    yield d.pasa(0.55, (x) => { const p = lugar.clone().lerp(V(c.x, alza, c.z), x); pon(p, k + (1 - k) * x, x * Math.PI * 2); sigue(); }, 's');
    yield d.pasa(0.13, (x) => { pon(V(c.x, alza, c.z).lerp(c, x), 1, 0); sigue(); }, 'e');
    obra.pon(j); if (L === 'burbuja') { this.burbuja(null); fx.pop(); this.echa('gota', c, { n: 22, vel: 6, tam: 0.12, vida: 0.7, g: 5, c: ['#ffffff', '#a8f0ff', '#ffc8f0'] }); }
    // El golpe
    fx.pieza(); if (L === 'grua') { const p0 = c.clone(); const g = p0.clone(); d.pasa(0.8, (x) => this.grua(g.set(p0.x, p0.y + 8 * x, p0.z), R), 'e'); d.luego(0.82, () => this.grua(null)); }
    fx.boom(); tacto.fuerte(); cam.sacude = 0.75; d.congela(0.07); this.cuerpo.u.uDestello.value = 0.85; if (this.cuerpo instanceof Actor) this.cuerpo.temblor = 0.6; const frente = c.clone().add(V(0, 0, R * 0.7)); this.chispazo(frente, 1.3 + R, this.brillo); this.onda([c.x, 0.08, c.z], 3 + R * 2, 0.55, '#ffffff'); this.onda(frente, R * 2.4 + 0.6, 0.4, this.brillo, cam.c.position.clone());
    this.echa('chispa', frente, { n: 22, vel: 9, tam: 0.55, vida: 0.4, c: [this.brillo, '#ffffff'], roce: 4 }); this.echa('humo', [c.x, Math.max(0.15, c.y - R), c.z], { n: 9, vel: 4, arriba: 0.4, tam: 0.3, vida: 0.6, c: this.set.polvo }); this.echa('estrella', c, { n: 8, vel: 6, tam: 0.13, vida: 0.9, g: 8, c: [this.brillo, '#fff'] });
    const s0 = this.cuerpo.scale.x; d.pasa(0.4, (x) => { const w = Math.sin(x * Math.PI * 3) * (1 - x) * 0.1; this.cuerpo.scale.set(s0 * (1 + w), s0 * (1 - w), s0 * (1 + w)); if (x >= 1) this.cuerpo.scale.setScalar(s0); }, 'l');
    this.av.haz(C.brinca, { cruce: 0.1 }); yield corta ? 0.5 : 0.75;
  }
  /** Gira alrededor de lo que va quedando, con un barrido de energía. */
  private *luce(j: number): Guion {
    this.alLetrero(null); this.cam.ve(this.toma(22, 0.94), 0.5); yield 0.4; this.presume(j); fx.energia(); const u = this.cuerpo.u.uEnergia; this.d.pasa(1, (x) => { u.value = Math.sin(x * Math.PI) * 1.6; }); this.cam.ve(this.toma(-16), 1.3);
    this.echa('estrella', [0, 0.2, 0.6], { n: 12, vel: 5, arriba: 2, abre: [1.4, 0.2, 0.4], tam: 0.12, vida: 1.1, g: 1, c: [this.brillo, '#ffffff'] }); yield 1.25;
  }
  terminar() { this.ocupada = true; const yo = this; void this.lista.then(() => yo.extra).then(() => { yo.obra.completa(); yo.pasos = []; yo.d.corre((function* () { yield* yo.final(); yo.alAcabar(); })()); }); }

  /** Cierre común: el personaje celebra de cerca. */
  protected *celebra(frase: string, x = 0, z = 0, w = 3.6): Guion { const a = this.av; a.visible = true; a.haz(C.brinca, { cruce: 0.2 }); const e = a.scale.x; this.cam.ve({ a: [x, a.position.y + 1.35 * e, z], w, h: w * 0.92, giro: 8, alto: -3 }, 0.9); fx.fanfarria(); tacto.exito(); this.di(frase, 'heroe', 2.4); for (let i = 0; i < 6; i++) { this.papel(x + (i % 2 ? 1.6 : -1.6), a.position.y + 3.4 * e + 0.6, z, 12); if (i % 2 === 0) fx.chispas(); yield 0.42; } yield 0.5; }
}
