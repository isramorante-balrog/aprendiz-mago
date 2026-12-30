import { useEffect, useState } from 'react';
import { fx } from '../audio/efectos';
import { decir, useHabla } from '../audio/voz';
import { useEstado } from '../core/estado';
import type { TemaId } from '../core/tipos-estado';
import { TEMAS } from '../scenes/temas';
import { Arte } from '../ui/Arte';
import { Avatar } from '../ui/Figura';
import { Boton, BotonAtras } from '../ui/basicos';
import { Compa } from '../ui/Compa';
import { IcMas, IcPlay } from '../ui/iconos';
import { atras, ir, useNav } from '../ui/nav';
import { AVATARES } from '../ui/util';

const FONDO = 'absolute inset-0 flex flex-col overflow-hidden bg-[radial-gradient(ellipse_at_50%_0%,#7b5be0,#35246f_60%,#1d1650)]';
/** Cielo estrellado compartido por las pantallas de perfil. */
const Estrellas = () => (
  <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" aria-hidden>
    {Array.from({ length: 70 }, (_, i) => <circle key={i} cx={(i * 97.13) % 400} cy={(i * 61.7) % 400} r={0.5 + (i % 4) * 0.35} fill={i % 6 ? '#fff' : '#ffe066'} opacity={0.35 + (i % 5) * 0.13} />)}
    <path d="M0 372Q60 340 130 362Q210 332 280 360Q340 340 400 366V400H0Z" fill="#1d1650" opacity=".55" /><path d="M0 388Q90 366 190 384Q300 364 400 386V400H0Z" fill="#150f3d" opacity=".6" />
  </svg>
);
const margen = { paddingTop: 'max(12px, var(--s-arriba))', paddingLeft: 'max(14px, var(--s-izq))', paddingRight: 'max(14px, var(--s-der))', paddingBottom: 'max(12px, var(--s-abajo))' };

export function Perfiles() {
  const perfiles = useEstado((s) => s.perfiles);
  const elegir = useEstado((s) => s.elegirPerfil);
  const pila = useNav((s) => s.pila.length);
  useEffect(() => { void decir('¿Quién va a jugar?'); }, []);
  return (
    <main className={FONDO} style={margen}>
      <Estrellas />
      <div className="relative flex items-center gap-3">{pila > 0 && <BotonAtras onClick={() => atras()} />}<h1 className="titulo-mago flex-1 text-center text-[clamp(1.7rem,7vmin,3.4rem)]">¿Quién va a jugar?</h1></div>
      <div className="sin-barra relative flex flex-1 flex-wrap content-center items-center justify-center gap-5 overflow-y-auto py-4">
        {perfiles.map((p, i) => (
          <button key={p.id} type="button" className="a-brotar flex w-36 flex-col items-center gap-2 transition-transform active:scale-90" style={{ animationDelay: `${i * 90}ms` }} onClick={() => { fx.pop(); elegir(p.id); void decir('¡Vamos a jugar!'); setTimeout(() => ir({ p: 'mapa' }, true), 600); }}>
            <span className="carta h-32 w-32 p-3"><Avatar id={p.avatar} vivo className="h-full w-full" /></span>
            <span className="titulo-sombra max-w-full truncate text-xl">{p.nombre}</span>
          </button>
        ))}
        <button type="button" className="flex w-36 flex-col items-center gap-2 transition-transform active:scale-90" onClick={() => { fx.boton(); ir({ p: 'nuevo' }); }}>
          <span className="flex h-32 w-32 items-center justify-center rounded-[26px] border-4 border-dashed border-white/60 text-white"><IcMas className="h-16 w-16" /></span>
          <span className="titulo-sombra text-xl">Nuevo mago</span>
        </button>
      </div>
    </main>
  );
}

