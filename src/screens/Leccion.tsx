import { anota } from '../core/reporte';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { fx } from '../audio/efectos';
import { musica } from '../audio/musica';
import { decir, useHabla } from '../audio/voz';
import { ESTRELLAS, estrellasDe, guardarYa, leccionEntreno, leeSola, perfilActivo, siguienteLeccion, tocaEntrenar, useEstado, type ResultadoLeccion } from '../core/estado';
import { tacto } from '../core/haptica';
import { crearRetos, type Dicho, type Reto } from '../core/retos';
import { leccionPorId, UNIDADES } from '../data/curriculo';
import type { Leccion as TLeccion } from '../data/tipos';
import { Constructor, Perdida } from '../games/Constructor';
import { Detective } from '../games/Detective';
import { Arcade, DE_CONTROL } from '../games/Arcade';
import { Fusion } from '../games/Fusion';
import { Parejas } from '../games/Parejas';
import { Repaso } from '../games/Repaso';
import { Teatro } from '../games/Teatro';
import { Trazo } from '../games/Trazo';
import { useDespues } from '../games/comun';
import { temaPorId, type InfoTema } from '../scenes/temas';
import { modeloDe } from '../ui/figuras';
import { Lienzo3D } from '../tres/Lienzo3D';
import { hay3D } from '../tres/nucleo';
import { crearAventura } from '../tres/temas3';
import { Arte } from '../ui/Arte';
import { Boton, BotonSostener, chispear } from '../ui/basicos';
import { Compa } from '../ui/Compa';
import { IcAdelante, IcBocina, IcPlay, Moneda } from '../ui/iconos';
import { atras, ir, reemplazar, useNav } from '../ui/nav';
import { Palabra, useCaso } from '../ui/Texto';

/** Con lectura autónoma, la consigna no dice la respuesta: el niño la lee. */
function consignaDe(r: Reto, autoLee: boolean): Dicho[] {
  if (autoLee) return r.consigna;
  switch (r.modo) {
    case 'arcade': return r.frase ? r.consigna : r.palabras ? [{ voz: 'Mira el dibujo. Junta las sílabas en orden' }] : r.pide ? [r.consigna[0]] : r.consigna;
    case 'constructor': return [{ voz: 'Construye el nombre de este dibujo' }];
    case 'perdida': return [{ voz: 'Se perdió una sílaba. Lee y encuéntrala' }];
    case 'detective': return r.muestra?.arte ? [{ voz: '¿Dónde está escrito el nombre de este dibujo?' }] : r.consigna;
    default: return r.consigna;
  }
}
/** Lo que se dice al acertar, para reforzar la lectura. */
function refuerzo(r: Reto): Dicho[] {
  switch (r.modo) {
    case 'constructor': case 'perdida': return [{ voz: `¡${r.palabra}!` }];
        case 'detective': case 'trazo': return r.repite.filter((d) => !('pausa' in d)).slice(0, 1);
    default: return [];
  }
}

