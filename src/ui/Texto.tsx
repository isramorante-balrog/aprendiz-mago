import { usePerfil } from '../core/estado';
import { dividirSilabas } from '../core/silabas';

/** Aplica la preferencia MAYÚSCULAS / minúsculas de los papás. */
export function useCaso(): (t: string) => string {
  const m = usePerfil()?.mayusculas ?? true;
  return (t) => (m ? t.toLocaleUpperCase('es-MX') : t);
}
/** Palabra con sus sílabas en dos colores alternados. */
export function Palabra({ texto: entero, color = true, className = '' }: { texto: string; color?: boolean; className?: string }) {
  const [, antes, texto, despues] = /^([^\p{L}]*)(.*?)([^\p{L}]*)$/u.exec(entero)!;
  const caso = useCaso();
  const partes = color && texto.length > 1 && /^[a-záéíóúüñ]+$/i.test(texto) ? dividirSilabas(texto.toLowerCase()) : [texto];
  let pos = 0;
  return (
    <span className={`lee whitespace-nowrap ${className}`} lang="es">
      {antes}
      {partes.map((s, i) => {
        const t = texto.slice(pos, (pos += s.length));
        return <span key={i} style={partes.length > 1 ? { color: i % 2 ? 'var(--color-silaba-b)' : 'var(--color-silaba-a)' } : undefined}>{caso(t)}</span>;
      })}
      {despues}
    </span>
  );
}
