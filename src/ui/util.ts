import { useEffect, useState } from 'react';

export function useVentana() {
  const [v, set] = useState({ w: innerWidth, h: innerHeight });
  useEffect(() => { const f = () => set({ w: innerWidth, h: innerHeight }); addEventListener('resize', f); return () => removeEventListener('resize', f); }, []);
  return { ...v, vertical: v.h > v.w };
}
export const AVATARES = [
  'mago', 'maga', 'niña', 'niño', 'princesa', 'superhéroe', 'superheroína', 'Capitán Cóndor', 'Guerrera Jaguar', 'Centella', 'Comandante Turbo', 'Súper Ajolote', 'Reina Marea', 'Búho Nocturno', 'Quetzal Veloz', 'Coloso Cuarzo', 'Gecko Trepador', 'futbolista', 'futbolista estrella', 'basquetbolista', 'robot', 'robot dorado', 'robotina', 'robot espacial',
  'sirena', 'hada', 'bailarina', 'gimnasta', 'tenista', 'karateca', 'ninja', 'piloto', 'astronauta', 'caballero', 'pirata', 'chef', 'dinosaurio', 'dragón', 'unicornio', 'gato', 'tigre', 'conejo',
];
export const fecha = (iso: string) => new Date(iso).toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' });
