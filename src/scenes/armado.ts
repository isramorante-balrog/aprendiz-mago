import { fx } from '../audio/efectos';
import { EscenaTema } from './base';
import { ordenDe } from './maqueta';

/** Escena base para armar un modelo pieza por pieza. */
export abstract class Armado extends EscenaTema {
  protected orden: string[];
  protected puestas = new Set<string>();
  private cola: string[] = [];
  protected llega: { id: string; k: number } | undefined;
  constructor(total: number, protected que: string) {
    super(total);
    this.orden = ordenDe(que);
    this.cargar(que);
  }
  protected alAcertar() {
    const meta = Math.round((this.hechos / this.total) * this.orden.length);
    for (let i = this.puestas.size + this.cola.length + (this.llega ? 1 : 0); i < meta; i++) this.cola.push(this.orden[i]);
    if (!this.cola.length && !this.llega) this.alReforzar();
  }
  /** Hay más retos que piezas: el acierto de todos modos se celebra. */
  protected alReforzar() { fx.energia(); }
  protected alEncajar(_id: string) { /* cada tema agrega su efecto */ }
  protected avanzaArmado(dt: number) {
    if (!this.llega && this.cola.length) this.llega = { id: this.cola.shift()!, k: 0 };
    if (this.llega) {
      this.llega.k += dt * 2.1;
      if (this.llega.k >= 1) {
        this.puestas.add(this.llega.id);
        this.alEncajar(this.llega.id);
        this.sacude = 0.5;
        this.llega = undefined;
      }
    }
    if (this.fin >= 0) { this.orden.forEach((o) => this.puestas.add(o)); this.cola = []; this.llega = undefined; }
  }
  protected get pose() { return { piezas: this.puestas, llega: this.llega, silueta: this.fin < 0 }; }
}
