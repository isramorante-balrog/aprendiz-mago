import { memo, useEffect, useRef, useState } from 'react';
import { AIRE, CUADROS, fotoDe, hojaDe, modeloDe, PISO, POSES, type Pose } from './figuras';
import { AIRE_VIVO, nace, PISO_VIVO, suelta, type Accion, type Vivo } from './vivos';

interface Marco { className?: string; voltear?: boolean; /** Se encoge si la caja es angosta, en vez de salirse por los lados. */ cabe?: boolean }
/** Coloca un cuadro con aire alrededor para que la estatura del personaje llene la caja, con los pies en el piso. */
const marco = (aire: number, piso: number, cabe?: boolean, voltear?: boolean): React.CSSProperties => {
  const alto = cabe ? `min(${aire * 100}cqh, ${aire * 108}cqw)` : `${aire * 100}%`;
  return { height: alto, bottom: cabe ? `calc((100cqh - ${alto}) / 2 + ${alto} * ${((aire - 1) / 2 / aire - piso).toFixed(4)})` : `${-aire * piso * 100}%`, transform: `translateX(-50%)${voltear ? ' scaleX(-1)' : ''}` };
};

/**
 * Personaje en movimiento. Se dibuja en vivo desde su modelo 3D; mientras carga,
 * o si el teléfono no puede, usa su hoja de cuadros.
 */
export const EnVivo = memo(function EnVivo({ modelo, accion, fila, filas, dura, className = '', voltear, cabe }: Marco & { modelo: string; accion: Accion; fila: number; filas: number; dura: number }) {
  const caja = useRef<HTMLDivElement>(null); const lienzo = useRef<HTMLCanvasElement>(null); const vivo = useRef<Vivo | null>(null);
  const [listo, setListo] = useState(false);
  useEffect(() => {
    const cv = lienzo.current!; const v = nace(modelo, { accion, visible: false, lienzo: cv, alListo: () => setListo(v.listo) }); vivo.current = v;
    const talla = new ResizeObserver(() => { v.px = Math.min(720, cv.clientHeight * Math.min(devicePixelRatio, 2.5)); }); talla.observe(cv);
    const mira = new IntersectionObserver(([e]) => { v.visible = e.isIntersecting; }); mira.observe(caja.current!);
    return () => { talla.disconnect(); mira.disconnect(); suelta(v); vivo.current = null; setListo(false); };
  }, [modelo]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (vivo.current) vivo.current.accion = accion; }, [accion]);
  return (
    <div ref={caja} className={`cuadros ${className}`} style={cabe ? { containerType: 'size' } : undefined} aria-hidden>
      {!listo && <div style={{ ...marco(AIRE, PISO, cabe, voltear), backgroundImage: `url(${hojaDe(modelo)})`, backgroundSize: `${CUADROS * 100}% ${filas * 100}%`, backgroundPositionY: `${(fila / (filas - 1)) * 100}%`, animationDuration: `${dura}s` }} />}
      <canvas ref={lienzo} width={2} height={2} style={{ ...marco(AIRE_VIVO, PISO_VIVO, cabe, voltear), visibility: listo ? undefined : 'hidden' }} />
    </div>
  );
});

/** Personaje del niño. Quieto es un retrato; vivo respira, camina, corre o brinca. */
export const Avatar = memo(function Avatar({ id, vivo, pose = 'quieto', className = '', voltear, cabe }: Marco & { id: string; vivo?: boolean; pose?: Pose }) {
  const m = modeloDe(id);
  if (!vivo) return <img src={fotoDe(m)} alt="" draggable={false} className={`object-contain ${className}`} style={voltear ? { transform: 'scaleX(-1)' } : undefined} />;
  const [fila, dura] = POSES[pose];
  return <EnVivo modelo={m} accion={pose} fila={fila} filas={4} dura={dura} className={className} voltear={voltear} cabe={cabe} />;
});
