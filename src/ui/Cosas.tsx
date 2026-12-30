import { memo } from 'react';
import { ARTE } from '../art/indice';
import { COSAS, type Cosa } from '../scenes/paisaje';
import { sorprende } from './sorpresas';

const dibujo = (id: string, v: number) => (id.startsWith('@') ? COSAS[id.slice(1)](v) : ARTE[id] ?? '');
/** Adornos del camino. Todos se pueden tocar y cada uno hace algo distinto. */
export const Cosas = memo(function Cosas({ cosas }: { cosas: Cosa[] }) {
  return (
    <div onClick={(e) => { const b = (e.target as HTMLElement).closest<HTMLElement>('[data-cosa]'); if (b) sorprende(b, b.dataset.cosa!); }}>
      {cosas.map((c, i) => (
        <button key={i} type="button" tabIndex={-1} aria-hidden data-cosa={c.id} className="absolute transition-transform active:scale-95" style={{ left: c.x - c.t / 2, top: c.y - c.t * 0.96, width: c.t, height: c.t }}>
          <span className="block h-full w-full" style={{ transformOrigin: '50% 96%' }}><svg viewBox="0 0 100 100" className="block h-full w-full" style={{ overflow: 'visible', transform: c.voltea ? 'scaleX(-1)' : undefined }} dangerouslySetInnerHTML={{ __html: dibujo(c.id, c.v) }} /></span>
        </button>
      ))}
    </div>
  );
});
