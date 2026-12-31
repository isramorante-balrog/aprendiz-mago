import { useCallback, useEffect, useRef, useState } from 'react';
import { fx } from '../audio/efectos';
import { decir } from '../audio/voz';
import { useEstado } from '../core/estado';
import { tacto } from '../core/haptica';
import type { Dicho } from '../core/retos';
import { Arte } from '../ui/Arte';
import { chispearEn } from '../ui/basicos';
import { IcBocina } from '../ui/iconos';
import { useCaso } from '../ui/Texto';
import { useDespues, type PropsJuego } from './comun';

const TINTES = ['#ff9ec0', '#8fdcf5', '#ffd76a', '#b8e98a'];
const revuelve = <T,>(xs: T[]) => xs.map((x) => [Math.random(), x] as const).sort((a, b) => a[0] - b[0]).map(([, x]) => x);
/** Veces que una pregunta puede volver, para que nadie se quede atorado. */
const VUELTAS = 2;

/**
 * Repaso a fondo. La voz pide una sílaba, o muestra algo y pregunta con cuál
 * empieza. Solo cuenta lo que sale a la primera: lo que se falla se explica y
 * regresa más adelante. Tras un error las opciones descansan un momento y
 * cambian de lugar, así que tocar al azar no lleva a ningún lado.
 */
