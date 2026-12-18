import { ApiCallError } from '@skillrx/api-client';
import type { SavedItem, SavedLabel, SavedListResponse } from '@skillrx/contracts';

/**
 * Label writes still on their way. Library › Saved waits for them before it reads the list again, so coming back from
 * Your labels never shows a name, colour or label from before the last write (review M4).
 */
const pending = new Set<Promise<unknown>>();
export function track<T>(p: Promise<T>): Promise<T> {
  pending.add(p);
  const done = () => void pending.delete(p);
  p.then(done, done);
  return p;
}
export const labelWritesSettled = (): Promise<void> => Promise.allSettled([...pending]).then(() => undefined);

/** A label changed in its place; a new or restored one at the end (the server's order is oldest first). */
export const replaceLabel = (list: SavedListResponse, label: SavedLabel): SavedListResponse =>
  list.labels.some((l) => l.id === label.id) ? { ...list, labels: list.labels.map((l) => (l.id === label.id ? label : l)) } : { ...list, labels: [...list.labels, label] };

/** An item put back where it was: newest first by when it was first saved (rule 3 of the Saved states). */
export const withRestored = (list: SavedListResponse, item: SavedItem): SavedListResponse => {
  const rest = list.items.filter((i) => i.id !== item.id);
  const at = rest.findIndex((i) => i.savedAt < item.savedAt);
  return { ...list, items: at < 0 ? [...rest, item] : [...rest.slice(0, at), item, ...rest.slice(at)] };
};

export const codeOf = (e: unknown): string => (e instanceof ApiCallError ? e.code : 'NETWORK');

/** What a label write that failed says, by its typed code. */
export function labelFault(code: string, max: number): string {
  if (code === 'LABEL_LIMIT') return `You have ${max} labels already. Delete one to make another.`;
  if (code === 'NOT_FOUND') return 'That label was deleted, here or on another device.';
  if (code === 'VALIDATION_FAILED') return 'A label name is one line of plain text, up to 24 characters.';
  if (code === 'RATE_LIMITED') return 'That was a lot of changes at once. Wait a moment, then try again.';
  return 'Couldn’t save that. Check the connection and try again.';
}
