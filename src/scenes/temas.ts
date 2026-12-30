import type { TemaId } from '../core/tipos-estado';
import type { Forma } from './particulas';

/** Cómo se ve el camino: orilla, piso, y la raya del centro con su patrón. */
export interface Camino { orilla: string; piso: string; raya: string; patron: string; ancho?: number; /** Franjas de colores en lugar de un piso liso. */ franjas?: string[] }
/** Lo que cae o sube flotando por la pantalla. */
export interface Aire { f: Forma; c: string[]; sube?: boolean; tam: number; cuantas: number }
export interface InfoTema {
  id: TemaId; nombre: string; icono: string; color: string; pincel: 'llanta' | 'laser' | 'huellas' | 'fuego' | 'estrellas'; grito: string[];
  /** Cielo del mapa, de arriba a abajo. */
  cielo: [string, string, string]; lomas: [string, string];
  camino: Camino; aire: Aire;
  /** Adornos del camino; con @ son dibujos del paisaje, sin @ son ilustraciones. */
  cosas: string[];
  /** Lo que vuela por el cielo del mapa. */
  vuela: string[];
}
const camino = (orilla: string, piso: string, raya: string, patron: string, mas: Partial<Camino> = {}): Camino => ({ orilla, piso, raya, patron, ...mas });
const aire = (f: Forma, c: string, tam: number, cuantas: number, sube = false): Aire => ({ f, c: c.split(' '), tam, cuantas, sube });
const L = (t: string) => t.split(',');

