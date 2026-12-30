import { useEffect, useRef } from 'react';
import { motor3, type Escena3 } from './nucleo';

/** Nitidez que aguanta este teléfono: se mide sola y se recuerda entre pantallas. */
let nitidez = 1;
let sombras = true;
/** Muestra una escena 2.5D con el motor compartido. Solo puede haber una a la vez. */
export function Lienzo3D({ escena, activa = true, className = '' }: { escena: Escena3; /** En pausa no gasta batería. */ activa?: boolean; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const corre = useRef(activa); corre.current = activa;
  useEffect(() => {
    const caja = ref.current!; const m = motor3(); caja.append(m.domElement);
    let raf = 0; let antes = performance.now(); let w = 0; let h = 0; let lentos = 0; let vistos = 0;
    const talla = () => { w = caja.clientWidth; h = caja.clientHeight; if (w < 2 || h < 2) return; m.setPixelRatio(Math.min(devicePixelRatio, 2, Math.sqrt(1_700_000 / (w * h))) * nitidez); m.setSize(w, h, false); };
    const obs = new ResizeObserver(talla); obs.observe(caja); talla(); escena.sol.castShadow = sombras;
    const paso = (ya: number) => {
      raf = requestAnimationFrame(paso);
      const dt = Math.min(0.25, (ya - antes) / 1000); antes = ya;
      if (!corre.current || w < 2 || h < 2 || document.hidden) { vistos = lentos = 0; return; }
      escena.cuadro(m, w, h, dt);
      // Si va lento durante un segundo y medio, baja la nitidez y, al final, quita las sombras
      if (++vistos > 20 && dt > 0.025) lentos++;
      if (vistos >= 90) { if (lentos > 40) { if (nitidez > 0.5) { nitidez = Math.max(0.5, nitidez * 0.8); talla(); } else if (sombras) { sombras = escena.sol.castShadow = false; } } vistos = lentos = 0; }
    };
    raf = requestAnimationFrame(paso);
    return () => { cancelAnimationFrame(raf); obs.disconnect(); if (m.domElement.parentNode === caja) m.domElement.remove(); };
  }, [escena]);
  return <div ref={ref} className={`h-full w-full ${className}`} aria-hidden />;
}
