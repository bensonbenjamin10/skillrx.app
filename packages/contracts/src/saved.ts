import { z } from 'zod';
import { ContentId, Slug } from './content-blocks';
import { route } from './route';

/**
 * Saved and labels (R1-22; boards SavedLibrary*, SavedSavePhone, SavedLabelsPhone, SavedStates). A doctor saves a
 * section of a note or a question, gives it one of their own labels and an optional line, and finds it in
 * Library › Saved. The server holds no note text here: the app draws a preview from the reader's own topic payload.
 */

/** A doctor's own labels at most, and saved items at most. The app shows these numbers; it never decides them. */
export const SAVED_LABELS_MAX = 4;
export const SAVED_ITEMS_MAX = 300;
export const SAVED_LABEL_NAME_MAX = 24;
export const SAVED_LINE_MAX = 80;

/** The four dots a label can wear (board SavedLabelsPhone). */
export const SavedLabelColour = z.enum(['purple', 'amber', 'blue', 'teal']);
export type SavedLabelColour = z.infer<typeof SavedLabelColour>;

export const SavedKind = z.enum(['section', 'question']);
export type SavedKind = z.infer<typeof SavedKind>;

/**
 * The section of a note that holds a block: from a level-1 heading to the block before the next level-1 heading
 * (level-2 headings are inside it). `id` is the heading's block id; blocks above the first level-1 heading are the
 * note's opening, `id: ''` with the title the caller gives. Null: the block is not in the note. The title drops the
 * heading's number ("1 · What counts as FUO" → "What counts as FUO"). One definition for the server (what is saved)
 * and the app (the save sheet's line before Save); the server's answer is the authority.
 */
export function sectionAt(
  blocks: ReadonlyArray<{ id: string; type: string; level?: number; text?: unknown }>,
  blockId: string,
  openingTitle = '',
): { id: string; title: string } | null {
  let section = { id: '', title: openingTitle };
  for (const b of blocks) {
    if (b.type === 'heading' && b.level === 1) section = { id: b.id, title: sectionTitle(typeof b.text === 'string' ? b.text : '') };
    if (b.id === blockId) return section;
  }
  return null;
}

/** A level-1 heading's text as a title: without its leading number. */
export const sectionTitle = (heading: string): string => heading.replace(/^\d+\s*·\s*/, '').trim();

/** One line of plain text: no line break (the Unicode line and paragraph separators too), tab or other control character (Postgres cannot store a NUL at all). */
const ONE_LINE = /^[^\p{Cc}\p{Zl}\p{Zp}]*$/u;
const LabelName = z.string().trim().min(1).max(SAVED_LABEL_NAME_MAX).regex(ONE_LINE, 'a label name is one line of plain text');
/** The doctor's own line on a saved item; blank is none. */
const Line = z
  .string()
  .trim()
  .max(SAVED_LINE_MAX)
  .regex(ONE_LINE, 'the line is one line of plain text')
  .nullable()
  .transform((s) => s || null);
/** An id the app made. Lower case on the way in, as the database keeps it, so the id that comes back is the id that was sent. */
const AppId = z.uuid().transform((id) => id.toLowerCase());

export const SavedLabel = z.object({ id: z.uuid(), name: z.string(), colour: SavedLabelColour });
export type SavedLabel = z.infer<typeof SavedLabel>;

export const SavedItem = z.object({
  id: z.uuid(),
  kind: SavedKind,
  topic: z.object({ slug: Slug, title: z.string() }),
  /** A section: its level-1 heading's block id ('' for the note's opening). A question: the question's id. */
  anchor: z.string(),
  /** The block the doctor selected in when they saved the section (the app opens the note there); null for a question. */
  fromBlock: ContentId.nullable(),
  /** The section's title or the question's stem as the live note has it; as it was when saved while `state` is `changed`. */
  title: z.string(),
  line: z.string().nullable(),
  /** Null: no label, or its label is deleted (it comes back if the delete is undone, also when the item was saved again or changed with `labelId: null` meanwhile). */
  labelId: z.uuid().nullable(),
  /** When it was first saved; a new label or line does not move it. */
  savedAt: z.iso.datetime(),
  /** `changed`: the live note no longer has this section or question. Items of a note that is not live are not listed; a write to one still answers, as `changed` with its saved words. */
  state: z.enum(['ok', 'changed']),
  /** Questions only: the doctor's latest counted answer to it, warm-up or in the note. Practice does not move it. */
  standing: z.enum(['right', 'wrong', 'notTried']).nullable(),
});
export type SavedItem = z.infer<typeof SavedItem>;

