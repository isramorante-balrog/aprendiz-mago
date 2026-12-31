// Convierte los dibujos de palabras y los adornos del camino en imágenes con volumen.
//   npx vite --port 5170 &   node arte3d/relieve.mjs [--url http://localhost:5170/] [--faltan] [palabras…]
import { createRequire } from 'node:module';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
const { chromium } = createRequire('/')('playwright');
const args = process.argv.slice(2); const u = args.indexOf('--url'); const URL = u < 0 ? 'http://localhost:5170/' : args.splice(u, 2)[1];
const faltan = args.includes('--faltan') && !!args.splice(args.indexOf('--faltan'), 1);
const sal = new globalThis.URL('../public/dibujos/', import.meta.url).pathname; mkdirSync(sal, { recursive: true });
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
// Los animales tienen escultura propia: los retrata zoo.mjs
const zoo = new Set(['tiranosaurio', ...[...readFileSync(new globalThis.URL('zoo.py', import.meta.url), 'utf8').match(/^ZOO = \{(.*)\}/m)[1].matchAll(/'(\w+)':/g)].map((m) => m[1])]);
let cola; let n = 0;
await Promise.all([0, 1, 2, 3].map(async () => {
  const p = await b.newPage(); p.on('pageerror', (e) => console.log('ERR', e.message));
  await p.goto(`${URL}arte3d/relieve.html`); await p.waitForFunction(() => window.lista);
  cola ??= (await p.evaluate(() => window.lista)).filter(([a, id]) => !zoo.has(a) && (!faltan || !existsSync(`${sal}${a}.webp`)) && (!args.length || args.includes(id)));
  for (let x; (x = cola.shift()); ) { const [a, id, color] = x; try { writeFileSync(`${sal}${a}.webp`, Buffer.from(await p.evaluate((q) => window.relieve(...q), [id, 288, color]), 'base64')); n++; } catch (e) { console.log('falló', id, String(e).split('\n')[0]); } }
}));
await b.close(); console.log(n, 'dibujos');
