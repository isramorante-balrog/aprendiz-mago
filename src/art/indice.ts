import { ANIMALES } from './animales';
import { PERSONAJES } from './personajes';
import { OBJETOS } from './objetos';

/** Todas las ilustraciones por identificador (la propia palabra, en minúsculas). */
export const ARTE: Record<string, string> = { ...OBJETOS, ...PERSONAJES, ...ANIMALES };
export const EXISTE_ARTE = (id: string) => !!ARTE[id];

/** Dibujos que un niño podría nombrar igual: nunca aparecen juntos como opciones. */
const PARECIDOS = [
  ['auto', 'carro', 'coche', 'taxi'], ['pelota', 'balón', 'gol'], ['banana', 'plátano'], ['barco', 'buque'], ['dinosaurio', 'dino', 'tiranosaurio'],
  ['árbol', 'pino', 'bosque'], ['gato', 'puma', 'tigre'], ['lobo', 'perro', 'zorro'], ['caballo', 'burro', 'unicornio', 'cebra'], ['torre', 'castillo', 'faro'],
  ['flor', 'rosa'], ['pluma', 'hoja'], ['rana', 'sapo'], ['pollo', 'pato', 'gallo'], ['lazo', 'moño'], ['niño', 'papá', 'pirata'], ['niña', 'mamá', 'muñeca', 'princesa', 'reina', 'hada'],
  ['rayo', 'relámpago', 'nube'], ['cohete', 'nave', 'astronauta'], ['vaso', 'taza', 'copa', 'soda', 'jugo', 'leche'], ['lápiz', 'crayón', 'pincel'], ['casa', 'iglú'],
  ['planeta', 'universo'], ['caja', 'paquete', 'cofre'], ['vaca', 'toro'], ['piedra', 'papa', 'meteorito'], ['anillo', 'gema'], ['excavadora', 'grúa', 'tractor', 'camión'],
  ['caballero', 'mago'], ['ogro', 'monstruo'], ['casco', 'sombrero'], ['águila', 'loro', 'paloma', 'búho', 'pavo'], ['ballena', 'delfín', 'tiburón', 'pez', 'foca'],
  ['bebé', 'niño'], ['ratón', 'conejo', 'koala'], ['luna', 'sol', 'estrella'], ['ola', 'isla'], ['mano', 'dedo'], ['tomate', 'manzana'], ['lima', 'limón'],
];
export const seConfunden = (a: string, b: string) => a === b || PARECIDOS.some((g) => g.includes(a) && g.includes(b));
