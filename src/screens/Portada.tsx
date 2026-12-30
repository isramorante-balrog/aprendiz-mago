import { useEffect, useMemo, useRef, useState } from 'react';
import { despertar } from '../audio/motor';
import { musica } from '../audio/musica';
import { fx } from '../audio/efectos';
import { decir, useHabla } from '../audio/voz';
import { useEstado, usePerfil } from '../core/estado';
import { Entrada } from '../scenes/entrada';
import { EscenaCanvas } from '../scenes/EscenaCanvas';
import { Boton, chispear } from '../ui/basicos';
import { Compa } from '../ui/Compa';
import { IcPlay } from '../ui/iconos';
import { ir } from '../ui/nav';

/** La animación completa se ve una vez por arranque; al regresar aparece la reunión directa. */
let vista = false;

/** Entrada animada y portada: todas las aventuras se reúnen bajo el título. */
export function Portada() {
  const p = usePerfil();
  const cuantos = useEstado((s) => s.perfiles.length);
  const habla = useHabla((s) => s.si);
  const [lista, setLista] = useState(false);
  const [salta, setSalta] = useState(false);
  const corta = useRef(vista || matchMedia('(prefers-reduced-motion: reduce)').matches);
  const escena = useMemo(() => new Entrada(p?.avatar ?? 'mago', corta.current, () => setLista(true)), []); // eslint-disable-line
  useEffect(() => { despertar(); if (!corta.current) fx.fiu(); }, []);
  useEffect(() => {
    if (!lista) return;
    vista = true;
    musica('mapa');
    const t = setTimeout(() => void decir('Aprende a leer y escribir con la app de Aprendiz de Mago'), corta.current ? 300 : 500);
    return () => clearTimeout(t);
  }, [lista]);
  const jugar = () => {
    despertar();
    musica('mapa');
    fx.campanitas();
    setSalta(true);
    // Primero termina de hablar y luego cambia la pantalla
    const dicho = decir(p ? '¡Vamos a jugar!' : '¡Hola! Yo soy Chispa. ¡Vamos a aprender magia!');
    const tope = new Promise((ok) => setTimeout(ok, 4200));
    void Promise.all([Promise.race([dicho, tope]), new Promise((ok) => setTimeout(ok, 700))]).then(() => ir(cuantos === 0 ? { p: 'nuevo' } : cuantos === 1 ? { p: 'mapa' } : { p: 'perfiles' }, true));
  };
  return (
    <main className="absolute inset-0 overflow-hidden bg-[#1a1350]" onPointerDown={(e) => { despertar(); if (lista) chispear(e.clientX, e.clientY, 7); else escena.saltar(); }}>
      <EscenaCanvas escena={escena} className="absolute inset-0" />
      {lista && (
        <div className="relative flex h-full flex-col items-center justify-evenly p-4 text-center portrait:justify-start portrait:gap-[6vh] portrait:!pt-[11vh]" style={{ paddingTop: 'max(16px, var(--s-arriba))' }}>
          <h1 className="titulo-mago leading-[.95]" style={{ fontSize: 'min(21vmin, 15.5vw, 160px)' }} aria-label="Aprendiz de Mago">
            {['Aprendiz', 'de Mago'].map((l, j) => (
              <span key={l} className="block whitespace-nowrap" aria-hidden>
                {[...l].map((c, i) => <span key={i} className="a-brotar inline-block" style={{ animationDelay: `${250 + (i + j * 8) * 75}ms`, color: j ? '#ffd84a' : '#fff', whiteSpace: 'pre' }}>{c}</span>)}
              </span>
            ))}
          </h1>
          <div className="a-brotar flex items-center justify-center gap-[5vmin]" style={{ animationDelay: '1.5s' }}>
            <div className="a-flotar"><Compa animo={salta ? 'celebra' : habla ? 'habla' : 'calma'} className="h-[min(30vmin,260px)] w-auto" /></div>
            <Boton color="verde" redondo aria-label="Jugar" className="a-latir !h-[min(26vmin,170px)] !w-[min(26vmin,170px)]" onClick={jugar} disabled={salta}><IcPlay className="ml-[6%] h-3/5 w-3/5" /></Boton>
          </div>
        </div>
      )}
    </main>
  );
}
