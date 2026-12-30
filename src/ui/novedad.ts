import { create } from 'zustand';
import { buscarActualizacion, type Resultado } from '../core/actualizacion';

/** Resultado de la última búsqueda de actualización; solo se muestra a los papás. */
export const useNovedad = create<{ r: Resultado | null; buscando: boolean }>(() => ({ r: null, buscando: false }));
export async function revisar(): Promise<void> {
  if (useNovedad.getState().buscando) return;
  useNovedad.setState({ buscando: true });
  useNovedad.setState({ r: await buscarActualizacion(), buscando: false });
}
export const hayNovedad = (s: { r: Resultado | null }) => s.r?.estado === 'nueva';
