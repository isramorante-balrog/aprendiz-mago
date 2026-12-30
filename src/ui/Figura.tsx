import { memo } from 'react';
import { CUADROS, fotoDe, hojaDe, modeloDe, POSES, type Pose } from './figuras';

/** Fila animada de una hoja de cuadros. El personaje llena la caja y sus brincos se salen de ella. */
export const Cuadros = memo(function Cuadros({ hoja, fila, filas, dura, className = '', aire = 1.3, voltear, cabe }: { hoja: string; fila: number; filas: number; dura: number; className?: string; aire?: number; voltear?: boolean; /** Se encoge si la caja es angosta, en vez de salirse por los lados. */ cabe?: boolean }) {
  const alto = cabe ? `min(${aire * 100}cqh, ${aire * 108}cqw)` : `${aire * 100}%`;
  return (
    <div className={`cuadros ${className}`} style={cabe ? { containerType: 'size' } : undefined} aria-hidden>
      <div style={{ height: alto, bottom: cabe ? `calc((100cqh - ${alto}) / 2 + ${alto} * ${((aire - 1) / 2 / aire - 0.05).toFixed(4)})` : `${-aire * 5}%`, backgroundImage: `url(${hoja})`, backgroundSize: `${CUADROS * 100}% ${filas * 100}%`, backgroundPositionY: `${(fila / (filas - 1)) * 100}%`, animationDuration: `${dura}s`, transform: `translateX(-50%)${voltear ? ' scaleX(-1)' : ''}` }} />
    </div>
  );
});

/** Personaje del niño. Quieto es un retrato; vivo respira, camina, corre o brinca. */
export const Avatar = memo(function Avatar({ id, vivo, pose = 'quieto', className = '', voltear, cabe }: { id: string; vivo?: boolean; pose?: Pose; className?: string; voltear?: boolean; cabe?: boolean }) {
  const m = modeloDe(id);
  if (!vivo) return <img src={fotoDe(m)} alt="" draggable={false} className={`object-contain ${className}`} style={voltear ? { transform: 'scaleX(-1)' } : undefined} />;
  const [fila, dura] = POSES[pose];
  return <Cuadros hoja={hojaDe(m)} fila={fila} filas={4} dura={dura} className={className} voltear={voltear} cabe={cabe} />;
});
