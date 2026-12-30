// Prueba los 15 minijuegos uno por uno en cada pantalla y guarda dos imágenes de cada uno.
//   node scripts/arcade.mjs --url http://localhost:5170/ --salida /tmp/arcade [--juegos lava,olla] [--vista tel-v] [--dicta]
//   Con --dicta se prueba el dictado, donde la voz pide una sílaba distinta cada vez.
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
const { chromium } = createRequire('/')('playwright');
const arg = (n) => { const i = process.argv.indexOf(`--${n}`); return i < 0 ? null : process.argv[i + 1]; };
const salida = arg('salida') ?? '/tmp/arcade';
mkdirSync(salida, { recursive: true });
const VISTAS = { 'tel-h': [800, 360], 'tel-v': [390, 844], 'tab-h': [1280, 800], 'tab-v': [800, 1280], 'mini-v': [360, 640] };
/** Lección donde aparece cada juego según el tipo de práctica. */
const JUEGOS = { cubos: '2-3', olla: '1-1', criaturas: '3-2', corta: '2-2', serpiente: '2-3', corredor: '1-3', globo: '1-2', goles: '3-3', canastas: '2-4', linterna: '1-4', lava: '4-2', pastel: '3-4', pesca: '5-2', torre: '2-2', melodia: '2-3' };
const dicta = process.argv.includes('--dicta'); if (dicta) { delete JUEGOS.olla; for (const j in JUEGOS) JUEGOS[j] = '2-7'; }
const b = await chromium.launch();
const fallas = [];
const cola = Object.entries(VISTAS).filter(([v]) => v.includes(arg('vista') ?? '')).flatMap(([v, d]) => Object.entries(JUEGOS).filter(([j]) => !arg('juegos') || arg('juegos').split(',').includes(j)).map(([j, l]) => [v, d, j, l]));
await Promise.all([0, 1, 2, 3].map(async () => {
  for (let x; (x = cola.shift()); ) {
    const [v, [width, height], j, l] = x;
    const pg = await b.newPage({ viewport: { width, height } });
    pg.on('pageerror', (e) => fallas.push(`${j} ${v}: ${e.message}`));
    await pg.addInitScript((j) => { window.__juegoFijo = j; }, j);
    await pg.goto(arg('url') ?? 'http://localhost:5170/');
    await pg.waitForFunction(() => window.__qa);
    await pg.evaluate((l) => { const s = window.__qa.useEstado.getState(); s.crearPerfil({ nombre: 'Leo', avatar: 'niño', tema: 'carros' }); s.ajustar({ exploracion: true }); window.__qa.useNav.setState({ ruta: { p: 'leccion', id: l }, pila: [{ p: 'mapa' }] }); }, l);
    await pg.waitForFunction(() => window.__retos);
    // Semillas distintas hasta que la lección use el juego pedido
    let i = -1;
    for (let k = 0; k < 30 && i < 0; k++) {
      i = await pg.evaluate(([j, d]) => window.__retos.findIndex((r) => r.juego === j && (!d || r.dicta || j === 'melodia')), [j, dicta]);
      if (i < 0) { await pg.evaluate(([l, k]) => window.__qa.useNav.setState({ ruta: { p: 'leccion', id: l, vuelta: k + 1 }, pila: [] }), [l, k]); await pg.waitForTimeout(120); }
    }
    if (i < 0) { fallas.push(`${j}: no aparece en ${l}`); await pg.close(); continue; }
    await pg.evaluate((i) => window.__irA(i), i);
    await pg.waitForTimeout(2600);
    await pg.screenshot({ path: `${salida}/${j}-${v}-1.png` });
    const t0 = Date.now();
    let foto = false;
    while (!(await pg.evaluate(() => window.__juego.acabado))) {
      if (Date.now() - t0 > 150000) { fallas.push(`${j} ${v}: sin terminar, ${await pg.evaluate(() => `${window.__juego.hechos}/${window.__juego.reto.cuantos}`)}`); break; }
      const g = await pg.evaluate(() => { const j = window.__juego; const g = j.gesto(); const b = document.querySelector('.arcade').getBoundingClientRect(); const k = 1 / j.aUnidades(1); return g && { ...g, pts: g.pts.map(([x, y]) => [b.left + x * k, b.top + y * k]) }; });
      if (g?.pts.length) {
        await pg.mouse.move(...g.pts[0]); await pg.mouse.down();
        for (let i = 1; i < g.pts.length; i++) { const a = g.pts[i - 1]; for (let k = 1; k <= 4; k++) await pg.mouse.move(a[0] + ((g.pts[i][0] - a[0]) * k) / 4, a[1] + ((g.pts[i][1] - a[1]) * k) / 4); }
        if (!foto && (await pg.evaluate(() => window.__juego.hechos)) > 0) { foto = true; await pg.screenshot({ path: `${salida}/${j}-${v}-2.png` }); }
        await pg.mouse.up();
        for (let i = 1; i < (g.veces ?? 1); i++) { await pg.waitForTimeout(60); await pg.mouse.click(...g.pts[0]); }
      }
      await pg.waitForTimeout(50);
    }
    const s = (Date.now() - t0) / 1000;
    await pg.waitForTimeout(j === 'olla' ? 3000 : j === 'pastel' || j === 'lava' ? 1500 : 700);
    await pg.screenshot({ path: `${salida}/${j}-${v}-3.png` });
    console.log(j, v, `${s.toFixed(1)} s`);
    await pg.close();
  }
}));
await b.close();
if (fallas.length) { console.log(fallas.join('\n')); process.exit(1); }
