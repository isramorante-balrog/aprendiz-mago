/**
 * Sintetizador de fonemas del español (fuente y filtro, estilo Klatt).
 *
 * Las voces del sistema deletrean «m» como «eme», así que las letras sueltas se
 * generan aquí con su sonido real («mmm»). Todo es matemática: no hay archivos.
 */
export const FS = 24000;

interface Tramo {
  /** Duración en segundos. */
  d: number;
  /** Intensidad de la voz (cuerdas vocales) al inicio y al final. */
  v?: [number, number];
  /** Formantes inicial y final. */
  f?: [number[], number[]];
  /** Anchos de banda. */
  b?: number[];
  /** Ruido de fricción: intensidad inicial y final, centros y ancho. */
  r?: [number, number];
  rc?: [centro: number, ancho: number, ganancia: number][];
  /** Vibración de la lengua (rr): golpes por segundo. */
  trino?: number;
}
const F0 = 205;
const NEUTRA = [480, 1500, 2600, 3700];
const nasal = (f: number[]): Tramo => ({ d: 0.72, v: [0.75, 0.7], f: [f, f], b: [70, 160, 260, 400] });
const oclusiva = (sonora: boolean, loc: number[], rc: Tramo['rc'], aire: number): Tramo[] => [
  sonora ? { d: 0.09, v: [0.16, 0.22], f: [[220, 900, 2200, 3300], [220, 900, 2200, 3300]], b: [80, 300, 400, 500] } : { d: 0.05 },
  { d: 0.014, r: [0.9, 0.5], rc },
  ...(aire ? [{ d: aire, r: [0.3, 0.08] as [number, number], rc: [[loc[1], 700, 0.7], [loc[2], 900, 0.5]] as Tramo['rc'] }] : []),
  { d: 0.13, v: [0.6, 0], f: [loc, NEUTRA] },
];
const FRIC = {
  s: [[5600, 1500, 1], [7800, 2200, 0.8]], f: [[1700, 2600, 0.3], [4200, 4200, 0.34], [7800, 4200, 0.36]],
  j: [[1350, 420, 1], [2700, 800, 0.55], [3900, 1200, 0.22]], ch: [[2900, 900, 1], [4300, 1500, 0.7]],
} satisfies Record<string, Tramo['rc']>;

const TABLA: Record<string, Tramo[]> = {
  a: [{ d: 0.5, v: [0.8, 0.7], f: [[850, 1450, 2800, 3900], [850, 1450, 2800, 3900]] }],
  e: [{ d: 0.5, v: [0.8, 0.7], f: [[500, 2200, 2900, 3950], [500, 2200, 2900, 3950]] }],
  i: [{ d: 0.5, v: [0.8, 0.7], f: [[310, 2700, 3300, 4100], [310, 2700, 3300, 4100]] }],
  o: [{ d: 0.5, v: [0.8, 0.7], f: [[530, 980, 2700, 3700], [530, 980, 2700, 3700]] }],
  u: [{ d: 0.5, v: [0.8, 0.7], f: [[350, 780, 2600, 3600], [350, 780, 2600, 3600]] }],
  m: [nasal([270, 1050, 2150, 3200])],
  n: [nasal([275, 1650, 2550, 3500])],
  ñ: [nasal([265, 2250, 2950, 3800]), { d: 0.09, v: [0.6, 0], f: [[290, 2350, 3000, 3900], NEUTRA] }],
  l: [{ d: 0.58, v: [0.75, 0.7], f: [[370, 1500, 2850, 3800], [370, 1500, 2850, 3800]], b: [70, 150, 220, 350] }],
  s: [{ d: 0.68, r: [0.62, 0.6], rc: FRIC.s }],
  f: [{ d: 0.62, r: [0.6, 0.56], rc: FRIC.f }],
  j: [{ d: 0.56, r: [0.7, 0.62], rc: FRIC.j }],
  ch: [{ d: 0.04 }, { d: 0.012, r: [1, 0.9], rc: FRIC.ch }, { d: 0.15, r: [0.8, 0.15], rc: FRIC.ch }, { d: 0.06, v: [0.25, 0], f: [[400, 1900, 2700, 3700], NEUTRA] }],
  rr: [{ d: 0.72, v: [0.8, 0.75], f: [[480, 1350, 2050, 3400], [480, 1350, 2050, 3400]], trino: 25 }],
  r: [{ d: 0.1, v: [0.45, 0.6], f: [NEUTRA, [450, 1500, 2300, 3500]] }, { d: 0.026, v: [0.1, 0.1], f: [[300, 1600, 2500, 3500], [300, 1600, 2500, 3500]] }, { d: 0.15, v: [0.65, 0], f: [[450, 1550, 2400, 3500], NEUTRA] }],
  y: [{ d: 0.36, v: [0.6, 0.6], f: [[290, 2350, 3050, 3950], [290, 2350, 3050, 3950]], r: [0.1, 0.12], rc: [[3300, 1300, 0.7]] }, { d: 0.12, v: [0.6, 0], f: [[310, 2300, 3000, 3900], NEUTRA] }],
  b: oclusiva(true, [320, 900, 2300, 3500], [[900, 900, 0.8]], 0),
  d: oclusiva(true, [320, 1750, 2750, 3700], [[3800, 1500, 0.7]], 0),
  g: oclusiva(true, [320, 1900, 2350, 3600], [[2000, 700, 0.9]], 0),
  p: oclusiva(false, [420, 950, 2300, 3500], [[900, 1000, 1.1]], 0.02),
  t: oclusiva(false, [420, 1750, 2750, 3700], [[4200, 1700, 1]], 0.022),
  k: oclusiva(false, [420, 1800, 2350, 3600], [[1900, 600, 1.2]], 0.035),
  w: [{ d: 0.2, v: [0.55, 0.7], f: [[320, 680, 2400, 3500], [320, 680, 2400, 3500]] }, { d: 0.17, v: [0.7, 0], f: [[320, 700, 2400, 3500], [600, 1300, 2600, 3700]] }],
};
TABLA.x = [...TABLA.k.slice(0, 3), { d: 0.03 }, { d: 0.4, r: [0.6, 0.5], rc: FRIC.s }];

