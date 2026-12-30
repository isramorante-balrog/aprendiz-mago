import { afterEach, describe, expect, it, vi } from 'vitest';
import { buscarActualizacion, esMasNueva, interpretar } from '../src/core/actualizacion';
import { elegirIdioma } from '../src/audio/voz';
import { FS, generarFonema } from '../src/audio/fonemas';
import { LECCIONES } from '../src/data/curriculo';

describe('actualizaciones', () => {
  afterEach(() => vi.unstubAllGlobals());
  it.each([['v1.2.0', '1.1.9', true], ['1.10.0', '1.9.9', true], ['v1.0.0', '1.0.0', false], ['1.0', '1.0.0', false], ['v0.9', '1.0.0', false], ['basura', '1.0.0', false]])('%s vs %s', (a, b, r) => expect(esMasNueva(a, b)).toBe(r));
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
  it('sintetiza cada fonema del currículo sin silencios ni saturación', () => {
    const claves = new Set(LECCIONES.flatMap((l) => l.foco.map((f) => f.fonema)).filter(Boolean));
    claves.forEach((k) => {
      const b = generarFonema(k);
      const pico = b.reduce((a, x) => Math.max(a, Math.abs(x)), 0);
      const rms = Math.sqrt(b.reduce((a, x) => a + x * x, 0) / b.length);
      expect(b.length / FS, k).toBeGreaterThan(0.15);
      expect(pico, k).toBeGreaterThan(0.5);
      expect(pico, k).toBeLessThanOrEqual(1);
      expect(rms, k).toBeGreaterThan(0.03);
      expect(b.every(Number.isFinite), k).toBe(true);
    });
  });
});
