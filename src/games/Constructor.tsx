import { useState } from 'react';
import { fx } from '../audio/efectos';
import { decir } from '../audio/voz';
import { sinTilde } from '../core/silabas';
import { tacto } from '../core/haptica';
import { Arte } from '../ui/Arte';
import { chispearEn } from '../ui/basicos';
import { useCaso } from '../ui/Texto';
import { Ficha, useDespues, useIntentos, type PropsJuego } from './comun';

const color = (i: number) => (i % 2 ? 'var(--color-silaba-b)' : 'var(--color-silaba-a)');

/** Constructor de Palabras: arrastra (o toca) las sílabas en orden. */
export function Constructor({ reto, onAcierto, autoLee }: PropsJuego<'constructor'>) {
  const { fallo, ayuda, alPrimero } = useIntentos(reto.repite);
  const [puestas, setPuestas] = useState<(number | null)[]>(() => reto.silabas.map(() => null));
  const [sacude, setSacude] = useState<Record<number, number>>({});
  const despues = useDespues();
  const caso = useCaso();
  const siguiente = puestas.indexOf(null);
  const encaja = (f: number, h: number) => sinTilde(reto.fichas[f]) === sinTilde(reto.silabas[h]);

  const soltar = (f: number) => (hueco: number | null, toque: boolean) => {
    if (siguiente < 0) return;
    if (hueco === null && !toque) return;
    const h = hueco ?? siguiente;
    if (puestas[h] !== null) return;
    if (encaja(f, h)) {
      const n = puestas.map((x, i) => (i === h ? f : x));
      setPuestas(n);
      fx.encaja();
      tacto.medio();
      chispearEn(document.querySelector(`[data-hueco="${h}"]`), 10);
      const completa = !n.includes(null);
      if (completa) despues(500, () => onAcierto(alPrimero));
      else if (autoLee) void decir(reto.silabas[h]);
    } else {
      setSacude((s) => ({ ...s, [f]: (s[f] ?? 0) + 1 }));
      fallo();
    }
  };
  const n = reto.silabas.length;
  const max = Math.max(...reto.silabas.map((s) => s.length));
  return (
    <div className="flex h-full w-full flex-col items-center justify-evenly" style={{ containerType: 'size' }}>
      <button type="button" className="a-brotar" style={{ width: '38cqmin', height: '38cqmin' }} aria-label={`Escuchar ${reto.palabra}`} onClick={() => { fx.toque(); void decir(reto.palabra); }}>
        <Arte id={reto.palabra} vivo className="h-full w-full drop-shadow-lg" />
      </button>
      <div className="flex items-stretch justify-center" style={{ gap: '1.6cqw' }}>
        {reto.silabas.map((s, i) => {
          const puesta = puestas[i] !== null;
          return (
            <div key={i} data-hueco={i} className={`flex items-center justify-center rounded-[22px] ${i === siguiente ? 'a-latir' : ''}`}
              style={{ width: `min(${Math.max(20, 15 + max * 5)}cqmin, ${(90 / n).toFixed(1)}cqw)`, height: '22cqmin', minHeight: 70, minWidth: 66, background: puesta ? '#fffbf0' : 'rgba(255,255,255,.4)', border: puesta ? '4px solid #fff' : `4px dashed ${color(i)}`, boxShadow: puesta ? '0 6px 0 #e0c897' : 'inset 0 4px 10px rgba(40,20,90,.18)' }}>
              {puesta && <span className="lee a-brotar" style={{ color: color(i), fontSize: `min(13cqmin, ${(78 / n / Math.max(2, max) / 0.62).toFixed(1)}cqw)` }}>{caso(s)}</span>}
            </div>
          );
        })}
      </div>
      <div className="flex flex-wrap items-center justify-center" style={{ gap: '3cqmin' }}>
        {reto.fichas.map((s, i) => (
          <Ficha key={i} clave={s} etiqueta={`Sílaba ${s}`} usada={puestas.includes(i)} sacude={sacude[i]} brilla={ayuda && siguiente >= 0 && !puestas.includes(i) && encaja(i, siguiente)} onSoltar={soltar(i)} className="px-5">
            <span className="lee" style={{ fontSize: 'max(34px, 13cqmin)' }}>{caso(s)}</span>
          </Ficha>
        ))}
      </div>
    </div>
  );
}

/** La Sílaba Perdida: completa la palabra con la sílaba que falta. */
export function Perdida({ reto, onAcierto }: PropsJuego<'perdida'>) {
  const { fallo, ayuda, alPrimero } = useIntentos(reto.repite);
  const [lista, setLista] = useState(false);
  const [malas, setMalas] = useState<number[]>([]);
  const despues = useDespues();
  const caso = useCaso();
  const n = reto.silabas.length;
  const max = Math.max(...reto.silabas.map((s) => s.length));
  const buena = reto.silabas[reto.hueco];
  const soltar = (i: number) => (hueco: number | null, toque: boolean) => {
    if (lista || malas.includes(i) || (hueco === null && !toque)) return;
    if (reto.opciones[i] === buena) {
      setLista(true);
      fx.encaja();
      tacto.medio();
      chispearEn(document.querySelector('[data-hueco]'), 18);
      despues(500, () => onAcierto(alPrimero));
    } else {
      setMalas((m) => [...m, i]);
      fallo();
    }
  };
  const fs = `min(15cqmin, ${(86 / (n * Math.max(2, max) * 0.66)).toFixed(1)}cqw)`;
  return (
    <div className="flex h-full w-full flex-col items-center justify-evenly" style={{ containerType: 'size' }}>
      <button type="button" className="a-brotar" style={{ width: '38cqmin', height: '38cqmin' }} aria-label={`Escuchar ${reto.palabra}`} onClick={() => { fx.toque(); void decir(reto.palabra); }}>
        <Arte id={reto.palabra} vivo className="h-full w-full drop-shadow-lg" />
      </button>
      <div className="carta flex items-center justify-center px-4 py-2" style={{ gap: '1cqw', minHeight: '24cqmin' }}>
        {reto.silabas.map((s, i) => i !== reto.hueco ? (
          <span key={i} className="lee" style={{ color: color(i), fontSize: fs }}>{caso(s)}</span>
        ) : (
          <span key={i} data-hueco={0} className={`lee flex items-center justify-center rounded-2xl ${lista ? 'a-brotar' : 'a-latir'}`} style={{ color: color(i), fontSize: fs, minWidth: `min(${10 + max * 5}cqmin, 28cqw)`, height: '19cqmin', minHeight: 60, border: lista ? 'none' : `4px dashed ${color(i)}`, background: lista ? 'transparent' : 'rgba(255,214,74,.25)' }}>{lista ? caso(s) : '?'}</span>
        ))}
      </div>
      <div className="flex flex-wrap items-center justify-center" style={{ gap: '5cqmin' }}>
        {reto.opciones.map((s, i) => (
          <Ficha key={i} clave={s} etiqueta={`Sílaba ${s}`} usada={lista && s === buena} sacude={malas.includes(i) ? 1 : 0} brilla={ayuda && s === buena} onSoltar={soltar(i)} className="px-6">
            <span className="lee" style={{ fontSize: 'max(36px, 15cqmin)' }}>{caso(s)}</span>
          </Ficha>
        ))}
      </div>
    </div>
  );
}
