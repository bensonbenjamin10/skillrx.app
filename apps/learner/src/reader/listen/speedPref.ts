import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import { SPEEDS } from './plan';

const KEY = 'skillrx.listen.speed.v1';
let held: number | null = null;

const valid = (raw: string | null): number => {
  const n = Number(raw);
  return (SPEEDS as readonly number[]).includes(n) ? n : 1;
};

/** Listen's speed is a device preference, like the reading theme (server plan §6): kept on the device only. */
export async function loadSpeed(): Promise<number> {
  if (held !== null) return held;
  try {
    held = valid(Platform.OS === 'web' ? (globalThis.localStorage?.getItem(KEY) ?? null) : await SecureStore.getItemAsync(KEY));
  } catch {
    held = 1;
  }
  return held;
}

export async function saveSpeed(rate: number): Promise<void> {
  held = rate;
  try {
    if (Platform.OS === 'web') globalThis.localStorage?.setItem(KEY, String(rate));
    else await SecureStore.setItemAsync(KEY, String(rate));
  } catch {
    // A speed that cannot be kept still applies for this visit.
  }
}
