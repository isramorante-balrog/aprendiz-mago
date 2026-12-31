import { beforeEach, describe, expect, it, vi } from 'vitest';
import { azarDe, crearRetos, deLetra, sonido } from '../src/core/retos';
import { estadoDe, pendientes, registrar, type Dominios } from '../src/core/repaso';
import { LECCIONES, leccionPorId, indiceDe, rasgosHasta } from '../src/data/curriculo';
import { analizar } from '../src/core/silabas';
import { abierta, estrellasDe, leccionEntreno, normalizar, perfilActivo, siguienteLeccion, tocaEntrenar, unidadAbierta, useEstado, inicial, REGALO } from '../src/core/estado';
import { PIEZAS } from '../src/data/coleccion';
import { MISIONES } from '../src/core/numeros';
import { ARTE, seConfunden } from '../src/art/indice';

describe('repaso espaciado', () => {
  it('sube con aciertos, baja con ayudas y nunca se pierde', () => {
    let d = registrar(undefined, true, 0);
    for (let i = 1; i < 4; i++) d = registrar(d, true, i);
    expect(estadoDe(d)).toBe('dominado');
    d = registrar(registrar(d, false, 5), false, 5);
    expect(estadoDe(d)).toBe('reforzando');
    expect(d.vence).toBe(6);
  });
  it('prioriza lo más débil y espera a que venza', () => {
    const ds: Dominios = { 's:ma': registrar(undefined, false, 0), 's:pe': registrar(undefined, true, 0), 's:so': { ...registrar(undefined, true, 0), vence: 9 } };
    expect(pendientes(ds, 1)).toEqual(['s:ma', 's:pe']);
  });
  it('reintroduce lo difícil en lecciones posteriores', () => {
    const l = leccionPorId('2-6')!;
    const dominio: Dominios = { 's:mo': registrar(undefined, false, 0), 'p:puma': registrar(undefined, false, 0) };
    let veces = 0;
    for (let s = 0; s < 40; s++) if (crearRetos(l, dominio, 5, azarDe(s)).some((r) => r.claves.includes('s:mo') || r.claves.includes('p:puma'))) veces++;
    expect(veces).toBeGreaterThan(30);
  });
  it('no adelanta contenido aunque se haya visto en Modo Exploración', () => {
    const dominio: Dominios = { 'p:dragón': registrar(undefined, false, 0), 's:tra': registrar(undefined, false, 0) };
    for (let s = 0; s < 30; s++) crearRetos(leccionPorId('2-9')!, dominio, 9, azarDe(s)).forEach((r) => expect(r.claves.join()).not.toMatch(/dragón|tra/));
  });
});

