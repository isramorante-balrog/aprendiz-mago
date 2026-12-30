import * as T from 'three';
import { materiales, type Propio } from './material';

interface Cabecera { n: number; f: number; lo: number[]; esc: number[]; huesos: [string, number, number[]][]; grieta?: string; alto?: number }
export interface Molde { geo: T.BufferGeometry; cab: Cabecera }
const moldes = new Map<string, Promise<Molde>>();

/** Lee el formato de `arte3d/formato.py`. Los arreglos van directo a la GPU. */
export function abrir(b: ArrayBuffer): Molde {
  const largo = new DataView(b).getUint32(4, true);
  const cab = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 8, largo))) as Cabecera;
  let o = 8 + largo;
  const { n } = cab;
  const p16 = new Uint16Array(b, o, n * 4); o += n * 8;
  const pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) pos[i * 3 + j] = cab.lo[j] + (p16[i * 4 + j] / 65535) * cab.esc[j];
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.BufferAttribute(pos, 3));
  const pon = (id: string, A: Int8ArrayConstructor | Uint8ArrayConstructor, norma: boolean) => { geo.setAttribute(id, new T.BufferAttribute(new A(b, o, n * 4), 4, norma)); o += n * 4; };
  pon('normal', Int8Array, true);
  pon('suave', Int8Array, true);
  pon('colorB', Uint8Array, true);
  pon('dato', Uint8Array, true);
  pon('skinIndex', Uint8Array, false);
  pon('skinWeight', Uint8Array, true);
  geo.setIndex(new T.BufferAttribute(new Uint16Array(b, o, cab.f * 3), 1));
  geo.computeBoundingSphere();
  return { geo, cab };
}
export function molde(id: string): Promise<Molde> {
  let m = moldes.get(id);
  if (!m) { m = fetch(`${import.meta.env.BASE_URL}modelos/${id}.mag`).then((r) => { if (!r.ok) throw new Error(`Falta el modelo ${id}`); return r.arrayBuffer(); }).then(abrir); moldes.set(id, m); }
  return m;
}

/** Un personaje listo para actuar: esqueleto con nombres, piel pintada y contorno. */
export class Figura extends T.Group {
  readonly h: Record<string, T.Bone> = {};
  /** Posición de reposo de cada hueso respecto a su padre. */
  readonly reposo: Record<string, T.Vector3> = {};
  readonly u: Propio;
  readonly piel: T.SkinnedMesh;
  readonly tinta: T.SkinnedMesh;
  readonly cab: Cabecera;
  constructor(m: Molde, o: { grueso?: number; escala?: number; grieta?: string } = {}) {
    super();
    this.cab = m.cab;
    const mats = materiales({ grieta: m.cab.grieta, ...o });
    this.u = mats.u;
    const huesos = m.cab.huesos.map(([nombre, , p]) => { const b = new T.Bone(); b.name = nombre; b.userData.p = p; this.h[nombre] = b; return b; });
    m.cab.huesos.forEach(([nombre, padre, p], i) => {
      const q = padre >= 0 ? m.cab.huesos[padre][2] : [0, 0, 0];
      huesos[i].position.set(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
      this.reposo[nombre] = huesos[i].position.clone();
      (padre >= 0 ? huesos[padre] : this).add(huesos[i]);
    });
    const esq = new T.Skeleton(huesos, m.cab.huesos.map(([, , p]) => new T.Matrix4().makeTranslation(-p[0], -p[1], -p[2])));
    this.piel = new T.SkinnedMesh(m.geo, mats.piel);
    this.tinta = new T.SkinnedMesh(m.geo, mats.tinta);
    for (const x of [this.piel, this.tinta]) { x.bindMode = 'attached'; x.bind(esq, new T.Matrix4()); x.frustumCulled = false; this.add(x); }
    this.piel.castShadow = this.piel.receiveShadow = true;
  }
  /** Regresa todos los huesos a su postura de reposo. */
  suelta() { for (const k in this.h) { const b = this.h[k]; b.position.copy(this.reposo[k]); b.rotation.set(0, 0, 0); b.scale.setScalar(1); } }
  fuera() { this.piel.material instanceof T.Material && this.piel.material.dispose(); (this.tinta.material as T.Material).dispose(); this.piel.skeleton.dispose(); }
}
