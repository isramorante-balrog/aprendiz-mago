import { Clipboard } from '@capacitor/clipboard';
import { Share } from '@capacitor/share';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { volumenes } from '../audio/motor';
import { fx } from '../audio/efectos';
import { escuchar, musica } from '../audio/musica';
import { decir } from '../audio/voz';
import { abrirDescarga, REPO, versionInstalada } from '../core/actualizacion';
import { ESTRELLAS, estrellasDe, guardarFoto, guardarYa, limpiarFoto, progresoUnidad, siguienteLeccion, unidadAbierta, useEstado, usePerfil } from '../core/estado';
import { EXAMENES, PREGUNTAS, TROPIEZOS } from '../core/examenes';
import { reducirFoto } from '../core/foto';
import { datosTecnicos, enlaceGitHub, LARGO, redacta, TIPOS, type TipoReporte } from '../core/reporte';
import { MISIONES } from '../core/numeros';
import { estadoDe, type Estado } from '../core/repaso';
import type { Ajustes, Lectura, Premio } from '../core/tipos-estado';
import { LECCIONES, leccionesDeUnidad, UNIDADES } from '../data/curriculo';
import { MELODIAS } from '../data/musica';
import { Acceso, Confirmar } from '../ui/Acceso';
import { Arte } from '../ui/Arte';
import { Avatar } from '../ui/Figura';
import { Boton, BotonAtras, Modal } from '../ui/basicos';
import { FotoPremio } from '../ui/FotoPremio';
import { IcAlto, IcBasura, IcCamara, IcDescarga, IcImagen, IcLapiz, IcMas, IcMenos, IcPlay, IcRepetir, Moneda } from '../ui/iconos';
import { Medalla } from '../ui/Medalla';
import { atras, ir } from '../ui/nav';
import { revisar, useNovedad } from '../ui/novedad';
import { fecha } from '../ui/util';

type Seccion = 'progreso' | 'premios' | 'historial' | 'ajustes' | 'musica' | 'perfiles' | 'ayuda' | 'acerca';
const SECCIONES: [Seccion, string][] = [['progreso', 'Progreso'], ['premios', 'Premios'], ['historial', 'Monedas'], ['ajustes', 'Ajustes'], ['musica', 'Música'], ['perfiles', 'Perfiles'], ['ayuda', 'Reportes e ideas'], ['acerca', 'Actualizaciones']];

const Tarjeta = ({ titulo, children, extra }: { titulo?: string; children: ReactNode; extra?: ReactNode }) => (
  <section className="rounded-3xl bg-white p-4 shadow-[0_3px_0_#dcd5ee] sm:p-5">
    {titulo && <div className="mb-3 flex items-center justify-between gap-3"><h2 className="text-xl font-bold">{titulo}</h2>{extra}</div>}
    {children}
  </section>
);
const Fila = ({ titulo, nota, children }: { titulo: string; nota?: string; children?: ReactNode }) => (
  <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-tinta/10 py-3 first:border-0 first:pt-0 last:pb-0">
    <div className="min-w-[200px] flex-1"><div className="text-lg font-semibold">{titulo}</div>{nota && <div className="text-base text-tinta/70">{nota}</div>}</div>
    {children}
  </div>
);
function Interruptor({ v, onCambio, etiqueta }: { v: boolean; onCambio: (v: boolean) => void; etiqueta: string }) {
  return (
    <button type="button" role="switch" aria-checked={v} aria-label={etiqueta} onClick={() => { fx.toque(); onCambio(!v); }} className="flex h-16 w-24 items-center justify-center">
      <span className={`flex h-11 w-20 items-center rounded-full p-1 transition-colors ${v ? 'bg-hoja' : 'bg-tinta/25'}`}><span className={`h-9 w-9 rounded-full bg-white shadow transition-transform ${v ? 'translate-x-9' : ''}`} /></span>
    </button>
  );
}
function Opciones<T extends string>({ valor, ops, onCambio, etiqueta }: { valor: T; ops: [T, string][]; onCambio: (v: T) => void; etiqueta: string }) {
  return (
    <div role="radiogroup" aria-label={etiqueta} className="flex flex-wrap gap-1 rounded-2xl bg-[#ece6fa] p-1">
      {ops.map(([v, t]) => <button key={v} type="button" role="radio" aria-checked={v === valor} onClick={() => { fx.toque(); onCambio(v); }} className={`min-h-14 rounded-xl px-4 text-base font-semibold transition-colors ${v === valor ? 'bg-uva text-white shadow' : 'text-tinta/80'}`}>{t}</button>)}
    </div>
  );
}

// ── Progreso ──
const TINTE: Record<Estado, string> = { nuevo: '#eceaf4', reforzando: '#ffd9a8', aprendiendo: '#cfe5fb', dominado: '#bfeac9' };
const NOMBRE: Record<Estado, string> = { nuevo: 'Por conocer', reforzando: 'Reforzando', aprendiendo: 'Aprendiendo', dominado: 'Dominado' };

