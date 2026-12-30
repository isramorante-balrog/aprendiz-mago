export type Categoria = 'mecha' | 'vehiculos' | 'caballeros' | 'exploradores';
export interface Pieza {
  id: string;
  nombre: string;
  categoria: Categoria;
  costo: number;
  /** Dato corto que lee la voz al tocar la pieza en el Museo. */
  dato: string;
}
export const CATEGORIAS: { id: Categoria; nombre: string; icono: string; color: string }[] = [
  { id: 'mecha', nombre: 'Mega Robot', icono: 'robot', color: '#4a6fd6' },
  { id: 'vehiculos', nombre: 'Máquinas', icono: 'excavadora', color: '#ef8a22' },
  { id: 'caballeros', nombre: 'Caballeros', icono: 'escudo', color: '#c9405a' },
  { id: 'exploradores', nombre: 'Dinos y Naves', icono: 'dinosaurio', color: '#2f9e6b' },
];
const p = (categoria: Categoria, id: string, nombre: string, costo: number, dato: string): Pieza => ({ id, nombre, categoria, costo, dato });

export const PIEZAS: Pieza[] = [
  p('mecha', 'piernas', 'Piernas Titán', 2, '¡Con estas piernas el robot hace temblar el suelo!'),
  p('mecha', 'torso', 'Torso Reactor', 3, 'El reactor le da energía a todo el robot.'),
  p('mecha', 'brazos', 'Brazos Cañón', 3, 'Lanzan rayos de luz de colores.'),
  p('mecha', 'alas', 'Alas Propulsoras', 3, '¡Para volar más alto que las nubes!'),
  p('mecha', 'cabeza', 'Cabeza Visor', 3, 'Con su visor puede ver hasta la Luna.'),
  p('mecha', 'plasma', 'Espada de Plasma', 4, '¡Una espada hecha de pura luz!'),
  p('vehiculos', 'oruga', 'Excavadora de Orugas', 2, 'Sus orugas no se hunden en el lodo.'),
  p('vehiculos', 'minero', 'Camión Minero Gigante', 3, 'Cada llanta es más alta que tu papá.'),
  p('vehiculos', 'torre', 'Grúa Torre', 3, 'Ayuda a construir edificios altísimos.'),
  p('vehiculos', 'tractocamion', 'Tractocamión', 3, 'Lleva cargas enormes por la carretera.'),
  p('vehiculos', 'super', 'Superdeportivo Italiano', 4, '¡Es bajito para cortar el viento!'),
  p('vehiculos', 'muscle', 'Muscle Car', 3, 'Su motor ruge como un león.'),
  p('vehiculos', 'formula', 'Auto de Fórmula 1', 4, 'Sus alas lo pegan al suelo en las curvas.'),
  p('vehiculos', 'todoterreno', 'Todoterreno 4x4', 2, 'Sube montañas y cruza ríos.'),
  p('caballeros', 'armadura', 'Armadura de Dragón', 3, 'Hecha con escamas que regaló un dragón amigo.'),
  p('caballeros', 'solar', 'Escudo Solar', 2, 'Brilla tanto como el sol.'),
  p('caballeros', 'relampago', 'Espada Relámpago', 3, '¡Zas! Tiene un rayo guardado adentro.'),
  p('caballeros', 'lanza', 'Lanza Estelar', 2, 'Su punta es una estrella fugaz.'),
  p('caballeros', 'yelmo', 'Yelmo Real', 3, 'Solo lo usan los caballeros valientes.'),
  p('exploradores', 'estego', 'Estegosaurio', 3, 'Tenía placas en la espalda y picos en la cola.'),
  p('exploradores', 'raptor', 'Velociraptor', 3, 'Era del tamaño de un pavo y tenía plumas.'),
  p('exploradores', 'estacion', 'Estación Espacial', 4, 'Los astronautas viven ahí y flotan todo el día.'),
  p('exploradores', 'rover', 'Rover Marciano', 3, 'Es un robot que pasea por el planeta Marte.'),
];
export const piezaPorId = (id: string) => PIEZAS.find((x) => x.id === id);
