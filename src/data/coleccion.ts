export type Categoria = 'mecha' | 'titan' | 'magico' | 'robots' | 'kaijus' | 'vehiculos' | 'caballeros' | 'exploradores' | 'fantasia';
export interface Pieza {
  id: string;
  nombre: string;
  categoria: Categoria;
  costo: number;
  /** Dato corto que lee la voz al tocar la pieza en el Taller. */
  dato: string;
  /** Modelo 3D al que pertenece. */
  modelo: string;
  /** Huesos que aporta cuando es solo una parte del modelo. */
  parte?: string[];
}
export interface InfoCategoria { id: Categoria; nombre: string; icono: string; color: string; /** Las piezas se arman sobre un mismo modelo. */ arma?: string; completo?: string; /** Lo que se dice al terminar de armarlo. */ grito?: string }
/** Primero los cuatro que se arman por partes; después las colecciones. */
export const CATEGORIAS: InfoCategoria[] = [
  { id: 'mecha', nombre: 'Mega Robot', icono: 'robot', color: '#4a6fd6', arma: 'robot0', completo: '¡Mega Robot completo! ¡Tócalo para verlo pelear!', grito: '¡Mega Robot, unión total!' },
  { id: 'magico', nombre: 'Unicornio Mágico', icono: 'unicornio', color: '#d85fb4', arma: 'magico', completo: '¡Unicornio completo! ¡Tócalo para verlo volar!', grito: '¡Unicornio, magia arcoíris!' },
  { id: 'titan', nombre: 'Kaiju Supremo', icono: 'volcán', color: '#7a3ac0', arma: 'kaiju16', completo: '¡Kaiju Supremo completo! ¡Tócalo para que ruja!', grito: '¡Ha despertado el Kaiju Supremo!' },
  { id: 'caballeros', nombre: 'Gran Caballero', icono: 'escudo', color: '#c9405a', arma: 'armadura', completo: '¡Caballero completo! ¡Qué valiente!', grito: '¡Por el reino y el honor!' },
  { id: 'robots', nombre: 'Robots', icono: 'robotina', color: '#7a58d6' },
  { id: 'kaijus', nombre: 'Kaijus', icono: 'dragón', color: '#b8384a' },
  { id: 'vehiculos', nombre: 'Máquinas', icono: 'excavadora', color: '#ef8a22' },
  { id: 'exploradores', nombre: 'Dinos y Naves', icono: 'dinosaurio', color: '#2f9e6b' },
  { id: 'fantasia', nombre: 'Fantasía', icono: 'castillo', color: '#e0589a' },
];
const p = (categoria: Categoria, id: string, nombre: string, costo: number, dato: string, modelo = id, parte?: string[]): Pieza => ({ id, nombre, categoria, costo, dato, modelo, parte });
const dos = (...x: string[]) => x.flatMap((h) => [`${h}_i`, `${h}_d`]);
const robot = (i: number, nombre: string, dato: string) => p('robots', `robot${i}`, nombre, 1, dato);
const kaiju = (i: number, nombre: string, dato: string) => p('kaijus', `kaiju${i}`, nombre, 1, dato);

