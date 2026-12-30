// Convierte los modelos 3D en hojas de cuadros y retratos para el resto de la app.
//   npx vite --port 5170 &   node arte3d/hojas.mjs [--url http://localhost:5170/] [--faltan] [ids…]
import { createRequire } from 'node:module';
import { existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
const { chromium } = createRequire('/')('playwright');
const args = process.argv.slice(2); const u = args.indexOf('--url'); const URL = u < 0 ? 'http://localhost:5170/' : args.splice(u, 2)[1];
const sal = new globalThis.URL('../public/figuras/', import.meta.url).pathname; mkdirSync(sal, { recursive: true });
const todos = readdirSync(new globalThis.URL('../public/modelos/', import.meta.url).pathname).map((x) => x.replace('.mag', ''));
const HEROES = ['condor', 'buho', 'centella', 'gecko', 'cuarzo', 'turbo', 'jaguar', 'quetzal', 'marea', 'ajolote', 'heroina', 'radiante'];
const GENTE = ['mago', 'maga', 'nina', 'nino', 'princesa', 'superheroe', 'superheroina', 'futbolista', 'futbolista-estrella', 'basquetbolista', 'sirena', 'hada', 'bailarina', 'gimnasta', 'tenista', 'karateca', 'ninja', 'piloto', 'astronauta', 'caballero', 'pirata', 'chef', 'dinosaurio', 'dragon', 'unicornio', 'gato', 'tigre', 'conejo', 'robot0', 'robot6', 'robot4', 'robot9', ...HEROES];
/** Lo muy plano se retrata un poco desde arriba. */
const PLANOS = { ptero: 48, caza: 42, transbordador: 24 };
const pide = {};
for (const id of todos) {
  const k = /^kaiju/.test(id); const robot = /^robot/.test(id);
  if (GENTE.includes(id)) pide[id] = [[{ clip: 'mira', parpadea: true }, { clip: 'paseo', giro: 58 }, { clip: 'corre()', giro: 64 }, { clip: 'brinca' }], 10, 224, { aire: 1.3 }];
  const b = /^bicho/.test(id);
  if (b) pide[id] = [[{ clip: 'mira', parpadea: true }, { clip: 'asombro' }, { clip: 'brinca' }], 10, 192, { aire: 1.5 }];
  if (id === 'chispa') pide[id] = [[{ clip: 'mira', parpadea: true }, { clip: 'mira', habla: true }, { clip: 'brinca' }, { clip: 'trompoBrazo' }], 10, 256, { aire: 1.3 }];
  const persona = GENTE.includes(id) || k || b || robot || ['chispa', 'principe', 'pastelera', 'alien'].includes(id);
  pide[`${id}-foto`] = [[persona ? { clip: k ? 'ruge' : robot ? 'guardia' : 'saluda', giro: k || robot ? -20 : -12, desde: k ? 0.75 : 0.2 } : { clip: '', giro: -38, pica: PLANOS[id] }], 1, 288, { aire: PLANOS[id] || id === 'mega' ? 0.86 : 1.06, w: persona ? undefined : 0, grueso: undefined }];
}
const faltan = args.includes('--faltan') && !!args.splice(args.indexOf('--faltan'), 1);
const cola = Object.entries(pide).filter(([k]) => !faltan || !existsSync(`${sal}${k}.webp`)).filter(([k]) => !args.length || args.some((a) => k === a || k === `${a}-foto`));
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
await Promise.all([0, 1, 2, 3].map(async () => {
  const p = await b.newPage(); p.on('pageerror', (e) => console.log('ERR', e.message));
  await p.goto(`${URL}arte3d/hojas.html`); await p.waitForFunction(() => window.hoja);
  for (let x; (x = cola.shift()); ) { const [k, [f, cols, celda, o]] = x; const id = k.replace('-foto', ''); const d = await p.evaluate((a) => window.hoja(...a), [id, f, cols, celda, o]); writeFileSync(`${sal}${k}.webp`, Buffer.from(d, 'base64')); }
}));
// Partes sueltas del Mega Robot y del caballero
if (!args.length || args.includes('piezas')) { const p = await b.newPage(); await p.goto(`${URL}arte3d/hojas.html`); await p.waitForFunction(() => window.piezas); for (const [k, d] of Object.entries(await p.evaluate(() => window.piezas()))) writeFileSync(`${sal}pieza-${k}.webp`, Buffer.from(d, 'base64')); }
await b.close();
