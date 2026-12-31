import { useEffect } from 'react';
import { App as Nativa } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { despertar, dormir, volumenes } from './audio/motor';
import { callar, decir } from './audio/voz';
import { guardarYa, useEstado } from './core/estado';
import { Boveda } from './screens/Boveda';
import { Cuento } from './screens/Cuento';
import { Leccion } from './screens/Leccion';
import { Mapa } from './screens/Mapa';
import { Examen, Mision, Misiones, Salto } from './screens/Misiones';
import { Mundo } from './screens/Mundo';
import { Padres } from './screens/Padres';
import { NuevoPerfil, Perfiles } from './screens/Perfiles';
import { Portada } from './screens/Portada';
import { Taller } from './screens/Taller';
import { CapaChispas } from './ui/basicos';
import { atras, useNav, type Ruta } from './ui/nav';
import { revisarSiToca } from './ui/novedad';

function Pantalla({ r }: { r: Ruta }) {
  switch (r.p) {
    case 'portada': return <Portada />;
    case 'perfiles': return <Perfiles />;
    case 'nuevo': return <NuevoPerfil />;
    case 'mapa': return <Mapa />;
    case 'mundo': return <Mundo key={`${r.n}-${r.sigue ?? ''}`} n={r.n} sigue={r.sigue} />;
    case 'leccion': return <Leccion key={`${r.id}-${r.vuelta}`} id={r.id} />;
    case 'cuento': return <Cuento key={r.n} n={r.n} />;
    case 'misiones': return <Misiones lado={r.lado} />;
    case 'mision': return <Mision key={`${r.id}-${r.vuelta}`} id={r.id} />;
    case 'examen': return <Examen key={`${r.id}-${r.vuelta}`} id={r.id} />;
    case 'salto': return <Salto key={`${r.n}-${r.vuelta}`} n={r.n} />;
    case 'taller': return <Taller />;
    case 'boveda': return <Boveda />;
    case 'padres': return <Padres />;
  }
}

/** Botón Atrás del teléfono: respeta los diálogos y las lecciones en curso. */
function alAtras() {
  if (document.querySelector('[role="dialog"]')) return void dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
  const { guardia, ruta } = useNav.getState();
  if (guardia?.()) return void decir('Si quieres salir, deja tu dedo en el botón');
  if (!atras() && (ruta.p === 'portada' || ruta.p === 'mapa')) void guardarYa().finally(() => Nativa.minimizeApp());
}

export function App() {
  const ruta = useNav((s) => s.ruta);
  const iris = useNav((s) => s.iris);
  const { voz, efectos, musica, nocturno } = useEstado((s) => s.ajustes);
  useEffect(() => volumenes({ voz, efectos, musica }), [voz, efectos, musica]);
  useEffect(() => {
    const pausa = () => { callar(); dormir(); void guardarYa().catch((e) => console.warn(e)); };
    const vista = () => (document.hidden ? pausa() : despertar());
    document.addEventListener('visibilitychange', vista);
    addEventListener('pointerdown', despertar, { passive: true });
    addEventListener('contextmenu', (e) => e.preventDefault());
    const oyentes = Capacitor.isNativePlatform() ? [Nativa.addListener('backButton', alAtras), Nativa.addListener('pause', pausa), Nativa.addListener('resume', despertar)] : [];
    const t = setTimeout(revisarSiToca, 2500);
    const vuelve = () => { if (document.visibilityState === 'visible') revisarSiToca(); };
    document.addEventListener('visibilitychange', vuelve); addEventListener('online', revisarSiToca);
    return () => { document.removeEventListener('visibilitychange', vista); removeEventListener('pointerdown', despertar); clearTimeout(t); document.removeEventListener('visibilitychange', vuelve); removeEventListener('online', revisarSiToca); oyentes.forEach((o) => void o.then((h) => h.remove())); };
  }, []);
  return (
    <>
      <Pantalla r={ruta} />
      <CapaChispas />
      {iris > 0 && (
        <div key={iris} className="iris pointer-events-none fixed inset-0 z-[60]" aria-hidden />
      )}
      {nocturno && <div className="pointer-events-none fixed inset-0 z-[70] bg-[#5a2600]/30" aria-hidden />}
    </>
  );
}
