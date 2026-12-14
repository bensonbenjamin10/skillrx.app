import { SAVED_LABEL_NAME_MAX, SAVED_LABELS_MAX, SAVED_LINE_MAX, sectionAt, type ErrorCode, type SavedItem, type SavedLabel, type SavedLabelColour, type SavedListResponse, type SaveItemBody } from '@skillrx/contracts';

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

/** Two label names are one name: capitals and the spaces at the ends do not tell them apart (rule 6). */
export const sameName = (a: string, b: string): boolean => a.trim().toLowerCase() === b.trim().toLowerCase();

/**
 * What the sheet offers (rules 10 and 12 of the pill's Save and Highlight spec): the doctor's own labels, then the
 * suggestions not taken yet, for as long as every label they have is one of the three. A label named by the doctor,
 * or four labels, ends the suggestions.
 */
export function choicesOf(labels: readonly SavedLabel[], max: number = SAVED_LABELS_MAX): readonly LabelChoice[] {
  if (labels.length === 0) return SUGGESTED_LABELS;
  if (labels.length >= max || !labels.every((l) => SUGGESTED_LABELS.some((s) => sameName(s.name, l.name)))) return labels;
  return [...labels, ...SUGGESTED_LABELS.filter((s) => !labels.some((l) => sameName(l.name, s.name)))];
}

/** The grey line under the chips while suggestions are among them (rules 10 and 12); null: none are. */
export function suggestionLine(choices: readonly LabelChoice[]): string | null {
  const open = choices.filter((c) => c.id === null).map((c) => c.name);
  if (open.length === 0) return null;
  if (open.length === choices.length) return 'Suggestions. Save with one to make it yours.';
  return open.length === 1 ? `${open[0]} is a suggestion. Save with it to make it yours.` : `${open.slice(0, -1).join(', ')} and ${open[open.length - 1]} are suggestions. Save with one to make it yours.`;
}

/** A choice's name in the sheet's state: its id, or `new:` and its name while it is only suggested. */
export const choiceKey = (c: LabelChoice): string => c.id ?? `new:${c.name}`;

/** The key an app-made label's id is kept under for a replay: one name, one id, however it is capitalised. */
export const nameKey = (name: string): string => name.trim().toLowerCase();

/**
 * The chosen label once the labels were read again: a label that is gone is let go of; a suggested name the doctor
 * turns out to have is that label; a suggestion stays chosen only while it is still offered.
 */
export function keptChoice(key: string | null, labels: readonly SavedLabel[], max: number = SAVED_LABELS_MAX): string | null {
  if (key === null) return null;
  if (!key.startsWith('new:')) return labels.some((l) => l.id === key) ? key : null;
  const same = labels.find((l) => sameName(l.name, key.slice(4)));
  return same ? same.id : choicesOf(labels, max).some((c) => choiceKey(c) === key) ? key : null;
}

/** The colours a new label takes, in order: the first that none of the doctor's labels uses (rule 3). */
const NEW_COLOURS: readonly SavedLabelColour[] = ['purple', 'amber', 'blue', 'teal'];
export const newColour = (labels: readonly SavedLabel[]): SavedLabelColour => NEW_COLOURS.find((c) => !labels.some((l) => l.colour === c)) ?? 'teal';

/** What the server takes for no part of one line (the contract's `ONE_LINE`): control characters and line breaks of every kind. A paste may hold them. */
const NOT_ONE_LINE = /[\p{Cc}\p{Zl}\p{Zp}]+/gu;

/** The name as it is typed (rule 5): one line that does not begin with a space, at most {@link SAVED_LABEL_NAME_MAX} characters. */
export const typedName = (text: string): string => text.replace(NOT_ONE_LINE, ' ').replace(/^ +/, '').slice(0, SAVED_LABEL_NAME_MAX);

/** From 20 characters the field counts ("20 of 24"); spaces at the ends are not counted. Null: no count yet. */
export const NAME_COUNT_FROM = 20;
export function nameCount(name: string): string | null {
  const n = name.trim().length;
  return n >= NAME_COUNT_FROM ? `${n} of ${SAVED_LABEL_NAME_MAX}` : null;
}

/**
 * What a typed name is (rules 6 and 7): `blank`, nothing to make; `has`, a label the doctor has or a suggestion on
 * offer, which the save goes under and no second label is made; `new`, a label made by the save, in the next colour.
 */
export type Named = { kind: 'blank' } | { kind: 'has'; choice: LabelChoice } | { kind: 'new'; name: string; colour: SavedLabelColour };
export function namedLabel(name: string, labels: readonly SavedLabel[], max: number = SAVED_LABELS_MAX): Named {
  const typed = name.trim();
  if (!typed) return { kind: 'blank' };
  const choice = choicesOf(labels, max).find((c) => sameName(c.name, typed));
  return choice ? { kind: 'has', choice } : { kind: 'new', name: typed, colour: newColour(labels) };
}

/** The grey line under the name field (rules 4 and 6). */
export const nameLine = (n: Named): string => (n.kind === 'has' && n.choice.id !== null ? `You already have “${n.choice.name}”. This goes there.` : 'Your new label is made when you save.');

