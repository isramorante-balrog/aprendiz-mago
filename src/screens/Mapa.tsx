import { useEffect, useMemo, useRef, useState } from 'react';
import { fx } from '../audio/efectos';
import { musica } from '../audio/musica';
import { decir, useHabla } from '../audio/voz';
import { progresoUnidad, siguienteLeccion, unidadAbierta, useEstado, usePerfil } from '../core/estado';
import { UNIDADES } from '../data/curriculo';
import type { Unidad } from '../data/tipos';
import { temaPorId } from '../scenes/temas';
import { Acceso } from '../ui/Acceso';
import { Arte } from '../ui/Arte';
import { Avatar } from '../ui/Figura';
import { Boton, Modal, chispearEn } from '../ui/basicos';
import { Compa } from '../ui/Compa';
import { Hud } from '../ui/Hud';
import { IcCandado, IcPadres, Moneda } from '../ui/iconos';
import { ir } from '../ui/nav';
import { hayNovedad, useNovedad } from '../ui/novedad';
import { ElegirTema } from './Perfiles';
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

function Isla({ u, lado, estado, frac, oro, actual, onTocar }: { u: Unidad; lado: number; estado: 'cerrada' | 'abierta'; frac: number; oro: boolean; actual: boolean; onTocar: (el: HTMLElement) => void }) {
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
        {ADORNOS[u.n].map(([a, x, y, t], i) => (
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
    <button type="button" aria-label={nombre} onClick={() => { fx.boton(); void decir(nombre); onClick(); }} className="flex min-w-[68px] flex-col items-center transition-transform active:translate-y-1 active:scale-95">
      <span className="flex h-[clamp(66px,10vmin,92px)] w-[clamp(66px,10vmin,92px)] items-center justify-center rounded-[22px] p-1.5" style={{ background: color, boxShadow: `0 6px 0 color-mix(in srgb, ${color}, #000 32%), inset 0 3px 0 rgba(255,255,255,.4)` }}><Arte id={arte} vivo className="h-full w-full" /></span>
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
  const cielos = `linear-gradient(90deg, ${UNIDADES.map((u, i) => `${u.colores.cielo} ${((xDe(i) + lado / 2) / total) * 100}%`).join(', ')})`;
  const cielos2 = `linear-gradient(90deg, ${UNIDADES.map((u, i) => `${u.colores.cielo2} ${((xDe(i) + lado / 2) / total) * 100}%`).join(', ')})`;

  const tocar = (u: Unidad, el: HTMLElement) => {
    if (unidadAbierta(p, u.n, exploracion)) { fx.pop(); chispearEn(el, 16); void decir(u.nombre); setTimeout(() => ir({ p: 'mundo', n: u.n }), 260); } else { fx.suave(); void decir('Este mundo se abre cuando termines el anterior. ¡Ya casi!'); }
  };
  return (
    <main className="absolute inset-0 overflow-hidden bg-noche">
      <div ref={caja} className="sin-barra absolute inset-0 overflow-x-auto overflow-y-hidden" onScroll={(e) => { if (lejos.current) lejos.current.style.transform = `translateX(${-e.currentTarget.scrollLeft * 0.35}px)`; }}>
        <div className="relative h-full" style={{ width: total }}>
          <div className="absolute inset-0" style={{ background: cielos }} />
          <div className="absolute inset-0" style={{ background: cielos2, maskImage: 'linear-gradient(transparent 20%, #000 92%)' }} />
          <svg className="absolute inset-0" width={total} height={h} aria-hidden>
            {Array.from({ length: 46 }, (_, i) => <circle key={i} cx={total * (0.84 + ((i * 0.6180339) % 1) * 0.16)} cy={((i * 71.3) % 100) * h * 0.008} r={1 + (i % 3) * 0.7} fill="#fff" opacity={0.5 + (i % 4) * 0.12} />)}
            {Array.from({ length: Math.ceil(total / 180) }, (_, i) => <g key={i} transform={`translate(${i * 180 + (i % 3) * 40} ${h * (0.86 + (i % 2) * 0.05)}) scale(${1.6 + (i % 3) * 0.5})`} fill="#fff" opacity=".55"><ellipse rx="52" ry="16" /><circle cx="-18" cy="-10" r="17" /><circle cx="12" cy="-14" r="21" /></g>)}
            <path d={camino} fill="none" stroke="rgba(255,255,255,.35)" strokeWidth="20" strokeLinecap="round" />
            <path d={camino} fill="none" stroke="#fff" strokeWidth="8" strokeLinecap="round" strokeDasharray="1 24" />
          </svg>
          {UNIDADES.map((u, i) => {
            const pr = progresoUnidad(p, u.n);
            return (
              <div key={u.n} className="absolute" style={{ left: xDe(i), top: yDe(i) }}>
                <Isla u={u} lado={lado} estado={unidadAbierta(p, u.n, exploracion) ? 'abierta' : 'cerrada'} frac={pr.hechas / pr.total} oro={p.unidadesOro.includes(u.n)} actual={u.n === actual} onTocar={(el) => tocar(u, el)} />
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
      <Hud className="absolute inset-x-0 top-0" izquierda={
        <button type="button" aria-label={`${p.nombre}. Cambiar de jugador`} onClick={() => { fx.boton(); ir({ p: 'perfiles' }); }} className="carta h-[68px] w-[68px] !rounded-full p-1.5 transition-transform active:scale-90"><Avatar id={p.avatar} className="h-full w-full" /></button>
      } titulo={cuantos > 1 ? <span className="titulo-sombra hidden truncate text-xl sm:block">{p.nombre}</span> : undefined} />
      <nav className="absolute inset-x-0 bottom-0 z-20 flex items-end justify-center gap-[clamp(6px,2.4vw,26px)] px-3" style={{ paddingBottom: 'max(10px, var(--s-abajo))' }}>
        <BotonDock arte={temaPorId(p.tema).icono} nombre="Aventura" color={temaPorId(p.tema).color} onClick={() => setTema(true)} />
        <BotonDock arte="martillo" nombre="Taller" color="#a9b6d6" onClick={() => ir({ p: 'taller' })} />
        <BotonDock arte="robot" nombre="Garaje" color="#58c98a" onClick={() => ir({ p: 'museo' })} />
        <BotonDock arte="cofre" nombre="Bóveda" color="#f5a83c" onClick={() => ir({ p: 'boveda' })} />
        <button type="button" aria-label="Zona de Padres" onClick={() => { fx.toque(); setAcceso(true); }} className="relative flex min-w-[64px] flex-col items-center text-white">
          <span className="flex h-[clamp(66px,10vmin,92px)] w-[clamp(66px,10vmin,92px)] items-center justify-center rounded-[22px] bg-tinta/60"><IcPadres className="h-1/2 w-1/2" /></span>
          <span className="titulo-sombra mt-1 text-sm leading-none" style={{ WebkitTextStrokeWidth: 4 }}>Papás</span>
          {nueva && <span className="absolute right-0 top-0 h-4 w-4 rounded-full border-2 border-white bg-coral" role="status" aria-label="Hay una actualización" />}
        </button>
      </nav>
      {tema && (
        <Modal titulo="Elige tu aventura" onCerrar={() => setTema(false)} className="!bg-[#3a2a7c] !shadow-[0_10px_0_#1d1650,inset_0_0_0_5px_#6a4fc4]">
          <h2 className="titulo-sombra mb-4 text-center text-3xl">Elige tu aventura</h2>
          <ElegirTema valor={p.tema} onElegir={(t) => cambiar({ tema: t })} />
          <div className="mt-5 flex justify-center"><Boton color="verde" onClick={() => setTema(false)}>¡Listo!</Boton></div>
        </Modal>
      )}
      {acceso && <Acceso motivo="Escribe tu PIN para entrar a la Zona de Padres." onCerrar={() => setAcceso(false)} onListo={() => { setAcceso(false); ir({ p: 'padres' }); }} />}
    </main>
  );
}
