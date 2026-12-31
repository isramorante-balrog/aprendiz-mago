import type { Foco, Leccion, Modo, Unidad } from './tipos';
import { oracionesDe } from './oraciones';

/**
 * Currículo completo: 8 unidades y 117 lecciones.
 *
 * Para ampliar: agrega una fila con `leccion(...)` en el orden en que se enseña.
 * `tests/curriculo.test.ts` falla si una palabra usa algo que aún no se ha visto.
 */
export const UNIDADES: Unidad[] = [
  { n: 1, nombre: 'Las Vocales Mágicas', lema: 'Bosque de los Ecos', icono: 'abeja', colores: { cielo: '#8fe0e8', cielo2: '#e6f8d8', suelo: '#57b65a', suelo2: '#2f8650', acento: '#ff7a4d' } },
  { n: 2, nombre: 'Primeras Consonantes', lema: 'Aldea Mapache', icono: 'pato', colores: { cielo: '#ffd08a', cielo2: '#fff0c9', suelo: '#e08b4c', suelo2: '#b3603a', acento: '#2f9ec4' } },
  { n: 3, nombre: 'La Gran Expansión', lema: 'Puerto Susurro', icono: 'ballena', colores: { cielo: '#6cc4f2', cielo2: '#d3f1fb', suelo: '#f0cf8a', suelo2: '#d1a157', acento: '#ef5b6b' } },
  { n: 4, nombre: 'Palabras en Marcha', lema: 'Valle de los Gigantes', icono: 'dinosaurio', colores: { cielo: '#ffb48f', cielo2: '#ffe6bf', suelo: '#8bb04a', suelo2: '#5c7f35', acento: '#7a52c7' } },
  { n: 5, nombre: 'Sílabas Cerradas', lema: 'Volcán Rezongón', icono: 'volcán', colores: { cielo: '#6d4a86', cielo2: '#f58f6c', suelo: '#7b4652', suelo2: '#4f2d3f', acento: '#ffc233' } },
  { n: 6, nombre: 'Sílabas Trabadas', lema: 'Ciudad Engrane', icono: 'tren', colores: { cielo: '#7fa8d9', cielo2: '#dfe9f5', suelo: '#7d8ba3', suelo2: '#566279', acento: '#ff8a2b' } },
  { n: 7, nombre: 'Palabras Poderosas', lema: 'Cumbres de Hielo', icono: 'pingüino', colores: { cielo: '#4a7fd1', cielo2: '#c4e8ff', suelo: '#eaf6ff', suelo2: '#a9cdec', acento: '#e0518f' } },
  { n: 8, nombre: 'El Teatro de las Oraciones', lema: 'Torre de las Estrellas', icono: 'mago', colores: { cielo: '#1b2560', cielo2: '#6b4aa8', suelo: '#3f3a86', suelo2: '#29245f', acento: '#ffc233' } },
];

const lecciones: Leccion[] = [];
const contador: Record<number, number> = {};

interface Datos {
  foco?: Foco[];
  ensena?: string[];
  silabas?: string;
  palabras?: string;
  extra?: string;
  iniciales?: Record<string, string[]>;
  modos: Modo[];
  oraciones?: boolean;
  repaso?: boolean;
  /** Lecciones agregadas después: conservan el número de las que ya existían, y con él el progreso guardado. */
  id?: string;
}

const lista = (s?: string) => (s ? s.trim().split(/\s+/) : []);

