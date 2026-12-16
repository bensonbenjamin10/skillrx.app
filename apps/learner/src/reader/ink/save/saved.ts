/**
 * "Her ink on this note was saved" (R1-173, review M4): the ink saver says so after the server keeps a change, and
 * whatever shows a count of her ink (the Library's pen mark) listens and asks again. Pure, one set of listeners for
 * the app.
 */
const listeners = new Set<(topic: string) => void>();

export function inkSaved(topic: string): void {
  for (const l of listeners) l(topic);
}

export function onInkSaved(listener: (topic: string) => void): () => void {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}
