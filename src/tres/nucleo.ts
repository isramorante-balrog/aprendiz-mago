import * as T from 'three';
import { Camara, Direccion } from './direccion';
import { Destello, Enjambre, Onda, Velo, type Rafaga, type Tipo } from './efectos3';
import { LUZ } from './material';

T.ColorManagement.enabled = false;
let motor: T.WebGLRenderer | null = null;
/** Un solo motor para toda la app: los teléfonos permiten pocos contextos a la vez. */
export function motor3(): T.WebGLRenderer {
  if (motor) return motor;
  motor = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  motor.outputColorSpace = T.LinearSRGBColorSpace;
  motor.toneMapping = T.NoToneMapping;
  motor.shadowMap.enabled = true; motor.shadowMap.type = T.PCFShadowMap;
  motor.domElement.style.cssText = 'display:block;width:100%;height:100%';
  return motor;
}

let sirve: boolean | undefined;
/** Algunos equipos muy viejos no tienen WebGL: la app sigue, sin las aventuras animadas. */
export const hay3D = () => { if (sirve === undefined) { try { sirve = !!motor3().getContext(); } catch { sirve = false; } } return sirve; };

/** Escena 2.5D: actores, cámara, guion y efectos con un mismo reloj. */
export abstract class Escena3 {
  readonly s = new T.Scene();
  readonly d = new Direccion();
  readonly cam = new Camara(this.d);
  readonly velo = new Velo();
  readonly sol = new T.DirectionalLight();
  private ens = new Map<Tipo, Enjambre>();
  private ondas = Array.from({ length: 6 }, () => new Onda());
  private chispazos = Array.from({ length: 4 }, () => new Destello());
  protected t = 0;
  protected pasos: ((dt: number) => void)[] = [];
  /** Letrero grande que muestra la pantalla. */
  alLetrero: (t: { t: string; sub?: string; clase?: string } | null) => void = () => undefined;
  alDecir: (t: string) => void = () => undefined;
  /** La escena terminó su final. */
  alAcabar: () => void = () => undefined;
  constructor() {
    this.sol.castShadow = true;
    Object.assign(this.sol.shadow.camera, { left: -11, right: 11, top: 11, bottom: -7, near: 1, far: 60 });
    this.sol.shadow.mapSize.set(1024, 1024); this.sol.shadow.normalBias = 0.05; this.sol.shadow.bias = -0.0006;
    this.s.add(this.sol, this.sol.target, this.velo, ...this.ondas, ...this.chispazos);
  }
  /** Cambia de decorado conservando actores y efectos. */
  protected decorado: T.Object3D | null = null;
  protected monta(g: T.Object3D) { if (this.decorado) { this.s.remove(this.decorado); suelta(this.decorado); } this.decorado = g; this.s.add(g); }
  echa(t: Tipo, en: T.Vector3 | [number, number, number], o: Rafaga) { let e = this.ens.get(t); if (!e) { e = new Enjambre(t, t === 'chispa' ? 120 : 80); this.ens.set(t, e); this.s.add(e); } e.lanza(Array.isArray(en) ? new T.Vector3(...en) : en, o); }
  onda(en: T.Vector3 | [number, number, number], r: number, dur: number, color: string, mira?: T.Vector3) { const o = this.ondas.find((x) => !x.visible) ?? this.ondas[0]; o.abre(Array.isArray(en) ? new T.Vector3(...en) : en, r, dur, color, mira); }
  chispazo(en: T.Vector3, r: number, color: string, dur?: number) { (this.chispazos.find((x) => !x.visible) ?? this.chispazos[0]).pega(en, r, color, dur); }
  /** Tinta de dos colores por un par de cuadros: el golpe se siente. */
  *impacto(a = '#ffffff', b = '#1a0a2e'): Generator<number, void, void> { LUZ.uImpA.value.set(a); LUZ.uImpB.value.set(b); LUZ.uImpacto.value = 1; yield 0.05; LUZ.uImpA.value.set(b); LUZ.uImpB.value.set(a); yield 0.05; LUZ.uImpacto.value = 0; }
  lineas(k: number, dur: number, tipo: 'uLineas' | 'uPlanas' = 'uLineas') { const u = this.velo.u[tipo]; u.value = k; this.d.pasa(dur, (x) => { u.value = k * (1 - x); }, 'e'); }
  destello(color: string, dur = 0.3, k = 1) { this.velo.u.uDC.value.set(color); this.d.pasa(dur, (x) => { this.velo.u.uDestello.value = k * (1 - x); }, 'd'); }
  protected abstract vive(dt: number, real: number): void;
  /** Un cuadro: avanza en pasos cortos, así un teléfono lento salta cuadros en lugar de ir en cámara lenta. */
  cuadro(r: T.WebGLRenderer, w: number, h: number, real: number) {
    const n = Math.max(1, Math.ceil(real / 0.034)); for (let i = 0; i < n; i++) this.avanza(real / n, w / h);
    this.velo.u.uAsp.value = w / h; r.render(this.s, this.cam.c);
  }
  private avanza(real: number, aspecto: number) {
    const dt = this.d.paso(real);
    this.t += dt; LUZ.uT.value = this.t;
    this.vive(dt, real);
    for (const f of [...this.pasos]) f(dt);
    this.cam.paso(dt || real * 0.2, aspecto);
    this.sol.position.copy(LUZ.uDir.value).multiplyScalar(26).add(this.sol.target.position);
    for (const e of this.ens.values()) e.paso(dt, this.cam.c);
    for (const o of this.ondas) o.paso(dt);
    for (const c of this.chispazos) c.paso(dt, this.cam.c);
  }
  limpiaEfectos() { for (const e of this.ens.values()) e.limpia(); LUZ.uImpacto.value = 0; }
  fuera() { this.limpiaEfectos(); this.d.limpia(); suelta(this.s); }
}
/** Libera la memoria de video de lo que ya no se usa (los moldes compartidos se conservan). */
export function suelta(o: T.Object3D) {
  o.traverse((x) => { const m = x as T.Mesh; if (!m.isMesh) return; const k = m as unknown as T.SkinnedMesh; if (k.isSkinnedMesh) k.skeleton.dispose(); else m.geometry.dispose(); (Array.isArray(m.material) ? m.material : [m.material]).forEach((q) => q.dispose()); });
}
