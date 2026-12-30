import { TINTA } from './trazos';

/** Grosor del contorno, en unidades del lienzo de 100 × 100. */
const G = 2.6;
const CLARO = /fill="(rgba\([^)]*\)|url\([^)]*\)|transparent)"/;
/**
 * Contorno de tinta como el de los personajes animados: una copia de la silueta,
 * un poco más gorda y de un solo color, detrás del dibujo. Conserva los grupos y
 * sus clases, así se mueve junto con las alas, colas y ruedas.
 */
export const entintar = (svg: string): string => {
  const sombra = svg.replace(/<(circle|ellipse|rect|path|polygon|line|text)\b([^>]*?)(\/?)>/g, (_, t: string, a: string, fin: string) => {
    const linea = /fill="none"/.test(a);
    const claro = CLARO.test(a) || (linea && !/stroke="[^r]/.test(a));
    const ancho = Number(/stroke-width="([\d.]+)"/.exec(a)?.[1] ?? (/stroke="/.test(a) ? 1 : 0));
    const b = a.replace(/\s(fill|stroke|stroke-width|stroke-linejoin|opacity)="[^"]*"/g, '');
    // Brillos, sombras y líneas de movimiento no llevan contorno
    if (claro) return `<${t}${b} fill="none"${fin}>`;
    return `<${t}${b} fill="${linea ? 'none' : TINTA}" stroke="${TINTA}" stroke-width="${ancho + G * 2}" stroke-linejoin="round"${fin}>`;
  });
  return `<g>${sombra}</g>${svg}`;
};
