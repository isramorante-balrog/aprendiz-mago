import type { Cuento } from './tipos';

/**
 * Un cuento por unidad. Cada texto usa solo lo aprendido hasta el final de su
 * unidad; `tests/curriculo.test.ts` lo comprueba palabra por palabra.
 */
export const CUENTOS: Cuento[] = [
  {
    unidad: 1, titulo: 'El eco del bosque', portada: 'búho',
    paginas: [
      { texto: '¡A, a, a!', narra: 'El dragón abre muy grande la boca.', escena: { fondo: 'bosque', actores: [{ arte: 'dragón', x: 50, accion: 'ruge' }] } },
      { texto: '¡I, i, i!', narra: 'El ratón se ríe quedito.', escena: { fondo: 'bosque', actores: [{ arte: 'ratón', x: 35, t: 0.7, accion: 'salta' }, { arte: 'dragón', x: 70, t: 0.8, accion: 'saluda' }] } },
      { texto: '¡U, u, u!', narra: 'El búho canta en la noche.', escena: { fondo: 'noche', actores: [{ arte: 'árbol', x: 68, t: 1.5 }, { arte: 'búho', x: 34, y: 24, accion: 'canta' }] } },
      { texto: '¡A, e, i, o, u!', narra: '¡Y todos cantan juntos!', escena: { fondo: 'noche', actores: [{ arte: 'dragón', x: 22, t: 0.85, accion: 'baila' }, { arte: 'búho', x: 50, y: 20, t: 0.8, accion: 'canta' }, { arte: 'ratón', x: 78, t: 0.7, accion: 'baila' }] } },
    ],
  },
  {
    unidad: 2, titulo: 'La sopa voladora', portada: 'sopa',
    paginas: [
      { texto: 'Mamá puma pone la mesa.', escena: { fondo: 'casa', actores: [{ arte: 'mesa', x: 64, t: 1.1 }, { arte: 'puma', x: 30, accion: 'saluda' }] } },
      { texto: 'Papá sapo da la sopa.', escena: { fondo: 'casa', actores: [{ arte: 'sapo', x: 32, accion: 'salta' }, { arte: 'sopa', x: 68, t: 0.9, accion: 'come' }] } },
      { texto: '¡Nada, pato, nada! ¡La sopa no!', escena: { fondo: 'casa', actores: [{ arte: 'pato', x: 50, y: 60, t: 0.7, accion: 'nada' }, { arte: 'sopa', x: 50, t: 1.4 }] } },
      { texto: '¡Puma, sapo, pato: a la tina!', escena: { fondo: 'casa', actores: [{ arte: 'puma', x: 30, y: 58, t: 0.75, accion: 'baila' }, { arte: 'sapo', x: 50, y: 58, t: 0.7, accion: 'baila' }, { arte: 'pato', x: 70, y: 58, t: 0.7, accion: 'baila' }, { arte: 'tina', x: 50, t: 1.7 }] } },
    ],
  },
  {
    unidad: 3, titulo: 'Kiko y la nave', portada: 'nave',
    paginas: [
      { texto: 'Kiko, mago chico, se sube a su nave.', escena: { fondo: 'castillo', actores: [{ arte: 'mago', x: 30, t: 0.8, accion: 'saluda' }, { arte: 'nave', x: 68, t: 1.1 }] } },
      { texto: 'La nave gira, gira... ¡y se cae!', escena: { fondo: 'espacio', actores: [{ arte: 'nave', x: 50, y: 28, t: 1.1, accion: 'gira' }] } },
      { texto: '¡Ayuda! La jirafa jala la nave.', escena: { fondo: 'bosque', actores: [{ arte: 'jirafa', x: 30, t: 1.2, accion: 'corre' }, { arte: 'nave', x: 72, accion: 'corre' }] } },
      { texto: 'Kiko le da queso, piña y jugo. ¡Qué rico!', escena: { fondo: 'bosque', actores: [{ arte: 'jirafa', x: 22, t: 1.2, accion: 'baila' }, { arte: 'queso', x: 46, t: 0.5, accion: 'come' }, { arte: 'piña', x: 60, t: 0.55, accion: 'come' }, { arte: 'mago', x: 82, t: 0.8, accion: 'saluda' }] } },
    ],
  },
  {
    unidad: 4, titulo: 'El caballero y la cola amarilla', portada: 'caballero',
    paginas: [
      { texto: 'Camilo, caballero famoso, sale a caballo.', escena: { fondo: 'castillo', actores: [{ arte: 'caballero', x: 34, accion: 'saluda' }, { arte: 'caballo', x: 68, accion: 'corre' }] } },
      { texto: '¡Mira! ¡Una cola amarilla y pesada!', escena: { fondo: 'volcan', actores: [{ arte: 'caballero', x: 28, t: 0.8, accion: 'salta' }, { arte: 'dinosaurio', x: 84, t: 1.4, color: 'amarillo' }] } },
      { texto: 'Dinosaurio no ataca. ¡Dinosaurio saluda!', escena: { fondo: 'volcan', actores: [{ arte: 'dinosaurio', x: 50, t: 1.3, color: 'amarillo', accion: 'saluda' }] } },
      { texto: 'Camilo le tira la pelota. ¡Dinosaurio la patea!', escena: { fondo: 'volcan', actores: [{ arte: 'caballero', x: 22, t: 0.8, accion: 'salta' }, { arte: 'pelota', x: 48, y: 20, t: 0.45, accion: 'gira' }, { arte: 'dinosaurio', x: 76, t: 1.2, color: 'amarillo', accion: 'baila' }] } },
    ],
  },
  {
    unidad: 5, titulo: 'El robot y el volcán', portada: 'robot',
    paginas: [
      { texto: 'El robot Tin vive en el bosque con un ratón.', escena: { fondo: 'bosque', actores: [{ arte: 'robot', x: 38, accion: 'saluda' }, { arte: 'ratón', x: 70, t: 0.6, accion: 'salta' }] } },
      { texto: '¡Pum! El volcán lanza humo y lodo.', escena: { fondo: 'volcan', actores: [{ arte: 'volcán', x: 50, t: 1.5, accion: 'ruge' }] } },
      { texto: 'El dragón les da un casco y un escudo.', escena: { fondo: 'volcan', actores: [{ arte: 'dragón', x: 26, accion: 'vuela', y: 12 }, { arte: 'casco', x: 54, t: 0.5, accion: 'salta' }, { arte: 'escudo', x: 66, t: 0.5, accion: 'salta' }, { arte: 'robot', x: 84, t: 0.8 }] } },
      { texto: 'Juntos cantan en el jardín al caer el sol.', escena: { fondo: 'bosque', actores: [{ arte: 'sol', x: 50, y: 50, t: 0.7, accion: 'gira' }, { arte: 'dragón', x: 22, accion: 'canta' }, { arte: 'robot', x: 54, t: 0.85, accion: 'baila' }, { arte: 'ratón', x: 80, t: 0.6, accion: 'canta' }] } },
    ],
  },
  {
    unidad: 6, titulo: 'La cabra atrapada', portada: 'cabra',
    paginas: [
      { texto: 'Pedro maneja una grúa grande.', escena: { fondo: 'ciudad', actores: [{ arte: 'grúa', x: 58, t: 1.4, accion: 'maneja' }, { arte: 'niño', x: 22, t: 0.7, accion: 'saluda' }] } },
      { texto: 'Una cabra grita en lo alto de un árbol.', escena: { fondo: 'bosque', actores: [{ arte: 'árbol', x: 50, t: 1.5 }, { arte: 'cabra', x: 50, y: 52, t: 0.6, accion: 'salta' }] } },
      { texto: 'Pedro sube. ¡La cabra le come el sombrero!', escena: { fondo: 'bosque', actores: [{ arte: 'niño', x: 30, accion: 'salta' }, { arte: 'sombrero', x: 52, y: 26, t: 0.5, accion: 'come' }, { arte: 'cabra', x: 74, accion: 'come' }] } },
      { texto: 'La cabra brinca a sus brazos. ¡Gran rescate!', escena: { fondo: 'ciudad', actores: [{ arte: 'niño', x: 38, accion: 'baila' }, { arte: 'cabra', x: 64, t: 0.8, accion: 'salta' }, { arte: 'estrella', x: 84, y: 45, t: 0.4, accion: 'gira' }] } },
    ],
  },
  {
    unidad: 7, titulo: 'El estornudo del monstruo', portada: 'monstruo',
    paginas: [
      { texto: 'El astronauta aterriza en un planeta de hielo.', escena: { fondo: 'nieve', actores: [{ arte: 'cohete', x: 68, y: 8, accion: 'vuela' }, { arte: 'astronauta', x: 32, accion: 'saluda' }] } },
      { texto: 'Un monstruo peludo duerme sobre una piedra.', escena: { fondo: 'nieve', actores: [{ arte: 'piedra', x: 50, t: 1.4 }, { arte: 'monstruo', x: 50, y: 20, accion: 'duerme' }] } },
      { texto: '¡Achú! La nieve vuela como un relámpago.', escena: { fondo: 'nieve', actores: [{ arte: 'monstruo', x: 32, accion: 'ruge' }, { arte: 'nieve', x: 62, y: 30, t: 0.6, accion: 'vuela' }, { arte: 'relámpago', x: 82, y: 30, t: 0.7, accion: 'vuela' }] } },
      { texto: 'El astronauta le presta su abrigo. ¡Ahora viajan juntos!', escena: { fondo: 'espacio', actores: [{ arte: 'cohete', x: 50, y: 25, t: 1.2, accion: 'vuela' }, { arte: 'astronauta', x: 20, y: 18, t: 0.7, accion: 'saluda' }, { arte: 'monstruo', x: 80, y: 14, t: 0.8, accion: 'baila' }] } },
    ],
  },
  {
    unidad: 8, titulo: 'El aprendiz de mago', portada: 'libro',
    paginas: [
      { texto: 'El aprendiz encuentra un libro viejo en la torre.', escena: { fondo: 'torre', actores: [{ arte: 'mago', x: 36, accion: 'saluda' }, { arte: 'libro', x: 68, t: 0.8, accion: 'salta' }] } },
      { texto: 'Lee una palabra y un dragón rojo sale del libro.', escena: { fondo: 'torre', actores: [{ arte: 'libro', x: 32, t: 0.8 }, { arte: 'dragón', x: 62, y: 18, color: 'rojo', accion: 'vuela' }] } },
      { texto: 'El dragón no da miedo: solo quiere escuchar un cuento.', escena: { fondo: 'noche', actores: [{ arte: 'dragón', x: 34, color: 'rojo', accion: 'saluda' }, { arte: 'mago', x: 72, t: 0.9 }] } },
      { texto: 'El aprendiz lee toda la noche. ¡Ahora tú también sabes leer!', escena: { fondo: 'noche', actores: [{ arte: 'dragón', x: 24, color: 'rojo', accion: 'baila' }, { arte: 'mago', x: 52, accion: 'baila' }, { arte: 'libro', x: 78, y: 22, t: 0.6, accion: 'vuela' }] } },
    ],
  },
];
export const cuentoDeUnidad = (n: number) => CUENTOS.find((c) => c.unidad === n)!;
