import { create } from 'zustand';
import { LECCIONES, UNIDADES, indiceDe, leccionesDeUnidad } from '../data/curriculo';
import { piezaPorId } from '../data/coleccion';
import { registrar } from './repaso';
import { almacen } from './almacen';
import type { Ajustes, EstadoGuardado, Perfil, Premio } from './tipos-estado';

const CLAVE = 'estado';
const id = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);

export const PREMIOS_SUGERIDOS: Omit<Premio, 'id'>[] = [
  { titulo: 'Un dulce o postre favorito', costo: 1, icono: 'dulce' },
  { titulo: 'Noche de película', costo: 2, icono: 'cine' },
  { titulo: 'Tu comida favorita', costo: 2, icono: 'pizza' },
  { titulo: 'Tarde de juegos con amigos', costo: 3, icono: 'amigos' },
  { titulo: 'Ir al parque por un helado', costo: 3, icono: 'helado' },
  { titulo: 'Un juguete nuevo', costo: 5, icono: 'juguete' },
];

export const inicial = (): EstadoGuardado => ({
  version: 1, perfiles: [], activo: null, canjes: [], pin: null,
  premios: PREMIOS_SUGERIDOS.map((p, i) => ({ ...p, id: `sugerido-${i}` })),
  ajustes: { voz: 1, efectos: 0.8, musica: 0.35, vibrar: true, nocturno: false, exploracion: false, sinMelodias: [] },
});

const nuevoPerfil = (d: Pick<Perfil, 'nombre' | 'avatar' | 'tema'>): Perfil => ({
  ...d, id: id(), mayusculas: true, lectura: 'unidad', plata: 0, oro: 0, lecciones: {}, unidadesOro: [], cuentos: [], dominio: {}, reloj: 0, coleccion: [], regalos: [], armados: [], pelaje: 0, misiones: {}, medallas: {}, examenes: {},
});
/** Plata extra al terminar un cuento o un mundo, una sola vez cada uno. */
export const REGALO = { cuento: 2, mundo: 3, mision: 3 };
/** Plata al día por repetir misiones: anima a practicar sin que sustituya a leer. */
export const EXTRA_DIARIO = 3;
const hoy = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
/** Entrega los regalos pendientes. También alcanza a quien ya había terminado cuentos antes de que existieran. */
function regala(p: Perfil): Perfil {
  const ya = new Set(p.regalos ?? []); let plata = p.plata;
  for (const [k, ns] of [['cuento', p.cuentos], ['mundo', p.unidadesOro]] as const) for (const n of ns) if (!ya.has(`${k}-${n}`)) { ya.add(`${k}-${n}`); plata += REGALO[k]; }
  return ya.size === (p.regalos ?? []).length ? p : { ...p, plata, regalos: [...ya] };
}

/** Repara guardados parciales o de versiones anteriores sin perder datos. */
export function normalizar(crudo: unknown): EstadoGuardado {
  const b = inicial();
  if (!crudo || typeof crudo !== 'object') return b;
  const x = crudo as Partial<EstadoGuardado>;
  const perfiles = Array.isArray(x.perfiles) ? x.perfiles.map((p) => regala({ ...nuevoPerfil({ nombre: 'Aprendiz', avatar: 'mago', tema: 'carros' }), ...p })) : [];
  return {
    version: 1, perfiles,
    activo: perfiles.some((p) => p.id === x.activo) ? x.activo! : (perfiles[0]?.id ?? null),
    premios: Array.isArray(x.premios) ? x.premios : b.premios,
    canjes: Array.isArray(x.canjes) ? x.canjes : [],
    pin: typeof x.pin === 'string' ? x.pin : null,
    ajustes: { ...b.ajustes, ...x.ajustes },
  };
}

export interface ResultadoLeccion { plata: number; oro: number; unidadCompleta: number | null }

interface Acciones {
  listo: boolean;
  cargar(): Promise<void>;
  crearPerfil(d: Pick<Perfil, 'nombre' | 'avatar' | 'tema'>): void;
  elegirPerfil(id: string): void;
  borrarPerfil(id: string): void;
  cambiarPerfil(cambios: Partial<Perfil>, id?: string): void;
  anotar(claves: string[], alPrimero: boolean): void;
  completarLeccion(leccion: string): ResultadoLeccion;
  /** Devuelve la plata ganada: solo la primera vez. */
  completarCuento(unidad: number): number;
  /** Devuelve la plata ganada: 3 la primera vez y 1 al repetir, con tope diario. */
  completarMision(mision: string): number;
  /** Anota el resultado; devuelve si ganó medalla y si es la primera (que además trae una moneda de oro). */
  calificar(examen: string, aciertos: number, aprobado: boolean): { medalla: boolean; oro: number };
  comprarPieza(pieza: string): boolean;
  guardarPremio(p: Omit<Premio, 'id'> & { id?: string }): void;
  borrarPremio(id: string): void;
  canjear(premio: string): boolean;
  borrarCanje(id: string): void;
  ajustar(a: Partial<Ajustes>): void;
  ponerPin(pin: string): Promise<void>;
}