function Progreso() {
  const p = usePerfil()!;
  const letras = useMemo(() => {
    const vistos = new Set<string>();
    return LECCIONES.flatMap((l) => l.foco.map((f) => f.grafema)).filter((g) => !vistos.has(g) && vistos.add(g));
  }, []);
  const silabas = useMemo(() => {
    const m = new Map<number, string[]>();
    LECCIONES.filter((l) => l.unidad > 1).forEach((l) => { const xs = m.get(l.unidad) ?? []; l.silabas.forEach((s) => { if (![...m.values(), xs].some((y) => y.includes(s))) xs.push(s); }); m.set(l.unidad, xs); });
    return [...m].filter(([, xs]) => xs.length);
  }, []);
  const exploracion = useEstado((s) => s.ajustes.exploracion); const [abre, setAbre] = useState<number | null>(null);
  const hechas = Object.keys(p.lecciones).length; const todas = LECCIONES.reduce((a, l) => a + estrellasDe(p, l.id), 0); const dominadas = LECCIONES.filter((l) => estrellasDe(p, l.id) === ESTRELLAS).length;
  const sig = siguienteLeccion(p);
  const palabras = Object.entries(p.dominio).filter(([k]) => k.startsWith('p:'));
  const ayuda = Object.entries(p.dominio).filter(([, d]) => estadoDe(d) === 'reforzando').map(([k]) => k.slice(2));
  const Ficha = ({ k, t }: { k: string; t: string }) => {
    const e = estadoDe(p.dominio[k]);
    return <span className="lee inline-flex min-h-11 min-w-12 items-center justify-center rounded-xl px-2.5 text-xl" style={{ background: TINTE[e], opacity: e === 'nuevo' ? 0.75 : 1 }} title={NOMBRE[e]} aria-label={`${t}: ${NOMBRE[e]}`}>{t}</span>;
  };
  return (
    <>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {([[`${hechas} de ${LECCIONES.length}`, 'lecciones completadas'], [`${p.unidadesOro.length} de 8`, 'mundos terminados'], [String(palabras.filter(([, d]) => estadoDe(d) === 'dominado').length), 'palabras dominadas'], [`${dominadas} de ${LECCIONES.length}`, 'lecciones dominadas, con tres estrellas']] as const).map(([v, t]) => (
          <div key={t} className="rounded-3xl bg-white p-4 shadow-[0_3px_0_#dcd5ee]"><div className="text-3xl font-bold text-uva">{v}</div><div className="text-base leading-tight text-tinta/70">{t}</div></div>
        ))}
      </div>
      <Tarjeta titulo={`¿Cómo va ${p.nombre}?`}>
        <p className="text-lg">{sig ? <>Sigue la lección <b>{sig.titulo}</b>, del mundo <b>{UNIDADES[sig.unidad - 1].nombre}</b>.</> : '¡Completó todas las lecciones! Puede repetir cualquiera para ganar sus tres estrellas.'}</p>
        <p className="mt-2 text-lg">{ayuda.length ? <>La app está repasando con más frecuencia: <b className="lee">{ayuda.slice(0, 14).join(', ')}</b>.</> : 'Por ahora no hay sonidos que necesiten refuerzo.'}</p>
      </Tarjeta>
      <Tarjeta titulo="Ritmo y estrellas">
        <p className="text-lg">Funciona mejor un ratito diario que un día largo: una o dos lecciones, de 10 a 15 minutos, cuatro o cinco días por semana. A ese paso, el camino completo toma alrededor de un ciclo escolar.</p>
        <p className="mt-2 text-lg">Cada lección tiene tres estrellas. La primera se gana al terminarla y las otras dos en días distintos, con ocho de cada diez respuestas a la primera. Al repetir cambian el orden, las preguntas y los minijuegos. Lleva <b>{todas}</b> de {LECCIONES.length * ESTRELLAS} estrellas y ha jugado <b>{p.reloj}</b> {p.reloj === 1 ? 'vez' : 'veces'}{p.entreno?.veces ? <>, <b>{p.entreno.veces}</b> de ellas entrenando lo que más le cuesta</> : null}.</p>
      </Tarjeta>
      <Tarjeta titulo="Mundos">
        <p className="mb-1 text-lg">Si ya sabe leer lo de un mundo, abre el siguiente. También puede abrirlo {p.nombre} con una prueba: solo hay que tocar el mundo cerrado en el mapa. Los mundos anteriores quedan abiertos para repasar.</p>
        {UNIDADES.map((u) => { const ls = leccionesDeUnidad(u.n); const e = ls.reduce((a, l) => a + estrellasDe(p, l.id), 0); const max = ls.length * ESTRELLAS; const si = unidadAbierta(p, u.n, exploracion); return (
          <div key={u.n} data-mundo={u.n} className="flex min-h-16 items-center gap-3 border-t border-tinta/10 py-2">
            <Arte id={u.icono} className={`h-12 w-12 shrink-0 ${si ? '' : 'opacity-50 grayscale'}`} />
            <div className="min-w-0 flex-1"><div className="text-lg font-semibold leading-tight">{u.n}. {u.nombre}</div><div className="mt-1 h-3 overflow-hidden rounded-full bg-tinta/10"><div className="h-full rounded-full bg-miel" style={{ width: `${(e / max) * 100}%` }} /></div><div className="text-base text-tinta/70">{progresoUnidad(p, u.n).hechas} de {ls.length} lecciones, {e} de {max} estrellas</div></div>
            {!si && <button type="button" onClick={() => { fx.toque(); setAbre(u.n); }} className="min-h-14 shrink-0 rounded-2xl bg-[#ece6fa] px-4 text-base font-semibold">Abrir</button>}
          </div>
        ); })}
      </Tarjeta>
      {abre && <Confirmar titulo={`¿Abrir hasta el mundo ${abre}?`} texto={`${p.nombre} podrá jugar «${UNIDADES[abre - 1].nombre}» y todos los mundos anteriores. Su siguiente lección será la primera de ese mundo.`} si="Abrir" onNo={() => setAbre(null)} onSi={() => { useEstado.getState().abrirMundo(abre); setAbre(null); }} />}
      <Tarjeta titulo="Números">
        <p className="mb-3 text-lg">{Object.keys(p.misiones ?? {}).length} de {MISIONES.length} misiones cumplidas.</p>
        <div className="flex flex-wrap gap-2">{MISIONES.map((m) => { const n = p.misiones?.[m.id] ?? 0; return <span key={m.id} className="inline-flex min-h-11 items-center gap-2 rounded-xl px-3 text-base font-medium" style={{ background: n ? '#c9f0c0' : '#ece8f6' }}><Arte id={m.icono} className="h-7 w-7" />{m.nombre}{n > 1 && <b>×{n}</b>}</span>; })}</div>
      </Tarjeta>
      <Tarjeta titulo="Exámenes y medallas">
        <p className="mb-3 text-lg">Son {PREGUNTAS} preguntas cortas y se abren con tu PIN. La medalla se gana con {PREGUNTAS - TROPIEZOS} respuestas correctas a la primera. Conviene que el niño los haga sin ayuda y que tú estés cerca.</p>
        {EXAMENES.some((e) => p.examenes?.[e.id]) ? <ul className="divide-y divide-tinta/10">{EXAMENES.filter((e) => p.examenes?.[e.id]).map((e) => { const x = p.examenes![e.id]; return (
          <li key={e.id} className="flex min-h-16 items-center gap-3 py-2 text-lg">{p.medallas?.[e.id] ? <Medalla icono={e.icono} className="h-14 shrink-0" /> : <Arte id={e.icono} className="h-12 w-12 shrink-0" />}<span className="min-w-0 flex-1"><b className="block leading-tight">{e.nombre}</b><span className="text-base text-tinta/75">Último intento: {x.aciertos} de {PREGUNTAS}, {new Date(x.fecha).toLocaleDateString('es-MX', { day: 'numeric', month: 'long' })}. {x.veces === 1 ? '1 intento' : `${x.veces} intentos`}.</span></span></li>
        ); })}</ul> : <p className="text-lg text-tinta/75">Todavía no hay exámenes hechos.</p>}
      </Tarjeta>
      <Tarjeta titulo="Letras y sonidos">
        <div className="mb-3 flex flex-wrap gap-x-4 gap-y-1">{(Object.keys(TINTE) as Estado[]).map((e) => <span key={e} className="flex items-center gap-2 text-base"><span className="h-5 w-5 rounded-md border border-tinta/15" style={{ background: TINTE[e] }} />{NOMBRE[e]}</span>)}</div>
        <div className="flex flex-wrap gap-2">{letras.map((g) => <Ficha key={g} k={`f:${g}`} t={g} />)}</div>
      </Tarjeta>
      <Tarjeta titulo="Sílabas por mundo">
        {silabas.map(([u, xs]) => (
          <details key={u} className="border-t border-tinta/10 py-1 first:border-0" open={u === (sig?.unidad ?? 8)}>
            <summary className="flex min-h-14 cursor-pointer items-center gap-3 text-lg font-semibold"><span className="flex-1">{u}. {UNIDADES[u - 1].nombre}</span><span className="text-base font-medium text-tinta/70">{progresoUnidad(p, u).hechas} de {progresoUnidad(p, u).total} lecciones</span></summary>
            <div className="flex flex-wrap gap-2 pb-3">{xs.map((s) => <Ficha key={s} k={`s:${s}`} t={s} />)}</div>
          </details>
        ))}
      </Tarjeta>
      {palabras.length > 0 && <Tarjeta titulo="Palabras leídas"><div className="flex flex-wrap gap-2">{palabras.sort((a, b) => a[0].localeCompare(b[0], 'es')).map(([k]) => <Ficha key={k} k={k} t={k.slice(2)} />)}</div></Tarjeta>}
    </>
  );
}

