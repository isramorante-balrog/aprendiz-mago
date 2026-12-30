/**
 * Motor de repaso espaciado, silencioso para el niño.
 *
 * Cada fonema («f:m»), sílaba («s:ma») o palabra («p:mapa») vive en una caja de
 * 0 a 5. Acertar al primer intento la sube; necesitar ayuda la baja dos cajas.
 * El tiempo se mide en lecciones jugadas, no en días, para que descansar una
 * semana no acumule tareas atrasadas.
 */
export interface Dominio {
  caja: number;
  /** Número de lección (reloj del perfil) a partir del cual conviene repasar. */
  vence: number;
  vistos: number;
  /** Aciertos al primer intento. */
  directos: number;
  /** Veces que necesitó más de un intento. */
  ayudas: number;
}
export type Dominios = Record<string, Dominio>;

const INTERVALO = [1, 1, 2, 4, 8, 16];
export const CAJA_MAX = INTERVALO.length - 1;
export const CAJA_DOMINADO = 3;

export const nuevoDominio = (): Dominio => ({ caja: 0, vence: 0, vistos: 0, directos: 0, ayudas: 0 });

export function registrar(previo: Dominio | undefined, alPrimero: boolean, reloj: number): Dominio {
  const d = previo ?? nuevoDominio();
  const caja = alPrimero ? Math.min(CAJA_MAX, d.caja + 1) : Math.max(0, d.caja - 2);
  return {
    caja,
    vence: reloj + INTERVALO[caja],
    vistos: d.vistos + 1,
    directos: d.directos + (alPrimero ? 1 : 0),
    ayudas: d.ayudas + (alPrimero ? 0 : 1),
  };
}

export type Estado = 'nuevo' | 'reforzando' | 'aprendiendo' | 'dominado';
export function estadoDe(d: Dominio | undefined): Estado {
  if (!d || !d.vistos) return 'nuevo';
  if (d.caja >= CAJA_DOMINADO) return 'dominado';
  return d.ayudas > 0 && d.caja <= 1 ? 'reforzando' : 'aprendiendo';
}

/** Claves que conviene reintroducir ahora, de la más débil a la más firme. */
export function pendientes(ds: Dominios, reloj: number, filtro: (clave: string) => boolean = () => true): string[] {
  const peso = (d: Dominio) => (CAJA_MAX - d.caja) * 2 + Math.min(4, (d.ayudas / Math.max(1, d.vistos)) * 4) + Math.min(3, (reloj - d.vence) * 0.25);
  return Object.entries(ds)
    .filter(([k, d]) => d.vence <= reloj && (d.ayudas > 0 || d.caja < CAJA_MAX) && filtro(k))
    .sort((a, b) => peso(b[1]) - peso(a[1]) || a[0].localeCompare(b[0]))
    .map(([k]) => k);
}
