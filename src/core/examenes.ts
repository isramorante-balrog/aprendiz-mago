import { LECCIONES, UNIDADES } from '../data/curriculo';
import { AREAS, misionPorId, type RetoNum } from './numeros';
import { ARTE, seConfunden, SIN_NOMBRE } from '../art/indice';
import { azarDe, barajar, crearRetos, deLetra, sonido, type Azar, type Opcion, type Reto } from './retos';
import { mundoAbierto } from './estado';
import type { Perfil } from './tipos-estado';

export type RetoExamen = Extract<Reto, { modo: 'detective' | 'constructor' | 'perdida' | 'trazo' | 'teatro' }>;
export type Pregunta = { t: 'lee'; r: RetoExamen } | { t: 'num'; r: RetoNum };
export interface Examen { id: string; nombre: string; icono: string; color: string; lectura: boolean; unidad?: number }
export const EXAMENES: Examen[] = [
  ...UNIDADES.map((u): Examen => ({ id: `mundo${u.n}`, nombre: u.nombre, icono: ['dragón', 'pato', 'ballena', 'dinosaurio', 'volcán', 'robot', 'pingüino', 'mago'][u.n - 1], color: u.colores.acento, lectura: true, unidad: u.n })),
  ...AREAS.map((a): Examen => ({ id: a.id, nombre: a.nombre, icono: a.icono, color: a.color, lectura: false })),
];
/** Diez preguntas; con un tropiezo todavía se gana la medalla. */
export const PREGUNTAS = 10; export const TROPIEZOS = 1;
export const examenPorId = (id: string) => EXAMENES.find((e) => e.id === id);
/** Se abre al terminar el mundo o las misiones que revisa. */
export function examenAbierto(p: Perfil, e: Examen, exploracion: boolean): boolean {
  return exploracion || (e.lectura ? p.unidadesOro.includes(e.unidad!) || e.unidad! < mundoAbierto(p) : AREAS.find((a) => a.id === e.id)!.misiones.every((m) => p.misiones?.[m]));
}

