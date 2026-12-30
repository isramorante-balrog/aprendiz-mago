/**
 * Personajes animados: hojas de cuadros retratadas de los modelos 3D con
 * `arte3d/hojas.mjs`. Cada fila es una acción de 10 cuadros.
 */
export const CUADROS = 10;
/** Lado de cada celda entre la estatura, y altura del piso dentro de ella. */
export const AIRE = 1.3; export const PISO = 0.05;
export type Pose = 'quieto' | 'anda' | 'corre' | 'brinca';
/** [fila, segundos que dura la vuelta] */
export const POSES: Record<Pose, [number, number]> = { quieto: [0, 2.2], anda: [1, 0.62], corre: [2, 0.42], brinca: [3, 0.68] };
export const POSES_CHISPA = { calma: [0, 2.2], habla: [1, 1.5], celebra: [2, 0.68], piensa: [3, 0.9] } as const;
/** Criaturas del minijuego: hojas de respaldo de los personajes en vivo. */
export const BICHOS = 12;
export const POSES_BICHO = { quieto: [0, 2.2], asusta: [1, 1.4], brinca: [2, 0.68] } as const;

const PROPIOS: Record<string, string> = { 'Capitán Cóndor': 'condor', 'Búho Nocturno': 'buho', Centella: 'centella', 'Gecko Trepador': 'gecko', 'Coloso Cuarzo': 'cuarzo', 'Comandante Turbo': 'turbo', 'Guerrera Jaguar': 'jaguar', 'Quetzal Veloz': 'quetzal', 'Reina Marea': 'marea', 'Súper Ajolote': 'ajolote', robot: 'robot0', 'robot dorado': 'robot6', robotina: 'robot4', 'robot espacial': 'robot9' };
/** Nombre del modelo de cada personaje que puede elegir el niño. */
export const modeloDe = (avatar: string) => PROPIOS[avatar] ?? avatar.replace(' en juego', '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ /g, '-');
/** Palabras ilustradas con un personaje animado. Los animales conservan su dibujo, que se reconoce mejor. */
const GENTE = new Set([
  'mago', 'maga', 'niña', 'niño', 'princesa', 'superhéroe', 'superheroína', 'futbolista', 'futbolista estrella', 'basquetbolista', 'robot', 'robot dorado', 'robotina', 'robot espacial',
  'sirena', 'hada', 'bailarina', 'gimnasta', 'tenista', 'karateca', 'ninja', 'piloto', 'astronauta', 'caballero', 'pirata', 'chef',
]);
export const esFigura = (id: string) => GENTE.has(id.replace(' en juego', ''));
export const hojaDe = (modelo: string) => `${import.meta.env.BASE_URL}figuras/${modelo}.webp`;
export const fotoDe = (modelo: string) => `${import.meta.env.BASE_URL}figuras/${modelo}-foto.webp`;

const listas = new Map<string, HTMLImageElement>();
export function imagen(url: string): HTMLImageElement | null {
  let i = listas.get(url);
  if (!i) { i = new Image(); i.src = url; listas.set(url, i); }
  return i.complete && i.naturalWidth ? i : null;
}
/** Dibuja un cuadro con los pies en `y`. `alto` es la estatura del personaje. */
export function pintaCuadro(c: CanvasRenderingContext2D, url: string, fila: number, cuadro: number, x: number, y: number, alto: number, o: { giro?: number; voltear?: boolean; sx?: number; sy?: number; /** Celda entre estatura. */ aire?: number } = {}) {
  const im = imagen(url);
  if (!im) return false;
  const l = im.naturalWidth / CUADROS; const L = alto * (o.aire ?? AIRE); const i = ((Math.floor(cuadro) % CUADROS) + CUADROS) % CUADROS;
  c.save(); c.translate(x, y - alto / 2); if (o.giro) c.rotate(o.giro); c.translate(0, alto / 2); c.scale((o.voltear ? -1 : 1) * (o.sx ?? 1), o.sy ?? 1);
  c.drawImage(im, i * l, fila * l, l, l, -L / 2, -L * (1 - PISO), L, L);
  c.restore();
  return true;
}
/** Retrato fijo centrado en (x, y). */
export function pintaFoto(c: CanvasRenderingContext2D, modelo: string, x: number, y: number, lado: number, o: { giro?: number; voltear?: boolean; sx?: number; sy?: number } = {}) {
  const im = imagen(fotoDe(modelo));
  if (!im) return;
  c.save(); c.translate(x, y); if (o.giro) c.rotate(o.giro); c.scale((o.voltear ? -1 : 1) * (o.sx ?? 1), o.sy ?? 1);
  c.drawImage(im, -lado / 2, -lado / 2, lado, lado); c.restore();
}
