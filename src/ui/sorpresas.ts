import { fx } from '../audio/efectos';
import { decir } from '../audio/voz';
import { tacto } from '../core/haptica';
import type { Particulas } from '../scenes/particulas';
import { chispear } from './basicos';

/** Cómo responde cada cosa cuando el niño la toca. */
type Modo = 'brinca' | 'sacude' | 'gira' | 'despega' | 'arranca' | 'nada' | 'late' | 'crece';
type Lluvia = Parameters<Particulas['emitir']>[3];
interface Sorpresa { modo: Modo; suena: () => void; lluvia?: [number, Lluvia] }

const estrellas: [number, Lluvia] = [16, { f: 'estrella', vel: 260, tam: 8, g: 420 }];
const hojas = (...c: string[]): [number, Lluvia] => [18, { f: 'tierra', vel: 170, tam: 6, g: 260, vida: 1.3, c }];
const burbujas: [number, Lluvia] = [16, { f: 'burbuja', vel: 150, tam: 9, g: -90, vida: 1.6, c: ['#ffffff', '#c8f4ff'] }];
const humo: [number, Lluvia] = [14, { f: 'humo', vel: 130, tam: 12, vida: 0.9, c: ['#ffffff', '#e8e4f4'] }];
const fuego: [number, Lluvia] = [30, { f: 'chispa', vel: 380, tam: 6, g: 420, vida: 1.1, ang: -Math.PI / 2, abre: 1.3, c: ['#ff7a2a', '#ffc83a', '#ff4a3a'] }];
const gotas: [number, Lluvia] = [16, { f: 'chispa', vel: 60, tam: 4, g: 520, vida: 0.9, dx: 60, c: ['#7ad0ff', '#ffffff'] }];

/** Cada cristal, flor o farol tiene su nota: tocarlos en fila hace música. */
let nota = 0;
const S = (modo: Modo, suena: () => void, lluvia: [number, Lluvia] | undefined = estrellas): Sorpresa => ({ modo, suena, lluvia });
const POR: [string, Sorpresa][] = [
  ['cohete nave avión helicóptero globo meteorito', S('despega', fx.propulsor, humo)],
  ['auto moto camión tractor tren excavadora grúa rueda bicicleta barco', S('arranca', fx.claxon, humo)],
  ['volcán dragón @lava', S('crece', fx.aliento, fuego)],
  ['tiranosaurio dinosaurio dino tiburón lobo puma', S('crece', fx.rugido, estrellas)],
  ['pez pulpo delfín ballena tortuga sirena foca @algas @burbujas @coral @estrellamar', S('nada', fx.gota, burbujas)],
  ['@arbol @arbolito @palmera @mata @pinonieve @cactus @heno', S('sacude', fx.crujido, hojas('#5fbe74', '#3f9e58', '#ffd84a', '#ff7d8c'))],
  ['@nube nube', S('late', fx.gota, gotas)],
  ['robot robotina @engrane robot dorado @antena imán', S('gira', fx.energia, [18, { f: 'chispa', vel: 300, tam: 5, g: 200, c: ['#6affff', '#ffffff', '#ffd84a'] }])],
  ['balón pelota @cono', S('brinca', fx.boing, estrellas)],
  ['cofre', S('crece', fx.cofre, [24, { f: 'estrella', vel: 340, tam: 9, g: 520, c: ['#ffd84a', '#ffc72e', '#ffffff'] }])],
  ['relámpago', S('sacude', fx.laser, estrellas)],
  ['castillo torre faro iglú casa @edificio @telon @libros', S('late', fx.campanitas, [22, { f: 'confeti', vel: 300, tam: 6, g: 260, vida: 1.5 }])],
  ['@roca @muneco @crater', S('sacude', fx.pisada, humo)],
];
const TABLA = new Map(POR.flatMap(([ids, s]) => partir(ids).map((x) => [x, s] as const)));
function partir(t: string) { return t.replace('robot dorado', 'robot_dorado').split(' ').map((x) => x.replace('_', ' ')); }

