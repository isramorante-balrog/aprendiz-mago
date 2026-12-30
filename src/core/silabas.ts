/**
 * Análisis silábico del español.
 *
 * Divide palabras en sílabas y describe cada una con los «rasgos» que hay que
 * conocer para leerla (grafemas, grupos trabados, codas y diptongos). Con esos
 * rasgos el validador del currículo comprueba que cada texto sea decodificable.
 */
const FUERTES = 'aeoáéó';
const DEBILES = 'iuü';
const VOCALES = 'aeiouáéíóúü';
const TRABADAS = ['bl', 'br', 'cl', 'cr', 'dr', 'fl', 'fr', 'gl', 'gr', 'pl', 'pr', 'tr'];
const SIN_TILDE: Record<string, string> = { á: 'a', é: 'e', í: 'i', ó: 'o', ú: 'u' };

export const sinTilde = (s: string) => s.replace(/[áéíóú]/g, (c) => SIN_TILDE[c]);
const esVocal = (c: string | undefined) => !!c && VOCALES.includes(c);

/** Divide en unidades gráficas: los dígrafos cuentan como una sola. */
function unidades(palabra: string): string[] {
  const r: string[] = [];
  for (let i = 0; i < palabra.length; i++) {
    const c = palabra[i];
    const n = palabra[i + 1];
    const n2 = palabra[i + 2];
    if ((c === 'c' && n === 'h') || (c === 'l' && n === 'l') || (c === 'r' && n === 'r')) {
      r.push(c + n);
      i++;
    } else if (c === 'q' && n === 'u') {
      r.push('qu');
      i++;
    } else if (c === 'g' && n === 'u' && n2 && 'eiéí'.includes(n2)) {
      r.push('gu');
      i++;
    } else r.push(c);
  }
  return r;
}

/** La «y» funciona como vocal al final de palabra o cuando va sola. */
const vocalica = (us: string[], i: number) =>
  esVocal(us[i]) || (us[i] === 'y' && !esVocal(us[i + 1]) && us[i + 1]?.length !== 2);

function hiato(a: string, b: string): boolean {
  if ('íú'.includes(a) || 'íú'.includes(b)) return true;
  const fa = FUERTES.includes(a);
  const fb = FUERTES.includes(b);
  if (fa && fb) return true;
  return a === b;
}

export function dividirSilabas(palabra: string): string[] {
  const us = unidades(palabra.toLowerCase());
  const silabas: string[] = [];
  let i = 0;
  let actual = '';
  while (i < us.length) {
    // Ataque
    while (i < us.length && !vocalica(us, i)) actual += us[i++];
    // Núcleo
    let previa = '';
    while (i < us.length && vocalica(us, i)) {
      if (previa && hiato(previa, us[i])) break;
      previa = us[i];
      actual += us[i++];
    }
    if (i < us.length && vocalica(us, i)) {
      silabas.push(actual);
      actual = '';
      continue;
    }
    // Consonantes hasta la siguiente vocal
    let j = i;
    while (j < us.length && !vocalica(us, j)) j++;
    const grupo = us.slice(i, j);
    if (j >= us.length) {
      actual += grupo.join('');
      i = j;
    } else {
      const fin2 = grupo.slice(-2).join('');
      const ataque = grupo.length >= 2 && TRABADAS.includes(fin2) ? 2 : Math.min(1, grupo.length);
      actual += grupo.slice(0, grupo.length - ataque).join('');
      i = j - ataque;
    }
    silabas.push(actual);
    actual = '';
  }
  if (actual) silabas.push(actual);
  return silabas.filter(Boolean);
}

/** Rasgos necesarios para leer una sílaba. `inicial` indica inicio de palabra. */
export function rasgosDeSilaba(silaba: string, inicial: boolean, trasConsonante = false): string[] {
  const us = unidades(silaba);
  const r: string[] = [];
  let i = 0;
  const ataque: string[] = [];
  while (i < us.length && !vocalica(us, i)) ataque.push(us[i++]);
  const nucleo: string[] = [];
  while (i < us.length && vocalica(us, i)) nucleo.push(us[i++]);
  const coda = us.slice(i);
  const v = sinTilde(nucleo[0] ?? '');
  if (ataque.length === 2) {
    r.push(`grupo:${ataque.join('')}`);
    ataque.forEach((a) => r.push(a === 'r' ? 'r' : a));
  } else if (ataque.length === 1) {
    const a = ataque[0];
    if (a === 'c' && 'ei'.includes(v)) r.push('ce');
    else if (a === 'g' && 'ei'.includes(v)) r.push('ge');
    else if (a === 'g' && nucleo[0] === 'ü') r.push('gü');
    else if (a === 'r') r.push(inicial || trasConsonante ? 'R' : 'r');
    else r.push(a);
  }
  nucleo.forEach((n) => r.push(n === 'y' ? 'y' : sinTilde(n)));
  if (nucleo.some((n) => 'áéíóú'.includes(n))) r.push('tilde');
  const vocales = nucleo.filter((n) => !(n === 'ü' && us[0] === 'g'));
  if (vocales.length > 1) r.push(`dip:${sinTilde(vocales.join(''))}`);
  coda.forEach((c) => r.push(`coda:${c}`, c));
  return r.map((x) => (x === 'ü' ? 'u' : x));
}

export interface AnalisisSilaba {
  texto: string;
  rasgos: string[];
}

export function analizar(palabra: string): AnalisisSilaba[] {
  const sil = dividirSilabas(palabra);
  return sil.map((s, i) => {
    const previa = i > 0 ? sil[i - 1] : '';
    const trasConsonante = !!previa && !esVocal(previa.at(-1));
    return { texto: s, rasgos: rasgosDeSilaba(s, i === 0, trasConsonante) };
  });
}

/** Separa un texto en palabras limpias (sin signos), en minúsculas. */
export function palabrasDe(texto: string): string[] {
  return texto
    .toLowerCase()
    .split(/[^a-záéíóúüñ]+/)
    .filter(Boolean);
}
