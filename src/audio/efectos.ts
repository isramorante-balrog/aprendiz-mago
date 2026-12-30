import { audio, canal } from './motor';

/** Efectos de sonido sintetizados al vuelo con Web Audio: cero archivos. */
type Onda = OscillatorType;
let ruidoBuf: AudioBuffer | null = null;

function ruido(c: AudioContext): AudioBuffer {
  if (!ruidoBuf) {
    ruidoBuf = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
    const d = ruidoBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  return ruidoBuf;
}
/** Nota con envolvente; `f` puede deslizarse por varias frecuencias. */
function nota(f: number | number[], t0: number, d: number, v = 0.3, onda: Onda = 'sine', ataque = 0.005) {
  const c = audio();
  if (!c) return;
  const t = c.currentTime + t0;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = onda;
  const fs = Array.isArray(f) ? f : [f];
  o.frequency.setValueAtTime(fs[0], t);
  fs.slice(1).forEach((x, i) => o.frequency.exponentialRampToValueAtTime(Math.max(20, x), t + (d * (i + 1)) / (fs.length - 1)));
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(v, t + ataque);
  g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(g).connect(canal('efectos'));
  o.start(t);
  o.stop(t + d + 0.02);
}
/** Soplo de ruido filtrado; `f` puede barrer. */
function soplo(f: number | number[], t0: number, d: number, v = 0.3, tipo: BiquadFilterType = 'bandpass', q = 1, ataque = 0.005) {
  const c = audio();
  if (!c) return;
  const t = c.currentTime + t0;
  const s = c.createBufferSource();
  s.buffer = ruido(c);
  s.loop = true;
  const fl = c.createBiquadFilter();
  fl.type = tipo;
  fl.Q.value = q;
  const fs = Array.isArray(f) ? f : [f];
  fl.frequency.setValueAtTime(fs[0], t);
  fs.slice(1).forEach((x, i) => fl.frequency.exponentialRampToValueAtTime(x, t + (d * (i + 1)) / (fs.length - 1)));
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(v, t + ataque);
  g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  s.connect(fl).connect(g).connect(canal('efectos'));
  s.start(t, Math.random());
  s.stop(t + d + 0.02);
}
/** Golpe metálico: parciales inarmónicos. */
function metal(f: number, t0: number, d: number, v = 0.2, parciales = [1, 2.76, 5.4, 8.93]) {
  parciales.forEach((p, i) => nota(f * p, t0, d / (1 + i * 0.7), v / (1 + i * 1.2), 'sine', 0.002));
}
/** Motor: dientes de sierra con tremor y un filtro que abre al acelerar. */
function motor(fs: number[], d: number, v = 0.22, temblor = 22) {
  const c = audio();
  if (!c) return;
  const t = c.currentTime;
  const mez = c.createGain();
  const fl = c.createBiquadFilter();
  fl.type = 'lowpass';
  fl.frequency.setValueAtTime(fs[0] * 5, t);
  fl.frequency.linearRampToValueAtTime(Math.max(...fs) * 9, t + d * 0.6);
  mez.gain.setValueAtTime(0.0001, t);
  mez.gain.exponentialRampToValueAtTime(v, t + 0.06);
  mez.gain.setValueAtTime(v, t + d * 0.7);
  mez.gain.exponentialRampToValueAtTime(0.0001, t + d);
  const lfo = c.createOscillator();
  const lg = c.createGain();
  lfo.frequency.value = temblor;
  lg.gain.value = v * 0.45;
  lfo.connect(lg).connect(mez.gain);
  [1, 1.007, 0.5].forEach((m, i) => {
    const o = c.createOscillator();
    o.type = i === 2 ? 'square' : 'sawtooth';
    o.frequency.setValueAtTime(fs[0] * m, t);
    fs.slice(1).forEach((x, k) => o.frequency.exponentialRampToValueAtTime(x * m, t + (d * (k + 1)) / (fs.length - 1)));
    o.connect(fl);
    o.start(t);
    o.stop(t + d);
  });
  fl.connect(mez).connect(canal('efectos'));
  lfo.start(t);
  lfo.stop(t + d);
}
const PENTA = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.5, 1567.98];

/** Una nota de marimba, para tocar melodías. */
export function tono(f: number) { metal(f, 0, 0.9, 0.2, [1, 3.93, 9.2]); nota(f, 0, 0.55, 0.3, 'triangle', 0.003); nota(f / 2, 0, 0.4, 0.12); }

