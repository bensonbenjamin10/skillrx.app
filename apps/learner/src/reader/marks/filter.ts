import type { MarkRow } from './markRows';

/**
 * My marks' filter (board PenAcrossApp, "My marks: every stroke, findable"; R1-173): All, Ink, Highlights, Notes, one
 * at a time. Ink is her handwriting's rows (and, with the margin item, her margin notes'); Notes her typed notes;
 * Highlights every other mark (her highlighter's and what she kept from Rx). Pure.
 */
export type MarkFilter = 'all' | 'ink' | 'highlights' | 'notes';

export const MARK_FILTERS: readonly { id: MarkFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'ink', label: 'Ink' },
  { id: 'highlights', label: 'Highlights' },
  { id: 'notes', label: 'Notes' },
];

const kindOf = (r: MarkRow): Exclude<MarkFilter, 'all'> => (r.body.kind === 'ink' ? 'ink' : r.body.kind === 'note' ? 'notes' : 'highlights');

export const filterRows = (rows: readonly MarkRow[], f: MarkFilter): readonly MarkRow[] => (f === 'all' ? rows : rows.filter((r) => kindOf(r) === f));

/** What the list says when a filter leaves nothing (the note has marks, none of this kind). */
export const emptyLine = (f: Exclude<MarkFilter, 'all'>): string => (f === 'ink' ? 'No ink in this note yet.' : f === 'notes' ? 'No typed notes in this note yet.' : 'No highlights in this note yet.');
