import { sueltaJuego } from '../ui/vivos';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { fx } from '../audio/efectos';
import { decir } from '../audio/voz';
import { usePerfil } from '../core/estado';
import type { Carga, Dicho, RetoArcade } from '../core/retos';
import { EscenaCanvas } from '../scenes/EscenaCanvas';
import { Arte } from '../ui/Arte';
import { dividirSilabas } from '../core/silabas';
import { IcBocina } from '../ui/iconos';
import { Palabra, useCaso } from '../ui/Texto';
import { crearJuego } from './arcade/indice';
import { useIntentos, type PropsJuego } from './comun';

/** Tarjeta que enseña un par de segundos cómo se escribe lo que se eligió. */
function Escrita({ palabra, inicial }: { palabra: string; inicial: string }) {
  const corte = palabra.toLowerCase().startsWith('ch') || palabra.toLowerCase().startsWith('ll') ? 2 : 1;
  let van = 0;
  return (
    <div className="escrita" role="status" aria-label={palabra} data-inicial={inicial}>
      <Arte id={palabra} className="escrita-arte" />
      <span className="escrita-letras lee">
        {dividirSilabas(palabra).map((s, i) => {
          const desde = van;
          van += s.length;
          return <span key={i} style={{ color: i % 2 ? 'var(--color-silaba-b)' : 'var(--color-silaba-a)' }}>{desde ? s : <><b>{s.slice(0, corte)}</b>{s.slice(corte)}</>}</span>;
        })}
      </span>
    </div>
  );
}
/** Palabra en turno cuando se forman varias seguidas. */
export function palabraEn(reto: RetoArcade, hechos: number) {
  let desde = 0;
  for (const [n, p] of (reto.palabras ?? []).entries()) {
    if (hechos < desde + p.silabas.length || n === reto.palabras!.length - 1) return { ...p, desde, n, fin: hechos === desde + p.silabas.length };
    desde += p.silabas.length;
  }
  return null;
}

/** Monta un minijuego de canvas y lo conecta con la voz, las pistas y el marcador. */
/** Juegos donde rozar algo de más es parte de moverse. */
export const DE_CONTROL = new Set<string>(['corredor', 'serpiente', 'corta', 'pastel', 'torre']);

