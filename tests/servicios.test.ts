import { datosTecnicos, enlaceGitHub, redacta } from '../src/core/reporte';
import { readdirSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { toca } from '../src/ui/novedad';
import { buscarActualizacion, esMasNueva, interpretar } from '../src/core/actualizacion';
import { clave, elegirIdioma, tieneVoz } from '../src/audio/voz';
import VOCES from '../src/data/voces.json';
import { elegidas, LISTAS, MELODIAS, siguiente, type Ambiente } from '../src/data/musica';
import { crearRetos } from '../src/core/retos';
import { LECCIONES } from '../src/data/curriculo';

describe('actualizaciones', () => {
  afterEach(() => vi.unstubAllGlobals());
  it.each([['v1.2.0', '1.1.9', true], ['1.10.0', '1.9.9', true], ['v1.0.0', '1.0.0', false], ['1.0', '1.0.0', false], ['v0.9', '1.0.0', false], ['basura', '1.0.0', false]])('%s vs %s', (a, b, r) => expect(esMasNueva(a, b)).toBe(r));
  it('vuelve a preguntar a las seis horas, o a los quince minutos si no hubo internet', () => {
    const h = 3600e3;
    expect(toca(5 * h, 0, { estado: 'al-dia' })).toBe(false);
    expect(toca(6 * h, 0, { estado: 'al-dia' })).toBe(true);
    expect(toca(h / 5, 0, { estado: 'sin-conexion' })).toBe(false);
    expect(toca(h / 4, 0, { estado: 'sin-conexion' })).toBe(true);
    expect(toca(0, -Infinity, null)).toBe(true);
  });
  it('elige el APK del release y rechaza enlaces ajenos', () => {
    const url = 'https://github.com/isramorante-balrog/aprendiz-mago/releases/download/v2.0.0/a.apk';
    expect(interpretar({ tag_name: 'v2.0.0', body: 'Hola', assets: [{ name: 'suma.txt', browser_download_url: 'x' }, { name: 'a.apk', browser_download_url: url }] }, '1.0.0')).toMatchObject({ estado: 'nueva', novedad: { version: '2.0.0', apk: url } });
    expect(interpretar({ tag_name: 'v2.0.0', assets: [{ name: 'a.apk', browser_download_url: 'https://malo.example/a.apk' }] }, '1.0.0')).toMatchObject({ novedad: { apk: null } });
    expect(interpretar({ tag_name: 'v2.0.0', prerelease: true }, '1.0.0').estado).toBe('al-dia');
  });
  it('falla en silencio sin conexión', async () => {
    vi.stubGlobal('navigator', { onLine: true });
    vi.stubGlobal('fetch', () => Promise.reject(new Error('sin red')));
    expect(await buscarActualizacion()).toEqual({ estado: 'sin-conexion' });
    vi.stubGlobal('fetch', () => Promise.resolve(new Response('{}', { status: 404 })));
    expect(await buscarActualizacion()).toEqual({ estado: 'al-dia' });
  });
});

describe('voz', () => {
  it('prefiere español de México y tiene respaldo', () => {
    expect(elegirIdioma(['en-US', 'es-ES', 'es-MX'])).toBe('es-MX');
    expect(elegirIdioma(['es-ES', 'es-US'])).toBe('es-US');
    expect(elegirIdioma(['es_ES'])).toBe('es_ES');
    expect(elegirIdioma(['es-AR', 'en'])).toBe('es-AR');
    expect(elegirIdioma(['en-US'])).toBeNull();
  });
  it('trae grabado el sonido de cada letra del currículo', () => {
    const claves = new Set(LECCIONES.flatMap((l) => l.foco.map((f) => f.fonema)).filter(Boolean));
    claves.forEach((k) => expect(Object.keys(VOCES.sonidos), k).toContain(k));
  });
  it('trae grabado todo lo que se dice en las lecciones', () => {
    const faltan = new Set<string>();
    for (const l of LECCIONES) for (let k = 0; k < 6; k++) for (const r of crearRetos(l, {}, 900 + k, Math.random, { veces: k })) {
      if (r.modo === 'arcade') for (const x of r.palabras ?? []) if (!tieneVoz(x.texto)) faltan.add(x.texto);
      if (r.modo === 'fusion') for (const x of r.rondas) if (!tieneVoz(x.silaba)) faltan.add(x.silaba);
      if (r.modo === 'teatro') for (const x of [r.oracion.texto, ...r.oracion.texto.split(' ')]) if (!tieneVoz(x)) faltan.add(x);
      for (const d of [...r.consigna, ...r.repite]) if ('voz' in d && !tieneVoz(d.voz)) faltan.add(d.voz);
    }
    expect([...faltan]).toEqual([]);
  });
  it('cada clip existe y ninguno sobra', () => {
    const usados = new Set([...Object.values(VOCES.frases), ...Object.values(VOCES.sonidos)].map((x) => `${x}.ogg`));
    const hay = new Set(readdirSync('public/voz').filter((x) => x.endsWith('.ogg')));
    expect([...usados].filter((x) => !hay.has(x))).toEqual([]);
    expect([...hay].filter((x) => !usados.has(x))).toEqual([]);
  });
  it('reconoce la misma frase con otra puntuación', () => expect(clave(' Ahora  busca: ')).toBe(clave('ahora busca')));
});

describe('música', () => {
  it('cada melodía tiene su archivo y suena en algún lado', () => {
    const ids = MELODIAS.map((m) => m.id).sort();
    expect(readdirSync('public/musica').map((x) => x.replace('.ogg', '')).sort()).toEqual(ids);
    expect([...new Set(Object.values(LISTAS).flat())].sort()).toEqual(ids);
  });
  it('rota sin repetir la misma dos veces seguidas y las toca todas', () => {
    for (const lista of Object.values(LISTAS)) {
      let r: string[] = [];
      const oidas = new Set<string>();
      for (let i = 0; i < 60; i++) {
        const x = siguiente(lista, r);
        expect(x).not.toBe(r[r.length - 1]);
        oidas.add(x);
        r = [...r.filter((y) => y !== x), x].slice(-8);
      }
      expect(oidas.size).toBe(lista.length);
    }
  });
  it('respeta las apagadas y nunca se queda sin melodía', () => {
    expect(elegidas('cuento', ['rema'])).toEqual(['primavera', 'serenata']);
    for (const a of Object.keys(LISTAS) as Ambiente[]) expect(elegidas(a, MELODIAS.slice(1).map((m) => m.id))).toEqual([MELODIAS[0].id]);
    expect(siguiente(['rema'], ['rema'])).toBe('rema');
  });
});

describe('reportes', () => {
  const datos = datosTecnicos('1.5.0', 'Mozilla/5.0 (Linux; Android 14; X) Chrome/131.0.0.0 Mobile', 411.4, 890);
  it('incluye solo datos del aparato', () => expect(datos).toBe('Versión: 1.5.0\nAndroid: 14\nWebView: 131\nPantalla: 411 × 890'));
  it('arma un título corto y un enlace que GitHub acepta', () => {
    const r = redacta('falla', `${'ñ'.repeat(2000)}\nmás`, datos); expect(r.titulo.length).toBeLessThan(80);
    const u = enlaceGitHub(r); expect(new URL(u).pathname).toBe('/isramorante-balrog/aprendiz-mago/issues/new');
    expect(new URL(u).searchParams.get('body')).toContain('Datos técnicos\nVersión: 1.5.0'); expect(redacta('idea', 'Más dinosaurios', null).cuerpo).toBe('Más dinosaurios');
  });
});
