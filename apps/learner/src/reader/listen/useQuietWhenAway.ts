import { useEffect } from 'react';
import { AppState, Platform } from 'react-native';
import { quietWhenAway } from './away';
import type { ListenEngine } from './engine';
import type { Sayer } from './sayer';

/**
 * On a phone or tablet, Listen pauses when the screen is locked or the app is left, and waits for play when the doctor
 * is back (R1-325). Android would play on with nothing on the lock screen to stop it. The web plays on in another tab,
 * where the browser shows the sound. Goes when Listen gets the background audio mode and lock screen controls.
 */
export function useQuietWhenAway(engine: ListenEngine, sayer: Sayer) {
  useEffect(() => (Platform.OS === 'web' ? undefined : quietWhenAway(AppState, engine, sayer)), [engine, sayer]);
}
