import { SAVED_LINE_MAX, sectionAt, type ErrorCode, type SavedItem, type SavedLabel, type SavedLabelColour, type SavedListResponse, type SaveItemBody } from '@skillrx/contracts';

/**
 * Saving a section of a note (boards SavedSavePhone, SavedStates; rules 2, 3, 10 and 11 of the Saved states' spec).
 * Pure: what the sheet shows before Save, what Save sends, and what an answer or a failure means. `useSaveSheet`
 * holds the calls; `SaveSheet` draws it. Shared by the reader's pill and Library › Saved.
 */

/** The section the doctor is saving: the note, the block they selected in, and the section the server will find for it. */
export interface SaveTarget {
  topic: { slug: string; title: string };
  block: string;
  section: { id: string; title: string };
}

/** The section that holds `blockId` in the note as this doctor is shown it. Null: the block is not in it. */
export function targetOf(topic: { slug: string; title: string }, blocks: Parameters<typeof sectionAt>[0], blockId: string): SaveTarget | null {
  const section = sectionAt(blocks, blockId, topic.title);
  return section ? { topic, block: blockId, section } : null;
}

/** A label the sheet offers: one of the doctor's own, or a suggested one that becomes real when the save is made (`id` null). */
export interface LabelChoice {
  id: string | null;
  name: string;
  colour: SavedLabelColour;
}

/** A doctor with no label yet is offered these three (board SavedSavePhone); each is made only when something is saved under it. */
export const SUGGESTED_LABELS: readonly LabelChoice[] = [
  { id: null, name: 'Night before', colour: 'purple' },
  { id: null, name: 'Ward round', colour: 'amber' },
  { id: null, name: 'Confusing', colour: 'blue' },
];

export const choicesOf = (labels: readonly SavedLabel[]): readonly LabelChoice[] => (labels.length > 0 ? labels : SUGGESTED_LABELS);

/** A choice's name in the sheet's state: its id, or `new:` and its name while it is only suggested. */
export const choiceKey = (c: LabelChoice): string => c.id ?? `new:${c.name}`;

/**
 * The chosen label once the labels were read again: a label that is gone is let go of; a suggested name the doctor
 * turns out to have is that label; a suggestion stays chosen only while suggestions are what is offered.
 */
export function keptChoice(key: string | null, labels: readonly SavedLabel[]): string | null {
  if (key === null) return null;
  if (!key.startsWith('new:')) return labels.some((l) => l.id === key) ? key : null;
  const same = labels.find((l) => l.name === key.slice(4));
  return same ? same.id : labels.length === 0 ? key : null;
}

/** This section as it is saved already, if it is. */
export const savedSection = (list: Pick<SavedListResponse, 'items'>, t: SaveTarget): SavedItem | null =>
  list.items.find((i) => i.kind === 'section' && i.topic.slug === t.topic.slug && i.anchor === t.section.id) ?? null;

/**
 * What the sheet holds once the doctor's saved list has arrived. `first`: it is this sheet's first answer, so a section
 * saved already fills it, under whatever the doctor typed while it loaded. A later answer (the labels read again)
 * keeps what is chosen where it is still there. `dropLabel`: the chosen label is known to be gone.
 */
export function filled(held: { label: string | null; line: string }, list: Pick<SavedListResponse, 'items' | 'labels'>, t: SaveTarget, first: boolean, dropLabel = false): { label: string | null; line: string } {
  const item = first ? savedSection(list, t) : null;
  const label = dropLabel ? null : keptChoice(held.label, list.labels);
  return { label: label ?? item?.labelId ?? null, line: held.line || (item?.line ?? '') };
}

/** The line as it is typed: one line, at most {@link SAVED_LINE_MAX} characters. */
export const typedLine = (text: string): string => text.replace(/[\r\n\t]+/g, ' ').slice(0, SAVED_LINE_MAX);

export const saveBody = (t: SaveTarget, labelId: string | null, line: string): SaveItemBody => ({ kind: 'section', topic: t.topic.slug, block: t.block, labelId, line: line.trim() || null });

/** Whether "Save changes" has anything to send. */
export const changed = (item: SavedItem, labelId: string | null, line: string): boolean => item.labelId !== labelId || (item.line ?? '') !== line.trim();

/**
 * Why a save did not go through. `limit`: 300 are saved (rule 10); `gone`: the note changed under the doctor (rule 11:
 * the note is no longer live, or the server no longer finds the block in it); `labels`: a fifth label was refused, or
 * the new label's id was used (the labels are read again); `labelGone`: the chosen label was deleted elsewhere (read
 * again, none chosen); `unsaved`: the saved item being changed was removed elsewhere (read again; the sheet becomes a
 * new save); `fault`: anything else, and what was chosen is kept for "Try again".
 * `step`: the call that failed; `fields`: the paths the server named in a `VALIDATION_FAILED`.
 */
export type SaveFault = 'limit' | 'gone' | 'labels' | 'labelGone' | 'unsaved' | 'fault';
export function saveFault(code: ErrorCode | 'NETWORK' | 'TIMEOUT' | 'BAD_RESPONSE', step: 'label' | 'save' | 'change', fields: readonly string[] = []): SaveFault {
  if (code === 'SAVED_LIMIT') return 'limit';
  if (code === 'NOT_FOUND') return step === 'change' ? 'unsaved' : 'gone';
  if (code === 'LABEL_LIMIT' || (step === 'label' && code === 'CONFLICT')) return 'labels';
  if (code === 'VALIDATION_FAILED' && fields.some((f) => f === 'labelId' || f.startsWith('labelId.'))) return 'labelGone';
  if (code === 'VALIDATION_FAILED' && fields.some((f) => f === 'block' || f.startsWith('block.'))) return 'gone';
  return 'fault';
}

/** A fault after which the doctor's labels are read again: what the sheet shows is not what the server has. */
export const rereads = (f: SaveFault): boolean => f === 'labels' || f === 'labelGone' || f === 'unsaved';

/** The words of each state (the boards' own). */
export const SAVE_COPY = {
  title: { new: 'Save this section', saved: 'Your saved section' },
  fault: 'Couldn’t save. Your label and line are kept.',
  /** The labels changed under the sheet: what was chosen may be gone, so the line does not say it is kept. */
  labelsChanged: 'Couldn’t save.',
  /** Rule 8 of the pill's Save and Highlight spec: the chosen label was deleted on another device. */
  labelGone: 'That label was deleted. Pick another, or save with none.',
  notRemoved: 'Couldn’t remove it. It is still saved.',
  labels: 'Couldn’t load your labels.',
  gone: 'Couldn’t save. This note has changed since you opened it, so this section can’t be saved now.',
  /** After Save, and after Save changes (rules 13 and 16 of the pill's Save and Highlight spec; the label's name in the line comes with the labels build). */
  saved: 'Saved.',
  changed: 'Changes saved.',
  removed: 'Removed from Saved.',
  limit: (n: number) => `You have ${n} saved items, the most you can have. Remove one in Library › Saved to save this.`,
} as const;

/** After Remove, when Undo cannot be done (the spec's words). */
export function undoFault(code: ErrorCode | 'NETWORK' | 'TIMEOUT' | 'BAD_RESPONSE', limit: number): { text: string; again: boolean } {
  if (code === 'NOT_FOUND') return { text: 'It could not be brought back. You can save it again from the note.', again: false };
  if (code === 'SAVED_LIMIT') return { text: `You have ${limit} saved. Remove one, then save this again.`, again: false };
  return { text: 'Could not undo. Try again.', again: true };
}
