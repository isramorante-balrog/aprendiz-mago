import { useEffect, useMemo, useRef, useState } from 'react';
import { fx } from '../audio/efectos';
import { musica } from '../audio/musica';
import { decir } from '../audio/voz';
import { abierta, cuentoAbierto, useEstado, usePerfil } from '../core/estado';
import { cuentoDeUnidad } from '../data/cuentos';
import { leccionesDeUnidad, UNIDADES } from '../data/curriculo';
import { paisaje } from '../scenes/paisaje';
import { Arte } from '../ui/Arte';
import { Avatar } from '../ui/Figura';
import { BotonAtras, chispearEn } from '../ui/basicos';
import { Compa } from '../ui/Compa';
import { Hud, Titulo } from '../ui/Hud';
import { IcCandado, Moneda } from '../ui/iconos';
import { atras, ir } from '../ui/nav';
import { useVentana } from '../ui/util';

/** Dónde se quedó parado cada personaje, por perfil y mundo. */
const DONDE = new Map<string, number>();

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
  const dibujo = useMemo(() => paisaje({ mundo: n, ancho, alto, vertical, pasos, punto, nodo }), [n, ancho, alto, vertical]); // eslint-disable-line
  // El personaje camina: al volver de una lección avanza hasta la siguiente
  const clave = `${p.id}-${n}`;
  const meta = actual < 0 ? ls.length : actual;
  const lugar = useRef(DONDE.get(clave) ?? Math.max(0, meta - 1));
  const quien = useRef<HTMLDivElement>(null);
  const anda = useRef(0);
  const [andando, setAndando] = useState(false);
  const poner = (t: number, salto = 0, dir = 1) => {
    const [x, y] = punto(t);
    if (quien.current) quien.current.style.transform = `translate(${x - alt / 2}px, ${y - alt * 1.12 - nodo * 0.36 - salto}px)`;
    const m = quien.current?.firstElementChild as HTMLElement | null;
    if (m) m.style.transform = `scaleX(${dir}) rotate(${salto ? Math.sin(t * 13) * 7 : 0}deg)`;
    return [x, y];
  };
  const alt = nodo * 0.92;
  const mirar = (x: number, y: number) => caja.current?.scrollTo({ left: x - w / 2, top: y - h * 0.58 });
  const caminar = (hasta: number, luego?: () => void) => {
    cancelAnimationFrame(anda.current);
    const de = lugar.current; const d = hasta - de;
    if (Math.abs(d) < 0.01) return luego?.();
    const dura = Math.min(1500, 480 + Math.abs(d) * 620); const t0 = performance.now(); let paso = 0;
    setAndando(true);
    const f = (ya: number) => {
      const k = Math.min(1, (ya - t0) / dura); const e = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
      const t = de + d * e; const saltos = Math.max(2, Math.round(Math.min(4, Math.abs(d) * 3)));
      lugar.current = t;
      const [x, y] = poner(t, Math.abs(Math.sin(k * saltos * Math.PI)) * nodo * 0.3, punto(t + 0.02 * Math.sign(d))[0] < punto(t)[0] ? -1 : 1);
      mirar(x, y);
      if (Math.floor(k * saltos) > paso) { paso++; fx.toque(); }
      if (k < 1) anda.current = requestAnimationFrame(f);
      else { lugar.current = hasta; DONDE.set(clave, hasta); poner(hasta); setAndando(false); luego?.(); }
    };
    anda.current = requestAnimationFrame(f);
  };
  useEffect(() => {
    musica('mapa');
    const [x, y] = poner(lugar.current);
    mirar(x, y);
    const t = setTimeout(() => caminar(meta), 750);
    return () => { clearTimeout(t); cancelAnimationFrame(anda.current); };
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
    <main className="absolute inset-0 overflow-hidden" style={{ background: u.colores.cielo }}>
      <div ref={caja} className="sin-barra absolute inset-0 overflow-auto">
        <div className="relative" style={{ width: ancho, height: alto }}>
          <svg width={ancho} height={alto} className="absolute inset-0" aria-hidden dangerouslySetInnerHTML={{ __html: dibujo }} />
          {ls.map((l, i) => {
            const [x, y] = pos(i);
            const hecha = !!p.lecciones[l.id];
            const abre = abierta(p, l.id, exploracion);
            const es = i === actual && abre;
            return (
              <div key={l.id} className="absolute" style={{ left: x - nodo / 2, top: y - nodo / 2, width: nodo, height: nodo }}>
                <button type="button" data-leccion={l.id} aria-label={`Lección ${i + 1}: ${l.titulo}${hecha ? '. Completada' : abre ? '' : '. Cerrada'}`} className={`a-brotar relative h-full w-full rounded-full ${es ? '!animate-none' : ''}`} style={{ animationDelay: `${i * 45}ms` }}
                  onClick={(e) => { if (!abre) return cerrado(); fx.pop(); chispearEn(e.currentTarget, 16); entrar(i, { p: 'leccion', id: l.id, vuelta: Date.now() }); }}>
                  <span className={`flex h-full w-full items-center justify-center rounded-full p-[14%] transition-transform active:translate-y-1.5 ${es ? 'a-latir' : ''}`} style={{ background: abre ? '#fffbf0' : '#b9b4cf', boxShadow: `0 8px 0 ${abre ? (hecha ? '#d9a21f' : '#cdb588') : '#8d87a8'}, 0 14px 18px rgba(20,10,50,.3), inset 0 0 0 7px ${hecha ? '#ffd84a' : es ? u.colores.acento : '#fff8'}` }}>
                    <Arte id={l.icono} vivo={abre} className={`h-full w-full ${abre ? '' : 'opacity-40 grayscale'}`} />
                  </span>
                  {!abre && <IcCandado className="absolute bottom-0 right-0 h-10 w-10 rounded-full bg-tinta p-2 text-white" />}
                  {hecha && <Moneda tipo="plata" className="absolute -bottom-1 -right-1 h-11 w-11" />}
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
            <div className="h-full w-full" style={{ transformOrigin: '50% 90%' }}><Avatar id={p.avatar} vivo className={`h-full w-full drop-shadow-[0_6px_4px_rgba(20,10,50,.35)] ${andando ? '' : 'a-respirar'}`} /></div>
            <div className="a-flotar absolute h-[52%]" style={{ left: '-46%', top: '-14%' }}><Compa animo={andando ? 'celebra' : 'calma'} className="h-full w-auto" /></div>
          </div>
        </div>
      </div>
      <div className="pointer-events-none relative [&_button]:pointer-events-auto">
        <Hud izquierda={<BotonAtras onClick={() => { if (!atras()) ir({ p: 'mapa' }, true); }} />} titulo={<Titulo className="hidden sm:block">{u.nombre}</Titulo>} />
      </div>
    </main>
  );
}
