import * as T from 'three';
import { LUZ } from './material';
import type { Figura } from './modelo';
import type { Parte } from './partes';

export interface Estado { t: string; i: number[]; /** Centro en reposo y radio, para encuadrarla. */ c: T.Vector3; r: number; k: number; off: T.Vector3; giro: T.Quaternion }
const M = new T.Matrix4(); const X = new T.Matrix4(); const A = new T.Matrix4(); const S = new T.Vector3(); const P = new T.Vector3(); const W = new T.Vector3();

/** Plano de luz de lo que falta por ganar. */
function plano() {
  const m = new T.ShaderMaterial({
    transparent: true, depthWrite: false, depthFunc: T.LessDepth,
    vertexShader: `varying vec3 vN; varying vec3 vW;
#include <common>
#include <skinning_pars_vertex>
void main(){
#include <beginnormal_vertex>
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <begin_vertex>
#include <skinning_vertex>
vec4 w=modelMatrix*vec4(transformed,1.0); vW=w.xyz; vN=normalize(mat3(modelMatrix)*objectNormal); gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: 'varying vec3 vN; varying vec3 vW; uniform float uT,uK; uniform vec3 uC; void main(){ float r=1.0-abs(dot(normalize(vN),normalize(cameraPosition-vW))); float l=step(0.72,fract(vW.y*9.0-uT*0.5)); gl_FragColor=vec4(mix(uC,vec3(1.0),0.3),(0.07+0.5*pow(r,2.2)+0.12*l)*uK); }',
    uniforms: { uK: { value: 1.5 }, uC: { value: new T.Color('#8fe8ff') } },
  });
  m.uniforms.uT = LUZ.uT; return m;
}
/**
 * Un modelo que se arma por piezas. Cada pieza se mueve completa y sin importar
 * de qué hueso cuelga, así puede volar sola aunque el cuerpo todavía no exista.
 */
export class Obra {
  readonly e: Estado[]; readonly fantasma: T.SkinnedMesh<T.BufferGeometry, T.ShaderMaterial>;
  constructor(readonly f: Figura, partes: Parte[]) {
    const { cab } = f; const nom = cab.huesos.map((h) => h[0]);
    const de = nom.map((n) => partes.findIndex((p) => p.h.includes(n)));
    cab.huesos.forEach(([, padre], i) => { if (de[i] < 0) de[i] = padre >= 0 && de[padre] >= 0 ? de[padre] : -1; });
    const caja = partes.map(() => new T.Box3()); const g = f.piel.geometry; const p = g.attributes.position; const s = g.attributes.skinIndex;
    for (let v = 0; v < p.count; v++) { const q = de[s.getX(v)]; if (q >= 0) caja[q].expandByPoint(P.fromBufferAttribute(p, v)); }
    this.e = partes.map((q, j) => ({ t: q.t, i: de.flatMap((x, i) => (x === j ? [i] : [])), c: caja[j].getCenter(new T.Vector3()), r: caja[j].getSize(W).length() / 2, k: 0, off: new T.Vector3(), giro: new T.Quaternion() }));
    const sk = f.piel.skeleton;
    this.fantasma = new T.SkinnedMesh(g, plano()); this.fantasma.bindMode = 'attached'; this.fantasma.bind(new T.Skeleton(sk.bones, sk.boneInverses), new T.Matrix4()); this.fantasma.frustumCulled = false; f.add(this.fantasma);
    for (const k of new Set([sk, f.tinta.skeleton])) {
      const base = T.Skeleton.prototype.update;
      k.update = () => {
        base.call(k);
        for (const q of this.e) {
          if (q.k === 1 && !q.off.lengthSq() && q.giro.w === 1) continue;
          const c = this.centro(q, W); const a = A.makeTranslation(c.x + q.off.x, c.y + q.off.y, c.z + q.off.z);
          a.multiply(X.compose(P.set(0, 0, 0), q.giro, S.setScalar(Math.max(q.k, 1e-5)))).multiply(X.makeTranslation(-c.x, -c.y, -c.z));
          for (const i of q.i) { M.fromArray(k.boneMatrices!, i * 16).premultiply(a).toArray(k.boneMatrices!, i * 16); }
        }
      };
    }
  }
  centro(q: Estado, v = new T.Vector3()) { return v.copy(q.c).applyMatrix4(this.f.matrixWorld); }
  radio(q: Estado) { return q.r * this.f.scale.x; }
  pon(j: number) { const q = this.e[j]; q.k = 1; q.off.set(0, 0, 0); q.giro.identity(); }
  /** Ya no hacen falta el plano ni las piezas sueltas: el modelo queda entero. */
  completa() { this.e.forEach((_, j) => this.pon(j)); this.fantasma.visible = false; }
}

/** Pelaje del unicornio: 0 blanco, 1 a 6 colores lisos y 7 arcoíris. */
export function pintaPelaje(f: Figura, n: number) { const lisos = ['#ffffff', '#ffb8d8', '#c9b0ff', '#a8e0ff', '#a8f0cc', '#ffe08a', '#ffb890']; f.u.uPeloK.value = n >= 7 ? 2 : n ? 1 : 0; if (n < 7) f.u.uPelo.value.set(lisos[n] ?? '#ffffff'); }
