import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.isramorante.aprendizmago',
  appName: 'Aprendiz de Mago',
  webDir: 'dist',
  backgroundColor: '#16204a',
  android: {
    // Tailwind 4 necesita Chrome 111 o superior en el WebView del sistema.
    minWebViewVersion: 111,
  },
  server: { errorPath: 'webview-antiguo.html' },
  plugins: { SystemBars: { hidden: true, initialViewportFitValueHint: 'cover' } },
};

export default config;
