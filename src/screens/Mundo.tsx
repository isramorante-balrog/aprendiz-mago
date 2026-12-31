import { useEffect, useMemo, useRef, useState } from 'react';
import { fx } from '../audio/efectos';
import { tacto } from '../core/haptica';
import { musica } from '../audio/musica';
import { decir } from '../audio/voz';
import { abierta, cuentoAbierto, ESTRELLAS, estrellasDe, puedeEntrenar, siguienteLeccion, tocaEntrenar, useEstado, usePerfil } from '../core/estado';
import { cuentoDeUnidad } from '../data/cuentos';
import { leccionesDeUnidad, UNIDADES } from '../data/curriculo';
import { Aire } from '../scenes/Aire';
import { paisaje } from '../scenes/paisaje';
import { temaPorId } from '../scenes/temas';
import { Cosas } from '../ui/Cosas';
import { Arte } from '../ui/Arte';
import { Avatar } from '../ui/Figura';
import { BotonAtras, chispear, chispearEn } from '../ui/basicos';
import { Compa } from '../ui/Compa';
import { Hud, Titulo } from '../ui/Hud';
import { IcCandado, Moneda } from '../ui/iconos';
import { atras, ir, reemplazar, useNav } from '../ui/nav';
import type { Pose } from '../ui/figuras';
import { useVentana } from '../ui/util';
import { EstrellaLec } from './Leccion';

/** Dónde se quedó parado cada personaje, por perfil y mundo. */
const DONDE = new Map<string, number>();

