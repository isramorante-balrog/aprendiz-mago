import { Capacitor } from '@capacitor/core';
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';
import { callado } from '../audio/motor';
import { useEstado } from './estado';

const nativo = Capacitor.isNativePlatform();
const vibra = (f: () => Promise<void>, ms: number | number[]) => {
  if (callado() || !useEstado.getState().ajustes.vibrar) return;
  if (nativo) void f().catch(() => undefined);
  else if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(ms);
};
export const tacto = {
  leve: () => vibra(() => Haptics.impact({ style: ImpactStyle.Light }), 12),
  medio: () => vibra(() => Haptics.impact({ style: ImpactStyle.Medium }), 24),
  fuerte: () => vibra(() => Haptics.impact({ style: ImpactStyle.Heavy }), 45),
  exito: () => vibra(() => Haptics.notification({ type: NotificationType.Success }), [20, 50, 30]),
};
