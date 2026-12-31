import type { Leccion, Modo, Oracion } from '../data/tipos';
import { LECCIONES, indiceDe } from '../data/curriculo';
import { dividirSilabas } from './silabas';
import { ARTE, seConfunden, SIN_NOMBRE, TAMBIEN } from '../art/indice';
import { pendientes, type Dominios } from './repaso';

export type Dicho = { voz: string } | { fon: string } | { pausa: number };
/** Lo que flota, vuela o se corta en un minijuego: texto o dibujo. */
export interface Carga { t?: string; arte?: string }
export type JuegoId = 'cubos' | 'olla' | 'criaturas' | 'corta' | 'serpiente' | 'corredor' | 'globo' | 'goles' | 'canastas' | 'linterna' | 'lava' | 'pastel' | 'pesca' | 'torre' | 'melodia';
export interface RetoArcade {
  modo: 'arcade'; juego: JuegoId; claves: string[]; consigna: Dicho[]; repite: Dicho[];
  buenas: Carga[]; malas: Carga[]; cuantos: number;
  /** Las buenas se piden una por una, en ese orden. */
  orden: boolean;
  /** Letra que sale de la olla o que se muestra como ayuda. */
  lema: string;
  /** Palabras que se arman, una tras otra, con las sílabas de `buenas`. */
  palabras?: { texto: string; silabas: string[]; /** Dibujo, cuando lo que se arma es una frase. */ arte?: string }[];
  /** Se arman frases, palabra por palabra. */
  frase?: boolean;
  /** Palabras que se leen una tras otra: la voz pide la siguiente. */
  pide?: string[];
  /** Lo que se pide es una sílaba: se dicta siempre, porque no hay dibujo que la muestre. */
  dicta?: boolean;
}
/** Una pregunta corta del repaso: la voz dice algo y se toca la sílaba que corresponde. */
export interface Ronda { meta: string; arte?: string; opciones: string[]; dice: Dicho; clave: string }
export interface Opcion { texto?: string; arte?: string; /** no cambia con la preferencia de mayúsculas */ fija?: boolean }

interface Base { claves: string[] }
export type Reto =
  | (Base & { modo: 'detective'; consigna: Dicho[]; repite: Dicho[]; muestra?: Opcion; frase?: string; opciones: Opcion[]; correcta: number; soloOido: boolean; pista?: string })
  | RetoArcade
  | (Base & { modo: 'repaso'; consigna: Dicho[]; repite: Dicho[]; rondas: Ronda[] })
  | (Base & { modo: 'fusion'; consigna: Dicho[]; repite: Dicho[]; /** Letra que espera a su vocal. */ base: string; fonema: string; rondas: { vocal: string; silaba: string; opciones: string[] }[] })
  | (Base & { modo: 'trazo'; consigna: Dicho[]; repite: Dicho[]; texto: string; caso: 'preferido' | 'contrario' })
  | (Base & { modo: 'constructor'; consigna: Dicho[]; repite: Dicho[]; palabra: string; silabas: string[]; fichas: string[] })
  | (Base & { modo: 'perdida'; consigna: Dicho[]; repite: Dicho[]; palabra: string; silabas: string[]; hueco: number; opciones: string[] })
  | (Base & { modo: 'parejas'; consigna: Dicho[]; repite: Dicho[]; pares: { a: Opcion; b: Opcion; voz: Dicho[] }[] })
  | (Base & { modo: 'teatro'; consigna: Dicho[]; repite: Dicho[]; oracion: Oracion; bloques: string[] });

