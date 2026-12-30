import { c, e, r, p, l, g, m, SOM, LUZ, estrella5 } from '../art/trazos';
import type { Modelo, PiezaModelo } from './modelos';

/** Robots gigantes por partes: 16 diseños que combinan casco, espalda, hombros, piernas y arma. */
interface Diseno {
  nombre: string;
  /** Color principal, secundario, acento, metal y luz. */
  col: [string, string, string, string, string];
  casco: 'cuernos' | 'samurai' | 'leon' | 'ciclope' | 'conejo' | 'corona' | 'casco' | 'tiburon';
  espalda: 'aletas' | 'jets' | 'capa' | 'disco' | 'dragon' | 'canones';
  hombros: 'caja' | 'bola' | 'puas';
  piernas: 'botas' | 'orugas' | 'garras';
  arma: 'espada' | 'martillo' | 'lanza' | 'hacha' | 'punos' | 'escudo' | 'taladro' | 'estrella';
  pecho: 'v' | 'estrella' | 'corazon' | 'rayo' | 'reactor';
}
export const DISENOS: Diseno[] = [
  { nombre: 'Titán Cobalto', col: ['#2f6fd6', '#d9344e', '#ffc72e', '#dfe6f2', '#7ff0ff'], casco: 'cuernos', espalda: 'aletas', hombros: 'caja', piernas: 'botas', arma: 'espada', pecho: 'v' },
  { nombre: 'Shogun Carmesí', col: ['#b3203c', '#2b2350', '#ffc72e', '#e8d9c0', '#ff8a4a'], casco: 'samurai', espalda: 'capa', hombros: 'puas', piernas: 'botas', arma: 'espada', pecho: 'reactor' },
  { nombre: 'León Solar', col: ['#f2a01e', '#c9531a', '#fff3b0', '#f7ead0', '#7dff9a'], casco: 'leon', espalda: 'disco', hombros: 'bola', piernas: 'garras', arma: 'punos', pecho: 'estrella' },
  { nombre: 'Roca Verde', col: ['#4c9a3f', '#2f5a34', '#ffb02e', '#c9d3b8', '#ffe066'], casco: 'ciclope', espalda: 'canones', hombros: 'caja', piernas: 'orugas', arma: 'martillo', pecho: 'reactor' },
  { nombre: 'Coneja Lunar', col: ['#f07fb0', '#7a5ad6', '#ffffff', '#ffe9f2', '#7ff0ff'], casco: 'conejo', espalda: 'jets', hombros: 'bola', piernas: 'botas', arma: 'estrella', pecho: 'corazon' },
  { nombre: 'Tiburón Alfa', col: ['#2a8fa8', '#1f4f7a', '#ff8a2b', '#d8f0f4', '#b8ff6a'], casco: 'tiburon', espalda: 'aletas', hombros: 'puas', piernas: 'garras', arma: 'lanza', pecho: 'v' },
  { nombre: 'Rey Violeta', col: ['#7a3fc0', '#3a2470', '#ffc72e', '#e6dcf7', '#ff9ad5'], casco: 'corona', espalda: 'capa', hombros: 'caja', piernas: 'botas', arma: 'hacha', pecho: 'estrella' },
  { nombre: 'Dragón de Jade', col: ['#1f9e7a', '#0f5a4c', '#ffd84a', '#d8f5e6', '#ff6a4a'], casco: 'cuernos', espalda: 'dragon', hombros: 'puas', piernas: 'garras', arma: 'lanza', pecho: 'reactor' },
  { nombre: 'Trueno Amarillo', col: ['#ffc72e', '#2d2a3e', '#ff7a2b', '#f4f7fc', '#7ff0ff'], casco: 'casco', espalda: 'jets', hombros: 'bola', piernas: 'orugas', arma: 'taladro', pecho: 'rayo' },
  { nombre: 'Guardia Ártico', col: ['#9fd8f2', '#3f7fbf', '#ffffff', '#f4fbff', '#5af0ff'], casco: 'casco', espalda: 'canones', hombros: 'caja', piernas: 'botas', arma: 'escudo', pecho: 'v' },
  { nombre: 'Fénix Escarlata', col: ['#ff5a3c', '#ff9a2b', '#ffe066', '#ffe9d8', '#fff3a0'], casco: 'cuernos', espalda: 'dragon', hombros: 'puas', piernas: 'botas', arma: 'hacha', pecho: 'estrella' },
  { nombre: 'Sombra Ninja', col: ['#3a3550', '#6a45b8', '#e6455a', '#b8b0d0', '#c08aff'], casco: 'samurai', espalda: 'jets', hombros: 'puas', piernas: 'garras', arma: 'estrella', pecho: 'rayo' },
  { nombre: 'Capitán Coral', col: ['#ff7a6a', '#2a8fa8', '#fff3d6', '#ffe9e0', '#7ff0c8'], casco: 'ciclope', espalda: 'disco', hombros: 'bola', piernas: 'botas', arma: 'lanza', pecho: 'corazon' },
  { nombre: 'Oso Constructor', col: ['#a8683a', '#ffb51f', '#4a4560', '#ecdcc4', '#ffe066'], casco: 'leon', espalda: 'canones', hombros: 'caja', piernas: 'orugas', arma: 'taladro', pecho: 'reactor' },
  { nombre: 'Princesa de Acero', col: ['#ff9ac8', '#b04fd0', '#ffd84a', '#fff0f8', '#8affea'], casco: 'corona', espalda: 'aletas', hombros: 'bola', piernas: 'botas', arma: 'escudo', pecho: 'corazon' },
  { nombre: 'Martillo Galáctico', col: ['#2b3f8c', '#47b5e6', '#ff5a7a', '#cfdcf5', '#ffd84a'], casco: 'tiburon', espalda: 'disco', hombros: 'caja', piernas: 'orugas', arma: 'martillo', pecho: 'estrella' },
];
/** Repite un dibujo en espejo sobre el eje del robot. */
const par = (s: string) => s + m('translate(260 0) scale(-1 1)', s);
const M = '#4a5a80';

