export type Categoria = 'mecha' | 'heroina' | 'mega' | 'radiante' | 'magico' | 'titan' | 'caballeros' | 'robots' | 'heroes' | 'kaijus' | 'autos' | 'obras' | 'dinos' | 'naves' | 'fantasia';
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
export interface InfoCategoria { id: Categoria; nombre: string; icono: string; color: string; /** Las piezas se arman sobre un mismo modelo. */ arma?: string; completo?: string; /** Lo que se dice al terminar de armarlo. */ grito?: string; /** Retrato que la representa. */ foto?: string }
/** Primero los que se arman por partes; después las colecciones. */
export const CATEGORIAS: InfoCategoria[] = [
  { id: 'mecha', nombre: 'Mega Robot', icono: 'robot', color: '#4a6fd6', arma: 'robot0', completo: '¡Mega Robot completo! ¡Tócalo para verlo pelear!', grito: '¡Mega Robot, unión total!' },
  { id: 'heroina', nombre: 'Superheroína', icono: 'superheroína', color: '#c93a86', arma: 'heroina', completo: '¡Superheroína completa! ¡Tócala para verla en acción!', grito: '¡Luz, valor y corazón!' },
  { id: 'mega', nombre: 'Mega Excavadora', icono: 'excavadora', color: '#ef8a22', arma: 'mega', completo: '¡Mega Excavadora completa! ¡Tócala para verla trabajar!', grito: '¡Mega Excavadora, a trabajar!' },
  { id: 'radiante', nombre: 'Bailarina Radiante', icono: 'bailarina', color: '#e06ab8', arma: 'radiante', completo: '¡Bailarina completa! ¡Tócala para verla bailar!', grito: '¡Que empiece la función!' },
  { id: 'magico', nombre: 'Unicornio Mágico', icono: 'unicornio', color: '#d85fb4', arma: 'magico', completo: '¡Unicornio completo! ¡Tócalo para verlo volar!', grito: '¡Unicornio, magia arcoíris!' },
  { id: 'titan', nombre: 'Kaiju Supremo', icono: 'volcán', color: '#7a3ac0', arma: 'kaiju16', completo: '¡Kaiju Supremo completo! ¡Tócalo para que ruja!', grito: '¡Ha despertado el Kaiju Supremo!' },
  { id: 'caballeros', nombre: 'Gran Caballero', icono: 'escudo', color: '#c9405a', arma: 'armadura', completo: '¡Caballero completo! ¡Qué valiente!', grito: '¡Por el reino y el honor!' },
  { id: 'robots', nombre: 'Robots', icono: 'robotina', color: '#7a58d6', foto: 'robot2' },
  { id: 'heroes', nombre: 'Superhéroes', icono: 'superhéroe', color: '#2f6fd8', foto: 'condor' },
  { id: 'kaijus', nombre: 'Kaijus', icono: 'dragón', color: '#b8384a', foto: 'kaiju3' },
  { id: 'autos', nombre: 'Autos', icono: 'auto', color: '#e0453a', foto: 'super' },
  { id: 'obras', nombre: 'Construcción', icono: 'grúa', color: '#d98a12', foto: 'cargador' },
  { id: 'dinos', nombre: 'Dinosaurios', icono: 'dinosaurio', color: '#2f9e6b', foto: 'tricera' },
  { id: 'naves', nombre: 'Naves Espaciales', icono: 'cohete', color: '#4a4ad0', foto: 'platillo' },
  { id: 'fantasia', nombre: 'Fantasía', icono: 'castillo', color: '#e0589a', foto: 'castillo' },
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

  p('heroina', 'h-nina', 'Una niña valiente', 1, 'Ayuda a todos sin que se lo pidan.', 'heroina', ['cadera', 'pecho', 'cabeza', 'ojos', 'boca', 'extra_pelo', 'extra_pelo2', ...dos('muslo', 'pierna', 'pie', 'brazo', 'antebrazo', 'mano')]),
  p('heroina', 'h-botas', 'Botas con Alas', 1, '¡Con ellas salta edificios enteros!', 'heroina', dos('bota', 'botin')),
  p('heroina', 'h-traje', 'Traje de Luz', 1, 'Brilla más cuando dice la verdad.', 'heroina', ['traje', 'traje2', ...dos('manga', 'media')]),
  p('heroina', 'h-falda', 'Cinturón del Corazón', 1, 'Guarda curitas, una lupa y dulces.', 'heroina', ['falda']),
  p('heroina', 'h-guantes', 'Guantes de Fuerza', 1, '¡Levantan un camión con una mano!', 'heroina', dos('guante', 'guantin')),
  p('heroina', 'h-emblema', 'Estrella del Valor', 1, 'Se enciende cuando alguien necesita ayuda.', 'heroina', ['collar']),
  p('heroina', 'h-mascara', 'Máscara y Tiara', 1, 'Así nadie sabe quién es. ¡Shhh!', 'heroina', ['mascara', 'tiara']),
  p('heroina', 'h-capa', 'Capa Voladora', 1, '¡Arriba, arriba y más arriba!', 'heroina', ['extra_capa', 'extra_capa2']),
  p('heroina', 'h-rayo', 'Rayo de Cristal', 2, '¡Detiene a los villanos sin lastimarlos!', 'heroina', ['arma']),

  p('mega', 'x-orugas', 'Cuatro Orugas', 1, 'Con cuatro orugas nunca se atasca.', 'mega', ['orugas']),
  p('mega', 'x-torreta', 'Plataforma Giratoria', 1, 'Da vueltas completas para mirar a todos lados.', 'mega', ['torreta']),
  p('mega', 'x-motor', 'Motor Turbo', 1, 'Tiene la fuerza de mil caballos.', 'mega', ['motor']),
  p('mega', 'x-cabina', 'Cabina de Mando', 1, 'Desde aquí se maneja todo con dos palancas.', 'mega', ['cabina']),
  p('mega', 'x-brazo', 'Brazo Gigante', 1, 'Llega tan alto como una casa.', 'mega', ['brazo', 'codo']),
  p('mega', 'x-pala', 'Pala con Dientes', 1, 'En una sola palada cabe un auto.', 'mega', ['pala']),
  p('mega', 'x-rueda', 'Rueda Excavadora', 1, 'Gira y gira hasta hacer un túnel.', 'mega', ['rueda']),
  p('mega', 'x-luces', 'Torre de Luces', 1, 'Para trabajar también de noche.', 'mega', ['luces']),

  p('radiante', 'b-nina', 'Una niña bailarina', 1, 'Practica todos los días y nunca se rinde.', 'radiante', ['cadera', 'pecho', 'cabeza', 'ojos', 'boca', 'extra_pelo', 'extra_pelo2', ...dos('muslo', 'pierna', 'pie', 'brazo', 'antebrazo', 'mano')]),
  p('radiante', 'b-traje', 'Traje de Seda', 1, 'Es suave como una nube.', 'radiante', ['traje', 'traje2']),
  p('radiante', 'b-tutu', 'Tutú de Encaje', 1, 'Tiene cinco capas que flotan al girar.', 'radiante', ['falda']),
  p('radiante', 'b-zapatillas', 'Zapatillas de Listón', 1, 'Sirven para bailar en la punta de los pies.', 'radiante', dos('bota', 'botin')),
  p('radiante', 'b-alas', 'Alas de Mariposa', 1, '¡Con ellas los saltos duran más!', 'radiante', dos('ala')),
  p('radiante', 'b-corona', 'Corona de la Función', 1, 'Tiene un corazón justo en el centro.', 'radiante', ['tiara']),
  p('radiante', 'b-flores', 'Flores y Collar', 1, 'Las flores huelen a primavera.', 'radiante', ['mascara', 'collar', ...dos('guantin')]),
  p('radiante', 'b-liston', 'Listón Mágico', 1, 'Dibuja figuras en el aire.', 'radiante', ['arma']),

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

  p('heroes', 'condor', 'Capitán Cóndor', 1, 'Vuela sobre las montañas y carga autobuses.'),
  p('heroes', 'buho', 'Búho Nocturno', 1, 'Resuelve misterios cuando todos duermen.'),
  p('heroes', 'centella', 'Centella', 1, 'Le da la vuelta al mundo antes del recreo.'),
  p('heroes', 'gecko', 'Gecko Trepador', 1, 'Camina por las paredes y por el techo.'),
  p('heroes', 'cuarzo', 'Coloso Cuarzo', 1, 'Es de cristal, muy fuerte y muy tierno.'),
  p('heroes', 'turbo', 'Comandante Turbo', 1, 'Construyó su armadura en la cochera.'),
  p('heroes', 'jaguar', 'Guerrera Jaguar', 1, 'Su escudo brilla como el sol de la selva.'),
  p('heroes', 'quetzal', 'Quetzal Veloz', 1, 'Sus plumas son verdes, rojas y doradas.'),
  p('heroes', 'marea', 'Reina Marea', 1, 'Los delfines le cuentan sus secretos.'),
  p('heroes', 'ajolote', 'Súper Ajolote', 1, 'Se tropieza mucho, pero siempre llega a ayudar.'),

  p('obras', 'oruga', 'Excavadora de Orugas', 1, 'Sus orugas no se hunden en el lodo.', 'excavadora'),
  p('obras', 'minero', 'Camión Minero Gigante', 1, 'Cada llanta es más alta que tu papá.'),
  p('obras', 'torre', 'Grúa Torre', 1, 'Ayuda a construir edificios altísimos.'),
  p('autos', 'tractocamion', 'Tractocamión', 1, 'Lleva cargas enormes por la carretera.'),
  p('autos', 'super', 'Superdeportivo Italiano', 2, '¡Es bajito para cortar el viento!'),
  p('autos', 'muscle', 'Muscle Car', 1, 'Su motor ruge como un león.'),
  p('autos', 'formula', 'Auto de Fórmula 1', 2, 'Sus alas lo pegan al suelo en las curvas.'),
  p('autos', 'todoterreno', 'Todoterreno 4x4', 1, 'Sube montañas y cruza ríos.'),
  p('autos', 'bolido', 'Bólido de Carreras', 1, 'Es tan veloz que casi vuela.'),
  p('autos', 'redondo', 'Auto Redondito', 1, 'Tiene el motor atrás y la cajuela adelante.'),
  p('autos', 'combi', 'Camioneta Playera', 1, 'Lleva tablas de surf y a todos los amigos.'),
  p('autos', 'gigante', 'Camioneta Monstruo', 2, '¡Aplasta autos viejos con sus llantotas!'),
  p('autos', 'hotrod', 'Clásico de Motor', 1, 'Lleva el motor de fuera para presumirlo.'),
  p('autos', 'convertible', 'Convertible de Aletas', 1, 'No tiene techo. ¡Agárrate el sombrero!'),
  p('autos', 'bomberos', 'Camión de Bomberos', 1, 'Su escalera llega hasta el quinto piso.'),
  p('autos', 'patrulla', 'Patrulla', 1, 'Prende sus luces para que le abran paso.'),
  p('autos', 'helados', 'Camión de Helados', 1, '¿De qué sabor quieres el tuyo?'),

  p('obras', 'aplanadora', 'Aplanadora', 1, 'Deja el camino liso como una mesa.'),
  p('obras', 'bulldozer', 'Bulldozer', 1, 'Empuja montañas de tierra con su hoja.'),
  p('obras', 'revolvedora', 'Revolvedora de Cemento', 1, 'Da vueltas para que el cemento no se seque.'),
  p('obras', 'cargador', 'Cargador Frontal', 1, 'Su cucharón levanta piedras enormes.'),
  p('obras', 'montacargas', 'Montacargas', 1, 'Sube cajas pesadas sin cansarse.'),
  p('obras', 'topo', 'Perforadora Topo', 2, 'Hace túneles debajo de la ciudad.'),

  p('caballeros', 'armadura', 'Armadura de Dragón', 1, 'Hecha con escamas que regaló un dragón amigo.', 'armadura', ['cadera', 'pecho', 'espalda', ...dos('ala', 'muslo', 'pierna', 'pie', 'brazo', 'antebrazo', 'mano')]),
  p('caballeros', 'solar', 'Escudo Solar', 1, 'Brilla tanto como el sol.', 'armadura', ['escudo']),
  p('caballeros', 'relampago', 'Espada Relámpago', 1, '¡Zas! Tiene un rayo guardado adentro.', 'armadura', ['arma']),
  p('caballeros', 'lanza', 'Lanza Estelar', 1, 'Su punta es una estrella fugaz.', 'armadura', ['lanza']),
  p('caballeros', 'yelmo', 'Yelmo Real', 1, 'Solo lo usan los caballeros valientes.', 'armadura', ['cabeza', 'ojos', 'capa']),

  p('dinos', 'estego', 'Estegosaurio', 1, 'Tenía placas en la espalda y picos en la cola.'),
  p('dinos', 'raptor', 'Velociraptor', 1, 'Era del tamaño de un pavo y tenía plumas.'),
  p('dinos', 'rex', 'Tiranosaurio Rex', 2, 'Su mordida era la más fuerte de todas.'),
  p('dinos', 'espino', 'Espinosaurio', 1, 'Le gustaba nadar y comer pescado.'),
  p('dinos', 'tricera', 'Triceratops', 1, 'Tenía tres cuernos y comía plantas.'),
  p('dinos', 'braqui', 'Braquiosaurio', 2, 'Era tan alto como un edificio de cuatro pisos.'),
  p('dinos', 'anquilo', 'Anquilosaurio', 1, 'Tenía armadura y un mazo en la cola.'),
  p('dinos', 'parasauro', 'Parasaurolofo', 1, 'Su cresta sonaba como una trompeta.'),
  p('dinos', 'ptero', 'Pteranodonte', 1, 'Volaba sobre el mar. Era primo de los dinosaurios.'),

  p('naves', 'estacion', 'Estación Espacial', 2, 'Los astronautas viven ahí y flotan todo el día.'),
  p('naves', 'rover', 'Rover Marciano', 1, 'Es un robot que pasea por el planeta Marte.'),
  p('naves', 'cohete', 'Cohete Lunar', 1, 'Despega con un fuego enorme. ¡Tres, dos, uno!'),
  p('naves', 'alien', 'Amigo Marciano', 1, 'Viene en paz y le encantan las galletas.'),
  p('naves', 'transbordador', 'Transbordador', 1, 'Sube como cohete y aterriza como avión.'),
  p('naves', 'platillo', 'Platillo Volador', 1, 'Lo maneja un marciano muy educado.'),
  p('naves', 'alunizador', 'Módulo Lunar', 1, 'Con una nave así llegamos a la Luna.'),
  p('naves', 'caza', 'Nave Relámpago', 1, 'Cruza las estrellas a toda velocidad.'),
  p('naves', 'telescopio', 'Telescopio Espacial', 1, 'Toma fotos de galaxias muy lejanas.'),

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
