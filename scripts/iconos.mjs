// Genera los íconos de Android a partir de public/icono.svg.  Uso: node scripts/iconos.mjs
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
const { chromium } = createRequire('/')('playwright');
const res = 'android/app/src/main/res';
const svg = readFileSync('public/icono.svg', 'utf8');
const dentro = svg.replace(/^<svg[^>]*>/, '').replace('</svg>', '').replace(/<defs>.*?<\/defs>/, '').replace(/<rect width="108"[^>]*>/, '');
// Dentro de la zona segura de 66 dp del ícono adaptable
const frente = (extra = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 108 108"><g transform="translate(54 54) scale(.68) translate(-54 -52)" ${extra}>${dentro}</g></svg>`;
const b = await chromium.launch();
const pinta = async (s, px, ruta, fondo = 'transparent') => {
  const pg = await b.newPage({ viewport: { width: px, height: px } });
  await pg.setContent(`<style>*{margin:0}body{background:${fondo}}svg{display:block;width:${px}px;height:${px}px}</style>${s}`);
  await pg.screenshot({ path: ruta, omitBackground: true });
  await pg.close();
};
for (const [d, k] of [['mdpi', 1], ['hdpi', 1.5], ['xhdpi', 2], ['xxhdpi', 3], ['xxxhdpi', 4]]) {
  mkdirSync(`${res}/mipmap-${d}`, { recursive: true });
  await pinta(frente(), 108 * k, `${res}/mipmap-${d}/ic_launcher_foreground.png`);
}
mkdirSync('docs/imagenes', { recursive: true });
await pinta(svg, 512, 'docs/imagenes/icono.png');
writeFileSync(`${res}/drawable/ic_launcher_background.xml`, `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android" android:shape="rectangle">
    <gradient android:angle="270" android:startColor="#7B5BE0" android:endColor="#35246F" />
</shape>
`);
await b.close();
