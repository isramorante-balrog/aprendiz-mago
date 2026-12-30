import { memo } from 'react';
import { EnVivo } from './Figura';
import { POSES_CHISPA } from './figuras';

export type Animo = keyof typeof POSES_CHISPA;
const HACE = { calma: 'quieto', habla: 'habla', celebra: 'brinca', piensa: 'piensa' } as const;
/** Chispa, el Compañero Mago: guía, celebra y anima. Nunca regaña. */
export const Compa = memo(function Compa({ animo = 'calma', className = '' }: { animo?: Animo; className?: string }) {
  const [fila, dura] = POSES_CHISPA[animo];
  return <div className={`aspect-[4/5] ${className}`} role="img" aria-label="Chispa, tu compañero mago"><EnVivo modelo="chispa" accion={HACE[animo]} fila={fila} filas={4} dura={dura} className="h-full w-full" /></div>;
});
