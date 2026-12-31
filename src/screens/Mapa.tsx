import { useEffect, useMemo, useRef, useState } from 'react';
import { fx } from '../audio/efectos';
import { musica } from '../audio/musica';
import { decir, useHabla } from '../audio/voz';
import { progresoUnidad, siguienteLeccion, unidadAbierta, useEstado, usePerfil } from '../core/estado';
import { PARA_SALTAR } from '../core/examenes';
import { UNIDADES } from '../data/curriculo';
import type { Unidad } from '../data/tipos';
import { temaPorId } from '../scenes/temas';
import { Acceso } from '../ui/Acceso';
import { Arte } from '../ui/Arte';
import { Avatar } from '../ui/Figura';
import { Boton, chispearEn, Modal } from '../ui/basicos';
import { Compa } from '../ui/Compa';
import { Hud } from '../ui/Hud';
import { IcCandado, IcPadres, IcPlay, Moneda } from '../ui/iconos';
import { ir } from '../ui/nav';
import { hayNovedad, useNovedad } from '../ui/novedad';
import { Aire } from '../scenes/Aire';
import type { TemaId } from '../core/tipos-estado';
import { sorprende } from '../ui/sorpresas';
import { PanelAvatar, PanelAventura, TelonAventura } from './Elegir';
import type { Pose } from '../ui/figuras';
import { useVentana } from '../ui/util';

/** En qué mundo estaba parado cada personaje la última vez que se vio el mapa. */
const ISLA = new Map<string, number>();

/** Adornos de cada isla: [ilustración, x, y, tamaño] en porcentaje del ancho. */
const ADORNOS: Record<number, [string, number, number, number][]> = {
  1: [['árbol', 22, 6, 30], ['búho', 70, 16, 20], ['dragón', 48, 8, 34]], 2: [['casa', 24, 9, 30], ['pato', 72, 18, 18], ['puma', 50, 12, 28]],
  3: [['barco', 24, 12, 30], ['ballena', 72, 14, 24], ['jirafa', 49, 6, 34]], 4: [['árbol', 20, 8, 26], ['dinosaurio', 50, 4, 40], ['volcán', 78, 12, 24]],
  5: [['volcán', 48, 0, 46], ['dragón', 76, 18, 22], ['tambor', 20, 20, 18]], 6: [['tren', 26, 14, 30], ['grúa', 70, 8, 30], ['robot', 49, 12, 26]],
  7: [['iglú', 26, 14, 28], ['pingüino', 52, 10, 28], ['pino', 76, 6, 28]], 8: [['torre', 30, 0, 36], ['mago', 58, 10, 30], ['estrella', 80, 4, 18]],
};

