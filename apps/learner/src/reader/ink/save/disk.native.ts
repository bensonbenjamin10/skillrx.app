import { Directory, File, Paths } from 'expo-file-system';
import type { InkDisk } from './diskPort';

/**
 * The phone and tablet: files in the app's documents folder, `skillrx-ink/<doctorId>/<name>` (review H1). The app's
 * sandbox keeps them (no keystore: ink is not a secret, and the keystore rewrites one file per write); iOS gives them its
 * default protection, readable after the first unlock, so a send that answers while the screen is locked can still be
 * written. A value is written to `<name>.tmp` and moved over the old one, so it is never half-written: if the app dies
 * between the two, `read` falls back to the temp file. The only file that imports `expo-file-system`.
 */
const root = () => new Directory(Paths.document, 'skillrx-ink');
const folder = (doctorId: string) => new Directory(root(), doctorId);

export const inkDisk: InkDisk = {
  doctors: async () => {
    const r = root();
    return r.exists ? r.list().flatMap((x) => (x instanceof Directory ? [x.name] : [])) : [];
  },
  names: async (doctorId) => {
    const d = folder(doctorId);
    return d.exists ? d.list().flatMap((x) => (x instanceof File ? [x.name] : [])) : [];
  },
  read: async (doctorId, name) => {
    const f = new File(folder(doctorId), name);
    if (f.exists) return f.text();
    const tmp = new File(folder(doctorId), `${name}.tmp`);
    return tmp.exists ? tmp.text() : null;
  },
  write: async (doctorId, name, raw) => {
    const d = folder(doctorId);
    d.create({ intermediates: true, idempotent: true });
    const tmp = new File(d, `${name}.tmp`);
    await tmp.write(raw);
    await tmp.move(new File(d, name), { overwrite: true });
  },
  remove: async (doctorId, name) => {
    const f = new File(folder(doctorId), name);
    if (f.exists) f.delete();
  },
  forget: async (doctorId) => {
    const d = folder(doctorId);
    if (d.exists) d.delete();
  },
};
