/** Las melodías de la app: todas de dominio público, con arreglos propios (`scripts/musica`). */
export type Ambiente = 'mapa' | 'leccion' | 'accion' | 'museo' | 'cuento' | 'duelo' | 'fiesta';

export interface Melodia { id: string; nombre: string; autor: string; historia: string }

export const MELODIAS: Melodia[] = [
  { id: 'martinillo', nombre: 'Martinillo', autor: 'Tradicional, Francia', historia: 'Es «Frère Jacques». El manuscrito más antiguo que se conoce es de alrededor de 1780.' },
  { id: 'mambru', nombre: 'Mambrú se fue a la guerra', autor: 'Tradicional, Francia', historia: 'Nació como burla en 1709. Se puso de moda en Versalles en 1781, cuando la nodriza del príncipe se la cantaba en la cuna.' },
  { id: 'cucaracha', nombre: 'La cucaracha', autor: 'Tradicional, España y México', historia: 'Una novela mexicana de 1819 ya la menciona. Se hizo famosa en la Revolución Mexicana.' },
  { id: 'primavera', nombre: 'La primavera', autor: 'Antonio Vivaldi (1678–1741)', historia: 'Abre «Las cuatro estaciones», de 1725. Los violines imitan el canto de los pájaros.' },
  { id: 'serenata', nombre: 'Pequeña serenata nocturna', autor: 'Wolfgang Amadeus Mozart (1756–1791)', historia: 'Mozart la terminó en 1787, en Viena.' },
  { id: 'turca', nombre: 'Marcha turca', autor: 'Wolfgang Amadeus Mozart (1756–1791)', historia: 'Es el final de su sonata para piano número 11. Imita a las bandas militares de Turquía, con platillos y tambores.' },
  { id: 'oda', nombre: 'Himno a la alegría', autor: 'Ludwig van Beethoven (1770–1827)', historia: 'Es el final de la Novena sinfonía, estrenada en 1824. Beethoven ya casi no oía cuando la escribió.' },
  { id: 'tell', nombre: 'Guillermo Tell', autor: 'Gioachino Rossini (1792–1868)', historia: 'El galope de la obertura de su ópera de 1829. Suena siempre que alguien corre a toda velocidad.' },
  { id: 'cancan', nombre: 'Can-can', autor: 'Jacques Offenbach (1819–1880)', historia: 'El «galope infernal» de «Orfeo en los infiernos», de 1858.' },
  { id: 'gruta', nombre: 'En la gruta del rey de la montaña', autor: 'Edvard Grieg (1843–1907)', historia: 'De «Peer Gynt», estrenada en 1876. Empieza de puntitas y termina en estampida de duendes.' },
  { id: 'ragtime', nombre: 'El animador', autor: 'Scott Joplin (hacia 1868–1917)', historia: 'Pieza de piano de 1902. El ragtime es uno de los abuelos del jazz.' },
  { id: 'jarabe', nombre: 'Jarabe tapatío', autor: 'Tradicional, Jalisco, México', historia: 'Baile de Guadalajara del siglo XIX. Su melodía se atribuye al maestro Jesús González Rubio, hacia 1860.' },
  { id: 'tarantela', nombre: 'Tarantela', autor: 'Tradicional, Italia', historia: 'Baile de vueltas y panderos del sur de Italia. Cuentan que servía para curar la picadura de una araña.' },
  { id: 'yankee', nombre: 'Yankee Doodle', autor: 'Tradicional, Estados Unidos', historia: 'Ya se cantaba en 1762. Los soldados la tocaban con flautines y tambores para marchar contentos.' },
  { id: 'rema', nombre: 'Rema, rema tu bote', autor: 'Tradicional, Estados Unidos', historia: 'La letra es de 1852 y esta melodía apareció en 1881. Se canta en canon: cada barquita sale un poco después.' },
  { id: 'comadreja', nombre: 'La comadreja hace ¡pop!', autor: 'Tradicional, Inglaterra', historia: 'Es «Pop Goes the Weasel», un baile de moda en 1852. Es la canción de las cajas de sorpresa.' },
];
export const melodiaPorId = (id: string) => MELODIAS.find((m) => m.id === id);

/** Qué puede sonar en cada momento. Todas son alegres: las ligeras acompañan a leer; las rápidas, a jugar. */
export const LISTAS: Record<Ambiente, string[]> = {
  mapa: ['primavera', 'jarabe', 'rema', 'cucaracha', 'martinillo', 'mambru', 'yankee'],
  leccion: ['rema', 'comadreja', 'martinillo', 'primavera', 'serenata'],
  accion: ['cancan', 'tell', 'turca', 'ragtime', 'cucaracha', 'tarantela', 'jarabe'],
  museo: ['ragtime', 'serenata', 'yankee', 'turca', 'comadreja'],
  cuento: ['primavera', 'rema', 'serenata'],
  duelo: ['gruta', 'tell'],
  fiesta: ['oda', 'jarabe', 'cancan', 'tarantela'],
};

/** Quita las que apagaron los papás; si no queda ninguna del ambiente, usa las demás encendidas. */
export function elegidas(a: Ambiente, fuera: string[]): string[] {
  const si = (x: string) => !fuera.includes(x);
  const propias = LISTAS[a].filter(si);
  return propias.length ? propias : MELODIAS.map((m) => m.id).filter(si);
}

/** La siguiente de la lista: primero las que no han sonado, nunca dos veces seguidas la misma. */
export function siguiente(lista: string[], recientes: string[], azar = Math.random): string {
  const ultima = recientes[recientes.length - 1];
  const orden = [...lista].sort((a, b) => recientes.lastIndexOf(a) - recientes.lastIndexOf(b));
  const frescas = orden.filter((x) => !recientes.includes(x));
  const de = frescas.length ? frescas : orden.slice(0, Math.max(1, Math.ceil(orden.length / 2)));
  const ok = de.filter((x) => x !== ultima);
  const r = ok.length ? ok : orden.filter((x) => x !== ultima);
  return r.length ? r[Math.floor(azar() * r.length)] : lista[0];
}
