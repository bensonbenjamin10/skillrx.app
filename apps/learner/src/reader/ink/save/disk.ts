import type { InkDisk } from './diskPort';

const PREFIX = 'skillrx.ink.';
const keyOf = (doctorId: string, name: string) => `${PREFIX}${doctorId}/${name}`;
const store = (): Storage | undefined => globalThis.localStorage;
const keys = (): string[] => {
  const s = store();
  if (!s) return [];
  return Array.from({ length: s.length }, (_, i) => s.key(i)).filter((k): k is string => !!k && k.startsWith(PREFIX));
};

/** The web: localStorage, one key per name (a `setItem` is whole or nothing). */
export const inkDisk: InkDisk = {
  doctors: async () => [...new Set(keys().map((k) => k.slice(PREFIX.length).split('/')[0]!))],
  names: async (doctorId) => keys().flatMap((k) => (k.startsWith(`${PREFIX}${doctorId}/`) ? [k.slice(`${PREFIX}${doctorId}/`.length)] : [])),
  read: async (doctorId, name) => store()?.getItem(keyOf(doctorId, name)) ?? null,
  write: async (doctorId, name, raw) => store()?.setItem(keyOf(doctorId, name), raw),
  remove: async (doctorId, name) => store()?.removeItem(keyOf(doctorId, name)),
  forget: async (doctorId) => {
    for (const k of keys()) if (k.startsWith(`${PREFIX}${doctorId}/`)) store()?.removeItem(k);
  },
};
