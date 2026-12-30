/**
 * Los teléfonos avisan cada cuadro con pequeños brincos de tiempo aunque lo
 * muestren parejo. Este reloj los empareja y cobra la diferencia poco a poco.
 */
export class Reloj {
  private medio = 1 / 60; private deuda = 0;
  paso(real: number): number {
    if (real > 0.1) { this.deuda = 0; return real; }
    this.medio += (real - this.medio) * 0.08; this.deuda += real - this.medio;
    const paga = Math.max(-this.medio * 0.25, Math.min(this.medio * 0.5, this.deuda * 0.12));
    if (Math.abs(this.deuda) > 0.05) { this.deuda = 0; return real; }
    this.deuda -= paga; return this.medio + paga;
  }
}
/** Mide si el teléfono sostiene los cuadros. Avisa con `alBajar` cuando hay que aligerar el dibujo. */
export class Medidor {
  private suma = 0; private n = 0; private espera = 20;
  constructor(private alBajar: () => void) {}
  /** Tras cambiar de escena los primeros cuadros siempre son lentos: no cuentan. */
  descansa(n = 20) { this.espera = n; this.suma = this.n = 0; }
  anota(dt: number) {
    if (this.espera > 0) { this.espera--; return; }
    this.suma += Math.min(dt, 0.1); if (++this.n < 50) return;
    const medio = this.suma / this.n; this.suma = this.n = 0;
    if (medio > 0.0195) { this.espera = 12; this.alBajar(); }
  }
}
