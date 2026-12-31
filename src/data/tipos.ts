export type Accion =
  | 'salta' | 'corre' | 'vuela' | 'baila' | 'duerme' | 'gira' | 'come' | 'juega' | 'ruge' | 'canta' | 'nada' | 'saluda' | 'abre' | 'maneja' | 'crece';

export type Color = 'rojo' | 'azul' | 'verde' | 'amarillo' | 'morado' | 'naranja' | 'rosa';

export type Fondo = 'bosque' | 'castillo' | 'espacio' | 'ciudad' | 'nieve' | 'casa' | 'mar' | 'noche' | 'volcan' | 'torre';

export interface Actor {
  arte: string;
  /** Posición horizontal del centro, de 0 a 100. */
  x: number;
  /** Altura sobre el suelo, de 0 a 100. */
  y?: number;
  /** Tamaño relativo; 1 es un personaje normal. */
  t?: number;
  color?: Color;
  accion?: Accion;
  voltear?: boolean;
}

export interface Escena {
  fondo: Fondo;
  actores: Actor[];
}

export interface Oracion {
  texto: string;
  escena: Escena;
  /** Pregunta de comprensión: respuesta correcta y dos distractores (ids de arte). */
  pregunta: { texto: string; respuesta: string; otras: [string, string] };
}

/** Letra o dígrafo que se presenta al inicio de una lección. */
export interface Foco {
  grafema: string;
  /** Clave del fonema para el sintetizador. */
  fonema: string;
  /** Palabra ancla con ilustración que contiene el sonido. */
  ancla: string;
}

export type Modo = 'detective' | 'constructor' | 'perdida' | 'trazo' | 'parejas' | 'lluvia' | 'teatro' | 'silabas' | 'inicial' | 'fusion' | 'frase';

export interface Leccion {
  id: string;
  unidad: number;
  titulo: string;
  icono: string;
  foco: Foco[];
  /** Rasgos de lectura que esta lección vuelve disponibles. */
  ensena: string[];
  /** Sílabas (o vocales) practicadas. */
  silabas: string[];
  /** Palabras con ilustración que el niño lee en esta lección. */
  palabras: string[];
  /** Palabras legibles sin ilustración: se usan para escuchar y reconocer. */
  extra: string[];
  /** Solo Unidad 1: ilustraciones que empiezan con cada vocal (no se leen). */
  iniciales?: Record<string, string[]>;
  oraciones?: Oracion[];
  /** Entrenamiento: junta lo ya visto y le da prioridad a lo que a ese niño le cuesta. */
  repaso?: boolean;
  /** Índice de la lección hasta la que se da todo por visto; por omisión, la propia. */
  hasta?: number;
  modos: Modo[];
}

export interface PaginaCuento {
  texto: string;
  /** Frase que narra la voz y que no aparece escrita (solo Unidad 1). */
  narra?: string;
  escena: Escena;
}

export interface Cuento {
  unidad: number;
  titulo: string;
  portada: string;
  paginas: PaginaCuento[];
}

export interface Unidad {
  n: number;
  nombre: string;
  lema: string;
  icono: string;
  colores: { cielo: string; cielo2: string; suelo: string; suelo2: string; acento: string };
}
