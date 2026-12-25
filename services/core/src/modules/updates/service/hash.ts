import { createHash } from 'node:crypto';
import type { UpdateDocument } from '@skillrx/contracts';

/** Keys in one order at every depth, so a document read back from jsonb hashes as it was written. */
const ordered = (v: unknown): unknown =>
  Array.isArray(v) ? v.map(ordered) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).filter(([, x]) => x !== undefined).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)).map(([k, x]) => [k, ordered(x)])) : v;

/** What a doctor signs off: SHA-256 of the whole update, its claims included. */
export const hashUpdate = (d: UpdateDocument): string => createHash('sha256').update(JSON.stringify(ordered(d))).digest('hex');
