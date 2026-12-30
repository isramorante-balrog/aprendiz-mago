import type { Leccion, Modo, Oracion } from '../data/tipos';
import { LECCIONES, indiceDe } from '../data/curriculo';
import { dividirSilabas } from './silabas';
import { seConfunden } from '../art/indice';
import { pendientes, type Dominios } from './repaso';

export type Dicho = { voz: string } | { fon: string } | { pausa: number };
export interface Opcion { texto?: string; arte?: string; /** no cambia con la preferencia de mayúsculas */ fija?: boolean }

interface Base { claves: string[] }
export type Reto =
  | (Base & { modo: 'detective'; consigna: Dicho[]; repite: Dicho[]; muestra?: Opcion; frase?: string; opciones: Opcion[]; correcta: number; soloOido: boolean; pista?: string })
  | (Base & { modo: 'lluvia'; consigna: Dicho[]; repite: Dicho[]; objetivo: string; otras: string[]; cuantos: number })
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

export function crearRetos(l: Leccion, dominio: Dominios, reloj: number, az: Azar = Math.random): Reto[] {
  const i = indiceDe(l.id);
  const sabe = conocido(i);
  const usados = new Set<string>();
  const debiles = pendientes(dominio, reloj, (k) => {
    const v = k.slice(2);
    return k[0] === 'p' ? sabe.palabras.includes(v) : k[0] === 's' ? sabe.silabas.includes(v) : sabe.letras.includes(v);
  });
  let repasos = 0;
  const maxRepasos = i === 0 ? 0 : Math.min(3, Math.ceil(l.modos.length * 0.35));

  /** Elige un objetivo: a veces uno que necesita refuerzo, si no, uno de la lección. */
  function objetivo(tipo: 'f' | 's' | 'p', propios: string[], vale: (v: string) => boolean = () => true, turno = 0): string {
    if (repasos < maxRepasos && turno > 0) {
      const d = debiles.find((k) => k[0] === tipo && !usados.has(k) && vale(k.slice(2)));
      if (d && (az() < 0.6 || !propios.some((x) => !usados.has(`${tipo}:${x}`)))) {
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
    const propias = barajar(l.palabras, az);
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
  const nOpc = l.unidad <= 1 ? 3 : 4;
  const vecinas = (s: string) => [...barajar(l.silabas, az), ...barajar(sabe.silabas, az)].filter((x) => x !== s);
  const chocaSonido = (a: string, b: string) => sonido(a) === sonido(b);
  let vez = 0;
  let nOracion = 0;
  let nTeatro = 0;

  const hacer: Record<Modo, (turno: number) => Reto> = {
    detective(turno) {
      vez++;
      if (l.unidad === 1) {
        const ini = l.iniciales!;
        const nueva = l.foco[0]?.grafema;
        const v = nueva && az() < 0.75 ? nueva : objetivo('f', l.silabas.filter((s) => ini[s] || s === nueva), (x) => !!ini[x], turno);
        if (vez % 2 === 1 || !ini[v]) {
          const otras = barajar(l.silabas.filter((x) => x !== v), az).slice(0, nOpc - 1);
          const ops = barajar([v, ...otras, ...FIGURAS].slice(0, nOpc), az);
          return {
            modo: 'detective', claves: [`f:${v}`], soloOido: true, consigna: [{ voz: '¡Escucha! Atrapa la burbuja que suena así:' }, { fon: v }], repite: [{ fon: v }],
            opciones: ops.map((t) => ({ texto: t })), correcta: ops.indexOf(v), pista: ini[v]?.[0],
          };
        }
        const bien = barajar(ini[v], az)[0];
        const mal = barajar(Object.entries(ini).filter(([k]) => k !== v).map(([, xs]) => barajar(xs, az)[0]), az).slice(0, 2);
        const ops = barajar([bien, ...mal], az);
        return {
          modo: 'detective', claves: [`f:${v}`], soloOido: false, muestra: { texto: v }, consigna: [{ voz: '¿Cuál empieza con' }, { fon: v }, { voz: '?' }], repite: [{ fon: v }],
          opciones: ops.map((x) => ({ arte: x })), correcta: ops.indexOf(bien), pista: bien,
        };
      }
      if (l.oraciones?.length) {
        const o = l.oraciones[nOracion++ % l.oraciones.length];
        const ops = barajar([o.pregunta.respuesta, ...o.pregunta.otras], az);
        return {
          modo: 'detective', claves: [], soloOido: false, frase: o.texto + '.', consigna: [{ voz: 'Lee la oración. ' + o.pregunta.texto }], repite: [{ voz: o.texto }, { pausa: 250 }, { voz: o.pregunta.texto }],
          opciones: ops.map((x) => ({ arte: x })), correcta: ops.indexOf(o.pregunta.respuesta), pista: o.pregunta.respuesta,
        };
      }
      const foco = l.foco[0];
      if (vez === 1 && foco && foco.fonema && foco.grafema.length <= 2 && sabe.letras.length >= 4 && l.unidad <= 3) {
        const v = foco.grafema;
        const otras = distintas(barajar(sabe.letras.filter((x) => !VOCALES.includes(x) && x !== 'h'), az), nOpc - 1, [v], (a, b) => fonemaDe(a) === fonemaDe(b) || (a[0] === 'r' && b[0] === 'r'));
        const ops = barajar([v, ...otras, ...VOCALES].slice(0, nOpc), az);
        return {
          modo: 'detective', claves: [`f:${v}`], soloOido: true, consigna: [{ voz: 'Atrapa el sonido' }, { fon: foco.fonema }, { voz: `como en ${foco.ancla}` }], repite: [{ fon: foco.fonema }, { voz: foco.ancla }],
          opciones: ops.map((t) => ({ texto: t })), correcta: ops.indexOf(v), pista: foco.ancla,
        };
      }
      if (vez % 2 === 1 || !l.palabras.length) {
        const s = objetivo('s', l.silabas, undefined, turno);
        const ops = barajar([s, ...distintas(vecinas(s), nOpc - 1, [s], chocaSonido)], az);
        return {
          modo: 'detective', claves: [`s:${s}`], soloOido: true, consigna: [{ voz: '¡Atrapa la burbuja que dice' }, { voz: s }], repite: [{ voz: s }],
          opciones: ops.map((t) => ({ texto: t })), correcta: ops.indexOf(s),
        };
      }
      const lee = barajar([...l.palabras, ...l.extra], az);
      const w = objetivo('p', l.palabras, undefined, turno);
      const ops = barajar([w, ...distintas([...lee, ...barajar(sabe.palabras, az)], 2, [w], (a, b) => a === b || seConfunden(a, b))], az);
      return {
        modo: 'detective', claves: [`p:${w}`], soloOido: false, muestra: { arte: w }, consigna: [{ voz: '¿Dónde dice' }, { voz: w }, { voz: '?' }], repite: [{ voz: w }],
        opciones: ops.map((t) => ({ texto: t })), correcta: ops.indexOf(w),
      };
    },
    lluvia(turno) {
      if (l.unidad === 1) {
        const v = objetivo('f', l.foco[0] && az() < 0.7 ? [l.foco[0].grafema] : l.silabas, undefined, turno);
        const otras = l.silabas.filter((x) => x !== v);
        return { modo: 'lluvia', claves: [`f:${v}`], objetivo: v, otras: otras.length ? otras : FIGURAS, cuantos: 5, consigna: [{ voz: '¡Lluvia de letras! Toca todas las que suenan' }, { fon: v }], repite: [{ fon: v }] };
      }
      const s = objetivo('s', l.silabas, undefined, turno);
      const otras = distintas(vecinas(s), 4, [s], chocaSonido);
      return { modo: 'lluvia', claves: [`s:${s}`], objetivo: s, otras, cuantos: 5, consigna: [{ voz: '¡Lluvia mágica! Toca todas las que dicen' }, { voz: s }], repite: [{ voz: s }] };
    },
    trazo(turno) {
      const foco = l.foco[0];
      if (foco || l.unidad === 1) {
        const v = foco?.grafema ?? objetivo('f', l.silabas, undefined, turno);
        const contrario = usados.has(`t:${v}`);
        usados.add(`t:${v}`);
        const dice: Dicho[] = v === 'h' ? [{ voz: 'La hache es calladita' }] : [{ fon: fonemaDe(v) }];
        return { modo: 'trazo', claves: [`f:${v}`], texto: v, caso: contrario ? 'contrario' : 'preferido', consigna: [{ voz: 'Sigue el camino de estrellas y dibuja' }, ...dice], repite: dice };
      }
      const s = barajar(l.silabas.filter((x) => x.length === 2), az)[0] ?? l.silabas[0];
      return { modo: 'trazo', claves: [`s:${s}`], texto: s, caso: 'preferido', consigna: [{ voz: 'Dibuja con tu pincel mágico' }, { voz: s }], repite: [{ voz: s }] };
    },
    constructor(turno) {
      const w = objetivo('p', palabrasPara(2), (x) => dividirSilabas(x).length >= 2, turno);
      const silabas = dividirSilabas(w);
      const extra = distintas(vecinas(''), silabas.length >= 4 ? 1 : l.unidad <= 2 && l.id < '2-4' ? 1 : 2, silabas, (a, b) => a === b || chocaSonido(a, b));
      return { modo: 'constructor', claves: [`p:${w}`], palabra: w, silabas, fichas: barajar([...silabas, ...extra], az), consigna: [{ voz: 'Construye la palabra' }, { voz: w }], repite: [{ voz: w }] };
    },
    perdida(turno) {
      const w = objetivo('p', palabrasPara(2), (x) => dividirSilabas(x).length >= 2, turno);
      const silabas = dividirSilabas(w);
      const idx = silabas.map((_, k) => k);
      const interesa = idx.filter((k) => l.silabas.includes(silabas[k]));
      const hueco = barajar(interesa.length && l.palabras.includes(w) ? interesa : idx, az)[0];
      const opciones = barajar([silabas[hueco], ...distintas(vecinas(silabas[hueco]), 2, [silabas[hueco]], chocaSonido)], az);
      return { modo: 'perdida', claves: [`p:${w}`, `s:${silabas[hueco]}`], palabra: w, silabas, hueco, opciones, consigna: [{ voz: 'Se perdió una sílaba de' }, { voz: w }, { voz: '¿Cuál es?' }], repite: [{ voz: w }] };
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
      return { modo: 'teatro', claves: [], oracion: o, bloques, consigna: [{ voz: '¡Arriba el telón! Ordena la oración' }, { voz: o.texto }], repite: [{ voz: o.texto }] };
    },
  };

  return l.modos.map((m, t) => hacer[m](t));
}
