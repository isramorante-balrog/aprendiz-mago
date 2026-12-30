import { Capacitor } from '@capacitor/core';
import { create } from 'zustand';
import { TextToSpeech } from '@capacitor-community/text-to-speech';
import type { Dicho } from '../core/retos';
import VOCES from '../data/voces.json';
import { agachar, audio, canal, volumenVoz } from './motor';

/**
 * La voz de la app.
 *
 * Todas las frases vienen grabadas (ver `scripts/voces`), así suenan igual en
 * cualquier teléfono y sin internet. La voz del sistema solo lee lo que nadie
 * pudo grabar antes: los premios que escriben los papás.
 */
const { frases, sonidos } = VOCES as { frases: Record<string, string>; sonidos: Record<string, string> };
/** Igual que `clave` en `scripts/voces/grabar.py`. */
export const clave = (t: string) => t.trim().toLowerCase().replace(/\s+/g, ' ').replace(/[.:,;]+$/, '');
export const tieneVoz = (t: string) => clave(t) in frases || clave(t) in sonidos;

/** `si` es verdadero mientras suena la voz: mueve la boca del Compañero Mago. */
export const useHabla = create(() => ({ si: false }));
const espera = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

// ── Clips grabados ──
const TOPE = 160;
const guardados = new Map<string, Promise<AudioBuffer | null>>();
function cargar(id: string): Promise<AudioBuffer | null> {
  const c = audio();
  if (!c) return Promise.resolve(null);
  let b = guardados.get(id);
  if (b) guardados.delete(id);
  else {
    b = fetch(`${import.meta.env.BASE_URL}voz/${id}.ogg`).then((r) => r.arrayBuffer()).then((x) => c.decodeAudioData(x)).catch(() => { guardados.delete(id); return null; });
    if (guardados.size >= TOPE) guardados.delete(guardados.keys().next().value!);
  }
  guardados.set(id, b);
  return b;
}
const idDe = (d: Dicho): string | undefined => {
  if ('fon' in d) return sonidos[d.fon];
  if (!('voz' in d)) return undefined;
  const k = clave(d.voz);
  // Una vocal suelta siempre se dice larga: «eee»
  return (k.length === 1 ? sonidos[k.normalize('NFD')[0]] : undefined) ?? frases[k];
};
/** Deja listos los clips que están por decirse. */
export const prepararFrases = (ds: Dicho[]) => ds.forEach((d) => { const id = idDe(d); if (id) void cargar(id); });

interface Sonando { fuente: AudioBufferSourceNode; volumen: GainNode; acaba: number }
let sonando: Sonando | null = null;
/** Baja el volumen en un instante en lugar de cortar de tajo. */
function desvanecer(seg: number) {
  const c = audio();
  if (sonando && c) {
    sonando.volumen.gain.setTargetAtTime(0, c.currentTime, seg / 3);
    sonando.fuente.stop(c.currentTime + seg);
  }
  sonando = null;
}
async function tocar(id: string, sigue: () => boolean): Promise<boolean> {
  const c = audio();
  const b = await cargar(id);
  if (!c || !b) return false;
  if (!sigue()) return true;
  // Antes del primer toque los navegadores no dejan sonar: no se espera en vano
  if (c.state !== 'running') await Promise.race([c.resume().catch(() => undefined), espera(400)]);
  if (!sigue()) return true;
  const fuente = c.createBufferSource();
  const volumen = c.createGain();
  fuente.buffer = b;
  fuente.connect(volumen).connect(canal('voz'));
  const mio = { fuente, volumen, acaba: performance.now() + b.duration * 1000 };
  sonando = mio;
  await Promise.race([new Promise<void>((ok) => { fuente.onended = () => ok(); fuente.start(); }), espera(b.duration * 1000 + 400)]);
  if (sonando === mio) sonando = null;
  return true;
}

