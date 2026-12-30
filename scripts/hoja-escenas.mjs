// Hojas de contacto de las escenas temáticas: node scripts/hoja-escenas.mjs <carpeta> [ancho] [alto]
import { createServer } from 'vite';
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
const { chromium } = createRequire('/')('playwright');
const [out = 'capturas', W = '420', H = '270'] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const v = await createServer({ server: { port: 5199 }, logLevel: 'error' });
await v.listen();
const b = await chromium.launch();
const p = await b.newPage();
p.on('pageerror', (e) => console.log('ERROR', e.message));
await p.goto('http://localhost:5199/webview-antiguo.html');
for (const [tema, vueltas] of [['carros', [0, 1, 2, 4, 6]], ['mecha', [0]], ['dinos', [0, 1, 3]], ['dragones', [0, 1]], ['espacio', [0]]]) {
  const url = await p.evaluate(async ({ tema, vueltas, W, H }) => {
    const { crearEscena } = await import('/src/scenes/temas.ts');
    const hoja = document.createElement('canvas');
    const cols = 6;
    hoja.width = W * cols; hoja.height = H * vueltas.length;
    const g = hoja.getContext('2d');
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const c = cv.getContext('2d');
    for (const [fila, vuelta] of vueltas.entries()) {
      const s = crearEscena(tema, 6, vuelta);
      const correr = (seg) => { for (let i = 0; i < seg * 60; i++) { c.setTransform(1, 0, 0, 1, 0, 0); s.cuadro(c, W, H, 1 / 60); } };
      const foto = (n) => g.drawImage(cv, n * W, fila * H);
      correr(0.1); await new Promise((r) => setTimeout(r, 900)); correr(0.2);
      s.acierto(); correr(0.35); foto(0); correr(1.6);
      for (let i = 0; i < 3; i++) { s.acierto(); correr(1.8); } foto(1);
      s.acierto(); correr(0.5); foto(2); correr(1); s.acierto(); correr(1.5);
      s.terminar(); correr(1.25); foto(3); correr(1.1); await new Promise((r) => setTimeout(r, 200)); correr(0.1); foto(4); correr(1.6); foto(5);
    }
    return hoja.toDataURL('image/png');
  }, { tema, vueltas, W: +W, H: +H });
  writeFileSync(`${out}/escena-${tema}.png`, Buffer.from(url.split(',')[1], 'base64'));
}
await b.close();
await v.close();
