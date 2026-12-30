import { useEffect, useState } from 'react';

export function useVentana() {
  const [v, set] = useState({ w: innerWidth, h: innerHeight });
  useEffect(() => { const f = () => set({ w: innerWidth, h: innerHeight }); addEventListener('resize', f); return () => removeEventListener('resize', f); }, []);
  return { ...v, vertical: v.h > v.w };
}
export const AVATARES = ['mago', 'niña', 'niño', 'astronauta', 'caballero', 'princesa', 'robot', 'dinosaurio', 'dragón', 'unicornio', 'gato', 'tigre'];
export const fecha = (iso: string) => new Date(iso).toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' });
