import { useEffect, useMemo, useRef, useState } from 'react';
import { fx } from '../audio/efectos';
import { musica } from '../audio/musica';
import { decir } from '../audio/voz';
import { usePerfil } from '../core/estado';
import { tacto } from '../core/haptica';
import { CATEGORIAS, PIEZAS, type Categoria } from '../data/coleccion';
import { EscenaCanvas } from '../scenes/EscenaCanvas';
import { Exhibidor } from '../scenes/museo';
import { Boton, BotonAtras } from '../ui/basicos';
import { Hud, Titulo } from '../ui/Hud';
import { Moneda } from '../ui/iconos';
import { atras, ir } from '../ui/nav';
import { modeloDe, VistaPieza } from '../ui/Pieza';
import { useVentana } from '../ui/util';
import { Pestanas } from './Taller';

/** Garaje y Museo: la colección se arma, se arrastra y hace ruido. */
export function Museo() {
  const p = usePerfil()!;
  const [cat, setCat] = useState<Categoria>(() => CATEGORIAS.find((c) => PIEZAS.some((z) => z.categoria === c.id && p.coleccion.includes(z.id)))?.id ?? 'mecha');
  const todas = PIEZAS.filter((z) => z.categoria === cat);
  const mias = todas.filter((z) => p.coleccion.includes(z.id));
  const armable = cat === 'mecha' || cat === 'caballeros';
  const [sel, setSel] = useState<string | null>(null);
  const actual = armable ? null : (mias.find((z) => z.id === sel) ?? mias[0] ?? null);
  const completo = mias.length === todas.length;
  const escena = useMemo(() => {
    if (armable) return new Exhibidor(cat, modeloDe(todas[0]).modelo, new Set([...mias.map((z) => z.id), ...(cat === 'caballeros' ? ['cuerpo'] : [])]));
    return actual ? new Exhibidor(cat, actual.id, null) : null;
  }, [cat, actual?.id]); // eslint-disable-line
  const bajo = useVentana().h < 480;
  if (escena) escena.techo = bajo ? 78 : 164;
  const pestanas = <Pestanas compacta={bajo} valor={cat} onElegir={(c) => { setSel(null); setCat(c); }} />;
  const ini = useRef<{ x: number; movio: boolean } | null>(null);

  useEffect(() => { musica('museo'); }, []);
  useEffect(() => {
    if (!armable) return;
    if (completo && escena) {
      const t = setTimeout(() => { escena.festejar(); escena.tocar(); fx.fanfarria(); tacto.exito(); void decir(cat === 'mecha' ? '¡Mega Robot completo! ¡Tócalo para disparar!' : '¡Caballero completo! ¡Qué valiente!'); }, 700);
      return () => clearTimeout(t);
    }
    void decir(mias.length ? 'Te faltan piezas. ¡Consíguelas en el Taller!' : 'Aquí se arma tu colección. ¡Consigue la primera pieza en el Taller!');
  }, [cat]); // eslint-disable-line

  return (
    <main className="absolute inset-0 flex flex-col overflow-hidden bg-[#33365a]">
      <div className="absolute inset-0" role="button" tabIndex={0} aria-label="Exhibidor: toca o arrastra" data-exhibidor style={{ touchAction: 'none', bottom: 116 }}
        onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); ini.current = { x: e.clientX, movio: false }; }}
        onPointerMove={(e) => { if (!ini.current) return; if (Math.abs(e.clientX - ini.current.x) > 14) ini.current.movio = true; if (ini.current.movio) escena?.arrastrar((e.clientX / innerWidth) * 2 - 1); }}
        onPointerUp={() => { if (ini.current && !ini.current.movio) { escena?.tocar(); tacto.medio(); } ini.current = null; }}
        onKeyDown={(e) => { if (e.key === 'Enter') escena?.tocar(); }}>
        {escena ? <EscenaCanvas escena={escena} /> : (
          <div className="flex h-full flex-col items-center justify-center gap-4 bg-[linear-gradient(#3b4a78,#7f93c4)] px-6 pt-32 text-center text-white">
            <div className="silueta h-40 w-64 opacity-80"><VistaPieza pieza={todas[0]} className="h-full w-full brightness-0 opacity-30" /></div>
            <p className="titulo-sombra text-2xl">¡Este lugar espera tu primera pieza!</p>
          </div>
        )}
      </div>
      <Hud izquierda={<BotonAtras onClick={() => { if (!atras()) ir({ p: 'mapa' }, true); }} />} titulo={bajo ? pestanas : <Titulo className="hidden sm:block">Mi Garaje</Titulo>} />
      {!bajo && pestanas}
      <div className="pointer-events-none flex-1" />
      <div className="relative z-10 flex items-center gap-3 bg-[#262a4d] px-3 pt-3 shadow-[0_-6px_0_#ffd84a]" style={{ paddingBottom: 'max(12px, var(--s-abajo))', minHeight: 116 }}>
        <div className="sin-barra flex min-w-0 flex-1 gap-3 overflow-x-auto py-1">
          {todas.map((z) => {
            const mia = p.coleccion.includes(z.id);
            return (
              <button key={z.id} type="button" aria-label={mia ? z.nombre : `${z.nombre}, falta conseguirla`} onClick={() => { if (mia) { fx.pop(); setSel(z.id); void decir(`${z.nombre}. ${z.dato}`); if (armable) escena?.tocar(); } else { fx.suave(); void decir([{ voz: z.nombre }, { voz: `Cuesta ${z.costo} monedas de plata` }]); } }}
                className="carta relative h-[84px] w-[92px] shrink-0 p-2 transition-transform active:scale-90" style={{ background: mia ? undefined : '#8a8fb5', outline: actual?.id === z.id ? '5px solid #ffd84a' : undefined }}>
                <VistaPieza pieza={z} className={`h-full w-full ${mia ? '' : 'opacity-35 brightness-0'}`} />
                {!mia && <span className="absolute -bottom-1 -right-1 flex h-8 items-center rounded-full bg-tinta pr-2 text-sm font-bold text-white"><Moneda tipo="plata" className="h-8 w-8" />{z.costo}</span>}
              </button>
            );
          })}
        </div>
        {!completo && <Boton color="verde" className="shrink-0 !px-4" onClick={() => ir({ p: 'taller' })}>Taller</Boton>}
      </div>
    </main>
  );
}