/** Tarjetas de temática: se elige tocando, sin leer. */
export function ElegirTema({ valor, onElegir }: { valor: TemaId; onElegir: (t: TemaId) => void }) {
  return (
    <div className="flex flex-wrap items-stretch justify-center gap-3">
      {TEMAS.map((t) => (
        <button key={t.id} type="button" aria-pressed={valor === t.id} onClick={() => { fx.pop(); void decir(t.nombre); onElegir(t.id); }}
          className="flex w-[clamp(102px,14.5vw,150px)] flex-col items-center gap-1 rounded-3xl p-2 pb-3 text-white transition-transform active:scale-95" style={{ background: `linear-gradient(${t.color}, color-mix(in srgb, ${t.color}, #1d1650 45%))`, boxShadow: valor === t.id ? '0 0 0 6px #ffd84a, 0 10px 20px rgba(0,0,0,.35)' : '0 6px 0 rgba(0,0,0,.28)', transform: valor === t.id ? 'scale(1.05)' : undefined }}>
          <Arte id={t.icono} vivo className="h-[clamp(64px,10vmin,92px)] w-auto" />
          <span className="text-[15px] font-semibold leading-tight">{t.nombre}</span>
        </button>
      ))}
    </div>
  );
}

export function NuevoPerfil() {
  const crear = useEstado((s) => s.crearPerfil);
  const pila = useNav((s) => s.pila.length);
  const [paso, setPaso] = useState(0);
  const [nombre, setNombre] = useState('');
  const [avatar, setAvatar] = useState(AVATARES[0]);
  const [tema, setTema] = useState<TemaId>('carros');
  useEffect(() => { void decir(['¿Cómo te llamas? Pide ayuda para escribir tu nombre', 'Elige tu personaje', 'Elige tu aventura. Puedes cambiarla cuando quieras'][paso], true); }, [paso]);
  const habla = useHabla((s) => s.si);
  const seguir = () => {
    if (paso < 2) return setPaso(paso + 1);
    crear({ nombre: nombre.trim().slice(0, 16) || 'Aprendiz', avatar, tema });
    fx.fanfarria();
    ir({ p: 'mapa' }, true);
  };
  const regresar = paso > 0 ? () => setPaso(paso - 1) : pila > 0 ? () => { atras(); } : undefined;
  return (
    <main className={FONDO} style={margen}>
      <Estrellas />
      <div className="relative flex min-h-[68px] items-center gap-3">
        {regresar && <BotonAtras onClick={regresar} />}
        <h1 className="titulo-mago flex-1 text-center text-[clamp(1.5rem,6.4vmin,3rem)]">{['¿Cómo te llamas?', 'Elige tu personaje', 'Elige tu aventura'][paso]}</h1>
        {regresar && <span className="w-[68px]" />}
      </div>
      <form className="relative flex min-h-0 flex-1 flex-col items-center gap-4" onSubmit={(e) => { e.preventDefault(); fx.boton(); seguir(); }}>
        <div key={paso} className="a-entrar sin-barra flex w-full min-h-0 flex-1 flex-col items-center overflow-y-auto py-4">
          <div className="my-auto w-full">
            {paso === 0 && <div className="flex flex-col items-center gap-3"><Compa animo={habla ? 'habla' : 'calma'} className="a-flotar h-[min(30vmin,240px)] w-auto" /><input autoComplete="off" autoCorrect="off" spellCheck={false} maxLength={16} value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder="Tu nombre" aria-label="Nombre del niño o la niña" className="carta mx-auto block w-[min(88vw,520px)] px-6 py-5 text-center text-4xl font-semibold outline-none placeholder:text-tinta/30" /></div>}
            {paso === 1 && (
              <div className="mx-auto grid gap-3 px-2" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(clamp(76px, 10.5vw, 118px), 1fr))', maxWidth: 1010 }}>
                {AVATARES.map((a) => <button key={a} type="button" aria-label={a} aria-pressed={avatar === a} onClick={() => { fx.pop(); void decir(a); setAvatar(a); }} className="carta aspect-square p-2 transition-transform active:scale-90" style={avatar === a ? { outline: '7px solid #ffd84a', transform: 'scale(1.06)' } : undefined}><Avatar id={a} vivo={avatar === a} className="h-full w-full" /></button>)}
              </div>
            )}
            {paso === 2 && <ElegirTema valor={tema} onElegir={setTema} />}
          </div>
        </div>
        <Boton type="submit" color="verde" redondo className="a-latir shrink-0 !h-20 !w-20" aria-label={paso < 2 ? 'Seguir' : 'Empezar'}><IcPlay className="ml-1 h-11 w-11" /></Boton>
      </form>
    </main>
  );
}