export type Azar = () => number;
/** Generador reproducible, útil para pruebas. */
export function azarDe(semilla: number): Azar {
  let s = semilla >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function barajar<T>(xs: readonly T[], az: Azar): T[] {
  const r = [...xs];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(az() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}

const VOCALES = ['a', 'e', 'i', 'o', 'u'];
/** Figuras de relleno cuando todavía no hay suficientes letras aprendidas. */
export const FIGURAS = ['★', '●', '▲'];
const unicos = <T,>(xs: T[]) => [...new Set(xs)];
/** Sílabas que suenan igual en México: no pueden ser opciones de un mismo reto de oído. */
export const sonido = (s: string) =>
  s.normalize('NFD').replace(/[\u0300\u0301]/g, '').normalize('NFC')
    .replace(/h(?!$)/g, (h, i: number, t: string) => (t[i - 1] === 'c' ? h : '')).replace(/v/g, 'b')
    .replace(/qu(?=[ei])/g, 'k').replace(/c(?=[ei])/g, 's').replace(/c(?!h)/g, 'k').replace(/z/g, 's')
    .replace(/gu(?=[ei])/g, 'G').replace(/g(?=[ei])/g, 'j').replace(/g/g, 'G').replace(/ll/g, 'y');

const FONEMA_DE: Record<string, string> = {};
LECCIONES.forEach((l) => l.foco.forEach((f) => (FONEMA_DE[f.grafema] ??= f.fonema)));
export const fonemaDe = (g: string) => FONEMA_DE[g] ?? g;

/** Todo lo que el niño ya puede leer al llegar a la lección `i`. */
function conocido(i: number) {
  const ls = LECCIONES.slice(0, i + 1);
  return {
    letras: unicos(ls.flatMap((l) => l.foco.map((f) => f.grafema))),
    silabas: unicos(ls.flatMap((l) => (l.unidad === 1 ? [] : l.silabas))),
    palabras: unicos(ls.flatMap((l) => l.palabras)),
  };
}

const MISION: Record<JuegoId, { suena: string; dice: string; orden: string }> = {
  cubos: { suena: '¡A minar! Rompe los cubos que suenan así:', dice: '¡A minar! Rompe los cubos que dicen:', orden: '¡A minar! Rompe los cubos en orden y forma la palabra:' },
  olla: { suena: 'Echa a la olla mágica todo lo que empieza con:', dice: 'Echa a la olla mágica todo lo que empieza con:', orden: 'Echa a la olla mágica todo lo que empieza con:' },
  criaturas: { suena: 'Lanza tu orbe y atrapa a las criaturas que traen:', dice: 'Lanza tu orbe y atrapa a las criaturas que traen:', orden: 'Lanza tu orbe y atrapa en orden la palabra:' },
  corta: { suena: 'Corta con tu dedo las frutas que suenan así:', dice: 'Corta con tu dedo las frutas que dicen:', orden: 'Corta las frutas en orden y forma la palabra:' },
  serpiente: { suena: 'Guía a la serpiente para que se coma las que suenan así:', dice: 'Guía a la serpiente para que se coma las que dicen:', orden: 'Guía a la serpiente y come en orden la palabra:' },
  corredor: { suena: '¡Corre y salta! Alcanza las que suenan así:', dice: '¡Corre y salta! Alcanza las que dicen:', orden: '¡Corre y salta! Alcanza en orden la palabra:' },
  globo: { suena: '¡Que no caiga el globo! Toca las estrellas que suenan así:', dice: '¡Que no caiga el globo! Toca las estrellas que dicen:', orden: '¡Que no caiga el globo! Toca en orden la palabra:' },
  goles: { suena: '¡A meter goles! Jala el balón, mide tu fuerza y apunta a:', dice: '¡A meter goles! Jala el balón, mide tu fuerza y apunta a:', orden: '¡A meter goles! Jala el balón, mide tu fuerza y apunta a:' },
  canastas: { suena: '¡A encestar! Jala el balón, mide tu fuerza y apunta a:', dice: '¡A encestar! Jala el balón, mide tu fuerza y apunta a:', orden: '¡A encestar! Jala el balón, mide tu fuerza y apunta a:' },
  linterna: { suena: 'Todo está muy oscuro. Busca con tu linterna las que suenan así:', dice: 'Todo está muy oscuro. Busca con tu linterna las que dicen:', orden: 'Todo está muy oscuro. Encuentra en orden la palabra:' },
  lava: { suena: '¡El piso es lava! Salta a las piedras que suenan así:', dice: '¡El piso es lava! Salta a las piedras que dicen:', orden: '¡El piso es lava! Salta de piedra en piedra y forma la palabra:' },
  pastel: { suena: 'Hagamos un pastel. Suelta las capas que suenan así:', dice: 'Hagamos un pastel. Suelta las capas que dicen:', orden: 'Hagamos un pastel. Suelta las capas en orden y forma la palabra:' },
  pesca: { suena: '¡A pescar! Lanza tu anzuelo y saca los peces que suenan así:', dice: '¡A pescar! Lanza tu anzuelo y saca los peces que dicen:', orden: '¡A pescar! Saca los peces en orden y forma la palabra:' },
  torre: { suena: '¡Torre de cartas! Pon arriba, con cuidado, las que suenan así:', dice: '¡Torre de cartas! Pon arriba, con cuidado, las que dicen:', orden: '¡Torre de cartas! Ponlas en orden y forma la palabra:' },
  melodia: { suena: '¡Escucha la canción y tócala igual!', dice: '¡Escucha la canción y tócala igual!', orden: '¡Escucha la canción y tócala igual!' },
};
/** Todas las consignas, para grabarlas con la voz de la app. */
export const CONSIGNAS = [...new Set(Object.values(MISION).flatMap((x) => Object.values(x)))];
const EMPIEZA: Partial<Record<JuegoId, string>> = { olla: MISION.olla.dice, linterna: 'Todo está muy oscuro. Busca con tu linterna lo que empieza con:', pesca: '¡A pescar! Saca los peces que traen algo que empieza con:', torre: '¡Torre de cartas! Pon arriba lo que empieza con:', criaturas: 'Lanza tu orbe y atrapa a las criaturas que traen algo que empieza con:' };
const PIDE: Partial<Record<JuegoId, string>> = { pesca: '¡A pescar! Lee y saca la palabra:', criaturas: 'Lanza tu orbe. Lee y atrapa la palabra:', goles: '¡A meter goles! Lee y apunta a la palabra:', canastas: '¡A encestar! Lee y apunta a la palabra:', linterna: 'Todo está muy oscuro. Lee y encuentra la palabra:', torre: '¡Torre de cartas! Lee y pon arriba la palabra:' };
CONSIGNAS.push(...Object.values(EMPIEZA), ...Object.values(PIDE));

/** Juegos que sirven para cada tipo de práctica. */
const PARA = {
  letras: ['corta', 'criaturas', 'corredor', 'melodia', 'serpiente', 'goles', 'torre', 'globo', 'cubos', 'pesca', 'canastas', 'lava', 'linterna', 'pastel'],
  empieza: ['torre', 'olla', 'pesca', 'criaturas', 'linterna'],
  orden: ['lava', 'cubos', 'pastel', 'serpiente', 'torre', 'corta'],
  palabras: ['pesca', 'goles', 'torre', 'linterna', 'criaturas', 'canastas'],
  frase: ['pesca', 'torre', 'criaturas', 'linterna', 'lava', 'goles', 'canastas'],
} satisfies Record<string, JuegoId[]>;
/** Aciertos que pide cada minijuego. */
export const ACIERTOS = { letras: 10, olla: 5, empieza: 10, silabas: 10, palabras: 6, melodia: 6 };
/** Notas distintas, y por lo tanto botones, del juego de la melodía. */
export const NOTAS = 5;

/** Primer sonido de una palabra, con las claves del sintetizador. */
export function primerSonido(w: string): string {
  const s = sonido(w);
  return s.startsWith('ch') ? 'ch' : s[0] === 'G' ? 'g' : s[0] === 'r' ? 'rr' : s[0];
}
const DIBUJOS = Object.keys(ARTE).filter((x) => !SIN_NOMBRE.has(x));
/** Grafemas que solo suenan así delante de ciertas vocales. */
const DELANTE: Record<string, RegExp> = { c: /^c[aou]/, g: /^g[aourl]/, ce: /^c[ei]/, ge: /^g[ei]/ };
/**
 * Cosas de todos los días que empiezan con la letra de la lección. Van primero
 * las que además se escriben con ella: para la «v», vaca antes que barco.
 */
export function deLetra(focos: { grafema: string; fonema: string }[]): string[] {
  const { fonema } = focos[0]; const todos = [...DIBUJOS, ...TAMBIEN].filter((x) => primerSonido(x) === fonema);
  const llana = (x: string) => x.normalize('NFD').replace(/[\u0300\u0301]/g, '').normalize('NFC');
  const suyas = todos.filter((x) => focos.some((f) => (DELANTE[f.grafema === 'c' && fonema === 's' ? 'ce' : f.grafema === 'g' && fonema === 'j' ? 'ge' : f.grafema] ?? new RegExp(`^${f.grafema}`)).test(llana(x))));
  return suyas.length >= 8 ? suyas : unicos([...suyas, ...todos]);
}
/** Dibujos cuyo principio se escribe con esa sílaba: «ma» en mano y en manzana, pero no en miel. */
export function deSilaba(s: string): string[] {
  const llana = (x: string) => x.normalize('NFD').replace(/[\u0300\u0301]/g, '').normalize('NFC');
  return [...DIBUJOS, ...TAMBIEN].filter((x) => { const p = llana(dividirSilabas(x)[0]); return p === s || (p.length > s.length && p.startsWith(s) && !/^[aeiou]/.test(p.slice(s.length))); });
}

/** Lo que cambia cuando la lección ya se jugó. */
export interface Vuelta { /** Veces que ya se terminó esta lección. */ veces?: number; /** Últimos minijuegos jugados, del más viejo al más nuevo. */ recientes?: readonly string[] }
/** Mismos ejercicios en otro orden, sin dos iguales seguidos. */
export function otroOrden(modos: readonly Modo[], az: Azar): Modo[] {
  for (let k = 0; k < 40; k++) { const m = barajar(modos, az); if (m.every((x, i) => !i || x !== m[i - 1]) && m.some((x, i) => x !== modos[i])) return m; }
  return [...modos];
}

export function crearRetos(l: Leccion, dominio: Dominios, reloj: number, az: Azar = Math.random, { veces = 0, recientes = [] }: Vuelta = {}): Reto[] {
  const i = l.hasta ?? indiceDe(l.id);
  const sabe = conocido(i);
  const usados = new Set<string>();
  const debiles = pendientes(dominio, reloj, (k) => {
    const v = k.slice(2);
    return k[0] === 'p' ? sabe.palabras.includes(v) : k[0] === 's' ? sabe.silabas.includes(v) : sabe.letras.includes(v);
  });
  let repasos = 0;
  // Una lección que presenta una letra solo pide esa letra; lo anterior se repasa en las lecciones de repaso
  const maxRepasos = l.repaso ? l.modos.length : i === 0 || l.foco.length ? 0 : Math.min(4, Math.ceil(l.modos.length * 0.5));
  /** En los entrenamientos, lo que a este niño le cuesta va primero. */
  const flojas = (tipo: 's' | 'p', xs: string[]) => (l.repaso ? unicos([...debiles.filter((k) => k[0] === tipo).map((k) => k.slice(2)).slice(0, 6), ...xs]) : xs);

  /** Elige un objetivo: a veces uno que necesita refuerzo, si no, uno de la lección. */
  function objetivo(tipo: 'f' | 's' | 'p', propios: string[], vale: (v: string) => boolean = () => true, turno = 0): string {
    if (repasos < maxRepasos && turno > 0) {
      const d = debiles.find((k) => k[0] === tipo && !usados.has(k) && vale(k.slice(2)));
      if (d && (l.repaso || az() < 0.6 || !propios.some((x) => !usados.has(`${tipo}:${x}`)))) {
        repasos++;
        usados.add(d);
        return d.slice(2);
      }
    }
    const libres = barajar(propios.filter(vale), az);
    const e = libres.find((x) => !usados.has(`${tipo}:${x}`)) ?? libres[0];
    usados.add(`${tipo}:${e}`);
    return e;
  }
  const palabrasPara = (minimo: number) => {
    const focos = l.foco.map((f) => f.grafema);
    const deLaLetra = focos.length ? barajar(sabe.palabras.filter((w) => !l.palabras.includes(w) && focos.some((f) => w.includes(f))), az) : [];
    const propias = [...flojas('p', barajar(l.palabras, az)), ...deLaLetra];
    if (propias.length >= minimo) return propias;
    const previas = [...debiles.filter((k) => k[0] === 'p').map((k) => k.slice(2)), ...barajar(sabe.palabras, az)];
    return unicos([...propias, ...previas]);
  };
  const distintas = (base: string[], n: number, evita: string[], choca: (a: string, b: string) => boolean) => {
    const r: string[] = [];
    for (const x of base) {
      if (r.length >= n) break;
      if (![...evita, ...r].some((y) => choca(x, y))) r.push(x);
    }
    return r;
  };
  const vecinas = (s: string) => [...barajar(l.silabas, az), ...barajar(sabe.silabas, az)].filter((x) => x !== s);
  const chocaSonido = (a: string, b: string) => sonido(a) === sonido(b);
  /** Dibujos con otro sonido inicial y que no se presten a confusión. */
  const sinSonido = (fon: string) => barajar(DIBUJOS.filter((x) => primerSonido(x) !== fon), az).slice(0, 8);
  let vez = 0;
  let nOracion = veces;
  let nTeatro = veces;

  // ── Minijuegos: al azar entre los que llevan más tiempo sin salir ──
  const jugados = new Set<JuegoId>();
  function juegoPara(tipo: keyof typeof PARA, canta = false): JuegoId {
    const fijo = import.meta.env.DEV ? (globalThis as { __juegoFijo?: JuegoId }).__juegoFijo : undefined;
    const xs = (PARA[tipo] as JuegoId[]).filter((x) => canta || x !== 'melodia');
    if (fijo && xs.includes(fijo)) return fijo;
    const libres = xs.filter((x) => !jugados.has(x)); const de = libres.length ? libres : xs;
    // Se sortea entre la mitad menos reciente: nunca se adivina cuál toca, y ninguno se repite pronto
    const orden = barajar(de, az).sort((a, b) => recientes.lastIndexOf(a) - recientes.lastIndexOf(b));
    const j = orden[Math.floor(az() * Math.ceil(orden.length / 2))];
    jugados.add(j);
    return j;
  }
  /** Diez aciertos que recorren todas las sílabas de la lección: la voz va pidiendo una distinta cada vez. */
  function dictado(turno: number): RetoArcade {
    const metas = [objetivo('s', l.silabas, undefined, turno)];
    for (const x of flojas('s', barajar(l.silabas, az))) if (metas.length < 5 && !metas.some((y) => chocaSonido(x, y))) { metas.push(x); usados.add(`s:${x}`); }
    const juego = juegoPara('letras', metas.length >= NOTAS);
    const otra = [...barajar(metas, az)]; if (otra[0] === metas.at(-1)) otra.reverse();
    const vueltas = [metas, otra, metas, otra]; const pide = vueltas.flat().slice(0, ACIERTOS.letras);
    for (let k = 1; k < pide.length; k++) if (pide[k] === pide[k - 1]) { const j = pide.findIndex((x, q) => q > k && x !== pide[k]); if (j > 0) [pide[k], pide[j]] = [pide[j], pide[k]]; }
    const malas = distintas([...vecinas(''), ...VOCALES], 3, metas, chocaSonido).map((t) => ({ t }));
    if (juego === 'melodia') return melodia(metas, metas.map((x) => `s:${x}`));
    return { modo: 'arcade', juego, claves: metas.map((x) => `s:${x}`), buenas: pide.map((t) => ({ t })), malas, cuantos: pide.length, orden: true, dicta: true, lema: pide[0], pide, consigna: [{ voz: MISION[juego].dice }, { voz: pide[0] }], repite: [{ voz: pide[0] }] };
  }
  function melodia(xs: string[], claves: string[]): RetoArcade {
    return { modo: 'arcade', juego: 'melodia', claves, buenas: xs.slice(0, NOTAS).map((t) => ({ t })), malas: [], cuantos: ACIERTOS.melodia, orden: false, lema: xs[0], consigna: [{ voz: MISION.melodia.dice }], repite: [{ voz: 'Escucha y repite' }] };
  }
  /** Repaso a fondo: cada sílaba se pregunta sola y la que se falla vuelve a salir. */
  function oye(): Reto {
    const v1 = l.unidad === 1; const xs = (v1 ? barajar(l.silabas, az) : flojas('s', barajar(l.silabas, az))).filter((x, k, t) => t.findIndex((y) => chocaSonido(x, y)) === k);
    const metas = xs.length > 5 ? xs.slice(0, 8) : [...xs, ...barajar(xs, az)];
    for (let k = 1; k < metas.length; k++) if (metas[k] === metas[k - 1]) [metas[k], metas[(k + 2) % metas.length]] = [metas[(k + 2) % metas.length], metas[k]];
    const rondas = metas.map((meta): Ronda => ({ meta, clave: `${v1 ? 'f' : 's'}:${meta}`, dice: v1 ? { fon: meta } : { voz: meta }, opciones: barajar([meta, ...distintas(v1 ? barajar(VOCALES.filter((x) => sabe.letras.includes(x)), az) : [...barajar(l.silabas.filter((x) => x !== meta), az).slice(0, 2), ...vecinas(meta)], 3, [meta], chocaSonido)], az) }));
    return { modo: 'repaso', claves: [], rondas, consigna: [{ voz: v1 ? 'Escucha y toca la letra que suena:' : 'Escucha y toca la sílaba que dice:' }, rondas[0].dice], repite: [rondas[0].dice] };
  }
  /** Palabras de todos los días: ¿con qué sílaba empiezan? No hay que leerlas, hay que oírlas bien. */
  function comienza(turno: number): Reto {
    const v1 = l.unidad === 1; const cola = l.silabas.map((s) => [s, barajar(v1 ? l.iniciales![s] ?? [] : deSilaba(s), az)] as const).filter(([, w]) => w.length);
    const pares: [string, string][] = [];
    for (let k = 0; pares.length < 10 && cola.some(([, w]) => w.length > k); k++) for (const [s, w] of barajar(cola, az)) if (w[k] && pares.length < 10) pares.push([s, w[k]]);
    if (pares.length < 5 || cola.length < 2) return hacer.perdida(turno);
    const rondas = pares.map(([meta, arte]): Ronda => ({ meta, arte, clave: `${v1 ? 'f' : 's'}:${meta}`, dice: { voz: arte }, opciones: barajar([meta, ...distintas([...barajar(l.silabas, az), ...vecinas(meta), ...VOCALES], 2, [meta], chocaSonido)], az) }));
    return { modo: 'repaso', claves: [], rondas, consigna: [{ voz: v1 ? '¿Con qué letra empieza?' : '¿Con qué sílaba empieza?' }, rondas[0].dice], repite: [rondas[0].dice] };
  }
  function letras(meta: string, otras: string[], clave: string, dice: Dicho, suena: boolean): RetoArcade {
    const juego = juegoPara('letras');
    return { modo: 'arcade', juego, claves: [clave], buenas: [{ t: meta }], malas: otras.map((t) => ({ t })), cuantos: ACIERTOS.letras, orden: false, lema: meta, consigna: [{ voz: MISION[juego][suena ? 'suena' : 'dice'] }, dice], repite: [dice] };
  }
  function empieza(grafema: string, fon: string, buenas: string[], malas: string[]): RetoArcade {
    const juego = juegoPara('empieza');
    // Cada dibujo sale una sola vez
    const cuantos = Math.min(juego === 'olla' ? ACIERTOS.olla : ACIERTOS.empieza, buenas.length);
    return { modo: 'arcade', juego, claves: [`f:${grafema}`], buenas: barajar(buenas, az).slice(0, 10).map((arte) => ({ arte })), malas: malas.map((arte) => ({ arte })), cuantos, orden: false, lema: grafema, consigna: [{ voz: EMPIEZA[juego]! }, { fon }], repite: [{ fon }] };
  }
  /** Varias palabras seguidas, hasta juntar unas diez sílabas. */
  function enOrden(w: string): RetoArcade {
    const juego = juegoPara('orden');
    const palabras: { texto: string; silabas: string[] }[] = [];
    for (const texto of unicos([w, ...palabrasPara(6)])) {
      const silabas = dividirSilabas(texto);
      const van = palabras.reduce((n, x) => n + x.silabas.length, 0);
      if (van >= ACIERTOS.silabas - 1) break;
      if (silabas.length >= 2 && van + silabas.length <= ACIERTOS.silabas + 1) palabras.push({ texto, silabas });
    }
    // Con pocas palabras conocidas se practican otra vez
    for (let k = 0; palabras.reduce((n, x) => n + x.silabas.length, 0) < ACIERTOS.silabas - 2; k++) palabras.push(palabras[k]);
    const buenas = palabras.flatMap((x) => x.silabas.map((t) => ({ t })));
    const suyas = buenas.map((x) => x.t);
    const extra = distintas(vecinas(''), i < indiceDe('2-4') ? 2 : 3, suyas, (a, b) => a === b || chocaSonido(a, b));
    return { modo: 'arcade', juego, claves: unicos(palabras.map((x) => `p:${x.texto}`)), buenas, malas: extra.map((t) => ({ t })), cuantos: buenas.length, orden: true, lema: buenas[0].t, palabras, consigna: [{ voz: MISION[juego].orden }, { voz: w }], repite: [{ voz: w }] };
  }
  function leerPalabras(suyas: string[], otras: string[]): RetoArcade {
    const juego = juegoPara('palabras');
    const ws = [...suyas];
    for (let k = 0; ws.length < ACIERTOS.palabras; k++) ws.push(suyas[k % suyas.length]);
    return { modo: 'arcade', juego, claves: suyas.map((w) => `p:${w}`), buenas: ws.map((t) => ({ t })), malas: otras.map((t) => ({ t })), cuantos: ws.length, orden: true, lema: ws[0], pide: ws, consigna: [{ voz: PIDE[juego]! }, { voz: ws[0] }], repite: [{ voz: ws[0] }] };
  }
  /** Frases completas: se juntan las palabras, una por una y en orden. */
  function enFrase(): RetoArcade {
    const juego = juegoPara('frase'); const n = l.oraciones!.length; const desde = nFrase; nFrase += 2;
    const palabras = [0, 1].map((k) => l.oraciones![(desde + k) % n]).map((o) => ({ texto: o.texto, silabas: o.texto.toLowerCase().split(' '), arte: o.pregunta.respuesta }));
    const buenas = palabras.flatMap((x) => x.silabas.map((t) => ({ t }))); const suyas = buenas.map((x) => x.t);
    const extra = distintas([...barajar(l.oraciones!.flatMap((o) => o.texto.toLowerCase().split(' ')), az), ...barajar(l.palabras, az)], 3, suyas, chocaSonido);
    return { modo: 'arcade', juego, frase: true, claves: [], buenas, malas: extra.map((t) => ({ t })), cuantos: buenas.length, orden: true, lema: buenas[0].t, palabras, consigna: [{ voz: '¡Junta las palabras en orden y forma la frase!' }, { voz: palabras[0].texto }], repite: [{ voz: palabras[0].texto }] };
  }
  /** La consonante busca a su vocal: así se pasa de sonidos sueltos a sílabas. */
  function junta(turno: number): Reto {
    const { grafema: base, fonema } = l.foco[0]; const suyas = l.silabas.filter((x) => x.startsWith(base) && x.length === base.length + 1); if (suyas.length < 3) return oye();
    const van = barajar(suyas, az); const mas = barajar(suyas, az); if (mas[0] === van.at(-1)) mas.reverse(); const metas = [...van, ...mas].slice(0, 6); const vocales = suyas.map((x) => x.at(-1)!); void turno;
    return { modo: 'fusion', claves: [`f:${base}`], base, fonema, rondas: metas.map((silaba) => ({ silaba, vocal: silaba.at(-1)!, opciones: barajar([silaba.at(-1)!, ...barajar(vocales.filter((v) => v !== silaba.at(-1)), az).slice(0, 2)], az) })), consigna: [{ voz: 'Junta los sonidos y forma:' }, { voz: metas[0] }], repite: [{ voz: metas[0] }] };
  }
  let nFrase = veces % 2 ? 2 : 0;
  let nConstruye = veces;

  const hacer: Record<Modo, (turno: number) => Reto> = {
    detective(turno) {
      vez++;
      if (l.unidad === 1) {
        const ini = l.iniciales!;
        const nueva = l.foco[0]?.grafema;
        const v = nueva ?? objetivo('f', l.silabas.filter((s) => ini[s] || s === nueva), (x) => !!ini[x], turno);
        if (vez % 2 === 1 || !ini[v]) {
          const otras = l.silabas.filter((x) => x !== v);
          return letras(v, otras.length ? otras : FIGURAS, `f:${v}`, { fon: v }, true);
        }
        const mal = barajar(Object.entries(ini).filter(([k]) => k !== v).flatMap(([, xs]) => xs).filter((x) => !SIN_NOMBRE.has(x)), az).slice(0, 7);
        const claros = (xs: string[]) => { const f = xs.filter((x) => !SIN_NOMBRE.has(x)); return f.length >= ACIERTOS.olla ? f : xs; };
        return empieza(v, v, claros(ini[v]), mal);
      }
      if (l.oraciones?.length) {
        const o = l.oraciones[nOracion++ % l.oraciones.length];
        const ops = barajar([o.pregunta.respuesta, ...o.pregunta.otras], az);
        return {
          modo: 'detective', claves: [], soloOido: false, frase: o.texto + '.', consigna: [{ voz: 'Lee la oración' }, { pausa: 200 }, { voz: o.pregunta.texto }], repite: [{ voz: o.texto }, { pausa: 250 }, { voz: o.pregunta.texto }],
          opciones: ops.map((x) => ({ arte: x })), correcta: ops.indexOf(o.pregunta.respuesta), pista: o.pregunta.respuesta,
        };
      }
      const foco = l.foco[0];
      if (vez === 1 && foco && foco.fonema && foco.grafema.length <= 2 && sabe.letras.length >= 4 && l.unidad <= 3) {
        const v = foco.grafema;
        const suyas = foco.fonema === 'r' ? [] : deLetra(l.foco.filter((f) => f.fonema === foco.fonema));
        if (suyas.length >= 6) return empieza(v, foco.fonema, suyas, sinSonido(foco.fonema));
        const otras = distintas(barajar(sabe.letras.filter((x) => !VOCALES.includes(x) && x !== 'h'), az), 4, [v], (a, b) => fonemaDe(a) === fonemaDe(b) || (a[0] === 'r' && b[0] === 'r'));
        return letras(v, [...otras, ...VOCALES].slice(0, 4), `f:${v}`, { fon: foco.fonema }, true);
      }
      // Si la lección ya repasa sus sílabas aparte, aquí se leen palabras
      const yaRepasa = l.modos.includes('silabas') || l.modos.includes('lluvia');
      if (!l.palabras.length || (vez % 2 === 1 && !yaRepasa)) return dictado(turno);
      const lee = barajar([...l.palabras, ...l.extra], az);
      const w = objetivo('p', l.palabras, undefined, turno);
      const ws = distintas(unicos([w, ...palabrasPara(6), ...barajar(l.foco.length ? [] : sabe.palabras, az)]), ACIERTOS.palabras, [], (a, b) => chocaSonido(a, b) || seConfunden(a, b));
      return leerPalabras(ws, distintas([...lee, ...barajar(sabe.palabras, az)], 5, ws, (a, b) => chocaSonido(a, b) || seConfunden(a, b)));
    },
    lluvia(turno) {
      if (l.unidad === 1) {
        if (!l.foco.length && l.silabas.length >= NOTAS && !jugados.has('melodia') && az() < (recientes.slice(-6).includes('melodia') ? 0.2 : 0.5)) { jugados.add('melodia'); return melodia(l.silabas, l.silabas.map((x) => `f:${x}`)); }
        const v = l.foco[0]?.grafema ?? objetivo('f', l.silabas, undefined, turno);
        const otras = l.silabas.filter((x) => x !== v);
        return letras(v, otras.length ? otras : FIGURAS, `f:${v}`, { fon: v }, true);
      }
      return dictado(turno);
    },
    silabas: () => oye(),
    fusion: (turno) => junta(turno),
    frase: () => enFrase(),
    inicial: (turno) => comienza(turno),
    trazo(turno) {
      const foco = l.foco[0];
      if (foco || l.unidad === 1) {
        const v = foco?.grafema ?? objetivo('f', l.silabas, undefined, turno);
        const contrario = usados.has(`t:${v}`);
        usados.add(`t:${v}`);
        const dice: Dicho[] = v === 'h' ? [{ voz: 'La hache es calladita. No suena.' }] : [{ fon: fonemaDe(v) }];
        return { modo: 'trazo', claves: [`f:${v}`], texto: v, caso: contrario ? 'contrario' : 'preferido', consigna: [{ voz: 'Sigue el camino de estrellas y dibuja:' }, ...dice], repite: dice };
      }
      const s = barajar(l.silabas.filter((x) => x.length === 2), az)[0] ?? l.silabas[0];
      return { modo: 'trazo', claves: [`s:${s}`], texto: s, caso: 'preferido', consigna: [{ voz: 'Dibuja con tu pincel mágico:' }, { voz: s }], repite: [{ voz: s }] };
    },
    constructor(turno) {
      const w = objetivo('p', palabrasPara(2), (x) => dividirSilabas(x).length >= 2, turno);
      const silabas = dividirSilabas(w);
      const extra = distintas(vecinas(''), silabas.length >= 4 ? 1 : l.unidad <= 2 && i < indiceDe('2-4') ? 1 : 2, silabas, (a, b) => a === b || chocaSonido(a, b));
      if (nConstruye++ % 2 === 0) return enOrden(w);
      return { modo: 'constructor', claves: [`p:${w}`], palabra: w, silabas, fichas: barajar([...silabas, ...extra], az), consigna: [{ voz: 'Construye la palabra:' }, { voz: w }], repite: [{ voz: w }] };
    },
    perdida(turno) {
      const w = objetivo('p', palabrasPara(2), (x) => dividirSilabas(x).length >= 2, turno);
      const silabas = dividirSilabas(w);
      const idx = silabas.map((_, k) => k);
      const interesa = idx.filter((k) => l.silabas.includes(silabas[k]));
      const hueco = barajar(interesa.length && l.palabras.includes(w) ? interesa : idx, az)[0];
      const opciones = barajar([silabas[hueco], ...distintas(vecinas(silabas[hueco]), 2, [silabas[hueco]], chocaSonido)], az);
      return { modo: 'perdida', claves: [`p:${w}`, `s:${silabas[hueco]}`], palabra: w, silabas, hueco, opciones, consigna: [{ voz: w }, { pausa: 200 }, { voz: 'Se perdió una sílaba. ¿Cuál es?' }], repite: [{ voz: w }] };
    },
    parejas() {
      if (l.unidad === 1) {
        const vs = barajar(l.silabas, az).slice(0, 3);
        const casos = l.titulo.startsWith('Grandes');
        return {
          modo: 'parejas', claves: vs.map((v) => `f:${v}`),
          pares: vs.map((v) => ({ a: { texto: casos ? v.toUpperCase() : v, fija: casos }, b: casos ? { texto: v, fija: true } : { arte: barajar(l.iniciales![v], az)[0] }, voz: [{ fon: v }] })),
          consigna: [{ voz: casos ? '¡Parejas relámpago! Junta cada letra grande con su letra chiquita' : '¡Parejas relámpago! Junta cada letra con el dibujo que empieza igual' }], repite: [{ voz: 'Toca una carta y luego su pareja' }],
        };
      }
      const n = l.unidad === 2 ? 3 : 4;
      const ws = distintas(unicos([...palabrasPara(n), ...barajar(sabe.palabras, az)]), n, [], seConfunden);
      return {
        modo: 'parejas', claves: ws.map((w) => `p:${w}`), pares: ws.map((w) => ({ a: { texto: w }, b: { arte: w }, voz: [{ voz: w }] })),
        consigna: [{ voz: '¡Parejas relámpago! Junta cada palabra con su dibujo' }], repite: [{ voz: 'Lee una palabra y toca su dibujo' }],
      };
    },
    teatro() {
      const o = l.oraciones![nTeatro++ % l.oraciones!.length];
      const bloques = barajar(o.texto.split(' '), az);
      if (bloques.join(' ') === o.texto) bloques.push(bloques.shift()!);
      return { modo: 'teatro', claves: [], oracion: o, bloques, consigna: [{ voz: '¡Arriba el telón! Ordena la oración:' }, { voz: o.texto }], repite: [{ voz: o.texto }] };
    },
  };

  return (veces ? otroOrden(l.modos, az) : l.modos).map((m, t) => hacer[m](t));
}
