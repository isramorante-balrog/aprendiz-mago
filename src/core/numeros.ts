import { barajar, type Azar, type Dicho } from './retos';

/** Matemáticas de 5 y 6 años: contar, comparar, juntar, quitar y el valor de cada lugar. */
export type RetoNum = { consigna: Dicho[]; repite: Dicho[]; n: number } & (
  | { m: 'contar'; arte: string; opciones: number[] }
  | { m: 'junta'; arte: string }
  | { m: 'compara'; a: number; b: number; mas: boolean; arte?: string }
  | { m: 'sigue'; serie: number[]; falta: number; opciones: number[] }
  | { m: 'cual'; opciones: number[] }
  | { m: 'lee'; opciones: number[] }
  | { m: 'opera'; a: number; b: number; resta: boolean; arte?: string; opciones: number[] }
  | { m: 'salta'; a: number; b: number; resta: boolean; desde: number }
  | { m: 'bloques' }
  | { m: 'cohete'; nums: number[] }
  | { m: 'trazo' });

// ── Los números en palabras, armados con piezas que se graban una sola vez ──
const CHICOS = 'cero uno dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince dieciséis diecisiete dieciocho diecinueve veinte veintiuno veintidós veintitrés veinticuatro veinticinco veintiséis veintisiete veintiocho veintinueve'.split(' ');
const DECENAS = ['', '', '', 'treinta', 'cuarenta', 'cincuenta', 'sesenta', 'setenta', 'ochenta', 'noventa'];
const CIENTOS = ['', 'ciento', 'doscientos', 'trescientos', 'cuatrocientos', 'quinientos', 'seiscientos', 'setecientos', 'ochocientos', 'novecientos'];
const hastaCien = (n: number) => (n === 100 ? 'cien' : n < 30 ? CHICOS[n] : `${DECENAS[Math.floor(n / 10)]}${n % 10 ? ` y ${CHICOS[n % 10]}` : ''}`);
/** Cada elemento es un clip: 2431 → «dos mil», «cuatrocientos», «treinta y uno». */
export function enPalabras(n: number): string[] {
  const r: string[] = []; const m = Math.floor(n / 1000); const c = Math.floor((n % 1000) / 100); const d = n % 100;
  if (m) r.push(m === 1 ? 'mil' : `${CHICOS[m]} mil`);
  if (c) r.push(c === 1 && !d ? 'cien' : CIENTOS[c]);
  if (d || !r.length) r.push(hastaCien(d));
  return r;
}
export const TODOS_LOS_NUMEROS = [...Array.from({ length: 101 }, (_, i) => hastaCien(i)), ...CIENTOS.slice(1), ...Array.from({ length: 9 }, (_, i) => enPalabras((i + 1) * 1000)[0])];
export const digo = (n: number): Dicho[] => enPalabras(n).map((voz) => ({ voz }));

export const COSAS = ['manzana', 'estrella', 'pez', 'globo', 'mariposa', 'balón', 'fresa', 'auto', 'cohete', 'gema', 'galleta', 'pato', 'flor', 'dulce'];
const entre = (az: Azar, a: number, b: number) => a + Math.floor(az() * (b - a + 1));
const uno = <T,>(az: Azar, xs: readonly T[]) => xs[Math.floor(az() * xs.length)];
/** Tres respuestas cercanas y posibles, con la buena en cualquier lugar. */
function cerca(az: Azar, n: number, tope: number, paso = 1): number[] {
  const r = new Set([n]); let k = 0;
  while (r.size < 3) { const d = (1 + Math.floor(k / 3)) * paso * (az() < 0.5 ? -1 : 1) * (az() < 0.6 ? 1 : 2); const x = n + d; if (x >= 0 && x <= tope) r.add(x); k++; if (k > 60) for (let y = 0; r.size < 3; y += paso) r.add(y); }
  return barajar([...r], az);
}
/** Trampas de lugar: 34 junto a 43 y 30. */
function lugares(az: Azar, n: number): number[] {
  const s = String(n); const r = new Set([n]); const vuelta = Number([...s].reverse().join('')); if (String(vuelta).length === s.length) r.add(vuelta);
  for (const p of barajar(s.length > 2 ? [100, 10, 1] : [10, 1], az)) for (const g of [1, -1]) if (r.size < 3 && n + g * p > 0 && String(n + g * p).length === s.length) r.add(n + g * p);
  return barajar([...r], az);
}

