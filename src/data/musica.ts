/** Las melodías de la app: todas de dominio público, con arreglos propios (`scripts/musica`). */
export type Ambiente = 'mapa' | 'leccion' | 'accion' | 'museo' | 'cuento' | 'duelo' | 'fiesta';

export interface Melodia { id: string; nombre: string; autor: string; historia: string }

export const MELODIAS: Melodia[] = [
  { id: 'estrellita', nombre: 'Estrellita, ¿dónde estás?', autor: 'Tradicional, Francia', historia: 'La melodía se imprimió en 1761 como «Ah! vous dirai-je, maman». Mozart escribió doce variaciones sobre ella hacia 1781.' },
  { id: 'martinillo', nombre: 'Martinillo', autor: 'Tradicional, Francia', historia: 'Es «Frère Jacques». El manuscrito más antiguo que se conoce es de alrededor de 1780.' },
  { id: 'mambru', nombre: 'Mambrú se fue a la guerra', autor: 'Tradicional, Francia', historia: 'Nació como burla en 1709. Se puso de moda en Versalles en 1781, cuando la nodriza del príncipe se la cantaba en la cuna.' },
  { id: 'cucaracha', nombre: 'La cucaracha', autor: 'Tradicional, España y México', historia: 'Una novela mexicana de 1819 ya la menciona. Se hizo famosa en la Revolución Mexicana.' },
  { id: 'olas', nombre: 'Sobre las olas', autor: 'Juventino Rosas (1868–1894), México', historia: 'Vals publicado en 1888. Es uno de los más tocados en carruseles y circos de todo el mundo.' },
  { id: 'primavera', nombre: 'La primavera', autor: 'Antonio Vivaldi (1678–1741)', historia: 'Abre «Las cuatro estaciones», de 1725. Los violines imitan el canto de los pájaros.' },
  { id: 'minueto', nombre: 'Minueto en sol', autor: 'Christian Petzold (1677–1733)', historia: 'Está en el cuaderno de música que Bach y su familia reunieron para Anna Magdalena en 1725. Por mucho tiempo se creyó que era de Bach.' },
  { id: 'serenata', nombre: 'Pequeña serenata nocturna', autor: 'Wolfgang Amadeus Mozart (1756–1791)', historia: 'Mozart la terminó en 1787, en Viena.' },
  { id: 'turca', nombre: 'Marcha turca', autor: 'Wolfgang Amadeus Mozart (1756–1791)', historia: 'Es el final de su sonata para piano número 11. Imita a las bandas militares de Turquía, con platillos y tambores.' },
  { id: 'oda', nombre: 'Himno a la alegría', autor: 'Ludwig van Beethoven (1770–1827)', historia: 'Es el final de la Novena sinfonía, estrenada en 1824. Beethoven ya casi no oía cuando la escribió.' },
  { id: 'tell', nombre: 'Guillermo Tell', autor: 'Gioachino Rossini (1792–1868)', historia: 'El galope de la obertura de su ópera de 1829. Suena siempre que alguien corre a toda velocidad.' },
  { id: 'cancan', nombre: 'Can-can', autor: 'Jacques Offenbach (1819–1880)', historia: 'El «galope infernal» de «Orfeo en los infiernos», de 1858.' },
  { id: 'danubio', nombre: 'El Danubio azul', autor: 'Johann Strauss hijo (1825–1899)', historia: 'El vals más famoso de Viena, de 1867.' },
  { id: 'nana', nombre: 'Canción de cuna', autor: 'Johannes Brahms (1833–1897)', historia: 'Brahms la escribió en 1868 para el bebé recién nacido de una amiga.' },
  { id: 'gruta', nombre: 'En la gruta del rey de la montaña', autor: 'Edvard Grieg (1843–1907)', historia: 'De «Peer Gynt», estrenada en 1876. Empieza de puntitas y termina en estampida de duendes.' },
  { id: 'ragtime', nombre: 'El animador', autor: 'Scott Joplin (hacia 1868–1917)', historia: 'Pieza de piano de 1902. El ragtime es uno de los abuelos del jazz.' },
];
export const melodiaPorId = (id: string) => MELODIAS.find((m) => m.id === id);

/** Qué puede sonar en cada momento. Lo suave acompaña a leer; lo movido, a jugar. */
export const LISTAS: Record<Ambiente, string[]> = {
  mapa: ['primavera', 'olas', 'estrellita', 'cucaracha', 'martinillo', 'mambru', 'serenata'],
  leccion: ['estrellita', 'minueto', 'danubio', 'martinillo', 'olas'],
  accion: ['cancan', 'tell', 'turca', 'ragtime', 'cucaracha'],
  museo: ['ragtime', 'serenata', 'olas', 'turca'],
  cuento: ['nana', 'danubio', 'minueto'],
  duelo: ['gruta', 'tell'],
  fiesta: ['oda', 'primavera', 'cancan'],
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