function Isla({ u, lado, estado, frac, oro, actual, suyo, onTocar }: { /** Adorno de la aventura elegida. */ suyo: string; u: Unidad; lado: number; estado: 'cerrada' | 'abierta'; frac: number; oro: boolean; actual: boolean; onTocar: (el: HTMLElement) => void }) {
  const cerrada = estado === 'cerrada';
  const id = `isla${u.n}`;
  return (
    <button type="button" data-isla={u.n} aria-label={`Mundo ${u.n}: ${u.nombre}${cerrada ? '. Cerrado' : ''}`} onClick={(e) => onTocar(e.currentTarget)} className="group absolute transition-transform duration-150 active:scale-95" style={{ width: lado, height: lado }}>
      <div className="a-flotar h-full w-full" style={{ animationDelay: `${-u.n * 0.9}s`, animationDuration: `${4.6 + (u.n % 3) * 0.7}s`, filter: cerrada ? 'grayscale(.75) brightness(.82)' : undefined }}>
        <svg viewBox="0 0 200 200" className="absolute inset-0 h-full w-full" style={{ overflow: 'visible' }} aria-hidden>
          <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={u.colores.suelo2} /><stop offset="1" stopColor="#4a3560" /></linearGradient></defs>
          {actual && <ellipse cx="100" cy="112" rx="106" ry="46" fill="#ffe066" opacity=".45"><animate attributeName="rx" values="98;112;98" dur="1.6s" repeatCount="indefinite" /></ellipse>}
          <path d="M8 112Q12 142 40 150Q52 176 78 178Q92 200 108 186Q136 186 148 158Q184 146 192 112Z" fill={`url(#${id})`} />
          <path d="M48 128Q56 150 72 154M120 134Q128 158 116 172M150 124Q160 136 154 146" stroke="rgba(255,255,255,.16)" strokeWidth="6" fill="none" strokeLinecap="round" />
          <ellipse cx="100" cy="112" rx="94" ry="29" fill={u.colores.suelo2} />
          <ellipse cx="100" cy="107" rx="94" ry="28" fill={u.colores.suelo} />
          <ellipse cx="82" cy="102" rx="54" ry="13" fill="rgba(255,255,255,.2)" />
        </svg>
        {ADORNOS[u.n].map(([a, x, y, t], i): [string, number, number, number] => (i === 1 ? [suyo, x, y - 2, Math.max(26, t)] : [a, x, y, t])).map(([a, x, y, t], i) => (
          <div key={i} className="absolute" style={{ left: `${x}%`, top: `${59 - t + y * 0.35}%`, width: `${t}%`, height: `${t}%`, transform: 'translateX(-50%)' }}><Arte id={a} vivo={!cerrada} className="h-full w-full" /></div>
        ))}
        {cerrada && <span className="absolute left-1/2 top-[44%] flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-tinta/85 text-white shadow-lg"><IcCandado className="h-9 w-9" /></span>}
        {oro && <span className="absolute right-[2%] top-[34%] h-[24%] w-[24%]"><Moneda tipo="oro" className="h-full w-full drop-shadow-lg" /></span>}
        <div className="absolute left-1/2 top-[64%] w-[88%] -translate-x-1/2 rounded-2xl bg-papel px-2 py-1.5 text-center shadow-[0_5px_0_#d8bd8c,0_8px_14px_rgba(20,10,50,.3)]">
          <div className="whitespace-nowrap font-bold leading-tight" style={{ fontSize: Math.min(20, lado * 0.8 / (u.nombre.length + 3) / 0.52) }}>{u.n}. {u.nombre}</div>
          <div className="mx-auto mt-1 h-3 w-[86%] overflow-hidden rounded-full bg-tinta/15"><div className="h-full rounded-full" style={{ width: `${frac * 100}%`, background: oro ? '#ffc72e' : u.colores.acento }} /></div>
        </div>
      </div>
    </button>
  );
}

function BotonDock({ arte, nombre, onClick, color }: { arte: string; nombre: string; onClick: () => void; color: string }) {
  return (
    <button type="button" aria-label={nombre} onClick={() => { fx.boton(); void decir(nombre); onClick(); }} className="flex min-w-[64px] flex-col items-center transition-transform active:translate-y-1 active:scale-95">
      <span className="flex h-[clamp(64px,10vmin,92px)] w-[clamp(64px,10vmin,92px)] items-center justify-center rounded-[22px] p-1.5" style={{ background: color, boxShadow: `0 6px 0 color-mix(in srgb, ${color}, #000 32%), inset 0 3px 0 rgba(255,255,255,.4)` }}><Arte id={arte} vivo className="h-full w-full" /></span>
      <span className="titulo-sombra mt-1 text-sm leading-none" style={{ WebkitTextStrokeWidth: 4 }}>{nombre}</span>
    </button>
  );
}

