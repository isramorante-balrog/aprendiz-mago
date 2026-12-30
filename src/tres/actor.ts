import * as T from 'three';
import { Figura, type Molde } from './modelo';

/**
 * Animación por posturas clave. Cada postura dice solo lo que cambia (en grados);
 * las piernas se resuelven solas para que los pies pisen donde deben.
 */
export interface Postura {
  /** Cadera: mueve x, y, z. */ cad?: number[];
  /** Tronco: inclina al frente, gira, ladea. */ inc?: number[];
  pec?: number[]; cab?: number[];
  /** Brazo derecho/izquierdo: adelante, abre, giro. */ bD?: number[]; bI?: number[];
  /** Codo: dobla, giro. */ cD?: number[]; cI?: number[];
  mD?: number[]; mI?: number[];
  /** Pies: x, y, z desde su reposo. */ pD?: number[]; pI?: number[];
  /** Punta del pie hacia abajo. */ tD?: number; tI?: number;
  /** Mandíbula: 0 cerrada, 1 abierta. */ man?: number;
  /** Párpados: 0 abiertos, 1 cerrados. */ ojo?: number;
  cola?: number[]; ala?: number;
  /** Altura del salto. */ y?: number;
  /** Voltereta del cuerpo entero: x, y, z. */ gira?: number[];
  /** Aplasta (−) o estira (+). */ apl?: number;
}
type Curva = 'l' | 's' | 'e' | 'd' | 'r' | 'b';
export type Clip = { c: [number, Postura, Curva?][]; ciclo?: boolean };

const CAN: [keyof Postura, number][] = [['cad', 3], ['inc', 3], ['pec', 3], ['cab', 3], ['bD', 3], ['bI', 3], ['cD', 2], ['cI', 2], ['mD', 3], ['mI', 3], ['pD', 3], ['pI', 3], ['tD', 1], ['tI', 1], ['man', 1], ['ojo', 1], ['cola', 2], ['ala', 1], ['y', 1], ['gira', 3], ['apl', 1]];
const LUGAR = {} as Record<keyof Postura, number>;
let TOTAL = 0;
for (const [k, n] of CAN) { LUGAR[k] = TOTAL; TOTAL += n; }
const planos = new WeakMap<Postura, Float32Array>();
function plano(p: Postura): Float32Array {
  let v = planos.get(p);
  if (!v) {
    v = new Float32Array(TOTAL);
    for (const [k, n] of CAN) { const x = p[k]; if (typeof x === 'number') v[LUGAR[k]] = x; else if (x) for (let i = 0; i < n; i++) v[LUGAR[k] + i] = x[i] ?? 0; }
    planos.set(p, v);
  }
  return v;
}
export const CURVA: Record<Curva, (k: number) => number> = {
  l: (k) => k,
  s: (k) => k * k * (3 - 2 * k),
  e: (k) => k * k * k,
  d: (k) => 1 - (1 - k) ** 3,
  r: (k) => 1 + 2.4 * (k - 1) ** 3 + 1.4 * (k - 1) ** 2,
  b: (k) => (k === 0 || k === 1 ? k : 2 ** (-9 * k) * Math.sin((k * 9 - 0.75) * 2.0944) + 1),
};
const R = Math.PI / 180;
const v1 = new T.Vector3(); const v2 = new T.Vector3(); const v3 = new T.Vector3();
const q1 = new T.Quaternion(); const q2 = new T.Quaternion(); const EX = new T.Vector3(1, 0, 0);

interface Resorte { b: T.Bone; ax: number; az: number; vx: number; vz: number; k: number; antes: T.Vector3; vel: T.Vector3 }

export class Actor extends Figura {
  private clip: Clip = { c: [[0, {}]] };
  private tc = 0;
  private vel = 1;
  private desde = new Float32Array(TOTAL);
  private mezcla = 1;
  private cruce = 0.15;
  private ahora = new Float32Array(TOTAL);
  private resortes: Resorte[] = [];
  private parpadeo = 1 + Math.random() * 3;
  private t = Math.random() * 9;
  /** Cuánto respira y se mece en reposo. */
  vida = 1;
  /** Desvío de la mirada, en grados: giro y altura. */
  mira = [0, 0];
  temblor = 0;
  /** Detiene la acción en un segundo exacto; null la deja correr. */
  fija: number | null = null;
  private pierna: { l: 'D' | 'I'; mu: T.Bone; pi: T.Bone; pie: T.Bone; L1: number; L2: number; r1: T.Vector3; r2: T.Vector3; pr: T.Vector3 }[] = [];

