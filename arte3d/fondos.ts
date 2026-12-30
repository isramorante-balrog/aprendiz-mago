import * as T from 'three';
import { Escena3 } from '../src/tres/nucleo';
import * as L from '../src/tres/lugares';
import { SETS, type Set3 } from '../src/tres/escenarios';
import type { Toma } from '../src/tres/direccion';

/** Retrata los escenarios 2.5D para usarlos de fondo en los minijuegos. Lo usa `fondos.mjs`. */
const S = L as unknown as Record<string, (x?: unknown) => Set3>;
class Vista extends Escena3 { protected vive() { /* fijo */ } pon(g: T.Object3D) { this.monta(g); } }
const r = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
r.outputColorSpace = T.LinearSRGBColorSpace; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap;
async function fondo(de: string, arg: unknown, toma: Toma, w: number, h: number) {
  const e = new Vista(); const s = de === 'SETS' ? SETS[arg as number]() : S[de](arg);
  e.pon(s.g); s.anima?.(1, 0.016); e.cam.deriva = 0; e.cam.corta(toma); r.setPixelRatio(2); r.setSize(w, h, false); e.cuadro(r, w, h, 0.016);
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d')!; x.imageSmoothingQuality = 'high'; x.drawImage(r.domElement, 0, 0, w, h); e.fuera();
  return c.toDataURL('image/webp', 0.84).split(',')[1];
}
Object.assign(window, { fondo });