export const SavedListResponse = z.object({
  /** Newest first by first save; at most {@link SAVED_ITEMS_MAX}. The app filters by label and kind, and counts. */
  items: z.array(SavedItem),
  /** The doctor's labels in use, oldest first. */
  labels: z.array(SavedLabel),
  /** Saved items of notes that are not live just now (withdrawn for a correction): kept, not listed, and not counted in the limit. */
  hidden: z.number().int(),
  limits: z.object({ labels: z.number().int(), items: z.number().int() }),
});
export type SavedListResponse = z.infer<typeof SavedListResponse>;

/** Save a section (`block`: any block the doctor selected in) or a question. Label and line replace what was there. */
export const SaveItemBody = z
  .object({
    kind: SavedKind,
    topic: Slug,
    block: ContentId.optional(),
    questionId: ContentId.optional(),
    labelId: AppId.nullable().default(null),
    line: Line.default(null),
  })
  .refine((b) => (b.kind === 'section' ? b.block !== undefined && b.questionId === undefined : b.questionId !== undefined && b.block === undefined), {
    message: 'a section is saved by its block, a question by its questionId',
  });
export type SaveItemBody = z.infer<typeof SaveItemBody>;

export const ChangeItemBody = z.object({ labelId: AppId.nullable().optional(), line: Line.optional() }).refine((b) => b.labelId !== undefined || b.line !== undefined, { message: 'nothing to change' });
export type ChangeItemBody = z.infer<typeof ChangeItemBody>;

export const SavedItemResponse = z.object({ item: SavedItem });
export type SavedItemResponse = z.infer<typeof SavedItemResponse>;
export const SavedRemovedResponse = z.object({ removed: z.literal(true) });
export type SavedRemovedResponse = z.infer<typeof SavedRemovedResponse>;

export const NewLabelBody = z.object({ id: AppId, name: LabelName, colour: SavedLabelColour });
export type NewLabelBody = z.infer<typeof NewLabelBody>;
export const ChangeLabelBody = z.object({ name: LabelName.optional(), colour: SavedLabelColour.optional() }).refine((b) => b.name !== undefined || b.colour !== undefined, { message: 'nothing to change' });
export type ChangeLabelBody = z.infer<typeof ChangeLabelBody>;
export const SavedLabelResponse = z.object({ label: SavedLabel });
export type SavedLabelResponse = z.infer<typeof SavedLabelResponse>;

const Id = z.object({ id: AppId });

export const savedRoutes = {
  list: route({ method: 'GET', path: '/v1/saved', response: SavedListResponse, auth: true }),
  /** `:id` is the app's uuid. The same section or question saved before: that item comes back, with its own id. */
  save: route({ method: 'PUT', path: '/v1/saved/items/:id', params: Id, body: SaveItemBody, response: SavedItemResponse, auth: true }),
  change: route({ method: 'PATCH', path: '/v1/saved/items/:id', params: Id, body: ChangeItemBody, response: SavedItemResponse, auth: true }),
  /** Also answers `removed` when it was not there: removing twice is not an error. Can be undone with `restore`. */
  remove: route({ method: 'DELETE', path: '/v1/saved/items/:id', params: Id, response: SavedRemovedResponse, auth: true }),
  /**
   * Undo of the remove just made (the toast "Removed from Saved." with Undo): the item comes back as it was, with its
   * line, label and first-saved time, also when the note no longer has it (`changed`). Only the item removed last can
   * come back, for a day, and not once its section or question was saved again: then 404 NOT_FOUND (saved again under
   * this same id: 200 with that new save, which has none of the old line or label). An item that is not removed is
   * returned as it is. At the limit: 409 SAVED_LIMIT. Until then a removed item keeps its id: a `PATCH` to it is
   * NOT_FOUND, and its id sent with a `PUT` for something else is CONFLICT.
   */
  restore: route({ method: 'POST', path: '/v1/saved/items/:id/restore', params: Id, response: SavedItemResponse, auth: true }),
  /** A fifth label is 409 LABEL_LIMIT. */
  newLabel: route({ method: 'POST', path: '/v1/saved/labels', body: NewLabelBody, response: SavedLabelResponse, auth: true }),
  changeLabel: route({ method: 'PATCH', path: '/v1/saved/labels/:id', params: Id, body: ChangeLabelBody, response: SavedLabelResponse, auth: true }),
  /** Everything in it stays saved, with no label. */
  deleteLabel: route({ method: 'DELETE', path: '/v1/saved/labels/:id', params: Id, response: SavedRemovedResponse, auth: true }),
  /** Undo of the delete just made: the label and everything that was in it come back. */
  restoreLabel: route({ method: 'POST', path: '/v1/saved/labels/:id/restore', params: Id, response: SavedLabelResponse, auth: true }),
} as const;