const CASCO: Record<Diseno['casco'], (d: Diseno['col']) => string> = {
  cuernos: ([, b, a, w, z]) => p('M102 40Q102 22 130 22Q158 22 158 40V66Q156 78 130 80Q104 78 102 66Z', w) + p('M106 42H154L150 56H110Z', '#1f2d52') + g('luz', p('M112 45H128L125 53H114ZM132 45H148L146 53H135Z', z)) + p('M130 34L82 4L104 40ZM130 34L178 4L156 40Z', a) + p('M122 22L130 6L138 22L130 38Z', b) + l('M118 66H142M121 72H139', M, 3) + par(r(94, 44, 10, 20, 4, b)),
  samurai: ([a0, b, a, w, z]) => p('M88 62Q84 20 130 16Q176 20 172 62L188 76Q160 70 158 56H102Q100 70 72 76Z', a0) + p('M88 62Q84 20 130 16V56H102Q100 70 72 76Z', LUZ) + p('M104 48H156V66Q154 80 130 82Q106 80 104 66Z', w) + r(106, 50, 48, 10, 3, '#1f1c2c') + g('luz', r(112, 52, 14, 6, 2, z) + r(134, 52, 14, 6, 2, z)) + l('M130 30Q104 22 96 -4M130 30Q156 22 164 -4', a, 9) + c(130, 30, 9, a) + c(130, 30, 5, b) + p('M116 70H144L138 80H122Z', b),
  leon: ([a0, b, a, w, z]) => Array.from({ length: 12 }, (_, i) => m(`rotate(${i * 30} 130 50)`, p('M118 26L130 4L142 26Z', i % 2 ? b : a))).join('') + c(130, 50, 32, a0) + par(c(106, 26, 10, a0) + c(106, 26, 5, b)) + e(130, 62, 17, 13, w) + r(108, 40, 44, 11, 5, '#1f1c2c') + g('luz', c(119, 45.500, 4.500, z) + c(141, 45.500, 4.500, z)) + p('M123 56H137L130 63Z', '#2b2350') + l('M130 63V68M122 70Q130 74 138 70', '#2b2350', 3),
  ciclope: ([a0, , a, w, z]) => r(98, 24, 64, 54, 18, a0) + r(98, 24, 64, 20, 14, LUZ) + r(104, 38, 52, 24, 12, '#1f1c2c') + g('luz', c(130, 50, 10, z) + c(127, 46, 3.500, '#fff')) + r(114, 66, 32, 6, 2, w) + par(r(90, 40, 10, 22, 4, M)) + r(126, 8, 8, 18, 3, M) + c(130, 7, 7, a),
  conejo: ([a0, b, , w, z]) => par(p('M108 32Q92 -30 110 -36Q126 -30 122 28Z', a0) + p('M111 22Q102 -18 111 -24Q118 -18 117 20Z', w)) + e(130, 52, 32, 28, w) + p('M98 52Q98 24 130 24Q162 24 162 52Q146 40 130 40Q114 40 98 52Z', a0) + r(106, 48, 48, 13, 6, '#1f1c2c') + g('luz', e(118, 54, 5, 5.500, z) + e(142, 54, 5, 5.500, z)) + e(130, 67, 4, 3, b) + par(c(108, 66, 4, 'rgba(255,90,140,.5)')),
  corona: ([a0, b, a, w, z]) => p('M100 36L94 6L112 22L130 0L148 22L166 6L160 36Z', a) + c(130, 20, 5, b) + par(c(108, 26, 3.500, z)) + p('M102 36H158V64Q156 80 130 82Q104 80 102 64Z', w) + p('M102 36H130V82Q104 80 102 64Z', 'rgba(255,255,255,.4)') + p('M106 44H154L148 58H112Z', '#1f2d52') + g('luz', p('M112 47H127L124 55H115ZM133 47H148L145 55H136Z', z)) + l('M120 70Q130 76 140 70', M, 3) + par(r(93, 40, 10, 24, 4, a0)),
  casco: ([a0, b, a, w, z]) => p('M96 58Q96 18 130 18Q164 18 164 58L158 74Q130 86 102 74Z', a0) + p('M96 58Q96 18 130 18V80Q110 80 102 74Z', LUZ) + p('M102 44Q130 34 158 44L154 60Q130 66 106 60Z', '#1f1c2c') + g('luz', p('M108 47Q130 40 152 47L150 55Q130 59 110 55Z', z)) + p('M126 18H134L137 -4L130 -12L123 -4Z', b) + r(116, 66, 28, 10, 3, w) + par(c(97, 54, 8, a)),
  tiburon: ([a0, , a, w, z]) => p('M130 20L118 -14Q146 -6 146 22Z', a0) + p('M92 54Q100 20 134 20Q168 26 170 56L160 72Q130 84 100 72Z', a0) + p('M96 60Q130 70 168 58L160 74Q130 86 100 74Z', w) + p('M104 63L109 71L114 64L119 73L124 65L130 74L136 65L141 73L146 64L151 71L156 62Z', '#fff') + g('luz', p('M106 44L122 50L108 54ZM154 44L138 50L152 54Z', z)) + par(l('M96 40L88 34', a, 5)),
};
const ESPALDA: Record<Diseno['espalda'], (d: Diseno['col']) => string> = {
  aletas: ([, b, , ]) => par(p('M112 96L20 20L8 62L30 74L18 100L44 108L36 130L104 134Z', b) + p('M112 96L20 20L18 36L96 112Z', LUZ) + r(92, 96, 14, 40, 4, M)),
  jets: ([a0, , a, w]) => par(r(44, 34, 34, 84, 12, a0) + r(44, 34, 12, 84, 6, LUZ) + p('M44 48Q46 18 61 10Q76 18 78 48Z', a) + r(48, 116, 26, 14, 4, M) + r(40, 66, 42, 8, 3, w) + r(76, 80, 24, 12, 4, M)),
  capa: ([, b, a]) => p('M84 86L30 226Q60 240 84 222Q108 244 130 224Q152 244 176 222Q200 240 230 226L176 86Z', b) + p('M84 86L30 226Q42 232 54 232L104 90ZM130 90V224Q120 232 110 234L120 90Z', LUZ) + par(c(86, 92, 9, a)),
  disco: ([a0, , a]) => c(130, 92, 88, a0) + c(130, 92, 88, SOM) + c(130, 92, 74, a) + c(130, 92, 58, a0) + Array.from({ length: 10 }, (_, i) => m(`rotate(${i * 36} 130 92)`, p('M120 10L130 -18L140 10Z', a))).join(''),
  dragon: ([a0, b, a]) => par(p('M106 104Q70 30 14 10Q20 40 4 58Q20 64 16 86Q34 84 38 106Q54 100 64 122Q84 112 106 130Z', b) + l('M104 104Q64 60 14 12M100 110Q60 90 8 60M102 118Q70 104 40 104', a, 4) + c(104, 108, 9, a0)),
  canones: ([a0, , a, w]) => par(r(50, 20, 26, 76, 6, M) + r(46, 12, 34, 16, 5, a0) + r(54, 6, 18, 8, 3, '#1f1c2c') + r(50, 46, 26, 6, 1, a) + r(50, 62, 26, 6, 1, w) + r(70, 84, 30, 16, 5, M)),
};
const HOMBROS: Record<Diseno['hombros'], (d: Diseno['col']) => string> = {
  caja: ([, b]) => r(48, 84, 40, 34, 10, b) + r(48, 84, 40, 10, 5, LUZ),
  bola: ([a0, , a]) => c(66, 100, 24, a0) + e(60, 90, 11, 7, LUZ, -30) + c(66, 100, 8, a),
  puas: ([, b, a]) => p('M50 96L40 62L58 86ZM62 90L62 54L74 86ZM76 92L90 64L88 98Z', a) + p('M44 118Q44 84 68 84Q90 86 90 118Z', b) + p('M44 118Q44 84 68 84L60 118Z', LUZ),
};
const PIERNAS: Record<Diseno['piernas'], (d: Diseno['col']) => string> = {
  botas: ([a0, b, a, w]) => par(r(90, 186, 32, 38, 6, w) + r(94, 192, 24, 8, 2, a) + c(106, 226, 11, M) + p('M84 232H124L128 264H78Z', a0) + p('M84 232H102L98 264H78Z', LUZ) + r(70, 262, 60, 15, 5, b) + r(70, 270, 60, 7, 3, SOM)),
  orugas: ([a0, , a, w]) => par(r(92, 186, 30, 44, 6, w) + r(96, 200, 22, 7, 2, a) + p('M80 226H124L128 246H74Z', a0) + r(62, 242, 68, 35, 16, '#2d2a3e') + r(68, 248, 56, 23, 11, M) + [80, 96, 112].map((x) => c(x, 260, 7.500, '#97a1b8') + c(x, 260, 2.500, '#2d2a3e')).join('')),
  garras: ([a0, b, a, w]) => par(p('M90 184H122L118 224H84Z', a0) + p('M90 184H104L98 224H84Z', LUZ) + c(103, 226, 12, a) + p('M88 232H116L112 262H84Z', w) + p('M74 277L84 254H120L128 277L114 268L104 277L94 268Z', b)),
};
const PECHO: Record<Diseno['pecho'], (d: Diseno['col']) => string> = {
  v: ([, , a, , z]) => p('M96 84H164L130 128Z', a) + c(130, 106, 17, '#1f2d52') + g('luz', c(130, 106, 12, z) + c(126, 102, 4, '#fff')),
  estrella: ([, , a, , z]) => c(130, 110, 24, '#1f2d52') + estrella5(130, 111, 19, a) + g('luz', c(130, 112, 7, z)),
  corazon: ([, , , , z]) => c(130, 110, 24, '#1f2d52') + g('luz', p('M130 127Q108 112 114 101Q122 92 130 102Q138 92 146 101Q152 112 130 127Z', z)) + c(122, 104, 3, '#fff'),
  rayo: ([, , a, , z]) => p('M92 88H168L156 132H104Z', '#1f2d52') + g('luz', p('M136 90L112 114H128L122 132L148 106H132Z', z)) + r(98, 134, 64, 5, 2, a),
  reactor: ([, , a, , z]) => c(130, 110, 25, a) + c(130, 110, 20, '#1f2d52') + g('luz', c(130, 110, 14, z) + c(125, 105, 5, '#fff')) + Array.from({ length: 6 }, (_, i) => m(`rotate(${i * 60} 130 110)`, r(127, 91, 6, 8, 1, '#1f2d52'))).join(''),
};
/** Armas en la mano derecha del robot (lado del kaiju). */
const ARMA: Record<Diseno['arma'], (d: Diseno['col']) => string> = {
  espada: ([, b, a, , z]) => p('M202 182L234 34Q240 22 244 36L218 186Z', z + '66') + p('M205 182L236 46Q239 40 241 48L215 186Z', z) + p('M208 182L237 54L213 186Z', '#fff') + m('rotate(12 208 190)', r(192, 180, 34, 8, 3, a) + r(203, 186, 12, 28, 3, M) + c(209, 214, 6, b)),
  martillo: ([a0, , a, w]) => m('rotate(10 200 190)', r(195, 60, 11, 156, 4, '#7a5640') + r(164, 32, 74, 44, 9, w) + r(164, 32, 74, 13, 7, LUZ) + r(156, 38, 14, 32, 4, a0) + r(232, 38, 14, 32, 4, a0) + r(192, 32, 18, 44, 0, a)),
  lanza: ([, b, a, , z]) => m('rotate(8 200 190)', r(196, 30, 8, 214, 4, M) + p('M200 -34L218 20L200 40L182 20Z', z) + p('M200 -34L200 40L182 20Z', '#ffffff88') + r(186, 36, 28, 9, 3, a) + p('M188 46H212L206 68H194Z', b)),
  hacha: ([, , a, w, z]) => m('rotate(10 200 190)', r(195, 40, 10, 180, 4, M) + p('M204 38Q250 26 256 70Q250 112 204 98Q216 68 204 38Z', w) + p('M240 40Q254 50 256 70Q252 96 238 104Q246 70 240 40Z', z) + p('M196 50L170 68L196 86Z', a) + c(200, 68, 10, a)),
  punos: ([a0, b, a, , z]) => par(r(32, 146, 60, 54, 18, a0) + r(32, 146, 60, 18, 12, LUZ) + [40, 53, 66, 79].map((x) => r(x - 5, 184, 12, 20, 5, b)).join('') + c(62, 168, 10, a) + g('luz', c(62, 168, 6, z))),
  escudo: ([a0, , a, w, z]) => p('M170 112Q206 122 240 112Q246 190 205 222Q166 190 170 112Z', a) + p('M177 121Q206 129 233 121Q236 184 205 212Q174 184 177 121Z', a0) + p('M177 121Q191 125 205 126V212Q174 184 177 121Z', LUZ) + estrella5(205, 160, 18, w) + g('luz', c(205, 161, 6, z)),
  taladro: ([a0, , a, w]) => r(172, 146, 46, 34, 8, a0) + r(168, 176, 54, 10, 3, a) + p('M172 186H218L195 262Z', w) + l('M174 194L214 200M179 210L209 216M185 226L205 231M190 242L200 245', M, 4),
  estrella: ([, b, a, , z]) => Array.from({ length: 4 }, (_, i) => m(`rotate(${i * 90} 206 178)`, p('M206 178L190 160L206 116L222 160Z', i % 2 ? a : z))).join('') + c(206, 178, 14, b) + c(206, 178, 6, '#fff'),
};

