import { anota } from '../core/reporte';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { fx } from '../audio/efectos';
import { musica } from '../audio/musica';
import { decir, useHabla } from '../audio/voz';
import { crearExamen, crearSalto, EXAMENES, examenAbierto, examenPorId, PARA_SALTAR, PREGUNTAS, TROPIEZOS, type Examen as TExamen, type Pregunta } from '../core/examenes';
import { EXTRA_DIARIO, guardarYa, puedeEntrenar, REGALO, useEstado, usePerfil } from '../core/estado';
import { tacto } from '../core/haptica';
import { MISIONES, misionPorId, type Mision as TMision } from '../core/numeros';
import { UNIDADES } from '../data/curriculo';
import { Constructor, Perdida } from '../games/Constructor';
import { Detective } from '../games/Detective';
import { Numeros } from '../games/Numeros';
import { Teatro } from '../games/Teatro';
import { Trazo } from '../games/Trazo';
import { useDespues } from '../games/comun';
import { Aire } from '../scenes/Aire';
import { temaPorId } from '../scenes/temas';
import { Acceso } from '../ui/Acceso';
import { Arte } from '../ui/Arte';
import { Boton, BotonAtras, BotonSostener, chispear } from '../ui/basicos';
import { Compa } from '../ui/Compa';
import { Avatar } from '../ui/Figura';
import { Hud, Titulo } from '../ui/Hud';
import { IcBocina, IcCandado, IcCheck, IcPlay, Moneda } from '../ui/iconos';
import { Medalla } from '../ui/Medalla';
import { atras, ir, reemplazar, useNav } from '../ui/nav';
import { useVentana } from '../ui/util';

const misionAbierta = (hechas: Record<string, number> | undefined, i: number, exploracion: boolean) => exploracion || i === 0 || !!hechas?.[MISIONES[i].id] || !!hechas?.[MISIONES[i - 1].id];
const FONDO = 'radial-gradient(circle at 50% -10%, #5a7af0, #3a3aa8 52%, #221a66)';

