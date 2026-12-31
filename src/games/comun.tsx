import { useCallback, useEffect, useRef, useState } from 'react';
import { fx } from '../audio/efectos';
import { decir } from '../audio/voz';
import { tacto } from '../core/haptica';
import type { Dicho, Opcion, Reto } from '../core/retos';
import type { InfoTema } from '../scenes/temas';
import { Arte } from '../ui/Arte';
import { Palabra, useCaso } from '../ui/Texto';

export interface PropsJuego<M extends Reto['modo']> {
  reto: Extract<Reto, { modo: M }>;
  tema: InfoTema;
  /** La voz lee palabras y sílabas al aparecer y al tocarlas. */
  autoLee: boolean;
  /** `fallos` permite repetir un juego que se pasó a puro toque. */
  onAcierto: (alPrimero: boolean, fallos?: number, /** Errores que ya se repasaron dentro del juego: solo cuentan para las estrellas. */ tropiezos?: number) => void;
}

const ANIMOS = ['Escuchemos otra vez', 'Casi, casi. Escucha', 'Vamos de nuevo. Oye bien', 'Tú puedes. Escucha'];

/**
 * Manejo amable del error: nunca hay «X» ni castigo.
 * Tras el segundo intento, `ayuda` se activa para iluminar la respuesta.
 */
export function useIntentos(repite: Dicho[]) {
  const [fallos, setFallos] = useState(0);
  const cuenta = useRef(0);
  const fallo = useCallback((antes: Dicho[] = []) => {
    fx.suave();
    tacto.leve();
    void decir([...antes, { voz: ANIMOS[cuenta.current++ % ANIMOS.length] }, { pausa: 120 }, ...repite]);
    setFallos(cuenta.current);
  }, [repite]);
  return { fallos, fallo, ayuda: fallos >= 2, alPrimero: fallos === 0 };
}

/** Contenido de una opción: letra, sílaba, palabra o ilustración. */
export function Contenido({ o, grande }: { o: Opcion; grande?: boolean }) {
  const caso = useCaso();
  if (o.arte) return <Arte id={o.arte} vivo className={grande ? 'h-full w-full' : 'h-full w-full'} etiqueta={o.arte} />;
  const t = o.texto!;
  if (o.fija) return <span className="lee">{t}</span>;
  return t.length > 3 ? <Palabra texto={t} /> : <span className="lee">{caso(t)}</span>;
}

/** Tamaño de letra que cabe según el largo, en unidades del contenedor. */
export const talla = (t: string | undefined, max: number, ancho: number) => `min(${max}cqmin, ${(ancho / Math.max(1, (t ?? 'a').length * 0.8)).toFixed(1)}cqw)`;

interface Arrastre { dx: number; dy: number; activo: boolean }
/**
 * Arrastrar y soltar con el dedo. Un toque corto también cuenta, para quien
 * todavía no domina el arrastre. Los destinos llevan `data-hueco`.
 */
export function useArrastre(onSoltar: (hueco: number | null, toque: boolean, el: HTMLElement) => void, deshabilitado = false) {
  const [a, setA] = useState<Arrastre>({ dx: 0, dy: 0, activo: false });
  const ini = useRef<{ x: number; y: number; t: number } | null>(null);
  const fin = (e: React.PointerEvent<HTMLElement>) => {
    if (!ini.current) return;
    const toque = Math.hypot(e.clientX - ini.current.x, e.clientY - ini.current.y) < 14;
    ini.current = null;
    setA({ dx: 0, dy: 0, activo: false });
    onSoltar(toque ? null : huecoCerca(e.clientX, e.clientY), toque, e.currentTarget);
  };
  return {
    estado: a,
    eventos: deshabilitado ? {} : {
      onPointerDown: (e: React.PointerEvent<HTMLElement>) => { e.currentTarget.setPointerCapture(e.pointerId); ini.current = { x: e.clientX, y: e.clientY, t: performance.now() }; fx.toma(); tacto.leve(); setA({ dx: 0, dy: 0, activo: true }); },
      onPointerMove: (e: React.PointerEvent<HTMLElement>) => { if (ini.current) setA({ dx: e.clientX - ini.current.x, dy: e.clientY - ini.current.y, activo: true }); },
      onPointerUp: fin,
      onPointerCancel: () => { ini.current = null; setA({ dx: 0, dy: 0, activo: false }); },
      onKeyDown: (e: React.KeyboardEvent<HTMLElement>) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSoltar(null, true, e.currentTarget); } },
    },
  };
}
/** Hueco más cercano al punto, con margen generoso para dedos pequeños. */
function huecoCerca(x: number, y: number): number | null {
  let mejor: number | null = null;
  let dist = 90;
  document.querySelectorAll<HTMLElement>('[data-hueco]').forEach((h) => {
    const b = h.getBoundingClientRect();
    const d = Math.hypot(Math.max(b.left - x, 0, x - b.right), Math.max(b.top - y, 0, y - b.bottom));
    if (d < dist) { dist = d; mejor = Number(h.dataset.hueco); }
  });
  return mejor;
}

export function Ficha({ children, onSoltar, usada, sacude, tenue, brilla, className = '', etiqueta, clave }: { children: React.ReactNode; onSoltar: (h: number | null, toque: boolean, el: HTMLElement) => void; usada?: boolean; sacude?: number; /** Opción ya descartada. */ tenue?: boolean; brilla?: boolean; className?: string; etiqueta: string; clave?: string }) {
  const { estado, eventos } = useArrastre(onSoltar, usada);
  return (
    <div className={sacude ? 'a-sacudir' : ''} key={sacude ?? 0}>
      <button type="button" aria-label={etiqueta} disabled={usada} data-ficha={clave} {...eventos}
        className={`carta relative flex min-h-[72px] items-center justify-center ${brilla ? 'a-brillar' : ''} ${className}`}
        style={{ touchAction: 'none', pointerEvents: usada ? 'none' : undefined, minWidth: 64, zIndex: estado.activo ? 30 : 1, opacity: usada ? 0 : tenue ? 0.55 : 1, transform: `translate(${estado.dx}px, ${estado.dy}px) ${estado.activo ? 'scale(1.12) rotate(-2deg)' : ''}`, transition: estado.activo ? 'none' : 'transform .32s cubic-bezier(.3, 1.5, .5, 1), opacity .2s' }}>
        {children}
      </button>
    </div>
  );
}
/** Ejecuta algo tras un tiempo y lo cancela al desmontar. */
export function useDespues() {
  const ts = useRef(new Set<ReturnType<typeof setTimeout>>());
  useEffect(() => { const s = ts.current; return () => s.forEach(clearTimeout); }, []);
  return useCallback((ms: number, f: () => void) => { const t = setTimeout(() => { ts.current.delete(t); f(); }, ms); ts.current.add(t); }, []);
}
