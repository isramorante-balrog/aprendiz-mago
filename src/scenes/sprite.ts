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
