import { memo } from 'react';
import type { Cosa } from '../scenes/paisaje';
import { Arte, Dibujo } from './Arte';
import { esFigura } from './figuras';
import { sorprende } from './sorpresas';

/** Adornos del camino. Todos se pueden tocar y cada uno hace algo distinto. */
export const Cosas = memo(function Cosas({ cosas }: { cosas: Cosa[] }) {
  return (
    <div onClick={(e) => { const b = (e.target as HTMLElement).closest<HTMLElement>('[data-cosa]'); if (b) sorprende(b, b.dataset.cosa!); }}>
      {cosas.map((c, i) => (
        <button key={i} type="button" tabIndex={-1} aria-hidden data-cosa={c.id} className="absolute transition-transform active:scale-95" style={{ left: c.x - c.t / 2, top: c.y - c.t * 0.96, width: c.t, height: c.t }}>
          <span className="block h-full w-full" style={{ transformOrigin: '50% 96%' }}>{esFigura(c.id) ? <Arte id={c.id} voltear={c.voltea} className="h-full w-full" /> : <Dibujo id={c.id} v={c.v} voltear={c.voltea} />}</span>
        </button>
      ))}
    </div>
  );
});
