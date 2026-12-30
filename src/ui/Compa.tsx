import { memo } from 'react';
import { Cuadros } from './Figura';
import { hojaDe, POSES_CHISPA } from './figuras';

export type Animo = keyof typeof POSES_CHISPA;
/** Chispa, el Compañero Mago: guía, celebra y anima. Nunca regaña. */
export const Compa = memo(function Compa({ animo = 'calma', className = '' }: { animo?: Animo; className?: string }) {
  const [fila, dura] = POSES_CHISPA[animo];
  return <div className={`aspect-[4/5] ${className}`} role="img" aria-label="Chispa, tu compañero mago"><Cuadros hoja={hojaDe('chispa')} fila={fila} filas={4} dura={dura} className="h-full w-full" /></div>;
});