function leccion(unidad: number, titulo: string, icono: string, d: Datos): void {
  if (!d.id) contador[unidad] = (contador[unidad] ?? 0) + 1;
  const id = d.id ?? `${unidad}-${contador[unidad]}`;
  lecciones.push({
    id, unidad, titulo, icono,
    foco: d.foco ?? [], ensena: d.ensena ?? [],
    silabas: lista(d.silabas), palabras: lista(d.palabras), extra: lista(d.extra),
    iniciales: d.iniciales, repaso: d.repaso, oraciones: d.oraciones ? oracionesDe(id) : undefined, modos: d.modos,
  });
}
/** Frases con lo aprendido hasta aquí: leer oraciones no espera al último mundo. */
const FRA: Modo[] = ['frase', 'detective', 'teatro', 'parejas', 'frase', 'detective', 'teatro'];
const frases = (unidad: number, n: number, titulo: string, icono: string, silabas: string, palabras: string) => leccion(unidad, titulo, icono, { id: `${unidad}-f${n}`, silabas, palabras, oraciones: true, modos: FRA });
const ENTRENA: Modo[][] = [
  ['silabas', 'constructor', 'lluvia', 'inicial', 'parejas', 'detective', 'perdida'],
  ['inicial', 'perdida', 'silabas', 'constructor', 'detective', 'parejas', 'lluvia'],
  ['lluvia', 'parejas', 'constructor', 'silabas', 'perdida', 'detective', 'constructor'],
  ['parejas', 'silabas', 'perdida', 'lluvia', 'constructor', 'inicial', 'detective'],
];
/** Entrenamiento acumulado: mezcla lo más nuevo del mundo con lo anterior, y al jugar da prioridad a lo que falta afirmar. */
function entrena(unidad: number, n: number, titulo: string, icono: string): void {
  const ls = lecciones.filter((l) => l.unidad === unidad && !l.repaso && !l.oraciones && l.palabras.length);
  const silabas = [...new Set(ls.slice(-6).flatMap((l) => l.silabas))]; const palabras = [...new Set(ls.slice(-7).flatMap((l) => l.palabras))];
  leccion(unidad, titulo, icono, { id: `${unidad}-r${n}`, repaso: true, silabas: silabas.join(' '), palabras: palabras.join(' '), modos: ENTRENA[(unidad + n) % ENTRENA.length] });
}
const f = (grafema: string, fonema: string, ancla: string): Foco => ({ grafema, fonema, ancla });

// ───────────── Unidad 1 · Vocales ─────────────
const A = ['auto', 'avión', 'abeja', 'árbol', 'araña', 'anillo', 'águila', 'ancla', 'abanico', 'ajo'];
const E = ['excavadora', 'estrella', 'elefante', 'escudo', 'espada', 'escalera', 'erizo', 'escoba', 'espejo', 'esponja'];
const I = ['iguana', 'isla', 'imán', 'iglú', 'iglesia', 'insecto'];
const O = ['ogro', 'oso', 'ojo', 'ola', 'olla', 'oveja', 'oreja', 'oruga', 'ocho'];
const U = ['universo', 'uva', 'unicornio', 'uno', 'uña'];
const VOC: Modo[] = ['detective', 'trazo', 'detective', 'lluvia', 'detective', 'trazo'];
leccion(1, 'A de auto', 'auto', { foco: [f('a', 'a', 'auto')], ensena: ['a'], silabas: 'a', iniciales: { a: A, o: O, u: U }, modos: VOC });
leccion(1, 'E de excavadora', 'excavadora', { foco: [f('e', 'e', 'excavadora')], ensena: ['e'], silabas: 'a e', iniciales: { e: E, a: A, o: O }, modos: VOC });
leccion(1, 'I de iguana', 'iguana', { foco: [f('i', 'i', 'iguana')], ensena: ['i'], silabas: 'a e i', iniciales: { i: I, a: A, e: E }, modos: VOC });
leccion(1, 'O de ogro', 'ogro', { foco: [f('o', 'o', 'ogro')], ensena: ['o'], silabas: 'a e i o', iniciales: { o: O, i: I, e: E }, modos: VOC });
leccion(1, 'U de universo', 'universo', { foco: [f('u', 'u', 'universo')], ensena: ['u'], silabas: 'a e i o u', iniciales: { u: U, a: A, i: I }, modos: VOC });
leccion(1, 'Orejas de búho', 'búho', { silabas: 'a e i o u', iniciales: { a: A, e: E, i: I, o: O, u: U }, modos: ['silabas', 'lluvia', 'detective', 'inicial', 'trazo', 'detective'] });
leccion(1, '¿Con qué empieza?', 'imán', { silabas: 'a e i o u', iniciales: { a: A, e: E, i: I, o: O, u: U }, modos: ['inicial', 'parejas', 'detective', 'trazo', 'lluvia', 'silabas'] });
leccion(1, 'Entrenamiento de vocales', 'tambor', { id: '1-r1', repaso: true, silabas: 'a e i o u', iniciales: { a: A, e: E, i: I, o: O, u: U }, modos: ['lluvia', 'inicial', 'trazo', 'silabas', 'detective', 'parejas'] });
leccion(1, 'Grandes y chiquitas', 'elefante', { silabas: 'a e i o u', iniciales: { a: A, e: E, i: I, o: O, u: U }, modos: ['parejas', 'detective', 'trazo', 'lluvia', 'parejas', 'detective'] });
leccion(1, 'Concierto de vocales', 'guitarra', { silabas: 'a e i o u', iniciales: { a: A, e: E, i: I, o: O, u: U }, modos: ['inicial', 'trazo', 'silabas', 'lluvia', 'detective', 'parejas'] });