/** Camino de lecciones de un mundo, con su cuento al final. */
export function Mundo({ n, sigue }: { n: number; sigue?: string }) {
  const p = usePerfil()!;
  const exploracion = useEstado((s) => s.ajustes.exploracion);
  const u = UNIDADES[n - 1];
  const ls = leccionesDeUnidad(n);
  const cuento = cuentoDeUnidad(n);
  const { w, h, vertical } = useVentana();
  const caja = useRef<HTMLDivElement>(null);
  // La que toca; en un mundo ya pasado, la primera que falte
  const toca = sigue ?? siguienteLeccion(p)?.id; const suya = ls.findIndex((l) => l.id === toca);
  const actual = suya >= 0 ? suya : ls.findIndex((l) => !p.lecciones[l.id]);
  const nodo = Math.max(92, Math.min(132, Math.min(w, h) * 0.24));
  const sep = nodo * 2.3;
  /** La barra de arriba flota sobre el mapa. */
  const cab = 92;
  const pasos = ls.length + 1;
  const largo = sep * (pasos - 1) + nodo * 3;
  const ancho = vertical ? w : Math.max(w, largo);
  const alto = vertical ? Math.max(h, largo + cab) : h;
  const i0 = vertical ? (alto - cab - sep * (pasos - 1)) / 2 : (ancho - sep * (pasos - 1)) / 2;
  const amp = vertical ? Math.min(w * 0.5 - nodo * 0.72, 210) : Math.max(0, Math.min(h * 0.5 - cab / 2 - nodo * 1.02, 170));
  /** Punto del camino; con decimales cae entre dos lecciones. En vertical se sube, como en una torre. */
  const punto = (t: number): [number, number] => {
    const nodoEn = (i: number): [number, number] => {
      const o = Math.sin(i * 1.75 + n) * amp;
      return vertical ? [w / 2 + o, alto - i0 - i * sep] : [i0 + i * sep, (alto + cab) / 2 + nodo * 0.3 + o];
    };
    const i = Math.max(0, Math.min(pasos - 2, Math.floor(t))); const f = t - i;
    const [a, b] = nodoEn(i); const [x, y] = nodoEn(i + 1); const q = f * f * (3 - 2 * f);
    return vertical ? [a + (x - a) * q, b + (y - b) * f] : [a + (x - a) * f, b + (y - b) * q];
  };
  const pos = (i: number) => punto(i);
  const T = temaPorId(p.tema);
  const { suelo, cosas } = useMemo(() => paisaje({ mundo: n, ancho, alto, vertical, pasos, punto, nodo, tema: T }), [n, ancho, alto, vertical, T]); // eslint-disable-line
  // El personaje camina: al volver de una lección avanza hasta la siguiente
  const clave = `${p.id}-${n}`;
  const meta = actual < 0 ? ls.length : actual;
  const lugar = useRef(DONDE.get(clave) ?? Math.max(0, meta - 1));
  const quien = useRef<HTMLDivElement>(null);
  const anda = useRef(0);
  const [pose, setPose] = useState<Pose>('quieto');
  /** Al llegar de «Siguiente»: la moneda cae, el camino se enciende y al final se abre el candado. */
  const [viaje, setViaje] = useState<'' | 'moneda' | 'camino' | 'abre' | 'entra'>(sigue ? 'moneda' : '');
  const cuerpo = useRef<HTMLDivElement>(null);
  const poner = (t: number, salto = 0, dir = 1) => {
    const [x, y] = punto(t);
    if (quien.current) quien.current.style.transform = `translate(${x - alt / 2}px, ${y - alt * 1.12 - nodo * 0.36}px)`;
    if (cuerpo.current) cuerpo.current.style.transform = `translateY(${-salto}px) scaleX(${dir})`;
    return [x, y];
  };
  const alt = nodo * 0.92;
  const mirar = (x: number, y: number) => caja.current?.scrollTo({ left: x - w / 2, top: y - h * 0.58 });
  /** Polvo o chispas junto a los pies, donde sea que esté la cámara. */
  const pies = (cuantas: number, o: Parameters<typeof chispear>[3]) => { const q = quien.current?.getBoundingClientRect(); if (q) chispear(q.left + q.width / 2, q.bottom + 2, cuantas, o); };
  const caminar = (hasta: number, luego?: () => void, paseo = false) => {
    cancelAnimationFrame(anda.current);
    const de = lugar.current; const d = hasta - de;
    if (Math.abs(d) < 0.01) return luego?.();
    const lejos = Math.abs(d);
    const dura = paseo ? 1900 : Math.min(1700, 600 + lejos * 700); const t0 = performance.now(); let paso = 0;
    // Toma vuelo, corre, y en el puente o a media ruta da un gran salto
    setPose(paseo || lejos > 1.2 ? 'corre' : 'anda');
    const f = (ya: number) => {
      const k = Math.min(1, (ya - t0) / dura); const e = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
      const t = de + d * e; const brinco = paseo && k > 0.36 && k < 0.66 ? (k - 0.36) / 0.3 : 0;
      lugar.current = t;
      const [x, y] = poner(t, Math.sin(brinco * Math.PI) * nodo * 0.75, punto(t + 0.02 * Math.sign(d))[0] < punto(t)[0] ? -1 : 1);
      mirar(x, y);
      const n1 = Math.floor(k * dura / 190); if (n1 > paso) { paso = n1; if (!brinco) { fx.toque(); pies(3, { f: 'humo', vel: 50, tam: 7, vida: 0.4, g: -20, c: ['#fff6e0', '#e8d0a0'] }); } else if (brinco < 0.5) fx.fiu(); }
      if (k < 1) anda.current = requestAnimationFrame(f);
      else { lugar.current = hasta; DONDE.set(clave, hasta); poner(hasta); setPose('quieto'); luego?.(); }
    };
    anda.current = requestAnimationFrame(f);
  };
  const meter = useRef(false);
  const entraYa = () => { if (!sigue || meter.current) return; meter.current = true; cancelAnimationFrame(anda.current); DONDE.set(clave, meta); useNav.setState({ pila: [{ p: 'mapa' }, { p: 'mundo', n }] }); reemplazar({ p: 'leccion', id: sigue, vuelta: Date.now() }); };
  useEffect(() => {
    musica('mapa');
    if (sigue) lugar.current = Math.max(0, meta - 1);
    const [x, y] = poner(lugar.current);
    mirar(x, y);
    const relojes: ReturnType<typeof setTimeout>[] = []; const luego = (ms: number, f: () => void) => { relojes.push(setTimeout(f, ms)); };
    if (!sigue) luego(750, () => caminar(meta));
    else {
      luego(420, () => { fx.plata(); tacto.medio(); pies(16, { f: 'estrella', vel: 260, tam: 9, g: 320, vida: 0.9, c: ['#e8eefc', '#ffffff', '#ffd84a'] }); setPose('brinca'); });
      luego(1150, () => { setViaje('camino'); fx.campanitas(); });
      luego(1650, () => caminar(meta, () => {
        setViaje('abre'); setPose('brinca'); fx.desbloqueo(); tacto.exito(); pies(26, { f: 'estrella', vel: 340, tam: 10, g: 300, vida: 1, c: ['#ffd84a', '#ff8fb0', '#8ff0ff', '#ffffff'] });
        luego(1050, () => { setViaje('entra'); fx.fiu(); }); luego(1400, entraYa);
      }, true));
    }
    return () => { relojes.forEach(clearTimeout); cancelAnimationFrame(anda.current); };
  }, [w, h, n]); // eslint-disable-line
  /** Va caminando a la lección tocada y entra. */
  const entrar = (i: number, ruta: Parameters<typeof ir>[0]) => {
    const lejos = Math.abs(i - lugar.current) > 1.5;
    if (lejos) { DONDE.set(clave, i); return void setTimeout(() => ir(ruta), 240); }
    caminar(i, () => setTimeout(() => ir(ruta), 120));
  };
  const listoCuento = cuentoAbierto(p, n, exploracion);
  const cerrado = () => { fx.suave(); void decir('Primero termina la lección que brilla'); };
  return (
    <main className="absolute inset-0 overflow-hidden" style={{ background: u.colores.cielo }} onPointerDownCapture={(e) => { if (!sigue || (e.target as HTMLElement).closest('[data-barra]')) return; e.stopPropagation(); entraYa(); }}>
      <div ref={caja} className="sin-barra absolute inset-0 overflow-auto" style={{ transformOrigin: '50% 52%', transition: `transform ${viaje === 'entra' ? 0.5 : 0.9}s cubic-bezier(.5,0,.3,1)`, transform: viaje === 'entra' ? 'scale(3.2)' : viaje ? 'scale(1.18)' : undefined }}>
        <div className="relative overflow-hidden" style={{ width: ancho, height: alto }}>
          <svg width={ancho} height={alto} className="absolute inset-0" aria-hidden dangerouslySetInnerHTML={{ __html: suelo }} />
          <Cosas cosas={cosas} />
          {meta > 0 && (viaje === 'camino' || viaje === 'abre' || viaje === 'entra') && (
            <svg width={ancho} height={alto} className="absolute inset-0" aria-hidden>
              {['#ffd84a', '#ffffff'].map((c, i) => <path key={c} className="encendido" d={'M' + Array.from({ length: 21 }, (_, k) => punto(meta - 1 + k / 20).map((q) => q.toFixed(1)).join(' ')).join('L')} pathLength={1} fill="none" stroke={c} strokeWidth={i ? 7 : 22} strokeLinecap="round" opacity={i ? 0.95 : 0.75} />)}
            </svg>
          )}
          {ls.map((l, i) => {
            const [x, y] = pos(i);
            const hecha = !!p.lecciones[l.id];
            const sellada = !!sigue && i === meta && viaje !== 'abre' && viaje !== 'entra';
            const abre = abierta(p, l.id, exploracion) && !sellada;
            const es = i === actual && abre;
            return (
              <div key={l.id} className="absolute" style={{ left: x - nodo / 2, top: y - nodo / 2, width: nodo, height: nodo }}>
                <button type="button" data-leccion={l.id} aria-label={`Lección ${i + 1}: ${l.titulo}${hecha ? `. Completada, ${estrellasDe(p, l.id)} de ${ESTRELLAS} estrellas` : abre ? '' : '. Cerrada'}`} className={`a-brotar relative h-full w-full rounded-full ${es ? '!animate-none' : ''}`} style={{ animationDelay: `${i * 45}ms` }}
                  onClick={(e) => { if (!abre) return cerrado(); fx.pop(); chispearEn(e.currentTarget, 16); entrar(i, { p: 'leccion', id: l.id, vuelta: Date.now() }); }}>
                  <span className={`flex h-full w-full items-center justify-center rounded-full p-[14%] transition-transform active:translate-y-1.5 ${es ? 'a-latir' : ''}`} style={{ background: abre ? '#fffbf0' : '#b9b4cf', boxShadow: `0 8px 0 ${abre ? (hecha ? '#d9a21f' : '#cdb588') : '#8d87a8'}, 0 14px 18px rgba(20,10,50,.3), inset 0 0 0 7px ${hecha ? '#ffd84a' : es ? u.colores.acento : '#fff8'}` }}>
                    <Arte id={l.icono} vivo={abre} className={`h-full w-full ${abre ? '' : 'opacity-40 grayscale'}`} />
                  </span>
                  {!abre && <IcCandado className="absolute bottom-0 right-0 h-10 w-10 rounded-full bg-tinta p-2 text-white" />}
                  {hecha && <Moneda tipo="plata" className={`absolute -right-1 -top-1 h-9 w-9 ${sigue && i === meta - 1 ? 'a-moneda' : ''}`} />}
                  {hecha && <span className="absolute -bottom-[16%] left-1/2 flex -translate-x-1/2 items-end" data-estrellas={estrellasDe(p, l.id)}>{Array.from({ length: ESTRELLAS }, (_, k) => <EstrellaLec key={k} llena={k < estrellasDe(p, l.id)} style={{ width: nodo * (k === 1 ? 0.34 : 0.28) }} />)}</span>}
                  {sigue && i === meta && viaje === 'abre' && <span className="anillo" aria-hidden />}
                </button>
              </div>
            );
          })}
          {(() => {
            const [x, y] = pos(ls.length);
            const t = nodo * 1.3;
            return (
              <button type="button" data-cuento={n} aria-label={`Cuento: ${cuento.titulo}${listoCuento ? '' : '. Cerrado'}`} className="absolute transition-transform active:scale-95" style={{ left: x - t / 2, top: y - t / 2, width: t, height: t }}
                onClick={(e) => { if (!listoCuento) { fx.suave(); return void decir('El cuento se abre cuando termines todas las lecciones'); } fx.pop(); chispearEn(e.currentTarget, 16); void decir(cuento.titulo); entrar(ls.length, { p: 'cuento', n }); }}>
                <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" style={{ overflow: 'visible', filter: listoCuento ? 'drop-shadow(0 8px 10px rgba(20,10,50,.4))' : 'grayscale(.8) brightness(.85)' }} aria-hidden><path d="M8 20Q30 10 50 20Q70 10 92 20V86Q70 76 50 86Q30 76 8 86Z" fill="#7352c9" /><path d="M13 18Q32 10 50 19V80Q32 71 13 79Z" fill="#fffbf0" /><path d="M87 18Q68 10 50 19V80Q68 71 87 79Z" fill="#fff1d4" /></svg>
                <Arte id={cuento.portada} vivo={listoCuento} className={`absolute left-[20%] top-[16%] h-[58%] w-[60%] ${listoCuento ? 'a-flotar' : 'opacity-40 grayscale'}`} />
                {!listoCuento && <IcCandado className="absolute bottom-0 right-0 h-11 w-11 rounded-full bg-tinta p-2 text-white" />}
                {p.cuentos.includes(n) && <span className="absolute -right-1 -top-1 text-3xl"><Arte id="estrella" className="h-11 w-11" /></span>}
              </button>
            );
          })()}
          <div ref={quien} className="pointer-events-none absolute left-0 top-0 z-10" style={{ width: alt, height: alt * 1.12 }}>
            <div className="absolute bottom-[2%] left-[18%] h-[12%] w-[64%] rounded-[50%] bg-[#1d1650]/30" aria-hidden />
            <div ref={cuerpo} className="h-full w-full" style={{ transformOrigin: '50% 90%' }}><Avatar id={p.avatar} vivo pose={pose} className="h-full w-full" /></div>
            <div className="a-flotar absolute h-[52%]" style={{ left: '-46%', top: '-14%' }}><Compa animo={pose === 'quieto' ? 'calma' : 'celebra'} className="h-full w-auto" /></div>
          </div>
        </div>
      </div>
      <Aire aire={T.aire} />
      <div data-barra className="pointer-events-none relative [&_button]:pointer-events-auto">
        <Hud izquierda={<BotonAtras onClick={() => { if (!atras()) ir({ p: 'mapa' }, true); }} />} titulo={<Titulo className="hidden sm:block">{u.nombre}</Titulo>} />
      </div>
      {!sigue && puedeEntrenar(p) && (
        <button type="button" data-barra data-entrenar aria-label="Entrenar" onClick={() => { fx.boton(); void decir('¡A entrenar!'); ir({ p: 'leccion', id: 'entreno', vuelta: Date.now() }); }} className="absolute z-20 flex flex-col items-center transition-transform active:translate-y-1 active:scale-95" style={{ right: 'max(12px, var(--s-der))', bottom: 'max(12px, var(--s-abajo))' }}>
          <span className={`flex h-[clamp(68px,12vmin,96px)] w-[clamp(68px,12vmin,96px)] items-center justify-center rounded-[24px] p-2 ${tocaEntrenar(p) ? 'a-brillar' : ''}`} style={{ background: '#ff9d5c', boxShadow: '0 6px 0 #b85a1e, inset 0 3px 0 rgba(255,255,255,.4)' }}><Arte id="pesa" vivo className="h-full w-full" /></span>
          <span className="titulo-sombra mt-1 text-base leading-none" style={{ WebkitTextStrokeWidth: 4 }}>Entrenar</span>
        </button>
      )}
    </main>
  );
}
