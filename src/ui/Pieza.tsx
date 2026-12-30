import { memo, useLayoutEffect, useRef } from 'react';
import type { Pieza as TPieza } from '../data/coleccion';
import { MODELOS, recorte } from '../scenes/modelos';

/** Modelo del Museo al que pertenece cada pieza y si es solo una parte de él. */
export const modeloDe = (z: TPieza): { modelo: string; parte: boolean } =>
  z.categoria === 'mecha' ? { modelo: 'mecha', parte: true } : z.categoria === 'caballeros' ? { modelo: 'paladin', parte: true } : { modelo: z.id, parte: false };

/** Vista de una pieza de colección, recortada a su tamaño justo. */
export const VistaPieza = memo(function VistaPieza({ pieza, className = '' }: { pieza: TPieza; className?: string }) {
  const { modelo, parte } = modeloDe(pieza);
  const m = MODELOS[modelo];
  const ref = useRef<SVGSVGElement>(null);
  useLayoutEffect(() => {
    const b = (ref.current!.firstElementChild as SVGGElement).getBBox();
    ref.current!.setAttribute('viewBox', `${b.x - 6} ${b.y - 6} ${b.width + 12} ${b.height + 12}`);
  }, [modelo, pieza.id]);
  const svg = parte ? recorte(modelo, pieza.id) : m.piezas.filter((x) => !x.fuego).map((x) => x.svg).join('');
  return <svg ref={ref} viewBox={`0 0 ${m.w} ${m.h}`} className={className} aria-hidden><g dangerouslySetInnerHTML={{ __html: svg }} /></svg>;
});