const contar = (az: Azar, a: number, b: number): RetoNum => { const n = entre(az, a, b); return { m: 'contar', n, arte: uno(az, COSAS), opciones: cerca(az, n, 20), consigna: [{ voz: 'Toca y cuenta. ¿Cuántos hay?' }], repite: [{ voz: 'Cuenta uno por uno' }] }; };
const junta = (az: Azar, a: number, b: number): RetoNum => { const n = entre(az, a, b); const c: Dicho[] = [{ voz: 'Pon en la canasta' }, ...digo(n)]; return { m: 'junta', n, arte: uno(az, COSAS), consigna: c, repite: c }; };
const trazo = (n: number): RetoNum => { const c: Dicho[] = [{ voz: 'Escribe con tu dedo el número' }, ...digo(n)]; return { m: 'trazo', n, consigna: c, repite: c }; };
const cual = (n: number, opciones: number[]): RetoNum => { const c: Dicho[] = [{ voz: '¿Dónde está el número?' }, { pausa: 80 }, ...digo(n)]; return { m: 'cual', n, opciones, consigna: c, repite: digo(n) }; };
const lee = (az: Azar, n: number): RetoNum => ({ m: 'lee', n, opciones: n < 21 ? cerca(az, n, 20) : lugares(az, n), consigna: [{ voz: 'Mira los bloques. ¿Qué número es?' }], repite: [{ voz: 'Cuenta primero los bloques grandes' }] });
const compara = (az: Azar, a: number, b: number, cosas: boolean, paso = 1): RetoNum => {
  const x = entre(az, a, b) * paso; let y = x; while (y === x || (cosas && Math.abs(x - y) > 5)) y = entre(az, a, b) * paso; const mas = az() < 0.65;
  const c: Dicho[] = [{ voz: cosas ? (mas ? '¿Dónde hay más?' : '¿Dónde hay menos?') : mas ? '¿Cuál número es mayor?' : '¿Cuál número es menor?' }];
  return { m: 'compara', a: x, b: y, mas, n: mas ? Math.max(x, y) : Math.min(x, y), arte: cosas ? uno(az, COSAS) : undefined, consigna: c, repite: c };
};
const sigue = (az: Azar, a: number, b: number, paso = 1, atras = false): RetoNum => {
  const i = entre(az, a, b) * paso; const s = Array.from({ length: 5 }, (_, k) => i + k * paso); if (atras) s.reverse(); const falta = entre(az, 1, 4);
  return { m: 'sigue', serie: s, falta, n: s[falta], opciones: cerca(az, s[falta], s.reduce((p, q) => Math.max(p, q)) + 4 * paso, paso), consigna: [{ voz: '¿Qué número falta?' }], repite: [{ voz: 'Lee los números en orden' }] };
};
const opera = (az: Azar, a: number, b: number, resta: boolean, cosas: boolean, paso = 1): RetoNum => {
  const n = resta ? a - b : a + b; const c: Dicho[] = [{ voz: '¿Cuánto es?' }, { pausa: 60 }, ...digo(a), { voz: resta ? 'menos' : 'más' }, ...digo(b)];
  return { m: 'opera', a, b, resta, n, arte: cosas ? uno(az, COSAS) : undefined, opciones: cerca(az, n, Math.max(10, a + b + 3) * 2, paso), consigna: c, repite: c };
};
const salta = (a: number, b: number, resta: boolean): RetoNum => { const n = resta ? a - b : a + b; const c: Dicho[] = [{ voz: 'La rana está en el' }, ...digo(a), { pausa: 60 }, { voz: resta ? 'Salta hacia atrás' : 'Salta hacia adelante' }, ...digo(b), { voz: '¿A dónde llega?' }]; return { m: 'salta', a, b, resta, n, desde: Math.max(a, n) > 10 ? 10 : 0, consigna: c, repite: c }; };
const bloques = (n: number): RetoNum => { const c: Dicho[] = [{ voz: 'Arma con bloques el número' }, ...digo(n)]; return { m: 'bloques', n, consigna: c, repite: c }; };
const cohete = (nums: number[], baja = false): RetoNum => ({ m: 'cohete', nums, n: nums[0], consigna: [{ voz: baja ? 'Cuenta hacia atrás para despegar' : 'Toca los números del menor al mayor para despegar' }], repite: [{ voz: baja ? 'Ahora toca el número que sigue hacia atrás' : 'Ahora toca el número que sigue' }] });
const suma = (az: Azar, tope: number): [number, number] => { const n = entre(az, 2, tope); const a = entre(az, 1, n - 1); return [a, n - a]; };
const resta = (az: Azar, tope: number): [number, number] => { const a = entre(az, 2, tope); return [a, entre(az, 1, a - (az() < 0.85 ? 1 : 0))]; };
const de = (n: number, k = 1, p = 1) => Array.from({ length: n }, (_, i) => (i + k) * p);
const elige = (az: Azar, a: number, b: number, n: number, p = 1) => barajar(Array.from({ length: b - a + 1 }, (_, i) => (a + i) * p), az).slice(0, n).sort((x, y) => x - y);
/** Un número con todas sus cifras distintas de cero, para no toparse con lugares vacíos muy pronto. */
const lleno = (az: Azar, cifras: number, tope = 9) => Number(Array.from({ length: cifras }, () => entre(az, 1, tope)).join(''));

