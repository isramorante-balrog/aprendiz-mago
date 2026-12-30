import { useEffect, useRef } from 'react';
import { fx } from '../audio/efectos';
import { musica } from '../audio/musica';
import { decir } from '../audio/voz';
import { abierta, cuentoAbierto, useEstado, usePerfil } from '../core/estado';
import { cuentoDeUnidad } from '../data/cuentos';
import { leccionesDeUnidad, UNIDADES } from '../data/curriculo';
import type { Fondo } from '../data/tipos';
import { FONDOS } from '../scenes/fondos';
import { Arte } from '../ui/Arte';
import { BotonAtras, chispearEn } from '../ui/basicos';
import { Compa } from '../ui/Compa';
import { Hud, Titulo } from '../ui/Hud';
import { IcCandado, Moneda } from '../ui/iconos';
import { atras, ir } from '../ui/nav';
import { useVentana } from '../ui/util';

const FONDO: Fondo[] = ['bosque', 'castillo', 'mar', 'bosque', 'volcan', 'ciudad', 'nieve', 'torre'];

/** Camino de lecciones de un mundo, con su cuento al final. */
export function Mundo({ n }: { n: number }) {
  const p = usePerfil()!;
  const exploracion = useEstado((s) => s.ajustes.exploracion);
  const u = UNIDADES[n - 1];
  const ls = leccionesDeUnidad(n);
  const cuento = cuentoDeUnidad(n);
  const { w, h, vertical } = useVentana();
  const caja = useRef<HTMLDivElement>(null);
  const actual = ls.findIndex((l) => !p.lecciones[l.id]);
  const nodo = Math.max(92, Math.min(132, Math.min(w, h) * 0.24));
  const sep = nodo * (vertical ? 1.32 : 1.5);
  const cab = 96;
  const pasos = ls.length + 1;
  const largo = sep * (pasos - 1) + nodo * 2.4;
  const ancho = vertical ? w : Math.max(w, largo);
  const alto = vertical ? Math.max(h - cab, largo) : h - cab;
  const i0 = vertical ? (alto - sep * (pasos - 1)) / 2 : (ancho - sep * (pasos - 1)) / 2;
  const amp = vertical ? Math.min(w * 0.27, 150) : Math.min(alto * 0.22, 120);
  const pos = (i: number): [number, number] => {
    const o = Math.sin(i * 1.05) * amp;
    // En vertical se sube por el camino, como una torre
    return vertical ? [w / 2 + o, alto - i0 - i * sep] : [i0 + i * sep, alto * 0.47 + o];
  };
  useEffect(() => {
    musica('mapa');
    const [x, y] = pos(actual < 0 ? ls.length : actual);
    caja.current?.scrollTo({ left: x - w / 2, top: y - (h - cab) / 2 });
  }, [w, h, n]); // eslint-disable-line
  let d = '';
  for (let i = 0; i < pasos; i++) {
    const [x, y] = pos(i);
    if (!i) d = `M${x} ${y}`;
    else { const [a, b] = pos(i - 1); d += vertical ? `C${a} ${(y + b) / 2} ${x} ${(y + b) / 2} ${x} ${y}` : `C${(x + a) / 2} ${b} ${(x + a) / 2} ${y} ${x} ${y}`; }
  }
  const listoCuento = cuentoAbierto(p, n, exploracion);
  const cerrado = () => { fx.suave(); void decir('Primero termina la lección que brilla'); };
  return (
    <main className="absolute inset-0 flex flex-col overflow-hidden" style={{ background: u.colores.cielo }}>
      <svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 h-full w-full" aria-hidden dangerouslySetInnerHTML={{ __html: FONDOS[FONDO[n - 1]] }} />
      <div className="absolute inset-0" style={{ background: `linear-gradient(${u.colores.cielo}99, ${u.colores.cielo2}55 50%, ${u.colores.suelo}44)` }} />
      <Hud izquierda={<BotonAtras onClick={() => { if (!atras()) ir({ p: 'mapa' }, true); }} />} titulo={<Titulo className="hidden sm:block">{u.nombre}</Titulo>} />
      <div ref={caja} className="sin-barra relative min-h-0 flex-1 overflow-auto">
        <div className="relative" style={{ width: ancho, height: alto }}>
          <svg width={ancho} height={alto} className="absolute inset-0" aria-hidden>
            <path d={d} fill="none" stroke="rgba(43,28,96,.28)" strokeWidth="34" strokeLinecap="round" transform="translate(0 7)" />
            <path d={d} fill="none" stroke="#fff3d6" strokeWidth="30" strokeLinecap="round" />
            <path d={d} fill="none" stroke={u.colores.acento} strokeWidth="7" strokeLinecap="round" strokeDasharray="1 20" opacity=".75" />
          </svg>
          {ls.map((l, i) => {
            const [x, y] = pos(i);
            const hecha = !!p.lecciones[l.id];
            const abre = abierta(p, l.id, exploracion);
            const es = i === actual && abre;
            return (
              <div key={l.id} className="absolute" style={{ left: x - nodo / 2, top: y - nodo / 2, width: nodo, height: nodo }}>
                <button type="button" data-leccion={l.id} aria-label={`Lección ${i + 1}: ${l.titulo}${hecha ? '. Completada' : abre ? '' : '. Cerrada'}`} className={`a-brotar relative h-full w-full rounded-full ${es ? '!animate-none' : ''}`} style={{ animationDelay: `${i * 45}ms` }}
                  onClick={(e) => { if (!abre) return cerrado(); fx.pop(); chispearEn(e.currentTarget, 16); setTimeout(() => ir({ p: 'leccion', id: l.id, vuelta: Date.now() }), 240); }}>
                  <span className={`flex h-full w-full items-center justify-center rounded-full p-[14%] transition-transform active:translate-y-1.5 ${es ? 'a-latir' : ''}`} style={{ background: abre ? '#fffbf0' : '#b9b4cf', boxShadow: `0 8px 0 ${abre ? (hecha ? '#d9a21f' : '#cdb588') : '#8d87a8'}, 0 14px 18px rgba(20,10,50,.3), inset 0 0 0 7px ${hecha ? '#ffd84a' : es ? u.colores.acento : '#fff8'}` }}>
                    <Arte id={l.icono} vivo={abre} className={`h-full w-full ${abre ? '' : 'opacity-40 grayscale'}`} />
                  </span>
                  {!abre && <IcCandado className="absolute bottom-0 right-0 h-10 w-10 rounded-full bg-tinta p-2 text-white" />}
                  {hecha && <Moneda tipo="plata" className="absolute -bottom-1 -right-1 h-11 w-11" />}
                </button>
                {es && <div className="pointer-events-none absolute" style={{ left: x > ancho * 0.6 && vertical ? '-68%' : '78%', top: '-46%', width: '70%', height: '80%' }}><Compa animo="calma" className="a-flotar h-full w-full drop-shadow-lg" /></div>}
              </div>
            );
          })}
          {(() => {
            const [x, y] = pos(ls.length);
            const t = nodo * 1.3;
            return (
              <button type="button" data-cuento={n} aria-label={`Cuento: ${cuento.titulo}${listoCuento ? '' : '. Cerrado'}`} className="absolute transition-transform active:scale-95" style={{ left: x - t / 2, top: y - t / 2, width: t, height: t }}
                onClick={(e) => { if (!listoCuento) { fx.suave(); return void decir('El cuento se abre cuando termines todas las lecciones'); } fx.pop(); chispearEn(e.currentTarget, 16); void decir(cuento.titulo); setTimeout(() => ir({ p: 'cuento', n }), 300); }}>
                <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" style={{ overflow: 'visible', filter: listoCuento ? 'drop-shadow(0 8px 10px rgba(20,10,50,.4))' : 'grayscale(.8) brightness(.85)' }} aria-hidden><path d="M8 20Q30 10 50 20Q70 10 92 20V86Q70 76 50 86Q30 76 8 86Z" fill="#7352c9" /><path d="M13 18Q32 10 50 19V80Q32 71 13 79Z" fill="#fffbf0" /><path d="M87 18Q68 10 50 19V80Q68 71 87 79Z" fill="#fff1d4" /></svg>
                <Arte id={cuento.portada} vivo={listoCuento} className={`absolute left-[20%] top-[16%] h-[58%] w-[60%] ${listoCuento ? 'a-flotar' : 'opacity-40 grayscale'}`} />
                {!listoCuento && <IcCandado className="absolute bottom-0 right-0 h-11 w-11 rounded-full bg-tinta p-2 text-white" />}
                {p.cuentos.includes(n) && <span className="absolute -right-1 -top-1 text-3xl"><Arte id="estrella" className="h-11 w-11" /></span>}
              </button>
            );
          })()}
        </div>
      </div>
    </main>
  );
}
