import type { Dominios } from './repaso';

export type TemaId = 'carros' | 'mecha' | 'dinos' | 'dragones' | 'espacio' | 'deportes' | 'magia' | 'princesas' | 'pasteles' | 'sirenas' | 'unicornios' | 'heroes';
export type Lectura = 'unidad' | 'siempre' | 'tocar';

export interface Avance { veces: number; fecha: string; estrellas?: number; dia?: string }
export interface Perfil {
  id: string;
  nombre: string;
  avatar: string;
  tema: TemaId;
  mayusculas: boolean;
  /** «unidad»: lee sola en Unidades 1 a 3 y bajo demanda después. */
  lectura: Lectura;
  plata: number;
  oro: number;
  /** `estrellas` va de 1 a 3: una por terminarla y una más cada día distinto en que sale bien. */
  lecciones: Record<string, Avance>;
  /** Mundo más avanzado que se abrió con la prueba para saltar o desde la Zona de Padres. */
  mundo?: number;
  /** Últimos minijuegos jugados, del más viejo al más nuevo. */
  juegos?: string[];
  /** Reloj del último entrenamiento y cuántos lleva. */
  entreno?: { reloj: number; veces: number };
  unidadesOro: number[];
  cuentos: number[];
  dominio: Dominios;
  /** Lecciones jugadas en total: es el reloj del repaso espaciado. */
  reloj: number;
  coleccion: string[];
  /** Regalos de plata ya entregados por cuentos y mundos terminados: «cuento-1», «mundo-1». */
  regalos?: string[];
  /** Proyectos cuya película de armado ya se vio. */
  armados?: string[];
  /** Misiones de números terminadas: cuántas veces. */
  misiones?: Record<string, number>;
  /** Plata ganada hoy por repetir misiones. */
  extra?: { dia: string; n: number };
  /** Exámenes aprobados: cada uno vale una medalla. */
  medallas?: Record<string, { fecha: string; aciertos: number }>;
  /** Último resultado de cada examen, para los papás. */
  examenes?: Record<string, { fecha: string; aciertos: number; veces: number }>;
  /** Color elegido para el unicornio. */
  pelaje?: number;
}
export interface Premio { id: string; titulo: string; costo: number; icono: string; foto?: string }
export interface Canje { id: string; titulo: string; costo: number; icono: string; foto?: string; perfil: string; fecha: string }
export interface Ajustes {
  voz: number; efectos: number; musica: number; vibrar: boolean; nocturno: boolean; exploracion: boolean;
  /** Melodías que los papás apagaron. */
  sinMelodias: string[];
  /** Cómo suenan las letras sueltas: sintetizador propio o voz del teléfono. */
}
export interface EstadoGuardado {
  version: 1;
  perfiles: Perfil[];
  activo: string | null;
  premios: Premio[];
  canjes: Canje[];
  pin: string | null;
  ajustes: Ajustes;
}
