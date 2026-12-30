import { useEffect, useState } from 'react';
import { fx } from '../audio/efectos';
import { musica } from '../audio/musica';
import { decir } from '../audio/voz';
import { guardarYa, useEstado, usePerfil } from '../core/estado';
import { tacto } from '../core/haptica';
import type { Premio } from '../core/tipos-estado';
import { Acceso } from '../ui/Acceso';
import { Boton, BotonAtras, chispear, Modal } from '../ui/basicos';
import { Compa } from '../ui/Compa';
import { FotoPremio } from '../ui/FotoPremio';
import { Hud, Titulo } from '../ui/Hud';
import { Moneda } from '../ui/iconos';
import { atras, ir } from '../ui/nav';

/** Bóveda de Oro: premios de verdad que entregan los papás con su PIN. */
export function Boveda() {
  const p = usePerfil()!;
  const premios = useEstado((s) => s.premios);
  const canjear = useEstado((s) => s.canjear);
  const [pide, setPide] = useState<Premio | null>(null);
  const [ganado, setGanado] = useState<Premio | null>(null);
  useEffect(() => { musica('museo'); void decir(p.oro ? `Tienes ${p.oro} ${p.oro === 1 ? 'moneda' : 'monedas'} de oro` : 'Ganas una moneda de oro al terminar cada mundo'); }, []); // eslint-disable-line
  const tocar = (x: Premio) => {
    const falta = x.costo - p.oro;
    if (falta > 0) { fx.suave(); return void decir([{ voz: `${x.titulo}.` }, { voz: falta === 1 ? 'Te falta una moneda de oro' : `Te faltan ${falta} monedas de oro` }]); }
    fx.desbloqueo();
    void decir([{ voz: `${x.titulo}.` }, { voz: '¡Ya te alcanza! Llama a tus papás' }]);
    setPide(x);
  };
  const entregar = () => {
    const x = pide!;
    setPide(null);
    if (!canjear(x.id)) return;
    void guardarYa();
    setGanado(x);
    fx.oro();
    tacto.exito();
    setTimeout(() => { fx.fanfarria(); for (let i = 0; i < 6; i++) chispear((innerWidth * (i + 0.5)) / 6, innerHeight * 0.3, 16, { f: 'confeti', vel: 380, tam: 7, g: 300, vida: 2.2 }); }, 500);
    void decir([{ voz: '¡Felicidades! Ganaste:' }, { voz: x.titulo }]);
  };
  return (
    <main className="absolute inset-0 flex flex-col overflow-hidden bg-[radial-gradient(ellipse_at_50%_10%,#a8702a,#5a3218_55%,#2f1a16)]">
      <svg viewBox="0 0 400 400" className="pointer-events-none absolute left-1/2 top-1/2 h-[130vmin] w-[130vmin] -translate-x-1/2 -translate-y-1/2 opacity-20" aria-hidden><circle cx="200" cy="200" r="180" fill="none" stroke="#ffd84a" strokeWidth="14" /><circle cx="200" cy="200" r="140" fill="none" stroke="#ffd84a" strokeWidth="6" strokeDasharray="26 18" />{Array.from({ length: 12 }, (_, i) => <circle key={i} cx={200 + 160 * Math.cos(i * 0.5236)} cy={200 + 160 * Math.sin(i * 0.5236)} r="7" fill="#ffd84a" />)}</svg>
      <Hud izquierda={<BotonAtras onClick={() => { if (!atras()) ir({ p: 'mapa' }, true); }} />} titulo={<Titulo className="hidden sm:block">Bóveda de Oro</Titulo>} />
      <div className="sin-barra relative min-h-0 flex-1 overflow-y-auto px-4 pb-6 pt-3">
        {!premios.length && <div className="mt-6 flex flex-col items-center gap-3 text-center text-white"><Compa animo="piensa" className="h-40" /><p className="text-xl">Tus papás pueden agregar premios en la Zona de Padres.</p></div>}
        <div className="mx-auto grid max-w-[1100px] gap-4" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(min(310px, 88vw), 1fr))' }}>
          {premios.map((x, i) => {
            const listo = p.oro >= x.costo;
            return (
              <button key={x.id} type="button" data-premio-id={x.id} onClick={() => tocar(x)} aria-label={`${x.titulo}. Cuesta ${x.costo} monedas de oro. Tienes ${p.oro}`} className="carta a-brotar flex items-center gap-3 p-3 text-left transition-transform active:scale-95" style={{ animationDelay: `${i * 55}ms`, outline: listo ? '6px solid #ffd84a' : undefined }}>
                <FotoPremio foto={x.foto} icono={x.icono} className="h-24 w-24 shrink-0" />
                <span className="min-w-0 flex-1">
                  <span className="line-clamp-2 text-lg font-bold leading-tight">{x.titulo}</span>
                  <span className="mt-1.5 flex items-center gap-2"><span className="h-4 flex-1 overflow-hidden rounded-full bg-tinta/15"><span className="block h-full rounded-full bg-[linear-gradient(#ffe27a,#f0a51e)] transition-[width] duration-700" style={{ width: `${Math.min(100, (p.oro / x.costo) * 100)}%` }} /></span></span>
                  <span className="mt-1 flex items-center gap-1 text-lg font-bold"><Moneda tipo="oro" className="h-8 w-8" />{Math.min(p.oro, x.costo)} / {x.costo}{listo && <span className="a-latir ml-auto rounded-full bg-hoja px-3 py-1 text-base text-white">¡Ya puedes!</span>}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
      {pide && <Acceso motivo={`Para entregar «${pide.titulo}» escribe tu PIN.`} onCerrar={() => setPide(null)} onListo={entregar} />}
      {ganado && (
        <Modal titulo="¡Premio ganado!" onCerrar={() => setGanado(null)} className="w-[min(92vw,460px)] text-center">
          <h2 className="titulo-mago text-4xl">¡Felicidades!</h2>
          <FotoPremio foto={ganado.foto} icono={ganado.icono} className="a-flotar mx-auto my-4 h-[min(11rem,34vh)] w-[min(11rem,34vh)]" />
          <p className="mb-4 text-2xl font-bold">{ganado.titulo}</p>
          <Boton color="verde" onClick={() => setGanado(null)}>¡Gracias!</Boton>
        </Modal>
      )}
    </main>
  );
}