export function Mapa() {
  const p = usePerfil()!;
  const exploracion = useEstado((s) => s.ajustes.exploracion);
  const cuantos = useEstado((s) => s.perfiles.length);
  const cambiar = useEstado((s) => s.cambiarPerfil);
  const nueva = useNovedad(hayNovedad);
  const { w, h } = useVentana();
  const [tema, setTema] = useState(false);
  const [cambia, setCambia] = useState<TemaId | null>(null);
  const [salta, setSalta] = useState<Unidad | null>(null);
  const [quienSoy, setQuienSoy] = useState(false);
  const T = temaPorId(p.tema);
  const suyos = useMemo(() => T.cosas.filter((x) => !x.startsWith('@')), [T]);
  const [acceso, setAcceso] = useState(false);
  const habla = useHabla((s) => s.si);
  const caja = useRef<HTMLDivElement>(null);
  const lejos = useRef<HTMLDivElement>(null);
  const sig = siguienteLeccion(p);
  const actual = sig?.unidad ?? 8;
  const lado = Math.round(Math.max(210, Math.min(h * 0.6, 420, w * 0.78)));
  const paso = Math.round(lado * 1.16);
  const margen = Math.max(24, (w - lado) / 2 - paso * 0.25);
  const total = margen * 2 + paso * 7 + lado;
  const yDe = (i: number) => h * 0.44 - lado * 0.5 + (i % 2 ? 1 : -1) * Math.min(h * 0.06, 44);
  const xDe = (i: number) => margen + i * paso;

  // El personaje brinca de isla en isla cuando se abre un mundo nuevo
  const quien = useRef<HTMLButtonElement>(null);
  const [pose, setPose] = useState<Pose>('quieto');
  const talla = lado * 0.36;
  const pararse = (t: number) => {
    const i = Math.min(6, Math.floor(t)); const f = t - i; const x = xDe(i) + paso * f; const y = yDe(i) + (yDe(i + 1) - yDe(i)) * f;
    if (quien.current) quien.current.style.transform = `translate(${x + lado * 0.02}px, ${y + lado * 0.27 - Math.sin(f * Math.PI) * lado * 0.55}px)`;
    return x;
  };
  useEffect(() => {
    musica('mapa');
    const de = ISLA.get(p.id) ?? actual - 1; const a = actual - 1; pararse(de);
    if (de >= a) { ISLA.set(p.id, a); return void pararse(a); }
    let raf = 0; const reloj = setTimeout(() => {
      ISLA.set(p.id, a); setPose('brinca'); fx.fiu(); const t0 = performance.now();
      const f = (ya: number) => {
        const k = Math.min(1, (ya - t0) / 1500); const e = k * k * (3 - 2 * k); const x = pararse(de + (a - de) * e);
        caja.current?.scrollTo({ left: x + lado / 2 - w / 2 });
        if (k < 1) raf = requestAnimationFrame(f); else { fx.desbloqueo(); chispearEn(quien.current, 30); setTimeout(() => setPose('quieto'), 1300); }
      };
      raf = requestAnimationFrame(f);
    }, 700);
    return () => { clearTimeout(reloj); cancelAnimationFrame(raf); };
  }, [w, h]); // eslint-disable-line
  useEffect(() => { caja.current?.scrollTo({ left: xDe(ISLA.get(p.id) ?? actual - 1) + lado / 2 - w / 2 }); if (lejos.current && caja.current) lejos.current.style.transform = `translateX(${-caja.current.scrollLeft * 0.35}px)`; }, [actual, w, h]); // eslint-disable-line
  const camino = useMemo(() => {
    let d = '';
    for (let i = 0; i < 8; i++) {
      const x = margen + i * paso + lado / 2;
      const y = yDe(i) + lado * 0.55;
      d += i ? `Q${x - paso / 2} ${y + (i % 2 ? 90 : -40)} ${x} ${y}` : `M${x} ${y}`;
    }
    return d;
  }, [w, h, lado, paso, margen]); // eslint-disable-line
  // Cada mundo tiñe un poco el cielo de la aventura
  const cielos = `linear-gradient(90deg, ${UNIDADES.map((u, i) => `${u.colores.cielo2} ${((xDe(i) + lado / 2) / total) * 100}%`).join(', ')})`;
  /** Islitas con cosas para tocar entre un mundo y otro. */
  const islitas = useMemo(() => Array.from({ length: 7 }, (_, i) => { const t = lado * (0.3 + ((i * 7) % 3) * 0.03); return { id: suyos[(i * 3 + 1) % suyos.length], x: margen + i * paso + lado / 2 + paso / 2, y: h * (i % 2 ? 0.2 : 0.66), t }; }), [suyos, margen, paso, lado, h]);
  const loma = (base: number, alto: number, largo: number, fase: number) => { let d = `M0 ${h}`; for (let x = 0; x <= total + 40; x += 40) d += `L${x} ${(h * base + Math.sin(x / largo + fase) * alto + Math.sin(x / (largo * 0.37) + fase * 2) * alto * 0.35).toFixed(1)}`; return `${d}L${total} ${h}Z`; };

  const tocar = (u: Unidad, el: HTMLElement) => {
    if (unidadAbierta(p, u.n, exploracion)) { fx.pop(); chispearEn(el, 16); void decir(u.nombre); setTimeout(() => ir({ p: 'mundo', n: u.n }), 260); } else { fx.suave(); void decir('Este mundo todavía está cerrado. Si ya sabes leer lo anterior, haz la prueba y ábrelo'); setSalta(u); }
  };
  return (
    <main className="absolute inset-0 overflow-hidden bg-noche">
      <div ref={caja} className="sin-barra absolute inset-0 overflow-x-auto overflow-y-hidden" onScroll={(e) => { if (lejos.current) lejos.current.style.transform = `translateX(${-e.currentTarget.scrollLeft * 0.35}px)`; }}>
        <div className="relative h-full" style={{ width: total }}>
          <div className="absolute inset-0" style={{ background: `linear-gradient(${T.cielo[0]}, ${T.cielo[1]} 48%, ${T.cielo[2]} 88%)` }} />
          <div className="absolute inset-0 opacity-35" style={{ background: cielos, maskImage: 'linear-gradient(transparent 10%, #000 70%)' }} />
          <svg className="absolute inset-0" width={total} height={h} aria-hidden>
            <path d={loma(0.78, h * 0.05, 260, 1)} fill={T.lomas[0]} opacity=".75" /><path d={loma(0.86, h * 0.035, 170, 3)} fill={T.lomas[1]} />
            {Array.from({ length: ['espacio', 'magia', 'mecha'].includes(p.tema) ? 120 : 0 }, (_, i) => <circle key={`n${i}`} cx={total * ((i * 0.6180339) % 1)} cy={((i * 71.3) % 100) * h * 0.006} r={1 + (i % 3) * 0.7} fill="#fff" opacity={0.4 + (i % 4) * 0.14} />)}
            {Array.from({ length: 46 }, (_, i) => <circle key={i} cx={total * (0.84 + ((i * 0.6180339) % 1) * 0.16)} cy={((i * 71.3) % 100) * h * 0.008} r={1 + (i % 3) * 0.7} fill="#fff" opacity={0.5 + (i % 4) * 0.12} />)}
            {Array.from({ length: Math.ceil(total / 180) }, (_, i) => <g key={i} transform={`translate(${i * 180 + (i % 3) * 40} ${h * (0.86 + (i % 2) * 0.05)}) scale(${1.6 + (i % 3) * 0.5})`} fill="#fff" opacity=".55"><ellipse rx="52" ry="16" /><circle cx="-18" cy="-10" r="17" /><circle cx="12" cy="-14" r="21" /></g>)}
            <path d={camino} fill="none" stroke={T.camino.orilla} strokeWidth="32" strokeLinecap="round" />
            <path d={camino} fill="none" stroke={T.camino.piso} strokeWidth="24" strokeLinecap="round" />
            {T.camino.franjas?.map((f, i, t) => <path key={f} d={camino} fill="none" stroke={f} strokeWidth={26 * (1 - i / t.length)} strokeLinecap="round" />)}
            <path d={camino} fill="none" stroke={T.camino.raya} strokeWidth="5" strokeLinecap="round" strokeDasharray={T.camino.patron} />
          </svg>
          {islitas.map((c, i) => (
            <button key={i} type="button" tabIndex={-1} aria-hidden data-cosa={c.id} onClick={(e) => sorprende(e.currentTarget, c.id)} className="absolute" style={{ left: c.x - c.t / 2, top: c.y - c.t / 2, width: c.t, height: c.t * 1.2 }}>
              <span className="relative z-10 block h-[84%] w-full" style={{ transformOrigin: '50% 100%' }}><Arte id={c.id} vivo className="h-full w-full" /></span>
              <svg viewBox="0 0 100 40" className="absolute bottom-0 left-0 w-full" aria-hidden><path d="M6 12Q12 30 34 32Q50 44 66 32Q90 28 94 12Z" fill={T.lomas[1]} /><ellipse cx="50" cy="12" rx="46" ry="11" fill={T.lomas[0]} /><ellipse cx="42" cy="10" rx="24" ry="4.5" fill="#fff" opacity=".25" /></svg>
            </button>
          ))}
          {UNIDADES.map((u, i) => {
            const pr = progresoUnidad(p, u.n);
            return (
              <div key={u.n} className="absolute" style={{ left: xDe(i), top: yDe(i) }}>
                <Isla u={u} lado={lado} estado={unidadAbierta(p, u.n, exploracion) ? 'abierta' : 'cerrada'} frac={pr.hechas / pr.total} oro={p.unidadesOro.includes(u.n)} suyo={suyos[i % suyos.length]} actual={u.n === actual} onTocar={(el) => tocar(u, el)} />
                {u.n === actual && <button type="button" aria-label="Chispa" onClick={() => { fx.boing(); void decir(sig ? `Vamos a ${u.nombre}` : '¡Ya sabes leer! ¡Eres un gran mago!'); }} className="absolute" style={{ left: lado * 0.72, top: lado * 0.1, width: lado * 0.26, height: lado * 0.31 }}><Compa animo={habla ? 'habla' : 'calma'} className="h-full w-full drop-shadow-lg" /></button>}
              </div>
            );
          })}
          <button ref={quien} type="button" aria-label={p.nombre} onClick={() => { fx.boing(); setPose('brinca'); setTimeout(() => setPose('quieto'), 1400); }} className="absolute left-0 top-0 z-10" style={{ width: talla, height: talla }}><Avatar id={p.avatar} vivo pose={pose} className="h-full w-full" /></button>
        </div>
      </div>
      <div ref={lejos} className="pointer-events-none absolute left-0 top-0 h-full" style={{ width: total }} aria-hidden>
        <svg width={total} height={h} className="opacity-80">{Array.from({ length: Math.ceil(total / 420) }, (_, i) => <g key={i} transform={`translate(${i * 420 + 120} ${h * (0.13 + (i % 3) * 0.05)}) scale(${0.8 + (i % 2) * 0.4})`} fill="#fff" opacity=".6"><ellipse rx="46" ry="13" /><circle cx="-14" cy="-9" r="14" /><circle cx="12" cy="-12" r="18" /></g>)}</svg>
      </div>
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>{T.vuela.map((v, i) => <div key={`${T.id}${i}`} className="absolute left-0" style={{ top: `${11 + i * 7}%`, width: `${13 - i * 2}vmin`, height: `${13 - i * 2}vmin`, animation: `nube-pasa ${26 + i * 9}s linear ${-i * 13 - 4}s infinite` }}><Arte id={v} vivo className="h-full w-full" /></div>)}</div>
      <Aire key={T.id} aire={T.aire} />
      <Hud className="absolute inset-x-0 top-0" izquierda={
        <button type="button" aria-label={`${p.nombre}. Cambiar de personaje`} data-avatar onClick={() => { fx.boton(); setQuienSoy(true); }} className="carta relative h-[68px] w-[68px] !rounded-full p-1.5 transition-transform active:scale-90"><Avatar id={p.avatar} className="h-full w-full" /><span className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-uva text-white" aria-hidden><svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"><path d="M4 9a8 8 0 0 1 14-3l2 2M20 15a8 8 0 0 1-14 3l-2-2M20 3v5h-5M4 21v-5h5" /></svg></span></button>
      } titulo={cuantos > 1 ? <span className="titulo-sombra hidden truncate text-xl sm:block">{p.nombre}</span> : undefined} />
      <nav className="absolute inset-x-0 bottom-0 z-20 flex items-end justify-center gap-[clamp(3px,1.6vw,26px)] px-1.5" style={{ paddingBottom: 'max(10px, var(--s-abajo))' }}>
        <BotonDock arte={temaPorId(p.tema).icono} nombre="Aventura" color={temaPorId(p.tema).color} onClick={() => setTema(true)} />
        <BotonDock arte="bloques" nombre="Misiones" color="#4fc08a" onClick={() => ir({ p: 'misiones' })} />
        <BotonDock arte="martillo" nombre="Taller" color="#a9b6d6" onClick={() => ir({ p: 'taller' })} />
        <BotonDock arte="cofre" nombre="Bóveda" color="#f5a83c" onClick={() => ir({ p: 'boveda' })} />
        <button type="button" aria-label="Zona de Padres" onClick={() => { fx.toque(); setAcceso(true); }} className="relative flex min-w-[64px] flex-col items-center text-white">
          <span className="flex h-[clamp(64px,10vmin,92px)] w-[clamp(64px,10vmin,92px)] items-center justify-center rounded-[22px] bg-tinta/60"><IcPadres className="h-1/2 w-1/2" /></span>
          <span className="titulo-sombra mt-1 text-sm leading-none" style={{ WebkitTextStrokeWidth: 4 }}>Papás</span>
          {nueva && <span className="absolute right-0 top-0 h-4 w-4 rounded-full border-2 border-white bg-coral" role="status" aria-label="Hay una actualización" />}
        </button>
      </nav>
      {salta && (
        <Modal titulo="Prueba para abrir el mundo" onCerrar={() => setSalta(null)} className="w-[min(94vw,520px)] text-center">
          <div className="relative mx-auto h-[clamp(96px,24vmin,170px)] w-[clamp(96px,24vmin,170px)]"><Arte id={salta.icono} vivo className="h-full w-full" /><span className="absolute -bottom-1 -right-2 flex h-14 w-14 items-center justify-center rounded-full bg-tinta text-white"><IcCandado className="h-8 w-8" /></span></div>
          <h2 className="mt-3 text-[clamp(1.4rem,5vmin,2rem)] font-bold leading-tight">{salta.n}. {salta.nombre}</h2>
          <p className="mt-2 text-lg leading-snug">¿Ya sabes lo de los mundos anteriores? Haz una prueba de 10 preguntas. Con {PARA_SALTAR} a la primera se abre este mundo, y los de antes también.</p>
          <div className="mt-5 flex flex-wrap justify-center gap-3"><Boton color="crema" onClick={() => setSalta(null)}>Ahora no</Boton><Boton color="verde" data-prueba onClick={() => { const n = salta.n; setSalta(null); fx.desbloqueo(); ir({ p: 'salto', n, vuelta: Date.now() }); }}><IcPlay className="h-8 w-8" />Hacer la prueba</Boton></div>
        </Modal>
      )}
      {tema && <PanelAventura valor={p.tema} onListo={(t) => { setTema(false); if (t !== p.tema) setCambia(t); }} />}
      {cambia && <TelonAventura tema={cambia} alCubrir={() => cambiar({ tema: cambia })} alAcabar={() => setCambia(null)} />}
      {quienSoy && <PanelAvatar valor={p.avatar} onJugador={() => { setQuienSoy(false); ir({ p: 'perfiles' }); }} onListo={(a) => { setQuienSoy(false); if (a === p.avatar) return; cambiar({ avatar: a }); fx.desbloqueo(); setPose('brinca'); setTimeout(() => { chispearEn(quien.current, 34); void decir('¡Qué buen disfraz!'); }, 120); setTimeout(() => setPose('quieto'), 1500); }} />}
      {acceso && <Acceso motivo="Escribe tu PIN para entrar a la Zona de Padres." onCerrar={() => setAcceso(false)} onListo={() => { setAcceso(false); ir({ p: 'padres' }); }} />}
    </main>
  );
}
