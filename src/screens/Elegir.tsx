import { useEffect, useRef, useState } from 'react';
import { fx } from '../audio/efectos';
import { decir } from '../audio/voz';
import { tacto } from '../core/haptica';
import type { TemaId } from '../core/tipos-estado';
import { TEMAS, temaPorId } from '../scenes/temas';
import { Arte } from '../ui/Arte';
import { Boton, chispear, Modal } from '../ui/basicos';
import { Avatar } from '../ui/Figura';
import { AVATARES, useVentana } from '../ui/util';

/**
 * Tarjetas de temática: se elige tocando, sin leer. Llenan el espacio que les
 * den, siempre en filas completas, así ninguna queda escondida.
 */
export function ElegirTema({ valor, onElegir }: { valor: TemaId; onElegir: (t: TemaId) => void }) {
  const { w, h } = useVentana();
  const columnas = w > h * 1.15 ? 6 : w > h * 0.72 ? 4 : 3;
  const elige = (t: TemaId, frase = temaPorId(t).nombre) => { fx.pop(); tacto.leve(); void decir(frase); onElegir(t); };
  const tarjeta = 'flex min-h-0 min-w-0 flex-col items-center justify-end gap-0.5 overflow-hidden rounded-[22px] px-1 pb-1.5 pt-1 text-white transition-transform active:scale-95';
  const letra = 'flex h-[2.3em] shrink-0 items-center text-center text-[clamp(12px,min(2.1vh,3.6vw),20px)] font-semibold leading-[1.1]';
  return (
    <div className="grid h-full w-full gap-[clamp(7px,1.6vmin,16px)] p-1.5" style={{ gridTemplateColumns: `repeat(${columnas}, minmax(0, 1fr))`, gridTemplateRows: `repeat(${TEMAS.length / columnas}, minmax(0, 1fr)) minmax(0, 0.42fr)` }}>
      {TEMAS.map((t) => (
        <button key={t.id} type="button" aria-label={t.nombre} aria-pressed={valor === t.id} data-tema={t.id} onClick={() => elige(t.id)}
          className={tarjeta} style={{ background: `linear-gradient(${t.color}, color-mix(in srgb, ${t.color}, #1d1650 45%))`, boxShadow: valor === t.id ? '0 0 0 5px #ffd84a, 0 8px 16px rgba(0,0,0,.35)' : '0 5px 0 rgba(0,0,0,.28)' }}>
          <Arte id={t.icono} vivo={valor === t.id} className="min-h-0 w-full flex-1" />
          <span className={letra}>{t.nombre}</span>
        </button>
      ))}
      <button type="button" aria-label="¡Sorpresa!" onClick={() => { const otros = TEMAS.filter((t) => t.id !== valor); elige(otros[Math.floor(Math.random() * otros.length)].id, '¡Sorpresa!'); }}
        className="flex min-h-0 min-w-0 items-center justify-center gap-3 overflow-hidden rounded-[22px] px-3 text-white transition-transform active:scale-95" style={{ gridColumn: '1 / -1', background: 'linear-gradient(100deg, #ef5b6b, #ffb52e, #58c98a, #47b5e6, #a98cf0)', boxShadow: '0 5px 0 rgba(0,0,0,.28)' }}>
        <Arte id="premio" vivo className="h-[84%] w-16" />
        <span className="titulo-sombra text-[clamp(18px,min(3vh,5vw),28px)] font-semibold" style={{ WebkitTextStrokeWidth: 3 }}>¡Sorpresa!</span>
      </button>
    </div>
  );
}

export function RejaAvatares({ valor, onElegir }: { valor: string; onElegir: (a: string) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { ref.current?.querySelector('[aria-pressed=true]')?.scrollIntoView({ block: 'center' }); }, []);
  return (
    <div ref={ref} className="mx-auto grid w-full gap-[clamp(8px,1.6vmin,14px)] p-2" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(clamp(68px, 10.5vw, 118px), 1fr))', maxWidth: 1010 }}>
      {AVATARES.map((a) => <button key={a} type="button" aria-label={a} aria-pressed={valor === a} onClick={() => { fx.pop(); void decir(a); onElegir(a); }} className="carta aspect-square p-1.5 transition-transform active:scale-90" style={valor === a ? { outline: '6px solid #ffd84a', transform: 'scale(1.05)' } : undefined}><Avatar id={a} vivo={valor === a} cabe className="h-full w-full" /></button>)}
    </div>
  );
}

const PANEL = '!bg-[#3a2a7c] !shadow-[0_10px_0_#1d1650,inset_0_0_0_5px_#6a4fc4] flex flex-col !overflow-hidden !p-[clamp(12px,2.4vmin,24px)]';
/** En teléfonos acostados el botón va junto al título, para darle todo el alto a las tarjetas. */
const Cabecera = ({ titulo, boton }: { titulo: string; boton?: React.ReactNode }) => (
  <div className="mb-2 flex shrink-0 items-center justify-center gap-4"><h2 className="titulo-sombra min-w-0 flex-1 text-center text-[clamp(1.35rem,5.6vmin,2.4rem)] leading-tight">{titulo}</h2>{boton}</div>
);

