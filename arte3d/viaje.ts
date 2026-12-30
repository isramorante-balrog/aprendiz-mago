import { crearAventura } from '../src/tres/temas3';
import { motor3 } from '../src/tres/nucleo';
import { Ensamble, type Proyecto } from '../src/tres/ensamble';
import type { TemaId } from '../src/core/tipos-estado';
/** Reproduce una aventura cuadro por cuadro: ?t=tema&v=vuelta&a=avatar&n=retos, o un armado: ?arma=mecha&gran */
const q = new URLSearchParams(location.search);
const arma = q.get('arma') as Proyecto | null;
const e = arma ? new Ensamble(arma, q.get('a') ?? 'mago', +(q.get('pelaje') ?? 0), q.has('gran')) : crearAventura((q.get('t') ?? 'mecha') as TemaId, +(q.get('n') ?? 6), +(q.get('v') ?? 0), q.get('a') ?? 'mago');
const m = motor3(); m.setPixelRatio(1); m.setSize(innerWidth, innerHeight); document.body.append(m.domElement);
let letrero = ''; let fin = false; const dichos: string[] = []; e.alLetrero = (t) => { letrero = t?.t ?? ''; }; e.alDecir = (t) => { dichos.push(t); }; e.alAcabar = () => { fin = true; };
await e.lista; let reloj = 0;
const avanza = (s: number, dibuja = true) => { const r = m.render; if (!dibuja) m.render = () => undefined; while (s > 0.001) { const d = Math.min(1 / 30, s); if (s - d <= 0.001) m.render = r; e.cuadro(m, innerWidth, innerHeight, d); s -= d; reloj += d; } m.render = r; return [reloj, letrero, fin, dichos.length]; };
Object.assign(window, { listo: true, avanza, e, dichos, gana: (i: number) => { if (e instanceof Ensamble) return; let ya = false; e.gana(i, () => { ya = true; }); return new Promise((r) => setTimeout(() => r(ya), 20)); }, final: async () => { if (e instanceof Ensamble) e.empieza(); else e.terminar(); await new Promise((r) => setTimeout(r, 1500)); } });
