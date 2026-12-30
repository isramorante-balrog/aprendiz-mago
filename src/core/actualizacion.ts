import { Capacitor } from '@capacitor/core';
import { App } from '@capacitor/app';

declare const __APP_VERSION__: string;
export const REPO = 'isramorante-balrog/aprendiz-mago';
const API = `https://api.github.com/repos/${REPO}/releases/latest`;

export interface Novedad { version: string; notas: string; apk: string | null; pagina: string }
export type Resultado = { estado: 'nueva'; novedad: Novedad } | { estado: 'al-dia' } | { estado: 'sin-conexion' };

export async function versionInstalada(): Promise<string> {
  if (Capacitor.isNativePlatform()) {
    try { return (await App.getInfo()).version; } catch { /* usa la del paquete web */ }
  }
  return __APP_VERSION__;
}
/** Compara «1.10.0» con «1.9.2» número por número; ignora la «v» y sufijos. */
export function esMasNueva(remota: string, local: string): boolean {
  const n = (v: string) => v.replace(/^v/i, '').split(/[-+]/)[0].split('.').map((x) => parseInt(x, 10) || 0);
  const [a, b] = [n(remota), n(local)];
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    if ((a[i] ?? 0) !== (b[i] ?? 0)) return (a[i] ?? 0) > (b[i] ?? 0);
  }
  return false;
}
interface Release { tag_name?: string; body?: string; html_url?: string; draft?: boolean; prerelease?: boolean; assets?: { name: string; browser_download_url: string }[] }

export function interpretar(r: Release, local: string): Resultado {
  const base = `https://github.com/${REPO}/`;
  if (!r.tag_name || r.draft || r.prerelease || !esMasNueva(r.tag_name, local)) return { estado: 'al-dia' };
  const apk = r.assets?.find((a) => a.name.toLowerCase().endsWith('.apk') && a.browser_download_url.startsWith(base))?.browser_download_url ?? null;
  return { estado: 'nueva', novedad: { version: r.tag_name.replace(/^v/i, ''), notas: (r.body ?? '').trim(), apk, pagina: `${base}releases/latest` } };
}
/** Consulta GitHub Releases. Nunca lanza errores: sin internet, la app sigue igual. */
export async function buscarActualizacion(): Promise<Resultado> {
  if (navigator.onLine === false) return { estado: 'sin-conexion' };
  try {
    const resp = await fetch(API, { headers: { Accept: 'application/vnd.github+json' }, signal: AbortSignal.timeout(8000), cache: 'no-store', credentials: 'omit' });
    if (resp.status === 404) return { estado: 'al-dia' };
    if (!resp.ok) return { estado: 'sin-conexion' };
    return interpretar((await resp.json()) as Release, await versionInstalada());
  } catch {
    return { estado: 'sin-conexion' };
  }
}
/** Abre el enlace en el navegador del sistema, fuera de la app. */
export const abrirDescarga = (n: Novedad) => void window.open(n.apk ?? n.pagina, '_blank', 'noopener');
