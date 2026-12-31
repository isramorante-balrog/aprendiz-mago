// Retrata los animales de `zoo.py` y los guarda como dibujos de palabras.
//   npx vite --port 5170 &   node arte3d/zoo.mjs [--url http://localhost:5170/] [ids…]
import { createRequire } from 'node:module';
import { readdirSync, writeFileSync } from 'node:fs';
const { chromium } = createRequire('/')('playwright');
const args = process.argv.slice(2); const u = args.indexOf('--url'); const URL = u < 0 ? 'http://localhost:5170/' : args.splice(u, 2)[1];
const aqui = (x) => new globalThis.URL(x, import.meta.url).pathname;
/** Los que se reconocen mejor de frente, de perfil o desde arriba. */
const POSE = {
  koala: { giro: -16 }, buho: { giro: -14 }, pinguino: { giro: -20 }, aguila: { giro: -14 }, murcielago: { giro: -12 }, mariposa: { giro: -18 }, chango: { giro: -14 }, mono: { giro: -14 }, gorila: { giro: -14 }, rana: { giro: -22 }, sapo: { giro: -26 }, pulpo: { giro: -12, pica: 12 }, pavo: { giro: -24 }, paloma: { giro: -24 }, loro: { giro: -40 },
  jirafa: { giro: -48 }, caballo: { giro: -52 }, burro: { giro: -50 }, cebra: { giro: -52 }, unicornio: { giro: -50 }, camello: { giro: -56 }, puma: { giro: -54, cabeza: 26 }, delfin: { giro: -62 }, tiburon: { giro: -58 }, ballena: { giro: -44 }, pez: { giro: -58 }, foca: { giro: -46 }, caracol: { giro: -62, cabeza: 30 },
  tortuga: { giro: -44, pica: 14 }, iguana: { giro: -54, pica: 18 }, serpiente: { giro: -24, pica: 16 }, arana: { giro: -20, pica: 24 }, insecto: { giro: -34, pica: 26 }, ciempies: { giro: -44, pica: 24 }, gusano: { giro: -58 }, oruga: { giro: -58 }, erizo: { giro: -44 },
};
const cola = readdirSync(aqui('zoo/')).map((x) => x.replace('.mag', '')).filter((x) => !args.length || args.includes(x));
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); let n = 0;
await Promise.all([0, 1].map(async () => {
  const p = await b.newPage(); p.on('pageerror', (e) => console.log('ERR', e.message)); await p.goto(`${URL}arte3d/hojas.html`); await p.waitForFunction(() => window.animal);
  for (let id; (id = cola.shift()); ) { writeFileSync(aqui(`../public/dibujos/${id.replace('_duerme', '-duerme')}.webp`), Buffer.from(await p.evaluate((a) => window.animal(...a), [id, 288, POSE[id.replace('_duerme', '')]]), 'base64')); n++; }
}));
if (!args.length || args.includes('tiranosaurio')) { const p = await b.newPage(); await p.goto(`${URL}arte3d/hojas.html`); await p.waitForFunction(() => window.animal); writeFileSync(aqui('../public/dibujos/tiranosaurio.webp'), Buffer.from(await p.evaluate(() => window.animal('rex', 288, { ruta: 'rex', giro: -38 })), 'base64')); n++; }
await b.close(); console.log(n, 'animales');
