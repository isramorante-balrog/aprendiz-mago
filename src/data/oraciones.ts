import type { Accion, Actor, Color, Fondo, Oracion } from './tipos';

type Fila = [texto: string, fondo: Fondo, actores: Actor[], pregunta: string, respuesta: string, otra1: string, otra2: string];
const a = (arte: string, x: number, accion?: Accion, extra: Partial<Actor> = {}): Actor => ({ arte, x, accion, ...extra });
const c = (arte: string, x: number, accion: Accion, color: Color): Actor => ({ arte, x, accion, color });
const alto = (y: number, t = 1): Partial<Actor> => ({ y, t });

/** Oraciones por lección. La escena representa exactamente lo que dice el texto. */
const FILAS: Record<string, Fila[]> = {
  '8-1': [
    ['El robot salta', 'ciudad', [a('robot', 50, 'salta')], '¿Quién salta?', 'robot', 'oso', 'pez'],
    ['La rana salta', 'bosque', [a('rana', 50, 'salta')], '¿Quién salta?', 'rana', 'gato', 'loro'],
    ['El dragón vuela', 'castillo', [a('dragón', 50, 'vuela', alto(22))], '¿Quién vuela?', 'dragón', 'tortuga', 'foca'],
    ['La nave gira', 'espacio', [a('nave', 50, 'gira', alto(30))], '¿Qué gira?', 'nave', 'silla', 'mesa'],
  ],
  '8-2': [
    ['Los pollos corren', 'bosque', [a('pollo', 25, 'corre', { t: 0.7 }), a('pollo', 50, 'corre', { t: 0.75 }), a('pollo', 75, 'corre', { t: 0.7 })], '¿Quiénes corren?', 'pollo', 'vaca', 'pez'],
    ['Las abejas vuelan', 'bosque', [a('abeja', 25, 'vuela', alto(30, 0.65)), a('abeja', 52, 'vuela', alto(45, 0.65)), a('abeja', 78, 'vuela', alto(28, 0.65))], '¿Quiénes vuelan?', 'abeja', 'cerdo', 'gusano'],
    ['Los caballos corren', 'castillo', [a('caballo', 30, 'corre', { t: 0.9 }), a('caballo', 70, 'corre', { t: 0.9 })], '¿Quiénes corren?', 'caballo', 'caracol', 'pulpo'],
    ['Las mariposas bailan', 'bosque', [a('mariposa', 28, 'baila', alto(25, 0.7)), a('mariposa', 72, 'baila', alto(32, 0.7))], '¿Quiénes bailan?', 'mariposa', 'tractor', 'cebolla'],
  ],
  '8-3': [
    ['Un dragón ruge', 'volcan', [a('dragón', 50, 'ruge')], '¿Quién ruge?', 'dragón', 'conejo', 'pato'],
    ['Una ballena canta', 'mar', [a('ballena', 50, 'canta')], '¿Quién canta?', 'ballena', 'burro', 'ratón'],
    ['Un tigre duerme', 'bosque', [a('tigre', 50, 'duerme')], '¿Quién duerme?', 'tigre', 'gallo', 'mono'],
    ['Una princesa baila', 'castillo', [a('princesa', 50, 'baila')], '¿Quién baila?', 'princesa', 'ogro', 'pirata'],
  ],
  '8-4': [
    ['El robot rojo salta', 'ciudad', [c('robot', 50, 'salta', 'rojo')], '¿Quién salta?', 'robot', 'carro', 'globo'],
    ['El carro azul corre', 'ciudad', [c('carro', 50, 'corre', 'azul')], '¿Qué es azul?', 'carro', 'tren', 'barco'],
    ['El cohete verde vuela', 'espacio', [{ ...c('cohete', 50, 'vuela', 'verde'), y: 20 }], '¿Qué vuela?', 'cohete', 'zapato', 'tambor'],
    ['El globo morado sube', 'nieve', [{ ...c('globo', 50, 'vuela', 'morado'), y: 28 }], '¿Qué sube?', 'globo', 'ancla', 'piedra'],
  ],
  '8-5': [
    ['El oso y la rana bailan', 'bosque', [a('oso', 32, 'baila'), a('rana', 68, 'baila', { t: 0.8 })], '¿Quién baila con el oso?', 'rana', 'vaca', 'pez'],
    ['El niño y la niña saltan', 'casa', [a('niño', 33, 'salta'), a('niña', 67, 'salta')], '¿Quiénes saltan?', 'niño', 'perro', 'caballo'],
    ['El león y el ratón corren', 'bosque', [a('ratón', 28, 'corre', { t: 0.6 }), a('león', 66, 'corre')], '¿Quién corre con el león?', 'ratón', 'pulpo', 'búho'],
    ['El sol y la luna giran', 'espacio', [a('sol', 30, 'gira', alto(28)), a('luna', 70, 'gira', alto(28))], '¿Quién gira con el sol?', 'luna', 'casa', 'árbol'],
  ],
  '8-6': [
    ['El pez nada en el mar', 'mar', [a('pez', 50, 'nada')], '¿Dónde nada el pez?', 'ola', 'castillo', 'taza'],
    ['El gato duerme en la cama', 'casa', [a('cama', 50, undefined, { t: 1.35 }), a('gato', 52, 'duerme', alto(17, 0.72))], '¿Dónde duerme el gato?', 'cama', 'árbol', 'barco'],
    ['El pingüino baila en la nieve', 'nieve', [a('pingüino', 50, 'baila')], '¿Quién baila en la nieve?', 'pingüino', 'camello', 'loro'],
    ['El mago vive en la torre', 'torre', [a('torre', 28, undefined, { t: 1.4 }), a('mago', 68, 'saluda')], '¿Quién vive en la torre?', 'mago', 'vaca', 'foca'],
  ],
  '8-7': [
    ['La foca juega con la pelota', 'mar', [a('foca', 42, 'saluda'), a('pelota', 64, 'salta', alto(26, 0.5))], '¿Con qué juega la foca?', 'pelota', 'plato', 'llave'],
    ['El payaso baila con el mono', 'ciudad', [a('payaso', 34, 'baila'), a('mono', 68, 'baila', { t: 0.85 })], '¿Con quién baila el payaso?', 'mono', 'tigre', 'gallo'],
    ['El gato juega con el lazo', 'casa', [a('gato', 40, 'salta'), a('lazo', 72, 'baila', alto(14, 0.55))], '¿Con qué juega el gato?', 'lazo', 'regla', 'sopa'],
    ['El niño vuela con el dragón', 'castillo', [a('dragón', 58, 'vuela', alto(24)), a('niño', 26, 'vuela', alto(34, 0.65))], '¿Con quién vuela el niño?', 'dragón', 'perro', 'oso'],
  ],
  '8-8': [
    ['La niña come una manzana', 'casa', [a('niña', 40, 'come'), a('manzana', 66, 'come', alto(16, 0.45))], '¿Qué come la niña?', 'manzana', 'zapato', 'tijera'],
    ['El caballero abre el cofre', 'castillo', [a('caballero', 32, 'saluda'), a('cofre', 68, 'abre', { t: 0.85 })], '¿Qué abre el caballero?', 'cofre', 'libro', 'huevo'],
    ['El conejo toca el tambor', 'bosque', [a('conejo', 36, 'baila'), a('tambor', 66, 'salta', { t: 0.7 })], '¿Qué toca el conejo?', 'tambor', 'pan', 'espada'],
    ['La vaca maneja un tractor', 'bosque', [a('tractor', 54, 'maneja', { t: 1.3 }), a('vaca', 40, 'maneja', alto(34, 0.6))], '¿Quién maneja el tractor?', 'vaca', 'cebra', 'delfín'],
  ],
  '8-9': [
    ['El mago feliz saluda en el castillo', 'castillo', [a('mago', 50, 'saluda')], '¿Quién saluda?', 'mago', 'robot', 'ogro'],
    ['Un dinosaurio verde ruge en el volcán', 'volcan', [c('dinosaurio', 50, 'ruge', 'verde')], '¿Dónde ruge el dinosaurio?', 'volcán', 'cama', 'iglú'],
    ['El astronauta y el robot bailan', 'espacio', [a('astronauta', 33, 'baila'), c('robot', 67, 'baila', 'azul')], '¿Quién baila con el robot?', 'astronauta', 'princesa', 'cerdo'],
    ['El monstruo come un helado grande', 'nieve', [a('monstruo', 38, 'come'), a('helado', 68, 'come', { t: 0.9 })], '¿Qué come el monstruo?', 'helado', 'queso', 'pan'],
  ],
  // ── Primeras frases: empiezan en el mundo 2, solo con letras ya aprendidas ──
  '2-f1': [
    ['Mi pato nada', 'mar', [a('pato', 50, 'nada')], '¿Quién nada?', 'pato', 'mono', 'puma'],
    ['Mamá toma sopa', 'casa', [a('mamá', 38, 'come'), a('sopa', 68, 'come', alto(10, 0.6))], '¿Qué toma mamá?', 'sopa', 'luna', 'dado'],
    ['La moto patina', 'nieve', [a('moto', 50, 'corre')], '¿Qué patina?', 'moto', 'mesa', 'pino'],
    ['Mi mono pasea', 'bosque', [a('mono', 50, 'corre')], '¿Quién pasea?', 'mono', 'sapo', 'oso'],
  ],
  '2-f2': [
    ['Dino pisa la lata', 'bosque', [a('dino', 42, 'salta'), a('lata', 68, undefined, { t: 0.5 })], '¿Qué pisa Dino?', 'lata', 'mapa', 'mano'],
    ['Papá pela la lima', 'casa', [a('papá', 38, 'saluda'), a('lima', 66, 'come', alto(18, 0.45))], '¿Qué pela papá?', 'lima', 'dedo', 'pala'],
    ['Mi sapo toma soda', 'bosque', [a('sapo', 38, 'come'), a('soda', 66, 'come', alto(8, 0.55))], '¿Qué toma mi sapo?', 'soda', 'moto', 'nido'],
    ['La luna asoma', 'noche', [a('luna', 50, 'vuela', alto(36))], '¿Qué asoma?', 'luna', 'pato', 'lodo'],
  ],
  '3-f1': [
    ['Mi perro corre', 'ciudad', [a('perro', 50, 'corre')], '¿Quién corre?', 'perro', 'foca', 'loro'],
    ['La foca nada', 'mar', [a('foca', 50, 'nada')], '¿Quién nada?', 'foca', 'burro', 'rana'],
    ['La vaca come pera', 'bosque', [a('vaca', 38, 'come'), a('pera', 70, 'come', alto(12, 0.45))], '¿Qué come la vaca?', 'pera', 'carro', 'bota'],
    ['Mi loro toca la copa', 'casa', [a('loro', 40, 'baila'), a('copa', 68, 'salta', { t: 0.6 })], '¿Qué toca mi loro?', 'copa', 'nube', 'remo'],
  ],
  '3-f2': [
    ['La niña come queso', 'casa', [a('niña', 40, 'come'), a('queso', 68, 'come', alto(14, 0.5))], '¿Qué come la niña?', 'queso', 'raqueta', 'gema'],
    ['Mi gato toca la guitarra', 'ciudad', [a('gato', 38, 'baila'), a('guitarra', 68, 'baila', { t: 0.8 })], '¿Qué toca mi gato?', 'guitarra', 'caja', 'gusano'],
    ['La jirafa camina', 'bosque', [a('jirafa', 50, 'corre', { t: 1.2 })], '¿Quién camina?', 'jirafa', 'conejo', 'araña'],
    ['Una araña baja a la cama', 'casa', [a('cama', 60, undefined, { t: 1.3 }), a('araña', 32, 'baila', alto(30, 0.6))], '¿Quién baja a la cama?', 'araña', 'perro', 'jirafa'],
  ],
  '3-f3': [
    ['La ballena nada', 'mar', [a('ballena', 50, 'nada', { t: 1.2 })], '¿Quién nada?', 'ballena', 'camello', 'gallo'],
    ['Papá maneja su coche', 'ciudad', [a('coche', 54, 'maneja', { t: 1.2 }), a('papá', 24, 'saluda', { t: 0.8 })], '¿Qué maneja papá?', 'coche', 'cuchara', 'silla'],
    ['Mi bebé toma leche', 'casa', [a('bebé', 38, 'come'), a('leche', 66, 'come', alto(8, 0.55))], '¿Qué toma mi bebé?', 'leche', 'hoja', 'zapato'],
    ['Tu zorro lleva una llave', 'bosque', [a('zorro', 42, 'corre'), a('llave', 68, 'salta', alto(26, 0.45))], '¿Qué lleva tu zorro?', 'llave', 'taza', 'coche'],
  ],
  '3-f4': [
    ['Mi mago saca una paloma', 'castillo', [a('mago', 36, 'saluda'), a('paloma', 68, 'vuela', alto(34, 0.6))], '¿Qué saca mi mago?', 'paloma', 'camello', 'zapato'],
    ['La abeja mira la rosa', 'bosque', [a('rosa', 64, 'baila', { t: 0.8 }), a('abeja', 34, 'vuela', alto(28, 0.6))], '¿Qué mira la abeja?', 'rosa', 'cama', 'queso'],
    ['Tu gallo sube a la silla', 'casa', [a('silla', 54, undefined, { t: 1.2 }), a('gallo', 52, 'canta', alto(34, 0.6))], '¿A qué sube tu gallo?', 'silla', 'nave', 'taza'],
    ['Mi camello camina de noche', 'noche', [a('camello', 50, 'corre', { t: 1.1 })], '¿Quién camina de noche?', 'camello', 'zorro', 'foca'],
  ],
  '4-f1': [
    ['Mi caballo corre a la casa', 'bosque', [a('casa', 76, undefined, { t: 1.2 }), a('caballo', 32, 'corre')], '¿A dónde corre mi caballo?', 'casa', 'nave', 'cama'],
    ['La muñeca lava su camisa', 'casa', [a('muñeca', 36, 'baila'), a('camisa', 68, 'baila', { t: 0.7 })], '¿Qué lava la muñeca?', 'camisa', 'pelota', 'tomate'],
    ['La paloma lleva una hoja', 'bosque', [a('paloma', 44, 'vuela', alto(34)), a('hoja', 66, 'vuela', alto(24, 0.45))], '¿Qué lleva la paloma?', 'hoja', 'moneda', 'zapato'],
    ['Mi pirata mira la luna', 'noche', [a('pirata', 34, 'saluda'), a('luna', 72, undefined, alto(46, 0.8))], '¿Qué mira mi pirata?', 'luna', 'caballo', 'pelota'],
  ],
  '4-f2': [
    ['La mariposa visita la rosa', 'bosque', [a('rosa', 62, 'baila', { t: 0.9 }), a('mariposa', 36, 'vuela', alto(30, 0.7))], '¿Qué visita la mariposa?', 'rosa', 'cohete', 'camisa'],
    ['Mi dinosaurio come tomate', 'volcan', [a('dinosaurio', 40, 'come', { t: 1.2 }), a('tomate', 74, 'come', alto(16, 0.45))], '¿Qué come mi dinosaurio?', 'tomate', 'tijera', 'semáforo'],
    ['Su cohete sube a la luna', 'espacio', [a('luna', 74, undefined, alto(48, 0.8)), a('cohete', 38, 'vuela', alto(16))], '¿A dónde sube su cohete?', 'luna', 'torre', 'mesa'],
    ['Mi caballero lleva una moneda', 'castillo', [a('caballero', 40, 'saluda'), a('moneda', 68, 'gira', alto(24, 0.45))], '¿Qué lleva mi caballero?', 'moneda', 'calabaza', 'paloma'],
  ],
  '5-f1': [
    ['El ratón salta en la cama', 'casa', [a('cama', 50, undefined, { t: 1.35 }), a('ratón', 52, 'salta', alto(22, 0.6))], '¿Dónde salta el ratón?', 'cama', 'barco', 'árbol'],
    ['El león ruge en el volcán', 'volcan', [a('volcán', 72, undefined, { t: 1.3 }), a('león', 34, 'ruge')], '¿Dónde ruge el león?', 'volcán', 'isla', 'castillo'],
    ['El caracol sube al árbol', 'bosque', [a('árbol', 58, undefined, { t: 1.5 }), a('caracol', 44, 'vuela', alto(24, 0.5))], '¿A dónde sube el caracol?', 'árbol', 'reloj', 'barco'],
    ['El elefante toca el tambor', 'ciudad', [a('elefante', 36, 'baila', { t: 1.1 }), a('tambor', 70, 'salta', { t: 0.7 })], '¿Qué toca el elefante?', 'tambor', 'pastel', 'pincel'],
  ],
  '5-f2': [
    ['El dragón salta con el robot', 'castillo', [a('dragón', 34, 'salta'), a('robot', 68, 'salta')], '¿Con quién salta el dragón?', 'robot', 'pez', 'cerdo'],
    ['El delfín salta en el mar', 'mar', [a('delfín', 50, 'salta')], '¿Quién salta en el mar?', 'delfín', 'elefante', 'ratón'],
    ['La tortuga lleva un pastel', 'bosque', [a('tortuga', 44, 'corre'), a('pastel', 44, 'corre', alto(40, 0.5))], '¿Qué lleva la tortuga?', 'pastel', 'lápiz', 'martillo'],
    ['Un cerdo canta en el castillo', 'castillo', [a('cerdo', 50, 'canta')], '¿Quién canta en el castillo?', 'cerdo', 'pulpo', 'dragón'],
  ],
  '6-f1': [
    ['La cabra come una fresa', 'bosque', [a('cabra', 40, 'come'), a('fresa', 70, 'come', alto(14, 0.45))], '¿Qué come la cabra?', 'fresa', 'bloque', 'cofre'],
    ['El tigre toca la trompeta', 'ciudad', [a('tigre', 38, 'baila'), a('trompeta', 68, 'baila', alto(20, 0.6))], '¿Qué toca el tigre?', 'trompeta', 'sombrero', 'ladrillo'],
    ['El ogro abre un libro', 'casa', [a('ogro', 38, 'saluda'), a('libro', 68, 'abre', { t: 0.7 })], '¿Qué abre el ogro?', 'libro', 'tractor', 'fresa'],
    ['La princesa compra un sombrero', 'ciudad', [a('princesa', 40, 'saluda'), a('sombrero', 68, 'salta', alto(18, 0.55))], '¿Qué compra la princesa?', 'sombrero', 'ancla', 'tigre'],
  ],
  '6-f2': [
    ['La cebra salta sobre la flor', 'bosque', [a('flor', 50, 'baila', { t: 0.6 }), a('cebra', 50, 'salta', alto(26))], '¿Sobre qué salta la cebra?', 'flor', 'planeta', 'libro'],
    ['El tren cruza la plaza', 'ciudad', [a('tren', 50, 'corre', { t: 1.2 })], '¿Qué cruza la plaza?', 'tren', 'cabra', 'regla'],
    ['El dragón sopla un globo', 'castillo', [a('dragón', 34, 'ruge'), a('globo', 70, 'vuela', alto(30, 0.7))], '¿Qué sopla el dragón?', 'globo', 'plato', 'grúa'],
    ['La grúa levanta un bloque', 'ciudad', [a('grúa', 42, 'maneja', { t: 1.3 }), a('bloque', 72, 'salta', alto(30, 0.5))], '¿Qué levanta la grúa?', 'bloque', 'pluma', 'tigre'],
  ],
  '7-f1': [
    ['La reina viaja en avión', 'noche', [a('avión', 56, 'vuela', alto(30, 1.2)), a('reina', 24, 'saluda', { t: 0.75 })], '¿En qué viaja la reina?', 'avión', 'jaula', 'huevo'],
    ['El búho cuida su huevo', 'bosque', [a('búho', 40, 'saluda'), a('huevo', 68, 'baila', { t: 0.5 })], '¿Qué cuida el búho?', 'huevo', 'rueda', 'premio'],
    ['La iguana toca el piano', 'castillo', [a('piano', 64, 'baila', { t: 1.1 }), a('iguana', 30, 'baila', { t: 0.8 })], '¿Qué toca la iguana?', 'piano', 'peine', 'camión'],
    ['El monstruo huye del ratón', 'nieve', [a('monstruo', 32, 'corre', { t: 1.1 }), a('ratón', 74, 'corre', { t: 0.5 })], '¿De quién huye el monstruo?', 'ratón', 'reina', 'unicornio'],
  ],
  '7-f2': [
    ['El astronauta viaja a la luna', 'espacio', [a('luna', 74, undefined, alto(44, 0.9)), a('astronauta', 36, 'vuela', alto(16))], '¿A dónde viaja el astronauta?', 'luna', 'puente', 'jaula'],
    ['El pingüino pasea con la reina', 'nieve', [a('pingüino', 34, 'corre', { t: 0.8 }), a('reina', 66, 'saluda')], '¿Con quién pasea el pingüino?', 'reina', 'murciélago', 'monstruo'],
    ['Un murciélago vuela de noche', 'noche', [a('murciélago', 50, 'vuela', alto(34))], '¿Quién vuela de noche?', 'murciélago', 'pingüino', 'iguana'],
    ['El unicornio vuela sobre el puente', 'castillo', [a('puente', 50, undefined, { t: 1.4 }), a('unicornio', 50, 'vuela', alto(40, 0.9))], '¿Sobre qué vuela el unicornio?', 'puente', 'piano', 'relámpago'],
  ],
  '8-f1': [
    ['El perro corre por la playa con la pelota', 'mar', [a('perro', 40, 'corre'), a('pelota', 68, 'salta', alto(8, 0.45))], '¿Con qué corre el perro?', 'pelota', 'libro', 'huevo'],
    ['El pirata busca un cofre en la isla', 'mar', [a('isla', 70, undefined, { t: 1.2 }), a('pirata', 30, 'saluda'), a('cofre', 50, 'abre', { t: 0.5 })], '¿Qué busca el pirata?', 'cofre', 'helado', 'reloj'],
    ['La princesa lee un libro en el jardín', 'bosque', [a('flor', 78, 'baila', { t: 0.6 }), a('princesa', 34, 'saluda'), a('libro', 58, 'abre', alto(14, 0.5))], '¿Qué lee la princesa?', 'libro', 'pastel', 'tren'],
    ['El oso feliz duerme con su muñeca', 'casa', [a('oso', 42, 'duerme'), a('muñeca', 70, 'duerme', { t: 0.5 })], '¿Con quién duerme el oso?', 'muñeca', 'pulpo', 'dragón'],
  ],
  '8-f2': [
    ['La nave viaja muy lejos y llega a un planeta', 'espacio', [a('planeta', 74, 'gira', alto(38, 0.9)), a('nave', 34, 'vuela', alto(20))], '¿A dónde llega la nave?', 'planeta', 'castillo', 'cama'],
    ['El gato sube al árbol porque ve un loro', 'bosque', [a('árbol', 56, undefined, { t: 1.5 }), a('gato', 42, 'salta', alto(20, 0.6)), a('loro', 70, 'canta', alto(50, 0.45))], '¿A dónde sube el gato?', 'árbol', 'barco', 'silla'],
    ['Primero come la rana y luego come el sapo', 'bosque', [a('rana', 32, 'come'), a('sapo', 68, 'come')], '¿Quién come primero?', 'rana', 'sapo', 'pato'],
    ['Si llueve mucho el pato nada en la ciudad', 'ciudad', [a('nube', 70, 'vuela', alto(55, 0.8)), a('pato', 42, 'nada')], '¿Quién nada en la ciudad?', 'pato', 'vaca', 'robot'],
  ],
};

export function oracionesDe(id: string): Oracion[] {
  return (FILAS[id] ?? []).map(([texto, fondo, actores, pregunta, respuesta, o1, o2]) => ({
    texto,
    escena: { fondo, actores },
    pregunta: { texto: pregunta, respuesta, otras: [o1, o2] },
  }));
}
