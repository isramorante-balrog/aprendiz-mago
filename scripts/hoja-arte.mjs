// Genera hojas de contacto con todas las ilustraciones: node scripts/hoja-arte.mjs <carpeta>
import { createServer } from 'vite';
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
const { chromium } = createRequire('/')('playwright');
const out = process.argv[2] ?? 'capturas';
mkdirSync(out, { recursive: true });
const v = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
const { ARTE } = await v.ssrLoadModule('/src/art/indice.ts');
const ids = Object.keys(ARTE).sort((a, b) => a.localeCompare(b, 'es'));
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1500, height: 1130 } });
for (let i = 0; i * 70 < ids.length; i++) {
  await p.setContent(`<style>body{margin:0;background:#cfe6d8;display:grid;grid-template-columns:repeat(10,1fr);font:14px sans-serif;text-align:center}svg{width:125px;height:125px;overflow:visible;margin-top:8px}</style>` +
    ids.slice(i * 70, i * 70 + 70).map((k) => `<div><svg viewBox="0 0 100 100">${ARTE[k]}</svg><br>${k}</div>`).join(''));
  await p.screenshot({ path: `${out}/arte-${i}.png` });
}
await b.close();
await v.close();
console.log(ids.length, 'ilustraciones');