// ───────────── Unidad 2 · m p s l t d n ─────────────
const CV: Modo[] = ['detective', 'trazo', 'fusion', 'silabas', 'lluvia', 'inicial', 'constructor', 'perdida'];
const REP: Modo[] = ['parejas', 'silabas', 'constructor', 'detective', 'inicial', 'lluvia', 'constructor'];
/** Puente entre las vocales y las sílabas: dos sonidos seguidos se leen juntos. */
leccion(2, 'Vocales que se juntan', 'burro', { id: '2-v1', ensena: ['sil:au', 'sil:ia', 'sil:ui', 'sil:oa', 'sil:ea'], silabas: 'au ia ui oa ea', modos: ['silabas', 'lluvia', 'trazo', 'detective', 'silabas'] });
leccion(2, 'M de mamá', 'mamá', { foco: [f('m', 'm', 'mamá')], ensena: ['m', 'tilde'], silabas: 'ma me mi mo mu', palabras: 'mamá mimo', extra: 'ama amo mía', modos: CV });
leccion(2, 'P de papá', 'papá', { foco: [f('p', 'p', 'papá')], ensena: ['p'], silabas: 'pa pe pi po pu', palabras: 'papá mapa puma papa', extra: 'pía mopa', modos: CV });
leccion(2, 'S de sapo', 'sapo', { foco: [f('s', 's', 'sapo')], ensena: ['s'], silabas: 'sa se si so su', palabras: 'sapo oso sopa mesa pesa', extra: 'masa piso suma osa', modos: CV });
leccion(2, 'Fiesta de M, P y S', 'sopa', { silabas: 'ma me mi mo mu pa pe pi po pu sa se si so su', palabras: 'mapa sapo mesa oso sopa puma mamá papá', extra: 'masa piso ama suma', modos: REP });
leccion(2, 'L de lupa', 'lupa', { foco: [f('l', 'l', 'lupa')], ensena: ['l'], silabas: 'la le li lo lu', palabras: 'lupa pala ola lima pila', extra: 'sala loma pelo mula lomo', modos: CV });
leccion(2, 'T de moto', 'moto', { foco: [f('t', 't', 'moto')], ensena: ['t'], silabas: 'ta te ti to tu', palabras: 'moto pato lata meta', extra: 'tapa pata tela tío tía', modos: CV });
entrena(2, 1, 'Entrenamiento de magos', 'copa');
leccion(2, 'D de dado', 'dado', { foco: [f('d', 'd', 'dado')], ensena: ['d'], silabas: 'da de di do du', palabras: 'dado dedo soda lodo', extra: 'todo moda seda lado', modos: CV });
leccion(2, 'N de nido', 'nido', { foco: [f('n', 'n', 'nido')], ensena: ['n'], silabas: 'na ne ni no nu', palabras: 'nido luna mono pino mano dino', extra: 'nota nene lona mina uno', modos: CV });
frases(2, 1, 'Mis primeras frases', 'pato', 'ma pa to na so mo', 'pato sopa moto mono mamá luna');
entrena(2, 2, 'Gimnasio de sílabas', 'pesa');
leccion(2, 'Mis primeras palabras', 'luna', { silabas: 'ma pe si lo tu da no', palabras: 'moto sapo luna pato dado nido lupa mono mesa mano', extra: 'todo sala pelo nota', modos: ['parejas', 'constructor', 'inicial', 'detective', 'constructor', 'lluvia', 'perdida'] });
frases(2, 2, 'Frases con papá', 'papá', 'di no pi la so da', 'dino lata papá lima sapo soda');

/** Reto de cierre: se cruzan todas las sílabas del mundo. */
const SUP: Modo[] = ['silabas', 'constructor', 'detective', 'inicial', 'lluvia', 'parejas', 'perdida'];
leccion(2, 'Torre de sílabas', 'torre', { silabas: 'ma pe si lu to di ne mo', palabras: 'luna sapo pato dado mapa pino lima sopa', extra: 'sala pelo masa nota', modos: SUP });

