// Lee la pantalla de la app en el emulador (puerto 9222) y falla si no contiene el texto esperado.
//   node scripts/leer-pantalla.mjs 'texto esperado'
const esperado = process.argv[2] ?? '';
const [pagina] = await (await fetch('http://127.0.0.1:9222/json')).json();
const { Browser: motor } = await (await fetch('http://127.0.0.1:9222/json/version')).json();
const ws = new WebSocket(pagina.webSocketDebuggerUrl);
await new Promise((listo, error) => { ws.onopen = listo; ws.onerror = () => error(new Error('No se pudo conectar con la app')); });
const expression = `JSON.stringify({
  texto: document.body.innerText.replace(/\\s+/g, ' ').trim(),
  pantalla: innerWidth + 'x' + innerHeight,
  fuentes: [...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family).join(', '),
})`;
const respuesta = new Promise((listo) => { ws.onmessage = (m) => listo(JSON.parse(m.data)); });
ws.send(JSON.stringify({ id: 1, method: 'Runtime.evaluate', params: { expression } }));
const visto = JSON.parse((await respuesta).result.result.value);
ws.close();
console.log(`::notice title=Pantalla en Android::${motor} · ${visto.pantalla} · fuentes: ${visto.fuentes} · texto: ${visto.texto}`);
if (!visto.texto.toLowerCase().includes(esperado.toLowerCase())) {
  console.log(`::error::La pantalla no muestra «${esperado}»`);
  process.exit(1);
}