/**
 * The label a save goes under (rules 6 to 8 and 11): `id`, one the doctor has (null: none); `make`, one the save makes
 * first (a suggestion taken, or a name typed). A blank name is as "Back to labels": the chip chosen before.
 */
export function saveLabel(o: { naming: boolean; name: string; label: string | null }, labels: readonly SavedLabel[], max: number = SAVED_LABELS_MAX): { id: string | null; make: { name: string; colour: SavedLabelColour } | null } {
  const named = o.naming ? namedLabel(o.name, labels, max) : ({ kind: 'blank' } as Named);
  if (named.kind === 'new') return { id: null, make: { name: named.name, colour: named.colour } };
  const key = named.kind === 'has' ? choiceKey(named.choice) : o.label;
  if (key === null || !key.startsWith('new:')) return { id: key, make: null };
  const suggested = choicesOf(labels, max).find((c) => choiceKey(c) === key);
  return suggested ? { id: null, make: { name: suggested.name, colour: suggested.colour } } : { id: null, make: null };
}

/** This section as it is saved already, if it is. */
export const savedSection = (list: Pick<SavedListResponse, 'items'>, t: SaveTarget): SavedItem | null =>
  list.items.find((i) => i.kind === 'section' && i.topic.slug === t.topic.slug && i.anchor === t.section.id) ?? null;

/**
 * What the sheet holds once the doctor's saved list has arrived. `first`: it is this sheet's first answer, so a section
 * saved already fills it, under whatever the doctor typed while it loaded. A later answer (the labels read again)
 * keeps what is chosen where it is still there. `dropLabel`: the chosen label is known to be gone.
 */
export function filled(held: { label: string | null; line: string }, list: Pick<SavedListResponse, 'items' | 'labels'> & Partial<Pick<SavedListResponse, 'limits'>>, t: SaveTarget, first: boolean, dropLabel = false): { label: string | null; line: string } {
  const item = first ? savedSection(list, t) : null;
  const label = dropLabel ? null : keptChoice(held.label, list.labels, list.limits?.labels);
  return { label: label ?? item?.labelId ?? null, line: held.line || (item?.line ?? '') };
}

/** The list on screen after a change made here, until it is read again: an item saved or changed, one removed, a label made. */
export const withItem = (list: SavedListResponse, item: SavedItem): SavedListResponse => ({ ...list, items: [item, ...list.items.filter((i) => i.id !== item.id)] });
export const withoutItem = (list: SavedListResponse, id: string): SavedListResponse => ({ ...list, items: list.items.filter((i) => i.id !== id) });
export const withLabel = (list: SavedListResponse, label: SavedLabel): SavedListResponse => ({ ...list, labels: [...list.labels.filter((l) => l.id !== label.id), label] });

/** The line as it is typed: one line, at most {@link SAVED_LINE_MAX} characters. */
export const typedLine = (text: string): string => text.replace(NOT_ONE_LINE, ' ').slice(0, SAVED_LINE_MAX);

export const saveBody = (t: SaveTarget, labelId: string | null, line: string): SaveItemBody => ({ kind: 'section', topic: t.topic.slug, block: t.block, labelId, line: line.trim() || null });

/** Whether "Save changes" has anything to send. */
export const changed = (item: SavedItem, labelId: string | null, line: string): boolean => item.labelId !== labelId || (item.line ?? '') !== line.trim();

/**
 * Why a save did not go through. `limit`: 300 are saved (rule 10); `gone`: the note changed under the doctor (rule 11:
 * the note is no longer live, or the server no longer finds the block in it); `labels`: a fifth label was refused (the
 * labels are read again, and the sheet says there are four); `labelGone`: the chosen label was deleted elsewhere (read
 * again, none chosen); `unsaved`: the saved item being changed was removed elsewhere (read again; the sheet becomes a
 * new save); `fault`: anything else, and what was chosen is kept for "Try again".
 * `step`: the call that failed; `fields`: the paths the server named in a `VALIDATION_FAILED`.
 */
export type SaveFault = 'limit' | 'gone' | 'labels' | 'labelGone' | 'unsaved' | 'fault';
export function saveFault(code: ErrorCode | 'NETWORK' | 'TIMEOUT' | 'BAD_RESPONSE', step: 'label' | 'save' | 'change', fields: readonly string[] = []): SaveFault {
  if (code === 'SAVED_LIMIT') return 'limit';
  if (code === 'NOT_FOUND') return step === 'change' ? 'unsaved' : 'gone';
  if (code === 'LABEL_LIMIT') return 'labels';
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
  /** Four labels (board SavedStates, "Four labels, the most"): no "+ New label". */
  labelsFull: (n: number) => `You have ${n} labels, the most you can have. Delete one in Your labels to add another.`,
  /** After Save, and after Save changes (rules 13 and 16 of the pill's Save and Highlight spec). Under a label: "Saved to ● Night before." */
  saved: 'Saved.',
  savedTo: 'Saved to',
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