// ───────────── Unidad 3 · Expansión ─────────────
const CV3: Modo[] = ['detective', 'trazo', 'fusion', 'silabas', 'lluvia', 'inicial', 'constructor', 'parejas'];
const REG: Modo[] = ['silabas', 'detective', 'perdida', 'lluvia', 'constructor', 'parejas', 'perdida'];
leccion(3, 'F de foto', 'foto', { foco: [f('f', 'f', 'foto')], ensena: ['f'], silabas: 'fa fe fi fo fu', palabras: 'foto sofá', extra: 'fila fama fino', modos: CV3 });
leccion(3, 'R que ruge', 'rana', { foco: [f('r', 'rr', 'rana'), f('rr', 'rr', 'perro')], ensena: ['R', 'rr'], silabas: 'ra re ri ro ru', palabras: 'rana rosa remo perro torre', extra: 'ropa rama risa ruta tarro', modos: CV3 });
leccion(3, 'R suavecita', 'loro', { foco: [f('r', 'r', 'loro')], ensena: ['r'], silabas: 'ra re ri ro ru', palabras: 'loro pera toro faro', extra: 'aro puré duro mira', modos: ['silabas', 'constructor', 'perdida', 'parejas', 'constructor', 'detective', 'perdida'] });
leccion(3, 'B de bota', 'bota', { foco: [f('b', 'b', 'bota')], ensena: ['b'], silabas: 'ba be bi bo bu', palabras: 'bota lobo bebé nube burro banana', extra: 'beso bola bata robo', modos: CV3 });
leccion(3, 'V de vela', 'vela', { foco: [f('v', 'b', 'vela')], ensena: ['v'], silabas: 'va ve vi vo vu', palabras: 'vela uva vaso nave pavo', extra: 'ave vida lava', modos: CV3 });
entrena(3, 1, 'Escuela de exploradores', 'remo');
leccion(3, 'Ca, co, cu', 'casa', { foco: [f('c', 'k', 'casa')], ensena: ['c'], silabas: 'ca co cu', palabras: 'casa cama copa carro vaca foca coco', extra: 'cuna boca saco pico', modos: CV3 });
frases(3, 1, 'Frases con mi perro', 'perro', 'pe rro fo ca va lo', 'perro foca vaca pera loro copa');
leccion(3, 'Que, qui', 'queso', { foco: [f('qu', 'k', 'queso')], ensena: ['qu'], silabas: 'que qui ca co cu', palabras: 'queso raqueta paquete buque', extra: 'aquí quema toque', modos: REG });
leccion(3, 'Ga, go, gu', 'gato', { foco: [f('g', 'g', 'gato')], ensena: ['g'], silabas: 'ga go gu', palabras: 'gato gota mago gusano bigote', extra: 'lago goma amigo', modos: CV3 });
leccion(3, 'Gue, gui', 'guitarra', { foco: [f('gu', 'g', 'guitarra')], ensena: ['gu'], silabas: 'gue gui ga go gu', palabras: 'guitarra águila gato gusano', extra: 'guía sigue guiso', modos: REG });
entrena(3, 2, 'Entrenamiento de piratas', 'pirata');
leccion(3, 'J, ge y gi', 'jirafa', { foco: [f('j', 'j', 'jirafa'), f('g', 'j', 'gema')], ensena: ['j', 'ge'], silabas: 'ja je ji jo ju ge gi', palabras: 'jirafa ojo caja jugo conejo abeja gema', extra: 'rojo jefe gira', modos: CV3 });
leccion(3, 'Ñ de piña', 'piña', { foco: [f('ñ', 'ñ', 'piña')], ensena: ['ñ'], silabas: 'ña ñe ñi ño ñu', palabras: 'piña niño niña araña moño muñeca', extra: 'uña baño año', modos: CV3 });
frases(3, 2, 'Frases con la jirafa', 'jirafa', 'ni ña que ga ji ra', 'niña queso gato guitarra jirafa araña');
leccion(3, 'CH de coche', 'coche', { foco: [f('ch', 'ch', 'coche')], ensena: ['ch'], silabas: 'cha che chi cho chu', palabras: 'coche leche chile cuchara mochila', extra: 'noche ducha chico', modos: CV3 });
leccion(3, 'LL de llave', 'llave', { foco: [f('ll', 'y', 'llave')], ensena: ['ll'], silabas: 'lla lle lli llo llu', palabras: 'llave silla gallo pollo olla anillo ballena camello', extra: 'ella calle bello', modos: CV3 });
entrena(3, 3, 'Olimpiada de letras', 'gallo');
leccion(3, 'Y de yoyo', 'yoyo', { foco: [f('y', 'y', 'yoyo')], ensena: ['y'], silabas: 'ya ye yi yo yu', palabras: 'yoyo rayo payaso', extra: 'yate joya ayuda', modos: CV3 });
leccion(3, 'La H callada', 'helado', { foco: [f('h', '', 'helado')], ensena: ['h'], silabas: 'ha he hi ho hu', palabras: 'helado hada hoja hacha búho', extra: 'hora humo hijo', modos: CV3 });
leccion(3, 'Z, ce y ci', 'zorro', { foco: [f('z', 's', 'zorro'), f('c', 's', 'cereza')], ensena: ['z', 'ce'], silabas: 'za zo zu ce ci', palabras: 'zorro taza zapato cereza cebolla lazo', extra: 'cena cine pozo', modos: CV3 });
frases(3, 3, 'Frases con la ballena', 'ballena', 'lle na co che zo rro', 'ballena coche bebé leche zorro llave');
leccion(3, 'K, W y X', 'koala', { foco: [f('k', 'k', 'koala'), f('w', 'w', 'kiwi'), f('x', 'x', 'taxi')], ensena: ['k', 'w', 'x'], silabas: 'ka ki ko wi xi', palabras: 'koala kiwi taxi', extra: 'kilo wifi karate', modos: CV3 });
leccion(3, 'Suenan igual', 'raqueta', { silabas: 'ca que qui co cu ga gue gui go gu', palabras: 'casa queso gato guitarra raqueta águila coco gusano', extra: 'aquí sigue toque lago', modos: REG });
entrena(3, 4, 'Entrenamiento de capitanes', 'nave');
leccion(3, 'La gran colección', 'ballena', { silabas: 'cha lla ña ja rra fe vi', palabras: 'ballena jirafa mochila piña payaso zorro perro conejo helado araña', extra: 'noche calle joya', modos: REP });
frases(3, 4, 'Frases de magia', 'mago', 'ma go pa lo ga llo', 'mago paloma abeja rosa gallo camello');
leccion(3, 'Torneo de letras', 'espada', { silabas: 'fa ro ba ca go ja cho lli', palabras: 'foca gato bota jirafa coche silla perro queso', extra: 'boca lago rojo', modos: SUP });

