import * as T from 'three';
import { Actor, type Clip } from '../tres/actor';
import * as C from '../tres/clips';
import { LUZ } from '../tres/material';
import { molde } from '../tres/modelo';
import { Medidor, Reloj } from '../tres/reloj';

/**
 * Personajes en vivo para la interfaz y los minijuegos. Un segundo motor, chico
 * y transparente, dibuja en una sola lámina a todos los que están a la vista y
 * cada quien copia su cuadro. Así se mueven a la velocidad de la pantalla, con
 * transiciones suaves entre una acción y otra. Sin WebGL se usan las hojas.
 */
export type Accion = 'quieto' | 'anda' | 'corre' | 'brinca' | 'habla' | 'piensa' | 'guardia' | 'asusta' | 'rie';
/** [clip, giro del cuerpo en grados] */
const HACE: Record<Accion, [Clip, number]> = {
  quieto: [C.mira, -14], anda: [C.paseo, 58], corre: [C.corre(), 64], brinca: [C.brinca, -14], habla: [C.mira, -14], piensa: [C.trompoBrazo, -14],
  guardia: [C.parado, -14], asusta: [C.asombro, -10], rie: [C.baila, 0],
};
/** Lado del cuadro entre estatura, y altura del piso dentro del cuadro. Con lugar de sobra para brazos y brincos. */
export const AIRE_VIVO = 1.9; export const PISO_VIVO = 0.13;
const LADO = 1280;

export interface Vivo {
  /** Lo que debe hacer ahora. */ accion: Accion;
  /** Fija un instante de la acción, de 0 a 1. */ fija?: number;
  /** Pixeles reales por lado que necesita. */ px: number;
  /** Se dibuja solo mientras alguien lo mire. */ visible: boolean;
  /** Lienzo donde copiarse; los minijuegos lo copian ellos mismos. */ lienzo?: HTMLCanvasElement;
  alListo?: () => void;
  listo: boolean; en: [number, number, number] | null; tono: number;
}
interface Interno extends Vivo { modelo: string; actor?: Actor; escena?: T.Scene; cam?: T.PerspectiveCamera; hacia: number; previa?: Accion; t: number; visto: number }

const todos = new Set<Interno>();
let motor: T.WebGLRenderer | null = null; let sirve = true; let raf = 0; let antes = 0; let nitidez = 1; let salta = 1; let vuelta = 0; let pendiente = 0;
const reloj = new Reloj();
const medidor = new Medidor(() => { if (nitidez > 0.6) nitidez -= 0.2; else salta = 2; });
/** Luz neutra: la de cada escenario no debe pintar a los personajes de la interfaz. */
const NEUTRA = Object.fromEntries(Object.entries(LUZ).map(([k, u]) => [k, typeof u.value === 'number' ? u.value : (u.value as T.Color).clone()])) as Record<string, number | T.Color>;
NEUTRA.uNieblaD = new T.Vector2(100, 200) as unknown as T.Color; NEUTRA.uT = 1;
const guardada: Record<string, number | T.Color> = Object.fromEntries(Object.entries(NEUTRA).map(([k, v]) => [k, typeof v === 'number' ? v : v.clone()]));
const luz = (de: Record<string, number | T.Color>) => { for (const [k, u] of Object.entries(LUZ)) { if (typeof u.value === 'number') u.value = de[k] as number; else (u.value as T.Color).copy(de[k] as T.Color); } };
const guarda = () => { for (const [k, u] of Object.entries(LUZ)) { if (typeof u.value === 'number') guardada[k] = u.value; else (guardada[k] as T.Color).copy(u.value as T.Color); } };

function prende(): T.WebGLRenderer | null {
  if (motor || !sirve) return motor;
  try {
    motor = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
    motor.outputColorSpace = T.LinearSRGBColorSpace; motor.setClearColor(0, 0); motor.setPixelRatio(1); motor.setSize(LADO, LADO, false); motor.autoClear = false;
    motor.domElement.addEventListener('webglcontextlost', () => { sirve = false; for (const v of todos) { v.listo = false; v.en = null; v.alListo?.(); } });
  } catch { sirve = false; }
  return motor;
}
export const lamina = () => motor?.domElement ?? null;

async function trae(v: Interno) {
  const m = await molde(v.modelo); if (!todos.has(v) || !prende()) return;
  m.geo.computeBoundingBox(); const bb = m.geo.boundingBox!; const alto = bb.max.y; const ancho = Math.max(bb.max.x, -bb.min.x) * 2;
  const lado = Math.max(alto * AIRE_VIVO, ancho * 1.3); const cam = new T.PerspectiveCamera(16, 1, 0.1, 200); const d = lado / 2 / Math.tan((8 * Math.PI) / 180);
  const y = lado / 2 - lado * PISO_VIVO; cam.position.set(0, y + d * Math.sin(0.1), d * Math.cos(0.1)); cam.lookAt(0, y, 0);
  const a = new Actor(m); a.u.uTono.value = v.tono; const s = new T.Scene(); const sol = new T.DirectionalLight(); s.add(sol, a); a.rotation.y = v.hacia;
  a.haz(HACE[v.accion][0], { cruce: 0 }); v.previa = v.accion; v.actor = a; v.escena = s; v.cam = cam;
}
/** Registra a un personaje. Hay que soltarlo con `suelta`. */
export function nace(modelo: string, o: Partial<Vivo> = {}): Vivo {
  const v: Interno = { modelo, accion: 'quieto', px: 128, visible: true, listo: false, en: null, tono: 0, hacia: (HACE[o.accion ?? 'quieto'][1] * Math.PI) / 180, t: Math.random() * 3, visto: performance.now(), ...o };
  todos.add(v); void trae(v).catch((e) => console.warn('Sin personaje en vivo', modelo, e));
  if (!raf) { antes = performance.now(); raf = requestAnimationFrame(cuadro); }
  return v;
}
export function suelta(v: Vivo) { const i = v as Interno; todos.delete(i); i.actor?.fuera(); }