/** Casa de las misiones de números y de los exámenes con medalla. */
export function Misiones({ lado = 'numeros' }: { lado?: 'numeros' | 'examenes' }) {
  const p = usePerfil()!; const exploracion = useEstado((s) => s.ajustes.exploracion); const [vista, setVista] = useState(lado); const { w, h } = useVentana(); const ancho = w > h;
  const [pide, setPide] = useState<TExamen | null>(null); const caja = useRef<HTMLDivElement>(null); const actual = useRef<HTMLButtonElement>(null);
  useEffect(() => { musica('mapa'); }, []);
  useEffect(() => { void decir(vista === 'numeros' ? 'Elige una misión de números' : 'Con un examen ganas una medalla de oro', true); caja.current?.scrollTo(0, 0); actual.current?.scrollIntoView({ block: 'center' }); }, [vista]);
  const toca = vista === 'numeros' ? MISIONES.findIndex((m) => !p.misiones?.[m.id]) : -1;
  const pestaña = (v: typeof vista, arte: string, t: string) => (
    <button type="button" role="tab" aria-selected={vista === v} data-lado={v} onClick={() => { fx.boton(); useNav.setState({ ruta: { p: 'misiones', lado: v } }); setVista(v); }} className="flex min-h-16 flex-1 items-center justify-center gap-2 rounded-t-[22px] px-2 text-[clamp(1rem,4.4vmin,1.5rem)] font-bold transition-colors" style={{ background: vista === v ? '#fff6e0' : 'rgba(255,255,255,.18)', color: vista === v ? '#33265e' : '#fff' }}><Arte id={arte} vivo={vista === v} className="h-12 w-12 shrink-0" />{t}</button>
  );
  return (
    <main className="absolute inset-0 flex flex-col overflow-hidden" style={{ background: FONDO }}>
      <Hud izquierda={<BotonAtras onClick={() => { if (!atras()) ir({ p: 'mapa' }, true); }} />} titulo={<Titulo className={ancho ? '' : 'hidden'}>Misiones</Titulo>} />
      <div role="tablist" className="relative mx-auto mt-2 flex w-full max-w-[1100px] shrink-0 gap-2 px-3">{pestaña('numeros', 'bloques', 'Números')}{pestaña('examenes', 'premio', 'Exámenes')}</div>
      <div className="relative mx-auto min-h-0 w-full max-w-[1100px] flex-1 px-3"><div ref={caja} className="sin-barra h-full overflow-y-auto rounded-b-none bg-[#fff6e0] p-[clamp(10px,2.2vmin,20px)]" style={{ paddingBottom: 'max(24px, var(--s-abajo))' }}>
        <div key={vista} className="grid gap-[clamp(10px,2vmin,18px)]" style={{ gridTemplateColumns: `repeat(auto-fill, minmax(min(${ancho ? 220 : 148}px, 100%), 1fr))` }}>
          {vista === 'numeros' ? MISIONES.map((m, i) => {
            const abierta = misionAbierta(p.misiones, i, exploracion); const veces = p.misiones?.[m.id] ?? 0;
            return (
              <button key={m.id} ref={i === toca ? actual : undefined} type="button" data-mision={m.id} aria-label={`${m.nombre}${abierta ? '' : '. Cerrada'}`} className={`a-brotar relative flex flex-col items-center gap-1 rounded-[24px] p-2.5 text-white transition-transform active:scale-95 ${i === toca ? 'a-brillar' : ''}`}
                style={{ height: 'clamp(150px, 27vmin, 210px)', animationDelay: `${Math.min(i, 8) * 35}ms`, background: `linear-gradient(${m.color}, color-mix(in srgb, ${m.color}, #1d1650 42%))`, boxShadow: '0 6px 0 rgba(40,20,90,.28)', filter: abierta ? undefined : 'grayscale(.7) brightness(.9)' }}
                onClick={() => { if (!abierta) { fx.suave(); return void decir('Primero termina la misión anterior'); } fx.pop(); tacto.leve(); void decir(m.nombre); setTimeout(() => ir({ p: 'mision', id: m.id, vuelta: 0 }), 260); }}>
                <span className="absolute left-2 top-2 flex h-9 min-w-9 items-center justify-center rounded-full bg-white/90 px-1.5 text-lg font-bold" style={{ color: m.color }}>{i + 1}</span>
                <Arte id={m.icono} vivo={abierta} className="min-h-0 w-full flex-1" />
                <span className="flex min-h-[2.4em] items-center text-center text-[clamp(14px,2.5vmin,19px)] font-bold leading-[1.15]">{m.nombre}</span>
                {!veces && abierta && <span className="absolute right-2 top-2 flex items-center rounded-full bg-tinta/55 pr-2 text-base font-bold"><Moneda tipo="plata" className="h-8 w-8" />{REGALO.mision}</span>}
                {!!veces && <span className="absolute right-2 top-2 flex h-9 w-9 items-center justify-center rounded-full bg-hoja"><IcCheck className="h-6 w-6" /></span>}
                {!abierta && <span className="absolute inset-0 m-auto flex h-14 w-14 items-center justify-center rounded-full bg-tinta/80"><IcCandado className="h-8 w-8" /></span>}
              </button>
            );
          }) : EXAMENES.map((e, i) => {
            const abierto = examenAbierto(p, e, exploracion); const medalla = p.medallas?.[e.id];
            return (
              <button key={e.id} type="button" data-examen={e.id} aria-label={`Examen: ${e.nombre}${medalla ? '. Con medalla' : abierto ? '' : '. Cerrado'}`} className="a-brotar relative flex flex-col items-center gap-1 rounded-[24px] p-2.5 transition-transform active:scale-95" style={{ height: 'clamp(160px, 29vmin, 220px)', animationDelay: `${Math.min(i, 8) * 35}ms`, background: medalla ? 'linear-gradient(#fff3c0, #ffd260)' : '#fff', boxShadow: `0 6px 0 rgba(120,80,30,.25), inset 0 0 0 5px ${medalla ? '#e8a81a' : e.color}`, filter: abierto ? undefined : 'grayscale(.8) opacity(.75)' }}
                onClick={() => { if (!abierto) { fx.suave(); return void decir(e.lectura ? 'Este examen se abre cuando termines su mundo' : 'Este examen se abre cuando termines sus misiones'); } fx.desbloqueo(); void decir([{ voz: e.nombre }, { voz: 'Llama a tus papás para empezar el examen' }]); setPide(e); }}>
                {medalla ? <Medalla icono={e.icono} brilla className="min-h-0 flex-1" /> : <span className="relative min-h-0 w-full flex-1"><Arte id={e.icono} vivo={abierto} className="h-full w-full" /></span>}
                <span className="flex min-h-[2.4em] items-center text-center text-[clamp(14px,2.5vmin,19px)] font-bold leading-[1.15]">{e.nombre}</span>
                {!abierto && <span className="absolute inset-0 m-auto flex h-14 w-14 items-center justify-center rounded-full bg-tinta/80 text-white"><IcCandado className="h-8 w-8" /></span>}
              </button>
            );
          })}
        </div>
      </div></div>
      {pide && <Acceso motivo={`Escribe tu PIN para empezar el examen «${pide.nombre}». Son ${PREGUNTAS} preguntas cortas.`} onCerrar={() => setPide(null)} onListo={() => { const e = pide; setPide(null); ir({ p: 'examen', id: e.id, vuelta: 0 }); }} />}
    </main>
  );
}