export function Arcade({ reto, autoLee, onAcierto }: PropsJuego<'arcade'>) {
  const p = usePerfil()!;
  const caso = useCaso();
  const [hechos, setHechos] = useState(0);
  const paso = Math.min(hechos, reto.cuantos - 1);
  const enTurno = palabraEn(reto, hechos);
  const arma = enTurno?.texto;
  const [vista, setVista] = useState<{ w: string; k: number } | null>(null);
  const reloj = useRef<ReturnType<typeof setTimeout>>(undefined);
  const ensena = useCallback((w: string) => { clearTimeout(reloj.current); setVista((v) => ({ w, k: (v?.k ?? 0) + 1 })); reloj.current = setTimeout(() => setVista(null), 2300); }, []);
  useEffect(() => () => clearTimeout(reloj.current), []);
  const repite = useMemo<Dicho[]>(() => (arma ? [{ voz: autoLee || reto.frase ? arma : 'Mira el dibujo. Junta las sílabas en orden' }] : reto.pide ? [{ voz: autoLee || reto.dicta ? reto.pide[paso] : 'Lee la palabra del dibujo' }] : reto.repite), [reto, paso, autoLee, arma]);
  const { fallos, fallo, ayuda: ayudaYa, alPrimero } = useIntentos(repite);
  // Con diez aciertos por juego, la pista se apaga cuando vuelve a salir bien
  const [desde, setDesde] = useState(0); const ayuda = ayudaYa && fallos - desde >= 2;
  /** Tras cada error el juego descansa: tocar sin pensar es más lento que escuchar. Donde todo se mueve no, porque se perdería el control. */
  const pausa = useRef(0); const seguidos = useRef(0);
  const avisos = useRef({ fallos, fallo, alPrimero, onAcierto, autoLee });
  avisos.current = { fallos, fallo, alPrimero, onAcierto, autoLee };

  const juego = useMemo(() => {
    const j = crearJuego(reto, {
      bien: (q: Carga, n: number) => {
        setHechos(n); setDesde(avisos.current.fallos); seguidos.current = 0;
        const sig = reto.pide?.[n];
        const dice: Dicho[] = reto.juego === 'melodia' ? [{ pausa: 420 }, { voz: n < reto.cuantos ? '¡Bien! Ahora con una nota más' : '¡Qué buen oído!' }] : q.t && !/[★●▲]/.test(q.t) ? (reto.claves[0]?.startsWith('f:') ? reto.repite : [{ voz: q.t }]) : q.arte ? [{ voz: q.arte }] : [];
        const antes = palabraEn(reto, n - 1);
        if (q.arte && reto.juego !== 'olla') ensena(q.arte);
        if (antes && n === antes.desde + antes.silabas.length) {
          // Palabra completa: se oye entera y luego se pide la siguiente
          const otra = palabraEn(reto, n);
          const mas = otra && n < reto.cuantos;
          void decir([...dice, { pausa: 200 }, { voz: antes.texto }, ...(mas ? [{ pausa: 350 }, { voz: reto.frase ? 'Ahora forma la frase:' : avisos.current.autoLee ? 'Ahora forma la palabra:' : 'Mira el dibujo. Junta las sílabas en orden' }, ...(avisos.current.autoLee || reto.frase ? [{ voz: otra.texto }] : [])] : [])]);
        } else void decir(sig ? [...dice, { pausa: reto.dicta ? 160 : 350 }, { voz: 'Ahora busca:' }, ...(avisos.current.autoLee || reto.dicta ? [{ voz: sig }] : [{ voz: 'la palabra del dibujo' }])] : dice);
      },
      mal: (q: Carga) => { seguidos.current++; if (!DE_CONTROL.has(reto.juego)) pausa.current = performance.now() + Math.min(2200, 500 + seguidos.current * 500); if (q.arte) ensena(q.arte); avisos.current.fallo(q.arte && reto.juego !== 'olla' ? [{ voz: q.arte }, { pausa: 200 }] : undefined); },
      elige: (q: Carga) => { if (q.arte) { ensena(q.arte); void decir(q.arte); } },
      fin: () => avisos.current.onAcierto(avisos.current.alPrimero, avisos.current.fallos),
    }, { avatar: p.avatar, caso, semilla: p.reloj * 7 + Object.keys(p.lecciones).length + reto.lema.charCodeAt(0) });
    if (import.meta.env.DEV) Object.assign(window, { __juego: j });
    return j;
  }, [reto]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { juego.ayuda = ayuda; }, [juego, ayuda]);
  useEffect(() => sueltaJuego, []);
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
      onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); juego.tocado = true; reposo(); if (performance.now() > pausa.current) juego.abajo(...punto(e)); }}
      onPointerMove={(e) => juego.mueve(...punto(e))}
      onPointerUp={(e) => juego.arriba(...punto(e))}
      onPointerCancel={(e) => juego.arriba(...punto(e))}>
      <EscenaCanvas escena={juego} className="absolute inset-0" />
      {vista && <Escrita key={vista.k} palabra={vista.w} inicial={reto.lema} />}
      <div className={`arcade-marca ${vista ? 'cede' : ''}`}>
        {enTurno && reto.frase ? (
          <button type="button" className="carta flex max-w-full items-center gap-2 px-3 py-1" data-frase aria-label={`Escuchar ${enTurno.texto}`} onPointerDown={(e) => e.stopPropagation()} onClick={() => { fx.toque(); void decir(enTurno.texto); }}>
            <Arte key={enTurno.n} id={enTurno.arte!} className="a-brotar h-12 w-12 shrink-0" />
            <span className="flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-0.5">{enTurno.silabas.map((b, k) => { const i = enTurno.desde + k; return <span key={i} className={`lee flex h-7 items-center justify-center rounded-lg px-1.5 text-[17px] leading-none ${i < hechos ? 'a-brotar' : ''}`} style={{ minWidth: 26, background: i < hechos ? '#fff3c4' : '#e9e4f7', boxShadow: i === hechos ? 'inset 0 0 0 3px #ffb02e' : undefined }}>{i < hechos || (ayuda && i === hechos) ? <Palabra texto={b} /> : ' '}</span>; })}</span>
          </button>
        ) : enTurno ? (
          <button type="button" className="carta flex items-center gap-2 px-3 py-1" aria-label={`Escuchar ${enTurno.texto}`} onPointerDown={(e) => e.stopPropagation()} onClick={() => { fx.toque(); void decir(enTurno.texto); }}>
            <Arte key={enTurno.n} id={enTurno.texto} className="a-brotar h-12 w-12" />
            {enTurno.silabas.map((b, k) => { const i = enTurno.desde + k; return <span key={i} className={`lee flex h-11 min-w-10 items-center justify-center rounded-xl px-2 text-2xl ${i < hechos ? 'a-brotar' : ''}`} style={{ background: i < hechos ? '#fff3c4' : '#e9e4f7', color: k % 2 ? 'var(--color-silaba-b)' : 'var(--color-silaba-a)', boxShadow: i === hechos ? 'inset 0 0 0 3px #ffb02e' : undefined }}>{i < hechos || ayuda ? caso(b) : ' '}</span>; })}
            <span className="ml-1 text-lg opacity-70">{enTurno.n + 1}/{reto.palabras!.length}</span>
          </button>
        ) : (
          <div className="arcade-cuenta flex items-center rounded-full bg-tinta/60 px-3 py-1.5" aria-label={`${hechos} de ${reto.cuantos}`}>
            {reto.dicta && hechos < reto.cuantos && <button type="button" key={hechos} className="a-brotar mr-1 flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-uva" aria-label="Escuchar la sílaba" onPointerDown={(e) => e.stopPropagation()} onClick={() => { fx.toque(); void decir(reto.pide![paso]); }}><IcBocina className="h-8 w-8" /></button>}
            {reto.pide && !reto.dicta && hechos < reto.cuantos && <span key={hechos} className="a-brotar flex items-center gap-2 rounded-2xl bg-white px-2 py-0.5"><Arte id={reto.pide[paso]} className="h-12 w-12" />{ayuda && <span className="text-2xl"><Palabra texto={reto.pide[paso]} /></span>}</span>}
            {(!reto.pide || reto.dicta) && reto.juego !== 'melodia' && ayuda && <span className="lee a-brotar flex h-11 min-w-11 items-center justify-center rounded-xl bg-white px-2 text-2xl text-silaba-a">{caso(reto.dicta ? reto.pide![paso] : reto.lema)}</span>}
            <span className="arcade-estrellas">{Array.from({ length: reto.cuantos }, (_, i) => <svg key={i} viewBox="0 0 24 24" className={`${reto.cuantos > 7 ? 'chica' : ''} ${i < hechos ? 'a-brotar' : ''}`} aria-hidden><path d="M12 1.500l3.200 6.700 7.300 1-5.300 5.100 1.300 7.300L12 18.100l-6.500 3.500 1.300-7.300L1.500 9.200l7.300-1z" fill={i < hechos ? '#ffd84a' : 'rgba(255,255,255,.3)'} /></svg>)}</span>
          </div>
        )}
      </div>
    </div>
  );
}
