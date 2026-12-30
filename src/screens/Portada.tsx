import { useEffect, useRef, useState } from 'react';
import { despertar } from '../audio/motor';
import { musica } from '../audio/musica';
import { fx } from '../audio/efectos';
import { decir, useHabla } from '../audio/voz';
import { useEstado, usePerfil } from '../core/estado';
import { Lienzo3D } from '../tres/Lienzo3D';
import { hay3D } from '../tres/nucleo';
import { Portada3 } from '../tres/portada3';
import { Boton, chispear } from '../ui/basicos';
import { modeloDe } from '../ui/figuras';
import { Avatar } from '../ui/Figura';
import { IcPlay } from '../ui/iconos';
import { ir } from '../ui/nav';

/** La entrada se ve una vez por arranque; al regresar aparece el menú directo. */
let vista = false;
/** Cada arranque viaja por otros mundos. */
const viaje = () => { try { const n = Number(localStorage.getItem('mago-viaje') ?? 0) || 0; localStorage.setItem('mago-viaje', String(n + 1)); return n; } catch { return 0; } };

/** Entrada animada y menú: el mismo escenario sigue vivo bajo el título. */
export function Portada() {
  const p = usePerfil();
  const cuantos = useEstado((s) => s.perfiles.length);
  const habla = useHabla((s) => s.si);
  const [lista, setLista] = useState(false);
  const [sale, setSale] = useState(false);
  const corta = useRef(vista || matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [escena, setEscena] = useState<Portada3 | null>(null);
  useEffect(() => {
    despertar();
    if (!hay3D()) { setLista(true); return; }
    const e = new Portada3(modeloDe(p?.avatar ?? 'mago'), corta.current, corta.current ? 0 : viaje());
    e.alReunir = () => setLista(true); e.alDecir = (t) => void decir(t);
    if (import.meta.env.DEV) Object.assign(window, { __portada: e });
    setEscena(e);
    // En un equipo muy lento la entrada no debe hacer esperar a nadie
    const tope = setTimeout(() => e.salta(), 30_000);
    return () => { clearTimeout(tope); e.fuera(); };
  }, []); // eslint-disable-line
  useEffect(() => {
    if (!lista) return;
    vista = true;
    musica('mapa');
    const t = setTimeout(() => void decir('Aprende a leer y escribir con la app de Aprendiz de Mago'), corta.current ? 300 : 700);
    return () => clearTimeout(t);
  }, [lista]);
  useEffect(() => escena?.parla(habla), [escena, habla]);
  const jugar = () => {
    despertar();
    musica('mapa');
    fx.campanitas();
    setSale(true);
    escena?.juega();
    // Primero termina de hablar y luego cambia la pantalla
    const dicho = decir(p ? '¡Vamos a jugar!' : '¡Hola! Yo soy Chispa. ¡Vamos a aprender magia!');
    const tope = new Promise((ok) => setTimeout(ok, 4200));
    void Promise.all([Promise.race([dicho, tope]), new Promise((ok) => setTimeout(ok, 1300))]).then(() => ir(cuantos === 0 ? { p: 'nuevo' } : cuantos === 1 ? { p: 'mapa' } : { p: 'perfiles' }, true));
  };
  return (
    <main className="absolute inset-0 overflow-hidden bg-[#1a1350]" onPointerDown={(e) => { despertar(); if (sale) return; if (lista) chispear(e.clientX, e.clientY, 7); if ((e.target as HTMLElement).closest('button')) return; escena?.toca(e.clientX / innerWidth, e.clientY / innerHeight); }}>
      {escena ? <Lienzo3D escena={escena} className="absolute inset-0" /> : lista && (
        <div className="absolute inset-0 flex items-end justify-center bg-[linear-gradient(#5a8af0,#ffd8ec_62%,#8ed87a_62%)] pb-[6vh]"><Avatar id={p?.avatar ?? 'mago'} vivo className="h-[38vh] w-[38vh]" /></div>
      )}
      {lista && (
        <div className={`portada pointer-events-none absolute inset-0 ${sale ? 'sale' : ''}`}>
          <h1 className="titulo-mago" aria-label="Aprendiz de Mago">
            {['Aprendiz', 'de Mago'].map((l, j) => (
              <span key={l} className="whitespace-nowrap" aria-hidden>
                {[...l].map((c, i) => <span key={i} className="a-brotar inline-block" style={{ animationDelay: `${(i + j * 8) * 60}ms`, color: j ? '#ffd84a' : '#fff', whiteSpace: 'pre' }}>{c}</span>)}
              </span>
            ))}
          </h1>
          <div className="jugar a-brotar" style={{ animationDelay: '1s' }}>
            <Boton color="verde" redondo aria-label="Jugar" className="a-latir pointer-events-auto !h-full !w-full" onClick={jugar} disabled={sale}><IcPlay className="ml-[6%] h-3/5 w-3/5" /></Boton>
          </div>
        </div>
      )}
    </main>
  );
}
