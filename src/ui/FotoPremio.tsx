import { useEffect, useState } from 'react';
import { leerFoto } from '../core/estado';
import { Arte } from './Arte';

const cache = new Map<string, string>();
/** Imagen de un premio: foto real de los papás o ilustración de la galería. */
export function FotoPremio({ foto, icono, className = '' }: { foto?: string; icono: string; className?: string }) {
  const [src, setSrc] = useState(foto ? cache.get(foto) : undefined);
  useEffect(() => {
    let vivo = true;
    setSrc(foto ? cache.get(foto) : undefined);
    if (foto && !cache.has(foto)) void leerFoto(foto).then((d) => { if (d) { cache.set(foto, d); if (vivo) setSrc(d); } });
    return () => { vivo = false; };
  }, [foto]);
  return src ? <img src={src} alt="" draggable={false} className={`rounded-2xl object-cover ${className}`} /> : <Arte id={icono} vivo className={className} />;
}
