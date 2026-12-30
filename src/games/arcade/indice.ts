import type { JuegoId } from '../../core/retos';
import { Juego, type Ajustes, type Avisos } from './base';
import type { RetoArcade } from '../../core/retos';
import { Canastas, Goles } from './deportes';
import { Corredor } from './corredor';
import { Corta } from './corta';
import { Criaturas } from './criaturas';
import { Cubos } from './cubos';
import { Garra } from './garra';
import { Globo } from './globo';
import { Lava } from './lava';
import { Linterna } from './linterna';
import { Olla } from './olla';
import { Pastel } from './pastel';
import { Serpiente } from './serpiente';

const CLASES: Record<JuegoId, new (r: RetoArcade, a: Avisos, j: Ajustes) => Juego> = {
  cubos: Cubos, olla: Olla, criaturas: Criaturas, corta: Corta, serpiente: Serpiente, corredor: Corredor, globo: Globo, goles: Goles, canastas: Canastas, linterna: Linterna, lava: Lava, pastel: Pastel, garra: Garra,
};
export const crearJuego = (r: RetoArcade, a: Avisos, j: Ajustes): Juego => new CLASES[r.juego](r, a, j);
