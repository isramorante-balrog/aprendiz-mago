import type { TemaId } from '../core/tipos-estado';

export interface InfoTema { id: TemaId; nombre: string; icono: string; color: string; pincel: 'llanta' | 'laser' | 'huellas' | 'fuego' | 'estrellas'; grito: string[] }
export const TEMAS: InfoTema[] = [
  { id: 'carros', nombre: 'Carros y Máquinas', icono: 'excavadora', color: '#ef8a22', pincel: 'llanta', grito: ['¡Motores listos!', '¡Turbo!', '¡A toda velocidad!'] },
  { id: 'mecha', nombre: 'Robots Gigantes', icono: 'robot', color: '#3f6fd6', pincel: 'laser', grito: ['¡Energía al máximo!', '¡Pieza lista!', '¡Robot en línea!'] },
  { id: 'dinos', nombre: 'Dinosaurios', icono: 'tiranosaurio', color: '#4c9a3f', pincel: 'huellas', grito: ['¡Raaar!', '¡Qué salto!', '¡Dino poderoso!'] },
  { id: 'dragones', nombre: 'Caballeros y Dragones', icono: 'dragón', color: '#d1384f', pincel: 'fuego', grito: ['¡Por el castillo!', '¡Fuego mágico!', '¡Qué valiente!'] },
  { id: 'espacio', nombre: 'Universo y Planetas', icono: 'cohete', color: '#6a45b8', pincel: 'estrellas', grito: ['¡Despegamos!', '¡Hasta las estrellas!', '¡Propulsores listos!'] },
  { id: 'deportes', nombre: 'Deportes', icono: 'futbolista', color: '#1f9e5a', pincel: 'huellas', grito: ['¡Golazo!', '¡Qué tiro!', '¡Eres campeón!'] },
  { id: 'magia', nombre: 'Escuela de Magia', icono: 'maga', color: '#5a3fc0', pincel: 'estrellas', grito: ['¡Abracadabra!', '¡Qué hechizo!', '¡Magia pura!'] },
  { id: 'princesas', nombre: 'Princesas y Castillos', icono: 'princesa', color: '#d9569c', pincel: 'estrellas', grito: ['¡Qué elegante!', '¡El reino celebra!', '¡Digno de la corona!'] },
  { id: 'pasteles', nombre: 'Pasteles y Dulces', icono: 'pastel', color: '#e0704a', pincel: 'estrellas', grito: ['¡Qué delicia!', '¡Otra capa!', '¡Recién horneado!'] },
  { id: 'sirenas', nombre: 'Sirenas y Océano', icono: 'sirena', color: '#1f8fb5', pincel: 'estrellas', grito: ['¡Splash!', '¡Qué ola!', '¡Tesoro marino!'] },
  { id: 'unicornios', nombre: 'Unicornios y Hadas', icono: 'unicornio', color: '#a86fd6', pincel: 'estrellas', grito: ['¡Arcoíris!', '¡Polvo de hadas!', '¡A volar!'] },
];
export const temaPorId = (id: TemaId) => TEMAS.find((t) => t.id === id) ?? TEMAS[0];
