// Juega lecciones completas como un niño: toca, arrastra y traza de verdad.
//   node scripts/qa.mjs                       juega las 76 lecciones en paralelo
//   node scripts/qa.mjs --lecciones 2-3,8-1   solo algunas
//   node scripts/qa.mjs --url http://…       usa un servidor de Vite ya encendido
//   node scripts/qa.mjs --capturas <carpeta>  una imagen por mecánica y pantalla
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { spawn } from 'node:child_process';
const { chromium } = createRequire('/')('playwright');
const arg = (n) => { const i = process.argv.indexOf(`--${n}`); return i < 0 ? null : process.argv[i + 1]; };
const capturas = arg('capturas');
const PUERTO = Number(arg('puerto') ?? 5198);
const URL = arg('url') ?? `http://localhost:${PUERTO}/`;
const VISTAS = { 'tel-h': [800, 360], 'tel-v': [390, 844], 'tab-h': [1280, 800], 'tab-v': [800, 1280], 'mini-v': [360, 640] };
const RAPIDEZ = capturas ? 1 : 4;

const srv = arg('url') ? null : spawn('npx', ['vite', '--port', String(PUERTO), '--strictPort'], { stdio: 'ignore', detached: true });
for (let i = 0; i < 80; i++) { try { await fetch(URL); break; } catch { await new Promise((r) => setTimeout(r, 250)); } }
const b = await chromium.launch();
const fallas = [];

async function pagina(nombre, [width, height], tema = 'carros') {
  const pg = await b.newPage({ viewport: { width, height }, hasTouch: true });
  pg.on('pageerror', (e) => fallas.push(`${nombre}: ${e.message}`));
  pg.on('console', (m) => { if (['error', 'warning'].includes(m.type()) && !/404|AudioContext/.test(m.text())) fallas.push(`${nombre}: consola: ${m.text().slice(0, 300)}`); });
  await pg.route('https://api.github.com/**', (r) => r.fulfill({ status: 404, body: '{}' }));
  await pg.addInitScript((k) => { const t = window.setTimeout.bind(window); window.setTimeout = (f, ms, ...a) => t(f, (ms ?? 0) / k, ...a); }, RAPIDEZ);
  await pg.goto(URL);
  await pg.waitForFunction(() => window.__qa);
  await pg.evaluate((t) => { const s = window.__qa.useEstado.getState(); s.crearPerfil({ nombre: 'Leo', avatar: 'dragón', tema: t }); s.ajustar({ exploracion: true }); }, tema);
  return pg;
}
const centro = (pg, sel) => pg.evaluate((s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, sel);
/** Toque real en coordenadas; falla si otro elemento tapa el objetivo. */
async function tocar(pg, sel) {
  let p, tapa;
  // Los elementos entran con una animación: se espera a que se asienten
  for (let i = 0; i < 12; i++) {
    p = await centro(pg, sel);
    if (!p) throw new Error(`no existe ${sel}`);
    tapa = await pg.evaluate(([s, x, y]) => { const e = document.querySelector(s); const q = document.elementFromPoint(x, y); return !q || !(e === q || e.contains(q)) ? (q?.outerHTML.slice(0, 120) ?? 'fuera de la pantalla') : null; }, [sel, ...p]);
    if (!tapa) return pg.mouse.click(...p);
    await pg.waitForTimeout(120);
  }
  throw new Error(`${sel} está tapado por ${tapa}`);
}
async function arrastrar(pg, de, a) {
  const p = await centro(pg, de);
  const q = await centro(pg, a);
  if (!p || !q) throw new Error(`arrastre sin origen o destino: ${de} → ${a}`);
  await pg.mouse.move(...p);
  await pg.mouse.down();
  for (let i = 1; i <= 5; i++) await pg.mouse.move(p[0] + ((q[0] - p[0]) * i) / 5, p[1] + ((q[1] - p[1]) * i) / 5);
  await pg.mouse.up();
}
const limpia = (s) => s.normalize('NFD').replace(/\u0301/g, '').normalize('NFC');

async function resolver(pg, conError) {
  const r = await pg.evaluate(() => window.__reto);
  const paso = await pg.evaluate(() => window.__paso);
  const espera = () => pg.waitForTimeout(110);
  const ficha = async (bueno, hueco, i) => {
    const j = await pg.evaluate((x) => [...document.querySelectorAll('[data-ficha]')].findIndex((e) => !e.disabled && e.dataset.ficha.normalize('NFD').replace(/\u0301/g, '').normalize('NFC') === x), limpia(bueno));
    await pg.evaluate((k) => { document.querySelectorAll('[data-ficha]').forEach((e, i) => (e.id = `ficha-${i}`)); }, j);
    if (i % 2) await tocar(pg, `#ficha-${j}`); else await arrastrar(pg, `#ficha-${j}`, `[data-hueco="${hueco}"]`);
  };
  await pg.waitForTimeout(r.modo === 'teatro' ? 750 : 160);
  switch (r.modo) {
    case 'detective':
      if (conError) { await tocar(pg, `[data-opcion="${r.correcta ? 0 : 1}"]`); await espera(); }
      await tocar(pg, `[data-opcion="${r.correcta}"]`);
      break;
    case 'lluvia': {
      const t0 = Date.now();
      while ((await pg.evaluate((p) => window.__paso === p && window.__fase === 'juego', paso)) && Date.now() - t0 < 60000) {
        await pg.evaluate(() => { const g = [...document.querySelectorAll('[data-gota="si"]')].find((e) => { const q = e.getBoundingClientRect(); const c = e.offsetParent.getBoundingClientRect(); return q.top > c.top - 20 && q.bottom < c.bottom; }); g?.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); });
        await espera();
      }
      break;
    }
    case 'trazo':
      for (let v = 0; v < 12; v++) {
        const s = (await pg.evaluate(() => document.querySelector('[data-trazo="si"]')?.camino()))?.[0];
        if (!s) break;
        // Un pulso infantil: tiembla varios pixeles
        const tiembla = () => (Math.random() - 0.5) * 12;
        await pg.mouse.move(...s[0]);
        await pg.mouse.down();
        for (let i = 0; i < s.length; i += 3) await pg.mouse.move(s[i][0] + tiembla(), s[i][1] + tiembla());
        await pg.mouse.move(...s.at(-1));
        await pg.mouse.up();
        await pg.waitForTimeout(40);
      }
      break;
    case 'constructor':
      for (let i = 0; i < r.silabas.length; i++) { await ficha(r.silabas[i], i, i); await espera(); }
      break;
    case 'perdida': await ficha(r.silabas[r.hueco], 0, paso); break;
    case 'parejas':
      if (conError) { await tocar(pg, '[data-par="a0"]'); await tocar(pg, '[data-par="b1"]'); await pg.waitForTimeout(300); }
      for (let i = 0; i < r.pares.length; i++) { await tocar(pg, `[data-par="a${i}"]`); await tocar(pg, `[data-par="b${i}"]`); await espera(); }
      break;
    case 'teatro': {
      const ps = r.oracion.texto.split(' ');
      for (let i = 0; i < ps.length; i++) { await ficha(ps[i], i, i); await espera(); }
      break;
    }
  }
  await pg.waitForFunction((p) => window.__paso !== p || window.__fase !== 'juego', paso, { timeout: 15000 });
}
async function jugar(pg, id) {
  const antes = await pg.evaluate(() => window.__qa.useEstado.getState().perfiles[0].plata);
  await pg.evaluate((id) => window.__qa.useNav.setState({ ruta: { p: 'leccion', id, vuelta: Math.random() }, pila: [{ p: 'mapa' }] }), id);
  await pg.waitForFunction(() => window.__fase === 'presenta');
  for (let i = 0; i < 4 && (await pg.evaluate(() => window.__fase)) === 'presenta'; i++) { await pg.evaluate(() => document.querySelector('.lec-juego .b-verde')?.click()); await pg.waitForTimeout(120); }
  for (let i = 0; i < 12 && (await pg.evaluate(() => window.__fase)) === 'juego'; i++) await resolver(pg, i % 3 === 1);
  await pg.waitForSelector('[data-premio="listo"]', { timeout: 25000 });
  const s = await pg.evaluate(() => window.__qa.useEstado.getState().perfiles[0]);
  if (s.plata !== antes + 1) throw new Error(`plata ${antes} → ${s.plata}`);
}