export const TEMAS: InfoTema[] = [
  { id: 'heroes', nombre: 'Superhéroes', icono: 'superhéroe', color: '#2f6fe0', pincel: 'laser', grito: ['¡Al rescate!', '¡Superfuerza!', '¡Gran poder!'],
    cielo: ['#2a3aa8', '#f0709a', '#ffd48a'], lomas: ['#5a5ac0', '#3a3a90'], camino: camino('#ffd84a', '#d83a5a', '#ffffff', '18 14', { ancho: 1.08 }), aire: aire('estrella', '#ffd84a #ff6a8a #7ad8ff #ffffff', 4.5, 24, true),
    cosas: L('@edificio,superhéroe,relámpago,@farol,superheroína,escudo,@edificio,estrella,ciudad,@antena'), vuela: L('superhéroe,helicóptero,superheroína') },
  { id: 'carros', nombre: 'Carros y Máquinas', icono: 'excavadora', color: '#ef8a22', pincel: 'llanta', grito: ['¡Motores listos!', '¡Turbo!', '¡A toda velocidad!'],
    cielo: ['#3f9be8', '#a6dcf4', '#ffe2a8'], lomas: ['#e0a860', '#c98a48'], camino: camino('#ffffff', '#4a4e63', '#ffd84a', '26 20', { ancho: 1.1 }), aire: aire('nieve', '#ffffff #ffe9c0', 4, 18, true),
    cosas: L('excavadora,semáforo,auto,@cono,grúa,moto,camión,rueda,@cono,tractor'), vuela: L('helicóptero,globo,avión') },
  { id: 'mecha', nombre: 'Robots Gigantes', icono: 'robot', color: '#3f6fd6', pincel: 'laser', grito: ['¡Energía al máximo!', '¡Pieza lista!', '¡Robot en línea!'],
    cielo: ['#141a52', '#3f58c0', '#6fd0ff'], lomas: ['#36479a', '#26336f'], camino: camino('#1c2258', '#5c6cc0', '#6affff', '4 16', { ancho: 1.05 }), aire: aire('chispa', '#6affff #ffffff #ffd84a', 3, 26, true),
    cosas: L('@antena,robot,@engrane,@edificio,robotina,imán,@antena,robot dorado,@engrane,relámpago'), vuela: L('nave,helicóptero,relámpago') },
  { id: 'dinos', nombre: 'Dinosaurios', icono: 'tiranosaurio', color: '#4c9a3f', pincel: 'huellas', grito: ['¡Raaar!', '¡Qué salto!', '¡Dino poderoso!'],
    cielo: ['#e8703a', '#ffb45a', '#ffe6a0'], lomas: ['#4f9a48', '#2f7440'], camino: camino('#6a4a2c', '#b88a52', '#7a5630', '2 24', { ancho: 1.05 }), aire: aire('tierra', '#5fbe74 #3f9e58 #ffd84a', 5, 18),
    cosas: L('@palmera,tiranosaurio,@huevo,@mata,dinosaurio,volcán,@palmera,dino,@huevo,@roca'), vuela: L('meteorito,mariposa,nube') },
  { id: 'dragones', nombre: 'Caballeros y Dragones', icono: 'dragón', color: '#d1384f', pincel: 'fuego', grito: ['¡Por el castillo!', '¡Fuego mágico!', '¡Qué valiente!'],
    cielo: ['#5a2a6e', '#d1586a', '#ffc27a'], lomas: ['#7a4a78', '#50305c'], camino: camino('#5a5468', '#a8a2b4', '#7c7690', '30 6', { ancho: 1.05 }), aire: aire('chispa', '#ff9a3a #ffd84a #ff5a4a', 3.4, 26, true),
    cosas: L('@bandera,dragón,torre,escudo,@farol,caballero,castillo,espada,@bandera,cofre'), vuela: L('dragón,águila,nube') },
  { id: 'espacio', nombre: 'Universo y Planetas', icono: 'cohete', color: '#6a45b8', pincel: 'estrellas', grito: ['¡Despegamos!', '¡Hasta las estrellas!', '¡Propulsores listos!'],
    cielo: ['#0c0a30', '#2c1f74', '#6a45b8'], lomas: ['#7f86cc', '#555a9c'], camino: camino('#8a5cf0', '#2a1f6a', '#ffffff', '1 18'), aire: aire('estrella', '#ffffff #ffe066 #b8d8ff', 4, 26),
    cosas: L('@crater,cohete,astronauta,@cristal,planeta,telescopio,@crater,nave,meteorito,@antena'), vuela: L('planeta,cohete,luna') },
  { id: 'deportes', nombre: 'Deportes', icono: 'futbolista', color: '#1f9e5a', pincel: 'huellas', grito: ['¡Golazo!', '¡Qué tiro!', '¡Eres campeón!'],
    cielo: ['#2f8ee0', '#8fd8f8', '#d8f8d0'], lomas: ['#46b866', '#2c9450'], camino: camino('#ffffff', '#d9603f', '#ffffff', '1000 1', { ancho: 1.1 }), aire: aire('confeti', '#ffc72e #ef5b6b #47b5e6 #ffffff', 5, 18),
    cosas: L('balón,@bandera,futbolista,copa,raqueta,basquetbolista,@cono,gol,tenista,pelota'), vuela: L('globo,balón,nube') },
  { id: 'magia', nombre: 'Escuela de Magia', icono: 'maga', color: '#5a3fc0', pincel: 'estrellas', grito: ['¡Abracadabra!', '¡Qué hechizo!', '¡Magia pura!'],
    cielo: ['#1d1650', '#5a3fc0', '#c79bff'], lomas: ['#5a4aa8', '#3a2c80'], camino: camino('#ffd84a', '#7a52c7', '#ffe9a0', '1 20'), aire: aire('estrella', '#ffe066 #c79bff #8ff0ff', 4.5, 26, true),
    cosas: L('@libros,mago,@farol,@hongo,búho,maga,sombrero,@libros,@cristal,caldero'), vuela: L('búho,luna,estrella') },
  { id: 'princesas', nombre: 'Princesas y Castillos', icono: 'princesa', color: '#d9569c', pincel: 'estrellas', grito: ['¡Qué elegante!', '¡El reino celebra!', '¡Digno de la corona!'],
    cielo: ['#7a8cf0', '#f0a8dc', '#ffe0ec'], lomas: ['#8ed08a', '#5cae74'], camino: camino('#ffd84a', '#d1406a', '#ff8fb0', '1000 1', { ancho: 1.05 }), aire: aire('tierra', '#ffb8d8 #ff8fb0 #ffffff', 5, 22),
    cosas: L('castillo,@flores,princesa,rosa,corona,@farol,reina,gema,@flores,@mata'), vuela: L('paloma,corazón,nube') },
  { id: 'pasteles', nombre: 'Pasteles y Dulces', icono: 'pastel', color: '#e0704a', pincel: 'estrellas', grito: ['¡Qué delicia!', '¡Otra capa!', '¡Recién horneado!'],
    cielo: ['#ff9ac4', '#ffd0dc', '#fff3d0'], lomas: ['#ffd0a0', '#f0a878'], camino: camino('#6a3a24', '#a8623a', '#fff3df', '14 18', { ancho: 1.05 }), aire: aire('confeti', '#ff7da0 #7ad8ff #ffe066 #ffffff', 4.5, 24),
    cosas: L('pastel,@paleta,helado,fresa,chef,@paleta,dulce,cereza,chocolate,@hongo'), vuela: L('dulce,fresa,nube') },
  { id: 'sirenas', nombre: 'Sirenas y Océano', icono: 'sirena', color: '#1f8fb5', pincel: 'estrellas', grito: ['¡Splash!', '¡Qué ola!', '¡Tesoro marino!'],
    cielo: ['#6fe0f0', '#2f9ec4', '#165a8c'], lomas: ['#2f86a8', '#1c5e80'], camino: camino('#dcbc72', '#fff0c4', '#8ad6f6', '1 22'), aire: aire('burbuja', '#ffffff #c8f4ff', 7, 26, true),
    cosas: L('@coral,sirena,@algas,pez,pulpo,@burbujas,@coral,tortuga,delfín,@estrellamar'), vuela: L('pez,ballena,delfín') },
  { id: 'unicornios', nombre: 'Unicornios y Hadas', icono: 'unicornio', color: '#a86fd6', pincel: 'estrellas', grito: ['¡Arcoíris!', '¡Polvo de hadas!', '¡A volar!'],
    cielo: ['#8a7cf0', '#f4b0f0', '#fff0c8'], lomas: ['#b0a0f0', '#8a78d8'], camino: camino('#ffffff', '#ffd0ec', '#ffffff', '1 20', { ancho: 1.1, franjas: ['#ff6a7e', '#ffa84a', '#ffe05a', '#6ad08a', '#5ab0f0', '#b48af0'] }), aire: aire('estrella', '#ff9ce0 #ffe066 #9ff0ff #ffffff', 4.5, 26),
    cosas: L('@arcoiris,unicornio,@flores,@cristal,hada,mariposa,@hongo,corazón,@arcoiris,@cristal'), vuela: L('hada,mariposa,unicornio') },
];
export const temaPorId = (id: TemaId) => TEMAS.find((t) => t.id === id) ?? TEMAS[0];
