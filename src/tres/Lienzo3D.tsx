import { useEffect, useRef } from 'react';
import { motor3, type Escena3 } from './nucleo';
import { Medidor, Reloj } from './reloj';

/** Nitidez que aguanta este teléfono: se mide sola y se recuerda entre pantallas. */
let nitidez = 1;
let sombras = true;
/** Pixeles que se dibujan por cuadro como máximo: primero fluidez, luego nitidez. */
const TOPE = 1_250_000;
/** Muestra una escena 2.5D con el motor compartido. Solo puede haber una a la vez. */
export function Lienzo3D({ escena, activa = true, className = '' }: { escena: Escena3; /** En pausa no gasta batería. */ activa?: boolean; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const corre = useRef(activa); corre.current = activa;
  useEffect(() => {
    const caja = ref.current!; const m = motor3(); caja.append(m.domElement);
    let raf = 0; let antes = performance.now(); let w = 0; let h = 0; const reloj = new Reloj();
    const talla = () => { w = caja.clientWidth; h = caja.clientHeight; if (w < 2 || h < 2) return; m.setPixelRatio(Math.min(devicePixelRatio, 2, Math.sqrt(TOPE / (w * h))) * nitidez); m.setSize(w, h, false); };
    // Cambiar de tamaño borra el lienzo: se hace justo antes de dibujar, para que nunca se vea vacío
    let cambia = false;
    const obs = new ResizeObserver(() => { cambia = true; }); obs.observe(caja); talla(); escena.sol.castShadow = sombras;
    // Si no sostiene los cuadros, baja la nitidez y, al final, quita las sombras
    const medidor = new Medidor(() => { if (nitidez > 0.5) { nitidez = Math.max(0.5, nitidez * 0.84); cambia = true; } else if (sombras) sombras = escena.sol.castShadow = false; });
    let piezas = 0;
    const paso = (ya: number) => {
      raf = requestAnimationFrame(paso);
      const dt = Math.min(0.25, (ya - antes) / 1000); antes = ya;
      if (cambia) { cambia = false; talla(); }
      if (!corre.current || w < 2 || h < 2 || document.hidden) { medidor.descansa(); return; }
      // Lo recién llegado se prepara en la tarjeta antes de salir a cuadro, para que su entrada no dé un tirón
      if (escena.s.children.length !== piezas) { piezas = escena.s.children.length; medidor.descansa(); void m.compileAsync(escena.s, escena.cam.c); }
      escena.cuadro(m, w, h, reloj.paso(dt)); medidor.anota(dt);
    };
    raf = requestAnimationFrame(paso);
    return () => { cancelAnimationFrame(raf); obs.disconnect(); if (m.domElement.parentNode === caja) m.domElement.remove(); };
  }, [escena]);
  return <div ref={ref} className={`h-full w-full ${className}`} aria-hidden />;
}