/** Tablero común de misiones y exámenes: una pregunta a la vez, sin castigo por equivocarse. */
function Ronda({ preguntas, cielo, examen, onFin }: { preguntas: Pregunta[]; cielo: string; examen?: boolean; onFin: (alPrimero: boolean[]) => void }) {
  const p = usePerfil()!; const tema = temaPorId(p.tema); const [n, setN] = useState(0); const [celebra, setCelebra] = useState(false); const habla = useHabla((s) => s.si); const despues = useDespues(); const res = useRef<boolean[]>([]); const saltando = useRef(false);
  const q = preguntas[n];
  useEffect(() => { musica('leccion'); useNav.setState({ guardia: () => true }); return () => useNav.setState({ guardia: null }); }, []);
  useEffect(() => { saltando.current = false; anota(`${examen ? 'examen' : 'misión'}: ${q.r.consigna}`); if (import.meta.env.DEV) Object.assign(window, { __pregunta: q, __reto: q.r, __paso: n, __fase: 'juego' }); const t = setTimeout(() => void decir(q.r.consigna, true), n ? 250 : 700); return () => clearTimeout(t); }, [q, n]);
  const acierto = useCallback((bien: boolean) => {
    if (saltando.current) return; saltando.current = true; res.current[n] = bien; fx.acierto(n); tacto.exito(); setCelebra(true); if (import.meta.env.DEV) Object.assign(window, { __fase: 'fiesta' });
    if (q.t === 'lee') useEstado.getState().anotar(q.r.claves, bien);
    chispear(innerWidth / 2, innerHeight * 0.45, 26, { f: 'estrella', vel: 380, tam: 10, g: 320 });
    despues(q.t === 'lee' ? 1000 : 700, () => { setCelebra(false); if (n + 1 < preguntas.length) setN(n + 1); else onFin(res.current); });
  }, [n, q, preguntas.length, despues, onFin]);
  useEffect(() => { if (import.meta.env.DEV) Object.assign(window, { __gana: (b = true) => acierto(b) }); }, [acierto]);
  const juego = { tema, autoLee: !examen, onAcierto: acierto };
  return (
    <main className="absolute inset-0 flex flex-col overflow-hidden" data-ronda={examen ? 'examen' : 'mision'} style={{ background: cielo }}>
      <Aire aire={tema.aire} />
      <header className="relative z-10 flex shrink-0 items-center gap-3 px-3" style={{ paddingTop: 'max(8px, var(--s-arriba))', paddingLeft: 'max(12px, var(--s-izq))', paddingRight: 'max(12px, var(--s-der))' }}>
        <BotonSostener onListo={() => { if (!atras()) ir({ p: 'mapa' }, true); }} onCorto={() => void decir('Si quieres salir, deja tu dedo en el botón')} />
        <div className="flex h-9 flex-1 items-center gap-1.5 rounded-full bg-tinta/45 px-2.5" role="progressbar" aria-valuemin={0} aria-valuemax={preguntas.length} aria-valuenow={n}>{preguntas.map((_, i) => <span key={i} className={`h-4 flex-1 rounded-full transition-colors duration-500 ${i < n || (i === n && celebra) ? 'bg-miel shadow-[inset_0_2px_0_rgba(255,255,255,.6)]' : i === n ? 'bg-white/70' : 'bg-white/25'}`} />)}</div>
        <span className="h-[72px] w-[60px] shrink-0"><Avatar id={p.avatar} vivo pose={celebra ? 'brinca' : 'quieto'} cabe className="h-full w-full" /></span>
        <button type="button" className="relative h-[76px] w-[64px] shrink-0" aria-label="Escuchar otra vez" onClick={() => { fx.toque(); void decir(q.r.consigna); }}><Compa animo={celebra ? 'celebra' : habla ? 'habla' : 'calma'} className="h-full w-full" /><span className="absolute -right-1 top-0 flex h-8 w-8 items-center justify-center rounded-full bg-white text-uva shadow-md"><IcBocina className="h-5 w-5" /></span></button>
      </header>
      <section key={n} className="a-entrar relative z-10 mx-auto min-h-0 w-full max-w-[1100px] flex-1 px-[clamp(12px,2.4vw,28px)] py-[clamp(6px,1.8vmin,18px)]" data-modo={q.t === 'num' ? q.r.m : q.r.modo} style={{ paddingBottom: 'max(14px, var(--s-abajo))', opacity: celebra ? 0.35 : 1, transition: 'opacity .3s', pointerEvents: celebra ? 'none' : undefined }}>
        {q.t === 'num' ? <Numeros r={q.r} tema={tema} onAcierto={acierto} /> : q.r.modo === 'detective' ? <Detective reto={q.r} {...juego} /> : q.r.modo === 'constructor' ? <Constructor reto={q.r} {...juego} /> : q.r.modo === 'perdida' ? <Perdida reto={q.r} {...juego} /> : q.r.modo === 'teatro' ? <Teatro reto={q.r} {...juego} /> : <Trazo reto={q.r} {...juego} />}
      </section>
    </main>
  );
}

