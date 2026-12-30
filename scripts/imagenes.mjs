// Crea las imágenes del README a partir de la app en marcha.
//   node scripts/imagenes.mjs --url http://localhost:5173/ [--solo olla,portada]
import { createRequire } from 'node:module';
const { chromium } = createRequire('/')('playwright');
const arg = (n) => { const i = process.argv.indexOf(`--${n}`); return i < 0 ? null : process.argv[i + 1]; };
const JUEGOS = { cubos: '2-3', olla: '1-1', criaturas: '3-2', pesca: '5-2', lava: '4-2', goles: '3-3', trazo: '2-2', teatro: '8-2', torre: '2-2', melodia: '2-3', repaso: '2-2' };
const cola = ['portada', 'mapa', 'camino', 'batalla', 'taller', 'cuento', 'rana', 'bloques', 'examenes', 'heroes', ...Object.keys(JUEGOS)].filter((x) => !arg('solo') || arg('solo').split(',').includes(x));
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
await Promise.all([0, 1, 2].map(async () => {
  for (let n; (n = cola.shift()); ) {
    const pg = await b.newPage({ viewport: { width: 800, height: 400 }, deviceScaleFactor: 2 });
    if (JUEGOS[n] && !['trazo', 'teatro', 'repaso'].includes(n)) await pg.addInitScript((j) => { window.__juegoFijo = j; }, n);
    await pg.goto(arg('url') ?? 'http://localhost:5173/');
    await pg.waitForFunction(() => window.__qa);
    await pg.evaluate((n) => {
      const s = window.__qa.useEstado.getState();
      s.crearPerfil({ nombre: 'Leo', avatar: 'maga', tema: 'mecha' }); s.ajustar({ exploracion: true }); if (n === 'heroes') s.cambiarPerfil({ tema: 'heroes', avatar: 'Centella' });
      for (const l of ['1-1', '1-2', '1-3', '1-4', '1-5', '1-6', '1-7', '1-8', '2-1', '2-2', '2-3']) s.completarLeccion(l);
    }, n);
    const ve = (ruta) => pg.evaluate((r) => window.__qa.useNav.setState({ ruta: r, pila: [{ p: 'mapa' }] }), ruta);
    if (n === 'portada') { await pg.evaluate(() => window.__qa.useNav.setState({ ruta: { p: 'portada' } })); await pg.waitForFunction(() => window.__portada?.av); await pg.evaluate(() => window.__portada.salta()); await pg.waitForSelector('button[aria-label=Jugar]', { timeout: 60000 }); await pg.waitForTimeout(3500); }
    else if (n === 'taller') { await pg.evaluate(async () => { const { PIEZAS } = await import('/src/data/coleccion.ts'); const E = window.__qa.useEstado; E.setState({ perfiles: E.getState().perfiles.map((p) => ({ ...p, coleccion: PIEZAS.map((z) => z.id) })) }); }); await ve({ p: 'taller' }); await pg.waitForTimeout(5000); }
    else if (n === 'rana' || n === 'bloques') {
      const [id, m] = n === 'rana' ? ['suma10', 'salta'] : ['centenas', 'bloques'];
      await ve({ p: 'mision', id, vuelta: 1 }); await pg.waitForFunction(() => window.__reto);
      for (let k = 0; k < 6 && (await pg.evaluate(([m, n]) => window.__reto.m !== m || (n === 'bloques' && window.__reto.n % 100 === 0), [m, n])); k++) { const antes = await pg.evaluate(() => window.__paso); await pg.evaluate(() => window.__gana()); await pg.waitForFunction((p) => window.__paso !== p, antes); await pg.waitForTimeout(200); }
      await pg.waitForTimeout(1500);
      if (n === 'bloques') { const cs = [...String(await pg.evaluate(() => window.__reto.n))].map(Number); for (const [i, v] of [100, 10, 1].entries()) for (let k = 0; k < cs[i] - (v === 1 ? 1 : 0); k++) await pg.click(`[data-bloque="${v}"]`); await pg.waitForTimeout(900); }
    }
    else if (n === 'examenes') { await pg.evaluate(() => { const s = window.__qa.useEstado.getState(); s.ajustar({ exploracion: false }); s.cambiarPerfil({ unidadesOro: [1, 2, 3, 4] }); for (const e of ['mundo1', 'mundo2', 'mundo3']) s.calificar(e, 10, true); }); await ve({ p: 'misiones', lado: 'examenes' }); await pg.waitForTimeout(1600); }
    else if (n === 'mapa') { await ve({ p: 'mapa' }); await pg.waitForTimeout(2500); }
    else if (n === 'camino') { await ve({ p: 'mundo', n: 2 }); await pg.waitForTimeout(4500); }
    else if (n === 'cuento') { await ve({ p: 'cuento', n: 2 }); await pg.waitForTimeout(1200); await pg.evaluate(() => document.querySelector('[data-cuento-sig]').click()); await pg.waitForTimeout(4500); }
    else {
      const id = JUEGOS[n] ?? '2-3'; let i = -1;
      for (let k = 0; k < 80 && i < 0; k++) { await ve({ p: 'leccion', id, vuelta: k }); await pg.waitForTimeout(200); i = await pg.evaluate((j) => (['batalla', 'heroes'].includes(j) ? 0 : window.__retos.findIndex((r) => r.juego === j || r.modo === j)), n); }
      if (n === 'batalla' || n === 'heroes') { const m = await pg.evaluate(() => window.__retos.length - 1); await pg.evaluate((m) => window.__irA(m), m); await pg.waitForTimeout(800); await pg.evaluate(() => window.__final?.()); await pg.waitForTimeout(Number(arg('espera') ?? 15000)); }
      else {
        await pg.evaluate((i) => window.__irA(i), i); await pg.waitForTimeout(2600);
        for (let v = 0; v < 40 && !['trazo', 'teatro', 'goles', 'repaso'].includes(n) && !(await pg.evaluate(() => window.__juego.hechos)); v++) {
          const g = await pg.evaluate(() => { const j = window.__juego; const g = j.gesto(); const c = document.querySelector('.arcade').getBoundingClientRect(); const k = 1 / j.aUnidades(1); return g?.pts.map(([x, y]) => [c.left + x * k, c.top + y * k]); });
          if (g?.length) { await pg.mouse.move(...g[0]); await pg.mouse.down(); for (const p of g.slice(1)) await pg.mouse.move(...p, { steps: 4 }); await pg.mouse.up(); }
          await pg.waitForTimeout(120);
        }
        if (n === 'cubos') await pg.waitForTimeout(250);
      }
    }
    await pg.screenshot({ path: `docs/imagenes/${n}.png` });
    await pg.close();
  }
}));
await b.close();