export const fx = {
  toque: () => { nota([520, 760], 0, 0.09, 0.22, 'sine'); soplo(2600, 0, 0.03, 0.08, 'highpass'); },
  boton: () => { nota([240, 420], 0, 0.1, 0.3, 'triangle'); nota(840, 0.03, 0.07, 0.1); },
  pop: () => { nota([380, 1150], 0, 0.085, 0.34, 'sine', 0.002); soplo(3200, 0.01, 0.05, 0.14, 'bandpass', 0.7); },
  toma: () => nota([330, 495], 0, 0.08, 0.2, 'triangle'),
  encaja: () => { nota([210, 150], 0, 0.08, 0.36, 'triangle', 0.002); metal(1240, 0.01, 0.16, 0.07); },
  suave: () => { nota([330, 262], 0, 0.2, 0.17, 'sine', 0.02); nota([262, 233], 0.12, 0.24, 0.13, 'sine', 0.02); },
  acierto: (n = 0) => { [0, 2, 4].forEach((k, i) => { nota(PENTA[Math.min(8, k + (n % 4))], i * 0.075, 0.42, 0.22, 'triangle'); nota(PENTA[Math.min(8, k + (n % 4))] * 2, i * 0.075, 0.25, 0.06); }); fx.chispas(0.12); },
  chispas: (t0 = 0) => { for (let i = 0; i < 7; i++) nota(1800 + Math.random() * 2600, t0 + i * 0.045, 0.16, 0.045); },
  trazo: (k = 0) => nota(PENTA[Math.floor(k * 8.99)], 0, 0.12, 0.1, 'triangle'),
  gota: () => nota([1400, 700], 0, 0.07, 0.08),
  plata: () => { metal(1760, 0, 0.7, 0.18, [1, 1.51, 2.76, 4.1]); metal(2349, 0.09, 0.9, 0.18, [1, 1.51, 2.76]); },
  oro: () => { [1318.5, 1567.98, 2093, 2637].forEach((f, i) => metal(f, i * 0.11, 1.3, 0.17, [1, 2, 3.01, 4.2])); nota(261.6, 0, 1.3, 0.16, 'triangle'); fx.chispas(0.45); },
  gastar: () => { for (let i = 0; i < 4; i++) metal(1500 + i * 220, i * 0.06, 0.25, 0.1); nota([440, 880], 0.24, 0.3, 0.18, 'triangle'); },
  desbloqueo: () => { soplo([400, 5200], 0, 0.6, 0.12, 'bandpass', 2, 0.3); [0, 2, 4, 5, 7].forEach((k, i) => nota(PENTA[k], 0.3 + i * 0.08, 0.5, 0.2, 'triangle')); metal(1046, 0.72, 0.9, 0.12); },
  // Taller y pista
  motor: () => motor([62, 84, 74], 1.1, 0.24, 17),
  turbo: () => { motor([110, 330, 520, 420], 1.35, 0.2, 38); soplo([500, 4200, 1600], 0, 1.2, 0.26, 'bandpass', 0.8, 0.12); nota([900, 2600], 0.05, 0.6, 0.05, 'sawtooth'); },
  pieza: () => { soplo([1200, 300], 0, 0.14, 0.24, 'lowpass'); metal(310, 0.1, 0.5, 0.26, [1, 2.41, 4.1, 6.3]); nota([120, 58], 0.1, 0.24, 0.4, 'sine', 0.002); [0.24, 0.31, 0.38].forEach((t) => soplo(4200, t, 0.03, 0.14, 'highpass')); },
  sirena: () => { for (let i = 0; i < 3; i++) nota([620, 930, 620], i * 0.42, 0.42, 0.07, 'triangle', 0.03); },
  excavar: () => { motor([54, 68, 50], 0.9, 0.2, 14); soplo([700, 240], 0.3, 0.5, 0.35, 'lowpass', 1, 0.08); },
  claxon: () => { [0, 0.2].forEach((t) => { nota(392, t, 0.15, 0.16, 'square'); nota(493.9, t, 0.15, 0.14, 'square'); }); },
  // Mecha y kaiju
  laser: () => { nota([2400, 180], 0, 0.38, 0.2, 'sawtooth', 0.002); nota([3600, 260], 0.03, 0.3, 0.1, 'square'); soplo([5000, 600], 0, 0.35, 0.12); },
  superlaser: () => { nota([110, 880], 0, 0.7, 0.18, 'sawtooth', 0.2); nota([1900, 1500, 1750, 1300], 0.7, 1.1, 0.17, 'sawtooth'); nota([953, 760, 880, 640], 0.7, 1.1, 0.17, 'square'); soplo([800, 3800, 900], 0.7, 1.2, 0.3, 'bandpass', 0.6, 0.05); },
  energia: () => { nota([90, 360], 0, 0.6, 0.2, 'sawtooth', 0.1); nota([180, 1440], 0.05, 0.55, 0.07, 'sine', 0.1); },
  boom: () => { nota([130, 34], 0, 0.7, 0.55, 'sine', 0.003); soplo([1600, 120], 0, 0.8, 0.45, 'lowpass', 0.8); },
  // Dinosaurios y dragones
  pisada: () => { nota([92, 36], 0, 0.3, 0.6, 'sine', 0.004); soplo([420, 90], 0, 0.22, 0.4, 'lowpass'); },
  crujido: () => { for (let i = 0; i < 6; i++) soplo(1500 + Math.random() * 2600, i * 0.045 + Math.random() * 0.02, 0.035, 0.3, 'bandpass', 3); },
  rugido: () => { const c = audio(); if (!c) return; motor([92, 168, 140, 58], 1.15, 0.3, 31); soplo([360, 1250, 700, 240], 0, 1.1, 0.42, 'bandpass', 1.4, 0.08); nota([180, 320, 90], 0, 1, 0.12, 'sawtooth', 0.06); },
  aliento: () => { soplo([300, 2400, 900], 0, 1, 0.4, 'bandpass', 0.7, 0.15); nota([140, 90], 0, 0.9, 0.12, 'sawtooth', 0.1); },
  aletazo: () => soplo([240, 900, 200], 0, 0.28, 0.34, 'bandpass', 1.1, 0.07),
  forja: () => { metal(880, 0, 0.9, 0.24, [1, 1.52, 2.44, 3.9, 5.2]); soplo(5200, 0, 0.05, 0.2, 'highpass'); },
  cofre: () => { for (let i = 0; i < 5; i++) nota([150 + i * 14, 120 + i * 14], i * 0.07, 0.06, 0.12, 'sawtooth'); [4, 5, 7, 8].forEach((k, i) => nota(PENTA[k], 0.4 + i * 0.09, 0.6, 0.18, 'triangle')); },
  // Espacio
  propulsor: () => { soplo([120, 900, 500], 0, 1.2, 0.5, 'lowpass', 0.8, 0.15); nota([50, 88, 70], 0, 1.1, 0.3, 'sawtooth', 0.12); },
  fiu: () => { soplo([400, 3600, 500], 0, 0.42, 0.24, 'bandpass', 2.2, 0.12); },
  pitido: () => { nota(1320, 0, 0.07, 0.1, 'square'); nota(1760, 0.1, 0.1, 0.1, 'square'); },
  boing: () => nota([180, 520, 240, 420, 300], 0, 0.42, 0.26, 'triangle'),
  campanitas: () => [8, 6, 7, 5].forEach((k, i) => metal(PENTA[k], i * 0.1, 0.8, 0.09, [1, 3.0, 5.2])),
  fanfarria: () => {
    const v = (f: number, t: number, d: number) => { nota(f, t, d, 0.12, 'sawtooth', 0.02); nota(f * 1.004, t, d, 0.1, 'square', 0.02); nota(f / 2, t, d, 0.14, 'triangle', 0.02); };
    [[392, 0, 0.14], [392, 0.15, 0.14], [392, 0.3, 0.14], [523.25, 0.45, 0.4], [466.2, 0.86, 0.2], [523.25, 1.07, 0.9]].forEach(([f, t, d]) => v(f, t, d));
    [659.25, 783.99].forEach((f) => v(f, 1.07, 0.9));
    [0, 0.45, 1.07].forEach((t) => { nota([110, 50], t, 0.25, 0.4, 'sine', 0.003); soplo(6000, t, 0.35, 0.1, 'highpass'); });
    fx.chispas(1.1);
    fx.chispas(1.4);
  },
};
export type Efecto = keyof typeof fx;
