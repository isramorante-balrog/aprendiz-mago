import { Pelea, type Duelo } from '../src/tres/batalla3';
import { motor3 } from '../src/tres/nucleo';
/** Reproduce una pelea cuadro por cuadro: ?r=robot&k=kaiju&l=lugar&f=remate&p=pelea */
const q = new URLSearchParams(location.search); const n = (x: string) => +(q.get(x) ?? 0);
class Prueba extends Pelea { fin = false; async abre(o: Duelo) { await this.cargaPelea(o); this.d.corre(this.pelea(o)); } protected vive(dt: number) { this.vivePelea(dt); } }
const e = new Prueba(); e.alAcabar = () => { e.fin = true; };
const m = motor3(); m.setPixelRatio(1); m.setSize(innerWidth, innerHeight); document.body.append(m.domElement);
await e.abre({ robot: n('r'), kaiju: n('k'), lugar: n('l'), remate: n('f'), pelea: n('p') });
let letrero = ''; e.alLetrero = (t) => { letrero = t?.t ?? ''; };
let reloj = 0;
Object.assign(window, { listo: true, avanza: (s: number, dibuja = true) => { const r = m.render; if (!dibuja) m.render = () => undefined; while (s > 0.001) { const d = Math.min(1 / 30, s); if (s - d <= 0.001) m.render = r; e.cuadro(m, innerWidth, innerHeight, d); s -= d; reloj += d; } m.render = r; return [reloj, letrero, e.fin]; } });