export const useEstado = create<EstadoGuardado & Acciones>()((set, get) => {
  const editar = (f: (p: Perfil) => Partial<Perfil>, pid = get().activo) =>
    set((s) => ({ perfiles: s.perfiles.map((p) => (p.id === pid ? { ...p, ...f(p) } : p)) }));
  return {
    ...inicial(),
    listo: false,
    async cargar() {
      let datos: EstadoGuardado = inicial();
      try {
        const t = await almacen.leer(CLAVE);
        if (t) datos = normalizar(JSON.parse(t));
      } catch (err) {
        console.warn('No se pudo leer el progreso guardado', err);
      }
      set({ ...datos, listo: true });
    },
    crearPerfil(d) {
      const p = nuevoPerfil(d);
      set((s) => ({ perfiles: [...s.perfiles, p], activo: p.id }));
    },
    elegirPerfil: (pid) => set({ activo: pid }),
    borrarPerfil: (pid) => set((s) => {
      const perfiles = s.perfiles.filter((p) => p.id !== pid);
      return { perfiles, activo: s.activo === pid ? (perfiles[0]?.id ?? null) : s.activo };
    }),
    cambiarPerfil: (c, pid) => editar(() => c, pid),
    anotar: (claves, alPrimero) => editar((p) => {
      const dominio = { ...p.dominio };
      new Set(claves).forEach((k) => (dominio[k] = registrar(dominio[k], alPrimero, p.reloj)));
      return { dominio };
    }),
    completarLeccion(lid) {
      const p = perfilActivo(get());
      const l = LECCIONES[indiceDe(lid)];
      if (!p || !l) return { plata: 0, oro: 0, unidadCompleta: null };
      const lecciones = { ...p.lecciones, [lid]: { veces: (p.lecciones[lid]?.veces ?? 0) + 1, fecha: new Date().toISOString() } };
      const completa = !p.unidadesOro.includes(l.unidad) && leccionesDeUnidad(l.unidad).every((x) => lecciones[x.id]);
      editar(() => regala({
        ...p, lecciones, reloj: p.reloj + 1, plata: p.plata + 1, oro: p.oro + (completa ? 1 : 0),
        unidadesOro: completa ? [...p.unidadesOro, l.unidad] : p.unidadesOro,
      }));
      return { plata: completa ? 1 + REGALO.mundo : 1, oro: completa ? 1 : 0, unidadCompleta: completa ? l.unidad : null };
    },
    completarCuento(u) {
      const p = perfilActivo(get());
      if (!p || p.cuentos.includes(u)) return 0;
      editar((q) => regala({ ...q, cuentos: [...q.cuentos, u] }));
      return REGALO.cuento;
    },
    completarMision(m) {
      const p = perfilActivo(get()); if (!p) return 0;
      const veces = p.misiones?.[m] ?? 0; const extra = p.extra?.dia === hoy() ? p.extra : { dia: hoy(), n: 0 };
      const plata = !veces ? REGALO.mision : extra.n < EXTRA_DIARIO ? 1 : 0;
      editar(() => ({ plata: p.plata + plata, misiones: { ...p.misiones, [m]: veces + 1 }, extra: veces && plata ? { ...extra, n: extra.n + 1 } : extra }));
      return plata;
    },
    calificar(id, aciertos, aprobado) {
      const p = perfilActivo(get()); if (!p) return { medalla: false, oro: 0 };
      const fecha = new Date().toISOString(); const ya = p.medallas?.[id]; const oro = aprobado && !ya ? 1 : 0;
      editar(() => ({ oro: p.oro + oro, examenes: { ...p.examenes, [id]: { fecha, aciertos, veces: (p.examenes?.[id]?.veces ?? 0) + 1 } }, medallas: aprobado ? { ...p.medallas, [id]: { fecha: ya?.fecha ?? fecha, aciertos: Math.max(aciertos, ya?.aciertos ?? 0) } } : p.medallas }));
      return { medalla: aprobado, oro };
    },
    comprarPieza(pid) {
      const p = perfilActivo(get());
      const z = piezaPorId(pid);
      if (!p || !z || p.coleccion.includes(pid) || p.plata < z.costo) return false;
      editar(() => ({ plata: p.plata - z.costo, coleccion: [...p.coleccion, pid] }));
      return true;
    },
    guardarPremio: (p) => set((s) => {
      const limpio = { ...p, titulo: p.titulo.trim().slice(0, 60) || 'Premio sorpresa', costo: Math.min(99, Math.max(1, Math.round(p.costo) || 1)) };
      return p.id && s.premios.some((x) => x.id === p.id)
        ? { premios: s.premios.map((x) => (x.id === p.id ? { ...limpio, id: x.id } : x)) }
        : { premios: [...s.premios, { ...limpio, id: id() }] };
    }),
    borrarPremio: (pid) => set((s) => ({ premios: s.premios.filter((p) => p.id !== pid) })),
    canjear(premio) {
      const s = get();
      const p = perfilActivo(s);
      const x = s.premios.find((q) => q.id === premio);
      if (!p || !x || p.oro < x.costo) return false;
      editar(() => ({ oro: p.oro - x.costo }));
      set((q) => ({ canjes: [{ id: id(), titulo: x.titulo, costo: x.costo, icono: x.icono, foto: x.foto, perfil: p.nombre, fecha: new Date().toISOString() }, ...q.canjes] }));
      return true;
    },
    borrarCanje: (cid) => set((s) => ({ canjes: s.canjes.filter((c) => c.id !== cid) })),
    ajustar: (a) => set((s) => ({ ajustes: { ...s.ajustes, ...a } })),
    async ponerPin(pin) { set({ pin: await cifrar(pin) }); },
  };
});

