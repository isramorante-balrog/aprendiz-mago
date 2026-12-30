/** Contexto de audio compartido con canales separados de voz, efectos y música. */
let ctx: AudioContext | null = null;
let gEfectos: GainNode, gMusica: GainNode, gVoz: GainNode;
const vol = { voz: 1, efectos: 0.8, musica: 0.35 };
let agachada = 1;

let mudo = false;
/** Ejecuta algo sin que suene ni vibre: sirve para preparar una escena antes de mostrarla. */
export function enSilencio(f: () => void) { mudo = true; try { f(); } finally { mudo = false; } }
export const callado = () => mudo;

export function audio(): AudioContext | null {
  if (mudo) return null;
  if (ctx) return ctx;
  const AC = globalThis.AudioContext;
  if (!AC) return null;
  ctx = new AC({ latencyHint: 'interactive' });
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -14;
  comp.ratio.value = 5;
  comp.attack.value = 0.004;
  comp.release.value = 0.18;
  comp.connect(ctx.destination);
  [gEfectos, gMusica, gVoz] = [0, 1, 2].map(() => {
    const g = ctx!.createGain();
    g.connect(comp);
    return g;
  });
  aplicar();
  return ctx;
}
function aplicar() {
  if (!ctx) return;
  const t = ctx.currentTime;
  gEfectos.gain.setTargetAtTime(vol.efectos * 0.8, t, 0.02);
  gMusica.gain.setTargetAtTime(vol.musica * 0.5 * agachada, t, 0.12);
  gVoz.gain.setTargetAtTime(vol.voz, t, 0.02);
}
export function volumenes(v: Partial<typeof vol>) { Object.assign(vol, v); aplicar(); }
export const volumenVoz = () => vol.voz;
/** Baja la música mientras alguien habla. */
export function agachar(si: boolean) { agachada = si ? 0.35 : 1; aplicar(); }
export const canal = (c: 'efectos' | 'musica' | 'voz') => (c === 'efectos' ? gEfectos : c === 'musica' ? gMusica : gVoz);
const oyentes = new Set<(dormido: boolean) => void>();
/** Avisa cuando la app se duerme o despierta: quien toca desde un archivo debe pausarlo. */
export const alCambiarSuenio = (f: (dormido: boolean) => void) => { oyentes.add(f); };
/** Los navegadores solo permiten sonar tras un toque. */
export function despertar() {
  const c = audio();
  if (c && c.state !== 'running') void c.resume().catch(() => undefined);
  oyentes.forEach((f) => f(false));
}
export function dormir() {
  if (ctx?.state === 'running') void ctx.suspend().catch(() => undefined);
  oyentes.forEach((f) => f(true));
}