const lluvia = (c: string[]) => { for (let i = 0; i < 6; i++) chispear((innerWidth * (i + 0.5)) / 6, innerHeight * 0.3, 14, { f: 'estrella', vel: 320, tam: 9, g: 380, c }); };
function Rayos({ c, children }: { c: string; children: React.ReactNode }) {
  return (
    <main className="absolute inset-0 flex items-center justify-center overflow-hidden p-3" style={{ background: FONDO }}>
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[170vmax] w-[170vmax] opacity-35" style={{ transform: 'translate(-50%,-50%)' }}><div className="h-full w-full" style={{ animation: 'girar 26s linear infinite', background: `repeating-conic-gradient(${c} 0 9deg, transparent 9deg 20deg)`, maskImage: 'radial-gradient(circle, #000 8%, transparent 58%)' }} /></div>
      <div className="relative flex max-h-full flex-col items-center gap-[2.2vmin] text-center" data-premio="listo">{children}</div>
    </main>
  );
}

export function Mision({ id }: { id: string }) {
  const m = misionPorId(id)!; const preguntas = useMemo<Pregunta[]>(() => m.retos(Math.random).map((r) => ({ t: 'num', r })), [m]); const [plata, setPlata] = useState<number | null>(null);
  const fin = useCallback(() => { const g = useEstado.getState().completarMision(id); void guardarYa(); setPlata(g); }, [id]);
  if (plata !== null) return <Logro m={m} plata={plata} />;
  return <Ronda preguntas={preguntas} cielo={`linear-gradient(color-mix(in srgb, ${m.color}, #fff 18%), color-mix(in srgb, ${m.color}, #1d1650 45%))`} onFin={fin} />;
}
function Logro({ m, plata }: { m: TMision; plata: number }) {
  const p = usePerfil()!; const i = MISIONES.indexOf(m); const sig = MISIONES[i + 1];
  useEffect(() => { fx.fanfarria(); tacto.exito(); const t = setTimeout(() => { if (plata) fx.plata(); lluvia(['#e8eefc', '#fff', '#ffd84a']); void decir(plata > 1 ? '¡Misión cumplida! Ganaste tres monedas de plata' : plata ? '¡Misión cumplida! Ganaste una moneda de plata' : '¡Misión cumplida! Mañana habrá más monedas'); }, 450); return () => clearTimeout(t); }, [plata]);
  return (
    <Rayos c="#dfe8ff">
      <h1 className="titulo-mago a-brotar text-[clamp(1.9rem,8vmin,4.2rem)] leading-tight">¡Misión cumplida!</h1>
      <div className="flex items-end justify-center gap-[3vmin]"><Avatar id={p.avatar} vivo pose="brinca" cabe className="h-[30vmin] w-[26vmin]" />{plata > 0 ? <div className="a-moneda" style={{ width: 'min(30vmin,190px)' }}><Moneda tipo="plata" className="h-auto w-full drop-shadow-2xl" /></div> : <Arte id={m.icono} vivo className="h-[28vmin] w-[28vmin]" />}</div>
      <div className="carta px-6 py-2 text-[clamp(1.1rem,4vmin,1.7rem)] font-semibold">{plata ? `+${plata} de plata` : `Hoy ya ganaste ${EXTRA_DIARIO} monedas por practicar`}</div>
      <div className="flex flex-wrap items-center justify-center gap-4 pt-1">
        <Boton color="crema" onClick={() => { if (!atras()) ir({ p: 'misiones' }, true); }}>Misiones</Boton>
        <Boton color="azul" onClick={() => reemplazar({ p: 'mision', id: m.id, vuelta: Date.now() })}>Otra vez</Boton>
        {sig && <Boton color="verde" className="a-latir" onClick={() => reemplazar({ p: 'mision', id: sig.id, vuelta: Date.now() })}><IcPlay className="h-8 w-8" />Siguiente</Boton>}
      </div>
    </Rayos>
  );
}

