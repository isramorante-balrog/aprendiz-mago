/** Nombre del modelo 3D de cada personaje que puede elegir el niño. */
const ROBOTS: Record<string, string> = { robot: 'robot0', 'robot dorado': 'robot6', robotina: 'robot4', 'robot espacial': 'robot9' };
const TRES: Record<string, string> = { ...ROBOTS, dragón: 'dragon' };
export const modeloDe = (avatar: string) => TRES[avatar] ?? avatar.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ /g, '-');
