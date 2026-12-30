import type { Accion, Actor, Color, Fondo, Oracion } from './tipos';

type Fila = [texto: string, fondo: Fondo, actores: Actor[], pregunta: string, respuesta: string, otra1: string, otra2: string];
const a = (arte: string, x: number, accion?: Accion, extra: Partial<Actor> = {}): Actor => ({ arte, x, accion, ...extra });
const c = (arte: string, x: number, accion: Accion, color: Color): Actor => ({ arte, x, accion, color });
const alto = (y: number, t = 1): Partial<Actor> => ({ y, t });

/** Oraciones de la Unidad 8. La escena representa exactamente lo que dice el texto. */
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
};

export function oracionesDe(id: string): Oracion[] {
  return (FILAS[id] ?? []).map(([texto, fondo, actores, pregunta, respuesta, o1, o2]) => ({
    texto,
    escena: { fondo, actores },
    pregunta: { texto: pregunta, respuesta, otras: [o1, o2] },
  }));
}
