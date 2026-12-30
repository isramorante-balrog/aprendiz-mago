import { useEffect, useMemo, useRef, useState } from 'react';
import { fx } from '../audio/efectos';
import { musica } from '../audio/musica';
import { decir } from '../audio/voz';
import { usePerfil } from '../core/estado';
import { tacto } from '../core/haptica';
import { CATEGORIAS, PIEZAS, type Categoria } from '../data/coleccion';
import { Lienzo3D } from '../tres/Lienzo3D';
import { hay3D } from '../tres/nucleo';
import { Vitrina } from '../tres/vitrina';
import { Boton, BotonAtras } from '../ui/basicos';
import { Hud, Titulo } from '../ui/Hud';
import { Moneda } from '../ui/iconos';
import { atras, ir } from '../ui/nav';
import { VistaPieza } from '../ui/Pieza';
import { useVentana } from '../ui/util';
import { Pestanas } from './Taller';

/** Garaje: la colección en un pedestal que gira, se toca y reacciona. */
export function Museo({ pieza }: { /** Pieza recién conseguida que se presume al entrar. */ pieza?: string }) {
  const p = usePerfil()!;
  const nueva = PIEZAS.find((z) => z.id === pieza);
  const [cat, setCat] = useState<Categoria>(() => nueva?.categoria ?? CATEGORIAS.find((c) => PIEZAS.some((z) => z.categoria === c.id && p.coleccion.includes(z.id)))?.id ?? 'mecha');
  const info = CATEGORIAS.find((c) => c.id === cat)!;
  const todas = PIEZAS.filter((z) => z.categoria === cat);
  const mias = todas.filter((z) => p.coleccion.includes(z.id));
  const [sel, setSel] = useState<string | null>(nueva?.id ?? null);
  const actual = info.arma ? null : (mias.find((z) => z.id === sel) ?? mias[0] ?? null);
  const completo = mias.length === todas.length;
  const escena = useMemo(() => (hay3D() ? new Vitrina() : null), []);
  useEffect(() => () => escena?.fuera(), [escena]);
  const { h, w } = useVentana();
  const bajo = h < 480;
  if (escena) escena.aire = bajo ? { arriba: 0.24, abajo: 0.03 } : w < h ? { arriba: 0.2, abajo: 0.05 } : { arriba: 0.22, abajo: 0.03 };
  const primera = useRef(!!nueva);
  const vacio = !info.arma && !actual;

  useEffect(() => { musica('museo'); }, []);
  useEffect(() => {
    if (!escena || vacio) return;
    let vivo = true;
    const estrena = primera.current && nueva ? nueva : null;
    primera.current = false;
    void escena.muestra(cat, actual, mias.filter((z) => z !== estrena || !info.arma).map((z) => z.id)).then(() => {
      if (!vivo) return;
      if (estrena) { setTimeout(() => vivo && escena.estrena(estrena), 500); return; }
      if (info.arma && completo) setTimeout(() => { if (vivo) { escena.festeja(); void decir(info.completo!); } }, 700);
    });
    return () => { vivo = false; };
  }, [escena, cat, actual?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (nueva && primera.current) { void decir([{ voz: nueva.nombre }, { voz: nueva.dato }]); return; }
    if (vacio) void decir('Aquí se arma tu colección. ¡Consigue la primera pieza en el Taller!');
    else if (info.arma && !completo) void decir(mias.length ? 'Te faltan piezas. ¡Consíguelas en el Taller!' : 'Aquí se arma tu colección. ¡Consigue la primera pieza en el Taller!');
  }, [cat]); // eslint-disable-line react-hooks/exhaustive-deps

  const pestanas = <Pestanas compacta={bajo} valor={cat} onElegir={(c) => { setSel(null); setCat(c); }} />;
  const ini = useRef<{ x: number; x0: number; movio: boolean } | null>(null);
  return (
    <main className="absolute inset-0 flex flex-col overflow-hidden bg-[#33365a]">
      <div className="absolute inset-0" role="button" tabIndex={0} aria-label="Pedestal: toca o arrastra para girar" data-exhibidor style={{ touchAction: 'none', bottom: 116 }}
        onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); ini.current = { x: e.clientX, x0: e.clientX, movio: false }; }}
        onPointerMove={(e) => { const i = ini.current; if (!i) return; if (Math.abs(e.clientX - i.x0) > 12) i.movio = true; if (i.movio) escena?.gira((e.clientX - i.x) / innerWidth); i.x = e.clientX; }}
        onPointerUp={() => { if (ini.current && !ini.current.movio) escena?.toca(); ini.current = null; }}
        onKeyDown={(e) => { if (e.key === 'Enter') escena?.toca(); }}>
        {escena && !vacio ? <Lienzo3D escena={escena} /> : (
          <div className="flex h-full flex-col items-center justify-center gap-4 bg-[radial-gradient(circle_at_50%_60%,#8f9ee0,#3b4a78)] px-6 pt-32 text-center text-white">
            <VistaPieza pieza={actual ?? todas[0]} className={`h-44 w-64 ${vacio ? 'opacity-40 brightness-0' : ''}`} />
            {vacio && <p className="titulo-sombra text-2xl">¡Este lugar espera tu primera pieza!</p>}
          </div>
        )}
      </div>
      <Hud izquierda={<BotonAtras onClick={() => { if (!atras()) ir({ p: 'mapa' }, true); }} />} titulo={bajo ? pestanas : <Titulo className="hidden sm:block">Mi Garaje</Titulo>} />
      {!bajo && pestanas}
      <div className="pointer-events-none flex-1" />
      <div className="relative z-10 flex items-center gap-3 bg-[#262a4d] px-3 pt-3 shadow-[0_-6px_0_#ffd84a]" style={{ paddingBottom: 'max(12px, var(--s-abajo))', minHeight: 116 }}>
        <div key={cat} className="sin-barra flex min-w-0 flex-1 gap-3 overflow-x-auto py-1">
          {[...mias, ...todas.filter((z) => !mias.includes(z))].map((z) => {
            const mia = p.coleccion.includes(z.id);
            return (
              <button key={z.id} type="button" aria-label={mia ? z.nombre : `${z.nombre}, falta conseguirla`} onClick={() => { if (mia) { fx.pop(); tacto.leve(); setSel(z.id); void decir([{ voz: z.nombre }, { voz: z.dato }]); if (info.arma) escena?.toca(); } else { fx.suave(); void decir([{ voz: z.nombre }, { voz: `Cuesta ${z.costo} monedas de plata` }]); } }}
                className="carta relative h-[84px] w-[92px] shrink-0 p-1.5 transition-transform active:scale-90" style={{ background: mia ? undefined : '#8a8fb5', outline: actual?.id === z.id ? '5px solid #ffd84a' : undefined }}>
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
