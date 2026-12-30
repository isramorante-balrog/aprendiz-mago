import type { Camino } from './temas';

/** Paisaje del camino de lecciones: cada mundo se recorre por cuatro regiones separadas por ríos. */
type Pt = [number, number];
interface Region { piso: string; borde: string; mancha: string; cosas: string[]; rio?: 'agua' | 'lava' | 'magia' | 'nubes' }
const R = (piso: string, borde: string, mancha: string, cosas: string, rio?: Region['rio']): Region => ({ piso, borde, mancha, cosas: cosas.split(' '), rio });

export const REGIONES: Region[][] = [
  [R('#8fdc7a', '#62b557', '#a9e894', '@arbol @flores mariposa @arbol @mata conejo casa @flores'), R('#f7e2a6', '#dcbc72', '#fff0c4', '@palmera @roca tortuga pelota @palmera barco @estrellamar'), R('#c3a6ee', '#9474cc', '#d4bcf6', '@hongo @hongo caracol @flores @cristal unicornio @hongo'), R('#bfe8ff', '#8cc6ea', '#def4ff', '@nube sol cometa @nube globo @nube @arcoiris', 'nubes')],
  [R('#f0be68', '#cc9240', '#f8d28c', '@arbolito calabaza @heno @arbolito gallo zorro @heno'), R('#f6d892', '#d9b264', '#ffe8b4', '@cactus camello @roca @cactus iguana @cactus'), R('#b59684', '#8c6f60', '#c6aa98', '@cristal @roca pala @cristal cofre @roca murciélago'), R('#a4d98c', '#74b260', '#baeaa4', '@bandera castillo @arbol caballero @bandera torre @mata princesa')],
  [R('#f7e2a6', '#dcbc72', '#fff0c4', '@palmera pelota @roca @palmera tortuga faro @estrellamar'), R('#58c6de', '#329cb8', '#7cd8ea', '@coral pez @coral pulpo @algas @coral delfín @burbujas'), R('#bfe08a', '#8cb85a', '#d2eea6', '@palmera cofre pirata @palmera loro @roca barco @hongo'), R('#3f7fc4', '#2a5c9a', '#5494d6', '@algas ballena @coral ancla @burbujas tiburón sirena @cristal')],
  [R('#c3cfde', '#94a4ba', '#d6dfea', '@edificio semáforo @edificio auto @farol camión @edificio'), R('#aeda72', '#7fb048', '#c2e88e', '@arbol vaca tractor @heno @arbol caballo casa @flores'), R('#e8bf8e', '#c4945e', '#f4d3a8', 'tren @cactus @roca @heno moto @cactus'), R('#a6dcf4', '#74b8da', '#c8ecfb', '@nube avión @nube helicóptero globo @nube @arcoiris', 'nubes')],
  [R('#6cbb62', '#478f46', '#82cc76', '@palmera dinosaurio @hongo @mata @palmera huevo @flores'), R('#8fa85a', '#667c3c', '#a2ba6c', '@hongo rana @mata @roca caracol @algas dino'), R('#93545a', '#6a363e', '#a8666a', 'volcán @roca @lava dragón @roca @lava', 'lava'), R('#6a5a9e', '#4a3c78', '#7e6eb4', '@cristal murciélago @cristal tiranosaurio gema @roca @cristal', 'magia')],
  [R('#bccadc', '#8c9cb6', '#d0dbe9', '@edificio auto @farol @edificio bicicleta @edificio'), R('#d6b89a', '#ab8a68', '#e6ccb2', '@engrane robot @edificio grúa @engrane excavadora'), R('#9ab6a4', '#6c8c78', '#b0c8b8', '@farol tren @engrane robotina @arbolito @bandera'), R('#7a80c4', '#555a9c', '#9096d4', '@crater cohete @crater astronauta planeta @cristal estrella', 'magia')],
  [R('#e6f4ff', '#b2d2ea', '#fff', '@pinonieve @muneco @pinonieve lobo @roca @pinonieve'), R('#b0e2f8', '#7abcdc', '#d0f0ff', 'iglú pingüino @cristal foca @cristal @pinonieve'), R('#ccd6ea', '#98a6c4', '#e2e9f6', '@roca @pinonieve águila @roca cabra @bandera'), R('#6570c4', '#454e98', '#7c86d4', '@cristal búho estrella @pinonieve @cristal luna', 'magia')],
  [R('#4c8a78', '#316454', '#5e9e8a', '@arbol @farol búho @flores gato @farol @hongo'), R('#9a6aa8', '#724a82', '#ae80ba', '@libros libro @farol @libros lápiz @libros'), R('#6658cc', '#463a9c', '#7c6ede', '@cristal mago estrella @hongo hada @cristal', 'magia'), R('#b84a66', '#8a2f48', '#cc627c', '@telon @farol corona @telon @bandera payaso', 'magia')],
];