export function Leccion({ id }: { id: string }) {
  const inicio = useRef(perfilActivo(useEstado.getState())!);
  const p0 = inicio.current;
  const libre = id === 'entreno';
  const l = useMemo(() => (libre ? leccionEntreno(p0) : leccionPorId(id)!), [libre, id, p0]);
  const tema = temaPorId(p0.tema);
  const retos = useMemo(() => crearRetos(l, p0.dominio, p0.reloj, Math.random, { veces: libre ? p0.entreno?.veces : p0.lecciones[l.id]?.veces, recientes: p0.juegos }), [l, p0, libre]);
  const escena = useMemo(() => (hay3D() ? crearAventura(tema.id, retos.length, p0.reloj, modeloDe(p0.avatar)) : null), [tema, retos, p0]);
  const autoLee = leeSola(p0, l.unidad);
  const [fase, setFase] = useState<'presenta' | 'juego' | 'final' | 'premio'>('presenta');
  const [n, setN] = useState(0);
  const [otra, setOtra] = useState(-1);
  const [resultado, setResultado] = useState<ResultadoLeccion | null>(null);
  const [letrero, setLetrero] = useState<{ t: string; clase?: string; k: number } | null>(null);
  const [saltable, setSaltable] = useState(false);
  const [celebra, setCelebra] = useState(false);
  const habla = useHabla((s) => s.si);
  const despues = useDespues();
  const saltando = useRef(false);
  const fin = useRef(false);
  /** Aciertos y errores de toda la lección: de aquí salen las estrellas. */
  const cuenta = useRef({ bien: 0, mal: 0 });

  useEffect(() => {
    if (!escena) return;
    let k = 0;
    escena.alLetrero = (t) => setLetrero(t && { ...t, k: ++k });
    escena.alDecir = (t) => void decir(t, true);
    return () => { escena.alLetrero = escena.alDecir = () => undefined; escena.fuera(); };
  }, [escena]);
  const premiar = useCallback(() => { if (fin.current) return; fin.current = true; setLetrero(null); fx.fanfarria(); setFase('premio'); }, []);
  const terminar = useCallback(() => {
    setFase('final');
    setCelebra(true);
    if (!escena) return despues(1800, premiar);
    escena.alAcabar = premiar;
    escena.terminar();
    despues(3500, () => setSaltable(true));
    // Nadie se queda atorado si algo falla en el camino
    despues(75000, premiar);
  }, [escena, despues, premiar]);
  const jugando = fase === 'juego' && retos[n].modo === 'arcade';
  // La melodía que se toca no compite con otra de fondo
  const canta = fase === 'juego' && (retos[n] as { juego?: string }).juego === 'melodia';
  useEffect(() => { musica(fase === 'final' ? (tema.id === 'mecha' ? 'duelo' : 'fiesta') : canta ? null : jugando ? 'accion' : 'leccion'); }, [fase, jugando, canta, tema.id]);
  useEffect(() => { useNav.setState({ guardia: () => fase !== 'premio' }); }, [fase]);
  useEffect(() => {
    if (import.meta.env.DEV) Object.assign(window, { __reto: fase === 'juego' ? retos[n] : null, __fase: fase, __paso: n, __retos: retos, __irA: (i: number) => { setFase('juego'); setN(i); }, __final: terminar, __escena: escena });
    if (fase !== 'juego') return;
    anota(`lección ${l.id}, ${retos[n].modo}${'juego' in retos[n] ? ` (${(retos[n] as { juego?: string }).juego})` : ''}`);
    saltando.current = false;
    const t = setTimeout(() => void decir(consignaDe(retos[n], autoLee), true), 380);
    return () => clearTimeout(t);
  }, [fase, n, retos, autoLee, terminar, escena]);

  const acierto = useCallback((alPrimero: boolean, fallos = 0, tropiezos = 0) => {
    if (saltando.current) return;
    const r = retos[n];
    cuenta.current.mal += alPrimero ? 0 : Math.max(1, fallos, tropiezos);
    // Pasado a puro toque: se juega una vez más, ya con el oído atento.
    // Donde es fácil rozar algo de más se perdona un poco
    if (fallos >= (r.modo === 'arcade' && DE_CONTROL.has(r.juego) ? 8 : 5) && otra !== n) { useEstado.getState().anotar(r.claves, false); setOtra(n); fx.desbloqueo(); void decir([{ voz: '¡Casi lo dominas! Una vez más, escuchando con calma' }, { pausa: 250 }, ...consignaDe(r, autoLee)]); return; }
    saltando.current = true;
    useEstado.getState().anotar(r.claves, alPrimero);
    cuenta.current.bien += r.modo === 'arcade' ? r.cuantos : r.modo === 'repaso' || r.modo === 'fusion' ? r.rondas.length : 4;
    if (r.modo === 'arcade') useEstado.getState().jugado(r.juego);
    fx.acierto(n);
    tacto.exito();
    setCelebra(true);
    let listo = false;
    const sigue = () => {
      if (listo) return;
      listo = true;
      setLetrero(null);
      if (n + 1 < retos.length) { setCelebra(false); return setN(n + 1); }
      // Se guarda antes de la fiesta: nada se pierde si se cierra la app
      const { bien, mal } = cuenta.current;
      setResultado(libre ? { plata: useEstado.getState().completarEntreno(), oro: 0, unidadCompleta: null, estrellas: 0, gano: false, manana: false } : useEstado.getState().completarLeccion(l.id, bien / Math.max(1, bien + mal)));
      void guardarYa();
      terminar();
    };
    // Primero se oye lo que leyó; luego llega la pieza ganada
    const dicho = decir([...refuerzo(r), { pausa: 60 }]);
    const tope = new Promise((ok) => setTimeout(ok, 2200));
    void Promise.all([Promise.race([dicho, tope]), new Promise((ok) => setTimeout(ok, 650))]).then(() => { if (escena) escena.gana(n, sigue); else despues(700, sigue); });
  }, [n, otra, autoLee, retos, escena, l, libre, despues, terminar]);

  useEffect(() => { if (import.meta.env.DEV) Object.assign(window, { __gana: () => acierto(true) }); }, [acierto]);
  const repetir = () => { fx.toque(); void decir(fase === 'juego' ? retos[n].consigna : [{ voz: '¡Vamos a jugar!' }]); };
  const r = retos[n];
  const props = { tema, autoLee, onAcierto: acierto };
  return (
    <main className={`leccion fase-${fase} ${fase === 'juego' && celebra ? 'celebrando' : ''} ${fase === 'juego' && !celebra ? (r.modo === 'teatro' ? 'cine' : r.modo === 'arcade' ? 'accion' : '') : ''}`} style={{ ['--a' as string]: UNIDADES[l.unidad - 1].colores.cielo, ['--b' as string]: UNIDADES[l.unidad - 1].colores.cielo2 }}>
      <section className="lec-escena" onPointerDown={(e) => { if (fase === 'presenta') return; chispear(e.clientX, e.clientY, 8); if (fase === 'juego' && celebra) escena?.salta(); }}>
        {escena && <Lienzo3D escena={escena} activa={fase !== 'premio' && !(fase === 'juego' && !celebra && (retos[n].modo === 'arcade' || retos[n].modo === 'teatro'))} />}
        {letrero && <div key={letrero.k} className={`letrero letrero-${letrero.clase ?? 'heroe'}`} aria-hidden>{letrero.t}</div>}
        {fase === 'final' && saltable && <button type="button" className="lec-saltar" aria-label="Saltar la animación" onClick={() => { fx.toque(); premiar(); }}><IcAdelante className="h-8 w-8" /></button>}
      </section>
      <section className="lec-juego">
        {fase === 'presenta' && <Presenta l={l} tema={tema} onListo={() => setFase('juego')} />}
        {fase === 'juego' && (
          <div key={`${n}${otra === n}`} className="a-entrar h-full w-full" data-modo={r.modo}>
            {r.modo === 'detective' && <Detective reto={r} {...props} />}
            {r.modo === 'arcade' && <Arcade reto={r} {...props} />}
            {r.modo === 'repaso' && <Repaso reto={r} {...props} />}
            {r.modo === 'fusion' && <Fusion reto={r} {...props} />}
            {r.modo === 'trazo' && <Trazo reto={r} {...props} />}
            {r.modo === 'constructor' && <Constructor reto={r} {...props} />}
            {r.modo === 'perdida' && <Perdida reto={r} {...props} />}
            {r.modo === 'parejas' && <Parejas reto={r} {...props} />}
            {r.modo === 'teatro' && <Teatro reto={r} {...props} />}
          </div>
        )}
      </section>
      {(fase === 'presenta' || (fase === 'juego' && !celebra)) && (
        <button type="button" className="lec-compa" aria-label="Escuchar otra vez" onClick={repetir}>
          <Compa animo={habla ? 'habla' : 'calma'} className="h-full w-full" />
          {fase === 'juego' && <span className="absolute -right-2 top-0 flex h-9 w-9 items-center justify-center rounded-full bg-white text-uva shadow-md"><IcBocina className="h-6 w-6" /></span>}
        </button>
      )}
      {(fase === 'presenta' || fase === 'juego') && !(fase === 'juego' && celebra) && (
        <header className="lec-barra">
          <BotonSostener onListo={() => { if (!atras()) ir({ p: 'mapa' }, true); }} onCorto={() => void decir('Si quieres salir, deja tu dedo en el botón')} />
          <div className="flex h-9 flex-1 items-center gap-1.5 rounded-full bg-tinta/45 px-2.5" role="progressbar" aria-valuemin={0} aria-valuemax={retos.length} aria-valuenow={n}>
            {retos.map((_, i) => <span key={i} className={`h-4 flex-1 rounded-full transition-colors duration-500 ${i < n ? 'bg-miel shadow-[inset_0_2px_0_rgba(255,255,255,.6)]' : i === n && fase === 'juego' ? 'bg-white/70' : 'bg-white/25'}`} />)}
          </div>
        </header>
      )}
      {fase === 'premio' && resultado && <Premio l={l} r={resultado} />}
    </main>
  );
}

