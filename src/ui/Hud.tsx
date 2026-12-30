import type { ReactNode } from 'react';
import { usePerfil } from '../core/estado';
import { Contador } from './basicos';
import { ir } from './nav';
import { fx } from '../audio/efectos';

/** Barra superior del niño: siempre muestra sus monedas. */
export function Hud({ izquierda, titulo, className = '' }: { izquierda?: ReactNode; titulo?: ReactNode; className?: string }) {
  const p = usePerfil();
  return (
    <header className={`pointer-events-none relative z-20 flex shrink-0 items-center gap-2 px-3 pt-2 ${className}`} style={{ paddingTop: 'max(8px, var(--s-arriba))', paddingLeft: 'max(12px, var(--s-izq))', paddingRight: 'max(12px, var(--s-der))' }}>
      <div className="pointer-events-auto">{izquierda}</div>
      <div className="min-w-0 flex-1 text-center">{titulo}</div>
      <button type="button" className="pointer-events-auto flex min-h-16 items-center" aria-label={`${p?.plata ?? 0} monedas de plata. Ir al Taller`} onClick={() => { fx.toque(); ir({ p: 'taller' }); }}><Contador tipo="plata" n={p?.plata ?? 0} /></button>
      <button type="button" className="pointer-events-auto flex min-h-16 items-center" aria-label={`${p?.oro ?? 0} monedas de oro. Ir a la Bóveda`} onClick={() => { fx.toque(); ir({ p: 'boveda' }); }}><Contador tipo="oro" n={p?.oro ?? 0} /></button>
    </header>
  );
}
export const Titulo = ({ children, className = '' }: { children: ReactNode; className?: string }) => <h1 className={`titulo-sombra truncate text-[clamp(1.25rem,4.5vw,2.2rem)] leading-tight ${className}`}>{children}</h1>;
