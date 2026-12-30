import { MODELOS, type Modelo } from './modelos';

/** Convierte SVG en imágenes listas para el canvas, una sola vez por tamaño. */
const cache = new Map<string, HTMLCanvasElement | null>();
const MARGEN = 60;

export function sprite(clave: string, svg: string, w: number, h: number, escala: number): HTMLCanvasElement | null {
  const e = Math.min(4, Math.max(0.5, Math.ceil(escala * 2) / 2));
  const k = `${clave}@${e}`;
  const ya = cache.get(k);
  if (ya !== undefined) return ya;
  cache.set(k, null);
  const W = (w + MARGEN * 2) * e;
  const H = (h + MARGEN * 2) * e;
  const img = new Image();
  img.onload = () => {
    const cv = document.createElement('canvas');
    cv.width = W;
    cv.height = H;
    cv.getContext('2d')!.drawImage(img, 0, 0, W, H);
    cache.set(k, cv);
  };
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="${-MARGEN} ${-MARGEN} ${w + MARGEN * 2} ${h + MARGEN * 2}">${svg}</svg>`);
  return null;
}
/** Mientras carga la resolución exacta usa cualquier otra que ya exista. */
function mejor(clave: string, svg: string, w: number, h: number, escala: number) {
  const s = sprite(clave, svg, w, h, escala);
  if (s) return s;
  for (let e = 4; e >= 0.5; e -= 0.5) { const o = cache.get(`${clave}@${e}`); if (o) return o; }
  return null;
}

const siluetas = new WeakMap<HTMLCanvasElement, HTMLCanvasElement>();
function silueta(s: HTMLCanvasElement): HTMLCanvasElement {
  let o = siluetas.get(s);
  if (!o) {
    o = document.createElement('canvas');
    o.width = s.width;
    o.height = s.height;
    const c = o.getContext('2d')!;
    c.drawImage(s, 0, 0);
    c.globalCompositeOperation = 'source-in';
    c.fillStyle = '#1a1238';
    c.fillRect(0, 0, o.width, o.height);
    siluetas.set(s, o);
  }
  return o;
}

export interface Pose {
  /** Piezas visibles; si falta, todas. */
  piezas?: ReadonlySet<string>;
  /** Pieza que está llegando y su avance de 0 a 1. */
  llega?: { id: string; k: number };
  /** Actividad de 0 a 1: mueve brazos y enciende fuegos. */
  activo?: number;
  /** Ángulo acumulado de las llantas. */
  giro?: number;
  /** Dibuja en silueta las piezas que faltan. */
  silueta?: boolean;
}
const rebote = (k: number) => 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2;

/** Dibuja un modelo con su esquina superior izquierda en el origen actual. */
export function dibujarModelo(c: CanvasRenderingContext2D, nombre: string, t: number, pose: Pose = {}): void {
  const m = MODELOS[nombre];
  const mat = c.getTransform();
  const esc = Math.hypot(mat.a, mat.b);
  const act = pose.activo ?? 0;
  for (const z of m.piezas) {
    const llega = pose.llega?.id === z.id ? pose.llega : undefined;
    const visible = !pose.piezas || pose.piezas.has(z.id) || !!llega || (z.fuego && act > 0.05);
    if (z.fuego && act <= 0.05) continue;
    if (!visible && !pose.silueta) continue;
    const s = mejor(`${nombre}/${z.id}`, z.svg, m.w, m.h, esc);
    if (!s) continue;
    c.save();
    if (!visible) c.globalAlpha *= 0.14;
    if (llega) {
      const k = Math.min(1, llega.k);
      const q = rebote(k);
      c.translate(m.w / 2, m.h / 2);
      c.translate(0, -(1 - q) * m.h * 1.1);
      c.rotate((1 - k) * 0.5);
      const g = 1 + (1 - k) * 0.25;
      c.scale(g, g);
      c.translate(-m.w / 2, -m.h / 2);
      c.globalAlpha *= Math.min(1, k * 3);
    }
    if (z.gira) { c.translate(...z.gira); c.rotate(pose.giro ?? 0); c.translate(-z.gira[0], -z.gira[1]); }
    if (z.osc) {
      const [x, y, a, v] = z.osc;
      c.translate(x, y);
      c.rotate(a * Math.sin(t * v) * (0.3 + act * 1.7) - (act * a) / 3);
      c.translate(-x, -y);
    }
    if (z.fuego) { c.globalAlpha *= Math.min(1, act * 2); const f = 0.8 + 0.25 * Math.sin(t * 43) + 0.12 * Math.sin(t * 71); c.globalAlpha *= f; }
    c.drawImage(visible ? s : silueta(s), -MARGEN, -MARGEN, m.w + MARGEN * 2, m.h + MARGEN * 2);
    c.restore();
  }
}
export const ordenDe = (nombre: string): string[] => {
  const m: Modelo = MODELOS[nombre];
  return m.orden ?? m.piezas.filter((z) => !z.fuego).map((z) => z.id);
};
export const precargar = (nombre: string, escala: number) => MODELOS[nombre].piezas.forEach((z) => sprite(`${nombre}/${z.id}`, z.svg, MODELOS[nombre].w, MODELOS[nombre].h, escala));