// ───────────── Unidad 4 · Palabras de 2, 3 y 4 sílabas ─────────────
const PAL: Modo[] = ['constructor', 'parejas', 'perdida', 'detective', 'constructor', 'trazo', 'perdida'];
const PAL2: Modo[] = ['parejas', 'constructor', 'detective', 'perdida', 'lluvia', 'constructor', 'parejas'];
leccion(4, 'Dos saltos', 'gallo', { silabas: 'ga llo ca rro nu be', palabras: 'gallo nube carro llave taza rayo zorro coche', extra: 'calle humo beso', modos: PAL });
leccion(4, 'Tres saltos', 'pelota', { silabas: 'pe lo ta ca mi sa', palabras: 'pelota camisa paloma tomate', extra: 'cocina semana bonito', modos: PAL2 });
leccion(4, 'Tesoros y cohetes', 'cohete', { silabas: 'co he te mo ne da', palabras: 'cohete moneda cometa tijera pirata', extra: 'camino tesoro mirada', modos: PAL });
leccion(4, 'Amigos del camino', 'caballo', { silabas: 'ca ba llo za pa to', palabras: 'caballo zapato muñeca gusano jirafa conejo', extra: 'amigo vecino paseo', modos: PAL2 });
entrena(4, 1, 'Entrenamiento de gigantes', 'jirafa');
frases(4, 1, 'Frases del valle', 'caballo', 'ca ba llo mi sa lu', 'caballo casa muñeca camisa paloma pirata');
leccion(4, 'Cuatro saltos', 'caballero', { silabas: 'ca ba lle ro ma ri', palabras: 'caballero mariposa calabaza chocolate semáforo', extra: 'amarillo cocinero numeroso', modos: PAL });
leccion(4, 'El dinosaurio', 'dinosaurio', { ensena: ['sil:sau', 'sil:rio'], silabas: 'sau rio di no', palabras: 'dinosaurio caballero mariposa cohete', extra: 'dino saurio', modos: ['detective', 'perdida', 'constructor', 'parejas', 'perdida', 'lluvia', 'constructor'] });
leccion(4, 'Desfile de palabras', 'mariposa', { silabas: 'pi ra ta sau be lle', palabras: 'dinosaurio pirata calabaza cohete caballo tijera camisa semáforo chocolate', extra: 'tesoro camino amarillo', modos: PAL2 });
frases(4, 2, 'Frases con dinosaurios', 'dinosaurio', 'sau rio to ma te lu', 'mariposa rosa dinosaurio tomate cohete caballero');
entrena(4, 2, 'Olimpiada del valle', 'moneda');
leccion(4, 'Carrera de gigantes', 'tortuga', { silabas: 'ca ma pe lo to mi', palabras: 'pelota mariposa camisa zapato moneda cohete calabaza', extra: 'camino semana vecino', modos: SUP });

