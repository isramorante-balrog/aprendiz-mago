import { describe, expect, it } from 'vitest';
import { analizar, dividirSilabas, palabrasDe } from '../src/core/silabas';
import { LECCIONES, UNIDADES, leccionesDeUnidad, indiceDe, rasgosHasta } from '../src/data/curriculo';
import { CUENTOS } from '../src/data/cuentos';
import { EXISTE_ARTE } from '../src/art/indice';

/** Devuelve lo que falta por aprender para leer `palabra`. */
function faltantes(palabra: string, sabe: Set<string>): string[] {
  return analizar(palabra).flatMap((s) => (sabe.has(`sil:${s.texto}`) ? [] : s.rasgos.filter((r) => !sabe.has(r))));
}

describe('división silábica', () => {
  it.each([
    ['mamá', 'ma-má'], ['dinosaurio', 'di-no-sau-rio'], ['caballero', 'ca-ba-lle-ro'], ['monstruo', 'mons-truo'],
    ['excavadora', 'ex-ca-va-do-ra'], ['astronauta', 'as-tro-nau-ta'], ['relámpago', 're-lám-pa-go'], ['grúa', 'grú-a'],
    ['pingüino', 'pin-güi-no'], ['queso', 'que-so'], ['guitarra', 'gui-ta-rra'], ['tractor', 'trac-tor'], ['cohete', 'co-he-te'],
    ['león', 'le-ón'], ['avión', 'a-vión'], ['yoyo', 'yo-yo'], ['rey', 'rey'], ['águila', 'á-gui-la'], ['búho', 'bú-ho'],
    ['helicóptero', 'he-li-cóp-te-ro'], ['murciélago', 'mur-cié-la-go'], ['koala', 'ko-a-la'], ['taxi', 'ta-xi'], ['iguana', 'i-gua-na'],
  ])('%s → %s', (p, r) => expect(dividirSilabas(p).join('-')).toBe(r));
});

describe('estructura', () => {
  it('tiene 8 unidades, más de 60 lecciones y un cuento por unidad', () => {
    expect(UNIDADES).toHaveLength(8);
    expect(LECCIONES.length).toBeGreaterThan(60);
    UNIDADES.forEach((u) => {
      expect(leccionesDeUnidad(u.n).length).toBeGreaterThanOrEqual(7);
      const c = CUENTOS.find((x) => x.unidad === u.n)!;
      expect(c.paginas.length).toBeGreaterThanOrEqual(3);
      expect(c.paginas.length).toBeLessThanOrEqual(4);
    });
  });
  it('cada lección dura entre 5 y 8 retos', () => {
    LECCIONES.forEach((l) => { expect(l.modos.length).toBeGreaterThanOrEqual(5); expect(l.modos.length).toBeLessThanOrEqual(8); });
  });
  it('nunca repite dos veces seguidas la misma mecánica, salvo al escuchar', () => {
    LECCIONES.forEach((l) => l.modos.forEach((m, i) => { if (i && m !== 'detective') expect(m, l.id).not.toBe(l.modos[i - 1]); }));
  });
  it('usa las 11 mecánicas', () => expect(new Set(LECCIONES.flatMap((l) => l.modos)).size).toBe(11));
});

describe('lectura 100% decodificable', () => {
  it('cada sílaba y palabra usa solo lo aprendido', () => {
    const fallas: string[] = [];
    LECCIONES.forEach((l, i) => {
      const sabe = rasgosHasta(i);
      [...l.palabras, ...l.extra, ...(l.oraciones ?? []).flatMap((o) => palabrasDe(o.texto))].forEach((p) => {
        const f = faltantes(p, sabe);
        if (f.length) fallas.push(`${l.id} «${p}»: ${f}`);
      });
      l.silabas.forEach((s) => {
        const f = faltantes(s, sabe).filter((r) => r !== 'R' && r !== 'r');
        if (f.length) fallas.push(`${l.id} sílaba «${s}»: ${f}`);
      });
      const max = l.unidad <= 2 ? 2 : l.unidad === 3 ? 3 : 9;
      l.palabras.forEach((p) => { if (dividirSilabas(p).length > max) fallas.push(`${l.id} «${p}» es muy larga`); });
    });
    expect(fallas).toEqual([]);
  });
  it('los cuentos usan solo lo aprendido hasta su unidad', () => {
    const fallas: string[] = [];
    CUENTOS.forEach((c) => {
      const sabe = rasgosHasta(indiceDe(leccionesDeUnidad(c.unidad).at(-1)!.id));
      c.paginas.forEach((p) => palabrasDe(p.texto).forEach((w) => {
        const f = faltantes(w, sabe);
        if (f.length) fallas.push(`U${c.unidad} «${w}»: ${f}`);
      }));
    });
    expect(fallas).toEqual([]);
  });
});

describe('ilustraciones', () => {
  it('toda palabra, escena y pregunta tiene su dibujo', () => {
    const ids = new Set<string>(UNIDADES.map((u) => u.icono));
    LECCIONES.forEach((l) => {
      ids.add(l.icono);
      l.palabras.forEach((p) => ids.add(p));
      l.foco.forEach((f) => ids.add(f.ancla));
      Object.values(l.iniciales ?? {}).flat().forEach((p) => ids.add(p));
      l.oraciones?.forEach((o) => { o.escena.actores.forEach((x) => ids.add(x.arte)); [o.pregunta.respuesta, ...o.pregunta.otras].forEach((x) => ids.add(x)); });
    });
    CUENTOS.forEach((c) => { ids.add(c.portada); c.paginas.forEach((p) => p.escena.actores.forEach((x) => ids.add(x.arte))); });
    expect([...ids].filter((x) => !EXISTE_ARTE(x)).sort()).toEqual([]);
  });
});
