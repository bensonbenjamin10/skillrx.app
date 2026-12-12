import type { RecallRating } from '@skillrx/contracts';

/** The keys on the web (board "Recall, web"): Space shows the answer; 1 Forgot, 2 Hard, 3 Got it. */
export const RECALL_KEYS: Readonly<Record<string, RecallRating>> = { '1': 'forgot', '2': 'hard', '3': 'gotIt' };

/** What a key press does, or null: typing in a field, or with a modifier, is never taken. */
export function keyAction(key: string, revealed: boolean, plainKey: boolean): { kind: 'reveal' } | { kind: 'rate'; rating: RecallRating } | null {
  if (!plainKey) return null;
  if (!revealed) return key === ' ' || key === 'Enter' ? { kind: 'reveal' } : null;
  // Once the answer is open, Space and Enter rate nothing: there is no default rating to take, and when Rx could not
  // check no button is filled (A3-06), so only a rating's own key (or a press on its button) rates.
  const rating = Object.hasOwn(RECALL_KEYS, key) ? RECALL_KEYS[key] : undefined;
  return rating ? { kind: 'rate', rating } : null;
}

/** Elements that answer Space and Enter themselves: a key press on one (or inside one) is left to it. */
const CONTROL_TAGS = new Set(['A', 'BUTTON', 'INPUT', 'SELECT', 'TEXTAREA', 'SUMMARY']);
const CONTROL_ROLES = new Set(['button', 'link', 'checkbox', 'radio', 'switch', 'tab', 'menuitem', 'option', 'combobox', 'textbox', 'slider']);

/** Whether an element with this tag and role is a control (a link, a button, a field, or anything with such a role). */
export const isControl = (tag: string, role: string | null): boolean => CONTROL_TAGS.has(tag.toUpperCase()) || (!!role && CONTROL_ROLES.has(role));