// ───────────── Unidad 5 · Sílabas inversas y cerradas ─────────────
const CER: Modo[] = ['silabas', 'constructor', 'lluvia', 'perdida', 'parejas', 'detective', 'constructor'];
leccion(5, 'Al, el, il, ol, ul', 'sol', { foco: [f('l', 'l', 'sol')], ensena: ['coda:l'], silabas: 'al el il ol ul sol', palabras: 'sol pulpo caracol gol dulce', extra: 'alto mil sal balde', modos: CER });
leccion(5, 'As, es, is, os, us', 'escudo', { foco: [f('s', 's', 'escudo')], ensena: ['coda:s'], silabas: 'as es is os us cas', palabras: 'escudo isla espada castillo casco bosque', extra: 'dos pista mosca disco', modos: CER });
leccion(5, 'An, en, in, on, un', 'volcán', { foco: [f('n', 'n', 'pan')], ensena: ['coda:n'], silabas: 'an en in on un pan', palabras: 'pan volcán león ratón corazón limón balón elefante manzana', extra: 'once tanque ventana', modos: CER });
leccion(5, 'Ar, er, ir, or, ur', 'árbol', { foco: [f('r', 'r', 'árbol')], ensena: ['coda:r'], silabas: 'ar er ir or ur bar', palabras: 'árbol barco tortuga martillo cerdo tiburón', extra: 'mar verde carta', modos: CER });
entrena(5, 1, 'Entrenamiento de fuego', 'escudo');
leccion(5, 'Finales sorpresa', 'robot', { ensena: ['coda:t', 'coda:z', 'coda:m', 'coda:j', 'coda:d'], silabas: 'bot pez luz tam loj', palabras: 'robot pez lápiz reloj tambor campana bombero', extra: 'luz pared feliz', modos: CER });
frases(5, 1, 'Frases del volcán', 'león', 'el en ra tón vol cán', 'ratón león volcán caracol elefante tambor');
leccion(5, 'Mezcla de volcán', 'delfín', { silabas: 'fin tel cas tor pin', palabras: 'delfín pastel pincel imán león barco pulpo', extra: 'jardín botón dormir', modos: ['parejas', 'constructor', 'perdida', 'detective', 'constructor', 'lluvia', 'perdida'] });
leccion(5, 'Tren y dragón', 'dragón', { ensena: ['sil:tren', 'sil:dra'], silabas: 'tren dra gón', palabras: 'tren dragón ratón robot escudo', extra: 'sol volcán casco', modos: CER });
entrena(5, 2, 'Escuela de dragones', 'dragón');
leccion(5, 'El reto del volcán', 'castillo', { silabas: 'al es in or un', palabras: 'castillo robot dragón árbol elefante tortuga corazón volcán reloj delfín', extra: 'verde jardín carta', modos: REP });
frases(5, 2, 'Frases con el dragón', 'dragón', 'dra gón ro bot del fín', 'dragón robot delfín tortuga pastel cerdo');
leccion(5, 'Lava y dragones', 'dragón', { silabas: 'al es in or un as el ar', palabras: 'pastel castillo bosque tambor barco lápiz delfín martillo', extra: 'verde jardín alto', modos: ['silabas', 'constructor', 'lluvia', 'parejas', 'perdida', 'detective', 'constructor'] });

