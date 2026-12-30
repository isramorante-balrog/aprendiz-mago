import type { TemaId } from '../core/tipos-estado';

/** Una pieza que se gana al resolver un reto: cómo se dice y qué huesos del modelo trae. */
export interface Parte { t: string; h: string[] }
const lados = (s: string, ...x: string[]) => x.map((h) => h + s);
const ROBOT: Parte[] = [
  { t: 'la cintura', h: ['cadera'] },
  { t: 'la pierna derecha', h: lados('_d', 'muslo', 'pierna', 'pie') },
  { t: 'la pierna izquierda', h: lados('_i', 'muslo', 'pierna', 'pie') },
  { t: 'el pecho', h: ['pecho', 'espalda', 'ala_i', 'ala_d'] },
  { t: 'el brazo derecho', h: [...lados('_d', 'brazo', 'antebrazo', 'mano'), 'arma'] },
  { t: 'el brazo izquierdo', h: lados('_i', 'brazo', 'antebrazo', 'mano') },
  { t: 'el casco', h: ['cabeza', 'ojos'] },
];
/** Siete piezas por aventura. Los nombres se graban en voz: cambiar uno obliga a grabarlo. */
export const PARTES: Record<string, Parte[]> = {
  robot: ROBOT,
  excavadora: [{ t: 'las orugas', h: ['orugas'] }, { t: 'el motor', h: ['torreta', 'motor'] }, { t: 'la cabina', h: ['cabina'] }, { t: 'las luces', h: ['luces'] }, { t: 'el brazo', h: ['brazo'] }, { t: 'el codo', h: ['codo'] }, { t: 'la pala', h: ['pala'] }],
  heroe: [{ t: 'las botas', h: ['cadera', ...lados('_i', 'muslo', 'pierna', 'pie'), ...lados('_d', 'muslo', 'pierna', 'pie')] }, { t: 'el traje', h: ['pecho'] }, { t: 'los guantes', h: [...lados('_i', 'brazo', 'antebrazo', 'mano'), ...lados('_d', 'brazo', 'antebrazo', 'mano'), 'arma', 'escudo'] }, { t: 'la máscara', h: ['cabeza', 'ojos', 'boca', 'extra_pelo', 'extra_col'] }, { t: 'la capa', h: ['extra_capa', 'extra_capa2', 'ala_i', 'ala_d', 'cola1', 'cola2', 'cola3'] }, { t: 'el cinturón', h: ['cinto'] }, { t: 'el emblema', h: ['emblema'] }],
  bolido: [{ t: 'el chasis', h: ['chasis'] }, { t: 'las llantas grandes', h: ['ruedas_t'] }, { t: 'las llantas de adelante', h: ['ruedas_d'] }, { t: 'el motor', h: ['motor'] }, { t: 'el alerón', h: ['aleron'] }, { t: 'la cabina', h: ['cabina', 'asiento'] }, { t: 'los faros', h: ['faros'] }],
  fosil: [{ t: 'las patas', h: ['cadera', ...lados('_i', 'muslo', 'pierna', 'pie'), ...lados('_d', 'muslo', 'pierna', 'pie')] }, { t: 'la cola', h: ['cola1', 'cola2', 'cola3', 'cola4'] }, { t: 'las costillas', h: ['lomo'] }, { t: 'el pecho', h: ['pecho'] }, { t: 'los brazos', h: [...lados('_i', 'brazo', 'antebrazo', 'mano'), ...lados('_d', 'brazo', 'antebrazo', 'mano')] }, { t: 'el cráneo', h: ['cabeza', 'ojos'] }, { t: 'la mandíbula', h: ['mandibula'] }],
  armadura: [{ t: 'las botas', h: [...lados('_i', 'muslo', 'pierna', 'pie'), ...lados('_d', 'muslo', 'pierna', 'pie')] }, { t: 'la pechera', h: ['cadera', 'pecho', 'espalda', 'ala_i', 'ala_d'] }, { t: 'los guantes', h: [...lados('_i', 'brazo', 'antebrazo', 'mano'), ...lados('_d', 'brazo', 'antebrazo', 'mano')] }, { t: 'el yelmo', h: ['cabeza', 'ojos'] }, { t: 'la capa', h: ['capa'] }, { t: 'el escudo', h: ['escudo'] }, { t: 'la espada', h: ['arma'] }],
  cohete: [{ t: 'el tanque', h: ['tanque'] }, { t: 'los propulsores', h: ['propulsores'] }, { t: 'las aletas', h: ['aletas'] }, { t: 'la cabina', h: ['cabina'] }, { t: 'la ventana', h: ['ventana'] }, { t: 'la punta', h: ['punta'] }, { t: 'la antena', h: ['antena'] }],
  caldero: [{ t: 'el sello mágico', h: ['sello'] }, { t: 'la leña', h: ['lena'] }, { t: 'el caldero', h: ['caldero'] }, { t: 'el libro de hechizos', h: ['libro'] }, { t: 'la poción', h: ['pocion'] }, { t: 'el cristal', h: ['cristal'] }, { t: 'el polvo de estrellas', h: ['polvo'] }],
  castillo: [{ t: 'la muralla', h: ['muralla'] }, { t: 'la puerta', h: ['puerta', 'puente'] }, { t: 'el torreón', h: ['torreon'] }, { t: 'la torre azul', h: ['torre_a'] }, { t: 'la torre rosa', h: ['torre_r'] }, { t: 'el jardín', h: ['jardin'] }, { t: 'las banderas', h: ['banderas'] }],
  pastel: [{ t: 'la primera capa', h: ['base', 'capa1'] }, { t: 'la segunda capa', h: ['capa2'] }, { t: 'la tercera capa', h: ['capa3'] }, { t: 'el betún', h: ['betun'] }, { t: 'las galletas', h: ['galletas'] }, { t: 'las cerezas', h: ['cerezas'] }, { t: 'las velas', h: ['velas', 'flamas'] }],
  coral: [{ t: 'la concha gigante', h: ['concha'] }, { t: 'las columnas', h: ['columnas'] }, { t: 'el arco', h: ['arco'] }, { t: 'las algas', h: ['algas'] }, { t: 'las estrellas de mar', h: ['estrellas'] }, { t: 'las medusas', h: ['medusas'] }, { t: 'la perla', h: ['perla'] }],
  arcoiris: ['rojo', 'anaranjado', 'amarillo', 'verde', 'azul', 'añil', 'violeta'].map((c, i) => ({ t: `el color ${c}`, h: [`c${i + 1}`] })),
};
/** Qué se construye en cada vuelta del tema. */
export const OBRAS: Record<TemaId, string[]> = {
  mecha: ['robot'], carros: ['excavadora', 'bolido'], dinos: ['fosil'], dragones: ['armadura'], espacio: ['cohete'], deportes: ['robot'],
  magia: ['caldero'], princesas: ['castillo'], pasteles: ['pastel'], sirenas: ['coral'], unicornios: ['arcoiris'], heroes: ['heroe'],
};
export const ganaste = (t: string) => `¡Ganaste ${t}!`;
export const tambien = (t: string) => `¡Y también ${t}!`;
