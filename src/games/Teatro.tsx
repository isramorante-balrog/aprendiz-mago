import { useState } from 'react';
import { fx } from '../audio/efectos';
import { decir } from '../audio/voz';
import { tacto } from '../core/haptica';
import { Escenario, sonarEscena } from '../scenes/Escenario';
import { chispearEn } from '../ui/basicos';
import { Palabra } from '../ui/Texto';
import { useVentana } from '../ui/util';
import { Ficha, useDespues, useIntentos, type PropsJuego } from './comun';

/** Teatro de Oraciones: ordena los bloques, se abre el telón y la escena cobra vida. */
export function Teatro({ reto, onAcierto, autoLee }: PropsJuego<'teatro'>) {
  const { fallo, ayuda, alPrimero } = useIntentos(reto.repite);
  const palabras = reto.oracion.texto.split(' ');
  const [puestas, setPuestas] = useState<(number | null)[]>(() => palabras.map(() => null));
  const [sacude, setSacude] = useState<Record<number, number>>({});
  const [acto, setActo] = useState<'cerrado' | 'abierto' | 'vive'>('cerrado');
  const despues = useDespues();
  const sig = puestas.indexOf(null);

  const soltar = (f: number) => (hueco: number | null, toque: boolean) => {
    if (sig < 0 || (hueco === null && !toque)) return;
    const h = hueco ?? sig;
    if (puestas[h] !== null) return;
    if (reto.bloques[f] === palabras[h]) {
      const n = puestas.map((x, i) => (i === h ? f : x));
      setPuestas(n);
      fx.encaja();
      tacto.medio();
      chispearEn(document.querySelector(`[data-hueco="${h}"]`), 8);
      if (!n.includes(null)) {
        fx.desbloqueo();
        despues(450, () => setActo('abierto'));
        despues(1150, async () => {
          setActo('vive');
          sonarEscena(reto.oracion.escena);
          const minimo = new Promise((r) => setTimeout(r, 2600));
          await decir(reto.oracion.texto + '.');
          await minimo;
          despues(500, () => onAcierto(alPrimero));
        });
      } else if (autoLee) void decir(palabras[h]);
    } else {
      setSacude((s) => ({ ...s, [f]: (s[f] ?? 0) + 1 }));
      fallo();
    }
  };
  const bajo = useVentana().h < 480;
  const fs = palabras.length > 5 ? (bajo ? 'clamp(19px, 3cqw, 26px)' : 'clamp(19px, min(7cqmin, 5.2cqw), 46px)') : 'clamp(21px, min(8cqmin, 5.2cqw), 46px)';
  const abierto = acto !== 'cerrado';
  return (
    <div className="teatro h-full w-full" style={{ containerType: 'size' }}><div className={`flex h-full w-full items-center gap-[2.5cqmin] p-2 ${bajo ? 'flex-row' : 'flex-col'}`}>
      <div className={`relative min-h-0 overflow-hidden rounded-[26px] ${bajo ? 'h-full w-[36%] shrink-0' : 'w-full flex-1'}`} style={{ maxWidth: '150cqh', boxShadow: '0 0 0 7px #b8862c, 0 0 0 11px #ffd35a, 0 16px 26px rgba(20,10,60,.35)' }}>
        <Escenario escena={reto.oracion.escena} vive={acto === 'vive'} className="h-full w-full" />
        {[0, 1].map((k) => (
          <div key={k} className="absolute top-0 h-full w-[52%]" style={{ [k ? 'right' : 'left']: 0, background: 'repeating-linear-gradient(90deg, #a8223c 0 14px, #c9304c 14px 30px, #e04a62 30px 38px, #c9304c 38px 52px)', transform: abierto ? `translateX(${k ? 86 : -86}%) scaleX(.9)` : 'none', transition: 'transform 1.1s cubic-bezier(.6, 0, .25, 1)', borderBottom: '6px solid #ffd35a' }} />
        ))}
        <svg viewBox="0 0 200 16" preserveAspectRatio="none" className="absolute left-0 top-0 h-[11%] w-full" aria-hidden>{Array.from({ length: 10 }, (_, i) => <path key={i} d={`M${i * 20} 0H${i * 20 + 20}Q${i * 20 + 20} 14 ${i * 20 + 10} 14Q${i * 20} 14 ${i * 20} 0Z`} fill={i % 2 ? '#c9304c' : '#b52540'} stroke="#ffd35a" strokeWidth="1.2" />)}</svg>
      </div>
      <div className={bajo ? 'flex h-full min-w-0 flex-1 flex-col items-center justify-evenly' : 'flex w-full flex-col items-center gap-[2.5cqmin]'}>
      <div className="flex w-full flex-wrap items-center justify-center gap-2">
        {palabras.map((w, i) => {
          const p = puestas[i];
          return (
            <button type="button" key={i} data-hueco={i} disabled={p === null} onClick={() => { fx.toque(); void decir(w); }} className={`flex items-center justify-center rounded-2xl px-2.5 ${i === sig ? 'a-latir' : ''}`}
              style={{ minHeight: bajo ? 44 : 56, minWidth: 56, fontSize: fs, background: p !== null ? '#fffbf0' : 'rgba(255,255,255,.35)', border: p !== null ? '3px solid #fff' : '4px dashed #fff', boxShadow: p !== null ? '0 5px 0 #e0c897' : 'inset 0 3px 8px rgba(40,20,90,.2)' }}>
              {p !== null ? <Palabra texto={i === palabras.length - 1 ? `${w}.` : w} className="a-brotar" /> : <span className="lee opacity-0">{w}</span>}
            </button>
          );
        })}
      </div>
      <div className="flex w-full flex-wrap items-center justify-center gap-2.5" style={{ minHeight: 64, opacity: abierto ? 0 : 1, transition: 'opacity .3s' }}>
        {reto.bloques.map((w, i) => (
          <Ficha key={i} clave={w} etiqueta={w} usada={puestas.includes(i)} sacude={sacude[i]} brilla={ayuda && sig >= 0 && !puestas.includes(i) && w === palabras[sig]} onSoltar={soltar(i)} className="!min-h-14 px-3.5 sm:px-4">
            <span style={{ fontSize: fs }}><Palabra texto={w} /></span>
          </Ficha>
        ))}
      </div>
      </div>
    </div></div>
  );
}
