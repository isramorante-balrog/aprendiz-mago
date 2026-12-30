// Retrata los escenarios de los minijuegos, acostados y parados.
//   node arte3d/fondos.mjs [--url http://localhost:5170/] [ids…]
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
const { chromium } = createRequire('/')('playwright');
const args = process.argv.slice(2); const u = args.indexOf('--url'); const URL = u < 0 ? 'http://localhost:5170/' : args.splice(u, 2)[1];
const sal = new globalThis.URL('../public/fondos/', import.meta.url).pathname; mkdirSync(sal, { recursive: true });
/** [lugar, variante, toma acostada, toma parada] */
const F = {
  cancha: ['estadio', 'fut', { a: [0, 3.2, 0], w: 16, h: 9, alto: 6 }],
  duela: ['estadio', 'basquet', { a: [0, 3.2, 0], w: 16, h: 9, alto: 6 }],
  mar: ['fondoMarino', null, { a: [0, 3.4, 0], w: 15, h: 9, alto: 4 }],
  torre: ['torre', null, { a: [0, 3.1, 0], w: 13, h: 8, alto: 5 }],
  cocina: ['cocina', null, { a: [0, 2.6, 0], w: 13, h: 7.6, alto: 5 }],
  reino: ['reino', true, { a: [0, 3.2, 0], w: 16, h: 9, alto: 5 }],
  salon: ['salon', null, { a: [0, 3, 0], w: 14, h: 8, alto: 5 }],
  playa: ['SETS', 2, { a: [0, 3, 0], w: 16, h: 9, alto: 10 }],
  volcan: ['SETS', 3, { a: [0, 3, 0], w: 16, h: 9, alto: 10 }],
  nieve: ['SETS', 4, { a: [0, 3, 0], w: 16, h: 9, alto: 10 }],
  desierto: ['SETS', 5, { a: [0, 3, 0], w: 16, h: 9, alto: 10 }],
  luna: ['SETS', 6, { a: [0, 3, 0], w: 16, h: 9, alto: 10 }],
  bosque: ['SETS', 7, { a: [0, 3, 0], w: 16, h: 9, alto: 10 }],
  cielo: ['cieloNubes', null, { a: [0, 3, 0], w: 16, h: 9, alto: 4 }],
};
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage(); p.on('pageerror', (e) => console.log('ERR', e.message));
await p.goto(`${URL}arte3d/fondos.html`); await p.waitForFunction(() => window.fondo);
for (const [k, [de, arg, t]] of Object.entries(F)) {
  if (args.length && !args.includes(k)) continue;
  for (const [s, w, h, toma] of [['h', 1440, 810, t], ['v', 720, 1280, { ...t, w: t.w * 0.42, h: t.h * 1.3, a: [t.a[0], t.a[1] + 1, t.a[2]] }]]) writeFileSync(`${sal}${k}-${s}.webp`, Buffer.from(await p.evaluate((a) => window.fondo(...a), [de, arg, toma, w, h]), 'base64'));
}
await b.close();
