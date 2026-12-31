// Juega lecciones completas como un niño: toca, arrastra y traza de verdad.
//   node scripts/qa.mjs                       juega las 117 lecciones en paralelo
//   node scripts/qa.mjs --lecciones 2-3,8-1   solo algunas
//   node scripts/qa.mjs --url http://…       usa un servidor de Vite ya encendido
//   node scripts/qa.mjs --misiones            juega las 16 misiones, los 12 exámenes y las 7 pruebas para abrir un mundo (o --misiones cien,num3,salto4)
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
  pg.on('console', (m) => { if (['error', 'warning'].includes(m.type()) && !/404|AudioContext|GL Driver|KHR_parallel/.test(m.text())) fallas.push(`${nombre}: consola: ${m.text().slice(0, 300)}`); });
  await pg.route('https://api.github.com/**', (r) => r.fulfill({ status: 404, body: '{}' }));
  await pg.addInitScript((k) => { const t = window.setTimeout.bind(window); window.setTimeout = (f, ms, ...a) => t(f, (ms ?? 0) / k, ...a); }, RAPIDEZ);
  // Sin tarjeta gráfica el 3D se come el procesador: aquí se prueba el juego, no la imagen
  if (!capturas) await pg.addInitScript(() => { for (const f of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced', 'clear']) WebGL2RenderingContext.prototype[f] = () => undefined; });
  // El reloj de las animaciones corre más rápido para no tardar una hora
  if (!capturas) await pg.addInitScript((k) => { const n = performance.now.bind(performance); const raf = window.requestAnimationFrame.bind(window); performance.now = () => n() * k; window.requestAnimationFrame = (f) => raf((t) => f(t * k)); }, 2.5);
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
  // Se espera a que el tablero termine de entrar
  let p = await centro(pg, de);
  for (let i = 0, igual = 0; i < 40 && igual < 3; i++) { await pg.waitForTimeout(50); const z = await centro(pg, de); igual = z && p && Math.hypot(z[0] - p[0], z[1] - p[1]) < 1 ? igual + 1 : 0; p = z; }
  // La escena tarda en hacerse chica después de una fiesta y tapa el tablero un momento
  await pg.waitForFunction((s) => { const e = document.querySelector(s); const r = e?.getBoundingClientRect(); const z = r && document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return z && e.contains(z); }, de, { timeout: 5000 });
  const q = await centro(pg, a);
  if (!p || !q) throw new Error(`arrastre sin origen o destino: ${de} → ${a}`);
  await pg.mouse.move(...p);
  await pg.mouse.down();
  for (let i = 1; i <= 5; i++) await pg.mouse.move(p[0] + ((q[0] - p[0]) * i) / 5, p[1] + ((q[1] - p[1]) * i) / 5);
  await pg.mouse.up();
}
const limpia = (s) => s.normalize('NFD').replace(/\u0301/g, '').normalize('NFC');

/** Juega un minijuego con el dedo, siguiendo el gesto que el propio juego enseña. */
async function arcade(pg, paso) {
  const t0 = Date.now();
  let tapado = 0;
  const sigue = () => pg.evaluate((p) => window.__paso === p && window.__fase === 'juego' && !window.__juego.acabado, paso);
  await pg.waitForFunction(() => window.__juego && document.querySelector('.arcade canvas'));
  while (await sigue()) {
    if (Date.now() - t0 > 90000) throw new Error(`minijuego ${await pg.evaluate(() => window.__juego.reto.juego)} sin terminar (${await pg.evaluate(() => window.__juego.hechos)})`);
    const g = await pg.evaluate(() => { const j = window.__juego; const g = j.t > 0.8 ? j.gesto() : null; const b = document.querySelector('.arcade').getBoundingClientRect(); const k = 1 / j.aUnidades(1); return g && { ...g, pts: g.pts.map(([x, y]) => [b.left + x * k, b.top + y * k]) }; });
    // Lo que todavía no entra a la pantalla no se puede tocar
    const vp = pg.viewportSize();
    if (g?.pts.length && g.pts[0][0] > 0 && g.pts[0][1] > 0 && g.pts[0][0] < vp.width && g.pts[0][1] < vp.height) {
      // Algo que pasa por debajo del botón de salir se espera; si se queda ahí, es un error
      const [x, y] = g.pts[0]; const t = await pg.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return e?.closest('.arcade') ? null : (e?.outerHTML.slice(0, 90) ?? 'fuera de la pantalla'); }, [x, y]);
      if (t) { tapado ||= Date.now(); if (Date.now() - tapado > 6000) throw new Error(`minijuego ${await pg.evaluate(() => window.__juego.reto.juego)} tapado en ${x | 0},${y | 0} de ${vp.width}×${vp.height} por ${t}`); await pg.waitForTimeout(80); continue; }
      tapado = 0;
      await pg.mouse.move(...g.pts[0]);
      await pg.mouse.down();
      for (let i = 1; i < g.pts.length; i++) { const a = g.pts[i - 1]; for (let k = 1; k <= 4; k++) await pg.mouse.move(a[0] + ((g.pts[i][0] - a[0]) * k) / 4, a[1] + ((g.pts[i][1] - a[1]) * k) / 4); }
      await pg.mouse.up();
      for (let i = 1; i < (g.veces ?? 1); i++) { await pg.waitForTimeout(40); await pg.mouse.click(...g.pts[0]); }
    }
    await pg.waitForTimeout(40);
  }
}
async function resolver(pg, conError) {
  const r = await pg.evaluate(() => window.__reto);
  const paso = await pg.evaluate(() => window.__paso);
  const espera = () => pg.waitForTimeout(110);
  const ficha = async (bueno, hueco, i) => {
    const j = await pg.evaluate((x) => [...document.querySelectorAll('[data-ficha]')].findIndex((e) => !e.disabled && e.dataset.ficha.normalize('NFD').replace(/\u0301/g, '').normalize('NFC') === x), limpia(bueno));
    await pg.evaluate((k) => { document.querySelectorAll('[data-ficha]').forEach((e, i) => (e.id = `ficha-${i}`)); }, j);
    // Si el toque no entró, un niño lo intenta otra vez; a la tercera es un error
    for (let k = 0; k < 3; k++) {
      if (i % 2) await tocar(pg, `#ficha-${j}`); else await arrastrar(pg, `#ficha-${j}`, `[data-hueco="${hueco}"]`);
      const puesta = await pg.waitForFunction(([k, p]) => window.__paso !== p || window.__fase !== 'juego' || (document.querySelector(`#ficha-${k}`)?.disabled ?? true), [j, paso], { timeout: 1200 }).then(() => true, () => false);
      if (puesta) return;
      console.log(`reintento ${r.modo} ${bueno} ${i % 2 ? 'toque' : 'arrastre'}`);
    }
    throw new Error(`la ficha ${bueno} no entra`);
  };
  await pg.waitForTimeout(r.modo === 'teatro' ? 750 : 160);
  // El tablero termina de acomodarse después de un minijuego
  if (r.modo !== 'arcade') await pg.waitForFunction(() => { const b = document.querySelector('.lec-juego, [data-modo]').getBoundingClientRect(); const k = `${b.width},${b.top}`; const q = window.__caja === k; window.__caja = k; return q; }, null, { polling: 120 });
  // Los retos de números traen su mecánica en «m»
  const num = (n) => tocar(pg, `[data-num="${n}"]:not(:disabled)`);
  if (r.m && r.m !== 'trazo') {
    const mal = conError && (r.opciones ?? (r.m === 'compara' ? [r.a, r.b] : r.m === 'salta' ? [r.desde, r.desde + 1, r.desde + 2].filter((x) => x !== r.a) : [])).find((x) => x !== r.n);
    if (mal !== undefined && mal !== false) { await num(mal); await pg.waitForTimeout(500); }
    if (r.m === 'junta') { for (let i = 0; i < r.n; i++) { await pg.evaluate(() => { document.querySelector('#suelta')?.removeAttribute('id'); [...document.querySelectorAll('[data-cosa]')].find((e) => !e.closest('[data-canasta]')).id = 'suelta'; }); await tocar(pg, '#suelta'); await espera(); } await tocar(pg, '[data-listo]'); }
    else if (r.m === 'bloques') { const cs = [...String(r.n)].map(Number); for (const [i, c] of cs.entries()) { const v = 10 ** (cs.length - 1 - i); for (let k = 0; k < c; k++) { await tocar(pg, `[data-bloque="${v}"]`); await pg.waitForTimeout(30); } } }
    else if (r.m === 'cohete') for (const n of r.nums) { await num(n); await pg.waitForTimeout(60); }
    else { if (r.m === 'contar') { await tocar(pg, '[data-cosa="0"]'); await espera(); } await num(r.n); }
  }
  switch (r.m === 'trazo' ? 'trazo' : r.modo) {
    case 'detective':
      if (conError) { await tocar(pg, `[data-opcion="${r.correcta ? 0 : 1}"]`); await pg.waitForTimeout(1500); }
      await tocar(pg, `[data-opcion="${r.correcta}"]`);
      break;
    case 'arcade':
      await arcade(pg, paso);
      // Con muchos fallos la app pide jugarlo una vez más
      if (await pg.waitForFunction((p) => window.__paso !== p || window.__fase !== 'juego' || !window.__juego.acabado, paso, { timeout: 20000 }).then(() => pg.evaluate((p) => window.__paso === p && window.__fase === 'juego' && !window.__juego.acabado, paso))) await arcade(pg, paso);
      break;
    case 'repaso':
      for (let v = 0, antes = null; v < 60; v++) {
        // Se espera a que las tarjetas descansen y se puedan tocar otra vez
        await pg.waitForFunction((p) => window.__paso !== p || window.__fase !== 'juego' || (window.__ronda && !window.__ronda.quieto && document.querySelector(`[data-opcion="${window.__ronda.meta}"]:not(:disabled)`)), paso, { timeout: 15000 });
        const q = await pg.evaluate((p) => (window.__paso === p && window.__fase === 'juego' ? { meta: window.__ronda.meta, mal: [...document.querySelectorAll('[data-opcion]')].map((e) => e.dataset.opcion).find((x) => x !== window.__ronda.meta) } : null), paso);
        if (!q) break;
        const falla = conError && v === 1;
        await tocar(pg, `[data-opcion="${falla ? q.mal : q.meta}"]`);
        await pg.waitForTimeout(falla ? 500 : 250);
      }
      break;
    case 'fusion':
      for (let v = 0; v < 12; v++) {
        await pg.waitForFunction((p) => window.__paso !== p || window.__fase !== 'juego' || window.__fusion?.listo, paso, { timeout: 15000 });
        const q = await pg.evaluate((p) => (window.__paso === p && window.__fase === 'juego' ? { v: window.__fusion.vocal, mal: [...document.querySelectorAll('[data-ficha]')].map((e) => e.dataset.ficha).find((x) => x !== window.__fusion.vocal) } : null), paso);
        if (!q) break;
        if (conError && v === 1) { await tocar(pg, `[data-ficha="${q.mal}"]`); await pg.waitForTimeout(300); }
        if (v % 2) await tocar(pg, `[data-ficha="${q.v}"]`); else await arrastrar(pg, `[data-ficha="${q.v}"]`, '[data-hueco="0"]');
        await pg.waitForTimeout(260);
      }
      break;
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
  await pg.waitForFunction((p) => window.__paso !== p || window.__fase !== 'juego', paso, { timeout: 45000 });
}
/** Una misión de números o un examen; en los exámenes no se equivoca, para llegar a la medalla. */
async function mision(pg, id, examen) {
  await pg.evaluate(([id, p]) => { window.__fase = null; window.__qa.useNav.setState({ ruta: { p, id, vuelta: Math.random() }, pila: [{ p: 'misiones' }] }); }, [id, examen ? 'examen' : 'mision']);
  for (let i = 0; i < 12; i++) {
    await pg.waitForFunction(() => window.__fase === 'juego' || document.querySelector('[data-premio="listo"]'), null, { timeout: 20000 });
    if (await pg.evaluate(() => !!document.querySelector('[data-premio="listo"]'))) break;
    await resolver(pg, !examen && i % 3 === 1);
  }
  const s = await pg.evaluate(() => window.__qa.useEstado.getState().perfiles[0]);
  if (examen ? !s.medallas?.[id] : !s.misiones?.[id]) throw new Error(`no quedó guardado (${JSON.stringify(s.examenes?.[id])})`);
}
/** Prueba para saltar de mundo: sin errores, para que se abra. */
async function saltar(pg, n) {
  await pg.evaluate((n) => { window.__fase = null; window.__qa.useNav.setState({ ruta: { p: 'salto', n, vuelta: Math.random() }, pila: [] }); }, n);
  for (let i = 0; i < 12; i++) { await pg.waitForFunction(() => window.__fase === 'juego' || document.querySelector('[data-premio="listo"]'), null, { timeout: 20000 }); if (await pg.evaluate(() => !!document.querySelector('[data-premio="listo"]'))) break; await resolver(pg, false); }
  const m = await pg.evaluate(() => window.__qa.useEstado.getState().perfiles[0].mundo); if (m !== n) throw new Error(`el mundo ${n} no se abrió (${m})`);
}
/** Las lecciones, en el orden en que se enseñan. */
async function todas() {
  const pg = await pagina('lista', Object.values(VISTAS)[0]);
  const ids = await pg.evaluate(async () => (await import('/src/data/curriculo.ts')).LECCIONES.map((l) => l.id));
  await pg.close();
  return ids;
}
async function jugar(pg, id) {
  const antes = await pg.evaluate(() => window.__qa.useEstado.getState().perfiles[0].plata);
  await pg.evaluate((id) => window.__qa.useNav.setState({ ruta: { p: 'leccion', id, vuelta: Math.random() }, pila: [{ p: 'mapa' }] }), id);
  await pg.waitForFunction(() => window.__fase === 'presenta');
  for (let i = 0; i < 4 && (await pg.evaluate(() => window.__fase)) === 'presenta'; i++) { await pg.evaluate(() => document.querySelector('.lec-juego .b-verde')?.click()); await pg.waitForTimeout(120); }
  for (let i = 0; i < 14 && (await pg.evaluate(() => window.__fase)) === 'juego'; i++) await resolver(pg, i % 3 === 1);
  await pg.waitForSelector('[data-premio="listo"]', { timeout: 25000 });
  const s = await pg.evaluate(() => window.__qa.useEstado.getState().perfiles[0]);
  if (s.plata !== antes + 1 && s.plata !== antes + 4) throw new Error(`plata ${antes} → ${s.plata}`);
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
          await pg.waitForTimeout(k === 'arcade' ? 2600 : 1100);
          await pg.screenshot({ path: `${capturas}/${k}-${v}.png` });
        }
      }
      await pg.close();
    }));
  } else {
    const suyas = process.argv.includes('--misiones'); const EX = /^(mundo|num)\d$/;
    const ids = suyas ? (arg('misiones') && !arg('misiones').startsWith('--') ? arg('misiones').split(',') : ['contar5', 'contar10', 'mas', 'sigue', 'suma5', 'suma10', 'resta5', 'resta10', 'decena', 'dieces', 'cien', 'mezcla20', 'sumadieces', 'centenas', 'millares', 'granmago', ...[1, 2, 3, 4, 5, 6, 7, 8].map((n) => `mundo${n}`), ...[1, 2, 3, 4].map((n) => `num${n}`), ...[2, 3, 4, 5, 6, 7, 8].map((n) => `salto${n}`)]) : arg('lecciones')?.split(',') ?? await todas();
    const [parte, de] = (arg('parte') ?? '1/1').split('/').map(Number);
    const cola = ids.filter((_, i) => i % de === parte - 1);
    const dims = Object.values(VISTAS);
    const temas = ['carros', 'mecha', 'dinos', 'dragones', 'espacio', 'deportes', 'magia', 'princesas', 'pasteles', 'sirenas', 'unicornios'];
    let bien = 0;
    await Promise.all([0, 1, 2, 3, 4].map(async (w) => {
      const pg = await pagina(`niño ${w}`, dims[(w + parte) % 5], temas[(w * 4 + parte) % 11]);
      for (let id; (id = cola.shift()); ) {
        try {
          const ini = Date.now(); await (id.startsWith('salto') ? saltar(pg, Number(id.slice(5))) : suyas ? mision(pg, id, EX.test(id)) : jugar(pg, id)); bien++; console.log(`bien ${id} ${Math.round((Date.now() - ini) / 1000)} s`);
          const mudas = await pg.evaluate(() => { const x = window.__sinVoz ?? []; window.__sinVoz = []; return [...new Set(x)]; });
          if (mudas.length) fallas.push(`${id}: falta grabar ${mudas.join(' | ')}`);
        } catch (e) {
          console.log(`falla ${id}: ${e.message.split('\n')[0]}`);
          fallas.push(`${id} (${dims[(w + parte) % 5]}, paso ${await pg.evaluate(() => `${window.__paso} ${window.__reto?.modo}`)}): ${e.message.split('\n')[0]}`);
          await pg.screenshot({ path: `/tmp/falla-${id}.png` });
        }
      }
      await pg.close();
    }));
    console.log(`Completadas: ${bien}`);
  }
} finally {
  await b.close();
  if (srv) process.kill(-srv.pid);
}
if (fallas.length) { console.log([...new Set(fallas)].join('\n')); process.exit(1); }
console.log('Sin errores');
process.exit(0);