/** Acomoda los cuadros en repisas, de mayor a menor. */
function acomoda(vs: Interno[]) {
  let k = 1;
  for (let intento = 0; intento < 8; intento++, k *= 0.86) {
    let x = 0; let y = 0; let fila = 0; let cupo = true;
    for (const v of vs) { const s = Math.max(48, Math.min(LADO, Math.round(v.px * k * nitidez))); if (x + s > LADO) { x = 0; y += fila; fila = 0; } if (y + s > LADO) { cupo = false; break; } v.en = [x, y, s]; x += s; fila = Math.max(fila, s); }
    if (cupo) return;
  }
}
function cuadro(ya: number) {
  if (!todos.size || !sirve) { raf = 0; return; }
  raf = requestAnimationFrame(cuadro);
  const real = Math.min(0.1, (ya - antes) / 1000); antes = ya; if (document.hidden) return;
  pendiente += reloj.paso(real); if (++vuelta % salta) return;
  const dt = pendiente; pendiente = 0;
  const vs: Interno[] = []; for (const v of todos) { if (v.visible && v.actor) vs.push(v); else v.en = null; }
  const m = motor; if (!m || !vs.length) return;
  medidor.anota(real); vs.sort((a, b) => b.px - a.px); acomoda(vs);
  guarda(); luz(NEUTRA); m.setScissorTest(false); m.clear(); m.setScissorTest(true);
  const nuevos: Interno[] = [];
  for (const v of vs) {
    if (!v.en) continue; const a = v.actor!; const [clip, giro] = HACE[v.accion]; v.t += dt;
    if (v.accion !== v.previa) { a.haz(clip, { cruce: 0.18 }); v.previa = v.accion; }
    const meta = (giro * Math.PI) / 180; v.hacia += (meta - v.hacia) * Math.min(1, dt * 12); a.rotation.y = v.hacia;
    a.fija = v.fija === undefined ? null : v.fija * clip.c[clip.c.length - 1][0]; a.paso(dt);
    if (v.accion === 'habla') { const q = 1 - Math.cos(v.t * 25); if (a.h.mandibula) a.h.mandibula.rotation.x += 0.12 * q; if (a.h.boca) a.h.boca.scale.set(1, 0.6 + 0.8 * q, 1 + 0.2 * q); if (a.h.cabeza) a.h.cabeza.rotation.x -= 0.05 * q; }
    const [x, y, s] = v.en; m.setViewport(x, LADO - y - s, s, s); m.setScissor(x, LADO - y - s, s, s); m.render(v.escena!, v.cam!);
    if (!v.listo) nuevos.push(v);
  }
  luz(guardada);
  for (const v of vs) { const cv = v.lienzo; if (!cv || !v.en) continue; const [x, y, s] = v.en; if (cv.width !== s) cv.width = cv.height = s; const c = cv.getContext('2d')!; c.globalCompositeOperation = 'copy'; c.drawImage(m.domElement, x, y, s, s, 0, 0, s, s); }
  for (const v of nuevos) { v.listo = true; v.alListo?.(); }
}

// ── Para los minijuegos, que dibujan en su propio lienzo ──
const deJuego = new Map<string, Interno>();
/** Copia al personaje con los pies en (x, y). Devuelve false si todavía no está listo. */
export function pintaVivo(c: CanvasRenderingContext2D, modelo: string, accion: Accion, x: number, y: number, alto: number, o: { giro?: number; voltear?: boolean; sx?: number; sy?: number; fija?: number; quien?: string | number; tono?: number } = {}): boolean {
  if (!sirve) return false;
  const k = `${modelo}#${o.quien ?? ''}`; let v = deJuego.get(k); const ya = performance.now();
  if (!v) { v = nace(modelo, { accion, tono: o.tono ?? 0 }) as Interno; deJuego.set(k, v); if (deJuego.size > 1) for (const [q, w] of deJuego) if (ya - w.visto > 1500) { suelta(w); deJuego.delete(q); } }
  const L = alto * AIRE_VIVO; const t = c.getTransform(); v.visto = ya; v.accion = accion; v.fija = o.fija; v.px = Math.min(560, L * Math.hypot(t.a, t.b)); v.visible = true;
  if (!v.listo || !v.en || !motor) return false;
  const [a, b, s] = v.en;
  c.save(); c.translate(x, y - alto / 2); if (o.giro) c.rotate(o.giro); c.translate(0, alto / 2); c.scale((o.voltear ? -1 : 1) * (o.sx ?? 1), o.sy ?? 1);
  c.drawImage(motor.domElement, a, b, s, s, -L / 2, -L * (1 - PISO_VIVO), L, L); c.restore();
  return true;
}
/** Al cerrar un minijuego ya nadie los dibuja. */
export function sueltaJuego() { for (const v of deJuego.values()) suelta(v); deJuego.clear(); }
