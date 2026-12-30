import { useMemo, useRef, useState } from 'react';
import { fx } from '../audio/efectos';
import { decir } from '../audio/voz';
import { tacto } from '../core/haptica';
import { barajar } from '../core/retos';
import { chispearEn } from '../ui/basicos';
import { Contenido, useDespues, useIntentos, type PropsJuego } from './comun';

interface Rayo { d: string; id: number }

/** Parejas Relámpago: une cada palabra con su dibujo y salta la chispa. */
export function Parejas({ reto, onAcierto, autoLee }: PropsJuego<'parejas'>) {
  const { fallo, alPrimero, fallos } = useIntentos(reto.repite);
  const orden = useMemo(() => ({ a: barajar(reto.pares.map((_, i) => i), Math.random), b: barajar(reto.pares.map((_, i) => i), Math.random) }), [reto]);
  const [sel, setSel] = useState<{ lado: 'a' | 'b'; i: number } | null>(null);
  const [hechas, setHechas] = useState<number[]>([]);
  const [mal, setMal] = useState<string[]>([]);
  const [rayo, setRayo] = useState<Rayo | null>(null);
  const caja = useRef<HTMLDivElement>(null);
  const despues = useDespues();

  const nodo = (l: 'a' | 'b', i: number) => caja.current?.querySelector<HTMLElement>(`[data-par="${l}${i}"]`);
  const tocar = (lado: 'a' | 'b', i: number) => {
    if (hechas.includes(i)) return;
    if (!sel || sel.lado === lado) {
      fx.toma();
      tacto.leve();
      setSel(sel?.lado === lado && sel.i === i ? null : { lado, i });
      if (autoLee || lado === 'b') void decir(reto.pares[i].voz);
      return;
    }
    if (sel.i === i) {
      const c = caja.current!.getBoundingClientRect();
      const p = (e: HTMLElement) => { const b = e.getBoundingClientRect(); return [b.left - c.left + b.width / 2, b.top - c.top + b.height / 2]; };
      const [x1, y1] = p(nodo('a', i)!);
      const [x2, y2] = p(nodo('b', i)!);
      let d = `M${x1} ${y1}`;
      for (let k = 1; k < 6; k++) d += `L${x1 + ((x2 - x1) * k) / 6 + (Math.random() - 0.5) * 46} ${y1 + ((y2 - y1) * k) / 6 + (Math.random() - 0.5) * 30}`;
      setRayo({ d: `${d}L${x2} ${y2}`, id: Date.now() });
      fx.laser();
      tacto.medio();
      chispearEn(nodo('a', i), 10);
      chispearEn(nodo('b', i), 10);
      const h = [...hechas, i];
      setHechas(h);
      setSel(null);
      despues(420, () => setRayo(null));
      if (h.length === reto.pares.length) despues(700, () => onAcierto(alPrimero));
      else void decir(reto.pares[i].voz);
    } else {
      setMal([`${sel.lado}${sel.i}`, `${lado}${i}`]);
      setSel(null);
      despues(520, () => setMal([]));
      fallo();
    }
  };
  const n = reto.pares.length;
  const fila = (lado: 'a' | 'b') => (
    <div className="grid w-full gap-[2.4cqmin] landscape:h-[46%] portrait:h-full" style={{ gridTemplateColumns: undefined }} data-fila={lado}>
      {orden[lado].map((i) => {
        const o = reto.pares[i][lado];
        const on = sel?.lado === lado && sel.i === i;
        const ok = hechas.includes(i);
        const pista = fallos >= 2 && sel && sel.lado !== lado && sel.i === i;
        const largo = o.texto?.length ?? 1;
        return (
          <button key={i} type="button" data-par={`${lado}${i}`} aria-pressed={on} aria-label={o.texto ?? o.arte} onClick={() => tocar(lado, i)}
            className={`carta flex min-h-0 min-w-0 items-center justify-center p-1.5 ${mal.includes(`${lado}${i}`) ? 'a-sacudir' : ''} ${pista ? 'a-brillar' : ''}`}
            style={{ minHeight: 64, transition: 'opacity .3s, transform .2s cubic-bezier(.3,1.6,.5,1)', opacity: ok ? 0.28 : 1, transform: on ? 'translateY(-6px) scale(1.05)' : ok ? 'scale(.94)' : undefined, outline: on ? '6px solid #ffb02e' : undefined, fontSize: `min(12cqmin, ${(76 / n / (largo * 0.66)).toFixed(1)}cqw)` }}>
            <span className={`par-${o.arte ? 'arte' : 'texto'} flex h-full max-h-full w-full items-center justify-center`}><Contenido o={o} /></span>
          </button>
        );
      })}
    </div>
  );
  return (
    <div ref={caja} className="parejas relative flex h-full w-full justify-evenly gap-[3cqmin] landscape:flex-col portrait:flex-row" style={{ containerType: 'size', ['--n' as string]: n }}>
      {fila('a')}
      {fila('b')}
      {rayo && (
        <svg key={rayo.id} className="pointer-events-none absolute inset-0 z-20 h-full w-full" aria-hidden>
          <path d={rayo.d} stroke="#ffb02e" strokeWidth="16" fill="none" strokeLinejoin="round" opacity=".55" /><path d={rayo.d} stroke="#ffe98a" strokeWidth="8" fill="none" strokeLinejoin="round" /><path d={rayo.d} stroke="#fff" strokeWidth="3" fill="none" strokeLinejoin="round" />
        </svg>
      )}
    </div>
  );
}