describe('generador de retos', () => {
  it('todas las lecciones producen retos resolubles y decodificables', () => {
    LECCIONES.forEach((l) => {
      const sabe = rasgosHasta(indiceDe(l.id));
      const legible = (t: string) => analizar(t).every((s) => sabe.has(`sil:${s.texto}`) || s.rasgos.every((r) => sabe.has(r) || r === 'R' || r === 'r'));
      for (let semilla = 0; semilla < 25; semilla++) {
        const rs = crearRetos(l, {}, 0, azarDe(semilla));
        expect(rs).toHaveLength(l.modos.length);
        rs.forEach((r) => {
          const pista = `${l.id} ${JSON.stringify(r)}`;
          if (r.modo === 'detective') {
            expect(r.correcta, pista).toBeGreaterThanOrEqual(0);
            expect(r.opciones.length, pista).toBeGreaterThanOrEqual(3);
            expect(new Set(r.opciones.map((o) => o.texto ?? o.arte)).size, pista).toBe(r.opciones.length);
            if (l.unidad > 1) r.opciones.forEach((o) => o.texto && expect(legible(o.texto) || o.texto.length <= 2, pista).toBe(true));
          }
          if (r.modo === 'constructor') { expect(legible(r.palabra), pista).toBe(true); r.silabas.forEach((s) => expect(r.fichas, pista).toContain(s)); expect(r.silabas.length).toBeGreaterThan(1); }
          if (r.modo === 'perdida') { expect(r.opciones, pista).toContain(r.silabas[r.hueco]); expect(new Set(r.opciones.map(sonido)).size, pista).toBe(r.opciones.length); expect(r.opciones.length, pista).toBe(3); }
          if (r.modo === 'arcade') {
            const id = (q: { t?: string; arte?: string }) => (q.t ? sonido(q.t) || q.t : q.arte!);
            expect(r.buenas.length, pista).toBeGreaterThan(0);
            if (r.juego !== 'melodia') expect(r.malas.length, pista).toBeGreaterThan(0);
            expect(r.cuantos, pista).toBeGreaterThan(0);
            if (r.orden) expect(r.cuantos, pista).toBe(r.buenas.length);
            r.malas.forEach((m) => { expect(r.buenas.map(id), pista).not.toContain(id(m)); if (m.arte) expect(ARTE[m.arte], pista).toBeTruthy(); });
            if (l.unidad > 1) [...r.buenas, ...r.malas].forEach((q) => q.t && q.t.length > 2 && expect(legible(q.t), pista).toBe(true));
            if (r.palabras) { expect(r.buenas.map((q) => q.t).join(''), pista).toBe(r.palabras.map((p) => (r.frase ? p.texto.toLowerCase().replace(/ /g, '') : p.texto)).join('')); expect(r.cuantos, pista).toBeGreaterThanOrEqual(r.frase ? 6 : 8); }
            // En la lección de una letra, los minijuegos de letras y de dibujos solo piden esa letra
            if (l.unidad === 1 && l.foco[0]) expect(r.lema, pista).toBe(l.foco[0].grafema);
            if (r.juego === 'melodia') { expect(r.buenas.length, pista).toBe(5); return; }
            if (!r.orden) { expect(r.cuantos, pista).toBeLessThanOrEqual(r.juego === 'olla' ? 5 : 10); expect(r.cuantos, pista).toBeGreaterThanOrEqual(5); }
            if (r.juego === 'olla') expect(new Set(r.buenas.map((q) => q.arte)).size, pista).toBeGreaterThanOrEqual(5);
            if (r.dicta) { expect(new Set(r.pide).size, pista).toBeGreaterThanOrEqual(3); r.pide!.forEach((x, k) => k && expect(x, pista).not.toBe(r.pide![k - 1])); }
            else if (r.pide) r.pide.forEach((w) => expect(ARTE[w], pista).toBeTruthy());
          }
          if (r.modo === 'parejas') { const bs = r.pares.map((p) => p.b.arte ?? p.b.texto!); expect(bs.length, pista).toBeGreaterThanOrEqual(3); bs.forEach((a, i) => bs.forEach((b, j) => { if (i < j && l.unidad > 1) expect(seConfunden(a, b), pista).toBe(false); })); }
          if (r.modo === 'repaso') {
            expect(r.rondas.length, pista).toBeGreaterThanOrEqual(5);
            r.rondas.forEach((q, k) => { expect(q.opciones, pista).toContain(q.meta); expect(q.opciones.length, pista).toBeGreaterThanOrEqual(3); expect(new Set(q.opciones.map(sonido)).size, pista).toBe(q.opciones.length); if (q.arte) expect(ARTE[q.arte], pista).toBeTruthy(); else if (k) expect(q.meta, pista).not.toBe(r.rondas[k - 1].meta); });
            const dibujos = r.rondas.flatMap((q) => (q.arte ? [q.arte] : [])); expect(new Set(dibujos).size, pista).toBe(dibujos.length);
          }
          if (r.modo === 'teatro') expect([...r.bloques].sort()).toEqual(r.oracion.texto.split(' ').sort());
        });
      }
    });
  });
  it('reconoce homófonos del español de México', () => {
    expect(sonido('ce')).toBe(sonido('se'));
    expect(sonido('va')).toBe(sonido('ba'));
    expect(sonido('lla')).toBe(sonido('ya'));
    expect(sonido('ge')).toBe(sonido('je'));
    expect(sonido('ha')).toBe('a');
    expect(sonido('cha')).toBe('cha');
    expect(sonido('gue')).not.toBe(sonido('ge'));
  });
});

describe('vocabulario', () => {
  it('cada consonante fácil tiene diez cosas distintas de todos los días', () => {
    const pocas = LECCIONES.filter((l) => l.unidad === 2 || l.unidad === 3).filter((l) => l.foco[0] && !['ñ', 'h', 'k', 'r', 'qu', 'gu'].includes(l.foco[0].grafema))
      .map((l) => [l.foco[0].grafema, deLetra(l.foco.filter((f) => f.fonema === l.foco[0].fonema)).length] as const).filter(([g, n]) => n < (g === 'y' || g === 'll' ? 8 : 10));
    expect(pocas).toEqual([]);
  });
});

describe('repetir una lección', () => {
  it('cambia el orden de los ejercicios y no trae los minijuegos recién jugados', () => {
    for (const l of LECCIONES) for (let s = 0; s < 6; s++) {
      const a = crearRetos(l, {}, 0, azarDe(s)); const juegos = a.flatMap((r) => (r.modo === 'arcade' ? [r.juego] : [])); const b = crearRetos(l, {}, 1, azarDe(s + 50), { veces: 1, recientes: juegos });
      expect(b.length).toBe(a.length);
      // Con cinco o más juegos para elegir, el primero nunca es uno de los recientes
      const primero = b.find((r) => r.modo === 'arcade'); if (primero?.modo === 'arcade' && primero.dicta) expect(juegos, `${l.id}`).not.toContain(primero.juego);
    }
  });
  it('los minijuegos salen al azar, no siempre en el mismo orden', () => {
    const l = leccionPorId('2-3')!; const vistas = new Set(Array.from({ length: 30 }, (_, s) => crearRetos(l, {}, 0, azarDe(s)).flatMap((r) => (r.modo === 'arcade' ? [r.juego] : [])).join()));
    expect(vistas.size).toBeGreaterThan(12);
  });
});