/** Nombre que dice la voz de los dibujos del paisaje. */
export const NOMBRE_COSA: Record<string, string> = {
  '@arbol': 'árbol', '@arbolito': 'árbol', '@palmera': 'palmera', '@flores': 'flores', '@mata': 'arbusto', '@roca': 'roca', '@hongo': 'hongo', '@cactus': 'cactus', '@heno': 'paja', '@cristal': 'cristal', '@nube': 'nube',
  '@arcoiris': 'arcoíris', '@estrellamar': 'estrella de mar', '@coral': 'coral', '@algas': 'algas', '@burbujas': 'burbujas', '@edificio': 'edificio', '@farol': 'farol', '@engrane': 'engrane', '@crater': 'cráter',
  '@pinonieve': 'pino', '@muneco': 'muñeco de nieve', '@lava': 'lava', '@libros': 'libros', '@bandera': 'bandera', '@telon': 'telón', '@cono': 'cono', '@antena': 'antena', '@huevo': 'huevo', '@paleta': 'paleta',
};
const MOVES: Record<Modo, [Keyframe[], number]> = {
  brinca: [[{ transform: 'none' }, { transform: 'scale(1.15,.8)', offset: 0.12 }, { transform: 'translateY(-70%) rotate(-14deg)', offset: 0.42 }, { transform: 'scale(1.14,.84)', offset: 0.7 }, { transform: 'translateY(-18%)', offset: 0.84 }, { transform: 'none' }], 950],
  sacude: [[{ transform: 'none' }, { transform: 'rotate(-11deg)', offset: 0.15 }, { transform: 'rotate(10deg)', offset: 0.32 }, { transform: 'rotate(-8deg)', offset: 0.5 }, { transform: 'rotate(5deg)', offset: 0.7 }, { transform: 'none' }], 800],
  gira: [[{ transform: 'none' }, { transform: 'translateY(-32%) rotateY(360deg)', offset: 0.45 }, { transform: 'rotateY(720deg)' }], 1000],
  despega: [[{ transform: 'none' }, { transform: 'scale(1.12,.86)', offset: 0.14 }, { transform: 'translateY(-420%) scale(.8)', opacity: 1, offset: 0.52, easing: 'step-end' }, { transform: 'translateY(-260%)', opacity: 1, offset: 0.55 }, { transform: 'translateY(0) scale(1.1,.9)', offset: 0.88 }, { transform: 'none' }], 2300],
  arranca: [[{ transform: 'none' }, { transform: 'translateX(-14%) rotate(-3deg)', offset: 0.12 }, { transform: 'translateX(95%) rotate(4deg)', offset: 0.42 }, { transform: 'translateX(95%) scaleX(-1)', offset: 0.5 }, { transform: 'translateX(0) scaleX(-1)', offset: 0.86 }, { transform: 'none' }], 1900],
  nada: [[{ transform: 'none' }, { transform: 'translate(18%,-26%) rotate(-16deg)', offset: 0.25 }, { transform: 'translate(0,-40%) rotate(10deg)', offset: 0.5 }, { transform: 'translate(-18%,-18%) rotate(-8deg)', offset: 0.75 }, { transform: 'none' }], 1500],
  late: [[{ transform: 'none' }, { transform: 'scale(1.2,1.12)', offset: 0.25 }, { transform: 'scale(.95,1.04)', offset: 0.5 }, { transform: 'scale(1.08)', offset: 0.75 }, { transform: 'none' }], 800],
  crece: [[{ transform: 'none' }, { transform: 'scale(1.12,.84)', offset: 0.14 }, { transform: 'scale(1.42)', offset: 0.36 }, { transform: 'scale(1.36) rotate(-4deg)', offset: 0.5 }, { transform: 'scale(1.4) rotate(4deg)', offset: 0.62 }, { transform: 'none' }], 1200],
};

/** Anima el adorno tocado, suelta partículas, suena y dice su nombre. */
export function sorprende(el: HTMLElement, id: string) {
  const mueve = (el.firstElementChild ?? el) as HTMLElement;
  if (mueve.getAnimations().length) return;
  const s = TABLA.get(id) ?? S('brinca', () => { fx.boing(); fx.campanitas(); });
  const [cuadros, dura] = MOVES[s.modo];
  mueve.animate(cuadros, { duration: dura, easing: 'ease-in-out' });
  s.suena(); tacto.leve();
  if (s.lluvia) { const b = el.getBoundingClientRect(); const [n, o] = s.lluvia; const lanza = () => chispear(b.left + b.width / 2, b.top + b.height * (s.modo === 'despega' ? 0.9 : 0.4), n, o); lanza(); if (s.modo === 'despega') setTimeout(lanza, 200); if (++nota % 7 === 0) setTimeout(() => chispear(b.left + b.width / 2, b.top, 26, { f: 'confeti', vel: 320, tam: 6, g: 300, vida: 1.6 }), 260); }
  void decir(NOMBRE_COSA[id] ?? id);
}