export const PIEZAS: Pieza[] = [
  p('mecha', 'piernas', 'Piernas Titán', 1, '¡Con estas piernas el robot hace temblar el suelo!', 'robot0', ['cadera', ...dos('muslo', 'pierna', 'pie')]),
  p('mecha', 'torso', 'Torso Reactor', 1, 'El reactor le da energía a todo el robot.', 'robot0', ['pecho', 'espalda']),
  p('mecha', 'brazos', 'Brazos Cañón', 1, 'Lanzan rayos de luz de colores.', 'robot0', dos('brazo', 'antebrazo', 'mano')),
  p('mecha', 'alas', 'Alas Propulsoras', 1, '¡Para volar más alto que las nubes!', 'robot0', dos('ala')),
  p('mecha', 'cabeza', 'Cabeza Visor', 1, 'Con su visor puede ver hasta la Luna.', 'robot0', ['cabeza', 'ojos']),
  p('mecha', 'plasma', 'Espada de Plasma', 2, '¡Una espada hecha de pura luz!', 'robot0', ['arma']),

  p('magico', 'm-cuerpo', 'Cuerpo de Caballito', 1, 'Tiene unas patas fuertes y un corazón muy grande.', 'magico', ['cadera', 'pecho', 'cuello', 'cabeza', 'ojos', ...dos('del', 'del2', 'tra', 'tra2')]),
  p('magico', 'm-crin', 'Crin de Arcoíris', 1, 'Tiene seis colores y huele a fresas.', 'magico', ['extra_crin', 'copete']),
  p('magico', 'm-cola', 'Cola Arcoíris', 1, 'Cuando la mueve, pinta el cielo.', 'magico', ['cola1', 'cola2', 'cola3']),
  p('magico', 'm-cuerno', 'Cuerno Mágico', 1, 'Cumple deseos si le hablas bajito.', 'magico', ['cuerno']),
  p('magico', 'm-alas', 'Alas de Luz', 1, '¡Con ellas llega más arriba que las nubes!', 'magico', dos('ala')),
  p('magico', 'm-cascos', 'Cascos de Cristal', 1, 'Suenan como campanitas al galopar.', 'magico', dos('del3', 'tra3')),
  p('magico', 'm-sellos', 'Sellos de Estrellas', 1, 'Cada sello guarda un recuerdo feliz.', 'magico', ['sello']),
  p('magico', 'm-pelaje', 'Pelaje de Colores', 1, '¡Cambia de color! Toca la brocha para pintarlo.', 'magico', ['pelaje']),
  p('magico', 'm-montura', 'Montura Real', 1, 'Tiene una silla suave y una tiara de oro.', 'magico', ['silla', 'tiara']),

  p('titan', 't-patas', 'Patas de Terremoto', 1, '¡Cada paso hace temblar las montañas!', 'kaiju16', ['cadera', ...dos('muslo', 'pierna', 'pie')]),
  p('titan', 't-coraza', 'Coraza de Volcán', 1, 'Tiene dos volcanes en los hombros.', 'kaiju16', ['lomo', 'pecho']),
  p('titan', 't-garras', 'Garras de Meteoro', 1, 'Son tan duras que rompen meteoritos.', 'kaiju16', dos('brazo', 'antebrazo', 'mano')),
  p('titan', 't-cola', 'Cola de Martillo', 1, '¡Pum! De un coletazo hace un lago nuevo.', 'kaiju16', ['cola1', 'cola2', 'cola3', 'cola4']),
  p('titan', 't-alas', 'Alas de Tormenta', 1, 'Cuando las abre, empieza a tronar.', 'kaiju16', dos('ala')),
  p('titan', 't-cabeza', 'Cabeza de Colmillos', 1, 'Se lava los dientes con una palmera.', 'kaiju16', ['cabeza', 'ojos', 'mandibula']),
  p('titan', 't-corona', 'Corona de Fuego', 2, 'Solo la usa el rey de todos los kaijus.', 'kaiju16', ['corona']),

  robot(1, 'Shogun Carmesí', 'Es el más elegante. Saluda antes de cada batalla.'),
  robot(2, 'León Solar', 'Su melena guarda la luz del sol.'),
  robot(3, 'Roca Verde', 'Camina sobre orugas y nunca se cansa.'),
  robot(4, 'Coneja Lunar', 'Salta tan alto que un día llegó a la Luna.'),
  robot(5, 'Tiburón Alfa', 'Nada debajo del mar sin mojarse por dentro.'),
  robot(6, 'Rey Violeta', 'Su corona es una antena para hablar con sus amigos.'),
  robot(7, 'Dragón de Jade', 'Sus alas verdes brillan en la oscuridad.'),
  robot(8, 'Trueno Amarillo', 'Es más rápido que un rayo.'),
  robot(9, 'Guardia Ártico', 'Le encanta el frío y hace nieve cuando estornuda.'),
  robot(10, 'Fénix Escarlata', 'Cuando se apaga, vuelve a encenderse más fuerte.'),
  robot(11, 'Sombra Ninja', 'Camina sin hacer nada de ruido. Shhh.'),
  robot(12, 'Capitán Coral', 'Cuida los arrecifes y a todos sus peces.'),
  robot(13, 'Oso Constructor', 'Arregla los edificios después de cada batalla.'),
  robot(14, 'Princesa de Acero', 'Es valiente, lista y muy buena estratega.'),
  robot(15, 'Martillo Galáctico', 'Su martillo suena hasta en otras galaxias.'),

  kaiju(0, 'Obsidrón', 'Está hecho de vidrio de volcán.'),
  kaiju(1, 'Basaltepec', 'Dormía debajo de una pirámide.'),
  kaiju(2, 'Raízor', 'Sus raíces toman agua de los ríos.'),
  kaiju(3, 'Mareón', 'Cuando se enoja, el mar hace olas gigantes.'),
  kaiju(4, 'Tormentor', 'Guarda una tormenta adentro de su panza.'),
  kaiju(5, 'Chatarrax', 'Nació en un montón de fierros viejos.'),
  kaiju(6, 'Cristalux', 'Sus cristales cambian de color con la luz.'),
  kaiju(7, 'Eclipsor', 'Solo sale cuando la Luna tapa al Sol.'),
  kaiju(8, 'Corallion', 'Vive en el fondo del mar, entre corales.'),
  kaiju(9, 'Magnetor', 'Atrae cucharas, llaves y tornillos.'),
  kaiju(10, 'Hongorok', 'Su sombrero es un hongo enorme.'),
  kaiju(11, 'Glaciarok', 'Es de hielo y le da miedo la sopa caliente.'),
  kaiju(12, 'Tentakor', 'Nadie ha podido contar todos sus tentáculos.'),
  kaiju(13, 'Dunastor', 'Nada por la arena como si fuera agua.'),
  kaiju(14, 'Nebulón', 'Viene de una nube de estrellas muy lejana.'),
  kaiju(15, 'Trimascar', 'Tiene tres máscaras: feliz, enojada y triste.'),

  p('vehiculos', 'oruga', 'Excavadora de Orugas', 1, 'Sus orugas no se hunden en el lodo.', 'excavadora'),
  p('vehiculos', 'minero', 'Camión Minero Gigante', 1, 'Cada llanta es más alta que tu papá.'),
  p('vehiculos', 'torre', 'Grúa Torre', 1, 'Ayuda a construir edificios altísimos.'),
  p('vehiculos', 'tractocamion', 'Tractocamión', 1, 'Lleva cargas enormes por la carretera.'),
  p('vehiculos', 'super', 'Superdeportivo Italiano', 2, '¡Es bajito para cortar el viento!'),
  p('vehiculos', 'muscle', 'Muscle Car', 1, 'Su motor ruge como un león.'),
  p('vehiculos', 'formula', 'Auto de Fórmula 1', 2, 'Sus alas lo pegan al suelo en las curvas.'),
  p('vehiculos', 'todoterreno', 'Todoterreno 4x4', 1, 'Sube montañas y cruza ríos.'),
  p('vehiculos', 'bolido', 'Bólido de Carreras', 1, 'Es tan veloz que casi vuela.'),

  p('caballeros', 'armadura', 'Armadura de Dragón', 1, 'Hecha con escamas que regaló un dragón amigo.', 'armadura', ['cadera', 'pecho', 'espalda', ...dos('ala', 'muslo', 'pierna', 'pie', 'brazo', 'antebrazo', 'mano')]),
  p('caballeros', 'solar', 'Escudo Solar', 1, 'Brilla tanto como el sol.', 'armadura', ['escudo']),
  p('caballeros', 'relampago', 'Espada Relámpago', 1, '¡Zas! Tiene un rayo guardado adentro.', 'armadura', ['arma']),
  p('caballeros', 'lanza', 'Lanza Estelar', 1, 'Su punta es una estrella fugaz.', 'armadura', ['lanza']),
  p('caballeros', 'yelmo', 'Yelmo Real', 1, 'Solo lo usan los caballeros valientes.', 'armadura', ['cabeza', 'ojos', 'capa']),

  p('exploradores', 'estego', 'Estegosaurio', 1, 'Tenía placas en la espalda y picos en la cola.'),
  p('exploradores', 'raptor', 'Velociraptor', 1, 'Era del tamaño de un pavo y tenía plumas.'),
  p('exploradores', 'rex', 'Tiranosaurio Rex', 2, 'Su mordida era la más fuerte de todas.'),
  p('exploradores', 'espino', 'Espinosaurio', 1, 'Le gustaba nadar y comer pescado.'),
  p('exploradores', 'estacion', 'Estación Espacial', 2, 'Los astronautas viven ahí y flotan todo el día.'),
  p('exploradores', 'rover', 'Rover Marciano', 1, 'Es un robot que pasea por el planeta Marte.'),
  p('exploradores', 'cohete', 'Cohete Lunar', 1, 'Despega con un fuego enorme. ¡Tres, dos, uno!'),
  p('exploradores', 'alien', 'Amigo Marciano', 1, 'Viene en paz y le encantan las galletas.'),

  p('fantasia', 'corcel', 'Unicornio de Cristal', 1, 'Su cuerno deja un camino de estrellas.'),
  p('fantasia', 'dragonazo', 'Dragón Gigante', 2, 'Echa fuego, pero solo para calentar chocolate.'),
  p('fantasia', 'castillo', 'Castillo de las Nubes', 2, 'Tiene cien cuartos y una cocina llena de pasteles.'),
  p('fantasia', 'carroza', 'Carroza Encantada', 1, 'A la medianoche se convierte en calabaza.'),
  p('fantasia', 'ballena', 'Ballena Cantora', 1, 'Su canto se oye de un lado al otro del mar.'),
  p('fantasia', 'coral', 'Palacio de Coral', 1, 'La perla del centro cumple un deseo.'),
  p('fantasia', 'pastel', 'Pastel de Cumpleaños', 1, '¡Pide un deseo y sopla las velas!'),
  p('fantasia', 'arcoiris', 'Arcoíris de Bolsillo', 1, 'Tiene siete colores. ¿Los puedes contar?'),
  p('fantasia', 'caldero', 'Caldero Mágico', 1, 'Aquí nacen las mejores pociones.'),
  p('fantasia', 'escoba', 'Escoba Voladora', 1, 'Vuela sola, pero hay que decirle por favor.'),
];
/** Colores del pelaje del unicornio; el último es arcoíris. */
export const PELAJES = ['#ffffff', '#ffb8d8', '#c9b0ff', '#a8e0ff', '#a8f0cc', '#ffe08a', '#ffb890', 'arcoiris'];
export const piezaPorId = (id: string) => PIEZAS.find((x) => x.id === id);

export const costoDe = (n: number) => (n === 1 ? 'Cuesta una moneda de plata' : `Cuesta ${n} monedas de plata`);
