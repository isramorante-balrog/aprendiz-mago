/** Lava de verdad: placas oscuras que se mueven sobre grietas encendidas, en colores planos. */
const azar = (x: number, y: number, s: number) => { const v = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); };
const TONOS: [number, number, number][] = [[255, 246, 176], [255, 205, 62], [255, 138, 32], [232, 74, 26], [158, 34, 28], [104, 22, 30]];
const CORTES = [0.045, 0.12, 0.23, 0.36, 0.55];

export class Magma {
  private lienzo = document.createElement('canvas');
  private datos: ImageData | null = null;
  private ultimo = -1;
  /** Celda en unidades de la escena. */
  constructor(private celda = 96) {}
  private calcula(t: number, w: number, h: number, u: number, ox: number, oy: number) {
    const c = this.lienzo.getContext('2d')!;
    if (this.lienzo.width !== w || this.lienzo.height !== h || !this.datos) { this.lienzo.width = w; this.lienzo.height = h; this.datos = c.createImageData(w, h); }
    const d = this.datos.data;
    const E = this.celda;
    // Centros de las placas, que derivan despacio
    const i0 = Math.floor(ox / E) - 1; const j0 = Math.floor(oy / E) - 1;
    const nx = Math.ceil((w * u) / E) + 4; const ny = Math.ceil((h * u) / E) + 4;
    const px = new Float32Array(nx * ny); const py = new Float32Array(nx * ny);
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const a = i0 + i; const b = j0 + j; const f = azar(a, b, 1) * 6.28;
      px[j * nx + i] = (a + 0.5 + 0.38 * Math.sin(t * 0.42 + f)) * E; py[j * nx + i] = (b + 0.5 + 0.38 * Math.cos(t * 0.35 + f * 1.7)) * E;
    }
    const suaviza = (u * 1.5) / E;
    for (let y = 0, k = 0; y < h; y++) for (let x = 0; x < w; x++, k += 4) {
      let X = ox + x * u; let Y = oy + y * u;
      X += Math.sin(Y * 0.05 + t * 0.8) * 7 + Math.sin(Y * 0.13 - t) * 2.5; Y += Math.sin(X * 0.045 - t * 0.7) * 7;
      const ci = Math.floor(X / E) - i0; const cj = Math.floor(Y / E) - j0;
      let f1 = 1e9; let f2 = 1e9;
      for (let j = Math.max(0, cj - 1); j <= Math.min(ny - 1, cj + 1); j++) for (let i = Math.max(0, ci - 1); i <= Math.min(nx - 1, ci + 1); i++) {
        const dx = px[j * nx + i] - X; const dy = py[j * nx + i] - Y; const q = dx * dx + dy * dy;
        if (q < f1) { f2 = f1; f1 = q; } else if (q < f2) f2 = q;
      }
      const g = (Math.sqrt(f2) - Math.sqrt(f1)) / E + 0.02 * Math.sin(X * 0.02 + t * 1.6);
      let n = 0; while (n < 5 && g > CORTES[n]) n++;
      // Orilla suavizada entre un tono y el siguiente
      const z = TONOS[n]; const m = n ? Math.min(1, (g - CORTES[n - 1]) / suaviza) : 1; const w0 = TONOS[Math.max(0, n - 1)];
      d[k] = w0[0] + (z[0] - w0[0]) * m; d[k + 1] = w0[1] + (z[1] - w0[1]) * m; d[k + 2] = w0[2] + (z[2] - w0[2]) * m; d[k + 3] = 255;
    }
    c.putImageData(this.datos, 0, 0);
  }
  /** Cubre W × H unidades; (ox, oy) es la esquina del mundo que se ve. */
  pinta(c: CanvasRenderingContext2D, t: number, W: number, H: number, ox: number, oy: number) {
    const u = Math.sqrt((W * H) / 30000);
    const paso = Math.floor(t * 24);
    // La cámara se mueve por pasos de un punto para que las placas no tiemblen
    const qx = Math.floor(ox / u) * u; const qy = Math.floor(oy / u) * u;
    const w = Math.ceil(W / u) + 2; const h = Math.ceil(H / u) + 2;
    if (paso !== this.ultimo) { this.ultimo = paso; this.calcula(t, w, h, u, qx, qy); this.q = [qx, qy]; }
    c.imageSmoothingEnabled = true;
    c.drawImage(this.lienzo, this.q[0] - ox, this.q[1] - oy, w * u, h * u);
  }
  private q: [number, number] = [0, 0];
}
