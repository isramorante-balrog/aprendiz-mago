import { REPO } from './actualizacion';

/** Lo último que se jugó y los errores internos recientes. Vive en memoria: no se guarda ni se envía solo. */
let actividad = ''; const errores: string[] = [];
export const anota = (que: string) => { actividad = que; };
export function anotaError(e: unknown): void {
  const m = (e instanceof Error ? `${e.name}: ${e.message}` : String(e)).replace(/\s+/g, ' ').slice(0, 160);
  if (m && errores.at(-1) !== m) { errores.push(m); if (errores.length > 3) errores.shift(); }
}
/** Escucha los errores que nadie atrapó, para poder incluirlos si los papás deciden reportar. */
export function vigila(): void {
  window.addEventListener('error', (e) => anotaError(e.error ?? e.message));
  window.addEventListener('unhandledrejection', (e) => anotaError(e.reason));
}

export type TipoReporte = 'falla' | 'voz' | 'idea';
export const TIPOS: [TipoReporte, string, string][] = [
  ['falla', 'Algo falló', '¿Qué pasó y qué esperabas que pasara?'],
  ['voz', 'Una voz suena mal', '¿Qué palabra o frase se oye mal? ¿Cómo debería oírse?'],
  ['idea', 'Tengo una idea', '¿Qué te gustaría que tuviera la app?'],
];
export const LARGO = 1500;

/** Datos del aparato que ayudan a encontrar la falla. Nunca nombres, fotos, premios ni progreso. */
export function datosTecnicos(version: string, agente = navigator.userAgent, ancho = innerWidth, alto = innerHeight): string {
  const android = /Android ([\d.]+)/.exec(agente)?.[1]; const web = /Chrome\/(\d+)/.exec(agente)?.[1];
  return [`Versión: ${version}`, `Android: ${android ?? 'no disponible'}`, `WebView: ${web ?? 'no disponible'}`, `Pantalla: ${Math.round(ancho)} × ${Math.round(alto)}`,
    ...(actividad ? [`Lo último que se jugó: ${actividad}`] : []), ...errores.map((e) => `Error interno: ${e}`)].join('\n');
}
/** Título y texto del reporte, iguales para GitHub y para compartir. */
export function redacta(tipo: TipoReporte, texto: string, datos: string | null): { titulo: string; cuerpo: string } {
  const limpio = texto.trim().slice(0, LARGO); const linea = limpio.split('\n')[0]; const nombre = TIPOS.find(([t]) => t === tipo)![1];
  return { titulo: `${nombre}: ${linea.length > 60 ? `${linea.slice(0, 57).trimEnd()}…` : linea}`, cuerpo: datos ? `${limpio}\n\nDatos técnicos\n${datos}` : limpio };
}
/** Página de GitHub con el reporte ya escrito. No publica nada: falta que la persona lo envíe. */
export const enlaceGitHub = (r: { titulo: string; cuerpo: string }) => `https://github.com/${REPO}/issues/new?title=${encodeURIComponent(r.titulo)}&body=${encodeURIComponent(r.cuerpo)}`;
