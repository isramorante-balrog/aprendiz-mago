import { COSAS } from '../scenes/paisaje';

/**
 * Dibujos con volumen, retratados con `arte3d/relieve.mjs` (objetos y paisaje) y
 * `arte3d/hojas.mjs` (animales). Cada imagen deja aire alrededor: mide `AIRE_DIBUJO`
 * veces la caja en la que se coloca, centrada en ella.
 */
export const AIRE_DIBUJO = 1.2296;
/** Nombre de archivo de una palabra: sin acentos, y con «nn» en lugar de «ñ». */
export const archivo = (id: string) => id.replace(/ñ/g, 'nn').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/^@/, 'camino-').replace(/ /g, '-');
/** Cada cuántas variantes se repite un adorno del camino. */
export const variantes = (id: string): number => { const f = COSAS[id.slice(1)]; return f(0) === f(1) ? 1 : f(0) === f(3) ? 3 : 4; };
/** Animales con un segundo retrato, acostados y con los ojos cerrados. */
export const DUERMEN = ['oso', 'gato', 'tigre'];
export const urlDibujo = (id: string, o: { color?: string; v?: number; duerme?: boolean } = {}) =>
  `${import.meta.env.BASE_URL}dibujos/${archivo(id)}${o.duerme && DUERMEN.includes(id) ? '-duerme' : ''}${id.startsWith('@') ? `-${(o.v ?? 0) % variantes(id)}` : ''}${o.color ? `_${o.color}` : ''}.webp`;
