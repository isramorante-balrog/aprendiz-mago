import { ARTE } from '../art/indice';
import { KAIJUS } from './kaijus';
import { DISENOS, mechaModelo } from './mechas';
import { MODELOS } from './modelos';

DISENOS.forEach((d, i) => { MODELOS[`mecha${i}`] = mechaModelo(d); });
KAIJUS.forEach((k, i) => { MODELOS[`kaiju${i}`] = k; });

/**
 * Crea (una vez) una versión de otro color de un modelo.
 * `cambios` va de color original a color nuevo.
 */
export function pintado(nombre: string, clave: string, cambios: Record<string, string>): string {
  const id = `${nombre}~${clave}`;
  if (!MODELOS[id]) {
    const m = MODELOS[nombre];
    MODELOS[id] = { ...m, piezas: m.piezas.map((z) => ({ ...z, svg: z.svg.replace(/#[0-9a-f]{6}/g, (x) => cambios[x] ?? x) })) };
  }
  return id;
}
/** Gira el tono de los colores vivos de un modelo; los grises, blancos y negros se quedan. */
/** Piel, pelo y boca: nunca cambian de tono. */
const PIEL = new Set(['#d59a6c', '#edbb92', '#c98a5c', '#b97a50', '#8d5a3b', '#3b2735', '#7a2340', '#ff7d8c']);
/** Ilustración con otro tono; queda registrada en ARTE. */
export function arteTenido(id: string, grados: number): string {
  if (!grados) return id;
  const k = `${id}~${grados}`;
  ARTE[k] ??= ARTE[id].replace(/#[0-9a-f]{6}/g, (x) => (PIEL.has(x) ? x : giraTono(x, grados)));
  return k;
}
export function tenido(nombre: string, grados: number): string {
  if (!grados) return nombre;
  const usados = new Set(MODELOS[nombre].piezas.flatMap((z) => z.svg.match(/#[0-9a-f]{6}/g) ?? []));
  return pintado(nombre, `t${grados}`, Object.fromEntries([...usados].filter((x) => !PIEL.has(x)).map((x) => [x, giraTono(x, grados)])));
}
export function giraTono(hex: string, grados: number): string {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const M = Math.max(r, g, b);
  const m = Math.min(r, g, b);
  const l = (M + m) / 2;
  const d = M - m;
  const s = d ? d / (1 - Math.abs(2 * l - 1)) : 0;
  if (s < 0.34 || l < 0.2 || l > 0.93) return hex;
  let h = M === r ? ((g - b) / d) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4;
  h = (((h * 60 + grados) % 360) + 360) % 360;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => { const k = (n + h / 30) % 12; return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0'); };
  return `#${f(0)}${f(8)}${f(4)}`;
}
/**
 * Baraja sin repetir: con `n` opciones, `n` lecciones seguidas dan `n` resultados
 * distintos. `paso` debe ser primo con `n`.
 */
export const turno = (n: number, vuelta: number, paso: number, ini = 0) => (((vuelta * paso + ini) % n) + n) % n;
