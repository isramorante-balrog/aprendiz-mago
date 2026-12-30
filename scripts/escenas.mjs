// Hoja de contactos de las escenas temáticas en distintos momentos.
//   node scripts/escenas.mjs --url http://localhost:5170/ --tema mecha --vueltas 0,1,2 --momentos 0.5,f1,f2.6,f3.2,f4.5 --salida /tmp/escenas.png
// Un momento "0.5" es la mitad de la lección; "f2" son 2 segundos dentro del gran final.
import { createRequire } from 'node:module';
const { chromium } = createRequire('/')('playwright');
const arg = (n, d) => { const i = process.argv.indexOf(`--${n}`); return i < 0 ? d : process.argv[i + 1]; };
const [w, h] = arg('tam', '320x210').split('x').map(Number);
const vueltas = arg('vueltas', '0,1,2,3').split(',').map(Number);
const momentos = arg('momentos', '0.4,0.9,f1,f2.4,f4.5').split(',');
const temas = arg('tema', 'mecha').split(',');
const b = await chromium.launch();
const pg = await b.newPage({ viewport: { width: momentos.length * (w + 4), height: temas.length * vueltas.length * (h + 4) } });
pg.on('pageerror', (e) => console.log('error', e.message));
await pg.goto(arg('url', 'http://localhost:5170/'));
await pg.waitForFunction(() => window.__qa);
await pg.evaluate(async ({ w, h, vueltas, momentos, temas }) => {
  const { crearEscena } = await import('/src/scenes/temas.ts');
  document.body.innerHTML = `<div id="g" style="position:absolute;inset:0;z-index:99;background:#fff;display:grid;grid-template-columns:repeat(${momentos.length},${w}px);gap:4px"></div>`;
  const g = document.getElementById('g');
  const corre = async (tema, v, m) => {
    const cv = Object.assign(document.createElement('canvas'), { width: w, height: h });
    g.append(cv);
    const c = cv.getContext('2d');
    for (let vez = 0; vez < 2; vez++) {
      const e = crearEscena(tema, 7, v);
      const fin = m[0] === 'f' ? Number(m.slice(1)) : -1;
      const n = fin >= 0 ? 7 : Math.round(Number(m) * 7);
      const paso = (s) => { for (let i = 0; i < s * 30; i++) e.cuadro(c, w, h, 1 / 30); };
      paso(0.5);
      for (let i = 0; i < n; i++) { e.acierto(); paso(0.9); }
      if (fin >= 0) { e.terminar(); paso(fin); }
      if (!vez) await new Promise((r) => setTimeout(r, 500));
    }
  };
  const todo = [];
  for (const t of temas) for (const v of vueltas) for (const m of momentos) todo.push(corre(t, v, m));
  await Promise.all(todo);
}, { w, h, vueltas, momentos, temas });
await pg.screenshot({ path: arg('salida', '/tmp/escenas.png') });
await b.close();
