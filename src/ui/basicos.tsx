import { useEffect, useRef, useState, type ButtonHTMLAttributes, type CSSProperties, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { fx } from '../audio/efectos';
import { decir } from '../audio/voz';
import { tacto } from '../core/haptica';
import { Particulas } from '../scenes/particulas';
import { IcAdelante, IcAtras, IcCerrar, Moneda } from './iconos';

export function Boton({ color = '', redondo, className = '', onClick, children, ...r }: ButtonHTMLAttributes<HTMLButtonElement> & { color?: '' | 'verde' | 'azul' | 'coral' | 'uva' | 'crema' | 'suave'; redondo?: boolean }) {
  return (
    <button type="button" className={`boton ${color ? `b-${color}` : ''} ${redondo ? 'redondo' : ''} ${className}`} onClick={(e) => { fx.boton(); tacto.leve(); onClick?.(e); }} {...r}>
      {children}
    </button>
  );
}
/** Salta una animación. Avisa cómo se usa si solo se toca. */
export const BotonSaltar = ({ onListo }: { onListo: () => void }) => (
  <BotonSostener etiqueta="Saltar la animación" className="lec-saltar" onListo={onListo} onCorto={() => void decir('Para saltar, deja tu dedo en el botón', true)}><IcAdelante className="h-8 w-8" /></BotonSostener>
);
export const BotonAtras = ({ onClick, etiqueta = 'Regresar' }: { onClick: () => void; etiqueta?: string }) => (
  <Boton redondo color="crema" onClick={onClick} aria-label={etiqueta}><IcAtras className="w-9 h-9 -ml-1" /></Boton>
);

/** Botón que solo responde al mantenerlo presionado 1.5 segundos: un toque sin querer no saca al niño de donde está. */
export function BotonSostener({ onListo, onCorto, etiqueta = 'Salir', className = 'boton redondo b-crema', children = <IcCerrar className="w-8 h-8" /> }: { onListo: () => void; onCorto?: () => void; etiqueta?: string; className?: string; children?: ReactNode }) {
  const [k, setK] = useState(0);
  const inicio = useRef(0);
  const raf = useRef(0);
  const soltar = () => {
    cancelAnimationFrame(raf.current);
    if (inicio.current && performance.now() - inicio.current < 1500) onCorto?.();
    inicio.current = 0;
    setK(0);
  };
  const paso = () => {
    const v = (performance.now() - inicio.current) / 1500;
    setK(Math.min(1, v));
    if (v >= 1) { inicio.current = 0; setK(0); tacto.medio(); fx.boton(); onListo(); } else raf.current = requestAnimationFrame(paso);
  };
  const iniciar = () => { if (inicio.current) return; tacto.leve(); inicio.current = performance.now(); raf.current = requestAnimationFrame(paso); };
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  return (
    <button type="button" aria-label={`${etiqueta}: mantén presionado`} className={`${className} ${k ? 'hundido' : ''}`} style={{ touchAction: 'none' }}
      onPointerDown={(e) => { e.stopPropagation(); e.currentTarget.setPointerCapture(e.pointerId); iniciar(); }} onPointerUp={soltar} onPointerCancel={soltar} onContextMenu={(e) => e.preventDefault()}
      onKeyDown={(e) => { if (e.key === 'Enter' && !e.repeat) iniciar(); }} onKeyUp={soltar}>
      <svg viewBox="0 0 68 68" className="absolute inset-0 -rotate-90"><circle cx="34" cy="34" r="29" fill="none" stroke="#ef5b4c" strokeWidth="7" strokeLinecap="round" strokeDasharray={`${k * 182} 200`} opacity={k ? 1 : 0} /></svg>
      {children}
    </button>
  );
}

export function Modal({ children, onCerrar, className = '', titulo, estilo }: { children: ReactNode; onCerrar?: () => void; className?: string; titulo: string; estilo?: CSSProperties }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.focus();
    const f = (e: KeyboardEvent) => { if (e.key === 'Escape') onCerrar?.(); };
    addEventListener('keydown', f);
    return () => removeEventListener('keydown', f);
  }, [onCerrar]);
  return createPortal(
    <div className="fixed inset-0 z-40 flex items-center justify-center p-3" style={{ paddingTop: 'max(12px, var(--s-arriba))', paddingBottom: 'max(12px, var(--s-abajo))' }}>
      <div className="absolute inset-0 bg-[#140b34]/70" onClick={onCerrar} />
      <div ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-label={titulo} className={`panel a-brotar relative max-h-full overflow-y-auto sin-barra p-6 outline-none ${className}`} style={{ animationDuration: '.35s', ...estilo }}>
        {children}
      </div>
    </div>, document.body);
}

export const Contador = ({ tipo, n, grande }: { tipo: 'plata' | 'oro'; n: number; grande?: boolean }) => (
  <span className={`pildora ${grande ? 'scale-110' : ''}`}><Moneda tipo={tipo} className="w-10 h-10" /><span key={n} className="a-brotar tabular-nums" style={{ animationDuration: '.4s' }}>{n}</span></span>
);

// ── Partículas globales de la interfaz ──
const chispas = new Particulas(260);
let despiertaCapa: (() => void) | null = null;
export function chispear(x: number, y: number, n = 18, o: Parameters<Particulas['emitir']>[3] = { f: 'estrella', vel: 260, tam: 8, g: 420 }) {
  chispas.emitir(n, x, y, o);
  despiertaCapa?.();
}
export function chispearEn(el: Element | null | undefined, n?: number, o?: Parameters<Particulas['emitir']>[3]) {
  if (!el) return;
  const b = el.getBoundingClientRect();
  chispear(b.left + b.width / 2, b.top + b.height / 2, n, o);
}
export function CapaChispas() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current!;
    const c = cv.getContext('2d')!;
    let raf = 0;
    let previo = 0;
    const talla = () => { const d = Math.min(2, devicePixelRatio); cv.width = innerWidth * d; cv.height = innerHeight * d; c.setTransform(d, 0, 0, d, 0, 0); };
    const paso = (t: number) => {
      const dt = Math.min(0.05, (t - previo) / 1000);
      previo = t;
      c.clearRect(0, 0, innerWidth, innerHeight);
      chispas.paso(dt);
      chispas.dibujar(c);
      raf = chispas.vivas ? requestAnimationFrame(paso) : 0;
    };
    despiertaCapa = () => { if (!raf) { previo = performance.now(); raf = requestAnimationFrame(paso); } };
    talla();
    addEventListener('resize', talla);
    return () => { removeEventListener('resize', talla); cancelAnimationFrame(raf); despiertaCapa = null; };
  }, []);
  return <canvas ref={ref} className="pointer-events-none fixed inset-0 z-50 h-full w-full" aria-hidden />;
}
