import { ANIMALES } from './animales';
import { PERSONAJES } from './personajes';
import { HEROES } from './heroes';
import { OBJETOS } from './objetos';
import { COSAS } from './cosas';
import { entintar } from './tinta';

/** Todas las ilustraciones por identificador (la propia palabra, en minúsculas). */
export const ARTE: Record<string, string> = Object.fromEntries(Object.entries({ ...OBJETOS, ...PERSONAJES, ...HEROES, ...ANIMALES, ...COSAS }).map(([k, x]) => [k, entintar(x)]));
export const EXISTE_ARTE = (id: string) => !!ARTE[id];

/** Dibujos que un niño podría nombrar igual: nunca aparecen juntos como opciones. */
const PARECIDOS = [
  ['auto', 'carro', 'coche', 'taxi'], ['pelota', 'balón', 'gol'], ['banana', 'plátano'], ['barco', 'buque'], ['dinosaurio', 'dino', 'tiranosaurio'],
  ['árbol', 'pino', 'bosque'], ['gato', 'puma', 'tigre'], ['lobo', 'perro', 'zorro'], ['caballo', 'burro', 'unicornio', 'cebra'], ['torre', 'castillo', 'faro'],
  ['flor', 'rosa'], ['pluma', 'hoja'], ['rana', 'sapo'], ['pollo', 'pato', 'gallo'], ['lazo', 'moño'], ['niño', 'papá', 'pirata'], ['niña', 'mamá', 'muñeca', 'princesa', 'reina', 'hada'],
  ['rayo', 'relámpago', 'nube'], ['cohete', 'nave', 'astronauta'], ['vaso', 'taza', 'copa', 'soda', 'jugo', 'leche'], ['lápiz', 'crayón', 'pincel'], ['casa', 'iglú'],
  ['planeta', 'universo'], ['caja', 'paquete', 'cofre'], ['vaca', 'toro'], ['piedra', 'papa', 'meteorito'], ['anillo', 'gema'], ['excavadora', 'grúa', 'tractor', 'camión'],
  ['caballero', 'mago'], ['ogro', 'monstruo'], ['casco', 'sombrero'], ['águila', 'loro', 'paloma', 'búho', 'pavo'], ['ballena', 'delfín', 'tiburón', 'pez', 'foca'],
  ['bebé', 'niño'], ['ratón', 'conejo', 'koala'], ['luna', 'sol', 'estrella'], ['ola', 'isla'], ['mano', 'dedo', 'uña'], ['casa', 'iglesia'], ['olla', 'caldero'], ['tomate', 'manzana'], ['lima', 'limón'], ['serpiente', 'oruga', 'ciempiés', 'gusano'], ['insecto', 'araña', 'abeja'], ['chango', 'mono', 'gorila'], ['llama', 'camello', 'oveja'], ['chamarra', 'chaleco', 'camisa'], ['yate', 'barco', 'buque'], ['yema', 'huevo'], ['noche', 'luna', 'estrella'], ['lluvia', 'nube'], ['naranja', 'durazno', 'tomate', 'manzana'], ['venado', 'cabra'], ['gorra', 'sombrero', 'casco'], ['vestido', 'falda'], ['foco', 'lámpara'], ['jardín', 'flor', 'girasol'], ['champú', 'jabón'], ['varita', 'estrella'], ['llanta', 'rueda'], ['jarra', 'jugo', 'vaso'], ['diamante', 'gema', 'anillo'], ['chancla', 'zapato', 'bota'], ['espejo', 'raqueta', 'lupa'], ['dona', 'pastel', 'galleta'],
];
export const seConfunden = (a: string, b: string) => a === b || PARECIDOS.some((g) => g.includes(a) && g.includes(b));
/** Dibujos que un niño nombraría de otra forma: no sirven para adivinar cómo empiezan. */
export const SIN_NOMBRE = new Set([...Object.keys(HEROES), 'uno', 'universo', 'meta', 'papa', 'mimo', 'pesa', 'lodo', 'soda', 'buque', 'gema', 'lata', 'tina', 'ola', 'cine', 'dino', 'bloques', 'amigos', 'premio', 'gol', 'nave', 'paquete', 'cráter', 'videojuego', 'juguete', 'parque', 'bosque', 'relámpago', 'dulce', 'balón', 'buque', 'coche', 'taxi', 'moño', 'nieve', 'reina', 'nido', 'pino', 'mamá', 'papá', 'bebé', 'niño', 'niña', 'meteorito', 'monstruo', 'pavo', 'puma', 'tigre', 'pila', 'remo', 'crayón', 'cebra']);
/** Dibujos que la voz puede nombrar al tocarlos. */
export const DIBUJOS_VOZ = Object.keys(ARTE).filter((x) => !/en juego$|~/.test(x));
/** Dibujos que solo sirven cuando se pide su letra: solos se prestan a confusión, con su sonido no. */
export const TAMBIEN = ['nido', 'ninja', 'niño', 'niña', 'dulce', 'cebra', 'tigre', 'cine', 'videojuego'];
