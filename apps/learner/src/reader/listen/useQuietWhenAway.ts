import { useEffect } from 'react';
import { AppState, Platform } from 'react-native';
import type { ListenEngine } from './engine';
import type { Sayer } from './sayer';

/**
 * On a phone or tablet, Listen pauses when the screen is locked or the app is left, and waits for play when the doctor
 * is back (R1-325). Android would play on with nothing on the lock screen to stop it, and with the meter's beats asleep.
 * Only `background` counts: on iPhone `inactive` is also a glance at the notifications. The web plays on in another tab,
 * where the browser shows the sound. Goes when Listen gets the background audio mode and lock screen controls.
 */
export function useQuietWhenAway(engine: ListenEngine, sayer: Sayer) {
  useEffect(() => {
    if (Platform.OS === 'web') return;
    const sub = AppState.addEventListener('change', (to) => {
      const away = to === 'background';
      // The voice first: a clip cut short lets its caller go on, and the voice must already refuse to.
      engine.setAway(away);
      sayer.setAway(away);
    });
    return () => sub.remove();
  }, [engine, sayer]);
}
