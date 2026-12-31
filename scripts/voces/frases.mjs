#!/usr/bin/env node
/**
 * Reúne todo lo que la app puede decir y lo guarda en un archivo JSON.
 *
 * Uso: node scripts/voces/frases.mjs --salida frases.json
 */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createServer } from 'vite';

const salida = process.argv[process.argv.indexOf('--salida') + 1] ?? 'frases.json';
const s = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
const de = (x) => s.ssrLoadModule(`/src/${x}`);
const [{ crearRetos }, { LECCIONES, UNIDADES }, { CUENTOS }, { PIEZAS, CATEGORIAS }, { TEMAS }, { AVATARES }, { ORACIONES }, { DIBUJOS_VOZ }, { PARTES, ganaste, tambien }, { NOMBRE_COSA }, { MISIONES, TODOS_LOS_NUMEROS }, { EXAMENES, crearExamen, crearSalto }] = await Promise.all(['core/retos.ts', 'data/curriculo.ts', 'data/cuentos.ts', 'data/coleccion.ts', 'scenes/temas.ts', 'ui/util.ts', 'data/oraciones.ts', 'art/indice.ts', 'tres/partes.ts', 'ui/sorpresas.ts', 'core/numeros.ts', 'core/examenes.ts'].map(de));
/** tipo → qué tan claro y lento se dice */
const voz = new Map(); const fon = new Set();
/** Con dos vocales separadas ya es una palabra, aunque sea corta. */
const entera = (x) => /[aeiouáéíóú][^aeiouáéíóú]+[aeiouáéíóú]/i.test(x) || ['tres', 'agua', 'frío'].includes(x);
const di = (t, tipo = 'frase') => { const x = t?.trim().replace(/[.:,;]+$/, (p) => (/ /.test(t.trim()) ? p : '')); if (x && /[aeiouáéíóú]/i.test(x) && x !== 'qu' && /[a-záéíóúñü]/i.test(x) && !voz.has(x)) voz.set(x, tipo === 'silaba' && entera(x) ? 'palabra' : tipo); };
const sueltas = (t) => t.replace(/[¡!¿?.,:;«»"]/g, ' ').split(/\s+/).forEach((w) => di(w.toLowerCase(), 'palabra'));

// 1. Todo lo escrito tal cual en el código
const archivos = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? archivos(join(d, e.name)) : /\.tsx?$/.test(e.name) ? [join(d, e.name)] : []));
for (const f of archivos('src')) {
  const t = readFileSync(f, 'utf8');
  for (const linea of t.split('\n')) if (/decir\(|voz: ?['(a-z]|ANIMOS =|const (dice|frase|MISION|EMPIEZA|PIDE)|\b(suena|dice|orden): '/.test(linea) || /retos\.ts$/.test(f)) for (const [, x] of linea.matchAll(/'((?:[^'\\]|\\.)+)'/g)) if (/^[¡¿A-ZÁÉÍÓÚ].*[a-záéíóú]{2}|^la palabra del dibujo$/.test(x)) di(x);
}
// Las escenas en 3D: gritos, remates y frases de los finales
for (const f of archivos('src/tres')) for (const [, x] of readFileSync(f, 'utf8').matchAll(/'([¡¿][^'\\]+[!?])'/g)) if (!x.includes('${')) di(x);
for (const [, x] of readFileSync('src/tres/batalla3.ts', 'utf8').split('protected remates()')[1].matchAll(/^\s*\['([^']+)', function/gm)) di(x);
for (const v of Object.values(PARTES)) for (const { t } of v) { di(ganaste(t)); di(tambien(t)); }
for (const f of readdirSync('public/modelos').filter((x) => /^(robot|kaiju)\d+\.mag$/.test(x))) {
  const b = readFileSync(join('public/modelos', f)); const { nombre } = JSON.parse(b.subarray(8, 8 + b.readUInt32LE(4)).toString());
  di(f.startsWith('kaiju') ? `¡Cuidado! ¡Es ${nombre}!` : `¡Al ataque, ${nombre}!`);
}
// 2. Lo que depende de los datos
for (const l of LECCIONES) {
  if (!l.foco.length) di(l.titulo);
  for (const f of l.foco) { di(f.ancla, 'palabra'); di(f.grafema === 'h' ? `Está en ${f.ancla}` : `como en ${f.ancla}`); if (f.grafema !== 'h') fon.add(f.fonema || f.grafema); }
  l.silabas.forEach((x) => di(x, 'silaba'));
  l.oraciones?.forEach((o) => { di(o.texto); di(o.texto + '.'); di(o.pregunta.texto); sueltas(o.texto); for (const x of [o.pregunta.respuesta, ...o.pregunta.otras]) di(x, 'palabra'); });
  l.palabras.forEach((w) => { di(w, 'palabra'); di(`¡${w}!`, 'palabra'); });
  for (const seco of [false, true]) for (let k = 0; k < 60; k++) {
    const dominio = seco ? Object.fromEntries(LECCIONES.slice(0, LECCIONES.indexOf(l)).flatMap((q) => [...q.foco.map((f) => `f:${f.grafema}`), ...q.silabas.map((x) => `s:${x}`), ...q.palabras.map((x) => `p:${x}`)]).map((c) => [c, { caja: 1, toca: 0, bien: 0, mal: 1 }])) : {};
    for (const r of crearRetos(l, dominio, 40 + k, Math.random, { veces: k % 4 })) {
      for (const d of [r.consigna, r.repite, ...(r.pares ?? []).map((q) => q.voz)].flat()) if (d.voz) di(d.voz, d.voz.length <= 5 && !/[ ¡¿]/.test(d.voz) ? 'silaba' : / /.test(d.voz) ? 'frase' : 'palabra'); else if (d.fon) fon.add(d.fon);
      if (r.palabra) { di(r.palabra, 'palabra'); di(`¡${r.palabra}!`, 'palabra'); r.silabas?.forEach((x) => di(x, 'silaba')); r.fichas?.forEach((x) => di(x, 'silaba')); }
      for (const q of [...(r.buenas ?? []), ...(r.malas ?? [])]) { if (q.arte) di(q.arte, 'palabra'); else if (/[a-zñ]/i.test(q.t)) di(q.t, q.t.length <= 5 && !l.palabras.includes(q.t) ? 'silaba' : 'palabra'); }
      if (r.pide) r.pide.forEach((x) => di(x, r.dicta ? 'silaba' : 'palabra'));
      for (const q of (r.modo === 'repaso' && r.rondas) || []) { if (q.dice.voz) di(q.dice.voz, q.arte ? 'palabra' : 'silaba'); if (q.clave[0] === 's') { di(q.meta, 'silaba'); q.opciones.forEach((x) => di(x, 'silaba')); } else q.opciones.forEach((x) => fon.add(x)); }
      if (r.pista) di(r.pista, 'palabra');
      if (typeof r.frase === 'string') sueltas(r.frase);
      if (r.modo === 'arcade' && r.frase) r.palabras.forEach((x) => { di(x.texto); sueltas(x.texto); });
      if (r.modo === 'fusion') { r.rondas.forEach((x) => { di(x.silaba, 'silaba'); x.opciones.forEach((v) => fon.add(v)); }); }
      if (r.oracion) { di(r.oracion.texto + '.'); di(r.oracion.texto); sueltas(r.oracion.texto); }
    }
  }
}
for (const c of CUENTOS) { di(c.titulo); for (const g of c.paginas) { di(g.narra); di(g.texto); sueltas(g.texto); } }
for (const u of UNIDADES) { di(u.nombre); di(`Vamos a ${u.nombre}`); di(`¡Increíble! Terminaste ${u.nombre}. ¡Ganaste una moneda de oro y tres de plata!`); }
for (const z of PIEZAS) { di(z.nombre); di(z.dato); di(`¡${z.nombre} para tu colección!`); }
CATEGORIAS.forEach((c) => { di(c.nombre); if (c.completo) di(c.completo); if (c.grito) di(c.grito); }); TEMAS.forEach((t) => { di(t.nombre); t.grito.forEach((x) => di(x)); }); Object.values(NOMBRE_COSA).forEach((x) => di(x, 'palabra')); AVATARES.forEach((a) => di(a, 'palabra')); DIBUJOS_VOZ.forEach((a) => di(a, 'palabra'));
di('Cuesta una moneda de plata'); di('Hoy vas a leer oraciones. ¡Arriba el telón!'); for (let n = 2; n <= 6; n++) di(`Cuesta ${n} monedas de plata`);
for (let n = 2; n <= 40; n++) di(`Te faltan ${n} monedas. ¡Sigue jugando!`);
for (let n = 2; n <= 20; n++) { di(`Te faltan ${n} monedas de oro`); di(`Tienes ${n} monedas de oro`); } di('Tienes 1 moneda de oro');
// Números: las cifras sueltas, los lugares y todo lo que piden las misiones y los exámenes
TODOS_LOS_NUMEROS.forEach((x) => di(x, 'palabra')); for (const x of ['un', 'una', 'más', 'menos', 'unidad', 'unidades', 'decena', 'decenas', 'centena', 'centenas', 'millar', 'millares']) di(x, 'palabra');
MISIONES.forEach((m) => di(m.nombre)); EXAMENES.forEach((e) => di(e.nombre));
const pide = (r) => [r.consigna, r.repite].flat().forEach((d) => { if (d.voz) di(d.voz, / /.test(d.voz) ? 'frase' : 'palabra'); });
for (let k = 0; k < 120; k++) { MISIONES.forEach((m) => m.retos(Math.random).forEach(pide)); if (k < 12) for (let n = 2; n <= 8; n++) crearSalto(n, k).forEach((q) => pide(q.r)); if (k < 60) EXAMENES.forEach((e) => crearExamen(e.id, k).forEach((q) => { pide(q.r); })); }
void ORACIONES;
writeFileSync(salida, JSON.stringify({ voz: Object.fromEntries(voz), fon: [...fon] }, null, 1));
const n = {}; for (const t of voz.values()) n[t] = (n[t] ?? 0) + 1;
console.log(voz.size, 'textos', n, 'sonidos:', [...fon].join(' '));
await s.close();
process.exit(0);
