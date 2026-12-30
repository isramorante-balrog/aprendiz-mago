import * as T from 'three';
import type { Figura } from './modelo';

const eje = new T.Vector3(); const q = new T.Quaternion();
/** Naves que nunca se apoyan. */
const FLOTAN = new Set(['transbordador', 'platillo', 'caza', 'telescopio', 'estacion', 'ptero']);
/** Eje inclinado del tambor de la revolvedora. */
const TAMBOR = new T.Vector3(0, Math.cos(1.2566), Math.sin(1.2566));
export const cuadrupedo = (f: Figura) => !!f.h.del_i && !!f.h.mandibula;

/**
 * Vida propia de lo que no camina en dos pies: cada máquina mueve lo que de
 * verdad mueve y cada dinosaurio respira, ruge y sacude la cola a su manera.
 * `k` va de 0 (en calma) a 1 (alguien lo tocó).
 */
export function gesticula(f: Figura, id: string, t: number, dt: number, k: number) {
  const h = f.h; const s = (v: number, d = 0) => Math.sin(t * v + d);
  if (cuadrupedo(f)) {
    const pisa = Math.max(0, s(9)) * k; const cola = id === 'anquilo' ? 0.75 : 0.4;
    h.cuello.rotation.set(s(1.3) * 0.05 - k * (id === 'braqui' ? 0.18 : 0.34), s(0.7) * 0.16 * (1 - k), 0); h.cabeza.rotation.set(s(1.3, -0.6) * 0.05 - k * 0.12, 0, s(0.9) * 0.05); h.mandibula.rotation.x = k * (0.42 + s(16) * 0.08) + Math.max(0, s(0.8) - 0.9) * 1.4;
    for (const [i, n] of ['cola1', 'cola2', 'cola3'].entries()) if (h[n]) h[n].rotation.set(s(1.1, -i) * 0.05, s(1.6 + k * 5, -i * 0.7) * (0.14 + k * cola), 0);
    h.del_d.rotation.x = -pisa * 0.6; h.del2_d.rotation.x = pisa * 0.7; h.pecho.rotation.x = s(1.3) * 0.015 - pisa * 0.05; h.raiz.position.y = f.reposo.raiz.y + pisa * 0.04; return;
  }
  if (id === 'ptero') { const a = s(3.2 + k * 6) * (0.34 + k * 0.3); h.ala_i.rotation.z = a; h.ala_d.rotation.z = -a; h.cuello.rotation.x = -k * 0.2 + s(1.2) * 0.06; h.cabeza.rotation.y = s(0.8) * 0.2; h.mandibula.rotation.x = k * 0.5; h.tra_i.rotation.x = h.tra_d.rotation.x = 0.2 + s(3.2) * 0.1; }
  for (const n in h) if (/^(ruedas|rodillo)/.test(n)) h[n].rotation.x += dt * (0.8 + k * 8);
  if (FLOTAN.has(id)) h.raiz.position.y = f.reposo.raiz.y + 0.16 + s(1.5) * 0.09;
  if (h.disco) h.disco.rotation.y += dt * (0.8 + k * 7);
  if (h.tambor) h.tambor.quaternion.multiply(q.setFromAxisAngle(eje.copy(TAMBOR), dt * (0.9 + k * 5)));
  if (h.broca) h.broca.rotation.z += dt * (1.2 + k * 14);
  if (h.rueda) h.rueda.rotation.x += dt * (0.9 + k * 7);
  if (h.escalera) h.escalera.rotation.x = -(0.5 - Math.cos(t * 0.8) * 0.5) * 0.3 - k * 0.2;
  if (h.horquilla) h.horquilla.position.y = f.reposo.horquilla.y + (0.5 - Math.cos(t * 0.9) * 0.5) * 0.55 + k * 0.25;
  if (h.hoja) h.hoja.rotation.x = -(0.5 + s(1.2) * 0.5) * 0.14 - k * 0.12;
  if (h.cucharon) { h.brazo.rotation.x = -(0.5 + s(1) * 0.5) * 0.34 - k * 0.2; h.cucharon.rotation.x = s(1, -0.9) * 0.24 + k * 0.4; }
  if (h.pluma) { h.pluma.rotation.y = s(0.6) * 0.3; if (h.cable) h.cable.position.copy(f.reposo.cable); }
  if (h.cono_) h.cono_.rotation.y += dt * (0.6 + k * 6);
  if (id === 'telescopio') h.tapa.rotation.x = -k * 0.5 + s(0.8) * 0.08;
  if (id === 'mega' || id === 'excavadora') { h.torreta.rotation.y = s(0.6) * 0.16 * (1 - k) + s(4) * 0.4 * k; h.brazo.rotation.x = -0.05 + s(1.1) * 0.08 - k * 0.22; h.codo.rotation.x = s(1.1, -0.8) * 0.12 - k * 0.2; h.pala.rotation.x = s(1.1, -1.5) * 0.24 + k * s(7) * 0.4; }
}
