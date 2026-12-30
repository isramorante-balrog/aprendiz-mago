// Capturas de todas las pantallas en teléfono y tableta.
// Uso: node scripts/vistas.mjs <carpeta> [filtro de vista] [filtro de pantalla]
// Con la variable URL_APP usa una app que ya esté en marcha.
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { spawn } from 'node:child_process';
const { chromium } = createRequire('/')('playwright');
const [, , dir = 'capturas', fv = '', fp = ''] = process.argv;
mkdirSync(dir, { recursive: true });
const PUERTO = 5199;
const srv = process.env.URL_APP ? null : spawn('npx', ['vite', '--port', String(PUERTO), '--strictPort'], { stdio: 'ignore', detached: true });
const URL = process.env.URL_APP ?? `http://localhost:${PUERTO}/`;
for (let i = 0; i < 60; i++) { try { await fetch(URL); break; } catch { await new Promise((r) => setTimeout(r, 250)); } }
const VISTAS = { 'tel-h': [800, 360], 'tel-v': [390, 844], 'tab-h': [1280, 800], 'tab-v': [800, 1280], 'mini-v': [360, 640] };
const PANTALLAS = {
  portada: { p: 'portada' }, nuevo: { p: 'nuevo' }, perfiles: { p: 'perfiles' }, mapa: { p: 'mapa' }, mundo1: { p: 'mundo', n: 1 }, mundo3: { p: 'mundo', n: 3 },
  misiones: { p: 'misiones' }, examenes: { p: 'misiones', lado: 'examenes' }, taller: { p: 'taller' }, boveda: { p: 'boveda' }, cuento: { p: 'cuento', n: 2 }, padres: { p: 'padres' }, presenta: { p: 'leccion', id: '2-3', vuelta: 1 },
};
const b = await chromium.launch();
try {
  await Promise.all(Object.entries(VISTAS).filter(([v]) => v.includes(fv)).map(async ([v, [width, height]]) => {
    const pg = await b.newPage({ viewport: { width, height }, deviceScaleFactor: 1, hasTouch: true });
    pg.on('pageerror', (e) => console.log(v, 'ERROR', e.message));
    pg.on('console', (m) => { if (m.type() === 'error') console.log(v, 'consola', m.text().slice(0, 200)); });
    await pg.route('https://api.github.com/**', (r) => r.fulfill({ status: 404, body: '{}' }));
    await pg.goto(URL);
    await pg.waitForFunction(() => window.__qa);
    await pg.evaluate(() => {
      const { useEstado } = window.__qa;
      const s = useEstado.getState();
      s.crearPerfil({ nombre: 'Leo', avatar: 'dragón', tema: 'dinos' });
      for (const l of ['1-1','1-2','1-3','1-4','1-5','1-6','1-7','1-8','2-1','2-2','2-3']) s.completarLeccion(l);
      s.cambiarPerfil({ plata: 14, oro: 2, coleccion: ['piernas', 'torso', 'cabeza', 'super', 'raptor'] });
      ['f:a','f:m','s:ma','p:mamá'].forEach((k) => { s.anotar([k], true); s.anotar([k], true); s.anotar([k], true); });
      s.anotar(['s:me'], false); s.anotar(['s:mi'], true);
      s.ajustar({ exploracion: false });
    });
    for (const [n, ruta] of Object.entries(PANTALLAS).filter(([n]) => n.includes(fp))) {
      await pg.evaluate((r) => window.__qa.useNav.setState({ ruta: r, pila: [{ p: 'mapa' }] }), ruta);
      await pg.waitForTimeout(1500);
      if (n === 'cuento') { await pg.evaluate(() => document.querySelector('[data-cuento-sig]').click()); await pg.waitForTimeout(3500); }
      await pg.screenshot({ path: `${dir}/${n}-${v}.png` });
    }
    const mudas = await pg.evaluate(() => [...new Set(window.__sinVoz ?? [])]);
    if (mudas.length) console.log(v, 'falta grabar', mudas.join(' | '));
    await pg.close();
  }));
} finally { await b.close(); if (srv) try { process.kill(-srv.pid); } catch { /* ya se cerró */ } }
process.exit(0);