export interface Mision { id: string; nombre: string; icono: string; color: string; retos: (az: Azar) => RetoNum[] }
const M = (id: string, nombre: string, icono: string, color: string, retos: Mision['retos']): Mision => ({ id, nombre, icono, color, retos });
export const MISIONES: Mision[] = [
  M('contar5', 'Cuento hasta cinco', 'mano', '#ef7a4a', (a) => { const t = barajar(de(5), a); return [contar(a, 1, 3), junta(a, 2, 4), trazo(t[0]), contar(a, 3, 5), cohete(de(5)), trazo(t[1])]; }),
  M('contar10', 'Cuento hasta diez', 'manzana', '#e0454f', (a) => { const t = barajar([6, 7, 8, 9], a); return [contar(a, 5, 8), junta(a, 5, 8), trazo(t[0]), contar(a, 6, 10), cohete(de(10)), trazo(t[1])]; }),
  M('mas', '¿Dónde hay más?', 'globo', '#c9468f', (a) => [compara(a, 1, 6, true), compara(a, 3, 9, true), compara(a, 1, 10, false), junta(a, 4, 9), compara(a, 3, 10, true), compara(a, 1, 10, false)]),
  M('sigue', '¿Qué número sigue?', 'tren', '#8a4fd0', (a) => [sigue(a, 0, 3), sigue(a, 2, 5), cohete(de(10).reverse(), true), sigue(a, 1, 6), sigue(a, 1, 5, 1, true), cohete(elige(a, 1, 10, 5))]),
  M('suma5', 'Sumas hasta cinco', 'estrella', '#e8952a', (a) => [opera(a, ...suma(a, 4), false, true), opera(a, ...suma(a, 5), false, true), salta(...suma(a, 5), false), opera(a, ...suma(a, 5), false, true), junta(a, 3, 5), opera(a, ...suma(a, 5), false, true)]),
  M('suma10', 'Sumas hasta diez', 'rana', '#3f9e4a', (a) => [opera(a, ...suma(a, 8), false, true), salta(...suma(a, 9), false), opera(a, ...suma(a, 10), false, true), salta(...suma(a, 10), false), opera(a, ...suma(a, 10), false, true), opera(a, ...suma(a, 10), false, true)]),
  M('resta5', 'Restas hasta cinco', 'galleta', '#b8683a', (a) => [opera(a, ...resta(a, 4), true, true), opera(a, ...resta(a, 5), true, true), salta(...resta(a, 5), true), opera(a, ...resta(a, 5), true, true), opera(a, ...resta(a, 5), true, true), salta(...resta(a, 5), true)]),
  M('resta10', 'Restas hasta diez', 'pez', '#2a8fc4', (a) => [opera(a, ...resta(a, 8), true, true), salta(...resta(a, 10), true), opera(a, ...resta(a, 10), true, true), opera(a, ...suma(a, 10), false, true), salta(...resta(a, 10), true), opera(a, ...resta(a, 10), true, true)]),
  M('decena', 'Una decena y unidades', 'caja', '#5a6ad8', (a) => { const [x, y, z, w] = barajar(de(9, 11), a); return [bloques(10), bloques(x), lee(a, y), cual(z, cerca(a, z, 20)), bloques(w), sigue(a, 10, 15)]; }),
  M('dieces', 'De diez en diez', 'gema', '#1f9e9a', (a) => [bloques(entre(a, 2, 5) * 10), sigue(a, 1, 4, 10), cual(entre(a, 3, 9) * 10, []), lee(a, entre(a, 3, 9) * 10), cohete(de(10, 1, 10)), compara(a, 1, 9, false, 10)].map((r) => (r.m === 'cual' ? { ...r, opciones: cerca(a, r.n, 100, 10) } : r))),
  M('cien', 'Números hasta cien', 'torre', '#d0563a', (a) => { const [x, y, z] = [lleno(a, 2, 5), lleno(a, 2), lleno(a, 2)]; return [bloques(x), lee(a, lleno(a, 2, 6)), cual(y, lugares(a, y)), compara(a, 11, 99, false), sigue(a, 20, 90), cual(z, lugares(a, z))]; }),
  M('mezcla20', 'Sumas y restas hasta veinte', 'cohete', '#4a55c8', (a) => { const s = (): [number, number] => { const x = entre(a, 10, 16); return [x, entre(a, 1, 20 - x > 5 ? 5 : 20 - x)]; }; const r = (): [number, number] => [entre(a, 14, 20), entre(a, 1, 4)]; return [salta(...s(), false), opera(a, ...s(), false, true), salta(...r(), true), opera(a, ...r(), true, true), salta(...s(), false), opera(a, ...r(), true, true)]; }),
  M('sumadieces', 'Sumas de decenas', 'cofre', '#c98a12', (a) => { const s = (): [number, number] => { const [x, y] = suma(a, 9); return [x * 10, y * 10]; }; const [x, y] = resta(a, 9); return [opera(a, ...s(), false, false, 10), bloques(entre(a, 3, 8) * 10), opera(a, ...s(), false, false, 10), opera(a, x * 10, y * 10, true, false, 10), opera(a, ...s(), false, false, 10), sigue(a, 0, 5, 10, true)]; }),
  M('centenas', 'Centenas', 'castillo', '#a0469e', (a) => { const x = lleno(a, 3, 4); const y = lleno(a, 3); return [bloques(entre(a, 1, 4) * 100), lee(a, entre(a, 2, 9) * 100), bloques(x), cual(y, lugares(a, y)), lee(a, lleno(a, 3, 5)), cohete(elige(a, 1, 9, 5, 100))]; }),
  M('millares', 'Millares', 'planeta', '#3a3f9e', (a) => { const y = lleno(a, 4); return [bloques(entre(a, 1, 3) * 1000), lee(a, entre(a, 2, 5) * 1000), bloques(lleno(a, 4, 3)), cual(y, lugares(a, y)), compara(a, 1, 9, false, 1000), lee(a, lleno(a, 4, 3))]; }),
  M('granmago', 'Gran reto de números', 'mago', '#6a35b8', (a) => [opera(a, ...suma(a, 10), false, true), bloques(lleno(a, 3, 4)), opera(a, ...resta(a, 10), true, true), sigue(a, 2, 8, 5), compara(a, 101, 999, false), cohete(elige(a, 1, 99, 6)), bloques(lleno(a, 4, 3))]),
];
export const misionPorId = (id: string) => MISIONES.find((m) => m.id === id);
/** Las misiones que revisa cada examen de números. */
export const AREAS: { id: string; nombre: string; icono: string; color: string; misiones: string[] }[] = [
  { id: 'num1', nombre: 'Contar y comparar', icono: 'manzana', color: '#e0454f', misiones: ['contar5', 'contar10', 'mas', 'sigue'] },
  { id: 'num2', nombre: 'Sumas y restas', icono: 'rana', color: '#3f9e4a', misiones: ['suma5', 'suma10', 'resta5', 'resta10'] },
  { id: 'num3', nombre: 'Unidades y decenas', icono: 'gema', color: '#1f9e9a', misiones: ['decena', 'dieces', 'cien', 'mezcla20', 'sumadieces'] },
  { id: 'num4', nombre: 'Centenas y millares', icono: 'castillo', color: '#a0469e', misiones: ['centenas', 'millares', 'granmago'] },
];