// ── Premios ──
const GALERIA: [string, string][] = [['juguete', 'Juguete'], ['bloques', 'LEGO'], ['helado', 'Helado'], ['pizza', 'Pizza'], ['hamburguesa', 'Hamburguesa'], ['dulce', 'Dulce'], ['amigos', 'Amigos'], ['cine', 'Cine'], ['parque', 'Parque'], ['videojuego', 'Videojuego'], ['libro', 'Libro'], ['premio', 'Sorpresa']];
const COSTOS: [number, string][] = [[1, 'Gustito'], [2, 'Salida corta'], [3, 'Paseo'], [5, 'Regalo'], [8, 'Gran premio']];

function Contador({ v, onCambio, min, max, etiqueta }: { v: number; onCambio: (n: number) => void; min: number; max: number; etiqueta: string }) {
  return (
    <div className="flex items-center gap-2" role="group" aria-label={etiqueta}>
      <button type="button" aria-label="Menos" disabled={v <= min} onClick={() => { fx.toque(); onCambio(v - 1); }} className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#ece6fa] disabled:opacity-40"><IcMenos className="h-7 w-7" /></button>
      <span className="min-w-12 text-center text-2xl font-bold tabular-nums">{v}</span>
      <button type="button" aria-label="Más" disabled={v >= max} onClick={() => { fx.toque(); onCambio(v + 1); }} className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#ece6fa] disabled:opacity-40"><IcMas className="h-7 w-7" /></button>
    </div>
  );
}
function EditorPremio({ premio, onCerrar }: { premio: Premio | null; onCerrar: () => void }) {
  const [titulo, setTitulo] = useState(premio?.titulo ?? '');
  const [costo, setCosto] = useState(premio?.costo ?? 2);
  const [icono, setIcono] = useState(premio?.icono ?? 'premio');
  const [foto, setFoto] = useState(premio?.foto);
  const [vista, setVista] = useState<string | null>(null);
  const [aviso, setAviso] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const recibir = async (f: File | undefined) => {
    if (!f) return;
    setAviso('');
    setOcupado(true);
    try { setVista(await reducirFoto(f)); } catch { setAviso('No se pudo abrir esa imagen. Prueba con otra foto.'); }
    setOcupado(false);
  };
  const guardar = async () => {
    if (!titulo.trim()) return setAviso('Escribe el nombre del premio.');
    setOcupado(true);
    try {
      const nueva = vista ? await guardarFoto(vista) : foto;
      useEstado.getState().guardarPremio({ id: premio?.id, titulo, costo, icono, foto: nueva });
      await guardarYa();
      if (premio?.foto !== nueva) await limpiarFoto(premio?.foto);
      onCerrar();
    } catch { setAviso('No hay espacio para guardar la foto en este dispositivo.'); setOcupado(false); }
  };
  const quitar = () => { setVista(null); setFoto(undefined); };
  const Subir = ({ camara, children }: { camara?: boolean; children: ReactNode }) => (
    <label className="flex min-h-14 cursor-pointer items-center gap-2 rounded-2xl bg-[#ece6fa] px-4 text-base font-semibold focus-within:outline focus-within:outline-4 focus-within:outline-uva">
      {children}<input type="file" accept="image/*" capture={camara ? 'environment' : undefined} className="sr-only" data-foto={camara ? 'camara' : 'galeria'} onChange={(e) => { void recibir(e.target.files?.[0]); e.target.value = ''; }} />
    </label>
  );
  return (
    <Modal titulo={premio ? 'Editar premio' : 'Nuevo premio'} onCerrar={onCerrar} className="w-[min(96vw,640px)]">
      <h2 className="mb-4 text-2xl font-bold">{premio ? 'Editar premio' : 'Nuevo premio'}</h2>
      <label className="block text-base font-semibold">Nombre del premio
        <input value={titulo} maxLength={60} onChange={(e) => setTitulo(e.target.value)} placeholder="Ir al parque por un helado" className="mt-1 block min-h-14 w-full rounded-2xl border-2 border-tinta/20 bg-white px-4 text-xl font-medium outline-none focus:border-uva" />
      </label>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3"><span className="flex items-center gap-2 text-base font-semibold"><Moneda tipo="oro" className="h-9 w-9" />Monedas de oro</span><Contador v={costo} onCambio={setCosto} min={1} max={99} etiqueta="Costo" /></div>
      <div className="mt-2 flex flex-wrap gap-2">{COSTOS.map(([n, t]) => <button key={n} type="button" onClick={() => { fx.toque(); setCosto(n); }} className={`min-h-12 rounded-full px-4 text-base font-semibold ${costo === n ? 'bg-miel' : 'bg-[#f3efe2]'}`}>{t}: {n}</button>)}</div>
      <p className="mt-1 text-base text-tinta/70">Hay 8 monedas de oro en total, una por mundo. También puedes regalar monedas en la sección Monedas.</p>
      <div className="mt-4 text-base font-semibold">Imagen</div>
      <div className="mt-2 flex flex-wrap items-center gap-3">
        {vista ? <img src={vista} alt="Vista previa" className="h-24 w-24 rounded-2xl object-cover" /> : <FotoPremio foto={foto} icono={icono} className="h-24 w-24" />}
        <Subir><IcImagen className="h-7 w-7" />Galería</Subir>
        <Subir camara><IcCamara className="h-7 w-7" />Tomar foto</Subir>
        {(vista || foto) && <button type="button" onClick={quitar} className="min-h-14 px-3 text-base font-semibold text-coral underline">Quitar foto</button>}
      </div>
      {!vista && !foto && <div className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-6">{GALERIA.map(([id, t]) => <button key={id} type="button" aria-pressed={icono === id} onClick={() => { fx.toque(); setIcono(id); }} className={`rounded-2xl p-1.5 text-center text-sm font-semibold ${icono === id ? 'bg-miel' : 'bg-[#f3efe2]'}`}><Arte id={id} className="mx-auto h-14 w-14" />{t}</button>)}</div>}
      <p className="mt-3 min-h-6 text-base font-semibold text-coral" role="alert">{aviso}</p>
      <div className="mt-2 flex justify-end gap-3"><Boton color="crema" onClick={onCerrar}>Cancelar</Boton><Boton color="verde" disabled={ocupado} onClick={() => void guardar()}>Guardar</Boton></div>
    </Modal>
  );
}
function Premios() {
  const premios = useEstado((s) => s.premios);
  const [edita, setEdita] = useState<Premio | 'nuevo' | null>(null);
  const [borra, setBorra] = useState<Premio | null>(null);
  return (
    <Tarjeta titulo="Premios de la Bóveda de Oro" extra={<Boton color="verde" className="!min-h-14 !text-lg" onClick={() => setEdita('nuevo')}><IcMas className="h-6 w-6" />Agregar</Boton>}>
      <p className="mb-3 text-base text-tinta/70">Tú decides los premios y cuánto cuestan. Para entregar uno se pide tu PIN.</p>
      {premios.map((x) => (
        <div key={x.id} className="flex items-center gap-3 border-t border-tinta/10 py-3">
          <FotoPremio foto={x.foto} icono={x.icono} className="h-16 w-16 shrink-0" />
          <div className="min-w-0 flex-1"><div className="text-lg font-semibold leading-tight">{x.titulo}</div><div className="flex items-center gap-1 text-lg font-bold"><Moneda tipo="oro" className="h-7 w-7" />{x.costo}</div></div>
          <button type="button" aria-label={`Editar ${x.titulo}`} onClick={() => { fx.toque(); setEdita(x); }} className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#ece6fa]"><IcLapiz className="h-7 w-7" /></button>
          <button type="button" aria-label={`Borrar ${x.titulo}`} onClick={() => { fx.toque(); setBorra(x); }} className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#fde3df] text-coral"><IcBasura className="h-7 w-7" /></button>
        </div>
      ))}
      {!premios.length && <p className="py-4 text-lg">Todavía no hay premios.</p>}
      {edita && <EditorPremio premio={edita === 'nuevo' ? null : edita} onCerrar={() => setEdita(null)} />}
      {borra && <Confirmar titulo="¿Borrar este premio?" texto={`«${borra.titulo}» dejará de aparecer en la Bóveda. El historial se conserva.`} si="Borrar" onNo={() => setBorra(null)} onSi={() => { useEstado.getState().borrarPremio(borra.id); void limpiarFoto(borra.foto); setBorra(null); }} />}
    </Tarjeta>
  );
}

// ── Monedas e historial ──
function Historial() {
  const p = usePerfil()!;
  const canjes = useEstado((s) => s.canjes);
  const cambiar = useEstado((s) => s.cambiarPerfil);
  const [borra, setBorra] = useState<string | null>(null);
  return (
    <>
      <Tarjeta titulo={`Monedas de ${p.nombre}`}>
        <Fila titulo="Monedas de oro" nota="Una por cada mundo terminado. Puedes regalar o corregir."><span className="flex items-center gap-2"><Moneda tipo="oro" /><Contador v={p.oro} onCambio={(oro) => cambiar({ oro })} min={0} max={999} etiqueta="Oro" /></span></Fila>
        <Fila titulo="Monedas de plata" nota="Una por cada lección completada."><span className="flex items-center gap-2"><Moneda tipo="plata" /><Contador v={p.plata} onCambio={(plata) => cambiar({ plata })} min={0} max={999} etiqueta="Plata" /></span></Fila>
      </Tarjeta>
      <Tarjeta titulo="Premios entregados">
        {canjes.map((c) => (
          <div key={c.id} className="flex items-center gap-3 border-t border-tinta/10 py-3 first:border-0">
            <FotoPremio foto={c.foto} icono={c.icono} className="h-14 w-14 shrink-0" />
            <div className="min-w-0 flex-1"><div className="text-lg font-semibold leading-tight">{c.titulo}</div><div className="text-base text-tinta/70">{c.perfil}, {fecha(c.fecha)}</div></div>
            <span className="flex items-center gap-1 text-lg font-bold"><Moneda tipo="oro" className="h-7 w-7" />{c.costo}</span>
            <button type="button" aria-label={`Quitar ${c.titulo} del historial`} onClick={() => { fx.toque(); setBorra(c.id); }} className="flex h-14 w-14 items-center justify-center rounded-2xl text-tinta/60"><IcBasura className="h-6 w-6" /></button>
          </div>
        ))}
        {!canjes.length && <p className="text-lg text-tinta/70">Aquí aparecerá cada premio entregado, con su fecha.</p>}
      </Tarjeta>
      {borra && <Confirmar titulo="¿Quitar del historial?" texto="Solo se borra el registro. Las monedas no regresan." si="Quitar" onNo={() => setBorra(null)} onSi={() => { const f = canjes.find((c) => c.id === borra)?.foto; useEstado.getState().borrarCanje(borra); void limpiarFoto(f); setBorra(null); }} />}
    </>
  );
}

// ── Ajustes ──
function Volumen({ k, titulo, prueba }: { k: 'voz' | 'efectos' | 'musica'; titulo: string; prueba: () => void }) {
  const v = useEstado((s) => s.ajustes[k]);
  const ajustar = useEstado((s) => s.ajustar);
  return (
    <Fila titulo={titulo}>
      <input type="range" min={0} max={100} step={5} value={Math.round(v * 100)} aria-label={titulo} onChange={(e) => { const x = Number(e.target.value) / 100; ajustar({ [k]: x } as Partial<Ajustes>); volumenes({ [k]: x }); }} onPointerUp={prueba} onKeyUp={prueba} className="h-14 w-[min(100%,280px)] accent-uva" />
      <span className="w-14 text-right text-lg font-semibold tabular-nums">{Math.round(v * 100)}%</span>
    </Fila>
  );
}
function PanelAjustes() {
  const p = usePerfil()!;
  const aj = useEstado((s) => s.ajustes);
  const ajustar = useEstado((s) => s.ajustar);
  const cambiar = useEstado((s) => s.cambiarPerfil);
  const [pin, setPin] = useState(false);
  const [listo, setListo] = useState(false);
  return (
    <>
      <Tarjeta titulo={`Lectura de ${p.nombre}`}>
        <Fila titulo="Tipo de letra" nota="En la escuela de tu hijo o hija se usa una u otra."><Opciones etiqueta="Tipo de letra" valor={p.mayusculas ? 'si' : 'no'} ops={[['si', 'MAYÚSCULAS'], ['no', 'minúsculas']]} onCambio={(v) => cambiar({ mayusculas: v === 'si' })} /></Fila>
        <Fila titulo="Lectura en voz alta" nota="«Por mundo» lee sola en los mundos 1 a 3. Después, el niño lee y la voz confirma."><Opciones<Lectura> etiqueta="Lectura en voz alta" valor={p.lectura} ops={[['unidad', 'Por mundo'], ['siempre', 'Siempre'], ['tocar', 'Solo al tocar']]} onCambio={(lectura) => cambiar({ lectura })} /></Fila>
        <Fila titulo="Modo Exploración" nota="Abre todas las lecciones y cuentos sin seguir el orden."><Interruptor etiqueta="Modo Exploración" v={aj.exploracion} onCambio={(exploracion) => ajustar({ exploracion })} /></Fila>
      </Tarjeta>
      <Tarjeta titulo="Sonido">
        <Volumen k="voz" titulo="Voz" prueba={() => void decir('Así suena mi voz')} />
        <Volumen k="efectos" titulo="Efectos" prueba={() => fx.acierto(2)} />
        <Volumen k="musica" titulo="Música" prueba={() => undefined} />
        <Fila titulo="Vibración"><Interruptor etiqueta="Vibración" v={aj.vibrar} onCambio={(vibrar) => ajustar({ vibrar })} /></Fila>
        <Fila titulo="Sonido de las letras" nota="La voz dice el sonido de cada letra, alargado: «mmm» y no «eme». Así es más fácil juntar sílabas. Úsalo igual en casa."><button type="button" className="min-h-14 rounded-2xl bg-[#ece6fa] px-4 text-base font-semibold" onClick={() => void decir([{ fon: 'm' }, { pausa: 250 }, { fon: 's' }, { pausa: 250 }, { fon: 'e' }])}>Probar</button></Fila>
        <Fila titulo="Voz grabada" nota="Todas las frases vienen dentro de la app y suenan sin internet. La voz de tu teléfono solo lee los premios que tú escribes." />
      </Tarjeta>
      <Tarjeta titulo="Pantalla y seguridad">
        <Fila titulo="Modo nocturno suave" nota="Tonos cálidos y menos brillo para antes de dormir."><Interruptor etiqueta="Modo nocturno" v={aj.nocturno} onCambio={(nocturno) => ajustar({ nocturno })} /></Fila>
        <Fila titulo="PIN de adultos" nota={listo ? 'Tu PIN nuevo ya está guardado.' : 'Protege esta zona y la entrega de premios.'}><button type="button" className="min-h-14 rounded-2xl bg-[#ece6fa] px-4 text-base font-semibold" onClick={() => setPin(true)}>Cambiar PIN</button></Fila>
      </Tarjeta>
      {pin && <Acceso cambiar motivo="" onCerrar={() => setPin(false)} onListo={() => { setPin(false); setListo(true); }} />}
    </>
  );
}

// ── Música ──
function PanelMusica() {
  const aj = useEstado((s) => s.ajustes);
  const ajustar = useEstado((s) => s.ajustar);
  const [suena, setSuena] = useState<string | null>(null);
  useEffect(() => () => escuchar(null), []);
  const oir = (id: string) => {
    const x = suena === id ? null : id;
    escuchar(x, () => setSuena((y) => (y === id ? null : y)));
    setSuena(x);
  };
  const fuera = aj.sinMelodias;
  const cambiar = (id: string, si: boolean) => { const f = useEstado.getState().ajustes.sinMelodias.filter((x) => x !== id); ajustar({ sinMelodias: si ? f : [...f, id] }); };
  return (
    <>
      <Tarjeta titulo="Volumen"><Volumen k="musica" titulo="Música" prueba={() => undefined} /></Tarjeta>
      <Tarjeta titulo="Melodías">
        <p className="mb-3 text-base text-tinta/70">Canciones que los niños han cantado y bailado por generaciones. La app las va alternando; apaga las que no quieras oír. Para quitar toda la música, baja el volumen a cero.</p>
        {MELODIAS.map((m) => {
          const si = !fuera.includes(m.id);
          return (
            <div key={m.id} data-melodia={m.id} className="flex items-center gap-3 border-t border-tinta/10 py-3">
              <button type="button" aria-label={suena === m.id ? `Detener ${m.nombre}` : `Escuchar ${m.nombre}`} onClick={() => oir(m.id)} className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-full ${suena === m.id ? 'bg-uva text-white' : 'bg-[#ece6fa] text-uva'}`}>{suena === m.id ? <IcAlto className="h-8 w-8" /> : <IcPlay className="ml-1 h-8 w-8" />}</button>
              <div className="min-w-0 flex-1"><div className="text-lg font-semibold">{m.nombre}</div><div className="text-base font-medium text-tinta/80">{m.autor}</div><div className="text-base text-tinta/70">{m.historia}</div></div>
              <Interruptor etiqueta={`Usar ${m.nombre}`} v={si} onCambio={(v) => { if (v || fuera.length < MELODIAS.length - 1) cambiar(m.id, v); }} />
            </div>
          );
        })}
        <p className="mt-3 border-t border-tinta/10 pt-3 text-base text-tinta/70">Todas son de dominio público. Los arreglos se hicieron para esta app, con el banco de instrumentos FluidR3 de Frank Wen (licencia MIT).</p>
      </Tarjeta>
    </>
  );
}

// ── Perfiles ──
function PanelPerfiles() {
  const { perfiles, activo, elegirPerfil, cambiarPerfil, borrarPerfil } = useEstado();
  const [borra, setBorra] = useState<string | null>(null);
  const quien = perfiles.find((p) => p.id === borra);
  return (
    <Tarjeta titulo="Perfiles" extra={<Boton color="verde" className="!min-h-14 !text-lg" onClick={() => ir({ p: 'nuevo' })}><IcMas className="h-6 w-6" />Agregar</Boton>}>
      <p className="mb-3 text-base text-tinta/70">Cada perfil guarda sus propias lecciones, monedas y colección. Todo vive solo en este dispositivo.</p>
      {perfiles.map((p) => (
        <div key={p.id} className="flex flex-wrap items-center gap-3 border-t border-tinta/10 py-3">
          <Avatar id={p.avatar} className="h-16 w-16" />
          <input value={p.nombre} maxLength={16} aria-label={`Nombre de ${p.nombre}`} onChange={(e) => cambiarPerfil({ nombre: e.target.value }, p.id)} onBlur={(e) => { if (!e.target.value.trim()) cambiarPerfil({ nombre: 'Aprendiz' }, p.id); }} className="min-h-14 min-w-0 flex-1 rounded-2xl border-2 border-tinta/15 px-4 text-xl font-semibold outline-none focus:border-uva" />
          {p.id === activo ? <span className="rounded-full bg-[#bfeac9] px-4 py-2 text-base font-semibold">Jugando</span> : <button type="button" onClick={() => { fx.toque(); elegirPerfil(p.id); }} className="min-h-14 rounded-2xl bg-[#ece6fa] px-4 text-base font-semibold">Elegir</button>}
          <button type="button" aria-label={`Borrar el perfil de ${p.nombre}`} onClick={() => { fx.toque(); setBorra(p.id); }} className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#fde3df] text-coral"><IcBasura className="h-7 w-7" /></button>
        </div>
      ))}
      {quien && <Confirmar titulo={`¿Borrar a ${quien.nombre}?`} texto="Se pierden sus lecciones, monedas y colección. Esto no se puede deshacer." si="Borrar" onNo={() => setBorra(null)} onSi={() => { borrarPerfil(quien.id); setBorra(null); if (perfiles.length === 1) ir({ p: 'nuevo' }, true); }} />}
    </Tarjeta>
  );
}

// ── Actualizaciones ──
function Notas({ texto }: { texto: string }) {
  // Las notas llegan de GitHub en Markdown: se muestran como texto simple, sin enlaces
  const lineas = texto.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/[*_`]/g, '').split(/\r?\n/).filter((x) => x.trim()).slice(0, 40);
  return <div className="mt-3 max-h-72 overflow-y-auto rounded-2xl bg-[#f6f3fc] p-4 text-base">{lineas.map((x, i) => /^#+\s/.test(x) ? <h4 key={i} className="mt-2 text-lg font-bold first:mt-0">{x.replace(/^#+\s*/, '')}</h4> : /^\s*[-•]\s/.test(x) ? <p key={i} className="ml-4 list-item">{x.replace(/^\s*[-•]\s*/, '')}</p> : <p key={i} className="mt-1">{x}</p>)}</div>;
}
/** Reporte de errores y sugerencias. La app no manda nada: abre GitHub o el menú de compartir con el texto listo. */
function Ayuda() {
  const [tipo, setTipo] = useState<TipoReporte>('falla'); const [texto, setTexto] = useState(''); const [con, setCon] = useState(true); const [version, setVersion] = useState(''); const [aviso, setAviso] = useState('');
  useEffect(() => { void versionInstalada().then(setVersion); }, []);
  const datos = useMemo(() => datosTecnicos(version), [version]);
  const manda = async (por: 'github' | 'compartir' | 'copiar') => {
    fx.toque(); if (!texto.trim()) return setAviso('Escribe primero qué quieres contarnos.');
    const r = redacta(tipo, texto, con ? datos : null); const todo = `Aprendiz de Mago. ${r.titulo}\n\n${r.cuerpo}`; setAviso('');
    if (por === 'github') return void window.open(enlaceGitHub(r), '_blank', 'noopener');
    if (por === 'compartir') try { return void (await Share.share({ title: r.titulo, text: todo, dialogTitle: 'Enviar reporte' })); } catch (e) { if (/cancel/i.test(String(e))) return; }
    try { await Clipboard.write({ string: todo }); setAviso('Texto copiado. Pégalo en el mensaje que quieras.'); } catch { setAviso('No se pudo copiar en este dispositivo.'); }
  };
  return (
    <Tarjeta titulo="Reportar un error o sugerir algo">
      <Opciones etiqueta="Tipo de reporte" valor={tipo} ops={TIPOS.map(([v, t]) => [v, t])} onCambio={setTipo} />
      <label className="mt-4 block text-lg font-semibold">{TIPOS.find(([t]) => t === tipo)![2]}
        <textarea value={texto} maxLength={LARGO} rows={5} data-reporte onChange={(e) => { setTexto(e.target.value); setAviso(''); }} className="mt-1 block w-full rounded-2xl border-2 border-tinta/20 bg-white p-4 text-lg font-medium outline-none focus:border-uva" />
      </label>
      <div className="mt-3"><Fila titulo="Incluir datos técnicos" nota="Ayudan a encontrar la falla. No llevan nombres, fotos ni progreso."><Interruptor v={con} onCambio={setCon} etiqueta="Incluir datos técnicos" /></Fila></div>
      {con && <pre className="mt-1 whitespace-pre-wrap break-words rounded-2xl bg-[#f1edf9] p-3 font-[inherit] text-base text-tinta/80">{datos}</pre>}
      <p className="mt-3 min-h-6 text-base font-semibold text-uva" role="status">{aviso}</p>
      <div className="mt-2 flex flex-wrap gap-3">
        <Boton color="verde" className="!text-lg" onClick={() => void manda('compartir')}>Compartir</Boton>
        <Boton color="uva" className="!text-lg" onClick={() => void manda('github')}>Publicar en GitHub</Boton>
        <Boton color="crema" className="!text-lg" onClick={() => void manda('copiar')}>Copiar</Boton>
      </div>
      <p className="mt-3 text-base text-tinta/70">«Compartir» abre WhatsApp, tu correo o la app que elijas. «Publicar en GitHub» abre tu navegador con el texto listo; necesitas una cuenta y cualquiera podrá leerlo, así que no escribas nombres ni datos personales.</p>
    </Tarjeta>
  );
}

function Acerca() {
  const { r, buscando } = useNovedad();
  const [v, setV] = useState('');
  useEffect(() => { void versionInstalada().then(setV); }, []);
  const n = r?.estado === 'nueva' ? r.novedad : null;
  return (
    <>
      <Tarjeta titulo="Actualizaciones">
        <Fila titulo={`Versión instalada: ${v}`} nota={buscando ? 'Buscando en GitHub…' : !r ? 'Todavía no se ha buscado.' : r.estado === 'al-dia' ? 'Tienes la versión más reciente.' : r.estado === 'sin-conexion' ? 'No hay conexión con GitHub. La app funciona igual sin internet.' : `Ya está disponible la versión ${n!.version}.`}>
          <Boton color="uva" className="!text-lg" disabled={buscando} data-buscar onClick={() => void revisar()}><IcRepetir className={`h-6 w-6 ${buscando ? 'animate-spin' : ''}`} />Buscar actualizaciones ahora</Boton>
        </Fila>
        {n && (
          <div className="mt-2 border-t border-tinta/10 pt-4">
            <h3 className="text-xl font-bold">Novedades de la versión {n.version}</h3>
            {n.notas && <Notas texto={n.notas} />}
            <Boton color="verde" className="mt-4" onClick={() => abrirDescarga(n)}><IcDescarga className="h-7 w-7" />{n.apk ? 'Descargar el APK' : 'Ver la descarga'}</Boton>
            <p className="mt-3 text-base text-tinta/70">Se abre tu navegador. Al terminar la descarga, abre el archivo y acepta instalar. El progreso no se pierde.</p>
          </div>
        )}
      </Tarjeta>
      <Tarjeta titulo="Acerca de Aprendiz de Mago">
        <p className="text-lg">App libre y gratuita para aprender a leer en español de México. Sin anuncios, sin cuentas y sin rastreo. Todo se guarda en este dispositivo; la única conexión es la búsqueda de actualizaciones. Los reportes solo salen si tú los envías.</p>
        <p className="mt-2 text-lg">Licencia MIT. Código en <span className="break-all font-semibold">github.com/{REPO}</span></p>
        <p className="mt-2 text-base text-tinta/70">Letras Andika y Fredoka, con licencia SIL Open Font.</p>
      </Tarjeta>
    </>
  );
}

export function Padres() {
  const hay = useNovedad((s) => s.r?.estado === 'nueva');
  const [sec, setSec] = useState<Seccion>('progreso');
  const p = usePerfil();
  const caja = useRef<HTMLDivElement>(null);
  useEffect(() => { musica(null); }, []);
  useEffect(() => { caja.current?.scrollTo({ top: 0 }); }, [sec]);
  if (!p) return null;
  return (
    <main className="absolute inset-0 flex flex-col bg-[#f1edf9]">
      <div className="relative z-10 bg-white shadow-sm [@media(max-height:480px)]:flex [@media(max-height:480px)]:items-center">
      <header className="flex shrink-0 items-center gap-3 px-3 pb-2" style={{ paddingTop: 'max(8px, var(--s-arriba))', paddingLeft: 'max(12px, var(--s-izq))' }}><BotonAtras onClick={() => { if (!atras()) ir({ p: 'mapa' }, true); }} /><h1 className="text-2xl font-bold">Zona de Padres</h1></header>
      <nav className="sin-barra flex gap-2 overflow-x-auto px-3 pb-3 pt-1.5" role="tablist">
        {SECCIONES.map(([id, t]) => <button key={id} type="button" role="tab" data-seccion={id} aria-selected={sec === id} onClick={() => { fx.toque(); setSec(id); }} className={`relative min-h-14 shrink-0 rounded-2xl px-4 text-lg font-semibold ${sec === id ? 'bg-uva text-white' : 'bg-[#ece6fa]'}`}>{t}{id === 'acerca' && hay && <span className="absolute -right-1 -top-1 h-4 w-4 rounded-full border-2 border-white bg-coral" />}</button>)}
      </nav>
      </div>
      <div ref={caja} className="min-h-0 flex-1 overflow-y-auto p-3 sm:p-5" style={{ paddingBottom: 'max(24px, var(--s-abajo))' }}>
        <div className="mx-auto flex max-w-[960px] flex-col gap-4">
          {sec === 'progreso' && <Progreso />}
          {sec === 'premios' && <Premios />}
          {sec === 'historial' && <Historial />}
          {sec === 'ajustes' && <PanelAjustes />}
          {sec === 'musica' && <PanelMusica />}
          {sec === 'perfiles' && <PanelPerfiles />}
          {sec === 'ayuda' && <Ayuda />}
          {sec === 'acerca' && <Acerca />}
        </div>
      </div>
    </main>
  );
}