// ───────────── Unidad 6 · Sílabas trabadas ─────────────
const TRA: Modo[] = ['silabas', 'perdida', 'constructor', 'lluvia', 'parejas', 'detective', 'constructor'];
leccion(6, 'Bra, bre, bri', 'brazo', { ensena: ['grupo:br'], silabas: 'bra bre bri bro bru', palabras: 'brazo cabra cebra libro sombrero', extra: 'abre bruja brinca', modos: TRA });
leccion(6, 'Cra y fra', 'fresa', { ensena: ['grupo:cr', 'grupo:fr'], silabas: 'cra cre cri fra fre fru', palabras: 'fresa cofre crayón cráter', extra: 'crema fruta frío', modos: TRA });
leccion(6, 'Dra y tra', 'tractor', { ensena: ['grupo:dr', 'grupo:tr', 'coda:c'], silabas: 'dra dre dri tra tre tri tro', palabras: 'tractor dragón ladrillo trompo trompeta estrella tren', extra: 'tres madre otro', modos: TRA });
leccion(6, 'Gra y pra', 'grúa', { ensena: ['grupo:gr', 'grupo:pr'], silabas: 'gra gre gri pra pri pro', palabras: 'grúa tigre ogro princesa', extra: 'primo negro grande', modos: TRA });
entrena(6, 1, 'Entrenamiento de robots', 'tigre');
leccion(6, 'Bla y cla', 'bloque', { ensena: ['grupo:bl', 'grupo:cl'], silabas: 'bla ble blo cla cle clo', palabras: 'bloque clavo ancla bicicleta', extra: 'blanco clase tabla', modos: TRA });
frases(6, 1, 'Frases con el tigre', 'tigre', 'ti gre ca bra li bro', 'cabra fresa tigre trompeta ogro sombrero');
leccion(6, 'Fla y gla', 'flecha', { ensena: ['grupo:fl', 'grupo:gl'], silabas: 'fla fle flo gla glo glu', palabras: 'flecha flor globo iglú regla', extra: 'flaco inflar arreglo', modos: TRA });
leccion(6, 'Pla, ple, pli', 'planeta', { ensena: ['grupo:pl'], silabas: 'pla ple pli plo plu', palabras: 'planeta plato pluma plátano', extra: 'playa plaza soplo', modos: TRA });
entrena(6, 2, 'Fábrica de sílabas', 'plato');
leccion(6, '¿R o L?', 'globo', { silabas: 'bra bla fra fla gra gla pra pla', palabras: 'brazo bloque fresa flor grúa globo princesa planeta', extra: 'blanco negro playa', modos: ['detective', 'perdida', 'lluvia', 'perdida', 'constructor', 'parejas', 'detective'] });
leccion(6, 'El taller de engranes', 'tractor', { silabas: 'tra gru fle dra bra pla', palabras: 'tractor grúa flecha dragón estrella planeta brazo tren cofre trompeta', extra: 'grande tres plaza', modos: REP });
frases(6, 2, 'Frases de la ciudad', 'grúa', 'grú a blo que glo bo', 'cebra flor tren dragón globo grúa bloque');
leccion(6, 'La máquina maravillosa', 'tren', { silabas: 'bra cre tri glo plu fle', palabras: 'libro fresa trompo globo pluma flecha cebra ladrillo', extra: 'playa negro fruta', modos: ['silabas', 'constructor', 'lluvia', 'parejas', 'perdida', 'detective', 'constructor'] });

// ───────────── Unidad 7 · Diptongos y palabras largas ─────────────
const LAR: Modo[] = ['constructor', 'silabas', 'perdida', 'parejas', 'constructor', 'lluvia', 'perdida'];
leccion(7, 'Ia, ie, io', 'nieve', { ensena: ['dip:ia', 'dip:ie', 'dip:io', 'dip:iu'], silabas: 'pia pie nie mio cie', palabras: 'nieve pie piano piedra premio unicornio', extra: 'cielo siete viento', modos: LAR });
leccion(7, 'Ua, ue, ui, uo', 'fuego', { ensena: ['dip:ua', 'dip:ue', 'dip:ui', 'dip:uo'], silabas: 'gua hue fue rue pue', palabras: 'fuego huevo puente rueda iguana', extra: 'agua cuatro abuela', modos: LAR });
leccion(7, 'Ai, au, ei, oi', 'jaula', { ensena: ['dip:ai', 'dip:au', 'dip:ei', 'dip:oi', 'dip:eu', 'dip:ey', 'dip:ay', 'dip:oy', 'dip:uy'], silabas: 'au jau rei bai pei', palabras: 'auto jaula reina peine', extra: 'aire baile rey', modos: LAR });
entrena(7, 1, 'Entrenamiento de nieve', 'nieve');
leccion(7, 'Rayos y monstruos', 'monstruo', { silabas: 'mons truo re lám pa go', palabras: 'monstruo relámpago avión camión', extra: 'miedo trueno lluvia', modos: LAR });
frases(7, 1, 'Frases con el monstruo', 'monstruo', 'rei na hue vo pia mons', 'reina avión huevo iguana piano monstruo');
leccion(7, 'Máquinas y gigantes', 'astronauta', { ensena: ['coda:x', 'coda:p', 'coda:b'], silabas: 'as tro nau ta ex ca', palabras: 'astronauta excavadora tiranosaurio helicóptero universo', extra: 'explora texto aventura', modos: LAR });
leccion(7, 'El pingüino', 'pingüino', { ensena: ['gü'], silabas: 'güi güe cié mur te', palabras: 'pingüino murciélago telescopio meteorito', extra: 'agüita invierno ciencia', modos: LAR });
entrena(7, 2, 'Olimpiada de hielo', 'pingüino');
leccion(7, 'La cumbre', 'tiranosaurio', { silabas: 'truo nau sau cié güi', palabras: 'astronauta excavadora tiranosaurio monstruo relámpago pingüino helicóptero unicornio telescopio', extra: 'aventura explora trueno', modos: REP });
frases(7, 2, 'Frases de altura', 'unicornio', 'lu na nau ta puen te', 'astronauta pingüino murciélago unicornio puente reina');
leccion(7, 'Expedición polar', 'iglú', { silabas: 'pia hue nau rei güi cié', palabras: 'nieve pingüino huevo puente avión jaula murciélago astronauta', extra: 'invierno agua viento', modos: ['silabas', 'constructor', 'lluvia', 'parejas', 'perdida', 'detective', 'constructor'] });