export function PanelAventura({ valor, onListo }: { valor: TemaId; onListo: (t: TemaId) => void }) {
  const [t, setT] = useState(valor); const { w, h } = useVentana(); const bajo = h < 520 && w > h;
  useEffect(() => { void decir('Elige tu aventura', true); }, []);
  const boton = <Boton color="verde" className="a-latir shrink-0" onClick={() => onListo(t)}>¡Listo!</Boton>;
  return (
    <Modal titulo="Elige tu aventura" onCerrar={() => onListo(t)} className={PANEL} estilo={{ width: bajo ? '100%' : w > h ? 'min(94vw, 150vh, 1180px)' : 'min(96vw, 820px)', height: bajo ? '100%' : w > h ? 'min(100%, 760px)' : 'min(100%, 1100px, 190vw)' }}>
      <Cabecera titulo="Elige tu aventura" boton={bajo ? boton : undefined} />
      <div className="min-h-0 flex-1"><ElegirTema valor={t} onElegir={setT} /></div>
      {!bajo && <div className="flex shrink-0 justify-center pt-4">{boton}</div>}
    </Modal>
  );
}

export function PanelAvatar({ valor, onListo, onJugador }: { valor: string; onListo: (a: string) => void; onJugador: () => void }) {
  const [a, setA] = useState(valor); const { w, h } = useVentana(); const bajo = h < 520 && w > h;
  useEffect(() => { void decir('Elige tu personaje', true); }, []);
  const botones = (
    <div className={`flex shrink-0 items-center justify-center gap-3 ${bajo ? 'flex-col' : 'pt-3'}`}>
      <Boton color="crema" className="!px-4 !text-lg" onClick={onJugador} aria-label="Cambiar de jugador"><Arte id="amigos" className="h-10 w-10" />Otro jugador</Boton>
      <Boton color="verde" className="a-latir" onClick={() => onListo(a)}>¡Listo!</Boton>
    </div>
  );
  return (
    <Modal titulo="Elige tu personaje" onCerrar={() => onListo(a)} className={PANEL} estilo={{ width: bajo ? '100%' : 'min(96vw, 900px)', height: bajo ? '100%' : 'min(100%, 980px)' }}>
      <Cabecera titulo="Elige tu personaje" />
      <div className={`flex min-h-0 flex-1 gap-3 ${bajo ? 'flex-row items-center' : 'flex-col'}`}>
        <div className={`mx-auto shrink-0 ${bajo ? 'h-[86%] w-[22%]' : 'h-[22%] w-1/2'}`}><Avatar key={a} id={a} vivo pose="brinca" cabe className="a-brotar h-full w-full" /></div>
        <div className="sin-barra min-h-0 flex-1 overflow-y-auto rounded-3xl bg-black/20" style={bajo ? { height: '100%' } : undefined}><RejaAvatares valor={a} onElegir={setA} /></div>
        {botones}
      </div>
    </Modal>
  );
}

/** La aventura nueva cubre la pantalla con su color, grita su frase y descubre el escenario cambiado. */
export function TelonAventura({ tema, alCubrir, alAcabar }: { tema: TemaId; alCubrir: () => void; alAcabar: () => void }) {
  const t = temaPorId(tema);
  const listo = useRef({ alCubrir, alAcabar }); listo.current = { alCubrir, alAcabar };
  useEffect(() => {
    fx.fiu(); const rs = [
      setTimeout(() => { listo.current.alCubrir(); fx.fanfarria(); tacto.exito(); void decir([{ voz: t.nombre }, { voz: t.grito[Math.floor(Math.random() * t.grito.length)] }]); chispear(innerWidth / 2, innerHeight / 2, 46, { f: t.aire.f === 'humo' ? 'confeti' : t.aire.f, c: t.aire.c, vel: 460, tam: 9, g: 200, vida: 1.6 }); }, 460),
      setTimeout(() => fx.fiu(), 1750), setTimeout(() => listo.current.alAcabar(), 2350),
    ];
    return () => rs.forEach(clearTimeout);
  }, [t]);
  return (
    <div className="telon-aventura fixed inset-0 z-[55] flex flex-col items-center justify-center gap-3" style={{ background: `radial-gradient(circle at 50% 45%, color-mix(in srgb, ${t.color}, #fff 45%), ${t.color} 60%, color-mix(in srgb, ${t.color}, #1d1650 45%))` }} aria-hidden>
      <div className="absolute inset-0 opacity-25 telon-rayos" />
      <Arte id={t.icono} vivo className="telon-icono relative h-[min(46vmin,340px)] w-[min(60vmin,440px)]" />
      <p className="titulo-mago relative px-4 text-center text-[clamp(1.8rem,9vmin,4rem)]">{t.nombre}</p>
    </div>
  );
}
