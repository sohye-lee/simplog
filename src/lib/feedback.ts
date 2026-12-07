// Small "it worked" moments: the header coin does a quick flip and, in the
// native app, the phone gives a light tap. Fire-and-forget; never throws.
import { Capacitor } from '@capacitor/core';
import { Haptics, ImpactStyle } from '@capacitor/haptics';

export const COIN_FLIP_EVENT = 'sl:coin-flip';

export function celebrateSave() {
  window.dispatchEvent(new Event(COIN_FLIP_EVENT));
  if (Capacitor.isNativePlatform()) {
    Haptics.impact({ style: ImpactStyle.Light }).catch(() => {});
  }
}