// ───────────── Unidad 8 · Oraciones ─────────────
const TEA: Modo[] = ['teatro', 'detective', 'teatro', 'parejas', 'teatro', 'detective', 'teatro'];
const teatro = (titulo: string, icono: string, silabas: string, palabras: string, extra: string) =>
  leccion(8, titulo, icono, { silabas, palabras, extra, oraciones: true, modos: TEA });
const entrena8 = (n: number, titulo: string, icono: string, silabas: string, palabras: string) => leccion(8, titulo, icono, { id: `8-r${n}`, repaso: true, silabas, palabras, modos: ENTRENA[n] });
teatro('El y la', 'robot', 'el la', 'robot rana dragón nave', 'el la salta vuela');
teatro('Los y las', 'pollo', 'los las', 'pollo abeja caballo mariposa', 'los las corren vuelan');
teatro('Un y una', 'dragón', 'un una', 'dragón ballena tigre princesa', 'un una canta ruge');
teatro('Con colores', 'carro', 'ro jo a zul', 'carro robot cohete globo', 'rojo azul verde morado');
teatro('Tú y yo: la Y', 'oso', 'y', 'oso ratón niña niño', 'y bailan corren saltan');
entrena8(1, 'Ensayo general', 'libro', 'el la los las un una y', 'robot rana dragón nave pollo abeja caballo mariposa ballena tigre princesa oso ratón');
teatro('¿Dónde está? En', 'pez', 'en', 'pez cama castillo pingüino', 'en nada duerme sube');
teatro('¿Con quién? Con', 'pelota', 'con', 'pelota foca payaso gato', 'con juega baila canta');
teatro('¿Qué hace?', 'manzana', 'co me a bre', 'manzana caballero cofre tomate', 'come abre toca maneja');
frases(8, 1, 'Oraciones largas', 'perro', 'pe rro pla ya con la', 'perro pelota pirata cofre princesa libro oso');
entrena8(2, 'Segundo ensayo', 'tambor', 'en con co me a bre', 'pez cama castillo pingüino foca payaso gato manzana caballero cofre tomate perro pirata');
frases(8, 2, 'Oraciones que cuentan', 'nave', 'pla ne ta ár bol luz', 'nave planeta gato árbol rana sapo pato');
teatro('La gran función', 'mago', 'ma go', 'mago dinosaurio astronauta monstruo', 'grande pequeño feliz');

export const LECCIONES: readonly Leccion[] = lecciones;
export const leccionPorId = (id: string) => lecciones.find((l) => l.id === id);
export const leccionesDeUnidad = (n: number) => lecciones.filter((l) => l.unidad === n);
export const indiceDe = (id: string) => lecciones.findIndex((l) => l.id === id);

/** Rasgos aprendidos al terminar la lección con índice `i` (inclusive). */
export function rasgosHasta(i: number): Set<string> {
  const s = new Set<string>();
  for (let k = 0; k <= i && k < lecciones.length; k++) lecciones[k].ensena.forEach((r) => s.add(r));
  return s;
}