export function Examen({ id }: { id: string }) {
  const e = examenPorId(id)!; const preguntas = useMemo(() => crearExamen(id), [id]); const [fin, setFin] = useState<{ aciertos: number; medalla: boolean; oro: number } | null>(null);
  const acaba = useCallback((r: boolean[]) => { const aciertos = r.filter(Boolean).length; const aprobado = aciertos >= preguntas.length - TROPIEZOS; const { medalla, oro } = useEstado.getState().calificar(id, aciertos, aprobado); void guardarYa(); setFin({ aciertos, medalla, oro }); }, [id, preguntas.length]);
  if (fin) return <Resultado e={e} total={preguntas.length} {...fin} />;
  return <Ronda preguntas={preguntas} examen cielo={`linear-gradient(color-mix(in srgb, ${e.color}, #fff 22%), color-mix(in srgb, ${e.color}, #1d1650 52%))`} onFin={acaba} />;
}
function Resultado({ e, total, aciertos, medalla, oro }: { e: TExamen; total: number; aciertos: number; medalla: boolean; oro: number }) {
  const p = usePerfil()!;
  useEffect(() => {
    fx.fanfarria(); tacto.exito();
    const t = setTimeout(() => { if (medalla) { fx.oro(); lluvia(['#ffd84a', '#fff3a8', '#ffb02e']); } void decir(medalla ? (oro ? '¡Ganaste la medalla de oro! Y también una moneda de oro' : '¡Ganaste la medalla de oro!') : '¡Muy buen esfuerzo! Practica un poquito más y vuelve a intentarlo'); }, 500);
    return () => clearTimeout(t);
  }, [medalla, oro]);
  return (
    <Rayos c={medalla ? '#ffd84a' : '#a8c8ff'}>
      <h1 className="titulo-mago a-brotar text-[clamp(1.8rem,7.6vmin,4rem)] leading-tight">{medalla ? '¡Medalla de oro!' : '¡Muy buen esfuerzo!'}</h1>
      <div className="flex items-end justify-center gap-[4vmin]"><Avatar id={p.avatar} vivo pose={medalla ? 'brinca' : 'quieto'} cabe className="h-[30vmin] w-[26vmin]" />{medalla ? <Medalla icono={e.icono} brilla className="a-moneda h-[42vmin]" /> : <Compa animo="celebra" className="h-[30vmin]" />}</div>
      <div className="carta px-6 py-2 text-[clamp(1.05rem,3.8vmin,1.6rem)] font-semibold" data-aciertos={aciertos}><span className="flex items-center justify-center gap-2">{e.nombre}: {aciertos} de {total}{oro > 0 && <><Moneda tipo="oro" className="h-9 w-9" />+1</>}</span>{!medalla && <span className="block text-[clamp(.95rem,3vmin,1.2rem)] font-medium text-tinta/75">La medalla se gana con {total - TROPIEZOS} a la primera.</span>}</div>
      <div className="flex flex-wrap items-center justify-center gap-4 pt-1">
        <Boton color="crema" onClick={() => { if (!atras()) ir({ p: 'misiones', lado: 'examenes' }, true); }}>{medalla ? '¡Gracias!' : 'Salir'}</Boton>
        {!medalla && <Boton color="verde" className="a-latir" onClick={() => reemplazar({ p: 'examen', id: e.id, vuelta: Date.now() })}>Otra vez</Boton>}
      </div>
    </Rayos>
  );
}

