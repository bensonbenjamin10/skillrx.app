import { z } from 'zod';
import { ContentId, Slug } from './content-blocks';
import { RxAnchor } from './rx-ask';

/**
 * The learner's actions, defined once (ADR-0009 §1): a doctor's tap and Rx reach the reader only through these, by the
 * app's one dispatcher (`apps/learner/src/actions`). Each has a version (a changed input is a new version; old ones
 * stay readable in the log), a class that decides what Rx may do with it, and an input that names its place by anchor.
 * The registry grows with the reader: concept peek and ink join it as they are built.
 */
export const ACTION_CLASSES = ['view', 'mark', 'prompt', 'ask'] as const;
/** `view` changes only the screen; `mark` writes the doctor's own data; `prompt` asks the doctor to act; `ask` calls Rx. */
export type ActionClass = (typeof ACTION_CLASSES)[number];

/** A place in a note: its block, and the row, item or node within it and the table cell (its column, from 0). */
export const ActionPlace = z.strictObject({ block: ContentId, part: ContentId.optional(), cell: z.number().int().nonnegative().max(50).optional() });
export type ActionPlace = z.infer<typeof ActionPlace>;

/**
 * Scroll the note to a place (a block or a part of it; with a range, to those words). `topic`: in another note, which
 * is opened at the block. Undone by going back to where the doctor was.
 */
export const ReaderOpen = z.strictObject({ anchor: RxAnchor, topic: Slug.optional() });
export type ReaderOpen = z.infer<typeof ReaderOpen>;

/**
 * Mark words of the note (the anchor's range; without one, the whole part or block). By Rx it is drawn as an overlay,
 * numbered `n` as in its answer and named by `label`, and never written into the doctor's own highlights.
 */
export const ReaderHighlight = z.strictObject({ anchor: RxAnchor, n: z.number().int().min(1).max(99).optional(), label: z.string().max(200).optional() });
export type ReaderHighlight = z.infer<typeof ReaderHighlight>;

/**
 * Light one label of a labelled picture, on the note's own picture (never a second one): the anchor's block is the
 * picture and its `part` the label. A label hidden while the doctor tests themselves is shown for as long as it is
 * lit. It moves nothing: `reader.open` brings the picture into view. Undone by the label going back to how it was.
 */
export const ImageShowLabel = z.strictObject({ anchor: RxAnchor }).refine((i) => !!i.anchor.part && !i.anchor.range && i.anchor.cell === undefined, { path: ['anchor'], message: 'a label is a part of its picture' });
export type ImageShowLabel = z.infer<typeof ImageShowLabel>;

/**
 * Play a part of a video of the note in the note's own player, in place, bringing it into view: `from` to `to`, in
 * seconds (a chapter's own range when the anchor's `part` names one). Undone by the video stopping.
 */
export const MediaPlayRange = z
  .strictObject({ anchor: RxAnchor, from: z.number().int().nonnegative(), to: z.number().int().positive() })
  .refine((i) => i.from < i.to, { path: ['to'], message: 'a range runs forward' })
  .refine((i) => !i.anchor.range && i.anchor.cell === undefined, { path: ['anchor'], message: 'a video is named by its block, and a chapter' });
export type MediaPlayRange = z.infer<typeof MediaPlayRange>;

/**
 * Put a question of this note in front of the doctor, in Ask Rx's conversation ("Check me"). `anchor`: where the
 * question sits in the note (its block), or the line it is asked about. Rx only opens it: answering is the doctor's
 * own tap through the ordinary answer route, and is not an action. Undone by closing the check while it is unanswered.
 */
export const CheckRun = z.strictObject({ questionId: ContentId, anchor: RxAnchor }).refine((i) => !i.anchor.range, { path: ['anchor'], message: 'a check is about a block or a part, not words' });
export type CheckRun = z.infer<typeof CheckRun>;

export const ACTIONS = {
  'reader.open': { version: 1, class: 'view', input: ReaderOpen },
  'reader.highlight': { version: 1, class: 'mark', input: ReaderHighlight },
  'image.showLabel': { version: 1, class: 'view', input: ImageShowLabel },
  'media.playRange': { version: 1, class: 'view', input: MediaPlayRange },
  'check.run': { version: 1, class: 'prompt', input: CheckRun },
} as const satisfies Record<string, { version: number; class: ActionClass; input: z.ZodType }>;
export type ActionName = keyof typeof ACTIONS;
export const ACTION_NAMES = Object.keys(ACTIONS) as ActionName[];

/** One action to run: its name and its input. */
export type Action = { [N in ActionName]: { name: N; input: z.infer<(typeof ACTIONS)[N]['input']> } }[ActionName];

/**
 * Who asked for it: the doctor's own tap, or Rx in the turn `turn` (the ask's id). `auto`: Rx ran it by itself while
 * "Let Rx move the screen" is on; without it Rx only suggested and the doctor tapped.
 */
export const ActionOrigin = z.discriminatedUnion('by', [z.strictObject({ by: z.literal('doctor') }), z.strictObject({ by: z.literal('rx'), turn: z.uuid(), auto: z.boolean().optional() })]);
export type ActionOrigin = z.infer<typeof ActionOrigin>;

/** Rx moves the screen by itself at most once in this long, and at most this many times in one turn (ADR-0009 §3). */
export const RX_AUTO_STEP_MS = 1500;
export const RX_AUTO_STEPS_MAX = 20;

/**
 * Why an action did not run. `ACCESS`: the place is past what this doctor may read now. `ANCHOR`: the place is not in
 * the note as shown. `RATE_LIMITED`: Rx moved the screen too often. `INPUT`: the input is not the action's.
 * `UNAVAILABLE`: nothing here can run it (a doctor's highlight before the highlighter is built).
 */
export const ACTION_REFUSALS = ['ACTION_REFUSED_ACCESS', 'ACTION_REFUSED_ANCHOR', 'ACTION_RATE_LIMITED', 'ACTION_REFUSED_INPUT', 'ACTION_UNAVAILABLE'] as const;
export type ActionRefusal = (typeof ACTION_REFUSALS)[number];

/** One dispatch, as recorded (ADR-0009 §4). `result` moves from `done` to `undone` or `kept`; a refusal carries its code. */
export const ActionEvent = z.object({
  id: z.uuid(),
  action: z.enum(ACTION_NAMES),
  version: z.number().int().min(1),
  /** Null when the input did not name a place (a refused input). */
  anchor: RxAnchor.nullable(),
  origin: ActionOrigin,
  at: z.iso.datetime(),
  result: z.enum(['done', 'refused', 'undone', 'kept']),
  code: z.enum(ACTION_REFUSALS).nullable(),
});
export type ActionEvent = z.infer<typeof ActionEvent>;