function Presenta({ l, tema, onListo }: { l: TLeccion; tema: InfoTema; onListo: () => void }) {
  const caso = useCaso();
  const [k, setK] = useState(0);
  const f = l.foco[k];
  const silabas = l.unidad > 1 ? l.silabas : [];
  const presentar = useCallback(() => {
    if (!f) {
      const t = l.oraciones ? 'Hoy vas a leer oraciones. ¡Arriba el telón!' : l.titulo;
      return decir([{ voz: t }, { pausa: 200 }, { voz: '¡A jugar!' }]);
    }
    if (f.grafema === 'h') return decir([{ voz: 'La hache es calladita. No suena.' }, { pausa: 200 }, { voz: `Está en ${f.ancla}` }]);
    return decir([{ voz: '¡Escucha este sonido!' }, { pausa: 150 }, { fon: f.fonema || f.grafema }, { pausa: 300 }, { fon: f.fonema || f.grafema }, { pausa: 200 }, { voz: `como en ${f.ancla}` }]);
  }, [f, l]);
  useEffect(() => { const t = setTimeout(() => void presentar(), 500); return () => clearTimeout(t); }, [presentar]);
  const seguir = () => { if (k + 1 < l.foco.length) setK(k + 1); else onListo(); };
  return (
    <div key={k} className="a-entrar flex h-full w-full flex-col items-center justify-evenly gap-3" style={{ containerType: 'size' }}>
      {f ? (
        <div className="flex max-w-full items-center justify-center gap-[3cqw]">
          <button type="button" aria-label={`Escuchar el sonido ${f.grafema}`} onClick={() => { fx.toque(); void decir(f.grafema === 'h' ? [{ voz: 'No suena' }] : [{ fon: f.fonema || f.grafema }]); }} className="carta flex items-center justify-center gap-[2cqw] px-[4cqw] py-[1cqmin]">
            <span className="lee text-silaba-a" style={{ fontSize: f.grafema.length > 1 ? 'min(30cqh, 15cqw)' : 'min(40cqh, 24cqw)', lineHeight: 1.15 }}>{f.grafema.toLocaleUpperCase('es-MX')}</span>
            <span className="lee text-silaba-b" style={{ fontSize: f.grafema.length > 1 ? 'min(30cqh, 15cqw)' : 'min(40cqh, 24cqw)', lineHeight: 1.15 }}>{f.grafema}</span>
          </button>
          <button type="button" className="a-flotar shrink-0" aria-label={f.ancla} style={{ width: 'min(38cqh, 30cqw)', height: 'min(38cqh, 30cqw)' }} onClick={() => { fx.pop(); void decir(f.ancla); }}><Arte id={f.ancla} vivo className="h-full w-full drop-shadow-lg" /></button>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-2 text-center">
          <Arte id={l.icono} vivo className="a-flotar drop-shadow-lg" style={{ width: 'min(42cqh, 46cqw)', height: 'min(42cqh, 46cqw)' }} />
          <h1 className="titulo-mago text-[clamp(1.6rem,7cqw,3rem)] leading-tight">{l.titulo}</h1>
        </div>
      )}
      <div className="flex max-w-full items-center justify-center gap-4 landscape:flex-row portrait:flex-col">
        {silabas.length > 0 && !l.oraciones && (
          <div className="flex flex-wrap items-center justify-center gap-2">
            {silabas.slice(0, 6).map((s, i) => (
              <button key={s} type="button" className="carta lee flex min-h-16 min-w-16 items-center justify-center px-[2cqmin] text-[clamp(1.7rem,9cqmin,4rem)] transition-transform active:scale-90" style={{ color: i % 2 ? 'var(--color-silaba-b)' : 'var(--color-silaba-a)' }} onClick={() => { fx.toque(); void decir(s); }}>{caso(s)}</button>
            ))}
          </div>
        )}
        <Boton color="verde" redondo className="a-latir shrink-0 !h-[clamp(88px,20cqmin,136px)] !w-[clamp(88px,20cqmin,136px)]" aria-label={`¡A jugar con ${tema.nombre}!`} onClick={seguir}><IcPlay className="ml-[6%] h-3/5 w-3/5" /></Boton>
      </div>
    </div>
  );
}

