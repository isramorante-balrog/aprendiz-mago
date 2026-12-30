import { elegidas, siguiente, type Ambiente } from '../data/musica';
import { useEstado } from '../core/estado';
import { alCambiarSuenio, audio, canal } from './motor';

/**
 * La orquesta: toca las melodías de `data/musica` desde el archivo, sin
 * cargarlas enteras en memoria, y pasa de una a otra con un fundido.
 */
interface Atril { el: HTMLAudioElement; g: GainNode; id: string; toca: boolean }
/** Menos presencia mientras se lee; más cuando se juega. */
const FUERZA: Record<Ambiente, number> = { mapa: 1, leccion: 0.5, accion: 0.85, museo: 0.9, cuento: 0.6, duelo: 1, fiesta: 1 };
const FUNDIDO = 0.9;

const atriles: Atril[] = [];
let vivo: Atril | null = null;
let ambiente: Ambiente | null = null;
let recientes: string[] = [];
let prueba = false;
let despierto = true;
/** Dónde se quedó cada ambiente, para retomarlo en vez de empezar de cero. */
const quedo = new Map<Ambiente, { id: string; t: number }>();

function atril(): Atril | null {
  const c = audio();
  if (!c) return null;
  const libre = atriles.find((a) => a !== vivo);
  if (atriles.length >= 2 && libre) return libre;
  const el = new Audio();
  el.preload = 'auto';
  const g = c.createGain();
  g.gain.value = 0;
  c.createMediaElementSource(el).connect(g).connect(canal('musica'));
  const a: Atril = { el, g, id: '', toca: false };
  el.addEventListener('ended', () => { if (a === vivo && a.toca) { a.toca = false; otra(); } });
  atriles.push(a);
  return a;
}
function arranca(a: Atril) {
  if (!a.toca || !despierto) return;
  // Antes del primer toque se niega: `despertar` lo vuelve a intentar
  void a.el.play().catch(() => undefined);
}
function calla(a: Atril, seg = FUNDIDO) {
  const c = audio();
  a.toca = false;
  if (c) a.g.gain.setTargetAtTime(0, c.currentTime, seg / 3);
  setTimeout(() => { if (!a.toca) a.el.pause(); }, seg * 1000 + 60);
}
function pon(id: string, desde = 0) {
  const antes = vivo;
  if (antes) calla(antes);
  const a = atril();
  const c = audio();
  if (!a || !c) return;
  vivo = a;
  recientes = [...recientes.filter((x) => x !== id), id].slice(-8);
  a.id = id;
  a.toca = true;
  a.el.src = `${import.meta.env.BASE_URL}musica/${id}.ogg`;
  a.el.currentTime = desde;
  a.g.gain.cancelScheduledValues(c.currentTime);
  a.g.gain.setTargetAtTime(ambiente ? FUERZA[ambiente] : 1, c.currentTime + (antes ? 0.25 : 0), antes ? FUNDIDO / 3 : 0.15);
  arranca(a);
}
const lista = (a: Ambiente) => elegidas(a, useEstado.getState().ajustes.sinMelodias);
function otra() { if (ambiente) pon(siguiente(lista(ambiente), recientes)); else { prueba = false; vivo = null; } }

/** Cambia el ambiente. Si lo que suena también le va al nuevo, sigue sin cortarse. */
export function musica(p: Ambiente | null) {
  if (p === ambiente && !prueba) return;
  if (ambiente && vivo?.toca) quedo.set(ambiente, { id: vivo.id, t: vivo.el.currentTime });
  ambiente = p;
  prueba = false;
  if (!p) { if (vivo) calla(vivo, 0.5); vivo = null; return; }
  const c = audio();
  if (vivo?.toca && c && lista(p).includes(vivo.id)) { vivo.g.gain.setTargetAtTime(FUERZA[p], c.currentTime, 0.4); return; }
  const q = quedo.get(p);
  quedo.delete(p);
  if (q && p === 'leccion' && lista(p).includes(q.id)) pon(q.id, q.t); else pon(siguiente(lista(p), recientes));
}
/** Los papás escuchan una melodía suelta; `null` la detiene. */
export function escuchar(id: string | null, alAcabar?: () => void) {
  if (!id) { if (vivo) calla(vivo, 0.3); vivo = null; prueba = false; return; }
  prueba = true;
  pon(id);
  if (vivo && alAcabar) vivo.el.addEventListener('ended', alAcabar, { once: true });
}
export const loQueSuena = () => (vivo?.toca ? vivo.id : null);

alCambiarSuenio((si) => {
  despierto = !si;
  for (const a of atriles) if (si) a.el.pause(); else if (a.toca && a.el.paused) arranca(a);
});
if (import.meta.env.DEV) Object.assign(globalThis, { __musica: () => ({ ambiente, id: vivo?.id, t: vivo?.el.currentTime, pausa: vivo?.el.paused, g: vivo?.g.gain.value }) });
