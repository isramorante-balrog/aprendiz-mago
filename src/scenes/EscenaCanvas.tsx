import { useEffect, useRef } from 'react';
/** Lo mínimo que necesita el lienzo: todo lo que sepa pintar un cuadro. */
export interface Pintable { cuadro(c: CanvasRenderingContext2D, ancho: number, alto: number, dt: number): void }

/** Monta una escena en un canvas nítido y la anima mientras está visible. */
export function EscenaCanvas({ escena, className = '' }: { escena: Pintable; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current!;
    const c = cv.getContext('2d', { alpha: false })!;
    let raf = 0;
    let previo = performance.now();
    let w = 1;
    let h = 1;
    let d = 1;
    const obs = new ResizeObserver(([e]) => {
      w = e.contentRect.width;
      h = e.contentRect.height;
      // Tope de pixeles para sostener 60 cuadros en tabletas modestas
      d = Math.min(devicePixelRatio, 2, Math.sqrt(1_500_000 / Math.max(1, w * h)));
      cv.width = Math.max(1, Math.round(w * d));
      cv.height = Math.max(1, Math.round(h * d));
    });
    obs.observe(cv);
    const paso = (t: number) => {
      const dt = Math.min(0.05, (t - previo) / 1000);
      previo = t;
      c.setTransform(d, 0, 0, d, 0, 0);
      if (w > 1 && h > 1) escena.cuadro(c, w, h, dt);
      raf = requestAnimationFrame(paso);
    };
    raf = requestAnimationFrame(paso);
    return () => { cancelAnimationFrame(raf); obs.disconnect(); };
  }, [escena]);
  return <canvas ref={ref} className={`block h-full w-full ${className}`} aria-hidden />;
}