describe('minijuegos', () => {
  it('aparecen los 15 y varían de una lección a otra', () => {
    const vistos = new Set<string>();
    LECCIONES.forEach((l) => {
      const js = crearRetos(l, {}, 0, azarDe(1)).flatMap((r) => (r.modo === 'arcade' ? [r.juego] : []));
      js.forEach((j) => vistos.add(j)); for (let s = 2; s < 6; s++) crearRetos(l, {}, 0, azarDe(s)).forEach((r) => r.modo === 'arcade' && vistos.add(r.juego));
      expect(new Set(js).size, `${l.id}: ${js}`).toBe(js.length);
    });
    expect(vistos.size).toBe(15);
  });
});

describe('economía', () => {
  beforeEach(() => {
    useEstado.setState({ ...inicial(), listo: false });
    useEstado.getState().crearPerfil({ nombre: 'Leo', avatar: 'dragón', tema: 'carros' });
  });
  const p = () => perfilActivo(useEstado.getState())!;
  it('da 1 plata por lección y 1 oro por unidad, una sola vez', () => {
    const u1 = LECCIONES.filter((l) => l.unidad === 1);
    u1.slice(0, -1).forEach((l) => expect(useEstado.getState().completarLeccion(l.id).oro).toBe(0));
    expect(useEstado.getState().completarLeccion(u1.at(-1)!.id)).toMatchObject({ plata: 1 + REGALO.mundo, oro: 1, unidadCompleta: 1 });
    expect(useEstado.getState().completarLeccion(u1[0].id).oro).toBe(0);
    expect(p()).toMatchObject({ plata: u1.length + 1 + REGALO.mundo, oro: 1 });
  });
  it('desbloquea en orden y el Modo Exploración abre todo', () => {
    expect(abierta(p(), '1-1', false)).toBe(true);
    expect(abierta(p(), '1-2', false)).toBe(false);
    expect(abierta(p(), '8-9', true)).toBe(true);
    useEstado.getState().completarLeccion('1-1');
    expect(abierta(p(), '1-2', false)).toBe(true);
  });
  it('no permite gastar lo que no hay', () => {
    const s = useEstado.getState();
    expect(s.comprarPieza('oruga')).toBe(false);
    s.cambiarPerfil({ plata: 1, oro: 1 });
    expect(s.comprarPieza('oruga')).toBe(true);
    expect(s.comprarPieza('oruga')).toBe(false);
    expect(p().plata).toBe(0);
    expect(s.canjear('sugerido-5')).toBe(false);
    expect(s.canjear('sugerido-0')).toBe(true);
    expect(p().oro).toBe(0);
    expect(useEstado.getState().canjes[0]).toMatchObject({ costo: 1, perfil: 'Leo' });
  });
  it('toda la colección se puede comprar con una vuelta al juego', () => {
    expect(PIEZAS.reduce((a, x) => a + x.costo, 0)).toBeLessThanOrEqual(LECCIONES.length + 8 * (REGALO.mundo + REGALO.cuento) + MISIONES.length * REGALO.mision);
  });
  it('entrega una sola vez los regalos de cuentos y mundos, también a quien ya los había terminado', () => {
    const viejo = { id: 'x', nombre: 'Ana', plata: 5, cuentos: [1, 2], unidadesOro: [1] };
    const n = normalizar({ perfiles: [viejo] }); const espera = 5 + 2 * REGALO.cuento + REGALO.mundo;
    expect(n.perfiles[0].plata).toBe(espera);
    expect(normalizar(n).perfiles[0].plata).toBe(espera);
  });
  it('las lecciones nuevas de un mundo terminado no regresan a nadie', () => {
    for (const l of LECCIONES) if (l.unidad < 3 && l.id !== '1-9') useEstado.getState().completarLeccion(l.id);
    expect(siguienteLeccion(p())!.id).toBe('3-1');
  });
  it('en un mundo empezado antes de agregar lecciones, sigue adelante y luego completa lo nuevo', () => {
    for (const l of LECCIONES) if (l.unidad === 1) useEstado.getState().completarLeccion(l.id);
    for (const l of LECCIONES) if (/^2-\d+$/.test(l.id) && Number(l.id.slice(2)) < 7) useEstado.getState().completarLeccion(l.id);
    const sig = siguienteLeccion(p())!; expect(sig.id).toBe('2-r1'); expect(abierta(p(), '2-v1', false)).toBe(true);
    for (const l of LECCIONES) if (l.unidad === 2 && l.id !== '2-v1') useEstado.getState().completarLeccion(l.id);
    expect(siguienteLeccion(p())!.id).toBe('2-v1'); expect(p().unidadesOro).toEqual([1]);
    useEstado.getState().completarLeccion('2-v1'); expect(p().unidadesOro).toEqual([1, 2]);
  });
  it('la prueba para saltar abre ese mundo y los anteriores, y desde ahí se sigue', () => {
    expect(unidadAbierta(p(), 5, false)).toBe(false);
    useEstado.getState().abrirMundo(5);
    expect(unidadAbierta(p(), 5, false)).toBe(true); expect(unidadAbierta(p(), 6, false)).toBe(false);
    expect(siguienteLeccion(p())!.id).toBe('5-1'); expect(abierta(p(), '3-7', false)).toBe(true); expect(abierta(p(), '5-2', false)).toBe(false);
    // Quien regresa a repasar sigue en ese mundo
    useEstado.getState().completarLeccion('3-7'); expect(siguienteLeccion(p(), '3-7')!.id).toBe('3-8'); expect(siguienteLeccion(p())!.id).toBe('5-1');
  });
  it('las estrellas se ganan en días distintos y con ocho de cada diez', () => {
    vi.useFakeTimers(); const dia = (n: number) => vi.setSystemTime(new Date(2027, 0, n, 17)); const juega = (x: number) => useEstado.getState().completarLeccion('1-1', x);
    dia(1); expect(juega(0.3)).toMatchObject({ estrellas: 1, gano: true }); expect(juega(1)).toMatchObject({ estrellas: 1, gano: false, manana: true });
    dia(2); expect(juega(0.79)).toMatchObject({ estrellas: 1, gano: false, manana: false }); expect(juega(0.8)).toMatchObject({ estrellas: 2, gano: true });
    dia(3); expect(juega(1)).toMatchObject({ estrellas: 3, gano: true }); dia(4); expect(juega(1)).toMatchObject({ estrellas: 3, gano: false, manana: false });
    vi.useRealTimers();
  });
  it('lo jugado en versiones anteriores vale una estrella', () => {
    const n = normalizar({ perfiles: [{ id: 'x', nombre: 'Ana', lecciones: { '1-1': { veces: 4, fecha: '2026-12-30' } } }] }).perfiles[0];
    expect(estrellasDe(n, '1-1')).toBe(1); expect(estrellasDe(n, '1-2')).toBe(0);
  });
  it('sugiere entrenar cuando se juntan cosas flojas, y el entrenamiento las pide primero', () => {
    for (const l of LECCIONES) if (l.unidad < 3) useEstado.getState().completarLeccion(l.id);
    expect(tocaEntrenar(p())).toBe(false);
    const claves = ['s:ma', 's:pe', 's:lu', 'p:sapo', 'p:moto', 'p:dado']; useEstado.getState().anotar(claves, false); expect(tocaEntrenar(p())).toBe(true);
    const l = leccionEntreno(p()); ['ma', 'pe', 'lu'].forEach((x) => expect(l.silabas).toContain(x)); ['sapo', 'moto', 'dado'].forEach((x) => expect(l.palabras).toContain(x));
    const rs = crearRetos(l, p().dominio, p().reloj, azarDe(3)); const r = rs.find((x) => x.modo === 'repaso' && x.rondas.some((q) => q.clave === 's:ma')); expect(r).toBeTruthy(); expect(rs.flatMap((x) => x.claves).filter((k) => claves.includes(k)).length).toBeGreaterThan(2);
    useEstado.getState().completarEntreno(); expect(tocaEntrenar(p())).toBe(false);
  });
  it('se puede entrenar en cualquier punto del camino', () => {
    LECCIONES.forEach((l, i) => { useEstado.getState().completarLeccion(l.id); if (i < 1) return; const e = leccionEntreno(p()); for (let s = 0; s < 4; s++) expect(crearRetos(e, p().dominio, p().reloj, azarDe(s)).length, l.id).toBe(e.modos.length); });
  });
  it('repara guardados dañados', () => {
    expect(normalizar(null).perfiles).toEqual([]);
    const n = normalizar({ perfiles: [{ id: 'x', nombre: 'Ana' }], activo: 'z', ajustes: { voz: 0.2 } });
    expect(n.activo).toBe('x');
    expect(n.perfiles[0].dominio).toEqual({});
    expect(n.ajustes.efectos).toBe(0.8);
  });
});
