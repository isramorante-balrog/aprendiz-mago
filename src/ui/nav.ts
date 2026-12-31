import { create } from 'zustand';
import { dejarTerminar } from '../audio/voz';
import { fx } from '../audio/efectos';

export type Ruta =
  | { p: 'portada' } | { p: 'perfiles' } | { p: 'nuevo' } | { p: 'mapa' } | { p: 'mundo'; n: number; /** Lección a la que hay que llegar caminando y entrar. */ sigue?: string } | { p: 'leccion'; id: string; vuelta: number }
  | { p: 'cuento'; n: number } | { p: 'taller' } | { p: 'boveda' } | { p: 'misiones'; lado?: 'numeros' | 'examenes' } | { p: 'mision'; id: string; vuelta: number } | { p: 'examen'; id: string; vuelta: number } | { p: 'salto'; n: number; vuelta: number } | { p: 'padres' };

interface Nav { ruta: Ruta; pila: Ruta[]; iris: number; /** Una pantalla puede impedir el botón Atrás del teléfono. */ guardia: (() => boolean) | null }
export const useNav = create<Nav>(() => ({ ruta: { p: 'portada' }, pila: [], iris: 0, guardia: null }));

let ocupado = false;
const MITAD = 330;
function cambiar(f: () => Partial<Nav>) {
  if (ocupado) return;
  ocupado = true;
  // Lo que se está diciendo termina de decirse: nunca se corta de tajo
  dejarTerminar();
  fx.fiu();
  useNav.setState((s) => ({ iris: s.iris + 1 }));
  setTimeout(() => useNav.setState({ ...f(), guardia: null }), MITAD);
  setTimeout(() => (ocupado = false), MITAD + 180);
}
/** Va a una pantalla nueva. `limpia` olvida el camino anterior. */
export const ir = (ruta: Ruta, limpia = false) => cambiar(() => ({ ruta, pila: limpia ? [] : [...useNav.getState().pila, useNav.getState().ruta].slice(-12) }));
export const reemplazar = (ruta: Ruta) => cambiar(() => ({ ruta }));
export function atras(): boolean {
  const { pila } = useNav.getState();
  if (!pila.length) return false;
  cambiar(() => ({ ruta: pila[pila.length - 1], pila: pila.slice(0, -1) }));
  return true;
}
