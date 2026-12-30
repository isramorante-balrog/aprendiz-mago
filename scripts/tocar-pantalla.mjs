// Espera un botón de la app en el emulador (puerto 9222) y escribe dónde está, en pixeles de la pantalla.
//   node scripts/tocar-pantalla.mjs 'Jugar'
const nombre = process.argv[2];
const limite = Date.now() + 90_000;
const [pagina] = await (await fetch('http://127.0.0.1:9222/json')).json();
const ws = new WebSocket(pagina.webSocketDebuggerUrl);
await new Promise((listo, error) => { ws.onopen = listo; ws.onerror = () => error(new Error('No se pudo conectar con la app')); });
const expression = `(() => { const b = document.querySelector('button[aria-label=${JSON.stringify(nombre)}]'); if (!b) return ''; const r = b.getBoundingClientRect(); return Math.round((r.x + r.width / 2) * devicePixelRatio) + ' ' + Math.round((r.y + r.height / 2) * devicePixelRatio); })()`;
let n = 0;
while (Date.now() < limite) {
  const respuesta = new Promise((listo) => { ws.onmessage = (m) => listo(JSON.parse(m.data)); });
  ws.send(JSON.stringify({ id: ++n, method: 'Runtime.evaluate', params: { expression } }));
  const punto = (await respuesta).result.result.value;
  if (punto) { console.log(punto); process.exit(0); }
  await new Promise((r) => setTimeout(r, 1500));
}
console.error(`::error::No apareció el botón «${nombre}»`);
process.exit(1);
