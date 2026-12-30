import { useEffect, useMemo, useState } from 'react';
import { despertar } from '../audio/motor';
import { musica } from '../audio/musica';
import { fx } from '../audio/efectos';
import { decir, useHabla } from '../audio/voz';
import { useEstado, usePerfil } from '../core/estado';
import { crearEscena } from '../scenes/temas';
import { EscenaCanvas } from '../scenes/EscenaCanvas';
import { Boton, chispear } from '../ui/basicos';
import { Compa } from '../ui/Compa';
import { IcPlay } from '../ui/iconos';
import { ir } from '../ui/nav';

/** Portada viva: la temática del niño juega sola de fondo. */
export function Portada() {
  const p = usePerfil();
  const cuantos = useEstado((s) => s.perfiles.length);
  const habla = useHabla((s) => s.si);
  const [salta, setSalta] = useState(false);
  const escena = useMemo(() => crearEscena(p?.tema ?? 'espacio', 6, 0), [p?.tema]);
  useEffect(() => {
    let n = 0;
    const t = setInterval(() => { if (n++ < 5) escena.acierto(); }, 2600);
    return () => clearInterval(t);
  }, [escena]);
  const jugar = () => {
    despertar();
    musica('mapa');
    fx.campanitas();
    setSalta(true);
    void decir(p ? `¡Hola, ${p.nombre}! ¡Vamos a jugar!` : '¡Hola! Yo soy Chispa. ¡Vamos a aprender magia!');
    setTimeout(() => ir(cuantos === 0 ? { p: 'nuevo' } : cuantos === 1 ? { p: 'mapa' } : { p: 'perfiles' }, true), 900);
  };
  return (
    <main className="absolute inset-0 overflow-hidden" onPointerDown={(e) => chispear(e.clientX, e.clientY, 7)}>
      <EscenaCanvas escena={escena} className="absolute inset-0" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_30%,rgba(30,18,80,.35),rgba(30,18,80,.78))]" />
      <div className="relative flex h-full flex-col items-center justify-evenly p-4 text-center" style={{ paddingTop: 'max(16px, var(--s-arriba))' }}>
        <h1 className="titulo-mago leading-[.95]" style={{ fontSize: 'min(19vmin, 15vw, 150px)' }} aria-label="Aprendiz de Mago">
          {['Aprendiz', 'de Mago'].map((l, j) => (
            <span key={l} className="block whitespace-nowrap" aria-hidden>
              {[...l].map((c, i) => <span key={i} className="a-brotar inline-block" style={{ animationDelay: `${(i + j * 8) * 60}ms`, color: j ? '#ffd84a' : '#fff', whiteSpace: 'pre' }}>{c}</span>)}
            </span>
          ))}
        </h1>
        <div className="flex items-center justify-center gap-[5vmin]">
          <div className="a-flotar"><Compa animo={salta ? 'celebra' : habla ? 'habla' : 'calma'} className="h-[min(34vmin,280px)] w-auto" /></div>
          <Boton color="verde" redondo aria-label="Jugar" className="a-latir !h-[min(26vmin,170px)] !w-[min(26vmin,170px)]" onClick={jugar} disabled={salta}><IcPlay className="ml-[6%] h-3/5 w-3/5" /></Boton>
        </div>
      </div>
    </main>
  );
}