  constructor(m: Molde, o: ConstructorParameters<typeof Figura>[1] = {}) {
    super(m, o);
    for (const k in this.h) if (/^(cola|ala|extra)/.test(k)) this.resortes.push({ b: this.h[k], ax: 0, az: 0, vx: 0, vz: 0, k: k.startsWith('ala') ? 170 : 90, antes: new T.Vector3(), vel: new T.Vector3() });
    for (const l of ['D', 'I'] as const) {
      const s = l === 'D' ? '_d' : '_i';
      const mu = this.h['muslo' + s]; if (!mu) continue;
      const r1 = this.reposo['pierna' + s]; const r2 = this.reposo['pie' + s];
      const g = (n: string) => new T.Vector3(...(this.h[n].userData.p as [number, number, number]));
      this.pierna.push({ l, mu, pi: this.h['pierna' + s], pie: this.h['pie' + s], r1, r2, L1: r1.length(), L2: r2.length(), pr: g('pie' + s) });
    }
  }
  /** Empieza un clip mezclándolo con lo que venía haciendo. Devuelve su duración. */
  haz(clip: Clip, o: { cruce?: number; vel?: number } = {}): number {
    this.desde.set(this.ahora);
    this.mezcla = 0; this.cruce = o.cruce ?? 0.14; this.vel = o.vel ?? 1;
    this.clip = clip; this.tc = 0;
    return clip.c[clip.c.length - 1][0] / this.vel;
  }
  private muestra(sal: Float32Array) {
    const c = this.clip.c; const fin = c[c.length - 1][0];
    let t = this.tc;
    if (this.clip.ciclo && fin > 0) t %= fin;
    let i = 0;
    while (i < c.length - 1 && c[i + 1][0] <= t) i++;
    const a = plano(c[i][1]);
    if (i >= c.length - 1) { sal.set(a); return; }
    const b = plano(c[i + 1][1]);
    const k = CURVA[c[i + 1][2] ?? 's']((t - c[i][0]) / (c[i + 1][0] - c[i][0]));
    for (let j = 0; j < TOTAL; j++) sal[j] = a[j] + (b[j] - a[j]) * k;
  }
  paso(dt: number) {
    this.t += dt; this.tc = this.fija ?? this.tc + dt * this.vel;
    const p = this.ahora; this.muestra(p);
    if (this.mezcla < 1) { this.mezcla = Math.min(1, this.mezcla + dt / Math.max(0.001, this.cruce)); const k = CURVA.s(this.mezcla); for (let j = 0; j < TOTAL; j++) p[j] = this.desde[j] + (p[j] - this.desde[j]) * k; }
    const { h, reposo } = this; const L = LUGAR; const res = Math.sin(this.t * 2.6) * this.vida;
    const tem = this.temblor ? Math.sin(this.t * 71) * this.temblor : 0;
    // Un temblor siempre se apaga solo: quien lo quiera largo lo tiene que sostener
    this.temblor = Math.max(0, this.temblor - dt * 1.4);
    const pon = (n: string, x: number, y: number, z: number, orden: T.EulerOrder = 'YXZ') => { const b = h[n]; if (b) b.rotation.set(x * R, y * R, z * R, orden); };
    // Cuerpo entero: voltereta alrededor de la cadera
    const raiz = h.raiz; const alto = (h.cadera.userData.p as number[])[1] + 0.35;
    raiz.rotation.set(p[L.gira] * R, p[L.gira + 1] * R, p[L.gira + 2] * R, 'YXZ');
    v1.set(0, alto, 0).applyQuaternion(raiz.quaternion);
    raiz.position.set(tem * 0.05 - v1.x, alto - v1.y + p[L.y], -v1.z);
    const ap = p[L.apl]; raiz.scale.set(1 - ap * 0.5, 1 + ap, 1 - ap * 0.5);
    h.cadera.position.copy(reposo.cadera).add(v1.set(p[L.cad], p[L.cad + 1] + res * 0.012, p[L.cad + 2]));
    pon('cadera', p[L.inc] * 0.6, p[L.inc + 1] * 0.5, p[L.inc + 2] * 0.6);
    if (h.lomo) pon('lomo', p[L.inc] * 0.4, p[L.inc + 1] * 0.5, p[L.inc + 2] * 0.4);
    const dl = h.lomo ? 0 : 1;
    pon('pecho', p[L.pec] + dl * p[L.inc] * 0.4 + res * 1.2, p[L.pec + 1] + dl * p[L.inc + 1] * 0.5, p[L.pec + 2] + dl * p[L.inc + 2] * 0.4);
    pon('cabeza', p[L.cab] - res * 1.5 + this.mira[1] + tem * 3, p[L.cab + 1] + this.mira[0], p[L.cab + 2] + Math.sin(this.t * 1.3) * 1.2 * this.vida);
    for (const [l, s, sg] of [['D', '_d', -1], ['I', '_i', 1]] as const) {
      const b = L[`b${l}`]; const c = L[`c${l}`]; const m = L[`m${l}`];
      pon('brazo' + s, -p[b], p[b + 2] * sg, (p[b + 1] + res * 1.5) * sg, 'ZXY');
      pon('antebrazo' + s, -p[c], p[c + 1] * sg, 0, 'YXZ');
      pon('mano' + s, p[m], p[m + 1] * sg, p[m + 2] * sg);
    }
    if (h.mandibula) h.mandibula.rotation.x = (p[L.man] * 30 + (this.vida ? Math.max(0, res) * 1.5 : 0)) * R;
    if (h.ojos) {
      this.parpadeo -= dt; if (this.parpadeo < 0) this.parpadeo = 1.6 + Math.random() * 3.4;
      const cierra = Math.max(p[L.ojo], this.parpadeo < 0.12 ? 1 : 0);
      h.ojos.scale.y = Math.max(0.06, 1 - cierra);
      if (h.boca) { h.boca.scale.y = 0.55 + p[L.man] * 1.1; h.boca.scale.x = 1 - p[L.man] * 0.15; }
    }
    // Piernas: dos huesos que buscan el piso
    h.cadera.updateMatrix(); q2.copy(h.cadera.quaternion).invert();
    for (const z of this.pierna) {
      const o = L[`p${z.l}`]; const sg = z.l === 'D' ? -1 : 1;
      v1.set(z.pr.x + p[o] * sg, z.pr.y + p[o + 1], z.pr.z + p[o + 2]);
      // meta del pie en el espacio de la cadera
      v1.sub(h.cadera.position).applyQuaternion(q2).sub(z.mu.position);
      const largo = v1.length(); const D = Math.min(largo, (z.L1 + z.L2) * 0.999);
      const a = Math.acos(T.MathUtils.clamp((z.L1 * z.L1 + D * D - z.L2 * z.L2) / (2 * z.L1 * D), -1, 1));
      const b = Math.acos(T.MathUtils.clamp((z.L2 * z.L2 + D * D - z.L1 * z.L1) / (2 * z.L2 * D), -1, 1));
      z.mu.quaternion.setFromUnitVectors(v2.copy(z.r1).normalize(), v3.copy(v1).normalize()).multiply(q1.setFromAxisAngle(EX, -a));
      // la espinilla apunta al pie desde la rodilla
      v2.copy(z.r2).normalize(); v3.copy(z.r1).normalize();
      z.pi.quaternion.setFromUnitVectors(v2, v3).multiply(q1.setFromAxisAngle(EX, a + b));
      const estira = Math.max(1, Math.min(1.5, largo / (z.L1 + z.L2)));
      z.pi.position.copy(z.r1).multiplyScalar(estira); z.pie.position.copy(z.r2).multiplyScalar(estira);
      const pun = L[`t${z.l}`];
      z.pie.quaternion.copy(h.cadera.quaternion).multiply(z.mu.quaternion).multiply(z.pi.quaternion).invert().multiply(q1.setFromAxisAngle(EX, p[pun] * R));
    }
    // Cola, alas y adornos: siguen al cuerpo con retraso
    this.updateWorldMatrix(true, false);
    for (const [i, s] of this.resortes.entries()) {
      v1.setFromMatrixPosition(s.b.parent!.matrixWorld);
      if (!s.antes.lengthSq()) s.antes.copy(v1);
      v2.copy(v1).sub(s.antes).divideScalar(Math.max(dt, 0.004)); s.antes.copy(v1);
      v3.copy(v2).sub(s.vel).clampLength(0, 7); s.vel.copy(v2);
      q1.setFromRotationMatrix(this.matrixWorld).invert(); v3.applyQuaternion(q1);
      s.vx += (-s.ax * s.k - s.vx * 9) * dt + (v3.y * 0.35 + v3.z * 0.3); s.vz += (-s.az * s.k - s.vz * 9) * dt + v3.x * 0.4;
      s.ax = T.MathUtils.clamp(s.ax + s.vx * dt, -0.7, 0.7); s.az = T.MathUtils.clamp(s.az + s.vz * dt, -0.7, 0.7);
      const cola = s.b.name.startsWith('cola'); const ala = s.b.name.startsWith('ala'); const lado = s.b.name.endsWith('_d') ? -1 : 1;
      const on = Math.sin(this.t * 1.9 - i * 0.7) * this.vida;
      s.b.rotation.set(s.ax + (cola ? -p[L.cola] * R * 0.6 : 0), (cola ? (p[L.cola + 1] * 0.6 + on * 7) * R : 0) - s.az, ala ? (p[L.ala] * lado + on * 2 * lado) * R : 0);
    }
  }
  /** Posición en el mundo de un hueso, más un desvío propio. */
  donde(hueso: string, x = 0, y = 0, z = 0): T.Vector3 { const b = this.h[hueso]; b.updateWorldMatrix(true, false); return new T.Vector3(x, y, z).applyMatrix4(b.matrixWorld); }
}
