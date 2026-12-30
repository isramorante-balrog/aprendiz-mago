import { crearAventura } from '../src/tres/temas3';
import { motor3 } from '../src/tres/nucleo';
import type { TemaId } from '../src/core/tipos-estado';
/** Reproduce una aventura cuadro por cuadro: ?t=tema&v=vuelta&a=avatar&n=retos */
const q = new URLSearchParams(location.search);
const e = crearAventura((q.get('t') ?? 'mecha') as TemaId, +(q.get('n') ?? 6), +(q.get('v') ?? 0), q.get('a') ?? 'mago');
const m = motor3(); m.setPixelRatio(1); m.setSize(innerWidth, innerHeight); document.body.append(m.domElement);
let letrero = ''; let fin = false; const dichos: string[] = []; e.alLetrero = (t) => { letrero = t?.t ?? ''; }; e.alDecir = (t) => { dichos.push(t); }; e.alAcabar = () => { fin = true; };
await e.lista; let reloj = 0;
const avanza = (s: number, dibuja = true) => { const r = m.render; if (!dibuja) m.render = () => undefined; while (s > 0.001) { const d = Math.min(1 / 30, s); if (s - d <= 0.001) m.render = r; e.cuadro(m, innerWidth, innerHeight, d); s -= d; reloj += d; } m.render = r; return [reloj, letrero, fin, dichos.length]; };
Object.assign(window, { listo: true, avanza, e, dichos, gana: (i: number) => { let ya = false; e.gana(i, () => { ya = true; }); return new Promise((r) => setTimeout(() => r(ya), 20)); }, final: async () => { e.terminar(); await new Promise((r) => setTimeout(r, 1500)); } });