const c = (x: number, y: number, r: number, f: string) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
const r = (x: number, y: number, w: number, h: number, q: number, f: string) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${q}" fill="${f}"/>`;
const p = (d: string, f: string) => `<path d="${d}" fill="${f}"/>`;
const l = (d: string, s: string, w: number) => `<path d="${d}" stroke="${s}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
/** Adornos de 100×100 con los pies en y = 96. */
export const COSAS: Record<string, (k: number) => string> = {
  cono: () => r(16, 86, 68, 10, 4, '#d9541e') + p('M50 14L72 88H28Z', '#ff7a2e') + p('M42 40H58L62 54H38Z', '#fff') + p('M36 64H64L68 76H32Z', '#fff'),
  antena: (k) => l('M50 96V34M50 60L28 96M50 60L72 96', '#6a78b8', 6) + p('M20 34Q26 6 58 8Q46 38 20 34Z', '#e8eeff') + p('M20 34Q34 34 58 8Q46 38 20 34Z', '#a8b8e8') + l('M40 22L56 34', '#6a78b8', 4) + c(58, 36, 6, ['#6affff', '#ff7da0', '#ffd84a'][k % 3]),
  huevo: (k) => l('M14 90Q50 104 86 90', '#a8713f', 9) + p('M50 24Q78 44 78 68Q78 92 50 92Q22 92 22 68Q22 44 50 24Z', ['#fff3d8', '#d8f0c8', '#d0e8ff'][k % 3]) + c(40, 52, 7, ['#6ab86a', '#e8743a', '#8a6ae0'][k % 3]) + c(62, 64, 9, ['#6ab86a', '#e8743a', '#8a6ae0'][k % 3]) + c(40, 78, 5, ['#6ab86a', '#e8743a', '#8a6ae0'][k % 3]) + l('M12 94Q50 84 88 94', '#c08a50', 6),
  paleta: (k) => { const [a, b] = [['#ff7da0', '#fff'], ['#5ac8f0', '#fff'], ['#ffc83a', '#ff8a5a']][k % 3]; return r(46, 50, 8, 46, 4, '#fff6e6') + c(50, 36, 30, a) + l('M50 36Q58 30 58 40Q54 50 42 46Q32 36 42 24Q58 14 70 30', b, 6); },
  arbol: () => r(43, 60, 14, 36, 5, '#8b5a3a') + c(50, 34, 28, '#3f9e58') + c(30, 48, 18, '#3f9e58') + c(70, 48, 18, '#3f9e58') + c(42, 28, 15, '#5fbe74') + c(63, 42, 7, '#5fbe74'),
  arbolito: (k) => r(43, 60, 14, 36, 5, '#7d4f34') + c(50, 36, 27, ['#e8743a', '#d9524a', '#f0a02c'][k % 3]) + c(31, 50, 16, ['#e8743a', '#d9524a', '#f0a02c'][k % 3]) + c(69, 50, 16, ['#e8743a', '#d9524a', '#f0a02c'][k % 3]) + c(42, 30, 12, '#ffffff33'),
  palmera: () => l('M52 96Q44 66 54 36', '#a8713f', 10) + l('M47 80h9M47 66h9M50 52h8', '#8b5a2c', 3) + ['M54 36Q30 16 10 36Q32 30 54 40Z', 'M54 36Q78 16 98 36Q76 30 54 40Z', 'M54 36Q34 34 20 58Q38 44 56 42Z', 'M54 36Q76 36 88 58Q70 44 52 42Z', 'M54 38Q44 12 58 4Q66 18 58 38Z'].map((d, i) => p(d, i % 2 ? '#3fae62' : '#2f9452')).join('') + c(49, 42, 5, '#7a4a2a') + c(59, 43, 5, '#7a4a2a'),
  flores: (k) => [[24, 80], [50, 70], [74, 82]].map(([x, y], i) => { const f = ['#ff8fb0', '#fff', '#ffc233', '#c9a4ff'][(i + k) % 4]; return l(`M${x} 96V${y}`, '#3f9e58', 4) + [0, 1, 2, 3, 4].map((a) => c(x + 8 * Math.cos(a * 1.257), y + 8 * Math.sin(a * 1.257), 6.5, f)).join('') + c(x, y, 5.5, f === '#ffc233' ? '#fff' : '#ffd84a'); }).join(''),
  mata: () => c(28, 80, 18, '#3f9e58') + c(52, 70, 23, '#4fb26a') + c(76, 82, 16, '#3f9e58') + c(44, 66, 5, '#ff7d8c') + c(62, 76, 5, '#ff7d8c'),
  roca: (k) => p('M10 96Q8 66 34 54Q52 40 72 56Q94 68 92 96Z', ['#8d90a8', '#9a8f9e', '#7f8aa4'][k % 3]) + p('M34 54Q52 40 72 56Q56 58 46 74Q36 66 34 54Z', '#ffffff40'),
  hongo: (k) => p('M38 58H62Q60 80 68 96H32Q40 80 38 58Z', '#fff3df') + p('M8 60Q12 18 50 16Q88 18 92 60Q50 74 8 60Z', ['#e6455a', '#7a52c7', '#2f9ec4', '#f08a2c'][k % 4]) + c(34, 40, 8, '#fff') + c(62, 34, 9.5, '#fff') + c(80, 54, 5, '#fff') + c(50, 57, 5, '#fff'),
  cactus: () => r(39, 24, 22, 72, 11, '#4a9e5c') + l('M39 66H24V46M61 58H77V38', '#4a9e5c', 13) + l('M47 34V86M54 40V80', '#78c284', 2.5) + c(50, 24, 7, '#ff7da0'),
  heno: () => p('M12 96V70Q12 58 26 58H74Q88 58 88 70V96Z', '#eec24c') + l('M20 72H80M18 84H82M30 60L26 94M54 60V94M74 60L78 94', '#c9962c', 3),
  cristal: (k) => { const [a, b] = [['#6fe0f0', '#38b4d0'], ['#c79bff', '#9560e0'], ['#ff9cc4', '#e0609a']][k % 3]; return p('M50 6L66 34L58 96H40L34 34Z', a) + p('M50 6L66 34L58 96H50Z', b) + p('M26 44L36 60L36 96H20L14 62Z', a) + p('M26 44L36 60V96H27Z', b) + p('M76 40L88 62L82 96H64L66 60Z', a) + p('M76 40L88 62L82 96H75Z', b) + p('M46 22L42 40L44 60Z', '#ffffffa0'); },
  nube: () => `<g opacity=".95">${c(28, 66, 20, '#fff') + c(52, 54, 27, '#fff') + c(76, 66, 19, '#fff') + r(12, 62, 80, 26, 13, '#fff') + p('M16 78Q50 90 88 78Q84 88 76 88H26Q18 88 16 78Z', '#cfe6f6')}</g>`,
  arcoiris: () => ['#ff5a6e', '#ffa23a', '#ffd84a', '#4fc06c', '#3a9fe0'].map((f, i) => l(`M${10 + i * 7} 90A${40 - i * 7} ${40 - i * 7} 0 0 1 ${90 - i * 7} 90`, f, 7.4)).join('') + c(16, 88, 13, '#fff') + c(30, 90, 10, '#fff') + c(84, 88, 13, '#fff') + c(70, 90, 10, '#fff'),
  estrellamar: () => p('M50 38L60 62L86 64L66 78L72 96L50 86L28 96L34 78L14 64L40 62Z', '#ff8a5a') + c(44, 70, 3, '#7a2b20') + c(56, 70, 3, '#7a2b20') + l('M45 77Q50 81 55 77', '#7a2b20', 2.5),
  coral: (k) => { const f = ['#ff7d9c', '#ff9a4a', '#b482f0', '#ffd24a'][k % 4]; return l('M50 96V44M50 74Q28 72 26 46M50 66Q74 64 76 36M26 58Q14 56 12 42M76 52Q90 50 90 34M50 48Q42 34 46 20', f, 11) + c(46, 18, 7, '#ffffff66') + c(76, 34, 5, '#ffffff66'); },
  algas: () => l('M28 96Q14 76 28 58T26 20', '#2f9c72', 9) + l('M52 96Q66 74 50 54T56 10', '#46b886', 10) + l('M76 96Q64 78 78 62T74 32', '#2f9c72', 9),
  burbujas: () => [[30, 74, 15], [62, 50, 20], [36, 26, 10], [78, 84, 9]].map(([x, y, q]) => c(x, y, q, '#ffffff40') + `<circle cx="${x}" cy="${y}" r="${q}" fill="none" stroke="#ffffffb0" stroke-width="2.5"/>` + c(x - q * 0.35, y - q * 0.4, q * 0.2, '#fff')).join(''),
  edificio: (k) => { const f = ['#ef8a5a', '#5a9ee0', '#9a78d8', '#4fb89a'][k % 4]; return r(22, 14, 56, 82, 5, f) + r(60, 14, 18, 82, 5, '#00000018') + [0, 1, 2, 3].map((j) => [0, 1, 2].map((i) => r(30 + i * 15, 24 + j * 15, 10, 9, 2, (i + j + k) % 3 ? '#fff6c8' : '#ffffff70')).join('')).join('') + r(42, 82, 16, 14, 3, '#4a3560') + r(18, 10, 64, 8, 3, '#ffffff90'); },
  farol: () => r(46, 38, 8, 58, 3, '#4a4468') + r(36, 90, 28, 7, 3, '#4a4468') + c(50, 26, 26, '#ffe06640') + p('M36 14H64L60 40H40Z', '#ffe066') + p('M32 14L50 2L68 14Z', '#4a4468') + r(38, 39, 24, 5, 2, '#4a4468'),
  engrane: (k) => { const f = ['#8a96b4', '#e09a3c', '#c0705a'][k % 3]; return `<g>${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<rect x="42" y="14" width="16" height="18" rx="4" fill="${f}" transform="rotate(${i * 45} 50 56)"/>`).join('')}${c(50, 56, 31, f)}${c(50, 56, 14, '#ffffff90')}${c(50, 56, 21, '#00000018')}</g>`; },
  crater: () => `<ellipse cx="50" cy="78" rx="44" ry="18" fill="#a6acdf"/><ellipse cx="50" cy="80" rx="33" ry="12" fill="#4c5196"/><ellipse cx="50" cy="84" rx="26" ry="7" fill="#5c62ac"/>`,
  pinonieve: () => r(44, 80, 12, 16, 3, '#7d5238') + p('M50 46L84 86H16Z', '#2f8a72') + p('M50 26L78 62H22Z', '#3a9c82') + p('M50 6L70 38H30Z', '#48ae92') + p('M50 6L61 24Q54 20 50 28Q45 20 39 24Z', '#fff') + p('M35 46Q28 54 22 62Q34 56 40 62Q44 54 50 62Q56 54 62 62Q66 56 78 62L68 49Q50 56 35 46Z', '#fff') + p('M16 86Q28 78 36 86Q44 78 52 86Q62 78 70 86Q78 80 84 86L74 74Q50 82 26 74Z', '#fff'),
  muneco: () => c(50, 74, 24, '#fff') + c(50, 40, 17, '#fff') + c(56, 78, 19, '#dcebf7') + c(48, 72, 20, '#fff') + r(36, 18, 28, 5, 2, '#3b2b60') + r(41, 4, 18, 16, 2, '#3b2b60') + c(44, 38, 2.6, '#2b2350') + c(56, 38, 2.6, '#2b2350') + p('M50 42L66 46L50 47Z', '#ff8a2b') + p('M34 52Q50 62 66 52V58Q50 67 34 58Z', '#e6455a') + l('M28 68L10 56M72 68L90 56', '#7d5238', 4),
  lava: () => `<ellipse cx="50" cy="76" rx="46" ry="19" fill="#4a2430"/><ellipse cx="50" cy="75" rx="39" ry="14" fill="#ff7a2a"/><ellipse cx="46" cy="73" rx="24" ry="7.5" fill="#ffc83a"/>` + c(66, 60, 6, '#ff9a3a') + c(38, 52, 4, '#ffc83a'),
  libros: (k) => ['#e6455a', '#2f9ec4', '#f2a93b', '#4fb26a'].map((f, i) => { const q = ['#e6455a', '#2f9ec4', '#f2a93b', '#4fb26a'][(i + k) % 4]; return f && r(16 + (i % 2) * 6, 78 - i * 18, 62, 17, 4, q) + r(66 + (i % 2) * 6, 81 - i * 18, 14, 11, 1, '#fff6df') + r(26 + (i % 2) * 6, 78 - i * 18, 6, 17, 0, '#ffffff66'); }).join(''),
  bandera: (k) => r(26, 6, 7, 90, 3, '#8b5a3a') + p('M33 10Q56 2 88 16Q70 28 88 42Q56 34 33 44Z', ['#e6455a', '#7a52c7', '#2f9ec4'][k % 3]) + c(29.5, 6, 6, '#ffc72e') + c(54, 25, 7, '#ffd84a'),
  telon: () => r(6, 88, 88, 8, 3, '#7a4a2a') + r(12, 14, 76, 76, 4, '#3a1838') + p('M12 14H50Q46 60 16 90H12Z', '#ff5a74') + p('M88 14H50Q54 60 84 90H88Z', '#ff5a74') + l('M24 18Q24 56 15 84M36 18Q34 52 22 80M76 18Q76 56 85 84M64 18Q66 52 78 80', '#c43552', 3) + p('M8 8H92V20Q82 30 71 20Q61 30 50 20Q39 30 29 20Q18 30 8 20Z', '#ffc72e') + p('M50 50L54 60L64 61L56 68L59 78L50 72L41 78L44 68L36 61L46 60Z', '#ffe066'),
};
const azar = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const num = (n: number) => Math.round(n * 10) / 10;

