import { Capacitor } from '@capacitor/core';
import { Preferences } from '@capacitor/preferences';

/** Guardado local: Preferences en Android, localStorage en el navegador. */
const nativo = Capacitor.isNativePlatform();
const PREFIJO = 'aprendiz-mago/';

export const almacen = {
  async leer(clave: string): Promise<string | null> {
    if (nativo) return (await Preferences.get({ key: PREFIJO + clave })).value;
    return localStorage.getItem(PREFIJO + clave);
  },
  async escribir(clave: string, valor: string): Promise<void> {
    if (nativo) await Preferences.set({ key: PREFIJO + clave, value: valor });
    else localStorage.setItem(PREFIJO + clave, valor);
  },
  async borrar(clave: string): Promise<void> {
    if (nativo) await Preferences.remove({ key: PREFIJO + clave });
    else localStorage.removeItem(PREFIJO + clave);
  },
};
