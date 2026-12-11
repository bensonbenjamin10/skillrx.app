import type { RecallRating } from '@skillrx/contracts';

/** The keys on the web (board "Recall, web"): Space shows the answer; 1 Forgot, 2 Hard, 3 Got it. */
export const RECALL_KEYS: Readonly<Record<string, RecallRating>> = { '1': 'forgot', '2': 'hard', '3': 'gotIt' };

/** What a key press does, or null: typing in a field, or with a modifier, is never taken. */
export function keyAction(key: string, revealed: boolean, plainKey: boolean): { kind: 'reveal' } | { kind: 'rate'; rating: RecallRating } | null {
  if (!plainKey) return null;
  if (!revealed) return key === ' ' || key === 'Enter' ? { kind: 'reveal' } : null;
  const rating = Object.hasOwn(RECALL_KEYS, key) ? RECALL_KEYS[key] : undefined;
  return rating ? { kind: 'rate', rating } : null;
}
