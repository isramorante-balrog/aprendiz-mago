#!/usr/bin/env node
/**
 * Pasa los clips grabados a la app y crea su índice.
 *
 * Uso: node scripts/voces/empacar.mjs --frases frases.json --clips clips --letras letras
 */
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const arg = (n) => process.argv[process.argv.indexOf(`--${n}`) + 1];
const clave = (t) => t.trim().toLowerCase().replace(/\s+/g, ' ').replace(/[.:,;]+$/, '');
const { voz, fon } = JSON.parse(readFileSync(arg('frases'), 'utf8'));
rmSync('public/voz', { recursive: true, force: true });
mkdirSync('public/voz', { recursive: true });
const frases = {}; const sonidos = {}; const faltan = [];
for (const t of Object.keys(voz)) {
  const k = clave(t); const id = createHash('sha1').update(k).digest('hex').slice(0, 12); const f = `${arg('clips')}/${id}.ogg`;
  // Las vocales sueltas usan su sonido largo
  if (k.length === 1) continue;
  if (!existsSync(f)) { faltan.push(t); continue; }
  frases[k] = id; copyFileSync(f, `public/voz/${id}.ogg`);
}
for (const q of fon) { const id = `f-${q === 'ñ' ? 'nn' : q}`; const f = `${arg('letras')}/${id}.ogg`; if (existsSync(f)) { sonidos[q] = id; copyFileSync(f, `public/voz/${id}.ogg`); } else faltan.push(q); }
writeFileSync('src/data/voces.json', JSON.stringify({ frases: Object.fromEntries(Object.entries(frases).sort(([a], [b]) => a.localeCompare(b))), sonidos }, null, 0).replace(/","/g, '",\n"') + '\n');
console.log(readdirSync('public/voz').length, 'clips en public/voz.', faltan.length ? `Faltan ${faltan.length}: ${faltan.slice(0, 20).join(' | ')}` : 'No falta ninguno.');
