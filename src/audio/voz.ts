import { Capacitor } from '@capacitor/core';
import { create } from 'zustand';
import { TextToSpeech } from '@capacitor-community/text-to-speech';
import type { Dicho } from '../core/retos';
import { useEstado } from '../core/estado';
import { agachar, audio, canal, volumenVoz } from './motor';
import { FS, generarFonema, TIENE_FONEMA } from './fonemas';

/** Español de México primero; luego el latino de Google, España y cualquier otro. */
const PREFERIDAS = ['es-MX', 'es-US', 'es-419', 'es-ES', 'es'];
const VOCALES = 'aeiou';
/** Cómo escribir cada fonema para que lo diga la voz del teléfono (ajuste opcional de los papás). */
const ESCRITO: Record<string, string> = { m: 'mmm', n: 'nnn', s: 'sss', f: 'fff', l: 'lll', rr: 'rrr', r: 'ere', j: 'jjj', ñ: 'ñe', ch: 'che', y: 'ye', b: 'be', d: 'de', g: 'gue', p: 'pe', t: 'te', k: 'ke', w: 'ua', x: 'equis' };
/** Sílabas que algunos motores leen como abreviatura («dra» = «doctora»). */
const SIN_ABREVIAR: Record<string, string> = { dra: 'drá', pra: 'prá', gra: 'grá', el: 'él', us: 'ús', cm: 'ce eme', il: 'íl', ol: 'ól', ur: 'úr', ir: 'ír', ar: 'ár', al: 'ál', pag: 'pág' };

export const elegirIdioma = (disponibles: string[]): string | null => {
  const norm = disponibles.map((x) => ({ x, n: x.replace('_', '-').toLowerCase() }));
  for (const p of PREFERIDAS) {
    const q = p.toLowerCase();
    const e = norm.find(({ n }) => n === q) ?? (p === 'es' ? norm.find(({ n }) => n.startsWith('es')) : undefined);
    if (e) return e.x;
  }
  return null;
};

/** `si` es verdadero mientras suena la voz: mueve la boca del Compañero Mago. */
export const useHabla = create(() => ({ si: false }));

type Motor = 'nativo' | 'web' | 'ninguno';
let motor: Motor = 'ninguno';
let idioma = 'es-MX';
let vozWeb: SpeechSynthesisVoice | null = null;
let turno = 0;
let preparada: Promise<Motor> | undefined;

function prepararWeb(): Promise<boolean> {
  const s = globalThis.speechSynthesis;
  if (!s) return Promise.resolve(false);
  const buscar = () => {
    const vs = s.getVoices();
    const l = elegirIdioma(vs.map((v) => v.lang));
    vozWeb = l ? (vs.find((v) => v.lang === l && v.localService) ?? vs.find((v) => v.lang === l) ?? null) : null;
    if (l) idioma = l;
    return !!vozWeb;
  };
  if (buscar()) return Promise.resolve(true);
  return new Promise((ok) => {
    const fin = () => ok(buscar());
    s.addEventListener('voiceschanged', fin, { once: true });
    setTimeout(fin, 1500);
  });
}
export function prepararVoz(): Promise<Motor> {
  preparada ??= (async () => {
    if (Capacitor.isNativePlatform()) {
      // El motor de voz de Android tarda en arrancar: se reintenta antes de rendirse.
      for (let i = 0; i < 4; i++) {
        try {
          const l = elegirIdioma((await TextToSpeech.getSupportedLanguages()).languages);
          if (l) { idioma = l; return (motor = 'nativo'); }
        } catch { /* aún no está listo */ }
        await espera(500);
      }
    }
    return (motor = (await prepararWeb()) ? 'web' : 'ninguno');
  })();
  return preparada;
}
export async function estadoVoz(reintentar = false) {
  if (reintentar) preparada = undefined;
  await prepararVoz();
  return { motor, idioma };
}
export const instalarVoz = () => (Capacitor.isNativePlatform() ? TextToSpeech.openInstall() : Promise.resolve());

const espera = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

async function hablar(texto: string, t: number): Promise<void> {
  const vol = volumenVoz();
  await prepararVoz();
  if (vol <= 0.01 || motor === 'ninguno') return espera(Math.min(1600, 220 + texto.length * 45));
  if (t !== turno) return;
  const rate = 0.88;
  const pitch = 1.08;
  const limite = espera(2500 + texto.length * 150);
  if (motor === 'nativo') {
    try {
      await Promise.race([TextToSpeech.speak({ text: texto, lang: idioma, rate, pitch, volume: vol, category: 'playback' }), limite]);
    } catch { /* se interrumpió para decir otra cosa */ }
    return;
  }
  await Promise.race([limite, new Promise<void>((ok) => {
    const u = new SpeechSynthesisUtterance(texto);
    u.lang = idioma;
    if (vozWeb) u.voice = vozWeb;
    u.rate = rate;
    u.pitch = pitch;
    u.volume = vol;
    u.onend = u.onerror = () => ok();
    speechSynthesis.speak(u);
  })]);
}

const buffers = new Map<string, AudioBuffer>();
let sonando: AudioBufferSourceNode | null = null;
async function fonema(k: string, t: number): Promise<void> {
  const modo = useEstado.getState().ajustes.fonemas;
  // Las vocales sí las pronuncian bien todas las voces en español.
  if (VOCALES.includes(k) && motor !== 'ninguno') return hablar(k, t);
  if (modo === 'voz' && motor !== 'ninguno') return hablar(ESCRITO[k] ?? k, t);
  const c = audio();
  if (!c || !TIENE_FONEMA(k)) return;
  let b = buffers.get(k);
  if (!b) {
    const datos = generarFonema(k);
    b = c.createBuffer(1, datos.length, FS);
    b.copyToChannel(datos as Float32Array<ArrayBuffer>, 0);
    buffers.set(k, b);
  }
  const s = c.createBufferSource();
  s.buffer = b;
  s.connect(canal('voz'));
  s.start();
  sonando = s;
  await espera(b.duration * 1000 + 60);
}

export function callar() {
  turno++;
  useHabla.setState({ si: false });
  agachar(false);
  try { sonando?.stop(); } catch { /* ya terminó */ }
  sonando = null;
  if (motor === 'nativo') void TextToSpeech.stop().catch(() => undefined);
  else globalThis.speechSynthesis?.cancel();
}
/** Dice una secuencia de voz, fonemas y pausas; interrumpe lo que estuviera sonando. */
export async function decir(que: string | Dicho[]): Promise<void> {
  callar();
  const mio = turno;
  const partes: Dicho[] = typeof que === 'string' ? [{ voz: que }] : que;
  agachar(true);
  useHabla.setState({ si: true });
  // Une frases contiguas para que la entonación sea natural.
  const juntas: Dicho[] = [];
  for (const p of partes) {
    const u = juntas.at(-1);
    if ('voz' in p && u && 'voz' in u) u.voz += /^[?!.,]/.test(p.voz) ? p.voz : ` ${p.voz}`;
    else juntas.push({ ...p });
  }
  for (const p of juntas) {
    if (mio !== turno) return;
    if ('voz' in p) { if (/[a-záéíóúñü]/i.test(p.voz)) await hablar(SIN_ABREVIAR[p.voz.toLowerCase()] ?? p.voz.toLowerCase(), mio); }
    else if ('fon' in p) await fonema(p.fon, mio);
    else await espera(p.pausa);
  }
  if (mio === turno) {
    agachar(false);
    useHabla.setState({ si: false });
  }
}