export const perfilActivo = (s: Pick<EstadoGuardado, 'perfiles' | 'activo'>) => s.perfiles.find((p) => p.id === s.activo) ?? null;
export const usePerfil = () => useEstado(perfilActivo);

/** Lección desbloqueada: la anterior ya se completó, o el Modo Exploración está activo. */
export function abierta(p: Perfil, lid: string, exploracion: boolean): boolean {
  const i = indiceDe(lid);
  return exploracion || i === 0 || !!p.lecciones[lid] || !!p.lecciones[LECCIONES[i - 1].id];
}
export const unidadAbierta = (p: Perfil, n: number, exploracion: boolean) => abierta(p, leccionesDeUnidad(n)[0].id, exploracion);
/** La primera pendiente después de la más avanzada; así las lecciones nuevas de mundos ya terminados no regresan a nadie. */
export const siguienteLeccion = (p: Perfil) => {
  let ultima = -1; LECCIONES.forEach((l, i) => { if (p.lecciones[l.id]) ultima = i; });
  return LECCIONES.slice(ultima + 1).find((l) => !p.lecciones[l.id]) ?? LECCIONES.find((l) => !p.lecciones[l.id]) ?? null;
};
export const progresoUnidad = (p: Perfil, n: number) => {
  const ls = leccionesDeUnidad(n);
  return { hechas: ls.filter((l) => p.lecciones[l.id]).length, total: ls.length };
};
export const cuentoAbierto = (p: Perfil, n: number, exploracion: boolean) => exploracion || p.unidadesOro.includes(n);
export const TOTAL_UNIDADES = UNIDADES.length;

/** Lectura automática al aparecer: Unidades 1 a 3, salvo que los papás cambien el modo. */
export const leeSola = (p: Perfil, unidad: number) => p.lectura === 'siempre' || (p.lectura === 'unidad' && unidad <= 3);

// ── PIN ──
export async function cifrar(pin: string): Promise<string> {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`aprendiz-de-mago:${pin}`));
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
}
export const pinCorrecto = async (pin: string) => (await cifrar(pin)) === useEstado.getState().pin;

// ── Fotos de premios: aparte, para no reescribirlas en cada guardado ──
export async function guardarFoto(dataUrl: string): Promise<string> {
  const k = `foto-${id()}`;
  await almacen.escribir(k, dataUrl);
  return k;
}
export const leerFoto = (k: string) => almacen.leer(k);
/** Borra una foto solo si ya no la usa ningún premio ni el historial. */
export async function limpiarFoto(k: string | undefined): Promise<void> {
  const s = useEstado.getState();
  if (k && !s.premios.some((p) => p.foto === k) && !s.canjes.some((c) => c.foto === k)) await almacen.borrar(k);
}

// ── Guardado automático ──
let reloj: ReturnType<typeof setTimeout> | undefined;
export async function guardarYa(): Promise<void> {
  clearTimeout(reloj);
  reloj = undefined;
  const { version, perfiles, activo, premios, canjes, pin, ajustes, listo } = useEstado.getState();
  if (!listo) return;
  await almacen.escribir(CLAVE, JSON.stringify({ version, perfiles, activo, premios, canjes, pin, ajustes }));
}
useEstado.subscribe((s) => {
  if (!s.listo) return;
  clearTimeout(reloj);
  reloj = setTimeout(() => void guardarYa().catch((e) => console.warn('No se pudo guardar', e)), 250);
});
