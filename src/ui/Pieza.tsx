import type { Pieza } from '../data/coleccion';
import { fotoDe, hojaDe } from './figuras';

/** Retrato de una pieza de colección. */
export function VistaPieza({ pieza, className = '' }: { pieza: Pieza; className?: string }) {
  return <img src={pieza.parte ? hojaDe(`pieza-${pieza.id}`) : fotoDe(pieza.modelo)} alt="" aria-hidden draggable={false} className={`object-contain ${className}`} />;
}
