import { useEffect, useRef, useState } from 'react';
import { fx } from '../audio/efectos';
import { tacto } from '../core/haptica';
import { chispearEn } from '../ui/basicos';
import { useCaso } from '../ui/Texto';
import { useDespues, useIntentos, type PropsJuego } from './comun';

interface Gota { id: number; texto: string; carril: number; y: number; v: number; fase: number }
const COLORES = [['#8fdcf5', '#3a9fe0'], ['#ffd98a', '#f0a02a'], ['#c9f0b4', '#4fb35a'], ['#f7bcd6', '#e0639a'], ['#d3c2fa', '#8a68e0']];

/** Lluvia de Letras: ritmo amable, sin vidas ni reloj. Lo que cae vuelve a salir. */
export function Lluvia({ reto, onAcierto }: PropsJuego<'lluvia'>) {
  const { fallo, ayuda, alPrimero } = useIntentos(reto.repite);
  const caja = useRef<HTMLDivElement>(null);
  const nodos = useRef(new Map<number, HTMLElement>());
  const gotas = useRef<Gota[]>([]);
  const [ids, setIds] = useState<Gota[]>([]);
  const [cazadas, setCazadas] = useState(0);
  const [apagadas, setApagadas] = useState<number[]>([]);
  const fin = useRef(false);
  const caso = useCaso();
  const despues = useDespues();

  useEffect(() => {
    let raf = 0;
    let previo = performance.now();
    let espera = 0.2;
    let n = 0;
    let sinObjetivo = 0;
    const paso = (t: number) => {
      const dt = Math.min(0.05, (t - previo) / 1000);
      previo = t;
      const el = caja.current;
      if (el) {
        const H = el.clientHeight;
        const W = el.clientWidth;
        // En tabletas las gotas crecen para dedos y ojos pequeños
        const k = Math.min(1.7, Math.max(1, Math.min(W, H) / 430));
        const carriles = Math.max(3, Math.min(6, Math.floor(W / (120 * k))));
        espera -= dt;
        if (espera <= 0 && !fin.current && gotas.current.length < carriles + 2) {
          const hay = gotas.current.filter((g) => g.texto === reto.objetivo && g.y < H * 0.5).length;
          const toca = !hay || sinObjetivo >= 2 || Math.random() < 0.38;
          sinObjetivo = toca ? 0 : sinObjetivo + 1;
          const ocupados = gotas.current.filter((g) => g.y < 110 * k).map((g) => g.carril % carriles);
          const libres = Array.from({ length: carriles }, (_, i) => i).filter((i) => !ocupados.includes(i));
          if (libres.length) {
            gotas.current.push({ id: ++n, texto: toca ? reto.objetivo : reto.otras[Math.floor(Math.random() * reto.otras.length)], carril: libres[Math.floor(Math.random() * libres.length)], y: -100 * k, v: H / (8.5 + Math.random() * 2.5), fase: Math.random() * 6 });
            setIds([...gotas.current]);
          }
          espera = 0.95;
        }
        let cambio = false;
        gotas.current = gotas.current.filter((g) => {
          g.y += g.v * dt;
          const nodo = nodos.current.get(g.id);
          if (nodo) nodo.style.transform = `translate(${((g.carril % carriles) + 0.5) * (W / carriles) - 46 * k + Math.sin(t / 900 + g.fase) * 9}px, ${g.y}px) scale(${k})`;
          if (g.y > H) { cambio = true; return false; }
          return true;
        });
        if (cambio) setIds([...gotas.current]);
      }
      raf = requestAnimationFrame(paso);
    };
    raf = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(raf);
  }, [reto]);

  const tocar = (g: Gota, el: HTMLElement) => {
    if (fin.current) return;
    if (g.texto === reto.objetivo) {
      fx.pop();
      tacto.medio();
      chispearEn(el, 14);
      gotas.current = gotas.current.filter((x) => x.id !== g.id);
      setIds([...gotas.current]);
      const n = cazadas + 1;
      setCazadas(n);
      if (n >= reto.cuantos) { fin.current = true; despues(350, () => onAcierto(alPrimero)); }
    } else if (!apagadas.includes(g.id)) {
      setApagadas((a) => [...a, g.id]);
      fallo();
    }
  };
  return (
    <div className="relative h-full w-full overflow-hidden rounded-[28px]" ref={caja} style={{ background: 'linear-gradient(#3b4a9a55, #8fdcf533)' }}>
      <svg viewBox="0 0 400 60" className="absolute -top-2 left-0 z-10 w-full" preserveAspectRatio="none" style={{ height: 54 }} aria-hidden><path d="M0 0H400V26Q380 50 350 34Q330 58 296 38Q270 60 236 36Q206 58 176 38Q150 60 116 36Q90 56 60 36Q30 52 0 28Z" fill="#fff" opacity=".92" /></svg>
      {ids.map((g) => {
        const [a, b] = COLORES[(g.id * 7) % COLORES.length];
        const ap = apagadas.includes(g.id);
        return (
          <button key={g.id} type="button" data-gota={g.texto === reto.objetivo ? 'si' : 'no'} aria-label={g.texto} ref={(el) => { if (el) nodos.current.set(g.id, el); else nodos.current.delete(g.id); }}
            onPointerDown={(e) => tocar(g, e.currentTarget)} onKeyDown={(e) => { if (e.key === 'Enter') tocar(g, e.currentTarget); }}
            className="absolute left-0 top-0 origin-top-left h-[104px] w-[92px]" style={{ transform: 'translate(-200px,-200px)', opacity: ap ? 0.35 : 1, touchAction: 'manipulation' }}>
            <svg viewBox="0 0 92 104" className={`absolute inset-0 ${ayuda && g.texto === reto.objetivo ? 'a-latir' : ''}`} style={{ overflow: 'visible', filter: 'drop-shadow(0 5px 6px rgba(20,10,60,.25))' }} aria-hidden>
              <path d="M46 2Q86 44 86 64Q86 102 46 102Q6 102 6 64Q6 44 46 2Z" fill={a} stroke={ayuda && g.texto === reto.objetivo ? '#ffe066' : '#fff'} strokeWidth={ayuda && g.texto === reto.objetivo ? 8 : 4} /><path d="M9 72Q46 100 83 70Q82 102 46 102Q10 102 9 72Z" fill={b} opacity=".35" /><ellipse cx="27" cy="50" rx="5" ry="12" fill="#fff" opacity=".8" transform="rotate(24 27 50)" />
            </svg>
            <span className="lee relative top-3 block text-center" style={{ fontSize: g.texto.length > 3 ? 25 : g.texto.length > 2 ? 32 : 40 }}>{caso(g.texto)}</span>
          </button>
        );
      })}
      <div className="absolute bottom-2 left-1/2 z-10 flex -translate-x-1/2 gap-2 rounded-full bg-tinta/55 px-4 py-2" aria-label={`${cazadas} de ${reto.cuantos}`}>
        {Array.from({ length: reto.cuantos }, (_, i) => <svg key={i} viewBox="0 0 24 24" className={`h-7 w-7 ${i < cazadas ? 'a-brotar' : ''}`} aria-hidden><path d="M12 1.5l3.200 6.700 7.300 1-5.300 5.100 1.300 7.300L12 18.100l-6.5 3.5 1.300-7.300L1.5 9.200l7.300-1z" fill={i < cazadas ? '#ffd84a' : 'rgba(255,255,255,.28)'} /></svg>)}
      </div>
    </div>
  );
}
