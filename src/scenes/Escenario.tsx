import { memo } from 'react';
import type { Accion, Escena } from '../data/tipos';
import { fx } from '../audio/efectos';
import { Arte } from '../ui/Arte';
import { FONDOS } from './fondos';

const SONIDO: Record<Accion, () => void> = {
  salta: fx.boing, corre: fx.fiu, vuela: fx.aletazo, baila: fx.campanitas, duerme: fx.suave, gira: fx.fiu, come: fx.pop, juega: fx.boing, ruge: fx.rugido,
  canta: fx.campanitas, nada: fx.gota, saluda: fx.chispas, abre: fx.cofre, maneja: fx.motor, crece: fx.desbloqueo,
};
/** Suena una vez cada acción distinta de la escena. */
export function sonarEscena(e: Escena) {
  [...new Set(e.actores.map((a) => a.accion))].slice(0, 2).forEach((a, i) => { if (a) setTimeout(SONIDO[a], i * 350); });
}

/** Escenario con decorado y actores. Con `vive`, cada actor hace su acción. */
export const Escenario = memo(function Escenario({ escena, vive, className = '' }: { escena: Escena; vive: boolean; className?: string }) {
  return (
    <div className={`relative overflow-hidden ${className}`} style={{ containerType: 'size' }}>
      <svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 h-full w-full" aria-hidden dangerouslySetInnerHTML={{ __html: FONDOS[escena.fondo] }} />
      {escena.actores.map((a, i) => {
        const t = a.t ?? 1;
        return (
          <div key={i} className="absolute" style={{ ['--S' as string]: 'min(52cqh, 38cqw)', width: `calc(var(--S) * ${t})`, height: `calc(var(--S) * ${t})`, left: `${a.x}%`, bottom: `calc(9cqh + var(--S) * ${((a.y ?? 0) / 100) * 1.3})`, transform: 'translateX(-50%)' }}>
            {!a.y && <div className="absolute -bottom-[2%] left-[14%] h-[9%] w-[72%] rounded-[50%] bg-[#19102e]/20" />}
            <div className="a-brotar h-full w-full" style={{ animationDelay: `${i * 140}ms` }}>
              <Arte id={a.arte} color={a.color} voltear={a.voltear} vivo accion={vive ? a.accion : undefined} className="relative h-full w-full" />
            </div>
          </div>
        );
      })}
      {vive && escena.actores.some((a) => a.accion === 'duerme') && <div className="lee a-flotar absolute right-[22%] top-[24%] text-white" style={{ fontSize: '11cqh', textShadow: '0 2px 6px #2b2350' }} aria-hidden>z z z</div>}
      {vive && escena.actores.some((a) => a.accion === 'canta') && <div className="a-flotar absolute right-[24%] top-[18%] text-white" style={{ fontSize: '13cqh', textShadow: '0 2px 6px #2b2350' }} aria-hidden>♪ ♫</div>}
    </div>
  );
});
