import { memo } from 'react';
import { ARTE } from '../art/indice';
import type { Accion, Color } from '../data/tipos';

export const TONOS: Record<Color, string> = { rojo: '#e6344a', azul: '#2f7fe0', verde: '#3fae52', amarillo: '#ffc72e', morado: '#8a4fc4', naranja: '#ff8a2b', rosa: '#f07fb0' };
interface Props { id: string; className?: string; color?: Color; accion?: Accion; vivo?: boolean; voltear?: boolean; etiqueta?: string; style?: React.CSSProperties }

/** Ilustración vectorial por palabra. `vivo` activa sus animaciones internas. */
export const Arte = memo(function Arte({ id, className = '', color, accion, vivo, voltear, etiqueta, style }: Props) {
  const estilo = { ...(color ? { '--c': TONOS[color] } : {}), ...style } as React.CSSProperties;
  return (
    <div className={`arte ${vivo || accion ? 'vivo' : ''} ${accion ? `act act-${accion}` : ''} ${className}`} style={estilo} role={etiqueta ? 'img' : undefined} aria-label={etiqueta} aria-hidden={etiqueta ? undefined : true}>
      <svg viewBox="0 0 100 100" width="100%" height="100%" style={{ overflow: 'visible', transform: voltear ? 'scaleX(-1)' : undefined }} dangerouslySetInnerHTML={{ __html: ARTE[id] ?? '' }} />
    </div>
  );
});