export function mechaModelo(d: Diseno): Modelo {
  const [a0, b, a, w] = d.col;
  const z = d.col[4];
  const piezas: PiezaModelo[] = [
    { id: 'alas', osc: [130, 110, 0.03, 2], svg: ESPALDA[d.espalda](d.col) },
    { id: 'piernas', svg: p('M88 172H172L166 192H94Z', M) + PIERNAS[d.piernas](d.col) },
    { id: 'brazos', osc: [130, 110, 0.035, 3], svg: par(r(54, 112, 26, 34, 6, w) + r(46, 142, 40, 42, 8, a0) + r(46, 170, 40, 14, 5, SOM) + r(52, 180, 28, 16, 4, M) + c(66, 190, 7, z) + HOMBROS[d.hombros](d.col)) },
    { id: 'torso', svg: p('M80 84H180L174 146L160 176H100L86 146Z', w) + p('M80 84H180L176 128H84Z', a0) + p('M80 84H130V128H84Z', LUZ) + PECHO[d.pecho](d.col) + p('M100 176L90 146H170L160 176Z', SOM) + r(108, 150, 44, 7, 2, M) + r(112, 162, 36, 7, 2, a) + r(122, 172, 16, 12, 3, b) },
    { id: 'cabeza', svg: r(116, 72, 28, 14, 3, M) + CASCO[d.casco](d.col) },
    { id: 'plasma', osc: [194, 190, 0.05, 2.4], svg: ARMA[d.arma](d.col) },
  ];
  const ordenes = [['piernas', 'torso', 'brazos', 'alas', 'cabeza', 'plasma'], ['torso', 'cabeza', 'brazos', 'piernas', 'plasma', 'alas'], ['alas', 'torso', 'piernas', 'cabeza', 'brazos', 'plasma'], ['cabeza', 'torso', 'alas', 'brazos', 'piernas', 'plasma']];
  return { w: 260, h: 280, piezas, orden: ordenes[DISENOS.indexOf(d) % 4] };
}