/** Prueba para saltar a un mundo que todavía está cerrado. Si no sale, no pasa nada: se practica y se intenta otra vez. */
export function Salto({ n }: { n: number }) {
  const u = UNIDADES[n - 1]; const preguntas = useMemo(() => crearSalto(n), [n]); const [bien, setBien] = useState<number | null>(null);
  const acaba = useCallback((r: boolean[]) => { const x = r.filter(Boolean).length; if (x >= PARA_SALTAR) useEstado.getState().abrirMundo(n); void guardarYa(); setBien(x); }, [n]);
  if (bien !== null) return <FinSalto n={n} bien={bien} total={preguntas.length} />;
  return <Ronda preguntas={preguntas} examen cielo={`linear-gradient(color-mix(in srgb, ${u.colores.acento}, #fff 22%), color-mix(in srgb, ${u.colores.acento}, #1d1650 52%))`} onFin={acaba} />;
}
function FinSalto({ n, bien, total }: { n: number; bien: number; total: number }) {
  const p = usePerfil()!; const u = UNIDADES[n - 1]; const abre = bien >= PARA_SALTAR;
  useEffect(() => { fx.fanfarria(); tacto.exito(); const t = setTimeout(() => { if (abre) { fx.desbloqueo(); lluvia(['#ffd84a', '#fff3a8', '#8ff0ff']); } void decir(abre ? '¡Lo lograste! Se abrió un mundo nuevo' : '¡Muy buen esfuerzo! Practica un poquito más y vuelve a intentarlo'); }, 500); return () => clearTimeout(t); }, [abre]);
  return (
    <Rayos c={abre ? '#ffd84a' : '#a8c8ff'}>
      <h1 className="titulo-mago a-brotar text-[clamp(1.8rem,7.6vmin,4rem)] leading-tight">{abre ? '¡Mundo abierto!' : '¡Muy buen esfuerzo!'}</h1>
      <div className="flex items-end justify-center gap-[4vmin]"><Avatar id={p.avatar} vivo pose={abre ? 'brinca' : 'quieto'} cabe className="h-[30vmin] w-[26vmin]" />{abre ? <Arte id={u.icono} vivo className="a-moneda h-[36vmin] w-[36vmin]" /> : <Compa animo="celebra" className="h-[30vmin]" />}</div>
      <div className="carta px-6 py-2 text-[clamp(1.05rem,3.8vmin,1.6rem)] font-semibold" data-aciertos={bien}>{abre ? `${n}. ${u.nombre}` : `${bien} de ${total}. Con ${PARA_SALTAR} a la primera se abre.`}</div>
      <div className="flex flex-wrap items-center justify-center gap-4 pt-1">
        <Boton color="crema" onClick={() => ir({ p: 'mapa' }, true)}>Mapa</Boton>
        {abre ? <Boton color="verde" className="a-latir" onClick={() => { useNav.setState({ pila: [{ p: 'mapa' }] }); reemplazar({ p: 'mundo', n }); }}><IcPlay className="h-8 w-8" />¡Vamos!</Boton>
          : puedeEntrenar(p) && <Boton color="verde" className="a-latir" onClick={() => reemplazar({ p: 'leccion', id: 'entreno', vuelta: Date.now() })}><Arte id="pesa" className="h-10 w-10" />Entrenar</Boton>}
      </div>
    </Rayos>
  );
}
