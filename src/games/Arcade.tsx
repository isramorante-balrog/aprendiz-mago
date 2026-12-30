import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { fx } from '../audio/efectos';
import { decir } from '../audio/voz';
import { usePerfil } from '../core/estado';
import type { Carga, Dicho } from '../core/retos';
import { EscenaCanvas } from '../scenes/EscenaCanvas';
import { Arte } from '../ui/Arte';
import { Palabra, useCaso } from '../ui/Texto';
import { crearJuego } from './arcade/indice';
import type { Olla } from './arcade/olla';
import { useIntentos, type PropsJuego } from './comun';

/** Monta un minijuego de canvas y lo conecta con la voz, las pistas y el marcador. */
export function Arcade({ reto, autoLee, onAcierto }: PropsJuego<'arcade'>) {
  const p = usePerfil()!;
  const caso = useCaso();
  const [hechos, setHechos] = useState(0);
  const paso = Math.min(hechos, reto.cuantos - 1);
  const repite = useMemo<Dicho[]>(() => (reto.pide ? [{ voz: autoLee ? reto.pide[paso] : 'Lee la palabra del dibujo' }] : reto.repite), [reto, paso, autoLee]);
  const { fallo, ayuda, alPrimero } = useIntentos(repite);
  const avisos = useRef({ fallo, alPrimero, onAcierto, autoLee });
  avisos.current = { fallo, alPrimero, onAcierto, autoLee };

  const juego = useMemo(() => {
    const j = crearJuego(reto, {
      bien: (q: Carga, n: number) => {
        setHechos(n);
        const sig = reto.pide?.[n];
        const dice: Dicho[] = q.t && !/[★●▲]/.test(q.t) ? (reto.claves[0]?.startsWith('f:') ? reto.repite : [{ voz: q.t }]) : q.arte ? [{ voz: q.arte }] : [];
        void decir(sig ? [...dice, { pausa: 350 }, { voz: 'Ahora busca:' }, ...(avisos.current.autoLee ? [{ voz: sig }] : [{ voz: 'la palabra del dibujo' }])] : dice);
      },
      mal: () => avisos.current.fallo(),
      fin: () => avisos.current.onAcierto(avisos.current.alPrimero),
    }, { avatar: p.avatar, caso, semilla: p.reloj * 7 + Object.keys(p.lecciones).length + reto.lema.charCodeAt(0) });
    if (reto.juego === 'olla') (j as Olla).alTomar = (q) => { if (q.arte) void decir(q.arte); };
    if (import.meta.env.DEV) Object.assign(window, { __juego: j });
    return j;
  }, [reto]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { juego.ayuda = ayuda; }, [juego, ayuda]);
  // Tras un rato sin tocar vuelve la manita que enseña
  const ocio = useRef<ReturnType<typeof setTimeout>>(undefined);
  const reposo = useCallback(() => { clearTimeout(ocio.current); ocio.current = setTimeout(() => { juego.tocado = false; void decir(repite); }, 11000); }, [juego, repite]);
  useEffect(() => { reposo(); return () => clearTimeout(ocio.current); }, [reposo]);

  const punto = (e: React.PointerEvent<HTMLElement>): [number, number] => {
    const b = e.currentTarget.getBoundingClientRect();
    return [juego.aUnidades(e.clientX - b.left), juego.aUnidades(e.clientY - b.top)];
  };
  return (
    <div className="arcade" data-arcade={reto.juego}
      onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); juego.tocado = true; reposo(); juego.abajo(...punto(e)); }}
      onPointerMove={(e) => juego.mueve(...punto(e))}
      onPointerUp={(e) => juego.arriba(...punto(e))}
      onPointerCancel={(e) => juego.arriba(...punto(e))}>
      <EscenaCanvas escena={juego} className="absolute inset-0" />
      <div className="arcade-marca">
        {reto.palabra ? (
          <button type="button" className="carta flex items-center gap-2 px-3 py-1" aria-label={`Escuchar ${reto.palabra}`} onPointerDown={(e) => e.stopPropagation()} onClick={() => { fx.toque(); void decir(reto.palabra!); }}>
            <Arte id={reto.palabra} className="h-12 w-12" />
            {reto.buenas.map((b, i) => <span key={i} className={`lee flex h-11 min-w-10 items-center justify-center rounded-xl px-2 text-2xl ${i < hechos ? 'a-brotar' : ''}`} style={{ background: i < hechos ? '#fff3c4' : '#e9e4f7', color: i % 2 ? 'var(--color-silaba-b)' : 'var(--color-silaba-a)', boxShadow: i === hechos ? 'inset 0 0 0 3px #ffb02e' : undefined }}>{i < hechos || ayuda ? caso(b.t!) : ' '}</span>)}
          </button>
        ) : (
          <div className="flex items-center gap-2 rounded-full bg-tinta/60 px-3 py-1.5" aria-label={`${hechos} de ${reto.cuantos}`}>
            {reto.pide && hechos < reto.cuantos && <span key={hechos} className="a-brotar flex items-center gap-2 rounded-2xl bg-white px-2 py-0.5"><Arte id={reto.pide[paso]} className="h-12 w-12" />{ayuda && <span className="text-2xl"><Palabra texto={reto.pide[paso]} /></span>}</span>}
            {!reto.pide && ayuda && <span className="lee a-brotar flex h-11 min-w-11 items-center justify-center rounded-xl bg-white px-2 text-2xl text-silaba-a">{caso(reto.lema)}</span>}
            {Array.from({ length: reto.cuantos }, (_, i) => <svg key={i} viewBox="0 0 24 24" className={`h-7 w-7 ${i < hechos ? 'a-brotar' : ''}`} aria-hidden><path d="M12 1.500l3.200 6.700 7.300 1-5.300 5.100 1.300 7.300L12 18.100l-6.500 3.500 1.300-7.300L1.500 9.200l7.300-1z" fill={i < hechos ? '#ffd84a' : 'rgba(255,255,255,.3)'} /></svg>)}
          </div>
        )}
      </div>
    </div>
  );
}