const VOCALES = ['a', 'e', 'i', 'o', 'u'];
const con = (az: Azar, buena: Opcion, otras: Opcion[]) => { const opciones = barajar([buena, ...otras], az); return { opciones, correcta: opciones.indexOf(buena) }; };
/** Preguntas de lectura: oír, leer y escribir lo que enseñó el mundo, cada cosa una sola vez. */
function deLectura(unidad: number, az: Azar): Pregunta[] {
  const ls = LECCIONES.filter((l) => l.unidad === unidad); const mix = <T,>(xs: T[]) => barajar([...new Set(xs)], az); const r: RetoExamen[] = [];
  if (unidad === 1) {
    // Cuatro vocales de oído, tres por cómo empieza un dibujo y tres con el pincel
    const [oido, pincel] = [mix(VOCALES), mix(VOCALES)]; const ops = (v: string, n: number) => con(az, { texto: v }, mix(VOCALES.filter((x) => x !== v)).slice(0, n).map((texto) => ({ texto })));
    for (const v of oido.slice(0, 4)) r.push({ modo: 'detective', claves: [`f:${v}`], soloOido: true, ...ops(v, 3), consigna: [{ voz: 'Escucha y toca la letra que suena:' }, { fon: v }], repite: [{ fon: v }] });
    for (const v of [oido[4], ...mix(oido.slice(0, 4)).slice(0, 2)]) { const w = mix(deLetra([{ grafema: v, fonema: v }]))[0]; r.push({ modo: 'detective', claves: [`f:${v}`], soloOido: false, muestra: { arte: w }, ...ops(v, 2), consigna: [{ voz: '¿Con qué letra empieza?' }, { voz: w }], repite: [{ voz: w }] }); }
    for (const v of pincel.slice(0, 3)) r.push({ modo: 'trazo', claves: [`f:${v}`], texto: v, caso: 'preferido', consigna: [{ voz: 'Sigue el camino de estrellas y dibuja:' }, { fon: v }], repite: [{ fon: v }] });
    return alterna(r);
  }
  const deLeccion = barajar(ls.flatMap((l) => [0, 1].flatMap(() => crearRetos(l, {}, 0, az))), az); const usadas = new Set<string>();
  const toma = (modo: RetoExamen['modo'], n: number, sirve: (x: RetoExamen) => boolean = () => true) => { for (const x of deLeccion) { if (n <= 0) return; if (x.modo !== modo || !sirve(x as RetoExamen)) continue; const c = 'palabra' in x ? x.palabra : JSON.stringify('oracion' in x ? x.oracion : 'frase' in x ? x.frase : x); if (usadas.has(c)) continue; usadas.add(c); r.push(x as RetoExamen); n--; } };
  if (unidad === 8) { toma('teatro', 4); toma('detective', 6, (x) => 'frase' in x && !!x.frase); toma('teatro', PREGUNTAS - r.length); return alterna(r); }
  toma('constructor', 2); toma('perdida', 1);
  const palabras = mix(ls.flatMap((l) => l.palabras).filter((w) => ARTE[w] && !SIN_NOMBRE.has(w) && !usadas.has(w))); const todas = mix(LECCIONES.filter((l) => l.unidad <= unidad).flatMap((l) => l.palabras));
  const dibujos = todas.filter((w) => ARTE[w] && !SIN_NOMBRE.has(w));
  // Se lee sin ayuda de la voz: la palabra está escrita y hay que hallar su dibujo
  for (const w of palabras.slice(0, 2)) r.push({ modo: 'detective', claves: [`p:${w}`], soloOido: false, muestra: { texto: w }, ...con(az, { arte: w }, separados(w, mix(dibujos), 2).map((arte) => ({ arte }))), consigna: [{ voz: 'Lee la palabra y toca su dibujo' }], repite: [{ voz: 'Lee la palabra despacio, sílaba por sílaba' }] });
  // Y al revés: las palabras que estorban se parecen a la buena
  for (const w of palabras.slice(2, 4)) { const cerca = mix(todas).filter((x) => x !== w && sonido(x) !== sonido(w) && !seConfunden(x, w) && Math.abs(x.length - w.length) < 3); const igual = cerca.filter((x) => x[0] === w[0]); r.push({ modo: 'detective', claves: [`p:${w}`], soloOido: false, muestra: { arte: w }, ...con(az, { texto: w }, [...new Set([...igual.slice(0, 1), ...cerca])].slice(0, 2).map((texto) => ({ texto }))), consigna: [{ voz: 'Lee y toca la palabra del dibujo' }, { voz: w }], repite: [{ voz: w }] }); }
  const silabas = mix(ls.flatMap((l) => l.silabas)); const sabe = [...new Set([...silabas, ...LECCIONES.filter((l) => l.unidad > 1 && l.unidad < unidad).flatMap((l) => l.silabas)])];
  for (const x of silabas) { if (r.length >= PREGUNTAS) break; const otras: string[] = []; for (const o of [...sabe.filter((y) => y[0] === x[0] || y.slice(-1) === x.slice(-1)), ...sabe]) if (otras.length < 3 && ![x, ...otras].some((y) => sonido(y) === sonido(o))) otras.push(o); r.push({ modo: 'detective', claves: [`s:${x}`], soloOido: true, ...con(az, { texto: x }, otras.map((texto) => ({ texto }))), consigna: [{ voz: 'Escucha y toca la sílaba que dice:' }, { voz: x }], repite: [{ voz: x }] }); }
  return alterna(r);
}
/** Dibujos que no se confunden con la respuesta ni entre ellos. */
function separados(w: string, de: string[], n: number) { const r: string[] = []; for (const x of de) if (r.length < n && ![w, ...r].some((y) => seConfunden(x, y))) r.push(x); return r; }
/** Intercala lo que se oye con lo que se hace con las manos. */
function alterna(sale: RetoExamen[]): Pregunta[] {
  const oido = sale.filter((x) => x.modo === 'detective'); const manos = sale.filter((x) => x.modo !== 'detective'); const r: RetoExamen[] = [];
  while (oido.length || manos.length) { r.push(...oido.splice(0, Math.max(1, Math.ceil(oido.length / (manos.length + 1))))); if (manos.length) r.push(manos.shift()!); }
  return r.slice(0, PREGUNTAS).map((x) => ({ t: 'lee', r: x }));
}
function deNumeros(id: string, az: Azar): Pregunta[] {
  const ms = AREAS.find((a) => a.id === id)!.misiones; const pozos = ms.map((m) => barajar(misionPorId(m)!.retos(az), az)); const r: RetoNum[] = []; const ya = new Set<string>();
  for (let k = 0; r.length < PREGUNTAS && k < 200; k++) { const i = k % pozos.length; if (!pozos[i].length) pozos[i] = barajar(misionPorId(ms[i])!.retos(az), az); const q = pozos[i].pop()!; const c = JSON.stringify([q.m, q.n, 'a' in q ? q.a : 0]); if (ya.has(c)) continue; ya.add(c); r.push(q); }
  return r.map((x) => ({ t: 'num', r: x }));
}
/** Aciertos a la primera que abren el mundo: ocho de diez. */
export const PARA_SALTAR = 8;
/** Prueba para saltar al mundo `n`: seis preguntas del mundo anterior y cuatro repartidas entre los de antes. */
export function crearSalto(n: number, semilla = Math.floor(Math.random() * 2 ** 31)): Pregunta[] {
  const az = azarDe(semilla); const cerca = deLectura(n - 1, az); if (n <= 2) return cerca;
  const antes = Array.from({ length: n - 2 }, (_, i) => i + 1); const r = cerca.slice(0, 6);
  for (let k = 0; k < 4; k++) { const u = antes[antes.length - 1 - (k % antes.length)]; const ya = new Set(r.map((q) => JSON.stringify(q.r.consigna))); r.splice(Math.min(r.length, k * 2 + 1), 0, deLectura(u, az).find((q) => !ya.has(JSON.stringify(q.r.consigna))) ?? deLectura(u, az)[k]); }
  return r;
}
export function crearExamen(id: string, semilla = Math.floor(Math.random() * 2 ** 31)): Pregunta[] {
  const e = examenPorId(id)!; const az = azarDe(semilla); return e.lectura ? deLectura(e.unidad!, az) : deNumeros(id, az);
}
