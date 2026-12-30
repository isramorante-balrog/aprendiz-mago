import type { TemaId } from '../core/tipos-estado';
import type { Aventura } from './aventura';
import { Bolido, Dinos, Espacio, Excavadora, Mecha } from './finales1';
import { Heroes } from './finales3';
import { Deportes, Dragones, Magia, Pasteles, Princesas, Sirenas, Unicornios } from './finales2';

/** La aventura que acompaña a una lección. `vuelta` cambia modelo, colores, rival y final. */
export function crearAventura(tema: TemaId, total: number, vuelta: number, avatar: string): Aventura {
  const A = { mecha: Mecha, carros: vuelta % 2 ? Bolido : Excavadora, dinos: Dinos, dragones: Dragones, espacio: Espacio, deportes: Deportes, magia: Magia, princesas: Princesas, pasteles: Pasteles, sirenas: Sirenas, unicornios: Unicornios, heroes: Heroes }[tema];
  return new A(total, vuelta, avatar);
}
