import { memo } from 'react';
import { CUADROS, fotoDe, hojaDe, modeloDe, POSES, type Pose } from './figuras';

/** Fila animada de una hoja de cuadros. El personaje llena la caja y sus brincos se salen de ella. */
export const Cuadros = memo(function Cuadros({ hoja, fila, filas, dura, className = '', aire = 1.3, voltear }: { hoja: string; fila: number; filas: number; dura: number; className?: string; aire?: number; voltear?: boolean }) {
  return (
    <div className={`cuadros ${className}`} aria-hidden>
      <div style={{ height: `${aire * 100}%`, bottom: `${-aire * 5}%`, backgroundImage: `url(${hoja})`, backgroundSize: `${CUADROS * 100}% ${filas * 100}%`, backgroundPositionY: `${(fila / (filas - 1)) * 100}%`, animationDuration: `${dura}s`, transform: `translateX(-50%)${voltear ? ' scaleX(-1)' : ''}` }} />
    </div>
  );
});

/** Personaje del niño. Quieto es un retrato; vivo respira, camina, corre o brinca. */
export const Avatar = memo(function Avatar({ id, vivo, pose = 'quieto', className = '', voltear }: { id: string; vivo?: boolean; pose?: Pose; className?: string; voltear?: boolean }) {
  const m = modeloDe(id);
  if (!vivo) return <img src={fotoDe(m)} alt="" draggable={false} className={`object-contain ${className}`} style={voltear ? { transform: 'scaleX(-1)' } : undefined} />;
  const [fila, dura] = POSES[pose];
  return <Cuadros hoja={hojaDe(m)} fila={fila} filas={4} dura={dura} className={className} voltear={voltear} />;
});