interface Opc { mundo: number; ancho: number; alto: number; vertical: boolean; pasos: number; punto: (t: number) => Pt; nodo: number; /** Aventura elegida por el niño. */ tema: { camino: Camino; cosas: string[] } }
/** Adorno del camino que responde al toque. */
export interface Cosa { id: string; /** Variante de color. */ v: number; x: number; y: number; t: number; voltea: boolean }
export const regionDe = (i: number, pasos: number) => Math.min(3, Math.floor((i * 4) / pasos));

/** Dibuja el suelo, los ríos con sus puentes y los adornos, sin tapar nunca el camino. */
export function paisaje({ mundo, ancho, alto, vertical, pasos, punto, nodo, tema }: Opc): { suelo: string; cosas: Cosa[] } {
  const regs = REGIONES[mundo - 1];
  const cruza = vertical ? ancho : alto;
  const sale: string[] = [];
  // Las regiones se dibujan de la última a la primera: cada una se encima en la anterior
  const cortes = [0, 1, 2, 3].map((k) => { let i = 0; while (regionDe(i, pasos) < k) i++; return i - 0.5; });
  const onda = (k: number, q: number) => { const [x, y] = punto(cortes[k]); const c0 = vertical ? x : y; return (vertical ? y : x) + Math.sin((q - c0) / 70) * 17 + Math.sin((q - c0) / 31) * 6; };
  const linea = (k: number, mas: number) => { const s: string[] = []; for (let q = -20; q <= cruza + 20; q += 14) { const o = num(onda(k, q) + mas); s.push(vertical ? `${q} ${o}` : `${o} ${q}`); } return s; };
  sale.push(r(0, 0, ancho, alto, 0, regs[0].piso));
  const s = vertical ? -1 : 1;
  for (let k = 1; k < 4; k++) {
    const cierra = vertical ? `L${cruza + 20} -20L-20 -20Z` : `L${ancho + 20} ${cruza + 20}L${ancho + 20} -20Z`;
    const agua = { agua: ['#4fb4e6', '#8ad6f6'], lava: ['#ff7a2a', '#ffc83a'], magia: ['#8a5cf0', '#d0b0ff'], nubes: ['#ffffff', '#e2f3ff'] }[regs[k].rio ?? 'agua'];
    const d = 'M' + linea(k, 0).join('L');
    sale.push(p('M' + linea(k, -20 * s).join('L') + cierra, regs[k - 1].borde), l(d, agua[0], 34), l('M' + linea(k, 3).join('L'), agua[1], 5).replace('/>', ' stroke-dasharray="26 34"/>'), p('M' + linea(k, 17 * s).join('L') + cierra, regs[k].borde), p('M' + linea(k, 23 * s).join('L') + cierra, regs[k].piso));
  }
  const camino: Pt[] = []; for (let t = 0; t <= pasos - 1; t += 0.05) camino.push(punto(t));
  const libre = (x: number, y: number) => Math.min(...camino.map(([a, b]) => Math.hypot(a - x, b - y)));
  const enRegion = (x: number, y: number) => { let k = 0; for (let j = 1; j < 4; j++) { const v = vertical ? y : x; const o = onda(j, vertical ? x : y); if (vertical ? v < o : v > o) k = j; } return k; };
  const lejosRio = (x: number, y: number) => Math.min(...[1, 2, 3].map((j) => Math.abs((vertical ? y : x) - onda(j, vertical ? x : y))));
  // Manchas y briznas del suelo
  const n = Math.round((ancho * alto) / 5200);
  for (let i = 0; i < n; i++) {
    const x = num(azar(i + 1) * ancho); const y = num(azar(i + 900) * alto);
    if (lejosRio(x, y) < 44) continue;
    const g = regs[enRegion(x, y)];
    sale.push(i % 3 ? `<ellipse cx="${x}" cy="${y}" rx="${num(12 + azar(i) * 20)}" ry="${num(5 + azar(i) * 6)}" fill="${g.mancha}" opacity=".7"/>` : l(`M${x - 6} ${y - 7}L${x - 2} ${y}M${x} ${y - 10}V${y}M${x + 6} ${y - 7}L${x + 2} ${y}`, g.borde, 2.6));
  }
  // Adornos: candidatos en rejilla movida, los de más arriba primero para que se encimen bien
  const puestos: { x: number; y: number; t: number; k: number }[] = [];
  const paso = nodo * 0.62; const vez = [0, 0, 0, 0]; let cuenta = 0;
  for (let j = 0; j * paso < alto + paso; j++) for (let i = 0; i * paso < ancho + paso; i++) {
    const q = j * 57 + i * 13 + mundo * 101;
    const x = (i + azar(q) * 0.8) * paso; const y = (j + azar(q + 5) * 0.8) * paso; const t = nodo * (0.62 + azar(q + 9) * 0.4);
    const cy = y - t * 0.42;
    if (libre(x, cy) < nodo * 0.62 + t * 0.42 || lejosRio(x, cy) < t * 0.6 + 16 || y > alto + t * 0.1 || y < t * 0.8 || x < t * 0.1 || x > ancho - t * 0.1) continue;
    if (puestos.some((o) => Math.hypot(o.x - x, o.y - y) < (o.t + t) * 0.56)) continue;
    puestos.push({ x, y, t, k: enRegion(x, cy) });
  }
  // Primero los que quedan junto al camino, para que ahí salgan los personajes
  const cosas: Cosa[] = [];
  let turno = 0;
  for (const o of puestos.sort((a, b) => a.y - b.y)) {
    const g = regs[o.k];
    // Dos de cada tres adornos son de la aventura elegida: el cambio se nota desde lejos
    const suyo = turno++ % 3 !== 1; const v = suyo ? cuenta++ : vez[o.k]++;
    const id = suyo ? tema.cosas[v % tema.cosas.length] : g.cosas[v % g.cosas.length];
    cosas.push({ id, v, x: num(o.x), y: num(o.y), t: num(o.t), voltea: !id.startsWith('@') && o.x > (vertical ? ancho / 2 : Infinity) });
    sale.push(`<ellipse cx="${num(o.x)}" cy="${num(o.y)}" rx="${num(o.t * 0.36)}" ry="${num(o.t * 0.09)}" fill="#1d1650" opacity=".18"/>`);
  }
  // Camino, puentes
  const trazo = 'M' + camino.map(([x, y]) => `${num(x)} ${num(y)}`).join('L');
  const q = tema.camino; const A = 38 * (q.ancho ?? 1);
  sale.push(l(trazo, '#2b1c604a', A).replace('/>', ' transform="translate(0 7)"/>'), l(trazo, q.orilla, A), l(trazo, q.piso, A - 9));
  if (q.franjas) q.franjas.forEach((f, i) => sale.push(l(trazo, f, (A - 8) * (1 - i / q.franjas!.length))));
  sale.push(l(trazo, q.raya, 5).replace('/>', ` stroke-dasharray="${q.patron}"/>`));
  for (let k = 1; k < 4; k++) for (let i = -4; i <= 4; i++) {
    const [x, y] = punto(cortes[k] + (i * 8.6) / (nodo * 2.3)); const [a, b] = punto(cortes[k] + (i * 8.6) / (nodo * 2.3) + 0.01);
    sale.push(`<rect x="-4" y="-25" width="8" height="50" rx="3" fill="${i % 2 ? '#b97a48' : '#cd8d57'}" transform="translate(${num(x)} ${num(y)}) rotate(${num((Math.atan2(b - y, a - x) * 180) / Math.PI)})"/>`);
  }
  return { suelo: sale.join(''), cosas };
}