/** Resonador digital de segundo orden. */
class Resonador {
  private y1 = 0;
  private y2 = 0;
  paso(x: number, f: number, bw: number): number {
    const c = -Math.exp((-2 * Math.PI * bw) / FS);
    const b = 2 * Math.exp((-Math.PI * bw) / FS) * Math.cos((2 * Math.PI * f) / FS);
    const y = (1 - b - c) * x + b * this.y1 + c * this.y2;
    this.y2 = this.y1;
    this.y1 = y;
    return y;
  }
}
/** Pasabanda normalizado a ganancia 1 en el centro. */
class Banda {
  private x1 = 0; private x2 = 0; private y1 = 0; private y2 = 0;
  paso(x: number, f: number, bw: number): number {
    const w = (2 * Math.PI * Math.min(f, FS * 0.46)) / FS;
    const al = Math.sin(w) * Math.sinh((Math.LN2 / 2) * Math.log2((f + bw / 2) / Math.max(60, f - bw / 2)) * (w / Math.sin(w)));
    const y = (al * x - al * this.x2 + 2 * Math.cos(w) * this.y1 - (1 - al) * this.y2) / (1 + al);
    this.x2 = this.x1; this.x1 = x; this.y2 = this.y1; this.y1 = y;
    return y;
  }
}

export const TIENE_FONEMA = (k: string) => k in TABLA;

export function generarFonema(clave: string): Float32Array {
  const tramos = TABLA[clave];
  if (!tramos) return new Float32Array(0);
  const total = tramos.reduce((a, t) => a + t.d, 0);
  const out = new Float32Array(Math.ceil(total * FS));
  const res = [0, 1, 2, 3].map(() => new Resonador());
  const bandas = [0, 1, 2].map(() => new Banda());
  let semilla = 7919;
  const ruido = () => {
    semilla = (Math.imul(semilla, 1103515245) + 12345) & 0x7fffffff;
    return semilla / 0x3fffffff - 1;
  };
  let fase = 0;
  let vPrev = 0;
  let rPrev = 0;
  let previa = 0;
  let n = 0;
  for (const t of tramos) {
    const N = Math.round(t.d * FS);
    for (let i = 0; i < N && n < out.length; i++, n++) {
      const k = i / N;
      const s = n / FS;
      const lerp = (p: [number, number] | undefined) => (p ? p[0] + (p[1] - p[0]) * k : 0);
      // Rampas suaves para evitar chasquidos
      vPrev += (lerp(t.v) - vPrev) * 0.006;
      rPrev += (lerp(t.r) - rPrev) * (N < 500 ? 0.05 : 0.004);
      const f0 = F0 * (1 + 0.012 * Math.sin(2 * Math.PI * 5.2 * s)) * (1.04 - 0.12 * (s / total));
      fase = (fase + f0 / FS) % 1;
      // Pulso glotal de Rosenberg y su derivada
      const pulso = fase < 0.42 ? 0.5 * (1 - Math.cos((Math.PI * fase) / 0.42)) : fase < 0.62 ? Math.cos((Math.PI * (fase - 0.42)) / 0.4) : 0;
      let fuente = (pulso - previa) * 9 * vPrev;
      previa = pulso;
      if (vPrev > 0.02) fuente += ruido() * 0.012 * vPrev;
      if (t.trino) {
        const g = 0.5 + 0.5 * Math.cos(2 * Math.PI * t.trino * (i / FS));
        fuente *= 0.14 + 0.86 * Math.pow(g, 0.55);
      }
      let y = fuente;
      const f = t.f ?? [NEUTRA, NEUTRA];
      const b = t.b ?? [80, 110, 170, 260];
      for (let q = 0; q < 4; q++) y = res[q].paso(y, f[0][q] + (f[1][q] - f[0][q]) * k, b[q]);
      let fr = 0;
      if (t.rc && rPrev > 0.001) {
        const z = ruido() * rPrev;
        t.rc.forEach(([c, a, g], q) => (fr += bandas[q].paso(z, c, a) * g));
      }
      out[n] = y * 0.9 + fr * 0.8;
    }
  }
  // Envolvente general y nivel parejo entre fonemas
  const ent = 0.018 * FS;
  const sal = 0.07 * FS;
  let pico = 1e-6;
  for (let i = 0; i < out.length; i++) {
    out[i] *= Math.min(1, i / ent) * Math.max(0, Math.min(1, (n - 1 - i) / sal));
    pico = Math.max(pico, Math.abs(out[i]));
  }
  const g = 0.82 / pico;
  for (let i = 0; i < out.length; i++) out[i] *= g;
  return out;
}
