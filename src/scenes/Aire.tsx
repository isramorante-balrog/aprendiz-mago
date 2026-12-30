import { useEffect, useRef } from 'react';
import { Particulas } from './particulas';
import type { Aire as InfoAire } from './temas';

/** Lo que flota por la pantalla según la aventura: burbujas, pétalos, chispas, estrellas… */
export function Aire({ aire, className = '' }: { aire: InfoAire; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current!; const c = cv.getContext('2d')!; const ps = new Particulas(aire.cuantas);
    let raf = 0; let previo = performance.now(); let falta = 0; const d = Math.min(devicePixelRatio, 1.5);
    const talla = () => { cv.width = cv.clientWidth * d; cv.height = cv.clientHeight * d; };
    const obs = new ResizeObserver(talla); obs.observe(cv); talla();
    const vida = 7;
    const echa = (w: number, h: number, y: number) => ps.emitir(1, w / 2, y, { f: aire.f, c: aire.c, vel: h / vida, ang: aire.sube ? -Math.PI / 2 : Math.PI / 2, abre: 0.7, tam: aire.tam, vida, g: 0, dx: w * 1.1 });
    for (let i = 0; i < aire.cuantas * 0.6; i++) echa(cv.width / d, cv.height / d, Math.random() * (cv.height / d));
    const paso = (t: number) => {
      raf = requestAnimationFrame(paso);
      const dt = Math.min(0.05, (t - previo) / 1000); previo = t; const w = cv.width / d; const h = cv.height / d; if (w < 2) return;
      if ((falta -= dt) < 0) { falta = vida / aire.cuantas; echa(w, h, aire.sube ? h + 10 : -10); }
      c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h); ps.paso(dt); ps.dibujar(c);
    };
    raf = requestAnimationFrame(paso);
    return () => { cancelAnimationFrame(raf); obs.disconnect(); };
  }, [aire]);
  return <canvas ref={ref} className={`pointer-events-none absolute inset-0 h-full w-full ${className}`} aria-hidden />;
}
