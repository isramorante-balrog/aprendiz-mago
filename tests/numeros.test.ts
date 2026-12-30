import { beforeEach, describe, expect, it } from 'vitest';
import { ARTE } from '../src/art/indice';
import { EXTRA_DIARIO, normalizar, perfilActivo, REGALO, useEstado, inicial } from '../src/core/estado';
import { crearExamen, EXAMENES, examenAbierto, PREGUNTAS } from '../src/core/examenes';
import { AREAS, COSAS, enPalabras, MISIONES, TODOS_LOS_NUMEROS, type RetoNum } from '../src/core/numeros';
import { azarDe } from '../src/core/retos';

const p = () => perfilActivo(useEstado.getState())!;
/** Lo que haría un niño que sabe la respuesta tiene que ser posible y único. */
function revisa(r: RetoNum) {
  const donde = JSON.stringify(r);
  expect(r.consigna.length, donde).toBeGreaterThan(0); expect(r.n, donde).toBeGreaterThanOrEqual(0); expect(r.n, donde).toBeLessThan(10000);
  if ('opciones' in r) { expect(r.opciones, donde).toContain(r.n); expect(new Set(r.opciones).size, donde).toBe(r.opciones.length); expect(r.opciones.length, donde).toBeGreaterThanOrEqual(3); expect(Math.min(...r.opciones), donde).toBeGreaterThanOrEqual(0); }
  if (r.m === 'opera' || r.m === 'salta') { expect(r.resta ? r.a - r.b : r.a + r.b, donde).toBe(r.n); expect(r.b, donde).toBeGreaterThan(0); }
  if (r.m === 'salta') { for (const x of [r.a, r.n]) { expect(x, donde).toBeGreaterThanOrEqual(r.desde); expect(x, donde).toBeLessThanOrEqual(r.desde + 10); } }
  if (r.m === 'compara') { expect(r.a, donde).not.toBe(r.b); expect(r.mas ? Math.max(r.a, r.b) : Math.min(r.a, r.b), donde).toBe(r.n); }
  if (r.m === 'sigue') { expect(r.serie[r.falta], donde).toBe(r.n); expect(new Set(r.serie.slice(1).map((x, i) => x - r.serie[i])).size, donde).toBe(1); expect(Math.min(...r.serie), donde).toBeGreaterThanOrEqual(0); }
  if (r.m === 'cohete') { expect(new Set(r.nums).size, donde).toBe(r.nums.length); const o = [...r.nums].sort((a, b) => a - b); expect([o.join(), o.reverse().join()], donde).toContain(r.nums.join()); }
  if ('arte' in r && r.arte) expect(ARTE, donde).toHaveProperty([r.arte]);
}

describe('números', () => {
  it('se dicen en español con piezas grabadas', () => {
    expect(enPalabras(0)).toEqual(['cero']); expect(enPalabras(22)).toEqual(['veintidós']); expect(enPalabras(100)).toEqual(['cien']); expect(enPalabras(101)).toEqual(['ciento', 'uno']);
    expect(enPalabras(1000)).toEqual(['mil']); expect(enPalabras(2431)).toEqual(['dos mil', 'cuatrocientos', 'treinta y uno']);
    const hay = new Set(TODOS_LOS_NUMEROS); for (let n = 0; n < 10000; n++) for (const x of enPalabras(n)) expect(hay.has(x), `${n}: ${x}`).toBe(true);
  });
  it('todas las misiones y exámenes tienen dibujo', () => { for (const x of [...COSAS, ...[...MISIONES, ...EXAMENES].map((m) => m.icono)]) expect(ARTE).toHaveProperty([x]); });
  it('cada reto de cada misión se puede resolver y tiene una sola respuesta', () => { for (const m of MISIONES) for (let s = 0; s < 150; s++) { const rs = m.retos(azarDe(s)); expect(rs.length).toBeGreaterThanOrEqual(5); rs.forEach(revisa); } });
  it('cada misión entra en un solo examen', () => { expect(AREAS.flatMap((a) => a.misiones).sort()).toEqual(MISIONES.map((m) => m.id).sort()); });
});
describe('exámenes', () => {
  it('traen diez preguntas válidas, y las de lectura son solo de su mundo', () => {
    for (const e of EXAMENES) for (let s = 0; s < 15; s++) {
      const qs = crearExamen(e.id, s); expect(qs.length, e.id).toBe(PREGUNTAS);
      for (const q of qs) { expect(q.t).toBe(e.lectura ? 'lee' : 'num'); if (q.t === 'num') revisa(q.r); }
      expect(new Set(qs.map((q) => JSON.stringify(q.r))).size, e.id).toBeGreaterThanOrEqual(PREGUNTAS - 1);
    }
  });
});
describe('premios de las misiones', () => {
  beforeEach(() => { useEstado.setState(inicial()); useEstado.getState().crearPerfil({ nombre: 'Leo', avatar: 'Chispa', tema: 'magia' }); });
  it('dan más plata la primera vez, y al repetir hay un tope por día', () => {
    const s = useEstado.getState(); const antes = p().plata; expect(s.completarMision('contar5')).toBe(REGALO.mision);
    const extra = Array.from({ length: EXTRA_DIARIO + 2 }, () => s.completarMision('contar5')); expect(extra.reduce((a, b) => a + b, 0)).toBe(EXTRA_DIARIO); expect(p().plata).toBe(antes + REGALO.mision + EXTRA_DIARIO);
    expect(s.completarMision('contar10')).toBe(REGALO.mision);
  });
  it('la medalla trae una sola moneda de oro y no se pierde', () => {
    const s = useEstado.getState(); const oro = p().oro; expect(s.calificar('num1', 6, false)).toEqual({ medalla: false, oro: 0 }); expect(p().medallas?.num1).toBeUndefined();
    expect(s.calificar('num1', 9, true)).toEqual({ medalla: true, oro: 1 }); expect(s.calificar('num1', 10, true).oro).toBe(0); s.calificar('num1', 3, false);
    expect(p().oro).toBe(oro + 1); expect(p().medallas!.num1.aciertos).toBe(10); expect(p().examenes!.num1).toMatchObject({ aciertos: 3, veces: 4 });
  });
  it('se abren al terminar lo que revisan', () => {
    const e = EXAMENES.find((x) => x.id === 'num1')!; expect(examenAbierto(p(), e, false)).toBe(false); expect(examenAbierto(p(), e, true)).toBe(true);
    AREAS[0].misiones.forEach((m) => useEstado.getState().completarMision(m)); expect(examenAbierto(p(), e, false)).toBe(true);
  });
  it('un guardado viejo sin misiones sigue funcionando y uno nuevo las conserva', () => {
    expect(normalizar({ perfiles: [{ id: 'x', nombre: 'Ana' }] }).perfiles[0].misiones ?? {}).toEqual({});
    useEstado.getState().completarMision('contar5'); useEstado.getState().calificar('num1', 10, true); const v = p(); const n = normalizar(JSON.parse(JSON.stringify({ perfiles: [v], activo: v.id }))).perfiles[0];
    expect(n.misiones).toEqual({ contar5: 1 }); expect(n.medallas!.num1.aciertos).toBe(10);
  });
});
