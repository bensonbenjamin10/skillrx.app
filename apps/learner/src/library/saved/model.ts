import type { SavedItem, SavedLabel, SavedListResponse } from '@skillrx/contracts';

/**
 * Library › Saved as the screen lists it (boards SavedLibrary*, SavedStates, SavedMoreStatesList, LibSavedPhone,
 * LibSavedTablet; rules 4 to 9 of the Saved states' spec). Pure: which rows a label, a Show chip and the words typed
 * leave, how each chip counts, the row's kicker, and what an empty list says. The server's list is the truth; the app
 * only filters and counts it.
 */

/** One Show chip at a time; tapped again it lets go. */
export type SavedKindPick = 'sections' | 'questions' | 'wrong' | 'notTried';
export const KIND_PICKS: readonly { pick: SavedKindPick; label: string }[] = [
  { pick: 'sections', label: 'Sections' },
  { pick: 'questions', label: 'Questions' },
  { pick: 'wrong', label: 'Got it wrong' },
  { pick: 'notTried', label: 'Not tried' },
];

/** What the doctor chose: a label's id (null: All), a Show chip, the words in "Find in Saved". */
export interface SavedFilter {
  label: string | null;
  kind: SavedKindPick | null;
  query: string;
}

const kindOf = (i: SavedItem, k: SavedKindPick): boolean =>
  k === 'sections' ? i.kind === 'section' : k === 'questions' ? i.kind === 'question' : k === 'wrong' ? i.standing === 'wrong' : i.standing === 'notTried';

const fold = (s: string) => s.toLocaleLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '');

/** Words typed in "Find in Saved": every word in the title, the doctor's line, or the note's title. */
export function matches(i: SavedItem, query: string): boolean {
  const words = fold(query).split(/\s+/).filter(Boolean);
  if (!words.length) return true;
  const hay = fold([i.title, i.line ?? '', i.topic.title].join(' '));
  return words.every((w) => hay.includes(w));
}

export const inLabel = (i: SavedItem, label: string | null): boolean => label === null || i.labelId === label;

/** The rows the filter leaves, in the server's order (newest first save). */
export const shownItems = (items: readonly SavedItem[], f: SavedFilter): SavedItem[] => items.filter((i) => inLabel(i, f.label) && (f.kind === null || kindOf(i, f.kind)) && matches(i, f.query));

/** Label chips count everything under them; Show chips count what the label leaves (boards SavedLibrary*, SavedMoreStatesList). */
export const labelCount = (items: readonly SavedItem[], label: string | null): number => items.filter((i) => inLabel(i, label)).length;
export const kindCount = (items: readonly SavedItem[], label: string | null, k: SavedKindPick): number => items.filter((i) => inLabel(i, label) && kindOf(i, k)).length;

const STANDING = { wrong: 'got it wrong', right: 'right', notTried: 'not tried' } as const;
/** "Section · Fever of unknown origin", "Question · Acute kidney injury · not tried". */
export const kicker = (i: SavedItem): string => [i.kind === 'section' ? 'Section' : 'Question', i.topic.title, i.kind === 'question' && i.standing ? STANDING[i.standing] : null].filter(Boolean).join(' · ');
/** Amber only for "got it wrong" (approved row). */
export const wrong = (i: SavedItem): boolean => i.kind === 'question' && i.standing === 'wrong';

export const labelOf = (labels: readonly SavedLabel[], id: string | null): SavedLabel | null => (id ? (labels.find((l) => l.id === id) ?? null) : null);

/** The quiet line that ends the list while some items are hidden (rule 9). */
export const hiddenLine = (n: number): string | null =>
  n <= 0 ? null : n === 1 ? '1 of your saved items is hidden for now. It comes back once its note is corrected.' : `${n} of your saved items are hidden for now. They come back once their notes are corrected.`;

/** What an empty list says (board SavedStates; rule 9). */
export type SavedEmpty =
  | { kind: 'none' }
  | { kind: 'allHidden' }
  | { kind: 'label'; title: string; body: string }
  | { kind: 'filters'; title: string; body: string }
  | { kind: 'words'; title: string };

const WHAT: Record<SavedKindPick, string> = { sections: 'No section', questions: 'No question', wrong: 'No question you got wrong', notTried: 'No question you haven’t tried' };

export function emptyOf(list: Pick<SavedListResponse, 'items' | 'labels' | 'hidden'>, f: SavedFilter): SavedEmpty | null {
  if (list.items.length === 0) return list.hidden > 0 ? { kind: 'allHidden' } : { kind: 'none' };
  if (shownItems(list.items, f).length > 0) return null;
  const label = labelOf(list.labels, f.label);
  if (f.query.trim() && shownItems(list.items, { ...f, query: '' }).length > 0) return { kind: 'words', title: `Nothing saved matches “${f.query.trim()}”` };
  if (label && labelCount(list.items, label.id) === 0) return { kind: 'label', title: `Nothing in ${label.name} yet`, body: `When you save a section, pick ${label.name} to put it here.` };
  const where = label ? ` is in ${label.name}` : ' is saved';
  return { kind: 'filters', title: 'Nothing matches these filters', body: f.kind ? `${WHAT[f.kind]}${where}.` : 'Clear the filters to see everything you saved.' };
}

/** The URL's words for the filter (rule 8 of the Library: Back and a reload keep it). */
export function filterFrom(p: { label?: string | string[]; kind?: string | string[]; q?: string | string[] }): SavedFilter {
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
  const kind = one(p.kind);
  return { label: one(p.label) ?? null, kind: KIND_PICKS.some((k) => k.pick === kind) ? (kind as SavedKindPick) : null, query: one(p.q) ?? '' };
}