try {
  if (capturas) {
    mkdirSync(capturas, { recursive: true });
    const MUESTRAS = [['1-1', 'carros'], ['1-3', 'espacio'], ['2-1', 'dragones'], ['3-3', 'mecha'], ['5-3', 'dinos'], ['7-2', 'carros'], ['8-9', 'espacio']];
    const solo = arg('vista') ?? '';
    await Promise.all(Object.entries(VISTAS).filter(([v]) => v.includes(solo)).map(async ([v, dim]) => {
      const hechos = new Set();
      const pg = await pagina(v, dim);
      for (const [id, tema] of MUESTRAS) {
        await pg.evaluate(([id, t]) => { window.__qa.useEstado.getState().cambiarPerfil({ tema: t }); window.__qa.useNav.setState({ ruta: { p: 'leccion', id, vuelta: Math.random() }, pila: [] }); }, [id, tema]);
        await pg.waitForTimeout(200);
        const tipos = await pg.evaluate(() => window.__retos.map((r) => r.modo + (r.frase ? '-frase' : r.muestra?.arte ? '-arte' : r.opciones?.[0]?.arte ? '-dibujos' : r.silabas?.length > 3 ? '-larga' : '')));
        for (const [i, k] of tipos.entries()) {
          if (hechos.has(k)) continue;
          hechos.add(k);
          await pg.evaluate((i) => window.__irA(i), i);
          await pg.waitForTimeout(k === 'lluvia' ? 4200 : 1100);
          await pg.screenshot({ path: `${capturas}/${k}-${v}.png` });
        }
      }
      await pg.close();
    }));
  } else {
    const ids = arg('lecciones')?.split(',') ?? [8, 9, 19, 7, 8, 9, 7, 9].flatMap((n, u) => Array.from({ length: n }, (_, i) => `${u + 1}-${i + 1}`));
    const [parte, de] = (arg('parte') ?? '1/1').split('/').map(Number);
    const cola = ids.filter((_, i) => i % de === parte - 1);
    const dims = Object.values(VISTAS);
    const temas = ['carros', 'mecha', 'dinos', 'dragones', 'espacio'];
    let bien = 0;
    await Promise.all([0, 1, 2].map(async (w) => {
      const pg = await pagina(`niño ${w}`, dims[(w + parte) % 5], temas[(w + parte) % 5]);
      for (let id; (id = cola.shift()); ) {
        try { await jugar(pg, id); bien++; } catch (e) {
          fallas.push(`${id} (${dims[(w + parte) % 5]}, paso ${await pg.evaluate(() => `${window.__paso} ${window.__reto?.modo}`)}): ${e.message.split('\n')[0]}`);
          await pg.screenshot({ path: `/tmp/falla-${id}.png` });
        }
      }
      await pg.close();
    }));
    console.log(`Lecciones completadas: ${bien}`);
  }
} finally {
  await b.close();
  if (srv) process.kill(-srv.pid);
}
if (fallas.length) { console.log([...new Set(fallas)].join('\n')); process.exit(1); }
console.log('Sin errores');
process.exit(0);