export function Repaso({ reto, onAcierto }: PropsJuego<'repaso'>) {
  const caso = useCaso(); const despues = useDespues();
  const [cola, setCola] = useState(() => reto.rondas.map((_, i) => ({ i, v: 0 })));
  const [gemas, setGemas] = useState<Set<number>>(new Set());
  const [ops, setOps] = useState(reto.rondas[0].opciones);
  const [fallos, setFallos] = useState(0); const [mala, setMala] = useState(''); const [bien, setBien] = useState(false); const [quieto, setQuieto] = useState(false);
  const total = useRef(0); const hecho = useRef(false);
  const r = reto.rondas[cola[0]?.i ?? 0]; const ayuda = fallos >= 2;
  const nombra = useCallback((s: string): Dicho => (r.clave.startsWith('f:') ? { fon: s } : { voz: s }), [r]);
  const pregunta = useCallback(() => void decir(r.arte ? [r.dice] : [{ voz: 'Busca:' }, r.dice]), [r]);
  const primera = useRef(true);
  useEffect(() => { if (primera.current) { primera.current = false; return; } const t = setTimeout(pregunta, 260); return () => clearTimeout(t); }, [cola, pregunta]);
  // Si se queda pensando, la voz lo repite
  useEffect(() => { const t = setInterval(pregunta, 12000); return () => clearInterval(t); }, [pregunta, fallos]);
  useEffect(() => { if (import.meta.env.DEV) Object.assign(window, { __ronda: { meta: r.meta, faltan: cola.length, quieto: quieto || bien } }); }, [r, cola, quieto, bien]);

  const toca = (s: string, el: HTMLElement) => {
    if (quieto || bien || hecho.current) return;
    if (s !== r.meta) {
      total.current++; setMala(s); setQuieto(true); setFallos(fallos + 1); fx.suave(); tacto.leve();
      void decir([{ voz: 'Esa dice:' }, nombra(s), { pausa: 250 }, ...(r.arte ? [{ voz: 'Escucha cómo empieza:' }, nombra(r.meta), { pausa: 120 }, r.dice] : [{ voz: 'Busca:' }, r.dice])]);
      despues(1500, () => { setMala(''); setOps((x) => { const y = revuelve(x); return y.every((z, i) => z === x[i]) ? [...y.slice(1), y[0]] : y; }); setQuieto(false); });
      return;
    }
    const limpio = fallos === 0; const { i, v } = cola[0];
    setBien(true); fx.acierto(gemas.size); tacto.medio(); chispearEn(el, 22, { f: 'estrella', vel: 280, tam: 9 });
    useEstado.getState().anotar([r.clave], limpio);
    if (limpio || v >= VUELTAS) setGemas((g) => new Set(g).add(i));
    const resto = cola.slice(1); if (!limpio && v < VUELTAS) resto.splice(Math.min(2, resto.length), 0, { i, v: v + 1 });
    const dicho = decir(r.arte ? [nombra(r.meta), { pausa: 60 }, { voz: r.arte }] : [nombra(r.meta)]);
    void Promise.all([Promise.race([dicho, new Promise((ok) => setTimeout(ok, 2400))]), new Promise((ok) => setTimeout(ok, 650))]).then(() => {
      if (!resto.length) { if (!hecho.current) { hecho.current = true; onAcierto(total.current === 0, 0, total.current); } return; }
      setBien(false); setFallos(0); setOps(revuelve(reto.rondas[resto[0].i].opciones)); setCola(resto);
    });
  };
  const largo = Math.max(...ops.map((x) => x.length));
  return (
    <div className="flex h-full w-full flex-col items-center justify-evenly gap-2" style={{ containerType: 'size' }} data-repaso={r.arte ? 'dibujo' : 'oye'}>
      <div className="flex flex-wrap items-center justify-center gap-[1.4cqw] [@media(orientation:portrait)]:max-w-[78cqw]" role="progressbar" aria-valuemin={0} aria-valuemax={reto.rondas.length} aria-valuenow={gemas.size} aria-label="Sílabas dominadas">
        {reto.rondas.map((x, i) => <span key={i} className={`lee flex items-center justify-center rounded-full font-bold ${gemas.has(i) ? 'a-brotar text-tinta' : 'text-transparent'}`} style={{ width: 'clamp(30px, min(13cqw, 9.5cqh), 60px)', height: 'clamp(30px, min(13cqw, 9.5cqh), 60px)', fontSize: `clamp(11px, min(${x.meta.length > 2 ? 4.6 : 6}cqw, 5cqh), 28px)`, background: gemas.has(i) ? 'radial-gradient(circle at 35% 28%, #fff7c8, #ffd84a 60%, #ffb02e)' : 'rgba(255,255,255,.35)', boxShadow: cola[0]?.i === i ? '0 0 0 4px #fff' : 'inset 0 0 0 3px rgba(255,255,255,.6)' }}>{gemas.has(i) ? caso(x.meta) : ''}</span>)}
      </div>
      <button key={`${cola[0]?.i}-${cola[0]?.v}`} type="button" className="carta a-brotar relative flex shrink-0 items-center justify-center p-[2cqmin]" aria-label={r.arte ? `Escuchar ${r.arte}` : 'Escuchar la sílaba'} onClick={() => { fx.toque(); pregunta(); }} style={{ width: 'clamp(110px, min(44cqh, 50cqw), 330px)', height: 'clamp(100px, min(40cqh, 46cqw), 300px)' }}>
        {r.arte ? <Arte id={r.arte} vivo className="h-full w-full" /> : <IcBocina className="h-3/5 w-3/5 text-uva" />}
        {r.arte && <span className="absolute -bottom-2 -right-2 flex h-12 w-12 items-center justify-center rounded-full bg-uva text-white shadow-md"><IcBocina className="h-7 w-7" /></span>}
      </button>
      <div className="flex w-full items-center justify-center" style={{ gap: '3cqw' }}>
        {ops.map((s, i) => (
          <button key={s} type="button" data-opcion={s} aria-label={s} onClick={(e) => toca(s, e.currentTarget)}
            className={`carta lee relative flex flex-1 items-center justify-center ${mala === s ? 'a-sacudir' : ''} ${ayuda && s === r.meta && !quieto ? 'a-brillar' : ''} ${bien && s === r.meta ? 'a-latir' : ''}`}
            style={{ maxWidth: '26cqw', minWidth: 64, height: 'clamp(72px, 27cqh, 180px)', background: `linear-gradient(#fffdf5 55%, ${TINTES[i % 4]})`, color: i % 2 ? 'var(--color-silaba-b)' : 'var(--color-silaba-a)', fontSize: `min(17cqh, ${largo > 3 ? 7 : largo > 2 ? 9 : 12}cqw)`, opacity: (quieto && mala !== s) || (bien && s !== r.meta) ? 0.45 : 1, transition: 'opacity .2s' }}>{caso(s)}</button>
        ))}
      </div>
    </div>
  );
}
