import { create } from 'zustand';
import { buscarActualizacion, type Resultado } from '../core/actualizacion';

/** Resultado de la última búsqueda de actualización; solo se muestra a los papás. */
export const useNovedad = create<{ r: Resultado | null; buscando: boolean }>(() => ({ r: null, buscando: false }));
export async function revisar(): Promise<void> {
  if (useNovedad.getState().buscando) return;
  useNovedad.setState({ buscando: true });
  useNovedad.setState({ r: await buscarActualizacion(), buscando: false });
}
const CADA = 6 * 3600e3, REINTENTO = 15 * 60e3;
let ultima = -Infinity;
/** ¿Ya toca preguntar otra vez? Cada seis horas; si la última vez no hubo internet, a los quince minutos. */
export const toca = (ahora: number, antes: number, r: Resultado | null) => ahora - antes >= (r?.estado === 'sin-conexion' ? REINTENTO : CADA);
/** Revisión pasiva: al abrir la app, al volver a ella y al recuperar internet, sin repetir de más. */
export function revisarSiToca(): void {
  const { r } = useNovedad.getState();
  if (navigator.onLine === false || r?.estado === 'nueva' || !toca(Date.now(), ultima, r)) return;
  ultima = Date.now(); void revisar();
}
export const hayNovedad = (s: { r: Resultado | null }) => s.r?.estado === 'nueva';
