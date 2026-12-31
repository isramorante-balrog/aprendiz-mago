import { memo } from 'react';
import type { Accion, Color } from '../data/tipos';
import { Avatar } from './Figura';
import { AIRE_DIBUJO, urlDibujo } from './dibujos';
import { esFigura, type Pose } from './figuras';

export const TONOS: Record<Color, string> = { rojo: '#e6344a', azul: '#2f7fe0', verde: '#3fae52', amarillo: '#ffc72e', morado: '#8a4fc4', naranja: '#ff8a2b', rosa: '#f07fb0' };
interface Props { id: string; className?: string; color?: Color; accion?: Accion; vivo?: boolean; voltear?: boolean; etiqueta?: string; style?: React.CSSProperties }

const POSE: Partial<Record<Accion, Pose>> = { corre: 'corre', maneja: 'anda', salta: 'brinca', baila: 'brinca', juega: 'brinca', canta: 'brinca', saluda: 'brinca' };

/** Imagen de una palabra, centrada en su caja sin deformarse. */
export const Dibujo = ({ id, color, v, voltear, duerme }: { id: string; color?: string; v?: number; voltear?: boolean; duerme?: boolean }) => (
  <img src={urlDibujo(id, { color, v, duerme })} alt="" draggable={false} decoding="async" className="dibujo" style={{ transform: `scale(${voltear ? -AIRE_DIBUJO : AIRE_DIBUJO}, ${AIRE_DIBUJO})` }} />
);
/** Dibujo de una palabra. `vivo` hace que respire. */
export const Arte = memo(function Arte({ id, className = '', color, accion, vivo, voltear, etiqueta, style }: Props) {
  if (esFigura(id)) return (
    <div className={`arte flex justify-center ${accion && !POSE[accion] ? `act act-${accion}` : ''} ${className}`} style={style} role={etiqueta ? 'img' : undefined} aria-label={etiqueta} aria-hidden={etiqueta ? undefined : true}>
      <Avatar id={id} vivo={vivo || !!accion} pose={accion && POSE[accion]} voltear={voltear} cabe className="h-full w-full" />
    </div>
  );
  return (
    <div className={`arte ${vivo || accion ? 'vivo' : ''} ${accion ? `act act-${accion}` : ''} ${className}`} style={style} role={etiqueta ? 'img' : undefined} aria-label={etiqueta} aria-hidden={etiqueta ? undefined : true}>
      <Dibujo id={id} color={color} voltear={voltear} duerme={accion === 'duerme'} />
    </div>
  );
});
