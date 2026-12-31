import { useCallback, useEffect, useRef, useState } from 'react';
import { fx } from '../audio/efectos';
import { decir } from '../audio/voz';
import { useEstado } from '../core/estado';
import { tacto } from '../core/haptica';
import { chispearEn } from '../ui/basicos';
import { useCaso } from '../ui/Texto';
import { Ficha, useDespues, useIntentos, type PropsJuego } from './comun';

const TINTES = ['#ff9ec0', '#8fdcf5', '#ffd76a'];

/**
 * Junta los sonidos: la letra nueva espera a su vocal. Al encontrarla, las dos
 * se deslizan hasta tocarse y la voz dice primero cada sonido y luego la
 * sílaba completa. Es el paso entre conocer vocales y leer «ma».
 */
export function Fusion({ reto, onAcierto }: PropsJuego<'fusion'>) {
  const caso = useCaso(); const despues = useDespues(); const [n, setN] = useState(0); const [puesta, setPuesta] = useState(false); const [junta, setJunta] = useState(false); const [sacude, setSacude] = useState<Record<string, number>>({});
  const r = reto.rondas[n]; const { fallo, fallos } = useIntentos(reto.repite); const deAntes = useRef(0); const propios = fallos - deAntes.current; const total = useRef(0);
  const pide = useCallback(() => void decir([{ voz: 'Forma:' }, { voz: r.silaba }]), [r]);
  const primera = useRef(true);
  useEffect(() => { if (primera.current) { primera.current = false; return; } const t = setTimeout(pide, 240); return () => clearTimeout(t); }, [pide]);
  useEffect(() => { const t = setInterval(() => { if (!puesta) pide(); }, 12000); return () => clearInterval(t); }, [pide, puesta]);
  useEffect(() => { if (import.meta.env.DEV) Object.assign(window, { __fusion: { vocal: r.vocal, listo: !puesta, n } }); }, [r, puesta, n]);
  const soltar = (v: string) => (hueco: number | null, toque: boolean, el: HTMLElement) => {
    if (puesta || (hueco === null && !toque)) return;
    if (v !== r.vocal) { total.current++; setSacude((s) => ({ ...s, [v]: (s[v] ?? 0) + 1 })); useEstado.getState().anotar([`s:${r.silaba}`], false); fallo([{ voz: 'Esa suena:' }, { fon: v }, { pausa: 200 }, { voz: 'Forma:' }, { voz: r.silaba }]); return; }
    setPuesta(true); fx.encaja(); tacto.medio(); chispearEn(el, 12); if (!propios) useEstado.getState().anotar([`s:${r.silaba}`], true);
    const dicho = decir([reto.fonema || reto.base !== 'h' ? { fon: reto.fonema || reto.base } : { voz: 'No suena' }, { pausa: 40 }, { fon: r.vocal }]);
    void Promise.race([dicho, new Promise((ok) => setTimeout(ok, 2600))]).then(() => {
      setJunta(true); fx.acierto(n); chispearEn(document.querySelector('[data-hueco="0"]'), 24, { f: 'estrella', vel: 300, tam: 9 });
      void Promise.race([decir(r.silaba), new Promise((ok) => setTimeout(ok, 1800))]).then(() => despues(450, () => {
        if (n + 1 === reto.rondas.length) return onAcierto(total.current === 0, 0, total.current);
        deAntes.current = fallos; setPuesta(false); setJunta(false); setSacude({}); setN(n + 1);
      }));
    });
  };
  const lado = reto.base.length > 1 ? 'min(34cqh, 34cqw)' : 'min(36cqh, 34cqw)'; const letra = `min(${reto.base.length > 1 ? 20 : 26}cqh, ${reto.base.length > 1 ? 18 : 24}cqw)`;
  return (
    <div className="flex h-full w-full flex-col items-center justify-evenly gap-2" style={{ containerType: 'size' }} data-fusion>
      <div className="flex items-center justify-center gap-2" role="progressbar" aria-valuemin={0} aria-valuemax={reto.rondas.length} aria-valuenow={n} aria-label="Sílabas formadas">{reto.rondas.map((x, i) => <span key={i} className={`lee flex items-center justify-center rounded-full font-bold ${i < n ? 'a-brotar text-tinta' : 'text-transparent'}`} style={{ width: 'clamp(34px, min(13cqw, 11cqh), 64px)', height: 'clamp(34px, min(13cqw, 11cqh), 64px)', fontSize: 'clamp(12px, min(5cqw, 5cqh), 26px)', background: i < n ? 'radial-gradient(circle at 35% 28%, #fff7c8, #ffd84a 60%, #ffb02e)' : 'rgba(255,255,255,.35)', boxShadow: i === n ? '0 0 0 4px #fff' : 'inset 0 0 0 3px rgba(255,255,255,.6)' }}>{i < n ? caso(x.silaba) : ''}</span>)}</div>
      <button key={n} type="button" aria-label="Escuchar otra vez" className="a-brotar flex items-center justify-center" onClick={() => { fx.toque(); pide(); }}>
        <span className="carta lee flex items-center justify-center" style={{ width: lado, height: lado, fontSize: letra, lineHeight: 1, color: 'var(--color-silaba-a)', transform: `translateX(${junta ? '0%' : '-6%'})`, transition: 'transform .35s cubic-bezier(.3,1.6,.5,1)', borderRadius: junta ? '28px 0 0 28px' : undefined }}>{caso(reto.base)}</span>
        <span data-hueco={0} className={`lee flex items-center justify-center rounded-[28px] ${puesta ? 'carta' : 'a-latir'}`} style={{ width: lado, height: lado, fontSize: letra, lineHeight: 1, color: 'var(--color-silaba-b)', background: puesta ? undefined : 'rgba(255,255,255,.3)', border: puesta ? undefined : '5px dashed #fff', transform: `translateX(${junta ? '0%' : '6%'})`, transition: 'transform .35s cubic-bezier(.3,1.6,.5,1)', borderRadius: junta ? '0 28px 28px 0' : undefined }}>{puesta ? caso(r.vocal) : ''}</span>
      </button>
      <div className="flex w-full items-center justify-center gap-[5cqw]" key={`o${n}`}>
        {r.opciones.map((v, i) => <Ficha key={v} clave={v} etiqueta={v} usada={puesta && v === r.vocal} sacude={sacude[v]} tenue={!!sacude[v] || puesta} brilla={propios >= 2 && v === r.vocal} onSoltar={soltar(v)} className="!rounded-full"><span className="lee flex items-center justify-center rounded-full" style={{ width: 'clamp(76px, min(25cqh, 25cqw), 170px)', height: 'clamp(76px, min(25cqh, 25cqw), 170px)', fontSize: 'min(18cqh, 16cqw)', lineHeight: 1, background: `linear-gradient(#fffdf5 40%, ${TINTES[i % 3]})`, color: 'var(--color-silaba-b)' }}>{caso(v)}</span></Ficha>)}
      </div>
    </div>
  );
}
