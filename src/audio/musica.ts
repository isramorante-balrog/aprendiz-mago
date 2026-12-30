import { audio, canal } from './motor';

/** Cajita de música generativa: pocas notas, siempre consonantes y sin repetirse igual. */
export type Pieza = 'mapa' | 'leccion' | 'cuento' | 'museo';
const M: Record<Pieza, { bpm: number; acordes: number[][]; escala: number[]; densidad: number; onda: OscillatorType }> = {
  mapa: { bpm: 92, acordes: [[48, 55, 64], [45, 52, 60], [41, 48, 57], [43, 50, 59]], escala: [72, 74, 76, 79, 81, 84], densidad: 0.5, onda: 'triangle' },
  leccion: { bpm: 100, acordes: [[53, 60, 69], [50, 57, 65], [46, 53, 62], [48, 55, 64]], escala: [72, 74, 77, 79, 81], densidad: 0.26, onda: 'sine' },
  cuento: { bpm: 66, acordes: [[43, 50, 59], [48, 55, 64], [40, 47, 55], [50, 57, 66]], escala: [74, 76, 79, 81, 83, 86], densidad: 0.34, onda: 'sine' },
  museo: { bpm: 108, acordes: [[50, 57, 66], [47, 54, 62], [43, 50, 59], [45, 52, 61]], escala: [74, 76, 78, 81, 83, 86], densidad: 0.5, onda: 'triangle' },
};
const hz = (m: number) => 440 * 2 ** ((m - 69) / 12);
let timer: ReturnType<typeof setInterval> | undefined;
let actual: Pieza | null = null;
let paso = 0;
let proximo = 0;
let ultima = 2;

function tocar(c: AudioContext, m: number, t: number, d: number, v: number, onda: OscillatorType) {
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = onda;
  o.frequency.value = hz(m);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(v, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(g).connect(canal('musica'));
  o.start(t);
  o.stop(t + d + 0.02);
}
function agenda() {
  const c = audio();
  if (!c || !actual || c.state !== 'running') return;
  const p = M[actual];
  const corchea = 30 / p.bpm;
  if (proximo < c.currentTime) proximo = c.currentTime + 0.05;
  while (proximo < c.currentTime + 0.3) {
    const ac = p.acordes[Math.floor(paso / 8) % p.acordes.length];
    const k = paso % 8;
    if (k === 0) tocar(c, ac[0], proximo, corchea * 7, 0.34, 'triangle');
    if (k === 2 || k === 5) tocar(c, ac[1], proximo, corchea * 3, 0.15, 'sine');
    if (k === 3 || k === 6) tocar(c, ac[2], proximo, corchea * 3, 0.15, 'sine');
    if (Math.random() < p.densidad * (k % 2 ? 0.6 : 1.2)) {
      ultima = Math.max(0, Math.min(p.escala.length - 1, ultima + Math.floor(Math.random() * 5) - 2));
      tocar(c, p.escala[ultima], proximo, 0.9, 0.17, p.onda);
      tocar(c, p.escala[ultima] + 12, proximo, 0.5, 0.045, 'sine');
    }
    paso++;
    proximo += corchea;
  }
}
export function musica(p: Pieza | null) {
  if (p === actual) return;
  actual = p;
  paso = 0;
  clearInterval(timer);
  timer = p ? setInterval(agenda, 100) : undefined;
}