// ── Voz del sistema, solo para textos escritos por los papás ──
const PREFERIDAS = ['es-MX', 'es-US', 'es-419', 'es-ES', 'es'];
export const elegirIdioma = (disponibles: string[]): string | null => {
  const norm = disponibles.map((x) => ({ x, n: x.replace('_', '-').toLowerCase() }));
  for (const p of PREFERIDAS) {
    const q = p.toLowerCase();
    const e = norm.find(({ n }) => n === q) ?? (p === 'es' ? norm.find(({ n }) => n.startsWith('es')) : undefined);
    if (e) return e.x;
  }
  return null;
};
let leyendo = false;
async function leerSistema(texto: string): Promise<void> {
  const volume = volumenVoz();
  const limite = espera(2500 + texto.length * 150);
  leyendo = true;
  try {
    if (Capacitor.isNativePlatform()) {
      const lang = elegirIdioma((await TextToSpeech.getSupportedLanguages()).languages);
      if (lang) await Promise.race([TextToSpeech.speak({ text: texto, lang, rate: 0.9, pitch: 1.08, volume, category: 'playback' }), limite]);
      return;
    }
    const s = globalThis.speechSynthesis;
    const lang = s && elegirIdioma(s.getVoices().map((v) => v.lang));
    if (!lang) return;
    await Promise.race([limite, new Promise<void>((ok) => {
      const u = new SpeechSynthesisUtterance(texto);
      Object.assign(u, { lang, rate: 0.9, pitch: 1.08, volume, voice: s.getVoices().find((v) => v.lang === lang) ?? null, onend: () => ok(), onerror: () => ok() });
      s.speak(u);
    })]);
  } catch { /* sin voz del sistema la app sigue */ } finally { leyendo = false; }
}
function callarSistema() {
  if (!leyendo) return;
  if (Capacitor.isNativePlatform()) void TextToSpeech.stop().catch(() => undefined);
  else globalThis.speechSynthesis?.cancel();
}

// ── Turnos ──
let turno = 0;
let actual: Promise<void> = Promise.resolve();
/** Frase de la pantalla anterior que todavía tiene derecho a terminar. */
let protegida: Promise<void> | null = null;
/** Última petición: si llega otra mientras se espera, la anterior ya no se dice. */
let pedido = 0;
let hablando = 0;
const LARGO = 3000;

function cortar(seg = 0.07) {
  turno++;
  desvanecer(seg);
  callarSistema();
  agachar(false);
  useHabla.setState({ si: false });
}
export const callar = () => { pedido++; protegida = null; cortar(); };
/**
 * Al cambiar de pantalla, lo que se está diciendo termina de decirse y la
 * pantalla nueva espera su turno, también si el clip apenas se estaba cargando.
 * Si falta mucho, se desvanece con suavidad.
 */
export function dejarTerminar() {
  if (!hablando) return;
  if (sonando && sonando.acaba - performance.now() > LARGO) return cortar(0.35);
  const mia = (protegida = Promise.race([actual, espera(LARGO)]).then(() => { if (protegida === mia) protegida = null; }));
}

/**
 * Dice una secuencia de frases, sonidos y pausas; interrumpe lo que sonaba.
 * Con `tras`, espera a que termine la frase anterior si le falta poco.
 */
export function decir(que: string | Dicho[], tras = false): Promise<void> {
  const partes: Dicho[] = (typeof que === 'string' ? [{ voz: que }] : que).filter((p) => !('voz' in p) || /[a-záéíóúñü0-9]/i.test(p.voz));
  prepararFrases(partes);
  const yo = ++pedido;
  const previa = protegida;
  const falta = tras && sonando ? sonando.acaba - performance.now() + 60 : 0;
  if (!previa) { if (falta <= 0 || falta > LARGO) cortar(); else turno++; }
  let mio = turno;
  const sigue = () => mio === turno && yo === pedido;
  return (actual = (async () => {
    if (previa) { await previa; if (yo !== pedido) return; cortar(); mio = turno; await espera(60); } else if (falta > 0 && falta <= LARGO) await espera(falta);
    if (!sigue()) return;
    hablando++;
    agachar(true);
    useHabla.setState({ si: true });
    try {
      for (const [i, p] of partes.entries()) {
        if (mio !== turno) return;
        if ('pausa' in p) { await espera(p.pausa); continue; }
        const id = idDe(p);
        const vigente = () => mio === turno;
        if (volumenVoz() <= 0.01) await espera(700);
        else if (!id || !(await tocar(id, vigente))) {
          const texto = 'voz' in p ? p.voz : p.fon;
          if (import.meta.env.DEV && !id) (((globalThis as Record<string, unknown>).__sinVoz ??= []) as string[]).push(texto);
          if (vigente()) await leerSistema(texto);
        }
        // Un respiro entre frase y frase
        if (vigente() && i < partes.length - 1 && !('pausa' in partes[i + 1])) await espera(90);
      }
    } finally {
      hablando--;
      if (mio === turno) { agachar(false); useHabla.setState({ si: false }); }
    }
  })());
}
/** Se cumple cuando la voz queda en silencio. */
export const alCallar = () => actual;