/** Estrella de dominio de una lección. */
export function EstrellaLec({ llena, nueva, style, className = '' }: { llena: boolean; nueva?: boolean; style?: React.CSSProperties; className?: string }) {
  return <svg viewBox="0 0 48 48" className={`${nueva ? 'a-moneda' : ''} ${className}`} style={style} aria-hidden><path d="M24 3l6.500 13.400 14.700 2.100-10.700 10.300 2.600 14.600L24 36.400 10.900 43.400l2.600-14.600L2.800 18.500l14.700-2.100z" fill={llena ? '#ffd23f' : '#e4dcf2'} stroke={llena ? '#c77a08' : '#9d93bd'} strokeWidth="3" strokeLinejoin="round" />{llena && <path d="M24 9l4.500 9.500 6 .9" fill="none" stroke="#fff6c0" strokeWidth="3" strokeLinecap="round" />}</svg>;
}

function Premio({ l, r }: { l: TLeccion; r: ResultadoLeccion }) {
  const [paso, setPaso] = useState<'plata' | 'oro'>('plata');
  const [botones, setBotones] = useState(false);
  const despues = useDespues();
  const perfil = useEstado(perfilActivo)!;
  const libre = l.id === 'entreno'; const sig = siguienteLeccion(perfil, libre ? undefined : l.id); const entrena = !libre && tocaEntrenar(perfil);
  const primera = !libre && perfil.lecciones[l.id]?.veces === 1; const tiene = libre ? 0 : estrellasDe(perfil, l.id);
  const frase = libre ? (r.plata ? '¡Entrenamiento terminado! Ganaste una moneda de plata' : '¡Entrenamiento terminado! Cada día eres más fuerte') : primera ? '¡Lo lograste! Ganaste una moneda de plata' : r.gano ? (tiene === ESTRELLAS ? '¡Tres estrellas! ¡Ya dominas esta lección!' : '¡Ganaste otra estrella! Cada día lees mejor') : r.manana ? '¡Muy bien! Mañana puedes ganar otra estrella' : tiene === ESTRELLAS ? '¡Muy bien! Esta lección ya la dominas' : '¡Buen trabajo! Repítela otro día y gana otra estrella';
  const u = UNIDADES[l.unidad - 1];
  const palabra = l.palabras[0];

  useEffect(() => {
    const lluvia = (c: string[]) => { for (let i = 0; i < 6; i++) chispear((innerWidth * (i + 0.5)) / 6, innerHeight * 0.3, 14, { f: 'estrella', vel: 320, tam: 9, g: 380, c }); };
    if (paso === 'plata') {
      despues(500, () => { fx.plata(); tacto.exito(); lluvia(['#e8eefc', '#fff', '#b9c6e4']); });
      despues(700, () => void decir(entrena ? [{ voz: frase }, { pausa: 200 }, { voz: 'Un entrenamiento corto te hará más fuerte' }] : frase).then(() => (r.oro ? despues(500, () => setPaso('oro')) : undefined)));
      if (!r.oro) despues(1500, () => setBotones(true));
    } else {
      fx.oro();
      tacto.fuerte();
      lluvia(['#ffd84a', '#fff3a8', '#ffb02e']);
      despues(900, () => { fx.oro(); lluvia(['#ffd84a', '#ff8fb0', '#8ff0ff']); });
      despues(600, () => void decir(`¡Increíble! Terminaste ${u.nombre}. ¡Ganaste una moneda de oro y tres de plata!`));
      despues(2200, () => setBotones(true));
    }
  }, [paso, r, u, despues]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="absolute inset-0 z-30 flex items-center justify-center p-3" style={{ background: paso === 'oro' ? 'radial-gradient(circle, rgba(120,70,10,.55), rgba(30,14,60,.86))' : 'rgba(24,14,60,.55)' }}>
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[170vmax] w-[170vmax] opacity-35" style={{ transform: 'translate(-50%,-50%)' }}>
        <div className="h-full w-full" style={{ animation: 'girar 26s linear infinite', background: `repeating-conic-gradient(${paso === 'oro' ? '#ffd84a' : '#dfe8ff'} 0 9deg, transparent 9deg 20deg)`, maskImage: 'radial-gradient(circle, #000 8%, transparent 58%)' }} />
      </div>
      <div className="relative flex max-h-full flex-col items-center gap-[2vmin] text-center">
        <h1 className="titulo-mago a-brotar text-[clamp(1.9rem,8vmin,4.2rem)] leading-tight">{paso === 'oro' ? '¡Mundo completado!' : libre ? '¡Más fuerte!' : tiene === ESTRELLAS && r.gano ? '¡La dominas!' : '¡Lo lograste!'}</h1>
        <div key={paso} className="flex items-center justify-center gap-4">
          <div className="a-moneda" style={{ width: paso === 'oro' ? 'min(40vmin,260px)' : 'min(27vmin,200px)' }}><Moneda tipo={paso} className="h-auto w-full drop-shadow-2xl" /></div>
          {paso === 'plata' && palabra && <Arte id={palabra} vivo className="a-brotar h-[22vmin] w-[22vmin]" />}
        </div>
        {paso === 'plata' && !libre && <div className="flex items-end justify-center gap-[2vmin]" data-estrellas={tiene} role="img" aria-label={`${tiene} de ${ESTRELLAS} estrellas`}>{Array.from({ length: ESTRELLAS }, (_, i) => <EstrellaLec key={i} llena={i < tiene} nueva={r.gano && i === tiene - 1} style={{ width: i === 1 ? 'clamp(46px,13vmin,92px)' : 'clamp(38px,11vmin,78px)' }} />)}</div>}
        <div className="carta px-6 py-2 text-[clamp(1.1rem,4vmin,1.7rem)] font-semibold">{paso === 'oro' ? '+1 de oro y +3 de plata' : libre ? (r.plata ? '+1 moneda de plata' : 'Mañana habrá más monedas') : r.manana ? 'Mañana puedes ganar otra estrella' : palabra ? <>Ya puedes leer <Palabra texto={palabra} /></> : '+1 moneda de plata'}</div>
        <div className={`flex flex-wrap items-center justify-center gap-4 pt-1 transition-opacity duration-300 ${botones ? '' : 'pointer-events-none opacity-0'}`} data-premio={botones ? 'listo' : ''}>
          <Boton color="crema" onClick={() => ir({ p: 'mapa' }, true)}>Mapa</Boton>
          {r.oro > 0 && <Boton color="uva" onClick={() => reemplazar({ p: 'cuento', n: l.unidad })}>Leer el cuento</Boton>}
          {!r.oro && sig && <Boton color="azul" onClick={() => reemplazar({ p: 'leccion', id: l.id, vuelta: Date.now() })}>Otra vez</Boton>}
          {entrena && !r.oro && <Boton color="verde" className="a-latir" data-entrena onClick={() => reemplazar({ p: 'leccion', id: 'entreno', vuelta: Date.now() })}><Arte id="pesa" className="h-10 w-10" />Entrenar</Boton>}
          {sig && !r.oro && <Boton color={entrena ? 'uva' : 'verde'} className={entrena ? '' : 'a-latir'} onClick={() => { useNav.setState({ pila: [{ p: 'mapa' }] }); reemplazar({ p: 'mundo', n: sig.unidad, sigue: sig.id }); }}><IcPlay className="h-8 w-8" />Siguiente</Boton>}
          {!sig && !r.oro && <Boton color="verde" onClick={() => reemplazar({ p: 'leccion', id: l.id, vuelta: Date.now() })}>Otra vez</Boton>}
        </div>
      </div>
    </div>
  );
}
