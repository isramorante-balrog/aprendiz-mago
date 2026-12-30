import { createRoot } from 'react-dom/client';
import './estilos.css';
import { App } from './App';
import { prepararVoz } from './audio/voz';
import { useEstado } from './core/estado';

void prepararVoz();
void Promise.all([useEstado.getState().cargar(), document.fonts.load('700 20px Andika'), document.fonts.load('600 20px Fredoka')])
  .catch((e) => console.warn(e))
  .finally(() => createRoot(document.getElementById('root')!).render(<App />));

if (import.meta.env.DEV) {
  // Acceso para `scripts/qa.mjs`; no existe en la versión publicada
  void import('./ui/nav').then(({ useNav }) => Object.assign(window, { __qa: { useEstado, useNav } }));
}
